extends Node

## One controller per equipment slot. Each segment is in the shared hero bind
## space, not centred around a display GLB or a guessed attachment point.
const Rig := preload("res://scripts/avatar_rig.gd")
const MAX_GLB_BYTES := 32 * 1024 * 1024

var _anchors: Array[BoneAttachment3D] = []
var _first_person := false


func _exit_tree() -> void:
	_clear()


func _clear() -> void:
	for anchor in _anchors:
		if is_instance_valid(anchor):
			anchor.free()
	_anchors.clear()


func set_first_person(enabled: bool) -> void:
	_first_person = enabled
	for anchor in _anchors:
		if is_instance_valid(anchor):
			anchor.visible = not enabled


func _result(id: String, reason: String = "") -> Dictionary:
	return {"ok": reason.is_empty(), "reason": reason, "asset_id": id, "part_count": _anchors.size()}


func equip(asset_id: String, hero: Node3D) -> Dictionary:
	if asset_id.is_empty():
		_clear()
		return _result("")
	if not asset_id.is_valid_ascii_identifier():
		return _result(asset_id, "invalid_armor_id")
	if not is_instance_valid(hero):
		return _result(asset_id, "missing_hero")
	var rig := hero as Rig
	if rig == null:
		rig = hero.get_node_or_null("HeroAvatarRigV2") as Rig
	if rig == null or not is_instance_valid(rig.skeleton):
		return _result(asset_id, "missing_hero_skeleton")
	var path := "res://assets/catalog/%s.armor.json" % asset_id
	if not FileAccess.file_exists(path):
		return _result(asset_id, "missing_armor_bake")
	var data: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	if not data is Dictionary or data.get("version") != 1 or data.get("id") != asset_id:
		return _result(asset_id, "invalid_armor_sidecar")
	var parts: Variant = data.get("parts")
	if not parts is Array or parts.is_empty():
		return _result(asset_id, "no_wearable_parts")
	var byte_count := int(data.get("bytes", 0))
	if data.get("cage") != "body_cage_8head_v1" or byte_count < 20 or byte_count > MAX_GLB_BYTES:
		return _result(asset_id, "invalid_armor_geometry")
	var packed := Marshalls.base64_to_raw(str(data.get("glbGzip", "")))
	var raw := packed.decompress(byte_count, FileAccess.COMPRESSION_GZIP)
	if raw.size() != byte_count:
		return _result(asset_id, "invalid_armor_geometry")
	var document := GLTFDocument.new()
	var state := GLTFState.new()
	if document.append_from_buffer(raw, "", state) != OK:
		return _result(asset_id, "invalid_armor_glb")
	var scene := document.generate_scene(state)
	if scene == null:
		return _result(asset_id, "missing_armor_scene")
	var reason := _mount(scene, parts, rig.skeleton)
	scene.free()
	return _result(asset_id, reason)


func _mount(scene: Node, parts: Array, skeleton: Skeleton3D) -> String:
	# Validate the complete replacement before disturbing the current item.
	var segments := {}
	for part: Variant in parts:
		if not part is Dictionary:
			return "invalid_armor_part"
		var bone := str(part.get("bone", ""))
		var index := skeleton.find_bone(bone)
		var expected := "Segment%d" % segments.size()
		if index < 0 or segments.has(index) or part.get("node") != expected:
			return "invalid_armor_binding"
		var node := scene if scene.name == expected else scene.find_child(expected, true, false)
		var instance := node as MeshInstance3D
		if instance == null or instance.mesh == null or instance.mesh.get_surface_count() == 0:
			return "missing_armor_segment"
		segments[index] = instance

	_clear()
	for index: int in segments:
		var segment: MeshInstance3D = segments[index]
		var anchor := BoneAttachment3D.new()
		anchor.name = "ForgedArmor_" + str(skeleton.get_bone_name(index)).replace(".", "_")
		anchor.bone_name = skeleton.get_bone_name(index)
		anchor.visible = not _first_person
		anchor.set_meta("wardrobe_sync_managed", true)
		skeleton.add_child(anchor)
		_anchors.append(anchor)
		var mesh := MeshInstance3D.new()
		mesh.mesh = segment.mesh
		mesh.transform = skeleton.get_bone_global_rest(index).affine_inverse() * segment.transform
		anchor.add_child(mesh)
	return ""
