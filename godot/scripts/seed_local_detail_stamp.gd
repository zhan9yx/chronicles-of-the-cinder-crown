extends RefCounted

## Rust SurfacePatch stores feathered relief, not 95 cm structural stair collision.
## The existing Rust CVOX mesher + Godot ArrayMesh/Jolt preserve that surveyed
## bearing and the subject separately, sharing a single pivot and voxel pitch.
const Builder = preload("res://scripts/chunk_mesh_builder.gd")
const PATH := "res://data/local_stamps_v1.json"


static func entries() -> Dictionary:
	var doc: Variant = JSON.parse_string(FileAccess.get_file_as_string(PATH))
	return doc.entries if doc is Dictionary and doc.get("schemaVersion") == 1 else {}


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
