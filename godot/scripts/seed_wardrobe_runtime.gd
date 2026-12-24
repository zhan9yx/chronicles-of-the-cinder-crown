class_name SeedWardrobeRuntime
extends RefCounted

## Phase 1 records neutral fit for every race and asset. A separate bake proves
## which authored segments can actually be loaded onto the default race model.
const MATRIX_PATH := "res://data/wardrobe_index_v1.json"
const BAKE_PATH := "res://data/wardrobe_runtime_v1.json"
const AASIMAR := "c2_rc_race_dawn_aasimar"
const HALO_NODE := "R6AasimarHalo"
const MAX_BAKE_BYTES := 32 * 1024 * 1024
const MAX_CACHED_VISUALS := 24
const STUDIO_SLOTS: Array[String] = ["headwear_hat", "face_accessory", "upper_outfit",
	"lower_outfit", "waist_ornament", "cloak_backpiece", "footwear_shoes"]

static var _loaded := false
static var _cases: Dictionary = {} # asset id -> source descriptor and per-race evidence
static var _races: Dictionary = {}
static var _bake: Dictionary = {}
static var _visual_cache: Dictionary = {}


static func _read_index() -> void:
	if _loaded:
		return
	_loaded = true
	if not FileAccess.file_exists(MATRIX_PATH):
		return
	var source := FileAccess.get_file_as_string(MATRIX_PATH)
	var matrix: Variant = JSON.parse_string(source)
	if not matrix is Dictionary or int(matrix.get("schemaVersion", 0)) != 1:
		return
	for race: Dictionary in matrix.get("races", []):
		_races[str(race["id"])] = race
	for item: Dictionary in matrix.get("wearables", []):
		var by_race := {}
		for row: Dictionary in item.get("compatibility", []):
			by_race[str(row["raceId"])] = row
		_cases[str(item["id"])] = {"item": item, "by_race": by_race}
	if not FileAccess.file_exists(BAKE_PATH):
		return
	var bake: Variant = JSON.parse_string(FileAccess.get_file_as_string(BAKE_PATH))
	if bake is Dictionary and int(bake.get("schema", 0)) == 1 and bake.get("phase1_sha256") == source.sha256_text():
		_bake = bake


static func has_item(asset_id: String) -> bool:
	_read_index()
	return _cases.has(asset_id)


static func _baked_item(asset_id: String) -> Dictionary:
	return _bake.get("items", {}).get(asset_id, {})


static func _baked_race(race_id: String) -> Dictionary:
	return _bake.get("races", {}).get(race_id, {})


static func fitted_profile(race_id: String) -> Dictionary:
	_read_index()
	var race := _baked_race(race_id)
	if race.get("restricted", true) or not _path_exists(race.get("fitted_body", {}).get("mesh", "")):
		return {}
	var profile: Dictionary = race.shape.duplicate()
	profile.archetype = race.default_build
	profile.heightPermille = 1000
	return profile


static func _path_exists(path: String) -> bool:
	return path.begins_with("res://assets/wardrobe_r6/") and FileAccess.file_exists(path)


static func _matches_default_body(profile: Dictionary, known: Dictionary) -> bool:
	var default_build: String = str(known.get("default_build", ""))
	var build: String = str(profile.get("buildId", profile.get("archetype", default_build)))
	if build != default_build:
		return false
	if not is_equal_approx(float(profile.get("heightScale", 1.0)), 1.0) or int(profile.get("heightPermille", 1000)) != 1000:
		return false
	var shape: Dictionary = known.get("shape", {})
	for key: String in shape:
		# A sparse recipe inherits the exact registered default build's dimensions.
		if profile.has(key) and int(profile[key]) != int(shape[key]):
			return false
	return true


static func inspect_fit(race_id: String, asset_id: String, host_slot: String = "", body_profile: Variant = {}) -> Dictionary:
	_read_index()
	var record: Dictionary = _cases.get(asset_id, {})
	var item: Dictionary = record.get("item", {})
	var row: Dictionary = record.get("by_race", {}).get(race_id, {})
	var baked := _baked_item(asset_id)
	var baked_race := _baked_race(race_id)
	var race: Dictionary = _races.get(race_id, {})
	var mount_slot := str(item.get("mountSlot", ""))
	var mount_slots: Array = ["foot.L", "foot.R"] if mount_slot == "footwear" else [mount_slot]
	if item.get("mountSlot") == null:
		mount_slots.clear()
	var item_slot := str(item.get("hostSlot", ""))
	var fit_status := str(row.get("status", "unverified"))
	var result := {
		"ok": false, "race_id": race_id, "id": asset_id, "asset_id": asset_id,
		"name_zh": str(baked.get("name_zh", asset_id)), "cultures": baked.get("cultures", []).duplicate(),
		"host_slot": item_slot, "mount_slots": mount_slots, "layer": int(item.get("layer") if item.get("layer") != null else 0),
		"fit_status": fit_status, "runtime_status": "unavailable", "reason": "",
		"dye_channels": baked.get("dye_channels", {}).duplicate(),
	}
	var pair: Dictionary = baked.get("pairs", {}).get(race_id, {})
	if item.is_empty():
		result.reason = "unknown_wardrobe_item"
	elif race.is_empty():
		result.reason = "unknown_wardrobe_race"
	elif not host_slot.is_empty() and item_slot != host_slot:
		result.reason = "wardrobe_host_slot_mismatch"
	elif race.get("profileModularity") == "needs_sculpt_split" and race_id != AASIMAR:
		result.reason = "species_split_required"
	elif fit_status not in ["native_fit", "adapted_fit"] and not bool(pair.get("ok", false)):
		result.reason = str(row.get("reason", fit_status))
	elif baked_race.is_empty() or baked.is_empty():
		result.reason = "missing_wardrobe_bake_index"
	elif not body_profile is Dictionary or not _matches_default_body(body_profile, baked_race):
		result.reason = "unverified_body_profile"
	elif not bool(pair.get("ok", false)):
		result.reason = str(pair.get("reason", baked.get("reason", "runtime_fit_unverified")))
	elif not _path_exists(str(baked.get("bake", ""))) or not _path_exists(str(baked_race.get("fitted_body", {}).get("mesh", ""))):
		result.reason = "missing_wardrobe_mesh"
	else:
		result.ok = true
		result.runtime_status = str(pair.get("status", fit_status))
	return result


static func options_for(race_id: String, host_slot: String, body_profile: Variant = {}) -> Array[Dictionary]:
	_read_index()
	var options: Array[Dictionary] = []
	for id: String in _cases:
		var item: Dictionary = _cases[id]["item"]
		if str(item.get("hostSlot", "")) == host_slot:
			options.append(inspect_fit(race_id, id, host_slot, body_profile))
	return options


static func conflict_reason(first_asset: String, second_asset: String) -> String:
	_read_index()
	var low := first_asset if first_asset < second_asset else second_asset
	var high := second_asset if first_asset < second_asset else first_asset
	if _bake.get("mutually_exclusive", {}).get(low, []).has(high):
		return "wardrobe_layer_intersection"
	return ""


static func _dyes_for(asset_id: String, supplied: Dictionary) -> Dictionary:
	var allowed: Array = _baked_item(asset_id).get("dye_channels", {}).values()
	var normalized := {}
	for channel: String in ["primary_dye", "secondary_dye"]:
		var short := "primary" if channel == "primary_dye" else "secondary"
		var value := str(supplied.get(channel, supplied.get(short, supplied.get("cloth_" + short, ""))))
		if allowed.has(channel) and not value.is_empty() and Color.html_is_valid(value):
			normalized[channel] = "#" + Color.html(value).to_html(false)
	return normalized


static func make_mount_plan(race_id: String, asset_id: String, instance_id: String, host_slot: String = "",
		dyes: Dictionary = {}, body_profile: Variant = {}) -> Dictionary:
	var result := inspect_fit(race_id, asset_id, host_slot, body_profile)
	if not result.ok:
		return result
	if instance_id.strip_edges().is_empty():
		return {"ok": false, "reason": "missing_wardrobe_instance_id", "asset_id": asset_id}
	var baked := _baked_item(asset_id)
	var bone: String = str(baked["bind_bone"])
	var resolved_dyes := _dyes_for(asset_id, dyes)
	result.plan = {
		"item_id": asset_id, "item_instance_id": instance_id, "host_slot": result.host_slot,
		"mount_slots": result.mount_slots, "layer": result.layer, "opt_tier": "G-OPT1", "required_bones": [bone],
		"bone_parts": [{"part_id": "authored", "bone": bone, "mesh_resource_or_glb": baked["bake"]}],
		"palette_overrides": resolved_dyes,
		"r6_wardrobe": {"race_id": race_id, "body_profile": body_profile.duplicate(true)},
	}
	return result


## Produce the scene staging data from canonical asset identity and re-run fit
## after loading a saved plan. Never trust a saved mesh path or mount slot.
static func resolve_plan_for_rig(plan: Dictionary, skeleton: Skeleton3D) -> Dictionary:
	var source: Variant = plan.get("r6_wardrobe")
	if not source is Dictionary or skeleton == null:
		return {"ok": false, "reason": "missing_wardrobe_rig"}
	var result := make_mount_plan(str(source.get("race_id", "")), str(plan.get("item_id", "")),
		str(plan.get("item_instance_id", "")), str(plan.get("host_slot", "")),
		plan.get("palette_overrides", {}), source.get("body_profile", {}))
	if not result.ok:
		return result
	var part: Dictionary = result.plan.bone_parts[0]
	var index := skeleton.find_bone(str(part["bone"]))
	if index < 0:
		return {"ok": false, "reason": "missing_wardrobe_bind_bone"}
	var inverse := skeleton.get_bone_global_rest(index).affine_inverse()
	if not inverse.basis.is_equal_approx(Basis.IDENTITY):
		return {"ok": false, "reason": "unverified_wardrobe_rest_basis"}
	var template := _visual_template(str(part["mesh_resource_or_glb"]))
	if template == null:
		return {"ok": false, "reason": "invalid_wardrobe_mesh"}
	part.mesh_resource_or_glb = template
	part.local_offset = inverse.origin
	return result


## The fitted shell keeps its own materials. Override only declared textile
## surfaces, per instance, with the authored vertex colours still active.
static func apply_dyes_to_mount(node: Node, asset_id: String, dyes: Dictionary) -> void:
	var channels: Dictionary = _baked_item(asset_id).get("dye_channels", {})
	var pending: Array[Node] = [node]
	node.set_meta("wardrobe_sync_managed", true)
	node.set_meta("r6_wardrobe_asset_id", asset_id)
	while not pending.is_empty():
		var current: Node = pending.pop_back()
		pending.append_array(current.get_children())
		if not current is MeshInstance3D or current.mesh == null:
			continue
		for surface: int in range(current.mesh.get_surface_count()):
			var authored: Material = current.mesh.surface_get_material(surface)
			if not authored is StandardMaterial3D:
				continue
			var channel: String = str(channels.get(authored.resource_name, ""))
			if not dyes.has(channel):
				if current.get_surface_override_material(surface) != null:
					current.set_surface_override_material(surface, null)
				continue
			var tinted: StandardMaterial3D = authored.duplicate()
			tinted.albedo_color = Color.html(str(dyes[channel]))
			current.set_surface_override_material(surface, tinted)


static func validate_outfit(body_recipe: Dictionary, outfit: Dictionary) -> Dictionary:
	var race_id := str(body_recipe.get("raceId", body_recipe.get("race_id", "")))
	var raw: Variant = body_recipe.get("bodyProfile", {})
	if not raw is Dictionary:
		return {"ok": false, "reason": "unverified_body_profile"}
	var body: Dictionary = raw.duplicate()
	if body_recipe.has("heightScale"):
		body["heightScale"] = body_recipe["heightScale"]
	var accepted: Array[String] = []
	for slot: String in outfit:
		var pick: Variant = outfit[slot]
		if not pick is Dictionary:
			return {"ok": false, "reason": "invalid_wardrobe_selection", "host_slot": slot}
		var id := str(pick.get("asset_id", ""))
		if id.is_empty():
			continue
		var fit := inspect_fit(race_id, id, slot, body)
		if not fit.ok:
			return fit
		for prior: String in accepted:
			if not conflict_reason(prior, id).is_empty():
				return {"ok": false, "reason": "wardrobe_layer_intersection", "asset_id": id, "against": prior}
		accepted.append(id)
	return {"ok": true, "asset_ids": accepted}


static func _load_visual(path: String) -> Node3D:
	if not _path_exists(path):
		return null
	var envelope: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	if not envelope is Dictionary:
		return null
	var size: int = int(envelope.get("bytes", 0))
	if size < 20 or size > MAX_BAKE_BYTES:
		return null
	var packed := Marshalls.base64_to_raw(str(envelope.get("glbGzip", "")))
	if packed.is_empty():
		return null
	var bytes := packed.decompress(size, FileAccess.COMPRESSION_GZIP)
	if bytes.size() != size:
		return null
	var hash := HashingContext.new()
	hash.start(HashingContext.HASH_SHA256)
	hash.update(bytes)
	if hash.finish().hex_encode() != str(envelope.get("sha256", "")):
		return null
	var document := GLTFDocument.new()
	var state := GLTFState.new()
	if document.append_from_buffer(bytes, path.get_base_dir(), state) != OK:
		return null
	return document.generate_scene(state) as Node3D


static func _visual_template(path: String) -> PackedScene:
	if _visual_cache.has(path):
		return _visual_cache[path]
	var source := _load_visual(path)
	if source == null:
		return null
	var children: Array[Node] = source.get_children()
	while not children.is_empty():
		var child: Node = children.pop_back()
		child.owner = source
		children.append_array(child.get_children())
	var template := PackedScene.new()
	var packed := template.pack(source) == OK
	source.free()
	if not packed:
		return null
	if _visual_cache.size() >= MAX_CACHED_VISUALS:
		_visual_cache.erase(_visual_cache.keys()[0])
	_visual_cache[path] = template
	return template


static func _bind_mesh(anchor: BoneAttachment3D, mesh: MeshInstance3D, skeleton: Skeleton3D, bone: String) -> void:
	var index := skeleton.find_bone(bone)
	anchor.bone_name = bone
	var instance := MeshInstance3D.new()
	instance.name = mesh.name
	instance.mesh = mesh.mesh
	instance.transform = skeleton.get_bone_global_rest(index).affine_inverse() * mesh.transform
	anchor.add_child(instance)


static func make_species_body(race_id: String, bare: bool = false, skeleton: Skeleton3D = null) -> Node3D:
	_read_index()
	var features: Dictionary = _baked_race(race_id).get("species_features", {})
	var path: String = str(features.get("bare_body" if bare else "dressed_body", ""))
	var bindings: Dictionary = features.get("bare_bones" if bare else "dressed_bones", {})
	return _make_fitted_body(path, bindings, skeleton, AASIMAR)


static func make_fitted_body(race_id: String, skeleton: Skeleton3D) -> Node3D:
	_read_index()
	var shape: Dictionary = _baked_race(race_id).get("fitted_body", {})
	return _make_fitted_body(str(shape.get("mesh", "")), shape.get("bones", {}), skeleton, race_id)


static func _make_fitted_body(path: String, bindings: Dictionary, skeleton: Skeleton3D, race_id: String) -> Node3D:
	var template := _visual_template(path)
	if template == null:
		return null
	var source := template.instantiate() as Node3D
	source.set_meta("r6_body_race_id", race_id)
	source.set_meta("r6_halo_detached", race_id == AASIMAR)
	source.set_meta("preserve_authored_materials", true)
	if skeleton == null:
		return source
	var body := Node3D.new()
	body.name = "R6FittedBody"
	body.set_meta("r6_body_race_id", race_id)
	body.set_meta("r6_halo_detached", race_id == AASIMAR)
	body.set_meta("preserve_authored_materials", true)
	for part_name: String in bindings:
		var bone: String = bindings[part_name]
		var mesh := source.find_child(part_name, true, false) as MeshInstance3D
		if skeleton.find_bone(bone) < 0 or mesh == null or mesh.mesh == null:
			body.free()
			source.free()
			return null
		var anchor := BoneAttachment3D.new()
		anchor.name = part_name + "Mount"
		anchor.use_external_skeleton = true
		anchor.external_skeleton = NodePath("../..")
		_bind_mesh(anchor, mesh, skeleton, bone)
		body.add_child(anchor)
	source.free()
	return body # Caller adds this to the supplied skeleton.


static func clear_species_features(skeleton: Skeleton3D) -> void:
	if skeleton == null:
		return
	var old := skeleton.get_node_or_null(HALO_NODE)
	if old != null:
		old.free()


static func mount_species_features(avatar_root: Node3D, skeleton: Skeleton3D, race_id: String) -> Dictionary:
	if race_id != AASIMAR:
		clear_species_features(skeleton)
		return {"ok": true, "applied": false}
	if avatar_root == null or skeleton == null or skeleton.find_bone("head") < 0:
		return {"ok": false, "reason": "missing_species_head_bone"}
	var fitted := skeleton.get_node_or_null("R6FittedBody")
	var detached := bool(avatar_root.get_meta("r6_halo_detached", false)) or (fitted != null and bool(fitted.get_meta("r6_halo_detached", false)))
	if not detached:
		return {"ok": false, "reason": "aasimar_body_with_welded_halo"}
	_read_index()
	var features: Dictionary = _baked_race(race_id).get("species_features", {})
	var previous := skeleton.get_node_or_null(HALO_NODE)
	if previous != null:
		return {"ok": true, "applied": true, "node": previous, "shoulder_half_width_m": features.get("shoulder_half_width_m")}
	var template := _visual_template(str(features.get("halo", "")))
	if template == null:
		return {"ok": false, "reason": "missing_aasimar_halo_mesh"}
	var source := template.instantiate() as Node3D
	var mesh := source.find_child("Halo", true, false) as MeshInstance3D
	if source is MeshInstance3D and source.name == "Halo":
		mesh = source
	if mesh == null or mesh.mesh == null:
		source.free()
		return {"ok": false, "reason": "invalid_aasimar_halo_mesh"}
	var anchor := BoneAttachment3D.new()
	anchor.name = HALO_NODE
	anchor.set_meta("floating_accent_id", features.get("id"))
	anchor.set_meta("wardrobe_sync_managed", true)
	anchor.set_meta("preserve_authored_materials", true)
	_bind_mesh(anchor, mesh, skeleton, "head")
	source.free()
	skeleton.add_child(anchor)
	return {"ok": true, "applied": true, "node": anchor, "shoulder_half_width_m": features.get("shoulder_half_width_m")}
