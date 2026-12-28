extends RefCounted

## Built surfaces publish their actual footprints and receive local contact decals.
const FOOTPRINT_META: StringName = &"ground_vegetation_exclusions"
const RECEIVER_LAYER: int = 1 << 14

const BIOME_SEAM_TINTS: Dictionary = {
	"grass_moss": Color(0.30, 0.39, 0.21, 1.0),
	"damp_earth": Color(0.32, 0.25, 0.17, 1.0),
	"desert_sand": Color(0.66, 0.56, 0.39, 1.0),
	"alpine_snow_drift": Color(0.84, 0.88, 0.93, 1.0),
	"urban_cobble_grime": Color(0.26, 0.23, 0.19, 1.0),
}

static var _contact_texture: Texture2D
static var _seam_texture: Texture2D


static func clear_static_cache() -> void:
	_contact_texture = null
	_seam_texture = null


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
	decal.distance_fade_enabled = true
	decal.distance_fade_begin = 38.0
	decal.distance_fade_length = 22.0
	parent.add_child(decal, true)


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
	var dist_begin: float = maxf(8.0, float(options.get("distance_fade_begin", 42.0)))
	var dist_len: float = maxf(4.0, float(options.get("distance_fade_length", 24.0)))
	var max_seg_m: float = maxf(2.0, float(options.get("max_segment_length_m", 12.0)))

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
			created.append(decal)

	return created
