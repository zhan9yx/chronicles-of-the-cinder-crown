extends RefCounted

## Built surfaces publish their actual footprints and receive local contact decals.
const FOOTPRINT_META: StringName = &"ground_vegetation_exclusions"
const RECEIVER_LAYER: int = 1 << 14

## RTX 4060 GroundSeam Decal Budget & Tier Distance Fade Cutoffs:
## Cap active viewport GroundSeam decals to <= 128 prioritizing nearest seams.
const MAX_ACTIVE_GROUND_SEAM_DECALS: int = 128
const DEFAULT_MAX_SEGMENT_LENGTH_M: float = 18.0
const MERGE_ADJACENT_GAP_TOL_M: float = 0.65
const MERGE_ADJACENT_Y_TOL_M: float = 0.35
const MERGE_ADJACENT_MAX_SPAN_M: float = 24.0

const TIER_FADE_PROFILES: Dictionary = {
	"Low": {"begin": 30.0, "length": 15.0, "cutoff": 45.0},
	"Medium": {"begin": 30.0, "length": 15.0, "cutoff": 45.0},
	"High": {"begin": 52.0, "length": 23.0, "cutoff": 75.0},
	"Ultra": {"begin": 70.0, "length": 25.0, "cutoff": 95.0},
}

const BIOME_SEAM_TINTS: Dictionary = {
	"grass_moss": Color(0.30, 0.39, 0.21, 1.0),
	"damp_earth": Color(0.32, 0.25, 0.17, 1.0),
	"desert_sand": Color(0.66, 0.56, 0.39, 1.0),
	"alpine_snow_drift": Color(0.84, 0.88, 0.93, 1.0),
	"urban_cobble_grime": Color(0.26, 0.23, 0.19, 1.0),
}

static var _contact_texture: Texture2D
static var _seam_texture: Texture2D
static var _registered_seam_ids: Dictionary = {}  # instance_id (int) -> true
static var _active_quality_tier: String = "High"
static var _last_budget_cam_pos: Vector3 = Vector3.INF
static var _max_active_decals: int = MAX_ACTIVE_GROUND_SEAM_DECALS


static func clear_static_cache() -> void:
	_contact_texture = null
	_seam_texture = null
	_registered_seam_ids.clear()
	_active_quality_tier = "High"
	_last_budget_cam_pos = Vector3.INF
	_max_active_decals = MAX_ACTIVE_GROUND_SEAM_DECALS


static func normalize_quality_tier(raw_tier: String) -> String:
	var clean: String = raw_tier.strip_edges().to_lower()
	match clean:
		"low":
			return "Low"
		"medium", "med":
			return "Medium"
		"ultra":
			return "Ultra"
		"high":
			return "High"
		_:
			return _active_quality_tier if TIER_FADE_PROFILES.has(_active_quality_tier) else "High"


static func get_tier_fade_params(quality_tier: String = "") -> Dictionary:
	var norm: String = normalize_quality_tier(quality_tier)
	var prof: Dictionary = TIER_FADE_PROFILES.get(norm, TIER_FADE_PROFILES["High"]) as Dictionary
	return {
		"tier": norm,
		"begin": float(prof["begin"]),
		"length": float(prof["length"]),
		"cutoff": float(prof["cutoff"]),
	}


static func set_quality_tier(quality_tier: String) -> void:
	var norm: String = normalize_quality_tier(quality_tier)
	_active_quality_tier = norm
	if not _registered_seam_ids.is_empty():
		var fade: Dictionary = get_tier_fade_params(norm)
		var begin_m: float = float(fade["begin"])
		var len_m: float = float(fade["length"])
		var stale: Array[int] = []
		for id_v: Variant in _registered_seam_ids.keys():
			var did: int = int(id_v)
			var obj: Object = instance_from_id(did)
			if obj == null or not is_instance_valid(obj) or not (obj is Decal):
				stale.append(did)
				continue
			var d: Decal = obj as Decal
			d.distance_fade_enabled = true
			d.distance_fade_begin = begin_m
			d.distance_fade_length = len_m
		for sid: int in stale:
			_registered_seam_ids.erase(sid)
		if _last_budget_cam_pos.is_finite():
			update_active_decal_budget(_last_budget_cam_pos, norm, _max_active_decals)


static func has_registered_seam_decals() -> bool:
	return not _registered_seam_ids.is_empty()


static func _register_seam_decal(decal: Decal) -> void:
	if decal == null:
		return
	var did: int = decal.get_instance_id()
	_registered_seam_ids[did] = true
	decal.set_meta(&"ground_seam_decal", true)


static func _enforce_spawn_cap_if_needed(reference_node: Node3D = null) -> void:
	if _registered_seam_ids.size() <= _max_active_decals:
		return
	var cam_pos: Vector3 = _last_budget_cam_pos
	if not cam_pos.is_finite() and reference_node != null and is_instance_valid(reference_node) and reference_node.is_inside_tree():
		var vp: Viewport = reference_node.get_viewport()
		if vp != null:
			var cam: Camera3D = vp.get_camera_3d()
			if is_instance_valid(cam):
				cam_pos = cam.global_position
	if cam_pos.is_finite():
		update_active_decal_budget(cam_pos, _active_quality_tier, _max_active_decals)
		return
	# No camera available yet: enforce strict <= MAX_ACTIVE_GROUND_SEAM_DECALS visible cap immediately.
	var active_seen: int = 0
	var stale: Array[int] = []
	for id_v: Variant in _registered_seam_ids.keys():
		var did: int = int(id_v)
		var obj: Object = instance_from_id(did)
		if obj == null or not is_instance_valid(obj) or not (obj is Decal):
			stale.append(did)
			continue
		var d: Decal = obj as Decal
		if d.visible:
			if active_seen < _max_active_decals:
				active_seen += 1
			else:
				d.visible = false
	for sid: int in stale:
		_registered_seam_ids.erase(sid)


## Prioritizes nearest GroundSeam decals around `camera_pos`, caps active visible
## decals strictly to <= `max_active` (clamped <= 128), and applies crisp per-tier
## distance fade cutoffs (45 m Low/Medium, 75 m High, 95 m Ultra).
static func update_active_decal_budget(
	camera_pos: Vector3,
	quality_tier: String = "",
	max_active: int = MAX_ACTIVE_GROUND_SEAM_DECALS
) -> Dictionary:
	var norm_tier: String = normalize_quality_tier(quality_tier)
	_active_quality_tier = norm_tier
	var cap: int = clampi(max_active, 0, MAX_ACTIVE_GROUND_SEAM_DECALS)
	_max_active_decals = cap
	if camera_pos.is_finite():
		_last_budget_cam_pos = camera_pos

	var fade: Dictionary = get_tier_fade_params(norm_tier)
	var fade_begin: float = float(fade["begin"])
	var fade_len: float = float(fade["length"])
	var fade_cutoff: float = float(fade["cutoff"])
	var cull_dist_sq: float = (fade_cutoff + 2.0) * (fade_cutoff + 2.0)

	var stale: Array[int] = []
	var candidates: Array[Dictionary] = []
	var total_live: int = 0
	var culled_far: int = 0

	for id_v: Variant in _registered_seam_ids.keys():
		var did: int = int(id_v)
		var obj: Object = instance_from_id(did)
		if obj == null or not is_instance_valid(obj) or not (obj is Decal):
			stale.append(did)
			continue
		var d: Decal = obj as Decal
		total_live += 1
		d.distance_fade_enabled = true
		d.distance_fade_begin = fade_begin
		d.distance_fade_length = fade_len
		var pos: Vector3 = d.global_position if d.is_inside_tree() else d.position
		var dist_sq: float = camera_pos.distance_squared_to(pos) if camera_pos.is_finite() else 0.0
		if camera_pos.is_finite() and dist_sq > cull_dist_sq:
			d.visible = false
			culled_far += 1
			continue
		candidates.append({"decal": d, "dist_sq": dist_sq})

	for sid: int in stale:
		_registered_seam_ids.erase(sid)

	if candidates.size() > cap:
		candidates.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
			return float(a["dist_sq"]) < float(b["dist_sq"])
		)

	var active_count: int = 0
	var culled_cap: int = 0
	for idx: int in range(candidates.size()):
		var d: Decal = candidates[idx]["decal"] as Decal
		if idx < cap:
			d.visible = true
			active_count += 1
		else:
			d.visible = false
			culled_cap += 1

	return {
		"registered": total_live,
		"active": active_count,
		"culled": culled_far + culled_cap,
		"culled_far": culled_far,
		"culled_cap": culled_cap,
		"cap": cap,
		"tier": norm_tier,
		"fade_begin_m": fade_begin,
		"fade_length_m": fade_len,
		"fade_cutoff_m": fade_cutoff,
	}


static func get_active_decal_stats() -> Dictionary:
	var stale: Array[int] = []
	var live: int = 0
	var active: int = 0
	for id_v: Variant in _registered_seam_ids.keys():
		var did: int = int(id_v)
		var obj: Object = instance_from_id(did)
		if obj == null or not is_instance_valid(obj) or not (obj is Decal):
			stale.append(did)
			continue
		live += 1
		var d: Decal = obj as Decal
		if d.visible and (not d.is_inside_tree() or d.is_visible_in_tree()):
			active += 1
	for sid: int in stale:
		_registered_seam_ids.erase(sid)
	var fade: Dictionary = get_tier_fade_params(_active_quality_tier)
	return {
		"registered": live,
		"active": active,
		"cap": _max_active_decals,
		"tier": str(fade["tier"]),
		"fade_cutoff_m": float(fade["cutoff"]),
	}


## Cleanly merges collinear adjacent short GroundSeam decals directly under `container`
## when they share material/tint/layer/elevation and fit within `max_merged_length_m`.
## Never merges perpendicular corner seams or incompatible tints; frees merged duplicates.
static func merge_adjacent_seam_decals(
	container: Node3D,
	max_merged_length_m: float = MERGE_ADJACENT_MAX_SPAN_M
) -> Dictionary:
	if container == null or not is_instance_valid(container):
		return {"before": 0, "after": 0, "merged": 0}
	var decals: Array[Decal] = []
	for ch: Node in container.get_children():
		if ch is Decal and bool(ch.get_meta(&"ground_seam_decal", false)):
			decals.append(ch as Decal)
	var before_cnt: int = decals.size()
	if before_cnt < 2:
		return {"before": before_cnt, "after": before_cnt, "merged": 0}

	var max_span: float = maxf(max_merged_length_m, 4.0)
	var consumed: Dictionary = {}
	var merged_count: int = 0
	var i: int = 0
	while i < decals.size():
		var a: Decal = decals[i]
		i += 1
		if not is_instance_valid(a) or consumed.has(a.get_instance_id()):
			continue
		var dir_a: Vector2 = Vector2(a.basis.x.x, a.basis.x.z)
		if dir_a.length_squared() < 1e-4:
			continue
		dir_a = dir_a.normalized()
		var perp_a := Vector2(-dir_a.y, dir_a.x)
		var pos_a2 := Vector2(a.position.x, a.position.z)
		var group: Array[Decal] = [a]

		for j: int in range(i, decals.size()):
			var b: Decal = decals[j]
			if not is_instance_valid(b) or consumed.has(b.get_instance_id()):
				continue
			if a.cull_mask != b.cull_mask or a.texture_albedo != b.texture_albedo:
				continue
			if absf(a.position.y - b.position.y) > MERGE_ADJACENT_Y_TOL_M:
				continue
			if absf(a.size.z - b.size.z) > 0.15:
				continue
			if not _colors_match(a.modulate, b.modulate, 0.02):
				continue
			var dir_b: Vector2 = Vector2(b.basis.x.x, b.basis.x.z)
			if dir_b.length_squared() < 1e-4:
				continue
			dir_b = dir_b.normalized()
			if absf(dir_a.dot(dir_b)) < 0.995:
				continue
			var delta2: Vector2 = Vector2(b.position.x, b.position.z) - pos_a2
			if absf(delta2.dot(perp_a)) > 0.20:
				continue
			group.append(b)

		if group.size() < 2:
			continue

		var items: Array[Dictionary] = []
		for d: Decal in group:
			var p2 := Vector2(d.position.x, d.position.z)
			var t_mid: float = (p2 - pos_a2).dot(dir_a)
			var half_len: float = d.size.x * 0.5
			items.append({
				"decal": d,
				"t0": t_mid - half_len,
				"t1": t_mid + half_len,
			})
		items.sort_custom(func(x: Dictionary, y: Dictionary) -> bool:
			return float(x["t0"]) < float(y["t0"])
		)

		var cur_d: Decal = items[0]["decal"] as Decal
		var cur_t0: float = float(items[0]["t0"])
		var cur_t1: float = float(items[0]["t1"])
		var cur_y: float = cur_d.position.y
		var cur_lat: float = (Vector2(cur_d.position.x, cur_d.position.z) - pos_a2).dot(perp_a)
		var cur_w: float = cur_d.size.z
		var cur_h: float = cur_d.size.y
		var cur_cnt: int = 1
		consumed[cur_d.get_instance_id()] = true

		for k: int in range(1, items.size()):
			var nxt_d: Decal = items[k]["decal"] as Decal
			var nxt_t0: float = float(items[k]["t0"])
			var nxt_t1: float = float(items[k]["t1"])
			var gap: float = nxt_t0 - cur_t1
			var new_t1: float = maxf(cur_t1, nxt_t1)
			var combined_len: float = new_t1 - cur_t0
			if gap <= MERGE_ADJACENT_GAP_TOL_M and combined_len <= max_span:
				cur_t1 = new_t1
				cur_y = (cur_y * float(cur_cnt) + nxt_d.position.y) / float(cur_cnt + 1)
				cur_w = maxf(cur_w, nxt_d.size.z)
				cur_h = maxf(cur_h, nxt_d.size.y)
				cur_cnt += 1
				var new_mid_t: float = (cur_t0 + cur_t1) * 0.5
				var new_pos2: Vector2 = pos_a2 + dir_a * new_mid_t + perp_a * cur_lat
				cur_d.position = Vector3(new_pos2.x, cur_y, new_pos2.y)
				cur_d.basis = Basis(Vector3(dir_a.x, 0.0, dir_a.y), Vector3.UP, Vector3(-dir_a.y, 0.0, dir_a.x))
				cur_d.size = Vector3(combined_len, cur_h, cur_w)
				var nxt_id: int = nxt_d.get_instance_id()
				consumed[nxt_id] = true
				_registered_seam_ids.erase(nxt_id)
				if nxt_d.get_parent() != null:
					nxt_d.get_parent().remove_child(nxt_d)
				nxt_d.free()
				merged_count += 1
			else:
				cur_d = nxt_d
				cur_t0 = nxt_t0
				cur_t1 = nxt_t1
				cur_y = cur_d.position.y
				cur_lat = (Vector2(cur_d.position.x, cur_d.position.z) - pos_a2).dot(perp_a)
				cur_w = cur_d.size.z
				cur_h = cur_d.size.y
				cur_cnt = 1
				consumed[cur_d.get_instance_id()] = true

	return {
		"before": before_cnt,
		"after": before_cnt - merged_count,
		"merged": merged_count,
	}


static func _colors_match(a: Color, b: Color, tol: float) -> bool:
	return (
		absf(a.r - b.r) <= tol
		and absf(a.g - b.g) <= tol
		and absf(a.b - b.b) <= tol
		and absf(a.a - b.a) <= tol
	)


static func collect_vegetation_exclusions(root: Node) -> Array[Dictionary]:
	var records: Array[Dictionary] = []
	if root != null:
		_collect_footprints(root, Transform3D.IDENTITY, records)
	return records


static func _collect_footprints(node: Node, parent_transform: Transform3D, records: Array[Dictionary]) -> void:
	var xform: Transform3D = parent_transform
	if node is Node3D:
		var spatial: Node3D = node as Node3D
		xform = spatial.transform if spatial.top_level else parent_transform * spatial.transform
		if spatial.is_inside_tree():
			xform = spatial.global_transform
	if node.has_meta(FOOTPRINT_META):
		for record: Dictionary in node.get_meta(FOOTPRINT_META):
			var polygon: PackedVector2Array = PackedVector2Array()
			for point: Vector2 in record["polygon"]:
				var p: Vector3 = xform * Vector3(point.x, 0.0, point.y)
				polygon.append(Vector2(p.x, p.z))
			records.append({"polygon": polygon, "kind": record["kind"]})
	for child: Node in node.get_children():
		_collect_footprints(child, xform, records)


static func strip_footprint(a: Vector2, b: Vector2, half_width: float) -> PackedVector2Array:
	var direction: Vector2 = (b - a).normalized()
	var offset := Vector2(-direction.y, direction.x) * half_width
	return PackedVector2Array([a - offset, a + offset, b + offset, b - offset])


static func add_contact(
	parent: Node3D,
	contact_name: String,
	center: Vector3,
	direction: Vector2,
	length_m: float,
	width_m: float,
	vertical_m: float,
	opacity: float
) -> void:
	if direction.length_squared() < 0.001 or length_m < 0.3:
		return
	if _contact_texture == null:
		_contact_texture = _make_contact_texture()
	var tangent: Vector2 = direction.normalized()
	var decal := Decal.new()
	decal.name = contact_name
	decal.basis = Basis(Vector3(tangent.x, 0.0, tangent.y), Vector3.UP, Vector3(-tangent.y, 0.0, tangent.x))
	decal.position = center
	decal.size = Vector3(length_m, vertical_m, width_m)
	decal.texture_albedo = _contact_texture
	decal.modulate = Color(1.0, 1.0, 1.0, opacity)
	decal.cull_mask = RECEIVER_LAYER
	decal.normal_fade = 0.44
	decal.upper_fade = 0.75
	decal.lower_fade = 0.75
	var fade: Dictionary = get_tier_fade_params(_active_quality_tier)
	decal.distance_fade_enabled = true
	decal.distance_fade_begin = float(fade["begin"])
	decal.distance_fade_length = float(fade["length"])
	parent.add_child(decal, true)
	_register_seam_decal(decal)
	_enforce_spawn_cap_if_needed(parent)


static func _make_contact_texture() -> Texture2D:
	const WIDTH: int = 64
	const HEIGHT: int = 32
	var image := Image.create_empty(WIDTH, HEIGHT, false, Image.FORMAT_RGBA8)
	var grit := FastNoiseLite.new()
	grit.seed = 17
	grit.frequency = 0.13
	for y: int in HEIGHT:
		var across: float = absf(float(y) / float(HEIGHT - 1) * 2.0 - 1.0)
		for x: int in WIDTH:
			var along: float = absf(float(x) / float(WIDTH - 1) * 2.0 - 1.0)
			var grain: float = grit.get_noise_2d(float(x), float(y)) * 0.5 + 0.5
			var edge: float = 1.0 - smoothstep(0.46, 1.0, along)
			var falloff: float = 1.0 - smoothstep(0.04, 0.73 + grain * 0.24, across)
			var stain := Color(0.22, 0.17, 0.12, edge * falloff * lerpf(0.26, 0.72, grain))
			image.set_pixel(x, y, stain)
	image.generate_mipmaps()
	return ImageTexture.create_from_image(image)


static func resolve_biome_seam_tint(biome_tint: Variant) -> Color:
	if biome_tint is Color:
		return biome_tint as Color
	var key: String = str(biome_tint).strip_edges().to_lower()
	if BIOME_SEAM_TINTS.has(key):
		return BIOME_SEAM_TINTS[key] as Color
	if key.contains("snow") or key.contains("alpine") or key.contains("tundra") or key.contains("frost") or key.contains("glacier"):
		return BIOME_SEAM_TINTS["alpine_snow_drift"] as Color
	if key.contains("sand") or key.contains("desert") or key.contains("dune") or key.contains("steppe") or key.contains("canyon"):
		return BIOME_SEAM_TINTS["desert_sand"] as Color
	if key.contains("urban") or key.contains("cobble") or key.contains("capital") or key.contains("plaza") or key.contains("stone"):
		return BIOME_SEAM_TINTS["urban_cobble_grime"] as Color
	if key.contains("grass") or key.contains("moss") or key.contains("meadow") or key.contains("forest") or key.contains("marsh") or key.contains("fen"):
		return BIOME_SEAM_TINTS["grass_moss"] as Color
	return BIOME_SEAM_TINTS["damp_earth"] as Color


static func _normalize_seam_side_name(raw_side: Variant) -> String:
	var s: String = str(raw_side).strip_edges().to_lower()
	match s:
		"back", "-z", "n":
			return "north"
		"front", "+z", "s":
			return "south"
		"left", "-x", "w":
			return "west"
		"right", "+x", "e":
			return "east"
		_:
			return s


static func _make_seam_texture() -> Texture2D:
	const WIDTH: int = 64
	const HEIGHT: int = 32
	var image := Image.create_empty(WIDTH, HEIGHT, false, Image.FORMAT_RGBA8)
	var grit := FastNoiseLite.new()
	grit.seed = 41
	grit.frequency = 0.14
	for y: int in HEIGHT:
		var across: float = absf(float(y) / float(HEIGHT - 1) * 2.0 - 1.0)
		for x: int in WIDTH:
			var along: float = absf(float(x) / float(WIDTH - 1) * 2.0 - 1.0)
			var grain: float = grit.get_noise_2d(float(x), float(y)) * 0.5 + 0.5
			var edge: float = 1.0 - smoothstep(0.52, 1.0, along)
			var falloff: float = 1.0 - smoothstep(0.06, 0.72 + grain * 0.24, across)
			var shade: float = lerpf(0.76, 1.0, grain)
			var alpha: float = clampf(edge * falloff * lerpf(0.32, 0.82, grain), 0.0, 1.0)
			image.set_pixel(x, y, Color(shade, shade, shade, alpha))
	image.generate_mipmaps()
	return ImageTexture.create_from_image(image)


## Attaches lightweight biome-tinted perimeter ground-seam Decal strips around a
## building footprint AABB on RECEIVER_LAYER (1 << 14). Reusable across capitals,
## regional towns, and wilderness settlements with zero RID leaks on teardown.
static func attach_building_ground_seam_decals(
	parent: Node3D,
	footprint_aabb: AABB,
	biome_tint: Variant = "damp_earth",
	options: Dictionary = {}
) -> Array[Decal]:
	var created: Array[Decal] = []
	if parent == null:
		return created
	var size_x: float = footprint_aabb.size.x
	var size_z: float = footprint_aabb.size.z
	if size_x < 0.4 or size_z < 0.4:
		return created

	if _seam_texture == null:
		_seam_texture = _make_seam_texture()

	var tint: Color = resolve_biome_seam_tint(biome_tint)
	var opacity: float = clampf(float(options.get("opacity", 0.72)), 0.05, 1.0)
	var strip_width_m: float = clampf(float(options.get("strip_width_m", 1.25)), 0.4, 3.5)
	var slope_delta_m: float = maxf(0.0, float(options.get("slope_delta_m", 0.0)))
	var vertical_m: float = clampf(float(options.get("vertical_m", maxf(0.85, slope_delta_m + 0.75))), 0.4, 3.2)
	var outward_offset_m: float = clampf(float(options.get("outward_offset_m", 0.22)), -0.5, 1.2)
	var corner_overlap_m: float = clampf(float(options.get("corner_overlap_m", 0.45)), 0.0, 1.5)
	var base_y: float = float(options.get("base_y", footprint_aabb.position.y))
	var name_prefix: String = str(options.get("name_prefix", "GroundSeam"))
	var normal_fade: float = clampf(float(options.get("normal_fade", 0.48)), 0.05, 0.99)
	var tier_opt: String = str(options.get("quality_tier", ""))
	var tier_fade: Dictionary = get_tier_fade_params(tier_opt)
	var dist_begin: float = maxf(8.0, float(options.get("distance_fade_begin", float(tier_fade["begin"]))))
	var dist_len: float = maxf(4.0, float(options.get("distance_fade_length", float(tier_fade["length"]))))
	var max_seg_m: float = maxf(2.0, float(options.get("max_segment_length_m", DEFAULT_MAX_SEGMENT_LENGTH_M)))

	var skipped: Dictionary = {}
	for raw_list_key: String in ["skip_sides", "shared_wall_sides"]:
		var raw_list: Variant = options.get(raw_list_key, [])
		if raw_list is Array:
			for item: Variant in raw_list:
				skipped[_normalize_seam_side_name(item)] = true

	var min_x: float = footprint_aabb.position.x
	var max_x: float = min_x + size_x
	var min_z: float = footprint_aabb.position.z
	var max_z: float = min_z + size_z
	var cx: float = (min_x + max_x) * 0.5
	var cz: float = (min_z + max_z) * 0.5

	var sides: Array[Dictionary] = [
		{
			"name": "north",
			"center": Vector3(cx, base_y, min_z - outward_offset_m),
			"dir": Vector2(1.0, 0.0),
			"span": size_x + corner_overlap_m,
		},
		{
			"name": "south",
			"center": Vector3(cx, base_y, max_z + outward_offset_m),
			"dir": Vector2(1.0, 0.0),
			"span": size_x + corner_overlap_m,
		},
		{
			"name": "west",
			"center": Vector3(min_x - outward_offset_m, base_y, cz),
			"dir": Vector2(0.0, 1.0),
			"span": size_z + corner_overlap_m,
		},
		{
			"name": "east",
			"center": Vector3(max_x + outward_offset_m, base_y, cz),
			"dir": Vector2(0.0, 1.0),
			"span": size_z + corner_overlap_m,
		},
	]

	for side: Dictionary in sides:
		var side_name: String = str(side["name"])
		if skipped.has(side_name):
			continue
		var total_span: float = float(side["span"])
		if total_span < 0.35:
			continue
		var tangent: Vector2 = (side["dir"] as Vector2).normalized()
		var seg_count: int = maxi(1, int(ceili(total_span / max_seg_m)))
		var seg_len: float = total_span / float(seg_count)
		var base_center: Vector3 = side["center"] as Vector3
		var basis := Basis(Vector3(tangent.x, 0.0, tangent.y), Vector3.UP, Vector3(-tangent.y, 0.0, tangent.x))
		for seg_idx: int in seg_count:
			var offset_along: float = ((float(seg_idx) + 0.5) / float(seg_count) - 0.5) * total_span
			var seg_center: Vector3 = base_center + Vector3(tangent.x * offset_along, 0.0, tangent.y * offset_along)
			var decal := Decal.new()
			decal.name = "%s_%s" % [name_prefix, side_name] if seg_count == 1 else "%s_%s_%d" % [name_prefix, side_name, seg_idx]
			decal.basis = basis
			decal.position = seg_center
			decal.size = Vector3(seg_len, vertical_m, strip_width_m)
			decal.texture_albedo = _seam_texture
			decal.modulate = Color(tint.r, tint.g, tint.b, opacity)
			decal.cull_mask = RECEIVER_LAYER
			decal.normal_fade = normal_fade
			decal.upper_fade = 0.75
			decal.lower_fade = 0.75
			decal.distance_fade_enabled = true
			decal.distance_fade_begin = dist_begin
			decal.distance_fade_length = dist_len
			decal.set_meta(&"ground_seam_side", side_name)
			parent.add_child(decal, true)
			_register_seam_decal(decal)
			created.append(decal)

	if bool(options.get("merge_adjacent_in_parent", false)):
		merge_adjacent_seam_decals(parent, float(options.get("max_merged_length_m", MERGE_ADJACENT_MAX_SPAN_M)))
		var live_created: Array[Decal] = []
		for d: Decal in created:
			if is_instance_valid(d):
				live_created.append(d)
		created = live_created

	_enforce_spawn_cap_if_needed(parent)
	return created
