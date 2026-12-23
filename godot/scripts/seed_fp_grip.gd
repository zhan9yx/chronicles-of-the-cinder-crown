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
