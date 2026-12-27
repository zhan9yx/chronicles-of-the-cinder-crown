extends RefCounted

## Reusable on a live rig with a modular, exposed neck. A caller with a
## pre-composited head must remove its own head segment first.
const PARTS := "res://data/studio_parts_v1.json"
const VARIANTS := ["hair.default", "hair.under_hat", "hair.under_helmet"]
const DEFAULT_FACE_STYLE := "sculpted_c3"
const SUPPORTED_FACE_STYLES := ["sculpted_c3", "planar_noir"]
const DEFAULT_EYE_SHAPE := "almond_neutral_01"
const DEFAULT_NOSE_STYLE := "straight_classic_01"
const DEFAULT_MOUTH_STYLE := "balanced_neutral_01"
const OPTIONAL_SLOTS := ["beard", "ears", "eye_patch", "nose_patch", "mouth_patch", "mark_patch", "face_accessory", "species_crest"]
const Y_OFFSET_SLOTS := ["brow", "eye_patch", "nose_patch", "mouth_patch", "face_accessory", "species_crest"]
const MAX_MESH_CACHE := 64

const DRAGONBORN_RACE := "c2_rc_race_ancient_dragonborn"
const MYCONID_RACE := "c2_rc_race_sporelight_myconid_kin"
const TIEFLING_RACE := "c2_rc_race_cinder_tiefling"
const BLADEKIN_RACE := "c2_rc_race_astral_bladekin"
const AASIMAR_RACE := "c2_rc_race_dawn_aasimar"

static var _catalog := {}
static var _style_parts := {}
static var _hero := {}
static var _face_offsets := {}
static var _style_face_offsets := {}
var _meshes := {}


static func _ensure_loaded() -> bool:
	if _catalog.is_empty():
		var data: Variant = JSON.parse_string(FileAccess.get_file_as_string(PARTS))
		if not data is Dictionary or int(data.get("version", 0)) != 1:
			return false
		_catalog = data.get("parts", {})
		_style_parts = data.get("styleParts", {})
		_hero = data.get("hero", {})
		_face_offsets = data.get("faceOffsets", {})
		_style_face_offsets = data.get("styleFaceOffsets", {})
	return not _catalog.is_empty()


static func hero_source() -> Dictionary:
	if not _ensure_loaded():
		return {}
	return _hero


static func part_keys() -> Array:
	if not _ensure_loaded():
		return []
	return _catalog.keys()


static func supported_face_styles() -> Array:
	return SUPPORTED_FACE_STYLES.duplicate()


static func style_part_keys(face_style: String) -> Array:
	if not _ensure_loaded():
		return []
	var style := _normalize_face_style(face_style)
	if style == DEFAULT_FACE_STYLE:
		return _catalog.keys()
	var bucket: Variant = _style_parts.get(style, {})
	return (bucket as Dictionary).keys() if bucket is Dictionary else []


static func _normalize_face_style(raw: Variant) -> String:
	if raw == null:
		return DEFAULT_FACE_STYLE
	var clean := str(raw).strip_edges().to_lower()
	return clean if clean in SUPPORTED_FACE_STYLES else DEFAULT_FACE_STYLE


static func face_y_offset_v(face_id: String, face_style: String = DEFAULT_FACE_STYLE) -> int:
	if not _ensure_loaded():
		return 0
	var style := _normalize_face_style(face_style)
	var table: Dictionary = _face_offsets
	if style != DEFAULT_FACE_STYLE and _style_face_offsets.has(style):
		table = _style_face_offsets.get(style, {})
	var entry: Variant = table.get(face_id, {})
	if entry is Dictionary:
		return int((entry as Dictionary).get("yOffsetV", 0))
	return 0


static func _clean_optional_id(raw: Variant) -> String:
	if raw == null:
		return ""
	var text := str(raw).strip_edges()
	if text.is_empty() or text.to_lower() == "none":
		return ""
	return text


func _catalog_entry(key: String, face_style: String) -> Dictionary:
	if face_style != DEFAULT_FACE_STYLE and _style_parts.has(face_style):
		var bucket: Dictionary = _style_parts.get(face_style, {})
		if bucket.has(key):
			return bucket.get(key, {})
	return _catalog.get(key, {})


func _geometry(key: String, face_style: String = DEFAULT_FACE_STYLE) -> Dictionary:
	var cache_key := face_style + "::" + key
	if _meshes.has(cache_key):
		return _meshes[cache_key]
	var entry: Dictionary = _catalog_entry(key, face_style)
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
	if _meshes.size() >= MAX_MESH_CACHE:
		_meshes.erase(_meshes.keys()[0])
	_meshes[cache_key] = pieces
	return pieces


static func _material_for_channel(channel: String) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.metallic = 0.0
	match channel:
		"eye_cornea", "eye_iris":
			mat.roughness = 0.20
		"brass_metal", "forged_metal":
			mat.roughness = 0.30
			mat.metallic = 0.85
		"glaze_gem":
			mat.roughness = 0.14
			mat.metallic = 0.15
		"tanned_leather":
			mat.roughness = 0.68
		"bone_horn":
			mat.roughness = 0.52
		"wood_bow":
			mat.roughness = 0.72
		"fur":
			mat.roughness = 0.84
		_:
			mat.roughness = 0.77
	return mat


func prepare(recipe: Dictionary) -> Dictionary:
	if hero_source().is_empty():
		return {"ok": false, "error": "missing_studio_parts"}
	var face_style := _normalize_face_style(recipe.get("faceStyle", DEFAULT_FACE_STYLE))
	var race_id := str(recipe.get("raceId", ""))
	var face := str(recipe.get("facePresetId", "steppe_heroic_01"))
	var pupil := str(recipe.get("eyePupilStyle", "round"))
	var eye_shape := _clean_optional_id(recipe.get("eyeShapeId", DEFAULT_EYE_SHAPE))
	if eye_shape.is_empty():
		eye_shape = DEFAULT_EYE_SHAPE
	var nose_style := _clean_optional_id(recipe.get("noseStyleId", DEFAULT_NOSE_STYLE))
	if nose_style.is_empty():
		nose_style = DEFAULT_NOSE_STYLE
	var mouth_style := _clean_optional_id(recipe.get("mouthStyleId", DEFAULT_MOUTH_STYLE))
	if mouth_style.is_empty():
		mouth_style = DEFAULT_MOUTH_STYLE
	var mark := _clean_optional_id(recipe.get("tattooScarId", null))
	var hair := _clean_optional_id(recipe.get("hairstyleId", "short_crop_01"))
	var beard := _clean_optional_id(recipe.get("beardId", null))
	var ears := _clean_optional_id(recipe.get("earHornAttachmentId", null))
	var face_acc := _clean_optional_id(recipe.get("faceAccessoryId", null))

	var is_planar := face_style == "planar_noir"
	var is_planar_dragon := is_planar and race_id == DRAGONBORN_RACE
	var is_planar_myconid := is_planar and race_id == MYCONID_RACE
	var is_planar_tiefling := is_planar and race_id == TIEFLING_RACE
	var is_planar_bladekin := is_planar and race_id == BLADEKIN_RACE
	var is_planar_aasimar := is_planar and race_id == AASIMAR_RACE

	var face_key := face
	var mark_key := "" if (is_planar_dragon or is_planar_myconid or mark.is_empty()) else (face + "/" + mark)
	var use_default_eye_shape := eye_shape == DEFAULT_EYE_SHAPE
	var eye_id := (face + "/eyes/" + pupil) if use_default_eye_shape else ("eye_shape/" + eye_shape + "/" + pupil)
	var brow_key := str(recipe.get("eyebrowId", "straight_02"))
	var ears_key := ears
	var species_crest_key := ""

	if is_planar_dragon:
		face_key = "species/dragonborn_head"
		eye_id = "species/dragonborn_head/eyes/" + pupil
		use_default_eye_shape = true
		brow_key = ""
		hair = ""
	elif is_planar_myconid:
		face_key = "species/myconid_head"
		eye_id = "species/myconid_head/eyes/" + pupil
		use_default_eye_shape = true
		if ears == "myconid_spore_cap_01" or ears.is_empty():
			ears_key = "species/myconid_cap"
	elif is_planar_tiefling and ears == "tiefling_swept_horns_01":
		ears_key = "species/tiefling_horns_ears"
	elif is_planar_bladekin:
		species_crest_key = "species/bladekin_crest"
	elif is_planar_aasimar:
		species_crest_key = "species/aasimar_halo"

	var keys := {
		"face": face_key,
		"brow": brow_key,
		"beard": beard,
		"ears": ears_key,
		"eye_patch": "" if use_default_eye_shape else eye_id,
		"nose_patch": "" if (is_planar_dragon or is_planar_myconid or nose_style == DEFAULT_NOSE_STYLE) else ("nose/" + nose_style),
		"mouth_patch": "" if (is_planar_dragon or mouth_style == DEFAULT_MOUTH_STYLE) else ("mouth/" + mouth_style),
		"mark_patch": mark_key,
		"face_accessory": face_acc,
		"species_crest": species_crest_key,
	}
	if not hair.is_empty():
		for variant: String in VARIANTS:
			keys[variant] = hair + "/" + variant

	var parts := {}
	for slot: String in keys:
		var key := str(keys[slot])
		if key.is_empty():
			continue
		if slot == "eye_patch":
			continue
		parts[slot] = _geometry(key, face_style)
		if parts[slot].is_empty():
			return {"ok": false, "error": "missing_studio_part", "key": key, "face_style": face_style}

	var eyes := _geometry(eye_id, face_style)
	if eyes.is_empty():
		return {"ok": false, "error": "missing_studio_eye", "key": eye_id, "face_style": face_style}
	if use_default_eye_shape:
		parts.face = parts.face.duplicate()
		parts.face.merge(eyes)
		keys.face += "/" + eye_id
	else:
		parts["eye_patch"] = eyes

	for slot_k: String in keys:
		if not str(keys[slot_k]).is_empty():
			keys[slot_k] = face_style + "::" + str(keys[slot_k])

	return {
		"ok": true,
		"face_style": face_style,
		"face": face,
		"hair": hair,
		"mark": mark,
		"eye_shape": eye_shape,
		"nose_style": nose_style,
		"mouth_style": mouth_style,
		"face_accessory": face_acc,
		"face_y_offset_v": face_y_offset_v(face, face_style),
		"parts": parts,
		"keys": keys,
	}


func apply_to(rig: AvatarRig, recipe: Dictionary, prepared: Dictionary, chin_y := 1.565) -> Dictionary:
	var face_style: String = str(prepared.get("face_style", DEFAULT_FACE_STYLE))
	var face: String = prepared.face
	var hair: String = prepared.hair
	var mark: String = prepared.mark
	var eye_shape: String = str(prepared.get("eye_shape", DEFAULT_EYE_SHAPE))
	var nose_style: String = str(prepared.get("nose_style", DEFAULT_NOSE_STYLE))
	var mouth_style: String = str(prepared.get("mouth_style", DEFAULT_MOUTH_STYLE))
	var face_acc: String = str(prepared.get("face_accessory", ""))
	var y_offset_m: float = float(prepared.get("face_y_offset_v", 0)) * 0.01 * 0.91
	var parts: Dictionary = prepared.parts
	var keys: Dictionary = prepared["keys"]
	var skin := Color.from_string(recipe.get("skinToneHex", ""), Color("#ce9d77"))
	var locks := Color.from_string(recipe.get("hairColorHex", ""), Color("#563c30"))
	var iris := Color.from_string(recipe.get("eyeIrisHex", ""), Color("#819ea7"))
	var brow := Color.from_string(recipe.get("eyebrowColorHex", ""), locks)
	var beard := Color.from_string(recipe.get("beardColorHex", ""), locks)
	rig.set_palette_overrides({"skin_living": skin, "hair": locks, "eye_iris": iris, "brow": brow, "beard": beard}, false)
	var palette := {"skin_living": skin, "eyelid_skin": skin, "eye_iris": iris, "fur": locks}

	if hair.is_empty():
		rig.detach_modular_part("hair", true)
	else:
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
			var hair_root := rig.get_modular_part("hair")
			if not hair_root:
				continue
			node = hair_root.get_node(slot.replace(".", "_"))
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
		var pos := chin - rig.skeleton.get_bone_global_rest(bone_index).origin - parent_offset
		if slot in Y_OFFSET_SLOTS:
			pos.y += y_offset_m
		node.position = pos
		node.scale.y = 0.91
		if node.get_meta("part_id", "") != keys[slot]:
			for child in node.get_children():
				child.free()
			node.set_meta("part_id", keys[slot])
			for channel: String in parts[slot]:
				var segment := MeshInstance3D.new()
				segment.name = channel
				segment.mesh = parts[slot][channel]
				segment.material_override = _material_for_channel(channel)
				node.add_child(segment)
		for segment: MeshInstance3D in node.get_children():
			var mat := segment.material_override as StandardMaterial3D
			var ch := str(segment.name)
			var color: Color = palette.get(ch, Color.WHITE)
			if slot == "brow":
				color = brow
			if slot == "beard" and ch == "fur":
				color = beard
			mat.albedo_color = color
	return {
		"ok": true,
		"face_style": face_style,
		"face": face,
		"hair": hair,
		"mark": mark,
		"eye_shape": eye_shape,
		"nose_style": nose_style,
		"mouth_style": mouth_style,
		"face_accessory": face_acc,
		"parts": parts.keys(),
	}
