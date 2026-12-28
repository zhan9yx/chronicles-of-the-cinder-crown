extends RefCounted

## Built surfaces publish their actual footprints and receive local contact decals.
const FOOTPRINT_META: StringName = &"ground_vegetation_exclusions"
const RECEIVER_LAYER: int = 1 << 14

static var _contact_texture: Texture2D


static func clear_static_cache() -> void:
	_contact_texture = null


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
