extends RefCounted

## Reusable on a live rig with a modular, exposed neck. A caller with a
## pre-composited head must remove its own head segment first.
const PARTS := "res://data/studio_parts_v1.json"
const VARIANTS := ["hair.default", "hair.under_hat", "hair.under_helmet"]
static var _catalog := {}
static var _hero := {}
var _meshes := {}


static func hero_source() -> Dictionary:
	if _catalog.is_empty():
		var data: Variant = JSON.parse_string(FileAccess.get_file_as_string(PARTS))
		if not data is Dictionary or data.get("version") != 1:
			return {}
		_catalog = data.parts
		_hero = data.get("hero", {})
	return _hero


func _geometry(key: String) -> Dictionary:
	if _meshes.has(key):
		return _meshes[key]
	var entry: Dictionary = _catalog.get(key, {})
	var expected := int(entry.get("bytes", 0))
	if expected <= 0 or expected > 8 * 1024 * 1024:
		return {}
	var packed := Marshalls.base64_to_raw(entry.glb)
	var raw := packed.decompress(expected, FileAccess.COMPRESSION_GZIP)
	var doc := GLTFDocument.new()
	var state := GLTFState.new()
	if raw.size() != expected or doc.append_from_buffer(raw, "", state) != OK:
		return {}
	var root := doc.generate_scene(state)
	if not root:
		return {}
	var pieces := {}
	for node: MeshInstance3D in root.find_children("*", "MeshInstance3D", true, false):
		pieces[str(node.name)] = node.mesh
	if root is MeshInstance3D:
		pieces[str(root.name)] = root.mesh
	root.free()
	if _meshes.size() >= 18:
		_meshes.erase(_meshes.keys()[0])
	_meshes[key] = pieces
	return pieces


func prepare(recipe: Dictionary) -> Dictionary:
	if hero_source().is_empty():
		return {"ok": false, "error": "missing_studio_parts"}
	var face := str(recipe.get("facePresetId", "steppe_heroic_01"))
	var eye_id := face + "/eyes/" + str(recipe.get("eyePupilStyle", "round"))
	var mark := str(recipe.get("tattooScarId") if recipe.get("tattooScarId") else "")
	var hair := str(recipe.get("hairstyleId", "short_crop_01"))
	var keys := {
		"face": face if mark.is_empty() else face + "/" + mark,
		"brow": recipe.get("eyebrowId", "straight_02"),
		"beard": recipe.get("beardId"),
		"ears": recipe.get("earHornAttachmentId"),
	}
	for variant: String in VARIANTS:
		keys[variant] = hair + "/" + variant
	var parts := {}
	for slot: String in keys:
		if not keys[slot]:
			continue
		var key := str(keys[slot])
		parts[slot] = _geometry(key)
		if parts[slot].is_empty():
			return {"ok": false, "error": "missing_studio_part", "key": key}
	var eyes := _geometry(eye_id)
	if eyes.is_empty():
		return {"ok": false, "error": "missing_studio_eye", "key": eye_id}
	parts.face = parts.face.duplicate()
	parts.face.merge(eyes)
	keys.face += "/" + eye_id
	return {"ok": true, "face": face, "hair": hair, "mark": mark, "parts": parts, "keys": keys}


func apply_to(rig: AvatarRig, recipe: Dictionary, prepared: Dictionary, chin_y := 1.565) -> Dictionary:
	var face: String = prepared.face
	var hair: String = prepared.hair
	var mark: String = prepared.mark
	var parts: Dictionary = prepared.parts
	var keys: Dictionary = prepared["keys"]
	var skin := Color.from_string(recipe.get("skinToneHex", ""), Color("#ce9d77"))
	var locks := Color.from_string(recipe.get("hairColorHex", ""), Color("#563c30"))
	var iris := Color.from_string(recipe.get("eyeIrisHex", ""), Color("#819ea7"))
	var brow := Color.from_string(recipe.get("eyebrowColorHex", ""), locks)
	var beard := Color.from_string(recipe.get("beardColorHex", ""), locks)
	rig.set_palette_overrides({"skin_living": skin, "hair": locks, "eye_iris": iris, "brow": brow, "beard": beard}, false)
	var palette := {"skin_living": skin, "eyelid_skin": skin, "eye_iris": iris, "fur": locks}
	var variants := {}
	var previous_hair := rig.get_modular_part("hair")
	if rig.get_saved_hairstyle_id() != hair or not previous_hair or not previous_hair.has_node("hair_default"):
		for variant: String in VARIANTS:
			var root := Node3D.new()
			root.name = variant.replace(".", "_")
			variants[variant] = root
		var prior := rig.get_hair_coexistence_state()
		rig.register_hair_variants(hair, variants)
		rig.apply_hair_coexistence(prior.render_variant, prior.active_headwear_item_id, prior.hidden_regions)
	var chin := Vector3(0, chin_y, 0)
	for slot: String in keys:
		if not parts.has(slot):
			rig.detach_modular_part(slot, true)
			continue
		var node: Node3D
		if slot in VARIANTS:
			node = rig.get_modular_part("hair").get_node(slot.replace(".", "_"))
		else:
			node = rig.get_modular_part(slot)
			if not node:
				node = Node3D.new()
				node.name = "Studio_" + slot
				rig.attach_modular_part(slot, node, "jaw" if slot == "beard" else "head")
		node.set_meta("preserve_authored_materials", true)
		var anchor := node.get_parent() as BoneAttachment3D
		var parent_offset := Vector3.ZERO
		if slot in VARIANTS:
			anchor = node.get_parent().get_parent() as BoneAttachment3D
			parent_offset = node.get_parent().position
		var bone_index := rig.skeleton.find_bone(anchor.bone_name)
		node.position = chin - rig.skeleton.get_bone_global_rest(bone_index).origin - parent_offset
		node.scale.y = 0.91
		if node.get_meta("part_id", "") != keys[slot]:
			for child in node.get_children():
				child.free()
			node.set_meta("part_id", keys[slot])
			for channel: String in parts[slot]:
				var segment := MeshInstance3D.new()
				segment.name = channel
				segment.mesh = parts[slot][channel]
				var mat := StandardMaterial3D.new()
				mat.vertex_color_use_as_albedo = true
				mat.roughness = 0.25 if channel == "eye_cornea" else 0.77
				segment.material_override = mat
				node.add_child(segment)
		for segment: MeshInstance3D in node.get_children():
			var mat := segment.material_override as StandardMaterial3D
			var color: Color = palette.get(str(segment.name), Color.WHITE)
			if slot == "brow":
				color = brow
			if slot == "beard" and segment.name == "fur":
				color = beard
			mat.albedo_color = color
	return {"ok": true, "face": face, "hair": hair, "mark": mark, "parts": parts.keys()}
