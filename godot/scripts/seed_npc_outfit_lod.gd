extends RefCounted

## Use existing exported body LODs, native SurfaceTool batching for rigid
## clothing and ClothRig for cloth. Only transition work walks mounted nodes.
const NEAR_M := 12.0
const MID_M := 35.0
const FAR_M := 80.0
enum Band { NEAR, MID, FAR, CULLED }
## Crowd presentation (M3-05): hero rigs wear the whole 7-slot loadout, mid
## range rigs keep only the silhouette-defining layers.
const HERO_SLOTS: Array[String] = ["upper_outfit", "lower_outfit", "footwear_shoes",
		"waist_ornament", "cloak_backpiece", "headwear_hat", "face_accessory"]
const V7_HERO_SLOTS_8: Array[String] = ["upper_outfit", "lower_outfit", "footwear_shoes",
		"waist_ornament", "cloak_backpiece", "headwear_hat", "face_accessory", "gloves"]
const REDUCED_SLOTS: Array[String] = ["upper_outfit", "lower_outfit", "headwear_hat"]
const REDUCED_ANIM_STEP_S := 1.0 / 10.0


static func presentation_slots(hero: bool) -> Array[String]:
	if hero:
		return HERO_SLOTS
	return REDUCED_SLOTS


static func presentation_slots_v7(hero: bool) -> Array[String]:
	if hero:
		return V7_HERO_SLOTS_8
	return REDUCED_SLOTS


static func band(distance: float) -> int:
	if distance <= NEAR_M:
		return Band.NEAR
	if distance <= MID_M:
		return Band.MID
	return Band.FAR if distance <= FAR_M else Band.CULLED


static func invalidate(npc: Dictionary) -> void:
	# Replacing a resident can free its old rig before the cache is cleared.
	# A typed loop would cast the freed Object before is_instance_valid runs.
	for node: Variant in npc.get("_outfit_hidden", []):
		if is_instance_valid(node):
			node.show()
	for batch: Variant in npc.get("_outfit_batches", []):
		if is_instance_valid(batch):
			batch.free()
	npc["_outfit_hidden"] = []
	npc["_outfit_batches"] = []
	npc["outfit_lod"] = -1


static func update(npc: Dictionary, distance: float) -> int:
	var level := band(distance)
	if npc.get("outfit_lod", -1) == level:
		return level
	invalidate(npc)
	npc.outfit_lod = level
	npc._anim_accum = 0.0
	npc._anim_stepped_once = false
	var root: Node3D = npc.node
	if level == Band.CULLED:
		if root.visible:
			root.hide()
			npc["_outfit_culled"] = true
	elif npc.get("_outfit_culled", false):
		root.show()
		npc["_outfit_culled"] = false
	if level >= Band.FAR:
		for cloth: Variant in npc.get("_cloth_rigs", []):
			if is_instance_valid(cloth):
				cloth.set_lod_mode(ClothRig.LOD_SLEEP)
	if level == Band.CULLED:
		return level
	var lods: Dictionary = root.get_meta("lod_nodes", {})
	var body_level := level
	while body_level > 0 and lods.get(body_level, []).is_empty():
		body_level -= 1
	if not lods.get(body_level, []).is_empty():
		for index: int in lods:
			for node: Node3D in lods[index]:
				node.visible = index == body_level
	if level == Band.NEAR:
		return level
	var fitter: WearableFitter = npc.wearable_fitter
	if not is_instance_valid(fitter):
		return level
	for key: String in fitter.get_v2_mounted_summary().items:
		var record := fitter.get_v2_mount_record(key)
		var groups := {}
		for node: Node3D in record.mounted_nodes:
			if not node.visible:
				continue
			if record.host_slot == "face_accessory":
				_hide(npc, node)
			elif level == Band.FAR and node is BoneAttachment3D:
				_collect_rigid(groups, node)
		for group: Array in groups.values():
			if group.size() > 1:
				_batch(npc, group)
	return level


static func _hide(npc: Dictionary, node: Node3D) -> void:
	node.hide()
	npc._outfit_hidden.append(node)


static func _collect_rigid(groups: Dictionary, anchor: BoneAttachment3D) -> void:
	for part: Node in anchor.get_children():
		var mi := part as MeshInstance3D
		if mi == null or not mi.visible or mi.skin != null or not mi.mesh is ArrayMesh:
			continue
		var mesh := mi.mesh as ArrayMesh
		if mesh.get_surface_count() != 1 or mesh.surface_get_primitive_type(0) != Mesh.PRIMITIVE_TRIANGLES:
			continue
		var material := mi.material_override as ShaderMaterial
		if material == null or not material.has_meta("palette_owner_actor_id"):
			continue
		# Group only equal palette channels within a single garment. Keep atlas
		# textures and special materials on their original draw paths.
		if mesh.surface_get_material(0) != null or material.shader == null:
			continue
		var key := "%d/%s/%d" % [material.shader.get_instance_id(), mi.get_meta("palette_channel", ""), mesh.surface_get_format(0)]
		if not groups.has(key):
			groups[key] = []
		groups[key].append(mi)


static func _batch(npc: Dictionary, parts: Array) -> void:
	var root: Node3D = npc.node
	var inverse := root.global_transform.affine_inverse()
	var tool := SurfaceTool.new()
	for part: MeshInstance3D in parts:
		tool.append_from(part.mesh, 0, inverse * part.global_transform)
	var mesh := tool.commit()
	if mesh == null or mesh.get_surface_count() == 0:
		return
	var batch := MeshInstance3D.new()
	batch.name = "NpcOutfitBatch"
	batch.set_meta("v7_style_id", "teardown_v7_option3")
	batch.mesh = mesh
	batch.material_override = parts[0].material_override
	batch.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	root.add_child(batch)
	npc._outfit_batches.append(batch)
	for part: MeshInstance3D in parts:
		_hide(npc, part)
