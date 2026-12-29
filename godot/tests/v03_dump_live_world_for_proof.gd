extends SceneTree

## Strictly Headless Live v0.3.0 World & Binary Mesh Exporter for Astra's 6 Proof Shots.
## Boots the real official entry (desktop_main.tscn -> LaunchMenu -> SeedWorldMain),
## runs the authoritative Rust Hydro-Mill vertical-slice cycle (accept -> open sluice ->
## step real physics -> grind >= 3 real flour sacks -> 2-trip bucket scoop/pour),
## and exports:
##   1. SeedSceneSnapshotExporter JSON ($V03_PROOF_SNAPSHOT or user://test_tmp/v03_proof_snapshot.json)
##   2. Live world dump JSON + binary vertex buffers ($V03_PROOF_WORLD_JSON / .bin)
##      covering ALL real cobblestone terraces, slice masonry architecture, aqueduct,
##      SluiceGate archway/portcullis/winch, waterfall, Harbor Bay water, 4-ring PBR
##      Alpine Horizon, terrain chunks, and real catalog .glb assets (single + slice props).
##
## Run strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/v03_dump_live_world_for_proof.gd

const DESKTOP_MAIN_SCENE = preload("res://scenes/desktop_main.tscn")
const SnapshotExporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")

const SLICE_CENTER: Vector3 = Vector3(-324.0, 34.0, -482.0)

var _phase: int = 0
var _frames: int = 0
var _main: Node = null
var _world: Node = null
var _bin_bytes: PackedByteArray = PackedByteArray()


func _process(_delta: float) -> bool:
	match _phase:
		0:
			_main = DESKTOP_MAIN_SCENE.instantiate()
			_main.set("force_auto_boot", true)
			root.add_child(_main)
			_phase = 1
		1:
			var menu: Node = _main.call("get_mounted_launch_menu")
			if menu != null:
				var btn: Button = menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/NewGameButton") as Button
				if btn != null:
					btn.emit_signal("pressed")
			_world = _main.call("get_mounted_seed_world")
			_phase = 2
			_frames = 0
		2:
			_frames += 1
			if _frames >= 5:
				_drive_live_hydromill_and_export()
				_phase = 3
				_frames = 0
		3:
			_frames += 1
			if _frames >= 2:
				quit(0)
				_phase = 4
	return false


func _drive_live_hydromill_and_export() -> void:
	if _world == null or not is_instance_valid(_world):
		printerr("FAIL v03_dump_live_world_for_proof: SeedWorldMain not mounted")
		quit(1)
		return

	# Drive real authoritative Rust Hydro-Mill state so waterfall, spinning wheel,
	# milled flour, stone trough water, and filled wooden bucket are all LIVE!
	_world.call("mill_accept_contract")
	_world.call("set_sluice_open", true)
	var mill_st: Dictionary = {}
	for _i: int in range(25):
		mill_st = _world.call("mill_step_authoritative", 0.1) as Dictionary
	_world.call("mill_scoop_water", 6.0)
	_world.call("mill_pour_trough", 6.0)
	_world.call("mill_scoop_water", 6.0)
	_world.call("mill_pour_trough", 6.0)
	# Refill bucket with 6.0 L of fresh canal water so Shot 4 shows brimming azure water!
	_world.call("mill_scoop_water", 6.0)
	var live_mill: Dictionary = _world.call("get_authoritative_mill_state") as Dictionary

	var snap_path: String = OS.get_environment("V03_PROOF_SNAPSHOT").strip_edges()
	if snap_path.is_empty():
		snap_path = ProjectSettings.globalize_path("user://test_tmp/v03_proof_snapshot.json")
	DirAccess.make_dir_recursive_absolute(snap_path.get_base_dir())
	var dump_json_path: String = OS.get_environment("V03_PROOF_WORLD_JSON").strip_edges()
	if dump_json_path.is_empty():
		dump_json_path = ProjectSettings.globalize_path("user://test_tmp/v03_proof_world.json")
	DirAccess.make_dir_recursive_absolute(dump_json_path.get_base_dir())
	var dump_bin_path: String = dump_json_path.replace(".json", ".bin")

	# 1. Export authoritative SeedSceneSnapshotExporter JSON
	var snap_res: Dictionary = SnapshotExporter.export_scene_snapshot_to_file(_world, snap_path)
	var snap_parsed: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(snap_path)) as Dictionary

	# 2. Export binary ArrayMesh buffers + real hydrated .glb assets for WebGL2 PBR Proof Renderer
	_bin_bytes = PackedByteArray()
	var array_meshes: Array[Dictionary] = []
	var hydrated_assets: Array[Dictionary] = []
	var seen_glb_nodes: Dictionary = {}

	# 2a. Walk live SeedWorldMain for non-GLB sculpted ArrayMesh/PlaneMesh world surfaces
	_collect_world_meshes(_world, false, array_meshes)

	# 2b. Convert authoritative glb_instances from snapshot (all within 520m + Harbor vessels!)
	# Pre-scan leaf node paths so parent+child wrappers with the same asset_id are emitted once.
	var glb_list: Array = snap_parsed.get("glb_instances", []) as Array
	var glb_path_set: Dictionary = {}
	for g_scan: Variant in glb_list:
		if g_scan is Dictionary:
			var np_s: String = str((g_scan as Dictionary).get("node_path", ""))
			if not np_s.is_empty():
				glb_path_set[np_s] = str((g_scan as Dictionary).get("asset_id", ""))
	var dedup_pos_keys: Dictionary = {}

	for g_raw: Variant in glb_list:
		if not (g_raw is Dictionary):
			continue
		var g: Dictionary = g_raw as Dictionary
		if not bool(g.get("visible_in_tree", true)):
			continue
		var np: String = str(g.get("node_path", ""))
		# Skip Player 3P body & frozen world-space 1P viewmodel (WebGL2 renders live 1P viewmodel!)
		# Also skip CatalogExtractedWaterwheelRotor because WaterwheelRig extracted ONLY the spinning
		# voxel paddle-wheel rotor ArrayMesh (NOT the full 12.5m millhouse GLB!)
		if np.contains("/Player/") or np.ends_with("/Player") or np.contains("FirstPersonViewmodelRoot") or np.contains("CatalogExtractedWaterwheelRotor"):
			continue
		var eid: String = str(g.get("asset_id", ""))
		# Skip wrapper node if a direct child carries the same asset_id (e.g. CatalogDryVesselShell -> CatalogVessel_*)
		var has_same_child: bool = false
		var np_prefix: String = np + "/"
		for other_np: Variant in glb_path_set.keys():
			var onp: String = str(other_np)
			if onp.begins_with(np_prefix) and str(glb_path_set[other_np]) == eid:
				has_same_child = true
				break
		if has_same_child:
			continue
		var rel: String = str(g.get("glb_rel_path", ""))
		if rel.is_empty():
			continue
		var abs_glb: String = ProjectSettings.globalize_path(str(g.get("glb_path", "")))
		var m4: Array = g.get("world_transform_4x4", []) as Array
		if m4.size() != 16:
			continue
		var px: float = float(m4[12])
		var py: float = float(m4[13])
		var pz: float = float(m4[14])
		var dist: float = Vector3(px, py, pz).distance_to(SLICE_CENTER)
		var cat: String = str(g.get("category_hint", ""))
		var in_slice: bool = bool(g.get("in_vertical_slice", false))
		if in_slice or cat == "vessel" or dist <= 520.0:
			var pkey: String = "%s@%d,%d,%d" % [eid, int(round(px * 4.0)), int(round(py * 4.0)), int(round(pz * 4.0))]
			if dedup_pos_keys.has(pkey):
				continue
			dedup_pos_keys[pkey] = true
			hydrated_assets.append({
				"asset_id": eid,
				"glb_abs_path": abs_glb,
				"mat4": m4,
				"lod": 0 if (in_slice or dist <= 180.0 or cat == "vessel") else 1,
			})
			seen_glb_nodes[np] = true

	# 2c. Expand real catalog .glb MultiMesh street props & trees inside visible Hydro-Mill + Harbor range
	var mm_list: Array = snap_parsed.get("multimesh_batches", []) as Array
	for b_raw: Variant in mm_list:
		if not (b_raw is Dictionary):
			continue
		var b: Dictionary = b_raw as Dictionary
		var glb_p: String = str(b.get("glb_path", ""))
		if glb_p.is_empty() or str(b.get("hydrated_from", "")) in ["fallback", "procedural_array_mesh", "primitive_mesh"]:
			continue
		var b_np: String = str(b.get("node_path", ""))
		# Multi-surface MultiMesh batches split one asset into _p0/_p1/_p2 with identical transforms; emit once via _p0
		if b_np.contains("_p") and not b_np.ends_with("_p0"):
			continue
		var abs_glb: String = ProjectSettings.globalize_path(glb_p)
		if not FileAccess.file_exists(abs_glb):
			continue
		var t12: Array = b.get("transforms_12", []) as Array
		var cnt: int = t12.size() / 12
		var eid: String = str(b.get("asset_id", ""))
		for i: int in range(cnt):
			var off: int = i * 12
			var ox: float = float(t12[off + 9])
			var oy: float = float(t12[off + 10])
			var oz: float = float(t12[off + 11])
			var d_sp: float = Vector3(ox, oy, oz).distance_to(SLICE_CENTER)
			if d_sp <= 175.0:
				var pkey2: String = "%s@%d,%d,%d" % [eid, int(round(ox * 4.0)), int(round(oy * 4.0)), int(round(oz * 4.0))]
				if dedup_pos_keys.has(pkey2):
					continue
				dedup_pos_keys[pkey2] = true
				var m4: Array = [
					float(t12[off + 0]), float(t12[off + 1]), float(t12[off + 2]), 0.0,
					float(t12[off + 3]), float(t12[off + 4]), float(t12[off + 5]), 0.0,
					float(t12[off + 6]), float(t12[off + 7]), float(t12[off + 8]), 0.0,
					ox, oy, oz, 1.0,
				]
				hydrated_assets.append({
					"asset_id": eid,
					"glb_abs_path": abs_glb,
					"mat4": m4,
					"lod": 0 if d_sp <= 105.0 else 1,
				})

	var bin_f: FileAccess = FileAccess.open(dump_bin_path, FileAccess.WRITE)
	bin_f.store_buffer(_bin_bytes)
	bin_f.flush()
	bin_f.close()

	var dump_payload: Dictionary = {
		"schema": "seed_v03_live_world_proof_dump_v1",
		"provenance": snap_parsed.get("provenance", {}),
		"authoritative_mill": live_mill,
		"array_meshes": array_meshes,
		"multimeshes": [],
		"hydrated_assets": hydrated_assets,
		"hud_snapshot": snap_parsed.get("hud_snapshot", {}),
	}
	var json_f: FileAccess = FileAccess.open(dump_json_path, FileAccess.WRITE)
	json_f.store_string(JSON.stringify(dump_payload))
	json_f.flush()
	json_f.close()

	print("V03_PROOF_DUMP_OK snapshot=%s world=%s bin_bytes=%d array_meshes=%d hydrated_glbs=%d mill_rpm=%.1f flour=%d trough_l=%.1f bucket_l=%.1f digest=%s" % [
		snap_path,
		dump_json_path,
		_bin_bytes.size(),
		array_meshes.size(),
		hydrated_assets.size(),
		float(live_mill.get("wheel_rpm", 0.0)),
		int(live_mill.get("flour_sacks", 0)),
		float(live_mill.get("trough_liters", 0.0)),
		float(live_mill.get("bucket_liters", 0.0)),
		str((snap_parsed.get("provenance", {}) as Dictionary).get("scene_digest", "")).left(16),
	])

	_world.call("cleanup")
	_main.call("shutdown_clean")
	root.remove_child(_main)
	_main.free()
	_main = null
	_world = null


func _collect_world_meshes(node: Node, inside_glb: bool, out_list: Array[Dictionary]) -> void:
	if node == null or not is_instance_valid(node):
		return
	var nname: String = str(node.name)
	if nname == "FirstPersonViewmodelRoot" or nname == "InstantCombatFx" or nname == "InteractFocusRing" or nname == "Player":
		return
	if node is Node3D and not (node as Node3D).visible:
		return

	var is_extracted_rotor: bool = (nname == "CatalogExtractedWaterwheelRotor")
	var is_glb_root: bool = inside_glb or ((not is_extracted_rotor) and ((node.has_meta("glb_path") and not str(node.get_meta("glb_path", "")).is_empty()) or (node.has_meta("entry_id") and str(node.get_meta("hydrated_from", "")) in ["catalog", "m1_samples", "spike"])))
	if is_glb_root:
		return

	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var gpos: Vector3 = mi.global_position
			var dist: float = gpos.distance_to(SLICE_CENTER)
			var keep: bool = (dist <= 420.0) or nname.contains("Horizon") or nname.contains("Harbor") or nname.contains("OuterSea") or nname.contains("CapitalTerrace") or nname.contains("Waterfall") or nname.contains("Sail")
			if keep:
				var rec: Dictionary = _serialize_mesh_instance(mi)
				if not rec.is_empty():
					out_list.append(rec)

	for ch: Node in node.get_children():
		_collect_world_meshes(ch, false, out_list)


func _serialize_mesh_instance(mi: MeshInstance3D) -> Dictionary:
	var mesh: Mesh = mi.mesh
	var surfaces: Array[Dictionary] = []
	var xf: Transform3D = mi.global_transform
	var nname: String = str(mi.name)
	var parent_name: String = str(mi.get_parent().name) if mi.get_parent() != null else ""

	for si: int in range(mesh.get_surface_count()):
		var arrays: Array = mesh.surface_get_arrays(si)
		if arrays.size() <= Mesh.ARRAY_VERTEX:
			continue
		var verts_raw: Variant = arrays[Mesh.ARRAY_VERTEX]
		if not (verts_raw is PackedVector3Array) or (verts_raw as PackedVector3Array).is_empty():
			continue
		var verts: PackedVector3Array = verts_raw as PackedVector3Array
		var pos_ref: Dictionary = _append_vec3_array(verts)
		var nrm_ref: Dictionary = {"off": -1, "count": 0}
		if arrays.size() > Mesh.ARRAY_NORMAL and arrays[Mesh.ARRAY_NORMAL] is PackedVector3Array and not (arrays[Mesh.ARRAY_NORMAL] as PackedVector3Array).is_empty():
			nrm_ref = _append_vec3_array(arrays[Mesh.ARRAY_NORMAL] as PackedVector3Array)
		var uv_ref: Dictionary = {"off": -1, "count": 0}
		if arrays.size() > Mesh.ARRAY_TEX_UV and arrays[Mesh.ARRAY_TEX_UV] is PackedVector2Array and not (arrays[Mesh.ARRAY_TEX_UV] as PackedVector2Array).is_empty():
			uv_ref = _append_vec2_array(arrays[Mesh.ARRAY_TEX_UV] as PackedVector2Array)
		var col_ref: Dictionary = {"off": -1, "count": 0}
		if arrays.size() > Mesh.ARRAY_COLOR and arrays[Mesh.ARRAY_COLOR] is PackedColorArray and not (arrays[Mesh.ARRAY_COLOR] as PackedColorArray).is_empty():
			col_ref = _append_color_rgb_array(arrays[Mesh.ARRAY_COLOR] as PackedColorArray)
		var idx_ref: Dictionary = {"off": -1, "count": 0}
		if arrays.size() > Mesh.ARRAY_INDEX and arrays[Mesh.ARRAY_INDEX] is PackedInt32Array and not (arrays[Mesh.ARRAY_INDEX] as PackedInt32Array).is_empty():
			idx_ref = _append_u32_array(arrays[Mesh.ARRAY_INDEX] as PackedInt32Array)

		var mat_res: Material = mi.material_override
		if mat_res == null:
			mat_res = mi.get_surface_override_material(si)
		if mat_res == null:
			mat_res = mesh.surface_get_material(si)

		# For extracted voxel-atlas ArrayMeshes (e.g. CatalogPaddleWheelMesh) that carry UV + albedo_texture
		# without vertex colors, bake the atlas texel RGB directly into per-vertex colors for exact fidelity.
		if col_ref["count"] == 0 and arrays.size() > Mesh.ARRAY_TEX_UV and arrays[Mesh.ARRAY_TEX_UV] is PackedVector2Array and mat_res != null:
			var baked_cols: PackedColorArray = _bake_uv_albedo_colors(arrays[Mesh.ARRAY_TEX_UV] as PackedVector2Array, mat_res)
			if not baked_cols.is_empty():
				col_ref = _append_color_rgb_array(baked_cols)

		var mat_hint: Dictionary = _extract_material_hint(mat_res, nname, parent_name, col_ref["count"] > 0)
		surfaces.append({
			"pos": pos_ref,
			"nrm": nrm_ref,
			"uv": uv_ref,
			"col": col_ref,
			"idx": idx_ref,
			"mat": mat_hint,
		})

	if surfaces.is_empty():
		return {}

	var tag: String = _infer_tag(nname, parent_name)
	return {
		"tag": tag,
		"name": nname,
		"xform": [
			xf.basis.x.x, xf.basis.x.y, xf.basis.x.z,
			xf.basis.y.x, xf.basis.y.y, xf.basis.y.z,
			xf.basis.z.x, xf.basis.z.y, xf.basis.z.z,
			xf.origin.x, xf.origin.y, xf.origin.z,
		],
		"surfaces": surfaces,
	}


func _infer_tag(nname: String, parent_name: String) -> String:
	var s: String = (nname + " " + parent_name).to_lower()
	if s.contains("paddlewheel") or s.contains("waterwheel") or s.contains("trough") or s.contains("bucket"):
		if s.contains("waterdisc") or s.contains("watersurface"):
			return "water"
		return "prop"
	if s.contains("waterfall"):
		return "waterfall"
	if s.contains("water") or s.contains("bay") or s.contains("sea"):
		return "water"
	if s.contains("cobble") or s.contains("terrace") or s.contains("cliff") or s.contains("flume") or s.contains("masonry") or s.contains("balustrade") or s.contains("buttress") or s.contains("apron") or s.contains("sluicearchway"):
		return "capital"
	if s.contains("terrain") or s.contains("horizon") or s.contains("chunk") or s.contains("stamp"):
		return "terrain"
	return "prop"


func _extract_material_hint(mat: Material, nname: String, parent_name: String, has_vcol: bool) -> Dictionary:
	var out: Dictionary = {
		"color": [0.68, 0.66, 0.62, 1.0],
		"use_vcol": has_vcol,
		"translucent": false,
		"double_sided": false,
		"roughness": 0.80,
		"metalness": 0.05,
	}
	var low: String = (nname + " " + parent_name).to_lower()
	if mat is ShaderMaterial:
		var spath: String = (mat as ShaderMaterial).shader.resource_path.to_lower() if (mat as ShaderMaterial).shader != null else ""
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
			out["matId"] = 2 if low.contains("terrace") else 3
		elif spath.contains("terrain") or spath.contains("horizon"):
			out["shaderKind"] = "terrain"
	elif mat is StandardMaterial3D:
		var sm: StandardMaterial3D = mat as StandardMaterial3D
		out["color"] = [sm.albedo_color.r, sm.albedo_color.g, sm.albedo_color.b, sm.albedo_color.a]
		out["use_vcol"] = sm.vertex_color_use_as_albedo and has_vcol
		out["roughness"] = sm.roughness
		out["metalness"] = sm.metallic
		out["translucent"] = sm.transparency != BaseMaterial3D.TRANSPARENCY_DISABLED
		out["alpha"] = sm.albedo_color.a
		out["double_sided"] = sm.cull_mode == BaseMaterial3D.CULL_DISABLED
		if sm.emission_enabled:
			out["emission"] = [sm.emission.r * sm.emission_energy_multiplier, sm.emission.g * sm.emission_energy_multiplier, sm.emission.b * sm.emission_energy_multiplier]
	if nname == "CatalogPaddleWheelMesh":
		out["color"] = [1.0, 1.0, 1.0, 1.0]
		out["use_vcol"] = has_vcol
		out["double_sided"] = true
		out["roughness"] = 0.78
		out["metalness"] = 0.08
		return out
	return out


func _align4() -> void:
	var rem: int = _bin_bytes.size() % 4
	if rem != 0:
		for _i: int in range(4 - rem):
			_bin_bytes.append(0)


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
		# Preserve baked AO stored in alpha channel gently for voxel atlas depth
		var ao: float = lerpf(1.0, clampf(c.a, 0.35, 1.0), 0.55)
		cols[i] = Color(c.r * ao, c.g * ao, c.b * ao, 1.0)
	return cols


func _append_u32_array(arr: PackedInt32Array) -> Dictionary:
	_align4()
	var off: int = _bin_bytes.size()
	var raw: PackedByteArray = arr.to_byte_array()
	_bin_bytes.append_array(raw)
	return {"off": off, "count": arr.size()}
