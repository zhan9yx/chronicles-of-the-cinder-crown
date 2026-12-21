class_name SluiceGate
extends AnimatableBody3D

## Architectural sculpted coursed-masonry sluice archway + iron-banded timber
## portcullis gate + overhead gear-winch frame integrated cleanly into the canal
## headwall. Replaces the bare flat brown BoxMesh slab with real catalog hydraulic
## sluice/lock `.glb`s (`c7_dw_clockwork_sluice_floodgate`, `c11_trp_dual_level_sluice_lock`,
## `c10_rdw_field_diversion_sluice`) + `capital_cobble_relief.gdshader` masonry ArrayMesh.
##
## Strictly zero BoxMesh primitives; preserves Jolt AnimatableBody3D collision and
## `SluiceGate/GateMesh` node path compatibility.

const CAPITAL_COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"

const CATALOG_SLUICE_CANDIDATES: Array[String] = [
	"c7_dw_clockwork_sluice_floodgate",
	"c11_trp_dual_level_sluice_lock",
	"c10_rdw_field_diversion_sluice",
]

@export var closed_local_y: float = 6.52
@export var open_local_y: float = 7.45
@export var gate_width_m: float = 1.56
@export var gate_height_m: float = 1.18
@export var gate_thickness_m: float = 0.28
@export var auto_build_archway: bool = true

var _gate_open: bool = true
var _gate_mesh_node: Node3D = null
var _archway_frame: Node3D = null
var _winch_wheel_node: Node3D = null
var _catalog_accent_id: String = ""
var _owns_archway: bool = false


func _ready() -> void:
	sync_to_physics = true
	_ensure_collider()
	_build_moving_portcullis_visual()
	if auto_build_archway and get_parent() is Node3D:
		attach_archway_to_parent(get_parent() as Node3D, null)


func _exit_tree() -> void:
	cleanup()


func cleanup() -> void:
	if _owns_archway and _archway_frame != null and is_instance_valid(_archway_frame):
		if _archway_frame.get_parent() != null:
			_archway_frame.get_parent().remove_child(_archway_frame)
		_archway_frame.free()
	_archway_frame = null
	_winch_wheel_node = null
	_owns_archway = false


func _physics_process(_delta: float) -> void:
	_sync_winch_wheel_rotation()


func set_gate_open(is_open: bool, immediate: bool = false) -> void:
	_gate_open = is_open
	if immediate:
		var target_y: float = open_local_y if _gate_open else closed_local_y
		var was_sync: bool = sync_to_physics
		sync_to_physics = false
		position = Vector3(position.x, target_y, position.z)
		if is_inside_tree() and get_rid().is_valid():
			PhysicsServer3D.body_set_state(get_rid(), PhysicsServer3D.BODY_STATE_TRANSFORM, global_transform)
		sync_to_physics = was_sync
		_sync_winch_wheel_rotation()


func is_gate_open() -> bool:
	return _gate_open


func get_open_fraction() -> float:
	var travel: float = maxf(absf(open_local_y - closed_local_y), 0.05)
	return clampf((position.y - closed_local_y) / travel, 0.0, 1.0)


func _sync_winch_wheel_rotation() -> void:
	if _winch_wheel_node != null and is_instance_valid(_winch_wheel_node):
		_winch_wheel_node.rotation.z = get_open_fraction() * TAU * 1.5


func attach_archway_to_parent(parent_node: Node3D, hydrator: SeedAssetHydrator = null) -> Dictionary:
	if parent_node == null:
		return {"ok": false, "reason": "null_parent"}
	if _archway_frame != null and is_instance_valid(_archway_frame):
		if _archway_frame.get_parent() != null:
			_archway_frame.get_parent().remove_child(_archway_frame)
		_archway_frame.free()

	var anchor_pos := Vector3(position.x, closed_local_y, position.z)
	var built: Dictionary = build_archway_assembly(anchor_pos, gate_width_m, gate_height_m, gate_thickness_m, hydrator)
	_archway_frame = built["root"] as Node3D
	_winch_wheel_node = built.get("winch_wheel", null) as Node3D
	_catalog_accent_id = str(built.get("catalog_entry_id", ""))
	parent_node.add_child(_archway_frame)
	_owns_archway = true
	_sync_winch_wheel_rotation()
	return {
		"ok": true,
		"catalog_entry_id": _catalog_accent_id,
		"box_mesh_count": count_box_meshes(self) + count_box_meshes(_archway_frame),
	}


func get_visual_diagnostics() -> Dictionary:
	var boxes: int = count_box_meshes(self)
	if _archway_frame != null and is_instance_valid(_archway_frame):
		boxes += count_box_meshes(_archway_frame)
	return {
		"ok": true,
		"catalog_entry_id": _catalog_accent_id,
		"has_portcullis_mesh": _gate_mesh_node != null and is_instance_valid(_gate_mesh_node),
		"has_archway_frame": _archway_frame != null and is_instance_valid(_archway_frame),
		"has_winch_wheel": _winch_wheel_node != null and is_instance_valid(_winch_wheel_node),
		"open_fraction": get_open_fraction(),
		"box_mesh_count": boxes,
	}


## Upgrade an existing scene `SluiceGate` AnimatableBody3D in-place (for scenes like
## `seed_world_main.tscn` that mounted a bare BoxMesh `GateMesh`), replacing the ugly
## flat slab with our sculpted iron-banded timber portcullis + coursed-masonry archway
## + overhead gear-winch frame while preserving its Jolt collider and alignment path!
static func upgrade_existing_sluice_node(
	sluice_node: Node3D,
	parent_node: Node3D,
	hydrator: SeedAssetHydrator = null,
	closed_y: float = 6.52,
	width_m: float = 1.56,
	height_m: float = 1.18,
	thick_m: float = 0.28
) -> Dictionary:
	if sluice_node == null:
		return {"ok": false, "reason": "null_sluice_node"}

	# Purge any legacy BoxMesh on `GateMesh` while keeping a Node3D named `GateMesh`
	var existing_gate: Node = sluice_node.get_node_or_null("GateMesh")
	if existing_gate is MeshInstance3D:
		var gm: MeshInstance3D = existing_gate as MeshInstance3D
		gm.mesh = build_portcullis_gate_mesh(width_m, height_m, thick_m)
		gm.material_override = _make_vertex_color_material(0.74, 0.18)
		gm.set_surface_override_material(0, null)
	else:
		if existing_gate != null:
			sluice_node.remove_child(existing_gate)
			existing_gate.free()
		var gm_new := MeshInstance3D.new()
		gm_new.name = "GateMesh"
		gm_new.mesh = build_portcullis_gate_mesh(width_m, height_m, thick_m)
		gm_new.material_override = _make_vertex_color_material(0.74, 0.18)
		sluice_node.add_child(gm_new)

	# Attach sculpted iron hardware overlay to GateMesh if not already added
	var gate_holder: Node = sluice_node.get_node_or_null("GateMesh")
	if gate_holder != null and gate_holder.get_node_or_null("PortcullisIronBands") == null:
		var iron_mi := MeshInstance3D.new()
		iron_mi.name = "PortcullisIronBands"
		iron_mi.mesh = build_portcullis_iron_mesh(width_m, height_m, thick_m)
		iron_mi.material_override = _make_vertex_color_material(0.36, 0.82)
		gate_holder.add_child(iron_mi)

	# Mount static coursed-masonry sluice archway + gear-winch frame on parent_node
	var host: Node3D = parent_node if parent_node != null else (sluice_node.get_parent() as Node3D)
	var catalog_id: String = ""
	var archway_root: Node3D = null
	if host != null:
		var old_arch: Node = host.get_node_or_null("SluiceArchwayFrame")
		if old_arch != null:
			host.remove_child(old_arch)
			old_arch.free()
		var anchor_pos := Vector3(sluice_node.position.x, closed_y, sluice_node.position.z)
		var built: Dictionary = build_archway_assembly(anchor_pos, width_m, height_m, thick_m, hydrator)
		archway_root = built["root"] as Node3D
		catalog_id = str(built.get("catalog_entry_id", ""))
		host.add_child(archway_root)

	return {
		"ok": true,
		"catalog_entry_id": catalog_id,
		"archway_node": archway_root,
		"box_mesh_count": count_box_meshes(sluice_node) + (count_box_meshes(archway_root) if archway_root != null else 0),
	}


func _ensure_collider() -> void:
	for child: Node in get_children():
		if child is CollisionShape3D:
			return
	var col := CollisionShape3D.new()
	col.name = "GateCollider"
	var shape := BoxShape3D.new()
	shape.size = Vector3(gate_thickness_m, gate_height_m, gate_width_m)
	col.shape = shape
	add_child(col)


func _build_moving_portcullis_visual() -> void:
	var existing: Node = get_node_or_null("GateMesh")
	if existing is MeshInstance3D:
		var gm: MeshInstance3D = existing as MeshInstance3D
		gm.mesh = build_portcullis_gate_mesh(gate_width_m, gate_height_m, gate_thickness_m)
		gm.material_override = _make_vertex_color_material(0.74, 0.18)
		_gate_mesh_node = gm
	else:
		if existing != null:
			remove_child(existing)
			existing.free()
		var gm := MeshInstance3D.new()
		gm.name = "GateMesh"
		gm.mesh = build_portcullis_gate_mesh(gate_width_m, gate_height_m, gate_thickness_m)
		gm.material_override = _make_vertex_color_material(0.74, 0.18)
		add_child(gm)
		_gate_mesh_node = gm

	if _gate_mesh_node.get_node_or_null("PortcullisIronBands") == null:
		var iron_mi := MeshInstance3D.new()
		iron_mi.name = "PortcullisIronBands"
		iron_mi.mesh = build_portcullis_iron_mesh(gate_width_m, gate_height_m, gate_thickness_m)
		iron_mi.material_override = _make_vertex_color_material(0.36, 0.82)
		_gate_mesh_node.add_child(iron_mi)


static func build_portcullis_gate_mesh(width_m: float, height_m: float, thick_m: float) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var oak_a := Color(0.39, 0.25, 0.14, 1.0)
	var oak_b := Color(0.34, 0.22, 0.12, 1.0)
	var oak_frame := Color(0.28, 0.18, 0.10, 1.0)

	# 7 chamfered vertical timber planks spanning gate width along Z
	var plank_count: int = 7
	var inner_w: float = width_m - 0.16
	var plank_w: float = inner_w / float(plank_count)
	for i: int in range(plank_count):
		var zc: float = -inner_w * 0.5 + (float(i) + 0.5) * plank_w
		var pcol: Color = oak_a if i % 2 == 0 else oak_b
		_append_chamfered_box(st, Vector3(0.0, 0.0, zc), Vector3(thick_m * 0.72, height_m - 0.10, plank_w * 0.90), 0.014, pcol, Vector2.ZERO)

	# Heavy oak perimeter stiles, top header beam, and bottom water-seal sill
	for z_sgn: float in [-1.0, 1.0]:
		_append_chamfered_box(st, Vector3(0.0, 0.0, z_sgn * (width_m * 0.5 - 0.07)), Vector3(thick_m, height_m, 0.14), 0.016, oak_frame, Vector2.ZERO)
	_append_chamfered_box(st, Vector3(0.0, height_m * 0.5 - 0.08, 0.0), Vector3(thick_m * 1.04, 0.16, width_m), 0.018, oak_frame, Vector2.ZERO)
	_append_chamfered_box(st, Vector3(0.0, -height_m * 0.5 + 0.08, 0.0), Vector3(thick_m * 1.06, 0.16, width_m), 0.020, oak_frame.darkened(0.14), Vector2.ZERO)

	# Diagonal timber cross-braces on downstream (+X) face
	_append_beam_between(st, Vector3(thick_m * 0.32, -height_m * 0.36, -width_m * 0.38), Vector3(thick_m * 0.32, height_m * 0.36, width_m * 0.38), 0.07, 0.09, oak_frame.lightened(0.05))
	_append_beam_between(st, Vector3(thick_m * 0.32, height_m * 0.36, -width_m * 0.38), Vector3(thick_m * 0.32, -height_m * 0.36, width_m * 0.38), 0.07, 0.09, oak_frame.lightened(0.05))

	st.generate_normals()
	return st.commit()


static func build_portcullis_iron_mesh(width_m: float, height_m: float, thick_m: float) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var iron_dark := Color(0.19, 0.21, 0.24, 1.0)
	var iron_rivet := Color(0.32, 0.34, 0.37, 1.0)
	var bronze_seal := Color(0.56, 0.42, 0.22, 1.0)

	# 3 wrought-iron horizontal reinforcement bands wrapping both faces
	for y_frac: float in [-0.34, 0.0, 0.34]:
		var yc: float = height_m * y_frac
		_append_chamfered_box(st, Vector3(0.0, yc, 0.0), Vector3(thick_m + 0.05, 0.09, width_m + 0.02), 0.01, iron_dark, Vector2.ZERO)
		# Iron rivet studs along the band
		for r_i: int in range(-3, 4):
			var rz: float = float(r_i) * (width_m * 0.13)
			for x_sgn: float in [-1.0, 1.0]:
				_append_chamfered_box(st, Vector3(x_sgn * (thick_m * 0.5 + 0.032), yc, rz), Vector3(0.028, 0.036, 0.036), 0.008, iron_rivet, Vector2.ZERO)

	# Bronze lower sill water-seal shoe
	_append_chamfered_box(st, Vector3(0.0, -height_m * 0.5 - 0.015, 0.0), Vector3(thick_m * 0.85, 0.045, width_m * 0.96), 0.008, bronze_seal, Vector2.ZERO)

	# Dual vertical toothed rack-gear lift stems rising to engage the overhead winch pinions
	for z_sgn: float in [-1.0, 1.0]:
		var zc: float = z_sgn * (width_m * 0.34)
		_append_chamfered_box(st, Vector3(0.0, height_m * 0.5 + 0.72, zc), Vector3(0.075, 1.48, 0.075), 0.01, iron_dark, Vector2.ZERO)
		# Rack gear teeth along stem
		for t_i: int in range(10):
			var ty: float = height_m * 0.5 + 0.14 + float(t_i) * 0.12
			_append_chamfered_box(st, Vector3(0.048, ty, zc), Vector3(0.045, 0.045, 0.068), 0.006, iron_rivet, Vector2.ZERO)

	st.generate_normals()
	return st.commit()


static func build_archway_assembly(
	anchor_local_pos: Vector3,
	width_m: float,
	height_m: float,
	thick_m: float,
	hydrator: SeedAssetHydrator = null
) -> Dictionary:
	var root_node := Node3D.new()
	root_node.name = "SluiceArchwayFrame"
	root_node.position = anchor_local_pos

	# 1. Coursed-masonry sluice archway (twin grooved cheek piers, voussoir arch ring,
	#    carved keystone, stepped cornice cap & canal wall wing buttresses) using capital_cobble_relief!
	var stone_st := SurfaceTool.new()
	stone_st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var stone_main := Color(0.47, 0.45, 0.41, 1.0)
	var stone_trim := Color(0.55, 0.52, 0.47, 1.0)
	var stone_wet := Color(0.36, 0.37, 0.35, 1.0)

	var clear_half_z: float = width_m * 0.5 + 0.06
	var pier_w_z: float = 0.78
	var pier_depth_x: float = 1.18
	var pier_h: float = height_m + 1.42
	var pier_bottom_y: float = -height_m * 0.5 - 0.42
	var pier_mid_y: float = pier_bottom_y + pier_h * 0.5

	for side: float in [-1.0, 1.0]:
		var pz: float = side * (clear_half_z + pier_w_z * 0.5)
		# Pier stepped base plinth
		_append_chamfered_box(stone_st, Vector3(0.0, pier_bottom_y + 0.24, pz), Vector3(pier_depth_x + 0.26, 0.48, pier_w_z + 0.22), 0.04, stone_wet, Vector2(8.0, 0.50))
		# Main slotted pier shaft (upstream and downstream jamb cheeks leaving vertical gate slot)
		var slot_half_x: float = thick_m * 0.5 + 0.05
		var cheek_x: float = (pier_depth_x - slot_half_x * 2.0) * 0.5
		for x_sgn: float in [-1.0, 1.0]:
			var xc: float = x_sgn * (slot_half_x + cheek_x * 0.5)
			_append_chamfered_box(stone_st, Vector3(xc, pier_mid_y, pz), Vector3(cheek_x, pier_h, pier_w_z), 0.03, stone_main, Vector2(8.0, 0.50))
		# Outer backing pier closing the slide groove
		_append_chamfered_box(stone_st, Vector3(0.0, pier_mid_y, pz + side * (pier_w_z * 0.26)), Vector3(pier_depth_x, pier_h, pier_w_z * 0.52), 0.03, stone_main.darkened(0.05), Vector2(8.0, 0.50))
		# Stepped stone impost & cap cornice
		_append_chamfered_box(stone_st, Vector3(0.0, pier_bottom_y + pier_h + 0.14, pz), Vector3(pier_depth_x + 0.24, 0.28, pier_w_z + 0.20), 0.04, stone_trim, Vector2(9.0, 0.50))

	# Sculpted segmented stone voussoir arch & raised carved keystone bridging the piers
	var arch_spring_y: float = pier_bottom_y + pier_h - 0.18
	var arch_radius: float = clear_half_z + 0.20
	var voussoir_count: int = 9
	for v_i: int in range(voussoir_count):
		var t0: float = float(v_i) / float(voussoir_count)
		var t1: float = float(v_i + 1) / float(voussoir_count)
		var ang: float = lerpf(0.18, PI - 0.18, (t0 + t1) * 0.5)
		var is_keystone: bool = (v_i == voussoir_count / 2)
		var v_r: float = arch_radius + (0.14 if is_keystone else 0.08)
		var v_pos := Vector3(0.0, arch_spring_y + sin(ang) * v_r * 0.55, cos(ang) * arch_radius)
		var v_basis := Basis(Vector3.RIGHT, ang - PI * 0.5)
		var v_size := Vector3(pier_depth_x * (1.08 if is_keystone else 0.94), 0.44 if is_keystone else 0.34, 0.36 if is_keystone else 0.30)
		var v_col: Color = stone_trim.lightened(0.06) if is_keystone else (stone_trim if v_i % 2 == 0 else stone_main)
		_append_oriented_chamfered_box(stone_st, Transform3D(v_basis, v_pos), v_size, 0.03, v_col, Vector2(9.0, 0.50))

	# Continuous stone lintel deck & parapet coping crowning the archway
	var lintel_y: float = arch_spring_y + arch_radius * 0.62 + 0.24
	var total_span_z: float = (clear_half_z + pier_w_z) * 2.0 + 0.36
	_append_chamfered_box(stone_st, Vector3(0.0, lintel_y, 0.0), Vector3(pier_depth_x + 0.22, 0.30, total_span_z), 0.04, stone_trim, Vector2(9.0, 0.50))

	# Stone sill threshold across the canal floor under the gate
	_append_chamfered_box(stone_st, Vector3(0.0, pier_bottom_y + 0.16, 0.0), Vector3(pier_depth_x + 0.40, 0.34, clear_half_z * 2.0), 0.03, stone_wet, Vector2(8.0, 0.50))

	stone_st.generate_normals()
	var arch_mi := MeshInstance3D.new()
	arch_mi.name = "MasonrySluiceArchway"
	arch_mi.mesh = stone_st.commit()
	arch_mi.material_override = _make_masonry_material()
	root_node.add_child(arch_mi)

	# 2. Overhead timber gantry & cast-iron gear-winch frame mounted cleanly atop the arch
	var timber_st := SurfaceTool.new()
	timber_st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var iron_st := SurfaceTool.new()
	iron_st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var oak_col := Color(0.36, 0.23, 0.13, 1.0)
	var iron_col := Color(0.20, 0.22, 0.25, 1.0)
	var brass_col := Color(0.68, 0.53, 0.24, 1.0)

	var gantry_base_y: float = lintel_y + 0.15
	var gantry_top_y: float = gantry_base_y + 1.15
	var post_z: float = clear_half_z + 0.36

	for side: float in [-1.0, 1.0]:
		# Timber gantry upright posts & knee braces
		_append_chamfered_box(timber_st, Vector3(0.0, gantry_base_y + 0.58, side * post_z), Vector3(0.24, 1.16, 0.24), 0.02, oak_col, Vector2.ZERO)
		_append_beam_between(timber_st, Vector3(0.0, gantry_base_y + 0.62, side * post_z), Vector3(0.0, gantry_top_y, side * (post_z - 0.42)), 0.14, 0.14, oak_col.darkened(0.08))
		# Cast-iron bearing blocks on gantry posts
		_append_chamfered_box(iron_st, Vector3(0.0, gantry_base_y + 0.72, side * post_z), Vector3(0.32, 0.22, 0.28), 0.02, iron_col, Vector2.ZERO)

	# Overhead timber crown crossbeam + pitched rain-cap roof over the gears
	_append_chamfered_box(timber_st, Vector3(0.0, gantry_top_y + 0.10, 0.0), Vector3(0.32, 0.22, post_z * 2.0 + 0.52), 0.02, oak_col, Vector2.ZERO)
	for slope_sgn: float in [-1.0, 1.0]:
		var roof_xf := Transform3D(Basis(Vector3.BACK, slope_sgn * 0.38), Vector3(slope_sgn * 0.30, gantry_top_y + 0.32, 0.0))
		_append_oriented_chamfered_box(timber_st, roof_xf, Vector3(0.68, 0.08, post_z * 2.0 + 0.76), 0.012, oak_col.darkened(0.16), Vector2.ZERO)

	# Horizontal cast-iron windlass axle + twin pinion gears engaging the portcullis rack stems
	var axle_y: float = gantry_base_y + 0.72
	_append_octagonal_prism_z(iron_st, Vector3(0.0, axle_y, 0.0), 0.065, post_z * 2.0 + 0.56, iron_col)
	for z_sgn: float in [-1.0, 1.0]:
		var gear_z: float = z_sgn * (width_m * 0.34)
		_append_octagonal_prism_z(iron_st, Vector3(0.0, axle_y, gear_z), 0.19, 0.14, iron_col.lightened(0.06))
		_append_octagonal_prism_z(iron_st, Vector3(0.0, axle_y, gear_z), 0.10, 0.20, brass_col)

	timber_st.generate_normals()
	var gantry_mi := MeshInstance3D.new()
	gantry_mi.name = "OverheadWinchTimberGantry"
	gantry_mi.mesh = timber_st.commit()
	gantry_mi.material_override = _make_vertex_color_material(0.80, 0.05)
	root_node.add_child(gantry_mi)

	iron_st.generate_normals()
	var gear_mi := MeshInstance3D.new()
	gear_mi.name = "OverheadWinchGearMechanism"
	gear_mi.mesh = iron_st.commit()
	gear_mi.material_override = _make_vertex_color_material(0.36, 0.82)
	root_node.add_child(gear_mi)

	# 3. Rotating spoked iron winch handwheel on the south (+Z) pier flank
	var wheel_node := Node3D.new()
	wheel_node.name = "WinchHandwheelPivot"
	wheel_node.position = Vector3(0.0, axle_y, post_z + 0.24)
	var wheel_mi := MeshInstance3D.new()
	wheel_mi.name = "WinchHandwheelMesh"
	wheel_mi.mesh = _build_spoked_winch_wheel_mesh(0.46)
	wheel_mi.material_override = _make_vertex_color_material(0.38, 0.80)
	wheel_node.add_child(wheel_mi)
	root_node.add_child(wheel_node)

	# 4. Hydrate real catalog sluice/clockwork accent if available on disk (zero fallback!)
	var chosen_id: String = _pick_available_catalog_sluice_id()
	if not chosen_id.is_empty():
		var eff_h: SeedAssetHydrator = hydrator if hydrator != null else SeedAssetHydrator.new()
		var accent_pos := Vector3(-0.35, lintel_y + 0.16, -(clear_half_z + pier_w_z * 0.5))
		var accent_scale: float = 0.68 if chosen_id == "c7_dw_clockwork_sluice_floodgate" else 0.72
		var accent_xf := Transform3D(Basis.IDENTITY.scaled(Vector3(accent_scale, accent_scale, accent_scale)), accent_pos)
		var hres: Dictionary = eff_h.hydrate_asset(
			chosen_id,
			root_node,
			accent_xf,
			{
				"node_name": "CatalogSluiceMechanism_%s" % chosen_id,
				"collision": false,
			}
		)
		if str(hres.get("hydrated_from", "fallback")) == "fallback":
			var bad_node: Node = hres.get("node", null) as Node
			if bad_node != null and is_instance_valid(bad_node):
				if bad_node.get_parent() != null:
					bad_node.get_parent().remove_child(bad_node)
				bad_node.free()
			chosen_id = ""

	return {
		"root": root_node,
		"winch_wheel": wheel_node,
		"catalog_entry_id": chosen_id,
	}


static func _pick_available_catalog_sluice_id() -> String:
	for cid: String in CATALOG_SLUICE_CANDIDATES:
		var res_p: String = "res://assets/catalog/%s.glb" % cid
		if FileAccess.file_exists(res_p) or FileAccess.file_exists(ProjectSettings.globalize_path(res_p)):
			return cid
	return ""


static func _build_spoked_winch_wheel_mesh(radius: float) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var iron_col := Color(0.22, 0.24, 0.27, 1.0)
	var brass_col := Color(0.68, 0.54, 0.25, 1.0)

	# Hub + outer octagonal ring + 6 radial spokes + crank handle
	_append_octagonal_prism_z(st, Vector3.ZERO, radius * 0.22, 0.12, brass_col)
	var segs: int = 12
	var r_in: float = radius - 0.055
	var r_out: float = radius
	var hz: float = 0.032
	for i: int in range(segs):
		var a0: float = float(i) * (TAU / float(segs))
		var a1: float = float((i + 1) % segs) * (TAU / float(segs))
		var fi0 := Vector3(cos(a0) * r_in, sin(a0) * r_in, hz)
		var fi1 := Vector3(cos(a1) * r_in, sin(a1) * r_in, hz)
		var fo0 := Vector3(cos(a0) * r_out, sin(a0) * r_out, hz)
		var fo1 := Vector3(cos(a1) * r_out, sin(a1) * r_out, hz)
		var bi0 := Vector3(cos(a0) * r_in, sin(a0) * r_in, -hz)
		var bi1 := Vector3(cos(a1) * r_in, sin(a1) * r_in, -hz)
		var bo0 := Vector3(cos(a0) * r_out, sin(a0) * r_out, -hz)
		var bo1 := Vector3(cos(a1) * r_out, sin(a1) * r_out, -hz)
		_emit_quad(st, fi0, fo0, fo1, fi1, iron_col, Vector2.ZERO)
		_emit_quad(st, bo0, bi0, bi1, bo1, iron_col.darkened(0.15), Vector2.ZERO)
		_emit_quad(st, fo0, bo0, bo1, fo1, iron_col.darkened(0.10), Vector2.ZERO)
		_emit_quad(st, bi0, fi0, fi1, bi1, iron_col.darkened(0.18), Vector2.ZERO)

	for s_i: int in range(6):
		var ang: float = float(s_i) * (TAU / 6.0)
		var p1 := Vector3(cos(ang) * r_in, sin(ang) * r_in, 0.0)
		_append_beam_between(st, Vector3.ZERO, p1, 0.045, 0.045, iron_col)

	# Operator grip peg projecting outward in +Z
	_append_octagonal_prism_z(st, Vector3(radius * 0.85, 0.0, 0.14), 0.035, 0.22, brass_col)

	st.generate_normals()
	return st.commit()


static func _make_masonry_material() -> Material:
	if ResourceLoader.exists(CAPITAL_COBBLE_SHADER_PATH):
		var sh: Resource = ResourceLoader.load(CAPITAL_COBBLE_SHADER_PATH)
		if sh is Shader:
			var sm := ShaderMaterial.new()
			sm.shader = sh as Shader
			sm.set_shader_parameter("relief_strength", 1.18)
			sm.set_shader_parameter("mortar_depth", 0.74)
			sm.set_shader_parameter("moss_intensity", 0.90)
			return sm
	return _make_vertex_color_material(0.88, 0.0)


static func _make_vertex_color_material(rough: float, metal: float) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.roughness = rough
	m.metallic = metal
	return m


static func count_box_meshes(node: Node) -> int:
	if node == null:
		return 0
	var count: int = 0
	if node is MeshInstance3D and (node as MeshInstance3D).mesh is BoxMesh:
		count += 1
	for child: Node in node.get_children():
		count += count_box_meshes(child)
	return count


static func _append_chamfered_box(st: SurfaceTool, center: Vector3, size: Vector3, bevel: float, col: Color, uv_tag: Vector2) -> void:
	_append_oriented_chamfered_box(st, Transform3D(Basis.IDENTITY, center), size, bevel, col, uv_tag)


static func _append_oriented_chamfered_box(st: SurfaceTool, xform: Transform3D, size: Vector3, bevel: float, col: Color, uv_tag: Vector2) -> void:
	var h: Vector3 = size * 0.5
	var b: float = minf(bevel, minf(h.x, minf(h.y, h.z)) * 0.35)
	var p000: Vector3 = xform * Vector3(-h.x, -h.y, -h.z)
	var p001: Vector3 = xform * Vector3(-h.x, -h.y, h.z)
	var p010: Vector3 = xform * Vector3(-h.x + b, h.y, -h.z + b)
	var p011: Vector3 = xform * Vector3(-h.x + b, h.y, h.z - b)
	var p100: Vector3 = xform * Vector3(h.x, -h.y, -h.z)
	var p101: Vector3 = xform * Vector3(h.x, -h.y, h.z)
	var p110: Vector3 = xform * Vector3(h.x - b, h.y, -h.z + b)
	var p111: Vector3 = xform * Vector3(h.x - b, h.y, h.z - b)

	var side_c: Color = col.darkened(0.14)
	var dark_c: Color = col.darkened(0.24)
	_emit_quad(st, p011, p111, p110, p010, col, uv_tag)
	_emit_quad(st, p000, p100, p101, p001, dark_c, uv_tag)
	_emit_quad(st, p001, p101, p111, p011, side_c, uv_tag)
	_emit_quad(st, p100, p000, p010, p110, dark_c, uv_tag)
	_emit_quad(st, p101, p100, p110, p111, side_c.darkened(0.05), uv_tag)
	_emit_quad(st, p000, p001, p011, p010, dark_c, uv_tag)


static func _append_beam_between(st: SurfaceTool, p0: Vector3, p1: Vector3, w_u: float, w_v: float, col: Color) -> void:
	var delta: Vector3 = p1 - p0
	var length: float = delta.length()
	if length < 1e-4:
		return
	var y_ax: Vector3 = delta / length
	var ref: Vector3 = Vector3.RIGHT if absf(y_ax.x) < 0.85 else Vector3.BACK
	var x_ax: Vector3 = y_ax.cross(ref).normalized()
	var z_ax: Vector3 = x_ax.cross(y_ax).normalized()
	var xf := Transform3D(Basis(x_ax, y_ax, z_ax), (p0 + p1) * 0.5)
	_append_oriented_chamfered_box(st, xf, Vector3(w_u, length, w_v), 0.01, col, Vector2.ZERO)


static func _append_octagonal_prism_z(st: SurfaceTool, center: Vector3, radius: float, length_z: float, col: Color) -> void:
	var sides: int = 8
	var hz: float = length_z * 0.5
	var c_front := center + Vector3(0.0, 0.0, hz)
	var c_back := center + Vector3(0.0, 0.0, -hz)
	var side_c: Color = col.darkened(0.10)
	for i: int in range(sides):
		var a0: float = float(i) * (TAU / float(sides))
		var a1: float = float((i + 1) % sides) * (TAU / float(sides))
		var r0 := Vector3(cos(a0) * radius, sin(a0) * radius, 0.0)
		var r1 := Vector3(cos(a1) * radius, sin(a1) * radius, 0.0)
		var f0: Vector3 = c_front + r0
		var f1: Vector3 = c_front + r1
		var b0: Vector3 = c_back + r0
		var b1: Vector3 = c_back + r1
		_emit_quad(st, f0, f1, b1, b0, side_c, Vector2.ZERO)
		_emit_tri(st, c_front, f1, f0, col, Vector2.ZERO)
		_emit_tri(st, c_back, b0, b1, col.darkened(0.16), Vector2.ZERO)


static func _emit_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color, uv_tag: Vector2) -> void:
	_emit_tri(st, a, c, b, col, uv_tag)
	_emit_tri(st, a, d, c, col, uv_tag)


static func _emit_tri(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, col: Color, uv_tag: Vector2) -> void:
	st.set_smooth_group(-1)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(a)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(b)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(c)
