extends RefCounted

## Rust SurfacePatch stores feathered relief, not 95 cm structural stair collision.
## The existing Rust CVOX mesher + Godot ArrayMesh/Jolt preserve that surveyed
## bearing and the subject separately, sharing a single pivot and voxel pitch.
const Builder = preload("res://scripts/chunk_mesh_builder.gd")
const PATH := "res://data/local_stamps_v1.json"
const _WILDERNESS_MARKER := "\"wildernessEntries\""
const _READ_CHUNK_BYTES := 65536


static func _is_ascii_ws(b: int) -> bool:
	return b == 32 or b == 9 or b == 10 or b == 13


static func _parse_capital_entries_prefix(path: String) -> Variant:
	var fh: FileAccess = FileAccess.open(path, FileAccess.READ)
	if fh == null:
		return null
	var acc := PackedByteArray()
	var marker_bytes: PackedByteArray = _WILDERNESS_MARKER.to_utf8_buffer()
	var marker_len: int = marker_bytes.size()
	var first_byte: int = marker_bytes[0]
	var scan_cursor: int = 0
	while not fh.eof_reached():
		var chunk: PackedByteArray = fh.get_buffer(_READ_CHUNK_BYTES)
		if chunk.is_empty():
			break
		acc.append_array(chunk)
		var total_len: int = acc.size()
		var pos: int = scan_cursor
		var awaiting_more: bool = false
		while pos <= total_len - marker_len:
			pos = acc.find(first_byte, pos)
			if pos < 0 or pos > total_len - marker_len:
				break
			var matched: bool = true
			for i: int in range(1, marker_len):
				if acc[pos + i] != marker_bytes[i]:
					matched = false
					break
			if not matched:
				pos += 1
				continue
			var after: int = pos + marker_len
			while after < total_len and _is_ascii_ws(acc[after]):
				after += 1
			if after >= total_len:
				if not fh.eof_reached():
					scan_cursor = pos
					awaiting_more = true
					break
				pos += marker_len
				continue
			if acc[after] != 58: # ':'
				pos += marker_len
				continue
			var cut: int = pos - 1
			while cut >= 0 and _is_ascii_ws(acc[cut]):
				cut -= 1
			if cut >= 0 and acc[cut] == 44: # ','
				var prefix_bytes: PackedByteArray = acc.slice(0, cut)
				var prefix_json: String = prefix_bytes.get_string_from_utf8() + "}"
				prefix_bytes.clear()
				var parser := JSON.new()
				var parse_err: Error = parser.parse(prefix_json)
				prefix_json = ""
				if parse_err == OK and parser.data is Dictionary:
					var d: Dictionary = parser.data as Dictionary
					if int(d.get("schemaVersion", 0)) == 1 and d.get("entries") is Dictionary:
						fh.close()
						acc.clear()
						return d
			pos += marker_len
		if not awaiting_more:
			scan_cursor = maxi(scan_cursor, total_len - (marker_len - 1))
	fh.close()
	if acc.is_empty():
		return null
	var full_json: String = acc.get_string_from_utf8()
	acc.clear()
	var full_parser := JSON.new()
	var full_err: Error = full_parser.parse(full_json)
	full_json = ""
	if full_err == OK:
		return full_parser.data
	return null


static func entries() -> Dictionary:
	if not FileAccess.file_exists(PATH):
		return {}
	var doc: Variant = _parse_capital_entries_prefix(PATH)
	if doc is Dictionary and int((doc as Dictionary).get("schemaVersion", 0)) == 1 and (doc as Dictionary).get("entries") is Dictionary:
		return (doc as Dictionary)["entries"] as Dictionary
	return {}


static func build(parent: Node3D, stamp: Dictionary) -> bool:
	if not ClassDB.class_exists("SeedVoxelChunkNode"):
		return false
	var chunk: Node = ClassDB.instantiate("SeedVoxelChunkNode")
	var builder := Builder.new()
	builder.name = "SurveyedGeometry"
	parent.add_child(builder)
	var origin: Array = stamp.originM
	var offset := Vector3(origin[0], origin[1], origin[2])
	var ok := true
	for layer in ["bearing", "subject"]:
		var raw := Marshalls.base64_to_raw(stamp[layer + "Cvox"])
		var hash_ctx := HashingContext.new()
		hash_ctx.start(HashingContext.HASH_SHA256)
		hash_ctx.update(raw)
		if hash_ctx.finish().hex_encode() != stamp[layer + "Sha256"]:
			ok = false
			break
		var result: Variant = JSON.parse_string(chunk.call("load_cvox_bytes_json", raw, 1))
		if not result is Dictionary or not result.get("ok", false) \
				or not is_equal_approx(float(result.voxel_size_meters), 0.05) \
				or not builder.build_pages(chunk, 1, layer, offset).ok:
			ok = false
			break
	chunk.free()
	if not ok:
		builder.free()
		return false
	parent.set_meta("sockets", stamp.sockets)
	parent.set_meta("atomic_spec", stamp.atomicSpec)
	parent.set_meta("source_sha256", stamp.sourceSha256)
	for socket: Dictionary in stamp.sockets:
		var marker := Marker3D.new()
		var contact: Dictionary = socket.contactLocal
		var pos: Dictionary = contact.position
		marker.name = socket.id
		marker.position = Vector3(pos.x, pos.y, pos.z)
		marker.rotation.y = float(contact.get("yaw", contact.get("yawRad", 0.0)))
		marker.set_meta("socket", socket)
		for port: Dictionary in stamp.atomicSpec.ports:
			if port.socket == socket.id:
				marker.set_meta("port", port)
		parent.add_child(marker)
	return true
