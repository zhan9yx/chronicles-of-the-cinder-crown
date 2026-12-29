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


func get_v7_fitting_summary() -> Dictionary:
	if _rig != null:
		return _rig.get_v7_fitting_summary()
	return {
		"style_id": Fitter.V7_STYLE_ID,
		"canonical_v7": true,
		"legacy_fallback_active": false,
		"v7_eight_slot_ready": true,
		"body_pitch_m": Fitter.V7_BODY_PITCH_M,
		"garment_pitch_m": Fitter.V7_GARMENT_PITCH_M,
		"headwear_pitch_m": Fitter.V7_HEADWEAR_PITCH_M,
		"bone_count": 0,
		"has_split_skirt_bones": false,
		"hair_coexistence_tier": "OPEN_CROWN",
		"hair_render_variant": "hair.default",
		"split_skirt": false,
		"footwear_l1": false,
		"gloves_equipped": false,
		"garments": {},
		"last_skirt_articulation": {},
	}


func articulate_split_skirt(leg_l_rx_deg: float, leg_r_rx_deg: float) -> Dictionary:
	if _rig == null:
		return {"ok": false, "has_split_skirt_bones": false}
	return _rig.articulate_split_skirt(leg_l_rx_deg, leg_r_rx_deg)


class HeroRig extends Skeleton3D:
	var active_pose := ""
	var sockets := {}
	var _joints: Array[Vector3] = []
	var _anchors: Array[BoneAttachment3D] = []
	var _poses := {}
	var _panels: Array[Dictionary] = []
	var _material := StandardMaterial3D.new()
	var _v7_garment_metadata: Dictionary = {}
	var _v7_hair_coexistence_tier: String = "OPEN_CROWN"
	var _v7_hair_render_variant: String = "hair.default"
	var _v7_split_skirt_active: bool = false
	var _v7_footwear_l1_active: bool = false
	var _v7_gloves_equipped: bool = false
	var _v7_last_skirt_articulation: Dictionary = {}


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
		_index_v7_garment_metadata(fit.get("garments", []) as Array)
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
		var gmeta: Dictionary = _v7_garment_metadata.get(str(part.garmentId), {}) as Dictionary
		var default_pitch: float = Fitter.V7_BODY_PITCH_M if str(part.garmentId).is_empty() else Fitter.V7_GARMENT_PITCH_M
		var seg_pitch: float = float(part.get("v7_pitch_m", part.get("pitchM", gmeta.get("v7_pitch_m", default_pitch))))
		var seg_hair_tier: String = str(part.get("hair_coexistence_tier", gmeta.get("hair_coexistence_tier", "OPEN_CROWN")))
		var seg_split_skirt: bool = bool(part.get("split_skirt", gmeta.get("split_skirt", part.bone == "skirt_F" or part.bone == "skirt_B")))
		var seg_footwear_l1: bool = bool(part.get("footwear_l1", gmeta.get("footwear_l1", (not str(part.garmentId).is_empty()) and (part.bone == "foot.L" or part.bone == "foot.R"))))
		instance.set_meta("v7_pitch_m", seg_pitch)
		instance.set_meta("hair_coexistence_tier", seg_hair_tier)
		instance.set_meta("split_skirt", seg_split_skirt)
		instance.set_meta("footwear_l1", seg_footwear_l1)
		if seg_split_skirt or part.bone == "skirt_F" or part.bone == "skirt_B":
			_v7_split_skirt_active = true
		if seg_footwear_l1:
			_v7_footwear_l1_active = true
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
		_sync_split_skirt_from_pose()
		active_pose = pose_name


	func _index_v7_garment_metadata(garments: Array) -> void:
		_v7_garment_metadata.clear()
		_v7_hair_coexistence_tier = "OPEN_CROWN"
		_v7_hair_render_variant = "hair.default"
		_v7_split_skirt_active = false
		_v7_footwear_l1_active = false
		_v7_gloves_equipped = false
		var best_prio: int = int(Fitter.V7_HAIR_TIER_PRIORITY["OPEN_CROWN"])
		for g_v: Variant in garments:
			if not (g_v is Dictionary):
				continue
			var g: Dictionary = g_v as Dictionary
			var gid: String = str(g.get("id", g.get("garment_id", "")))
			var mount_slot: String = str(g.get("mountSlot", g.get("mount_slot", "")))
			var host_slot: String = str(g.get("hostSlot", g.get("host_slot", "")))
			if host_slot.is_empty():
				if mount_slot in ["hat", "helmet", "crown", "headwear"]:
					host_slot = "headwear_hat"
				elif mount_slot in ["mask", "eyes", "ear.L", "ear.R", "horn.L", "horn.R"]:
					host_slot = "face_accessory"
				elif mount_slot in ["under_top", "outer_top", "armor_chest"]:
					host_slot = "upper_outfit"
				elif mount_slot in ["foot.L", "foot.R", "footwear", "boots"]:
					host_slot = "footwear_shoes"
				elif mount_slot in ["glove.L", "glove.R", "gloves", "bracer.L", "bracer.R"]:
					host_slot = "gloves"
				elif mount_slot in ["skirt", "outer_bottom", "under_bottom", "greaves"]:
					host_slot = "lower_outfit"
				elif mount_slot in ["cape", "cloak", "shawl", "back_accessory"]:
					host_slot = "cloak_backpiece"
				elif mount_slot in ["belt", "belt.L", "belt.R", "waist", "sash", "apron"]:
					host_slot = "waist_ornament"
			var mslots: Array = [mount_slot] if not mount_slot.is_empty() else []
			var v7a: Dictionary = Fitter.build_v7_adaptation_metadata(g, host_slot, mslots)
			var g_entry: Dictionary = {
				"v7_pitch_m": float(v7a.get("target_pitch_m", Fitter.resolve_v7_garment_pitch(host_slot, g))),
				"hair_coexistence_tier": str(v7a.get("hair_coexistence_tier", "OPEN_CROWN")),
				"hair_render_variant": str(v7a.get("hair_render_variant", "hair.default")),
				"split_skirt": bool(v7a.get("split_skirt", false)),
				"footwear_l1": bool(v7a.get("footwear_l1", false)),
				"gloves_native": bool(v7a.get("gloves_native", host_slot == "gloves")),
				"host_slot": host_slot,
			}
			_v7_garment_metadata[gid] = g_entry
			if host_slot == "headwear_hat":
				var tier: String = str(g_entry["hair_coexistence_tier"])
				var prio: int = int(Fitter.V7_HAIR_TIER_PRIORITY.get(tier, 0))
				if prio >= best_prio:
					best_prio = prio
					_v7_hair_coexistence_tier = tier
					_v7_hair_render_variant = str(g_entry["hair_render_variant"])
			if bool(g_entry["split_skirt"]):
				_v7_split_skirt_active = true
			if bool(g_entry["footwear_l1"]):
				_v7_footwear_l1_active = true
			if host_slot == "gloves" or bool(g_entry["gloves_native"]):
				_v7_gloves_equipped = true


	func _sync_split_skirt_from_pose() -> void:
		var sf_idx: int = find_bone("skirt_F")
		var sb_idx: int = find_bone("skirt_B")
		if sf_idx < 0 and sb_idx < 0:
			return
		var tl_idx: int = find_bone("thigh.L")
		var tr_idx: int = find_bone("thigh.R")
		var leg_l_deg: float = rad_to_deg(get_bone_pose_rotation(tl_idx).get_euler().x) if tl_idx >= 0 else 0.0
		var leg_r_deg: float = rad_to_deg(get_bone_pose_rotation(tr_idx).get_euler().x) if tr_idx >= 0 else 0.0
		articulate_split_skirt(leg_l_deg, leg_r_deg)


	func articulate_split_skirt(leg_l_rx_deg: float, leg_r_rx_deg: float) -> Dictionary:
		var sf_idx: int = find_bone("skirt_F")
		var sb_idx: int = find_bone("skirt_B")
		var has_bones: bool = sf_idx >= 0 or sb_idx >= 0
		var min_leg: float = minf(0.0, minf(leg_l_rx_deg, leg_r_rx_deg))
		var max_leg: float = maxf(0.0, maxf(leg_l_rx_deg, leg_r_rx_deg))
		var skirt_f_deg: float = clampf(min_leg - 5.0, -72.0, 0.0) if min_leg < -0.01 else 0.0
		var skirt_b_deg: float = clampf(max_leg + 5.0, 0.0, 68.0) if max_leg > 0.01 else 0.0
		if sf_idx >= 0:
			var qf: Quaternion = Quaternion.from_euler(Vector3(deg_to_rad(skirt_f_deg), 0.0, 0.0))
			set_bone_pose_rotation(sf_idx, qf)
			if sf_idx < _anchors.size():
				_anchors[sf_idx].transform = Transform3D(Basis(qf), _anchors[sf_idx].transform.origin)
		if sb_idx >= 0:
			var qb: Quaternion = Quaternion.from_euler(Vector3(deg_to_rad(skirt_b_deg), 0.0, 0.0))
			set_bone_pose_rotation(sb_idx, qb)
			if sb_idx < _anchors.size():
				_anchors[sb_idx].transform = Transform3D(Basis(qb), _anchors[sb_idx].transform.origin)
		_v7_last_skirt_articulation = {
			"ok": has_bones,
			"has_split_skirt_bones": has_bones,
			"skirt_f_deg": skirt_f_deg,
			"skirt_b_deg": skirt_b_deg,
			"skirt_f_applied": sf_idx >= 0,
			"skirt_b_applied": sb_idx >= 0,
		}
		return _v7_last_skirt_articulation.duplicate(true)


	func get_v7_fitting_summary() -> Dictionary:
		return {
			"style_id": Fitter.V7_STYLE_ID,
			"canonical_v7": true,
			"legacy_fallback_active": false,
			"v7_eight_slot_ready": true,
			"body_pitch_m": Fitter.V7_BODY_PITCH_M,
			"garment_pitch_m": Fitter.V7_GARMENT_PITCH_M,
			"headwear_pitch_m": Fitter.V7_HEADWEAR_PITCH_M,
			"bone_count": get_bone_count(),
			"has_split_skirt_bones": find_bone("skirt_F") >= 0 and find_bone("skirt_B") >= 0,
			"hair_coexistence_tier": _v7_hair_coexistence_tier,
			"hair_render_variant": _v7_hair_render_variant,
			"split_skirt": _v7_split_skirt_active,
			"footwear_l1": _v7_footwear_l1_active,
			"gloves_equipped": _v7_gloves_equipped,
			"garments": _v7_garment_metadata.duplicate(true),
			"last_skirt_articulation": _v7_last_skirt_articulation.duplicate(true),
		}
