extends RefCounted
## Resolves pose- and asset-local grip frames. Callers carry the resulting hand
## binding through the same viewmodel rig that animates the visible meshes.


static func relative_transform(node: Node3D, ancestor: Node3D) -> Transform3D:
	var result := Transform3D.IDENTITY
	var current: Node = node
	while current != null and current != ancestor:
		if current is Node3D:
			result = (current as Node3D).transform * result
		current = current.get_parent()
	return result


static func vec3(value: Variant, fallback: Vector3) -> Vector3:
	if value is Vector3:
		return value
	if value is Array and value.size() >= 3:
		return Vector3(float(value[0]), float(value[1]), float(value[2]))
	if value is Dictionary:
		return Vector3(float(value.get("x", fallback.x)), float(value.get("y", fallback.y)), float(value.get("z", fallback.z)))
	return fallback


static func euler_basis(euler_deg: Vector3) -> Basis:
	return Basis.from_euler(euler_deg * (PI / 180.0), EULER_ORDER_YXZ)


static func axes_basis(axis: Vector3, face: Vector3) -> Basis:
	var up := axis.normalized() if axis.length_squared() > 1.0e-6 else Vector3.UP
	var front := face.slide(up)
	if front.length_squared() < 1.0e-6:
		front = (Vector3.BACK if absf(up.z) < 0.9 else Vector3.RIGHT).slide(up)
	front = front.normalized()
	return Basis(up.cross(front), up, front)


static func at_contact(basis: Basis, item_point: Vector3, hand_point: Vector3) -> Transform3D:
	return Transform3D(basis, hand_point - basis * item_point)


static func bind_arm(forearm: Node3D, wrist: Node3D, grip_point: Vector3, rig: Node3D) -> Dictionary:
	if forearm == null or wrist == null:
		return {}
	var wrist_in_rig := relative_transform(wrist, rig)
	return {
		"forearm": forearm,
		"wrist": wrist,
		"rig": rig,
		"forearm_rest": forearm.transform,
		"wrist_rest": wrist.transform,
		"grip_in_wrist": wrist_in_rig.affine_inverse() * grip_point,
	}


static func plant_arm(binding: Dictionary, grip_point: Vector3, wrist_rotation: Basis) -> void:
	if binding.is_empty():
		return
	var forearm: Node3D = binding["forearm"]
	var wrist: Node3D = binding["wrist"]
	var rig: Node3D = binding["rig"]
	var parent_space := relative_transform(forearm.get_parent() as Node3D, rig)
	var forearm_space := parent_space * forearm.transform
	var wrist_space := relative_transform(wrist, rig)
	var basis := (wrist_rotation * wrist_space.basis).orthonormalized()
	var wrist_target := at_contact(basis, binding["grip_in_wrist"], grip_point)
	var rest := wrist_space.origin - forearm_space.origin
	var reach := wrist_target.origin - forearm_space.origin
	if rest.length_squared() > 1.0e-6 and reach.length_squared() > 1.0e-6:
		var turn := Basis(Quaternion(rest.normalized(), reach.normalized()))
		var axis := (forearm_space.basis.inverse() * rest).normalized()
		var stretch := clampf(reach.length() / rest.length(), 0.80, 1.25) - 1.0
		var along_arm := Basis(
			Vector3.RIGHT + axis * axis.x * stretch,
			Vector3.UP + axis * axis.y * stretch,
			Vector3.BACK + axis * axis.z * stretch
		)
		var elbow := wrist_target.origin - reach.normalized() * rest.length() * (1.0 + stretch)
		forearm.transform = parent_space.affine_inverse() * Transform3D(turn * forearm_space.basis * along_arm, elbow)
	wrist.transform = relative_transform(wrist.get_parent() as Node3D, rig).affine_inverse() * wrist_target


static func arm_contact(binding: Dictionary) -> Vector3:
	if binding.is_empty():
		return Vector3.INF
	return relative_transform(binding["wrist"], binding["rig"]) * (binding["grip_in_wrist"] as Vector3)


static func restore_arm(binding: Dictionary) -> void:
	if not binding.is_empty():
		var forearm: Node3D = binding["forearm"]
		var wrist: Node3D = binding["wrist"]
		forearm.transform = binding["forearm_rest"]
		wrist.transform = binding["wrist_rest"]


static func keep_paired_half(model: Node3D, profile: Dictionary, use_secondary: bool) -> int:
	var main_grip := vec3(profile.get("grip_m"), Vector3.ZERO)
	var off_grip := vec3(profile.get("secondary_m"), main_grip)
	if main_grip.is_equal_approx(off_grip):
		return 0
	var main_axis := vec3(profile.get("axis_m"), Vector3.UP).normalized()
	var off_axis := vec3(profile.get("secondary_axis_m"), main_axis).normalized()
	return _filter_triangles(model, func(a: Vector3, b: Vector3, c: Vector3) -> bool:
		var center := (a + b + c) / 3.0
		var a_ray := center - main_grip
		var b_ray := center - off_grip
		var a_distance := (a_ray - main_axis * maxf(-0.04, a_ray.dot(main_axis))).length_squared()
		var b_distance := (b_ray - off_axis * maxf(-0.04, b_ray.dot(off_axis))).length_squared()
		# The grip-distance tiebreak keeps ownership stable for crossed blade surfaces.
		var belongs_to_off := b_distance + b_ray.length_squared() * 0.001 < a_distance + a_ray.length_squared() * 0.001
		return belongs_to_off == use_secondary
	)


static func remove_baked_string(model: Node3D, low: Vector3, high: Vector3, nock: Vector3, radius: float) -> int:
	return _filter_triangles(model, func(a: Vector3, b: Vector3, c: Vector3) -> bool:
		for point: Vector3 in [a, b, c]:
			var first := Geometry3D.get_closest_point_to_segment(point, low, nock)
			var second := Geometry3D.get_closest_point_to_segment(point, nock, high)
			if minf(first.distance_squared_to(point), second.distance_squared_to(point)) > radius * radius:
				return true
		return false
	)


static func remove_baked_regions(model: Node3D, regions: Array) -> int:
	var boxes: Array[AABB] = []
	for region: Variant in regions:
		if region is Array and region.size() == 2:
			var low := vec3(region[0], Vector3.INF)
			var high := vec3(region[1], Vector3.INF)
			if low.is_finite() and high.is_finite():
				boxes.append(AABB(low, high - low).grow(0.0002))
	if boxes.is_empty():
		return 0
	return _filter_triangles(model, func(a: Vector3, b: Vector3, c: Vector3) -> bool:
		for point: Vector3 in [a, b, c]:
			var inside := false
			for box: AABB in boxes:
				if box.has_point(point):
					inside = true
					break
			if not inside:
				return true
		return false
	)


static func _filter_triangles(root: Node3D, keep: Callable) -> int:
	var pending: Array[Node] = [root]
	var removed := 0
	while not pending.is_empty():
		var node: Node = pending.pop_back()
		if node is Node3D and not node.visible:
			continue
		pending.append_array(node.get_children())
		if not node is MeshInstance3D or not node.mesh is ArrayMesh:
			continue
		var instance := node as MeshInstance3D
		var source := instance.mesh as ArrayMesh
		var filtered := ArrayMesh.new()
		var removed_here := 0
		for surface: int in range(source.get_surface_count()):
			var buffers := source.surface_get_arrays(surface)
			var primitive := source.surface_get_primitive_type(surface)
			if primitive == Mesh.PRIMITIVE_TRIANGLES:
				var points: PackedVector3Array = buffers[Mesh.ARRAY_VERTEX]
				var indices := PackedInt32Array()
				if buffers[Mesh.ARRAY_INDEX] is PackedInt32Array:
					indices = buffers[Mesh.ARRAY_INDEX]
				var result := PackedInt32Array()
				var mesh_frame := relative_transform(instance, root)
				var count := indices.size() if not indices.is_empty() else points.size()
				for i: int in range(0, count - 2, 3):
					var a: int = indices[i] if not indices.is_empty() else i
					var b: int = indices[i + 1] if not indices.is_empty() else i + 1
					var c: int = indices[i + 2] if not indices.is_empty() else i + 2
					if keep.call(mesh_frame * points[a], mesh_frame * points[b], mesh_frame * points[c]):
						result.append(a)
						result.append(b)
						result.append(c)
					else:
						removed_here += 1
				if result.is_empty():
					continue
				buffers[Mesh.ARRAY_INDEX] = result
			filtered.add_surface_from_arrays(primitive, buffers)
			filtered.surface_set_material(filtered.get_surface_count() - 1, instance.get_active_material(surface))
		if removed_here == 0:
			continue
		for surface: int in range(instance.get_surface_override_material_count()):
			instance.set_surface_override_material(surface, null)
		if filtered.get_surface_count() > 0:
			instance.mesh = filtered
		else:
			instance.hide()
		removed += removed_here
	return removed


static func socket_binding(root: Node3D, metadata: Dictionary, names: Array[String]) -> Dictionary:
	if root == null:
		return {}
	var sockets: Variant = metadata.get("sockets", [])
	for socket_name: String in names:
		if socket_name.is_empty():
			continue
		var node := _find_node(root, socket_name)
		if node != null:
			return {"node": node, "frame": Transform3D.IDENTITY, "source": "glb_socket"}
		if sockets is Array:
			for socket: Variant in sockets:
				if socket is Dictionary and str(socket.get("socketId", "")) == socket_name:
					var binding := _sidecar_binding(root, socket)
					if not binding.is_empty():
						return binding
	return {}


static func weapon_calibration(metadata: Dictionary, socket_name: String) -> Dictionary:
	var calibration: Variant = metadata.get("weaponCalibration")
	if calibration is Dictionary and str(calibration.get("gripSocket", "")) == socket_name:
		return calibration
	return {}


static func calibration_frame(calibration: Dictionary, fallback_pos: Vector3) -> Transform3D:
	# The exporter writes an unscaled hand socket frame in column-major order.
	# Its translation is the hand anchor; the item offset is solved separately.
	var frame: Variant = _mat4_frame(calibration.get("mat4"))
	if frame is Transform3D:
		return frame
	var euler_deg := vec3(calibration.get("localRotationDeg"), Vector3.ZERO)
	return Transform3D(euler_basis(euler_deg), vec3(calibration.get("anchorPos"), fallback_pos))


static func effective_item(slot: Dictionary, variant: Dictionary, item: Node3D, calibration: Dictionary, side: String, variant_overrides: Dictionary) -> Dictionary:
	var asset_id := str(variant.get("asset_id", ""))
	var glb_path := str(variant.get("glb_path", ""))
	var overrides: Dictionary = slot.get("asset_overrides", {})
	var asset_override: Dictionary = overrides.get(asset_id, {})
	var path_override: Dictionary = variant_overrides.get(glb_path, {})
	var effective := slot.duplicate()
	if not glb_path.is_empty() and asset_id == str(calibration.get("assetId", "")) and (
			glb_path == str(calibration.get("glbPath", "res://assets/catalog/%s.glb" % asset_id))):
		effective["local_rotation_deg"] = calibration.get("localRotationDeg", slot.get("local_rotation_deg"))
		effective["local_scale"] = calibration.get("localScale", slot.get("local_scale"))
		effective["primary_grip"] = calibration.get("gripLocalPt", slot.get("primary_grip"))
	else:
		calibration = {}
	effective.merge(asset_override, true)
	effective.merge(path_override, true)

	var item_socket := socket_binding(item, variant.get("meta", {}), [
		str(effective.get("item_grip_socket", "")), "grip.%s" % side, "primary_grip", str(slot.get("grip_socket", "")),
	])
	var socket_frame := Transform3D.IDENTITY
	var point := vec3(effective.get("primary_grip"), Vector3.ZERO)
	var source := "weapon_calibration" if not calibration.is_empty() else "slot_profile"
	if path_override.has("primary_grip"):
		source = "variant_override"
	elif asset_override.has("primary_grip"):
		source = "asset_override"
	elif not item_socket.is_empty():
		var socket_node: Node3D = item_socket["node"]
		var socket_local: Transform3D = item_socket["frame"]
		socket_frame = relative_transform(socket_node, item) * socket_local
		point = socket_frame.origin
		source = str(item_socket["source"])
	elif asset_override.has("local_position"):
		# Older asset-specific profiles calibrated the inverse point as a mount offset.
		var old_basis := euler_basis(vec3(effective.get("local_rotation_deg"), Vector3.ZERO))
		old_basis = old_basis * Basis.from_scale(vec3(effective.get("local_scale"), Vector3.ONE))
		point = old_basis.inverse() * -vec3(asset_override["local_position"], Vector3.ZERO)
		source = "legacy_asset_offset"

	var focal: Dictionary = effective.get("focal_vfx", {})
	return {
		"point": point,
		"source": source,
		"orientation": socket_frame.basis,
		"uses_item_socket": source in ["glb_socket", "sidecar_socket"],
		"basis": euler_basis(vec3(effective.get("local_rotation_deg"), Vector3.ZERO)),
		"scale": vec3(effective.get("local_scale"), Vector3.ONE),
		"focal_socket_local": vec3(effective.get("focal_socket_local", focal.get("socket_local")), vec3(effective.get("tip_anchor"), Vector3.ZERO)),
	}


static func _find_node(root: Node3D, socket_name: String) -> Node3D:
	for candidate: String in [socket_name, socket_name.replace(".", "_")]:
		if root.name == candidate:
			return root
		var node := root.find_child(candidate, true, false) as Node3D
		if node != null:
			return node
	return null


static func _sidecar_binding(root: Node3D, socket: Dictionary) -> Dictionary:
	var parent_id := str(socket.get("parentBoneId", "")) if socket.get("parentBoneId") != null else ""
	var parent := root
	if not parent_id.is_empty():
		var parent_node := _find_node(root, parent_id)
		if parent_node != null:
			parent = parent_node
		elif parent_id != "root":
			return {}
	var frame: Variant = _mat4_frame(socket.get("localMatrix"))
	if frame == null:
		var origin := vec3(socket.get("position"), Vector3.INF)
		if not origin.is_finite():
			return {}
		var basis := Basis.IDENTITY
		var rotation: Variant = socket.get("rotation")
		if rotation is Array and rotation.size() >= 4:
			var xyz := vec3(rotation, Vector3.ZERO)
			var quat := Quaternion(xyz.x, xyz.y, xyz.z, float(rotation[3]))
			if quat.is_finite() and quat.length_squared() > 0.0:
				basis = Basis(quat.normalized())
		frame = Transform3D(basis, origin)
	return {"node": parent, "frame": frame, "source": "sidecar_socket"}


static func _mat4_frame(raw: Variant) -> Variant:
	if raw is Array and raw.size() == 16:
		var x := Vector3(float(raw[0]), float(raw[1]), float(raw[2]))
		var y := Vector3(float(raw[4]), float(raw[5]), float(raw[6]))
		var z := Vector3(float(raw[8]), float(raw[9]), float(raw[10]))
		var origin := Vector3(float(raw[12]), float(raw[13]), float(raw[14]))
		var basis := Basis(x, y, z)
		if basis.is_finite() and not is_zero_approx(basis.determinant()) and origin.is_finite():
			return Transform3D(basis.orthonormalized(), origin)
	return null
