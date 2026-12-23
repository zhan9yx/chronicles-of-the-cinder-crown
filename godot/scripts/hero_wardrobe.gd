class_name HeroWardrobe
extends Node3D

## Native consumer of the same centimetre grid used by HeroModel. Only the
## example scene enables the preview controls. Gameplay can mount this node
## anywhere, animate it, and attach equipment to its live socket markers.
const Fitter := preload("res://scripts/wearable_fitter.gd")
const POSES := ["neutral", "raise", "step", "stride"]

@export_dir var preview_directory := ""

var _rig: HeroRig
var _preview_path := ""
var _preview_slots: VBoxContainer
var _preview_status: Label


func _ready() -> void:
	if preview_directory.is_empty():
		return
	var args := OS.get_cmdline_user_args()
	if not args.is_empty():
		preview_directory = args[0]
	var controls: VBoxContainer = $Preview/Panel/Controls
	_preview_status = controls.get_node("Status")
	_preview_slots = controls.get_node("Garments")
	for outfit: String in ["lion", "ranger"]:
		_add_button(controls.get_node("Outfits"), "狮冠" if outfit == "lion" else "游侠",
			_preview_outfit.bind(outfit))
	var labels := ["站立", "抬臂", "迈步", "跨步"]
	for i in POSES.size():
		_add_button(controls.get_node("Poses"), labels[i], set_pose.bind(POSES[i]))
	_add_button(controls.get_node("Orbit"), "向左转", _turn.bind(-PI / 4.0))
	_add_button(controls.get_node("Orbit"), "向右转", _turn.bind(PI / 4.0))
	_preview_outfit("lion")


func _add_button(row: HBoxContainer, caption: String, action: Callable) -> void:
	var button := Button.new()
	button.text = caption
	button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	button.pressed.connect(action)
	row.add_child(button)


func _turn(angle: float) -> void:
	if _rig != null:
		_rig.rotate_y(angle)


func _preview_outfit(outfit: String) -> void:
	var path := preview_directory.path_join(outfit + ".json")
	var result := mount_bundle(path)
	if not result.ok:
		_preview_status.text = "%s\n%s" % [result.error, path]
		return
	_preview_path = path
	for old in _preview_slots.get_children():
		old.free()
	for garment: Dictionary in result.garments:
		var item := CheckBox.new()
		item.text = garment.get("name", garment.mountSlot)
		item.tooltip_text = garment.id
		item.button_pressed = true
		item.set_meta("garment_id", garment.id)
		item.toggled.connect(_preview_toggle.bind(item))
		_preview_slots.add_child(item)
	_preview_status.text = "%s   %d / %d" % [result.id, result.garments.size(), result.garments.size()]


func _preview_toggle(enabled: bool, item: CheckBox) -> void:
	var omitted := PackedStringArray()
	for check: CheckBox in _preview_slots.get_children():
		if not check.button_pressed:
			omitted.append(check.get_meta("garment_id"))
	var result := mount_bundle(_preview_path, omitted)
	if not result.ok:
		item.set_pressed_no_signal(not enabled)
		_preview_status.text = result.error
		return
	_preview_status.text = "%s   %d / %d" % [result.id, result.garments.size(), _preview_slots.get_child_count()]


## Refit from source cells when a garment is removed. Hiding its meshes alone
## would leave holes wherever it occluded the body or an inner garment.
func mount_bundle(path: String, omitted_ids := PackedStringArray()) -> Dictionary:
	var fit := Fitter.fit_hero_bundle(path, omitted_ids)
	if not fit.get("ok", false):
		return fit
	var next := HeroRig.new()
	var failure := next.stage(fit)
	if not failure.is_empty():
		next.free()
		return {"ok": false, "error": failure}
	next.apply_pose(_rig.active_pose if _rig != null else "neutral")
	if _rig != null:
		next.transform = _rig.transform
	unload_bundle()
	_rig = next
	add_child(next)
	return {
		"ok": true, "id": fit.id, "garments": fit.garments, "race_traits": fit.race_traits,
		"segment_count": fit.parts.size(), "socket_ids": next.sockets.keys(),
		"fit_matches_reference": fit.get("fit_matches_reference", false),
		"reference_applicable": fit.get("reference_applicable", omitted_ids.is_empty()),
		"pose_matches_reference": fit.pose_matches_reference,
		"pose_audits": fit.pose_audits, "drape": fit.drape,
		"cell_count": fit.cell_count, "occupancy_hash": fit.occupancy_hash,
	}


func unload_bundle() -> void:
	if _rig != null:
		_rig.free()
		_rig = null


func set_pose(pose_name: String) -> bool:
	if _rig == null or pose_name not in POSES:
		return false
	_rig.apply_pose(pose_name)
	return true


func socket_marker(socket_id: String) -> Marker3D:
	return _rig.sockets.get(socket_id) if _rig != null else null


class HeroRig extends Skeleton3D:
	var active_pose := ""
	var sockets := {}
	var _joints: Array[Vector3] = []
	var _anchors: Array[BoneAttachment3D] = []
	var _poses := {}
	var _panels: Array[Dictionary] = []
	var _material := StandardMaterial3D.new()


	func stage(fit: Dictionary) -> String:
		name = "HeroSkeleton"
		_material.vertex_color_use_as_albedo = true
		_material.roughness = 0.85
		var cage: Dictionary = fit.cage
		for bone: Dictionary in cage.bones:
			if bone.id.is_empty() or find_bone(bone.id) != -1:
				return "duplicate_or_missing_bone"
			add_bone(bone.id)
			_joints.append(_point(bone.position))
			var anchor := BoneAttachment3D.new()
			anchor.name = "Bone_" + bone.id.replace(".", "_")
			anchor.bone_name = bone.id
			add_child(anchor)
			_anchors.append(anchor)
		for i in get_bone_count():
			var parent_id: String = cage.bones[i].parent if cage.bones[i].parent != null else ""
			var local := _joints[i]
			if not parent_id.is_empty():
				var parent_index := find_bone(parent_id)
				if parent_index < 0 or parent_index == i:
					return "invalid_bone_parent"
				set_bone_parent(i, parent_index)
				local -= _joints[parent_index]
			set_bone_rest(i, Transform3D(Basis.IDENTITY, local))
		for socket: Dictionary in cage.sockets:
			var index := find_bone(socket.bone)
			if index < 0 or sockets.has(socket.id):
				return "invalid_hero_socket"
			var marker := Marker3D.new()
			marker.name = "Mount_" + socket.id.replace(".", "_")
			marker.position = _point(socket.position) - _joints[index]
			_anchors[index].add_child(marker)
			sockets[socket.id] = marker
		for pose_name: String in POSES:
			var matrices: Dictionary = fit.poses.get(pose_name, {})
			var globals: Array[Transform3D] = []
			for i in get_bone_count():
				var m: Array = matrices.get(get_bone_name(i), [])
				if m.size() != 16:
					return "missing_hero_pose_bone"
				# Column-major bind-to-world matrix multiplied by global rest.
				var basis_m := Basis(_point(m), _point(m, 4), _point(m, 8))
				var transform_m := Transform3D(basis_m, _point(m, 12))
				if not transform_m.is_finite() or not basis_m.is_equal_approx(basis_m.orthonormalized()) or basis_m.determinant() < 0.99:
					return "nonrigid_hero_pose"
				globals.append(transform_m.translated_local(_joints[i]))
			_poses[pose_name] = globals
		var visible_garments := {}
		for part: Dictionary in fit.parts:
			if not _mount_part(part, fit.drape):
				return "invalid_hero_part"
			visible_garments[part.garmentId] = true
		if not visible_garments.has(""):
			return "missing_body_geometry"
		for garment: Dictionary in fit.garments:
			if not visible_garments.has(garment.id):
				return "missing_garment_geometry"
		return ""


	static func _point(numbers: Array, offset := 0) -> Vector3:
		return Vector3(numbers[offset], numbers[offset + 1], numbers[offset + 2])


	func _mount_part(part: Dictionary, drape: Dictionary) -> bool:
		var index := find_bone(part.bone)
		var vertices: PackedVector3Array = part.positions
		var triangles: PackedInt32Array = part.indices
		if index < 0 or vertices.is_empty() or triangles.is_empty() or triangles.size() % 3:
			return false
		if part.normals.size() != vertices.size() or part.colors.size() != vertices.size():
			return false
		# Keep +Z forward and linear vertex colours. Godot expects clockwise
		# front faces while the shared surface extractor emits CCW triangles.
		for i in range(0, triangles.size(), 3):
			var second := triangles[i + 1]
			triangles[i + 1] = triangles[i + 2]
			triangles[i + 2] = second
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = vertices
		arrays[Mesh.ARRAY_NORMAL] = part.normals
		arrays[Mesh.ARRAY_COLOR] = part.colors
		arrays[Mesh.ARRAY_INDEX] = triangles
		var instance := MeshInstance3D.new()
		instance.name = "Segment_%d" % _anchors[index].get_child_count()
		instance.position = -_joints[index]
		instance.set_meta("garment_id", part.garmentId)
		instance.set_meta("body_region", part.region)
		instance.set_meta("cloth", part.cloth)
		instance.material_override = _material
		_anchors[index].add_child(instance)
		if part.cloth:
			var solutions := {}
			for pose_name: String in POSES:
				for panel: Dictionary in drape.get(pose_name, []):
					if panel.garmentId == part.garmentId and panel.bone == part.bone:
						if panel.pinYM <= panel.hemYM or not is_finite(panel.travelM):
							return false
						solutions[pose_name] = panel
			if solutions.size() != POSES.size():
				return false
			_panels.append({"instance": instance, "bind": arrays, "solutions": solutions})
		else:
			instance.mesh = _surface(arrays)
		return true


	static func _surface(arrays: Array) -> ArrayMesh:
		var mesh := ArrayMesh.new()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
		return mesh


	# Rebuild only a soft segment whose solved travel changed. Always start
	# with bind positions, and transform normals by the inverse transpose.
	func _drape(panel: Dictionary, pose_name: String) -> void:
		var solution: Dictionary = panel.solutions[pose_name]
		if panel.get("travel") == solution.travelM:
			return
		var arrays: Array = panel.bind.duplicate()
		var vertices: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX].duplicate()
		var normals: PackedVector3Array = arrays[Mesh.ARRAY_NORMAL].duplicate()
		var height: float = solution.pinYM - solution.hemYM
		var slope: float = solution.travelM / height
		for i in vertices.size():
			var v := vertices[i]
			v.z -= solution.travelM * clampf((solution.pinYM - v.y) / height, 0.0, 1.0)
			vertices[i] = v
			var n := normals[i]
			n.y -= slope * n.z
			normals[i] = n.normalized()
		arrays[Mesh.ARRAY_VERTEX] = vertices
		arrays[Mesh.ARRAY_NORMAL] = normals
		panel.instance.mesh = _surface(arrays)
		panel.travel = solution.travelM


	func apply_pose(pose_name: String) -> void:
		if active_pose == pose_name:
			return
		var globals: Array[Transform3D] = _poses[pose_name]
		for i in get_bone_count():
			var parent_index := get_bone_parent(i)
			var local := globals[i]
			if parent_index >= 0:
				local = globals[parent_index].affine_inverse() * local
			set_bone_pose_position(i, local.origin)
			set_bone_pose_rotation(i, local.basis.get_rotation_quaternion())
			# Make sockets queryable even before the first skeleton_updated signal.
			_anchors[i].transform = globals[i]
		for panel in _panels:
			_drape(panel, pose_name)
		active_pose = pose_name
