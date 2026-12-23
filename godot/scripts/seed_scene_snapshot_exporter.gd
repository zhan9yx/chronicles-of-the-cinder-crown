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
const FIDELITY_SCHEMA_VERSION: String = "seed_v07_snapshot_fidelity_v1"
const WORLD_DUMP_SCHEMA_VERSION: String = "seed_v07_camera_world_dump_v1"
const CAPTURE_PROVENANCE_SCHEMA_VERSION: String = "seed_v07_capture_provenance_v1"
const MATERIAL_MANIFEST_SCHEMA_VERSION: String = "seed_v07_material_manifest_v1"
const SCHEMA_MAJOR_VERSION: int = 7

const DEFAULT_CATALOG_MANIFEST_PATH: String = "res://assets/catalog/catalog_manifest.json"
const DEFAULT_M1_MANIFEST_PATH: String = "res://assets/m1_samples/manifest.json"
const DEFAULT_CAMERA_PROBES_PATH: String = "res://data/relief_camera_probes.json"
const RELIEF_TILE_QUEUE_SCRIPT = preload("res://scripts/seed_relief_tile_queue.gd")

const DEFAULT_WORLD_SEED: int = 20261221
const DEFAULT_QUALITY_TIER: String = "Ultra"
const MAX_STREAM_TICKS: int = 450
const LOD_VOXEL_SIZES_M: Array[float] = [0.5, 1.0, 2.0, 4.0]
const HABITAT_LOD_TAGS: Dictionary = {
	0: "lod0",
	1: "lod1",
	2: "lod2",
	3: "crown_proxy",
}
const EXCLUDED_SUBTREE_NAMES: Array[String] = [
	"FirstPersonViewmodelRoot",
	"InstantCombatFx",
	"InteractFocusRing",
	"Player",
	"_StagingReliefTiles",
]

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


## Load the canonical camera probe registry (`res://data/relief_camera_probes.json`).
static func load_camera_registry(probes_path: String = DEFAULT_CAMERA_PROBES_PATH) -> Dictionary:
	if not FileAccess.file_exists(probes_path):
		return {"ok": false, "error": "probes_file_not_found:" + probes_path, "cameras": [], "cameras_by_id": {}}
	var raw_text: String = FileAccess.get_file_as_string(probes_path)
	if raw_text.strip_edges().is_empty():
		return {"ok": false, "error": "probes_file_empty:" + probes_path, "cameras": [], "cameras_by_id": {}}
	var parsed: Variant = JSON.parse_string(raw_text)
	if not (parsed is Dictionary):
		return {"ok": false, "error": "probes_invalid_json:" + probes_path, "cameras": [], "cameras_by_id": {}}
	var doc: Dictionary = parsed as Dictionary
	var cams_raw: Variant = doc.get("cameras", [])
	var cams: Array = cams_raw as Array if (cams_raw is Array) else []
	var by_id: Dictionary = {}
	var dupes: Array[String] = []
	for c_v: Variant in cams:
		if not (c_v is Dictionary):
			continue
		var cd: Dictionary = c_v as Dictionary
		var cid: String = str(cd.get("id", "")).strip_edges()
		if cid.is_empty():
			continue
		if by_id.has(cid):
			dupes.append(cid)
		by_id[cid] = cd
	return {
		"ok": dupes.is_empty() and not cams.is_empty(),
		"error": "" if dupes.is_empty() else ("duplicate_camera_ids:" + ",".join(dupes)),
		"schema_version": int(doc.get("schema_version", 1)),
		"doc": doc,
		"cameras": cams,
		"cameras_by_id": by_id,
		"duplicate_ids": dupes,
	}


## Resolve a single camera specification by ID (case-insensitive fallback).
static func get_camera_spec(camera_id: String, probes_path: String = DEFAULT_CAMERA_PROBES_PATH) -> Dictionary:
	var reg: Dictionary = load_camera_registry(probes_path)
	if not bool(reg.get("ok", false)):
		return {"ok": false, "error": str(reg.get("error", "registry_load_failed"))}
	var by_id: Dictionary = reg.get("cameras_by_id", {}) as Dictionary
	var clean_id: String = camera_id.strip_edges()
	if by_id.has(clean_id):
		var found: Dictionary = (by_id[clean_id] as Dictionary).duplicate(true)
		found["ok"] = true
		return found
	var low_target: String = clean_id.to_lower()
	for k_v: Variant in by_id.keys():
		var k: String = str(k_v)
		if k.to_lower() == low_target:
			var found_ci: Dictionary = (by_id[k] as Dictionary).duplicate(true)
			found_ci["ok"] = true
			return found_ci
	return {"ok": false, "error": "unknown_camera_id:" + clean_id}


static func default_v06_camera_out_dir(camera_id: String) -> String:
	var godot_abs: String = ProjectSettings.globalize_path("res://").rstrip("/")
	return godot_abs.get_base_dir().path_join("scratch/v06_scene_snapshots").path_join(camera_id)


## Export a full per-camera streaming snapshot + binary world dump + provenance pack (WP-070-E).
static func export_camera_snapshot(
	world: Node,
	camera_id: String,
	quality: String = DEFAULT_QUALITY_TIER,
	seed: int = DEFAULT_WORLD_SEED,
	out_dir: String = "",
	opts: Dictionary = {}
) -> Dictionary:
	var exporter: SeedSceneSnapshotExporter = new()
	return exporter._run_camera_snapshot_export(world, camera_id, quality, seed, out_dir, opts)


## Export a complete v0.7 snapshot + binary world_dump directly from any scene root (world or synthetic test scene).
static func export_world_dump(root_node: Node, opts: Dictionary = {}) -> Dictionary:
	var exporter: SeedSceneSnapshotExporter = new()
	return exporter._run_world_dump_export(root_node, opts)


## Canonical deterministic geometry_instance_id (1:1 traceable to native scene node / batch, load-order invariant).
static func make_geometry_instance_id(kind: String, node_path: String, sub_key: String = "") -> String:
	var clean_kind: String = kind.strip_edges().to_lower()
	var clean_path: String = node_path.strip_edges()
	var clean_sub: String = sub_key.strip_edges()
	if clean_sub.is_empty():
		return "%s::%s" % [clean_kind, clean_path]
	return "%s::%s::%s" % [clean_kind, clean_path, clean_sub]


## Normalize SeedHabitatRenderer LOD tags (`lod0`, `lod1`, `lod2`, `crown_proxy`, `grass_card`).
## Fixes the v0.6 bug where foliage LOD was matched against the stale `"near_glb"` string.
static func normalize_habitat_lod_tag(
	raw_tag: String,
	mmi: Node = null,
	tile_dist_m: float = -1.0
) -> Dictionary:
	var tag: String = raw_tag.strip_edges().to_lower()
	var layer: int = int(mmi.get_meta("habitat_layer", -1)) if (mmi != null and mmi.has_meta("habitat_layer")) else -1
	if tag == "grass_card" or layer == 3:
		return {
			"lod_index": 0,
			"lod_tag": "grass_card",
			"habitat_mode": "grass_card",
			"is_near_glb": false,
			"is_crown_proxy": false,
			"is_grass_card": true,
		}
	if tag == "lod0":
		return {
			"lod_index": 0,
			"lod_tag": "lod0",
			"habitat_mode": "lod0",
			"is_near_glb": true,
			"is_crown_proxy": false,
			"is_grass_card": false,
		}
	if tag == "lod1":
		return {
			"lod_index": 1,
			"lod_tag": "lod1",
			"habitat_mode": "lod1",
			"is_near_glb": true,
			"is_crown_proxy": false,
			"is_grass_card": false,
		}
	if tag == "lod2":
		return {
			"lod_index": 2,
			"lod_tag": "lod2",
			"habitat_mode": "lod2",
			"is_near_glb": true,
			"is_crown_proxy": false,
			"is_grass_card": false,
		}
	if tag == "crown_proxy" or tag == "far_crown_proxy" or tag == "lod3":
		return {
			"lod_index": 3,
			"lod_tag": "crown_proxy",
			"habitat_mode": "crown_proxy",
			"is_near_glb": false,
			"is_crown_proxy": true,
			"is_grass_card": false,
		}

	var resolved_idx: int = -1
	if mmi != null:
		if mmi.has_meta("habitat_lod_index"):
			resolved_idx = int(mmi.get_meta("habitat_lod_index", -1))
		elif mmi.has_meta("lod_level"):
			resolved_idx = int(mmi.get_meta("lod_level", -1))
		elif mmi.has_meta("glb_lod_level"):
			resolved_idx = int(mmi.get_meta("glb_lod_level", -1))
	if resolved_idx < 0:
		var nlow: String = str(mmi.name).to_lower() if mmi != null else ""
		if nlow.contains("crownproxy"):
			resolved_idx = 3
		elif nlow.contains("_lod0"):
			resolved_idx = 0
		elif nlow.contains("_lod1"):
			resolved_idx = 1
		elif nlow.contains("_lod2"):
			resolved_idx = 2
		elif tile_dist_m >= 0.0:
			if tile_dist_m <= 36.0:
				resolved_idx = 0
			elif tile_dist_m <= 76.0:
				resolved_idx = 1
			else:
				resolved_idx = 2
		else:
			resolved_idx = 0
	resolved_idx = clampi(resolved_idx, 0, 3)
	var norm_tag: String = str(HABITAT_LOD_TAGS.get(resolved_idx, "lod0"))
	return {
		"lod_index": resolved_idx,
		"lod_tag": norm_tag,
		"habitat_mode": norm_tag,
		"is_near_glb": resolved_idx <= 2,
		"is_crown_proxy": resolved_idx == 3,
		"is_grass_card": false,
	}


static func shadow_mode_name(setting: int) -> String:
	match setting:
		GeometryInstance3D.SHADOW_CASTING_SETTING_OFF:
			return "off"
		GeometryInstance3D.SHADOW_CASTING_SETTING_ON:
			return "on"
		GeometryInstance3D.SHADOW_CASTING_SETTING_DOUBLE_SIDED:
			return "double_sided"
		GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY:
			return "shadows_only"
		_:
			return "on"


## Build exact 6-plane perspective frustum data from camera Dictionary.
static func build_camera_frustum(camera_data: Dictionary) -> Dictionary:
	var pos: Vector3 = _parse_vec3(camera_data.get("position", [0.0, 0.0, 0.0]), Vector3.ZERO)
	var fwd: Vector3 = _parse_vec3(camera_data.get("forward", [0.0, 0.0, -1.0]), Vector3(0.0, 0.0, -1.0))
	if fwd.length_squared() < 1e-8:
		fwd = Vector3(0.0, 0.0, -1.0)
	else:
		fwd = fwd.normalized()
	var up_hint: Vector3 = _parse_vec3(camera_data.get("up", [0.0, 1.0, 0.0]), Vector3.UP)
	var right: Vector3 = _parse_vec3(camera_data.get("right", []), Vector3.ZERO)
	if right.length_squared() < 1e-6:
		right = fwd.cross(up_hint)
		if right.length_squared() < 1e-6:
			right = Vector3.RIGHT
	right = right.normalized()
	var up: Vector3 = right.cross(fwd).normalized()
	var fov_deg: float = clampf(float(camera_data.get("fov_deg", 72.0)), 5.0, 170.0)
	var near_m: float = maxf(0.01, float(camera_data.get("near", 0.08)))
	var far_m: float = maxf(near_m + 1.0, float(camera_data.get("far", 4500.0)))
	var vp: Array = camera_data.get("viewport", [1280, 720]) as Array
	var vp_w: float = maxf(1.0, float(vp[0])) if vp.size() >= 2 else 1280.0
	var vp_h: float = maxf(1.0, float(vp[1])) if vp.size() >= 2 else 720.0
	var aspect: float = vp_w / vp_h
	var tan_half_y: float = tan(deg_to_rad(fov_deg * 0.5))
	var tan_half_x: float = tan_half_y * aspect
	if int(camera_data.get("keep_aspect", Camera3D.KEEP_HEIGHT)) == Camera3D.KEEP_WIDTH:
		tan_half_x = tan_half_y
		tan_half_y /= aspect
	return {
		"valid": true,
		"pos": pos,
		"fwd": fwd,
		"right": right,
		"up": up,
		"near": near_m,
		"far": far_m,
		"fov_deg": fov_deg,
		"aspect": aspect,
		"tan_half_x": tan_half_x,
		"tan_half_y": tan_half_y,
	}


## Exact 6-plane SAT frustum classification for a world-space AABB.
## Returns "visible_in_frustum", "behind_camera", "beyond_far_plane", or "outside_camera_frustum".
static func classify_aabb_against_frustum(bounds: AABB, frustum: Dictionary) -> String:
	if not bool(frustum.get("valid", false)):
		return "visible_no_camera_cull"
	var cam_pos: Vector3 = frustum["pos"] as Vector3
	var cam_fwd: Vector3 = frustum["fwd"] as Vector3
	var cam_right: Vector3 = frustum["right"] as Vector3
	var cam_up: Vector3 = frustum["up"] as Vector3
	var near_m: float = float(frustum["near"])
	var far_m: float = float(frustum["far"])
	var tx: float = float(frustum["tan_half_x"])
	var ty: float = float(frustum["tan_half_y"])

	var bmin: Vector3 = bounds.position
	var bmax: Vector3 = bounds.end
	var all_behind: bool = true
	var all_beyond: bool = true
	var all_left: bool = true
	var all_right: bool = true
	var all_bottom: bool = true
	var all_top: bool = true

	for xi: int in range(2):
		var px: float = bmin.x if xi == 0 else bmax.x
		for yi: int in range(2):
			var py: float = bmin.y if yi == 0 else bmax.y
			for zi: int in range(2):
				var pz: float = bmin.z if zi == 0 else bmax.z
				var d := Vector3(px - cam_pos.x, py - cam_pos.y, pz - cam_pos.z)
				var cx: float = d.dot(cam_right)
				var cy: float = d.dot(cam_up)
				var cz: float = d.dot(cam_fwd)
				if cz >= near_m:
					all_behind = false
				if cz <= far_m:
					all_beyond = false
				if cx + cz * tx >= 0.0:
					all_left = false
				if cx - cz * tx <= 0.0:
					all_right = false
				if cy + cz * ty >= 0.0:
					all_bottom = false
				if cy - cz * ty <= 0.0:
					all_top = false

	if all_behind:
		return "behind_camera"
	if all_beyond:
		return "beyond_far_plane"
	if all_left or all_right or all_bottom or all_top:
		return "outside_camera_frustum"
	return "visible_in_frustum"


static func _aabb_min_max_distance_to_point(bounds: AABB, pt: Vector3) -> Vector2:
	var bmin: Vector3 = bounds.position
	var bmax: Vector3 = bounds.end
	var clamped := Vector3(
		clampf(pt.x, bmin.x, bmax.x),
		clampf(pt.y, bmin.y, bmax.y),
		clampf(pt.z, bmin.z, bmax.z)
	)
	var min_d: float = pt.distance_to(clamped)
	var far_pt := Vector3(
		bmax.x if absf(pt.x - bmax.x) >= absf(pt.x - bmin.x) else bmin.x,
		bmax.y if absf(pt.y - bmax.y) >= absf(pt.y - bmin.y) else bmin.y,
		bmax.z if absf(pt.z - bmax.z) >= absf(pt.z - bmin.z) else bmin.z
	)
	var max_d: float = pt.distance_to(far_pt)
	return Vector2(min_d, max_d)


## Export a complete runtime scene snapshot Dictionary from `root_node`.
static func export_scene_snapshot(root_node: Node, opts: Dictionary = {}) -> Dictionary:
	var exporter: SeedSceneSnapshotExporter = new()
	return exporter.capture(root_node, opts)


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
		"geometry_digest": str(prov.get("geometry_digest", snapshot.get("geometry_digest", ""))),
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


## Compute load-order-invariant deterministic SHA-256 geometry digest across visible
## geometry records (excluding volatile runtime object IDs, timestamps, and bin offsets).
static func compute_geometry_digest(payload: Dictionary, bin_bytes: PackedByteArray = PackedByteArray()) -> String:
	var mesh_rows: Array = []
	var glb_rows: Array = []
	var mm_rows: Array = []
	var inst_glb_rows: Array = []

	if payload.has("array_meshes"):
		for am_v: Variant in (payload.get("array_meshes", []) as Array):
			if not (am_v is Dictionary):
				continue
			var am: Dictionary = am_v as Dictionary
			var surf_sigs: Array = []
			for sf_v: Variant in (am.get("surfaces", []) as Array):
				if not (sf_v is Dictionary):
					continue
				var sf: Dictionary = sf_v as Dictionary
				var chash: String = str(sf.get("geometry_content_hash", ""))
				if chash.is_empty() and not bin_bytes.is_empty():
					chash = _hash_surface_from_bin(sf, bin_bytes)
				surf_sigs.append({
					"material_key": str(sf.get("material_key", "")),
					"alpha_mode": str(sf.get("alpha_mode", "opaque")),
					"alpha_cutoff": _r4(float(sf.get("alpha_cutoff", 0.0))),
					"cast_shadow": bool(sf.get("cast_shadow", am.get("cast_shadow", true))),
					"receive_shadow": bool(sf.get("receive_shadow", am.get("receive_shadow", true))),
					"has_uv": bool(sf.get("has_uv", false)),
					"content_hash": chash,
				})
			mesh_rows.append({
				"geometry_instance_id": str(am.get("geometry_instance_id", "")),
				"material_key": str(am.get("material_key", "")),
				"alpha_mode": str(am.get("alpha_mode", "opaque")),
				"alpha_cutoff": _r4(float(am.get("alpha_cutoff", 0.0))),
				"cast_shadow": bool(am.get("cast_shadow", true)),
				"receive_shadow": bool(am.get("receive_shadow", true)),
				"lod_index": int(am.get("lod_index", 0)),
				"xform": _quantize_float_array(am.get("xform", []) as Array),
				"surfaces": surf_sigs,
			})
	else:
		for ds_v: Variant in (payload.get("dynamic_surfaces", []) as Array):
			if not (ds_v is Dictionary):
				continue
			var ds: Dictionary = ds_v as Dictionary
			mesh_rows.append({
				"geometry_instance_id": str(ds.get("geometry_instance_id", "")),
				"material_key": str(ds.get("material_key", "")),
				"alpha_mode": str(ds.get("alpha_mode", "opaque")),
				"alpha_cutoff": _r4(float(ds.get("alpha_cutoff", 0.0))),
				"cast_shadow": bool(ds.get("cast_shadow", true)),
				"receive_shadow": bool(ds.get("receive_shadow", true)),
				"lod_index": int(ds.get("lod_index", 0)),
				"xform": _quantize_float_array(ds.get("world_transform_4x4", []) as Array),
				"content_hash": str(ds.get("geometry_content_hash", "")),
			})

	var glb_src: Array = payload.get("hydrated_assets", payload.get("glb_instances", [])) as Array
	for g_v: Variant in glb_src:
		if not (g_v is Dictionary):
			continue
		var g: Dictionary = g_v as Dictionary
		var mat_raw: Array = g.get("mat4", g.get("world_transform_4x4", [])) as Array
		glb_rows.append({
			"geometry_instance_id": str(g.get("geometry_instance_id", "")),
			"asset_id": str(g.get("asset_id", "")),
			"lod_index": int(g.get("lod_index", g.get("lod", g.get("lod_level", 0)))),
			"material_key": str(g.get("material_key", "")),
			"alpha_mode": str(g.get("alpha_mode", "opaque")),
			"alpha_cutoff": _r4(float(g.get("alpha_cutoff", 0.0))),
			"cast_shadow": bool(g.get("cast_shadow", true)),
			"receive_shadow": bool(g.get("receive_shadow", true)),
			"mat4": _quantize_float_array(mat_raw),
		})

	if payload.has("multimeshes"):
		for mm_v: Variant in (payload.get("multimeshes", []) as Array):
			if not (mm_v is Dictionary):
				continue
			var mm: Dictionary = mm_v as Dictionary
			var surf_hashes: Array[String] = []
			for sf_v: Variant in (mm.get("surfaces", []) as Array):
				if sf_v is Dictionary:
					var sf: Dictionary = sf_v as Dictionary
					var sh: String = str(sf.get("geometry_content_hash", ""))
					if sh.is_empty() and not bin_bytes.is_empty():
						sh = _hash_surface_from_bin(sf, bin_bytes)
					surf_hashes.append(sh)
			var inst_hash: String = str(mm.get("instances_canonical_hash", ""))
			if inst_hash.is_empty() and not bin_bytes.is_empty():
				inst_hash = _hash_multimesh_bin_instances(mm, bin_bytes)
			mm_rows.append({
				"geometry_instance_id": str(mm.get("geometry_instance_id", "")),
				"material_key": str(mm.get("material_key", "")),
				"alpha_mode": str(mm.get("alpha_mode", "opaque")),
				"alpha_cutoff": _r4(float(mm.get("alpha_cutoff", 0.0))),
				"cast_shadow": bool(mm.get("cast_shadow", false)),
				"receive_shadow": bool(mm.get("receive_shadow", true)),
				"lod_index": int(mm.get("lod_index", 0)),
				"habitat_lod": str(mm.get("habitat_lod", "")),
				"count": int(mm.get("count", 0)),
				"surface_hashes": surf_hashes,
				"instances_hash": inst_hash,
			})
	else:
		for mm_v: Variant in (payload.get("multimesh_batches", []) as Array):
			if not (mm_v is Dictionary):
				continue
			var mm: Dictionary = mm_v as Dictionary
			var inst_hash2: String = str(mm.get("instances_canonical_hash", ""))
			if inst_hash2.is_empty():
				var ic_d: Dictionary = mm.get("instance_custom", {}) as Dictionary
				inst_hash2 = _hash_canonical_instance_tuples(
					mm.get("transforms_12", []) as Array,
					ic_d.get("colors_rgba", []) as Array,
					ic_d.get("custom_data_4", []) as Array
				)
			mm_rows.append({
				"geometry_instance_id": str(mm.get("geometry_instance_id", "")),
				"asset_id": str(mm.get("asset_id", "")),
				"material_key": str(mm.get("material_key", "")),
				"alpha_mode": str(mm.get("alpha_mode", "opaque")),
				"alpha_cutoff": _r4(float(mm.get("alpha_cutoff", 0.0))),
				"cast_shadow": bool(mm.get("cast_shadow", true)),
				"receive_shadow": bool(mm.get("receive_shadow", true)),
				"lod_index": int(mm.get("lod_index", mm.get("lod_level", 0))),
				"habitat_lod": str(mm.get("habitat_lod", "")),
				"count": int(mm.get("exported_instance_count", mm.get("instance_count", 0))),
				"mesh_content_hash": str(mm.get("geometry_content_hash", "")),
				"instances_hash": inst_hash2,
			})

	for ig_v: Variant in (payload.get("instanced_glb_batches", []) as Array):
		if not (ig_v is Dictionary):
			continue
		var ig: Dictionary = ig_v as Dictionary
		var src_ids: Array = (ig.get("source_geometry_instance_ids", []) as Array).duplicate()
		src_ids.sort()
		var ig_hash: String = str(ig.get("instances_canonical_hash", ""))
		if ig_hash.is_empty() and not bin_bytes.is_empty():
			ig_hash = _hash_multimesh_bin_instances(ig, bin_bytes)
		inst_glb_rows.append({
			"geometry_instance_id": str(ig.get("geometry_instance_id", "")),
			"source_geometry_instance_ids": src_ids,
			"asset_id": str(ig.get("asset_id", "")),
			"lod_index": int(ig.get("lod_index", ig.get("lod", 0))),
			"habitat_lod": str(ig.get("habitat_lod", "")),
			"habitat_mode": str(ig.get("habitat_mode", "")),
			"cast_shadow": bool(ig.get("cast_shadow", true)),
			"receive_shadow": bool(ig.get("receive_shadow", true)),
			"count": int(ig.get("count", 0)),
			"instances_hash": ig_hash,
		})

	mesh_rows.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("geometry_instance_id", "")) < str(b.get("geometry_instance_id", ""))
	)
	glb_rows.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("geometry_instance_id", "")) < str(b.get("geometry_instance_id", ""))
	)
	mm_rows.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("geometry_instance_id", "")) < str(b.get("geometry_instance_id", ""))
	)
	inst_glb_rows.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("geometry_instance_id", "")) < str(b.get("geometry_instance_id", ""))
	)

	return _sha256_canonical({
		"schema": FIDELITY_SCHEMA_VERSION,
		"meshes": mesh_rows,
		"glbs": glb_rows,
		"multimeshes": mm_rows,
		"instanced_glbs": inst_glb_rows,
	})


## Compute deterministic SHA-256 digest of normalized scene state (excluding volatile object IDs & wall-clock).
static func compute_scene_digest(snapshot: Dictionary) -> String:
	var digest_payload: Dictionary = {
		"schema": str(snapshot.get("schema", SNAPSHOT_SCHEMA)),
		"fidelity_schema": str(snapshot.get("fidelity_schema", FIDELITY_SCHEMA_VERSION)),
		"world_seed": int((snapshot.get("provenance", {}) as Dictionary).get("world_seed", 0)),
		"world_tick": int((snapshot.get("provenance", {}) as Dictionary).get("world_tick", 0)),
		"quality_tier": str((snapshot.get("provenance", {}) as Dictionary).get("quality_tier", "")),
		"camera": snapshot.get("camera", {}),
		"lighting_and_atmosphere": snapshot.get("lighting_and_atmosphere", {}),
		"effective_lighting": snapshot.get("effective_lighting", {}),
		"surface_revision": snapshot.get("surface_revision", {}),
		"geometry_digest": str(snapshot.get("geometry_digest", "")),
		"glb_instances": _strip_volatile_ids(snapshot.get("glb_instances", []) as Array),
		"multimesh_batches": _strip_volatile_ids(snapshot.get("multimesh_batches", []) as Array),
		"dynamic_surfaces": _strip_volatile_ids(snapshot.get("dynamic_surfaces", []) as Array),
		"first_person_viewmodel": snapshot.get("first_person_viewmodel", {}),
		"primitive_mesh_audit": snapshot.get("primitive_mesh_audit", {}),
		"unsupported_features": snapshot.get("unsupported_features", []),
		"unsupported_effects": snapshot.get("unsupported_effects", []),
	}
	return _sha256_canonical(digest_payload)


static func _strip_volatile_ids(rows: Array) -> Array:
	var out: Array = []
	for item_v: Variant in rows:
		if item_v is Dictionary:
			var d: Dictionary = (item_v as Dictionary).duplicate(false)
			d.erase("godot_instance_id")
			d.erase("part_godot_instance_ids")
			d.erase("source_godot_instance_ids")
			out.append(d)
	return out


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
var _material_manifest: Dictionary = {}
var _active_shader_paths: Dictionary = {}
var _visibility_exclusions: Array[Dictionary] = []
var _excluded_counts_by_reason: Dictionary = {}
var _geometry_instances: Array[Dictionary] = []
var _frustum_culling_active: bool = false
var _active_frustum: Dictionary = {}
var _active_surface_revision_int: int = 0
var _has_fog_volume: bool = false
var _has_gpu_particles: bool = false
var _has_mpm_fluid: bool = false
var _has_vessel_rig: bool = false
var _has_vertex_wind: bool = false
var _has_backlight_sss: bool = false
var _has_triplanar_terrain: bool = false
var _has_aerial_compositor: bool = false
var _has_planar_water_reflection: bool = false
var _custom_shader_count: int = 0
var _vessel_real_count: int = 0
var _vessel_procedural_count: int = 0
var _tree_flora_real_count: int = 0
var _tree_flora_procedural_count: int = 0
var _lod_multi_vis_count: int = 0
var _max_mm_per_batch: int = 0
var _city_dresser_mm_cache: Dictionary = {}
var _micro_scatter_mm_cache: Dictionary = {}
var _bin_bytes: PackedByteArray = PackedByteArray()


func capture(root_node: Node, opts: Dictionary = {}) -> Dictionary:
	_reset_state()
	_slice_bounds = _normalize_slice_bounds(opts.get("slice_bounds", DEFAULT_VERTICAL_SLICE))
	_max_mm_per_batch = maxi(0, int(opts.get("max_multimesh_instances_per_batch", 0)))
	_load_asset_index(str(opts.get("catalog_manifest_path", DEFAULT_CATALOG_MANIFEST_PATH)))

	if root_node == null or not is_instance_valid(root_node):
		return {
			"schema": SNAPSHOT_SCHEMA,
			"schema_version": SCHEMA_MAJOR_VERSION,
			"fidelity_schema": FIDELITY_SCHEMA_VERSION,
			"ok": false,
			"error": "invalid_root_node",
		}

	var runtime_meta: Dictionary = _extract_runtime_metadata(root_node, opts)
	var player_node: Node = _find_player_node(root_node)
	var active_cam_node: Camera3D = _find_active_camera(root_node, player_node)
	var camera_data: Dictionary = _extract_camera(root_node, player_node, opts)
	var has_explicit_camera: bool = (active_cam_node != null) or (opts.get("camera_override", null) is Dictionary)
	if opts.has("enable_frustum_culling"):
		_frustum_culling_active = bool(opts.get("enable_frustum_culling", false))
	else:
		_frustum_culling_active = has_explicit_camera
	_active_frustum = build_camera_frustum(camera_data) if _frustum_culling_active else {"valid": false}

	var surface_revision: Dictionary = _build_surface_revision_state(root_node, runtime_meta, opts)
	_active_surface_revision_int = int(surface_revision.get("terrain_revision", 0))
	var effective_lighting: Dictionary = _build_effective_lighting_state(root_node, runtime_meta, opts)
	var lighting_data: Dictionary = _extract_lighting_and_atmosphere(root_node, opts, effective_lighting)
	var refinement_readiness: Dictionary = _query_snapshot_refinement_readiness(root_node, opts)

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

	# Post-pass: load-order-invariant duplicate anchor deduplication across GLBs & MultiMeshes
	_deduplicate_glb_anchors()

	# Sort arrays deterministically by geometry_instance_id so repeated/reordered captures hash identically
	_glb_instances.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("geometry_instance_id", a.get("node_path", ""))) < str(b.get("geometry_instance_id", b.get("node_path", "")))
	)
	_multimesh_batches.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("geometry_instance_id", a.get("node_path", ""))) < str(b.get("geometry_instance_id", b.get("node_path", "")))
	)
	_dynamic_surfaces.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("geometry_instance_id", a.get("node_path", ""))) < str(b.get("geometry_instance_id", b.get("node_path", "")))
	)
	_primitive_entries.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("node_path", "")) < str(b.get("node_path", ""))
	)
	_fallback_instances.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("node_path", "")) < str(b.get("node_path", ""))
	)
	_visibility_exclusions.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("geometry_instance_id", a.get("node_path", ""))) < str(b.get("geometry_instance_id", b.get("node_path", "")))
	)

	_rebuild_geometry_instances_index()

	var viewmodel_data: Dictionary = _extract_first_person_viewmodel(root_node, player_node)
	var hud_data: Dictionary = {} if bool(opts.get("skip_hud", false)) else _extract_hud_snapshot(root_node)
	var primitive_audit: Dictionary = _finalize_primitive_audit()
	var unsupported_features: Array[Dictionary] = _build_unsupported_features(root_node, effective_lighting, lighting_data)
	var unsupported_effects: Array[Dictionary] = _build_unsupported_effects_compat(unsupported_features)
	var coverage_metrics: Dictionary = _build_coverage_metrics(viewmodel_data, primitive_audit, hud_data)
	var visibility_summary: Dictionary = _build_visibility_summary()

	# Attach effective material coverage summary onto effective_lighting for unified consumers
	effective_lighting["effective_materials"] = {
		"material_coverage": coverage_metrics.get("material_coverage", {}),
		"shader_role_counts": coverage_metrics.get("shader_role_counts", {}),
		"unique_material_keys": _material_manifest.size(),
	}

	var eng_ver: Dictionary = Engine.get_version_info()
	var ver_str: String = "Godot %d.%d.%d.%s" % [
		int(eng_ver.get("major", 4)),
		int(eng_ver.get("minor", 7)),
		int(eng_ver.get("patch", 0)),
		str(eng_ver.get("status", "stable")),
	]

	var snapshot: Dictionary = {
		"schema": SNAPSHOT_SCHEMA,
		"schema_version": SCHEMA_MAJOR_VERSION,
		"fidelity_schema": FIDELITY_SCHEMA_VERSION,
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
			"geometry_digest": "",
		},
		"camera": camera_data,
		"lighting_and_atmosphere": lighting_data,
		"effective_lighting": effective_lighting,
		"surface_revision": surface_revision,
		"refinement_readiness": refinement_readiness,
		"material_manifest": _export_material_manifest(),
		"visibility_summary": visibility_summary,
		"geometry_instances": _geometry_instances.duplicate(true),
		"geometry_digest": "",
		"glb_instances": _glb_instances.duplicate(true),
		"multimesh_batches": _multimesh_batches.duplicate(true),
		"dynamic_surfaces": _dynamic_surfaces.duplicate(true),
		"fallback_instances": _fallback_instances.duplicate(true),
		"first_person_viewmodel": viewmodel_data,
		"light_state": _extract_light_state(root_node),
		"hud_snapshot": hud_data,
		"primitive_mesh_audit": primitive_audit,
		"coverage_metrics": coverage_metrics,
		"unsupported_features": unsupported_features,
		"unsupported_effects": unsupported_effects,
	}

	var geometry_digest: String = compute_geometry_digest(snapshot)
	snapshot["geometry_digest"] = geometry_digest
	(snapshot["provenance"] as Dictionary)["geometry_digest"] = geometry_digest
	var asset_digest: String = compute_asset_digest(snapshot)
	(snapshot["provenance"] as Dictionary)["asset_digest"] = asset_digest
	var scene_digest: String = compute_scene_digest(snapshot)
	(snapshot["provenance"] as Dictionary)["scene_digest"] = scene_digest
	_reset_state()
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
	_material_manifest.clear()
	_active_shader_paths.clear()
	_visibility_exclusions.clear()
	_excluded_counts_by_reason = {
		"hidden_in_tree": 0,
		"outside_camera_frustum": 0,
		"behind_camera": 0,
		"beyond_far_plane": 0,
		"outside_visibility_range": 0,
		"duplicate_anchor": 0,
		"zero_visible_instances": 0,
		"internal_excluded_subtree": 0,
	}
	_geometry_instances.clear()
	_frustum_culling_active = false
	_active_frustum = {"valid": false}
	_active_surface_revision_int = 0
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
	_has_vertex_wind = false
	_has_backlight_sss = false
	_has_triplanar_terrain = false
	_has_aerial_compositor = false
	_has_planar_water_reflection = false
	_custom_shader_count = 0
	_vessel_real_count = 0
	_vessel_procedural_count = 0
	_tree_flora_real_count = 0
	_tree_flora_procedural_count = 0
	_lod_multi_vis_count = 0
	_city_dresser_mm_cache.clear()
	_micro_scatter_mm_cache.clear()
	_bin_bytes = PackedByteArray()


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
	if root_node.is_inside_tree():
		var viewport: Viewport = root_node.get_viewport()
		var current: Camera3D = viewport.get_camera_3d() if viewport != null else null
		if current != null and (current == root_node or root_node.is_ancestor_of(current)):
			return current
	if player_node != null:
		var pcam: Variant = player_node.get("camera")
		if pcam is Camera3D and is_instance_valid(pcam):
			return pcam as Camera3D
		var nested: Node = player_node.get_node_or_null("SpringArm3D/Camera3D")
		if nested is Camera3D:
			return nested as Camera3D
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
		cam_xform = cam.get_camera_transform() if cam.is_inside_tree() else _compute_world_xform_relative(cam, root_node)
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
				if cam == null:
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
		var vp: Viewport = cam.get_viewport() if cam != null and cam.is_inside_tree() else root_node.get_viewport()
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
		"projection": int(cam.projection) if cam != null else int(Camera3D.PROJECTION_PERSPECTIVE),
		"keep_aspect": int(cam.keep_aspect) if cam != null else int(Camera3D.KEEP_HEIGHT),
		"cull_mask": cam.cull_mask if cam != null else 0,
		"source_node_path": _compute_node_path_from_root(cam, root_node) if cam != null else "",
		"mode": mode_str,
		"eye_height_m": _r4(eye_h),
		"heading_deg": _r4(heading_deg),
		"pitch_deg": _r4(pitch_deg),
		"viewport": [int(round(vp_size.x)), int(round(vp_size.y))],
		"world_transform_4x4": _xform_to_mat4(cam_xform),
	}


static func build_effective_lighting(root_node: Node, opts: Dictionary = {}) -> Dictionary:
	var exporter: SeedSceneSnapshotExporter = new()
	var runtime_meta: Dictionary = exporter._extract_runtime_metadata(root_node, opts)
	return exporter._build_effective_lighting_state(root_node, runtime_meta, opts)


static func build_surface_revision(root_node: Node, opts: Dictionary = {}) -> Dictionary:
	var exporter: SeedSceneSnapshotExporter = new()
	var runtime_meta: Dictionary = exporter._extract_runtime_metadata(root_node, opts)
	return exporter._build_surface_revision_state(root_node, runtime_meta, opts)


func _build_surface_revision_state(root_node: Node, runtime_meta: Dictionary, opts: Dictionary) -> Dictionary:
	var world_seed: int = int(runtime_meta.get("world_seed", int(opts.get("world_seed", 0))))
	var gen_ver: int = int(runtime_meta.get("generator_version", 5))
	var site_plan_ver: int = int(root_node.call("get_site_plan_version")) if root_node.has_method("get_site_plan_version") else 2
	var terrain_plan_digest: String = str(root_node.call("get_terrain_plan_digest")) if root_node.has_method("get_terrain_plan_digest") else ""
	var terrain_rev: int = int(root_node.call("get_terrain_edit_revision")) if root_node.has_method("get_terrain_edit_revision") else int(opts.get("terrain_revision", 0))
	var comp_rev: int = int(root_node.call("get_city_layout_revision")) if root_node.has_method("get_city_layout_revision") else int(opts.get("composition_revision", 1))
	var schema_ver: int = SCHEMA_MAJOR_VERSION
	var comp_packet_hash: String = ""
	var habitat_rev: int = 0
	var site_v7: Dictionary = {}

	if root_node.has_method("get_v6_composition_status"):
		var cst_v: Variant = root_node.call("get_v6_composition_status")
		if cst_v is Dictionary:
			comp_packet_hash = str((cst_v as Dictionary).get("packet_hash", ""))

	if root_node.has_method("get_site_revision_v7"):
		var rv_v: Variant = root_node.call("get_site_revision_v7")
		if rv_v is Dictionary:
			site_v7 = _sanitize_dict_for_json(rv_v as Dictionary)
	else:
		var wg: Variant = root_node.get("_world_gen_node")
		if wg is Object and is_instance_valid(wg) and (wg as Object).has_method("get_site_revision_v7"):
			var rv2_v: Variant = (wg as Object).call("get_site_revision_v7")
			if rv2_v is Dictionary:
				site_v7 = _sanitize_dict_for_json(rv2_v as Dictionary)

	if not site_v7.is_empty():
		if site_v7.has("seed"):
			world_seed = int(site_v7["seed"])
		if site_v7.has("terrain_revision"):
			terrain_rev = int(site_v7["terrain_revision"])
		if site_v7.has("composition_revision"):
			comp_rev = int(site_v7["composition_revision"])
		if site_v7.has("schema_version"):
			schema_ver = int(site_v7["schema_version"])

	if comp_packet_hash.is_empty():
		var ts_v: Variant = root_node.get("_terrain_streamer")
		if ts_v is Node and is_instance_valid(ts_v) and (ts_v as Node).has_method("get_v6_streaming_stats"):
			var vst: Dictionary = (ts_v as Node).call("get_v6_streaming_stats") as Dictionary
			comp_packet_hash = str(vst.get("composition_packet_hash", ""))

	var hab_r: Node = _find_node_by_name(root_node, "SeedHabitatRenderer")
	if hab_r != null and is_instance_valid(hab_r) and hab_r.has_method("get_current_revision"):
		habitat_rev = int(hab_r.call("get_current_revision"))

	var comps: Dictionary = {
		"world_seed": world_seed,
		"generator_version": gen_ver,
		"site_plan_version": site_plan_ver,
		"terrain_revision": terrain_rev,
		"composition_revision": comp_rev,
		"habitat_revision": habitat_rev,
		"schema_version": schema_ver,
		"terrain_plan_digest": terrain_plan_digest,
		"composition_packet_hash": comp_packet_hash,
		"site_v7_revision": site_v7,
	}
	comps["revision_digest"] = _sha256_canonical(comps)
	return comps


func _query_snapshot_refinement_readiness(root_node: Node, opts: Dictionary) -> Dictionary:
	if opts.has("refinement_readiness_override") and opts["refinement_readiness_override"] is Dictionary:
		return (opts["refinement_readiness_override"] as Dictionary).duplicate(true)

	var ts: Node = _get_node_prop(root_node, "_terrain_streamer")
	for target_pair: Array in [[root_node, "world"], [ts, "terrain_streamer"]]:
		var target: Node = target_pair[0] as Node
		var tlabel: String = str(target_pair[1])
		if target == null or not is_instance_valid(target):
			continue
		if target.has_method("get_visual_readiness"):
			var rd_v: Variant = target.call("get_visual_readiness")
			if rd_v is Dictionary:
				var raw_rd: Dictionary = _sanitize_dict_for_json(rd_v as Dictionary)
				var pending_flag: bool = false
				if target.has_method("has_pending_visual_work"):
					pending_flag = bool(target.call("has_pending_visual_work"))
				var is_ready: bool = bool(raw_rd.get("ready", raw_rd.get("is_ready", false))) and (not pending_flag)
				return {
					"ready": is_ready,
					"api_mode": "v07_visual_readiness",
					"source": tlabel + ".get_visual_readiness",
					"used_request_visual_focus": false,
					"used_pump_visual_work": false,
					"used_get_visual_readiness": true,
					"used_stream_relief_v6_around": false,
					"legacy_fallback_used": false,
					"has_pending_visual_work": pending_flag,
					"pending_tiles": int(raw_rd.get("pending_tiles", 0)),
					"queued_tiles": int(raw_rd.get("queued_tiles", 0)),
					"inflight_tiles": int(raw_rd.get("inflight_tiles", 0)),
					"staging_tiles": int(raw_rd.get("staging_tiles", 0)),
					"ready_to_commit": int(raw_rd.get("ready_to_commit", 0)),
					"loaded_tiles": int(raw_rd.get("loaded_tiles", 0)),
					"refined_tiles": int(raw_rd.get("refined_tiles", 0)),
					"raw_readiness": raw_rd,
				}

	if ts != null and is_instance_valid(ts):
		var st_v: Variant = null
		var api_m: String = "v06_stream_relief_v6_around"
		if ts.has_method("get_v6_streaming_stats"):
			st_v = ts.call("get_v6_streaming_stats")
		elif ts.has_method("get_relief_streaming_stats"):
			st_v = ts.call("get_relief_streaming_stats")
			api_m = "legacy_fallback"
		if st_v is Dictionary:
			var st: Dictionary = st_v as Dictionary
			var pending: int = int(st.get("pending_tiles", 0))
			var queued: int = int(st.get("queued_tiles", 0))
			var inflight: int = int(st.get("inflight_tiles", 0))
			var staging: int = int(st.get("staging_tiles", 0))
			var ready_q: int = int(st.get("ready_to_commit", 0))
			var is_r: bool = (pending == 0 and queued == 0 and inflight == 0 and staging == 0 and ready_q == 0)
			return {
				"ready": is_r,
				"api_mode": api_m,
				"source": "terrain_streamer.get_v6_streaming_stats" if api_m != "legacy_fallback" else "terrain_streamer.get_relief_streaming_stats",
				"used_request_visual_focus": false,
				"used_pump_visual_work": false,
				"used_get_visual_readiness": false,
				"used_stream_relief_v6_around": ts.has_method("stream_relief_v6_around"),
				"legacy_fallback_used": api_m == "legacy_fallback",
				"has_pending_visual_work": not is_r,
				"pending_tiles": pending,
				"queued_tiles": queued,
				"inflight_tiles": inflight,
				"staging_tiles": staging,
				"ready_to_commit": ready_q,
				"loaded_tiles": int(st.get("loaded_tiles", 0)),
				"refined_tiles": int(st.get("refined_tiles", 0)),
				"refined_tris_total": int(st.get("refined_tris_total", 0)),
				"v6_refinement_enabled": bool(st.get("v6_active", false)),
				"raw_readiness": {},
			}

	return {
		"ready": true,
		"api_mode": "no_streamer",
		"source": "static_scene_no_streamer",
		"used_request_visual_focus": false,
		"used_pump_visual_work": false,
		"used_get_visual_readiness": false,
		"used_stream_relief_v6_around": false,
		"legacy_fallback_used": false,
		"has_pending_visual_work": false,
		"pending_tiles": 0,
		"queued_tiles": 0,
		"inflight_tiles": 0,
		"staging_tiles": 0,
		"ready_to_commit": 0,
		"loaded_tiles": 0,
		"refined_tiles": 0,
		"raw_readiness": {},
	}


func _build_effective_lighting_state(root_node: Node, runtime_meta: Dictionary, opts: Dictionary) -> Dictionary:
	var sun_light: DirectionalLight3D = _find_node_of_class(root_node, "DirectionalLight3D") as DirectionalLight3D
	var world_env: WorldEnvironment = _find_node_of_class(root_node, "WorldEnvironment") as WorldEnvironment
	var comp_v: Variant = root_node.get("_city_composition_runtime")
	var comp_rt: Object = comp_v as Object if (comp_v is Object and is_instance_valid(comp_v)) else null
	var atmo_ctrl: Node = root_node.get_node_or_null("AtmosphereController")
	var atmo_v2: Node = root_node.get_node_or_null("SeedAtmosphereWeatherV2")
	if atmo_v2 == null:
		atmo_v2 = _find_node_with_method(root_node, "get_weather_state")

	# 1. Resolve unified lighting authority (Priority: capture_effective_lighting_state -> get_active_lighting_frame -> live scene nodes)
	var auth_src: String = "live_scene_nodes"
	var auth_dict: Dictionary = {}
	var direction_readback: Dictionary = {}
	if root_node.has_method("capture_effective_lighting_state"):
		var raw_l: Variant = root_node.call("capture_effective_lighting_state")
		if raw_l is Dictionary and not (raw_l as Dictionary).is_empty():
			direction_readback = (raw_l as Dictionary).get("sun_direction_readback", {}) as Dictionary
			auth_dict = _sanitize_dict_for_json(raw_l as Dictionary)
			auth_src = "world.capture_effective_lighting_state"
	if auth_dict.is_empty() and comp_rt != null and comp_rt.has_method("capture_effective_lighting_state"):
		var raw_l2: Variant = comp_rt.call("capture_effective_lighting_state")
		if raw_l2 is Dictionary and not (raw_l2 as Dictionary).is_empty():
			direction_readback = (raw_l2 as Dictionary).get("sun_direction_readback", {}) as Dictionary
			auth_dict = _sanitize_dict_for_json(raw_l2 as Dictionary)
			auth_src = "composition_runtime.capture_effective_lighting_state"
	if auth_dict.is_empty() and root_node.has_method("get_active_lighting_frame"):
		var raw_l3: Variant = root_node.call("get_active_lighting_frame")
		if raw_l3 is Dictionary and not (raw_l3 as Dictionary).is_empty():
			auth_dict = _sanitize_dict_for_json(raw_l3 as Dictionary)
			auth_src = "world.get_active_lighting_frame"
	if auth_dict.is_empty() and comp_rt != null and comp_rt.has_method("build_snapshot_lighting_frame"):
		var raw_l4: Variant = comp_rt.call("build_snapshot_lighting_frame", root_node)
		if raw_l4 is Dictionary and not (raw_l4 as Dictionary).is_empty():
			auth_dict = _sanitize_dict_for_json(raw_l4 as Dictionary)
			auth_src = "composition_runtime.build_snapshot_lighting_frame"

	# Read live DirectionalLight3D & WorldEnvironment for fill-in and divergence checking
	var live_sun_dir := Vector3(0.4132, 0.7660, 0.4924).normalized()
	var has_live_sun: bool = false
	var sun_col := Color(1.0, 0.95, 0.88, 1.0)
	var sun_energy: float = 1.35
	var shadow_enabled: bool = true
	var shadow_max_dist: float = 600.0
	var shadow_mode: int = int(DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS)

	if sun_light != null and is_instance_valid(sun_light):
		var sxf: Transform3D = sun_light.global_transform if sun_light.is_inside_tree() else _compute_world_xform_relative(sun_light, root_node)
		var to_sun: Vector3 = sxf.basis.z.normalized()
		if to_sun.length_squared() > 1e-6:
			live_sun_dir = to_sun
			has_live_sun = true
		sun_col = sun_light.light_color
		sun_energy = sun_light.light_energy
		shadow_enabled = sun_light.shadow_enabled
		shadow_max_dist = sun_light.directional_shadow_max_distance
		shadow_mode = int(sun_light.directional_shadow_mode)

	var sky_top := Color(0.20, 0.42, 0.74, 1.0)
	var sky_horizon := Color(0.72, 0.80, 0.88, 1.0)
	var ground_horizon := Color(0.50, 0.55, 0.53, 1.0)
	var ambient_col := Color(0.60, 0.68, 0.76, 1.0)
	var ambient_energy: float = 0.65
	var ambient_sky_contrib: float = 0.72
	var env_fog_enabled: bool = false
	var vol_fog_enabled: bool = false
	var vol_fog_density: float = 0.0
	var vol_fog_length_m: float = 0.0
	var fog_col := Color(0.78, 0.85, 0.91, 1.0)
	var fog_aniso: float = 0.42
	var tonemap_mode: int = 2
	var tonemap_exposure: float = 1.0
	var tonemap_white: float = 6.0
	var adj_contrast: float = 1.0
	var adj_saturation: float = 1.0
	var ssao_enabled: bool = false
	var ssil_enabled: bool = false
	var sdfgi_enabled: bool = false
	var ssr_enabled: bool = false
	var glow_enabled: bool = false
	var native_atmosphere: bool = SeedLightingFrame.uses_native_atmosphere(world_env)
	var environment_state: Dictionary = {}

	if world_env != null and is_instance_valid(world_env) and world_env.environment != null:
		var env: Environment = world_env.environment
		var sky_material: Material = env.sky.sky_material if env.sky != null else null
		environment_state = {
			"node_path": _compute_node_path_from_root(world_env, root_node),
			"sky_material_type": sky_material.get_class() if sky_material != null else "",
			"fog_enabled": env.fog_enabled,
			"fog_density": env.fog_density,
			"fog_light_color": _color_rgb_arr(env.fog_light_color),
			"fog_sun_scatter": env.fog_sun_scatter,
			"fog_aerial_perspective": env.fog_aerial_perspective,
			"volumetric_fog_enabled": env.volumetric_fog_enabled,
			"volumetric_fog_density": env.volumetric_fog_density,
		}
		tonemap_mode = int(env.tonemap_mode)
		tonemap_exposure = env.tonemap_exposure
		tonemap_white = env.tonemap_white
		adj_contrast = env.adjustment_contrast if env.adjustment_enabled else 1.0
		adj_saturation = env.adjustment_saturation if env.adjustment_enabled else 1.0
		ambient_col = env.ambient_light_color
		ambient_energy = env.ambient_light_energy
		ambient_sky_contrib = env.ambient_light_sky_contribution
		env_fog_enabled = env.fog_enabled
		vol_fog_enabled = env.volumetric_fog_enabled
		if vol_fog_enabled:
			vol_fog_density = env.volumetric_fog_density
			vol_fog_length_m = env.volumetric_fog_length
			fog_col = env.volumetric_fog_albedo
			fog_aniso = env.volumetric_fog_anisotropy
		elif env_fog_enabled:
			vol_fog_density = env.fog_density
			fog_col = env.fog_light_color
		ssao_enabled = env.ssao_enabled
		ssil_enabled = env.ssil_enabled
		sdfgi_enabled = env.sdfgi_enabled
		ssr_enabled = env.ssr_enabled
		glow_enabled = env.glow_enabled
		if env.sky != null and env.sky.sky_material is ProceduralSkyMaterial:
			var psky: ProceduralSkyMaterial = env.sky.sky_material as ProceduralSkyMaterial
			sky_top = psky.sky_top_color
			sky_horizon = psky.sky_horizon_color
			ground_horizon = psky.ground_horizon_color

	var day_phase01: float = 0.38
	var weather_mode: String = "Clear"
	var anomalous_mode: String = "None"
	var water_style_id: int = 0
	var wet_gloss_01: float = 0.0
	var snow_intensity: float = 0.0
	var wind_vec := Vector3(1.5, 0.0, -0.8)

	if atmo_ctrl != null and atmo_ctrl.has_method("get_atmosphere_state"):
		var ast_raw: Variant = atmo_ctrl.call("get_atmosphere_state")
		if ast_raw is Dictionary:
			day_phase01 = float((ast_raw as Dictionary).get("day_phase01", day_phase01))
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
			if environment_state.is_empty() and bool(wst.get("volumetric_fog_enabled", false)):
				vol_fog_enabled = true
				vol_fog_density = float(wst.get("volumetric_fog_density", vol_fog_density))
				fog_aniso = float(wst.get("volumetric_fog_anisotropy", fog_aniso))

	# Merge unified authority over raw node readback when present
	var eff_sun_dir: Vector3 = live_sun_dir
	var auth_sun: Dictionary = auth_dict.get("sun", {}) as Dictionary
	var requested_sun_value: Variant = direction_readback.get("resolved_direction", auth_sun.get("resolved_direction", auth_dict.get("sun_dir", null)))
	var requested_sun_dir: Vector3 = _parse_vec3(requested_sun_value, Vector3.ZERO)
	if not (native_atmosphere and has_live_sun) and requested_sun_dir.length_squared() > 1e-6:
		eff_sun_dir = requested_sun_dir.normalized()
	var eff_sun_col: Array[float] = _parse_rgb_arr(auth_dict.get("sun_color", null), sun_col)
	var eff_sun_energy: float = float(auth_dict.get("sun_energy", sun_energy))
	var eff_shadow_enabled: bool = bool(auth_dict.get("sun_shadow_enabled", shadow_enabled))
	var eff_shadow_dist: float = float(auth_dict.get("sun_shadow_max_distance_m", shadow_max_dist))
	var eff_shadow_mode: int = int(auth_dict.get("sun_shadow_mode", shadow_mode))
	var eff_ambient_col: Array[float] = _parse_rgb_arr(auth_dict.get("ambient_color", null), ambient_col)
	var eff_ambient_energy: float = float(auth_dict.get("ambient_energy", ambient_energy))
	var eff_ambient_sky_contrib: float = float(auth_dict.get("ambient_sky_contribution", ambient_sky_contrib))
	var eff_sky_top: Array[float] = _parse_rgb_arr(auth_dict.get("sky_top_color", null), sky_top)
	var eff_sky_horizon: Array[float] = _parse_rgb_arr(auth_dict.get("sky_horizon_color", null), sky_horizon)
	var eff_gnd_horizon: Array[float] = _parse_rgb_arr(auth_dict.get("ground_horizon_color", null), ground_horizon)
	var eff_tonemap_mode: int = int(auth_dict.get("tonemap_mode", tonemap_mode))
	var eff_tonemap_exp: float = float(auth_dict.get("tonemap_exposure", tonemap_exposure))
	var eff_ssao: bool = bool(auth_dict.get("ssao_enabled", ssao_enabled))
	var eff_ssil: bool = bool(auth_dict.get("ssil_enabled", ssil_enabled))
	var eff_sdfgi: bool = bool(auth_dict.get("sdfgi_enabled", sdfgi_enabled))
	var eff_ssr: bool = bool(auth_dict.get("ssr_enabled", ssr_enabled))
	var eff_vol_fog: bool = bool(auth_dict.get("volumetric_fog_enabled", vol_fog_enabled))
	var eff_vol_fog_density: float = float(auth_dict.get("volumetric_fog_density", auth_dict.get("fog_density", vol_fog_density)))
	var eff_vol_fog_len: float = float(auth_dict.get("volumetric_fog_length_m", vol_fog_length_m))
	var eff_fog_col: Array[float] = _parse_rgb_arr(auth_dict.get("fog_color", null), fog_col)
	var eff_fog_aniso: float = float(auth_dict.get("fog_anisotropy", fog_aniso))
	var eff_day_phase: float = float(auth_dict.get("day_phase01", day_phase01))
	var eff_weather: String = str(auth_dict.get("weather_mode", weather_mode))
	var eff_preset_id: String = str(auth_dict.get("preset_id", ""))
	var eff_quality: String = str(auth_dict.get("quality_tier", runtime_meta.get("quality_tier", "High")))
	var auth_atmo: Dictionary = auth_dict.get("atmosphere", {}) as Dictionary
	if not auth_atmo.is_empty():
		eff_sky_top = _parse_rgb_arr(auth_atmo.get("sky_top_color", null), sky_top)
		eff_sky_horizon = _parse_rgb_arr(auth_atmo.get("sky_horizon_color", null), sky_horizon)
		eff_gnd_horizon = _parse_rgb_arr(auth_atmo.get("ground_horizon_color", null), ground_horizon)
	if native_atmosphere and not environment_state.is_empty():
		eff_vol_fog = vol_fog_enabled
		eff_vol_fog_density = vol_fog_density
		eff_vol_fog_len = vol_fog_length_m
		eff_fog_col = _color_rgb_arr(fog_col)
		eff_fog_aniso = fog_aniso

	var shadow_splits: int = 1
	if eff_shadow_mode == int(DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS):
		shadow_splits = 2
	elif eff_shadow_mode == int(DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS):
		shadow_splits = 4
	var shadow_atlas_size: int = int(auth_dict.get("shadow_atlas_size", int(ProjectSettings.get_setting("rendering/lights_and_shadows/directional_shadow/size", 4096))))

	# 2. Resolve unified single-pass aerial atmosphere state (NEVER let stale Horizon material overwrite sun_dir!)
	var aerial_comp: CompositorEffect = _find_active_aerial_compositor(world_env)
	var single_pass_active: bool = false
	var aerial_src: String = "world_environment" if native_atmosphere else "unified_lighting_frame"
	var aerial_beta0: float = 0.00034
	var aerial_scale_h: float = 320.0
	var aerial_near_start: float = 180.0
	var aerial_air_color: Array[float] = eff_sky_horizon.duplicate()
	var aerial_sun_inscatter: Array[float] = eff_sun_col.duplicate()
	# The live light can point to the moon. Use the applied frame's solar state
	# for daylight and preserve the live direction separately for illumination.
	var applied_frame: Dictionary = SeedLightingFrame.get_last_applied_frame(world_env, sun_light) if world_env != null else {}
	var applied_sun: Dictionary = applied_frame.get("sun", {}) as Dictionary
	var applied_metrics: Dictionary = applied_frame.get("metrics", {}) as Dictionary
	var solar_elev_rad: float = float(applied_sun.get("solar_elevation_rad", asin(clampf(eff_sun_dir.y, -1.0, 1.0))))
	var solar_height: float = sin(solar_elev_rad)
	var fallback_daylight: float = float(auth_dict.get("daylight_factor", clampf((solar_height + 0.08) / 0.52, 0.0, 1.0)))
	var aerial_daylight: float = float(applied_metrics.get("daylight_factor", fallback_daylight))
	var comp_sun_dir := Vector3.ZERO
	var has_comp_sun: bool = false
	if native_atmosphere and not environment_state.is_empty():
		aerial_beta0 = float(environment_state["fog_density"]) if env_fog_enabled else 0.0
		aerial_air_color = environment_state["fog_light_color"] as Array[float]
		aerial_near_start = 0.0

	if aerial_comp != null:
		_has_aerial_compositor = true
		if aerial_comp.has_method("is_single_pass_active"):
			single_pass_active = bool(aerial_comp.call("is_single_pass_active"))
		if aerial_comp.has_method("get_sun_direction"):
			var csd_v: Variant = aerial_comp.call("get_sun_direction")
			if csd_v is Vector3 and (csd_v as Vector3).length_squared() > 1e-6:
				comp_sun_dir = (csd_v as Vector3).normalized()
				has_comp_sun = true
		if aerial_comp.has_method("get_aerial_params"):
			var ap_v: Variant = aerial_comp.call("get_aerial_params")
			if ap_v is Dictionary and not (ap_v as Dictionary).is_empty():
				var ap: Dictionary = ap_v as Dictionary
				aerial_src = "seed_aerial_compositor"
				aerial_beta0 = float(ap.get("fog_density", ap.get("beta0", aerial_beta0)))
				aerial_scale_h = float(ap.get("scale_height_m", aerial_scale_h))
				aerial_daylight = float(ap.get("daylight_factor", aerial_daylight))
				if ap.has("sky_horizon_linear") and ap["sky_horizon_linear"] is Color:
					aerial_air_color = _color_rgb_arr(ap["sky_horizon_linear"] as Color)
				if ap.has("sun_color_linear") and ap["sun_color_linear"] is Color:
					aerial_sun_inscatter = _color_rgb_arr(ap["sun_color_linear"] as Color)

	# 3. Audit Horizon material & scene light nodes for divergence WITHOUT polluting effective_lighting!
	var divergence_flags: Array[String] = []
	var sun_light_div_deg: float = 0.0
	if has_live_sun and requested_sun_dir.length_squared() > 1e-6:
		sun_light_div_deg = _angle_deg_between(requested_sun_dir, live_sun_dir)
		if sun_light_div_deg > 0.1:
			divergence_flags.append("sun_light_diverges_from_unified_frame")

	var comp_sun_div_deg: float = 0.0
	if has_comp_sun:
		comp_sun_div_deg = _angle_deg_between(eff_sun_dir, comp_sun_dir)
		if comp_sun_div_deg > 0.1:
			divergence_flags.append("compositor_sun_dir_diverges_from_unified_frame")

	var shader_sun_value: Variant = direction_readback.get("shader_global_direction", auth_atmo.get("shader_global_sun_direction", auth_dict.get("shader_global_sun_direction", null)))
	var shader_sun_dir: Vector3 = _parse_vec3(shader_sun_value, Vector3.ZERO)
	var shader_sun_div_deg: float = _angle_deg_between(eff_sun_dir, shader_sun_dir)
	if native_atmosphere and shader_sun_dir.length_squared() <= 1e-6:
		divergence_flags.append("shader_global_sun_direction_unobserved")
	elif shader_sun_div_deg > 0.1:
		divergence_flags.append("shader_global_sun_dir_diverges_from_effective_lighting")

	var environment_fog_active: bool = env_fog_enabled or vol_fog_enabled
	var horizon_audit: Dictionary = _audit_horizon_material_divergence(root_node, eff_sun_dir, environment_fog_active or single_pass_active)
	var hz_div_deg: float = float(horizon_audit.get("horizon_sun_dir_divergence_deg", 0.0))
	var stale_hz_detected: bool = bool(horizon_audit.get("stale_horizon_override_detected", false))
	var double_fog_count: int = int(horizon_audit.get("double_fog_count", 0))
	for hf: Variant in (horizon_audit.get("flags", []) as Array):
		var hfs: String = str(hf)
		if not hfs.is_empty() and not divergence_flags.has(hfs):
			divergence_flags.append(hfs)
	if single_pass_active and environment_fog_active:
		double_fog_count += 1
		if not divergence_flags.has("legacy_env_fog_enabled_with_single_pass_compositor"):
			divergence_flags.append("legacy_env_fog_enabled_with_single_pass_compositor")

	var max_div_deg: float = maxf(maxf(sun_light_div_deg, shader_sun_div_deg), maxf(comp_sun_div_deg, hz_div_deg))
	var serialized_sun_dir: Array[float] = _vec3_arr(eff_sun_dir)
	var snapshot_rounding_deg: float = _angle_deg_between(eff_sun_dir, _parse_vec3(serialized_sun_dir, Vector3.ZERO))
	var has_divergence: bool = (not divergence_flags.is_empty()) or (max_div_deg > 0.1) or (double_fog_count > 0)
	var active_fog_passes: int = int(environment_fog_active) + int(single_pass_active) + int(horizon_audit["horizon_material_aerial_fog_enabled"])

	var aerial_uniforms: Dictionary = {
		"source": aerial_src,
		"single_pass_compositor_active": single_pass_active,
		"aerial_fog_enabled": true if single_pass_active else (eff_vol_fog or env_fog_enabled),
		"aerial_beta0": aerial_beta0,
		"aerial_scale_height_m": _r4(aerial_scale_h),
		"aerial_near_start_m": _r4(aerial_near_start),
		"aerial_sun_dir": _vec3_arr(eff_sun_dir),
		"aerial_air_color": aerial_air_color,
		"aerial_sun_inscatter_color": aerial_sun_inscatter,
		"daylight_factor": _r4(aerial_daylight),
	}

	var rain_intensity: float = 0.0
	match eff_weather:
		"Storm", "storm":
			rain_intensity = maxf(0.95, wet_gloss_01)
		"Rain", "rain":
			rain_intensity = maxf(0.70, wet_gloss_01)
		"ValleyMist", "valley_mist":
			rain_intensity = maxf(0.18, wet_gloss_01 * 0.5)
		"Snow", "snow":
			snow_intensity = maxf(0.75, snow_intensity)
			rain_intensity = 0.0
		_:
			rain_intensity = clampf(wet_gloss_01 * 0.35, 0.0, 1.0)

	var water_style: String = "stylized" if water_style_id == 1 else "optical"
	var sky_preset: String = str(auth_dict.get("sky_preset", ""))
	if not (sky_preset in ["day", "sundown", "post_rain"]):
		sky_preset = _resolve_sky_preset(opts, eff_day_phase, eff_weather, wet_gloss_01, solar_height)

	var disp_name: String = DisplayServer.get_name()
	var is_headless: bool = OS.has_feature("headless") or disp_name.to_lower() == "headless"
	var render_method: String = str(ProjectSettings.get_setting("rendering/renderer/rendering_method", "forward_plus"))
	if RenderingServer.has_method("get_current_rendering_method"):
		var rm: String = str(RenderingServer.call("get_current_rendering_method")).strip_edges()
		if not rm.is_empty():
			render_method = rm
	var render_driver: String = "dummy" if is_headless else ""
	if RenderingServer.has_method("get_current_rendering_driver_name"):
		var rd_s: String = str(RenderingServer.call("get_current_rendering_driver_name")).strip_edges()
		if not rd_s.is_empty():
			render_driver = rd_s

	return {
		"source": auth_src,
		"preset_id": eff_preset_id,
		"sky_preset": sky_preset,
		"quality_tier": eff_quality,
		"time_of_day_h": _r4(float(auth_dict.get("time_of_day_h", eff_day_phase * 24.0))),
		"day_phase01": _r4(eff_day_phase),
		"solar_elevation_deg": _r4(rad_to_deg(solar_elev_rad)),
		"is_night": bool(applied_metrics.get("is_night", false)),
		"sun_dir": serialized_sun_dir,
		"sun_direction_readback": {
			"effective_direction": [eff_sun_dir.x, eff_sun_dir.y, eff_sun_dir.z],
			"resolved_direction": direction_readback.get("resolved_direction", []),
			"shader_global_direction": direction_readback.get("shader_global_direction", []),
			"snapshot_rounding_deg": snapshot_rounding_deg,
		},
		"sun_color": eff_sun_col,
		"sun_energy": _r4(eff_sun_energy),
		"sun_angular_distance_deg": sun_light.light_angular_distance if has_live_sun else 0.0,
		"sun_shadow_enabled": eff_shadow_enabled,
		"sun_shadow_max_distance_m": _r4(eff_shadow_dist),
		"sun_shadow_mode": eff_shadow_mode,
		"sun_shadow_splits": shadow_splits,
		"shadow_atlas_size": shadow_atlas_size,
		"sky_top_color": eff_sky_top,
		"sky_horizon_color": eff_sky_horizon,
		"ground_horizon_color": eff_gnd_horizon,
		"ambient_color": eff_ambient_col,
		"ambient_energy": _r4(eff_ambient_energy),
		"ambient_sky_contribution": _r4(eff_ambient_sky_contrib),
		"fog_enabled": env_fog_enabled or eff_vol_fog,
		"fog_backend": "native" if native_atmosphere else "legacy",
		"world_environment": environment_state,
		"native_fog_enabled": native_atmosphere and env_fog_enabled,
		"native_volumetric_fog_enabled": native_atmosphere and vol_fog_enabled,
		"active_fog_passes": active_fog_passes,
		"legacy_env_fog_enabled": env_fog_enabled and not native_atmosphere,
		"seed_sun_dir": _vec3_arr(shader_sun_dir) if shader_sun_dir.length_squared() > 1e-6 else [],
		"fog_density": _r4(eff_vol_fog_density),
		"fog_color": eff_fog_col,
		"fog_anisotropy": _r4(eff_fog_aniso),
		"volumetric_fog_enabled": eff_vol_fog,
		"volumetric_fog_density": _r4(eff_vol_fog_density),
		"volumetric_fog_length_m": _r4(eff_vol_fog_len),
		"single_pass_compositor_active": single_pass_active,
		"ssao_enabled": eff_ssao,
		"ssil_enabled": eff_ssil,
		"sdfgi_enabled": eff_sdfgi,
		"ssr_enabled": eff_ssr,
		"glow_enabled": glow_enabled,
		"tonemap_mode": eff_tonemap_mode,
		"tonemap_mode_name": _tonemap_mode_name(eff_tonemap_mode),
		"tonemap_exposure": _r4(eff_tonemap_exp),
		"tonemap_white": _r4(tonemap_white),
		"adjustment_contrast": _r4(adj_contrast),
		"adjustment_saturation": _r4(adj_saturation),
		"weather_mode": eff_weather,
		"anomalous_mode": anomalous_mode,
		"rain_intensity": _r4(rain_intensity),
		"snow_intensity": _r4(snow_intensity),
		"wet_gloss_01": _r4(wet_gloss_01),
		"wind_vector": _vec3_arr(wind_vec),
		"water_style": water_style,
		"water_style_id": water_style_id,
		"daylight_factor": _r4(aerial_daylight),
		"aerial_uniforms": aerial_uniforms,
		"rendering_backend": {
			"display_server": disp_name,
			"rendering_method": render_method,
			"rendering_driver": render_driver,
			"native_godot_forward_plus": (not is_headless) and (RenderingServer.get_rendering_device() != null) and (render_method.to_lower() == "forward_plus"),
		},
		"divergence": {
			"has_divergence": has_divergence,
			"max_sun_dir_divergence_deg": max_div_deg,
			"sun_light_divergence_deg": sun_light_div_deg,
			"shader_global_sun_dir_divergence_deg": shader_sun_div_deg,
			"compositor_sun_dir_divergence_deg": comp_sun_div_deg,
			"horizon_sun_dir_divergence_deg": hz_div_deg,
			"horizon_material_present": bool(horizon_audit.get("horizon_material_present", false)),
			"horizon_shader_path": horizon_audit.get("horizon_shader_path", ""),
			"horizon_sun_direction_source": horizon_audit.get("horizon_sun_direction_source", ""),
			"horizon_material_sun_dir": horizon_audit.get("horizon_material_sun_dir", []),
			"horizon_material_aerial_fog_enabled": bool(horizon_audit.get("horizon_material_aerial_fog_enabled", false)),
			"stale_horizon_override_detected": stale_hz_detected,
			"double_fog_count": double_fog_count,
			"flags": divergence_flags,
		},
	}


func _find_active_aerial_compositor(world_env: WorldEnvironment) -> CompositorEffect:
	if world_env != null and is_instance_valid(world_env) and world_env.compositor != null:
		for eff: CompositorEffect in world_env.compositor.compositor_effects:
			if eff != null and eff.enabled and eff.has_method("get_aerial_params"):
				return eff
	return null


func _audit_horizon_material_divergence(root_node: Node, eff_sun_dir: Vector3, other_fog_active: bool) -> Dictionary:
	var out: Dictionary = {
		"horizon_material_present": false,
		"horizon_material_sun_dir": [],
		"horizon_material_aerial_fog_enabled": false,
		"horizon_sun_dir_divergence_deg": 0.0,
		"stale_horizon_override_detected": false,
		"double_fog_count": 0,
		"flags": [],
	}
	var hz: Node = _resolve_horizon_node_from_root(root_node)
	if hz == null or not is_instance_valid(hz) or not hz.has_method("get_aerial_material"):
		return out
	var mat_v: Variant = hz.call("get_aerial_material")
	var flags: Array[String] = []
	var hz_sun_v: Variant = null
	if mat_v is ShaderMaterial:
		var sm: ShaderMaterial = mat_v as ShaderMaterial
		out["horizon_material_present"] = true
		if sm.shader != null:
			out["horizon_shader_path"] = sm.shader.resource_path
			var code: String = sm.shader.code
			# ShaderMaterial can retain parameters when its shader changes. Only
			# the legacy aerial program owns local sun and fog uniforms.
			var uses_aerial_include: bool = code.contains("seed_horizon_aerial.gdshaderinc") and not code.contains("#define SEED_DISTANT_NATIVE")
			if uses_aerial_include or code.contains("uniform bool aerial_fog_enabled"):
				var hz_fog: bool = sm.get_shader_parameter("aerial_fog_enabled") == true
				out["horizon_material_aerial_fog_enabled"] = hz_fog
				if other_fog_active and hz_fog:
					out["double_fog_count"] = 1
					out["stale_horizon_override_detected"] = true
					flags.append("horizon_material_double_fog_enabled")
			if uses_aerial_include or code.contains("uniform vec3 aerial_sun_dir"):
				hz_sun_v = sm.get_shader_parameter("aerial_sun_dir")
				out["horizon_sun_direction_source"] = "local_shader_uniform"
	if hz_sun_v == null and hz.has_method("get_effective_sun_direction"):
		hz_sun_v = hz.call("get_effective_sun_direction")
		out["horizon_sun_direction_source"] = "live_horizon_sync"
	if hz_sun_v is Vector3 and (hz_sun_v as Vector3).length_squared() > 1e-6:
		var hz_sun: Vector3 = (hz_sun_v as Vector3).normalized()
		out["horizon_material_sun_dir"] = _vec3_arr(hz_sun)
		var div_deg: float = _angle_deg_between(eff_sun_dir, hz_sun)
		out["horizon_sun_dir_divergence_deg"] = div_deg
		if div_deg > 0.1:
			out["stale_horizon_override_detected"] = true
			flags.append("horizon_sun_dir_diverges_from_effective_lighting")
	out["flags"] = flags
	return out


func _resolve_horizon_node_from_root(root_node: Node) -> Node:
	if root_node == null or not is_instance_valid(root_node):
		return null
	var hz: Node = _get_node_prop(root_node, "_v5_horizon")
	if hz != null:
		return hz
	var ts: Node = _get_node_prop(root_node, "_terrain_streamer")
	if ts != null:
		var tshz: Node = _get_node_prop(ts, "_v5_horizon_node")
		if tshz != null:
			return tshz
		var tshz2: Node = _get_node_prop(ts, "_v5_horizon")
		if tshz2 != null:
			return tshz2
	var by_name: Node = _find_node_by_name(root_node, "HorizonV5Controller")
	if by_name != null:
		return by_name
	return _find_node_with_method(root_node, "get_aerial_material")


func _extract_lighting_and_atmosphere(_root_node: Node, _opts: Dictionary, eff_lighting: Dictionary) -> Dictionary:
	return {
		"sun_dir": eff_lighting.get("sun_dir", [0.4132, 0.7660, 0.4924]),
		"sun_color": eff_lighting.get("sun_color", [1.0, 0.95, 0.88]),
		"sun_energy": float(eff_lighting.get("sun_energy", 1.35)),
		"sun_shadow_enabled": bool(eff_lighting.get("sun_shadow_enabled", true)),
		"sky_preset": str(eff_lighting.get("sky_preset", "day")),
		"sky_top_color": eff_lighting.get("sky_top_color", [0.20, 0.42, 0.74]),
		"sky_horizon_color": eff_lighting.get("sky_horizon_color", [0.72, 0.80, 0.88]),
		"ground_horizon_color": eff_lighting.get("ground_horizon_color", [0.50, 0.55, 0.53]),
		"ambient_color": eff_lighting.get("ambient_color", [0.60, 0.68, 0.76]),
		"ambient_energy": float(eff_lighting.get("ambient_energy", 0.65)),
		"fog_enabled": bool(eff_lighting.get("fog_enabled", false)),
		"fog_density": float(eff_lighting.get("fog_density", 0.0)),
		"fog_color": eff_lighting.get("fog_color", [0.78, 0.85, 0.91]),
		"fog_anisotropy": float(eff_lighting.get("fog_anisotropy", 0.42)),
		"rain_intensity": float(eff_lighting.get("rain_intensity", 0.0)),
		"snow_intensity": float(eff_lighting.get("snow_intensity", 0.0)),
		"wet_gloss_01": float(eff_lighting.get("wet_gloss_01", 0.0)),
		"wind_vector": eff_lighting.get("wind_vector", [1.5, 0.0, -0.8]),
		"day_phase01": float(eff_lighting.get("day_phase01", 0.38)),
		"weather_mode": str(eff_lighting.get("weather_mode", "Clear")),
		"anomalous_mode": str(eff_lighting.get("anomalous_mode", "None")),
		"water_style": str(eff_lighting.get("water_style", "optical")),
		"water_style_id": int(eff_lighting.get("water_style_id", 0)),
		"tonemap_mode": int(eff_lighting.get("tonemap_mode", 2)),
	}


static func _angle_deg_between(a: Vector3, b: Vector3) -> float:
	if a.length_squared() < 1e-8 or b.length_squared() < 1e-8:
		return 0.0
	return rad_to_deg(a.angle_to(b))


static func _parse_rgb_arr(raw: Variant, fallback: Color) -> Array[float]:
	if raw is Color:
		return _color_rgb_arr(raw as Color)
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return [_r4(float(a[0])), _r4(float(a[1])), _r4(float(a[2]))]
	return _color_rgb_arr(fallback)


static func _tonemap_mode_name(mode: int) -> String:
	if ClassDB.class_has_integer_constant(&"Environment", &"TONE_MAPPER_AGX"):
		if mode == ClassDB.class_get_integer_constant(&"Environment", &"TONE_MAPPER_AGX"):
			return "AGX"
	match mode:
		Environment.TONE_MAPPER_LINEAR:
			return "LINEAR"
		Environment.TONE_MAPPER_REINHARDT:
			return "REINHARDT"
		Environment.TONE_MAPPER_FILMIC:
			return "FILMIC"
		Environment.TONE_MAPPER_ACES:
			return "ACES"
		_:
			return "UNKNOWN"


static func _get_node_prop(obj: Object, prop_name: String) -> Node:
	if obj == null or not is_instance_valid(obj):
		return null
	var v: Variant = obj.get(prop_name)
	if v is Node and is_instance_valid(v):
		return v as Node
	return null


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
	var node_path: String = node_name if parent_path.is_empty() else ("%s/%s" % [parent_path, node_name])
	if node_name == "_StagingReliefTiles" or node_name.begins_with("_RetiringHorizonRing_"):
		_record_visibility_exclusion(
			make_geometry_instance_id("node", node_path),
			node.get_instance_id(),
			node_path,
			"",
			"internal_excluded_subtree",
			"staging_or_retiring_node"
		)
		return
	var name_lower: String = node_name.to_lower()

	# Detect engine-wide features for honest unsupported_features disclosure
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
				var gid: String = make_geometry_instance_id("glb", node_path)
				if not cur_visible:
					_record_visibility_exclusion(gid, n3.get_instance_id(), node_path, eid, "hidden_in_tree", "glb_node_hidden")
					next_ctx["inside_hydrated_glb"] = true
				else:
					var world_bounds: AABB = _compute_subtree_world_aabb(n3, cur_xform)
					var vis_reason: String = _evaluate_visibility_for_bounds(n3, world_bounds)
					if vis_reason != "visible_in_frustum" and vis_reason != "visible_no_camera_cull":
						_record_visibility_exclusion(gid, n3.get_instance_id(), node_path, eid, vis_reason, "glb_culled")
						next_ctx["inside_hydrated_glb"] = true
					else:
						var rec: Dictionary = _record_glb_instance(n3, node_path, cur_xform, cur_visible, eid, glb_path, hsrc, resolved, next_ctx, world_bounds, vis_reason)
						_glb_instances.append(rec)
						next_ctx["inside_hydrated_glb"] = true
			elif not eid.is_empty():
				var fb_bounds: AABB = _compute_subtree_world_aabb(n3, cur_xform)
				_fallback_instances.append({
					"asset_id": eid,
					"node_path": node_path,
					"geometry_instance_id": make_geometry_instance_id("fallback", node_path),
					"godot_instance_id": n3.get_instance_id(),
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


func _evaluate_visibility_for_bounds(node: Node3D, bounds: AABB) -> String:
	if not _frustum_culling_active or not bool(_active_frustum.get("valid", false)):
		return "visible_no_camera_cull"
	var cam_pos: Vector3 = _active_frustum["pos"] as Vector3
	if node is GeometryInstance3D:
		var geo: GeometryInstance3D = node as GeometryInstance3D
		var d_minmax: Vector2 = _aabb_min_max_distance_to_point(bounds, cam_pos)
		if geo.visibility_range_end > 0.0 and d_minmax.x > (geo.visibility_range_end + geo.visibility_range_end_margin):
			return "outside_visibility_range"
		if geo.visibility_range_begin > 0.0 and d_minmax.y < maxf(0.0, geo.visibility_range_begin - geo.visibility_range_begin_margin):
			return "outside_visibility_range"
	return classify_aabb_against_frustum(bounds, _active_frustum)


func _record_visibility_exclusion(
	geometry_instance_id: String,
	godot_instance_id: int,
	node_path: String,
	asset_id: String,
	reason: String,
	detail: String = ""
) -> void:
	var norm_reason: String = reason if not reason.is_empty() else "hidden_in_tree"
	_excluded_counts_by_reason[norm_reason] = int(_excluded_counts_by_reason.get(norm_reason, 0)) + 1
	_visibility_exclusions.append({
		"geometry_instance_id": geometry_instance_id,
		"godot_instance_id": godot_instance_id,
		"node_path": node_path,
		"asset_id": asset_id,
		"visibility_reason": norm_reason,
		"detail": detail,
	})


func _record_glb_instance(
	n3: Node3D,
	node_path: String,
	world_xform: Transform3D,
	visible_in_tree: bool,
	entry_id: String,
	glb_path: String,
	hydrated_from: String,
	resolved: Dictionary,
	ctx: Dictionary,
	world_bounds: AABB,
	visibility_reason: String
) -> Dictionary:
	var lod_info: Dictionary = _detect_active_lod(n3)
	if bool(lod_info.get("multi_vis", false)):
		_lod_multi_vis_count += 1

	var subtree_mat: Dictionary = _inspect_subtree_material_fidelity(n3, node_path)
	var mat_hint: String = str(subtree_mat.get("material_hint", "standard_pbr"))
	var in_slice: bool = _aabb_overlaps_slice(world_bounds, world_xform.origin)
	var cat_hint: String = _refine_category_hint(entry_id, str(resolved.get("category", "")), node_path, ctx)
	var lod_idx: int = int(lod_info.get("lod_level", 0))
	var is_snap_anchor: bool = (
		node_path.contains("/SnapshotGlbAnchors/")
		or bool(n3.get_meta("is_snapshot_anchor", false))
		or bool(n3.get_meta("snapshot_anchor", false))
	)
	var has_child_meshes: bool = bool(subtree_mat.get("has_child_meshes", false))
	var node_rev: int = int(n3.get_meta("surface_revision", n3.get_meta("revision", _active_surface_revision_int)))

	if visible_in_tree:
		if cat_hint == "flora" or cat_hint == "tree":
			_tree_flora_real_count += 1
		elif cat_hint == "vessel":
			_vessel_real_count += 1

	return {
		"geometry_instance_id": make_geometry_instance_id("glb", node_path),
		"godot_instance_id": n3.get_instance_id(),
		"asset_id": entry_id,
		"glb_path": glb_path,
		"glb_rel_path": str(resolved.get("glb_rel_path", _res_to_repo_rel(glb_path))),
		"hydrated_from": hydrated_from,
		"node_path": node_path,
		"visible_in_tree": visible_in_tree,
		"visibility_reason": visibility_reason,
		"world_transform_4x4": _xform_to_mat4(world_xform),
		"lod_level": lod_idx,
		"lod_index": lod_idx,
		"lod_multi_vis": bool(lod_info.get("multi_vis", false)),
		"material_hint": mat_hint,
		"material_key": str(subtree_mat.get("material_key", "glb::" + mat_hint)),
		"alpha_mode": str(subtree_mat.get("alpha_mode", "opaque")),
		"alpha_cutoff": float(subtree_mat.get("alpha_cutoff", 0.0)),
		"cast_shadow": bool(subtree_mat.get("cast_shadow", true)),
		"cast_shadow_mode": str(subtree_mat.get("cast_shadow_mode", "on")),
		"receive_shadow": bool(subtree_mat.get("receive_shadow", true)),
		"surface_revision": node_rev,
		"has_child_meshes": has_child_meshes,
		"is_snapshot_anchor": is_snap_anchor,
		"bounds": _aabb_dict(world_bounds),
		"in_vertical_slice": in_slice,
		"category_hint": cat_hint,
	}


func _deduplicate_glb_anchors() -> void:
	if _glb_instances.is_empty():
		return

	# Build spatial index of all visible GLB MultiMesh instances so transform-only SnapshotGlbAnchors
	# duplicating live MultiMesh batches are honestly excluded as "duplicate_anchor".
	var mm_pose_keys: Dictionary = {}
	var mm_xz_by_asset: Dictionary = {}
	for b: Dictionary in _multimesh_batches:
		var b_aid: String = str(b.get("asset_id", ""))
		var b_glb: String = str(b.get("glb_path", ""))
		var b_hsrc: String = str(b.get("hydrated_from", ""))
		if b_aid.is_empty() or b_glb.is_empty() or b_hsrc in ["fallback", "procedural_array_mesh", "primitive_mesh"]:
			continue
		var t12: Array = b.get("transforms_12", []) as Array
		var cnt: int = t12.size() / 12
		if not mm_xz_by_asset.has(b_aid):
			mm_xz_by_asset[b_aid] = []
		var xz_list: Array = mm_xz_by_asset[b_aid] as Array
		for i: int in range(cnt):
			var off: int = i * 12
			var px: float = float(t12[off + 9])
			var py: float = float(t12[off + 10])
			var pz: float = float(t12[off + 11])
			var pk: String = "%s@%d,%d,%d" % [b_aid, int(round(px * 4.0)), int(round(py * 4.0)), int(round(pz * 4.0))]
			mm_pose_keys[pk] = true
			xz_list.append(Vector2(px, pz))

	# Map node_path -> asset_id to detect parent-child duplicate anchors
	var path_to_asset: Dictionary = {}
	for g: Dictionary in _glb_instances:
		path_to_asset[str(g.get("node_path", ""))] = str(g.get("asset_id", ""))

	# Sort deterministically: real hydrated child-mesh roots FIRST, non-snapshot-anchors SECOND,
	# canonical node_path THIRD (100% load-order invariant!).
	var ordered: Array[Dictionary] = _glb_instances.duplicate(false)
	ordered.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var a_real: int = 0 if (bool(a.get("has_child_meshes", false)) and not bool(a.get("is_snapshot_anchor", false))) else 1
		var b_real: int = 0 if (bool(b.get("has_child_meshes", false)) and not bool(b.get("is_snapshot_anchor", false))) else 1
		if a_real != b_real:
			return a_real < b_real
		var a_sa: int = 1 if bool(a.get("is_snapshot_anchor", false)) else 0
		var b_sa: int = 1 if bool(b.get("is_snapshot_anchor", false)) else 0
		if a_sa != b_sa:
			return a_sa < b_sa
		return str(a.get("node_path", "")) < str(b.get("node_path", ""))
	)

	var kept: Array[Dictionary] = []
	var seen_pose_keys: Dictionary = {}
	for g: Dictionary in ordered:
		var np: String = str(g.get("node_path", ""))
		var eid: String = str(g.get("asset_id", ""))
		var gid: String = str(g.get("geometry_instance_id", make_geometry_instance_id("glb", np)))
		var obj_id: int = int(g.get("godot_instance_id", 0))
		var m4: Array = g.get("world_transform_4x4", []) as Array
		var px: float = float(m4[12]) if m4.size() == 16 else 0.0
		var py: float = float(m4[13]) if m4.size() == 16 else 0.0
		var pz: float = float(m4[14]) if m4.size() == 16 else 0.0
		var pkey: String = "%s@%d,%d,%d" % [eid, int(round(px * 4.0)), int(round(py * 4.0)), int(round(pz * 4.0))]

		# 1. Parent-child same-asset anchor check
		var has_same_child: bool = false
		var np_prefix: String = np + "/"
		for other_np_v: Variant in path_to_asset.keys():
			var onp: String = str(other_np_v)
			if onp.begins_with(np_prefix) and str(path_to_asset[other_np_v]) == eid:
				has_same_child = true
				break
		if has_same_child:
			_record_visibility_exclusion(gid, obj_id, np, eid, "duplicate_anchor", "parent_has_same_asset_child")
			continue

		# 2. Transform-only SnapshotGlbAnchor already rendered by a live MultiMeshInstance3D
		var is_sa: bool = bool(g.get("is_snapshot_anchor", false))
		var has_meshes: bool = bool(g.get("has_child_meshes", false))
		if is_sa and not has_meshes:
			var covered_by_mm: bool = mm_pose_keys.has(pkey)
			if not covered_by_mm and mm_xz_by_asset.has(eid):
				var p_xz := Vector2(px, pz)
				for mm_xz_v: Variant in (mm_xz_by_asset[eid] as Array):
					if p_xz.distance_squared_to(mm_xz_v as Vector2) <= 2.25:
						covered_by_mm = true
						break
			if covered_by_mm:
				_record_visibility_exclusion(gid, obj_id, np, eid, "duplicate_anchor", "snapshot_anchor_covered_by_multimesh")
				continue

		# 3. Exact duplicate pose anchor (same asset_id at same quantized world position)
		if seen_pose_keys.has(pkey):
			_record_visibility_exclusion(gid, obj_id, np, eid, "duplicate_anchor", "duplicate_anchor_same_pose")
			continue
		seen_pose_keys[pkey] = true
		kept.append(g)

	_glb_instances = kept


func _rebuild_geometry_instances_index() -> void:
	_geometry_instances.clear()
	for ds: Dictionary in _dynamic_surfaces:
		_geometry_instances.append({
			"geometry_instance_id": str(ds.get("geometry_instance_id", "")),
			"godot_instance_id": int(ds.get("godot_instance_id", 0)),
			"kind": "mesh",
			"node_path": str(ds.get("node_path", "")),
			"asset_id": str(ds.get("node_name", "")),
			"material_key": str(ds.get("material_key", "")),
			"alpha_mode": str(ds.get("alpha_mode", "opaque")),
			"alpha_cutoff": float(ds.get("alpha_cutoff", 0.0)),
			"cast_shadow": bool(ds.get("cast_shadow", true)),
			"cast_shadow_mode": str(ds.get("cast_shadow_mode", "on")),
			"receive_shadow": bool(ds.get("receive_shadow", true)),
			"lod_index": int(ds.get("lod_index", 0)),
			"habitat_lod": "",
			"instance_count": 1,
			"visibility_reason": str(ds.get("visibility_reason", "visible_in_frustum")),
			"surface_revision": int(ds.get("surface_revision", _active_surface_revision_int)),
		})
	for g: Dictionary in _glb_instances:
		_geometry_instances.append({
			"geometry_instance_id": str(g.get("geometry_instance_id", "")),
			"godot_instance_id": int(g.get("godot_instance_id", 0)),
			"kind": "glb",
			"node_path": str(g.get("node_path", "")),
			"asset_id": str(g.get("asset_id", "")),
			"material_key": str(g.get("material_key", "")),
			"alpha_mode": str(g.get("alpha_mode", "opaque")),
			"alpha_cutoff": float(g.get("alpha_cutoff", 0.0)),
			"cast_shadow": bool(g.get("cast_shadow", true)),
			"cast_shadow_mode": str(g.get("cast_shadow_mode", "on")),
			"receive_shadow": bool(g.get("receive_shadow", true)),
			"lod_index": int(g.get("lod_index", g.get("lod_level", 0))),
			"habitat_lod": "",
			"instance_count": 1,
			"visibility_reason": str(g.get("visibility_reason", "visible_in_frustum")),
			"surface_revision": int(g.get("surface_revision", _active_surface_revision_int)),
		})
	for m: Dictionary in _multimesh_batches:
		_geometry_instances.append({
			"geometry_instance_id": str(m.get("geometry_instance_id", "")),
			"godot_instance_id": int(m.get("godot_instance_id", 0)),
			"kind": "multimesh",
			"node_path": str(m.get("node_path", "")),
			"asset_id": str(m.get("asset_id", "")),
			"material_key": str(m.get("material_key", "")),
			"alpha_mode": str(m.get("alpha_mode", "opaque")),
			"alpha_cutoff": float(m.get("alpha_cutoff", 0.0)),
			"cast_shadow": bool(m.get("cast_shadow", true)),
			"cast_shadow_mode": str(m.get("cast_shadow_mode", "on")),
			"receive_shadow": bool(m.get("receive_shadow", true)),
			"lod_index": int(m.get("lod_index", m.get("lod_level", 0))),
			"habitat_lod": str(m.get("habitat_lod", "")),
			"instance_count": int(m.get("exported_instance_count", m.get("instance_count", 0))),
			"visibility_reason": str(m.get("visibility_reason", "visible_in_frustum")),
			"surface_revision": int(m.get("surface_revision", _active_surface_revision_int)),
		})
	_geometry_instances.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("geometry_instance_id", "")) < str(b.get("geometry_instance_id", ""))
	)


func _build_visibility_summary() -> Dictionary:
	var excl_total: int = 0
	for k_v: Variant in _excluded_counts_by_reason.keys():
		excl_total += int(_excluded_counts_by_reason[k_v])
	var capped_exclusions: Array[Dictionary] = _visibility_exclusions
	if capped_exclusions.size() > 512:
		capped_exclusions = _visibility_exclusions.slice(0, 512)
	return {
		"frustum_culling_active": _frustum_culling_active,
		"included_count": _geometry_instances.size(),
		"excluded_count": excl_total,
		"excluded_by_reason": _excluded_counts_by_reason.duplicate(true),
		"excluded_instances_total": _visibility_exclusions.size(),
		"excluded_instances": capped_exclusions,
	}


func _process_multimesh_node(
	mmi: MultiMeshInstance3D,
	node_path: String,
	parent_path: String,
	world_xform: Transform3D,
	visible_in_tree: bool,
	ctx: Dictionary
) -> void:
	var gid: String = make_geometry_instance_id("mm", node_path)
	var mm: MultiMesh = mmi.multimesh
	if mm == null:
		_record_visibility_exclusion(gid, mmi.get_instance_id(), node_path, str(mmi.get_meta("entry_id", mmi.name)), "zero_visible_instances", "null_multimesh")
		return
	var active_count: int = mm.instance_count
	if mm.visible_instance_count >= 0:
		active_count = mini(active_count, mm.visible_instance_count)

	var mesh: Mesh = mm.mesh
	var mesh_class: String = mesh.get_class() if mesh != null else "None"
	var eid: String = str(mmi.get_meta("entry_id", mmi.get_meta("species_id", ""))).strip_edges()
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

	# Always audit PrimitiveMesh hidden inside a MultiMeshInstance3D before visibility filtering
	var mat: Material = _pick_primary_material(mmi, mesh)
	var shader_role: String = _classify_shader_role(mat, node_path, mesh)
	var mesh_aabb: AABB = mesh.get_aabb() if mesh != null else AABB(Vector3(-0.5, 0.0, -0.5), Vector3(1.0, 1.0, 1.0))

	if not visible_in_tree:
		if PRIMITIVE_MESH_TYPES.has(mesh_class) and active_count > 0:
			var prim_hidden: Dictionary = _classify_primitive_reason(mmi, node_path, mesh_class, shader_role, false, ctx)
			_primitive_entries.append({
				"node_path": node_path,
				"node_name": str(mmi.name),
				"mesh_type": mesh_class,
				"owner_class": "MultiMeshInstance3D",
				"instance_count": active_count,
				"in_slice_instance_count": 0,
				"world_pos": _vec3_arr(world_xform.origin),
				"size_m": _vec3_arr(mesh_aabb.size),
				"visible_in_tree": false,
				"cast_shadow": int(mmi.cast_shadow),
				"in_vertical_slice": false,
				"in_viewmodel": bool(ctx["in_viewmodel"]),
				"shader_role": shader_role,
				"reason": str(prim_hidden["reason"]),
				"allowed": bool(prim_hidden["allowed"]),
			})
		_record_visibility_exclusion(gid, mmi.get_instance_id(), node_path, eid, "hidden_in_tree", "multimesh_hidden")
		return

	if active_count <= 0:
		_record_visibility_exclusion(gid, mmi.get_instance_id(), node_path, eid, "zero_visible_instances", "multimesh_empty")
		return

	# Resolve exact habitat/runtime LOD tag & index (`lod0`, `lod1`, `lod2`, `crown_proxy`, `grass_card`)
	var raw_hab_tag: String = str(mmi.get_meta("habitat_lod", "")).strip_edges()
	var is_habitat_mm: bool = (not raw_hab_tag.is_empty()) or mmi.has_meta("habitat_layer") or node_path.contains("SeedHabitatRenderer")
	var hab_lod_info: Dictionary = {}
	var hab_lod_tag: String = ""
	var lod_idx: int = clampi(int(mmi.get_meta("lod_level", mmi.get_meta("habitat_lod_index", mmi.get_meta("glb_lod_level", 0)))), 0, 3)
	if is_habitat_mm:
		hab_lod_info = normalize_habitat_lod_tag(raw_hab_tag, mmi, -1.0)
		hab_lod_tag = str(hab_lod_info["lod_tag"])
		lod_idx = int(hab_lod_info["lod_index"])

	# Collapse secondary sub-mesh parts (MM_<eid>_p1, HLOD_<eid>_P1, Hab_*_LOD0_P1...) into primary GLB batch
	var dedup_key: String = "%s::%s::%s::%d::%d" % [parent_path, eid, hab_lod_tag, lod_idx, active_count]
	if part_index > 0 and not glb_path.is_empty() and hsrc != "fallback" and _mm_primary_by_key.has(dedup_key):
		var primary_idx: int = int(_mm_primary_by_key[dedup_key])
		if primary_idx >= 0 and primary_idx < _multimesh_batches.size():
			var pbatch: Dictionary = _multimesh_batches[primary_idx]
			pbatch["submesh_part_count"] = int(pbatch.get("submesh_part_count", 1)) + 1
			var part_gids: Array = pbatch.get("part_geometry_instance_ids", []) as Array
			part_gids.append(gid)
			part_gids.sort()
			pbatch["part_geometry_instance_ids"] = part_gids
			var part_oids: Array = pbatch.get("part_godot_instance_ids", []) as Array
			part_oids.append(mmi.get_instance_id())
			pbatch["part_godot_instance_ids"] = part_oids
			return

	# Unpack transforms, colors, and instance_custom_data
	var export_count: int = active_count if _max_mm_per_batch <= 0 else mini(active_count, _max_mm_per_batch)
	var unpacked: Dictionary = _unpack_multimesh_transforms(mmi, mm, eid, world_xform, export_count)
	var transforms_12: Array = unpacked["transforms_12"] as Array
	var colors_rgb: Array = unpacked["colors_rgb"] as Array
	var colors_rgba: Array = unpacked["colors_rgba"] as Array
	var custom_data_4: Array = unpacked["custom_data_4"] as Array
	var use_colors: bool = bool(unpacked["has_colors"])
	var has_custom_data: bool = bool(unpacked["has_custom_data"])
	var transform_source: String = str(unpacked["transform_source"])
	var color_source: String = str(unpacked["color_source"])
	var custom_source: String = str(unpacked["custom_source"])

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

	var union_aabb := AABB(union_min, union_max - union_min) if has_bounds else AABB(world_xform.origin, Vector3.ZERO)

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

	# Evaluate frustum / visibility_range culling against the live camera
	var vis_reason: String = _evaluate_visibility_for_bounds(mmi, union_aabb)
	if vis_reason != "visible_in_frustum" and vis_reason != "visible_no_camera_cull":
		_record_visibility_exclusion(gid, mmi.get_instance_id(), node_path, eid, vis_reason, "multimesh_culled")
		return

	var mat_fid: Dictionary = _inspect_and_register_material(mat, mmi, mesh, 0, node_path)
	var mat_hint: String = _classify_material_hint(mat, mesh)
	var cat_hint: String = _refine_category_hint(eid, str(resolved.get("category", "")), node_path, ctx)
	_record_material_stats(mat, mesh, shader_role)

	var bounds_dict: Dictionary = {
		"min": _vec3_arr(union_min if has_bounds else world_xform.origin),
		"max": _vec3_arr(union_max if has_bounds else world_xform.origin),
	}

	if visible_in_tree and (cat_hint == "flora" or cat_hint == "tree"):
		if not glb_path.is_empty() and hsrc != "fallback" and hsrc != "procedural_array_mesh":
			_tree_flora_real_count += active_count
		else:
			_tree_flora_procedural_count += active_count

	var has_uv: bool = _mesh_has_uv(mesh)
	var mesh_content_hash: String = _compute_mesh_content_hash(mesh)
	var inst_canonical_hash: String = _hash_canonical_instance_tuples(transforms_12, colors_rgba, custom_data_4)
	var parent_n: Node = mmi.get_parent()
	var node_rev: int = int(mmi.get_meta("surface_revision", mmi.get_meta("revision", parent_n.get_meta("revision", _active_surface_revision_int) if parent_n != null else _active_surface_revision_int)))

	var inst_custom_payload: Dictionary = {
		"enabled": mm.use_custom_data or has_custom_data or mm.use_colors or use_colors,
		"use_custom_data": mm.use_custom_data,
		"use_colors": mm.use_colors,
		"has_custom_data": has_custom_data,
		"has_colors": use_colors,
		"stride": 4,
		"source": custom_source,
		"color_source": color_source,
		"custom_data_4": custom_data_4,
		"colors_rgba": colors_rgba,
	}

	var batch_dict: Dictionary = {
		"geometry_instance_id": gid,
		"godot_instance_id": mmi.get_instance_id(),
		"asset_id": eid,
		"glb_path": glb_path,
		"glb_rel_path": str(resolved.get("glb_rel_path", _res_to_repo_rel(glb_path))),
		"hydrated_from": hsrc,
		"node_path": node_path,
		"visible_in_tree": visible_in_tree,
		"visibility_reason": vis_reason,
		"lod_level": lod_idx,
		"lod_index": lod_idx,
		"submesh_part_count": 1,
		"mesh_class": mesh_class,
		"has_uv": has_uv,
		"shader_role": shader_role,
		"material_hint": mat_hint,
		"material_key": str(mat_fid["material_key"]),
		"alpha_mode": str(mat_fid["alpha_mode"]),
		"alpha_cutoff": float(mat_fid["alpha_cutoff"]),
		"cast_shadow": bool(mat_fid["cast_shadow"]),
		"cast_shadow_mode": str(mat_fid["cast_shadow_mode"]),
		"receive_shadow": bool(mat_fid["receive_shadow"]),
		"double_sided": bool(mat_fid["double_sided"]),
		"surface_revision": node_rev,
		"category_hint": cat_hint,
		"instance_count": active_count,
		"exported_instance_count": export_count,
		"in_slice_instance_count": in_slice_count,
		"bounds": bounds_dict,
		"transform_stride": 12,
		"transform_format": "godot_basis_xyz_origin_12",
		"transform_source": transform_source,
		"transforms_12": transforms_12,
		"instance_custom": inst_custom_payload,
		"geometry_content_hash": mesh_content_hash,
		"instances_canonical_hash": inst_canonical_hash,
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
	var colors_rgba: Array = []
	var custom_data_4: Array = []
	var has_colors: bool = false
	var has_custom_data: bool = false
	var transform_source: String = "headless_dummy_identity_fallback"
	var color_source: String = "none"
	var custom_source: String = "none"

	# 1. Unpack transforms (Tier A sidecar -> GPU -> mm.buffer -> CityDresser -> MicroScatter -> fallback)
	var xforms_ready: bool = false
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
			transform_source = "meta_instance_transforms_12"
			xforms_ready = true

	if not xforms_ready and mmi.has_meta("instance_transforms"):
		var raw_xfs: Variant = mmi.get_meta("instance_transforms")
		if raw_xfs is Array and (raw_xfs as Array).size() >= export_count:
			var xarr: Array = raw_xfs as Array
			for i: int in range(export_count):
				var lxf: Transform3D = xarr[i] as Transform3D if (xarr[i] is Transform3D) else Transform3D.IDENTITY
				_write_xform12(transforms_12, i * 12, world_xform * lxf)
			transform_source = "meta_instance_transforms"
			xforms_ready = true

	var non_identity_gpu: bool = false
	if not xforms_ready:
		var probe_limit: int = mini(export_count, 8)
		for p: int in range(probe_limit):
			var pxf: Transform3D = mm.get_instance_transform(p)
			if pxf != Transform3D.IDENTITY:
				non_identity_gpu = true
				break
		if non_identity_gpu:
			for i: int in range(export_count):
				_write_xform12(transforms_12, i * 12, world_xform * mm.get_instance_transform(i))
			transform_source = "multimesh_gpu_buffer"
			xforms_ready = true

	var stride: int = 12 + (4 if mm.use_colors else 0) + (4 if mm.use_custom_data else 0)
	var buf: PackedFloat32Array = mm.buffer
	var buf_valid: bool = buf.size() >= export_count * stride
	if not xforms_ready and buf_valid:
		var buf_nonzero: bool = false
		for p: int in range(mini(export_count, 8)):
			var bo: int = p * stride
			if absf(buf[bo + 3]) > 1e-5 or absf(buf[bo + 7]) > 1e-5 or absf(buf[bo + 11]) > 1e-5:
				buf_nonzero = true
				break
		if buf_nonzero:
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
			transform_source = "multimesh_packed_buffer"
			xforms_ready = true

	if not xforms_ready:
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
						_write_xform12(transforms_12, i * 12, world_xform * (recs[i] as Transform3D))
					transform_source = "city_dresser_placed_props"
					xforms_ready = true

	if not xforms_ready:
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
					color_source = "micro_landscape_scatter_items"
					colors_rgb.resize(export_count * 3)
					colors_rgba.resize(export_count * 4)
					for i: int in range(export_count):
						var se: Dictionary = s_entries[i] as Dictionary
						_write_xform12(transforms_12, i * 12, world_xform * (se["xform"] as Transform3D))
						var c: Color = se["color"] as Color
						var cb3: int = i * 3
						colors_rgb[cb3 + 0] = _r4(c.r)
						colors_rgb[cb3 + 1] = _r4(c.g)
						colors_rgb[cb3 + 2] = _r4(c.b)
						var cb4: int = i * 4
						colors_rgba[cb4 + 0] = _r4(c.r)
						colors_rgba[cb4 + 1] = _r4(c.g)
						colors_rgba[cb4 + 2] = _r4(c.b)
						colors_rgba[cb4 + 3] = _r4(c.a)
					transform_source = "micro_landscape_scatter_items"
					xforms_ready = true

	if not xforms_ready:
		for i: int in range(export_count):
			_write_xform12(transforms_12, i * 12, world_xform)

	# 2. Unpack per-instance colors (sidecar -> GPU -> mm.buffer -> habitat grass tint)
	if not has_colors:
		var col_res: Dictionary = _unpack_multimesh_colors(mmi, mm, buf, buf_valid, stride, export_count)
		has_colors = bool(col_res["has_colors"])
		color_source = str(col_res["source"])
		colors_rgb = col_res["colors_rgb"] as Array
		colors_rgba = col_res["colors_rgba"] as Array

	# 3. Unpack per-instance custom data (`INSTANCE_CUSTOM` 4 floats per instance!)
	var cust_res: Dictionary = _unpack_multimesh_custom_data(mmi, mm, buf, buf_valid, stride, export_count)
	has_custom_data = bool(cust_res["has_custom_data"])
	custom_source = str(cust_res["source"])
	custom_data_4 = cust_res["custom_data_4"] as Array

	return {
		"transforms_12": transforms_12,
		"colors_rgb": colors_rgb,
		"colors_rgba": colors_rgba,
		"custom_data_4": custom_data_4,
		"has_colors": has_colors,
		"has_custom_data": has_custom_data,
		"transform_source": transform_source,
		"color_source": color_source,
		"custom_source": custom_source,
	}


func _unpack_multimesh_colors(
	mmi: MultiMeshInstance3D,
	mm: MultiMesh,
	buf: PackedFloat32Array,
	buf_valid: bool,
	stride: int,
	export_count: int
) -> Dictionary:
	var colors_rgb: Array = []
	var colors_rgba: Array = []
	# Tier A: Explicit sidecar metadata
	for meta_key: String in ["instance_colors", "instance_colors_rgba", "instance_colors_rgb"]:
		if not mmi.has_meta(meta_key):
			continue
		var raw: Variant = mmi.get_meta(meta_key)
		var parsed: Array = _parse_rgba4_array(raw, export_count, meta_key.ends_with("_rgb"))
		if parsed.size() == export_count * 4:
			colors_rgba = parsed
			colors_rgb = _rgba4_to_rgb3(parsed, export_count)
			return {"has_colors": true, "source": "meta_" + meta_key, "colors_rgb": colors_rgb, "colors_rgba": colors_rgba}

	# Tier B: Live GPU readback (Metal/Vulkan/D3D12)
	if mm.use_colors:
		var gpu_nondefault: bool = false
		for p: int in range(mini(export_count, 8)):
			var pc: Color = mm.get_instance_color(p)
			if pc != Color(0.0, 0.0, 0.0, 1.0):
				gpu_nondefault = true
				break
		if gpu_nondefault:
			colors_rgb.resize(export_count * 3)
			colors_rgba.resize(export_count * 4)
			for i: int in range(export_count):
				var c: Color = mm.get_instance_color(i)
				colors_rgb[i * 3 + 0] = _r4(c.r)
				colors_rgb[i * 3 + 1] = _r4(c.g)
				colors_rgb[i * 3 + 2] = _r4(c.b)
				colors_rgba[i * 4 + 0] = _r4(c.r)
				colors_rgba[i * 4 + 1] = _r4(c.g)
				colors_rgba[i * 4 + 2] = _r4(c.b)
				colors_rgba[i * 4 + 3] = _r4(c.a)
			return {"has_colors": true, "source": "multimesh_gpu_buffer", "colors_rgb": colors_rgb, "colors_rgba": colors_rgba}

	# Tier C: Packed MultiMesh.buffer
	if mm.use_colors and buf_valid:
		var col_nonzero: bool = false
		for p: int in range(mini(export_count, 8)):
			var bo: int = p * stride
			if absf(buf[bo + 12]) > 1e-5 or absf(buf[bo + 13]) > 1e-5 or absf(buf[bo + 14]) > 1e-5:
				col_nonzero = true
				break
		if col_nonzero:
			colors_rgb.resize(export_count * 3)
			colors_rgba.resize(export_count * 4)
			for i: int in range(export_count):
				var bo: int = i * stride
				colors_rgb[i * 3 + 0] = _r4(buf[bo + 12])
				colors_rgb[i * 3 + 1] = _r4(buf[bo + 13])
				colors_rgb[i * 3 + 2] = _r4(buf[bo + 14])
				colors_rgba[i * 4 + 0] = _r4(buf[bo + 12])
				colors_rgba[i * 4 + 1] = _r4(buf[bo + 13])
				colors_rgba[i * 4 + 2] = _r4(buf[bo + 14])
				colors_rgba[i * 4 + 3] = _r4(buf[bo + 15])
			return {"has_colors": true, "source": "multimesh_packed_buffer", "colors_rgb": colors_rgb, "colors_rgba": colors_rgba}

	# Tier D: Deterministic habitat grass/wildflower color synthesis under headless Dummy RS
	if mm.use_colors and mmi.has_meta("habitat_layer"):
		var lyr: int = int(mmi.get_meta("habitat_layer", -1))
		if lyr == 3 or lyr == 5:
			var base_tint: Color = Color(0.24, 0.39, 0.16, 1.0) if lyr == 3 else Color(0.84, 0.78, 0.36, 1.0)
			colors_rgb.resize(export_count * 3)
			colors_rgba.resize(export_count * 4)
			for i: int in range(export_count):
				var shade: float = 0.88 + 0.22 * float((i * 73) % 17) / 16.0
				var r: float = _r4(clampf(base_tint.r * shade, 0.0, 1.0))
				var g: float = _r4(clampf(base_tint.g * shade, 0.0, 1.0))
				var b: float = _r4(clampf(base_tint.b * shade, 0.0, 1.0))
				colors_rgb[i * 3 + 0] = r
				colors_rgb[i * 3 + 1] = g
				colors_rgb[i * 3 + 2] = b
				colors_rgba[i * 4 + 0] = r
				colors_rgba[i * 4 + 1] = g
				colors_rgba[i * 4 + 2] = b
				colors_rgba[i * 4 + 3] = 1.0
			return {"has_colors": true, "source": "habitat_deterministic_tint", "colors_rgb": colors_rgb, "colors_rgba": colors_rgba}

	return {"has_colors": false, "source": "headless_dummy_unavailable" if mm.use_colors else "none", "colors_rgb": [], "colors_rgba": []}


func _unpack_multimesh_custom_data(
	mmi: MultiMeshInstance3D,
	mm: MultiMesh,
	buf: PackedFloat32Array,
	buf_valid: bool,
	stride: int,
	export_count: int
) -> Dictionary:
	# Tier A: Headless-safe sidecar metadata (`instance_custom_data`, `instance_custom`, `instance_custom_4`)
	for meta_key: String in ["instance_custom_data", "instance_custom", "instance_custom_4"]:
		if not mmi.has_meta(meta_key):
			continue
		var raw: Variant = mmi.get_meta(meta_key)
		var parsed: Array = _parse_rgba4_array(raw, export_count, false)
		if parsed.size() == export_count * 4:
			return {"has_custom_data": true, "source": "meta_" + meta_key, "custom_data_4": parsed}

	# Tier B: Live GPU readback
	if mm.use_custom_data:
		var gpu_nondefault: bool = false
		for p: int in range(mini(export_count, 8)):
			var cd: Color = mm.get_instance_custom_data(p)
			if cd != Color(0.0, 0.0, 0.0, 1.0) and cd != Color(0.0, 0.0, 0.0, 0.0):
				gpu_nondefault = true
				break
		if gpu_nondefault:
			var out: Array = []
			out.resize(export_count * 4)
			for i: int in range(export_count):
				var cd: Color = mm.get_instance_custom_data(i)
				out[i * 4 + 0] = _r4(cd.r)
				out[i * 4 + 1] = _r4(cd.g)
				out[i * 4 + 2] = _r4(cd.b)
				out[i * 4 + 3] = _r4(cd.a)
			return {"has_custom_data": true, "source": "multimesh_gpu_buffer", "custom_data_4": out}

	# Tier C: Packed MultiMesh.buffer
	if mm.use_custom_data and buf_valid:
		var cust_off: int = 12 + (4 if mm.use_colors else 0)
		var out2: Array = []
		out2.resize(export_count * 4)
		for i: int in range(export_count):
			var bo: int = i * stride + cust_off
			out2[i * 4 + 0] = _r4(buf[bo + 0])
			out2[i * 4 + 1] = _r4(buf[bo + 1])
			out2[i * 4 + 2] = _r4(buf[bo + 2])
			out2[i * 4 + 3] = _r4(buf[bo + 3])
		return {"has_custom_data": true, "source": "multimesh_packed_buffer", "custom_data_4": out2}

	return {
		"has_custom_data": false,
		"source": "headless_dummy_unavailable" if mm.use_custom_data else "none",
		"custom_data_4": [],
	}


static func _parse_rgba4_array(raw: Variant, count: int, is_rgb3: bool) -> Array:
	var out: Array = []
	if count <= 0:
		return out
	if raw is PackedColorArray:
		var pca: PackedColorArray = raw as PackedColorArray
		if pca.size() >= count:
			out.resize(count * 4)
			for i: int in range(count):
				var c: Color = pca[i]
				out[i * 4 + 0] = _r4(c.r)
				out[i * 4 + 1] = _r4(c.g)
				out[i * 4 + 2] = _r4(c.b)
				out[i * 4 + 3] = _r4(c.a)
			return out
	elif raw is PackedFloat32Array:
		var pf: PackedFloat32Array = raw as PackedFloat32Array
		if is_rgb3 and pf.size() >= count * 3:
			out.resize(count * 4)
			for i: int in range(count):
				out[i * 4 + 0] = _r4(pf[i * 3 + 0])
				out[i * 4 + 1] = _r4(pf[i * 3 + 1])
				out[i * 4 + 2] = _r4(pf[i * 3 + 2])
				out[i * 4 + 3] = 1.0
			return out
		elif (not is_rgb3) and pf.size() >= count * 4:
			out.resize(count * 4)
			for i: int in range(count * 4):
				out[i] = _r4(pf[i])
			return out
	elif raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= count:
			var first_v: Variant = arr[0]
			if first_v is Color:
				out.resize(count * 4)
				for i: int in range(count):
					var c: Color = arr[i] as Color
					out[i * 4 + 0] = _r4(c.r)
					out[i * 4 + 1] = _r4(c.g)
					out[i * 4 + 2] = _r4(c.b)
					out[i * 4 + 3] = _r4(c.a)
				return out
			elif first_v is Vector4:
				out.resize(count * 4)
				for i: int in range(count):
					var v4: Vector4 = arr[i] as Vector4
					out[i * 4 + 0] = _r4(v4.x)
					out[i * 4 + 1] = _r4(v4.y)
					out[i * 4 + 2] = _r4(v4.z)
					out[i * 4 + 3] = _r4(v4.w)
				return out
			elif first_v is Array:
				out.resize(count * 4)
				for i: int in range(count):
					var sub: Array = arr[i] as Array
					out[i * 4 + 0] = _r4(float(sub[0])) if sub.size() > 0 else 0.0
					out[i * 4 + 1] = _r4(float(sub[1])) if sub.size() > 1 else 0.0
					out[i * 4 + 2] = _r4(float(sub[2])) if sub.size() > 2 else 0.0
					out[i * 4 + 3] = _r4(float(sub[3])) if sub.size() > 3 else 1.0
				return out
			elif is_rgb3 and arr.size() >= count * 3:
				out.resize(count * 4)
				for i: int in range(count):
					out[i * 4 + 0] = _r4(float(arr[i * 3 + 0]))
					out[i * 4 + 1] = _r4(float(arr[i * 3 + 1]))
					out[i * 4 + 2] = _r4(float(arr[i * 3 + 2]))
					out[i * 4 + 3] = 1.0
				return out
			elif (not is_rgb3) and arr.size() >= count * 4:
				out.resize(count * 4)
				for i: int in range(count * 4):
					out[i] = _r4(float(arr[i]))
				return out
	return out


static func _rgba4_to_rgb3(rgba4: Array, count: int) -> Array:
	var out: Array = []
	out.resize(count * 3)
	for i: int in range(count):
		out[i * 3 + 0] = rgba4[i * 4 + 0]
		out[i * 3 + 1] = rgba4[i * 4 + 1]
		out[i * 3 + 2] = rgba4[i * 4 + 2]
	return out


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

	var gid: String = make_geometry_instance_id("mesh", node_path)
	var mesh_class: String = mesh.get_class()
	var mat: Material = _pick_primary_material(mi, mesh)
	var shader_role: String = _classify_shader_role(mat, node_path, mesh)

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
		_record_material_stats(mat, mesh, shader_role)

		# If this primitive is a shader-driven volumetric waterfall curtain, ALSO expose it in dynamic_surfaces
		if shader_role == "seed_waterfall_volume":
			if not visible_in_tree:
				_record_visibility_exclusion(gid, mi.get_instance_id(), node_path, str(mi.name), "hidden_in_tree", "mesh_hidden")
			else:
				var wf_vis: String = _evaluate_visibility_for_bounds(mi, world_aabb)
				if wf_vis != "visible_in_frustum" and wf_vis != "visible_no_camera_cull":
					_record_visibility_exclusion(gid, mi.get_instance_id(), node_path, str(mi.name), wf_vis, "mesh_culled")
				else:
					_dynamic_surfaces.append(_build_dynamic_surface_record(mi, node_path, mesh, mat, shader_role, world_xform, world_aabb, in_slice, wf_vis))
		return

	# 2. Skip internal child meshes of an already-recorded hydrated .glb asset
	if bool(ctx["inside_hydrated_glb"]):
		_record_material_stats(mat, mesh, shader_role)
		return

	# 3. Record visible, in-frustum dynamic ArrayMesh / PlaneMesh surfaces
	if not visible_in_tree:
		_record_visibility_exclusion(gid, mi.get_instance_id(), node_path, str(mi.name), "hidden_in_tree", "mesh_hidden")
		return

	var vis_reason: String = _evaluate_visibility_for_bounds(mi, world_aabb)
	if vis_reason != "visible_in_frustum" and vis_reason != "visible_no_camera_cull":
		_record_visibility_exclusion(gid, mi.get_instance_id(), node_path, str(mi.name), vis_reason, "mesh_culled")
		return

	_record_material_stats(mat, mesh, shader_role)
	if mesh is ArrayMesh or mesh is PlaneMesh or not shader_role.begins_with("standard_pbr"):
		_dynamic_surfaces.append(_build_dynamic_surface_record(mi, node_path, mesh, mat, shader_role, world_xform, world_aabb, in_slice, vis_reason))


func _build_dynamic_surface_record(
	mi: MeshInstance3D,
	node_path: String,
	mesh: Mesh,
	mat: Material,
	shader_role: String,
	world_xform: Transform3D,
	world_aabb: AABB,
	in_slice: bool,
	visibility_reason: String = "visible_in_frustum"
) -> Dictionary:
	var surf_count: int = mesh.get_surface_count()
	var vert_count: int = 0
	var tri_count: int = 0
	var has_vcolor: bool = false
	var has_semantic_channels: bool = false
	var has_uv: bool = false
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
			if (sfmt & Mesh.ARRAY_FORMAT_TEX_UV) != 0:
				has_uv = true
			if ((sfmt & Mesh.ARRAY_FORMAT_CUSTOM0) != 0) and ((sfmt & Mesh.ARRAY_FORMAT_CUSTOM1) != 0):
				has_semantic_channels = true
	elif mesh is PrimitiveMesh:
		var pm: PrimitiveMesh = mesh as PrimitiveMesh
		var arrays: Array = pm.get_mesh_arrays()
		if arrays.size() > Mesh.ARRAY_VERTEX and arrays[Mesh.ARRAY_VERTEX] is PackedVector3Array:
			vert_count = (arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array).size()
		if arrays.size() > Mesh.ARRAY_TEX_UV and arrays[Mesh.ARRAY_TEX_UV] is PackedVector2Array and not (arrays[Mesh.ARRAY_TEX_UV] as PackedVector2Array).is_empty():
			has_uv = true
		if arrays.size() > Mesh.ARRAY_INDEX and arrays[Mesh.ARRAY_INDEX] is PackedInt32Array:
			tri_count = (arrays[Mesh.ARRAY_INDEX] as PackedInt32Array).size() / 3
		else:
			tri_count = vert_count / 3

	var mat_fid: Dictionary = _inspect_and_register_material(mat, mi, mesh, 0, node_path)
	var shader_path: String = str(mat_fid.get("shader_path", ""))
	var shader_params: Dictionary = mat_fid.get("shader_params", {}) as Dictionary
	var has_textures: bool = bool(mat_fid.get("has_textures", false))
	var is_translucent: bool = str(mat_fid.get("alpha_mode", "opaque")) == "blend"
	var mat_class: String = str(mat_fid.get("material_class", "None"))

	var domain: String = _infer_surface_domain(node_path, shader_role)
	var parent_n: Node = mi.get_parent()
	var relief_cat: String = str(mi.get_meta("relief_category", ""))
	if relief_cat.is_empty() and parent_n != null and parent_n.has_meta("relief_category"):
		relief_cat = str(parent_n.get_meta("relief_category", ""))
	var lod_idx: int = int(mi.get_meta("lod", mi.get_meta("lod_level", parent_n.get_meta("lod", 0) if parent_n != null else 0)))
	var node_rev: int = int(mi.get_meta("surface_revision", mi.get_meta("revision", parent_n.get_meta("revision", _active_surface_revision_int) if parent_n != null else _active_surface_revision_int)))

	var rec: Dictionary = {
		"geometry_instance_id": make_geometry_instance_id("mesh", node_path),
		"godot_instance_id": mi.get_instance_id(),
		"node_path": node_path,
		"node_name": str(mi.name),
		"mesh_class": mesh.get_class(),
		"shader_role": shader_role,
		"surface_domain": domain,
		"water_domain": str(mat_fid.get("water_domain", "")),
		"material_key": str(mat_fid.get("material_key", "")),
		"alpha_mode": str(mat_fid.get("alpha_mode", "opaque")),
		"alpha_cutoff": float(mat_fid.get("alpha_cutoff", 0.0)),
		"cast_shadow": bool(mat_fid.get("cast_shadow", true)),
		"cast_shadow_mode": str(mat_fid.get("cast_shadow_mode", "on")),
		"receive_shadow": bool(mat_fid.get("receive_shadow", true)),
		"double_sided": bool(mat_fid.get("double_sided", false)),
		"lod_index": lod_idx,
		"visibility_reason": visibility_reason,
		"surface_revision": node_rev,
		"shader_path": shader_path,
		"shader_params": shader_params,
		"material_class": mat_class,
		"has_uv": has_uv,
		"has_vertex_colors": has_vcolor,
		"has_semantic_channels": has_semantic_channels,
		"has_textures": has_textures,
		"is_translucent": is_translucent,
		"surface_count": surf_count,
		"vertex_count": vert_count,
		"triangle_count": tri_count,
		"geometry_content_hash": _compute_mesh_content_hash(mesh),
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

	var native_pose: Dictionary = {}
	if player_node != null and player_node.has_method("get_fp_viewmodel_snapshot"):
		var pose_v: Variant = player_node.call("get_fp_viewmodel_snapshot")
		if pose_v is Dictionary:
			native_pose = _sanitize_dict_for_json(pose_v as Dictionary)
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
		"native_pose": native_pose,
	}


# ============================================================================
# Live Freeport SeedHud + Dialogue/Panels + UI Compliance Audit
# ============================================================================

func _extract_light_state(root_node: Node) -> Dictionary:
	var omni_lights: Array[Dictionary] = []
	for node: Node in root_node.find_children("*", "OmniLight3D", true, false):
		var light: OmniLight3D = node as OmniLight3D
		var light_path: String = _compute_node_path_from_root(light, root_node)
		var fixture: Node = light.get_parent()
		var fixture_id: String = ""
		if fixture != null:
			fixture_id = str(fixture.get_meta("fixture_id", fixture.get_meta("entry_id", fixture.name)))
		omni_lights.append({
			"node_path": light_path,
			"fixture_id": str(light.get_meta("fixture_id", fixture_id)),
			"fixture_socket_id": str(light.get_meta("fixture_socket_id", "")),
			"position": _vec3_arr(_compute_node_world_xform(light, root_node).origin),
			"color": _color_rgb_arr(light.light_color),
			"energy": light.light_energy,
			"range": light.omni_range,
			"attenuation": light.omni_attenuation,
			"shadow_enabled": light.shadow_enabled,
			"negative": light.light_negative,
			"cull_mask": light.light_cull_mask,
			"visible": light.is_visible_in_tree(),
		})
	omni_lights.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return str(a["node_path"]) < str(b["node_path"]))
	var state: Dictionary = {"source": "live_omni_lights", "omni_lights": omni_lights}
	if root_node.has_method("get_fixture_lighting_status"):
		state["fixtures"] = _sanitize_dict_for_json(root_node.call("get_fixture_lighting_status") as Dictionary)
	return state


func _control_capture_rect(control: Control) -> Dictionary:
	var rect: Rect2 = control.get_global_rect()
	return {"x": rect.position.x, "y": rect.position.y, "width": rect.size.x, "height": rect.size.y}


func _extract_hud_snapshot(root_node: Node) -> Dictionary:
	var hud_node: Node = root_node.get_node_or_null("SeedHud")
	if hud_node == null:
		hud_node = _find_node_with_method(root_node, "get_hud_snapshot")

	var snap: Dictionary = {}
	if hud_node != null and hud_node.has_method("get_hud_snapshot"):
		var raw: Variant = hud_node.call("get_hud_snapshot")
		if raw is Dictionary:
			snap = _sanitize_dict_for_json(raw as Dictionary)
	if hud_node != null and hud_node.has_method("get_event_log_snapshot"):
		var dock: Dictionary = _sanitize_dict_for_json(hud_node.call("get_event_log_snapshot") as Dictionary)
		dock["expanded"] = bool(dock.get("open", false))
		var toggle: Control = _find_node_by_name(hud_node, "DiceLogToggleChip") as Control
		dock["visible"] = toggle != null and toggle.is_visible_in_tree()
		dock["screen_rect_px"] = dock.get("rect", {})
		var rows: Array[Dictionary] = []
		for raw_row: Variant in dock.get("visible_rows", []) as Array:
			if raw_row is Dictionary:
				var row: Dictionary = (raw_row as Dictionary).duplicate()
				row["text"] = row.get("message", "")
				rows.append(row)
		dock["rows"] = rows
		snap["event_dock"] = dock
		var reticle: Control = hud_node.get("_reticle_canvas") as Control
		if reticle != null:
			snap["crosshair_visible"] = reticle.is_visible_in_tree()
			snap["crosshair_screen_rect_px"] = _control_capture_rect(reticle)
		var prompt: Control = hud_node.get("_interact_panel") as Control
		if prompt != null:
			var hotbar_data: Dictionary = snap.get("hotbar", {}) as Dictionary
			var interaction_prompt: Dictionary = hotbar_data.get("interaction_prompt", {}) as Dictionary
			interaction_prompt["visible"] = prompt.is_visible_in_tree()
			interaction_prompt["screen_rect_px"] = _control_capture_rect(prompt)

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
# Unsupported Forward+ / Shader Features Manifest (WP-070-E Honesty Rule)
# ============================================================================

static func collect_unsupported_features(
	root_node: Node,
	effective_lighting: Dictionary,
	active_shaders: Dictionary = {},
	extra_flags: Dictionary = {}
) -> Array[Dictionary]:
	var exporter: SeedSceneSnapshotExporter = new()
	exporter._active_shader_paths = active_shaders.duplicate(true)
	exporter._has_fog_volume = bool(extra_flags.get("has_fog_volume", false))
	exporter._has_gpu_particles = bool(extra_flags.get("has_gpu_particles", false))
	exporter._has_mpm_fluid = bool(extra_flags.get("has_mpm_fluid", false))
	exporter._has_vertex_wind = bool(extra_flags.get("has_vertex_wind", false))
	exporter._has_backlight_sss = bool(extra_flags.get("has_backlight_sss", false))
	exporter._has_triplanar_terrain = bool(extra_flags.get("has_triplanar_terrain", false))
	exporter._has_aerial_compositor = bool(extra_flags.get("has_aerial_compositor", false))
	exporter._has_planar_water_reflection = bool(extra_flags.get("has_planar_water_reflection", false))
	return exporter._build_unsupported_features(root_node, effective_lighting, effective_lighting)


func _build_unsupported_features(
	root_node: Node,
	effective_lighting: Dictionary,
	lighting_data: Dictionary
) -> Array[Dictionary]:
	var features: Array[Dictionary] = []
	var world_env: WorldEnvironment = _find_node_of_class(root_node, "WorldEnvironment") as WorldEnvironment
	var env: Environment = world_env.environment if (world_env != null and world_env.environment != null) else null

	var ssil_on: bool = bool(effective_lighting.get("ssil_enabled", env.ssil_enabled if env != null else false))
	var sdfgi_on: bool = bool(effective_lighting.get("sdfgi_enabled", env.sdfgi_enabled if env != null else false))
	var ssao_on: bool = bool(effective_lighting.get("ssao_enabled", env.ssao_enabled if env != null else false))
	var ssr_on: bool = bool(effective_lighting.get("ssr_enabled", env.ssr_enabled if env != null else false))
	var vol_fog_on: bool = bool(effective_lighting.get("volumetric_fog_enabled", env.volumetric_fog_enabled if env != null else false))
	var glow_on: bool = bool(effective_lighting.get("glow_enabled", env.glow_enabled if env != null else false))
	var agx_on: bool = str(effective_lighting.get("tonemap_mode_name", "")) == "AGX"

	if ssil_on:
		features.append({
			"feature_id": "forward_plus_ssil",
			"effect_id": "forward_plus_ssil",
			"category": "global_illumination",
			"godot_feature": "Environment.ssil_enabled (Forward+ Screen-Space Indirect Lighting)",
			"proxy_status": "unsupported_in_webgl2_replay",
			"detail": "Hardware Forward+ SSIL color-bleed bounce cannot be reproduced in WebGL2 proof replay.",
		})

	if sdfgi_on:
		features.append({
			"feature_id": "forward_plus_sdfgi",
			"effect_id": "forward_plus_sdfgi",
			"category": "global_illumination",
			"godot_feature": "Environment.sdfgi_enabled (Forward+ Signed Distance Field GI)",
			"proxy_status": "unsupported_in_webgl2_replay",
			"detail": "Cascaded SDFGI indirect bounce and specular probes run only in native Forward+ Metal/Vulkan/D3D12.",
		})

	if ssao_on:
		features.append({
			"feature_id": "forward_plus_ssao",
			"effect_id": "forward_plus_ssao",
			"category": "ambient_occlusion",
			"godot_feature": "Environment.ssao_enabled (Forward+)",
			"proxy_status": "approximated_depth_ao",
			"detail": "Native Forward+ SSAO kernel and AO light-affect differ from WebGL2 proof depth-AO approximation.",
		})

	if ssr_on:
		features.append({
			"feature_id": "forward_plus_ssr",
			"effect_id": "forward_plus_ssr",
			"category": "reflections",
			"godot_feature": "Environment.ssr_enabled (Forward+ Screen-Space Reflections)",
			"proxy_status": "unsupported_in_webgl2_replay",
			"detail": "Screen-space glossy reflections are not reproduced by WebGL2 proof replay.",
		})

	if vol_fog_on or bool(lighting_data.get("fog_enabled", false)) or _has_fog_volume:
		features.append({
			"feature_id": "forward_plus_volumetric_fog",
			"effect_id": "forward_plus_volumetric_fog_froxels",
			"category": "atmosphere",
			"godot_feature": "Environment.volumetric_fog_enabled / FogVolume",
			"proxy_status": "approximated_analytic_distance_height_fog",
			"detail": "3D froxel volumetric fog, god-rays, and localized FogVolume density fields are approximated analytically in WebGL2.",
		})

	if _has_aerial_compositor or bool(effective_lighting.get("single_pass_compositor_active", false)):
		features.append({
			"feature_id": "forward_plus_compositor_aerial",
			"effect_id": "forward_plus_compositor_aerial",
			"category": "atmosphere",
			"godot_feature": "SeedAerialCompositor (Forward+ CompositorEffect linear HDR scattering)",
			"proxy_status": "approximated_analytic_aerial",
			"detail": "RenderingDevice post-lighting CompositorEffect Beer-Lambert + Mie pass requires native Forward+.",
		})

	if _has_vertex_wind or _active_shader_paths.has("seed_flora_sprig_wind"):
		features.append({
			"feature_id": "custom_vertex_wind_sway",
			"effect_id": "custom_vertex_wind_sway",
			"category": "shader_vertex",
			"godot_feature": "seed_flora_sprig_wind.gdshader (INSTANCE_CUSTOM dome-normal tilt + vertex wind sway)",
			"proxy_status": "unsupported_in_webgl2_replay",
			"detail": "Per-instance dome tilt, sprig arch droop, and time-varying vertex wind flutter are not executed in static WebGL2 replay.",
		})

	if _has_backlight_sss or _active_shader_paths.has("seed_flora_sprig_wind"):
		features.append({
			"feature_id": "shader_backlit_subsurface_scattering",
			"effect_id": "shader_backlit_subsurface_scattering",
			"category": "shader_fragment",
			"godot_feature": "Spatial shader BACKLIGHT translucent subsurface scattering",
			"proxy_status": "unsupported_in_webgl2_replay",
			"detail": "Godot Forward+ BACKLIGHT leaf translucency is not replicated by Three.js MeshStandardMaterial.",
		})

	if _has_triplanar_terrain or _active_shader_paths.has("seed_terrain_triplanar_pbr"):
		features.append({
			"feature_id": "shader_triplanar_terrain_pbr",
			"effect_id": "shader_triplanar_terrain_pbr",
			"category": "shader_fragment",
			"godot_feature": "seed_terrain_triplanar_pbr.gdshader (CUSTOM0/CUSTOM1 geological strata + triplanar PBR)",
			"proxy_status": "approximated_webgl2_terrain_shader",
			"detail": "Native Forward+ triplanar terrain PBR and normal perturbation are approximated by a separate WebGL2 diagnostic shader.",
		})

	if _active_shader_paths.has("seed_clouds") or root_node.get_node_or_null("AtmosphereController") != null:
		features.append({
			"feature_id": "volumetric_cloud_raymarching",
			"effect_id": "volumetric_cloud_raymarching",
			"category": "atmosphere",
			"godot_feature": "seed_clouds.gdshader sky raymarching",
			"proxy_status": "approximated_procedural_sky_dome",
			"detail": "Raymarched volumetric cloud deck with temporal reprojection is approximated by a procedural sky gradient in WebGL2.",
		})

	if _has_mpm_fluid or root_node.get_node_or_null("HydroMillAnchor/FluidMPMController") != null:
		features.append({
			"feature_id": "rd_compute_mls_mpm_fluid_compositing",
			"effect_id": "rd_compute_mls_mpm_fluid_compositing",
			"category": "compute_fluid",
			"godot_feature": "RenderingDevice MLS-MPM compute + bilateral depth splat CompositorEffect",
			"proxy_status": "omitted_compute_splat_surface_proxy_only",
			"detail": "Vulkan/Metal RenderingDevice MLS-MPM particle depth-splat compositing runs only in native Forward+ desktop.",
		})

	if _active_shader_paths.has("seed_water_surface") or _active_shader_paths.has("seed_waterfall_volume") or _has_planar_water_reflection:
		features.append({
			"feature_id": "screen_space_water_refraction_and_caustics",
			"effect_id": "screen_space_water_refraction_and_caustics",
			"category": "water_shader",
			"godot_feature": "seed_water_surface.gdshader / seed_waterfall_volume.gdshader depth & screen refraction",
			"proxy_status": "approximated_webgl2_water_shader",
			"detail": "Godot depth-texture absorption, screen-space refraction, bathymetry, and compute caustics are approximated in WebGL2.",
		})

	if bool(effective_lighting.get("sun_shadow_enabled", lighting_data.get("sun_shadow_enabled", false))):
		features.append({
			"feature_id": "godot_cascaded_shadow_maps_pcf",
			"effect_id": "godot_cascaded_shadow_maps_pcf",
			"category": "shadows",
			"godot_feature": "DirectionalLight3D PSSM cascades + PCF soft shadows (Forward+)",
			"proxy_status": "approximated_webgl2_csm",
			"detail": "Godot 4-split PSSM cascades, bias curve, and contact shadows differ from WebGL2 proof CSM.",
		})

	if _has_gpu_particles:
		features.append({
			"feature_id": "gpu_compute_soft_particles",
			"effect_id": "gpu_compute_soft_particles",
			"category": "particles",
			"godot_feature": "GPUParticles3D (seed_particles.gdshader / seed_soft_particle.gdshader)",
			"proxy_status": "omitted_or_billboard_proxy",
			"detail": "GPU-simulated precipitation, mist, and spark particle systems are not executed frame-by-frame in static WebGL2 replay.",
		})

	if glow_on:
		features.append({
			"feature_id": "forward_plus_hdr_bloom_tonemap",
			"effect_id": "forward_plus_hdr_bloom_tonemap",
			"category": "post_process",
			"godot_feature": "Environment.glow_enabled + Forward+ multi-mip HDR bloom",
			"proxy_status": "approximated_tonemap_no_multi_mip_bloom",
			"detail": "Multi-mip HDR bloom is not matched 1:1 in WebGL2 diagnostic replay.",
		})

	if agx_on:
		features.append({
			"feature_id": "forward_plus_agx_tonemap",
			"effect_id": "forward_plus_agx_tonemap",
			"category": "post_process",
			"godot_feature": "Environment.TONE_MAPPER_AGX + color adjustments",
			"proxy_status": "approximated_webgl2_tonemap",
			"detail": "Godot native AgX LUT and post-adjustments may diverge slightly from WebGL2 proof tonemap curves.",
		})

	features.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("feature_id", "")) < str(b.get("feature_id", ""))
	)
	return features


func _build_unsupported_effects_compat(unsupported_features: Array[Dictionary]) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for f: Dictionary in unsupported_features:
		out.append(f.duplicate(true))
	return out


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


func _inspect_subtree_material_fidelity(root_n: Node3D, root_path: String) -> Dictionary:
	var has_voxel_atlas: bool = false
	var has_eye_cornea: bool = false
	var has_textured: bool = false
	var has_vcolor: bool = false
	var has_child_meshes: bool = false
	var any_cast_shadow: bool = false
	var first_cast_mode: String = "on"
	var any_receive_shadow: bool = false
	var alpha_mode: String = "opaque"
	var alpha_cutoff: float = 0.0
	var primary_mat_key: String = ""

	var stack: Array[Node] = [root_n]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Node3D and cur != root_n and not (cur as Node3D).visible:
			continue
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.mesh != null:
				has_child_meshes = true
				var mat: Material = _pick_primary_material(mi, mi.mesh)
				var mf: Dictionary = _inspect_and_register_material(mat, mi, mi.mesh, 0, root_path + "/" + str(mi.name))
				if primary_mat_key.is_empty():
					primary_mat_key = str(mf["material_key"])
					first_cast_mode = str(mf["cast_shadow_mode"])
					alpha_mode = str(mf["alpha_mode"])
					alpha_cutoff = float(mf["alpha_cutoff"])
				if bool(mf["cast_shadow"]):
					any_cast_shadow = true
					first_cast_mode = str(mf["cast_shadow_mode"])
				if bool(mf["receive_shadow"]):
					any_receive_shadow = true
				if str(mf["alpha_mode"]) == "scissor" and alpha_mode == "opaque":
					alpha_mode = "scissor"
					alpha_cutoff = float(mf["alpha_cutoff"])
				elif str(mf["alpha_mode"]) == "blend" and alpha_mode == "opaque":
					alpha_mode = "blend"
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

	var mat_hint: String = "standard_pbr"
	if has_voxel_atlas and has_eye_cornea:
		mat_hint = "voxel_atlas_with_eye_cornea"
	elif has_voxel_atlas:
		mat_hint = "voxel_atlas"
	elif has_textured:
		mat_hint = "standard_pbr_textured"
	elif has_vcolor:
		mat_hint = "standard_pbr_vertex_color"

	if not has_child_meshes:
		any_cast_shadow = true
		any_receive_shadow = true
		first_cast_mode = "on"
	if primary_mat_key.is_empty():
		primary_mat_key = "glb::%s::%s" % [mat_hint, alpha_mode]
		if not _material_manifest.has(primary_mat_key):
			_material_manifest[primary_mat_key] = {
				"material_key": primary_mat_key,
				"kind": "gltf_embedded",
				"material_source": "glb_primitive_materials",
			}

	return {
		"material_hint": mat_hint,
		"material_key": primary_mat_key,
		"alpha_mode": alpha_mode,
		"alpha_cutoff": alpha_cutoff,
		"cast_shadow": any_cast_shadow,
		"cast_shadow_mode": first_cast_mode if any_cast_shadow else "off",
		"receive_shadow": any_receive_shadow,
		"has_child_meshes": has_child_meshes,
	}


## Authoritative material & shadow fidelity inspector (preserves exact Godot cast_shadow,
## receive_shadow, alpha_mode ["opaque"|"scissor"|"blend"], alpha_cutoff, and material_key).
static func inspect_material_fidelity(
	mat: Material,
	geo: GeometryInstance3D = null,
	mesh: Mesh = null,
	surface_idx: int = 0,
	node_path: String = ""
) -> Dictionary:
	var eff_mat: Material = mat
	if eff_mat == null and geo != null:
		if geo.material_override != null:
			eff_mat = geo.material_override
		elif geo is MeshInstance3D and mesh != null and surface_idx < mesh.get_surface_count():
			eff_mat = (geo as MeshInstance3D).get_surface_override_material(surface_idx)
	if eff_mat == null and mesh != null and surface_idx < mesh.get_surface_count():
		eff_mat = mesh.surface_get_material(surface_idx)

	var cast_enum: int = int(geo.cast_shadow) if geo != null else int(GeometryInstance3D.SHADOW_CASTING_SETTING_ON)
	var cast_shadow: bool = (cast_enum != int(GeometryInstance3D.SHADOW_CASTING_SETTING_OFF))
	var cast_mode: String = shadow_mode_name(cast_enum)
	var receive_shadow: bool = true
	var alpha_mode: String = "opaque"
	var alpha_cutoff: float = 0.0
	var double_sided: bool = false
	var has_textures: bool = false
	var albedo_tex_path: String = ""
	var albedo_tex_dims: Array[int] = []
	var albedo_tex_png_b64: String = ""
	var ground_cover_atlas_columns: float = 1.0
	var ground_cover_atlas_offset: float = 0.0
	var shader_path: String = ""
	var shader_params: Dictionary = {}
	var mat_class: String = eff_mat.get_class() if eff_mat != null else "DefaultMaterial"
	var uses_vertex_wind: bool = false
	var uses_backlight_sss: bool = false
	var uses_instance_custom: bool = false
	var uses_triplanar: bool = false
	var uses_planar_reflection: bool = false
	var albedo_col: Array[float] = [0.68, 0.66, 0.62, 1.0]
	var roughness_val: float = 0.82
	var metallic_val: float = 0.04
	var vcol_as_albedo: bool = false
	var emission_color: Array[float] = [0.0, 0.0, 0.0]
	var emission_energy: float = 0.0

	var helper := SeedSceneSnapshotExporter.new()
	var shader_role: String = helper._classify_shader_role(eff_mat, node_path, mesh)
	var water_domain: String = _infer_water_domain_static(node_path, shader_role, geo)

	if eff_mat is ShaderMaterial:
		var sm: ShaderMaterial = eff_mat as ShaderMaterial
		if sm.shader != null:
			shader_path = sm.shader.resource_path
			var scode: String = sm.shader.code
			if shader_role == "seed_flora_sprig_wind":
				var atlas_columns: Variant = sm.get_shader_parameter("ground_cover_atlas_columns")
				var atlas_offset: Variant = sm.get_shader_parameter("ground_cover_atlas_offset")
				if atlas_columns is float:
					ground_cover_atlas_columns = float(atlas_columns)
				if atlas_offset is float:
					ground_cover_atlas_offset = float(atlas_offset)
			var max_cutout_texture_extent: int = 128 if ground_cover_atlas_columns > 1.0 else 64
			var scode_low: String = scode.to_lower()
			var rmode_line: String = _extract_render_mode_clause(scode_low)
			if rmode_line.contains("cull_disabled"):
				double_sided = true
			if rmode_line.contains("shadows_disabled") or rmode_line.contains("unshaded"):
				receive_shadow = false
			if scode.contains("ALPHA_SCISSOR_THRESHOLD"):
				alpha_mode = "scissor"
				alpha_cutoff = _resolve_shader_alpha_cutoff(sm, scode)
			elif scode.contains("ALPHA ") or scode.contains("ALPHA=") or shader_role in ["seed_water_surface", "seed_waterfall_volume", "seed_glass", "seed_mist", "distance_haze", "voxel_atlas_translucent"]:
				alpha_mode = "blend"
				alpha_cutoff = 0.0

			if scode_low.contains("wind_gust_strength") or scode_low.contains("flutter_amplitude") or scode_low.contains("world_wind_vector"):
				uses_vertex_wind = true
			if scode.contains("BACKLIGHT"):
				uses_backlight_sss = true
			if scode.contains("INSTANCE_CUSTOM"):
				uses_instance_custom = true
			if shader_role == "seed_terrain_triplanar_pbr" or scode_low.contains("triplanar"):
				uses_triplanar = true
			if scode_low.contains("reflection_tex") or scode_low.contains("has_planar_reflection_tex"):
				uses_planar_reflection = true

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
						var tex: Texture = uval as Texture
						if albedo_tex_path.is_empty() and (uname.contains("albedo") or uname.contains("tex")):
							albedo_tex_path = tex.resource_path
						if alpha_mode == "scissor" and albedo_tex_png_b64.is_empty() and tex is Texture2D and (uname.contains("albedo") or uname.contains("tex")):
							var t_info: Dictionary = _encode_small_procedural_texture_png(tex as Texture2D, max_cutout_texture_extent)
							if not t_info.is_empty():
								albedo_tex_dims = t_info["dims"] as Array[int]
								albedo_tex_png_b64 = str(t_info["png_base64"])
					shader_params[uname] = _json_safe_variant(uval)
			# Fallback for Dummy/headless Shader uniform list when shader uniforms are queried directly
			if alpha_mode == "scissor" and albedo_tex_png_b64.is_empty():
				for fallback_tex_u: String in ["albedo_tex", "albedo_texture", "texture_albedo", "cutout_tex"]:
					var ft_v: Variant = sm.get_shader_parameter(fallback_tex_u)
					if ft_v is Texture2D:
						has_textures = true
						if albedo_tex_path.is_empty():
							albedo_tex_path = (ft_v as Texture2D).resource_path
						var ft_info: Dictionary = _encode_small_procedural_texture_png(ft_v as Texture2D, max_cutout_texture_extent)
						if not ft_info.is_empty():
							albedo_tex_dims = ft_info["dims"] as Array[int]
							albedo_tex_png_b64 = str(ft_info["png_base64"])
							break
			if sm.get_shader_parameter("roughness_base") is float:
				roughness_val = float(sm.get_shader_parameter("roughness_base"))
	elif eff_mat is BaseMaterial3D:
		var bm: BaseMaterial3D = eff_mat as BaseMaterial3D
		albedo_col = _color_rgba_arr(bm.albedo_color)
		roughness_val = _r4(bm.roughness)
		metallic_val = _r4(bm.metallic)
		if bm.emission_enabled:
			emission_color = _color_rgb_arr(bm.emission)
			emission_energy = bm.emission_energy_multiplier
		vcol_as_albedo = bm.vertex_color_use_as_albedo
		double_sided = (bm.cull_mode == BaseMaterial3D.CULL_DISABLED)
		receive_shadow = (not bm.disable_receive_shadows) and (bm.shading_mode != BaseMaterial3D.SHADING_MODE_UNSHADED)
		has_textures = (bm.albedo_texture != null or bm.normal_texture != null or bm.roughness_texture != null)
		if bm.albedo_texture != null:
			albedo_tex_path = bm.albedo_texture.resource_path
		match bm.transparency:
			BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR:
				alpha_mode = "scissor"
				alpha_cutoff = _r4(bm.alpha_scissor_threshold)
			BaseMaterial3D.TRANSPARENCY_ALPHA_HASH:
				alpha_mode = "scissor"
				alpha_cutoff = 0.5
			BaseMaterial3D.TRANSPARENCY_ALPHA, BaseMaterial3D.TRANSPARENCY_ALPHA_DEPTH_PRE_PASS:
				alpha_mode = "blend"
				alpha_cutoff = 0.0
			_:
				alpha_mode = "opaque"
				alpha_cutoff = 0.0
		if alpha_mode == "scissor" and bm.albedo_texture is Texture2D and albedo_tex_path.is_empty():
			var t_info2: Dictionary = _encode_small_procedural_texture_png(bm.albedo_texture as Texture2D)
			if not t_info2.is_empty():
				albedo_tex_dims = t_info2["dims"] as Array[int]
				albedo_tex_png_b64 = str(t_info2["png_base64"])
		shader_params["albedo_color"] = albedo_col
		shader_params["roughness"] = roughness_val
		shader_params["metallic"] = metallic_val
		shader_params["vertex_color_use_as_albedo"] = vcol_as_albedo

	var key_sig_parts: Dictionary = {
		"mat_class": mat_class,
		"shader_role": shader_role,
		"shader_path": shader_path,
		"alpha_mode": alpha_mode,
		"alpha_cutoff": _r4(alpha_cutoff),
		"receive_shadow": receive_shadow,
		"double_sided": double_sided,
		"water_domain": water_domain,
		"albedo_tex_path": albedo_tex_path,
		"has_proc_mask": not albedo_tex_png_b64.is_empty(),
		"albedo_col": albedo_col if eff_mat is BaseMaterial3D else [],
		"roughness": _r4(roughness_val),
		"metallic": _r4(metallic_val),
		"emission_color": emission_color,
		"emission_energy": _r4(emission_energy),
		"vertex_color_use_as_albedo": vcol_as_albedo,
	}
	if ground_cover_atlas_columns > 1.0:
		key_sig_parts["ground_cover_atlas_columns"] = ground_cover_atlas_columns
		key_sig_parts["ground_cover_atlas_offset"] = ground_cover_atlas_offset
	var short_hash: String = _sha256_canonical(key_sig_parts).substr(0, 10)
	var domain_suffix: String = ("::" + water_domain) if not water_domain.is_empty() else ""
	var cut_suffix: String = (":%.2f" % alpha_cutoff) if alpha_mode == "scissor" else ""
	var mat_key: String = "%s%s::%s%s::%s" % [shader_role, domain_suffix, alpha_mode, cut_suffix, short_hash]

	return {
		"material_key": mat_key,
		"material_class": mat_class,
		"shader_role": shader_role,
		"shader_path": shader_path,
		"water_domain": water_domain,
		"alpha_mode": alpha_mode,
		"alpha_cutoff": _r4(alpha_cutoff),
		"cast_shadow": cast_shadow,
		"cast_shadow_mode": cast_mode,
		"cast_shadow_enum": cast_enum,
		"receive_shadow": receive_shadow,
		"double_sided": double_sided,
		"has_textures": has_textures,
		"albedo_texture_path": albedo_tex_path,
		"albedo_texture_dims": albedo_tex_dims,
		"albedo_texture_png_base64": albedo_tex_png_b64,
		"ground_cover_atlas_columns": ground_cover_atlas_columns,
		"ground_cover_atlas_offset": ground_cover_atlas_offset,
		"albedo_color": albedo_col,
		"roughness": _r4(roughness_val),
		"metallic": _r4(metallic_val),
		"emission_color": emission_color,
		"emission_energy": _r4(emission_energy),
		"vertex_color_use_as_albedo": vcol_as_albedo,
		"uses_vertex_wind": uses_vertex_wind,
		"uses_backlight_sss": uses_backlight_sss,
		"uses_instance_custom": uses_instance_custom,
		"uses_triplanar": uses_triplanar,
		"uses_planar_reflection": uses_planar_reflection,
		"shader_params": shader_params,
	}


func _inspect_and_register_material(
	mat: Material,
	geo: GeometryInstance3D,
	mesh: Mesh,
	surface_idx: int,
	node_path: String
) -> Dictionary:
	var fid: Dictionary = inspect_material_fidelity(mat, geo, mesh, surface_idx, node_path)
	if bool(fid.get("uses_vertex_wind", false)):
		_has_vertex_wind = true
	if bool(fid.get("uses_backlight_sss", false)):
		_has_backlight_sss = true
	if bool(fid.get("uses_triplanar", false)):
		_has_triplanar_terrain = true
	if bool(fid.get("uses_planar_reflection", false)):
		_has_planar_water_reflection = true
	if str(fid.get("material_class", "")) == "ShaderMaterial":
		_custom_shader_count += 1
	var mk: String = str(fid["material_key"])
	if not _material_manifest.has(mk):
		var role: String = str(fid["shader_role"])
		var domain: String = str(fid["water_domain"])
		var kind: String = "standard"
		match role:
			"seed_terrain_triplanar_pbr":
				kind = "terrain_v5"
			"seed_horizon_aerial", "seed_distant_relief":
				kind = "horizon_v5"
			"capital_cobble_relief":
				kind = "cobble"
			"seed_flora_sprig_wind":
				kind = "foliage_card"
			"seed_water_surface":
				kind = "water"
			"seed_waterfall_volume":
				kind = "waterfall"
		var m_entry: Dictionary = {
			"material_key": mk,
			"kind": kind,
			"domain": domain if not domain.is_empty() else role,
			"material_class": str(fid["material_class"]),
			"shader_role": role,
			"shader_path": str(fid["shader_path"]),
			"water_domain": domain,
			"alpha_mode": str(fid["alpha_mode"]),
			"alpha_cutoff": float(fid["alpha_cutoff"]),
			"receive_shadow": bool(fid["receive_shadow"]),
			"double_sided": bool(fid["double_sided"]),
			"has_textures": bool(fid["has_textures"]),
			"albedo_texture_path": str(fid["albedo_texture_path"]),
			"albedo_color": fid["albedo_color"],
			"roughness": float(fid["roughness"]),
			"metallic": float(fid["metallic"]),
			"emission_color": fid["emission_color"],
			"emission_energy": fid["emission_energy"],
			"params": {
				"color": fid["albedo_color"],
				"roughness": fid["roughness"],
				"metalness": fid["metallic"],
				"useVertexColors": fid["vertex_color_use_as_albedo"],
			},
			"uses_vertex_wind": bool(fid["uses_vertex_wind"]),
			"uses_backlight_sss": bool(fid["uses_backlight_sss"]),
			"uses_instance_custom": bool(fid["uses_instance_custom"]),
		}
		if not (fid["albedo_texture_dims"] as Array).is_empty():
			m_entry["albedo_texture_dims"] = fid["albedo_texture_dims"]
		if not str(fid["albedo_texture_png_base64"]).is_empty():
			m_entry["albedo_texture_png_base64"] = str(fid["albedo_texture_png_base64"])
			if float(fid["ground_cover_atlas_columns"]) > 1.0:
				m_entry["ground_cover_atlas_columns"] = fid["ground_cover_atlas_columns"]
				m_entry["ground_cover_atlas_offset"] = fid["ground_cover_atlas_offset"]
		_material_manifest[mk] = m_entry
	return fid


func _export_material_manifest() -> Dictionary:
	var materials: Dictionary = _material_manifest.duplicate(true)
	# Older headless tooling still looks up entries directly on the manifest.
	var manifest: Dictionary = materials.duplicate()
	manifest["schema"] = MATERIAL_MANIFEST_SCHEMA_VERSION
	manifest["schema_version"] = SCHEMA_MAJOR_VERSION
	manifest["materials"] = materials
	return manifest


static func _extract_render_mode_clause(code_lower: String) -> String:
	var idx: int = code_lower.find("render_mode")
	if idx < 0:
		return ""
	var semi: int = code_lower.find(";", idx)
	if semi < 0:
		return code_lower.substr(idx, mini(160, code_lower.length() - idx))
	return code_lower.substr(idx, semi - idx)


static func _resolve_shader_alpha_cutoff(sm: ShaderMaterial, scode: String) -> float:
	for uname: String in ["alpha_scissor", "alpha_scissor_threshold", "alpha_cutoff", "cutout_threshold"]:
		var val: Variant = sm.get_shader_parameter(uname)
		if val is float or val is int:
			return _r4(clampf(float(val), 0.0, 1.0))
	for uname2: String in ["alpha_scissor", "alpha_scissor_threshold", "alpha_cutoff", "cutout_threshold"]:
		var parsed: float = _parse_shader_float_default(scode, uname2)
		if parsed >= 0.0:
			return _r4(clampf(parsed, 0.0, 1.0))
	return 0.5


static func _parse_shader_float_default(scode: String, uniform_name: String) -> float:
	var needle: String = "uniform float " + uniform_name
	var idx: int = scode.find(needle)
	if idx < 0:
		return -1.0
	var eq_pos: int = scode.find("=", idx)
	var semi_pos: int = scode.find(";", idx)
	if eq_pos < 0 or semi_pos < 0 or eq_pos > semi_pos:
		return -1.0
	var num_str: String = scode.substr(eq_pos + 1, semi_pos - eq_pos - 1).strip_edges()
	if num_str.is_valid_float():
		return float(num_str)
	return -1.0


static func _encode_small_procedural_texture_png(tex: Texture2D, max_extent: int = 64) -> Dictionary:
	if tex == null:
		return {}
	var img: Image = tex.get_image()
	if img == null or img.is_empty():
		return {}
	var w: int = img.get_width()
	var h: int = img.get_height()
	if w <= 0 or h <= 0 or w > max_extent or h > max_extent:
		return {}
	var png_buf: PackedByteArray = img.save_png_to_buffer()
	if png_buf.is_empty():
		return {}
	var dims: Array[int] = [w, h]
	return {
		"dims": dims,
		"png_base64": Marshalls.raw_to_base64(png_buf),
	}


static func _infer_water_domain_static(node_path: String, shader_role: String, geo: GeometryInstance3D) -> String:
	if geo != null and geo.has_meta("water_domain"):
		var wd: String = str(geo.get_meta("water_domain", "")).strip_edges().to_lower()
		if not wd.is_empty():
			return wd
	var p: String = node_path.to_lower()
	if shader_role == "seed_waterfall_volume" or p.contains("waterfall"):
		return "waterfall"
	if shader_role != "seed_water_surface" and not p.contains("water"):
		return ""
	if p.contains("waterwheel") or p.contains("paddlewheel"):
		return ""
	if p.contains("outersea") or p.contains("ocean") or p.contains("horizonbaywater"):
		return "ocean_horizon"
	if p.contains("harbor") or p.contains("bay"):
		return "harbor_bay"
	if p.contains("canal") or p.contains("flume") or p.contains("sluice"):
		return "canal_flume"
	if p.contains("river") or p.contains("stream"):
		return "river"
	if p.contains("trough") or p.contains("basin") or p.contains("fountain") or p.contains("well"):
		return "basin_trough"
	if p.contains("bucket"):
		return "bucket_water"
	return "water_surface"


static func _mesh_has_uv(mesh: Mesh) -> bool:
	if mesh == null:
		return false
	if mesh is ArrayMesh:
		var am: ArrayMesh = mesh as ArrayMesh
		for si: int in range(am.get_surface_count()):
			if (am.surface_get_format(si) & Mesh.ARRAY_FORMAT_TEX_UV) != 0:
				return true
		return false
	if mesh is PrimitiveMesh:
		var arrs: Array = (mesh as PrimitiveMesh).get_mesh_arrays()
		return arrs.size() > Mesh.ARRAY_TEX_UV and arrs[Mesh.ARRAY_TEX_UV] is PackedVector2Array and not (arrs[Mesh.ARRAY_TEX_UV] as PackedVector2Array).is_empty()
	return false


static func _compute_mesh_content_hash(mesh: Mesh) -> String:
	if mesh == null:
		return ""
	var hc := HashingContext.new()
	hc.start(HashingContext.HASH_SHA256)
	hc.update(mesh.get_class().to_utf8_buffer())
	var sc: int = mesh.get_surface_count()
	hc.update(str(sc).to_utf8_buffer())
	for si: int in range(sc):
		var arrs: Array = mesh.surface_get_arrays(si)
		if arrs.size() > Mesh.ARRAY_VERTEX and arrs[Mesh.ARRAY_VERTEX] is PackedVector3Array:
			hc.update((arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array).to_byte_array())
		if arrs.size() > Mesh.ARRAY_NORMAL and arrs[Mesh.ARRAY_NORMAL] is PackedVector3Array:
			hc.update((arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array).to_byte_array())
		if arrs.size() > Mesh.ARRAY_TEX_UV and arrs[Mesh.ARRAY_TEX_UV] is PackedVector2Array:
			hc.update((arrs[Mesh.ARRAY_TEX_UV] as PackedVector2Array).to_byte_array())
		if arrs.size() > Mesh.ARRAY_INDEX and arrs[Mesh.ARRAY_INDEX] is PackedInt32Array:
			hc.update((arrs[Mesh.ARRAY_INDEX] as PackedInt32Array).to_byte_array())
	return hc.finish().hex_encode()


static func _hash_surface_from_bin(sf: Dictionary, bin_bytes: PackedByteArray) -> String:
	var hc := HashingContext.new()
	hc.start(HashingContext.HASH_SHA256)
	for attr_k: String in ["pos", "nrm", "uv", "col", "idx"]:
		var ref_v: Variant = sf.get(attr_k, null)
		if ref_v is Dictionary:
			var rd: Dictionary = ref_v as Dictionary
			var off: int = int(rd.get("off", -1))
			var cnt: int = int(rd.get("count", 0))
			var byte_len: int = cnt * 4
			if off >= 0 and cnt > 0 and off + byte_len <= bin_bytes.size():
				hc.update(attr_k.to_utf8_buffer())
				hc.update(bin_bytes.slice(off, off + byte_len))
	return hc.finish().hex_encode()


static func _hash_multimesh_bin_instances(mm_rec: Dictionary, bin_bytes: PackedByteArray) -> String:
	var x_ref: Dictionary = mm_rec.get("xforms", {}) as Dictionary
	var x_off: int = int(x_ref.get("off", -1))
	var x_cnt: int = int(x_ref.get("count", 0))
	var icnt: int = x_cnt / 12
	if x_off < 0 or icnt <= 0 or x_off + x_cnt * 4 > bin_bytes.size():
		return ""
	var xfs: PackedFloat32Array = bin_bytes.slice(x_off, x_off + x_cnt * 4).to_float32_array()
	var cols4 := PackedFloat32Array()
	var ic_d: Dictionary = mm_rec.get("instance_custom", {}) as Dictionary
	var c4_ref: Dictionary = ic_d.get("colors_rgba_ref", {}) as Dictionary
	if int(c4_ref.get("off", -1)) >= 0 and int(c4_ref.get("count", 0)) == icnt * 4:
		var co: int = int(c4_ref["off"])
		if co + icnt * 16 <= bin_bytes.size():
			cols4 = bin_bytes.slice(co, co + icnt * 16).to_float32_array()
	var cust4 := PackedFloat32Array()
	var cd_ref: Dictionary = ic_d.get("bin_ref", {}) as Dictionary
	if int(cd_ref.get("off", -1)) >= 0 and int(cd_ref.get("count", 0)) == icnt * 4:
		var cdo: int = int(cd_ref["off"])
		if cdo + icnt * 16 <= bin_bytes.size():
			cust4 = bin_bytes.slice(cdo, cdo + icnt * 16).to_float32_array()
	return _hash_canonical_instance_tuples_packed(xfs, cols4, cust4, icnt)


static func _hash_canonical_instance_tuples(transforms_12: Array, colors_rgba: Array, custom_data_4: Array) -> String:
	var icnt: int = transforms_12.size() / 12
	if icnt <= 0:
		return ""
	var has_col4: bool = colors_rgba.size() >= icnt * 4
	var has_cust4: bool = custom_data_4.size() >= icnt * 4
	var rows: Array[String] = []
	rows.resize(icnt)
	for i: int in range(icnt):
		var b: int = i * 12
		var s: String = "%.3f,%.3f,%.3f|%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f" % [
			_r4(float(transforms_12[b + 9])), _r4(float(transforms_12[b + 10])), _r4(float(transforms_12[b + 11])),
			_r4(float(transforms_12[b + 0])), _r4(float(transforms_12[b + 1])), _r4(float(transforms_12[b + 2])),
			_r4(float(transforms_12[b + 3])), _r4(float(transforms_12[b + 4])), _r4(float(transforms_12[b + 5])),
			_r4(float(transforms_12[b + 6])), _r4(float(transforms_12[b + 7])), _r4(float(transforms_12[b + 8])),
		]
		if has_col4:
			var cb: int = i * 4
			s += "|c:%.3f,%.3f,%.3f,%.3f" % [
				_r4(float(colors_rgba[cb + 0])), _r4(float(colors_rgba[cb + 1])),
				_r4(float(colors_rgba[cb + 2])), _r4(float(colors_rgba[cb + 3])),
			]
		if has_cust4:
			var db: int = i * 4
			s += "|k:%.3f,%.3f,%.3f,%.3f" % [
				_r4(float(custom_data_4[db + 0])), _r4(float(custom_data_4[db + 1])),
				_r4(float(custom_data_4[db + 2])), _r4(float(custom_data_4[db + 3])),
			]
		rows[i] = s
	rows.sort()
	var hc := HashingContext.new()
	hc.start(HashingContext.HASH_SHA256)
	hc.update("\n".join(rows).to_utf8_buffer())
	return hc.finish().hex_encode()


static func _hash_canonical_instance_tuples_packed(
	xfs: PackedFloat32Array,
	cols4: PackedFloat32Array,
	cust4: PackedFloat32Array,
	icnt: int
) -> String:
	if icnt <= 0:
		return ""
	var has_col4: bool = cols4.size() >= icnt * 4
	var has_cust4: bool = cust4.size() >= icnt * 4
	var rows: Array[String] = []
	rows.resize(icnt)
	for i: int in range(icnt):
		var b: int = i * 12
		var s: String = "%.3f,%.3f,%.3f|%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f" % [
			_r4(xfs[b + 9]), _r4(xfs[b + 10]), _r4(xfs[b + 11]),
			_r4(xfs[b + 0]), _r4(xfs[b + 1]), _r4(xfs[b + 2]),
			_r4(xfs[b + 3]), _r4(xfs[b + 4]), _r4(xfs[b + 5]),
			_r4(xfs[b + 6]), _r4(xfs[b + 7]), _r4(xfs[b + 8]),
		]
		if has_col4:
			var cb: int = i * 4
			s += "|c:%.3f,%.3f,%.3f,%.3f" % [_r4(cols4[cb + 0]), _r4(cols4[cb + 1]), _r4(cols4[cb + 2]), _r4(cols4[cb + 3])]
		if has_cust4:
			var db: int = i * 4
			s += "|k:%.3f,%.3f,%.3f,%.3f" % [_r4(cust4[db + 0]), _r4(cust4[db + 1]), _r4(cust4[db + 2]), _r4(cust4[db + 3])]
		rows[i] = s
	rows.sort()
	var hc := HashingContext.new()
	hc.start(HashingContext.HASH_SHA256)
	hc.update("\n".join(rows).to_utf8_buffer())
	return hc.finish().hex_encode()


static func _quantize_float_array(arr: Array) -> Array[float]:
	var out: Array[float] = []
	out.resize(arr.size())
	for i: int in range(arr.size()):
		out[i] = _r4(float(arr[i]))
	return out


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


# ============================================================================
# v0.7 Per-Camera Streaming & Binary World Dump Export Pipeline (WP-070-E)
# ============================================================================

func _run_camera_snapshot_export(
	world: Node,
	camera_id: String,
	quality: String,
	seed: int,
	out_dir: String,
	opts: Dictionary = {}
) -> Dictionary:
	if world == null or not is_instance_valid(world):
		return {"ok": false, "error": "invalid_world_node"}

	var probes_path: String = str(opts.get("probes_path", DEFAULT_CAMERA_PROBES_PATH))
	var custom_spec: Dictionary = opts.get("camera_spec_override", {}) as Dictionary
	var cam_spec: Dictionary = get_camera_spec(camera_id, probes_path) if custom_spec.is_empty() else custom_spec
	if not bool(cam_spec.get("ok", false)):
		return {"ok": false, "error": str(cam_spec.get("error", "camera_not_found"))}

	var cid: String = str(cam_spec.get("id", camera_id))
	var eff_quality: String = quality.strip_edges()
	if eff_quality.is_empty():
		eff_quality = str(cam_spec.get("expected_tier", DEFAULT_QUALITY_TIER)).strip_edges()
	if eff_quality.is_empty():
		eff_quality = DEFAULT_QUALITY_TIER

	var cam_pos: Vector3 = _parse_vec3(cam_spec.get("pos", []), Vector3(-324.0, 35.62, -468.0))
	var stream_focus_pos: Vector3 = _parse_vec3(cam_spec.get("stream_focus_pos", cam_spec.get("pos", [])), cam_pos)
	var look_at_pos: Vector3 = _parse_vec3(cam_spec.get("look_at", []), cam_pos + Vector3(0.0, 0.0, -50.0))
	var fov_deg: float = float(cam_spec.get("fov_deg", 72.0))
	var far_m: float = float(cam_spec.get("far_m", 4500.0))

	var target_dir: String = out_dir.strip_edges()
	if target_dir.is_empty():
		target_dir = default_v06_camera_out_dir(cid)
	elif target_dir.begins_with("res://") or target_dir.begins_with("user://"):
		target_dir = ProjectSettings.globalize_path(target_dir)

	# Freeze per-frame autonomous loops so capture focus cannot drift during streaming settle.
	world.set_process(false)
	world.set_physics_process(false)

	# 1. Stage Player & Camera3D to canonical camera pose & stream_focus_pos
	var cam_basis_info: Dictionary = _apply_camera_and_player_pose(world, cam_pos, stream_focus_pos, look_at_pos, fov_deg, far_m)
	var cam_xform := Transform3D(cam_basis_info["basis"] as Basis, cam_pos)

	# 2. Independently stream & refine terrain (WP-070-D readiness + v6 stream_relief_v6_around),
	#    habitat tiles, districts, HLOD, and Horizon rings around THIS camera
	var settle_res: Dictionary = _settle_all_subsystems_for_camera(world, cam_xform, stream_focus_pos, cam_pos, fov_deg, eff_quality)
	var settle_info: Dictionary = settle_res["settle_info"] as Dictionary
	var refinement_readiness: Dictionary = settle_res["refinement_readiness"] as Dictionary
	var stage_probe: Callable = opts.get("after_camera_settle", Callable()) as Callable
	var stage_readback: Dictionary = {}
	if stage_probe.is_valid():
		stage_readback = stage_probe.call() as Dictionary
		if not bool(stage_readback.get("ok", false)):
			return {"ok": false, "error": "shot_stage_failed", "shot_stage": stage_readback}

	# 3. Verify exact post-settle focus positions across ALL streaming subsystems
	var focus_audit: Dictionary = _audit_subsystem_focus_drift(world, stream_focus_pos, cam_pos)

	# 4. Collect honest terrain, habitat, and district telemetry around THIS camera
	var terrain_lods: Dictionary = _collect_active_terrain_lods(world, stream_focus_pos)
	var habitat_lods: Dictionary = _collect_active_habitat_lods(world, stream_focus_pos)
	var district_metrics: Dictionary = _collect_district_streaming_metrics(world)

	var dump_opts: Dictionary = opts.duplicate(true)
	dump_opts["camera_id"] = cid
	dump_opts["camera_spec"] = cam_spec
	dump_opts["quality_tier"] = eff_quality
	dump_opts["world_seed"] = seed
	dump_opts["out_dir"] = target_dir
	dump_opts["stream_focus_pos"] = stream_focus_pos
	dump_opts["cam_pos"] = cam_pos
	dump_opts["look_at_pos"] = look_at_pos
	dump_opts["fov_deg"] = fov_deg
	dump_opts["far_m"] = far_m
	dump_opts.erase("after_camera_settle")
	dump_opts["shot_stage"] = stage_readback
	dump_opts["settle_info"] = settle_info
	dump_opts["refinement_readiness_override"] = refinement_readiness
	dump_opts["focus_audit"] = focus_audit
	dump_opts["terrain_lods"] = terrain_lods
	dump_opts["habitat_lods"] = habitat_lods
	dump_opts["district_metrics"] = district_metrics

	return _run_world_dump_export(world, dump_opts)


func _run_world_dump_export(root_node: Node, opts: Dictionary = {}) -> Dictionary:
	if root_node == null or not is_instance_valid(root_node):
		return {"ok": false, "error": "invalid_root_node"}

	var cid: String = str(opts.get("camera_id", "default")).strip_edges()
	var cam_spec: Dictionary = opts.get("camera_spec", {}) as Dictionary
	var eff_quality: String = str(opts.get("quality_tier", DEFAULT_QUALITY_TIER))
	var seed: int = int(opts.get("world_seed", DEFAULT_WORLD_SEED))
	var target_dir: String = str(opts.get("out_dir", "")).strip_edges()
	if not target_dir.is_empty():
		if target_dir.begins_with("res://") or target_dir.begins_with("user://"):
			target_dir = ProjectSettings.globalize_path(target_dir)
		DirAccess.make_dir_recursive_absolute(target_dir)

	# 1. Run authoritative scene snapshot capture (builds effective_lighting, surface_revision,
	#    refinement_readiness, material_manifest, visibility_summary, frustum & deduped GLBs/MMs).
	var snap_opts: Dictionary = opts.duplicate(false)
	snap_opts["pretty_json"] = false
	var snap_parsed: Dictionary = capture(root_node, snap_opts)
	if not bool(snap_parsed.get("ok", false)):
		return {"ok": false, "error": "snapshot_exporter_failed:" + str(snap_parsed.get("error", ""))}

	# Prepare binary buffer and frustum state for world_dump serialization
	_bin_bytes = PackedByteArray()
	var snapshot_manifest: Dictionary = snap_parsed.get("material_manifest", {}) as Dictionary
	_material_manifest = (snapshot_manifest.get("materials", {}) as Dictionary).duplicate(true)
	var cam_dict: Dictionary = snap_parsed.get("camera", {}) as Dictionary
	var cam_pos: Vector3 = _parse_vec3(opts.get("cam_pos", cam_dict.get("position", [0.0, 0.0, 0.0])), Vector3.ZERO)
	var stream_focus_pos: Vector3 = _parse_vec3(opts.get("stream_focus_pos", cam_pos), cam_pos)
	var look_at_pos: Vector3 = _parse_vec3(opts.get("look_at_pos", cam_dict.get("target", cam_pos + Vector3(0.0, 0.0, -50.0))), cam_pos + Vector3(0.0, 0.0, -50.0))
	var fov_deg: float = float(opts.get("fov_deg", cam_dict.get("fov_deg", 72.0)))
	var far_m: float = float(opts.get("far_m", cam_dict.get("far", 4500.0)))

	var vis_sum: Dictionary = snap_parsed.get("visibility_summary", {}) as Dictionary
	var frustum_active: bool = bool(vis_sum.get("frustum_culling_active", false))
	var frustum: Dictionary = build_camera_frustum(cam_dict) if frustum_active else {"valid": false}
	var surface_revision: Dictionary = snap_parsed.get("surface_revision", {}) as Dictionary
	var surf_rev_int: int = int(surface_revision.get("terrain_revision", 0))
	var effective_lighting: Dictionary = snap_parsed.get("effective_lighting", {}) as Dictionary
	var refinement_readiness: Dictionary = snap_parsed.get("refinement_readiness", {}) as Dictionary
	var unsupported_features: Array = snap_parsed.get("unsupported_features", []) as Array

	var array_meshes: Array[Dictionary] = []
	var multimeshes: Array[Dictionary] = []
	var hydrated_assets: Array[Dictionary] = []
	var instanced_glb_batches: Array[Dictionary] = []

	var tri_telemetry: Dictionary = {
		"terrain": 0,
		"horizon": 0,
		"masonry": 0,
		"water": 0,
		"foliage_cards": 0,
		"props_arraymesh": 0,
		"capital_outer": 0,
		"other": 0,
	}
	var mesh_counts: Dictionary = {
		"terrain_chunks": 0,
		"terrain_semantic_chunks": 0,
		"horizon_rings": 0,
		"masonry_meshes": 0,
		"pilot_buildings": 0,
		"hero_landmarks": 0,
		"other_glbs": 0,
		"habitat_species_batches": 0,
		"habitat_tree_instances": 0,
		"habitat_shrub_boulder_instances": 0,
		"habitat_grass_card_instances": 0,
		"street_prop_instances": 0,
		"procedural_multimesh_batches": 0,
	}

	var exported_asset_id_set: Dictionary = {}
	var relocated_building_details: Array[Dictionary] = []
	var missing_asset_details: Array[Dictionary] = []
	var habitat_export_lod_counts: Dictionary = {"lod0": 0, "lod1": 0, "lod2": 0, "crown_proxy": 0}
	var habitat_mode_counts: Dictionary = {
		"lod0": 0,
		"lod1": 0,
		"lod2": 0,
		"crown_proxy": 0,
		"grass_card": 0,
		"culled": 0,
		"near_glb": 0,
		"far_crown_proxy": 0,
	}

	# 2a. Walk live scene tree for visible, in-frustum non-GLB ArrayMesh/PlaneMesh surfaces
	var dump_mesh_nodes: Array[Dictionary] = []
	_collect_world_mesh_candidates(root_node, "", false, true, Transform3D.IDENTITY, root_node.is_inside_tree(), frustum_active, frustum, dump_mesh_nodes)
	if bool(opts.get("include_viewmodel_geometry", false)):
		_collect_viewmodel_mesh_candidates(root_node, int(cam_dict.get("cull_mask", 0)), dump_mesh_nodes)
	# Sort candidates by canonical geometry_instance_id BEFORE writing to _bin_bytes (load-order invariant!)
	dump_mesh_nodes.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a["geometry_instance_id"]) < str(b["geometry_instance_id"])
	)
	for cand: Dictionary in dump_mesh_nodes:
		var mi: MeshInstance3D = cand["node"] as MeshInstance3D
		var rec: Dictionary = _serialize_dump_mesh_instance(
			mi,
			str(cand["node_path"]),
			str(cand["geometry_instance_id"]),
			str(cand["visibility_reason"]),
			cand["world_xform"] as Transform3D,
			surf_rev_int,
			tri_telemetry,
			mesh_counts
		)
		if not rec.is_empty():
			if cand.has("viewmodel_role"):
				rec["viewmodel_role"] = cand["viewmodel_role"]
				rec["source_glb_path"] = cand["source_glb_path"]
				rec["layers"] = mi.layers
			if mi.has_meta("near_resident_tiles"):
				rec["horizon_residency"] = {
					"near_tile_origin": mi.get_meta("near_tile_origin"),
					"near_tile_size_m": mi.get_meta("near_tile_size_m"),
					"near_resident_tiles": mi.get_meta("near_resident_tiles"),
				}
			array_meshes.append(rec)

	# 2b. Export deduplicated, visible, in-frustum hydrated .glb assets honestly
	var glb_list: Array = snap_parsed.get("glb_instances", []) as Array
	var dedup_pos_keys: Dictionary = {}
	for g_raw: Variant in glb_list:
		if not (g_raw is Dictionary):
			continue
		var g: Dictionary = g_raw as Dictionary
		var np: String = str(g.get("node_path", ""))
		if np.contains("/Player/") or np.ends_with("/Player") or np.contains("FirstPersonViewmodelRoot") or np.contains("CatalogExtractedWaterwheelRotor"):
			continue
		if not bool(g.get("visible_in_tree", true)):
			continue
		var is_landmark: bool = np.contains("/HeroLandmarks/")
		var is_pilot_v5_bld: bool = np.contains("/PilotV5_")
		var is_pilot_bld: bool = is_pilot_v5_bld or np.contains("PilotBuildings") or np.contains("PilotBld_") or np.contains("MountainCityPatch")
		var cat: String = str(g.get("category_hint", ""))
		var eid: String = str(g.get("asset_id", ""))
		var raw_glb_path: String = str(g.get("glb_path", ""))
		var abs_glb: String = ProjectSettings.globalize_path(raw_glb_path) if not raw_glb_path.is_empty() else ""
		if abs_glb.is_empty() or not FileAccess.file_exists(abs_glb):
			missing_asset_details.append({
				"asset_id": eid,
				"node_path": np,
				"glb_path": raw_glb_path,
				"source": "glb_instance",
				"reason": "glb_file_missing_on_disk" if not abs_glb.is_empty() else "empty_glb_path",
			})
			continue

		var m4_raw: Array = g.get("world_transform_4x4", []) as Array
		if m4_raw.size() != 16:
			missing_asset_details.append({
				"asset_id": eid,
				"node_path": np,
				"glb_path": raw_glb_path,
				"source": "glb_instance",
				"reason": "invalid_world_transform_4x4",
			})
			continue
		var m4: Array = m4_raw.duplicate()
		var px: float = float(m4[12])
		var py: float = float(m4[13])
		var pz: float = float(m4[14])

		if is_pilot_v5_bld and absf(px) < 0.05 and absf(pz) < 0.05:
			relocated_building_details.append({
				"asset_id": eid,
				"node_path": np,
				"world_pos": [px, py, pz],
				"reason": "pilot_v5_building_at_origin_xz",
			})

		var dist: float = Vector3(px, py, pz).distance_to(cam_pos)
		var in_slice: bool = bool(g.get("in_vertical_slice", false))
		var keep_glb: bool = is_landmark or is_pilot_bld or in_slice or cat == "vessel" or cat == "npc" or cat == "creature" or dist <= maxf(1250.0, far_m)
		if not keep_glb:
			continue

		var pkey: String = "%s@%d,%d,%d" % [eid, int(round(px * 4.0)), int(round(py * 4.0)), int(round(pz * 4.0))]
		if dedup_pos_keys.has(pkey):
			continue
		dedup_pos_keys[pkey] = true

		var runtime_lod: int = clampi(int(g.get("lod_index", g.get("lod_level", 0))), 0, 3)
		if is_landmark:
			mesh_counts["hero_landmarks"] = int(mesh_counts["hero_landmarks"]) + 1
		elif is_pilot_bld:
			mesh_counts["pilot_buildings"] = int(mesh_counts["pilot_buildings"]) + 1
		else:
			mesh_counts["other_glbs"] = int(mesh_counts["other_glbs"]) + 1

		if not eid.is_empty():
			exported_asset_id_set[eid] = true

		hydrated_assets.append({
			"geometry_instance_id": str(g.get("geometry_instance_id", make_geometry_instance_id("glb", np))),
			"godot_instance_id": int(g.get("godot_instance_id", 0)),
			"asset_id": eid,
			"node_path": np,
			"category": "landmark" if is_landmark else ("pilot_building_v5" if is_pilot_v5_bld else ("pilot_building" if is_pilot_bld else cat)),
			"glb_abs_path": abs_glb,
			"mat4": m4,
			"lod": mini(runtime_lod, 2),
			"lod_index": runtime_lod,
			"runtime_lod": runtime_lod,
			"material_key": str(g.get("material_key", "")),
			"alpha_mode": str(g.get("alpha_mode", "opaque")),
			"alpha_cutoff": float(g.get("alpha_cutoff", 0.0)),
			"cast_shadow": bool(g.get("cast_shadow", true)),
			"cast_shadow_mode": str(g.get("cast_shadow_mode", "on")),
			"receive_shadow": bool(g.get("receive_shadow", true)),
			"visibility_reason": str(g.get("visibility_reason", "visible_in_frustum")),
			"surface_revision": int(g.get("surface_revision", surf_rev_int)),
			"distance_to_camera_m": snappedf(dist, 0.01),
		})

	hydrated_assets.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("geometry_instance_id", "")) < str(b.get("geometry_instance_id", ""))
	)

	# Audit any visible fallback catalog instances
	for fb_raw: Variant in (snap_parsed.get("fallback_instances", []) as Array):
		if not (fb_raw is Dictionary):
			continue
		var fb: Dictionary = fb_raw as Dictionary
		if not bool(fb.get("visible_in_tree", true)):
			continue
		var fb_np: String = str(fb.get("node_path", ""))
		if fb_np.contains("/Player/") or fb_np.contains("FirstPersonViewmodelRoot"):
			continue
		missing_asset_details.append({
			"asset_id": str(fb.get("asset_id", "")),
			"node_path": fb_np,
			"glb_path": "",
			"source": "fallback_instance",
			"reason": "runtime_hydrated_from_fallback",
		})

	mesh_counts["pilot_v5_relocated_from_origin_bug"] = relocated_building_details.size()

	# 2c. Export SeedHabitatRenderer batches with accurate lod0/lod1/lod2/crown_proxy/grass_card fidelity
	var glb_inst_groups: Dictionary = {}
	var seen_hab_keys: Dictionary = {}
	var exported_mm_paths: Dictionary = {}
	var hab_renderer: Node = _find_node_by_name(root_node, "SeedHabitatRenderer")
	if hab_renderer != null and is_instance_valid(hab_renderer):
		_collect_habitat_batches_for_dump(
			root_node,
			hab_renderer,
			cam_pos,
			frustum_active,
			frustum,
			surf_rev_int,
			glb_inst_groups,
			seen_hab_keys,
			exported_mm_paths,
			multimeshes,
			tri_telemetry,
			mesh_counts,
			exported_asset_id_set,
			missing_asset_details,
			habitat_export_lod_counts,
			habitat_mode_counts
		)

	# 2d. Export non-Habitat MultiMesh batches (UrbanBlocks, CitadelCrown, CityDresser, MicroScatter, AND standalone procedural MultiMeshes!)
	var mm_nodes_by_path: Dictionary = {}
	_index_multimesh_nodes_by_path(root_node, "", mm_nodes_by_path)
	var mm_list: Array = snap_parsed.get("multimesh_batches", []) as Array
	for b_raw: Variant in mm_list:
		if not (b_raw is Dictionary):
			continue
		var b: Dictionary = b_raw as Dictionary
		var b_np: String = str(b.get("node_path", ""))
		if b_np.contains("SeedHabitatRenderer") or exported_mm_paths.has(b_np):
			continue
		if not bool(b.get("visible_in_tree", true)):
			continue
		var hsrc: String = str(b.get("hydrated_from", ""))
		var glb_p: String = str(b.get("glb_path", ""))
		var eid: String = str(b.get("asset_id", ""))
		var b_gid: String = str(b.get("geometry_instance_id", make_geometry_instance_id("mm", b_np)))
		var b_oid: int = int(b.get("godot_instance_id", 0))
		var mmi_node: MultiMeshInstance3D = mm_nodes_by_path.get(b_np, null) as MultiMeshInstance3D

		if hsrc == "fallback":
			missing_asset_details.append({
				"asset_id": eid,
				"node_path": b_np,
				"glb_path": glb_p,
				"source": "multimesh_batch",
				"reason": "multimesh_hydrated_from_fallback",
			})
			continue

		# Standalone procedural MultiMesh (e.g. grass cards / custom foliage outside SeedHabitatRenderer)
		if hsrc in ["procedural_array_mesh", "primitive_mesh"] or glb_p.is_empty():
			if mmi_node != null and is_instance_valid(mmi_node) and mmi_node.multimesh != null and mmi_node.multimesh.mesh != null:
				var mm_rec: Dictionary = _serialize_procedural_multimesh_for_dump(
					mmi_node,
					b,
					surf_rev_int,
					tri_telemetry,
					mesh_counts
				)
				if not mm_rec.is_empty():
					multimeshes.append(mm_rec)
					exported_mm_paths[b_np] = true
			continue

		var abs_glb: String = ProjectSettings.globalize_path(glb_p)
		if not FileAccess.file_exists(abs_glb):
			missing_asset_details.append({
				"asset_id": eid,
				"node_path": b_np,
				"glb_path": glb_p,
				"source": "multimesh_batch",
				"reason": "multimesh_glb_missing_on_disk",
			})
			continue

		var t12: Array = b.get("transforms_12", []) as Array
		var cnt: int = t12.size() / 12
		var cat_h: String = str(b.get("category_hint", "prop"))
		var is_city_or_citadel: bool = (
			b_np.contains("UrbanBlocks")
			or b_np.contains("CitadelCrown")
			or cat_h == "building"
			or cat_h == "landmark"
		)
		var max_r: float = 420.0 if (cat_h == "flora" or cat_h == "tree") else (far_m if is_city_or_citadel else 260.0)
		if mmi_node != null and is_instance_valid(mmi_node) and mmi_node.visibility_range_end > 0.0:
			max_r = maxf(max_r, mmi_node.visibility_range_end)

		var mm_lod: int = clampi(int(b.get("lod_index", b.get("lod_level", 0))), 0, 3)
		var b_cast: bool = bool(b.get("cast_shadow", true))
		var b_recv: bool = bool(b.get("receive_shadow", true))
		var b_mat_key: String = str(b.get("material_key", ""))
		var b_alpha_mode: String = str(b.get("alpha_mode", "opaque"))
		var b_alpha_cut: float = float(b.get("alpha_cutoff", 0.0))
		var ic_d: Dictionary = b.get("instance_custom", {}) as Dictionary
		var cust4: Array = ic_d.get("custom_data_4", []) as Array
		var cols4: Array = ic_d.get("colors_rgba", []) as Array
		var has_cust: bool = bool(ic_d.get("has_custom_data", false)) and cust4.size() >= cnt * 4
		var has_col4: bool = bool(ic_d.get("has_colors", false)) and cols4.size() >= cnt * 4

		var group_cat: String = "landmark" if b_np.contains("CitadelCrown") else ("building" if b_np.contains("UrbanBlocks") else ("foliage" if (cat_h == "flora" or cat_h == "tree") else "street_prop"))
		var gkey: String = "%s::L%d::%s::%s" % [group_cat, mm_lod, "sh1" if b_cast else "sh0", eid]
		for i: int in range(cnt):
			var off: int = i * 12
			var ox: float = float(t12[off + 9])
			var oy: float = float(t12[off + 10])
			var oz: float = float(t12[off + 11])
			if Vector3(ox, oy, oz).distance_to(cam_pos) > max_r:
				continue
			var pkey2: String = "%s@%d,%d,%d" % [eid, int(round(ox * 4.0)), int(round(oy * 4.0)), int(round(oz * 4.0))]
			if dedup_pos_keys.has(pkey2):
				continue
			dedup_pos_keys[pkey2] = true
			if not glb_inst_groups.has(gkey):
				glb_inst_groups[gkey] = {
					"asset_id": eid,
					"glb_abs_path": abs_glb,
					"layer": -1,
					"lod_index": mm_lod,
					"habitat_lod": str(b.get("habitat_lod", "")),
					"habitat_mode": group_cat,
					"category": group_cat,
					"material_key": b_mat_key,
					"alpha_mode": b_alpha_mode,
					"alpha_cutoff": b_alpha_cut,
					"cast_shadow": b_cast,
					"cast_shadow_mode": str(b.get("cast_shadow_mode", "on" if b_cast else "off")),
					"receive_shadow": b_recv,
					"visibility_reason": str(b.get("visibility_reason", "visible_in_frustum")),
					"surface_revision": int(b.get("surface_revision", surf_rev_int)),
					"source_geometry_instance_ids": {},
					"source_godot_instance_ids": {},
					"entries": [],
				}
			var grp: Dictionary = glb_inst_groups[gkey] as Dictionary
			(grp["source_geometry_instance_ids"] as Dictionary)[b_gid] = true
			if b_oid != 0:
				(grp["source_godot_instance_ids"] as Dictionary)[b_oid] = true
			var xf12: Array[float] = []
			xf12.resize(12)
			for k: int in range(12):
				xf12[k] = float(t12[off + k])
			var entry: Dictionary = {
				"sort_key": "%.3f,%.3f,%.3f|%.3f,%.3f,%.3f" % [_r4(ox), _r4(oy), _r4(oz), _r4(xf12[0]), _r4(xf12[4]), _r4(xf12[8])],
				"xf12": xf12,
				"col4": [float(cols4[i * 4 + 0]), float(cols4[i * 4 + 1]), float(cols4[i * 4 + 2]), float(cols4[i * 4 + 3])] if has_col4 else [],
				"cust4": [float(cust4[i * 4 + 0]), float(cust4[i * 4 + 1]), float(cust4[i * 4 + 2]), float(cust4[i * 4 + 3])] if has_cust else [],
			}
			(grp["entries"] as Array).append(entry)
			if not eid.is_empty():
				exported_asset_id_set[eid] = true
			mesh_counts["street_prop_instances"] = int(mesh_counts["street_prop_instances"]) + 1

	# Sort multimeshes deterministically by geometry_instance_id
	multimeshes.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("geometry_instance_id", "")) < str(b.get("geometry_instance_id", ""))
	)

	# Pack all instanced_glb_batches into _bin_bytes in canonical load-order-invariant order!
	var gkeys: Array = glb_inst_groups.keys()
	gkeys.sort()
	for gk_v: Variant in gkeys:
		var gk: String = str(gk_v)
		var rec: Dictionary = glb_inst_groups[gk_v] as Dictionary
		var entries: Array = rec["entries"] as Array
		var icnt: int = entries.size()
		if icnt <= 0:
			continue
		entries.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
			return str(a["sort_key"]) < str(b["sort_key"])
		)
		var xarr := PackedFloat32Array()
		xarr.resize(icnt * 12)
		var has_any_col4: bool = not (entries[0]["col4"] as Array).is_empty()
		var has_any_cust4: bool = not (entries[0]["cust4"] as Array).is_empty()
		var col4_arr := PackedFloat32Array()
		var cust4_arr := PackedFloat32Array()
		if has_any_col4:
			col4_arr.resize(icnt * 4)
		if has_any_cust4:
			cust4_arr.resize(icnt * 4)
		for i: int in range(icnt):
			var e: Dictionary = entries[i] as Dictionary
			var xf: Array = e["xf12"] as Array
			for k: int in range(12):
				xarr[i * 12 + k] = float(xf[k])
			if has_any_col4:
				var c4: Array = e["col4"] as Array
				for k: int in range(4):
					col4_arr[i * 4 + k] = float(c4[k]) if k < c4.size() else 1.0
			if has_any_cust4:
				var d4: Array = e["cust4"] as Array
				for k: int in range(4):
					cust4_arr[i * 4 + k] = float(d4[k]) if k < d4.size() else 0.0

		var xf_ref: Dictionary = _append_f32_array(xarr)
		var col4_ref: Dictionary = _append_f32_array(col4_arr) if has_any_col4 else {"off": -1, "count": 0}
		var cust4_ref: Dictionary = _append_f32_array(cust4_arr) if has_any_cust4 else {"off": -1, "count": 0}
		var src_gids: Array[String] = []
		for sg_v: Variant in (rec["source_geometry_instance_ids"] as Dictionary).keys():
			src_gids.append(str(sg_v))
		src_gids.sort()
		var src_oids: Array[int] = []
		for so_v: Variant in (rec["source_godot_instance_ids"] as Dictionary).keys():
			src_oids.append(int(so_v))
		src_oids.sort()
		var lod_i: int = int(rec.get("lod_index", 0))
		var batch_ic: Dictionary = {
			"enabled": has_any_cust4 or has_any_col4,
			"has_custom_data": has_any_cust4,
			"has_colors": has_any_col4,
			"stride": 4,
			"bin_ref": cust4_ref,
			"colors_rgba_ref": col4_ref,
			"sample_first": [cust4_arr[0], cust4_arr[1], cust4_arr[2], cust4_arr[3]] if (has_any_cust4 and cust4_arr.size() >= 4) else [],
		}
		instanced_glb_batches.append({
			"geometry_instance_id": make_geometry_instance_id("inst_glb", gk),
			"source_geometry_instance_ids": src_gids,
			"source_godot_instance_ids": src_oids,
			"asset_id": str(rec["asset_id"]),
			"glb_abs_path": str(rec["glb_abs_path"]),
			"layer": int(rec["layer"]),
			"lod": mini(lod_i, 2),
			"lod_index": lod_i,
			"habitat_lod": str(rec.get("habitat_lod", "")),
			"habitat_mode": str(rec.get("habitat_mode", "")),
			"category": str(rec["category"]),
			"material_key": str(rec.get("material_key", "")),
			"alpha_mode": str(rec.get("alpha_mode", "opaque")),
			"alpha_cutoff": float(rec.get("alpha_cutoff", 0.0)),
			"cast_shadow": bool(rec.get("cast_shadow", true)),
			"cast_shadow_mode": str(rec.get("cast_shadow_mode", "on")),
			"receive_shadow": bool(rec.get("receive_shadow", true)),
			"visibility_reason": str(rec.get("visibility_reason", "visible_in_frustum")),
			"surface_revision": int(rec.get("surface_revision", surf_rev_int)),
			"count": icnt,
			"xforms": xf_ref,
			"instance_custom": batch_ic,
			"instances_canonical_hash": _hash_canonical_instance_tuples_packed(xarr, col4_arr, cust4_arr, icnt),
		})

	var habitat_lods: Dictionary = (opts.get("habitat_lods", {}) as Dictionary).duplicate(true)
	if habitat_lods.is_empty():
		habitat_lods = _collect_active_habitat_lods(root_node, stream_focus_pos)
	habitat_lods["by_export_lod"] = habitat_export_lod_counts
	habitat_lods["by_mode"] = habitat_mode_counts

	var terrain_lods: Dictionary = (opts.get("terrain_lods", {}) as Dictionary).duplicate(true)
	if terrain_lods.is_empty():
		terrain_lods = _collect_active_terrain_lods(root_node, stream_focus_pos)
	var district_metrics: Dictionary = (opts.get("district_metrics", {}) as Dictionary).duplicate(true)
	if district_metrics.is_empty():
		district_metrics = _collect_district_streaming_metrics(root_node)
	var focus_audit: Dictionary = (opts.get("focus_audit", {}) as Dictionary).duplicate(true)
	if focus_audit.is_empty():
		focus_audit = {"actual_focus_pos": _vec3_arr(stream_focus_pos), "focus_drift_m": 0.0, "subsystems": {}}
	var settle_info: Dictionary = (opts.get("settle_info", {}) as Dictionary).duplicate(true)

	# 3. Unified effective_lighting, aerial_uniforms, sun_dir (NEVER overwritten by stale horizon overrides!)
	var aerial_uniforms: Dictionary = (effective_lighting.get("aerial_uniforms", {}) as Dictionary).duplicate(true)
	var sun_dir: Array = effective_lighting.get("sun_dir", [0.4132, 0.7660, 0.4924]) as Array
	var lighting_frame: Dictionary = effective_lighting.duplicate(true)

	var exported_asset_ids: Array[String] = []
	for aid_v: Variant in exported_asset_id_set.keys():
		exported_asset_ids.append(str(aid_v))
	exported_asset_ids.sort()

	var ts_stats: Dictionary = {}
	var ts_n: Node = _get_node_prop(root_node, "_terrain_streamer")
	if ts_n != null:
		if ts_n.has_method("get_v6_streaming_stats"):
			ts_stats = ts_n.call("get_v6_streaming_stats") as Dictionary
		elif ts_n.has_method("get_relief_streaming_stats"):
			ts_stats = ts_n.call("get_relief_streaming_stats") as Dictionary
	var city_stats: Dictionary = {}
	var ws: Node = _get_node_prop(root_node, "_world_stream")
	if ws != null and ws.has_method("get_relief_v5_city_stats"):
		city_stats = ws.call("get_relief_v5_city_stats") as Dictionary
	var live_mill: Dictionary = root_node.call("get_authoritative_mill_state") as Dictionary if root_node.has_method("get_authoritative_mill_state") else {}

	var snap_path: String = target_dir.path_join("snapshot.json") if not target_dir.is_empty() else ""
	var dump_json_path: String = target_dir.path_join("world_dump.json") if not target_dir.is_empty() else ""
	var dump_bin_path: String = target_dir.path_join("world_dump.bin") if not target_dir.is_empty() else ""
	var prov_json_path: String = target_dir.path_join("capture_provenance.json") if not target_dir.is_empty() else ""

	var dump_payload: Dictionary = {
		"schema": WORLD_DUMP_SCHEMA_VERSION,
		"schema_version": SCHEMA_MAJOR_VERSION,
		"fidelity_schema": FIDELITY_SCHEMA_VERSION,
		"camera": {
			"id": cid,
			"stream_focus_pos": _vec3_arr(stream_focus_pos),
			"pos": _vec3_arr(cam_pos),
			"look_at": _vec3_arr(look_at_pos),
			"fov_deg": _r4(fov_deg),
			"far_m": _r4(far_m),
			"expected_tier": str(cam_spec.get("expected_tier", eff_quality)),
			"world_transform_4x4": cam_dict.get("world_transform_4x4", []),
			"near": cam_dict.get("near", 0.08),
			"far": cam_dict.get("far", far_m),
			"viewport": cam_dict.get("viewport", []),
			"projection": cam_dict.get("projection", int(Camera3D.PROJECTION_PERSPECTIVE)),
			"keep_aspect": cam_dict.get("keep_aspect", int(Camera3D.KEEP_HEIGHT)),
		},
		"provenance": (snap_parsed.get("provenance", {}) as Dictionary).duplicate(true),
		"capture_provenance": {},
		"sun_dir": sun_dir,
		"lighting_frame": lighting_frame,
		"effective_lighting": effective_lighting,
		"aerial_uniforms": aerial_uniforms,
		"surface_revision": surface_revision,
		"refinement_readiness": refinement_readiness,
		"material_manifest": _export_material_manifest(),
		"visibility_summary": vis_sum,
		"geometry_instances": (snap_parsed.get("geometry_instances", []) as Array).duplicate(true),
		"geometry_digest": "",
		"unsupported_features": unsupported_features,
		"authoritative_mill": live_mill,
		"relief_streaming_stats": ts_stats,
		"relief_city_stats": city_stats,
		"triangle_telemetry": tri_telemetry,
		"mesh_counts": mesh_counts,
		"exported_asset_ids": exported_asset_ids,
		"relocated_buildings": relocated_building_details.size(),
		"missing_assets": missing_asset_details.size(),
		"missing_asset_details": missing_asset_details,
		"array_meshes": array_meshes,
		"multimeshes": multimeshes,
		"hydrated_assets": hydrated_assets,
		"instanced_glb_batches": instanced_glb_batches,
		"first_person_viewmodel": snap_parsed.get("first_person_viewmodel", {}),
		"light_state": snap_parsed.get("light_state", {}),
		"hud_snapshot": snap_parsed.get("hud_snapshot", {}),
		"shot_stage": opts.get("shot_stage", {}),
	}

	var dump_geometry_digest: String = compute_geometry_digest(dump_payload, _bin_bytes)
	dump_payload["geometry_digest"] = dump_geometry_digest
	(dump_payload["provenance"] as Dictionary)["geometry_digest"] = dump_geometry_digest

	var capture_provenance: Dictionary = {
		"schema": CAPTURE_PROVENANCE_SCHEMA_VERSION,
		"schema_version": SCHEMA_MAJOR_VERSION,
		"fidelity_schema": FIDELITY_SCHEMA_VERSION,
		"camera_id": cid,
		"expected_tier": str(cam_spec.get("expected_tier", eff_quality)),
		"quality_tier": eff_quality,
		"world_seed": seed,
		"stream_focus_pos": _vec3_arr(stream_focus_pos),
		"actual_focus_pos": focus_audit.get("actual_focus_pos", _vec3_arr(stream_focus_pos)),
		"focus_drift_m": float(focus_audit.get("focus_drift_m", 0.0)),
		"subsystem_focus_audit": focus_audit.get("subsystems", {}),
		"camera_pos": _vec3_arr(cam_pos),
		"look_at": _vec3_arr(look_at_pos),
		"fov_deg": _r4(fov_deg),
		"far_m": _r4(far_m),
		"purpose": str(cam_spec.get("purpose", "")),
		"active_terrain_lods": terrain_lods,
		"active_habitat_lods": habitat_lods,
		"district_streaming": district_metrics,
		"sun_dir": sun_dir,
		"lighting_frame": lighting_frame,
		"effective_lighting": effective_lighting,
		"surface_revision": surface_revision,
		"refinement_readiness": refinement_readiness,
		"visibility_summary": vis_sum,
		"geometry_digest": dump_geometry_digest,
		"snapshot_geometry_digest": str(snap_parsed.get("geometry_digest", "")),
		"unsupported_features": unsupported_features,
		"exported_asset_ids": exported_asset_ids,
		"exported_asset_count": exported_asset_ids.size(),
		"relocated_buildings": relocated_building_details.size(),
		"relocated_building_details": relocated_building_details,
		"missing_assets": missing_asset_details.size(),
		"missing_asset_details": missing_asset_details,
		"stream_settle": settle_info,
		"files": {
			"snapshot_json": snap_path,
			"world_dump_json": dump_json_path,
			"world_dump_bin": dump_bin_path,
			"capture_provenance_json": prov_json_path,
			"bin_bytes": _bin_bytes.size(),
		},
	}

	dump_payload["capture_provenance"] = capture_provenance
	snap_parsed["capture_provenance"] = capture_provenance

	var bin_copy: PackedByteArray = _bin_bytes.duplicate()
	if not target_dir.is_empty():
		var snap_str: String = JSON.stringify(snap_parsed)
		if not _write_text_file(snap_path, snap_str):
			_reset_state()
			return {"ok": false, "error": "write_failed:" + snap_path}
		if not _write_bytes_file(dump_bin_path, _bin_bytes):
			_reset_state()
			return {"ok": false, "error": "write_failed:" + dump_bin_path}
		var dump_str: String = JSON.stringify(dump_payload)
		if not _write_text_file(dump_json_path, dump_str):
			_reset_state()
			return {"ok": false, "error": "write_failed:" + dump_json_path}
		var prov_str: String = JSON.stringify(capture_provenance, "  ")
		if not _write_text_file(prov_json_path, prov_str):
			_reset_state()
			return {"ok": false, "error": "write_failed:" + prov_json_path}
		if bool(opts.get("write_legacy_aliases", false)):
			_write_text_file(target_dir.path_join("v05_scene_snapshot.json"), snap_str)
			_write_text_file(target_dir.path_join("v05_world_dump.json"), dump_str)
			_write_bytes_file(target_dir.path_join("v05_world_dump.bin"), _bin_bytes)

		print("V07_CAPTURE_OK cam=%s dir=%s drift=%.4fm ticks=%d refined=%d bin_mb=%.2f near_lod01=%d near_coarse=%d underfoot_lod=%d hab_tiles=%d(near=%d) assets=%d reloc=%d missing=%d digest=%s" % [
			cid,
			target_dir,
			float(capture_provenance["focus_drift_m"]),
			int(settle_info.get("ticks", 0)),
			int(refinement_readiness.get("refined_tiles", 0)),
			float(_bin_bytes.size()) / (1024.0 * 1024.0),
			int(terrain_lods.get("near_field_lod01_count", 0)),
			int(terrain_lods.get("near_field_coarse_count", 0)),
			int(terrain_lods.get("underfoot_lod", -1)),
			int(habitat_lods.get("tile_count", 0)),
			int(habitat_lods.get("tiles_near_camera_count", 0)),
			exported_asset_ids.size(),
			relocated_building_details.size(),
			missing_asset_details.size(),
			dump_geometry_digest.left(16),
		])

	_reset_state()
	return {
		"ok": true,
		"camera_id": cid,
		"out_dir": target_dir,
		"snapshot_path": snap_path,
		"world_dump_json_path": dump_json_path,
		"world_dump_bin_path": dump_bin_path,
		"capture_provenance_path": prov_json_path,
		"geometry_digest": dump_geometry_digest,
		"snapshot": snap_parsed,
		"world_dump": dump_payload,
		"bin_bytes": bin_copy,
		"capture_provenance": capture_provenance,
	}


# ============================================================================
# Camera Staging, WP-070-D Visual Readiness & v6 Refinement Settle
# ============================================================================

func _apply_camera_and_player_pose(
	world: Node,
	cam_pos: Vector3,
	stream_focus_pos: Vector3,
	look_at_pos: Vector3,
	fov_deg: float,
	far_m: float
) -> Dictionary:
	var fwd: Vector3 = (look_at_pos - cam_pos)
	if fwd.length_squared() < 1e-6:
		fwd = Vector3(0.0, 0.0, -1.0)
	else:
		fwd = fwd.normalized()
	var ref_up: Vector3 = Vector3.UP if absf(fwd.dot(Vector3.UP)) < 0.995 else Vector3(0.0, 0.0, -1.0)
	var right_v: Vector3 = fwd.cross(ref_up).normalized()
	var up_v: Vector3 = right_v.cross(fwd).normalized()
	var cam_basis: Basis = Basis(right_v, up_v, -fwd)

	var player_node: Node = world.get_node_or_null("Player")
	if player_node is Node3D and is_instance_valid(player_node):
		var p3: Node3D = player_node as Node3D
		var eye_h: float = 1.62
		if player_node.has_method("get_eye_height"):
			eye_h = float(player_node.call("get_eye_height"))
		p3.global_position = Vector3(stream_focus_pos.x, stream_focus_pos.y - eye_h, stream_focus_pos.z)
		if player_node.has_method("set_camera_orbit"):
			var yaw_deg: float = rad_to_deg(atan2(-fwd.x, -fwd.z))
			var pitch_deg: float = rad_to_deg(asin(clampf(fwd.y, -0.99, 0.99)))
			player_node.call("set_camera_orbit", yaw_deg, pitch_deg, 0.0)

	var cam: Camera3D = _find_active_camera(world, player_node)
	if cam != null and is_instance_valid(cam):
		cam.fov = fov_deg
		cam.far = far_m
		cam.global_transform = Transform3D(cam_basis, cam_pos)

	return {"forward": fwd, "up": up_v, "right": right_v, "basis": cam_basis}


func _settle_all_subsystems_for_camera(
	world: Node,
	cam_xform: Transform3D,
	stream_focus_pos: Vector3,
	cam_pos: Vector3,
	fov_deg: float,
	eff_quality: String
) -> Dictionary:
	var t0_usec: int = Time.get_ticks_usec()
	var ts: Node = _get_node_prop(world, "_terrain_streamer")
	var ml: Node = _get_node_prop(world, "_micro_landscape")
	var ws: Node = _get_node_prop(world, "_world_stream")
	var hz: Node = _resolve_horizon_node_from_root(world)
	var hab_renderer: Node = _find_node_by_name(world, "SeedHabitatRenderer")

	var vp_size := Vector2i(1920, 1080)
	if world.is_inside_tree():
		var vp: Viewport = world.get_viewport()
		if vp != null:
			var rsz: Vector2 = vp.get_visible_rect().size
			if rsz.x >= 64.0 and rsz.y >= 64.0:
				vp_size = Vector2i(int(rsz.x), int(rsz.y))

	if ts != null and is_instance_valid(ts):
		ts.set("_v5_overrides", {})
		if ts.has_method("set_relief_quality_tier"):
			ts.call("set_relief_quality_tier", eff_quality)
		ts.set("_v5_max_dispatch_per_call", 32)
		ts.set("_v5_max_habitat_per_call", 12)
		ts.set("_v5_horizon_recenter_m", 256.0)

	if ml != null and is_instance_valid(ml):
		if ml.has_method("set_habitat_quality_tier"):
			ml.call("set_habitat_quality_tier", eff_quality)
		if ml.has_method("set_habitat_focus_position"):
			ml.call("set_habitat_focus_position", stream_focus_pos)
	if hab_renderer != null and is_instance_valid(hab_renderer):
		if hab_renderer.has_method("set_quality_tier"):
			hab_renderer.call("set_quality_tier", eff_quality)
		if hab_renderer.has_method("update_focus_position"):
			hab_renderer.call("update_focus_position", stream_focus_pos)

	# WP-070-D duck-typed visual focus request (has_method guard during Wave 1 parallel build)
	var used_req_focus: bool = false
	var focus_target: Node = null
	if world.has_method("request_visual_focus"):
		world.call("request_visual_focus", cam_xform, fov_deg, vp_size)
		used_req_focus = true
		focus_target = world
	elif ts != null and is_instance_valid(ts) and ts.has_method("request_visual_focus"):
		ts.call("request_visual_focus", cam_xform, fov_deg, vp_size)
		used_req_focus = true
		focus_target = ts

	var pump_target: Node = null
	if world.has_method("pump_visual_work"):
		pump_target = world
	elif ts != null and is_instance_valid(ts) and ts.has_method("pump_visual_work"):
		pump_target = ts

	var readiness_target: Node = null
	if world.has_method("get_visual_readiness"):
		readiness_target = world
	elif ts != null and is_instance_valid(ts) and ts.has_method("get_visual_readiness"):
		readiness_target = ts

	var has_v6_stream: bool = (ts != null and is_instance_valid(ts) and ts.has_method("stream_relief_v6_around"))
	var has_legacy_stream: bool = (ts != null and is_instance_valid(ts) and ts.has_method("stream_relief_around"))
	var used_pump: bool = false
	var used_v6_stream: bool = false
	var legacy_fallback_used: bool = false

	var ticks: int = 0
	var clean_idle_streak: int = 0
	var settled: bool = false
	var last_res: Dictionary = {}
	var last_v7_readiness: Dictionary = {}
	var last_pending_v7: bool = false

	if has_v6_stream or has_legacy_stream or pump_target != null or readiness_target != null:
		var focus_tile := Vector2i.ZERO
		var lod1_r: int = 2
		var hab_r: int = 4
		if ts != null and is_instance_valid(ts):
			if ts.has_method("world_to_chunk"):
				focus_tile = ts.call("world_to_chunk", stream_focus_pos) as Vector2i
			if ts.has_method("_get_v5_quality_config"):
				var qcfg: Dictionary = ts.call("_get_v5_quality_config") as Dictionary
				lod1_r = int(qcfg.get("lod1_radius", 2))
				hab_r = int(qcfg.get("habitat_radius", 4))
			_evict_habitat_outside_radius(ts, ml, hab_renderer, focus_tile, hab_r)

		while ticks < MAX_STREAM_TICKS:
			var refined_this_call: int = 0
			if pump_target != null:
				var p_v: Variant = pump_target.call("pump_visual_work", 50.0)
				used_pump = true
				if p_v is Dictionary:
					last_res = p_v as Dictionary
					refined_this_call = int(last_res.get("refined_this_call", last_res.get("refined_committed", 0)))

			# Always prefer v6 stream_relief_v6_around over legacy stream_relief_around!
			if has_v6_stream:
				var s_v6: Variant = ts.call("stream_relief_v6_around", stream_focus_pos, 1, 50.0)
				used_v6_stream = true
				if s_v6 is Dictionary:
					last_res = s_v6 as Dictionary
					refined_this_call = maxi(refined_this_call, int(last_res.get("refined_this_call", 0)))
			elif has_legacy_stream and pump_target == null:
				var s_v5: Variant = ts.call("stream_relief_around", stream_focus_pos, 1, 50.0)
				legacy_fallback_used = true
				if s_v5 is Dictionary:
					last_res = s_v5 as Dictionary

			ticks += 1

			var pending: int = int(last_res.get("pending_tiles", 0))
			var queued: int = int(last_res.get("queued_tiles", 0))
			var inflight: int = int(last_res.get("inflight_tiles", 0))
			var staging: int = int(last_res.get("staging_tiles", 0))
			var ready_q: int = int(last_res.get("ready_to_commit", 0))
			var hab_streamed: int = int(last_res.get("habitat_streamed", 0))
			var sync_built: int = int(last_res.get("sync_built", 0))
			var hz_rebuilt: bool = bool(last_res.get("horizon_rebuilt", false))

			var near_terrain_ok: bool = true if (ts == null or not is_instance_valid(ts)) else _check_near_terrain_lods_settled(ts, focus_tile, lod1_r)
			var near_hab_ok: bool = true if (ts == null or not is_instance_valid(ts)) else _check_near_habitat_settled(ts, focus_tile, hab_r)

			var v7_ready_ok: bool = true
			if readiness_target != null:
				var rd_v: Variant = readiness_target.call("get_visual_readiness")
				if rd_v is Dictionary:
					last_v7_readiness = _sanitize_dict_for_json(rd_v as Dictionary)
					v7_ready_ok = bool(last_v7_readiness.get("ready", last_v7_readiness.get("is_ready", false)))
				last_pending_v7 = bool(readiness_target.call("has_pending_visual_work")) if readiness_target.has_method("has_pending_visual_work") else false
				if last_pending_v7:
					v7_ready_ok = false

			var idle_now: bool = (
				pending == 0
				and queued == 0
				and inflight == 0
				and staging == 0
				and ready_q == 0
				and hab_streamed == 0
				and sync_built == 0
				and refined_this_call == 0
				and not hz_rebuilt
				and near_terrain_ok
				and near_hab_ok
				and v7_ready_ok
			)
			if idle_now:
				clean_idle_streak += 1
				if clean_idle_streak >= 3:
					settled = true
					break
			else:
				clean_idle_streak = 0
				if ready_q == 0 and staging == 0 and hab_streamed == 0 and refined_this_call == 0 and (pending > 0 or inflight > 0):
					OS.delay_msec(15)
	else:
		settled = true

	# Explicitly re-sync habitat focus
	if ml != null and is_instance_valid(ml):
		if ml.has_method("set_habitat_quality_tier"):
			ml.call("set_habitat_quality_tier", eff_quality)
		if ml.has_method("set_habitat_focus_position"):
			ml.call("set_habitat_focus_position", stream_focus_pos)
	if hab_renderer != null and is_instance_valid(hab_renderer) and hab_renderer.has_method("update_focus_position"):
		hab_renderer.call("update_focus_position", stream_focus_pos)
	if ts != null and is_instance_valid(ts):
		ts.set("_v5_last_habitat_focus_pos", stream_focus_pos)

	# Pump SeedWorldStream + SeedDistrictStreamerV2 + MegacityHlod at THIS camera focus
	if ws != null and is_instance_valid(ws):
		if ws.has_method("update_streaming"):
			ws.call("update_streaming", stream_focus_pos, eff_quality, 0.05)
			ws.call("update_streaming", stream_focus_pos, eff_quality, 0.0)
		if ws.has_method("get_district_streamer"):
			var ds_v: Variant = ws.call("get_district_streamer")
			if ds_v is Node and is_instance_valid(ds_v) and (ds_v as Node).has_method("update_streaming"):
				(ds_v as Node).call("update_streaming", stream_focus_pos, eff_quality, 0.0)
		if ws.has_method("get_hlod"):
			var hlod_v: Variant = ws.call("get_hlod")
			if hlod_v is Node and is_instance_valid(hlod_v) and (hlod_v as Node).has_method("update_for_camera"):
				(hlod_v as Node).call("update_for_camera", stream_focus_pos)

	# Explicitly rebuild Horizon rings atomically around cam_pos (0.000 m Horizon drift)
	var hz_tris: int = 0
	var hz_rings: int = 0
	if hz != null and is_instance_valid(hz) and hz.has_method("rebuild_relief_rings_atomic"):
		var ring0_outer: float = 256.0
		if ts != null and is_instance_valid(ts) and ts.has_method("_get_v5_ring0_outer_m"):
			ring0_outer = float(ts.call("_get_v5_ring0_outer_m"))
		var hz_res_v: Variant = hz.call("rebuild_relief_rings_atomic", cam_pos, ring0_outer)
		if hz_res_v is Dictionary:
			hz_tris = int((hz_res_v as Dictionary).get("total_triangles", 0))
			hz_rings = int((hz_res_v as Dictionary).get("ring_count", 0))
		if ts != null and is_instance_valid(ts):
			ts.set("_v5_horizon_built", true)
			ts.set("_v5_horizon_anchor_xz", Vector2(cam_pos.x, cam_pos.z))
			ts.set("_v5_horizon_last_ring0_m", ring0_outer)
			if ts.has_method("_sync_v5_aerial_uniforms"):
				ts.call("_sync_v5_aerial_uniforms")
	elif hz != null and is_instance_valid(hz) and hz.has_method("get_ring_stats"):
		var rstats: Dictionary = hz.call("get_ring_stats") as Dictionary
		hz_tris = int(rstats.get("total_triangles", 0))
		hz_rings = int(rstats.get("ring_count", 0))

	# Pull final streaming stats for refinement_readiness
	var final_v6_stats: Dictionary = last_res
	if ts != null and is_instance_valid(ts):
		if ts.has_method("get_v6_streaming_stats"):
			final_v6_stats = ts.call("get_v6_streaming_stats") as Dictionary
		elif ts.has_method("get_relief_streaming_stats"):
			final_v6_stats = ts.call("get_relief_streaming_stats") as Dictionary

	var api_mode: String = "no_streamer"
	if readiness_target != null:
		api_mode = "v07_visual_readiness"
	elif used_v6_stream:
		api_mode = "v06_stream_relief_v6_around"
	elif legacy_fallback_used:
		api_mode = "legacy_fallback"

	var elapsed_ms: float = float(Time.get_ticks_usec() - t0_usec) / 1000.0
	var settle_info: Dictionary = {
		"ticks": ticks,
		"settled": settled,
		"elapsed_ms": snappedf(elapsed_ms, 0.1),
		"loaded_tiles": int(final_v6_stats.get("loaded_tiles", 0)),
		"refined_tiles": int(final_v6_stats.get("refined_tiles", last_v7_readiness.get("refined_tiles", 0))),
		"habitat_tiles": int(final_v6_stats.get("habitat_tiles", 0)),
		"terrain_tris": int(final_v6_stats.get("terrain_tris", 0)),
		"horizon_tris": hz_tris,
		"horizon_rings": hz_rings,
	}
	var refinement_readiness: Dictionary = {
		"ready": settled and (not last_pending_v7),
		"api_mode": api_mode,
		"focus_api_target": str(focus_target.name) if focus_target != null else "",
		"used_request_visual_focus": used_req_focus,
		"used_pump_visual_work": used_pump,
		"used_get_visual_readiness": readiness_target != null,
		"used_stream_relief_v6_around": used_v6_stream,
		"legacy_fallback_used": legacy_fallback_used,
		"has_pending_visual_work": last_pending_v7 or (not settled),
		"ticks": ticks,
		"settled": settled,
		"timed_out": (not settled) and (ticks >= MAX_STREAM_TICKS),
		"pending_tiles": int(final_v6_stats.get("pending_tiles", last_v7_readiness.get("pending_tiles", 0))),
		"queued_tiles": int(final_v6_stats.get("queued_tiles", last_v7_readiness.get("queued_tiles", 0))),
		"inflight_tiles": int(final_v6_stats.get("inflight_tiles", last_v7_readiness.get("inflight_tiles", 0))),
		"staging_tiles": int(final_v6_stats.get("staging_tiles", last_v7_readiness.get("staging_tiles", 0))),
		"ready_to_commit": int(final_v6_stats.get("ready_to_commit", last_v7_readiness.get("ready_to_commit", 0))),
		"loaded_tiles": int(final_v6_stats.get("loaded_tiles", last_v7_readiness.get("loaded_tiles", 0))),
		"refined_tiles": int(final_v6_stats.get("refined_tiles", last_v7_readiness.get("refined_tiles", 0))),
		"refined_tris_total": int(final_v6_stats.get("refined_tris_total", 0)),
		"v6_refinement_enabled": bool(final_v6_stats.get("v6_active", false)),
		"habitat_tiles": int(final_v6_stats.get("habitat_tiles", 0)),
		"horizon_rings": hz_rings,
		"raw_readiness": last_v7_readiness,
	}
	return {"settle_info": settle_info, "refinement_readiness": refinement_readiness}


func _evict_habitat_outside_radius(
	ts: Node,
	ml: Node,
	hab_renderer: Node,
	focus_tile: Vector2i,
	hab_r: int
) -> void:
	var r2: int = hab_r * hab_r
	var loaded_v: Variant = ts.get("_v5_loaded_habitat_keys")
	if loaded_v is Dictionary:
		var loaded_hab: Dictionary = loaded_v as Dictionary
		var dirty_v: Variant = ts.get("_v5_dirty_habitat_keys")
		var dirty_hab: Dictionary = dirty_v as Dictionary if (dirty_v is Dictionary) else {}
		var to_drop: Array[String] = []
		for hk_v: Variant in loaded_hab.keys():
			var hk: String = str(hk_v)
			var raw_tc: Variant = loaded_hab[hk]
			var tc: Vector2i = Vector2i.ZERO
			if raw_tc is Vector2i:
				tc = raw_tc as Vector2i
			else:
				var hparts: PackedStringArray = hk.split("_")
				if hparts.size() != 2:
					continue
				tc = Vector2i(int(hparts[0]), int(hparts[1]))
			var dx: int = tc.x - focus_tile.x
			var dz: int = tc.y - focus_tile.y
			if dx * dx + dz * dz > r2:
				to_drop.append(hk)
		for hk: String in to_drop:
			loaded_hab.erase(hk)
			dirty_hab.erase(hk)
			if ml != null and is_instance_valid(ml) and ml.has_method("evict_habitat_tile_v5"):
				ml.call("evict_habitat_tile_v5", hk)
	if hab_renderer != null and is_instance_valid(hab_renderer) and hab_renderer.has_method("evict_tile"):
		var tiles_v: Variant = hab_renderer.get("_tiles")
		if tiles_v is Dictionary:
			var extra_drop: Array[String] = []
			for tk_v: Variant in (tiles_v as Dictionary).keys():
				var tk: String = str(tk_v)
				var parts: PackedStringArray = tk.split("_")
				if parts.size() == 2:
					var dx: int = int(parts[0]) - focus_tile.x
					var dz: int = int(parts[1]) - focus_tile.y
					if dx * dx + dz * dz > r2:
						extra_drop.append(tk)
			for tk: String in extra_drop:
				hab_renderer.call("evict_tile", tk)


func _check_near_terrain_lods_settled(ts: Node, focus_tile: Vector2i, lod1_r: int) -> bool:
	var res_v: Variant = ts.get("_v5_resident_tiles")
	if not (res_v is Dictionary):
		return true
	var resident: Dictionary = res_v as Dictionary
	var r2: int = lod1_r * lod1_r
	for dz: int in range(-lod1_r, lod1_r + 1):
		for dx: int in range(-lod1_r, lod1_r + 1):
			if dx * dx + dz * dz > r2:
				continue
			var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(focus_tile.x + dx, focus_tile.y + dz)
			if not resident.has(tkey):
				return false
			var rec: Dictionary = resident[tkey] as Dictionary
			if int(rec.get("lod", 99)) > 1:
				return false
	return true


func _check_near_habitat_settled(ts: Node, focus_tile: Vector2i, hab_r: int) -> bool:
	var res_v: Variant = ts.get("_v5_resident_tiles")
	var hab_v: Variant = ts.get("_v5_loaded_habitat_keys")
	if not (res_v is Dictionary) or not (hab_v is Dictionary):
		return true
	var resident: Dictionary = res_v as Dictionary
	var loaded_hab: Dictionary = hab_v as Dictionary
	var r2: int = hab_r * hab_r
	for dz: int in range(-hab_r, hab_r + 1):
		for dx: int in range(-hab_r, hab_r + 1):
			if dx * dx + dz * dz > r2:
				continue
			var tx: int = focus_tile.x + dx
			var tz: int = focus_tile.y + dz
			var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
			if not resident.has(tkey):
				continue
			var hkey: String = RELIEF_TILE_QUEUE_SCRIPT.habitat_key(tx, tz)
			if not loaded_hab.has(hkey):
				return false
	return true


func _audit_subsystem_focus_drift(world: Node, stream_focus_pos: Vector3, cam_pos: Vector3) -> Dictionary:
	var ts: Node = _get_node_prop(world, "_terrain_streamer")
	var ws: Node = _get_node_prop(world, "_world_stream")
	var hz: Node = _resolve_horizon_node_from_root(world)
	var hab_renderer: Node = _find_node_by_name(world, "SeedHabitatRenderer")
	var player_node: Node = world.get_node_or_null("Player")
	var cam: Camera3D = _find_active_camera(world, player_node)

	var subsystems: Dictionary = {}
	var max_drift: float = 0.0
	var primary_actual: Vector3 = stream_focus_pos

	if ts != null and is_instance_valid(ts):
		var tf_v: Variant = ts.get("_v5_last_focus_pos")
		var tf: Vector3 = tf_v as Vector3 if (tf_v is Vector3) else stream_focus_pos
		var td: float = tf.distance_to(stream_focus_pos)
		primary_actual = tf
		max_drift = maxf(max_drift, td)
		subsystems["terrain_streamer"] = {"pos": _vec3_arr(tf), "drift_m": _r4(td)}

	if hab_renderer != null and is_instance_valid(hab_renderer) and hab_renderer.has_method("get_active_stats"):
		var hst: Dictionary = hab_renderer.call("get_active_stats") as Dictionary
		var hf_v: Variant = hst.get("focus_position", stream_focus_pos)
		var hf: Vector3 = hf_v as Vector3 if (hf_v is Vector3) else stream_focus_pos
		var hd: float = hf.distance_to(stream_focus_pos)
		max_drift = maxf(max_drift, hd)
		subsystems["habitat_renderer"] = {"pos": _vec3_arr(hf), "drift_m": _r4(hd)}

	if ws != null and is_instance_valid(ws) and ws.has_method("get_district_streamer"):
		var ds_v: Variant = ws.call("get_district_streamer")
		if ds_v is Node and is_instance_valid(ds_v):
			var df_v: Variant = (ds_v as Node).get("_last_camera_pos")
			var df: Vector3 = df_v as Vector3 if (df_v is Vector3) else stream_focus_pos
			var dd: float = df.distance_to(stream_focus_pos)
			max_drift = maxf(max_drift, dd)
			subsystems["district_streamer"] = {"pos": _vec3_arr(df), "drift_m": _r4(dd)}

	if hz != null and is_instance_valid(hz):
		var hzf_v: Variant = hz.get("_last_camera_pos")
		var hzf: Vector3 = hzf_v as Vector3 if (hzf_v is Vector3) else cam_pos
		var hzd: float = hzf.distance_to(cam_pos)
		max_drift = maxf(max_drift, hzd)
		subsystems["horizon"] = {"pos": _vec3_arr(hzf), "drift_m": _r4(hzd)}

	if cam != null and is_instance_valid(cam):
		var cf: Vector3 = cam.global_position
		var cd: float = cf.distance_to(cam_pos)
		max_drift = maxf(max_drift, cd)
		subsystems["camera_3d"] = {"pos": _vec3_arr(cf), "drift_m": _r4(cd)}

	return {
		"actual_focus_pos": _vec3_arr(primary_actual),
		"focus_drift_m": _r4(max_drift),
		"subsystems": subsystems,
	}


func _collect_active_terrain_lods(world: Node, stream_focus_pos: Vector3) -> Dictionary:
	var ts: Node = _get_node_prop(world, "_terrain_streamer")
	var hz: Node = _resolve_horizon_node_from_root(world)
	var counts_by_lod: Dictionary = {"lod0": 0, "lod1": 0, "lod2": 0, "lod3": 0}
	var near_tiles: Array[Dictionary] = []
	var focus_tile := Vector2i.ZERO
	var lod1_r: int = 2
	var underfoot_key: String = ""
	var underfoot_lod: int = -1
	var near_lod0: int = 0
	var near_lod1: int = 0
	var near_coarse: int = 0
	var near_max_lod: int = -1
	var total_resident: int = 0
	var refined_count: int = 0

	if ts != null and is_instance_valid(ts):
		if ts.has_method("world_to_chunk"):
			focus_tile = ts.call("world_to_chunk", stream_focus_pos) as Vector2i
		if ts.has_method("_get_v5_quality_config"):
			var qcfg: Dictionary = ts.call("_get_v5_quality_config") as Dictionary
			lod1_r = int(qcfg.get("lod1_radius", 2))
		underfoot_key = RELIEF_TILE_QUEUE_SCRIPT.tile_key(focus_tile.x, focus_tile.y)
		var res_v: Variant = ts.get("_v5_resident_tiles")
		if res_v is Dictionary:
			var resident: Dictionary = res_v as Dictionary
			total_resident = resident.size()
			var r2: int = lod1_r * lod1_r
			var keys: Array = resident.keys()
			keys.sort()
			for k_v: Variant in keys:
				var rec: Dictionary = resident[k_v] as Dictionary
				var lod_i: int = clampi(int(rec.get("lod", 3)), 0, 3)
				var lkey: String = "lod%d" % lod_i
				counts_by_lod[lkey] = int(counts_by_lod.get(lkey, 0)) + 1
				if bool(rec.get("refined", false)):
					refined_count += 1
				var tx: int = int(rec.get("tile_x", 0))
				var tz: int = int(rec.get("tile_z", 0))
				if str(k_v) == underfoot_key:
					underfoot_lod = lod_i
				var dx: int = tx - focus_tile.x
				var dz: int = tz - focus_tile.y
				if dx * dx + dz * dz <= r2:
					if lod_i == 0:
						near_lod0 += 1
					elif lod_i == 1:
						near_lod1 += 1
					else:
						near_coarse += 1
					near_max_lod = maxi(near_max_lod, lod_i)
					near_tiles.append({
						"key": str(k_v),
						"tile_x": tx,
						"tile_z": tz,
						"lod": lod_i,
						"refined": bool(rec.get("refined", false)),
						"voxel_size_m": LOD_VOXEL_SIZES_M[lod_i],
						"triangle_count": int(rec.get("triangle_count", 0)),
					})

	var hz_rings: int = 0
	var hz_tris: int = 0
	var hz_anchor: Array = [0.0, 0.0]
	if hz != null and is_instance_valid(hz):
		if hz.has_method("get_ring_stats"):
			var rstats: Dictionary = hz.call("get_ring_stats") as Dictionary
			hz_rings = int(rstats.get("ring_count", 0))
			hz_tris = int(rstats.get("total_triangles", 0))
		var lc_v: Variant = hz.get("_last_camera_pos")
		if lc_v is Vector3:
			var lc: Vector3 = lc_v as Vector3
			hz_anchor = [_r4(lc.x), _r4(lc.z)]

	return {
		"focus_tile": [focus_tile.x, focus_tile.y],
		"total_resident_tiles": total_resident,
		"refined_tiles": refined_count,
		"counts_by_lod": counts_by_lod,
		"underfoot_tile_key": underfoot_key,
		"underfoot_lod": underfoot_lod,
		"underfoot_voxel_size_m": LOD_VOXEL_SIZES_M[underfoot_lod] if (underfoot_lod >= 0 and underfoot_lod <= 3) else -1.0,
		"near_field_radius_tiles": lod1_r,
		"near_field_tile_count": near_tiles.size(),
		"near_field_lod0_count": near_lod0,
		"near_field_lod1_count": near_lod1,
		"near_field_lod01_count": near_lod0 + near_lod1,
		"near_field_coarse_count": near_coarse,
		"near_field_max_lod": near_max_lod,
		"near_field_tiles": near_tiles,
		"horizon_ring_count": hz_rings,
		"horizon_triangles": hz_tris,
		"horizon_anchor_xz": hz_anchor,
	}


func _collect_active_habitat_lods(world: Node, stream_focus_pos: Vector3) -> Dictionary:
	var hab_renderer: Node = _find_node_by_name(world, "SeedHabitatRenderer")
	var out: Dictionary = {
		"tile_count": 0,
		"tiles_near_camera_count": 0,
		"tiles_near_camera_keys": [],
		"focus_position": _vec3_arr(stream_focus_pos),
		"near_glb_batch_count": 0,
		"near_glb_instance_count": 0,
		"crown_proxy_batch_count": 0,
		"crown_proxy_count": 0,
		"visible_grass_instance_count": 0,
		"resolved_catalog_species_count": 0,
		"fallback_species_count": 0,
		"by_mode": {},
		"by_export_lod": {},
	}
	if hab_renderer == null or not is_instance_valid(hab_renderer):
		return out

	if hab_renderer.has_method("get_active_stats"):
		var hst: Dictionary = hab_renderer.call("get_active_stats") as Dictionary
		out["tile_count"] = int(hst.get("tile_count", 0))
		var fp_v: Variant = hst.get("focus_position", stream_focus_pos)
		if fp_v is Vector3:
			out["focus_position"] = _vec3_arr(fp_v as Vector3)
		out["near_glb_batch_count"] = int(hst.get("near_glb_batch_count", 0))
		out["near_glb_instance_count"] = int(hst.get("near_glb_instance_count", 0))
		out["crown_proxy_batch_count"] = int(hst.get("crown_proxy_batch_count", 0))
		out["crown_proxy_count"] = int(hst.get("crown_proxy_count", 0))
		out["visible_grass_instance_count"] = int(hst.get("visible_grass_instance_count", 0))
		out["resolved_catalog_species_count"] = int(hst.get("resolved_catalog_species_count", 0))
		out["fallback_species_count"] = int(hst.get("fallback_species_count", 0))

	var near_keys: Array[String] = []
	var tiles_v: Variant = hab_renderer.get("_tiles")
	if tiles_v is Dictionary:
		var tmap: Dictionary = tiles_v as Dictionary
		for tk_v: Variant in tmap.keys():
			var rec: Dictionary = tmap[tk_v] as Dictionary
			var cpos: Vector3 = rec.get("center_pos", Vector3.ZERO) as Vector3
			var d_xz: float = Vector2(cpos.x - stream_focus_pos.x, cpos.z - stream_focus_pos.z).length()
			if d_xz <= 96.0:
				near_keys.append(str(tk_v))
	near_keys.sort()
	out["tiles_near_camera_count"] = near_keys.size()
	out["tiles_near_camera_keys"] = near_keys
	return out


func _collect_district_streaming_metrics(world: Node) -> Dictionary:
	var ws: Node = _get_node_prop(world, "_world_stream")
	if ws != null and is_instance_valid(ws) and ws.has_method("get_district_streamer"):
		var ds_v: Variant = ws.call("get_district_streamer")
		if ds_v is Node and is_instance_valid(ds_v) and (ds_v as Node).has_method("get_metrics"):
			var dm: Dictionary = (ds_v as Node).call("get_metrics") as Dictionary
			return {
				"primary_zone": str(dm.get("primary_zone", "")),
				"active_zones": dm.get("active_zones", []),
				"adjacent_zones": dm.get("adjacent_zones", []),
				"loaded_buildings": int(dm.get("loaded_buildings", 0)),
				"monumental_visible": int(dm.get("monumental_visible", 0)),
				"skyline_protected_visible": int(dm.get("skyline_protected_visible", 0)),
				"current_draw_calls": int(dm.get("current_draw_calls", 0)),
			}
	return {}


# ============================================================================
# Binary World Dump Mesh, MultiMesh & Habitat Serializers
# ============================================================================

func _index_multimesh_nodes_by_path(node: Node, parent_path: String, out_map: Dictionary) -> void:
	if node == null or not is_instance_valid(node):
		return
	var np: String = str(node.name) if parent_path.is_empty() else ("%s/%s" % [parent_path, str(node.name)])
	if node is MultiMeshInstance3D:
		out_map[np] = node
	for ch: Node in node.get_children():
		_index_multimesh_nodes_by_path(ch, np, out_map)


func _collect_viewmodel_mesh_candidates(root_node: Node, camera_mask: int, out_candidates: Array[Dictionary]) -> void:
	var vm := _find_node_by_name(root_node, "FirstPersonViewmodelRoot") as Node3D
	if vm == null or not vm.is_visible_in_tree():
		return
	var hand_root: Node = vm.get_node_or_null("ViewmodelRig/SculptedHandsRig")
	var weapon_root: Node = vm.get_node_or_null("ViewmodelRig/RightGripAnchor")
	for role: String in ["hand", "weapon"]:
		var role_root: Node = hand_root if role == "hand" else weapon_root
		if role_root == null:
			continue
		for child: Node in role_root.find_children("*", "MeshInstance3D", true, false):
			var mesh_node: MeshInstance3D = child as MeshInstance3D
			if not mesh_node.is_visible_in_tree() or mesh_node.mesh == null or (camera_mask & mesh_node.layers) == 0:
				continue
			var source_path: String = ""
			var origin: Node = mesh_node
			while origin != null and origin != vm:
				source_path = str(origin.get_meta("glb_path", ""))
				if not source_path.is_empty():
					break
				origin = origin.get_parent()
			if source_path.is_empty() and mesh_node.mesh.resource_path.contains(".glb"):
				source_path = mesh_node.mesh.resource_path.get_slice("::", 0)
			var node_path: String = _compute_node_path_from_root(mesh_node, root_node)
			out_candidates.append({
				"node": mesh_node,
				"node_path": node_path,
				"geometry_instance_id": make_geometry_instance_id("viewmodel_mesh", node_path),
				"visibility_reason": "visible_viewmodel",
				"world_xform": mesh_node.global_transform,
				"viewmodel_role": role,
				"source_glb_path": source_path,
			})


func _collect_world_mesh_candidates(
	node: Node,
	parent_path: String,
	inside_glb: bool,
	effective_visible: bool,
	world_xform: Transform3D,
	is_in_tree: bool,
	frustum_active: bool,
	frustum: Dictionary,
	out_candidates: Array[Dictionary]
) -> void:
	if node == null or not is_instance_valid(node):
		return
	var nname: String = str(node.name)
	if nname in EXCLUDED_SUBTREE_NAMES or nname == "SeedHabitatRenderer" or nname.begins_with("_RetiringHorizonRing_"):
		return
	var cur_vis: bool = effective_visible
	var cur_xf: Transform3D = world_xform
	if node is Node3D:
		var n3: Node3D = node as Node3D
		cur_vis = cur_vis and n3.visible
		if not cur_vis:
			return
		cur_xf = n3.global_transform if (is_in_tree and n3.is_inside_tree()) else (cur_xf * n3.transform)

	var node_path: String = nname if parent_path.is_empty() else ("%s/%s" % [parent_path, nname])
	var is_extracted_rotor: bool = (nname == "CatalogExtractedWaterwheelRotor")
	var is_glb_root: bool = inside_glb or (
		(not is_extracted_rotor)
		and (
			(node.has_meta("glb_path") and not str(node.get_meta("glb_path", "")).is_empty())
			or (node.has_meta("entry_id") and str(node.get_meta("hydrated_from", "")) in ["catalog", "m1_samples", "spike"])
		)
	)
	if is_glb_root:
		return

	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var world_aabb: AABB = cur_xf * mi.mesh.get_aabb()
			var vis_r: String = "visible_no_camera_cull"
			if frustum_active and bool(frustum.get("valid", false)):
				var cam_p: Vector3 = frustum["pos"] as Vector3
				var d_mm: Vector2 = _aabb_min_max_distance_to_point(world_aabb, cam_p)
				if mi.visibility_range_end > 0.0 and d_mm.x > (mi.visibility_range_end + mi.visibility_range_end_margin):
					vis_r = "outside_visibility_range"
				elif mi.visibility_range_begin > 0.0 and d_mm.y < maxf(0.0, mi.visibility_range_begin - mi.visibility_range_begin_margin):
					vis_r = "outside_visibility_range"
				else:
					vis_r = classify_aabb_against_frustum(world_aabb, frustum)
			if vis_r == "visible_in_frustum" or vis_r == "visible_no_camera_cull":
				out_candidates.append({
					"node": mi,
					"node_path": node_path,
					"geometry_instance_id": make_geometry_instance_id("mesh", node_path),
					"visibility_reason": vis_r,
					"world_xform": cur_xf,
				})

	for ch: Node in node.get_children():
		_collect_world_mesh_candidates(ch, node_path, false, cur_vis, cur_xf, is_in_tree, frustum_active, frustum, out_candidates)


func _serialize_dump_mesh_instance(
	mi: MeshInstance3D,
	node_path: String,
	geometry_instance_id: String,
	visibility_reason: String,
	xf: Transform3D,
	default_rev: int,
	tri_telemetry: Dictionary,
	mesh_counts: Dictionary
) -> Dictionary:
	var mesh: Mesh = mi.mesh
	var nname: String = str(mi.name)
	var parent_n: Node = mi.get_parent()
	var parent_name: String = str(parent_n.name) if parent_n != null else ""
	var path_lower: String = node_path.to_lower()

	var is_v5_terrain: bool = path_lower.contains("proceduralterrainchunks") or nname == "VoxelSurfaceMesh"
	var is_horizon_terrain: bool = (nname == "TerrainSkirtMesh" or (path_lower.contains("horizonring") and not path_lower.contains("water")))
	var is_masonry: bool = path_lower.contains("mountaincitypatch")
	var is_water: bool = path_lower.contains("water") and not path_lower.contains("waterfall") and not path_lower.contains("waterwheel")
	var is_waterfall: bool = path_lower.contains("waterfall")

	var surfaces: Array[Dictionary] = _serialize_dump_mesh_surfaces(
		mesh, mi.material_override, mi, nname, parent_name, node_path, xf, is_v5_terrain or is_horizon_terrain
	)
	if surfaces.is_empty():
		return {}

	var tris: int = 0
	var has_sem: bool = false
	for sf: Dictionary in surfaces:
		var idxd: Dictionary = sf.get("idx", {}) as Dictionary
		var posd: Dictionary = sf.get("pos", {}) as Dictionary
		var ic: int = int(idxd.get("count", 0))
		tris += (ic / 3) if ic > 0 else (int(posd.get("count", 0)) / 9)
		if bool(sf.get("has_semantic_channels", false)):
			has_sem = true

	var category: String = "other"
	if is_v5_terrain:
		category = "terrain"
		tri_telemetry["terrain"] = int(tri_telemetry["terrain"]) + tris
		mesh_counts["terrain_chunks"] = int(mesh_counts["terrain_chunks"]) + 1
		if has_sem:
			mesh_counts["terrain_semantic_chunks"] = int(mesh_counts["terrain_semantic_chunks"]) + 1
	elif is_horizon_terrain:
		category = "horizon"
		tri_telemetry["horizon"] = int(tri_telemetry["horizon"]) + tris
		mesh_counts["horizon_rings"] = int(mesh_counts["horizon_rings"]) + 1
	elif is_masonry:
		category = "masonry"
		tri_telemetry["masonry"] = int(tri_telemetry["masonry"]) + tris
		mesh_counts["masonry_meshes"] = int(mesh_counts["masonry_meshes"]) + 1
	elif is_water or is_waterfall:
		category = "water"
		tri_telemetry["water"] = int(tri_telemetry["water"]) + tris
	elif path_lower.contains("capitalterrace"):
		category = "capital_outer"
		tri_telemetry["capital_outer"] = int(tri_telemetry["capital_outer"]) + tris
	else:
		category = "props_arraymesh"
		tri_telemetry["props_arraymesh"] = int(tri_telemetry["props_arraymesh"]) + tris

	var tag: String = _infer_dump_tag(nname, parent_name, path_lower)
	var ring_idx: int = int(mi.get_meta("horizon_ring_index", parent_n.get_meta("horizon_ring_index", 0) if parent_n != null else 0))
	var lod_idx: int = int(mi.get_meta("lod", mi.get_meta("lod_level", parent_n.get_meta("lod", 0) if parent_n != null else 0)))
	var node_rev: int = int(mi.get_meta("surface_revision", mi.get_meta("revision", parent_n.get_meta("revision", default_rev) if parent_n != null else default_rev)))
	var sf0: Dictionary = surfaces[0]

	return {
		"geometry_instance_id": geometry_instance_id,
		"godot_instance_id": mi.get_instance_id(),
		"tag": tag,
		"category": category,
		"name": nname,
		"node_path": node_path,
		"horizon_ring_index": ring_idx,
		"lod_index": lod_idx,
		"material_key": str(sf0.get("material_key", "")),
		"alpha_mode": str(sf0.get("alpha_mode", "opaque")),
		"alpha_cutoff": float(sf0.get("alpha_cutoff", 0.0)),
		"cast_shadow": bool(sf0.get("cast_shadow", true)),
		"cast_shadow_mode": str(sf0.get("cast_shadow_mode", "on")),
		"receive_shadow": bool(sf0.get("receive_shadow", true)),
		"visibility_reason": visibility_reason,
		"surface_revision": node_rev,
		"xform": [
			xf.basis.x.x, xf.basis.x.y, xf.basis.x.z,
			xf.basis.y.x, xf.basis.y.y, xf.basis.y.z,
			xf.basis.z.x, xf.basis.z.y, xf.basis.z.z,
			xf.origin.x, xf.origin.y, xf.origin.z,
		],
		"surfaces": surfaces,
	}


func _serialize_dump_mesh_surfaces(
	mesh: Mesh,
	mat_override: Material,
	geo: GeometryInstance3D,
	nname: String,
	parent_name: String,
	node_path: String,
	world_xf: Transform3D,
	export_semantic: bool
) -> Array[Dictionary]:
	var surfaces: Array[Dictionary] = []
	var mi: MeshInstance3D = geo as MeshInstance3D if (geo is MeshInstance3D) else null
	for si: int in range(mesh.get_surface_count()):
		var arrays: Array = mesh.surface_get_arrays(si)
		if arrays.size() <= Mesh.ARRAY_VERTEX:
			continue
		var verts_raw: Variant = arrays[Mesh.ARRAY_VERTEX]
		if not (verts_raw is PackedVector3Array) or (verts_raw as PackedVector3Array).is_empty():
			continue
		var verts: PackedVector3Array = verts_raw as PackedVector3Array
		var pos_ref: Dictionary = _append_vec3_array(verts)

		var norms := PackedVector3Array()
		var nrm_ref: Dictionary = {"off": -1, "count": 0}
		if arrays.size() > Mesh.ARRAY_NORMAL and arrays[Mesh.ARRAY_NORMAL] is PackedVector3Array and not (arrays[Mesh.ARRAY_NORMAL] as PackedVector3Array).is_empty():
			norms = arrays[Mesh.ARRAY_NORMAL] as PackedVector3Array
			nrm_ref = _append_vec3_array(norms)

		var uvs := PackedVector2Array()
		var uv_ref: Dictionary = {"off": -1, "count": 0}
		if arrays.size() > Mesh.ARRAY_TEX_UV and arrays[Mesh.ARRAY_TEX_UV] is PackedVector2Array and not (arrays[Mesh.ARRAY_TEX_UV] as PackedVector2Array).is_empty():
			uvs = arrays[Mesh.ARRAY_TEX_UV] as PackedVector2Array
			uv_ref = _append_vec2_array(uvs)

		var raw_cols := PackedColorArray()
		if arrays.size() > Mesh.ARRAY_COLOR and arrays[Mesh.ARRAY_COLOR] is PackedColorArray and not (arrays[Mesh.ARRAY_COLOR] as PackedColorArray).is_empty():
			raw_cols = arrays[Mesh.ARRAY_COLOR] as PackedColorArray

		var custom0_ref: Dictionary = {"off": -1, "count": 0}
		var custom1_ref: Dictionary = {"off": -1, "count": 0}
		var c0_arr := PackedFloat32Array()
		var c1_arr := PackedFloat32Array()
		var has_sem: bool = false
		if export_semantic and arrays.size() > Mesh.ARRAY_CUSTOM1:
			c0_arr = _as_f32_custom(arrays[Mesh.ARRAY_CUSTOM0])
			c1_arr = _as_f32_custom(arrays[Mesh.ARRAY_CUSTOM1])
			if c0_arr.size() == verts.size() * 4 and c1_arr.size() == verts.size() * 4:
				custom0_ref = _append_f32_array(c0_arr)
				custom1_ref = _append_f32_array(c1_arr)
				has_sem = true

		var col4_ref: Dictionary = {"off": -1, "count": 0}
		var col_ref: Dictionary = {"off": -1, "count": 0}
		if not raw_cols.is_empty():
			if export_semantic:
				col4_ref = _append_color_rgba_array(raw_cols)
			if has_sem:
				var eval_cols: PackedColorArray = evaluate_v5_semantic_vertex_colors(
					verts, norms, raw_cols, c0_arr, c1_arr, world_xf
				)
				col_ref = _append_color_rgb_array(eval_cols)
			else:
				col_ref = _append_color_rgb_array(raw_cols)
		elif has_sem:
			var eval_cols2: PackedColorArray = evaluate_v5_semantic_vertex_colors(
				verts, norms, PackedColorArray(), c0_arr, c1_arr, world_xf
			)
			col_ref = _append_color_rgb_array(eval_cols2)
			col4_ref = _append_color_rgba_array(eval_cols2)

		var idx_arr := PackedInt32Array()
		var idx_ref: Dictionary = {"off": -1, "count": 0}
		if arrays.size() > Mesh.ARRAY_INDEX and arrays[Mesh.ARRAY_INDEX] is PackedInt32Array and not (arrays[Mesh.ARRAY_INDEX] as PackedInt32Array).is_empty():
			idx_arr = arrays[Mesh.ARRAY_INDEX] as PackedInt32Array
			idx_ref = _append_u32_array(idx_arr)

		var mat_res: Material = mat_override
		if mat_res == null and mi != null:
			mat_res = mi.get_surface_override_material(si)
		if mat_res == null:
			mat_res = mesh.surface_get_material(si)

		var baked_uv_albedo: bool = false
		var is_viewmodel: bool = node_path.contains("/FirstPersonViewmodelRoot/")
		if (col_ref["count"] == 0 or is_viewmodel) and not uvs.is_empty() and mat_res != null:
			var baked_cols: PackedColorArray = _bake_uv_albedo_colors(uvs, mat_res)
			if not baked_cols.is_empty():
				col_ref = _append_color_rgb_array(baked_cols)
				baked_uv_albedo = true

		var mat_fid: Dictionary = _inspect_and_register_material(mat_res, geo, mesh, si, node_path)
		var mat_hint: Dictionary = _extract_dump_material_hint(mat_res, mat_fid, nname, parent_name, col_ref["count"] > 0, has_sem)
		if is_viewmodel and baked_uv_albedo:
			mat_hint["use_vcol"] = true
			mat_hint["color_source"] = "baked_live_albedo_texture"
			if mat_res is ShaderMaterial:
				mat_hint["color"] = [1.0, 1.0, 1.0, 1.0]

		var hc := HashingContext.new()
		hc.start(HashingContext.HASH_SHA256)
		hc.update(verts.to_byte_array())
		if not norms.is_empty():
			hc.update(norms.to_byte_array())
		if not uvs.is_empty():
			hc.update(uvs.to_byte_array())
		if not idx_arr.is_empty():
			hc.update(idx_arr.to_byte_array())
		var surf_content_hash: String = hc.finish().hex_encode()

		surfaces.append({
			"pos": pos_ref,
			"nrm": nrm_ref,
			"uv": uv_ref,
			"col": col_ref,
			"col4": col4_ref,
			"custom0": custom0_ref,
			"custom1": custom1_ref,
			"idx": idx_ref,
			"has_uv": uv_ref["count"] > 0,
			"has_semantic_channels": has_sem,
			"material_key": str(mat_fid["material_key"]),
			"alpha_mode": str(mat_fid["alpha_mode"]),
			"alpha_cutoff": float(mat_fid["alpha_cutoff"]),
			"cast_shadow": bool(mat_fid["cast_shadow"]),
			"cast_shadow_mode": str(mat_fid["cast_shadow_mode"]),
			"receive_shadow": bool(mat_fid["receive_shadow"]),
			"water_domain": str(mat_fid["water_domain"]),
			"geometry_content_hash": surf_content_hash,
			"mat": mat_hint,
		})
	return surfaces


func _collect_habitat_batches_for_dump(
	root_node: Node,
	hab_renderer: Node,
	cam_pos: Vector3,
	frustum_active: bool,
	frustum: Dictionary,
	default_rev: int,
	glb_inst_groups: Dictionary,
	seen_hab_keys: Dictionary,
	exported_mm_paths: Dictionary,
	out_multimeshes: Array[Dictionary],
	tri_telemetry: Dictionary,
	mesh_counts: Dictionary,
	exported_asset_id_set: Dictionary,
	missing_asset_details: Array[Dictionary],
	habitat_export_lod_counts: Dictionary,
	habitat_mode_counts: Dictionary
) -> void:
	var tiles_map: Dictionary = {}
	var tiles_v: Variant = hab_renderer.get("_tiles")
	if tiles_v is Dictionary:
		tiles_map = tiles_v as Dictionary

	var hab_root_path: String = _compute_node_path_from_root(hab_renderer, root_node)
	var candidates: Array[Dictionary] = []
	var stack: Array[Dictionary] = [{"node": hab_renderer, "path": hab_root_path, "vis": true, "xform": _compute_node_world_xform(hab_renderer, root_node)}]
	while not stack.is_empty():
		var item: Dictionary = stack.pop_back() as Dictionary
		var cur: Node = item["node"] as Node
		var cpath: String = str(item["path"])
		var cvis: bool = bool(item["vis"])
		var cxf: Transform3D = item["xform"] as Transform3D
		if cur is Node3D and cur != hab_renderer:
			var n3: Node3D = cur as Node3D
			cvis = cvis and n3.visible
			cxf = n3.global_transform if (root_node.is_inside_tree() and n3.is_inside_tree()) else (cxf * n3.transform)
		if cur is MultiMeshInstance3D:
			candidates.append({"node": cur as MultiMeshInstance3D, "path": cpath, "vis": cvis, "xform": cxf})
		for ch: Node in cur.get_children():
			stack.append({"node": ch, "path": "%s/%s" % [cpath, str(ch.name)], "vis": cvis, "xform": cxf})

	# Sort deterministically by (visible desc, canonical lod priority, canonical node_path)
	candidates.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var va: bool = bool(a["vis"])
		var vb: bool = bool(b["vis"])
		if va != vb:
			return va
		var ma: MultiMeshInstance3D = a["node"] as MultiMeshInstance3D
		var mb: MultiMeshInstance3D = b["node"] as MultiMeshInstance3D
		var pa: int = _habitat_lod_sort_priority(str(ma.get_meta("habitat_lod", "")))
		var pb: int = _habitat_lod_sort_priority(str(mb.get_meta("habitat_lod", "")))
		if pa != pb:
			return pa < pb
		return str(a["path"]) < str(b["path"])
	)

	var seen_species: Dictionary = {}
	for cand: Dictionary in candidates:
		var mmi: MultiMeshInstance3D = cand["node"] as MultiMeshInstance3D
		var mpath: String = str(cand["path"])
		var vis_in_tree: bool = bool(cand["vis"])
		var world_xf: Transform3D = cand["xform"] as Transform3D
		if not vis_in_tree or mmi.multimesh == null:
			continue
		var mm: MultiMesh = mmi.multimesh
		var active_cnt: int = mm.instance_count
		if mm.visible_instance_count >= 0:
			active_cnt = mini(active_cnt, mm.visible_instance_count)
		if active_cnt <= 0:
			continue

		var part_info: Dictionary = _parse_multimesh_part_suffix(str(mmi.name))
		if int(part_info.get("part_index", 0)) > 0:
			continue

		var tile_key: String = str(mmi.get_meta("habitat_tile_key", ""))
		var layer: int = int(mmi.get_meta("habitat_layer", -1))
		var species_id: String = str(mmi.get_meta("species_id", mmi.get_meta("entry_id", str(mmi.name))))
		var raw_lod_tag: String = str(mmi.get_meta("habitat_lod", ""))
		var tile_dist_m: float = -1.0
		if tiles_map.has(tile_key):
			var trec: Dictionary = tiles_map[tile_key] as Dictionary
			var cpos: Vector3 = trec.get("center_pos", Vector3.ZERO) as Vector3
			tile_dist_m = Vector2(cpos.x - cam_pos.x, cpos.z - cam_pos.z).length()

		var lod_info: Dictionary = normalize_habitat_lod_tag(raw_lod_tag, mmi, tile_dist_m)
		var honest_lod: int = int(lod_info["lod_index"])
		var norm_lod_tag: String = str(lod_info["lod_tag"])
		var mode_key: String = str(lod_info["habitat_mode"])
		var is_grass_card: bool = bool(lod_info["is_grass_card"])
		var is_crown_proxy: bool = bool(lod_info["is_crown_proxy"])

		# Deduplicate per (tile_key, layer, species_id, norm_lod_tag) so multiple active LOD buckets coexist cleanly!
		var dedup_k: String = "%s::%d::%s::%s" % [tile_key, layer, species_id, norm_lod_tag]
		if seen_hab_keys.has(dedup_k):
			continue

		var unpacked: Dictionary = _unpack_multimesh_transforms(mmi, mm, species_id, world_xf, active_cnt)
		var t12_arr: Array = unpacked["transforms_12"] as Array
		if t12_arr.size() < 12:
			continue
		var cols_rgba_arr: Array = unpacked["colors_rgba"] as Array
		var cust4_arr: Array = unpacked["custom_data_4"] as Array
		var has_col4: bool = bool(unpacked["has_colors"]) and cols_rgba_arr.size() >= active_cnt * 4
		var has_cust4: bool = bool(unpacked["has_custom_data"]) and cust4_arr.size() >= active_cnt * 4

		# Frustum check on MultiMesh union bounds
		var vis_reason: String = "visible_no_camera_cull"
		if frustum_active and bool(frustum.get("valid", false)):
			var union_b: AABB = _compute_transforms12_aabb(t12_arr, active_cnt, mm.mesh.get_aabb() if mm.mesh != null else AABB(Vector3(-0.5, 0.0, -0.5), Vector3(1.0, 1.0, 1.0)))
			var cam_p: Vector3 = frustum["pos"] as Vector3
			var d_mm: Vector2 = _aabb_min_max_distance_to_point(union_b, cam_p)
			if mmi.visibility_range_end > 0.0 and d_mm.x > (mmi.visibility_range_end + mmi.visibility_range_end_margin):
				habitat_mode_counts["culled"] = int(habitat_mode_counts.get("culled", 0)) + active_cnt
				continue
			vis_reason = classify_aabb_against_frustum(union_b, frustum)
			if vis_reason != "visible_in_frustum":
				habitat_mode_counts["culled"] = int(habitat_mode_counts.get("culled", 0)) + active_cnt
				continue

		var mmi_gid: String = make_geometry_instance_id("mm", mpath)
		var mat_res: Material = _pick_primary_material(mmi, mm.mesh)
		var mat_fid: Dictionary = _inspect_and_register_material(mat_res, mmi, mm.mesh, 0, mpath)
		var glb_res_path: String = str(mmi.get_meta("glb_path", ""))
		var abs_glb: String = ProjectSettings.globalize_path(glb_res_path) if not glb_res_path.is_empty() else ""
		var node_rev: int = int(mmi.get_meta("surface_revision", mmi.get_meta("revision", default_rev)))

		if is_grass_card:
			seen_hab_keys[dedup_k] = true
			exported_mm_paths[mpath] = true
			if mm.mesh == null:
				continue
			var sub_xfs := PackedFloat32Array()
			sub_xfs.resize(active_cnt * 12)
			for i: int in range(active_cnt * 12):
				sub_xfs[i] = float(t12_arr[i])
			var sub_cols3 := PackedFloat32Array()
			var sub_cols4 := PackedFloat32Array()
			sub_cols3.resize(active_cnt * 3)
			sub_cols4.resize(active_cnt * 4)
			var base_tint: Color = Color(0.24, 0.39, 0.16, 1.0) if layer == 3 else Color(0.84, 0.78, 0.36, 1.0)
			for i: int in range(active_cnt):
				if has_col4:
					var r: float = float(cols_rgba_arr[i * 4 + 0])
					var g_c: float = float(cols_rgba_arr[i * 4 + 1])
					var b_c: float = float(cols_rgba_arr[i * 4 + 2])
					var a_c: float = float(cols_rgba_arr[i * 4 + 3])
					sub_cols3[i * 3 + 0] = r
					sub_cols3[i * 3 + 1] = g_c
					sub_cols3[i * 3 + 2] = b_c
					sub_cols4[i * 4 + 0] = r
					sub_cols4[i * 4 + 1] = g_c
					sub_cols4[i * 4 + 2] = b_c
					sub_cols4[i * 4 + 3] = a_c
				else:
					var shade: float = 0.88 + 0.22 * float((i * 73) % 17) / 16.0
					var r2: float = clampf(base_tint.r * shade, 0.0, 1.0)
					var g2: float = clampf(base_tint.g * shade, 0.0, 1.0)
					var b2: float = clampf(base_tint.b * shade, 0.0, 1.0)
					sub_cols3[i * 3 + 0] = r2
					sub_cols3[i * 3 + 1] = g2
					sub_cols3[i * 3 + 2] = b2
					sub_cols4[i * 4 + 0] = r2
					sub_cols4[i * 4 + 1] = g2
					sub_cols4[i * 4 + 2] = b2
					sub_cols4[i * 4 + 3] = 1.0
			var sub_cust4 := PackedFloat32Array()
			if has_cust4:
				sub_cust4.resize(active_cnt * 4)
				for i: int in range(active_cnt * 4):
					sub_cust4[i] = float(cust4_arr[i])

			var surfs: Array[Dictionary] = _serialize_dump_mesh_surfaces(
				mm.mesh, mmi.material_override, mmi, str(mmi.name), "SeedHabitatRenderer", mpath, Transform3D.IDENTITY, false
			)
			if not surfs.is_empty():
				var tpi: int = 0
				for sf: Dictionary in surfs:
					var idx_d: Dictionary = sf.get("idx", {}) as Dictionary
					tpi += int(idx_d.get("count", 0)) / 3
				tri_telemetry["foliage_cards"] = int(tri_telemetry["foliage_cards"]) + tpi * active_cnt
				mesh_counts["habitat_grass_card_instances"] = int(mesh_counts["habitat_grass_card_instances"]) + active_cnt
				habitat_mode_counts["grass_card"] = int(habitat_mode_counts.get("grass_card", 0)) + active_cnt
				var xf_ref: Dictionary = _append_f32_array(sub_xfs)
				var col3_ref: Dictionary = _append_f32_array(sub_cols3)
				var col4_ref: Dictionary = _append_f32_array(sub_cols4)
				var cust_ref: Dictionary = _append_f32_array(sub_cust4) if has_cust4 else {"off": -1, "count": 0}
				out_multimeshes.append({
					"geometry_instance_id": mmi_gid,
					"godot_instance_id": mmi.get_instance_id(),
					"node_path": mpath,
					"name": str(mmi.name),
					"asset_id": species_id,
					"tag": "foliage_card",
					"layer": layer,
					"lod_index": 0,
					"habitat_lod": "grass_card",
					"material_key": str(mat_fid["material_key"]),
					"alpha_mode": str(mat_fid["alpha_mode"]),
					"alpha_cutoff": float(mat_fid["alpha_cutoff"]),
					"cast_shadow": bool(mat_fid["cast_shadow"]),
					"cast_shadow_mode": str(mat_fid["cast_shadow_mode"]),
					"receive_shadow": bool(mat_fid["receive_shadow"]),
					"has_uv": bool(surfs[0].get("has_uv", false)),
					"visibility_reason": vis_reason,
					"surface_revision": node_rev,
					"count": active_cnt,
					"stride_step": 1,
					"xforms": xf_ref,
					"cols": col3_ref,
					"cols_rgba": col4_ref,
					"custom_data": cust_ref,
					"instance_custom": {
						"enabled": mm.use_custom_data or has_cust4 or mm.use_colors or true,
						"use_custom_data": mm.use_custom_data,
						"use_colors": mm.use_colors,
						"has_custom_data": has_cust4,
						"has_colors": true,
						"stride": 4,
						"source": str(unpacked["custom_source"]),
						"color_source": str(unpacked["color_source"]) if has_col4 else "habitat_deterministic_tint",
						"bin_ref": cust_ref,
						"colors_rgba_ref": col4_ref,
						"sample_first": [sub_cust4[0], sub_cust4[1], sub_cust4[2], sub_cust4[3]] if (has_cust4 and sub_cust4.size() >= 4) else [],
					},
					"instances_canonical_hash": _hash_canonical_instance_tuples_packed(sub_xfs, sub_cols4, sub_cust4, active_cnt),
					"surfaces": surfs,
				})
			continue

		# Non-grass habitat layers (trees, saplings, shrubs, boulders, wildflowers)
		seen_hab_keys[dedup_k] = true
		exported_mm_paths[mpath] = true
		if abs_glb.is_empty() or not FileAccess.file_exists(abs_glb):
			if is_crown_proxy and mm.mesh != null:
				# CrownProxy procedural voxel-crown fallback without GLB on disk
				var cp_rec: Dictionary = _serialize_procedural_multimesh_for_dump(
					mmi,
					{
						"geometry_instance_id": mmi_gid,
						"godot_instance_id": mmi.get_instance_id(),
						"node_path": mpath,
						"asset_id": species_id,
						"lod_index": 3,
						"habitat_lod": "crown_proxy",
						"visibility_reason": vis_reason,
						"surface_revision": node_rev,
						"transforms_12": t12_arr,
						"instance_custom": {
							"has_colors": has_col4,
							"has_custom_data": has_cust4,
							"colors_rgba": cols_rgba_arr,
							"custom_data_4": cust4_arr,
							"source": str(unpacked["custom_source"]),
							"color_source": str(unpacked["color_source"]),
						},
					},
					default_rev,
					tri_telemetry,
					mesh_counts
				)
				if not cp_rec.is_empty():
					cp_rec["tag"] = "crown_proxy"
					cp_rec["layer"] = layer
					out_multimeshes.append(cp_rec)
					habitat_export_lod_counts["crown_proxy"] = int(habitat_export_lod_counts.get("crown_proxy", 0)) + active_cnt
					habitat_mode_counts["crown_proxy"] = int(habitat_mode_counts.get("crown_proxy", 0)) + active_cnt
					habitat_mode_counts["far_crown_proxy"] = int(habitat_mode_counts.get("far_crown_proxy", 0)) + active_cnt
				continue
			missing_asset_details.append({
				"asset_id": species_id,
				"node_path": mpath,
				"glb_path": glb_res_path,
				"source": "habitat_renderer",
				"layer": layer,
				"tile_key": tile_key,
				"reason": "habitat_species_glb_missing" if not abs_glb.is_empty() else "habitat_species_empty_glb_path",
			})
			continue

		seen_species[species_id] = true
		var clean_xforms: PackedFloat32Array = _extract_clean_habitat_bucket_xforms(
			hab_renderer, tile_key, layer, species_id, honest_lod, world_xf, t12_arr, active_cnt
		)
		var clean_cnt: int = clean_xforms.size() / 12
		if clean_cnt <= 0:
			continue

		habitat_export_lod_counts[norm_lod_tag] = int(habitat_export_lod_counts.get(norm_lod_tag, 0)) + clean_cnt
		habitat_mode_counts[mode_key] = int(habitat_mode_counts.get(mode_key, 0)) + clean_cnt
		if bool(lod_info["is_near_glb"]):
			habitat_mode_counts["near_glb"] = int(habitat_mode_counts.get("near_glb", 0)) + clean_cnt
		elif is_crown_proxy:
			habitat_mode_counts["far_crown_proxy"] = int(habitat_mode_counts.get("far_crown_proxy", 0)) + clean_cnt

		var mmi_cast: bool = bool(mat_fid["cast_shadow"])
		var mmi_recv: bool = bool(mat_fid["receive_shadow"])
		var gkey: String = "hab::L%d::%s::%s::%s" % [layer, norm_lod_tag, "sh1" if mmi_cast else "sh0", species_id]
		if not glb_inst_groups.has(gkey):
			glb_inst_groups[gkey] = {
				"asset_id": species_id,
				"glb_abs_path": abs_glb,
				"layer": layer,
				"lod_index": honest_lod,
				"habitat_lod": norm_lod_tag,
				"habitat_mode": mode_key,
				"category": "foliage",
				"material_key": str(mat_fid["material_key"]),
				"alpha_mode": str(mat_fid["alpha_mode"]),
				"alpha_cutoff": float(mat_fid["alpha_cutoff"]),
				"cast_shadow": mmi_cast,
				"cast_shadow_mode": str(mat_fid["cast_shadow_mode"]),
				"receive_shadow": mmi_recv,
				"visibility_reason": vis_reason,
				"surface_revision": node_rev,
				"source_geometry_instance_ids": {},
				"source_godot_instance_ids": {},
				"entries": [],
			}
		var grp: Dictionary = glb_inst_groups[gkey] as Dictionary
		(grp["source_geometry_instance_ids"] as Dictionary)[mmi_gid] = true
		(grp["source_godot_instance_ids"] as Dictionary)[mmi.get_instance_id()] = true
		for i: int in range(clean_cnt):
			var off: int = i * 12
			var xf12: Array[float] = []
			xf12.resize(12)
			for k: int in range(12):
				xf12[k] = clean_xforms[off + k]
			(grp["entries"] as Array).append({
				"sort_key": "%.3f,%.3f,%.3f|%.3f,%.3f,%.3f" % [_r4(xf12[9]), _r4(xf12[10]), _r4(xf12[11]), _r4(xf12[0]), _r4(xf12[4]), _r4(xf12[8])],
				"xf12": xf12,
				"col4": [float(cols_rgba_arr[i * 4 + 0]), float(cols_rgba_arr[i * 4 + 1]), float(cols_rgba_arr[i * 4 + 2]), float(cols_rgba_arr[i * 4 + 3])] if (has_col4 and i * 4 + 3 < cols_rgba_arr.size()) else [],
				"cust4": [float(cust4_arr[i * 4 + 0]), float(cust4_arr[i * 4 + 1]), float(cust4_arr[i * 4 + 2]), float(cust4_arr[i * 4 + 3])] if (has_cust4 and i * 4 + 3 < cust4_arr.size()) else [],
			})

		if not species_id.is_empty():
			exported_asset_id_set[species_id] = true
		if layer == 0 or layer == 1:
			mesh_counts["habitat_tree_instances"] = int(mesh_counts["habitat_tree_instances"]) + clean_cnt
		else:
			mesh_counts["habitat_shrub_boulder_instances"] = int(mesh_counts["habitat_shrub_boulder_instances"]) + clean_cnt

	mesh_counts["habitat_species_batches"] = seen_species.size()


func _serialize_procedural_multimesh_for_dump(
	mmi: MultiMeshInstance3D,
	batch_snap: Dictionary,
	default_rev: int,
	tri_telemetry: Dictionary,
	mesh_counts: Dictionary
) -> Dictionary:
	var mm: MultiMesh = mmi.multimesh
	if mm == null or mm.mesh == null:
		return {}
	var t12_arr: Array = batch_snap.get("transforms_12", []) as Array
	var cnt: int = t12_arr.size() / 12
	if cnt <= 0:
		return {}
	var mpath: String = str(batch_snap.get("node_path", str(mmi.name)))
	var surfs: Array[Dictionary] = _serialize_dump_mesh_surfaces(
		mm.mesh, mmi.material_override, mmi, str(mmi.name), str(mmi.get_parent().name) if mmi.get_parent() != null else "", mpath, Transform3D.IDENTITY, false
	)
	if surfs.is_empty():
		return {}

	var xfs := PackedFloat32Array()
	xfs.resize(cnt * 12)
	for i: int in range(cnt * 12):
		xfs[i] = float(t12_arr[i])

	var ic_d: Dictionary = batch_snap.get("instance_custom", {}) as Dictionary
	var cols_rgba: Array = ic_d.get("colors_rgba", []) as Array
	var cust_4: Array = ic_d.get("custom_data_4", []) as Array
	var has_col4: bool = bool(ic_d.get("has_colors", false)) and cols_rgba.size() >= cnt * 4
	var has_cust4: bool = bool(ic_d.get("has_custom_data", false)) and cust_4.size() >= cnt * 4

	var cols3_p := PackedFloat32Array()
	var cols4_p := PackedFloat32Array()
	if has_col4:
		cols3_p.resize(cnt * 3)
		cols4_p.resize(cnt * 4)
		for i: int in range(cnt):
			cols3_p[i * 3 + 0] = float(cols_rgba[i * 4 + 0])
			cols3_p[i * 3 + 1] = float(cols_rgba[i * 4 + 1])
			cols3_p[i * 3 + 2] = float(cols_rgba[i * 4 + 2])
			cols4_p[i * 4 + 0] = float(cols_rgba[i * 4 + 0])
			cols4_p[i * 4 + 1] = float(cols_rgba[i * 4 + 1])
			cols4_p[i * 4 + 2] = float(cols_rgba[i * 4 + 2])
			cols4_p[i * 4 + 3] = float(cols_rgba[i * 4 + 3])

	var cust4_p := PackedFloat32Array()
	if has_cust4:
		cust4_p.resize(cnt * 4)
		for i: int in range(cnt * 4):
			cust4_p[i] = float(cust_4[i])

	var tpi: int = 0
	for sf: Dictionary in surfs:
		var idx_d: Dictionary = sf.get("idx", {}) as Dictionary
		tpi += int(idx_d.get("count", 0)) / 3
	var sf0: Dictionary = surfs[0]
	var is_foliage_card: bool = str(sf0.get("alpha_mode", "")) == "scissor" or str(batch_snap.get("habitat_lod", "")) == "grass_card" or mpath.to_lower().contains("grass")
	if is_foliage_card:
		tri_telemetry["foliage_cards"] = int(tri_telemetry["foliage_cards"]) + tpi * cnt
		mesh_counts["habitat_grass_card_instances"] = int(mesh_counts["habitat_grass_card_instances"]) + cnt
	else:
		tri_telemetry["props_arraymesh"] = int(tri_telemetry["props_arraymesh"]) + tpi * cnt
	mesh_counts["procedural_multimesh_batches"] = int(mesh_counts["procedural_multimesh_batches"]) + 1

	var xf_ref: Dictionary = _append_f32_array(xfs)
	var col3_ref: Dictionary = _append_f32_array(cols3_p) if has_col4 else {"off": -1, "count": 0}
	var col4_ref: Dictionary = _append_f32_array(cols4_p) if has_col4 else {"off": -1, "count": 0}
	var cust_ref: Dictionary = _append_f32_array(cust4_p) if has_cust4 else {"off": -1, "count": 0}

	return {
		"geometry_instance_id": str(batch_snap.get("geometry_instance_id", make_geometry_instance_id("mm", mpath))),
		"godot_instance_id": int(batch_snap.get("godot_instance_id", mmi.get_instance_id())),
		"node_path": mpath,
		"name": str(mmi.name),
		"asset_id": str(batch_snap.get("asset_id", str(mmi.name))),
		"tag": "foliage_card" if is_foliage_card else "procedural_multimesh",
		"layer": int(mmi.get_meta("habitat_layer", 3 if is_foliage_card else -1)),
		"lod_index": int(batch_snap.get("lod_index", 0)),
		"habitat_lod": str(batch_snap.get("habitat_lod", "grass_card" if is_foliage_card else "")),
		"material_key": str(sf0.get("material_key", "")),
		"alpha_mode": str(sf0.get("alpha_mode", "opaque")),
		"alpha_cutoff": float(sf0.get("alpha_cutoff", 0.0)),
		"cast_shadow": bool(sf0.get("cast_shadow", false)),
		"cast_shadow_mode": str(sf0.get("cast_shadow_mode", "off")),
		"receive_shadow": bool(sf0.get("receive_shadow", true)),
		"has_uv": bool(sf0.get("has_uv", false)),
		"visibility_reason": str(batch_snap.get("visibility_reason", "visible_in_frustum")),
		"surface_revision": int(batch_snap.get("surface_revision", default_rev)),
		"count": cnt,
		"stride_step": 1,
		"xforms": xf_ref,
		"cols": col3_ref,
		"cols_rgba": col4_ref,
		"custom_data": cust_ref,
		"instance_custom": {
			"enabled": mm.use_custom_data or has_cust4 or mm.use_colors or has_col4,
			"use_custom_data": mm.use_custom_data,
			"use_colors": mm.use_colors,
			"has_custom_data": has_cust4,
			"has_colors": has_col4,
			"stride": 4,
			"source": str(ic_d.get("source", "none")),
			"color_source": str(ic_d.get("color_source", "none")),
			"bin_ref": cust_ref,
			"colors_rgba_ref": col4_ref,
			"sample_first": [cust4_p[0], cust4_p[1], cust4_p[2], cust4_p[3]] if (has_cust4 and cust4_p.size() >= 4) else [],
		},
		"instances_canonical_hash": _hash_canonical_instance_tuples_packed(xfs, cols4_p, cust4_p, cnt),
		"surfaces": surfs,
	}


static func _habitat_lod_sort_priority(raw_tag: String) -> int:
	match raw_tag.strip_edges().to_lower():
		"lod0":
			return 0
		"lod1":
			return 1
		"lod2":
			return 2
		"grass_card":
			return 3
		"crown_proxy":
			return 4
		"near_glb":
			return 1
		_:
			return 5


func _extract_clean_habitat_bucket_xforms(
	hab_renderer: Node,
	tile_key: String,
	layer: int,
	species_id: String,
	lod_idx: int,
	world_xf: Transform3D,
	fallback_t12: Array,
	expected_count: int
) -> PackedFloat32Array:
	var tiles_v: Variant = hab_renderer.get("_tiles")
	if tiles_v is Dictionary and (tiles_v as Dictionary).has(tile_key):
		var rec: Dictionary = (tiles_v as Dictionary)[tile_key] as Dictionary
		var batches: Array = rec.get("batches", []) as Array
		for b_v: Variant in batches:
			if not (b_v is Dictionary):
				continue
			var b: Dictionary = b_v as Dictionary
			if int(b.get("layer", -1)) == layer and str(b.get("species_id", "")) == species_id:
				var all_xfs: Array = b.get("transforms", []) as Array
				var buckets_v: Variant = b.get("lod_buckets", null)
				if buckets_v is Dictionary and (buckets_v as Dictionary).has(lod_idx):
					var bkt: Dictionary = (buckets_v as Dictionary)[lod_idx] as Dictionary
					var l_indices: PackedInt32Array = bkt.get("local_indices", PackedInt32Array()) as PackedInt32Array
					if not l_indices.is_empty():
						var out := PackedFloat32Array()
						out.resize(l_indices.size() * 12)
						for i: int in range(l_indices.size()):
							var li: int = l_indices[i]
							if li < 0 or li >= all_xfs.size():
								continue
							var gxf: Transform3D = world_xf * (all_xfs[li] as Transform3D)
							var off: int = i * 12
							out[off + 0] = gxf.basis.x.x
							out[off + 1] = gxf.basis.x.y
							out[off + 2] = gxf.basis.x.z
							out[off + 3] = gxf.basis.y.x
							out[off + 4] = gxf.basis.y.y
							out[off + 5] = gxf.basis.y.z
							out[off + 6] = gxf.basis.z.x
							out[off + 7] = gxf.basis.z.y
							out[off + 8] = gxf.basis.z.z
							out[off + 9] = gxf.origin.x
							out[off + 10] = gxf.origin.y
							out[off + 11] = gxf.origin.z
						return out
	var cnt: int = mini(expected_count, fallback_t12.size() / 12)
	var fb := PackedFloat32Array()
	fb.resize(cnt * 12)
	for i: int in range(cnt * 12):
		fb[i] = float(fallback_t12[i])
	return fb


static func _compute_transforms12_aabb(t12: Array, count: int, mesh_aabb: AABB) -> AABB:
	var has_b: bool = false
	var umin := Vector3(INF, INF, INF)
	var umax := Vector3(-INF, -INF, -INF)
	var half_ext: Vector3 = mesh_aabb.size * 0.5
	var lcenter: Vector3 = mesh_aabb.get_center()
	for i: int in range(count):
		var b: int = i * 12
		var bx := Vector3(float(t12[b + 0]), float(t12[b + 1]), float(t12[b + 2]))
		var by := Vector3(float(t12[b + 3]), float(t12[b + 4]), float(t12[b + 5]))
		var bz := Vector3(float(t12[b + 6]), float(t12[b + 7]), float(t12[b + 8]))
		var org := Vector3(float(t12[b + 9]), float(t12[b + 10]), float(t12[b + 11]))
		var wc: Vector3 = org + bx * lcenter.x + by * lcenter.y + bz * lcenter.z
		var r_est: float = maxf(half_ext.x * bx.length(), maxf(half_ext.y * by.length(), half_ext.z * bz.length()))
		if not has_b:
			umin = wc - Vector3(r_est, r_est, r_est)
			umax = wc + Vector3(r_est, r_est, r_est)
			has_b = true
		else:
			umin.x = minf(umin.x, wc.x - r_est)
			umin.y = minf(umin.y, wc.y - r_est)
			umin.z = minf(umin.z, wc.z - r_est)
			umax.x = maxf(umax.x, wc.x + r_est)
			umax.y = maxf(umax.y, wc.y + r_est)
			umax.z = maxf(umax.z, wc.z + r_est)
	if not has_b:
		return AABB()
	return AABB(umin, umax - umin)


func _compute_node_path_from_root(target: Node, root_node: Node) -> String:
	var parts: Array[String] = []
	var cur: Node = target
	while cur != null:
		parts.append(str(cur.name))
		if cur == root_node:
			break
		cur = cur.get_parent()
	parts.reverse()
	return "/".join(parts)


func _compute_node_world_xform(target: Node, root_node: Node) -> Transform3D:
	if target is Node3D:
		var n3: Node3D = target as Node3D
		if root_node.is_inside_tree() and n3.is_inside_tree():
			return n3.global_transform
		return _compute_world_xform_relative(n3, root_node)
	return Transform3D.IDENTITY


func _as_f32_custom(v: Variant) -> PackedFloat32Array:
	if v is PackedFloat32Array:
		return v as PackedFloat32Array
	if v is PackedByteArray:
		var pb: PackedByteArray = v as PackedByteArray
		if pb.size() >= 16 and (pb.size() % 4) == 0:
			return pb.to_float32_array()
	return PackedFloat32Array()


func _infer_dump_tag(nname: String, parent_name: String, path_lower: String) -> String:
	var s: String = (nname + " " + parent_name + " " + path_lower).to_lower()
	if s.contains("paddlewheel") or s.contains("waterwheel") or s.contains("trough") or s.contains("bucket"):
		if s.contains("waterdisc") or s.contains("watersurface"):
			return "water"
		return "prop"
	if s.contains("waterfall"):
		return "waterfall"
	if s.contains("horizonbaywater") or s.contains("harborbaywater") or s.contains("outersea") or s.contains("watersurface") or s.contains("canalwater"):
		return "water"
	if s.contains("horizonring") or nname == "TerrainSkirtMesh":
		return "horizon"
	if s.contains("proceduralterrainchunks") or nname == "VoxelSurfaceMesh":
		return "terrain"
	if s.contains("mountaincitypatch") or s.contains("plinth") or s.contains("retaining") or s.contains("climbingstreet") or s.contains("vaultedbridge"):
		return "masonry"
	if s.contains("cobble") or s.contains("terrace") or s.contains("flume") or s.contains("balustrade") or s.contains("buttress") or s.contains("apron") or s.contains("sluicearchway"):
		return "capital"
	return "prop"


func _extract_dump_material_hint(
	mat: Material,
	mat_fid: Dictionary,
	nname: String,
	parent_name: String,
	has_vcol: bool,
	has_sem: bool
) -> Dictionary:
	var alpha_m: String = str(mat_fid.get("alpha_mode", "opaque"))
	var out: Dictionary = {
		"material_key": str(mat_fid.get("material_key", "")),
		"alpha_mode": alpha_m,
		"alpha_cutoff": float(mat_fid.get("alpha_cutoff", 0.0)),
		"cast_shadow": bool(mat_fid.get("cast_shadow", true)),
		"cast_shadow_mode": str(mat_fid.get("cast_shadow_mode", "on")),
		"receive_shadow": bool(mat_fid.get("receive_shadow", true)),
		"water_domain": str(mat_fid.get("water_domain", "")),
		"color": mat_fid.get("albedo_color", [0.68, 0.66, 0.62, 1.0]),
		"use_vcol": has_vcol,
		"translucent": alpha_m == "blend",
		"double_sided": bool(mat_fid.get("double_sided", false)),
		"roughness": float(mat_fid.get("roughness", 0.82)),
		"metalness": float(mat_fid.get("metallic", 0.04)),
	}
	var low: String = (nname + " " + parent_name).to_lower()
	if mat is ShaderMaterial:
		var sm: ShaderMaterial = mat as ShaderMaterial
		var spath: String = sm.shader.resource_path.to_lower() if sm.shader != null else ""
		var scode: String = sm.shader.code if sm.shader != null else ""
		if spath.contains("waterfall"):
			out["shaderKind"] = "waterfall"
			out["translucent"] = true
			out["double_sided"] = true
		elif spath.contains("water"):
			out["shaderKind"] = "water"
			out["translucent"] = true
			out["double_sided"] = true
		elif spath.contains("cobble"):
			out["shaderKind"] = "cobble"
			out["matId"] = 2 if (low.contains("street") or low.contains("stair") or low.contains("terrace")) else 3
			out["role"] = 0.25 if (low.contains("street") or low.contains("stair")) else 0.0
		elif scode.contains("seed_horizon_aerial") or nname == "TerrainSkirtMesh":
			out["shaderKind"] = "horizon_v5"
			out["use_vcol"] = true
		elif spath.contains("terrain") or has_sem:
			out["shaderKind"] = "terrain_v5" if has_sem else "terrain"
			out["use_vcol"] = true
		elif spath.contains("flora"):
			out["shaderKind"] = "foliage_card"
			out["double_sided"] = true
	elif mat is StandardMaterial3D:
		var sm2: StandardMaterial3D = mat as StandardMaterial3D
		out["use_vcol"] = sm2.vertex_color_use_as_albedo and has_vcol
		out["alpha"] = sm2.albedo_color.a
		if sm2.emission_enabled:
			out["emission"] = [
				sm2.emission.r * sm2.emission_energy_multiplier,
				sm2.emission.g * sm2.emission_energy_multiplier,
				sm2.emission.b * sm2.emission_energy_multiplier,
			]
	if nname == "CatalogPaddleWheelMesh":
		out["color"] = [1.0, 1.0, 1.0, 1.0]
		out["use_vcol"] = has_vcol
		out["double_sided"] = true
		out["roughness"] = 0.78
		out["metalness"] = 0.08
	return out


func _write_text_file(abs_path: String, text: String) -> bool:
	var f: FileAccess = FileAccess.open(abs_path, FileAccess.WRITE)
	if f == null:
		return false
	f.store_string(text)
	f.flush()
	f.close()
	return true


func _write_bytes_file(abs_path: String, data: PackedByteArray) -> bool:
	var f: FileAccess = FileAccess.open(abs_path, FileAccess.WRITE)
	if f == null:
		return false
	f.store_buffer(data)
	f.flush()
	f.close()
	return true


func _align4() -> void:
	var rem: int = _bin_bytes.size() % 4
	if rem != 0:
		for _i: int in range(4 - rem):
			_bin_bytes.append(0)


func _append_f32_array(arr: PackedFloat32Array) -> Dictionary:
	_align4()
	var off: int = _bin_bytes.size()
	_bin_bytes.append_array(arr.to_byte_array())
	return {"off": off, "count": arr.size()}


func _append_vec3_array(arr: PackedVector3Array) -> Dictionary:
	_align4()
	var off: int = _bin_bytes.size()
	var f32 := PackedFloat32Array()
	f32.resize(arr.size() * 3)
	for i: int in range(arr.size()):
		var v: Vector3 = arr[i]
		f32[i * 3 + 0] = v.x
		f32[i * 3 + 1] = v.y
		f32[i * 3 + 2] = v.z
	_bin_bytes.append_array(f32.to_byte_array())
	return {"off": off, "count": f32.size()}


func _append_vec2_array(arr: PackedVector2Array) -> Dictionary:
	_align4()
	var off: int = _bin_bytes.size()
	var f32 := PackedFloat32Array()
	f32.resize(arr.size() * 2)
	for i: int in range(arr.size()):
		var v: Vector2 = arr[i]
		f32[i * 2 + 0] = v.x
		f32[i * 2 + 1] = v.y
	_bin_bytes.append_array(f32.to_byte_array())
	return {"off": off, "count": f32.size()}


func _append_color_rgb_array(arr: PackedColorArray) -> Dictionary:
	_align4()
	var off: int = _bin_bytes.size()
	var f32 := PackedFloat32Array()
	f32.resize(arr.size() * 3)
	for i: int in range(arr.size()):
		var c: Color = arr[i]
		f32[i * 3 + 0] = c.r
		f32[i * 3 + 1] = c.g
		f32[i * 3 + 2] = c.b
	_bin_bytes.append_array(f32.to_byte_array())
	return {"off": off, "count": f32.size()}


func _append_color_rgba_array(arr: PackedColorArray) -> Dictionary:
	_align4()
	var off: int = _bin_bytes.size()
	var f32 := PackedFloat32Array()
	f32.resize(arr.size() * 4)
	for i: int in range(arr.size()):
		var c: Color = arr[i]
		f32[i * 4 + 0] = c.r
		f32[i * 4 + 1] = c.g
		f32[i * 4 + 2] = c.b
		f32[i * 4 + 3] = c.a
	_bin_bytes.append_array(f32.to_byte_array())
	return {"off": off, "count": f32.size()}


func _append_u32_array(arr: PackedInt32Array) -> Dictionary:
	_align4()
	var off: int = _bin_bytes.size()
	_bin_bytes.append_array(arr.to_byte_array())
	return {"off": off, "count": arr.size()}


func _bake_uv_albedo_colors(uvs: PackedVector2Array, mat_res: Material) -> PackedColorArray:
	var tex: Texture2D = null
	if mat_res is BaseMaterial3D:
		tex = (mat_res as BaseMaterial3D).albedo_texture
	elif mat_res is ShaderMaterial:
		var sm: ShaderMaterial = mat_res as ShaderMaterial
		for param_name: String in ["albedo_ao_tex", "albedo_tex", "texture_albedo", "albedo_texture"]:
			var v: Variant = sm.get_shader_parameter(param_name)
			if v is Texture2D:
				tex = v as Texture2D
				break
	if tex == null:
		return PackedColorArray()
	var img: Image = tex.get_image()
	if img == null or img.is_empty():
		return PackedColorArray()
	var w: int = img.get_width()
	var h: int = img.get_height()
	if w <= 0 or h <= 0:
		return PackedColorArray()
	var cols := PackedColorArray()
	cols.resize(uvs.size())
	for i: int in range(uvs.size()):
		var u: float = clampf(fposmod(uvs[i].x, 1.0), 0.0, 0.9999)
		var v: float = clampf(fposmod(uvs[i].y, 1.0), 0.0, 0.9999)
		var px: int = clampi(int(floor(u * float(w))), 0, w - 1)
		var py: int = clampi(int(floor(v * float(h))), 0, h - 1)
		var c: Color = img.get_pixel(px, py)
		var ao: float = lerpf(1.0, clampf(c.a, 0.35, 1.0), 0.55)
		cols[i] = Color(c.r * ao, c.g * ao, c.b * ao, 1.0)
	return cols
