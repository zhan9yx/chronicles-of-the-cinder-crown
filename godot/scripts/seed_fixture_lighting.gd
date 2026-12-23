extends Node3D

const Solar = preload("res://scripts/city_lighting.gd")
const GROUP := &"seed_fixture_lighting"
const CELL_M := 24.0
const RESELECT_DISTANCE_M := 1.5
const TIER_POLICY := {
	"Low": {"omni_cap": 6, "visual_cap": 18, "omni_distance": 25.0, "visual_distance": 36.0},
	"Medium": {"omni_cap": 10, "visual_cap": 28, "omni_distance": 32.0, "visual_distance": 46.0},
	"High": {"omni_cap": 16, "visual_cap": 44, "omni_distance": 42.0, "visual_distance": 62.0},
	"Ultra": {"omni_cap": 24, "visual_cap": 64, "omni_distance": 52.0, "visual_distance": 76.0},
}
const MAX_VISUALS := 64

const LENS_SHADER := """
shader_type spatial;
render_mode unshaded, shadows_disabled;
varying vec4 fixture;
void vertex() {
	fixture = INSTANCE_CUSTOM;
}
void fragment() {
	ALBEDO = fixture.rgb * 0.14;
	EMISSION = mix(fixture.rgb, vec3(1.0, 0.79, 0.52), 0.26) * fixture.a * 2.4;
}
"""

const HALO_SHADER := """
shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled;
varying vec4 fixture;
void vertex() {
	fixture = INSTANCE_CUSTOM;
	vec4 center = VIEW_MATRIX * MODEL_MATRIX[3];
	MODELVIEW_MATRIX = mat4(
		vec4(length(MODEL_MATRIX[0].xyz), 0.0, 0.0, 0.0),
		vec4(0.0, length(MODEL_MATRIX[1].xyz), 0.0, 0.0),
		vec4(0.0, 0.0, 1.0, 0.0),
		center
	);
}
void fragment() {
	float radius = length(UV * 2.0 - 1.0);
	float glow = 1.0 - smoothstep(0.02, 1.0, radius);
	ALBEDO = fixture.rgb;
	ALPHA = fixture.a * glow * glow * 0.36;
}
"""

var _owners: Dictionary = {}
var _sockets: Dictionary = {}
var _cells: Dictionary = {}
var _omnis: Array[OmniLight3D] = []
var _lenses: MultiMeshInstance3D
var _halos: MultiMeshInstance3D
var _materials: Dictionary = {}
var _active: Array[Dictionary] = []
var _policy: Dictionary = TIER_POLICY.High
var _tier := "High"
var _last_viewer := Vector3.INF
var _solar_elevation_deg := 90.0
var _fixture_power := 0.0
var _dirty := true
var _deferred_refresh := false
var _selection_updates := 0


func _ready() -> void:
	add_to_group(GROUP)


func register_fixture(owner: Node3D, entry_id: String, placement_id: String, placement: Transform3D,
		sockets: Array[Dictionary], area: String) -> int:
	if sockets.is_empty() or not is_instance_valid(owner) or not owner.is_inside_tree() or not placement.is_finite():
		return 0
	var owner_id := owner.get_instance_id()
	if not _owners.has(owner_id):
		_owners[owner_id] = []
		owner.tree_exiting.connect(_remove_owner.bind(owner_id), CONNECT_ONE_SHOT)
		if not owner.visibility_changed.is_connected(_queue_refresh):
			owner.visibility_changed.connect(_queue_refresh)
	var owner_sockets: Array = _owners[owner_id]
	var added := 0
	for socket: Dictionary in sockets:
		var key := "%d/%s/%s" % [owner_id, placement_id, socket["id"]]
		if _sockets.has(key):
			continue
		var rec := socket.duplicate()
		rec["key"] = key
		rec["order_key"] = "%s/%s/%s/%s" % [owner.get_path(), entry_id, placement_id, socket["id"]]
		rec["entry_id"] = entry_id
		rec["placement_id"] = placement_id
		rec["area"] = area
		rec["placement"] = placement
		rec["owner"] = owner
		_sockets[key] = rec
		owner_sockets.append(key)
		_index_socket(rec, owner.global_transform)
		added += 1
	if added > 0:
		_queue_refresh()
	return added


func invalidate_owner(owner: Node3D) -> void:
	var owned: Array = _owners.get(owner.get_instance_id(), [])
	for key: String in owned:
		var rec: Dictionary = _sockets[key]
		_unindex_socket(rec)
		_index_socket(rec, owner.global_transform)
	if not owned.is_empty():
		_queue_refresh()


func _remove_owner(owner_id: int) -> void:
	for key: String in _owners.get(owner_id, []):
		_unindex_socket(_sockets[key])
		_sockets.erase(key)
	_owners.erase(owner_id)
	_queue_refresh()


func _index_socket(socket: Dictionary, owner_transform: Transform3D) -> void:
	var placement: Transform3D = owner_transform * (socket["placement"] as Transform3D)
	var world_pos: Vector3 = placement * (socket["position"] as Vector3)
	var halo_pos: Vector3 = placement * (socket["halo_position"] as Vector3)
	socket["world_transform"] = Transform3D(placement.basis, world_pos)
	socket["world_halo_pos"] = halo_pos
	var scales := placement.basis.get_scale().abs()
	socket["max_scale"] = maxf(scales.x, maxf(scales.y, scales.z))
	var cell := _cell(world_pos)
	socket["cell"] = cell
	if not _cells.has(cell):
		_cells[cell] = {}
	_cells[cell][socket["key"]] = socket


func _unindex_socket(socket: Dictionary) -> void:
	var cell: Vector2i = socket["cell"]
	var bucket: Dictionary = _cells[cell]
	bucket.erase(socket["key"])
	if bucket.is_empty():
		_cells.erase(cell)


func _cell(position_m: Vector3) -> Vector2i:
	return Vector2i(floori(position_m.x / CELL_M), floori(position_m.z / CELL_M))


func _queue_refresh() -> void:
	_dirty = true
	if not _deferred_refresh and _last_viewer.is_finite():
		_deferred_refresh = true
		call_deferred("_refresh_after_streaming")


func _refresh_after_streaming() -> void:
	_deferred_refresh = false
	if _dirty and _last_viewer.is_finite() and is_inside_tree():
		_refresh(_last_viewer)


func update_viewer(viewer: Vector3, quality_tier: String, sun_elevation_deg: float) -> void:
	if not viewer.is_finite() or not is_finite(sun_elevation_deg):
		return
	var normalized_tier := quality_tier.capitalize()
	if not TIER_POLICY.has(normalized_tier):
		normalized_tier = "High"
	var tier_changed := _tier != normalized_tier
	var next_power := Solar.fixture_power(sun_elevation_deg)
	var power_changed := absf(next_power - _fixture_power) >= 0.01 or (
		next_power != _fixture_power and next_power in [0.0, 1.0]
	)
	_solar_elevation_deg = sun_elevation_deg
	if tier_changed:
		_tier = normalized_tier
		_policy = TIER_POLICY[_tier]
		while _omnis.size() > int(_policy["omni_cap"]):
			_omnis.pop_back().free()
	if power_changed:
		_fixture_power = next_power
		for rec: Dictionary in _materials.values():
			_apply_material_power(rec)
	var moved := not _last_viewer.is_finite() or _last_viewer.distance_squared_to(viewer) > RESELECT_DISTANCE_M * RESELECT_DISTANCE_M
	if _dirty or tier_changed or power_changed or (moved and _fixture_power > 0.0):
		_refresh(viewer)
	elif moved:
		_last_viewer = viewer


func _refresh(viewer: Vector3) -> void:
	_last_viewer = viewer
	_dirty = false
	_selection_updates += 1
	_active.clear()
	var omni_count := 0
	if _fixture_power > 0.0 and not _sockets.is_empty():
		var visual_distance: float = _policy["visual_distance"]
		var omni_distance: float = _policy["omni_distance"]
		var local_inverse := global_transform.affine_inverse()
		var candidates := _nearby_sockets(viewer, visual_distance)
		if not candidates.is_empty():
			_ensure_visual_buffers()
		for index in mini(candidates.size(), int(_policy["visual_cap"])):
			var candidate: Dictionary = candidates[index]
			var rec: Dictionary = candidate["socket"]
			var distance := sqrt(float(candidate["distance_sq"]))
			var world_transform: Transform3D = rec["world_transform"]
			var strength := _fixture_power * (1.0 - smoothstep(visual_distance * 0.72, visual_distance, distance))
			var lens_size: Vector3 = rec["lens_size"]
			var lens_transform := local_inverse * world_transform
			lens_transform.basis = lens_transform.basis.scaled_local(lens_size * 0.90)
			_lenses.multimesh.set_instance_transform(index, lens_transform)
			var halo_radius := float(rec["halo_radius"]) * float(rec["max_scale"])
			var halo_local: Vector3 = local_inverse * (rec["world_halo_pos"] as Vector3)
			var halo_transform := Transform3D(Basis.from_scale(Vector3.ONE * halo_radius * 2.0), halo_local)
			_halos.multimesh.set_instance_transform(index, halo_transform)
			var tint: Color = rec["color"]
			var linear_tint := tint.srgb_to_linear()
			var data := Color(linear_tint.r, linear_tint.g, linear_tint.b, strength)
			_lenses.multimesh.set_instance_custom_data(index, data)
			_halos.multimesh.set_instance_custom_data(index, data)

			var native := distance < omni_distance and float(rec["energy"]) > 0.0 and omni_count < int(_policy["omni_cap"])
			if native:
				var light := _ensure_omni(omni_count)
				light.global_position = world_transform.origin
				light.light_color = tint
				light.omni_range = clampf(float(rec["radius"]) * float(rec["max_scale"]), 0.25, 26.0)
				light.light_energy = float(rec["energy"]) * _fixture_power * (1.0 - smoothstep(omni_distance * 0.76, omni_distance, distance))
				light.set_meta("fixture_socket_id", rec["id"])
				light.show()
				omni_count += 1

			_active.append({
				"entry_id": rec["entry_id"],
				"placement_id": rec["placement_id"],
				"socket_id": rec["id"],
				"area": rec["area"],
				"kind": rec["kind"],
				"source": rec["source"],
				"vfx_anchor_id": rec["vfx_anchor_id"],
				"position": _vector_data(world_transform.origin),
				"halo_position": _vector_data(rec["world_halo_pos"]),
				"strength_01": strength,
				"active_omni": native,
			})
	for index in range(omni_count, _omnis.size()):
		_omnis[index].hide()
		_omnis[index].light_energy = 0.0
	if _lenses != null:
		_lenses.multimesh.visible_instance_count = _active.size()
		_halos.multimesh.visible_instance_count = _active.size()


func _nearby_sockets(viewer: Vector3, distance_m: float) -> Array[Dictionary]:
	var min_cell := _cell(viewer - Vector3(distance_m, 0.0, distance_m))
	var max_cell := _cell(viewer + Vector3(distance_m, 0.0, distance_m))
	var candidates: Array[Dictionary] = []
	var distance_sq_max := distance_m * distance_m
	for z in range(min_cell.y, max_cell.y + 1):
		for x in range(min_cell.x, max_cell.x + 1):
			var bucket: Dictionary = _cells.get(Vector2i(x, z), {})
			for rec: Dictionary in bucket.values():
				var world_transform: Transform3D = rec["world_transform"]
				var distance_sq := viewer.distance_squared_to(world_transform.origin)
				var owner: Node3D = rec["owner"]
				if distance_sq < distance_sq_max and owner.is_visible_in_tree():
					candidates.append({"socket": rec, "distance_sq": distance_sq})
	candidates.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		if a["distance_sq"] != b["distance_sq"]:
			return a["distance_sq"] < b["distance_sq"]
		return a["socket"]["order_key"] < b["socket"]["order_key"]
	)
	return candidates


func _ensure_omni(index: int) -> OmniLight3D:
	if index == _omnis.size():
		var light := OmniLight3D.new()
		light.name = "FixtureLight_%02d" % index
		light.shadow_enabled = false
		light.light_bake_mode = Light3D.BAKE_DISABLED
		light.light_volumetric_fog_energy = 0.14
		light.light_specular = 0.28
		light.omni_attenuation = 1.55
		add_child(light)
		_omnis.append(light)
	return _omnis[index]


func _ensure_visual_buffers() -> void:
	if _lenses == null:
		_lenses = _create_visual_batch("FixtureLenses", BoxMesh.new(), LENS_SHADER)
		_halos = _create_visual_batch("FixtureHalos", QuadMesh.new(), HALO_SHADER)


func _create_visual_batch(label: String, mesh: PrimitiveMesh, shader_code: String) -> MultiMeshInstance3D:
	var shader := Shader.new()
	shader.code = shader_code
	var material := ShaderMaterial.new()
	material.shader = shader
	mesh.material = material
	var buffer := MultiMesh.new()
	buffer.transform_format = MultiMesh.TRANSFORM_3D
	buffer.use_custom_data = true
	buffer.mesh = mesh
	buffer.instance_count = MAX_VISUALS
	buffer.visible_instance_count = 0
	var batch := MultiMeshInstance3D.new()
	batch.name = label
	batch.multimesh = buffer
	batch.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	batch.gi_mode = GeometryInstance3D.GI_MODE_DISABLED
	add_child(batch)
	return batch


## Keep shared hydrator materials isolated from the time of day in this world.
func fixture_material(source: Material) -> Material:
	if source == null:
		return source
	var key := source.get_instance_id()
	if _materials.has(key):
		return _materials[key]["material"]
	var energy := baked_emission_energy(source)
	if energy <= 0.0:
		return source
	var rec := {"source": source, "material": source.duplicate(false), "emission": energy}
	_materials[key] = rec
	_apply_material_power(rec)
	return rec["material"]


static func baked_emission_energy(source: Material) -> float:
	if source is ShaderMaterial and str(source.get_meta("render_bucket", "")) == "emissive":
		var energy: Variant = source.get_shader_parameter("emissive_strength")
		return float(energy) if energy is float or energy is int else 0.0
	if source is BaseMaterial3D and source.emission_enabled:
		return source.emission_energy_multiplier
	return 0.0


func _apply_material_power(rec: Dictionary) -> void:
	var material: Material = rec["material"]
	var strength: float = float(rec["emission"]) * _fixture_power
	if material is ShaderMaterial:
		material.set_shader_parameter("emissive_strength", strength)
	elif material is BaseMaterial3D:
		material.emission_energy_multiplier = strength


func fixture_mesh(source: Mesh) -> Mesh:
	var fixture: Mesh = source
	for surface in source.get_surface_count():
		var original := source.surface_get_material(surface)
		var material := fixture_material(original)
		if material != original:
			if fixture == source:
				fixture = source.duplicate(false)
			fixture.surface_set_material(surface, material)
	return fixture


func get_stats() -> Dictionary:
	_refresh_after_streaming()
	var areas: Dictionary = {}
	var kinds: Dictionary = {}
	var sources: Dictionary = {}
	for rec: Dictionary in _sockets.values():
		var area: String = rec["area"]
		var kind: String = rec["kind"]
		var source: String = rec["source"]
		areas[area] = int(areas.get(area, 0)) + 1
		kinds[kind] = int(kinds.get(kind, 0)) + 1
		sources[source] = int(sources.get(source, 0)) + 1
	var active_omni := 0
	for light: OmniLight3D in _omnis:
		if light.visible:
			active_omni += 1
	return {
		"phase": Solar.fixture_phase(_solar_elevation_deg),
		"power_01": _fixture_power,
		"sun_elevation_deg": _solar_elevation_deg,
		"quality_tier": _tier,
		"registered_sockets": _sockets.size(),
		"registered_by_area": areas,
		"registered_by_kind": kinds,
		"registered_by_source": sources,
		"active_omni_lights": active_omni,
		"active_emissive_lenses": _active.size(),
		"active_halos": _active.size(),
		"omni_pool_size": _omnis.size(),
		"omni_cap": _policy["omni_cap"],
		"visual_cap": _policy["visual_cap"],
		"selection_updates": _selection_updates,
		"active_fixtures": _active.duplicate(true),
	}


func _vector_data(value: Vector3) -> Array[float]:
	return [value.x, value.y, value.z]
