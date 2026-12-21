class_name SeedSceneSnapshotExporter
extends RefCounted

## Authoritative Runtime Scene Snapshot Exporter (V03-B+C).
##
## Walks a live Godot 4.7 scene tree (`SeedWorldMain` or any vertical-slice root)
## under `godot --headless` and produces a deterministic JSON snapshot consumable
## directly by:
##   1. The Headless WebGL2 PBR Proxy Renderer (`render-desktop-fp-proof.mjs`)
##   2. The Demo Asset Coverage & Primitive-Box Extinction Gate
##      (`scripts/engineering/check-demo-asset-coverage.mjs`)
##
## Guarantees:
##   - Zero spawned nodes and zero orphan leaks.
##   - Compact O(N) MultiMesh transform packing (`transforms_12`, 12 floats per
##     instance matching Godot basis XYZ + origin / `mat4FromGodot12`) so 2,865+
##     street props and trees export in milliseconds.
##   - Explicit `primitive_mesh_audit` cataloging EVERY BoxMesh, CylinderMesh,
##     SphereMesh, CapsuleMesh, and PrismMesh (both MeshInstance3D and
##     MultiMeshInstance3D) so stealth placeholders cannot hide.
##   - Explicit `unsupported_effects[]` manifest disclosing Forward+-only effects
##     approximated or omitted in the L2 WebGL2 proxy.
##   - Deterministic `scene_digest` and `asset_digest` SHA-256 hashes.

const SNAPSHOT_SCHEMA: String = "seed_scene_snapshot_v1"
const DEFAULT_CATALOG_MANIFEST_PATH: String = "res://assets/catalog/catalog_manifest.json"
const DEFAULT_M1_MANIFEST_PATH: String = "res://assets/m1_samples/manifest.json"

const DEFAULT_VERTICAL_SLICE: Dictionary = {
	"name": "hydro_mill_vertical_slice",
	"x_min": -380.0,
	"x_max": -260.0,
	"z_min": -545.0,
	"z_max": -420.0,
}

const PRIMITIVE_MESH_TYPES: Array[String] = [
	"BoxMesh",
	"CylinderMesh",
	"SphereMesh",
	"CapsuleMesh",
	"PrismMesh",
]

const HOTBAR_SLOTS: Array[Dictionary] = [
	{"slot": 1, "item_id": "sword", "node_hints": ["SwordModel", "sword", "longsword"]},
	{"slot": 2, "item_id": "bucket", "node_hints": ["BucketModel", "bucket"]},
	{"slot": 3, "item_id": "water_staff", "node_hints": ["WaterStaffModel", "water_staff"]},
	{"slot": 4, "item_id": "fire_staff", "node_hints": ["FireStaffModel", "fire_staff"]},
	{"slot": 5, "item_id": "pickaxe", "node_hints": ["PickaxeModel", "pickaxe"]},
	{"slot": 6, "item_id": "ration", "node_hints": ["RationModel", "ration", "bread"]},
	{"slot": 7, "item_id": "lantern", "node_hints": ["LanternModel", "lantern"]},
	{"slot": 8, "item_id": "map", "node_hints": ["MapScrollModel", "map"]},
]

const ASSET_SEARCH_DIRS: Array[Dictionary] = [
	{"source": "catalog", "dir": "res://assets/catalog"},
	{"source": "m1_samples", "dir": "res://assets/m1_samples"},
	{"source": "spike", "dir": "res://assets/spike"},
]

const FREEPORT_PALETTE_HEX: Array[String] = [
	"091c25",
	"12303a",
	"21434a",
	"071c25",
	"f1e6ca",
	"e7d9b8",
	"943826",
	"ffcf8c",
]


## Export a complete runtime scene snapshot Dictionary from `root_node`.
static func export_scene_snapshot(root_node: Node, opts: Dictionary = {}) -> Dictionary:
	var exporter: RefCounted = new()
	return exporter.call("capture", root_node, opts) as Dictionary


## Export a runtime scene snapshot directly to a JSON file at `out_json_path`.
static func export_scene_snapshot_to_file(
	root_node: Node,
	out_json_path: String,
	opts: Dictionary = {}
) -> Dictionary:
	var snapshot: Dictionary = export_scene_snapshot(root_node, opts)
	var clean_path: String = out_json_path.strip_edges()
	if clean_path.is_empty():
		return {
			"ok": false,
			"error": "empty_output_path",
			"path": "",
			"bytes": 0,
			"snapshot": snapshot,
		}

	var abs_path: String = ProjectSettings.globalize_path(clean_path) if (clean_path.begins_with("res://") or clean_path.begins_with("user://")) else clean_path
	var parent_dir: String = abs_path.get_base_dir()
	if not parent_dir.is_empty():
		DirAccess.make_dir_recursive_absolute(parent_dir)

	var pretty: bool = bool(opts.get("pretty_json", true))
	var json_text: String = JSON.stringify(snapshot, "  " if pretty else "")
	var file: FileAccess = FileAccess.open(abs_path, FileAccess.WRITE)
	if file == null:
		return {
			"ok": false,
			"error": "file_open_failed:%d" % FileAccess.get_open_error(),
			"path": abs_path,
			"bytes": 0,
			"snapshot": snapshot,
		}
	file.store_string(json_text)
	file.close()

	var prov: Dictionary = snapshot.get("provenance", {}) as Dictionary
	return {
		"ok": true,
		"path": abs_path,
		"bytes": json_text.to_utf8_buffer().size(),
		"scene_digest": str(prov.get("scene_digest", "")),
		"asset_digest": str(prov.get("asset_digest", "")),
		"summary": snapshot.get("coverage_metrics", {}),
		"primitive_audit_summary": _primitive_audit_summary_only(snapshot.get("primitive_mesh_audit", {}) as Dictionary),
		"snapshot": snapshot,
	}


## Standalone primitive mesh audit helper for callers that only need the box gate.
static func audit_primitive_meshes(root_node: Node, slice_bounds: Dictionary = {}) -> Dictionary:
	var snap: Dictionary = export_scene_snapshot(root_node, {
		"slice_bounds": slice_bounds,
		"skip_hud": true,
	})
	return snap.get("primitive_mesh_audit", {}) as Dictionary


## Compute deterministic SHA-256 digest of normalized scene state (excluding wall-clock/FPS).
static func compute_scene_digest(snapshot: Dictionary) -> String:
	var digest_payload: Dictionary = {
		"schema": str(snapshot.get("schema", SNAPSHOT_SCHEMA)),
		"world_seed": int((snapshot.get("provenance", {}) as Dictionary).get("world_seed", 0)),
		"world_tick": int((snapshot.get("provenance", {}) as Dictionary).get("world_tick", 0)),
		"quality_tier": str((snapshot.get("provenance", {}) as Dictionary).get("quality_tier", "")),
		"camera": snapshot.get("camera", {}),
		"lighting_and_atmosphere": snapshot.get("lighting_and_atmosphere", {}),
		"glb_instances": snapshot.get("glb_instances", []),
		"multimesh_batches": snapshot.get("multimesh_batches", []),
		"dynamic_surfaces": snapshot.get("dynamic_surfaces", []),
		"first_person_viewmodel": snapshot.get("first_person_viewmodel", {}),
		"primitive_mesh_audit": snapshot.get("primitive_mesh_audit", {}),
		"unsupported_effects": snapshot.get("unsupported_effects", []),
	}
	return _sha256_canonical(digest_payload)


## Compute deterministic SHA-256 digest of all referenced real asset IDs, paths, and counts.
static func compute_asset_digest(snapshot: Dictionary) -> String:
	var glb_rows: Array = []
	for inst_raw: Variant in (snapshot.get("glb_instances", []) as Array):
		if inst_raw is Dictionary:
			var d: Dictionary = inst_raw as Dictionary
			glb_rows.append({
				"asset_id": str(d.get("asset_id", "")),
				"glb_path": str(d.get("glb_path", "")),
				"lod_level": int(d.get("lod_level", 0)),
				"node_path": str(d.get("node_path", "")),
			})
	var mm_rows: Array = []
	for mm_raw: Variant in (snapshot.get("multimesh_batches", []) as Array):
		if mm_raw is Dictionary:
			var m: Dictionary = mm_raw as Dictionary
			mm_rows.append({
				"asset_id": str(m.get("asset_id", "")),
				"glb_path": str(m.get("glb_path", "")),
				"instance_count": int(m.get("instance_count", 0)),
				"node_path": str(m.get("node_path", "")),
			})
	return _sha256_canonical({
		"glb_instances": glb_rows,
		"multimesh_batches": mm_rows,
	})


# ============================================================================
# Instance State (transient per capture call)
# ============================================================================

var _catalog_by_id: Dictionary = {}
var _catalog_stats: Dictionary = {}
var _slice_bounds: Dictionary = {}
var _glb_instances: Array[Dictionary] = []
var _fallback_instances: Array[Dictionary] = []
var _multimesh_batches: Array[Dictionary] = []
var _mm_primary_by_key: Dictionary = {}
var _dynamic_surfaces: Array[Dictionary] = []
var _primitive_entries: Array[Dictionary] = []
var _shader_role_counts: Dictionary = {}
var _material_stats: Dictionary = {}
var _active_shader_paths: Dictionary = {}
var _has_fog_volume: bool = false
var _has_gpu_particles: bool = false
var _has_mpm_fluid: bool = false
var _has_vessel_rig: bool = false
var _vessel_real_count: int = 0
var _vessel_procedural_count: int = 0
var _tree_flora_real_count: int = 0
var _tree_flora_procedural_count: int = 0
var _lod_multi_vis_count: int = 0
var _max_mm_per_batch: int = 0
var _city_dresser_mm_cache: Dictionary = {}
var _micro_scatter_mm_cache: Dictionary = {}


func capture(root_node: Node, opts: Dictionary = {}) -> Dictionary:
	_reset_state()
	_slice_bounds = _normalize_slice_bounds(opts.get("slice_bounds", DEFAULT_VERTICAL_SLICE))
	_max_mm_per_batch = maxi(0, int(opts.get("max_multimesh_instances_per_batch", 0)))
	_load_asset_index(str(opts.get("catalog_manifest_path", DEFAULT_CATALOG_MANIFEST_PATH)))

	if root_node == null or not is_instance_valid(root_node):
		return {
			"schema": SNAPSHOT_SCHEMA,
			"ok": false,
			"error": "invalid_root_node",
		}

	var runtime_meta: Dictionary = _extract_runtime_metadata(root_node, opts)
	var player_node: Node = _find_player_node(root_node)
	var camera_data: Dictionary = _extract_camera(root_node, player_node, opts)
	var lighting_data: Dictionary = _extract_lighting_and_atmosphere(root_node, opts)

	# Single O(N) DFS pass over the live scene tree
	var walk_ctx: Dictionary = {
		"in_viewmodel": false,
		"in_avatar": false,
		"in_vessel": false,
		"in_vfx_or_debug": false,
		"inside_hydrated_glb": false,
		"effective_visible": true,
		"world_xform": Transform3D.IDENTITY,
		"is_in_tree": root_node.is_inside_tree(),
	}
	_walk_scene_node(root_node, "", walk_ctx)

	# Sort arrays deterministically by node_path so repeated captures hash identically
	_glb_instances.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("node_path", "")) < str(b.get("node_path", ""))
	)
	_multimesh_batches.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("node_path", "")) < str(b.get("node_path", ""))
	)
	_dynamic_surfaces.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("node_path", "")) < str(b.get("node_path", ""))
	)
	_primitive_entries.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("node_path", "")) < str(b.get("node_path", ""))
	)
	_fallback_instances.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("node_path", "")) < str(b.get("node_path", ""))
	)

	var viewmodel_data: Dictionary = _extract_first_person_viewmodel(root_node, player_node)
	var hud_data: Dictionary = {} if bool(opts.get("skip_hud", false)) else _extract_hud_snapshot(root_node)
	var primitive_audit: Dictionary = _finalize_primitive_audit()
	var unsupported_effects: Array[Dictionary] = _build_unsupported_effects(root_node, lighting_data)
	var coverage_metrics: Dictionary = _build_coverage_metrics(viewmodel_data, primitive_audit, hud_data)

	var eng_ver: Dictionary = Engine.get_version_info()
	var ver_str: String = "Godot %d.%d.%d.%s" % [
		int(eng_ver.get("major", 4)),
		int(eng_ver.get("minor", 7)),
		int(eng_ver.get("patch", 0)),
		str(eng_ver.get("status", "stable")),
	]

	var snapshot: Dictionary = {
		"schema": SNAPSHOT_SCHEMA,
		"ok": true,
		"renderer_target": "webgl2_pbr_proxy",
		"provenance": {
			"capture_level": "L1_godot_headless",
			"target_proxy_level": "L2_webgl2_pbr_proxy",
			"engine_version": ver_str,
			"root_node_name": str(root_node.name),
			"world_seed": int(runtime_meta.get("world_seed", 0)),
			"world_tick": int(runtime_meta.get("world_tick", 0)),
			"quality_tier": str(runtime_meta.get("quality_tier", "High")),
			"district_id": str(runtime_meta.get("district_id", "hydro_mill")),
			"generator_version": int(runtime_meta.get("generator_version", 4)),
			"relief_v5_active": bool(runtime_meta.get("relief_v5_active", false)),
			"vertical_slice": _slice_bounds.duplicate(true),
			"scene_digest": "",
			"asset_digest": "",
		},
		"camera": camera_data,
		"lighting_and_atmosphere": lighting_data,
		"glb_instances": _glb_instances,
		"multimesh_batches": _multimesh_batches,
		"dynamic_surfaces": _dynamic_surfaces,
		"fallback_instances": _fallback_instances,
		"first_person_viewmodel": viewmodel_data,
		"hud_snapshot": hud_data,
		"primitive_mesh_audit": primitive_audit,
		"coverage_metrics": coverage_metrics,
		"unsupported_effects": unsupported_effects,
	}

	var asset_digest: String = compute_asset_digest(snapshot)
	(snapshot["provenance"] as Dictionary)["asset_digest"] = asset_digest
	var scene_digest: String = compute_scene_digest(snapshot)
	(snapshot["provenance"] as Dictionary)["scene_digest"] = scene_digest
	return snapshot


func _reset_state() -> void:
	_catalog_by_id.clear()
	_catalog_stats = {
		"manifest_present": false,
		"manifest_path": "",
		"manifest_entry_count": 0,
		"manifest_categories": {},
		"scanned_glb_count": 0,
	}
	_glb_instances.clear()
	_fallback_instances.clear()
	_multimesh_batches.clear()
	_mm_primary_by_key.clear()
	_dynamic_surfaces.clear()
	_primitive_entries.clear()
	_shader_role_counts.clear()
	_active_shader_paths.clear()
	_material_stats = {
		"shader_material_meshes": 0,
		"standard_material_meshes": 0,
		"textured_meshes": 0,
		"vertex_color_meshes": 0,
		"voxel_atlas_meshes": 0,
		"untextured_flat_meshes": 0,
	}
	_has_fog_volume = false
	_has_gpu_particles = false
	_has_mpm_fluid = false
	_has_vessel_rig = false
	_vessel_real_count = 0
	_vessel_procedural_count = 0
	_tree_flora_real_count = 0
	_tree_flora_procedural_count = 0
	_lod_multi_vis_count = 0
	_city_dresser_mm_cache.clear()
	_micro_scatter_mm_cache.clear()


func _normalize_slice_bounds(raw: Variant) -> Dictionary:
	var out: Dictionary = DEFAULT_VERTICAL_SLICE.duplicate(true)
	if raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		if d.has("name"):
			out["name"] = str(d["name"])
		if d.has("x_min"):
			out["x_min"] = float(d["x_min"])
		if d.has("x_max"):
			out["x_max"] = float(d["x_max"])
		if d.has("z_min"):
			out["z_min"] = float(d["z_min"])
		if d.has("z_max"):
			out["z_max"] = float(d["z_max"])
	return out


func _load_asset_index(manifest_path: String) -> void:
	var path_to_use: String = manifest_path.strip_edges()
	if path_to_use.is_empty():
		path_to_use = DEFAULT_CATALOG_MANIFEST_PATH
	_catalog_stats["manifest_path"] = path_to_use

	# 1. Load catalog_manifest.json if present
	if FileAccess.file_exists(path_to_use):
		var raw_text: String = FileAccess.get_file_as_string(path_to_use)
		var parsed: Variant = JSON.parse_string(raw_text)
		if parsed is Dictionary:
			var mdict: Dictionary = parsed as Dictionary
			var base_dir: String = path_to_use.get_base_dir()
			var container: Variant = mdict.get("entries", mdict.get("assets", mdict.get("items", null)))
			var cats: Dictionary = {}
			var count: int = 0
			if container is Array:
				for item_raw: Variant in (container as Array):
					if item_raw is Dictionary:
						var rec: Dictionary = _index_manifest_item(item_raw as Dictionary, base_dir, "catalog")
						var eid: String = str(rec.get("entry_id", ""))
						if not eid.is_empty():
							_catalog_by_id[eid] = rec
							var cat: String = str(rec.get("category", "unknown"))
							cats[cat] = int(cats.get(cat, 0)) + 1
							count += 1
			elif container is Dictionary:
				var cmap: Dictionary = container as Dictionary
				for k_raw: Variant in cmap.keys():
					var v_raw: Variant = cmap[k_raw]
					if v_raw is Dictionary:
						var cloned: Dictionary = (v_raw as Dictionary).duplicate(true)
						if not cloned.has("entryId") and not cloned.has("id") and not cloned.has("entry_id"):
							cloned["entryId"] = str(k_raw)
						var rec: Dictionary = _index_manifest_item(cloned, base_dir, "catalog")
						var eid: String = str(rec.get("entry_id", ""))
						if not eid.is_empty():
							_catalog_by_id[eid] = rec
							var cat: String = str(rec.get("category", "unknown"))
							cats[cat] = int(cats.get(cat, 0)) + 1
							count += 1
			_catalog_stats["manifest_present"] = true
			_catalog_stats["manifest_entry_count"] = count
			_catalog_stats["manifest_categories"] = cats

	# 2. Scan m1_samples manifest if present
	if FileAccess.file_exists(DEFAULT_M1_MANIFEST_PATH):
		var m1_text: String = FileAccess.get_file_as_string(DEFAULT_M1_MANIFEST_PATH)
		var m1_parsed: Variant = JSON.parse_string(m1_text)
		if m1_parsed is Dictionary:
			var base_m1: String = DEFAULT_M1_MANIFEST_PATH.get_base_dir()
			var m1_entries: Variant = (m1_parsed as Dictionary).get("entries", (m1_parsed as Dictionary).get("assets", []))
			if m1_entries is Array:
				for item_raw: Variant in (m1_entries as Array):
					if item_raw is Dictionary:
						var rec: Dictionary = _index_manifest_item(item_raw as Dictionary, base_m1, "m1_samples")
						var eid: String = str(rec.get("entry_id", ""))
						if not eid.is_empty() and not _catalog_by_id.has(eid):
							_catalog_by_id[eid] = rec

	# 3. Scan standard asset directories for direct .glb files
	var scanned: int = 0
	for spec: Dictionary in ASSET_SEARCH_DIRS:
		var src_name: String = str(spec["source"])
		var dir_res: String = str(spec["dir"])
		var da: DirAccess = DirAccess.open(dir_res)
		if da == null:
			continue
		da.list_dir_begin()
		var fname: String = da.get_next()
		while not fname.is_empty():
			if not da.current_is_dir() and fname.ends_with(".glb"):
				scanned += 1
				var eid: String = fname.substr(0, fname.length() - 4)
				if not _catalog_by_id.has(eid):
					var glb_res: String = dir_res.path_join(fname)
					_catalog_by_id[eid] = {
						"entry_id": eid,
						"glb_path": glb_res,
						"glb_rel_path": _res_to_repo_rel(glb_res),
						"source": src_name,
						"category": _infer_category_from_id(eid),
					}
			fname = da.get_next()
		da.list_dir_end()
	_catalog_stats["scanned_glb_count"] = scanned


func _index_manifest_item(item: Dictionary, base_dir: String, src_name: String) -> Dictionary:
	var eid: String = _first_str(item, ["entryId", "entry_id", "id"])
	var files_d: Dictionary = item.get("files", {}) as Dictionary if item.get("files", null) is Dictionary else {}
	var glb_raw: String = _first_str(files_d, ["glb", "glbPath", "glb_path"])
	if glb_raw.is_empty():
		glb_raw = _first_str(item, ["glbPath", "glb", "glb_path"])
	var glb_res: String = ""
	if not glb_raw.is_empty():
		glb_res = glb_raw if (glb_raw.begins_with("res://") or glb_raw.begins_with("/")) else base_dir.path_join(glb_raw)
	var cat: String = _first_str(item, ["category"], _infer_category_from_id(eid))
	return {
		"entry_id": eid,
		"glb_path": glb_res,
		"glb_rel_path": _res_to_repo_rel(glb_res),
		"source": src_name,
		"category": cat,
	}


func _resolve_glb_for_entry_id(entry_id: String, explicit_glb: String = "") -> Dictionary:
	var clean_glb: String = explicit_glb.strip_edges()
	if not clean_glb.is_empty():
		var src: String = "catalog"
		if clean_glb.contains("/m1_samples/"):
			src = "m1_samples"
		elif clean_glb.contains("/spike/"):
			src = "spike"
		var cat_known: String = _infer_category_from_id(entry_id)
		if _catalog_by_id.has(entry_id):
			cat_known = str((_catalog_by_id[entry_id] as Dictionary).get("category", cat_known))
		return {
			"glb_path": clean_glb,
			"glb_rel_path": _res_to_repo_rel(clean_glb),
			"source": src,
			"category": cat_known,
		}
	if _catalog_by_id.has(entry_id):
		var rec: Dictionary = _catalog_by_id[entry_id] as Dictionary
		return {
			"glb_path": str(rec.get("glb_path", "")),
			"glb_rel_path": str(rec.get("glb_rel_path", "")),
			"source": str(rec.get("source", "catalog")),
			"category": str(rec.get("category", _infer_category_from_id(entry_id))),
		}
	return {
		"glb_path": "",
		"glb_rel_path": "",
		"source": "fallback",
		"category": _infer_category_from_id(entry_id),
	}


# ============================================================================
# Runtime Metadata, Camera, Lighting & Atmosphere
# ============================================================================

func _extract_runtime_metadata(root_node: Node, opts: Dictionary) -> Dictionary:
	var out: Dictionary = {
		"world_seed": int(opts.get("world_seed", 0)),
		"world_tick": int(opts.get("world_tick", 0)),
		"quality_tier": str(opts.get("quality_tier", "High")),
		"district_id": str(opts.get("district_id", "hydro_mill")),
		"generator_version": int(opts.get("generator_version", 4)),
		"relief_v5_active": bool(opts.get("relief_v5_active", false)),
	}
	if root_node.has_method("get_v5_relief_status"):
		var v5_raw: Variant = root_node.call("get_v5_relief_status")
		if v5_raw is Dictionary:
			var v5d: Dictionary = v5_raw as Dictionary
			out["generator_version"] = int(v5d.get("generatorVersion", out["generator_version"]))
			out["relief_v5_active"] = bool(v5d.get("v5_relief_active", out["relief_v5_active"]))
	if root_node.has_method("get_runtime_status"):
		var st_raw: Variant = root_node.call("get_runtime_status")
		if st_raw is Dictionary:
			var st: Dictionary = st_raw as Dictionary
			if not opts.has("world_seed"):
				out["world_seed"] = int(st.get("world_seed", out["world_seed"]))
			if not opts.has("world_tick"):
				out["world_tick"] = int(st.get("tick", out["world_tick"]))
			if not opts.has("quality_tier"):
				out["quality_tier"] = str(st.get("quality_tier", out["quality_tier"]))
			if not opts.has("district_id"):
				out["district_id"] = str(st.get("district", out["district_id"]))
	elif root_node.has_method("get_sim_tick") and not opts.has("world_tick"):
		out["world_tick"] = int(root_node.call("get_sim_tick"))
	return out


func _find_player_node(root_node: Node) -> Node:
	var direct: Node = root_node.get_node_or_null("Player")
	if direct != null:
		return direct
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur.has_method("is_first_person") and cur.has_method("get_camera_mode_info"):
			return cur
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


func _find_active_camera(root_node: Node, player_node: Node) -> Camera3D:
	if player_node != null:
		var pcam: Variant = player_node.get("camera")
		if pcam is Camera3D and is_instance_valid(pcam):
			return pcam as Camera3D
		var nested: Node = player_node.get_node_or_null("SpringArm3D/Camera3D")
		if nested is Camera3D:
			return nested as Camera3D
	if root_node.is_inside_tree():
		var vp: Viewport = root_node.get_viewport()
		if vp != null:
			var vcam: Camera3D = vp.get_camera_3d()
			if vcam != null and is_instance_valid(vcam):
				return vcam
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Camera3D:
			return cur as Camera3D
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


func _extract_camera(root_node: Node, player_node: Node, opts: Dictionary) -> Dictionary:
	var cam: Camera3D = _find_active_camera(root_node, player_node)
	var cam_pos := Vector3(-324.0, 35.62, -468.0)
	var cam_fwd := Vector3(0.0, 0.0, -1.0)
	var cam_up := Vector3(0.0, 1.0, 0.0)
	var cam_right := Vector3(1.0, 0.0, 0.0)
	var cam_xform := Transform3D(Basis.IDENTITY, cam_pos)
	var fov_deg: float = 72.0
	var near_m: float = 0.08
	var far_m: float = 1800.0
	var mode_str: String = "first_person"
	var eye_h: float = 1.62
	var heading_deg: float = 0.0
	var pitch_deg: float = 0.0

	if cam != null:
		cam_xform = cam.global_transform if cam.is_inside_tree() else _compute_world_xform_relative(cam, root_node)
		cam_pos = cam_xform.origin
		cam_fwd = (-cam_xform.basis.z).normalized()
		cam_up = cam_xform.basis.y.normalized()
		cam_right = cam_xform.basis.x.normalized()
		fov_deg = cam.fov
		near_m = cam.near
		far_m = cam.far

	if player_node != null and is_instance_valid(player_node):
		if player_node.has_method("is_first_person"):
			mode_str = "first_person" if bool(player_node.call("is_first_person")) else "third_person"
		if player_node.has_method("get_camera_mode_info"):
			var cinfo_raw: Variant = player_node.call("get_camera_mode_info")
			if cinfo_raw is Dictionary:
				var cinfo: Dictionary = cinfo_raw as Dictionary
				mode_str = "first_person" if bool(cinfo.get("is_first_person", mode_str == "first_person")) else "third_person"
				eye_h = float(cinfo.get("eye_height_m", eye_h))
				fov_deg = float(cinfo.get("fov_deg", fov_deg))
				heading_deg = float(cinfo.get("heading_deg", heading_deg))
				pitch_deg = float(cinfo.get("pitch_deg", pitch_deg))

	var ov_raw: Variant = opts.get("camera_override", null)
	if ov_raw is Dictionary:
		var ov: Dictionary = ov_raw as Dictionary
		if ov.has("position"):
			cam_pos = _parse_vec3(ov["position"], cam_pos)
		if ov.has("forward"):
			cam_fwd = _parse_vec3(ov["forward"], cam_fwd).normalized()
		if ov.has("up"):
			cam_up = _parse_vec3(ov["up"], cam_up).normalized()
		if ov.has("fov_deg"):
			fov_deg = float(ov["fov_deg"])
		if ov.has("near"):
			near_m = float(ov["near"])
		if ov.has("far"):
			far_m = float(ov["far"])
		if ov.has("mode"):
			mode_str = str(ov["mode"])
		cam_right = cam_fwd.cross(cam_up).normalized()
		if cam_right.length_squared() < 1e-6:
			cam_right = Vector3.RIGHT
		cam_up = cam_right.cross(cam_fwd).normalized()
		cam_xform = Transform3D(Basis(cam_right, cam_up, -cam_fwd), cam_pos)

	var vp_size := Vector2(1280.0, 720.0)
	if opts.has("viewport_size") and opts["viewport_size"] is Vector2:
		vp_size = opts["viewport_size"] as Vector2
	elif root_node.is_inside_tree():
		var vp: Viewport = root_node.get_viewport()
		if vp != null:
			var vr: Vector2 = vp.get_visible_rect().size
			if vr.x >= 64.0 and vr.y >= 64.0:
				vp_size = vr

	var target: Vector3 = cam_pos + cam_fwd * 10.0
	return {
		"position": _vec3_arr(cam_pos),
		"forward": _vec3_arr(cam_fwd),
		"up": _vec3_arr(cam_up),
		"right": _vec3_arr(cam_right),
		"target": _vec3_arr(target),
		"fov_deg": _r4(fov_deg),
		"near": _r4(near_m),
		"far": _r4(far_m),
		"mode": mode_str,
		"eye_height_m": _r4(eye_h),
		"heading_deg": _r4(heading_deg),
		"pitch_deg": _r4(pitch_deg),
		"viewport": [int(round(vp_size.x)), int(round(vp_size.y))],
		"world_transform_4x4": _xform_to_mat4(cam_xform),
	}


func _extract_lighting_and_atmosphere(root_node: Node, opts: Dictionary) -> Dictionary:
	var sun_light: DirectionalLight3D = _find_node_of_class(root_node, "DirectionalLight3D") as DirectionalLight3D
	var world_env: WorldEnvironment = _find_node_of_class(root_node, "WorldEnvironment") as WorldEnvironment
	var atmo_ctrl: Node = root_node.get_node_or_null("AtmosphereController")
	var atmo_v2: Node = root_node.get_node_or_null("SeedAtmosphereWeatherV2")
	if atmo_v2 == null:
		atmo_v2 = _find_node_with_method(root_node, "get_weather_state")

	var sun_dir := Vector3(0.4132, 0.7660, 0.4924).normalized()
	var sun_col := Color(1.0, 0.95, 0.88, 1.0)
	var sun_energy: float = 1.35
	var shadow_enabled: bool = true

	if sun_light != null:
		var sxf: Transform3D = sun_light.global_transform if sun_light.is_inside_tree() else _compute_world_xform_relative(sun_light, root_node)
		# DirectionalLight3D shines along -Z; +Z points toward the sun.
		var to_sun: Vector3 = sxf.basis.z.normalized()
		if to_sun.length_squared() > 1e-6:
			sun_dir = to_sun
		sun_col = sun_light.light_color
		sun_energy = sun_light.light_energy
		shadow_enabled = sun_light.shadow_enabled

	var sky_top := Color(0.20, 0.42, 0.74, 1.0)
	var sky_horizon := Color(0.72, 0.80, 0.88, 1.0)
	var ground_horizon := Color(0.50, 0.55, 0.53, 1.0)
	var ambient_col := Color(0.60, 0.68, 0.76, 1.0)
	var ambient_energy: float = 0.65
	var fog_enabled: bool = false
	var fog_density: float = 0.0
	var fog_col := Color(0.78, 0.85, 0.91, 1.0)
	var fog_aniso: float = 0.42
	var tonemap_mode: int = 2

	if world_env != null and world_env.environment != null:
		var env: Environment = world_env.environment
		tonemap_mode = int(env.tonemap_mode)
		ambient_col = env.ambient_light_color
		ambient_energy = env.ambient_light_energy
		if env.volumetric_fog_enabled:
			fog_enabled = true
			fog_density = env.volumetric_fog_density
			fog_col = env.volumetric_fog_albedo
			fog_aniso = env.volumetric_fog_anisotropy
		elif env.fog_enabled:
			fog_enabled = true
			fog_density = env.fog_density
			fog_col = env.fog_light_color
		if env.sky != null and env.sky.sky_material is ProceduralSkyMaterial:
			var psky: ProceduralSkyMaterial = env.sky.sky_material as ProceduralSkyMaterial
			sky_top = psky.sky_top_color
			sky_horizon = psky.sky_horizon_color
			ground_horizon = psky.ground_horizon_color

	var day_phase01: float = 0.38
	var weather_mode: String = "Clear"
	var anomalous_mode: String = "None"
	var water_style_id: int = 0
	var rain_intensity: float = 0.0
	var snow_intensity: float = 0.0
	var wet_gloss_01: float = 0.0
	var wind_vec := Vector3(1.5, 0.0, -0.8)

	if atmo_ctrl != null and atmo_ctrl.has_method("get_atmosphere_state"):
		var ast_raw: Variant = atmo_ctrl.call("get_atmosphere_state")
		if ast_raw is Dictionary:
			var ast: Dictionary = ast_raw as Dictionary
			day_phase01 = float(ast.get("day_phase01", day_phase01))

	if atmo_v2 != null and atmo_v2.has_method("get_weather_state"):
		var wst_raw: Variant = atmo_v2.call("get_weather_state")
		if wst_raw is Dictionary:
			var wst: Dictionary = wst_raw as Dictionary
			weather_mode = str(wst.get("everyday_weather", weather_mode))
			anomalous_mode = str(wst.get("anomalous_mode", anomalous_mode))
			day_phase01 = float(wst.get("day_phase01", day_phase01))
			water_style_id = int(wst.get("water_render_style", water_style_id))
			wet_gloss_01 = float(wst.get("wet_gloss_01", 0.0))
			snow_intensity = float(wst.get("snow_dusting_01", 0.0))
			var wv: Variant = wst.get("wind_vector", null)
			if wv is Vector3:
				wind_vec = wv as Vector3
			if bool(wst.get("volumetric_fog_enabled", false)):
				fog_enabled = true
				fog_density = float(wst.get("volumetric_fog_density", fog_density))
				fog_aniso = float(wst.get("volumetric_fog_anisotropy", fog_aniso))

	match weather_mode:
		"Storm":
			rain_intensity = maxf(0.95, wet_gloss_01)
		"Rain":
			rain_intensity = maxf(0.70, wet_gloss_01)
		"ValleyMist":
			rain_intensity = maxf(0.18, wet_gloss_01 * 0.5)
		"Snow":
			snow_intensity = maxf(0.75, snow_intensity)
			rain_intensity = 0.0
		_:
			rain_intensity = clampf(wet_gloss_01 * 0.35, 0.0, 1.0)

	var water_style: String = "stylized" if water_style_id == 1 else "optical"
	var sky_preset: String = _resolve_sky_preset(opts, day_phase01, weather_mode, wet_gloss_01, sun_dir.y)

	return {
		"sun_dir": _vec3_arr(sun_dir),
		"sun_color": _color_rgb_arr(sun_col),
		"sun_energy": _r4(sun_energy),
		"sun_shadow_enabled": shadow_enabled,
		"sky_preset": sky_preset,
		"sky_top_color": _color_rgb_arr(sky_top),
		"sky_horizon_color": _color_rgb_arr(sky_horizon),
		"ground_horizon_color": _color_rgb_arr(ground_horizon),
		"ambient_color": _color_rgb_arr(ambient_col),
		"ambient_energy": _r4(ambient_energy),
		"fog_enabled": fog_enabled,
		"fog_density": _r4(fog_density),
		"fog_color": _color_rgb_arr(fog_col),
		"fog_anisotropy": _r4(fog_aniso),
		"rain_intensity": _r4(rain_intensity),
		"snow_intensity": _r4(snow_intensity),
		"wet_gloss_01": _r4(wet_gloss_01),
		"wind_vector": _vec3_arr(wind_vec),
		"day_phase01": _r4(day_phase01),
		"weather_mode": weather_mode,
		"anomalous_mode": anomalous_mode,
		"water_style": water_style,
		"water_style_id": water_style_id,
		"tonemap_mode": tonemap_mode,
	}


func _resolve_sky_preset(
	opts: Dictionary,
	day_phase01: float,
	weather_mode: String,
	wet_gloss_01: float,
	sun_y: float
) -> String:
	var explicit: String = str(opts.get("sky_preset", "")).strip_edges().to_lower()
	if explicit in ["day", "sundown", "post_rain"]:
		return explicit
	if weather_mode in ["Rain", "Storm", "ValleyMist"] or wet_gloss_01 >= 0.25:
		return "post_rain"
	if (day_phase01 >= 0.68 and day_phase01 <= 0.88) or (day_phase01 >= 0.18 and day_phase01 <= 0.30) or (sun_y > -0.05 and sun_y < 0.32):
		return "sundown"
	return "day"


# ============================================================================
# Scene Tree Walker: GLB Instances, MultiMeshes, Dynamic Surfaces & Primitives
# ============================================================================

func _walk_scene_node(node: Node, parent_path: String, ctx: Dictionary) -> void:
	var node_name: String = str(node.name)
	if node_name == "_StagingReliefTiles" or node_name.begins_with("_RetiringHorizonRing_"):
		return
	var node_path: String = node_name if parent_path.is_empty() else ("%s/%s" % [parent_path, node_name])
	var name_lower: String = node_name.to_lower()

	# Detect engine-wide features for honest unsupported_effects disclosure
	if node is FogVolume:
		_has_fog_volume = true
	elif node is GPUParticles3D:
		_has_gpu_particles = true
	elif node.has_method("get_rd_lifetime_counts") and name_lower.contains("mpm"):
		_has_mpm_fluid = true
	elif name_lower.contains("vessel") or name_lower.contains("brigantine") or node.has_method("get_vessel_metrics"):
		_has_vessel_rig = true

	var next_ctx: Dictionary = ctx.duplicate(false)
	if name_lower == "firstpersonviewmodelroot" or name_lower == "viewmodelrig":
		next_ctx["in_viewmodel"] = true
	if name_lower == "avatarvisual":
		next_ctx["in_avatar"] = true
	if name_lower.contains("vessel") or name_lower.contains("brigantine") or node.has_method("get_vessel_metrics"):
		next_ctx["in_vessel"] = true
	if name_lower == "vfxpool" or name_lower.begins_with("debug"):
		next_ctx["in_vfx_or_debug"] = true

	var cur_xform: Transform3D = ctx["world_xform"] as Transform3D
	var cur_visible: bool = bool(ctx["effective_visible"])
	if node is Node3D:
		var n3: Node3D = node as Node3D
		cur_visible = cur_visible and n3.visible
		if bool(ctx["is_in_tree"]) and n3.is_inside_tree():
			cur_xform = n3.global_transform
		else:
			cur_xform = cur_xform * n3.transform
		next_ctx["world_xform"] = cur_xform
		next_ctx["effective_visible"] = cur_visible

		# Check if this Node3D is a real hydrated .glb asset root (or fallback root)
		if n3.has_meta("entry_id") and not (n3 is MultiMeshInstance3D):
			var eid: String = str(n3.get_meta("entry_id", "")).strip_edges()
			var hsrc: String = str(n3.get_meta("hydrated_from", "")).strip_edges()
			var raw_glb: String = str(n3.get_meta("glb_path", "")).strip_edges()
			var resolved: Dictionary = _resolve_glb_for_entry_id(eid, raw_glb)
			var glb_path: String = str(resolved.get("glb_path", ""))
			if hsrc.is_empty():
				hsrc = str(resolved.get("source", "fallback")) if not glb_path.is_empty() else "fallback"

			if not eid.is_empty() and hsrc != "fallback" and not glb_path.is_empty():
				var rec: Dictionary = _record_glb_instance(n3, node_path, cur_xform, cur_visible, eid, glb_path, hsrc, resolved, next_ctx)
				_glb_instances.append(rec)
				next_ctx["inside_hydrated_glb"] = true
			elif not eid.is_empty():
				var fb_bounds: AABB = _compute_subtree_world_aabb(n3, cur_xform)
				_fallback_instances.append({
					"asset_id": eid,
					"node_path": node_path,
					"hydrated_from": "fallback",
					"visible_in_tree": cur_visible,
					"world_pos": _vec3_arr(cur_xform.origin),
					"bounds": _aabb_dict(fb_bounds),
					"in_vertical_slice": _aabb_overlaps_slice(fb_bounds, cur_xform.origin),
				})

		# Check vessel rig coverage (real external hull GLB vs procedural box hull)
		if node.has_method("get_vessel_metrics"):
			var ext_hull: Variant = node.get("_external_hull")
			if ext_hull is Node3D and is_instance_valid(ext_hull):
				_vessel_real_count += 1
			else:
				_vessel_procedural_count += 1

	# Audit MultiMeshInstance3D batches
	if node is MultiMeshInstance3D:
		_process_multimesh_node(node as MultiMeshInstance3D, node_path, parent_path, cur_xform, cur_visible, next_ctx)
	# Audit MeshInstance3D nodes
	elif node is MeshInstance3D:
		_process_mesh_instance_node(node as MeshInstance3D, node_path, cur_xform, cur_visible, next_ctx)

	for child: Node in node.get_children():
		_walk_scene_node(child, node_path, next_ctx)


func _record_glb_instance(
	n3: Node3D,
	node_path: String,
	world_xform: Transform3D,
	visible_in_tree: bool,
	entry_id: String,
	glb_path: String,
	hydrated_from: String,
	resolved: Dictionary,
	ctx: Dictionary
) -> Dictionary:
	var lod_info: Dictionary = _detect_active_lod(n3)
	if bool(lod_info.get("multi_vis", false)):
		_lod_multi_vis_count += 1

	var mat_hint: String = _inspect_subtree_material_hint(n3)
	var world_bounds: AABB = _compute_subtree_world_aabb(n3, world_xform)
	var in_slice: bool = _aabb_overlaps_slice(world_bounds, world_xform.origin)
	var cat_hint: String = _refine_category_hint(entry_id, str(resolved.get("category", "")), node_path, ctx)

	if visible_in_tree:
		if cat_hint == "flora" or cat_hint == "tree":
			_tree_flora_real_count += 1
		elif cat_hint == "vessel":
			_vessel_real_count += 1

	return {
		"asset_id": entry_id,
		"glb_path": glb_path,
		"glb_rel_path": str(resolved.get("glb_rel_path", _res_to_repo_rel(glb_path))),
		"hydrated_from": hydrated_from,
		"node_path": node_path,
		"visible_in_tree": visible_in_tree,
		"world_transform_4x4": _xform_to_mat4(world_xform),
		"lod_level": int(lod_info.get("lod_level", 0)),
		"lod_multi_vis": bool(lod_info.get("multi_vis", false)),
		"material_hint": mat_hint,
		"bounds": _aabb_dict(world_bounds),
		"in_vertical_slice": in_slice,
		"category_hint": cat_hint,
	}


func _process_multimesh_node(
	mmi: MultiMeshInstance3D,
	node_path: String,
	parent_path: String,
	world_xform: Transform3D,
	visible_in_tree: bool,
	ctx: Dictionary
) -> void:
	var mm: MultiMesh = mmi.multimesh
	if mm == null:
		return
	var active_count: int = mm.instance_count
	if mm.visible_instance_count >= 0:
		active_count = mini(active_count, mm.visible_instance_count)
	if active_count <= 0:
		return

	var mesh: Mesh = mm.mesh
	var mesh_class: String = mesh.get_class() if mesh != null else "None"
	var eid: String = str(mmi.get_meta("entry_id", "")).strip_edges()
	var hsrc: String = str(mmi.get_meta("hydrated_from", "")).strip_edges()
	var raw_glb: String = str(mmi.get_meta("glb_path", "")).strip_edges()

	var part_info: Dictionary = _parse_multimesh_part_suffix(str(mmi.name))
	var part_index: int = int(part_info.get("part_index", 0))
	if eid.is_empty() and str(mmi.name).begins_with("MM_"):
		eid = str(part_info.get("stem", ""))
	if eid.is_empty():
		eid = str(mmi.name)

	var resolved: Dictionary = _resolve_glb_for_entry_id(eid, raw_glb)
	var glb_path: String = str(resolved.get("glb_path", ""))
	if hsrc.is_empty():
		if not glb_path.is_empty():
			hsrc = str(resolved.get("source", "catalog"))
		elif PRIMITIVE_MESH_TYPES.has(mesh_class):
			hsrc = "primitive_mesh"
		else:
			hsrc = "procedural_array_mesh"

	# Check if this is a secondary sub-mesh part (MM_<eid>_p1, _p2... or Hab_*_Near_P1, _P2...) of an already-packed GLB batch
	var hab_lod_tag: String = str(mmi.get_meta("habitat_lod", "")).strip_edges()
	var dedup_key: String = "%s::%s::%s::%d" % [parent_path, eid, hab_lod_tag, active_count]
	if part_index > 0 and not glb_path.is_empty() and hsrc != "fallback" and _mm_primary_by_key.has(dedup_key):
		var primary_idx: int = int(_mm_primary_by_key[dedup_key])
		if primary_idx >= 0 and primary_idx < _multimesh_batches.size():
			var pbatch: Dictionary = _multimesh_batches[primary_idx]
			pbatch["submesh_part_count"] = int(pbatch.get("submesh_part_count", 1)) + 1
			return

	var mat: Material = _pick_primary_material(mmi, mesh)
	var shader_role: String = _classify_shader_role(mat, node_path, mesh)
	var mat_hint: String = _classify_material_hint(mat, mesh)
	var cat_hint: String = _refine_category_hint(eid, str(resolved.get("category", "")), node_path, ctx)
	_record_material_stats(mat, mesh, shader_role)

	# Unpack transforms compactly (12 floats per instance = Godot basis XYZ + origin).
	# Under Godot 4.7 --headless (Dummy RenderingServer), MultiMesh.get_instance_transform()
	# returns Transform3D.IDENTITY; recover exact transforms from sidecar metadata, mm.buffer,
	# SeedCityDresser.get_placed_props(), or SeedMicroLandscapeRuntime._scatter_items.
	var export_count: int = active_count if _max_mm_per_batch <= 0 else mini(active_count, _max_mm_per_batch)
	var unpacked: Dictionary = _unpack_multimesh_transforms(mmi, mm, eid, world_xform, export_count)
	var transforms_12: Array = unpacked["transforms_12"] as Array
	var colors_rgb: Array = unpacked["colors_rgb"] as Array
	var use_colors: bool = bool(unpacked["has_colors"])
	var transform_source: String = str(unpacked["transform_source"])

	var mesh_aabb: AABB = mesh.get_aabb() if mesh != null else AABB(Vector3(-0.5, 0.0, -0.5), Vector3(1.0, 1.0, 1.0))
	var has_bounds: bool = false
	var union_min := Vector3(INF, INF, INF)
	var union_max := Vector3(-INF, -INF, -INF)
	var in_slice_count: int = 0
	var sx_min: float = float(_slice_bounds["x_min"])
	var sx_max: float = float(_slice_bounds["x_max"])
	var sz_min: float = float(_slice_bounds["z_min"])
	var sz_max: float = float(_slice_bounds["z_max"])
	var half_extent: Vector3 = mesh_aabb.size * 0.5
	var local_center: Vector3 = mesh_aabb.get_center()

	for i: int in range(export_count):
		var base: int = i * 12
		var bx := Vector3(float(transforms_12[base + 0]), float(transforms_12[base + 1]), float(transforms_12[base + 2]))
		var by := Vector3(float(transforms_12[base + 3]), float(transforms_12[base + 4]), float(transforms_12[base + 5]))
		var bz := Vector3(float(transforms_12[base + 6]), float(transforms_12[base + 7]), float(transforms_12[base + 8]))
		var org := Vector3(float(transforms_12[base + 9]), float(transforms_12[base + 10]), float(transforms_12[base + 11]))
		var wcenter: Vector3 = org + bx * local_center.x + by * local_center.y + bz * local_center.z
		var r_est: float = maxf(half_extent.x * bx.length(), maxf(half_extent.y * by.length(), half_extent.z * bz.length()))
		if not has_bounds:
			union_min = wcenter - Vector3(r_est, r_est, r_est)
			union_max = wcenter + Vector3(r_est, r_est, r_est)
			has_bounds = true
		else:
			union_min.x = minf(union_min.x, wcenter.x - r_est)
			union_min.y = minf(union_min.y, wcenter.y - r_est)
			union_min.z = minf(union_min.z, wcenter.z - r_est)
			union_max.x = maxf(union_max.x, wcenter.x + r_est)
			union_max.y = maxf(union_max.y, wcenter.y + r_est)
			union_max.z = maxf(union_max.z, wcenter.z + r_est)

		if (
			wcenter.x + r_est >= sx_min and wcenter.x - r_est <= sx_max
			and wcenter.z + r_est >= sz_min and wcenter.z - r_est <= sz_max
		):
			in_slice_count += 1

	var bounds_dict: Dictionary = {
		"min": _vec3_arr(union_min if has_bounds else world_xform.origin),
		"max": _vec3_arr(union_max if has_bounds else world_xform.origin),
	}

	if visible_in_tree and (cat_hint == "flora" or cat_hint == "tree"):
		if not glb_path.is_empty() and hsrc != "fallback" and hsrc != "procedural_array_mesh":
			_tree_flora_real_count += active_count
		else:
			_tree_flora_procedural_count += active_count

	# Audit PrimitiveMesh hidden inside a MultiMeshInstance3D!
	if PRIMITIVE_MESH_TYPES.has(mesh_class):
		var prim_reason_info: Dictionary = _classify_primitive_reason(
			mmi, node_path, mesh_class, shader_role, visible_in_tree, ctx
		)
		_primitive_entries.append({
			"node_path": node_path,
			"node_name": str(mmi.name),
			"mesh_type": mesh_class,
			"owner_class": "MultiMeshInstance3D",
			"instance_count": active_count,
			"in_slice_instance_count": in_slice_count,
			"world_pos": _vec3_arr(world_xform.origin),
			"size_m": _vec3_arr(mesh_aabb.size),
			"visible_in_tree": visible_in_tree,
			"cast_shadow": int(mmi.cast_shadow),
			"in_vertical_slice": in_slice_count > 0,
			"in_viewmodel": bool(ctx["in_viewmodel"]),
			"shader_role": shader_role,
			"reason": str(prim_reason_info["reason"]),
			"allowed": bool(prim_reason_info["allowed"]),
		})

	var batch_dict: Dictionary = {
		"asset_id": eid,
		"glb_path": glb_path,
		"glb_rel_path": str(resolved.get("glb_rel_path", _res_to_repo_rel(glb_path))),
		"hydrated_from": hsrc,
		"node_path": node_path,
		"visible_in_tree": visible_in_tree,
		"lod_level": 0,
		"submesh_part_count": 1,
		"mesh_class": mesh_class,
		"shader_role": shader_role,
		"material_hint": mat_hint,
		"category_hint": cat_hint,
		"instance_count": active_count,
		"exported_instance_count": export_count,
		"in_slice_instance_count": in_slice_count,
		"bounds": bounds_dict,
		"transform_stride": 12,
		"transform_format": "godot_basis_xyz_origin_12",
		"transform_source": transform_source,
		"transforms_12": transforms_12,
	}
	if use_colors:
		batch_dict["instance_colors_rgb"] = colors_rgb
	if mmi.has_meta("relief_category"):
		batch_dict["relief_category"] = str(mmi.get_meta("relief_category", ""))
	if mmi.has_meta("habitat_layer"):
		batch_dict["habitat_layer"] = int(mmi.get_meta("habitat_layer", -1))
	if mmi.has_meta("habitat_tile_key"):
		batch_dict["habitat_tile_key"] = str(mmi.get_meta("habitat_tile_key", ""))
	if not hab_lod_tag.is_empty():
		batch_dict["habitat_lod"] = hab_lod_tag

	var batch_idx: int = _multimesh_batches.size()
	_multimesh_batches.append(batch_dict)
	if part_index == 0 and not glb_path.is_empty():
		_mm_primary_by_key[dedup_key] = batch_idx


func _unpack_multimesh_transforms(
	mmi: MultiMeshInstance3D,
	mm: MultiMesh,
	entry_id: String,
	world_xform: Transform3D,
	export_count: int
) -> Dictionary:
	var transforms_12: Array = []
	transforms_12.resize(export_count * 12)
	var colors_rgb: Array = []
	var has_colors: bool = false

	# Tier A: Explicit sidecar metadata on MultiMeshInstance3D (headless-safe & zero-overhead)
	if mmi.has_meta("instance_transforms_12"):
		var raw12: Variant = mmi.get_meta("instance_transforms_12")
		if (raw12 is Array or raw12 is PackedFloat32Array) and raw12.size() >= export_count * 12:
			for i: int in range(export_count):
				var b: int = i * 12
				var local_xf := Transform3D(
					Basis(
						Vector3(float(raw12[b + 0]), float(raw12[b + 1]), float(raw12[b + 2])),
						Vector3(float(raw12[b + 3]), float(raw12[b + 4]), float(raw12[b + 5])),
						Vector3(float(raw12[b + 6]), float(raw12[b + 7]), float(raw12[b + 8]))
					),
					Vector3(float(raw12[b + 9]), float(raw12[b + 10]), float(raw12[b + 11]))
				)
				_write_xform12(transforms_12, b, world_xform * local_xf)
			return {"transforms_12": transforms_12, "colors_rgb": colors_rgb, "has_colors": false, "transform_source": "meta_instance_transforms_12"}

	if mmi.has_meta("instance_transforms"):
		var raw_xfs: Variant = mmi.get_meta("instance_transforms")
		if raw_xfs is Array and (raw_xfs as Array).size() >= export_count:
			var xarr: Array = raw_xfs as Array
			for i: int in range(export_count):
				var lxf: Transform3D = xarr[i] as Transform3D if (xarr[i] is Transform3D) else Transform3D.IDENTITY
				_write_xform12(transforms_12, i * 12, world_xform * lxf)
			return {"transforms_12": transforms_12, "colors_rgb": colors_rgb, "has_colors": false, "transform_source": "meta_instance_transforms"}

	# Primary path: query MultiMesh directly (exact on Metal/Vulkan; dummy identity under --headless)
	var non_identity_found: bool = false
	var probe_limit: int = mini(export_count, 8)
	for p: int in range(probe_limit):
		var pxf: Transform3D = mm.get_instance_transform(p)
		if pxf != Transform3D.IDENTITY:
			non_identity_found = true
			break

	if non_identity_found:
		if mm.use_colors:
			has_colors = true
			colors_rgb.resize(export_count * 3)
		for i: int in range(export_count):
			_write_xform12(transforms_12, i * 12, world_xform * mm.get_instance_transform(i))
			if has_colors:
				var c: Color = mm.get_instance_color(i)
				var cb: int = i * 3
				colors_rgb[cb + 0] = _r4(c.r)
				colors_rgb[cb + 1] = _r4(c.g)
				colors_rgb[cb + 2] = _r4(c.b)
		return {"transforms_12": transforms_12, "colors_rgb": colors_rgb, "has_colors": has_colors, "transform_source": "multimesh_gpu_buffer"}

	# Tier B: Check MultiMesh.buffer directly (packed 3x4 row-major floats per instance)
	var stride: int = 12 + (4 if mm.use_colors else 0) + (4 if mm.use_custom_data else 0)
	var buf: PackedFloat32Array = mm.buffer
	if buf.size() >= export_count * stride:
		var buf_nonzero: bool = false
		for p: int in range(mini(export_count, 8)):
			var bo: int = p * stride
			if absf(buf[bo + 3]) > 1e-5 or absf(buf[bo + 7]) > 1e-5 or absf(buf[bo + 11]) > 1e-5:
				buf_nonzero = true
				break
		if buf_nonzero:
			if mm.use_colors:
				has_colors = true
				colors_rgb.resize(export_count * 3)
			for i: int in range(export_count):
				var bo: int = i * stride
				var lxf := Transform3D(
					Basis(
						Vector3(buf[bo + 0], buf[bo + 4], buf[bo + 8]),
						Vector3(buf[bo + 1], buf[bo + 5], buf[bo + 9]),
						Vector3(buf[bo + 2], buf[bo + 6], buf[bo + 10])
					),
					Vector3(buf[bo + 3], buf[bo + 7], buf[bo + 11])
				)
				_write_xform12(transforms_12, i * 12, world_xform * lxf)
				if has_colors:
					var cb: int = i * 3
					colors_rgb[cb + 0] = _r4(buf[bo + 12])
					colors_rgb[cb + 1] = _r4(buf[bo + 13])
					colors_rgb[cb + 2] = _r4(buf[bo + 14])
			return {"transforms_12": transforms_12, "colors_rgb": colors_rgb, "has_colors": has_colors, "transform_source": "multimesh_packed_buffer"}

	# Tier C1: Recover verbatim world transforms from ancestor SeedCityDresser.get_placed_props()
	var dresser_anc: Node = _find_ancestor_with_method(mmi, "get_placed_props")
	if dresser_anc != null:
		var d_key: int = dresser_anc.get_instance_id()
		if not _city_dresser_mm_cache.has(d_key):
			_city_dresser_mm_cache[d_key] = _build_city_dresser_mm_cache(dresser_anc)
		var by_eid: Dictionary = _city_dresser_mm_cache[d_key] as Dictionary
		if by_eid.has(entry_id):
			var recs: Array = by_eid[entry_id] as Array
			if recs.size() >= export_count:
				for i: int in range(export_count):
					var xf_d: Transform3D = recs[i] as Transform3D
					_write_xform12(transforms_12, i * 12, world_xform * xf_d)
				return {"transforms_12": transforms_12, "colors_rgb": colors_rgb, "has_colors": false, "transform_source": "city_dresser_placed_props"}

	# Tier C2: Recover verbatim world transforms + tints from ancestor SeedMicroLandscapeRuntime._scatter_items
	var scatter_anc: Node = _find_ancestor_with_property(mmi, "_scatter_items")
	if scatter_anc != null and str(mmi.name).begins_with("Scatter_"):
		var s_key: int = scatter_anc.get_instance_id()
		if not _micro_scatter_mm_cache.has(s_key):
			_micro_scatter_mm_cache[s_key] = _build_micro_scatter_mm_cache(scatter_anc)
		var mkind: String = str(mmi.name).substr(8)
		var by_kind: Dictionary = _micro_scatter_mm_cache[s_key] as Dictionary
		if by_kind.has(mkind):
			var s_entries: Array = by_kind[mkind] as Array
			if s_entries.size() >= export_count:
				has_colors = true
				colors_rgb.resize(export_count * 3)
				for i: int in range(export_count):
					var se: Dictionary = s_entries[i] as Dictionary
					_write_xform12(transforms_12, i * 12, world_xform * (se["xform"] as Transform3D))
					var c: Color = se["color"] as Color
					var cb: int = i * 3
					colors_rgb[cb + 0] = _r4(c.r)
					colors_rgb[cb + 1] = _r4(c.g)
					colors_rgb[cb + 2] = _r4(c.b)
				return {"transforms_12": transforms_12, "colors_rgb": colors_rgb, "has_colors": true, "transform_source": "micro_landscape_scatter_items"}

	# Tier D: Honest fallback (Godot --headless dummy driver returned identity transforms)
	for i: int in range(export_count):
		_write_xform12(transforms_12, i * 12, world_xform)
	return {"transforms_12": transforms_12, "colors_rgb": colors_rgb, "has_colors": false, "transform_source": "headless_dummy_identity_fallback"}


func _build_city_dresser_mm_cache(dresser: Node) -> Dictionary:
	var out: Dictionary = {}
	var props_raw: Variant = dresser.call("get_placed_props")
	if not (props_raw is Array):
		return out
	var proto_cache_raw: Variant = dresser.get("_prototype_cache")
	var proto_cache: Dictionary = proto_cache_raw as Dictionary if (proto_cache_raw is Dictionary) else {}

	for p_raw: Variant in (props_raw as Array):
		if not (p_raw is Dictionary):
			continue
		var rec: Dictionary = p_raw as Dictionary
		if str(rec.get("mode", "")) != "multimesh":
			continue
		var eid: String = str(rec.get("entry_id", ""))
		if eid.is_empty():
			continue
		var lift: float = 0.010
		if proto_cache.has(eid) and proto_cache[eid] is Dictionary:
			var bounds_v: Variant = (proto_cache[eid] as Dictionary).get("bounds", null)
			if bounds_v is AABB:
				var b: AABB = bounds_v as AABB
				if eid == "c10_urb_irongrate_storm_drain":
					lift = -b.position.y + 0.004
				elif b.size.length_squared() >= 1e-5 and absf(b.position.y) <= 2.0:
					lift = -b.position.y + 0.010
		var pos: Vector3 = rec.get("pos", Vector3.ZERO) as Vector3
		var rot_y: float = float(rec.get("rot_y", 0.0))
		var scale_f: float = float(rec.get("scale", 1.0))
		var xf := Transform3D(
			Basis(Vector3.UP, rot_y).scaled(Vector3(scale_f, scale_f, scale_f)),
			pos + Vector3(0.0, lift, 0.0)
		)
		if not out.has(eid):
			out[eid] = []
		(out[eid] as Array).append(xf)
	return out


func _build_micro_scatter_mm_cache(micro_rt: Node) -> Dictionary:
	var out: Dictionary = {}
	var raw_items: Variant = micro_rt.get("_scatter_items")
	if not (raw_items is Array):
		return out
	for item_raw: Variant in (raw_items as Array):
		if not (item_raw is Dictionary):
			continue
		var item: Dictionary = item_raw as Dictionary
		if str(item.get("hydrated_from", "")) != "sculpted_multimesh":
			continue
		var kind: String = str(item.get("kind", ""))
		if kind.is_empty():
			continue
		var wpos: Vector3 = item.get("world_pos", Vector3.ZERO) as Vector3
		var yaw: float = float(item.get("yaw", 0.0))
		var sc: float = clampf(float(item.get("scale", 1.0)), 0.25, 2.5)
		var tint: Color = item.get("tint", Color(0.6, 0.6, 0.55, 1.0)) as Color
		var xf := Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3(sc, sc, sc)), wpos)
		if not out.has(kind):
			out[kind] = []
		(out[kind] as Array).append({"xform": xf, "color": tint})
	return out


func _find_ancestor_with_method(node: Node, method_name: String) -> Node:
	var cur: Node = node.get_parent()
	while cur != null:
		if cur.has_method(method_name):
			return cur
		cur = cur.get_parent()
	return null


func _find_ancestor_with_property(node: Node, prop_name: String) -> Node:
	var cur: Node = node.get_parent()
	while cur != null:
		if cur.get(prop_name) != null:
			return cur
		cur = cur.get_parent()
	return null


static func _write_xform12(arr: Array, base: int, xf: Transform3D) -> void:
	var bx: Vector3 = xf.basis.x
	var by: Vector3 = xf.basis.y
	var bz: Vector3 = xf.basis.z
	var org: Vector3 = xf.origin
	arr[base + 0] = _r4(bx.x)
	arr[base + 1] = _r4(bx.y)
	arr[base + 2] = _r4(bx.z)
	arr[base + 3] = _r4(by.x)
	arr[base + 4] = _r4(by.y)
	arr[base + 5] = _r4(by.z)
	arr[base + 6] = _r4(bz.x)
	arr[base + 7] = _r4(bz.y)
	arr[base + 8] = _r4(bz.z)
	arr[base + 9] = _r4(org.x)
	arr[base + 10] = _r4(org.y)
	arr[base + 11] = _r4(org.z)


func _process_mesh_instance_node(
	mi: MeshInstance3D,
	node_path: String,
	world_xform: Transform3D,
	visible_in_tree: bool,
	ctx: Dictionary
) -> void:
	var mesh: Mesh = mi.mesh
	if mesh == null:
		return

	var mesh_class: String = mesh.get_class()
	var mat: Material = _pick_primary_material(mi, mesh)
	var shader_role: String = _classify_shader_role(mat, node_path, mesh)
	_record_material_stats(mat, mesh, shader_role)

	var local_aabb: AABB = mesh.get_aabb()
	var world_aabb: AABB = world_xform * local_aabb
	var in_slice: bool = _aabb_overlaps_slice(world_aabb, world_xform.origin)

	# 1. PrimitiveMesh audit: ALWAYS audit every BoxMesh/CylinderMesh/SphereMesh/CapsuleMesh/PrismMesh!
	if PRIMITIVE_MESH_TYPES.has(mesh_class):
		var prim_reason_info: Dictionary = _classify_primitive_reason(
			mi, node_path, mesh_class, shader_role, visible_in_tree, ctx
		)
		var world_scale: Vector3 = world_xform.basis.get_scale().abs()
		_primitive_entries.append({
			"node_path": node_path,
			"node_name": str(mi.name),
			"mesh_type": mesh_class,
			"owner_class": "MeshInstance3D",
			"instance_count": 1,
			"in_slice_instance_count": 1 if in_slice else 0,
			"world_pos": _vec3_arr(world_xform.origin),
			"size_m": _vec3_arr(local_aabb.size * world_scale),
			"visible_in_tree": visible_in_tree,
			"cast_shadow": int(mi.cast_shadow),
			"in_vertical_slice": in_slice,
			"in_viewmodel": bool(ctx["in_viewmodel"]),
			"shader_role": shader_role,
			"reason": str(prim_reason_info["reason"]),
			"allowed": bool(prim_reason_info["allowed"]),
		})

		# If this primitive is a shader-driven volumetric waterfall curtain, ALSO expose it in dynamic_surfaces
		# so the WebGL2 proxy can render the waterfall volume!
		if shader_role == "seed_waterfall_volume" and visible_in_tree:
			_dynamic_surfaces.append(_build_dynamic_surface_record(mi, node_path, mesh, mat, shader_role, world_xform, world_aabb, in_slice))
		return

	# 2. Skip internal child meshes of an already-recorded hydrated .glb asset
	if bool(ctx["inside_hydrated_glb"]):
		return

	# 3. Record dynamic ArrayMesh / PlaneMesh surfaces (terrain, cobble, water, flora, horizon, micro-landscape, sails)
	if not visible_in_tree:
		return
	if mesh is ArrayMesh or mesh is PlaneMesh or not shader_role.begins_with("standard_pbr"):
		_dynamic_surfaces.append(_build_dynamic_surface_record(mi, node_path, mesh, mat, shader_role, world_xform, world_aabb, in_slice))


func _build_dynamic_surface_record(
	mi: MeshInstance3D,
	node_path: String,
	mesh: Mesh,
	mat: Material,
	shader_role: String,
	world_xform: Transform3D,
	world_aabb: AABB,
	in_slice: bool
) -> Dictionary:
	var surf_count: int = mesh.get_surface_count()
	var vert_count: int = 0
	var tri_count: int = 0
	var has_vcolor: bool = false
	var has_semantic_channels: bool = false
	if mesh is ArrayMesh:
		var am: ArrayMesh = mesh as ArrayMesh
		for s_idx: int in range(surf_count):
			var vlen: int = am.surface_get_array_len(s_idx)
			var ilen: int = am.surface_get_array_index_len(s_idx)
			vert_count += vlen
			tri_count += (ilen / 3) if ilen > 0 else (vlen / 3)
			var sfmt: int = am.surface_get_format(s_idx)
			if (sfmt & Mesh.ARRAY_FORMAT_COLOR) != 0:
				has_vcolor = true
			if ((sfmt & Mesh.ARRAY_FORMAT_CUSTOM0) != 0) and ((sfmt & Mesh.ARRAY_FORMAT_CUSTOM1) != 0):
				has_semantic_channels = true
	elif mesh is PrimitiveMesh:
		var pm: PrimitiveMesh = mesh as PrimitiveMesh
		var arrays: Array = pm.get_mesh_arrays()
		if arrays.size() > Mesh.ARRAY_VERTEX and arrays[Mesh.ARRAY_VERTEX] is PackedVector3Array:
			vert_count = (arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array).size()
		if arrays.size() > Mesh.ARRAY_INDEX and arrays[Mesh.ARRAY_INDEX] is PackedInt32Array:
			tri_count = (arrays[Mesh.ARRAY_INDEX] as PackedInt32Array).size() / 3
		else:
			tri_count = vert_count / 3

	var shader_path: String = ""
	var shader_params: Dictionary = {}
	var has_textures: bool = false
	var is_translucent: bool = false
	var mat_class: String = mat.get_class() if mat != null else "None"

	if mat is ShaderMaterial:
		var sm: ShaderMaterial = mat as ShaderMaterial
		if sm.shader != null:
			shader_path = sm.shader.resource_path
			var ulist: Array = sm.shader.get_shader_uniform_list()
			for u_raw: Variant in ulist:
				if not (u_raw is Dictionary):
					continue
				var uname: String = str((u_raw as Dictionary).get("name", ""))
				if uname.is_empty():
					continue
				var uval: Variant = sm.get_shader_parameter(uname)
				if uval != null:
					if uval is Texture:
						has_textures = true
					shader_params[uname] = _json_safe_variant(uval)
			var code_lower: String = sm.shader.code.to_lower()
			if code_lower.contains("blend_mix") or shader_role in ["seed_water_surface", "seed_waterfall_volume", "seed_glass", "seed_mist"]:
				is_translucent = true
	elif mat is BaseMaterial3D:
		var bm: BaseMaterial3D = mat as BaseMaterial3D
		has_textures = (bm.albedo_texture != null or bm.normal_texture != null or bm.roughness_texture != null)
		is_translucent = (bm.transparency != BaseMaterial3D.TRANSPARENCY_DISABLED)
		shader_params["albedo_color"] = _color_rgba_arr(bm.albedo_color)
		shader_params["roughness"] = _r4(bm.roughness)
		shader_params["metallic"] = _r4(bm.metallic)
		shader_params["vertex_color_use_as_albedo"] = bm.vertex_color_use_as_albedo

	var domain: String = _infer_surface_domain(node_path, shader_role)
	var parent_n: Node = mi.get_parent()
	var relief_cat: String = str(mi.get_meta("relief_category", ""))
	if relief_cat.is_empty() and parent_n != null and parent_n.has_meta("relief_category"):
		relief_cat = str(parent_n.get_meta("relief_category", ""))
	var rec: Dictionary = {
		"node_path": node_path,
		"node_name": str(mi.name),
		"mesh_class": mesh.get_class(),
		"shader_role": shader_role,
		"surface_domain": domain,
		"shader_path": shader_path,
		"shader_params": shader_params,
		"material_class": mat_class,
		"has_vertex_colors": has_vcolor,
		"has_semantic_channels": has_semantic_channels,
		"has_textures": has_textures,
		"is_translucent": is_translucent,
		"surface_count": surf_count,
		"vertex_count": vert_count,
		"triangle_count": tri_count,
		"world_transform_4x4": _xform_to_mat4(world_xform),
		"bounds": _aabb_dict(world_aabb),
		"in_vertical_slice": in_slice,
	}
	if not relief_cat.is_empty():
		rec["relief_category"] = relief_cat
	if mi.has_meta("horizon_ring_index"):
		rec["horizon_ring_index"] = int(mi.get_meta("horizon_ring_index", 0))
	elif parent_n != null and parent_n.has_meta("horizon_ring_index"):
		rec["horizon_ring_index"] = int(parent_n.get_meta("horizon_ring_index", 0))
	if parent_n != null and parent_n.has_meta("tile_x") and parent_n.has_meta("tile_z"):
		rec["tile_coords"] = [int(parent_n.get_meta("tile_x", 0)), int(parent_n.get_meta("tile_z", 0))]
		rec["lod"] = int(parent_n.get_meta("lod", 0))
	return rec


func _classify_primitive_reason(
	node: Node3D,
	node_path: String,
	mesh_type: String,
	shader_role: String,
	visible_in_tree: bool,
	ctx: Dictionary
) -> Dictionary:
	var path_lower: String = node_path.to_lower()

	# Explicit metadata opt-in ONLY for verified invisible / debug / shader volume cases
	if node.has_meta("seed_allowed_primitive_reason"):
		var custom_r: String = str(node.get_meta("seed_allowed_primitive_reason", "")).strip_edges()
		if not custom_r.is_empty() and (not visible_in_tree or custom_r.begins_with("debug_") or custom_r.begins_with("shader_volume_")):
			return {"reason": custom_r, "allowed": true}

	if not visible_in_tree:
		if bool(ctx["in_viewmodel"]):
			return {"reason": "fp_viewmodel_inactive_slot_placeholder", "allowed": false}
		return {"reason": "hidden_node_invisible", "allowed": true}

	if shader_role == "seed_waterfall_volume":
		return {"reason": "shader_driven_waterfall_volume", "allowed": true}

	if bool(ctx["in_vfx_or_debug"]):
		return {"reason": "vfx_or_debug_primitive", "allowed": true}

	if bool(ctx["in_viewmodel"]):
		if path_lower.contains("bucketwaterfill") or path_lower.contains("waterfill"):
			return {"reason": "fp_bucket_water_placeholder_box", "allowed": false}
		return {"reason": "fp_viewmodel_placeholder_%s" % mesh_type.to_lower(), "allowed": false}

	if bool(ctx["in_avatar"]):
		if node is GeometryInstance3D and (node as GeometryInstance3D).cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY:
			return {"reason": "avatar_placeholder_shadows_only_in_1p_visible_in_3p", "allowed": false}
		return {"reason": "avatar_placeholder_visible", "allowed": false}

	if bool(ctx["in_vessel"]):
		return {"reason": "vessel_procedural_hull_placeholder", "allowed": false}

	if path_lower.contains("waterwheelrig") or path_lower.contains("bucketcontroller") or path_lower.contains("proceduralbucket"):
		return {"reason": "hydro_rig_procedural_placeholder", "allowed": false}

	if path_lower.contains("canalcliff") or path_lower.contains("canalwall") or path_lower.contains("sluicegate") or path_lower.contains("sluicelever") or path_lower.contains("stonetrough"):
		return {"reason": "hydro_mill_scene_static_placeholder", "allowed": false}

	if path_lower.contains("door") or path_lower.contains("chest") or path_lower.contains("crate") or path_lower.contains("portal"):
		return {"reason": "interactable_or_prop_placeholder", "allowed": false}

	if path_lower.contains("fire") or path_lower.contains("ember") or path_lower.contains("flame") or path_lower.contains("smoke") or path_lower.contains("banner"):
		return {"reason": "destruction_or_vfx_solid_primitive", "allowed": false}

	if path_lower.contains("station") or path_lower.contains("forge") or path_lower.contains("alchemy") or path_lower.contains("cooking"):
		return {"reason": "craft_station_placeholder", "allowed": false}

	return {"reason": "unclassified_visible_primitive_placeholder", "allowed": false}


func _finalize_primitive_audit() -> Dictionary:
	var counts_by_type: Dictionary = {}
	for t: String in PRIMITIVE_MESH_TYPES:
		counts_by_type[t] = 0

	var total_nodes: int = 0
	var visible_nodes: int = 0
	var disallowed_total: int = 0
	var disallowed_in_slice: int = 0
	var disallowed_in_viewmodel: int = 0
	var allowed_count: int = 0

	for e: Dictionary in _primitive_entries:
		var mtype: String = str(e.get("mesh_type", "BoxMesh"))
		var icount: int = maxi(1, int(e.get("instance_count", 1)))
		counts_by_type[mtype] = int(counts_by_type.get(mtype, 0)) + icount
		total_nodes += 1
		if bool(e.get("visible_in_tree", false)):
			visible_nodes += 1
		if bool(e.get("allowed", false)):
			allowed_count += 1
		else:
			disallowed_total += 1
			if bool(e.get("in_vertical_slice", false)):
				disallowed_in_slice += 1
			if bool(e.get("in_viewmodel", false)):
				disallowed_in_viewmodel += 1

	return {
		"vertical_slice": _slice_bounds.duplicate(true),
		"total_primitives": total_nodes,
		"visible_primitives": visible_nodes,
		"disallowed_total": disallowed_total,
		"disallowed_in_vertical_slice": disallowed_in_slice,
		"disallowed_in_viewmodel": disallowed_in_viewmodel,
		"allowed_invisible_or_shader_volume": allowed_count,
		"counts_by_type": counts_by_type,
		"entries": _primitive_entries,
	}


# ============================================================================
# First-Person Viewmodel Extraction
# ============================================================================

func _extract_first_person_viewmodel(root_node: Node, player_node: Node) -> Dictionary:
	var vm_state: Dictionary = {}
	var vm_root: Node3D = null

	if player_node != null and is_instance_valid(player_node):
		if player_node.has_method("get_viewmodel_state"):
			var vraw: Variant = player_node.call("get_viewmodel_state")
			if vraw is Dictionary:
				vm_state = vraw as Dictionary
		if player_node.has_method("get_viewmodel_root"):
			var rraw: Variant = player_node.call("get_viewmodel_root")
			if rraw is Node3D and is_instance_valid(rraw):
				vm_root = rraw as Node3D

	if vm_root == null:
		vm_root = _find_node_by_name(root_node, "FirstPersonViewmodelRoot") as Node3D

	var active_slot: int = int(vm_state.get("slot", 1))
	var active_item_id: String = str(vm_state.get("item_id", "sword"))
	var active_item_name_zh: String = str(vm_state.get("item_name_zh", ""))
	var bucket_liters: float = float(vm_state.get("bucket_liters", 0.0))
	var bucket_max: float = float(vm_state.get("bucket_max_liters", 28.0))
	var bucket_fill_ratio: float = float(vm_state.get("bucket_fill_ratio", bucket_liters / maxf(1.0, bucket_max)))
	var bucket_water_vis: bool = bool(vm_state.get("bucket_water_visible", false))

	var fp_hands_glb: String = ""
	var fp_hands_asset_id: String = ""
	var held_weapon_glb: String = ""
	var held_weapon_asset_id: String = ""
	var grip_xform: Transform3D = Transform3D.IDENTITY
	var world_xform: Transform3D = Transform3D.IDENTITY
	var vm_prim_count: int = 0

	if vm_root != null and is_instance_valid(vm_root):
		world_xform = vm_root.global_transform if vm_root.is_inside_tree() else _compute_world_xform_relative(vm_root, root_node)
		var rig_node: Node3D = vm_root.get_node_or_null("ViewmodelRig") as Node3D
		if rig_node != null:
			grip_xform = rig_node.transform
		else:
			grip_xform = vm_root.transform

		# Detect explicit metadata / methods from V03-I (`FpHandRig`) and V03-J (`FpItemMount`)
		if vm_root.has_meta("fp_hands_glb"):
			fp_hands_glb = str(vm_root.get_meta("fp_hands_glb", ""))
		if vm_root.has_meta("fp_hands_asset_id"):
			fp_hands_asset_id = str(vm_root.get_meta("fp_hands_asset_id", ""))
		if vm_root.has_meta("held_weapon_glb"):
			held_weapon_glb = str(vm_root.get_meta("held_weapon_glb", ""))
		if vm_root.has_meta("held_weapon_asset_id"):
			held_weapon_asset_id = str(vm_root.get_meta("held_weapon_asset_id", ""))

		# Scan vm_root subtree for hands GLB and total primitives
		var scan_stack: Array[Node] = [vm_root]
		while not scan_stack.is_empty():
			var cur: Node = scan_stack.pop_back()
			var clow: String = str(cur.name).to_lower()
			if fp_hands_glb.is_empty() and (clow.contains("hand") or clow.contains("fp_arm") or clow.contains("fparms")):
				if cur.has_meta("glb_path"):
					fp_hands_glb = str(cur.get_meta("glb_path", ""))
					fp_hands_asset_id = str(cur.get_meta("entry_id", cur.get_meta("asset_id", "fp_hands")))
				elif cur.has_meta("fp_hands_glb"):
					fp_hands_glb = str(cur.get_meta("fp_hands_glb", ""))
					fp_hands_asset_id = str(cur.get_meta("entry_id", "fp_hands"))
			if cur is MeshInstance3D:
				var cmesh: Mesh = (cur as MeshInstance3D).mesh
				if cmesh != null and PRIMITIVE_MESH_TYPES.has(cmesh.get_class()):
					vm_prim_count += 1
			for ch: Node in cur.get_children():
				scan_stack.append(ch)

	# Inspect all 8 hotbar weapon/tool slots inside FirstPersonViewmodelRoot
	var slot_coverage: Array[Dictionary] = []
	var real_slot_count: int = 0
	var vm_nodes_map: Dictionary = {}
	if player_node != null and is_instance_valid(player_node):
		var raw_map: Variant = player_node.get("_fp_viewmodel_nodes")
		if raw_map is Dictionary:
			vm_nodes_map = raw_map as Dictionary

	for slot_def: Dictionary in HOTBAR_SLOTS:
		var s_num: int = int(slot_def["slot"])
		var item_id: String = str(slot_def["item_id"])
		var snode: Node = null
		if vm_nodes_map.has(item_id) and vm_nodes_map[item_id] is Node and is_instance_valid(vm_nodes_map[item_id]):
			snode = vm_nodes_map[item_id] as Node
		elif vm_root != null:
			for hint: String in (slot_def["node_hints"] as Array):
				snode = _find_node_by_name(vm_root, hint)
				if snode != null:
					break

		var s_glb: String = ""
		var s_eid: String = ""
		var s_prim: int = 0
		var s_meshes: int = 0
		if snode != null:
			var s_stack: Array[Node] = [snode]
			while not s_stack.is_empty():
				var sc: Node = s_stack.pop_back()
				if s_glb.is_empty() and sc.has_meta("glb_path"):
					var gcand: String = str(sc.get_meta("glb_path", "")).strip_edges()
					var hfrom: String = str(sc.get_meta("hydrated_from", "catalog"))
					if not gcand.is_empty() and hfrom != "fallback":
						s_glb = gcand
						s_eid = str(sc.get_meta("entry_id", sc.get_meta("asset_id", item_id)))
				if s_glb.is_empty() and sc.has_meta("entry_id"):
					var ecand: String = str(sc.get_meta("entry_id", "")).strip_edges()
					var hfrom2: String = str(sc.get_meta("hydrated_from", ""))
					if not ecand.is_empty() and hfrom2 != "fallback":
						var res_s: Dictionary = _resolve_glb_for_entry_id(ecand, "")
						if not str(res_s.get("glb_path", "")).is_empty():
							s_glb = str(res_s["glb_path"])
							s_eid = ecand
				if sc is MeshInstance3D:
					var smesh: Mesh = (sc as MeshInstance3D).mesh
					if smesh != null:
						s_meshes += 1
						if PRIMITIVE_MESH_TYPES.has(smesh.get_class()):
							s_prim += 1
				for ch: Node in sc.get_children():
					s_stack.append(ch)

		var uses_real_glb: bool = (not s_glb.is_empty()) and (s_prim == 0)
		if uses_real_glb:
			real_slot_count += 1
		if item_id == active_item_id and held_weapon_glb.is_empty() and not s_glb.is_empty():
			held_weapon_glb = s_glb
			held_weapon_asset_id = s_eid

		slot_coverage.append({
			"slot": s_num,
			"item_id": item_id,
			"mounted": snode != null,
			"uses_real_glb": uses_real_glb,
			"glb_path": s_glb,
			"glb_rel_path": _res_to_repo_rel(s_glb),
			"asset_id": s_eid,
			"primitive_mesh_count": s_prim,
			"mesh_count": s_meshes,
		})

	return {
		"mounted": vm_root != null and is_instance_valid(vm_root),
		"visible": vm_root.visible if (vm_root != null and is_instance_valid(vm_root)) else bool(vm_state.get("visible", false)),
		"active_slot": active_slot,
		"active_item_id": active_item_id,
		"active_item_name_zh": active_item_name_zh,
		"fp_hands_glb": fp_hands_glb,
		"fp_hands_asset_id": fp_hands_asset_id,
		"held_weapon_glb": held_weapon_glb,
		"held_weapon_asset_id": held_weapon_asset_id,
		"grip_transform": _xform_to_mat4(grip_xform),
		"world_transform_4x4": _xform_to_mat4(world_xform),
		"bucket_liters": _r4(bucket_liters),
		"bucket_max_liters": _r4(bucket_max),
		"bucket_fill_ratio": _r4(bucket_fill_ratio),
		"bucket_water_visible": bucket_water_vis,
		"action_kind": str(vm_state.get("action_kind", "idle")),
		"action_active": bool(vm_state.get("action_active", false)),
		"slot_coverage": slot_coverage,
		"real_slot_count": real_slot_count,
		"total_slots": HOTBAR_SLOTS.size(),
		"viewmodel_primitive_count": vm_prim_count,
	}


# ============================================================================
# Live Freeport SeedHud + Dialogue/Panels + UI Compliance Audit
# ============================================================================

func _extract_hud_snapshot(root_node: Node) -> Dictionary:
	var hud_node: Node = root_node.get_node_or_null("SeedHud")
	if hud_node == null:
		hud_node = _find_node_with_method(root_node, "get_hud_snapshot")

	var snap: Dictionary = {}
	if hud_node != null and hud_node.has_method("get_hud_snapshot"):
		var raw: Variant = hud_node.call("get_hud_snapshot")
		if raw is Dictionary:
			snap = _sanitize_dict_for_json(raw as Dictionary)

	# Augment with live NPC dialogue state
	var dialogue_state: Dictionary = {
		"is_open": false,
		"speaker": "",
		"line": "",
		"choice_count": 0,
		"choices": [],
	}
	if hud_node != null:
		if hud_node.has_method("is_npc_dialogue_open"):
			dialogue_state["is_open"] = bool(hud_node.call("is_npc_dialogue_open"))
		if hud_node.has_method("get_dialogue_choice_count"):
			dialogue_state["choice_count"] = int(hud_node.call("get_dialogue_choice_count"))
		var sp_lbl: Variant = hud_node.get("_dialogue_speaker_label")
		if sp_lbl is Label:
			dialogue_state["speaker"] = (sp_lbl as Label).text
		var ln_lbl: Variant = hud_node.get("_dialogue_line_label")
		if ln_lbl is Label:
			dialogue_state["line"] = (ln_lbl as Label).text
		var raw_ch: Variant = hud_node.get("_dialogue_choices")
		if raw_ch is Array:
			var ch_out: Array[Dictionary] = []
			for c_raw: Variant in (raw_ch as Array):
				if c_raw is Dictionary:
					var cd: Dictionary = c_raw as Dictionary
					ch_out.append({
						"id": str(cd.get("id", "")),
						"label": str(cd.get("label", "")),
					})
			dialogue_state["choices"] = ch_out
	snap["dialogue"] = dialogue_state

	# Audit live Control layout under SeedHud (and any LaunchMenu / UI CanvasLayer)
	var ui_roots: Array[Node] = []
	if hud_node != null:
		ui_roots.append(hud_node)
	else:
		for ch: Node in root_node.get_children():
			if ch is CanvasLayer or ch is Control:
				ui_roots.append(ch)
	snap["ui_layout_audit"] = _audit_ui_controls(ui_roots)
	return snap


func _audit_ui_controls(ui_roots: Array[Node]) -> Dictionary:
	var controls: Array[Dictionary] = []
	var blur_violations: Array[Dictionary] = []
	var label_overflows: Array[Dictionary] = []
	var visible_count: int = 0
	var freeport_hits: int = 0
	var total_styled_panels: int = 0

	for uroot: Node in ui_roots:
		var stack: Array[Dictionary] = [{"node": uroot, "path": str(uroot.name), "vis": true}]
		while not stack.is_empty():
			var item: Dictionary = stack.pop_back() as Dictionary
			var cur: Node = item["node"] as Node
			var cpath: String = str(item["path"])
			var cur_vis: bool = bool(item["vis"])
			if cur is CanvasItem:
				cur_vis = cur_vis and (cur as CanvasItem).visible
			elif cur is CanvasLayer:
				cur_vis = cur_vis and (cur as CanvasLayer).visible

			if cur is BackBufferCopy:
				blur_violations.append({
					"node_path": cpath,
					"reason": "ui_back_buffer_copy_blur_forbidden",
				})

			if cur is Control:
				var ctrl: Control = cur as Control
				# Check shader blur violations on any UI Control
				if ctrl.material is ShaderMaterial:
					var sm: ShaderMaterial = ctrl.material as ShaderMaterial
					var spath: String = sm.shader.resource_path.to_lower() if sm.shader != null else ""
					var scode: String = sm.shader.code.to_lower() if sm.shader != null else ""
					if spath.contains("blur") or scode.contains("hint_screen_texture") or scode.contains("screen_texture") or scode.contains("blur"):
						blur_violations.append({
							"node_path": cpath,
							"shader_path": spath,
							"reason": "ui_blur_shader_forbidden",
						})

				# Detect Freeport theme usage
				if ctrl.has_meta("freeport_theme") or (ctrl.theme != null and ctrl.theme.resource_path.to_lower().contains("freeport")):
					freeport_hits += 1
				if ctrl is PanelContainer or ctrl is Panel:
					total_styled_panels += 1
					var sb: StyleBox = ctrl.get_theme_stylebox("panel")
					if sb is StyleBoxFlat:
						var hex_rgb: String = (sb as StyleBoxFlat).bg_color.to_html(false).to_lower()
						if FREEPORT_PALETTE_HEX.has(hex_rgb):
							freeport_hits += 1

				if cur_vis:
					visible_count += 1
					var rect: Rect2 = ctrl.get_global_rect() if ctrl.is_inside_tree() else Rect2(ctrl.position, ctrl.size)
					var entry: Dictionary = {
						"name": str(ctrl.name),
						"class": ctrl.get_class(),
						"path": cpath,
						"rect": [_r4(rect.position.x), _r4(rect.position.y), _r4(rect.size.x), _r4(rect.size.y)],
						"custom_min_size": [_r4(ctrl.custom_minimum_size.x), _r4(ctrl.custom_minimum_size.y)],
					}
					if ctrl is Label:
						var lbl: Label = ctrl as Label
						var min_sz: Vector2 = lbl.get_combined_minimum_size()
						entry["text"] = lbl.text
						entry["font_size"] = lbl.get_theme_font_size("font_size")
						entry["clip_text"] = lbl.clip_text
						entry["autowrap_mode"] = int(lbl.autowrap_mode)
						entry["min_size"] = [_r4(min_sz.x), _r4(min_sz.y)]

						# Check fixed-height label overflow / truncation traps
						var fixed_h: bool = lbl.custom_minimum_size.y > 0.0 and lbl.size_flags_vertical == Control.SIZE_SHRINK_BEGIN
						var clipped_text: bool = lbl.clip_text or (lbl.text_overrun_behavior != TextServer.OVERRUN_NO_TRIMMING)
						var rect_smaller_than_min: bool = (rect.size.y > 1.0 and min_sz.y > rect.size.y + 2.0)
						if rect_smaller_than_min or (lbl.custom_minimum_size.y > 0.0 and clipped_text and lbl.autowrap_mode == TextServer.AUTOWRAP_OFF):
							label_overflows.append({
								"node_path": cpath,
								"text_len": lbl.text.length(),
								"rect_h": _r4(rect.size.y),
								"min_h": _r4(min_sz.y),
								"custom_min_h": _r4(lbl.custom_minimum_size.y),
								"clip_text": lbl.clip_text,
								"fixed_h": fixed_h,
								"reason": "label_height_smaller_than_min" if rect_smaller_than_min else "fixed_height_clipped_label",
							})
					elif ctrl is Button:
						entry["text"] = (ctrl as Button).text
					controls.append(entry)

			var children: Array[Node] = cur.get_children()
			for idx: int in range(children.size() - 1, -1, -1):
				var ch: Node = children[idx]
				stack.append({
					"node": ch,
					"path": "%s/%s" % [cpath, str(ch.name)],
					"vis": cur_vis,
				})

	controls.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("path", "")) < str(b.get("path", ""))
	)
	blur_violations.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("node_path", "")) < str(b.get("node_path", ""))
	)
	label_overflows.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("node_path", "")) < str(b.get("node_path", ""))
	)

	return {
		"visible_control_count": visible_count,
		"blur_violation_count": blur_violations.size(),
		"blur_violations": blur_violations,
		"fixed_height_label_overflow_count": label_overflows.size(),
		"fixed_height_label_overflows": label_overflows,
		"freeport_theme_detected": freeport_hits > 0,
		"freeport_token_hits": freeport_hits,
		"styled_panel_count": total_styled_panels,
		"controls": controls,
	}


# ============================================================================
# Unsupported Forward+ Effects Manifest (Astra L2 Honesty Rule)
# ============================================================================

func _build_unsupported_effects(root_node: Node, lighting_data: Dictionary) -> Array[Dictionary]:
	var effects: Array[Dictionary] = []
	var world_env: WorldEnvironment = _find_node_of_class(root_node, "WorldEnvironment") as WorldEnvironment
	var env: Environment = world_env.environment if (world_env != null and world_env.environment != null) else null

	if env != null and (env.ssil_enabled or env.sdfgi_enabled):
		effects.append({
			"effect_id": "forward_plus_ssil_sdfgi_bounce",
			"godot_feature": "Environment.ssil_enabled / sdfgi_enabled (Forward+)",
			"proxy_status": "approximated_hemisphere_ambient",
			"detail": "L2 WebGL2 proxy approximates indirect GI bounce with analytic hemisphere ambient lighting; hardware SSIL/SDFGI requires L3 native Metal/Vulkan.",
		})

	if env != null and env.ssao_enabled:
		effects.append({
			"effect_id": "forward_plus_ssao",
			"godot_feature": "Environment.ssao_enabled (Forward+)",
			"proxy_status": "approximated_baked_voxel_ao",
			"detail": "L2 WebGL2 proxy relies on baked voxel albedo_ao alpha channel instead of screen-space Forward+ SSAO.",
		})

	if bool(lighting_data.get("fog_enabled", false)) or _has_fog_volume:
		effects.append({
			"effect_id": "forward_plus_volumetric_fog_froxels",
			"godot_feature": "Environment.volumetric_fog_enabled / FogVolume",
			"proxy_status": "approximated_analytic_distance_height_fog",
			"detail": "3D froxel volumetric fog, god-rays, and localized FogVolume density fields are approximated as analytic height/distance fog in L2 WebGL2.",
		})

	if _active_shader_paths.has("seed_clouds") or root_node.get_node_or_null("AtmosphereController") != null:
		effects.append({
			"effect_id": "volumetric_cloud_raymarching",
			"godot_feature": "seed_clouds.gdshader sky raymarching",
			"proxy_status": "approximated_procedural_sky_dome",
			"detail": "Raymarched volumetric cloud deck with temporal reprojection is approximated by a procedural sky gradient in L2 WebGL2.",
		})

	if _has_mpm_fluid or root_node.get_node_or_null("HydroMillAnchor/FluidMPMController") != null:
		effects.append({
			"effect_id": "rd_compute_mls_mpm_fluid_compositing",
			"godot_feature": "RenderingDevice MLS-MPM compute + bilateral depth splat CompositorEffect",
			"proxy_status": "omitted_compute_splat_surface_proxy_only",
			"detail": "Vulkan/Metal RenderingDevice MLS-MPM particle depth-splat compositing runs only in native L3 Forward+ desktop.",
		})

	if _active_shader_paths.has("seed_water_surface") or _active_shader_paths.has("seed_waterfall_volume"):
		effects.append({
			"effect_id": "screen_space_water_refraction_and_caustics",
			"godot_feature": "seed_water_surface.gdshader / seed_waterfall_volume.gdshader depth & screen refraction",
			"proxy_status": "approximated_webgl2_water_shader",
			"detail": "Godot depth-texture absorption, screen-space refraction, and compute caustics are approximated in the L2 WebGL2 water material.",
		})

	if bool(lighting_data.get("sun_shadow_enabled", false)):
		effects.append({
			"effect_id": "godot_cascaded_shadow_maps_pcf",
			"godot_feature": "DirectionalLight3D 4-split PSSM cascades (Forward+)",
			"proxy_status": "approximated_single_shadow_map",
			"detail": "L2 WebGL2 uses a bounded single/dual directional shadow map instead of Godot 4-split PSSM cascades.",
		})

	if _has_gpu_particles:
		effects.append({
			"effect_id": "gpu_compute_soft_particles",
			"godot_feature": "GPUParticles3D (seed_particles.gdshader / seed_soft_particle.gdshader)",
			"proxy_status": "omitted_or_billboard_proxy",
			"detail": "GPU-simulated precipitation, mist, and spark particle systems are not executed frame-by-frame in the static L2 WebGL2 proxy.",
		})

	if env != null and env.glow_enabled:
		effects.append({
			"effect_id": "forward_plus_hdr_bloom_tonemap",
			"godot_feature": "Environment.glow_enabled + ACES/Filmic HDR pipeline",
			"proxy_status": "approximated_filmic_tonemap_no_multi_mip_bloom",
			"detail": "Multi-mip HDR bloom is approximated via ACES tone mapping without full-chain Forward+ glow mipmaps.",
		})

	effects.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("effect_id", "")) < str(b.get("effect_id", ""))
	)
	return effects


# ============================================================================
# Coverage Metrics Aggregation
# ============================================================================

func _build_coverage_metrics(
	viewmodel_data: Dictionary,
	primitive_audit: Dictionary,
	hud_data: Dictionary
) -> Dictionary:
	var unique_ids: Dictionary = {}
	for g: Dictionary in _glb_instances:
		unique_ids[str(g.get("asset_id", ""))] = true

	var mm_total: int = 0
	var mm_real_glb: int = 0
	var mm_proc: int = 0
	for m: Dictionary in _multimesh_batches:
		var cnt: int = int(m.get("instance_count", 0))
		mm_total += cnt
		var gpath: String = str(m.get("glb_path", ""))
		var hfrom: String = str(m.get("hydrated_from", ""))
		if not gpath.is_empty() and hfrom != "fallback" and hfrom != "procedural_array_mesh" and hfrom != "primitive_mesh":
			mm_real_glb += cnt
			unique_ids[str(m.get("asset_id", ""))] = true
		else:
			mm_proc += cnt

	var sorted_unique_ids: Array[String] = []
	for k: Variant in unique_ids.keys():
		var ks: String = str(k)
		if not ks.is_empty():
			sorted_unique_ids.append(ks)
	sorted_unique_ids.sort()

	var ui_audit: Dictionary = hud_data.get("ui_layout_audit", {}) as Dictionary
	return {
		"catalog_manifest_present": bool(_catalog_stats.get("manifest_present", false)),
		"catalog_manifest_entry_count": int(_catalog_stats.get("manifest_entry_count", 0)),
		"scanned_glb_files_on_disk": int(_catalog_stats.get("scanned_glb_count", 0)),
		"hydrated_glb_instance_count": _glb_instances.size(),
		"hydrated_unique_asset_count": sorted_unique_ids.size(),
		"hydrated_unique_asset_ids": sorted_unique_ids,
		"multimesh_batch_count": _multimesh_batches.size(),
		"multimesh_total_instances": mm_total,
		"multimesh_real_glb_instances": mm_real_glb,
		"multimesh_procedural_instances": mm_proc,
		"total_real_glb_draw_instances": _glb_instances.size() + mm_real_glb,
		"fallback_instance_count": _fallback_instances.size(),
		"dynamic_surface_count": _dynamic_surfaces.size(),
		"shader_role_counts": _shader_role_counts.duplicate(true),
		"tree_flora_real_glb_count": _tree_flora_real_count,
		"tree_flora_procedural_count": _tree_flora_procedural_count,
		"real_vessel_count": _vessel_real_count,
		"procedural_vessel_count": _vessel_procedural_count,
		"fp_real_weapon_slot_count": int(viewmodel_data.get("real_slot_count", 0)),
		"fp_total_weapon_slots": int(viewmodel_data.get("total_slots", 8)),
		"fp_hands_real_glb": not str(viewmodel_data.get("fp_hands_glb", "")).is_empty(),
		"lod_multi_vis_count": _lod_multi_vis_count,
		"primitive_disallowed_total": int(primitive_audit.get("disallowed_total", 0)),
		"primitive_disallowed_in_vertical_slice": int(primitive_audit.get("disallowed_in_vertical_slice", 0)),
		"primitive_disallowed_in_viewmodel": int(primitive_audit.get("disallowed_in_viewmodel", 0)),
		"ui_blur_violations": int(ui_audit.get("blur_violation_count", 0)),
		"ui_fixed_height_label_overflows": int(ui_audit.get("fixed_height_label_overflow_count", 0)),
		"ui_freeport_theme_detected": bool(ui_audit.get("freeport_theme_detected", false)),
		"material_coverage": _material_stats.duplicate(true),
	}


# ============================================================================
# Helper Functions (LOD, Materials, Bounds, Shaders, Canonical Hashing)
# ============================================================================

func _detect_active_lod(asset_root: Node3D) -> Dictionary:
	var active_lod: int = 0
	var multi_vis: bool = false
	if asset_root.has_meta("lod_nodes"):
		var lod_map_raw: Variant = asset_root.get_meta("lod_nodes")
		if lod_map_raw is Dictionary:
			var lod_map: Dictionary = lod_map_raw as Dictionary
			var vis_tiers: Array[int] = []
			for tier: int in [0, 1, 2]:
				var group_raw: Variant = lod_map.get(tier, [])
				if group_raw is Array:
					for n_raw: Variant in (group_raw as Array):
						if n_raw is Node3D and is_instance_valid(n_raw) and (n_raw as Node3D).visible:
							vis_tiers.append(tier)
							break
			if not vis_tiers.is_empty():
				active_lod = vis_tiers[0]
				multi_vis = vis_tiers.size() > 1
	return {"lod_level": active_lod, "multi_vis": multi_vis}


func _inspect_subtree_material_hint(root_n: Node3D) -> String:
	var has_voxel_atlas: bool = false
	var has_eye_cornea: bool = false
	var has_textured: bool = false
	var has_vcolor: bool = false
	var stack: Array[Node] = [root_n]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Node3D and cur != root_n and not (cur as Node3D).visible:
			continue
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.mesh != null:
				var mat: Material = _pick_primary_material(mi, mi.mesh)
				var h: String = _classify_material_hint(mat, mi.mesh)
				if h == "voxel_atlas" or h == "voxel_atlas_translucent":
					has_voxel_atlas = true
				elif h == "eye_cornea":
					has_eye_cornea = true
				elif h == "standard_pbr_textured":
					has_textured = true
				elif h == "standard_pbr_vertex_color":
					has_vcolor = true
		for ch: Node in cur.get_children():
			stack.append(ch)
	if has_voxel_atlas and has_eye_cornea:
		return "voxel_atlas_with_eye_cornea"
	if has_voxel_atlas:
		return "voxel_atlas"
	if has_textured:
		return "standard_pbr_textured"
	if has_vcolor:
		return "standard_pbr_vertex_color"
	return "standard_pbr"


func _pick_primary_material(geo: GeometryInstance3D, mesh: Mesh) -> Material:
	if geo.material_override != null:
		return geo.material_override
	if geo is MeshInstance3D:
		var mi: MeshInstance3D = geo as MeshInstance3D
		if mesh != null and mesh.get_surface_count() > 0:
			return mi.get_active_material(0)
	if mesh != null and mesh.get_surface_count() > 0:
		return mesh.surface_get_material(0)
	return null


func _classify_shader_role(mat: Material, node_path: String, mesh: Mesh) -> String:
	var role: String = "standard_pbr"
	if mat is ShaderMaterial:
		var sm: ShaderMaterial = mat as ShaderMaterial
		var spath: String = sm.shader.resource_path.to_lower() if sm.shader != null else ""
		if spath.ends_with("capital_cobble_relief.gdshader"):
			role = "capital_cobble_relief"
		elif spath.ends_with("seed_terrain_triplanar_pbr.gdshader") or spath.ends_with("seed_terrain_surface.gdshader") or spath.ends_with("seed_horizon_surface.gdshader"):
			role = "seed_terrain_triplanar_pbr"
		elif spath.ends_with("seed_water_surface.gdshader") or spath.ends_with("river_surface.gdshader"):
			role = "seed_water_surface"
		elif spath.ends_with("seed_waterfall_volume.gdshader"):
			role = "seed_waterfall_volume"
		elif spath.ends_with("seed_flora_sprig_wind.gdshader") or spath.ends_with("vegetation_wind.gdshader"):
			role = "seed_flora_sprig_wind"
		elif spath.ends_with("voxel_atlas.gdshader") or spath.ends_with("voxel_atlas_translucent.gdshader"):
			role = "voxel_atlas"
		elif spath.ends_with("seed_surface.gdshader"):
			role = "seed_surface"
		elif spath.ends_with("seed_glass.gdshader"):
			role = "seed_glass"
		elif spath.ends_with("seed_mist.gdshader"):
			role = "seed_mist"
		elif spath.ends_with("seed_clouds.gdshader"):
			role = "seed_clouds"
		elif spath.ends_with("distance_haze.gdshader"):
			role = "distance_haze"
		elif not spath.is_empty():
			role = spath.get_file().get_basename()
		elif sm.shader != null and (sm.shader.code.contains("seed_horizon_aerial") or sm.shader.code.contains("seed_apply_unified_aerial_perspective")):
			role = "seed_horizon_aerial"
		else:
			role = "custom_shader_inline"
		_active_shader_paths[role] = true
	elif mat is BaseMaterial3D:
		var bm: BaseMaterial3D = mat as BaseMaterial3D
		if bm.albedo_texture != null:
			role = "standard_pbr_textured"
		elif bm.vertex_color_use_as_albedo or _mesh_has_vertex_colors(mesh):
			role = "standard_pbr_vertex_color"
		else:
			role = "standard_pbr_flat"
	else:
		if _mesh_has_vertex_colors(mesh):
			role = "standard_pbr_vertex_color"
		else:
			role = "unassigned_material"
	return role


func _classify_material_hint(mat: Material, mesh: Mesh) -> String:
	if mat is ShaderMaterial:
		var sm: ShaderMaterial = mat as ShaderMaterial
		var spath: String = sm.shader.resource_path.to_lower() if sm.shader != null else ""
		if spath.ends_with("voxel_atlas_translucent.gdshader"):
			return "voxel_atlas_translucent"
		if spath.ends_with("voxel_atlas.gdshader"):
			return "voxel_atlas"
		if spath.contains("eye"):
			return "eye_cornea"
		if not spath.is_empty():
			return spath.get_file().get_basename()
		return "shader_material"
	if mat is BaseMaterial3D:
		var bm: BaseMaterial3D = mat as BaseMaterial3D
		if bm.albedo_texture != null:
			return "standard_pbr_textured"
		if bm.vertex_color_use_as_albedo or _mesh_has_vertex_colors(mesh):
			return "standard_pbr_vertex_color"
		return "standard_pbr_flat"
	return "default_material"


func _record_material_stats(mat: Material, mesh: Mesh, shader_role: String) -> void:
	_shader_role_counts[shader_role] = int(_shader_role_counts.get(shader_role, 0)) + 1
	if mat is ShaderMaterial:
		_material_stats["shader_material_meshes"] = int(_material_stats["shader_material_meshes"]) + 1
		if shader_role == "voxel_atlas":
			_material_stats["voxel_atlas_meshes"] = int(_material_stats["voxel_atlas_meshes"]) + 1
		var sm: ShaderMaterial = mat as ShaderMaterial
		if sm.shader != null:
			for u_raw: Variant in sm.shader.get_shader_uniform_list():
				if u_raw is Dictionary:
					var uv: Variant = sm.get_shader_parameter(str((u_raw as Dictionary).get("name", "")))
					if uv is Texture:
						_material_stats["textured_meshes"] = int(_material_stats["textured_meshes"]) + 1
						break
	elif mat is BaseMaterial3D:
		_material_stats["standard_material_meshes"] = int(_material_stats["standard_material_meshes"]) + 1
		var bm: BaseMaterial3D = mat as BaseMaterial3D
		if bm.albedo_texture != null:
			_material_stats["textured_meshes"] = int(_material_stats["textured_meshes"]) + 1
		elif bm.vertex_color_use_as_albedo or _mesh_has_vertex_colors(mesh):
			_material_stats["vertex_color_meshes"] = int(_material_stats["vertex_color_meshes"]) + 1
		else:
			_material_stats["untextured_flat_meshes"] = int(_material_stats["untextured_flat_meshes"]) + 1
	else:
		_material_stats["untextured_flat_meshes"] = int(_material_stats["untextured_flat_meshes"]) + 1


func _mesh_has_vertex_colors(mesh: Mesh) -> bool:
	if not (mesh is ArrayMesh):
		return false
	var am: ArrayMesh = mesh as ArrayMesh
	if am.get_surface_count() <= 0:
		return false
	return (am.surface_get_format(0) & Mesh.ARRAY_FORMAT_COLOR) != 0


func _infer_surface_domain(node_path: String, shader_role: String) -> String:
	var p: String = node_path.to_lower()
	if p.contains("mountaincitypatch") or p.contains("/plinths/") or p.contains("/retainingwalls/") or p.contains("/climbingstreets/") or p.contains("/vaultedbridges/"):
		return "mountain_city_masonry"
	if shader_role == "capital_cobble_relief" or p.contains("capitalterrace"):
		return "capital_terrace"
	if shader_role == "seed_waterfall_volume" or p.contains("waterfall"):
		return "waterfall"
	if shader_role == "seed_water_surface" or p.contains("water"):
		return "water"
	if shader_role == "seed_flora_sprig_wind" or p.contains("vegchunk") or p.contains("foliage") or p.contains("flora") or p.contains("seedhabitatrenderer"):
		return "flora"
	if shader_role == "seed_horizon_aerial" or p.contains("horizon"):
		return "horizon"
	if shader_role == "seed_terrain_triplanar_pbr" or p.contains("terrainchunk") or p.contains("voxelsurfacemesh"):
		return "terrain_chunk"
	if p.contains("diorama") or p.contains("scenicmicrolandscapes"):
		return "micro_landscape"
	if p.contains("sail") or p.contains("shroud") or p.contains("vessel") or p.contains("brigantine"):
		return "vessel"
	if shader_role == "voxel_atlas" or p.contains("chunkmesh"):
		return "voxel_chunk"
	return "other"


func _infer_category_from_id(entry_id: String) -> String:
	var s: String = entry_id.to_lower()
	if s.contains("tree") or s.contains("pine") or s.contains("birch") or s.contains("oak_sapling") or s.contains("willow") or s.contains("cypress") or s.contains("flora") or s.contains("bush") or s.contains("shrub") or s.contains("fern") or s.contains("grass") or s.contains("flower") or s.contains("reed") or s.contains("sprig"):
		return "flora"
	if s.contains("vessel") or s.contains("ship") or s.contains("boat") or s.contains("brigantine") or s.contains("galleon") or s.contains("skiff") or s.contains("ferry") or s.contains("cog") or s.contains("sloop") or s.contains("hull"):
		return "vessel"
	if s.contains("wpn_") or s.contains("wep_") or s.contains("sword") or s.contains("axe") or s.contains("staff") or s.contains("pickaxe") or s.contains("hammer") or s.contains("bow"):
		return "weapon"
	if s.contains("cfam_") or s.contains("wolf") or s.contains("goblin") or s.contains("deer") or s.contains("boar") or s.contains("bear"):
		return "creature"
	if s.contains("waterwheel") or s.contains("sluice") or s.contains("trough") or s.contains("bucket") or s.contains("well") or s.contains("fountain"):
		return "hydro"
	if s.contains("blp_") or s.contains("homeland_") or s.contains("arch_") or s.contains("house") or s.contains("tavern") or s.contains("mill") or s.contains("tower") or s.contains("citadel") or s.contains("belfry"):
		return "building"
	return "prop"


func _refine_category_hint(entry_id: String, manifest_cat: String, node_path: String, ctx: Dictionary) -> String:
	var mc: String = manifest_cat.strip_edges().to_lower()
	if mc in ["flora", "tree", "vegetation", "plant"]:
		return "flora"
	if mc in ["vessel", "ship", "boat"]:
		return "vessel"
	if mc in ["weapon", "tool"]:
		return "weapon"
	if mc in ["creature", "fauna", "pet", "monster"]:
		return "creature"
	if mc in ["building", "architecture", "landmark"]:
		return "building"
	var pl: String = node_path.to_lower()
	if bool(ctx["in_vessel"]):
		return "vessel"
	if bool(ctx["in_viewmodel"]):
		return "weapon"
	if pl.contains("vegchunk") or pl.contains("scatter_pine") or pl.contains("scatter_bush") or pl.contains("scatter_grass") or pl.contains("scatter_tree") or pl.contains("foliage") or pl.contains("flora"):
		return "flora"
	if pl.contains("ecologyroot/npc") or pl.contains("/npc_"):
		return "npc"
	if pl.contains("ecologyroot/creature") or pl.contains("/creature_"):
		return "creature"
	return _infer_category_from_id(entry_id)


func _compute_subtree_world_aabb(root_n: Node3D, root_world_xform: Transform3D) -> AABB:
	var has_any: bool = false
	var acc := AABB()
	var stack: Array[Dictionary] = [{"node": root_n, "xform": root_world_xform}]
	while not stack.is_empty():
		var cur_d: Dictionary = stack.pop_back() as Dictionary
		var cur: Node = cur_d["node"] as Node
		var cxf: Transform3D = cur_d["xform"] as Transform3D
		if cur is Node3D and cur != root_n:
			var n3: Node3D = cur as Node3D
			if not n3.visible:
				continue
			cxf = cxf * n3.transform
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.mesh != null:
				var lb: AABB = mi.mesh.get_aabb()
				if lb.size.length_squared() > 1e-7:
					var wb: AABB = cxf * lb
					if not has_any:
						acc = wb
						has_any = true
					else:
						acc = acc.merge(wb)
		for ch: Node in cur.get_children():
			stack.append({"node": ch, "xform": cxf})
	if has_any:
		return acc
	return AABB(root_world_xform.origin, Vector3.ZERO)


func _aabb_overlaps_slice(bounds: AABB, fallback_pos: Vector3) -> bool:
	var sx0: float = float(_slice_bounds["x_min"])
	var sx1: float = float(_slice_bounds["x_max"])
	var sz0: float = float(_slice_bounds["z_min"])
	var sz1: float = float(_slice_bounds["z_max"])
	if bounds.size.length_squared() > 1e-7:
		var bmax: Vector3 = bounds.end
		return (
			bmax.x >= sx0 and bounds.position.x <= sx1
			and bmax.z >= sz0 and bounds.position.z <= sz1
		)
	return (
		fallback_pos.x >= sx0 and fallback_pos.x <= sx1
		and fallback_pos.z >= sz0 and fallback_pos.z <= sz1
	)


func _parse_multimesh_part_suffix(node_name: String) -> Dictionary:
	var out: Dictionary = {"stem": node_name, "part_index": 0}
	var p_pos: int = node_name.rfind("_p")
	if p_pos <= 3:
		p_pos = node_name.rfind("_P")
	if p_pos > 3 and p_pos + 2 < node_name.length():
		var tail: String = node_name.substr(p_pos + 2)
		if tail.is_valid_int():
			out["part_index"] = int(tail)
			var stem: String = node_name.substr(0, p_pos)
			if stem.begins_with("MM_"):
				stem = stem.substr(3)
			out["stem"] = stem
	return out


## Evaluate rich geological vertex colors from v0.5.0 CUSTOM0/CUSTOM1 semantic relief channels
## matching `seed_terrain_triplanar_pbr.gdshader` (exposed layered rock strata on steep faces,
## mossy pine duff/grass on gentle benches, wet dark stone near streams/tides, alpine snow).
static func evaluate_v5_semantic_vertex_colors(
	verts: PackedVector3Array,
	normals: PackedVector3Array,
	base_colors: PackedColorArray,
	custom0: PackedFloat32Array,
	custom1: PackedFloat32Array,
	world_xform: Transform3D
) -> PackedColorArray:
	var count: int = verts.size()
	var out := PackedColorArray()
	out.resize(count)
	var has_c0: bool = custom0.size() >= count * 4
	var has_c1: bool = custom1.size() >= count * 4
	var has_nrm: bool = normals.size() >= count
	var has_bc: bool = base_colors.size() >= count
	var n_basis: Basis = world_xform.basis.orthonormalized()

	for i: int in range(count):
		var wp: Vector3 = world_xform * verts[i]
		var wn: Vector3 = (n_basis * normals[i]).normalized() if has_nrm else Vector3.UP
		var bc: Color = base_colors[i] if has_bc else Color(0.52, 0.50, 0.46, 1.0)
		var baked_ao: float = clampf(bc.a, 0.25, 1.0) if (has_bc and bc.a > 0.005) else 1.0
		if not has_c0 or not has_c1:
			out[i] = Color(bc.r, bc.g, bc.b, baked_ao)
			continue

		var c0_base: int = i * 4
		var c1_base: int = i * 4
		var lith_id: int = clampi(int(roundf(clampf(custom0[c0_base + 0], 0.0, 1.0) * 7.0)), 0, 7)
		var wetness: float = clampf(custom0[c0_base + 1], 0.0, 1.0)
		var macro_slope: float = clampf(custom0[c0_base + 2], 0.0, 1.0)
		var soil_depth: float = clampf(custom0[c0_base + 3], 0.0, 1.0)

		var w_grass: float = maxf(custom1[c1_base + 0], 0.0)
		var w_rock: float = maxf(custom1[c1_base + 1], 0.0)
		var w_moss: float = maxf(custom1[c1_base + 2], 0.0)
		var w_spec: float = maxf(custom1[c1_base + 3], 0.0)
		var w_sum: float = w_grass + w_rock + w_moss + w_spec
		if w_sum > 0.001:
			w_grass /= w_sum
			w_rock /= w_sum
			w_moss /= w_sum
			w_spec /= w_sum
		else:
			w_rock = 1.0

		# Steep faces >= 45 deg never render grass turf
		var wall_t: float = 1.0 - smoothstep(0.45, 0.72, wn.y)
		if wall_t > 0.001 and w_grass > 0.001:
			var shifted: float = w_grass * wall_t
			w_grass -= shifted
			w_rock += shifted * (0.78 - 0.28 * wetness)
			w_moss += shifted * (0.22 + 0.28 * wetness)

		var lith_light := Color(0.67, 0.63, 0.55)
		var lith_dark := Color(0.41, 0.41, 0.39)
		var bed_thick: float = 2.5
		match lith_id:
			1:
				lith_light = Color(0.32, 0.35, 0.39)
				lith_dark = Color(0.14, 0.16, 0.20)
				bed_thick = 4.0
			2:
				lith_light = Color(0.60, 0.61, 0.64)
				lith_dark = Color(0.35, 0.37, 0.42)
				bed_thick = 5.0
			3:
				lith_light = Color(0.44, 0.46, 0.49)
				lith_dark = Color(0.22, 0.24, 0.28)
				bed_thick = 1.5
			4:
				lith_light = Color(0.76, 0.59, 0.39)
				lith_dark = Color(0.49, 0.31, 0.20)
				bed_thick = 2.0
			5:
				lith_light = Color(0.56, 0.51, 0.43)
				lith_dark = Color(0.34, 0.31, 0.26)
				bed_thick = 1.5
			6:
				lith_light = Color(0.55, 0.53, 0.49)
				lith_dark = Color(0.30, 0.30, 0.29)
				bed_thick = 1.5
			7:
				lith_light = Color(0.64, 0.60, 0.53)
				lith_dark = Color(0.28, 0.30, 0.32)
				bed_thick = 3.0

		var dip_y: float = wp.y - (wp.x * 0.024 + wp.z * 0.016)
		var strata_t: float = 0.5 + 0.5 * sin(dip_y * (6.28318 / bed_thick))
		var rock_col: Color = lith_dark.lerp(lith_light, strata_t)
		var grass_col: Color = Color(0.19, 0.33, 0.15).lerp(Color(0.35, 0.46, 0.20), clampf(0.5 + 0.5 * sin(wp.x * 0.06) * cos(wp.z * 0.06), 0.0, 1.0))
		var duff_col: Color = Color(0.24, 0.20, 0.14).lerp(Color(0.17, 0.31, 0.13), smoothstep(0.25, 0.78, wetness))

		var north_aspect: float = clampf(-wn.z, 0.0, 1.0)
		var snowline: float = 178.0 - north_aspect * 24.0 + macro_slope * 36.0
		var snow_sel: float = smoothstep(snowline - 18.0, snowline + 26.0, wp.y)
		var sand_sel: float = (1.0 - smoothstep(2.6, 7.2, wp.y)) * smoothstep(0.10, 0.26, soil_depth) * (1.0 - snow_sel)
		var cobble_sel: float = clampf(1.0 - snow_sel - sand_sel, 0.0, 1.0)
		var spec_col: Color = Color(0.92, 0.94, 0.98) * snow_sel + Color(0.70, 0.63, 0.49) * sand_sel + Color(0.50, 0.48, 0.44) * cobble_sel

		var col: Color = grass_col * w_grass + rock_col * w_rock + duff_col * w_moss + spec_col * w_spec
		var shore_wet: float = 1.0 - smoothstep(0.3, 2.2, wp.y)
		var eff_wet: float = clampf(maxf(wetness, shore_wet) * (1.0 - snow_sel * w_spec), 0.0, 1.0)
		if eff_wet > 0.01:
			var wet_mul: float = lerpf(1.0, 0.58, eff_wet * 0.80)
			col = Color(col.r * wet_mul, col.g * wet_mul, col.b * wet_mul, 1.0)
		var ao_mul: float = lerpf(1.0, baked_ao, 0.55)
		out[i] = Color(
			clampf(col.r * ao_mul, 0.02, 0.98),
			clampf(col.g * ao_mul, 0.02, 0.98),
			clampf(col.b * ao_mul, 0.02, 0.98),
			baked_ao
		)
	return out


func _compute_world_xform_relative(node: Node3D, stop_root: Node) -> Transform3D:
	var chain: Array[Node3D] = []
	var cur: Node = node
	while cur != null and cur is Node3D:
		chain.append(cur as Node3D)
		if cur == stop_root:
			break
		cur = cur.get_parent()
	var xf := Transform3D.IDENTITY
	for i: int in range(chain.size() - 1, -1, -1):
		xf = xf * chain[i].transform
	return xf


func _find_node_of_class(root_node: Node, target_class: String) -> Node:
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur.get_class() == target_class:
			return cur
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


func _find_node_with_method(root_node: Node, method_name: String) -> Node:
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur.has_method(method_name):
			return cur
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


func _find_node_by_name(root_node: Node, target_name: String) -> Node:
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if str(cur.name) == target_name:
			return cur
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


static func _res_to_repo_rel(res_path: String) -> String:
	var clean: String = res_path.strip_edges()
	if clean.is_empty():
		return ""
	if clean.begins_with("res://"):
		return "godot/" + clean.substr(6)
	return clean


static func _first_str(dict: Dictionary, keys: Array[String], fallback: String = "") -> String:
	for k: String in keys:
		if dict.has(k) and dict[k] != null:
			var s: String = str(dict[k]).strip_edges()
			if not s.is_empty():
				return s
	return fallback


static func _parse_vec3(raw: Variant, fallback: Vector3) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return fallback


static func _r4(v: float) -> float:
	if is_nan(v) or is_inf(v):
		return 0.0
	var rv: float = roundf(v * 10000.0) * 0.0001
	if absf(rv) < 0.00005:
		return 0.0
	return rv


static func _vec3_arr(v: Vector3) -> Array[float]:
	return [_r4(v.x), _r4(v.y), _r4(v.z)]


static func _color_rgb_arr(c: Color) -> Array[float]:
	return [_r4(c.r), _r4(c.g), _r4(c.b)]


static func _color_rgba_arr(c: Color) -> Array[float]:
	return [_r4(c.r), _r4(c.g), _r4(c.b), _r4(c.a)]


static func _xform_to_mat4(xf: Transform3D) -> Array[float]:
	var bx: Vector3 = xf.basis.x
	var by: Vector3 = xf.basis.y
	var bz: Vector3 = xf.basis.z
	var o: Vector3 = xf.origin
	return [
		_r4(bx.x), _r4(bx.y), _r4(bx.z), 0.0,
		_r4(by.x), _r4(by.y), _r4(by.z), 0.0,
		_r4(bz.x), _r4(bz.y), _r4(bz.z), 0.0,
		_r4(o.x), _r4(o.y), _r4(o.z), 1.0,
	]


static func _aabb_dict(b: AABB) -> Dictionary:
	return {
		"min": _vec3_arr(b.position),
		"max": _vec3_arr(b.end),
	}


static func _json_safe_variant(val: Variant) -> Variant:
	if val == null or val is bool or val is int or val is String:
		return val
	if val is float:
		return _r4(val as float)
	if val is Vector2:
		var v2: Vector2 = val as Vector2
		return [_r4(v2.x), _r4(v2.y)]
	if val is Vector3:
		return _vec3_arr(val as Vector3)
	if val is Vector4:
		var v4: Vector4 = val as Vector4
		return [_r4(v4.x), _r4(v4.y), _r4(v4.z), _r4(v4.w)]
	if val is Color:
		return _color_rgba_arr(val as Color)
	if val is Transform3D:
		return _xform_to_mat4(val as Transform3D)
	if val is Texture:
		var tex: Texture = val as Texture
		return {"texture": tex.resource_path if not tex.resource_path.is_empty() else tex.get_class()}
	if val is Dictionary:
		return _sanitize_dict_for_json(val as Dictionary)
	if val is Array:
		var out: Array = []
		for item: Variant in (val as Array):
			out.append(_json_safe_variant(item))
		return out
	return str(val)


static func _sanitize_dict_for_json(d: Dictionary) -> Dictionary:
	var out: Dictionary = {}
	for k: Variant in d.keys():
		out[str(k)] = _json_safe_variant(d[k])
	return out


static func _primitive_audit_summary_only(audit: Dictionary) -> Dictionary:
	return {
		"total_primitives": int(audit.get("total_primitives", 0)),
		"visible_primitives": int(audit.get("visible_primitives", 0)),
		"disallowed_total": int(audit.get("disallowed_total", 0)),
		"disallowed_in_vertical_slice": int(audit.get("disallowed_in_vertical_slice", 0)),
		"disallowed_in_viewmodel": int(audit.get("disallowed_in_viewmodel", 0)),
		"counts_by_type": audit.get("counts_by_type", {}),
	}


static func _sha256_canonical(val: Variant) -> String:
	var canonical: String = _canonical_json_str(val)
	var hc := HashingContext.new()
	hc.start(HashingContext.HASH_SHA256)
	hc.update(canonical.to_utf8_buffer())
	return hc.finish().hex_encode()


static func _canonical_json_str(val: Variant) -> String:
	if val == null:
		return "null"
	if val is bool:
		return "true" if (val as bool) else "false"
	if val is int:
		return str(val as int)
	if val is float:
		return "%.4f" % _r4(val as float)
	if val is String:
		return JSON.stringify(val as String)
	if val is Array:
		var arr: Array = val as Array
		var parts: PackedStringArray = PackedStringArray()
		parts.resize(arr.size())
		for i: int in range(arr.size()):
			parts[i] = _canonical_json_str(arr[i])
		return "[" + ",".join(parts) + "]"
	if val is Dictionary:
		var d: Dictionary = val as Dictionary
		var keys: Array[String] = []
		for k: Variant in d.keys():
			keys.append(str(k))
		keys.sort()
		var parts: PackedStringArray = PackedStringArray()
		parts.resize(keys.size())
		for i: int in range(keys.size()):
			var ks: String = keys[i]
			parts[i] = JSON.stringify(ks) + ":" + _canonical_json_str(d[ks])
		return "{" + ",".join(parts) + "}"
	return JSON.stringify(str(val))
