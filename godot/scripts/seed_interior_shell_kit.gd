class_name SeedInteriorShellKit
extends RefCounted
## WP-INT-1: Extensible Multi-Topology Instanced Interior Shell Composer.
##
## Builds all 6 non-cube topologies (plus any custom topology registered via
## `SeedInteriorTopologyRegistry.register_topology()`) x 5 roof profiles (plus custom
## roof builder callbacks) x 5-layer composite wall anatomy x 0.375m deep recessed
## arched/mullioned windows & doors x 24-layer micro-voxel PBR `seed_interior_surface.gdshader`
## x Teardown-grade cool skylight + sunbeam shafts + warm hearth lighting + corner AO
## x exact Jolt Physics colliders x standard `RoomKit PartGraph` export!

const InteriorMaterialBindingScript = preload("res://scripts/seed_interior_material_binding.gd")
const InteriorTopologyRegistryScript = preload("res://scripts/seed_interior_topology_registry.gd")

const VOXEL_SIZE_M: float = 0.0625
const WALL_THICKNESS_M: float = 0.375
const STAIR_RISER_M: float = 0.1875
const STAIR_TREAD_M: float = 0.3125
const BASEBOARD_H_M: float = 0.1875
const WAINSCOT_TOP_M: float = 1.0625
const CHAIR_RAIL_H_M: float = 0.0625
const CROWN_H_M: float = 0.25

const ROLE_FLOOR: int = 0
const ROLE_BASEBOARD: int = 1
const ROLE_WAINSCOT: int = 2
const ROLE_UPPER_WALL: int = 3
const ROLE_CROWN: int = 4
const ROLE_CEILING: int = 5
const ROLE_BEAM: int = 6
const ROLE_HEARTH: int = 7
const ROLE_WINDOW_GLASS: int = 8
const ROLE_RUG: int = 9
const ROLE_SCONCE_GLOW: int = 10
const ROLE_EMBER: int = 11

var _material_binding = null
var _topology_registry = null


func _init(
	material_binding = null,
	topology_registry = null
) -> void:
	_material_binding = material_binding
	_topology_registry = topology_registry


func ensure_dependencies() -> Dictionary:
	if _material_binding == null:
		_material_binding = InteriorMaterialBindingScript.new()
		if not _material_binding.load_strict():
			return {"ok": false, "error": "material_binding_failed: %s" % _material_binding.last_error}
	if _topology_registry == null:
		_topology_registry = InteriorTopologyRegistryScript.new()
		if not _topology_registry.load_default_catalog():
			return {"ok": false, "error": "topology_registry_failed: %s" % _topology_registry.get_last_error()}
	return {"ok": true}


func get_material_binding():
	return _material_binding


func get_topology_registry():
	return _topology_registry


static func _snap(v: float) -> float:
	return round(v / VOXEL_SIZE_M) * VOXEL_SIZE_M


## Mesh builder helper emitting UV0 (metric meters), UV2 (layerIndex, roleId), and COLOR (tint.rgb, contactAO).
class ShellMeshBuilder:
	var verts: PackedVector3Array = PackedVector3Array()
	var norms: PackedVector3Array = PackedVector3Array()
	var uvs: PackedVector2Array = PackedVector2Array()
	var uv2s: PackedVector2Array = PackedVector2Array()
	var cols: PackedColorArray = PackedColorArray()
	var indices: PackedInt32Array = PackedInt32Array()
	var triangle_count: int = 0

	func add_quad(
		p0: Vector3, p1: Vector3, p2: Vector3, p3: Vector3,
		n: Vector3,
		uv0: Vector2, uv1: Vector2, uv2: Vector2, uv3: Vector2,
		layer_idx: int, role_id: int,
		c0: Color = Color(1, 1, 1, 1),
		c1: Color = Color(1, 1, 1, 1),
		c2: Color = Color(1, 1, 1, 1),
		c3: Color = Color(1, 1, 1, 1)
	) -> void:
		var base: int = verts.size()
		var nn: Vector3 = n.normalized() if n.length_squared() > 1e-10 else Vector3.UP
		var lvec := Vector2(float(layer_idx), float(role_id))
		verts.append(p0)
		verts.append(p1)
		verts.append(p2)
		verts.append(p3)
		norms.append(nn)
		norms.append(nn)
		norms.append(nn)
		norms.append(nn)
		uvs.append(uv0)
		uvs.append(uv1)
		uvs.append(uv2)
		uvs.append(uv3)
		uv2s.append(lvec)
		uv2s.append(lvec)
		uv2s.append(lvec)
		uv2s.append(lvec)
		cols.append(c0)
		cols.append(c1)
		cols.append(c2)
		cols.append(c3)
		# Godot 4 cull_back front faces use CW winding: ((c - a).cross(b - a)).dot(nn) > 0
		var cross_n: Vector3 = (p2 - p0).cross(p1 - p0)
		if cross_n.dot(nn) >= 0.0:
			indices.append(base)
			indices.append(base + 1)
			indices.append(base + 2)
			indices.append(base)
			indices.append(base + 2)
			indices.append(base + 3)
		else:
			indices.append(base)
			indices.append(base + 2)
			indices.append(base + 1)
			indices.append(base)
			indices.append(base + 3)
			indices.append(base + 2)
		triangle_count += 2

	func add_tri(
		p0: Vector3, p1: Vector3, p2: Vector3,
		n: Vector3,
		uv0: Vector2, uv1: Vector2, uv2: Vector2,
		layer_idx: int, role_id: int,
		c0: Color = Color(1, 1, 1, 1),
		c1: Color = Color(1, 1, 1, 1),
		c2: Color = Color(1, 1, 1, 1)
	) -> void:
		var base: int = verts.size()
		var nn: Vector3 = n.normalized() if n.length_squared() > 1e-10 else Vector3.UP
		var lvec := Vector2(float(layer_idx), float(role_id))
		verts.append(p0)
		verts.append(p1)
		verts.append(p2)
		norms.append(nn)
		norms.append(nn)
		norms.append(nn)
		uvs.append(uv0)
		uvs.append(uv1)
		uvs.append(uv2)
		uv2s.append(lvec)
		uv2s.append(lvec)
		uv2s.append(lvec)
		cols.append(c0)
		cols.append(c1)
		cols.append(c2)
		# Godot 4 cull_back front faces use CW winding: ((c - a).cross(b - a)).dot(nn) > 0
		var cross_n: Vector3 = (p2 - p0).cross(p1 - p0)
		if cross_n.dot(nn) >= 0.0:
			indices.append(base)
			indices.append(base + 1)
			indices.append(base + 2)
		else:
			indices.append(base)
			indices.append(base + 2)
			indices.append(base + 1)
		triangle_count += 1

	## Adds an axis-aligned architectural prism with continuous metric UV projection and vertical AO gradient.
	func add_box(
		bmin: Vector3, bmax: Vector3,
		layer_idx: int, role_id: int,
		tint: Color = Color(1, 1, 1, 1),
		ao_bottom: float = 0.80,
		ao_top: float = 0.96,
		skip_faces: int = 0
	) -> void:
		var x0: float = bmin.x
		var y0: float = bmin.y
		var z0: float = bmin.z
		var x1: float = bmax.x
		var y1: float = bmax.y
		var z1: float = bmax.z
		if x1 <= x0 + 0.0005 or y1 <= y0 + 0.0005 or z1 <= z0 + 0.0005:
			return
		var cb := Color(tint.r, tint.g, tint.b, clampf(ao_bottom, 0.25, 1.0))
		var ct := Color(tint.r, tint.g, tint.b, clampf(ao_top, 0.25, 1.0))

		# +Y top (bit 0)
		if (skip_faces & 1) == 0:
			add_quad(
				Vector3(x0, y1, z0), Vector3(x1, y1, z0), Vector3(x1, y1, z1), Vector3(x0, y1, z1),
				Vector3.UP,
				Vector2(x0, z0), Vector2(x1, z0), Vector2(x1, z1), Vector2(x0, z1),
				layer_idx, role_id, ct, ct, ct, ct
			)
		# -Y bottom (bit 1)
		if (skip_faces & 2) == 0:
			add_quad(
				Vector3(x0, y0, z1), Vector3(x1, y0, z1), Vector3(x1, y0, z0), Vector3(x0, y0, z0),
				Vector3.DOWN,
				Vector2(x0, z1), Vector2(x1, z1), Vector2(x1, z0), Vector2(x0, z0),
				layer_idx, role_id, cb, cb, cb, cb
			)
		# +Z front (bit 2)
		if (skip_faces & 4) == 0:
			add_quad(
				Vector3(x0, y0, z1), Vector3(x1, y0, z1), Vector3(x1, y1, z1), Vector3(x0, y1, z1),
				Vector3(0, 0, 1),
				Vector2(x0 + z1, -y0), Vector2(x1 + z1, -y0), Vector2(x1 + z1, -y1), Vector2(x0 + z1, -y1),
				layer_idx, role_id, cb, cb, ct, ct
			)
		# -Z back (bit 3)
		if (skip_faces & 8) == 0:
			add_quad(
				Vector3(x1, y0, z0), Vector3(x0, y0, z0), Vector3(x0, y1, z0), Vector3(x1, y1, z0),
				Vector3(0, 0, -1),
				Vector2(x1 + z0, -y0), Vector2(x0 + z0, -y0), Vector2(x0 + z0, -y1), Vector2(x1 + z0, -y1),
				layer_idx, role_id, cb, cb, ct, ct
			)
		# +X right (bit 4)
		if (skip_faces & 16) == 0:
			add_quad(
				Vector3(x1, y0, z1), Vector3(x1, y0, z0), Vector3(x1, y1, z0), Vector3(x1, y1, z1),
				Vector3(1, 0, 0),
				Vector2(x1 + z1, -y0), Vector2(x1 + z0, -y0), Vector2(x1 + z0, -y1), Vector2(x1 + z1, -y1),
				layer_idx, role_id, cb, cb, ct, ct
			)
		# -X left (bit 5)
		if (skip_faces & 32) == 0:
			add_quad(
				Vector3(x0, y0, z0), Vector3(x0, y0, z1), Vector3(x0, y1, z1), Vector3(x0, y1, z0),
				Vector3(-1, 0, 0),
				Vector2(x0 + z0, -y0), Vector2(x0 + z1, -y0), Vector2(x0 + z1, -y1), Vector2(x0 + z0, -y1),
				layer_idx, role_id, cb, cb, ct, ct
			)

	## Adds an oriented beam/brace connecting `p_start` to `p_end` with square cross-section `thickness`.
	func add_strut(
		p_start: Vector3, p_end: Vector3,
		thickness: float,
		layer_idx: int, role_id: int,
		tint: Color = Color(1, 1, 1, 1),
		ao_val: float = 0.80
	) -> void:
		var axis: Vector3 = p_end - p_start
		var seg_len: float = axis.length()
		if seg_len < 0.02:
			return
		var dir: Vector3 = axis / seg_len
		var ref_up: Vector3 = Vector3.UP if absf(dir.y) < 0.92 else Vector3.FORWARD
		var u_raw: Vector3 = dir.cross(ref_up)
		if u_raw.length_squared() <= 1e-10:
			u_raw = dir.cross(Vector3.RIGHT)
		var u_dir: Vector3 = u_raw.normalized() if u_raw.length_squared() > 1e-10 else Vector3.RIGHT
		var v_raw: Vector3 = u_dir.cross(dir)
		var v_dir: Vector3 = v_raw.normalized() if v_raw.length_squared() > 1e-10 else Vector3.UP
		var u_vec: Vector3 = u_dir * (thickness * 0.5)
		var v_vec: Vector3 = v_dir * (thickness * 0.5)
		var c := Color(tint.r, tint.g, tint.b, ao_val)

		var s0: Vector3 = p_start - u_vec - v_vec
		var s1: Vector3 = p_start + u_vec - v_vec
		var s2: Vector3 = p_start + u_vec + v_vec
		var s3: Vector3 = p_start - u_vec + v_vec
		var e0: Vector3 = p_end - u_vec - v_vec
		var e1: Vector3 = p_end + u_vec - v_vec
		var e2: Vector3 = p_end + u_vec + v_vec
		var e3: Vector3 = p_end - u_vec + v_vec

		var corners_s: Array[Vector3] = [s0, s1, s2, s3]
		var corners_e: Array[Vector3] = [e0, e1, e2, e3]
		var face_n: Array[Vector3] = [
			-v_dir,
			u_dir,
			v_dir,
			-u_dir,
		]
		for fi: int in range(4):
			var ni: int = (fi + 1) % 4
			add_quad(
				corners_s[fi], corners_s[ni], corners_e[ni], corners_e[fi],
				face_n[fi],
				Vector2(0.0, 0.0), Vector2(thickness, 0.0), Vector2(thickness, seg_len), Vector2(0.0, seg_len),
				layer_idx, role_id, c, c, c, c
			)
		# End caps
		add_quad(s0, s3, s2, s1, -dir, Vector2(0, 0), Vector2(thickness, 0), Vector2(thickness, thickness), Vector2(0, thickness), layer_idx, role_id, c, c, c, c)
		add_quad(e0, e1, e2, e3, dir, Vector2(0, 0), Vector2(thickness, 0), Vector2(thickness, thickness), Vector2(0, thickness), layer_idx, role_id, c, c, c, c)

	func build_array_mesh() -> ArrayMesh:
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = verts
		arrays[Mesh.ARRAY_NORMAL] = norms
		arrays[Mesh.ARRAY_TEX_UV] = uvs
		arrays[Mesh.ARRAY_TEX_UV2] = uv2s
		arrays[Mesh.ARRAY_COLOR] = cols
		arrays[Mesh.ARRAY_INDEX] = indices
		var am := ArrayMesh.new()
		if verts.size() >= 3 and indices.size() >= 3:
			am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
		return am


## Main entry point: composes an instanced interior cell shell for any archetype or topology ID.
func build_interior_shell(archetype_or_topology: String, overrides: Dictionary = {}) -> Dictionary:
	var dep_chk: Dictionary = ensure_dependencies()
	if not bool(dep_chk.get("ok", false)):
		return dep_chk

	var plan: Dictionary = _topology_registry.resolve_build_plan(archetype_or_topology, overrides)
	var topo_id: String = str(plan["topologyId"])
	var roof_id: String = str(plan["roofProfileId"])
	var arch_id: String = str(plan.get("archetypeId", ""))
	var raw_culture: String = str(overrides.get("culture", plan.get("culture", ""))).strip_edges().to_lower()
	var culture_id: String = InteriorMaterialBindingScript.resolve_culture_id(raw_culture) if not raw_culture.is_empty() else ""
	var culture_profile: Dictionary = InteriorMaterialBindingScript.get_culture_profile(culture_id) if not culture_id.is_empty() else {}
	var arch_craft: Dictionary = InteriorMaterialBindingScript.get_archetype_craft_profile(arch_id)
	var time_of_day_h: float = float(overrides.get("time_of_day_h", 14.5))
	var tod_state: Dictionary = InteriorMaterialBindingScript.evaluate_time_of_day_lighting(time_of_day_h)
	var topo_spec: Dictionary = plan["topology"] as Dictionary
	var roof_spec: Dictionary = plan["roofProfile"] as Dictionary
	var dims: Dictionary = plan["dimensionsM"] as Dictionary
	var mat_kits: Dictionary = plan["materials"] as Dictionary
	if not culture_id.is_empty() and not (overrides.has("materials") and overrides["materials"] is Dictionary):
		mat_kits = InteriorMaterialBindingScript.resolve_cultural_materials(arch_id, culture_id, mat_kits)

	var W: float = _snap(float(dims.get("width", 10.0)))
	var D: float = _snap(float(dims.get("depth", 8.0)))
	var H_eave: float = _snap(float(dims.get("eaveHeight", 4.0)))
	var H_ridge: float = _snap(maxf(H_eave, float(dims.get("ridgeHeight", H_eave))))
	var hw: float = W * 0.5
	var hd: float = D * 0.5

	# Resolve 24-layer indices from material binding
	var layers: Dictionary = {
		"floor": _material_binding.resolve_kit_layer(str(mat_kits.get("floor", "int_floor_oak_wide_planks")), 0),
		"floor_sec": _material_binding.resolve_kit_layer(str(mat_kits.get("floorSecondary", mat_kits.get("floor", "int_floor_slate_soot_flagstone"))), 3),
		"wall": _material_binding.resolve_kit_layer(str(mat_kits.get("wall", "int_wall_aged_lime_plaster")), 6),
		"wainscot": _material_binding.resolve_kit_layer(str(mat_kits.get("wainscot", "int_wainscot_oak_paneled_dado")), 12),
		"trim": _material_binding.resolve_kit_layer(str(mat_kits.get("trim", "int_trim_carved_molding_walnut")), 15),
		"ceiling": _material_binding.resolve_kit_layer(str(mat_kits.get("ceiling", "int_ceiling_dark_plank_deck")), 16),
		"beam": _material_binding.resolve_kit_layer(str(mat_kits.get("beam", "int_timber_structural_beam_oak")), 14),
		"hearth": _material_binding.resolve_kit_layer(str(mat_kits.get("hearth", "int_wall_smoked_hearth_brick")), 8),
		"hearth_trim": _material_binding.resolve_kit_layer(str(mat_kits.get("hearthTrim", "int_hearth_firebrick_soot_arch")), 19),
		"glass": _material_binding.resolve_kit_layer(str(mat_kits.get("glass", "int_window_leaded_diamond_glass")), 23),
		"rug": _material_binding.resolve_kit_layer(str(mat_kits.get("rug", "int_textile_woven_rug_tapestry")), 22),
	}

	var root := Node3D.new()
	root.name = "InteriorShell_%s_%s" % [topo_id, roof_id]
	var mesh_builder := ShellMeshBuilder.new()
	var glass_builder := ShellMeshBuilder.new()
	var colliders: Array[Dictionary] = []
	var sunbeam_specs: Array[Dictionary] = []
	var light_specs: Array[Dictionary] = []
	var customizer_slots: Dictionary = {}
	var shell_sconces: Array[Dictionary] = []

	# Extract outer perimeter polygon in counter-clockwise world XZ (meters)
	var perimeter: Array[Vector2] = _compute_perimeter_polygon(topo_spec, W, D)
	var footprint_kind: String = str(topo_spec.get("footprintKind", "rect"))

	# 1. Floor geometry + optional SunkenHearthPit (-0.5625m, 3 steps)
	var sunken_pit: Dictionary = plan.get("sunkenPit", {}) as Dictionary
	var has_sunken_pit: bool = not sunken_pit.is_empty()
	var pit_info: Dictionary = {}
	if has_sunken_pit:
		pit_info = _build_sunken_pit_floor(mesh_builder, colliders, W, D, sunken_pit, layers)
	else:
		_build_flat_floor_for_polygon(mesh_builder, colliders, perimeter, W, D, 0.0, int(layers["floor"]), footprint_kind, topo_spec)

	# 2. Composite 5-layer perimeter walls with 0.375m deep recessed windows & doors
	var openings_list: Array = topo_spec.get("openings", []) as Array
	var hearth_pos := Vector3(0.0, 0.75, -hd + 0.5)
	var built_openings: Array[Dictionary] = _build_perimeter_walls_5layer(
		mesh_builder, glass_builder, colliders, sunbeam_specs, light_specs,
		perimeter, openings_list, H_eave, layers, str(plan.get("hearthKind", "tavern_hearth")),
		W, D, customizer_slots, shell_sconces
	)
	for bo: Dictionary in built_openings:
		if str(bo.get("kind", "")).contains("hearth") or str(bo.get("kind", "")).contains("forge"):
			hearth_pos = bo.get("focal_pos", hearth_pos) as Vector3

	# L-shape / T-shape interior dividing arch headers & structural posts
	if footprint_kind == "l_shape":
		_build_l_shape_partition_arch(mesh_builder, colliders, topo_spec, W, D, H_eave, layers)
	elif footprint_kind == "t_shape":
		_build_t_shape_wing_arches(mesh_builder, colliders, topo_spec, W, D, H_eave, layers)
	elif footprint_kind == "octagonal":
		_build_octagonal_colonnade(mesh_builder, colliders, topo_spec, W, D, H_eave, layers)

	# 3. Optional walkable LoftMezzanine (1F + 2F balcony + corner staircase + balustrade + exact Jolt stair treads!)
	var hearth_kind: String = str(plan.get("hearthKind", "tavern_hearth"))
	var mezzanine: Dictionary = plan.get("mezzanine", {}) as Dictionary
	var stair_links: Array[Dictionary] = []
	var mezzanine_info: Dictionary = {}
	if not mezzanine.is_empty():
		mezzanine_info = _build_loft_mezzanine(mesh_builder, colliders, stair_links, W, D, H_eave, mezzanine, layers, hearth_pos, hearth_kind != "none", footprint_kind, topo_spec)
	if has_sunken_pit and pit_info.has("stair_links"):
		for sl: Dictionary in (pit_info["stair_links"] as Array):
			stair_links.append(sl)

	# 4. Roof / Ceiling Profile (extensible callback OR one of 5 built-in profiles!)
	var custom_roof_cb: Callable = _topology_registry.get_roof_builder(roof_id)
	if custom_roof_cb.is_valid():
		custom_roof_cb.call(mesh_builder, colliders, plan, layers, perimeter)
	else:
		_build_roof_profile(mesh_builder, colliders, sunbeam_specs, light_specs, roof_spec, perimeter, W, D, H_eave, H_ridge, layers, footprint_kind)

	# 5. Focal Hearth / Forge / Fireplace / Bath Basin Architectural Centerpiece
	if hearth_kind != "none":
		hearth_pos = _build_focal_hearth(mesh_builder, colliders, light_specs, hearth_kind, hearth_pos, H_eave, H_ridge, layers, has_sunken_pit, pit_info)

	# 6. Woven accent rug (Kit 22) + optional architectural showcase furniture accents for proof shots
	var shell_rug_bounds: Array[Dictionary] = []
	var include_rug: bool = bool(overrides.get("include_woven_rug", hearth_kind != "blacksmith_forge" and hearth_kind != "bath_steam_basin"))
	if include_rug:
		var rug_floor_y: float = float(pit_info.get("pit_floor_y", 0.0)) if has_sunken_pit else 0.0
		var rug_y: float = rug_floor_y + 0.012
		var rug_w: float = minf(W * 0.36, 3.5)
		var rug_d: float = minf(D * 0.32, 2.75)
		var rug_cx: float = 0.0
		var rug_cz: float = 0.45
		var rug_min_x: float = rug_cx - rug_w * 0.5
		var rug_max_x: float = rug_cx + rug_w * 0.5
		var rug_min_z: float = rug_cz - rug_d * 0.5
		var rug_max_z: float = rug_cz + rug_d * 0.5
		var rug_floor_id: int = -1 if has_sunken_pit else 0
		var rt_arr: Array = mat_kits.get("rugTint", [1.0, 1.0, 1.0]) as Array
		var rug_col := Color(
			float(rt_arr[0]) if rt_arr.size() >= 1 else 1.0,
			float(rt_arr[1]) if rt_arr.size() >= 2 else 1.0,
			float(rt_arr[2]) if rt_arr.size() >= 3 else 1.0,
			1.0
		)
		mesh_builder.add_box(
			Vector3(rug_min_x, rug_y - 0.01, rug_min_z),
			Vector3(rug_max_x, rug_y + 0.015, rug_max_z),
			int(layers["rug"]), ROLE_RUG, rug_col, 0.72, 0.96, 2
		)
		shell_rug_bounds.append({
			"min_x": rug_min_x,
			"max_x": rug_max_x,
			"min_z": rug_min_z,
			"max_z": rug_max_z,
			"cx": rug_cx,
			"cz": rug_cz,
			"floor_y": rug_floor_y,
			"floor_id": rug_floor_id,
		})

	if bool(overrides.get("include_architectural_props", false)):
		_build_architectural_vignette_props(mesh_builder, colliders, plan, layers, W, D, pit_info, mezzanine_info, hearth_pos)

	# 7. Instantiate PBR ShaderMaterial + Shell MeshInstance3D + Leaded Window Glass MeshInstance3D
	var wt_arr: Array = mat_kits.get("wallTint", [1.0, 1.0, 1.0]) as Array
	var wall_tint_col := Color(
		float(wt_arr[0]) if wt_arr.size() >= 1 else 1.0,
		float(wt_arr[1]) if wt_arr.size() >= 2 else 1.0,
		float(wt_arr[2]) if wt_arr.size() >= 3 else 1.0
	)
	var cult_light: Dictionary = culture_profile.get("lighting", {}) as Dictionary
	var base_hearth_warmth: float = float(cult_light.get("hearthWarmthStrength", 0.28)) if hearth_kind != "none" else 0.08
	var hearth_tint_col := Color(1.10, 0.87, 0.64)
	if cult_light.has("hearthColorRgb") and (cult_light["hearthColorRgb"] as Array).size() >= 3:
		var hc: Array = cult_light["hearthColorRgb"] as Array
		hearth_tint_col = Color(
			lerpf(1.04, float(hc[0]) * 1.12, 0.6),
			lerpf(0.92, float(hc[1]) * 1.25, 0.6),
			lerpf(0.76, float(hc[2]) * 1.55, 0.6)
		)
	var shell_mat: ShaderMaterial = _material_binding.create_interior_material({
		"tile_m": 4.0,
		"normal_strength": 1.24,
		"crevice_ao_strength": 0.75,
		"corner_ao_strength": 0.88,
		"wall_tint": wall_tint_col,
		"hearth_world_pos": hearth_pos,
		"hearth_warmth_strength": clampf(base_hearth_warmth * float(tod_state.get("hearth_warmth_mul", 1.0)), 0.04, 0.48),
		"hearth_tint": hearth_tint_col,
		"window_bounce_tint": tod_state.get("window_bounce_color", Color(0.84, 0.92, 1.0)),
		"window_bounce_strength": float(tod_state.get("window_bounce_strength", 0.14)),
		"practical_emissive_scale": float(tod_state.get("sconce_energy_mul", 1.0)),
		"room_eave_height_m": H_eave,
	})

	var shell_mi := MeshInstance3D.new()
	shell_mi.name = "InteriorShellMesh"
	shell_mi.mesh = mesh_builder.build_array_mesh()
	shell_mi.material_override = shell_mat
	shell_mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	shell_mi.gi_mode = GeometryInstance3D.GI_MODE_STATIC
	shell_mi.set_meta("use_interior_array", true)
	shell_mi.set_meta("interior_topology_id", topo_id)
	shell_mi.set_meta("interior_roof_profile_id", roof_id)
	shell_mi.set_meta("base_hearth_warmth_strength", base_hearth_warmth)
	if not culture_id.is_empty():
		shell_mi.set_meta("interior_culture_id", culture_id)
	root.add_child(shell_mi)

	var lighting_mood: String = str(plan.get("lightingMood", "warm_hearth_cool_window"))
	var glass_mat: ShaderMaterial = null
	if glass_builder.verts.size() >= 3:
		var base_sky_glow: Color = _sky_glow_for_mood(lighting_mood, culture_profile)
		var tod_win_col: Color = tod_state.get("window_color", Color(0.84, 0.93, 1.0)) as Color
		var effective_glass_glow := Color(
			clampf(base_sky_glow.r * tod_win_col.r * 1.12, 0.15, 1.0),
			clampf(base_sky_glow.g * tod_win_col.g * 1.06, 0.18, 1.0),
			clampf(base_sky_glow.b * tod_win_col.b * 1.04, 0.22, 1.0)
		)
		glass_mat = _material_binding.create_interior_material({
			"tile_m": 2.0,
			"normal_strength": 1.15,
			"window_sky_glow": effective_glass_glow,
			"window_glass_emission": float(tod_state.get("window_glass_emission", 1.55)),
		})
		var glass_mi := MeshInstance3D.new()
		glass_mi.name = "InteriorLeadedGlassMesh"
		glass_mi.mesh = glass_builder.build_array_mesh()
		glass_mi.material_override = glass_mat
		glass_mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		glass_mi.gi_mode = GeometryInstance3D.GI_MODE_STATIC
		glass_mi.set_meta("use_interior_array", true)
		glass_mi.set_meta("base_sky_glow", base_sky_glow)
		root.add_child(glass_mi)

	var quality_tier: String = SeedQualityProfile.normalize_quality_tier(str(overrides.get("quality_tier", "High")))
	var is_indoors: bool = bool(overrides.get("is_indoors", true))
	var peeper: Dictionary = SeedWorldgenConfig.get_section("lighting_peeper")
	var perf: Dictionary = SeedWorldgenConfig.get_section("perf_guardrails")
	var tier_ov_map: Dictionary = peeper.get("tier_overrides", {}) as Dictionary if (peeper.get("tier_overrides", null) is Dictionary) else {}
	var tier_ov: Dictionary = tier_ov_map.get(quality_tier, {}) as Dictionary if (tier_ov_map.get(quality_tier, null) is Dictionary) else {}
	var want_voxelgi: bool = bool(tier_ov.get("voxelgi_enabled", quality_tier in ["High", "Ultra"]))
	var want_volfog: bool = bool(tier_ov.get("volumetric_fog_enabled", quality_tier != "Low"))

	# 8. Build volumetric sunbeam shafts (visible ONLY on Low tier where volumetric fog is disabled;
	#    Medium+ tiers use genuine bounded FogVolume + shadowed window spotlights per PEEPER P0.3!)
	var shafts_node := _build_sunbeam_shafts(sunbeam_specs, lighting_mood)
	if shafts_node != null:
		if want_volfog:
			shafts_node.visible = false
			shafts_node.set_meta("hidden_for_volumetric_fog", true)
		root.add_child(shafts_node)

	# 9. Build warm/cool practical interior lighting strictly capped at <= 2 active shadow casters per room
	#    (RTX 4060 budget!) with localized non-shadow sconce/lantern bounce pools + time-of-day response.
	var light_build: Dictionary = _build_interior_lights_with_stats(
		root, light_specs, lighting_mood, W, D, H_eave, hearth_pos, quality_tier, is_indoors, peeper, perf,
		culture_profile, arch_craft, tod_state
	)
	var light_nodes: Array[Light3D] = light_build["lights"] as Array[Light3D]
	var shadow_hearth_count: int = int(light_build["shadow_hearth_count"])
	var shadow_spot_count: int = int(light_build.get("shadow_spot_count", 0))
	var total_shadow_lights: int = int(light_build.get("total_shadow_lights", shadow_hearth_count + shadow_spot_count))
	var max_shadow_hearths: int = int(light_build["max_shadow_hearths"])
	var practical_sconce_count: int = int(light_build.get("practical_sconce_count", 0))

	# 9b. PEEPER P0.3: Room-bounded VoxelGI (High/Ultra only), box-projected ReflectionProbe, & local FogVolume (Medium+)
	var voxel_gi_node: VoxelGI = _build_interior_voxel_gi(root, W, H_ridge, D, quality_tier, peeper) if want_voxelgi else null
	var refl_probe_node: ReflectionProbe = _build_interior_reflection_probe(root, W, H_ridge, D, quality_tier)
	var fog_volume_node: FogVolume = _build_interior_fog_volume(root, W, H_ridge, D, lighting_mood, float(tod_state.get("fog_density_mul", 1.0))) if want_volfog else null

	root.set_meta("interior_culture_id", culture_id)
	root.set_meta("interior_lighting_mood", lighting_mood)
	root.set_meta("interior_time_of_day_h", time_of_day_h)

	# 10. Build Jolt StaticBody3D colliders
	var body := StaticBody3D.new()
	body.name = "InteriorShellColliders"
	var collider_count: int = 0
	var pit_step_colliders: int = 0
	var loft_stair_colliders: int = 0
	for c_spec: Dictionary in colliders:
		var csize: Vector3 = c_spec["size"] as Vector3
		var cpos: Vector3 = c_spec["center"] as Vector3
		if csize.x < 0.01 or csize.y < 0.01 or csize.z < 0.01:
			continue
		var cs := CollisionShape3D.new()
		cs.name = str(c_spec.get("name", "Col_%d" % collider_count))
		var box := BoxShape3D.new()
		box.size = csize
		cs.shape = box
		cs.position = cpos
		body.add_child(cs)
		collider_count += 1
		var tag: String = str(c_spec.get("tag", ""))
		if tag == "sunken_pit_step":
			pit_step_colliders += 1
		elif tag == "loft_stair_tread":
			loft_stair_colliders += 1
	root.add_child(body)

	# 11. Emit standard Rust `RoomKit PartGraph` dictionary
	var part_graph: Dictionary = _build_room_kit_part_graph(plan, perimeter, W, D, H_eave, built_openings, stair_links, pit_info, mezzanine_info)

	return {
		"ok": true,
		"shell_root": root,
		"shell_mesh_instance": shell_mi,
		"material": shell_mat,
		"archetype_id": str(plan.get("archetypeId", "")),
		"topology_id": topo_id,
		"secondary_topology_id": str(plan.get("secondaryTopologyId", "")),
		"roof_profile_id": roof_id,
		"dimensions_m": Vector3(W, H_ridge, D),
		"eave_height_m": H_eave,
		"triangle_count": mesh_builder.triangle_count + glass_builder.triangle_count,
		"collider_stats": {
			"total": collider_count,
			"sunken_pit_steps": pit_step_colliders,
			"loft_stair_treads": loft_stair_colliders,
		},
		"light_count": light_nodes.size(),
		"shadow_hearth_count": shadow_hearth_count,
		"shadow_spot_count": shadow_spot_count,
		"total_shadow_lights": total_shadow_lights,
		"max_shadow_hearths": max_shadow_hearths,
		"practical_sconce_count": practical_sconce_count,
		"culture_id": culture_id,
		"time_of_day_h": time_of_day_h,
		"quality_tier": quality_tier,
		"voxel_gi": voxel_gi_node,
		"reflection_probe": refl_probe_node,
		"fog_volume": fog_volume_node,
		"sunbeam_count": sunbeam_specs.size(),
		"hearth_pos": hearth_pos,
		"customizer_slots": customizer_slots,
		"shell_rug_bounds": shell_rug_bounds,
		"shell_sconces": shell_sconces,
		"part_graph": part_graph,
	}


func _compute_perimeter_polygon(topo_spec: Dictionary, W: float, D: float) -> Array[Vector2]:
	var hw: float = W * 0.5
	var hd: float = D * 0.5
	var kind: String = str(topo_spec.get("footprintKind", "rect"))
	var pts: Array[Vector2] = []

	if kind == "l_shape":
		var lc: Dictionary = topo_spec.get("lCutout", {}) as Dictionary
		var cw: float = _snap(W * float(lc.get("widthRatio", 0.36)))
		var cd: float = _snap(D * float(lc.get("depthRatio", 0.38)))
		# NE cutout L-shape (clockwise/CCW consistent: North -> step -> East -> South -> West)
		pts = [
			Vector2(-hw, -hd),
			Vector2(hw - cw, -hd),
			Vector2(hw - cw, -hd + cd),
			Vector2(hw, -hd + cd),
			Vector2(hw, hd),
			Vector2(-hw, hd),
		]
	elif kind == "t_shape":
		var tw: Dictionary = topo_spec.get("tWings", {}) as Dictionary
		var stem_hw: float = _snap(W * float(tw.get("stemWidthRatio", 0.54)) * 0.5)
		var bar_z: float = _snap(-hd + D * float(tw.get("barDepthRatio", 0.46)))
		pts = [
			Vector2(-hw, -hd),
			Vector2(hw, -hd),
			Vector2(hw, bar_z),
			Vector2(stem_hw, bar_z),
			Vector2(stem_hw, hd),
			Vector2(-stem_hw, hd),
			Vector2(-stem_hw, bar_z),
			Vector2(-hw, bar_z),
		]
	elif kind == "octagonal":
		var oc: Dictionary = topo_spec.get("octagon", {}) as Dictionary
		var cr: float = float(oc.get("chamferRatio", 0.29))
		var cx: float = _snap(hw * (1.0 - cr * 2.0))
		var cz: float = _snap(hd * (1.0 - cr * 2.0))
		pts = [
			Vector2(-cx, -hd),
			Vector2(cx, -hd),
			Vector2(hw, -cz),
			Vector2(hw, cz),
			Vector2(cx, hd),
			Vector2(-cx, hd),
			Vector2(-hw, cz),
			Vector2(-hw, -cz),
		]
	elif kind == "polygon":
		var zones: Array = topo_spec.get("zones", []) as Array
		if not zones.is_empty():
			var pnorm: Array = (zones[0] as Dictionary).get("polygonNorm", []) as Array
			for v_raw: Variant in pnorm:
				if v_raw is Array and (v_raw as Array).size() >= 2:
					var va: Array = v_raw as Array
					pts.append(Vector2(_snap(float(va[0]) * W), _snap(float(va[1]) * D)))
	if pts.size() < 3:
		pts = [
			Vector2(-hw, -hd),
			Vector2(hw, -hd),
			Vector2(hw, hd),
			Vector2(-hw, hd),
		]
	return pts


func _build_flat_floor_for_polygon(
	mb: ShellMeshBuilder,
	colliders: Array[Dictionary],
	perimeter: Array[Vector2],
	W: float, D: float, y_top: float,
	floor_layer: int,
	footprint_kind: String,
	topo_spec: Dictionary
) -> void:
	var hw: float = W * 0.5
	var hd: float = D * 0.5
	var slab_t: float = 0.25

	if footprint_kind == "l_shape":
		var lc: Dictionary = topo_spec.get("lCutout", {}) as Dictionary
		var cw: float = _snap(W * float(lc.get("widthRatio", 0.36)))
		var cd: float = _snap(D * float(lc.get("depthRatio", 0.38)))
		# Main front rectangle + rear west wing
		_emit_ao_floor_slab(mb, colliders, -hw, hw, -hd + cd, hd, y_top, slab_t, floor_layer, "Floor_Front")
		_emit_ao_floor_slab(mb, colliders, -hw, hw - cw, -hd, -hd + cd, y_top, slab_t, floor_layer, "Floor_RearWing")
	elif footprint_kind == "t_shape":
		var tw: Dictionary = topo_spec.get("tWings", {}) as Dictionary
		var stem_hw: float = _snap(W * float(tw.get("stemWidthRatio", 0.54)) * 0.5)
		var bar_z: float = _snap(-hd + D * float(tw.get("barDepthRatio", 0.46)))
		_emit_ao_floor_slab(mb, colliders, -hw, hw, -hd, bar_z, y_top, slab_t, floor_layer, "Floor_Transept")
		_emit_ao_floor_slab(mb, colliders, -stem_hw, stem_hw, bar_z, hd, y_top, slab_t, floor_layer, "Floor_Nave")
	elif footprint_kind == "octagonal" or footprint_kind == "polygon":
		# Fan triangulate polygon with center bright AO and perimeter edge contact AO!
		var center := Vector2.ZERO
		for p: Vector2 in perimeter:
			center += p
		center /= float(perimeter.size())
		var c_center := Color(1.0, 1.0, 1.0, 0.98)
		var c_edge := Color(1.0, 1.0, 1.0, 0.58)
		for i: int in range(perimeter.size()):
			var a: Vector2 = perimeter[i]
			var b: Vector2 = perimeter[(i + 1) % perimeter.size()]
			mb.add_tri(
				Vector3(center.x, y_top, center.y),
				Vector3(a.x, y_top, a.y),
				Vector3(b.x, y_top, b.y),
				Vector3.UP,
				center, a, b,
				floor_layer, ROLE_FLOOR, c_center, c_edge, c_edge
			)
		colliders.append({
			"name": "Floor_PolygonMain",
			"center": Vector3(0.0, y_top - slab_t * 0.5, 0.0),
			"size": Vector3(W, slab_t, D),
			"tag": "floor_slab",
		})
	else:
		_emit_ao_floor_slab(mb, colliders, -hw, hw, -hd, hd, y_top, slab_t, floor_layer, "Floor_Main")


## Subdivided floor slab so wall-perimeter corners receive crisp pre-baked contact AO!
func _emit_ao_floor_slab(
	mb: ShellMeshBuilder,
	colliders: Array[Dictionary],
	x0: float, x1: float, z0: float, z1: float,
	y_top: float, slab_t: float,
	floor_layer: int,
	col_name: String
) -> void:
	var nx: int = clampi(int(round((x1 - x0) / 1.0)), 2, 16)
	var nz: int = clampi(int(round((z1 - z0) / 1.0)), 2, 16)
	var dx: float = (x1 - x0) / float(nx)
	var dz: float = (z1 - z0) / float(nz)

	for iz: int in range(nz):
		var za: float = z0 + float(iz) * dz
		var zb: float = za + dz
		for ix: int in range(nx):
			var xa: float = x0 + float(ix) * dx
			var xb: float = xa + dx
			var c00 := _floor_ao_color(xa, za, x0, x1, z0, z1)
			var c10 := _floor_ao_color(xb, za, x0, x1, z0, z1)
			var c11 := _floor_ao_color(xb, zb, x0, x1, z0, z1)
			var c01 := _floor_ao_color(xa, zb, x0, x1, z0, z1)
			mb.add_quad(
				Vector3(xa, y_top, za), Vector3(xb, y_top, za), Vector3(xb, y_top, zb), Vector3(xa, y_top, zb),
				Vector3.UP,
				Vector2(xa, za), Vector2(xb, za), Vector2(xb, zb), Vector2(xa, zb),
				floor_layer, ROLE_FLOOR, c00, c10, c11, c01
			)

	colliders.append({
		"name": col_name,
		"center": Vector3((x0 + x1) * 0.5, y_top - slab_t * 0.5, (z0 + z1) * 0.5),
		"size": Vector3(x1 - x0, slab_t, z1 - z0),
		"tag": "floor_slab",
	})


func _floor_ao_color(x: float, z: float, x0: float, x1: float, z0: float, z1: float) -> Color:
	var d_wall: float = minf(minf(absf(x - x0), absf(x1 - x)), minf(absf(z - z0), absf(z1 - z)))
	var d_corner: float = minf(absf(x - x0), absf(x1 - x)) + minf(absf(z - z0), absf(z1 - z))
	var wall_t: float = clampf(d_wall / 1.15, 0.0, 1.0)
	var corner_t: float = clampf(d_corner / 1.75, 0.0, 1.0)
	var ao: float = lerpf(0.48, 1.0, wall_t * 0.65 + corner_t * 0.35)
	return Color(1.0, 1.0, 1.0, ao)


## Builds SunkenHearthPit: outer walkway at y=0.0m, recessed central pit at y=-0.5625m with 3 walkable 0.1875m steps!
func _build_sunken_pit_floor(
	mb: ShellMeshBuilder,
	colliders: Array[Dictionary],
	W: float, D: float,
	pit_spec: Dictionary,
	layers: Dictionary
) -> Dictionary:
	var hw: float = W * 0.5
	var hd: float = D * 0.5
	var inset_x: float = _snap(W * float(pit_spec.get("insetXRatio", 0.22)))
	var inset_z: float = _snap(D * float(pit_spec.get("insetZRatio", 0.22)))
	var pit_x0: float = -hw + inset_x
	var pit_x1: float = hw - inset_x
	var pit_z0: float = -hd + inset_z
	var pit_z1: float = hd - inset_z
	var pit_y: float = _snap(float(pit_spec.get("depthM", -0.5625)))
	var step_count: int = clampi(int(pit_spec.get("stepCount", 3)), 1, 6)
	var riser: float = absf(pit_y) / float(step_count)
	var tread: float = STAIR_TREAD_M
	var floor_layer: int = int(layers["floor"])
	var pit_layer: int = int(layers["floor_sec"])
	var trim_layer: int = int(layers["trim"])
	var wainscot_layer: int = int(layers["wainscot"])

	# 4 perimeter walkway slabs around the pit at y = 0.0
	_emit_ao_floor_slab(mb, colliders, -hw, hw, -hd, pit_z0, 0.0, 0.25, floor_layer, "Floor_WalkNorth")
	_emit_ao_floor_slab(mb, colliders, -hw, hw, pit_z1, hd, 0.0, 0.25, floor_layer, "Floor_WalkSouth")
	_emit_ao_floor_slab(mb, colliders, -hw, pit_x0, pit_z0, pit_z1, 0.0, 0.25, floor_layer, "Floor_WalkWest")
	_emit_ao_floor_slab(mb, colliders, pit_x1, hw, pit_z0, pit_z1, 0.0, 0.25, floor_layer, "Floor_WalkEast")

	# Sunken central pit floor at y = -0.5625m
	_emit_ao_floor_slab(mb, colliders, pit_x0, pit_x1, pit_z0, pit_z1, pit_y, 0.25, pit_layer, "Floor_SunkenPit")

	# Retaining riser curb walls lining the pit perimeter + carved top nosing lip
	mb.add_box(Vector3(pit_x0, pit_y, pit_z0 - 0.125), Vector3(pit_x1, 0.0, pit_z0), wainscot_layer, ROLE_WAINSCOT, Color(1, 1, 1, 1), 0.52, 0.88)
	mb.add_box(Vector3(pit_x0, pit_y, pit_z1), Vector3(pit_x1, 0.0, pit_z1 + 0.125), wainscot_layer, ROLE_WAINSCOT, Color(1, 1, 1, 1), 0.52, 0.88)
	mb.add_box(Vector3(pit_x0 - 0.125, pit_y, pit_z0), Vector3(pit_x0, 0.0, pit_z1), wainscot_layer, ROLE_WAINSCOT, Color(1, 1, 1, 1), 0.52, 0.88)
	mb.add_box(Vector3(pit_x1, pit_y, pit_z0), Vector3(pit_x1 + 0.125, 0.0, pit_z1), wainscot_layer, ROLE_WAINSCOT, Color(1, 1, 1, 1), 0.52, 0.88)

	# Low timber/stone dwarf parapet posts on pit corners for crisp silhouette!
	if bool(pit_spec.get("lowParapet", true)):
		var corners: Array[Vector2] = [
			Vector2(pit_x0, pit_z0), Vector2(pit_x1, pit_z0),
			Vector2(pit_x0, pit_z1), Vector2(pit_x1, pit_z1),
		]
		for cp: Vector2 in corners:
			mb.add_box(Vector3(cp.x - 0.125, pit_y, cp.y - 0.125), Vector3(cp.x + 0.125, 0.5625, cp.y + 0.125), int(layers["beam"]), ROLE_BEAM, Color(1, 1, 1, 1), 0.60, 0.94)
		# East and North dwarf curb benches along pit rim (leaving South & West steps completely open!)
		mb.add_box(Vector3(pit_x1 - 0.0625, 0.0, pit_z0 + 0.125), Vector3(pit_x1 + 0.125, 0.375, pit_z1 - 0.125), trim_layer, ROLE_BASEBOARD, Color(1, 1, 1, 1), 0.65, 0.94)

	# Build 3 exact 0.1875m walkable steps descending into the pit on entry sides (South + West)
	var step_sides: Array = pit_spec.get("stepEntrySides", ["south"]) as Array
	var stair_links: Array[Dictionary] = []
	for side_raw: Variant in step_sides:
		var side: String = str(side_raw).to_lower()
		if side == "south":
			var sw: float = minf(2.5, (pit_x1 - pit_x0) * 0.55)
			for si: int in range(step_count):
				var top_y: float = -float(si) * riser
				var bot_y: float = pit_y
				var sz1: float = pit_z1 - float(si) * tread
				var sz0: float = sz1 - tread
				mb.add_box(Vector3(-sw * 0.5, bot_y, sz0), Vector3(sw * 0.5, top_y, sz1), trim_layer, ROLE_FLOOR, Color(1, 1, 1, 1), 0.60, 0.96)
				colliders.append({
					"name": "SunkenStep_South_%d" % si,
					"center": Vector3(0.0, (bot_y + top_y) * 0.5, (sz0 + sz1) * 0.5),
					"size": Vector3(sw, maxf(0.0625, top_y - bot_y), tread),
					"tag": "sunken_pit_step",
				})
			stair_links.append({
				"id": "stair_sunken_south",
				"from_floor_id": 0,
				"to_floor_id": -1,
				"from_room_id": "perimeter_gallery",
				"to_room_id": "sunken_hearth_pit",
				"landing_from": {"x": 0.0, "z": pit_z1 + 0.35},
				"landing_to": {"x": 0.0, "z": pit_z1 - float(step_count) * tread - 0.35},
				"width_m": sw,
				"rise_m": absf(pit_y),
			})
		elif side == "west":
			var sw_w: float = minf(2.0, (pit_z1 - pit_z0) * 0.45)
			for si2: int in range(step_count):
				var top_y2: float = -float(si2) * riser
				var bot_y2: float = pit_y
				var sx0: float = pit_x0 + float(si2) * tread
				var sx1: float = sx0 + tread
				mb.add_box(Vector3(sx0, bot_y2, -sw_w * 0.5), Vector3(sx1, top_y2, sw_w * 0.5), trim_layer, ROLE_FLOOR, Color(1, 1, 1, 1), 0.60, 0.96)
				colliders.append({
					"name": "SunkenStep_West_%d" % si2,
					"center": Vector3((sx0 + sx1) * 0.5, (bot_y2 + top_y2) * 0.5, 0.0),
					"size": Vector3(tread, maxf(0.0625, top_y2 - bot_y2), sw_w),
					"tag": "sunken_pit_step",
				})
			stair_links.append({
				"id": "stair_sunken_west",
				"from_floor_id": 0,
				"to_floor_id": -1,
				"from_room_id": "perimeter_gallery",
				"to_room_id": "sunken_hearth_pit",
				"landing_from": {"x": pit_x0 - 0.35, "z": 0.0},
				"landing_to": {"x": pit_x0 + float(step_count) * tread + 0.35, "z": 0.0},
				"width_m": sw_w,
				"rise_m": absf(pit_y),
			})

	return {
		"pit_x0": pit_x0,
		"pit_x1": pit_x1,
		"pit_z0": pit_z0,
		"pit_z1": pit_z1,
		"pit_floor_y": pit_y,
		"step_count": step_count,
		"stair_links": stair_links,
	}


## Builds 5-layer composite perimeter walls with 0.375m deep recessed windows & doors.
func _build_perimeter_walls_5layer(
	mb: ShellMeshBuilder,
	gb: ShellMeshBuilder,
	colliders: Array[Dictionary],
	sunbeams: Array[Dictionary],
	lights: Array[Dictionary],
	perimeter: Array[Vector2],
	openings_list: Array,
	H_eave: float,
	layers: Dictionary,
	hearth_kind: String,
	W: float, D: float,
	customizer_slots: Dictionary,
	shell_sconces: Array[Dictionary] = []
) -> Array[Dictionary]:
	var built_openings: Array[Dictionary] = []
	var n_edges: int = perimeter.size()
	var beam_layer: int = int(layers["beam"])
	var trim_layer: int = int(layers["trim"])
	var wainscot_layer: int = int(layers["wainscot"])
	var wall_layer: int = int(layers["wall"])
	var glass_layer: int = int(layers["glass"])

	# Compute polygon signed area in XZ once so concave walls (e.g. t_shape transept wings)
	# always orient inward normals into the playable room instead of flipping toward origin.
	var signed_area2: float = 0.0
	for ai: int in range(n_edges):
		var pa: Vector2 = perimeter[ai]
		var pb: Vector2 = perimeter[(ai + 1) % n_edges]
		signed_area2 += pa.x * pb.y - pb.x * pa.y
	var winding_sign: float = 1.0 if signed_area2 >= 0.0 else -1.0

	# Pre-compute perimeter edge geometry once and pre-select the outermost/primary edge
	# per opening wallSide so concave topologies (t_shape, l_shape) never mount portals on recessed wings.
	var edge_meta: Array[Dictionary] = []
	for ei_m: int in range(n_edges):
		var ma: Vector2 = perimeter[ei_m]
		var mb_pt: Vector2 = perimeter[(ei_m + 1) % n_edges]
		var m_vec: Vector2 = mb_pt - ma
		var m_len: float = m_vec.length()
		var m_tang2: Vector2 = m_vec / m_len if m_len >= 0.25 else Vector2.RIGHT
		# Inward normal from exact polygon winding in XZ (CW from +Y => (-ty, tx))
		var m_in_n2 := Vector2(-m_tang2.y, m_tang2.x) * winding_sign
		var m_out_n2: Vector2 = -m_in_n2
		var m_mid2: Vector2 = (ma + mb_pt) * 0.5
		var m_side: String = _classify_wall_side(m_out_n2) if m_len >= 0.25 else ""
		edge_meta.append({
			"a": ma,
			"b": mb_pt,
			"edge_len": m_len,
			"tang2": m_tang2,
			"in_n2": m_in_n2,
			"out_n2": m_out_n2,
			"mid2": m_mid2,
			"side_tag": m_side,
		})

	var opening_target_edge: Dictionary = {}
	for oi_sel: int in range(openings_list.size()):
		var op_sel: Dictionary = openings_list[oi_sel] as Dictionary
		var want_side: String = str(op_sel.get("wallSide", "")).to_lower()
		var min_edge_len: float = float(op_sel.get("widthM", 1.25)) + 0.75
		var best_ei: int = -1
		var best_primary: float = 0.0
		var best_len: float = -1.0
		for ei_chk: int in range(n_edges):
			var em_chk: Dictionary = edge_meta[ei_chk]
			var elen_chk: float = float(em_chk["edge_len"])
			if elen_chk < 0.25 or str(em_chk["side_tag"]) != want_side or elen_chk < min_edge_len:
				continue
			var mid_chk: Vector2 = em_chk["mid2"] as Vector2
			var primary_score: float = 0.0
			if want_side == "south":
				primary_score = mid_chk.y
			elif want_side == "north":
				primary_score = -mid_chk.y
			elif want_side == "east":
				primary_score = mid_chk.x
			elif want_side == "west":
				primary_score = -mid_chk.x
			else:
				primary_score = mid_chk.length()
			if best_ei < 0 or primary_score > best_primary + 0.001 or (absf(primary_score - best_primary) <= 0.001 and elen_chk > best_len + 0.001):
				best_ei = ei_chk
				best_primary = primary_score
				best_len = elen_chk
		if best_ei >= 0:
			opening_target_edge[oi_sel] = best_ei

	for ei: int in range(n_edges):
		var em: Dictionary = edge_meta[ei]
		var edge_len: float = float(em["edge_len"])
		if edge_len < 0.25:
			continue
		var a: Vector2 = em["a"] as Vector2
		var tang2: Vector2 = em["tang2"] as Vector2
		var in_n2: Vector2 = em["in_n2"] as Vector2
		var mid2: Vector2 = em["mid2"] as Vector2
		var side_tag: String = str(em["side_tag"])

		# Collect openings assigned to this primary wall edge
		var edge_openings: Array[Dictionary] = []
		for oi: int in range(openings_list.size()):
			if int(opening_target_edge.get(oi, -1)) != ei:
				continue
			var op: Dictionary = openings_list[oi] as Dictionary
			var off_ratio: float = float(op.get("offsetAlongWall", 0.0))
			var s_center: float = clampf(edge_len * (0.5 + off_ratio), float(op.get("widthM", 1.25)) * 0.5 + 0.375, edge_len - float(op.get("widthM", 1.25)) * 0.5 - 0.375)
			var ow: float = _snap(float(op.get("widthM", 1.375)))
			var oh: float = _snap(float(op.get("heightM", 1.5)))
			var sy: float = _snap(float(op.get("sillY", 1.0)))
			if sy + oh > H_eave - CROWN_H_M - 0.125:
				oh = maxf(0.75, _snap(H_eave - CROWN_H_M - 0.125 - sy))
			var op_copy: Dictionary = op.duplicate(true)
			op_copy["s0"] = s_center - ow * 0.5
			op_copy["s1"] = s_center + ow * 0.5
			op_copy["s_center"] = s_center
			op_copy["widthM"] = ow
			op_copy["heightM"] = oh
			op_copy["sillY"] = sy
			edge_openings.append(op_copy)

		edge_openings.sort_custom(func(u: Dictionary, v: Dictionary) -> bool:
			return float(u["s0"]) < float(v["s0"])
		)

		# Emit structural corner pilaster post at start of every wall edge
		var corner_p := Vector3(a.x + in_n2.x * 0.09, 0.0, a.y + in_n2.y * 0.09)
		_emit_oriented_prism(mb, a, tang2, in_n2, -0.0625, 0.1875, 0.0, H_eave, -0.03125, 0.1875, beam_layer, ROLE_BEAM, 0.55, 0.85)

		# Walk along edge emitting solid 5-layer wall spans and 0.375m deep recessed openings
		var cursor: float = 0.0
		for op_d: Dictionary in edge_openings:
			var op_kind: String = str(op_d.get("kind", "window"))
			var s0: float = float(op_d["s0"])
			var s1: float = float(op_d["s1"])
			var sy: float = float(op_d["sillY"])
			var oh: float = float(op_d["heightM"])
			var s_mid: float = float(op_d["s_center"])
			var op_pos2: Vector2 = a + tang2 * s_mid

			if op_kind == "hearth_recess" or op_kind == "forge_recess":
				# Keep full solid wall behind focal hearth, just record hearth anchor!
				built_openings.append({
					"id": str(op_d.get("id", "hearth")),
					"kind": op_kind,
					"floor_id": int(op_d.get("floorId", 0)),
					"center": {"x": op_pos2.x, "z": op_pos2.y},
					"focal_pos": Vector3(op_pos2.x + in_n2.x * 0.625, 0.65, op_pos2.y + in_n2.y * 0.625),
					"inward_n": Vector3(in_n2.x, 0.0, in_n2.y),
					"width_m": float(op_d["widthM"]),
					"height_m": oh,
				})
				continue

			if s0 > cursor + 0.05:
				_emit_5layer_wall_span(mb, a, tang2, in_n2, cursor, s0, 0.0, H_eave, edge_len, layers)

			# Emit 0.375m deep recessed wall header above opening & apron below sill!
			if sy > 0.05:
				_emit_5layer_wall_span(mb, a, tang2, in_n2, s0, s1, 0.0, sy, edge_len, layers)
			if sy + oh < H_eave - 0.05:
				_emit_5layer_wall_span(mb, a, tang2, in_n2, s0, s1, sy + oh, H_eave, edge_len, layers)

			# Deep 0.375m recessed reveal jambs, projecting sill, lintel/arch, mullions, leaded glass!
			if op_kind == "door":
				_emit_recessed_door(mb, a, tang2, in_n2, s0, s1, oh, layers)
				customizer_slots[str(op_d.get("id", "door_%d" % ei))] = {"kind": "door", "width_m": s1 - s0, "height_m": oh}
			else:
				var is_arched: bool = (op_kind == "arched_window")
				_emit_recessed_window(mb, gb, a, tang2, in_n2, s0, s1, sy, sy + oh, is_arched, layers)
				customizer_slots[str(op_d.get("id", "win_%d" % ei))] = {"kind": "window", "width_m": s1 - s0, "height_m": oh}
				if bool(op_d.get("sunbeam", false)):
					var w_center := Vector3(op_pos2.x + in_n2.x * 0.06, sy + oh * 0.52, op_pos2.y + in_n2.y * 0.06)
					var beam_dir := (Vector3(in_n2.x, -0.58, in_n2.y)).normalized()
					sunbeams.append({
						"origin": w_center,
						"dir": beam_dir,
						"inward": Vector3(in_n2.x, 0.0, in_n2.y),
						"tangent": Vector3(tang2.x, 0.0, tang2.y),
						"width": s1 - s0,
						"height": oh,
					})
					lights.append({
						"type": "window_spot",
						"pos": Vector3(op_pos2.x - in_n2.x * 0.45, sy + oh * 0.72, op_pos2.y - in_n2.y * 0.45),
						"target": Vector3(op_pos2.x + in_n2.x * 3.8, 0.0, op_pos2.y + in_n2.y * 3.8),
						"width": s1 - s0,
					})

			built_openings.append({
				"id": str(op_d.get("id", "%s_%d" % [op_kind, ei])),
				"kind": "Door" if op_kind == "door" else "Window",
				"floor_id": int(op_d.get("floorId", 0)),
				"room_a": "main_room",
				"room_b": null,
				"is_entrance": bool(op_d.get("isEntrance", op_kind == "door")),
				"center": {"x": op_pos2.x, "z": op_pos2.y},
				"width_m": s1 - s0,
				"height_m": oh,
				"clear_samples": 16,
				"total_samples": 16,
				"infill": "Open" if op_kind == "door" else "Glass",
				"has_glass_pane": op_kind != "door",
				"swing_inward": true,
			})
			cursor = s1

		if cursor < edge_len - 0.05:
			_emit_5layer_wall_span(mb, a, tang2, in_n2, cursor, edge_len, 0.0, H_eave, edge_len, layers)

		# Rhythmic vertical wall pilasters every ~2.75m (strictly clear of openings) + diegetic wall sconce brackets
		var bay_count: int = maxi(1, int(floor(edge_len / 2.75)))
		var sconce_y: float = clampf(H_eave * 0.56, 2.0, minf(2.45, H_eave - 0.85))
		var sconce_iron_l: int = _material_binding.resolve_kit_layer("int_forge_riveted_cast_iron", 20)
		for bi: int in range(1, bay_count):
			var ps: float = edge_len * (float(bi) / float(bay_count))
			var blocked: bool = false
			for op_chk: Dictionary in edge_openings:
				if ps >= float(op_chk["s0"]) - 0.28 and ps <= float(op_chk["s1"]) + 0.28:
					blocked = true
					break
			if not blocked:
				_emit_oriented_prism(mb, a, tang2, in_n2, ps - 0.125, ps + 0.125, 0.0, H_eave, 0.0, 0.125, beam_layer, ROLE_BEAM, 0.56, 0.88)
				if bi == 1 and edge_len >= 4.5 and side_tag != "south":
					# Wall-mounted forged-iron sconce bracket + glowing warm lantern pane (y >= 2.0m, 0 extra draw calls)
					_emit_oriented_prism(mb, a, tang2, in_n2, ps - 0.046875, ps + 0.046875, sconce_y - 0.15625, sconce_y + 0.15625, 0.125, 0.171875, sconce_iron_l, ROLE_BEAM, 0.65, 0.90)
					_emit_oriented_prism(mb, a, tang2, in_n2, ps - 0.03125, ps + 0.03125, sconce_y - 0.0625, sconce_y, 0.171875, 0.3125, sconce_iron_l, ROLE_BEAM, 0.68, 0.92)
					_emit_oriented_prism(mb, a, tang2, in_n2, ps - 0.0625, ps + 0.0625, sconce_y, sconce_y + 0.15625, 0.203125, 0.328125, int(layers["glass"]), ROLE_SCONCE_GLOW, 1.0, 1.0)
					_emit_oriented_prism(mb, a, tang2, in_n2, ps - 0.078125, ps + 0.078125, sconce_y + 0.15625, sconce_y + 0.203125, 0.1875, 0.34375, sconce_iron_l, ROLE_BEAM, 0.70, 0.94)
					var sconce_xz: Vector2 = a + tang2 * ps + in_n2 * 0.25
					shell_sconces.append({
						"pos": Vector3(sconce_xz.x, sconce_y, sconce_xz.y),
						"wall": side_tag,
						"y": sconce_y,
						"inward_n": Vector3(in_n2.x, 0.0, in_n2.y),
					})

		# Perimeter wall collider (outer solid boundary)
		var wall_mid := Vector3(mid2.x - in_n2.x * (WALL_THICKNESS_M * 0.5), H_eave * 0.5, mid2.y - in_n2.y * (WALL_THICKNESS_M * 0.5))
		var is_x_run: bool = absf(tang2.x) >= absf(tang2.y)
		var col_sz := Vector3(edge_len + 0.2, H_eave, WALL_THICKNESS_M) if is_x_run else Vector3(WALL_THICKNESS_M, H_eave, edge_len + 0.2)
		colliders.append({
			"name": "WallCol_%d_%s" % [ei, side_tag],
			"center": wall_mid,
			"size": col_sz,
			"tag": "perimeter_wall",
		})

	# Register surface slots for RoomCustomizer hot-swap
	customizer_slots["surface_flooring"] = {"kind": "flooring", "layer": int(layers["floor"])}
	customizer_slots["surface_wallpaper"] = {"kind": "wallpaper", "layer": int(layers["wall"])}
	customizer_slots["surface_wainscot"] = {"kind": "wainscot", "layer": int(layers["wainscot"])}
	customizer_slots["surface_ceiling"] = {"kind": "ceiling", "layer": int(layers["ceiling"])}
	return built_openings


func _classify_wall_side(out_n: Vector2) -> String:
	if absf(out_n.x) < 0.35:
		return "north" if out_n.y < 0.0 else "south"
	if absf(out_n.y) < 0.35:
		return "east" if out_n.x > 0.0 else "west"
	if out_n.y < 0.0:
		return "ne" if out_n.x > 0.0 else "nw"
	return "se" if out_n.x > 0.0 else "sw"


## Emits all 5 composite architectural wall zones across `[s0..s1]` and `[y_lo..y_hi]`:
##   1) Baseboard skirting (0..0.1875m, +0.0625m proud)
##   2) Wainscot / stone dado (0.1875..1.0625m, +0.03125m proud)
##   3) Chair / dado rail (1.0625..1.125m, +0.0625m proud)
##   4) Upper wall / wallpaper / plaster bay (1.125..H_eave-0.25m, corner AO gradient!)
##   5) Crown cornice (H_eave-0.25..H_eave, +0.0625m proud)
func _emit_5layer_wall_span(
	mb: ShellMeshBuilder,
	edge_a: Vector2, tang2: Vector2, in_n2: Vector2,
	s0: float, s1: float, y_lo: float, y_hi: float,
	edge_len: float,
	layers: Dictionary
) -> void:
	var crown_bot: float = maxf(WAINSCOT_TOP_M + CHAIR_RAIL_H_M + 0.25, y_hi - CROWN_H_M) if y_hi > 2.2 else y_hi

	# 1. Baseboard skirting
	var b0: float = maxf(y_lo, 0.0)
	var b1: float = minf(y_hi, BASEBOARD_H_M)
	if b1 > b0 + 0.01:
		_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0, s1, b0, b1, -WALL_THICKNESS_M, 0.0625, int(layers["trim"]), ROLE_BASEBOARD, 0.44, 0.78)

	# 2. Wainscot / stone dado zone + crisp vertical stile ribs on solid spans (zero Z-fighting!)
	var w0: float = maxf(y_lo, BASEBOARD_H_M)
	var w1: float = minf(y_hi, WAINSCOT_TOP_M)
	if w1 > w0 + 0.01:
		_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0, s1, w0, w1, -WALL_THICKNESS_M, 0.03125, int(layers["wainscot"]), ROLE_WAINSCOT, 0.64, 0.88)
		var w_span_len: float = s1 - s0
		if w_span_len >= 1.25 and (w1 - w0) >= 0.45:
			var stile_n: int = clampi(int(floor(w_span_len / 0.875)), 1, 8)
			for si: int in range(1, stile_n):
				var ss: float = s0 + w_span_len * (float(si) / float(stile_n))
				_emit_oriented_prism(mb, edge_a, tang2, in_n2, ss - 0.03125, ss + 0.03125, w0 + 0.015625, w1 - 0.015625, 0.03125, 0.046875, int(layers["trim"]), ROLE_WAINSCOT, 0.58, 0.88)

	# 3. Chair / dado rail molding
	var r0: float = maxf(y_lo, WAINSCOT_TOP_M)
	var r1: float = minf(y_hi, WAINSCOT_TOP_M + CHAIR_RAIL_H_M)
	if r1 > r0 + 0.01:
		_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0, s1, r0, r1, -WALL_THICKNESS_M, 0.0625, int(layers["trim"]), ROLE_BASEBOARD, 0.68, 0.94)

	# 4. Upper wall / wallpaper / plaster bay (subdivided horizontally for crisp corner AO!)
	var u0: float = maxf(y_lo, WAINSCOT_TOP_M + CHAIR_RAIL_H_M)
	var u1: float = minf(y_hi, crown_bot)
	if u1 > u0 + 0.01:
		var segs: int = clampi(int(ceil((s1 - s0) / 1.15)), 1, 10)
		var ds: float = (s1 - s0) / float(segs)
		var in_n3 := Vector3(in_n2.x, 0.0, in_n2.y)
		for k: int in range(segs):
			var sa: float = s0 + float(k) * ds
			var sb: float = sa + ds
			var pa2: Vector2 = edge_a + tang2 * sa
			var pb2: Vector2 = edge_a + tang2 * sb
			var ao_a: float = _wall_corner_ao(sa, edge_len)
			var ao_b: float = _wall_corner_ao(sb, edge_len)
			var c_bl := Color(1, 1, 1, ao_a * 0.84)
			var c_br := Color(1, 1, 1, ao_b * 0.84)
			var c_tl := Color(1, 1, 1, ao_a * 0.72)
			var c_tr := Color(1, 1, 1, ao_b * 0.72)
			# Interior visible wall face
			mb.add_quad(
				Vector3(pa2.x, u0, pa2.y), Vector3(pb2.x, u0, pb2.y),
				Vector3(pb2.x, u1, pb2.y), Vector3(pa2.x, u1, pa2.y),
				in_n3,
				Vector2(pa2.x + pa2.y, -u0), Vector2(pb2.x + pb2.y, -u0),
				Vector2(pb2.x + pb2.y, -u1), Vector2(pa2.x + pa2.y, -u1),
				int(layers["wall"]), ROLE_UPPER_WALL, c_bl, c_br, c_tr, c_tl
			)
		# Exterior backing shell so shadow maps block outdoor light cleanly outside windows!
		_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0, s1, u0, u1, -WALL_THICKNESS_M, -0.01, int(layers["wall"]), ROLE_UPPER_WALL, 0.70, 0.70)

	# 5. Crown cornice molding
	var c0: float = maxf(y_lo, crown_bot)
	var c1: float = y_hi
	if c1 > c0 + 0.01:
		_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0, s1, c0, c1, -WALL_THICKNESS_M, 0.0625, int(layers["trim"]), ROLE_CROWN, 0.56, 0.72)


func _wall_corner_ao(s: float, edge_len: float) -> float:
	var d: float = minf(s, edge_len - s)
	return lerpf(0.50, 1.0, clampf(d / 1.05, 0.0, 1.0))


func _emit_recessed_window(
	mb: ShellMeshBuilder,
	gb: ShellMeshBuilder,
	edge_a: Vector2, tang2: Vector2, in_n2: Vector2,
	s0: float, s1: float, y0: float, y1: float,
	is_arched: bool,
	layers: Dictionary
) -> void:
	var trim_l: int = int(layers["trim"])
	var beam_l: int = int(layers["beam"])
	var wall_l: int = int(layers["wall"])
	var glass_l: int = int(layers["glass"])
	var w_span: float = s1 - s0

	# Deep 0.375m recessed jamb linings (left & right) + casing frame
	_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0 - 0.0625, s0 + 0.0625, y0, y1, -WALL_THICKNESS_M, 0.0625, trim_l, ROLE_BASEBOARD, 0.62, 0.88)
	_emit_oriented_prism(mb, edge_a, tang2, in_n2, s1 - 0.0625, s1 + 0.0625, y0, y1, -WALL_THICKNESS_M, 0.0625, trim_l, ROLE_BASEBOARD, 0.62, 0.88)

	# Thick projecting interior window sill (+0.125m shelf for candles/pots!) + twin carved sill corbels
	_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0 - 0.125, s1 + 0.125, y0 - 0.0625, y0 + 0.0625, -WALL_THICKNESS_M, 0.125, trim_l, ROLE_BASEBOARD, 0.72, 0.96)
	if y0 >= 0.45 and w_span >= 0.75:
		_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0 - 0.0625, s0 + 0.0625, y0 - 0.21875, y0 - 0.0625, 0.03125, 0.109375, beam_l, ROLE_BASEBOARD, 0.56, 0.88)
		_emit_oriented_prism(mb, edge_a, tang2, in_n2, s1 - 0.0625, s1 + 0.0625, y0 - 0.21875, y0 - 0.0625, 0.03125, 0.109375, beam_l, ROLE_BASEBOARD, 0.56, 0.88)

	# Deep lintel OR stepped voxel stone arch header (aligned with 12_alchemy!)
	if is_arched:
		var arch_h: float = minf(0.375, (y1 - y0) * 0.24)
		# Left & right stepped voxel arch spandrels
		_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0, s0 + w_span * 0.22, y1 - arch_h, y1, -WALL_THICKNESS_M, 0.04, wall_l, ROLE_UPPER_WALL, 0.68, 0.82)
		_emit_oriented_prism(mb, edge_a, tang2, in_n2, s1 - w_span * 0.22, s1, y1 - arch_h, y1, -WALL_THICKNESS_M, 0.04, wall_l, ROLE_UPPER_WALL, 0.68, 0.82)
		_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0, s0 + w_span * 0.12, y1 - arch_h * 1.45, y1 - arch_h, -WALL_THICKNESS_M, 0.04, wall_l, ROLE_UPPER_WALL, 0.68, 0.82)
		_emit_oriented_prism(mb, edge_a, tang2, in_n2, s1 - w_span * 0.12, s1, y1 - arch_h * 1.45, y1 - arch_h, -WALL_THICKNESS_M, 0.04, wall_l, ROLE_UPPER_WALL, 0.68, 0.82)
		# Keystone lintel crown
		_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0 - 0.125, s1 + 0.125, y1, y1 + 0.125, -WALL_THICKNESS_M, 0.08, beam_l, ROLE_BEAM, 0.68, 0.92)
	else:
		_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0 - 0.125, s1 + 0.125, y1 - 0.0625, y1 + 0.125, -WALL_THICKNESS_M, 0.09375, beam_l, ROLE_BEAM, 0.64, 0.90)

	# 3D interior timber/iron window mullions set deep inside the 0.375m reveal
	var mid_s: float = (s0 + s1) * 0.5
	var mid_y: float = (y0 + y1) * 0.5
	_emit_oriented_prism(mb, edge_a, tang2, in_n2, mid_s - 0.03125, mid_s + 0.03125, y0 + 0.0625, y1 - 0.0625, -0.25, -0.15625, beam_l, ROLE_BEAM, 0.72, 0.92)
	_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0 + 0.0625, s1 - 0.0625, mid_y - 0.03125, mid_y + 0.03125, -0.25, -0.15625, beam_l, ROLE_BEAM, 0.72, 0.92)

	# Recessed leaded diamond glass pane (`Kit 23`, cast_shadow=OFF so cool daylight streams in!)
	var p_bl2: Vector2 = edge_a + tang2 * (s0 + 0.05) - in_n2 * 0.25
	var p_br2: Vector2 = edge_a + tang2 * (s1 - 0.05) - in_n2 * 0.25
	var in_n3 := Vector3(in_n2.x, 0.0, in_n2.y)
	var gc := Color(1.0, 1.0, 1.0, 1.0)
	gb.add_quad(
		Vector3(p_bl2.x, y0 + 0.05, p_bl2.y), Vector3(p_br2.x, y0 + 0.05, p_br2.y),
		Vector3(p_br2.x, y1 - 0.05, p_br2.y), Vector3(p_bl2.x, y1 - 0.05, p_bl2.y),
		in_n3,
		Vector2(0.0, 0.0), Vector2(w_span, 0.0), Vector2(w_span, y1 - y0), Vector2(0.0, y1 - y0),
		glass_l, ROLE_WINDOW_GLASS, gc, gc, gc, gc
	)


func _emit_recessed_door(
	mb: ShellMeshBuilder,
	edge_a: Vector2, tang2: Vector2, in_n2: Vector2,
	s0: float, s1: float, oh: float,
	layers: Dictionary
) -> void:
	var beam_l: int = int(layers["beam"])
	var trim_l: int = int(layers["trim"])
	var wain_l: int = int(layers["wainscot"])
	# Heavy recessed door frame jambs + lintel + stone threshold
	_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0 - 0.09375, s0 + 0.0625, 0.0, oh + 0.125, -WALL_THICKNESS_M, 0.09375, beam_l, ROLE_BEAM, 0.56, 0.88)
	_emit_oriented_prism(mb, edge_a, tang2, in_n2, s1 - 0.0625, s1 + 0.09375, 0.0, oh + 0.125, -WALL_THICKNESS_M, 0.09375, beam_l, ROLE_BEAM, 0.56, 0.88)
	_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0 - 0.125, s1 + 0.125, oh - 0.0625, oh + 0.1875, -WALL_THICKNESS_M, 0.125, beam_l, ROLE_BEAM, 0.62, 0.90)
	_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0, s1, 0.0, 0.0625, -WALL_THICKNESS_M, 0.0625, trim_l, ROLE_BASEBOARD, 0.68, 0.92)
	# Recessed paneled oak door leaf set deep inside reveal
	_emit_oriented_prism(mb, edge_a, tang2, in_n2, s0 + 0.0625, s1 - 0.0625, 0.0625, oh - 0.0625, -0.3125, -0.1875, wain_l, ROLE_WAINSCOT, 0.66, 0.92)


## Emits an oriented architectural prism along a wall edge `[s0..s1]`, vertical `[y0..y1]`, and inward offset `[n_back..n_front]`.
func _emit_oriented_prism(
	mb: ShellMeshBuilder,
	edge_a: Vector2, tang2: Vector2, in_n2: Vector2,
	s0: float, s1: float, y0: float, y1: float,
	n_back: float, n_front: float,
	layer_idx: int, role_id: int,
	ao_bot: float = 0.72, ao_top: float = 0.94
) -> void:
	if s1 <= s0 + 0.001 or y1 <= y0 + 0.001 or n_front <= n_back + 0.001:
		return
	var p00: Vector2 = edge_a + tang2 * s0 + in_n2 * n_front
	var p10: Vector2 = edge_a + tang2 * s1 + in_n2 * n_front
	var p01: Vector2 = edge_a + tang2 * s0 + in_n2 * n_back
	var p11: Vector2 = edge_a + tang2 * s1 + in_n2 * n_back
	var in_n3 := Vector3(in_n2.x, 0.0, in_n2.y)
	var out_n3 := -in_n3
	var t3 := Vector3(tang2.x, 0.0, tang2.y)
	var cb := Color(1, 1, 1, ao_bot)
	var ct := Color(1, 1, 1, ao_top)
	var run0: float = p00.x + p00.y
	var run1: float = p10.x + p10.y
	var d_thick: float = n_front - n_back

	# Front (+in_n)
	mb.add_quad(
		Vector3(p00.x, y0, p00.y), Vector3(p10.x, y0, p10.y), Vector3(p10.x, y1, p10.y), Vector3(p00.x, y1, p00.y),
		in_n3, Vector2(run0, -y0), Vector2(run1, -y0), Vector2(run1, -y1), Vector2(run0, -y1),
		layer_idx, role_id, cb, cb, ct, ct
	)
	# Back (-in_n)
	mb.add_quad(
		Vector3(p11.x, y0, p11.y), Vector3(p01.x, y0, p01.y), Vector3(p01.x, y1, p01.y), Vector3(p11.x, y1, p11.y),
		out_n3, Vector2(run1, -y0), Vector2(run0, -y0), Vector2(run0, -y1), Vector2(run1, -y1),
		layer_idx, role_id, cb, cb, ct, ct
	)
	# Left (-tang)
	mb.add_quad(
		Vector3(p01.x, y0, p01.y), Vector3(p00.x, y0, p00.y), Vector3(p00.x, y1, p00.y), Vector3(p01.x, y1, p01.y),
		-t3, Vector2(0.0, -y0), Vector2(d_thick, -y0), Vector2(d_thick, -y1), Vector2(0.0, -y1),
		layer_idx, role_id, cb, cb, ct, ct
	)
	# Right (+tang)
	mb.add_quad(
		Vector3(p10.x, y0, p10.y), Vector3(p11.x, y0, p11.y), Vector3(p11.x, y1, p11.y), Vector3(p10.x, y1, p10.y),
		t3, Vector2(0.0, -y0), Vector2(d_thick, -y0), Vector2(d_thick, -y1), Vector2(0.0, -y1),
		layer_idx, role_id, cb, cb, ct, ct
	)
	# Top (+Y)
	mb.add_quad(
		Vector3(p01.x, y1, p01.y), Vector3(p11.x, y1, p11.y), Vector3(p10.x, y1, p10.y), Vector3(p00.x, y1, p00.y),
		Vector3.UP, Vector2(run0, 0.0), Vector2(run1, 0.0), Vector2(run1, d_thick), Vector2(run0, d_thick),
		layer_idx, role_id, ct, ct, ct, ct
	)
	# Bottom (-Y)
	mb.add_quad(
		Vector3(p00.x, y0, p00.y), Vector3(p10.x, y0, p10.y), Vector3(p11.x, y0, p11.y), Vector3(p01.x, y0, p01.y),
		Vector3.DOWN, Vector2(run0, 0.0), Vector2(run1, 0.0), Vector2(run1, d_thick), Vector2(run0, d_thick),
		layer_idx, role_id, cb, cb, cb, cb
	)


func _build_l_shape_partition_arch(
	mb: ShellMeshBuilder, colliders: Array[Dictionary],
	topo_spec: Dictionary, W: float, D: float, H_eave: float, layers: Dictionary
) -> void:
	var lc: Dictionary = topo_spec.get("lCutout", {}) as Dictionary
	if not bool(lc.get("partitionArch", true)):
		return
	var hw: float = W * 0.5
	var hd: float = D * 0.5
	var cw: float = _snap(W * float(lc.get("widthRatio", 0.36)))
	var cd: float = _snap(D * float(lc.get("depthRatio", 0.38)))
	var z_line: float = -hd + cd
	var x_corner: float = hw - cw
	var beam_l: int = int(layers["beam"])
	# Heavy structural corner column + arched overhead beam framing the rear workshop/alcove wing
	mb.add_box(Vector3(x_corner - 0.1875, 0.0, z_line - 0.1875), Vector3(x_corner + 0.1875, H_eave, z_line + 0.1875), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.54, 0.90)
	mb.add_box(Vector3(-hw, H_eave - 0.5625, z_line - 0.1875), Vector3(x_corner, H_eave, z_line + 0.1875), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62, 0.92)
	# 45-degree diagonal knee braces into the partition arch!
	mb.add_strut(Vector3(-hw + 0.125, H_eave - 1.375, z_line), Vector3(-hw + 0.9375, H_eave - 0.50, z_line), 0.1875, beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.72)
	mb.add_strut(Vector3(x_corner - 0.125, H_eave - 1.375, z_line), Vector3(x_corner - 0.9375, H_eave - 0.50, z_line), 0.1875, beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.72)
	colliders.append({
		"name": "LShapeCornerPillar",
		"center": Vector3(x_corner, H_eave * 0.5, z_line),
		"size": Vector3(0.375, H_eave, 0.375),
		"tag": "interior_pillar",
	})


func _build_t_shape_wing_arches(
	mb: ShellMeshBuilder, colliders: Array[Dictionary],
	topo_spec: Dictionary, W: float, D: float, H_eave: float, layers: Dictionary
) -> void:
	var tw: Dictionary = topo_spec.get("tWings", {}) as Dictionary
	var hw: float = W * 0.5
	var hd: float = D * 0.5
	var stem_hw: float = _snap(W * float(tw.get("stemWidthRatio", 0.54)) * 0.5)
	var bar_z: float = _snap(-hd + D * float(tw.get("barDepthRatio", 0.46)))
	var beam_l: int = int(layers["beam"])
	for sx: float in [-stem_hw, stem_hw]:
		mb.add_box(Vector3(sx - 0.21875, 0.0, bar_z - 0.21875), Vector3(sx + 0.21875, H_eave, bar_z + 0.21875), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.55, 0.92)
		colliders.append({
			"name": "TShapePillar_%s" % ("W" if sx < 0 else "E"),
			"center": Vector3(sx, H_eave * 0.5, bar_z),
			"size": Vector3(0.4375, H_eave, 0.4375),
			"tag": "interior_pillar",
		})
	mb.add_box(Vector3(-stem_hw, H_eave - 0.625, bar_z - 0.1875), Vector3(stem_hw, H_eave, bar_z + 0.1875), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62, 0.92)
	mb.add_box(Vector3(-stem_hw - 0.1875, H_eave - 0.5625, -hd), Vector3(-stem_hw + 0.1875, H_eave, bar_z), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62, 0.92)
	mb.add_box(Vector3(stem_hw - 0.1875, H_eave - 0.5625, -hd), Vector3(stem_hw + 0.1875, H_eave, bar_z), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62, 0.92)


func _build_octagonal_colonnade(
	mb: ShellMeshBuilder, colliders: Array[Dictionary],
	topo_spec: Dictionary, W: float, D: float, H_eave: float, layers: Dictionary
) -> void:
	var oc: Dictionary = topo_spec.get("octagon", {}) as Dictionary
	var ring_r: float = minf(W, D) * 0.5 * float(oc.get("colonnadeRingRatio", 0.68))
	var count: int = clampi(int(oc.get("pillarCount", 8)), 4, 12)
	var beam_l: int = int(layers["beam"])
	var trim_l: int = int(layers["trim"])
	var ring_pts: Array[Vector3] = []
	for i: int in range(count):
		var ang: float = (float(i) + 0.5) * TAU / float(count)
		var px: float = _snap(cos(ang) * ring_r)
		var pz: float = _snap(sin(ang) * ring_r)
		ring_pts.append(Vector3(px, H_eave - 0.3125, pz))
		# Plinth + shaft + capital
		mb.add_box(Vector3(px - 0.3125, 0.0, pz - 0.3125), Vector3(px + 0.3125, 0.375, pz + 0.3125), trim_l, ROLE_BASEBOARD, Color(1, 1, 1, 1), 0.55, 0.92)
		mb.add_box(Vector3(px - 0.21875, 0.375, pz - 0.21875), Vector3(px + 0.21875, H_eave - 0.375, pz + 0.21875), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.65, 0.92)
		mb.add_box(Vector3(px - 0.3125, H_eave - 0.375, pz - 0.3125), Vector3(px + 0.3125, H_eave, pz + 0.3125), trim_l, ROLE_CROWN, Color(1, 1, 1, 1), 0.65, 0.92)
		colliders.append({
			"name": "OctColonnadePillar_%d" % i,
			"center": Vector3(px, H_eave * 0.5, pz),
			"size": Vector3(0.5, H_eave, 0.5),
			"tag": "interior_pillar",
		})
	for i2: int in range(count):
		var a: Vector3 = ring_pts[i2]
		var b: Vector3 = ring_pts[(i2 + 1) % count]
		mb.add_strut(a, b, 0.3125, beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.72)


## Builds walkable 2F LoftMezzanine deck + supporting columns + wooden balustrade + corner 0.1875m-riser staircase!
func _build_loft_mezzanine(
	mb: ShellMeshBuilder,
	colliders: Array[Dictionary],
	stair_links: Array[Dictionary],
	W: float, D: float, H_eave: float,
	mez_spec: Dictionary,
	layers: Dictionary,
	hearth_anchor: Vector3 = Vector3.ZERO,
	has_hearth: bool = false,
	footprint_kind: String = "rect",
	topo_spec: Dictionary = {}
) -> Dictionary:
	var hw: float = W * 0.5
	var hd: float = D * 0.5
	var deck_y: float = _snap(minf(float(mez_spec.get("floorElevationM", 2.625)), H_eave - 2.125))
	var depth_m: float = _snap(D * float(mez_spec.get("depthRatio", 0.34)))
	var deck_z0: float = -hd
	var deck_z1: float = -hd + depth_m
	var stair_w: float = _snap(float(mez_spec.get("stairWidthM", 1.375)))
	var rail_h: float = _snap(float(mez_spec.get("railingHeightM", 1.0)))
	var floor_l: int = int(layers["floor"])
	var beam_l: int = int(layers["beam"])
	var trim_l: int = int(layers["trim"])

	var is_t_shape: bool = (footprint_kind == "t_shape")
	var bar_z: float = hd
	if is_t_shape:
		var tw: Dictionary = topo_spec.get("tWings", {}) as Dictionary
		bar_z = _snap(-hd + D * float(tw.get("barDepthRatio", 0.46)))
		var max_t_deck_z1: float = _snap(minf(hd - 0.75, bar_z - 0.50) - stair_w)
		if max_t_deck_z1 > deck_z0 + 2.25:
			deck_z1 = minf(deck_z1, max_t_deck_z1)

	# Parametrically clear any tall north-west hearth chimney breast (half-width 1.50m + 0.25m air gap!)
	var deck_x0: float = -hw
	if has_hearth and hearth_anchor.x < 0.0 and hearth_anchor.z < deck_z1 + 0.75:
		deck_x0 = _snap(clampf(hearth_anchor.x + 1.75, -hw + 2.75, hw - stair_w - 2.5))
	elif W >= 11.0:
		deck_x0 = _snap(-hw + 3.0)
	var deck_x1: float = hw
	var deck_t: float = 0.25

	# 2F walkable loft slab + underside structural timber joists
	mb.add_box(Vector3(deck_x0, deck_y - deck_t, deck_z0), Vector3(deck_x1, deck_y, deck_z1), floor_l, ROLE_FLOOR, Color(1, 1, 1, 1), 0.52, 0.96)
	var joist_span: float = deck_x1 - deck_x0
	var joist_n: int = clampi(int(round(joist_span / 1.125)), 2, 10)
	for ji: int in range(1, joist_n):
		var jx: float = deck_x0 + joist_span * (float(ji) / float(joist_n))
		mb.add_box(Vector3(jx - 0.0625, deck_y - deck_t - 0.125, deck_z0 + 0.0625), Vector3(jx + 0.0625, deck_y - deck_t, deck_z1 - 0.25), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.52, 0.86)
	colliders.append({
		"name": "LoftMezzanineDeck",
		"center": Vector3((deck_x0 + deck_x1) * 0.5, deck_y - deck_t * 0.5, (deck_z0 + deck_z1) * 0.5),
		"size": Vector3(deck_x1 - deck_x0, deck_t, deck_z1 - deck_z0),
		"tag": "mezzanine_deck",
	})

	# Heavy fascia beam & supporting timber posts + 45-degree knee braces
	mb.add_box(Vector3(deck_x0, deck_y - 0.375, deck_z1 - 0.25), Vector3(deck_x1, deck_y, deck_z1), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.54, 0.90)
	var post_xs: Array[float] = [deck_x0 + 0.125, (deck_x0 + deck_x1) * 0.5, deck_x1 - stair_w - 0.125]
	for px: float in post_xs:
		if px <= deck_x0 or px >= deck_x1 - 0.25:
			continue
		mb.add_box(Vector3(px - 0.125, 0.0, deck_z1 - 0.25), Vector3(px + 0.125, deck_y - 0.25, deck_z1), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.54, 0.90)
		mb.add_strut(Vector3(px, deck_y - 1.0, deck_z1 - 0.125), Vector3(px + 0.6875, deck_y - 0.3125, deck_z1 - 0.125), 0.125, beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.68)
		colliders.append({
			"name": "LoftSupportPost_%.1f" % px,
			"center": Vector3(px, (deck_y - 0.25) * 0.5, deck_z1 - 0.125),
			"size": Vector3(0.25, deck_y - 0.25, 0.25),
			"tag": "interior_pillar",
		})

	# Balcony timber railing + balusters along deck_z1 (leaving stair opening at East end)
	var rail_x1: float = deck_x1 - stair_w - 0.0625
	if rail_x1 > deck_x0 + 0.5:
		# Top handrail & bottom shoe rail
		mb.add_box(Vector3(deck_x0, deck_y + rail_h - 0.09375, deck_z1 - 0.125), Vector3(rail_x1, deck_y + rail_h, deck_z1), trim_l, ROLE_BASEBOARD, Color(1, 1, 1, 1), 0.72, 0.96)
		mb.add_box(Vector3(deck_x0, deck_y, deck_z1 - 0.125), Vector3(rail_x1, deck_y + 0.09375, deck_z1), trim_l, ROLE_BASEBOARD, Color(1, 1, 1, 1), 0.65, 0.90)
		# Balusters every 0.375m
		var bx: float = deck_x0 + 0.125
		while bx < rail_x1 - 0.1:
			mb.add_box(Vector3(bx - 0.03125, deck_y + 0.09375, deck_z1 - 0.09375), Vector3(bx + 0.03125, deck_y + rail_h - 0.09375, deck_z1 - 0.03125), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.68, 0.92)
			bx += 0.375
		# West side railing + balusters (if deck_x0 > -hw, framing the chimney breast cleanly)
		if deck_x0 > -hw + 0.25:
			mb.add_box(Vector3(deck_x0, deck_y + rail_h - 0.09375, deck_z0), Vector3(deck_x0 + 0.125, deck_y + rail_h, deck_z1), trim_l, ROLE_BASEBOARD, Color(1, 1, 1, 1), 0.72, 0.96)
			mb.add_box(Vector3(deck_x0, deck_y, deck_z0), Vector3(deck_x0 + 0.125, deck_y + 0.09375, deck_z1), trim_l, ROLE_BASEBOARD, Color(1, 1, 1, 1), 0.65, 0.90)
			mb.add_box(Vector3(deck_x0, deck_y, deck_z1 - 0.15625), Vector3(deck_x0 + 0.15625, deck_y + rail_h + 0.09375, deck_z1), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.68, 0.94)
			var bz_w: float = deck_z0 + 0.25
			while bz_w < deck_z1 - 0.2:
				mb.add_box(Vector3(deck_x0 + 0.03125, deck_y + 0.09375, bz_w - 0.03125), Vector3(deck_x0 + 0.09375, deck_y + rail_h - 0.09375, bz_w + 0.03125), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.68, 0.92)
				bz_w += 0.375
		colliders.append({
			"name": "LoftRailingSouth",
			"center": Vector3((deck_x0 + rail_x1) * 0.5, deck_y + rail_h * 0.5, deck_z1 - 0.0625),
			"size": Vector3(rail_x1 - deck_x0, rail_h, 0.125),
			"tag": "loft_railing",
		})

	# Walkable solid-timber staircase climbing up to (deck_x1 - stair_w .. deck_x1, deck_z1).
	# On t_shape footprints, clamp strictly inside the north transept wing (z <= bar_z - 0.50)
	# and run the flight West-to-East into an East corner landing to preserve comfortable rise/run!
	var step_n: int = maxi(4, int(round(deck_y / STAIR_RISER_M)))
	var eff_riser: float = deck_y / float(step_n)
	if is_t_shape:
		var st_z_bot_clamped: float = minf(hd - 0.75, bar_z - 0.50)
		var st_z_top_t: float = deck_z1
		var st_z_bot_t: float = minf(st_z_bot_clamped, st_z_top_t + stair_w)
		var land_x0: float = deck_x1 - stair_w
		var land_x1: float = deck_x1 - 0.0625
		var west_bound_x: float = (hearth_anchor.x + 2.0) if has_hearth else (deck_x0 + 1.75)
		west_bound_x = maxf(deck_x0 + 1.75, west_bound_x)
		var max_x_run: float = maxf(2.0, land_x0 - west_bound_x)
		var eff_tread_t: float = maxf(0.1875, floor(minf(STAIR_TREAD_M, max_x_run / float(step_n)) / VOXEL_SIZE_M) * VOXEL_SIZE_M)
		var st_x_top_t: float = land_x0
		var st_x_bot_t: float = maxf(-hw + 1.0, st_x_top_t - float(step_n) * eff_tread_t)

		# East corner top landing flush with 2F deck + twin support posts + south guardrail
		mb.add_box(Vector3(land_x0, deck_y - deck_t, st_z_top_t), Vector3(land_x1, deck_y, st_z_bot_t), floor_l, ROLE_FLOOR, Color(1, 1, 1, 1), 0.60, 0.96)
		mb.add_box(Vector3(land_x0, 0.0, st_z_bot_t - 0.1875), Vector3(land_x0 + 0.1875, deck_y - deck_t, st_z_bot_t), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.54, 0.90)
		mb.add_box(Vector3(land_x1 - 0.1875, 0.0, st_z_bot_t - 0.1875), Vector3(land_x1, deck_y - deck_t, st_z_bot_t), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.54, 0.90)
		colliders.append({
			"name": "LoftStairTread_Landing",
			"center": Vector3((land_x0 + land_x1) * 0.5, deck_y * 0.5, (st_z_top_t + st_z_bot_t) * 0.5),
			"size": Vector3(land_x1 - land_x0, deck_y, st_z_bot_t - st_z_top_t),
			"tag": "loft_stair_tread",
		})
		mb.add_box(Vector3(land_x0, deck_y + rail_h - 0.09375, st_z_bot_t - 0.125), Vector3(land_x1, deck_y + rail_h, st_z_bot_t), trim_l, ROLE_BASEBOARD, Color(1, 1, 1, 1), 0.72, 0.96)
		mb.add_box(Vector3(land_x0, deck_y, st_z_bot_t - 0.125), Vector3(land_x1, deck_y + 0.09375, st_z_bot_t), trim_l, ROLE_BASEBOARD, Color(1, 1, 1, 1), 0.65, 0.90)
		var lbx: float = land_x0 + 0.1875
		while lbx < land_x1 - 0.125:
			mb.add_box(Vector3(lbx - 0.03125, deck_y + 0.09375, st_z_bot_t - 0.09375), Vector3(lbx + 0.03125, deck_y + rail_h - 0.09375, st_z_bot_t - 0.03125), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.68, 0.92)
			lbx += 0.375

		for si_t: int in range(step_n):
			var ty1_t: float = float(si_t + 1) * eff_riser
			var ty0_t: float = maxf(0.0, ty1_t - eff_riser - 0.0625)
			var tx0_t: float = st_x_bot_t + float(si_t) * eff_tread_t
			var tx1_t: float = tx0_t + eff_tread_t
			mb.add_box(Vector3(tx0_t, ty0_t, st_z_top_t), Vector3(tx1_t, ty1_t, st_z_bot_t), floor_l, ROLE_FLOOR, Color(1, 1, 1, 1), 0.60, 0.96)
			colliders.append({
				"name": "LoftStairTread_%d" % si_t,
				"center": Vector3((tx0_t + tx1_t) * 0.5, (ty0_t + ty1_t) * 0.5, (st_z_top_t + st_z_bot_t) * 0.5),
				"size": Vector3(eff_tread_t, maxf(0.0625, ty1_t - ty0_t), st_z_bot_t - st_z_top_t),
				"tag": "loft_stair_tread",
			})

		mb.add_strut(Vector3(st_x_bot_t, 0.0, st_z_bot_t), Vector3(st_x_top_t, deck_y - 0.125, st_z_bot_t), 0.1875, beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.68)
		mb.add_strut(Vector3(st_x_bot_t, rail_h, st_z_bot_t), Vector3(st_x_top_t, deck_y + rail_h, st_z_bot_t), 0.09375, trim_l, ROLE_BASEBOARD, Color(1, 1, 1, 1), 0.78)
		mb.add_box(Vector3(st_x_bot_t - 0.09375, 0.0, st_z_bot_t - 0.09375), Vector3(st_x_bot_t + 0.09375, rail_h + 0.125, st_z_bot_t + 0.09375), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62, 0.94)
		mb.add_box(Vector3(st_x_bot_t - 0.109375, rail_h + 0.125, st_z_bot_t - 0.109375), Vector3(st_x_bot_t + 0.109375, rail_h + 0.1875, st_z_bot_t + 0.109375), trim_l, ROLE_BASEBOARD, Color(1, 1, 1, 1), 0.72, 0.96)
		mb.add_box(Vector3(st_x_top_t - 0.09375, deck_y, st_z_bot_t - 0.125), Vector3(st_x_top_t + 0.09375, deck_y + rail_h + 0.125, st_z_bot_t + 0.0625), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.64, 0.94)
		mb.add_box(Vector3(st_x_top_t - 0.109375, deck_y + rail_h + 0.125, st_z_bot_t - 0.140625), Vector3(st_x_top_t + 0.109375, deck_y + rail_h + 0.1875, st_z_bot_t + 0.078125), trim_l, ROLE_BASEBOARD, Color(1, 1, 1, 1), 0.74, 0.96)
		mb.add_box(Vector3(st_x_top_t - 0.09375, deck_y, st_z_top_t - 0.125), Vector3(st_x_top_t + 0.09375, deck_y + rail_h + 0.125, st_z_top_t + 0.0625), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.64, 0.94)
		mb.add_box(Vector3(st_x_top_t - 0.109375, deck_y + rail_h + 0.125, st_z_top_t - 0.140625), Vector3(st_x_top_t + 0.109375, deck_y + rail_h + 0.1875, st_z_top_t + 0.078125), trim_l, ROLE_BASEBOARD, Color(1, 1, 1, 1), 0.74, 0.96)
		var bal_stride_t: int = maxi(1, int(ceil(float(step_n) / 7.0)))
		for bsi_t: int in range(1, step_n, bal_stride_t):
			var frac_t: float = float(bsi_t) / float(step_n)
			var bx_b: float = lerpf(st_x_bot_t, st_x_top_t, frac_t)
			var by_bot_t: float = lerpf(0.0625, deck_y - 0.0625, frac_t)
			var by_top_t: float = lerpf(rail_h, deck_y + rail_h, frac_t) - 0.03125
			mb.add_box(Vector3(bx_b - 0.03125, by_bot_t, st_z_bot_t - 0.03125), Vector3(bx_b + 0.03125, by_top_t, st_z_bot_t + 0.03125), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.66, 0.92)

		stair_links.append({
			"id": "stair_loft_mezzanine",
			"from_floor_id": 0,
			"to_floor_id": 1,
			"from_room_id": "main_room",
			"to_room_id": "upper_loft_gallery",
			"landing_from": {"x": st_x_bot_t - 0.50, "z": (st_z_top_t + st_z_bot_t) * 0.5},
			"landing_to": {"x": (land_x0 + land_x1) * 0.5, "z": deck_z1 - 0.45},
			"width_m": st_z_bot_t - st_z_top_t,
			"rise_m": deck_y,
		})
	else:
		var eff_tread: float = minf(STAIR_TREAD_M, (hd - deck_z1 - 0.75) / float(step_n))
		eff_tread = maxf(0.25, eff_tread)
		var st_x0: float = deck_x1 - stair_w
		var st_x1: float = deck_x1 - 0.0625
		var st_z_top: float = deck_z1
		var st_z_bot: float = st_z_top + float(step_n) * eff_tread

		for si: int in range(step_n):
			var ty1: float = float(si + 1) * eff_riser
			var ty0: float = maxf(0.0, ty1 - eff_riser - 0.0625)
			var tz1: float = st_z_bot - float(si) * eff_tread
			var tz0: float = tz1 - eff_tread
			mb.add_box(Vector3(st_x0, ty0, tz0), Vector3(st_x1, ty1, tz1), floor_l, ROLE_FLOOR, Color(1, 1, 1, 1), 0.60, 0.96)
			colliders.append({
				"name": "LoftStairTread_%d" % si,
				"center": Vector3((st_x0 + st_x1) * 0.5, (ty0 + ty1) * 0.5, (tz0 + tz1) * 0.5),
				"size": Vector3(st_x1 - st_x0, maxf(0.0625, ty1 - ty0), eff_tread),
				"tag": "loft_stair_tread",
			})

		# Diagonal timber stair stringer, sloped handrail, intermediate balusters & carved top/bottom newel posts!
		mb.add_strut(Vector3(st_x0, 0.0, st_z_bot), Vector3(st_x0, deck_y - 0.125, st_z_top), 0.1875, beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.68)
		mb.add_strut(Vector3(st_x0, rail_h, st_z_bot), Vector3(st_x0, deck_y + rail_h, st_z_top), 0.09375, trim_l, ROLE_BASEBOARD, Color(1, 1, 1, 1), 0.78)
		# Bottom newel post + carved finial cap
		mb.add_box(Vector3(st_x0 - 0.09375, 0.0, st_z_bot - 0.09375), Vector3(st_x0 + 0.09375, rail_h + 0.125, st_z_bot + 0.09375), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62, 0.94)
		mb.add_box(Vector3(st_x0 - 0.109375, rail_h + 0.125, st_z_bot - 0.109375), Vector3(st_x0 + 0.109375, rail_h + 0.1875, st_z_bot + 0.109375), trim_l, ROLE_BASEBOARD, Color(1, 1, 1, 1), 0.72, 0.96)
		# Top landing newel post + finial cap connecting cleanly into balcony rail
		mb.add_box(Vector3(st_x0 - 0.09375, deck_y, st_z_top - 0.125), Vector3(st_x0 + 0.09375, deck_y + rail_h + 0.125, st_z_top + 0.0625), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.64, 0.94)
		mb.add_box(Vector3(st_x0 - 0.109375, deck_y + rail_h + 0.125, st_z_top - 0.140625), Vector3(st_x0 + 0.109375, deck_y + rail_h + 0.1875, st_z_top + 0.078125), trim_l, ROLE_BASEBOARD, Color(1, 1, 1, 1), 0.74, 0.96)
		# Intermediate vertical stair balusters rising from stringer to handrail (every other tread for crisp silhouette)
		var bal_stride: int = maxi(1, int(ceil(float(step_n) / 7.0)))
		for bsi: int in range(1, step_n, bal_stride):
			var frac: float = float(bsi) / float(step_n)
			var bz_b: float = lerpf(st_z_bot, st_z_top, frac)
			var by_bot: float = lerpf(0.0625, deck_y - 0.0625, frac)
			var by_top: float = lerpf(rail_h, deck_y + rail_h, frac) - 0.03125
			mb.add_box(Vector3(st_x0 - 0.03125, by_bot, bz_b - 0.03125), Vector3(st_x0 + 0.03125, by_top, bz_b + 0.03125), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.66, 0.92)

		stair_links.append({
			"id": "stair_loft_mezzanine",
			"from_floor_id": 0,
			"to_floor_id": 1,
			"from_room_id": "main_room",
			"to_room_id": "upper_loft_gallery",
			"landing_from": {"x": (st_x0 + st_x1) * 0.5, "z": st_z_bot + 0.4},
			"landing_to": {"x": (st_x0 + st_x1) * 0.5, "z": st_z_top - 0.4},
			"width_m": stair_w,
			"rise_m": deck_y,
		})

	return {
		"deck_y": deck_y,
		"deck_x0": deck_x0,
		"deck_x1": deck_x1,
		"deck_z0": deck_z0,
		"deck_z1": deck_z1,
		"step_count": step_n,
	}


## Dispatches all 5 declarative roof profiles!
func _build_roof_profile(
	mb: ShellMeshBuilder,
	colliders: Array[Dictionary],
	sunbeams: Array[Dictionary],
	lights: Array[Dictionary],
	roof_spec: Dictionary,
	perimeter: Array[Vector2],
	W: float, D: float, H_eave: float, H_ridge: float,
	layers: Dictionary,
	footprint_kind: String
) -> void:
	var kind: String = str(roof_spec.get("kind", "exposed_beam_deck"))
	var params: Dictionary = roof_spec.get("params", {}) as Dictionary
	var ceil_l: int = int(layers["ceiling"])
	var beam_l: int = int(layers["beam"])
	var wall_l: int = int(layers["wall"])
	var trim_l: int = int(layers["trim"])
	var hw: float = W * 0.5
	var hd: float = D * 0.5

	match kind:
		"exposed_beam_deck":
			# Flat dark timber plank ceiling deck + heavy transverse beams + 45-degree diagonal knee braces!
			mb.add_box(Vector3(-hw - 0.125, H_eave, -hd - 0.125), Vector3(hw + 0.125, H_eave + 0.25, hd + 0.125), ceil_l, ROLE_CEILING, Color(1, 1, 1, 1), 0.78, 0.90)
			var spacing: float = maxf(1.75, float(params.get("beamSpacingM", 2.5)))
			var bw: float = float(params.get("beamWidthM", 0.25))
			var bd: float = float(params.get("beamDepthM", 0.3125))
			var brace_span: float = float(params.get("kneeBraceSpanM", 0.9375))
			var n_beams: int = maxi(2, int(round(D / spacing)))
			for bi: int in range(1, n_beams):
				var bz: float = -hd + D * (float(bi) / float(n_beams))
				mb.add_box(Vector3(-hw, H_eave - bd, bz - bw * 0.5), Vector3(hw, H_eave, bz + bw * 0.5), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.56, 0.88)
				# 45-degree diagonal knee braces on BOTH left and right walls (matching 09_tavern!)
				mb.add_strut(Vector3(-hw + 0.0625, H_eave - bd - brace_span, bz), Vector3(-hw + brace_span, H_eave - bd + 0.0625, bz), 0.1875, beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.68)
				mb.add_strut(Vector3(hw - 0.0625, H_eave - bd - brace_span, bz), Vector3(hw - brace_span, H_eave - bd + 0.0625, bz), 0.1875, beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.68)
			# Longitudinal purlin / spine beam + crisp recessed secondary ceiling rafters!
			mb.add_box(Vector3(-0.15625, H_eave - bd * 0.72, -hd), Vector3(0.15625, H_eave, hd), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62, 0.88)
			var rafter_sp: float = maxf(0.875, float(params.get("rafterSpacingM", 1.125)))
			var n_rafters: int = clampi(int(round(W / rafter_sp)), 3, 12)
			for rfi: int in range(1, n_rafters):
				var rx: float = -hw + W * (float(rfi) / float(n_rafters))
				if absf(rx) < 0.35:
					continue
				mb.add_box(Vector3(rx - 0.046875, H_eave - 0.125, -hd), Vector3(rx + 0.046875, H_eave, hd), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.56, 0.84)

		"pitched_aframe_truss":
			# Exposed A-Frame pitched timber roof trusses + sloped dark plank roof decks + gable end triangles!
			var ridge_y: float = maxf(H_eave + 1.25, H_ridge)
			var n_truss: int = maxi(3, int(round(D / float(params.get("trussSpacingM", 2.5)))) + 1)
			# Sloped roof decks (West slope & East slope)
			var west_n := Vector3(ridge_y - H_eave, -hw, 0.0).normalized()
			var east_n := Vector3(-(ridge_y - H_eave), -hw, 0.0).normalized()
			var slope_len: float = sqrt(hw * hw + (ridge_y - H_eave) * (ridge_y - H_eave))
			var c_eave := Color(1, 1, 1, 0.58)
			var c_ridge := Color(1, 1, 1, 0.90)
			# West underside roof slope
			mb.add_quad(
				Vector3(-hw, H_eave, -hd), Vector3(-hw, H_eave, hd), Vector3(0.0, ridge_y, hd), Vector3(0.0, ridge_y, -hd),
				west_n, Vector2(0.0, 0.0), Vector2(D, 0.0), Vector2(D, slope_len), Vector2(0.0, slope_len),
				ceil_l, ROLE_CEILING, c_eave, c_eave, c_ridge, c_ridge
			)
			# East underside roof slope
			mb.add_quad(
				Vector3(0.0, ridge_y, -hd), Vector3(0.0, ridge_y, hd), Vector3(hw, H_eave, hd), Vector3(hw, H_eave, -hd),
				east_n, Vector2(0.0, 0.0), Vector2(D, 0.0), Vector2(D, slope_len), Vector2(0.0, slope_len),
				ceil_l, ROLE_CEILING, c_ridge, c_ridge, c_eave, c_eave
			)
			# Outer roof backing shell for clean shadow casting
			mb.add_quad(
				Vector3(-hw, H_eave + 0.18, -hd), Vector3(0.0, ridge_y + 0.18, -hd), Vector3(0.0, ridge_y + 0.18, hd), Vector3(-hw, H_eave + 0.18, hd),
				-west_n, Vector2(0, 0), Vector2(slope_len, 0), Vector2(slope_len, D), Vector2(0, D),
				ceil_l, ROLE_CEILING, c_eave, c_ridge, c_ridge, c_eave
			)
			mb.add_quad(
				Vector3(0.0, ridge_y + 0.18, -hd), Vector3(hw, H_eave + 0.18, -hd), Vector3(hw, H_eave + 0.18, hd), Vector3(0.0, ridge_y + 0.18, hd),
				-east_n, Vector2(0, 0), Vector2(slope_len, 0), Vector2(slope_len, D), Vector2(0, D),
				ceil_l, ROLE_CEILING, c_ridge, c_eave, c_eave, c_ridge
			)
			# North & South gable triangles (inward faces)
			mb.add_tri(
				Vector3(-hw, H_eave, -hd), Vector3(hw, H_eave, -hd), Vector3(0.0, ridge_y, -hd),
				Vector3(0, 0, 1), Vector2(-hw, -H_eave), Vector2(hw, -H_eave), Vector2(0.0, -ridge_y),
				wall_l, ROLE_UPPER_WALL, c_eave, c_eave, c_ridge
			)
			mb.add_tri(
				Vector3(hw, H_eave, hd), Vector3(-hw, H_eave, hd), Vector3(0.0, ridge_y, hd),
				Vector3(0, 0, -1), Vector2(hw, -H_eave), Vector2(-hw, -H_eave), Vector2(0.0, -ridge_y),
				wall_l, ROLE_UPPER_WALL, c_eave, c_eave, c_ridge
			)
			# Heavy ridge beam & mid-purlins
			mb.add_box(Vector3(-0.15625, ridge_y - 0.3125, -hd), Vector3(0.15625, ridge_y, hd), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62, 0.90)
			var purlin_y: float = (H_eave + ridge_y) * 0.5
			mb.add_box(Vector3(-hw * 0.5 - 0.125, purlin_y - 0.25, -hd), Vector3(-hw * 0.5 + 0.125, purlin_y, hd), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62, 0.90)
			mb.add_box(Vector3(hw * 0.5 - 0.125, purlin_y - 0.25, -hd), Vector3(hw * 0.5 + 0.125, purlin_y, hd), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62, 0.90)
			# Exposed A-Frame trusses (tie-beam + sloping rafters + king post + collar struts + intermediate purlin-rafters!)
			for ti: int in range(1, n_truss - 1):
				var tz: float = -hd + D * (float(ti) / float(n_truss - 1))
				mb.add_box(Vector3(-hw, H_eave - 0.25, tz - 0.125), Vector3(hw, H_eave, tz + 0.125), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.58, 0.90)
				mb.add_strut(Vector3(-hw, H_eave, tz), Vector3(0.0, ridge_y - 0.125, tz), 0.21875, beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.68)
				mb.add_strut(Vector3(hw, H_eave, tz), Vector3(0.0, ridge_y - 0.125, tz), 0.21875, beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.68)
				mb.add_box(Vector3(-0.125, H_eave, tz - 0.125), Vector3(0.125, ridge_y - 0.125, tz + 0.125), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.68, 0.92)
				# Diagonal queen struts from king post base to mid-rafters
				mb.add_strut(Vector3(0.0, H_eave + 0.125, tz), Vector3(-hw * 0.45, purlin_y - 0.0625, tz), 0.15625, beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.70)
				mb.add_strut(Vector3(0.0, H_eave + 0.125, tz), Vector3(hw * 0.45, purlin_y - 0.0625, tz), 0.15625, beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.70)
			# Intermediate sloped ceiling rafters tucked between A-frame trusses
			for ti_mid: int in range(0, n_truss - 1):
				var tz_mid: float = -hd + D * ((float(ti_mid) + 0.5) / float(n_truss - 1))
				mb.add_strut(Vector3(-hw + 0.0625, H_eave + 0.03125, tz_mid), Vector3(0.0, ridge_y - 0.0625, tz_mid), 0.109375, beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62)
				mb.add_strut(Vector3(hw - 0.0625, H_eave + 0.03125, tz_mid), Vector3(0.0, ridge_y - 0.0625, tz_mid), 0.109375, beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62)

		"ribbed_stone_barrel_vault":
			# Curved segmented stone barrel vault + heavy protruding transverse stone arch ribs!
			var segs: int = clampi(int(params.get("vaultSegments", 8)), 6, 12)
			var rise: float = maxf(1.25, H_ridge - H_eave)
			var n_ribs: int = maxi(3, int(round(D / float(params.get("ribSpacingM", 2.5)))) + 1)
			var rib_w: float = float(params.get("ribWidthM", 0.3125))
			var rib_drop: float = float(params.get("ribDropM", 0.25))

			var arc_pts: Array[Vector2] = []
			for si: int in range(segs + 1):
				var theta: float = PI * (float(si) / float(segs))
				var ax: float = -cos(theta) * hw
				var ay: float = H_eave + sin(theta) * rise
				arc_pts.append(Vector2(ax, ay))

			# Curved vault shell strips + end lunette arches
			var arc_u: float = 0.0
			for si2: int in range(segs):
				var a2: Vector2 = arc_pts[si2]
				var b2: Vector2 = arc_pts[si2 + 1]
				var seg_d: float = a2.distance_to(b2)
				var mid_x: float = (a2.x + b2.x) * 0.5
				var mid_y: float = (a2.y + b2.y) * 0.5
				var in_n := Vector3(-mid_x / maxf(hw, 0.5), -(mid_y - H_eave) / maxf(rise, 0.5) - 0.45, 0.0).normalized()
				var ao_a: float = lerpf(0.54, 0.90, sin(PI * float(si2) / float(segs)))
				var ao_b: float = lerpf(0.54, 0.90, sin(PI * float(si2 + 1) / float(segs)))
				var ca := Color(1, 1, 1, ao_a)
				var cb := Color(1, 1, 1, ao_b)
				mb.add_quad(
					Vector3(a2.x, a2.y, -hd), Vector3(a2.x, a2.y, hd), Vector3(b2.x, b2.y, hd), Vector3(b2.x, b2.y, -hd),
					in_n, Vector2(0.0, arc_u), Vector2(D, arc_u), Vector2(D, arc_u + seg_d), Vector2(0.0, arc_u + seg_d),
					ceil_l, ROLE_CEILING, ca, ca, cb, cb
				)
				# North & South arched lunette end-walls
				mb.add_tri(
					Vector3(0.0, H_eave, -hd), Vector3(a2.x, a2.y, -hd), Vector3(b2.x, b2.y, -hd),
					Vector3(0, 0, 1), Vector2(0.0, -H_eave), Vector2(a2.x, -a2.y), Vector2(b2.x, -b2.y),
					wall_l, ROLE_UPPER_WALL, Color(1, 1, 1, 0.78), ca, cb
				)
				mb.add_tri(
					Vector3(0.0, H_eave, hd), Vector3(b2.x, b2.y, hd), Vector3(a2.x, a2.y, hd),
					Vector3(0, 0, -1), Vector2(0.0, -H_eave), Vector2(b2.x, -b2.y), Vector2(a2.x, -a2.y),
					wall_l, ROLE_UPPER_WALL, Color(1, 1, 1, 0.78), cb, ca
				)
				# Protruding stone transverse arch ribs along vault
				for ri: int in range(1, n_ribs - 1):
					var rz: float = -hd + D * (float(ri) / float(n_ribs - 1))
					var p_s := Vector3(a2.x * 0.96, a2.y - rib_drop * 0.5, rz)
					var p_e := Vector3(b2.x * 0.96, b2.y - rib_drop * 0.5, rz)
					mb.add_strut(p_s, p_e, rib_w, beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.74)
				arc_u += seg_d

			# Springing stone cornice ledge on West & East walls
			mb.add_box(Vector3(-hw, H_eave - 0.1875, -hd), Vector3(-hw + 0.1875, H_eave + 0.0625, hd), beam_l, ROLE_CROWN, Color(1, 1, 1, 1), 0.62, 0.92)
			mb.add_box(Vector3(hw - 0.1875, H_eave - 0.1875, -hd), Vector3(hw, H_eave + 0.0625, hd), beam_l, ROLE_CROWN, Color(1, 1, 1, 1), 0.62, 0.92)

		"coffered_noble_ceiling":
			# Recessed coffered plaster bays framed by intersecting carved walnut beams!
			var recess: float = float(params.get("cofferRecessM", 0.25))
			var cell_m: float = maxf(1.5, float(params.get("cofferCellM", 2.0)))
			var bw2: float = float(params.get("beamWidthM", 0.25))
			mb.add_box(Vector3(-hw - 0.125, H_eave + recess, -hd - 0.125), Vector3(hw + 0.125, H_eave + recess + 0.25, hd + 0.125), ceil_l, ROLE_CEILING, Color(1, 1, 1, 1), 0.74, 0.94)
			var nx: int = maxi(2, int(round(W / cell_m)))
			var nz: int = maxi(2, int(round(D / cell_m)))
			for ix: int in range(nx + 1):
				var bx: float = -hw + W * (float(ix) / float(nx))
				mb.add_box(Vector3(bx - bw2 * 0.5, H_eave, -hd), Vector3(bx + bw2 * 0.5, H_eave + recess, hd), trim_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62, 0.92)
			for iz: int in range(nz + 1):
				var bz2: float = -hd + D * (float(iz) / float(nz))
				mb.add_box(Vector3(-hw, H_eave, bz2 - bw2 * 0.5), Vector3(hw, H_eave + recess, bz2 + bw2 * 0.5), trim_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62, 0.92)
			# Carved center rosette bosses inside each coffer bay
			if bool(params.get("rosetteAccent", true)):
				for rix: int in range(nx):
					var rcx: float = -hw + W * ((float(rix) + 0.5) / float(nx))
					for riz: int in range(nz):
						var rcz: float = -hd + D * ((float(riz) + 0.5) / float(nz))
						mb.add_box(Vector3(rcx - 0.15625, H_eave + recess - 0.078125, rcz - 0.15625), Vector3(rcx + 0.15625, H_eave + recess, rcz + 0.15625), trim_l, ROLE_CROWN, Color(1, 1, 1, 1), 0.68, 0.94)

		"oculus_skylight_dome":
			# Stepped octagonal/tiered dome rising to a glowing open oculus skylight!
			var tiers: int = clampi(int(params.get("tierCount", 4)), 3, 6)
			var oculus_r: float = clampf(float(params.get("oculusRadiusM", 1.375)), 0.75, minf(hw, hd) * 0.45)
			var dome_rise: float = maxf(1.5, H_ridge - H_eave)
			var sides: int = 8
			for ti2: int in range(tiers):
				var f0: float = float(ti2) / float(tiers)
				var f1: float = float(ti2 + 1) / float(tiers)
				var r0: float = lerpf(minf(hw, hd) * 1.04, oculus_r, f0)
				var r1: float = lerpf(minf(hw, hd) * 1.04, oculus_r, f1)
				var y0: float = H_eave + sin(f0 * PI * 0.5) * dome_rise
				var y1: float = H_eave + sin(f1 * PI * 0.5) * dome_rise
				for si3: int in range(sides):
					var a0: float = float(si3) * TAU / float(sides)
					var a1: float = float(si3 + 1) * TAU / float(sides)
					var p00 := Vector3(cos(a0) * r0, y0, sin(a0) * r0)
					var p10 := Vector3(cos(a1) * r0, y0, sin(a1) * r0)
					var p11 := Vector3(cos(a1) * r1, y1, sin(a1) * r1)
					var p01 := Vector3(cos(a0) * r1, y1, sin(a0) * r1)
					var mid_a: float = (a0 + a1) * 0.5
					var in_dn := Vector3(-cos(mid_a) * 0.55, -0.82, -sin(mid_a) * 0.55).normalized()
					var c_lo := Color(1, 1, 1, lerpf(0.62, 0.96, f0))
					var c_hi := Color(1, 1, 1, lerpf(0.62, 0.96, f1))
					mb.add_quad(p00, p10, p11, p01, in_dn, Vector2(0.0, f0 * 4.0), Vector2(p00.distance_to(p10), f0 * 4.0), Vector2(p01.distance_to(p11), f1 * 4.0), Vector2(0.0, f1 * 4.0), ceil_l, ROLE_CEILING, c_lo, c_lo, c_hi, c_hi)
					# Dome stone ribs
					mb.add_strut(p00, p01, 0.25, beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.72)
			# Vertical skylight shaft from oculus to floor!
			sunbeams.append({
				"origin": Vector3(0.0, H_eave + dome_rise, 0.0),
				"dir": Vector3(0.12, -0.99, 0.08).normalized(),
				"inward": Vector3(0.0, -1.0, 0.0),
				"tangent": Vector3(1.0, 0.0, 0.0),
				"width": oculus_r * 1.65,
				"height": oculus_r * 1.65,
			})
			lights.append({
				"type": "oculus_spot",
				"pos": Vector3(0.0, H_eave + dome_rise + 0.5, 0.0),
				"target": Vector3(0.0, 0.0, 0.0),
				"width": oculus_r * 2.0,
			})


## Builds the architectural focal hearth / blacksmith forge / noble fireplace / dry bath basin.
func _build_focal_hearth(
	mb: ShellMeshBuilder,
	colliders: Array[Dictionary],
	lights: Array[Dictionary],
	hearth_kind: String,
	anchor: Vector3,
	H_eave: float, H_ridge: float,
	layers: Dictionary,
	has_sunken_pit: bool,
	pit_info: Dictionary
) -> Vector3:
	var h_brick: int = int(layers["hearth"])
	var h_fire: int = int(layers["hearth_trim"])
	var beam_l: int = int(layers["beam"])
	var iron_l: int = _material_binding.resolve_kit_layer("int_forge_riveted_cast_iron", 20)
	var base_y: float = 0.0
	var cx: float = anchor.x
	var cz: float = anchor.z

	if hearth_kind == "blacksmith_forge":
		# Massive stone & riveted cast-iron twin-hood forge (NEVER a tavern fireplace!)
		mb.add_box(Vector3(cx - 1.375, base_y, cz - 0.5625), Vector3(cx + 1.375, base_y + 0.9375, cz + 0.625), h_fire, ROLE_HEARTH, Color(1, 1, 1, 1), 0.52, 0.88)
		# Raised stone hearth kerb along forge front edge
		mb.add_box(Vector3(cx - 1.4375, base_y, cz + 0.625), Vector3(cx + 1.4375, base_y + 0.125, cz + 0.78125), h_fire, ROLE_HEARTH, Color(1, 1, 1, 1), 0.56, 0.90)
		# Recessed glowing coal bed trough (real emissive ROLE_EMBER!)
		mb.add_box(Vector3(cx - 0.75, base_y + 0.875, cz - 0.25), Vector3(cx + 0.75, base_y + 1.03125, cz + 0.375), h_fire, ROLE_EMBER, Color(1.0, 0.85, 0.65, 1.0), 1.0, 1.0)
		# Heavy riveted cast-iron tapered forge chimney hood (3 stepped tiers + forged iron collar bands!)
		mb.add_box(Vector3(cx - 1.4375, base_y + 1.75, cz - 0.5625), Vector3(cx + 1.4375, base_y + 2.1875, cz + 0.6875), iron_l, ROLE_HEARTH, Color(1, 1, 1, 1), 0.60, 0.92)
		mb.add_box(Vector3(cx - 1.50, base_y + 1.75, cz + 0.6875), Vector3(cx + 1.50, base_y + 1.875, cz + 0.75), iron_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.64, 0.94)
		mb.add_box(Vector3(cx - 1.0625, base_y + 2.1875, cz - 0.5625), Vector3(cx + 1.0625, base_y + 2.8125, cz + 0.4375), iron_l, ROLE_HEARTH, Color(1, 1, 1, 1), 0.62, 0.92)
		mb.add_box(Vector3(cx - 0.6875, base_y + 2.8125, cz - 0.5625), Vector3(cx + 0.6875, H_ridge, cz + 0.25), iron_l, ROLE_HEARTH, Color(1, 1, 1, 1), 0.64, 0.92)
		# Iron hood corner support stanchions
		mb.add_box(Vector3(cx - 1.3125, base_y + 0.9375, cz + 0.4375), Vector3(cx - 1.1875, base_y + 1.75, cz + 0.5625), iron_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62, 0.90)
		mb.add_box(Vector3(cx + 1.1875, base_y + 0.9375, cz + 0.4375), Vector3(cx + 1.3125, base_y + 1.75, cz + 0.5625), iron_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62, 0.90)
		# Dry stone quenching trough beside forge (DRY SHELL — zero static water placeholder!)
		mb.add_box(Vector3(cx + 1.625, base_y, cz - 0.25), Vector3(cx + 2.50, base_y + 0.1875, cz + 0.50), h_fire, ROLE_WAINSCOT, Color(1, 1, 1, 1), 0.58, 0.88)
		mb.add_box(Vector3(cx + 1.625, base_y + 0.1875, cz - 0.25), Vector3(cx + 2.50, base_y + 0.6875, cz - 0.125), h_fire, ROLE_WAINSCOT, Color(1, 1, 1, 1), 0.60, 0.90)
		mb.add_box(Vector3(cx + 1.625, base_y + 0.1875, cz + 0.375), Vector3(cx + 2.50, base_y + 0.6875, cz + 0.50), h_fire, ROLE_WAINSCOT, Color(1, 1, 1, 1), 0.60, 0.90)
		mb.add_box(Vector3(cx + 1.625, base_y + 0.1875, cz - 0.125), Vector3(cx + 1.75, base_y + 0.6875, cz + 0.375), h_fire, ROLE_WAINSCOT, Color(1, 1, 1, 1), 0.60, 0.90)
		mb.add_box(Vector3(cx + 2.375, base_y + 0.1875, cz - 0.125), Vector3(cx + 2.50, base_y + 0.6875, cz + 0.375), h_fire, ROLE_WAINSCOT, Color(1, 1, 1, 1), 0.60, 0.90)
		colliders.append({
			"name": "BlacksmithForgeBody",
			"center": Vector3(cx, 1.5, cz),
			"size": Vector3(2.8, 3.0, 1.25),
			"tag": "hearth_structure",
		})
		var f_pos := Vector3(cx, base_y + 1.25, cz + 0.35)
		lights.append({"type": "forge_fire", "pos": f_pos})
		return f_pos

	elif hearth_kind == "bath_steam_basin":
		# Dry glazed mosaic bathhouse basin curb — strictly dry shell for runtime fluid engine!
		var bx0: float = float(pit_info.get("pit_x0", -2.5))
		var bx1: float = float(pit_info.get("pit_x1", 2.5))
		var bz0: float = float(pit_info.get("pit_z0", -2.0))
		var bz1: float = float(pit_info.get("pit_z1", 2.0))
		var bath_l: int = _material_binding.resolve_kit_layer("int_bath_glazed_mosaic_tile", 21)
		mb.add_box(Vector3(bx0 - 0.1875, 0.0, bz0 - 0.1875), Vector3(bx1 + 0.1875, 0.25, bz0), bath_l, ROLE_WAINSCOT, Color(1, 1, 1, 1), 0.68, 0.96)
		return Vector3(0.0, 0.2, 0.0)

	else:
		# Stepped red-brick / stone tavern or noble chimney breast (aligned with 09_tavern!)
		# Stone hearth apron slab + raised front fender curb
		mb.add_box(Vector3(cx - 1.50, base_y, cz - 0.5625), Vector3(cx + 1.50, base_y + 0.125, cz + 0.875), h_fire, ROLE_HEARTH, Color(1, 1, 1, 1), 0.58, 0.92)
		mb.add_box(Vector3(cx - 1.50, base_y + 0.125, cz + 0.78125), Vector3(cx + 1.50, base_y + 0.203125, cz + 0.875), h_brick, ROLE_HEARTH, Color(1, 1, 1, 1), 0.62, 0.94)
		# Left & right brick cheek piers
		mb.add_box(Vector3(cx - 1.375, base_y + 0.125, cz - 0.5625), Vector3(cx - 0.6875, base_y + 1.625, cz + 0.5625), h_brick, ROLE_HEARTH, Color(1, 1, 1, 1), 0.54, 0.90)
		mb.add_box(Vector3(cx + 0.6875, base_y + 0.125, cz - 0.5625), Vector3(cx + 1.375, base_y + 1.625, cz + 0.5625), h_brick, ROLE_HEARTH, Color(1, 1, 1, 1), 0.54, 0.90)
		# Deep soot-darkened firebrick firebox back & stepped firebox arch
		mb.add_box(Vector3(cx - 0.6875, base_y + 0.125, cz - 0.5625), Vector3(cx + 0.6875, base_y + 1.625, cz - 0.25), h_fire, ROLE_HEARTH, Color(1, 1, 1, 1), 0.42, 0.72)
		# Glowing hearth ember bed (real emissive ROLE_EMBER!) + iron andirons + stacked split firewood logs
		mb.add_box(Vector3(cx - 0.50, base_y + 0.125, cz - 0.1875), Vector3(cx + 0.50, base_y + 0.28125, cz + 0.25), h_fire, ROLE_EMBER, Color(1.0, 0.86, 0.68, 1.0), 1.0, 1.0)
		mb.add_box(Vector3(cx - 0.46875, base_y + 0.125, cz + 0.25), Vector3(cx - 0.375, base_y + 0.46875, cz + 0.34375), iron_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.55, 0.88)
		mb.add_box(Vector3(cx + 0.375, base_y + 0.125, cz + 0.25), Vector3(cx + 0.46875, base_y + 0.46875, cz + 0.34375), iron_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.55, 0.88)
		mb.add_box(Vector3(cx - 0.4375, base_y + 0.28125, cz - 0.0625), Vector3(cx + 0.4375, base_y + 0.4375, cz + 0.09375), beam_l, ROLE_BEAM, Color(0.52, 0.36, 0.26, 1.0), 0.45, 0.80)
		mb.add_strut(Vector3(cx - 0.3125, base_y + 0.3125, cz + 0.15625), Vector3(cx + 0.28125, base_y + 0.53125, cz - 0.03125), 0.125, beam_l, ROLE_BEAM, Color(0.56, 0.38, 0.26, 1.0), 0.52)
		# Heavy carved oak mantel shelf projecting proudly + twin carved mantel corbels!
		mb.add_box(Vector3(cx - 1.50, base_y + 1.625, cz - 0.5625), Vector3(cx + 1.50, base_y + 1.875, cz + 0.75), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.62, 0.94)
		mb.add_box(Vector3(cx - 1.25, base_y + 1.375, cz + 0.5625), Vector3(cx - 1.00, base_y + 1.625, cz + 0.71875), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.56, 0.90)
		mb.add_box(Vector3(cx + 1.00, base_y + 1.375, cz + 0.5625), Vector3(cx + 1.25, base_y + 1.625, cz + 0.71875), beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.56, 0.90)
		# Pair of storytelling brass/iron mantel candlesticks with glowing warm flames!
		for mx_sign: float in [-1.0, 1.0]:
			var mx: float = cx + mx_sign * 1.125
			mb.add_box(Vector3(mx - 0.0625, base_y + 1.875, cz + 0.50), Vector3(mx + 0.0625, base_y + 1.9375, cz + 0.625), iron_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.72, 0.95)
			mb.add_box(Vector3(mx - 0.03125, base_y + 1.9375, cz + 0.53125), Vector3(mx + 0.03125, base_y + 2.125, cz + 0.59375), int(layers["wall"]), ROLE_UPPER_WALL, Color(1.0, 0.95, 0.84, 1.0), 0.85, 0.98)
			mb.add_box(Vector3(mx - 0.0234375, base_y + 2.125, cz + 0.5390625), Vector3(mx + 0.0234375, base_y + 2.203125, cz + 0.5859375), int(layers["glass"]), ROLE_SCONCE_GLOW, Color(1.0, 0.88, 0.62, 1.0), 1.0, 1.0)
		# Stepped brick chimney breast tapering upward into ceiling!
		mb.add_box(Vector3(cx - 1.1875, base_y + 1.875, cz - 0.5625), Vector3(cx + 1.1875, base_y + 2.50, cz + 0.4375), h_brick, ROLE_HEARTH, Color(1, 1, 1, 1), 0.60, 0.92)
		mb.add_box(Vector3(cx - 0.875, base_y + 2.50, cz - 0.5625), Vector3(cx + 0.875, H_ridge, cz + 0.25), h_brick, ROLE_HEARTH, Color(1, 1, 1, 1), 0.62, 0.92)
		colliders.append({
			"name": "HearthChimneyBody",
			"center": Vector3(cx, H_eave * 0.5, cz),
			"size": Vector3(2.8, H_eave, 1.25),
			"tag": "hearth_structure",
		})
		var h_pos := Vector3(cx, base_y + 0.72, cz + 0.45)
		lights.append({"type": "hearth_fire", "pos": h_pos})
		return h_pos


## Optional crisp architectural vignette pieces (oak tables/benches, forge anvil/rack, shop counter/display)
## built on the exact 24-layer micro-voxel PBR atlas so proof shots demonstrate architectural scale & relief!
func _build_architectural_vignette_props(
	mb: ShellMeshBuilder,
	colliders: Array[Dictionary],
	plan: Dictionary,
	layers: Dictionary,
	W: float, D: float,
	pit_info: Dictionary,
	mez_info: Dictionary,
	hearth_pos: Vector3
) -> void:
	var arch_id: String = str(plan.get("archetypeId", ""))
	var oak_l: int = _material_binding.resolve_kit_layer("int_floor_oak_wide_planks", 0)
	var walnut_l: int = _material_binding.resolve_kit_layer("int_floor_walnut_herringbone", 2)
	var wainscot_l: int = _material_binding.resolve_kit_layer("int_wainscot_oak_paneled_dado", 12)
	var timber_beam_l: int = _material_binding.resolve_kit_layer("int_timber_structural_beam_oak", 14)
	var iron_l: int = _material_binding.resolve_kit_layer("int_forge_riveted_cast_iron", 20)
	var py: float = float(pit_info.get("pit_floor_y", 0.0)) if not pit_info.is_empty() else 0.0

	if arch_id == "tavern_inn":
		# Long tavern oak trestle table + two benches inside the sunken hearth pit!
		mb.add_box(Vector3(-1.375, py + 0.75, -0.50), Vector3(1.375, py + 0.875, 0.50), oak_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.76, 0.98)
		mb.add_box(Vector3(-1.125, py, -0.375), Vector3(-0.9375, py + 0.75, 0.375), timber_beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.52, 0.88)
		mb.add_box(Vector3(0.9375, py, -0.375), Vector3(1.125, py + 0.75, 0.375), timber_beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.52, 0.88)
		mb.add_box(Vector3(-1.25, py + 0.4375, 0.75), Vector3(1.25, py + 0.50, 1.125), oak_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.72, 0.96)
		mb.add_box(Vector3(-1.25, py + 0.4375, -1.125), Vector3(1.25, py + 0.50, -0.75), oak_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.72, 0.96)
		# Heavy paneled oak bar counter on West perimeter walkway (smooth waxed oak counter top!)
		mb.add_box(Vector3(-W * 0.5 + 1.0, 0.0, 0.625), Vector3(-W * 0.5 + 1.875, 1.0625, 3.625), wainscot_l, ROLE_WAINSCOT, Color(1, 1, 1, 1), 0.56, 0.92)
		mb.add_box(Vector3(-W * 0.5 + 0.875, 1.0625, 0.50), Vector3(-W * 0.5 + 2.0, 1.1875, 3.75), oak_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.76, 0.98)
	elif arch_id == "blacksmith_forge":
		# Heavy cast-iron anvil on adze-hewn dark oak stump right in front of forge hood + dark oak & iron worktable!
		mb.add_box(Vector3(hearth_pos.x - 0.3125, 0.0, hearth_pos.z + 1.50), Vector3(hearth_pos.x + 0.3125, 0.625, hearth_pos.z + 2.125), timber_beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.50, 0.86)
		mb.add_box(Vector3(hearth_pos.x - 0.4375, 0.625, hearth_pos.z + 1.625), Vector3(hearth_pos.x + 0.4375, 0.9375, hearth_pos.z + 2.00), iron_l, ROLE_HEARTH, Color(1, 1, 1, 1), 0.68, 0.96)
		# Dark oak smithy workbench with riveted cast-iron tool plate & sturdy corner legs
		mb.add_box(Vector3(1.25, 0.75, 0.625), Vector3(3.75, 0.875, 1.625), timber_beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.68, 0.94)
		mb.add_box(Vector3(1.4375, 0.875, 0.75), Vector3(2.375, 0.9375, 1.50), iron_l, ROLE_HEARTH, Color(1, 1, 1, 1), 0.74, 0.96)
		mb.add_box(Vector3(1.3125, 0.0, 0.6875), Vector3(1.50, 0.75, 1.5625), timber_beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.48, 0.84)
		mb.add_box(Vector3(3.50, 0.0, 0.6875), Vector3(3.6875, 0.75, 1.5625), timber_beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.48, 0.84)
	elif arch_id == "shop_market_interior":
		# Carved oak-paneled shop counter with polished oak top + walnut display table + tall rear merchant cabinet!
		mb.add_box(Vector3(0.50, 0.0, -0.50), Vector3(3.50, 0.9375, 0.375), wainscot_l, ROLE_WAINSCOT, Color(1, 1, 1, 1), 0.56, 0.92)
		mb.add_box(Vector3(0.375, 0.9375, -0.625), Vector3(3.625, 1.0625, 0.50), oak_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.76, 0.98)
		# Merchant display table (smooth oak tabletop + sturdy legs, never dentil trim!)
		mb.add_box(Vector3(-3.25, 0.6875, 0.75), Vector3(-1.25, 0.8125, 1.875), walnut_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.74, 0.98)
		mb.add_box(Vector3(-3.125, 0.0, 0.875), Vector3(-2.9375, 0.6875, 1.75), timber_beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.52, 0.88)
		mb.add_box(Vector3(-1.5625, 0.0, 0.875), Vector3(-1.375, 0.6875, 1.75), timber_beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.52, 0.88)
		# Tall paneled merchant cabinet along West wall
		mb.add_box(Vector3(-W * 0.5 + 0.0625, 0.0, -2.50), Vector3(-W * 0.5 + 0.6875, 2.375, -0.50), wainscot_l, ROLE_WAINSCOT, Color(1, 1, 1, 1), 0.54, 0.90)
		mb.add_box(Vector3(-W * 0.5 + 0.0625, 2.375, -2.5625), Vector3(-W * 0.5 + 0.75, 2.50, -0.4375), timber_beam_l, ROLE_BEAM, Color(1, 1, 1, 1), 0.68, 0.94)


func _sky_glow_for_mood(mood: String, culture_profile: Dictionary = {}) -> Color:
	var base_col := Color(0.82, 0.92, 1.0)
	match mood:
		"forge_ember_vault":
			base_col = Color(0.68, 0.82, 0.98)
		"crisp_daylight_parlor":
			base_col = Color(0.92, 0.96, 1.0)
		"alchemy_sunbeam_moody":
			base_col = Color(0.84, 0.94, 1.0)
		"sacred_oculus_shaft":
			base_col = Color(0.94, 0.96, 1.0)
		"cellar_lantern_dim":
			base_col = Color(0.66, 0.78, 0.96)
	var cult_light: Dictionary = culture_profile.get("lighting", {}) as Dictionary
	var wt: Array = cult_light.get("windowTintRgb", []) as Array
	if wt.size() >= 3:
		var c_tint := Color(float(wt[0]), float(wt[1]), float(wt[2]))
		return base_col.lerp(c_tint, 0.45)
	return base_col


## Lightweight angled volumetric sunbeam shaft geometry (zero GPU particle process materials).
func _build_sunbeam_shafts(sunbeam_specs: Array[Dictionary], mood: String) -> Node3D:
	if sunbeam_specs.is_empty():
		return null
	var container := Node3D.new()
	container.name = "InteriorSunbeamShafts"
	var sky_col: Color = _sky_glow_for_mood(mood)
	var mat := StandardMaterial3D.new()
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	mat.depth_draw_mode = BaseMaterial3D.DEPTH_DRAW_DISABLED
	mat.vertex_color_use_as_albedo = true
	mat.albedo_color = Color(sky_col.r, sky_col.g, sky_col.b, 1.0)

	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for sb: Dictionary in sunbeam_specs:
		var orig: Vector3 = sb["origin"] as Vector3
		var dir_raw: Vector3 = sb["dir"] as Vector3
		if dir_raw.length_squared() <= 1e-8:
			continue
		var dir: Vector3 = dir_raw.normalized()
		var tang_raw: Vector3 = sb["tangent"] as Vector3
		var tang: Vector3 = tang_raw.normalized() if tang_raw.length_squared() > 1e-8 else Vector3.RIGHT
		var w: float = float(sb.get("width", 1.375)) * 0.45
		var shaft_len: float = 4.2
		var p_end: Vector3 = orig + dir * shaft_len
		var c_near := Color(sky_col.r, sky_col.g, sky_col.b, 0.14)
		var c_far := Color(sky_col.r, sky_col.g, sky_col.b, 0.0)
		var side_raw: Vector3 = dir.cross(tang)
		if side_raw.length_squared() <= 1e-8:
			side_raw = dir.cross(Vector3.UP if absf(dir.y) < 0.9 else Vector3.RIGHT)
		var side_v: Vector3 = (side_raw.normalized() if side_raw.length_squared() > 1e-8 else Vector3.FORWARD) * (w * 0.72)

		# Two crossed translucent light-beam planes
		for axis_v: Vector3 in [tang * w, side_v]:
			var a0: Vector3 = orig - axis_v
			var a1: Vector3 = orig + axis_v
			var b1: Vector3 = p_end + axis_v * 1.45
			var b0: Vector3 = p_end - axis_v * 1.45
			st.set_color(c_near)
			st.add_vertex(a0)
			st.set_color(c_near)
			st.add_vertex(a1)
			st.set_color(c_far)
			st.add_vertex(b1)
			st.set_color(c_near)
			st.add_vertex(a0)
			st.set_color(c_far)
			st.add_vertex(b1)
			st.set_color(c_far)
			st.add_vertex(b0)

	var mi := MeshInstance3D.new()
	mi.name = "VolumetricSunbeamQuads"
	mi.mesh = st.commit()
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.set_meta("is_sunbeam_shaft", true)
	container.add_child(mi)
	return container


static func _voxelgi_subdiv_from_int(subdiv_val: int) -> VoxelGI.Subdiv:
	if subdiv_val >= 256:
		return VoxelGI.SUBDIV_256
	if subdiv_val >= 128:
		return VoxelGI.SUBDIV_128
	return VoxelGI.SUBDIV_64


static func _interior_fog_density_for_mood(mood: String) -> float:
	match mood:
		"forge_ember_vault", "alchemy_sunbeam_moody":
			return 0.026
		"cellar_lantern_dim":
			return 0.024
		"crisp_daylight_parlor":
			return 0.018
		_:
			return 0.022


func _build_interior_voxel_gi(
	root: Node3D,
	W: float, H_ridge: float, D: float,
	quality_tier: String,
	peeper: Dictionary
) -> VoxelGI:
	var vgi := VoxelGI.new()
	vgi.name = "InteriorVoxelGI"
	var is_grand_hall: bool = maxf(W, D) > 16.0
	var subdiv_int: int = int(peeper.get("voxelgi_grand_hall_subdiv", 128)) if is_grand_hall else int(peeper.get("voxelgi_subdiv", 64))
	vgi.subdiv = _voxelgi_subdiv_from_int(subdiv_int)
	vgi.size = Vector3(W + 1.0, H_ridge + 1.0, D + 1.0)
	vgi.position = Vector3(0.0, H_ridge * 0.5, 0.0)
	var vgd := VoxelGIData.new()
	vgd.dynamic_range = float(peeper.get("voxelgi_dynamic_range", 2.5))
	vgd.propagation = float(peeper.get("voxelgi_propagation", 0.65))
	vgd.energy = float(peeper.get("voxelgi_energy", 1.15))
	vgd.bias = float(peeper.get("voxelgi_bias", 1.2))
	vgd.normal_bias = float(peeper.get("voxelgi_normal_bias", 0.6))
	vgd.interior = true
	vgi.data = vgd
	vgi.set_meta("quality_tier", quality_tier)
	vgi.set_meta("subdiv_resolution", subdiv_int)
	root.add_child(vgi)
	return vgi


func _build_interior_reflection_probe(
	root: Node3D,
	W: float, H_ridge: float, D: float,
	quality_tier: String
) -> ReflectionProbe:
	var probe := ReflectionProbe.new()
	probe.name = "InteriorReflectionProbe"
	probe.position = Vector3(0.0, H_ridge * 0.5, 0.0)
	probe.size = Vector3(W + 0.5, H_ridge + 0.5, D + 0.5)
	probe.box_projection = true
	probe.interior = true
	probe.update_mode = ReflectionProbe.UPDATE_ONCE
	probe.ambient_mode = ReflectionProbe.AMBIENT_DISABLED
	probe.intensity = 0.90
	probe.enable_shadows = quality_tier in ["High", "Ultra"]
	root.add_child(probe)
	return probe


func _build_interior_fog_volume(
	root: Node3D,
	W: float, H_ridge: float, D: float,
	mood: String,
	density_mul: float = 1.0
) -> FogVolume:
	var fv := FogVolume.new()
	fv.name = "InteriorFogVolume"
	fv.position = Vector3(0.0, H_ridge * 0.5, 0.0)
	fv.size = Vector3(W, H_ridge, D)
	fv.shape = RenderingServer.FOG_VOLUME_SHAPE_BOX
	var base_density: float = _interior_fog_density_for_mood(mood)
	var fm := FogMaterial.new()
	fm.density = clampf(base_density * density_mul, 0.008, 0.045)
	fm.albedo = Color(0.95, 0.88, 0.78, 1.0)
	fm.edge_fade = 0.25
	fv.material = fm
	fv.set_meta("base_fog_density", base_density)
	root.add_child(fv)
	return fv


## Teardown / Shadows-of-Doubt warm/cool practical interior lighting:
##   - Warm practical pools (2350..2850K) around hearths, forges, wall sconces & desk lanterns
##   - Cool/golden/moonlight sky spill from recessed windows responding dynamically to time-of-day
##   - STRICT unified shadow-caster cap: <= 2 active shadow-casting lights per room (RTX 4060 friendly!)
##   - Lightweight non-shadow fill pools for cozy architectural bounce in dark corners & lofts.
func _build_interior_lights(
	root: Node3D,
	light_specs: Array[Dictionary],
	mood: String,
	W: float, D: float, H_eave: float,
	hearth_pos: Vector3,
	quality_tier: String = "High",
	is_indoors: bool = true
) -> Array[Light3D]:
	var peeper: Dictionary = SeedWorldgenConfig.get_section("lighting_peeper")
	var perf: Dictionary = SeedWorldgenConfig.get_section("perf_guardrails")
	var res: Dictionary = _build_interior_lights_with_stats(
		root, light_specs, mood, W, D, H_eave, hearth_pos, quality_tier, is_indoors, peeper, perf
	)
	return res["lights"] as Array[Light3D]


func _build_interior_lights_with_stats(
	root: Node3D,
	light_specs: Array[Dictionary],
	mood: String,
	W: float, D: float, H_eave: float,
	hearth_pos: Vector3,
	quality_tier: String,
	is_indoors: bool,
	peeper: Dictionary,
	perf: Dictionary,
	culture_profile: Dictionary = {},
	arch_craft: Dictionary = {},
	tod_state: Dictionary = {}
) -> Dictionary:
	var lights_out: Array[Light3D] = []
	var shadow_spots: int = 0
	var shadow_hearths: int = 0
	var practical_sconce_count: int = 0
	var max_shadow_hearths: int = maxi(0, int(perf.get("indoor_max_shadow_hearths", 2)))
	var allow_indoor_shadows: bool = is_indoors and quality_tier != "Low"
	var max_total_shadows: int = mini(2, max_shadow_hearths) if allow_indoor_shadows else 0

	# Pre-count windows & hearths so the unified <= 2 shadow budget prioritizes 1 hearth + 1 hero window
	var n_spots: int = 0
	var n_hearths: int = 0
	for ls_cnt: Dictionary in light_specs:
		var lt: String = str(ls_cnt.get("type", ""))
		if lt == "window_spot" or lt == "oculus_spot":
			n_spots += 1
		elif lt == "hearth_fire" or lt == "forge_fire":
			n_hearths += 1
	var hearth_shadow_budget: int = 0
	var spot_shadow_budget: int = 0
	if max_total_shadows > 0:
		if n_hearths > 0 and n_spots > 0:
			hearth_shadow_budget = mini(1, max_total_shadows)
			spot_shadow_budget = maxi(0, max_total_shadows - hearth_shadow_budget)
		elif n_hearths > 0:
			hearth_shadow_budget = mini(max_shadow_hearths, max_total_shadows)
		else:
			spot_shadow_budget = max_total_shadows

	var sky_col: Color = _sky_glow_for_mood(mood, culture_profile)
	var tod_win_col: Color = tod_state.get("window_color", Color(0.88, 0.94, 1.0)) as Color
	var tod_win_mul: float = float(tod_state.get("window_energy_mul", 1.0))
	var tod_hearth_mul: float = float(tod_state.get("hearth_energy_mul", 1.0))
	var tod_sconce_mul: float = float(tod_state.get("sconce_energy_mul", 1.0))
	var tod_chand_mul: float = float(tod_state.get("chandelier_energy_mul", 1.0))

	var cult_light: Dictionary = culture_profile.get("lighting", {}) as Dictionary
	var sconce_energy_scale: float = float(cult_light.get("sconceEnergyScale", 1.0))
	var hearth_kelvin: float = float(arch_craft.get("hearthKelvin", cult_light.get("hearthKelvin", 2550.0)))
	var sconce_kelvin: float = float(arch_craft.get("sconceKelvin", cult_light.get("sconceKelvin", 2720.0)))

	var hearth_bias: float = float(peeper.get("hearth_shadow_bias", 0.02))
	var hearth_nbias: float = float(peeper.get("hearth_shadow_normal_bias", 0.45))
	var hearth_blur: float = float(peeper.get("hearth_shadow_blur", 0.65))
	var hearth_vol_fog: float = float(peeper.get("hearth_volumetric_fog_energy", 1.65))

	var spot_bias: float = float(peeper.get("window_spot_shadow_bias", 0.018))
	var spot_nbias: float = float(peeper.get("window_spot_shadow_normal_bias", 0.45))
	var spot_blur: float = float(peeper.get("window_spot_shadow_blur", 0.60))
	var spot_vol_fog: float = float(peeper.get("window_spot_volumetric_fog_energy", 2.6))

	var chand_base_energy: float = float(peeper.get("chandelier_fill_energy", 1.15))
	var chand_atten: float = maxf(1.85, float(peeper.get("chandelier_attenuation", 1.85)))
	var chand_range_scale: float = float(peeper.get("chandelier_range_scale", 0.62))

	for i: int in range(light_specs.size()):
		var ls: Dictionary = light_specs[i]
		var ltype: String = str(ls.get("type", ""))
		if ltype == "window_spot" or ltype == "oculus_spot":
			var spot := SpotLight3D.new()
			spot.name = "InteriorWindowSpot_%d" % i
			var lpos: Vector3 = ls["pos"] as Vector3
			var ltgt: Vector3 = ls["target"] as Vector3
			spot.position = lpos
			var dir_raw: Vector3 = ltgt - lpos
			var dir: Vector3 = dir_raw.normalized() if dir_raw.length_squared() > 1e-8 else Vector3.DOWN
			var up_v: Vector3 = Vector3.FORWARD if absf(dir.y) > 0.95 else Vector3.UP
			spot.basis = Basis.looking_at(dir, up_v)
			var base_spot_energy: float = 5.0 if mood == "crisp_daylight_parlor" else (4.1 if mood == "warm_hearth_cool_window" else 3.7)
			spot.light_color = Color(
				clampf(sky_col.r * tod_win_col.r * 1.08, 0.20, 1.0),
				clampf(sky_col.g * tod_win_col.g * 1.04, 0.24, 1.0),
				clampf(sky_col.b * tod_win_col.b * 1.02, 0.28, 1.0)
			)
			spot.light_energy = snappedf(base_spot_energy * tod_win_mul, 0.01)
			spot.spot_range = 12.0
			spot.spot_angle = 44.0 if ltype == "window_spot" else 52.0
			spot.spot_attenuation = 1.18
			spot.light_volumetric_fog_energy = spot_vol_fog * clampf(tod_win_mul, 0.35, 1.25)
			spot.light_bake_mode = Light3D.BAKE_DYNAMIC
			spot.shadow_enabled = allow_indoor_shadows and (shadow_spots < spot_shadow_budget)
			spot.shadow_bias = spot_bias
			spot.shadow_normal_bias = spot_nbias
			spot.shadow_blur = spot_blur
			spot.set_meta("light_role", "window_spot")
			spot.set_meta("base_energy", base_spot_energy)
			spot.set_meta("base_color", sky_col)
			spot.set_meta("base_vol_fog", spot_vol_fog)
			if spot.shadow_enabled:
				shadow_spots += 1
			root.add_child(spot)
			lights_out.append(spot)
		elif ltype == "hearth_fire" or ltype == "forge_fire":
			var omni := OmniLight3D.new()
			omni.name = "InteriorHearthLight_%d" % i
			omni.position = (ls["pos"] as Vector3) + Vector3(0.0, 0.25, 0.28)
			var base_h_col: Color = InteriorMaterialBindingScript.kelvin_to_rgb(2360.0 if ltype == "forge_fire" else hearth_kelvin)
			var base_h_energy: float = 6.8 if ltype == "forge_fire" else 5.8
			omni.light_color = base_h_col
			omni.light_energy = snappedf(base_h_energy * tod_hearth_mul, 0.01)
			omni.omni_range = 9.8
			omni.omni_attenuation = 1.42
			omni.light_volumetric_fog_energy = hearth_vol_fog
			omni.light_bake_mode = Light3D.BAKE_DYNAMIC
			omni.omni_shadow_mode = OmniLight3D.SHADOW_CUBE
			omni.shadow_bias = hearth_bias
			omni.shadow_normal_bias = hearth_nbias
			omni.shadow_blur = hearth_blur
			omni.shadow_opacity = 1.0
			omni.shadow_enabled = allow_indoor_shadows and (shadow_hearths < hearth_shadow_budget)
			omni.set_meta("light_role", "hearth_fire")
			omni.set_meta("kelvin", 2360.0 if ltype == "forge_fire" else hearth_kelvin)
			omni.set_meta("base_energy", base_h_energy)
			omni.set_meta("base_color", base_h_col)
			if omni.shadow_enabled:
				shadow_hearths += 1
			root.add_child(omni)
			lights_out.append(omni)

	# Localized non-shadow warm practical pools (wall sconces, desk lanterns, anvil ember bounce, loft lamps)
	# Gives Shadows-of-Doubt / Teardown cozy warm pockets in dark corners at zero shadow-map cost!
	var accent_pools: Array = arch_craft.get("accentPools", []) as Array
	for pi: int in range(mini(accent_pools.size(), 2)):
		var ap_raw: Variant = accent_pools[pi]
		if not (ap_raw is Dictionary):
			continue
		var ap: Dictionary = ap_raw as Dictionary
		var pr: Array = ap.get("posRatio", [0.25, 0.45, 0.15]) as Array
		var px: float = clampf(float(pr[0]) if pr.size() >= 1 else 0.25, -0.44, 0.44) * W
		var py: float = clampf((float(pr[1]) if pr.size() >= 2 else 0.45) * H_eave, 1.05, H_eave - 0.55)
		var pz: float = clampf(float(pr[2]) if pr.size() >= 3 else 0.15, -0.44, 0.44) * D
		var p_kelvin: float = clampf(float(ap.get("kelvin", sconce_kelvin)), 2350.0, 2900.0)
		var p_col: Color = InteriorMaterialBindingScript.kelvin_to_rgb(p_kelvin)
		var p_base_e: float = float(ap.get("energy", 1.65)) * sconce_energy_scale
		var p_range: float = clampf(float(ap.get("rangeM", 5.8)), 3.8, 7.8)
		var sconce := OmniLight3D.new()
		sconce.name = "InteriorPracticalPool_%s" % str(ap.get("id", "sconce_%d" % pi)).validate_node_name()
		sconce.position = Vector3(px, py, pz)
		sconce.light_color = p_col
		sconce.light_energy = snappedf(p_base_e * tod_sconce_mul, 0.01)
		sconce.omni_range = p_range
		sconce.omni_attenuation = 1.88
		sconce.light_volumetric_fog_energy = 0.65
		sconce.light_bake_mode = Light3D.BAKE_DYNAMIC
		sconce.shadow_enabled = false
		sconce.set_meta("light_role", "practical_sconce")
		sconce.set_meta("kelvin", p_kelvin)
		sconce.set_meta("base_energy", p_base_e)
		sconce.set_meta("base_color", p_col)
		root.add_child(sconce)
		lights_out.append(sconce)
		practical_sconce_count += 1

	# Warm overhead chandelier / central lantern fill (PEEPER P0.3 carved pools so corners stay moody!)
	var chand := OmniLight3D.new()
	chand.name = "InteriorChandelierWarm"
	chand.position = Vector3(0.0, H_eave - 0.95, 0.5)
	var chand_kelvin: float = 2520.0 if mood == "forge_ember_vault" else clampf(sconce_kelvin, 2550.0, 2850.0)
	var chand_col: Color = InteriorMaterialBindingScript.kelvin_to_rgb(chand_kelvin)
	var chand_base_e: float = chand_base_energy * (1.14 if mood == "crisp_daylight_parlor" else (0.88 if mood == "forge_ember_vault" else 1.0))
	chand.light_color = chand_col
	chand.light_energy = snappedf(clampf(chand_base_e * tod_chand_mul, 0.65, 1.48), 0.01)
	chand.omni_range = maxf(W, D) * chand_range_scale
	chand.omni_attenuation = chand_atten
	chand.light_bake_mode = Light3D.BAKE_DYNAMIC
	chand.shadow_enabled = false
	chand.set_meta("light_role", "chandelier")
	chand.set_meta("kelvin", chand_kelvin)
	chand.set_meta("base_energy", chand_base_e)
	chand.set_meta("base_color", chand_col)
	root.add_child(chand)
	lights_out.append(chand)
	return {
		"lights": lights_out,
		"shadow_hearth_count": shadow_hearths,
		"shadow_spot_count": shadow_spots,
		"total_shadow_lights": shadow_hearths + shadow_spots,
		"max_shadow_hearths": max_shadow_hearths,
		"practical_sconce_count": practical_sconce_count,
	}


## Dynamic < 0.1 ms time-of-day response for an active interior shell:
## shifts window shafts (noon crisp -> golden dusk -> cool blue moonlight),
## boosts cozy amber hearth/sconce contrast at night, and updates shader uniforms & FogVolume.
static func apply_time_of_day_to_shell(shell_root: Node3D, hour_f: float) -> Dictionary:
	if shell_root == null or not is_instance_valid(shell_root):
		return {"ok": false, "reason": "null_shell_root"}
	var tod: Dictionary = InteriorMaterialBindingScript.evaluate_time_of_day_lighting(hour_f)
	var win_col: Color = tod.get("window_color", Color(0.84, 0.93, 1.0)) as Color
	var win_mul: float = float(tod.get("window_energy_mul", 1.0))
	var glass_em: float = float(tod.get("window_glass_emission", 1.5))
	var hearth_mul: float = float(tod.get("hearth_energy_mul", 1.0))
	var sconce_mul: float = float(tod.get("sconce_energy_mul", 1.0))
	var chand_mul: float = float(tod.get("chandelier_energy_mul", 1.0))
	var warmth_mul: float = float(tod.get("hearth_warmth_mul", 1.0))
	var fog_mul: float = float(tod.get("fog_density_mul", 1.0))

	var lights_updated: int = 0
	var active_shadows: int = 0
	for ch: Node in shell_root.get_children():
		if ch is Light3D:
			var l: Light3D = ch as Light3D
			if l.shadow_enabled:
				active_shadows += 1
			var role: String = str(l.get_meta("light_role", ""))
			var base_e: float = float(l.get_meta("base_energy", l.light_energy))
			var base_c: Color = l.get_meta("base_color", l.light_color) as Color
			if role == "window_spot":
				l.light_energy = snappedf(base_e * win_mul, 0.01)
				l.light_color = Color(
					clampf(base_c.r * win_col.r * 1.08, 0.20, 1.0),
					clampf(base_c.g * win_col.g * 1.04, 0.24, 1.0),
					clampf(base_c.b * win_col.b * 1.02, 0.28, 1.0)
				)
				var base_vf: float = float(l.get_meta("base_vol_fog", 2.6))
				l.light_volumetric_fog_energy = base_vf * clampf(win_mul, 0.35, 1.25)
				lights_updated += 1
			elif role == "hearth_fire":
				l.light_energy = snappedf(base_e * hearth_mul, 0.01)
				lights_updated += 1
			elif role == "practical_sconce":
				l.light_energy = snappedf(base_e * sconce_mul, 0.01)
				lights_updated += 1
			elif role == "chandelier":
				l.light_energy = snappedf(clampf(base_e * chand_mul, 0.65, 1.48), 0.01)
				lights_updated += 1
		elif ch is FogVolume:
			var fv: FogVolume = ch as FogVolume
			if fv.material is FogMaterial:
				var base_d: float = float(fv.get_meta("base_fog_density", 0.022))
				(fv.material as FogMaterial).density = clampf(base_d * fog_mul, 0.008, 0.045)

	var shell_mi: MeshInstance3D = shell_root.get_node_or_null("InteriorShellMesh") as MeshInstance3D
	if shell_mi != null and shell_mi.material_override is ShaderMaterial:
		var smat: ShaderMaterial = shell_mi.material_override as ShaderMaterial
		var base_w: float = float(shell_mi.get_meta("base_hearth_warmth_strength", 0.26))
		smat.set_shader_parameter("hearth_warmth_strength", clampf(base_w * warmth_mul, 0.04, 0.48))
		smat.set_shader_parameter("window_bounce_tint", tod.get("window_bounce_color", Color(0.84, 0.92, 1.0)))
		smat.set_shader_parameter("window_bounce_strength", float(tod.get("window_bounce_strength", 0.14)))
		smat.set_shader_parameter("practical_emissive_scale", sconce_mul)

	var glass_mi: MeshInstance3D = shell_root.get_node_or_null("InteriorLeadedGlassMesh") as MeshInstance3D
	if glass_mi != null and glass_mi.material_override is ShaderMaterial:
		var gmat: ShaderMaterial = glass_mi.material_override as ShaderMaterial
		var base_sg: Color = glass_mi.get_meta("base_sky_glow", Color(0.82, 0.92, 1.0)) as Color
		gmat.set_shader_parameter("window_sky_glow", Color(
			clampf(base_sg.r * win_col.r * 1.12, 0.15, 1.0),
			clampf(base_sg.g * win_col.g * 1.06, 0.18, 1.0),
			clampf(base_sg.b * win_col.b * 1.04, 0.22, 1.0)
		))
		gmat.set_shader_parameter("window_glass_emission", glass_em)

	shell_root.set_meta("interior_time_of_day_h", fposmod(hour_f, 24.0))
	return {
		"ok": true,
		"hour": float(tod["hour"]),
		"label": str(tod["label"]),
		"lights_updated": lights_updated,
		"active_shadow_lights": active_shadows,
		"window_energy_mul": snappedf(win_mul, 0.001),
		"window_glass_emission": snappedf(glass_em, 0.001),
		"hearth_energy_mul": snappedf(hearth_mul, 0.001),
		"sconce_energy_mul": snappedf(sconce_mul, 0.001),
		"fog_density_mul": snappedf(fog_mul, 0.001),
		"ambient_scale_mul": snappedf(float(tod.get("ambient_scale_mul", 1.0)), 0.001),
	}


## Emits a standard `RoomKit PartGraph` matching `rust/seed_core/src/room_kit.rs` exact schema.
func _build_room_kit_part_graph(
	plan: Dictionary,
	perimeter: Array[Vector2],
	W: float, D: float, H_eave: float,
	built_openings: Array[Dictionary],
	stair_links: Array[Dictionary],
	pit_info: Dictionary,
	mez_info: Dictionary
) -> Dictionary:
	var floor_slabs: Array[Dictionary] = [
		{"floor_id": 0, "elevation_m": 0.0, "ceiling_m": H_eave, "thickness_m": 0.25},
	]
	var rooms: Array[Dictionary] = []

	var main_verts: Array[Dictionary] = []
	for pv: Vector2 in perimeter:
		main_verts.append({"x": pv.x, "z": pv.y})
	rooms.append({
		"room_id": "main_room",
		"floor_id": 0,
		"kind": str(plan.get("archetypeId", plan.get("topologyId", "main_room"))),
		"vertices": main_verts,
		"work_surfaces": [],
	})

	if not pit_info.is_empty():
		var py: float = float(pit_info.get("pit_floor_y", -0.5625))
		floor_slabs.append({"floor_id": -1, "elevation_m": py, "ceiling_m": H_eave - py, "thickness_m": 0.25})
		var px0: float = float(pit_info["pit_x0"])
		var px1: float = float(pit_info["pit_x1"])
		var pz0: float = float(pit_info["pit_z0"])
		var pz1: float = float(pit_info["pit_z1"])
		rooms.append({
			"room_id": "sunken_hearth_pit",
			"floor_id": -1,
			"kind": "sunken_pit",
			"vertices": [
				{"x": px0, "z": pz0}, {"x": px1, "z": pz0},
				{"x": px1, "z": pz1}, {"x": px0, "z": pz1},
			],
			"work_surfaces": [],
		})

	if not mez_info.is_empty():
		var dy: float = float(mez_info.get("deck_y", 2.625))
		floor_slabs.append({"floor_id": 1, "elevation_m": dy, "ceiling_m": maxf(2.0, H_eave - dy), "thickness_m": 0.25})
		var dx0: float = float(mez_info["deck_x0"])
		var dx1: float = float(mez_info["deck_x1"])
		var dz0: float = float(mez_info["deck_z0"])
		var dz1: float = float(mez_info["deck_z1"])
		rooms.append({
			"room_id": "upper_loft_gallery",
			"floor_id": 1,
			"kind": "loft_mezzanine",
			"vertices": [
				{"x": dx0, "z": dz0}, {"x": dx1, "z": dz0},
				{"x": dx1, "z": dz1}, {"x": dx0, "z": dz1},
			],
			"work_surfaces": [],
		})

	var openings_clean: Array[Dictionary] = []
	for bo: Dictionary in built_openings:
		if str(bo.get("kind", "")) == "Door" or str(bo.get("kind", "")) == "Window":
			openings_clean.append(bo)

	return {
		"floors": {"Measured": floor_slabs},
		"rooms": rooms,
		"openings": openings_clean,
		"stairs": stair_links,
		"obstacles": [],
	}
