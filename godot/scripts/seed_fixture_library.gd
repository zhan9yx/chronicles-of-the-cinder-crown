extends RefCounted

const Pool = preload("res://scripts/seed_fixture_lighting.gd")
const Catalog = preload("res://data/fixture_catalog.json")
const Round5City = preload("res://scripts/seed_round5_city.gd")
const SCONCE_ID := "c10_urb_gooseneck_wall_sconce"
const SCONCE_NODE := "SeedWallSconce"
const SCONCE_BACK_DEPTH_M := 0.441
const DEFAULT_COLOR := Color(1.0, 0.77, 0.51)
const FIXTURE_VFX_KINDS := ["halo", "glow", "lantern_glow", "fixture_glow", "emissive", "flame", "embers", "fire_plume"]


static func sockets_for(entry_id: String, meta: Dictionary) -> Array[Dictionary]:
	var fixtures: Dictionary = Catalog.data["fixtures"]
	var from_sidecar := meta.has("lightSockets")
	var raw_sockets: Variant = meta.get("lightSockets", fixtures.get(entry_id, []))
	var sockets: Array[Dictionary] = []
	if not raw_sockets is Array:
		return sockets
	var used_ids: Dictionary = {}
	for raw: Variant in raw_sockets:
		if not raw is Dictionary:
			continue
		var socket_id := str(raw.get("id", ""))
		var position_m := _vector(raw.get("position"))
		var radius_m := _number(raw.get("radius"), 0.0)
		var energy := _number(raw.get("energy"), 0.0)
		if socket_id.is_empty() or used_ids.has(socket_id) or not position_m.is_finite() or radius_m <= 0.0 or energy <= 0.0:
			continue
		if from_sidecar:
			position_m = Round5City.corrected_socket(entry_id, socket_id, position_m)
		var lens_value: Variant = raw.get("lensSize")
		var lens_size := _vector(lens_value)
		if not lens_size.is_finite():
			lens_size = Vector3.ONE * _number(lens_value, 0.12)
		sockets.append({
			"id": socket_id,
			"position": position_m,
			"color": _color(raw.get("color")),
			"radius": clampf(radius_m, 0.25, 26.0),
			"energy": clampf(energy, 0.02, 8.0),
			"lens_size": lens_size.clamp(Vector3.ONE * 0.025, Vector3.ONE * 0.8),
			"halo_position": position_m,
			"halo_radius": clampf(_number(raw.get("haloRadius"), 0.33), 0.08, 0.85),
			"kind": str(raw.get("kind", "fixture")),
			"source": "sidecar" if from_sidecar else "catalog",
			"vfx_anchor_id": "",
		})
		used_ids[socket_id] = true

	var vfx_anchors: Variant = meta.get("vfxAnchors", [])
	if vfx_anchors is Array:
		_bind_vfx_anchors(sockets, vfx_anchors)
	return sockets


static func _bind_vfx_anchors(sockets: Array[Dictionary], anchors: Array) -> void:
	for raw: Variant in anchors:
		if not raw is Dictionary:
			continue
		var kind := str(raw.get("kind", raw.get("type", ""))).to_lower()
		var socket_id := str(raw.get("socketId", raw.get("lightSocketId", "")))
		if kind not in FIXTURE_VFX_KINDS and (not kind.is_empty() or socket_id.is_empty()):
			continue
		var location := _vector(raw.get("position"))
		if not location.is_finite():
			continue
		var closest: Dictionary = {}
		var closest_dist_sq := 0.65 * 0.65
		for socket: Dictionary in sockets:
			if not str(socket["vfx_anchor_id"]).is_empty():
				continue
			if not socket_id.is_empty():
				if socket["id"] == socket_id:
					closest = socket
					break
				continue
			var source: Vector3 = socket["position"]
			var distance_sq := source.distance_squared_to(location)
			if distance_sq < closest_dist_sq:
				closest_dist_sq = distance_sq
				closest = socket
		if not closest.is_empty():
			closest["halo_position"] = location
			closest["halo_radius"] = clampf(_number(raw.get("radius"), closest["halo_radius"]), 0.08, 0.85)
			closest["vfx_anchor_id"] = str(raw.get("id", "halo"))


static func pool_for(owner: Node3D) -> Pool:
	if not is_instance_valid(owner) or not owner.is_inside_tree():
		return null
	for node: Node in owner.get_tree().get_nodes_in_group(Pool.GROUP):
		if node is Pool and node.get_parent() != null and node.get_parent().is_ancestor_of(owner):
			return node as Pool
	return null


static func register_hydrated(owner: Node3D, hydrated: Dictionary, area: String) -> int:
	if not _is_exact_asset(hydrated):
		return 0
	var pool := pool_for(owner)
	if pool == null:
		return 0
	var entry_id := str(hydrated.get("entry_id", owner.get_meta("entry_id", "")))
	var meta: Dictionary = hydrated.get("meta", {})
	var sockets := sockets_for(entry_id, meta)
	if sockets.is_empty():
		return 0
	owner.set_meta("fixture_socket_count", sockets.size())
	var visual := owner.get_child(0) as Node3D if owner.get_child_count() > 0 else null
	if visual != null and should_control_baked_emission(entry_id, meta):
		_bind_hydrated_materials(visual, pool)
	var placement_id := str(owner.get_meta("placement_id", owner.name))
	return pool.register_fixture(owner, entry_id, placement_id, visual.transform if visual != null else Transform3D.IDENTITY, sockets, area)


static func invalidate(owner: Node3D) -> void:
	var pool := pool_for(owner)
	if pool != null:
		pool.invalidate_owner(owner)
		var sconce := owner.get_node_or_null(SCONCE_NODE) as Node3D
		if sconce != null:
			pool.invalidate_owner(sconce)


static func mount_wall_sconce(building: Node3D, hydrated: Dictionary, hydrator: RefCounted, area: String) -> Node3D:
	if not _is_exact_asset(hydrated) or hydrator == null or pool_for(building) == null:
		return null
	var existing := building.get_node_or_null(SCONCE_NODE) as Node3D
	if existing != null:
		return existing
	var entry_id := str(hydrated.get("entry_id", building.get_meta("entry_id", "")))
	var facades: Dictionary = Catalog.data["facades"]
	if not facades.has(entry_id):
		return null
	var meta: Dictionary = hydrated.get("meta", {})
	if building.has_meta("fixture_socket_count") or (meta.has("lightSockets") and not sockets_for(entry_id, meta).is_empty()):
		return null
	var facade: Dictionary = facades[entry_id]
	var contact := _vector(facade["position"])
	var scale_f := float(facade["scale"])
	var orientation := Basis(Vector3.UP, deg_to_rad(float(facade.get("yawDegrees", 0.0))))
	var xform := Transform3D(
		orientation.scaled(Vector3.ONE * scale_f),
		contact + orientation.z * (SCONCE_BACK_DEPTH_M * scale_f - 0.01)
	)
	# Keep the plaque seated in the facade, with the emitter projecting outward.
	if building.get_child_count() > 0 and building.get_child(0) is Node3D:
		xform = (building.get_child(0) as Node3D).transform * xform
	var result: Dictionary = hydrator.call("hydrate_asset", SCONCE_ID, building, xform, {
		"node_name": SCONCE_NODE,
		"collision": false,
		"forbid_temp_fallback": true,
		"allow_registry_fallback": false,
	})
	var node := result.get("node") as Node3D
	if node != null:
		register_hydrated(node, result, area)
	return node


static func should_control_baked_emission(entry_id: String, meta: Dictionary) -> bool:
	var fixtures: Dictionary = Catalog.data["fixtures"]
	var fixture_category := str(meta.get("category", "")) in ["furnishing", "prop", "relic"]
	return bool(meta.get("fixtureMaterialFollowsSun", fixtures.has(entry_id) or fixture_category))


static func _bind_hydrated_materials(node: Node, pool: Pool) -> void:
	if node is MeshInstance3D:
		var mesh_node := node as MeshInstance3D
		if mesh_node.material_override != null:
			var material := pool.fixture_material(mesh_node.material_override)
			if material != mesh_node.material_override:
				mesh_node.material_override = material
		elif mesh_node.mesh != null:
			for surface in mesh_node.mesh.get_surface_count():
				var source := mesh_node.get_active_material(surface)
				var material := pool.fixture_material(source)
				if material != source:
					mesh_node.set_surface_override_material(surface, material)
	for child: Node in node.get_children():
		_bind_hydrated_materials(child, pool)


static func _is_exact_asset(hydrated: Dictionary) -> bool:
	return bool(hydrated.get("ok", false)) and str(hydrated.get("hydrated_from", "fallback")) != "fallback" and not bool(hydrated.get("fallback_resolved", false))


static func _vector(value: Variant) -> Vector3:
	if value is Vector3:
		return value
	if value is Array and value.size() == 3:
		return Vector3(_number(value[0], INF), _number(value[1], INF), _number(value[2], INF))
	if value is Dictionary:
		return Vector3(_number(value.get("x"), INF), _number(value.get("y"), INF), _number(value.get("z"), INF))
	return Vector3.INF


static func _color(value: Variant) -> Color:
	if value is String and Color.html_is_valid(value):
		return Color.html(value)
	var channels := _vector(value)
	if value is Dictionary and value.has("r"):
		channels = Vector3(_number(value.get("r"), INF), _number(value.get("g"), INF), _number(value.get("b"), INF))
	if value is Color:
		channels = Vector3(value.r, value.g, value.b)
	if not channels.is_finite() or minf(channels.x, minf(channels.y, channels.z)) < 0.0:
		return DEFAULT_COLOR
	var highest := maxf(channels.x, maxf(channels.y, channels.z))
	if highest > 1.0 and highest <= 255.0:
		channels /= 255.0
	elif highest > 255.0:
		return DEFAULT_COLOR
	return Color(channels.x, channels.y, channels.z)


static func _number(value: Variant, fallback: float) -> float:
	if (value is int or value is float) and is_finite(float(value)):
		return float(value)
	return fallback
