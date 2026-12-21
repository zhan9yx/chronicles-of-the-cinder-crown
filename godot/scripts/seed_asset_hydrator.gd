class_name SeedAssetHydrator
extends RefCounted

## Runtime asset hydrator turning exported .glb + .meta.json + .cvox catalog
## bundles into live Godot 4.7 Node3D hierarchies with Jolt collision, voxel
## vertex-color / atlas shading, Option B eye ShaderMaterials, pure-data
## hydraulic/atomic/kinetic sidecars, CreatureAnimator, and WearableFitter.

const DEFAULT_CATALOG_MANIFEST_PATH: String = "res://assets/catalog/catalog_manifest.json"
const VOXEL_ATLAS_SHADER_PATH: String = "res://shaders/voxel_atlas.gdshader"

const SEARCH_SOURCES: Array = [
	{"source": "catalog", "dir": "res://assets/catalog"},
	{"source": "m1_samples", "dir": "res://assets/m1_samples"},
	{"source": "spike", "dir": "res://assets/spike"},
]

const EYE_CORNEA_SEMANTIC_ID: int = 30

var _asset_reader: SeedAssetReader = SeedAssetReader.new()
var _catalog_manifest_path: String = DEFAULT_CATALOG_MANIFEST_PATH
var _catalog_manifest: Dictionary = {}
var _manifest_loaded: bool = false
var _meta_cache: Dictionary = {}
var _glb_bytes_cache: Dictionary = {}
var _packed_scene_cache: Dictionary = {}
var _voxel_shader: Shader = null
var _eye_mat_id_tex: ImageTexture = null
var _white_albedo_ao_tex: ImageTexture = null
var _hydration_counts: Dictionary = {
	"catalog": 0,
	"m1_samples": 0,
	"spike": 0,
	"fallback": 0,
}


static func load_catalog_manifest(path: String = DEFAULT_CATALOG_MANIFEST_PATH) -> Dictionary:
	var clean_path: String = path.strip_edges()
	if clean_path.is_empty():
		clean_path = DEFAULT_CATALOG_MANIFEST_PATH

	if not FileAccess.file_exists(clean_path):
		return {
			"ok": false,
			"path": clean_path,
			"entries": [],
			"by_id": {},
			"count": 0,
			"reason": "manifest_not_found",
			"raw": {},
		}

	var raw_text: String = FileAccess.get_file_as_string(clean_path)
	if raw_text.strip_edges().is_empty():
		return {
			"ok": false,
			"path": clean_path,
			"entries": [],
			"by_id": {},
			"count": 0,
			"reason": "manifest_empty",
			"raw": {},
		}

	var parsed: Variant = JSON.parse_string(raw_text)
	if not (parsed is Dictionary):
		return {
			"ok": false,
			"path": clean_path,
			"entries": [],
			"by_id": {},
			"count": 0,
			"reason": "manifest_invalid_json",
			"raw": {},
		}

	var manifest_dict: Dictionary = parsed as Dictionary
	var base_dir: String = clean_path.get_base_dir()
	var normalized_entries: Array = []
	var by_id: Dictionary = {}

	var raw_container: Variant = null
	if manifest_dict.has("entries"):
		raw_container = manifest_dict["entries"]
	elif manifest_dict.has("assets"):
		raw_container = manifest_dict["assets"]
	elif manifest_dict.has("items"):
		raw_container = manifest_dict["items"]

	if raw_container is Array:
		for item: Variant in (raw_container as Array):
			if not (item is Dictionary):
				continue
			var rec: Dictionary = _normalize_manifest_entry(item as Dictionary, base_dir)
			var eid: String = str(rec.get("entry_id", ""))
			if not eid.is_empty():
				normalized_entries.append(rec)
				by_id[eid] = rec
	elif raw_container is Dictionary:
		var map_dict: Dictionary = raw_container as Dictionary
		for key_raw: Variant in map_dict.keys():
			var val: Variant = map_dict[key_raw]
			if not (val is Dictionary):
				continue
			var cloned: Dictionary = (val as Dictionary).duplicate(true)
			if not cloned.has("entryId") and not cloned.has("id") and not cloned.has("entry_id"):
				cloned["entryId"] = str(key_raw)
			var rec: Dictionary = _normalize_manifest_entry(cloned, base_dir)
			var eid: String = str(rec.get("entry_id", ""))
			if not eid.is_empty():
				normalized_entries.append(rec)
				by_id[eid] = rec

	return {
		"ok": true,
		"path": clean_path,
		"entries": normalized_entries,
		"by_id": by_id,
		"count": normalized_entries.size(),
		"reason": "",
		"raw": manifest_dict,
	}


static func _first_non_empty_str(dict: Dictionary, keys: Array[String], fallback: String = "") -> String:
	for k: String in keys:
		if dict.has(k):
			var v: Variant = dict[k]
			if v != null:
				var s: String = str(v).strip_edges()
				if not s.is_empty():
					return s
	return fallback


static func _normalize_manifest_entry(item: Dictionary, base_dir: String) -> Dictionary:
	var eid: String = _first_non_empty_str(item, ["entryId", "entry_id", "id"])
	var files_dict: Dictionary = item.get("files", {}) if (item.get("files", null) is Dictionary) else {}
	var glb_raw: String = _first_non_empty_str(files_dict, ["glb", "glbPath", "glb_path"])
	if glb_raw.is_empty():
		glb_raw = _first_non_empty_str(item, ["glbPath", "glb", "glb_path"])
	var meta_raw: String = _first_non_empty_str(files_dict, ["meta", "metaPath", "meta_path"])
	if meta_raw.is_empty():
		meta_raw = _first_non_empty_str(item, ["metaPath", "meta", "meta_path"])
	var cvox_raw: String = _first_non_empty_str(files_dict, ["cvox", "cvoxPath", "cvox_path"])
	if cvox_raw.is_empty():
		cvox_raw = _first_non_empty_str(item, ["cvoxPath", "cvox", "cvox_path"])

	return {
		"entry_id": eid,
		"pack_id": _first_non_empty_str(item, ["packId", "pack_id"]),
		"name_zh": _first_non_empty_str(item, ["nameZh", "name_zh", "name"], eid),
		"category": _first_non_empty_str(item, ["category"], "unknown"),
		"glb_path": _join_res_path(base_dir, glb_raw) if not glb_raw.is_empty() else "",
		"meta_path": _join_res_path(base_dir, meta_raw) if not meta_raw.is_empty() else "",
		"cvox_path": _join_res_path(base_dir, cvox_raw) if not cvox_raw.is_empty() else "",
		"raw": item,
	}


static func _join_res_path(base_dir: String, rel_or_abs: String) -> String:
	if rel_or_abs.begins_with("res://") or rel_or_abs.begins_with("user://") or rel_or_abs.begins_with("/"):
		return rel_or_abs
	if base_dir.is_empty():
		return rel_or_abs
	return base_dir.path_join(rel_or_abs)


func set_catalog_manifest_path(path: String) -> Dictionary:
	_catalog_manifest_path = path.strip_edges()
	if _catalog_manifest_path.is_empty():
		_catalog_manifest_path = DEFAULT_CATALOG_MANIFEST_PATH
	_catalog_manifest = load_catalog_manifest(_catalog_manifest_path)
	_manifest_loaded = true
	return _catalog_manifest


func get_hydration_counts() -> Dictionary:
	return _hydration_counts.duplicate(true)


func clear_cache() -> void:
	_catalog_manifest.clear()
	_manifest_loaded = false
	_meta_cache.clear()
	_glb_bytes_cache.clear()
	_packed_scene_cache.clear()
	_voxel_shader = null
	_eye_mat_id_tex = null
	_white_albedo_ao_tex = null
	_hydration_counts = {
		"catalog": 0,
		"m1_samples": 0,
		"spike": 0,
		"fallback": 0,
	}


func hydrate_asset(
	entry_id: String,
	parent: Node3D,
	xform: Transform3D,
	opts: Dictionary = {}
) -> Dictionary:
	var clean_id: String = entry_id.strip_edges()
	if clean_id.is_empty():
		return {
			"ok": false,
			"entry_id": "",
			"hydrated_from": "fallback",
			"node": null,
			"meta": {},
			"bounds": AABB(),
			"fluid_containers": [],
			"fluid_sources": [],
			"hydro_rotors": [],
			"interactables": [],
			"kinetic_parts": [],
			"animator": null,
			"eye_sockets": [],
			"eye_materials": [],
			"lod_nodes": {0: [], 1: [], 2: []},
			"error": "empty_entry_id",
		}

	if not _manifest_loaded:
		_catalog_manifest = load_catalog_manifest(_catalog_manifest_path)
		_manifest_loaded = true

	var resolved: Dictionary = _resolve_asset_paths(clean_id, opts)
	var hydrated_from: String = str(resolved.get("source", "fallback"))
	var glb_path: String = str(resolved.get("glb_path", ""))
	var meta_path: String = str(resolved.get("meta_path", ""))
	var meta: Dictionary = _load_meta_json(meta_path) if not meta_path.is_empty() else {}

	var as_creature: bool = bool(opts.get("as_creature", false))
	var asset_root: Node3D = Node3D.new()
	asset_root.name = _sanitize_node_name(str(opts.get("node_name", clean_id)))
	asset_root.transform = xform
	asset_root.set_meta("entry_id", clean_id)
	asset_root.set_meta("glb_path", glb_path)
	asset_root.set_meta("meta_path", meta_path)

	var visual_node: Node3D = null
	if hydrated_from != "fallback" and not glb_path.is_empty():
		visual_node = _instantiate_glb_runtime(glb_path)
		if visual_node == null:
			hydrated_from = "fallback"

	var fallback_size: Vector3 = _extract_fallback_size(opts, meta, as_creature)
	if visual_node == null:
		hydrated_from = "fallback"
		if as_creature:
			visual_node = _build_voxel_creature_fallback(clean_id, fallback_size, opts, meta)
		else:
			visual_node = _build_architectural_fallback(clean_id, fallback_size, opts)

	var visual_scale_raw: Variant = opts.get("visual_scale", Vector3.ONE)
	if visual_scale_raw is Vector3:
		visual_node.scale = visual_scale_raw as Vector3
	elif visual_scale_raw is float or visual_scale_raw is int:
		var sv: float = float(visual_scale_raw)
		visual_node.scale = Vector3(sv, sv, sv)

	asset_root.add_child(visual_node)
	var lod_nodes: Dictionary = _configure_lod_visibility(visual_node)
	asset_root.set_meta("lod_nodes", lod_nodes)
	asset_root.set_meta("hydrated_from", hydrated_from)
	_hydration_counts[hydrated_from] = int(_hydration_counts.get(hydrated_from, 0)) + 1

	var bounds: AABB = _resolve_bounds(meta, visual_node, fallback_size)
	var eye_sockets: Array = _extract_eye_sockets(meta, opts, bounds, as_creature)
	var eye_materials: Array[ShaderMaterial] = []
	_normalize_materials_and_eyes(visual_node, meta, as_creature, eye_sockets, eye_materials)

	var want_collision: bool = bool(opts.get("collision", true)) and not as_creature and not bool(opts.get("dynamic_body", false))
	var collision_body: StaticBody3D = null
	if want_collision:
		collision_body = _build_collision_body(meta, bounds)
		if collision_body != null:
			asset_root.add_child(collision_body)

	var fluid_containers: Array = _extract_fluid_containers(clean_id, meta, opts, xform, bounds)
	var fluid_sources: Array = _extract_fluid_sources(clean_id, meta, opts, xform)
	var hydro_rotors: Array = _extract_hydro_rotors(clean_id, meta, opts, xform)
	var interactables: Array = _extract_and_tag_interactables(clean_id, asset_root, collision_body, meta, opts, xform, bounds)
	var kinetic_parts: Array = _extract_kinetic_parts(clean_id, asset_root, meta, opts)

	var animator: CreatureAnimator = null
	if as_creature:
		animator = _attach_creature_animator(asset_root, clean_id, meta, bounds, opts)

	var wearable_fitter: WearableFitter = null
	var wearables_raw: Variant = opts.get("wearables", [])
	if wearables_raw is Array and not (wearables_raw as Array).is_empty():
		wearable_fitter = _attach_wearables(asset_root, wearables_raw as Array, bounds)

	if parent != null and is_instance_valid(parent):
		parent.add_child(asset_root)

	return {
		"ok": true,
		"entry_id": clean_id,
		"hydrated_from": hydrated_from,
		"node": asset_root,
		"meta": meta.duplicate(true),
		"bounds": bounds,
		"fluid_containers": fluid_containers,
		"fluid_sources": fluid_sources,
		"hydro_rotors": hydro_rotors,
		"interactables": interactables,
		"kinetic_parts": kinetic_parts,
		"animator": animator,
		"eye_sockets": eye_sockets,
		"eye_materials": eye_materials,
		"wearable_fitter": wearable_fitter,
		"lod_nodes": lod_nodes,
		"glb_path": glb_path,
		"meta_path": meta_path,
	}


func _resolve_asset_paths(entry_id: String, opts: Dictionary) -> Dictionary:
	var override_glb: String = str(opts.get("glb_path", "")).strip_edges()
	var override_meta: String = str(opts.get("meta_path", "")).strip_edges()
	if not override_glb.is_empty() and _path_exists(override_glb):
		var inferred_source: String = "catalog"
		if override_glb.contains("/m1_samples/"):
			inferred_source = "m1_samples"
		elif override_glb.contains("/spike/"):
			inferred_source = "spike"
		if override_meta.is_empty():
			var sibling_meta: String = override_glb.get_basename() + ".meta.json"
			if _path_exists(sibling_meta):
				override_meta = sibling_meta
		return {"source": inferred_source, "glb_path": override_glb, "meta_path": override_meta}

	# 1. Check loaded catalog_manifest.json entry mapping first
	if bool(_catalog_manifest.get("ok", false)):
		var by_id: Dictionary = _catalog_manifest.get("by_id", {}) as Dictionary
		if by_id.has(entry_id):
			var rec: Dictionary = by_id[entry_id] as Dictionary
			var m_glb: String = str(rec.get("glb_path", ""))
			var m_meta: String = str(rec.get("meta_path", ""))
			if not m_glb.is_empty() and _path_exists(m_glb):
				if m_meta.is_empty():
					var cand_meta: String = m_glb.get_basename() + ".meta.json"
					if _path_exists(cand_meta):
						m_meta = cand_meta
				return {"source": "catalog", "glb_path": m_glb, "meta_path": m_meta}

	# 2. Check standard search directories in strict priority order
	for src_spec: Variant in SEARCH_SOURCES:
		var spec: Dictionary = src_spec as Dictionary
		var src_name: String = str(spec["source"])
		var dir_path: String = str(spec["dir"])
		var cand_glb: String = dir_path.path_join("%s.glb" % entry_id)
		var cand_meta: String = dir_path.path_join("%s.meta.json" % entry_id)
		if _path_exists(cand_glb):
			return {
				"source": src_name,
				"glb_path": cand_glb,
				"meta_path": cand_meta if _path_exists(cand_meta) else "",
			}
		var nested_glb: String = dir_path.path_join(entry_id).path_join("model.glb")
		if _path_exists(nested_glb):
			var nested_meta: String = dir_path.path_join(entry_id).path_join("meta.json")
			return {
				"source": src_name,
				"glb_path": nested_glb,
				"meta_path": nested_meta if _path_exists(nested_meta) else (cand_meta if _path_exists(cand_meta) else ""),
			}

	# 3. Check if standalone meta exists without GLB
	for src_spec: Variant in SEARCH_SOURCES:
		var dir_path: String = str((src_spec as Dictionary)["dir"])
		var cand_meta: String = dir_path.path_join("%s.meta.json" % entry_id)
		if _path_exists(cand_meta):
			return {"source": "fallback", "glb_path": "", "meta_path": cand_meta}

	return {"source": "fallback", "glb_path": "", "meta_path": ""}


func _path_exists(res_path: String) -> bool:
	if res_path.is_empty():
		return false
	if FileAccess.file_exists(res_path):
		return true
	var abs_path: String = ProjectSettings.globalize_path(res_path)
	return FileAccess.file_exists(abs_path)


func _load_meta_json(meta_path: String) -> Dictionary:
	if meta_path.is_empty():
		return {}
	if _meta_cache.has(meta_path):
		return (_meta_cache[meta_path] as Dictionary).duplicate(true)

	var raw_bytes: PackedByteArray = _asset_reader.read_pck_bytes(meta_path)
	if raw_bytes.is_empty():
		var abs_path: String = ProjectSettings.globalize_path(meta_path)
		if FileAccess.file_exists(abs_path):
			raw_bytes = FileAccess.get_file_as_bytes(abs_path)
	if raw_bytes.is_empty():
		return {}

	var parsed: Variant = JSON.parse_string(raw_bytes.get_string_from_utf8())
	if parsed is Dictionary:
		_meta_cache[meta_path] = (parsed as Dictionary).duplicate(true)
		return (parsed as Dictionary).duplicate(true)
	return {}


func _instantiate_glb_runtime(glb_path: String) -> Node3D:
	# Primary path: runtime-safe GLTFDocument + GLTFState from bytes (works for unimported catalog GLBs & PCKs).
	var raw_bytes: PackedByteArray = PackedByteArray()
	if _glb_bytes_cache.has(glb_path):
		raw_bytes = _glb_bytes_cache[glb_path] as PackedByteArray
	else:
		raw_bytes = _asset_reader.read_pck_bytes(glb_path)
		if raw_bytes.is_empty():
			var abs_path: String = ProjectSettings.globalize_path(glb_path)
			if FileAccess.file_exists(abs_path):
				raw_bytes = FileAccess.get_file_as_bytes(abs_path)
		if not raw_bytes.is_empty():
			var glb_check: Dictionary = _asset_reader.validate_asset_bytes(raw_bytes, "glb")
			if bool(glb_check.get("ok", false)):
				_glb_bytes_cache[glb_path] = raw_bytes
			else:
				raw_bytes = PackedByteArray()

	if not raw_bytes.is_empty():
		var gltf_doc: GLTFDocument = GLTFDocument.new()
		var gltf_state: GLTFState = GLTFState.new()
		var base_dir: String = ProjectSettings.globalize_path(glb_path.get_base_dir())
		var err: Error = gltf_doc.append_from_buffer(raw_bytes, base_dir, gltf_state)
		if err != OK:
			var abs_glb: String = ProjectSettings.globalize_path(glb_path)
			if FileAccess.file_exists(abs_glb):
				gltf_state = GLTFState.new()
				err = gltf_doc.append_from_file(abs_glb, gltf_state)
		if err == OK:
			var root_node: Node = gltf_doc.generate_scene(gltf_state)
			if root_node is Node3D:
				return root_node as Node3D
			if root_node != null:
				root_node.free()

	# Fallback path: ResourceLoader.load for imported PackedScene GLBs
	if _packed_scene_cache.has(glb_path):
		var cached_ps: PackedScene = _packed_scene_cache[glb_path] as PackedScene
		if cached_ps != null:
			var inst_cached: Node = cached_ps.instantiate()
			if inst_cached is Node3D:
				return inst_cached as Node3D
			if inst_cached != null:
				inst_cached.free()

	if ResourceLoader.exists(glb_path):
		var res: Resource = ResourceLoader.load(glb_path)
		if res is PackedScene:
			var ps: PackedScene = res as PackedScene
			_packed_scene_cache[glb_path] = ps
			var inst: Node = ps.instantiate()
			if inst is Node3D:
				return inst as Node3D
			if inst != null:
				inst.free()

	return null


func _extract_fallback_size(opts: Dictionary, meta: Dictionary, as_creature: bool) -> Vector3:
	var opt_size: Variant = opts.get("fallback_size", opts.get("size_m", null))
	if opt_size is Vector3:
		return _clamp_positive_vec3(opt_size as Vector3)
	if opt_size is Array and (opt_size as Array).size() >= 3:
		var arr: Array = opt_size as Array
		return _clamp_positive_vec3(Vector3(float(arr[0]), float(arr[1]), float(arr[2])))

	var meta_bounds: AABB = _parse_meta_bounds(meta)
	if meta_bounds.size.length_squared() > 1e-5:
		return _clamp_positive_vec3(meta_bounds.size)

	if as_creature:
		return Vector3(0.75, 1.72, 0.55)
	return Vector3(4.0, 4.0, 4.0)


func _clamp_positive_vec3(v: Vector3) -> Vector3:
	return Vector3(maxf(v.x, 0.2), maxf(v.y, 0.2), maxf(v.z, 0.2))


func _parse_meta_bounds(meta: Dictionary) -> AABB:
	var b_raw: Variant = meta.get("bounds", null)
	if not (b_raw is Dictionary):
		return AABB()
	var b_dict: Dictionary = b_raw as Dictionary
	var min_v: Vector3 = _parse_vec3(b_dict.get("min", null), Vector3.ZERO)
	var max_v: Vector3 = _parse_vec3(b_dict.get("max", null), Vector3.ZERO)
	var sz: Vector3 = max_v - min_v
	if sz.x <= 0.001 and sz.y <= 0.001 and sz.z <= 0.001:
		return AABB()
	return AABB(min_v, Vector3(maxf(sz.x, 0.05), maxf(sz.y, 0.05), maxf(sz.z, 0.05)))


func _resolve_bounds(meta: Dictionary, visual_node: Node3D, fallback_size: Vector3) -> AABB:
	var meta_aabb: AABB = _parse_meta_bounds(meta)
	if meta_aabb.size.length_squared() > 1e-5:
		return meta_aabb

	var mesh_aabb: AABB = _compute_hierarchy_aabb(visual_node)
	if mesh_aabb.size.length_squared() > 1e-5:
		return mesh_aabb

	return AABB(Vector3(-fallback_size.x * 0.5, 0.0, -fallback_size.z * 0.5), fallback_size)


func _compute_hierarchy_aabb(root_node: Node3D) -> AABB:
	var state: Dictionary = {"has_any": false, "aabb": AABB()}
	_accumulate_aabb(root_node, Transform3D.IDENTITY, state)
	return state["aabb"] as AABB if bool(state["has_any"]) else AABB()


func _accumulate_aabb(node: Node, parent_xform: Transform3D, state: Dictionary) -> void:
	var local_xform: Transform3D = parent_xform
	if node is Node3D:
		var n3: Node3D = node as Node3D
		if not n3.visible:
			return
		local_xform = parent_xform * n3.transform
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null:
			var local_box: AABB = mi.mesh.get_aabb()
			if local_box.size.length_squared() > 1e-7:
				var world_box: AABB = local_xform * local_box
				if not bool(state["has_any"]):
					state["aabb"] = world_box
					state["has_any"] = true
				else:
					state["aabb"] = (state["aabb"] as AABB).merge(world_box)
	for child: Node in node.get_children():
		_accumulate_aabb(child, local_xform, state)


func _normalize_materials_and_eyes(
	root_node: Node3D,
	meta: Dictionary,
	as_creature: bool,
	eye_sockets: Array,
	out_eye_materials: Array[ShaderMaterial]
) -> void:
	var mesh_instances: Array[MeshInstance3D] = []
	_collect_mesh_instances(root_node, mesh_instances)

	for mi: MeshInstance3D in mesh_instances:
		if mi.mesh == null:
			continue
		var node_lower: String = mi.name.to_lower()
		var is_eye_node: bool = node_lower.contains("eye") or node_lower.contains("cornea") or node_lower.contains("iris")

		if mi.material_override != null:
			var norm_ov: Material = _normalize_single_material(mi.material_override, mi.mesh, 0, is_eye_node, out_eye_materials)
			if norm_ov != mi.material_override:
				mi.material_override = norm_ov
			continue

		var surf_count: int = mi.mesh.get_surface_count()
		for s_idx: int in range(surf_count):
			var mat: Material = mi.get_active_material(s_idx)
			var surf_name: String = ""
			if mi.mesh is ArrayMesh:
				surf_name = (mi.mesh as ArrayMesh).surface_get_name(s_idx).to_lower()
			var is_eye_surf: bool = is_eye_node or surf_name.contains("eye") or surf_name.contains("cornea") or surf_name.contains("iris")
			var norm_mat: Material = _normalize_single_material(mat, mi.mesh, s_idx, is_eye_surf, out_eye_materials)
			if norm_mat != mat and norm_mat != null:
				mi.set_surface_override_material(s_idx, norm_mat)

	# Ensure Option B eye ShaderMaterial channel exists on hydrated creatures so
	# CreatureAnimator blink & nocturnal glow uniforms drive live shaders cleanly.
	if as_creature and out_eye_materials.is_empty():
		var eye_mat: ShaderMaterial = _attach_option_b_eye_sockets(root_node, meta, eye_sockets)
		if eye_mat != null:
			out_eye_materials.append(eye_mat)


func _normalize_single_material(
	mat: Material,
	mesh: Mesh,
	surface_idx: int,
	is_eye_surface: bool,
	out_eye_materials: Array[ShaderMaterial]
) -> Material:
	if mat is ShaderMaterial:
		var sm: ShaderMaterial = mat as ShaderMaterial
		if is_eye_surface or (sm.shader != null and sm.shader.resource_path.ends_with("voxel_atlas.gdshader")):
			if not out_eye_materials.has(sm):
				out_eye_materials.append(sm)
		return sm

	if is_eye_surface:
		var eye_sm: ShaderMaterial = _create_option_b_eye_shader_material(mat)
		if not out_eye_materials.has(eye_sm):
			out_eye_materials.append(eye_sm)
		return eye_sm

	var has_vcolor: bool = _surface_has_vertex_colors(mesh, surface_idx)
	if mat is BaseMaterial3D:
		var bm: BaseMaterial3D = (mat as BaseMaterial3D).duplicate() as BaseMaterial3D
		if has_vcolor:
			bm.vertex_color_use_as_albedo = true
		if bm.albedo_texture != null:
			bm.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
		return bm

	if mat == null and has_vcolor:
		var vmat: StandardMaterial3D = StandardMaterial3D.new()
		vmat.vertex_color_use_as_albedo = true
		vmat.roughness = 0.84
		return vmat

	return mat


func _surface_has_vertex_colors(mesh: Mesh, surface_idx: int) -> bool:
	if mesh == null or surface_idx < 0 or surface_idx >= mesh.get_surface_count():
		return false
	var arrays: Array = mesh.surface_get_arrays(surface_idx)
	if arrays.size() <= Mesh.ARRAY_COLOR:
		return false
	var col_arr: Variant = arrays[Mesh.ARRAY_COLOR]
	return col_arr is PackedColorArray and not (col_arr as PackedColorArray).is_empty()


func _get_voxel_shader() -> Shader:
	if _voxel_shader == null and ResourceLoader.exists(VOXEL_ATLAS_SHADER_PATH):
		var loaded: Resource = ResourceLoader.load(VOXEL_ATLAS_SHADER_PATH)
		if loaded is Shader:
			_voxel_shader = loaded as Shader
	return _voxel_shader


func _get_eye_mat_id_texture() -> ImageTexture:
	if _eye_mat_id_tex == null:
		var img: Image = Image.create(1, 1, false, Image.FORMAT_RGBA8)
		img.set_pixel(0, 0, Color(float(EYE_CORNEA_SEMANTIC_ID) / 255.0, 0.12, 0.0, 0.0))
		_eye_mat_id_tex = ImageTexture.create_from_image(img)
	return _eye_mat_id_tex


func _get_white_albedo_ao_texture() -> ImageTexture:
	if _white_albedo_ao_tex == null:
		var img: Image = Image.create(1, 1, false, Image.FORMAT_RGBA8)
		img.set_pixel(0, 0, Color(1.0, 1.0, 1.0, 1.0))
		_white_albedo_ao_tex = ImageTexture.create_from_image(img)
	return _white_albedo_ao_tex


func _create_option_b_eye_shader_material(base_mat: Material = null) -> ShaderMaterial:
	var sm: ShaderMaterial = ShaderMaterial.new()
	var shader: Shader = _get_voxel_shader()
	if shader != null:
		sm.shader = shader

	var albedo_tex: Texture2D = _get_white_albedo_ao_texture()
	var tint: Color = Color(0.86, 0.88, 0.84, 1.0)
	if base_mat is BaseMaterial3D:
		var bm: BaseMaterial3D = base_mat as BaseMaterial3D
		if bm.albedo_texture != null:
			albedo_tex = bm.albedo_texture
		tint = bm.albedo_color

	sm.set_shader_parameter("albedo_ao_tex", albedo_tex)
	sm.set_shader_parameter("mat_id_tex", _get_eye_mat_id_texture())
	sm.set_shader_parameter("use_mat_rg8_ba_tex", false)
	sm.set_shader_parameter("use_coverage_emissive_tex", false)
	sm.set_shader_parameter("use_mat_id_tex", true)
	sm.set_shader_parameter("eye_blink_closed", 0.0)
	sm.set_shader_parameter("eye_pupil_dilation", 0.5)
	sm.set_shader_parameter("eye_tint_color", tint)
	sm.set_shader_parameter("eye_eyelid_color", Color(0.32, 0.26, 0.22, 1.0))
	sm.set_shader_parameter("eye_night_glow", 0.0)
	sm.set_shader_parameter("eye_catchlight_gain", 0.92)
	sm.set_shader_parameter("eye_shutter_steps", 4)
	sm.set_shader_parameter("eye_shutter_step", 0)
	sm.set_shader_parameter("eye_recess_depth_vox", 1.0)
	return sm


func _attach_option_b_eye_sockets(
	root_node: Node3D,
	meta: Dictionary,
	eye_sockets: Array
) -> ShaderMaterial:
	var eye_sm: ShaderMaterial = _create_option_b_eye_shader_material(null)
	var parent_anchor: Node3D = root_node
	var skel: Skeleton3D = _find_skeleton(root_node)
	if skel != null:
		var head_idx: int = skel.find_bone("head")
		if head_idx < 0:
			head_idx = skel.find_bone("Head")
		if head_idx >= 0:
			var att: BoneAttachment3D = BoneAttachment3D.new()
			att.name = "OptionBEyeSockets"
			att.bone_name = skel.get_bone_name(head_idx)
			skel.add_child(att)
			parent_anchor = att

	# Build tiny hard-edged recessed micro-voxel corneal quads (never SphereMesh).
	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var vox_size: float = maxf(0.012, float(meta.get("voxelSizeMeters", 0.016)))
	var quad_half: Vector3 = Vector3(vox_size * 0.75, vox_size * 0.75, vox_size * 0.25)

	if not eye_sockets.is_empty():
		for sock_raw: Variant in eye_sockets:
			if not (sock_raw is Dictionary):
				continue
			var sock: Dictionary = sock_raw as Dictionary
			var lpos: Vector3 = sock.get("local_position", Vector3.ZERO) as Vector3
			_append_voxel_prism_to_surface(st, lpos, quad_half * 2.0, Color(0.92, 0.94, 0.90, 1.0))
	else:
		_append_voxel_prism_to_surface(st, Vector3(-vox_size * 2.4, vox_size * 1.2, vox_size * 2.6), quad_half * 2.0, Color(0.92, 0.94, 0.90, 1.0))
		_append_voxel_prism_to_surface(st, Vector3(vox_size * 2.4, vox_size * 1.2, vox_size * 2.6), quad_half * 2.0, Color(0.92, 0.94, 0.90, 1.0))

	st.generate_normals()
	var eye_mesh: ArrayMesh = st.commit()
	var eye_mi: MeshInstance3D = MeshInstance3D.new()
	eye_mi.name = "OptionBRecessedEyeCornea"
	eye_mi.mesh = eye_mesh
	eye_mi.material_override = eye_sm
	parent_anchor.add_child(eye_mi)
	return eye_sm


func _build_collision_body(meta: Dictionary, bounds: AABB) -> StaticBody3D:
	var body: StaticBody3D = StaticBody3D.new()
	body.name = "HydratedCollision"
	var added: int = 0

	var colliders_raw: Variant = meta.get("colliders", null)
	if colliders_raw is Array and not (colliders_raw as Array).is_empty():
		for i: int in range((colliders_raw as Array).size()):
			var item: Variant = (colliders_raw as Array)[i]
			if not (item is Dictionary):
				continue
			var c_dict: Dictionary = item as Dictionary
			var col_shape: CollisionShape3D = _build_single_collider_shape(c_dict, i)
			if col_shape != null:
				body.add_child(col_shape)
				added += 1

	if added == 0 and bounds.size.length_squared() > 1e-6:
		var col: CollisionShape3D = CollisionShape3D.new()
		col.name = "BoundsCollider"
		var box: BoxShape3D = BoxShape3D.new()
		box.size = Vector3(
			maxf(bounds.size.x, 0.1),
			maxf(bounds.size.y, 0.1),
			maxf(bounds.size.z, 0.1)
		)
		col.shape = box
		col.position = bounds.get_center()
		body.add_child(col)
		added += 1

	if added == 0:
		body.free()
		return null
	return body


func _build_single_collider_shape(c_dict: Dictionary, idx: int) -> CollisionShape3D:
	var shape_kind: String = str(c_dict.get("type", c_dict.get("shape", "box"))).strip_edges().to_lower()
	var col: CollisionShape3D = CollisionShape3D.new()
	col.name = "Collider_%d" % idx

	if c_dict.has("min") and c_dict.has("max"):
		var min_v: Vector3 = _parse_vec3(c_dict["min"], Vector3.ZERO)
		var max_v: Vector3 = _parse_vec3(c_dict["max"], Vector3.ONE)
		var sz: Vector3 = _clamp_positive_vec3(max_v - min_v)
		var box: BoxShape3D = BoxShape3D.new()
		box.size = sz
		col.shape = box
		col.position = (min_v + max_v) * 0.5
		return col

	var center: Vector3 = _parse_vec3(c_dict.get("center", c_dict.get("position", null)), Vector3.ZERO)
	col.position = center

	match shape_kind:
		"cylinder":
			var cyl: CylinderShape3D = CylinderShape3D.new()
			cyl.radius = maxf(float(c_dict.get("radius", 0.5)), 0.05)
			cyl.height = maxf(float(c_dict.get("height", 1.0)), 0.1)
			col.shape = cyl
		"capsule":
			var cap: CapsuleShape3D = CapsuleShape3D.new()
			cap.radius = maxf(float(c_dict.get("radius", 0.35)), 0.05)
			cap.height = maxf(float(c_dict.get("height", 1.6)), 0.15)
			col.shape = cap
		"sphere":
			var sph: SphereShape3D = SphereShape3D.new()
			sph.radius = maxf(float(c_dict.get("radius", 0.5)), 0.05)
			col.shape = sph
		_:
			var box_s: BoxShape3D = BoxShape3D.new()
			box_s.size = _clamp_positive_vec3(_parse_vec3(c_dict.get("size", c_dict.get("extents", null)), Vector3.ONE))
			col.shape = box_s
	return col


func _extract_fluid_containers(
	entry_id: String,
	meta: Dictionary,
	opts: Dictionary,
	xform: Transform3D,
	bounds: AABB
) -> Array:
	var out: Array = []
	var sources: Array = []
	for key: String in ["fluidContainers", "fluid_containers"]:
		var arr: Variant = meta.get(key, null)
		if arr is Array:
			sources.append_array(arr as Array)
	var opt_arr: Variant = opts.get("fluid_containers", null)
	if opt_arr is Array:
		sources.append_array(opt_arr as Array)

	for i: int in range(sources.size()):
		var raw_item: Variant = sources[i]
		if not (raw_item is Dictionary):
			continue
		var fc: Dictionary = raw_item as Dictionary
		var fc_id: String = str(fc.get("id", "%s_basin_%d" % [entry_id, i]))
		var local_center: Vector3 = _parse_vec3(
			fc.get("centerMeters", fc.get("center", null)),
			Vector3(bounds.get_center().x, bounds.position.y + bounds.size.y * 0.45, bounds.get_center().z)
		)
		var size_xz: Variant = fc.get("sizeMeters", fc.get("innerBasinSizeM", null))
		var basin_size: Vector3 = Vector3(1.2, 0.7, 1.2)
		if size_xz is Array:
			var s_arr: Array = size_xz as Array
			if s_arr.size() >= 3:
				basin_size = Vector3(float(s_arr[0]), float(s_arr[1]), float(s_arr[2]))
			elif s_arr.size() == 2:
				basin_size = Vector3(float(s_arr[0]), 0.7, float(s_arr[1]))
		var world_center: Vector3 = xform * local_center
		out.append({
			"id": fc_id,
			"entry_id": entry_id,
			"fluid_kind": str(fc.get("fluidKind", fc.get("fluid_kind", "water"))),
			"initial_volume_liters": float(fc.get("initialVolumeLiters", fc.get("initialMass", 0.0))),
			"watertight": bool(fc.get("watertight", fc.get("closedShell", true))),
			"local_center": local_center,
			"world_center": world_center,
			"size_m": basin_size,
			"world_aabb": AABB(world_center - basin_size * 0.5, basin_size),
			"ports": fc.get("ports", []),
			"raw": fc.duplicate(true),
		})
	return out


func _extract_fluid_sources(entry_id: String, meta: Dictionary, opts: Dictionary, xform: Transform3D) -> Array:
	var out: Array = []
	var sources: Array = []
	for key: String in ["fluidSources", "fluid_sources"]:
		var arr: Variant = meta.get(key, null)
		if arr is Array:
			sources.append_array(arr as Array)
	var opt_arr: Variant = opts.get("fluid_sources", null)
	if opt_arr is Array:
		sources.append_array(opt_arr as Array)

	for i: int in range(sources.size()):
		var raw_item: Variant = sources[i]
		if not (raw_item is Dictionary):
			continue
		var fs_dict: Dictionary = raw_item as Dictionary
		var local_pos: Vector3 = _parse_vec3(fs_dict.get("position", null), Vector3.ZERO)
		out.append({
			"id": str(fs_dict.get("id", "%s_source_%d" % [entry_id, i])),
			"entry_id": entry_id,
			"kind": str(fs_dict.get("kind", fs_dict.get("gate", "sluice"))),
			"fluid_kind": str(fs_dict.get("fluidKind", "water")),
			"local_position": local_pos,
			"world_position": xform * local_pos,
			"raw": fs_dict.duplicate(true),
		})
	return out


func _extract_hydro_rotors(entry_id: String, meta: Dictionary, opts: Dictionary, xform: Transform3D) -> Array:
	var out: Array = []
	var sources: Array = []
	for key: String in ["hydroRotors", "hydro_rotors"]:
		var arr: Variant = meta.get(key, null)
		if arr is Array:
			sources.append_array(arr as Array)
	var opt_arr: Variant = opts.get("hydro_rotors", null)
	if opt_arr is Array:
		sources.append_array(opt_arr as Array)

	for i: int in range(sources.size()):
		var raw_item: Variant = sources[i]
		if not (raw_item is Dictionary):
			continue
		var hr: Dictionary = raw_item as Dictionary
		var local_pos: Vector3 = _parse_vec3(hr.get("position", hr.get("pivot", null)), Vector3.ZERO)
		var axis_vec: Vector3 = _parse_vec3(hr.get("axis", null), Vector3(1.0, 0.0, 0.0)).normalized()
		out.append({
			"id": str(hr.get("id", "%s_rotor_%d" % [entry_id, i])),
			"entry_id": entry_id,
			"diameter_m": float(hr.get("diameterM", hr.get("diameter_m", 3.1))),
			"blade_count": int(hr.get("bladeCount", hr.get("blade_count", 8))),
			"axis": axis_vec,
			"load": str(hr.get("load", "millstone")),
			"local_position": local_pos,
			"world_position": xform * local_pos,
			"raw": hr.duplicate(true),
		})
	return out


func _extract_and_tag_interactables(
	entry_id: String,
	asset_root: Node3D,
	collision_body: StaticBody3D,
	meta: Dictionary,
	opts: Dictionary,
	xform: Transform3D,
	bounds: AABB
) -> Array:
	var out: Array = []

	# 1. AtomicSpec ports
	var atomic_raw: Variant = meta.get("atomicSpec", meta.get("atomic_spec", null))
	if atomic_raw is Dictionary:
		var ports_raw: Variant = (atomic_raw as Dictionary).get("ports", [])
		if ports_raw is Array:
			for p_raw: Variant in (ports_raw as Array):
				if not (p_raw is Dictionary):
					continue
				var port: Dictionary = p_raw as Dictionary
				var p_id: String = str(port.get("id", "port"))
				var p_kind: String = _map_atomic_port_kind(str(port.get("kind", "generic")), str(port.get("domain", "")))
				var local_pos: Vector3 = _parse_vec3(port.get("at", port.get("position", null)), bounds.get_center())
				out.append({
					"interactable_id": "%s::%s" % [entry_id, p_id],
					"port_id": p_id,
					"interactable_kind": p_kind,
					"interactable_label": str(meta.get("nameZh", entry_id)),
					"interactable_hint": "按 E 交互",
					"local_position": local_pos,
					"world_position": xform * local_pos,
					"node": asset_root,
					"source": "atomicSpec",
				})

	# 2. InteractionSockets
	for skey: String in ["interactionSockets", "interaction_sockets"]:
		var socks_raw: Variant = meta.get(skey, null)
		if socks_raw is Array:
			for s_raw: Variant in (socks_raw as Array):
				if not (s_raw is Dictionary):
					continue
				var sock: Dictionary = s_raw as Dictionary
				var sid: String = str(sock.get("id", sock.get("socketId", "socket")))
				var local_pos: Vector3 = _parse_vec3(sock.get("position", sock.get("at", null)), bounds.get_center())
				out.append({
					"interactable_id": "%s::%s" % [entry_id, sid],
					"port_id": sid,
					"interactable_kind": str(sock.get("kind", "generic")),
					"interactable_label": str(sock.get("label", meta.get("nameZh", entry_id))),
					"interactable_hint": str(sock.get("hint", "按 E 交互")),
					"local_position": local_pos,
					"world_position": xform * local_pos,
					"node": asset_root,
					"source": "interactionSockets",
				})

	# 3. RoomKit doors & workbenches
	var rk_raw: Variant = meta.get("roomKit", meta.get("room_kit", null))
	if rk_raw is Dictionary:
		var rk: Dictionary = rk_raw as Dictionary
		for d_raw: Variant in (rk.get("doors", []) as Array if rk.get("doors", null) is Array else []):
			if d_raw is Dictionary:
				var d: Dictionary = d_raw as Dictionary
				var local_pos: Vector3 = _parse_vec3(d.get("position", d.get("at", null)), Vector3.ZERO)
				out.append({
					"interactable_id": "%s::door_%s" % [entry_id, str(d.get("id", out.size()))],
					"interactable_kind": "door",
					"interactable_label": str(d.get("label", "建筑门扉")),
					"interactable_hint": "按 E 开合门扉",
					"local_position": local_pos,
					"world_position": xform * local_pos,
					"node": asset_root,
					"source": "roomKit",
				})
		for w_raw: Variant in (rk.get("workbenches", []) as Array if rk.get("workbenches", null) is Array else []):
			if w_raw is Dictionary:
				var w: Dictionary = w_raw as Dictionary
				var local_pos: Vector3 = _parse_vec3(w.get("position", w.get("at", null)), bounds.get_center())
				out.append({
					"interactable_id": "%s::bench_%s" % [entry_id, str(w.get("id", out.size()))],
					"interactable_kind": "workbench",
					"interactable_label": str(w.get("label", "工坊操作台")),
					"interactable_hint": "按 E 使用工作台",
					"local_position": local_pos,
					"world_position": xform * local_pos,
					"node": asset_root,
					"source": "roomKit",
				})

	# 4. Explicit opts interactable descriptor
	var opt_iid: String = str(opts.get("interactable_id", "")).strip_edges()
	if not opt_iid.is_empty():
		var opt_kind: String = str(opts.get("interactable_kind", "generic"))
		var opt_label: String = str(opts.get("interactable_label", meta.get("nameZh", entry_id)))
		var opt_hint: String = str(opts.get("interactable_hint", "按 E 交互"))
		out.append({
			"interactable_id": opt_iid,
			"interactable_kind": opt_kind,
			"interactable_label": opt_label,
			"interactable_hint": opt_hint,
			"local_position": bounds.get_center(),
			"world_position": xform * bounds.get_center(),
			"node": asset_root,
			"source": "opts",
		})

	# Tag primary interactable metadata on asset_root and collision_body for InteractionRay
	if not out.is_empty():
		var primary: Dictionary = out[0] as Dictionary
		for target_node: Node in [asset_root, collision_body]:
			if target_node != null:
				target_node.set_meta("interactable_id", str(primary.get("interactable_id", entry_id)))
				target_node.set_meta("interactable_kind", str(primary.get("interactable_kind", "generic")))
				target_node.set_meta("interactable_label", str(primary.get("interactable_label", entry_id)))
				target_node.set_meta("interactable_hint", str(primary.get("interactable_hint", "按 E 交互")))

	return out


func _map_atomic_port_kind(raw_kind: String, domain: String) -> String:
	var k: String = raw_kind.strip_edges().to_lower()
	var d: String = domain.strip_edges().to_lower()
	if d == "shop" or k == "shop_counter":
		return "shop_counter"
	match k:
		"storage":
			return "chest"
		"station", "craft", "anvil", "hearth":
			return "workbench"
		"door", "gate":
			return "door"
		"mechanism", "lever", "valve":
			return "mechanism"
		_:
			return "generic"


func _extract_kinetic_parts(entry_id: String, asset_root: Node3D, meta: Dictionary, opts: Dictionary) -> Array:
	var out: Array = []
	var sources: Array = []
	for key: String in ["kineticParts", "kinetic_parts"]:
		var arr: Variant = meta.get(key, null)
		if arr is Array:
			sources.append_array(arr as Array)
	var opt_arr: Variant = opts.get("kinetic_parts", null)
	if opt_arr is Array:
		sources.append_array(opt_arr as Array)

	for i: int in range(sources.size()):
		var raw_item: Variant = sources[i]
		if not (raw_item is Dictionary):
			continue
		var kp: Dictionary = raw_item as Dictionary
		var kp_id: String = str(kp.get("id", kp.get("name", "%s_kp_%d" % [entry_id, i])))
		var mode: String = str(kp.get("mode", kp.get("kind", "oscillate"))).strip_edges().to_lower()
		var coupled_rotor: String = str(kp.get("coupledRotorId", kp.get("coupled_rotor_id", ""))).strip_edges()
		var is_physical: bool = (
			not coupled_rotor.is_empty()
			or mode in ["gear", "actuator", "hydro_waterwheel", "sluice_gate", "gravity_counterweight"]
			or kp_id.to_lower().contains("sluice")
			or kp_id.to_lower().contains("portcullis")
			or kp_id.to_lower().contains("lock")
			or kp_id.to_lower().contains("gear")
			or kp_id.to_lower().contains("hammer")
		)
		var axis_vec: Vector3 = _parse_vec3(kp.get("axis", null), Vector3.UP).normalized()
		var pivot_vec: Vector3 = _parse_vec3(kp.get("pivot", kp.get("position", null)), Vector3.ZERO)
		var bound_node: Node3D = _find_node_by_name_ci(asset_root, kp_id)
		if bound_node == null:
			bound_node = Node3D.new()
			bound_node.name = "KineticPivot_%s" % _sanitize_node_name(kp_id)
			bound_node.position = pivot_vec
			asset_root.add_child(bound_node)

		out.append({
			"id": kp_id,
			"entry_id": entry_id,
			"mode": mode,
			"axis": axis_vec,
			"pivot": pivot_vec,
			"speed_rad_s": float(kp.get("speedRadPerSec", kp.get("speed_rad_s", 0.35))),
			"amplitude_rad": float(kp.get("amplitudeRad", kp.get("amplitude_rad", 0.14))),
			"travel_m": float(kp.get("travelM", kp.get("travel_m", 0.0))),
			"coupled_rotor_id": coupled_rotor,
			"is_physical": is_physical,
			"node": bound_node,
			"base_position": bound_node.position,
			"base_rotation": bound_node.rotation,
			"phase": float(i) * 0.73,
		})
	return out


func _extract_eye_sockets(meta: Dictionary, opts: Dictionary, bounds: AABB, as_creature: bool) -> Array:
	var out: Array = []
	for key: String in ["eyeSockets", "eye_sockets"]:
		var arr: Variant = meta.get(key, null)
		if arr is Array:
			for raw_item: Variant in (arr as Array):
				if raw_item is Dictionary:
					var d: Dictionary = raw_item as Dictionary
					out.append({
						"id": str(d.get("id", d.get("side", "eye_%d" % out.size()))),
						"parent_bone": str(d.get("parentBoneId", d.get("bone", "head"))),
						"local_position": _parse_vec3(d.get("position", d.get("at", null)), Vector3.ZERO),
						"recess_vox": int(d.get("recessDepthVox", d.get("recess_vox", 1))),
					})
	var opt_socks: Variant = opts.get("eye_sockets", null)
	if opt_socks is Array:
		for raw_item: Variant in (opt_socks as Array):
			if raw_item is Dictionary:
				out.append(raw_item as Dictionary)

	if out.is_empty() and as_creature:
		var vox: float = maxf(0.014, float(meta.get("voxelSizeMeters", 0.016)))
		var eye_h: float = minf(0.08, bounds.size.y * 0.06)
		var eye_w: float = maxf(vox * 2.2, minf(0.06, bounds.size.x * 0.16))
		var eye_fwd: float = maxf(vox * 2.5, minf(0.10, bounds.size.z * 0.12))
		out.append({"id": "eye_L", "parent_bone": "head", "local_position": Vector3(-eye_w, eye_h, eye_fwd), "recess_vox": 1})
		out.append({"id": "eye_R", "parent_bone": "head", "local_position": Vector3(eye_w, eye_h, eye_fwd), "recess_vox": 1})
	return out


func _attach_creature_animator(
	asset_root: Node3D,
	entry_id: String,
	meta: Dictionary,
	bounds: AABB,
	opts: Dictionary
) -> CreatureAnimator:
	var family_id: String = str(opts.get("family_id", entry_id)).strip_edges().to_lower()
	var skel_meta: Dictionary = meta.get("skeleton", {}) if (meta.get("skeleton", null) is Dictionary) else {}
	var archetype: String = str(opts.get("archetype", skel_meta.get("archetype", ""))).strip_edges().to_lower()
	var attack_style: String = str(opts.get("attack_style", "")).strip_edges().to_lower()

	asset_root.set_meta("family_id", family_id)
	if not archetype.is_empty():
		asset_root.set_meta("archetype", archetype)
	if not attack_style.is_empty():
		asset_root.set_meta("attack_style", attack_style)
	if bounds.size.y > 0.05:
		asset_root.set_meta("body_height_m", bounds.size.y)
		asset_root.set_meta("body_length_m", maxf(bounds.size.z, bounds.size.y * 0.55))

	var anim: CreatureAnimator = CreatureAnimator.new()
	anim.name = "CreatureAnimator"
	anim.auto_step = bool(opts.get("auto_step_animator", false))
	asset_root.add_child(anim)
	anim.bind_target(asset_root)
	anim.set_creature_context(
		family_id,
		float(opts.get("ambient_light", 0.78)),
		float(opts.get("alertness", 0.20))
	)
	if not archetype.is_empty() or not attack_style.is_empty():
		anim.set_archetype_context(archetype, attack_style, bounds.size.y, maxf(bounds.size.z, bounds.size.y * 0.55))
	anim.apply_action_cue({
		"primitive": str(opts.get("initial_primitive", "idle")),
		"channel": "posture",
		"intensity": 0.60,
		"loop_mode": "loop",
		"variant_seed": abs(entry_id.hash()) % 97,
	})
	return anim


func _configure_lod_visibility(root_node: Node3D) -> Dictionary:
	var lod0_nodes: Array[Node3D] = []
	var lod1_nodes: Array[Node3D] = []
	var lod2_nodes: Array[Node3D] = []
	var inactive_extra_nodes: Array[Node3D] = []
	if root_node != null:
		_collect_lod_hierarchy(root_node, lod0_nodes, lod1_nodes, lod2_nodes, inactive_extra_nodes)

	var has_lod0: bool = not lod0_nodes.is_empty()
	var has_lod1: bool = not lod1_nodes.is_empty()
	var has_lod2: bool = not lod2_nodes.is_empty()

	if has_lod0:
		_set_lod_group_visible(lod0_nodes, true)
		_set_lod_group_visible(lod1_nodes, false)
		_set_lod_group_visible(lod2_nodes, false)
	elif has_lod1:
		_set_lod_group_visible(lod1_nodes, true)
		_set_lod_group_visible(lod2_nodes, false)
	elif has_lod2:
		_set_lod_group_visible(lod2_nodes, true)

	_set_lod_group_visible(inactive_extra_nodes, false)

	return {
		0: lod0_nodes,
		1: lod1_nodes,
		2: lod2_nodes,
	}


func _collect_lod_hierarchy(
	node: Node,
	lod0_nodes: Array[Node3D],
	lod1_nodes: Array[Node3D],
	lod2_nodes: Array[Node3D],
	inactive_extra_nodes: Array[Node3D]
) -> void:
	for child: Node in node.get_children():
		if child is Node3D:
			var n3: Node3D = child as Node3D
			var lod_idx: int = _detect_node_lod_index(n3)
			if lod_idx == 0:
				lod0_nodes.append(n3)
				continue
			if lod_idx == 1:
				lod1_nodes.append(n3)
				continue
			if lod_idx == 2:
				lod2_nodes.append(n3)
				continue
			if _node_has_inactive_default_extra(n3):
				inactive_extra_nodes.append(n3)
				continue
		_collect_lod_hierarchy(child, lod0_nodes, lod1_nodes, lod2_nodes, inactive_extra_nodes)


func _detect_node_lod_index(node: Node3D) -> int:
	if node.has_meta("extras"):
		var ex_raw: Variant = node.get_meta("extras")
		if ex_raw is Dictionary:
			var ex: Dictionary = ex_raw as Dictionary
			if ex.has("lodIndex"):
				var idx_val: int = int(ex["lodIndex"])
				if idx_val >= 0 and idx_val <= 2:
					return idx_val
			if ex.has("lod"):
				var lod_v: Variant = ex["lod"]
				if lod_v is int or lod_v is float:
					var l_int: int = int(lod_v)
					if l_int >= 0 and l_int <= 2:
						return l_int
				else:
					var tag_idx: int = _parse_lod_tag_string(str(lod_v))
					if tag_idx >= 0:
						return tag_idx
			if ex.has("layerTag"):
				var lt_idx: int = _parse_lod_tag_string(str(ex["layerTag"]))
				if lt_idx >= 0:
					return lt_idx
	return _parse_lod_tag_string(node.name)


func _parse_lod_tag_string(raw_name: String) -> int:
	var upper: String = raw_name.strip_edges().to_upper()
	if upper.is_empty():
		return -1
	if upper == "LOD0" or upper == "LOD_0" or upper == "LOD-0" or upper.ends_with("_LOD0") or upper.ends_with("-LOD0") or upper.ends_with("_LOD_0"):
		return 0
	if upper == "LOD1" or upper == "LOD_1" or upper == "LOD-1" or upper.ends_with("_LOD1") or upper.ends_with("-LOD1") or upper.ends_with("_LOD_1"):
		return 1
	if upper == "LOD2" or upper == "LOD_2" or upper == "LOD-2" or upper.ends_with("_LOD2") or upper.ends_with("-LOD2") or upper.ends_with("_LOD_2"):
		return 2
	return -1


func _node_has_inactive_default_extra(node: Node3D) -> bool:
	if not node.has_meta("extras"):
		return false
	var ex_raw: Variant = node.get_meta("extras")
	if ex_raw is Dictionary:
		var ex: Dictionary = ex_raw as Dictionary
		if ex.has("activeByDefault") and not bool(ex["activeByDefault"]):
			return true
	return false


func _set_lod_group_visible(nodes: Array[Node3D], is_vis: bool) -> void:
	for n: Node3D in nodes:
		if n != null and is_instance_valid(n):
			n.visible = is_vis


func _attach_wearables(asset_root: Node3D, wearables: Array, host_bounds: AABB = AABB()) -> WearableFitter:
	var fitter: WearableFitter = WearableFitter.new()
	fitter.name = "WearableFitter"
	asset_root.add_child(fitter)

	var host_h: float = host_bounds.size.y if host_bounds.size.y > 0.25 else 1.72
	var host_w: float = host_bounds.size.x if host_bounds.size.x > 0.12 else 0.56
	var host_d: float = host_bounds.size.z if host_bounds.size.z > 0.10 else 0.30

	for item: Variant in wearables:
		var w_id: String = ""
		var slot: String = "torso"
		var body_radius: float = 0.26
		if item is String:
			w_id = (item as String).strip_edges()
		elif item is Dictionary:
			var d: Dictionary = item as Dictionary
			w_id = str(d.get("entry_id", d.get("id", ""))).strip_edges()
			slot = str(d.get("slot", "torso")).strip_edges().to_lower()
			body_radius = float(d.get("body_radius", 0.26))
		if w_id.is_empty():
			continue

		var w_res: Dictionary = hydrate_asset(
			w_id,
			null,
			Transform3D.IDENTITY,
			{
				"collision": false,
				"as_creature": false,
				"fallback_size": Vector3(0.56, 0.72, 0.34),
				"fallback_color": Color(0.26, 0.30, 0.38, 1.0),
				"node_name": "Wearable_%s" % slot,
			}
		)
		var w_node_var: Variant = w_res.get("node", null)
		if w_node_var is Node3D:
			var w_node: Node3D = w_node_var as Node3D
			var is_garment_slot: bool = slot in ["torso", "chest", "cape", "cloak", "back", "skirt"]
			var is_cape_slot: bool = slot in ["cape", "cloak", "back"]
			if is_garment_slot:
				var w_bounds: AABB = w_res.get("bounds", AABB()) as AABB
				if w_bounds.size.y > 0.1 and w_bounds.size.x > 0.05:
					var target_h: float = host_h * (0.64 if is_cape_slot else 0.58)
					var scale_y: float = clampf(target_h / w_bounds.size.y, 0.45, 1.35)
					var target_w: float = host_w * (0.96 if is_cape_slot else 1.04)
					var scale_xz: float = clampf(target_w / w_bounds.size.x, 0.45, 1.35)
					w_node.scale = Vector3(scale_xz, scale_y, scale_xz)
					# Hang garment cleanly from shoulder/collar pivot so wind sway rotates around shoulders.
					var top_y_scaled: float = (w_bounds.position.y + w_bounds.size.y) * scale_y
					var z_off: float = -maxf(host_d * 0.52, body_radius * 0.55) if is_cape_slot else 0.0
					w_node.position = Vector3(0.0, -top_y_scaled, z_off)

			var anchor: Node3D = fitter.fit_wearable(asset_root, slot, w_node, body_radius)
			if is_garment_slot and anchor != null and not (anchor is BoneAttachment3D):
				var shoulder_y: float = host_h * (0.80 if is_cape_slot else 0.78)
				anchor.position = Vector3(0.0, shoulder_y, -host_d * 0.12 if is_cape_slot else 0.0)
	return fitter


func _build_architectural_fallback(entry_id: String, size_m: Vector3, opts: Dictionary) -> Node3D:
	var root: Node3D = Node3D.new()
	root.name = "FallbackArchitectural"
	root.set_meta("fallback_reason", "catalog_not_baked")
	root.set_meta("fallback_entry_id", entry_id)

	var base_color: Color = _resolve_fallback_color(entry_id, opts)
	var roof_color: Color = base_color.darkened(0.24)
	var trim_color: Color = base_color.lightened(0.14)

	var mat: StandardMaterial3D = StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.84

	# LOD0: stepped voxel architectural massing (plinth + main body + cornice + roof tier)
	var lod0: Node3D = Node3D.new()
	lod0.name = "LOD0"
	var st0: SurfaceTool = SurfaceTool.new()
	st0.begin(Mesh.PRIMITIVE_TRIANGLES)
	var plinth_h: float = minf(size_m.y * 0.16, 1.8)
	var body_h: float = maxf(size_m.y * 0.62, 0.15)
	var roof_h: float = maxf(size_m.y - plinth_h - body_h, 0.10)
	_append_voxel_prism_to_surface(st0, Vector3(0.0, plinth_h * 0.5, 0.0), Vector3(size_m.x, plinth_h, size_m.z), base_color.darkened(0.16))
	_append_voxel_prism_to_surface(st0, Vector3(0.0, plinth_h + body_h * 0.5, 0.0), Vector3(size_m.x * 0.94, body_h, size_m.z * 0.94), base_color)
	_append_voxel_prism_to_surface(st0, Vector3(0.0, plinth_h + body_h + roof_h * 0.25, 0.0), Vector3(size_m.x * 0.98, roof_h * 0.5, size_m.z * 0.98), trim_color)
	_append_voxel_prism_to_surface(st0, Vector3(0.0, plinth_h + body_h + roof_h * 0.72, 0.0), Vector3(size_m.x * 0.72, roof_h * 0.56, size_m.z * 0.72), roof_color)
	st0.generate_normals()
	var mi0: MeshInstance3D = MeshInstance3D.new()
	mi0.name = "MassingLOD0"
	mi0.mesh = st0.commit()
	mi0.material_override = mat
	lod0.add_child(mi0)
	root.add_child(lod0)

	# LOD1 & LOD2 simplified voxel silhouette blocks for MegacityHlod
	var lod1: Node3D = Node3D.new()
	lod1.name = "LOD1"
	var st1: SurfaceTool = SurfaceTool.new()
	st1.begin(Mesh.PRIMITIVE_TRIANGLES)
	_append_voxel_prism_to_surface(st1, Vector3(0.0, size_m.y * 0.42, 0.0), Vector3(size_m.x * 0.96, size_m.y * 0.84, size_m.z * 0.96), base_color)
	_append_voxel_prism_to_surface(st1, Vector3(0.0, size_m.y * 0.92, 0.0), Vector3(size_m.x * 0.76, size_m.y * 0.16, size_m.z * 0.76), roof_color)
	st1.generate_normals()
	var mi1: MeshInstance3D = MeshInstance3D.new()
	mi1.name = "MassingLOD1"
	mi1.mesh = st1.commit()
	mi1.material_override = mat
	lod1.add_child(mi1)
	root.add_child(lod1)

	var lod2: Node3D = Node3D.new()
	lod2.name = "LOD2"
	var st2: SurfaceTool = SurfaceTool.new()
	st2.begin(Mesh.PRIMITIVE_TRIANGLES)
	_append_voxel_prism_to_surface(st2, Vector3(0.0, size_m.y * 0.5, 0.0), size_m, base_color.darkened(0.08))
	st2.generate_normals()
	var mi2: MeshInstance3D = MeshInstance3D.new()
	mi2.name = "MassingLOD2"
	mi2.mesh = st2.commit()
	mi2.material_override = mat
	lod2.add_child(mi2)
	root.add_child(lod2)

	return root


func _build_voxel_creature_fallback(
	entry_id: String,
	size_m: Vector3,
	opts: Dictionary,
	meta: Dictionary
) -> Node3D:
	# Strictly ZERO CapsuleMesh or BoxMesh! Constructs an articulated Skeleton3D +
	# procedural voxel ArrayMesh body + Option B ShaderMaterial eyes so CreatureAnimator
	# and WearableFitter run identically before catalog GLB baking completes.
	var root: Node3D = Node3D.new()
	root.name = "FallbackVoxelRig"
	root.set_meta("fallback_reason", "catalog_not_baked")
	root.set_meta("fallback_entry_id", entry_id)

	var skel_meta: Dictionary = meta.get("skeleton", {}) if (meta.get("skeleton", null) is Dictionary) else {}
	var fam: String = str(opts.get("family_id", entry_id)).strip_edges().to_lower()
	var arch: String = str(opts.get("archetype", skel_meta.get("archetype", ""))).strip_edges().to_lower()
	if arch.is_empty():
		if fam.contains("crow") or fam.contains("dove") or fam.contains("swallow") or fam.contains("sparrow") or fam.contains("gull"):
			arch = "avian_winged"
		elif fam.contains("sheep") or fam.contains("deer") or fam.contains("fawn") or fam.contains("fox") or fam.contains("wolf") or fam.contains("bear") or fam.contains("drake"):
			arch = "quadruped"
		else:
			arch = "biped"

	var body_col: Color = _resolve_fallback_color(entry_id, opts)
	var accent_col: Color = body_col.lightened(0.18)
	var dark_col: Color = body_col.darkened(0.22)
	var body_mat: StandardMaterial3D = StandardMaterial3D.new()
	body_mat.vertex_color_use_as_albedo = true
	body_mat.roughness = 0.82

	var h: float = maxf(size_m.y, 0.25)
	var skel: Skeleton3D = Skeleton3D.new()
	skel.name = "VoxelSkeleton"
	root.add_child(skel)

	if arch == "avian_winged":
		_add_bone(skel, "root", "", Vector3.ZERO)
		_add_bone(skel, "pelvis", "root", Vector3(0.0, h * 0.44, 0.0))
		_add_bone(skel, "torso", "pelvis", Vector3(0.0, h * 0.14, h * 0.12))
		_add_bone(skel, "neck_0", "torso", Vector3(0.0, h * 0.16, h * 0.16))
		_add_bone(skel, "head", "neck_0", Vector3(0.0, h * 0.14, h * 0.10))
		_add_bone(skel, "beak_lower", "head", Vector3(0.0, -h * 0.04, h * 0.12))
		_add_bone(skel, "tail_0", "pelvis", Vector3(0.0, h * 0.02, -h * 0.20))
		_add_bone(skel, "wing_L_shoulder", "torso", Vector3(-h * 0.18, h * 0.05, 0.0))
		_add_bone(skel, "wing_L_inner", "wing_L_shoulder", Vector3(-h * 0.20, 0.0, -h * 0.04))
		_add_bone(skel, "wing_R_shoulder", "torso", Vector3(h * 0.18, h * 0.05, 0.0))
		_add_bone(skel, "wing_R_inner", "wing_R_shoulder", Vector3(h * 0.20, 0.0, -h * 0.04))
		_add_bone(skel, "leg_L_upper", "pelvis", Vector3(-h * 0.10, -h * 0.04, 0.0))
		_add_bone(skel, "leg_L_lower", "leg_L_upper", Vector3(0.0, -h * 0.20, -h * 0.06))
		_add_bone(skel, "foot_L", "leg_L_lower", Vector3(0.0, -h * 0.18, h * 0.06))
		_add_bone(skel, "leg_R_upper", "pelvis", Vector3(h * 0.10, -h * 0.04, 0.0))
		_add_bone(skel, "leg_R_lower", "leg_R_upper", Vector3(0.0, -h * 0.20, -h * 0.06))
		_add_bone(skel, "foot_R", "leg_R_lower", Vector3(0.0, -h * 0.18, h * 0.06))
		_attach_voxel_limb(skel, "torso", Vector3(0.0, 0.0, 0.0), Vector3(h * 0.42, h * 0.36, h * 0.62), body_col, body_mat)
		_attach_voxel_limb(skel, "head", Vector3(0.0, 0.0, 0.0), Vector3(h * 0.24, h * 0.22, h * 0.28), accent_col, body_mat)
		_attach_voxel_limb(skel, "wing_L_shoulder", Vector3(-h * 0.14, 0.0, 0.0), Vector3(h * 0.32, h * 0.08, h * 0.38), dark_col, body_mat)
		_attach_voxel_limb(skel, "wing_R_shoulder", Vector3(h * 0.14, 0.0, 0.0), Vector3(h * 0.32, h * 0.08, h * 0.38), dark_col, body_mat)
		_attach_voxel_limb(skel, "tail_0", Vector3(0.0, 0.0, -h * 0.10), Vector3(h * 0.20, h * 0.06, h * 0.30), dark_col, body_mat)
	elif arch == "quadruped":
		var len_z: float = maxf(size_m.z, h * 1.25)
		_add_bone(skel, "root", "", Vector3.ZERO)
		_add_bone(skel, "pelvis", "root", Vector3(0.0, h * 0.56, -len_z * 0.18))
		_add_bone(skel, "torso", "pelvis", Vector3(0.0, 0.0, len_z * 0.28))
		_add_bone(skel, "neck_0", "torso", Vector3(0.0, h * 0.08, len_z * 0.24))
		_add_bone(skel, "head", "neck_0", Vector3(0.0, h * 0.12, len_z * 0.14))
		_add_bone(skel, "jaw", "head", Vector3(0.0, -h * 0.05, len_z * 0.08))
		_add_bone(skel, "ear_L", "head", Vector3(-h * 0.12, h * 0.14, -len_z * 0.02))
		_add_bone(skel, "ear_R", "head", Vector3(h * 0.12, h * 0.14, -len_z * 0.02))
		_add_bone(skel, "tail_0", "pelvis", Vector3(0.0, h * 0.02, -len_z * 0.18))
		_add_bone(skel, "tail_1", "tail_0", Vector3(0.0, -h * 0.04, -len_z * 0.14))
		for side_spec: Array in [["FL", -1.0, "torso", len_z * 0.16], ["FR", 1.0, "torso", len_z * 0.16], ["BL", -1.0, "pelvis", -len_z * 0.06], ["BR", 1.0, "pelvis", -len_z * 0.06]]:
			var lid: String = str(side_spec[0])
			var sgn: float = float(side_spec[1])
			var pbone: String = str(side_spec[2])
			var zoff: float = float(side_spec[3])
			_add_bone(skel, "leg_%s_upper" % lid, pbone, Vector3(sgn * h * 0.18, -h * 0.04, zoff))
			_add_bone(skel, "leg_%s_lower" % lid, "leg_%s_upper" % lid, Vector3(0.0, -h * 0.24, -h * 0.04))
			_add_bone(skel, "paw_%s" % lid, "leg_%s_lower" % lid, Vector3(0.0, -h * 0.24, h * 0.04))
		_attach_voxel_limb(skel, "torso", Vector3(0.0, 0.0, 0.0), Vector3(h * 0.48, h * 0.40, len_z * 0.68), body_col, body_mat)
		_attach_voxel_limb(skel, "head", Vector3(0.0, 0.0, h * 0.06), Vector3(h * 0.28, h * 0.26, h * 0.36), accent_col, body_mat)
		_attach_voxel_limb(skel, "tail_0", Vector3(0.0, 0.0, -len_z * 0.12), Vector3(h * 0.12, h * 0.12, len_z * 0.28), dark_col, body_mat)
		for lid: String in ["FL", "FR", "BL", "BR"]:
			_attach_voxel_limb(skel, "leg_%s_upper" % lid, Vector3(0.0, -h * 0.14, 0.0), Vector3(h * 0.14, h * 0.28, h * 0.14), dark_col, body_mat)
			_attach_voxel_limb(skel, "leg_%s_lower" % lid, Vector3(0.0, -h * 0.12, 0.0), Vector3(h * 0.11, h * 0.26, h * 0.11), dark_col, body_mat)
	else:
		# Articulated voxel biped (NPCs & humanoid creatures)
		_add_bone(skel, "root", "", Vector3.ZERO)
		_add_bone(skel, "pelvis", "root", Vector3(0.0, h * 0.52, 0.0))
		_add_bone(skel, "torso", "pelvis", Vector3(0.0, h * 0.18, 0.0))
		_add_bone(skel, "chest", "torso", Vector3(0.0, h * 0.12, 0.0))
		_add_bone(skel, "neck_0", "chest", Vector3(0.0, h * 0.08, 0.0))
		_add_bone(skel, "head", "neck_0", Vector3(0.0, h * 0.09, 0.01))
		_add_bone(skel, "jaw", "head", Vector3(0.0, -h * 0.03, h * 0.04))
		_add_bone(skel, "arm_L_upper", "chest", Vector3(-h * 0.16, h * 0.03, 0.0))
		_add_bone(skel, "arm_L_lower", "arm_L_upper", Vector3(0.0, -h * 0.16, 0.0))
		_add_bone(skel, "arm_R_upper", "chest", Vector3(h * 0.16, h * 0.03, 0.0))
		_add_bone(skel, "arm_R_lower", "arm_R_upper", Vector3(0.0, -h * 0.16, 0.0))
		_add_bone(skel, "leg_L_upper", "pelvis", Vector3(-h * 0.08, -h * 0.02, 0.0))
		_add_bone(skel, "leg_L_lower", "leg_L_upper", Vector3(0.0, -h * 0.24, h * 0.02))
		_add_bone(skel, "foot_L", "leg_L_lower", Vector3(0.0, -h * 0.24, -h * 0.01))
		_add_bone(skel, "leg_R_upper", "pelvis", Vector3(h * 0.08, -h * 0.02, 0.0))
		_add_bone(skel, "leg_R_lower", "leg_R_upper", Vector3(0.0, -h * 0.24, h * 0.02))
		_add_bone(skel, "foot_R", "leg_R_lower", Vector3(0.0, -h * 0.24, -h * 0.01))
		_attach_voxel_limb(skel, "torso", Vector3(0.0, h * 0.04, 0.0), Vector3(h * 0.26, h * 0.30, h * 0.16), body_col, body_mat)
		_attach_voxel_limb(skel, "head", Vector3(0.0, h * 0.04, 0.0), Vector3(h * 0.18, h * 0.19, h * 0.18), Color(0.84, 0.70, 0.58, 1.0), body_mat)
		_attach_voxel_limb(skel, "arm_L_upper", Vector3(0.0, -h * 0.10, 0.0), Vector3(h * 0.09, h * 0.24, h * 0.09), accent_col, body_mat)
		_attach_voxel_limb(skel, "arm_R_upper", Vector3(0.0, -h * 0.10, 0.0), Vector3(h * 0.09, h * 0.24, h * 0.09), accent_col, body_mat)
		_attach_voxel_limb(skel, "leg_L_upper", Vector3(0.0, -h * 0.12, 0.0), Vector3(h * 0.10, h * 0.24, h * 0.10), dark_col, body_mat)
		_attach_voxel_limb(skel, "leg_L_lower", Vector3(0.0, -h * 0.12, 0.0), Vector3(h * 0.09, h * 0.24, h * 0.09), dark_col, body_mat)
		_attach_voxel_limb(skel, "leg_R_upper", Vector3(0.0, -h * 0.12, 0.0), Vector3(h * 0.10, h * 0.24, h * 0.10), dark_col, body_mat)
		_attach_voxel_limb(skel, "leg_R_lower", Vector3(0.0, -h * 0.12, 0.0), Vector3(h * 0.09, h * 0.24, h * 0.09), dark_col, body_mat)

	return root


func _add_bone(skel: Skeleton3D, bname: String, parent_name: String, pos: Vector3) -> int:
	var idx: int = skel.add_bone(bname)
	if not parent_name.is_empty():
		var pidx: int = skel.find_bone(parent_name)
		if pidx >= 0:
			skel.set_bone_parent(idx, pidx)
	skel.set_bone_rest(idx, Transform3D(Basis.IDENTITY, pos))
	return idx


func _attach_voxel_limb(
	skel: Skeleton3D,
	bone_name: String,
	offset: Vector3,
	dims: Vector3,
	col: Color,
	mat: Material
) -> void:
	var att: BoneAttachment3D = BoneAttachment3D.new()
	att.name = "Limb_%s" % bone_name
	att.bone_name = bone_name
	skel.add_child(att)

	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	_append_voxel_prism_to_surface(st, offset, dims, col)
	st.generate_normals()
	var mi: MeshInstance3D = MeshInstance3D.new()
	mi.name = "VoxelPart_%s" % bone_name
	mi.mesh = st.commit()
	mi.material_override = mat
	att.add_child(mi)


func _append_voxel_prism_to_surface(st: SurfaceTool, center: Vector3, size: Vector3, col: Color) -> void:
	var h: Vector3 = size * 0.5
	var p000: Vector3 = center + Vector3(-h.x, -h.y, -h.z)
	var p001: Vector3 = center + Vector3(-h.x, -h.y, h.z)
	var p010: Vector3 = center + Vector3(-h.x, h.y, -h.z)
	var p011: Vector3 = center + Vector3(-h.x, h.y, h.z)
	var p100: Vector3 = center + Vector3(h.x, -h.y, -h.z)
	var p101: Vector3 = center + Vector3(h.x, -h.y, h.z)
	var p110: Vector3 = center + Vector3(h.x, h.y, -h.z)
	var p111: Vector3 = center + Vector3(h.x, h.y, h.z)

	# 6 faces with subtle per-face voxel AO shading
	_emit_quad(st, p001, p101, p111, p011, col)
	_emit_quad(st, p100, p000, p010, p110, col.darkened(0.08))
	_emit_quad(st, p011, p111, p110, p010, col.lightened(0.08))
	_emit_quad(st, p000, p100, p101, p001, col.darkened(0.18))
	_emit_quad(st, p101, p100, p110, p111, col.darkened(0.04))
	_emit_quad(st, p000, p001, p011, p010, col.darkened(0.10))


func _emit_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
	# Clockwise front-face winding + flat shading (-1 smooth group) for crisp Godot 4 outward normals.
	st.set_smooth_group(-1)
	st.set_color(col)
	st.set_uv(Vector2(0.0, 0.0))
	st.add_vertex(a)
	st.set_color(col)
	st.set_uv(Vector2(1.0, 1.0))
	st.add_vertex(c)
	st.set_color(col)
	st.set_uv(Vector2(1.0, 0.0))
	st.add_vertex(b)

	st.set_smooth_group(-1)
	st.set_color(col)
	st.set_uv(Vector2(0.0, 0.0))
	st.add_vertex(a)
	st.set_color(col)
	st.set_uv(Vector2(0.0, 1.0))
	st.add_vertex(d)
	st.set_color(col)
	st.set_uv(Vector2(1.0, 1.0))
	st.add_vertex(c)


func _resolve_fallback_color(entry_id: String, opts: Dictionary) -> Color:
	var opt_col: Variant = opts.get("fallback_color", null)
	if opt_col is Color:
		return opt_col as Color
	if opt_col is Array and (opt_col as Array).size() >= 3:
		var arr: Array = opt_col as Array
		return Color(float(arr[0]), float(arr[1]), float(arr[2]), 1.0)

	var lower: String = entry_id.to_lower()
	if lower.contains("acropolis") or lower.contains("citadel") or lower.contains("mc15") or lower.contains("mc16") or lower.contains("mc17") or lower.contains("mc18"):
		return Color(0.80, 0.76, 0.68, 1.0)
	if lower.contains("aqueduct") or lower.contains("mc06") or lower.contains("mc13") or lower.contains("rampart"):
		return Color(0.64, 0.60, 0.54, 1.0)
	if lower.contains("mill") or lower.contains("waterwheel") or lower.contains("mc07") or lower.contains("bucket"):
		return Color(0.56, 0.41, 0.26, 1.0)
	if lower.contains("smithy") or lower.contains("forge") or lower.contains("golem") or lower.contains("anvil"):
		return Color(0.38, 0.36, 0.37, 1.0)
	if lower.contains("dwarf") or lower.contains("blacksmith"):
		return Color(0.54, 0.34, 0.22, 1.0)
	if lower.contains("guard") or lower.contains("morningstar"):
		return Color(0.28, 0.38, 0.56, 1.0)
	if lower.contains("goblin"):
		return Color(0.36, 0.48, 0.26, 1.0)
	if lower.contains("wolf"):
		return Color(0.46, 0.48, 0.50, 1.0)
	if lower.contains("sheep") or lower.contains("dove"):
		return Color(0.86, 0.85, 0.82, 1.0)
	if lower.contains("deer") or lower.contains("fawn") or lower.contains("fox"):
		return Color(0.68, 0.42, 0.22, 1.0)
	if lower.contains("crow"):
		return Color(0.16, 0.17, 0.20, 1.0)
	if lower.contains("drake") or lower.contains("redsand"):
		return Color(0.68, 0.32, 0.20, 1.0)
	if lower.contains("bear"):
		return Color(0.34, 0.36, 0.26, 1.0)
	return Color(0.60, 0.55, 0.48, 1.0)


func _collect_mesh_instances(node: Node, out: Array[MeshInstance3D]) -> void:
	if node is MeshInstance3D:
		out.append(node as MeshInstance3D)
	for child: Node in node.get_children():
		_collect_mesh_instances(child, out)


func _find_skeleton(node: Node) -> Skeleton3D:
	if node is Skeleton3D:
		return node as Skeleton3D
	for child: Node in node.get_children():
		var found: Skeleton3D = _find_skeleton(child)
		if found != null:
			return found
	return null


func _find_node_by_name_ci(node: Node, target_name: String) -> Node3D:
	var target_lower: String = target_name.strip_edges().to_lower()
	if target_lower.is_empty():
		return null
	if node is Node3D and node.name.to_lower() == target_lower:
		return node as Node3D
	for child: Node in node.get_children():
		var found: Node3D = _find_node_by_name_ci(child, target_lower)
		if found != null:
			return found
	return null


func _parse_vec3(raw: Variant, default_val: Vector3) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	elif raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		if d.has("x") or d.has("y") or d.has("z"):
			return Vector3(float(d.get("x", 0.0)), float(d.get("y", 0.0)), float(d.get("z", 0.0)))
	return default_val


func _sanitize_node_name(raw_name: String) -> String:
	var cleaned: String = raw_name.strip_edges().replace("/", "_").replace(":", "_").replace(".", "_").replace("@", "_")
	return cleaned if not cleaned.is_empty() else "HydratedAsset"
