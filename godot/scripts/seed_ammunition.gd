extends RefCounted

const ProjectileArt = preload("res://scripts/seed_fp_armory.gd")

const ARROW: String = "arrow"
const BOLT: String = "bolt"
# Dedicated physics-query layer. Hurtboxes have no collision mask or area events.
const CREATURE_HURTBOX_LAYER: int = 1 << 29
const MAX_FLIGHTS: int = 48
const FLIGHT_S: float = 4.0
const GRAVITY: Vector3 = Vector3(0.0, -9.81, 0.0)

var _inventory: Dictionary = {}
var _flights: Array[Dictionary] = []
var _next_id: int = 1
var _meshes: Dictionary = {}
var _material: StandardMaterial3D


func bind_inventory(inventory: Dictionary) -> void:
	_inventory = inventory


func count(item_id: String) -> int:
	return maxi(0, int(_inventory.get(item_id, 0)))


func consume(item_id: String) -> bool:
	var stock: int = count(item_id)
	if stock < 1:
		return false
	_inventory[item_id] = stock - 1
	return true


func can_launch(owner: Node3D) -> bool:
	return owner.is_inside_tree() and _flights.size() < MAX_FLIGHTS


func launch(
	owner: Node3D, item_id: String, origin: Vector3, velocity: Vector3,
	damage: float, weapon: Dictionary
) -> int:
	var id: int = _next_id
	_next_id += 1
	_add_flight(owner, {
		"id": id, "ammo_id": item_id, "position": origin, "velocity": velocity,
		"remaining_s": FLIGHT_S, "damage": damage,
		"weapon_item_id": str(weapon.get("item_id", "")),
		"weapon_instance_id": str(weapon.get("instance_id", "")),
	})
	return id


func step(owner: Node3D, delta: float, shooter: Node) -> Array[Dictionary]:
	var impacts: Array[Dictionary] = []
	if _flights.is_empty() or delta <= 0.0:
		return impacts
	var flying: Array[Dictionary] = []
	for flight: Dictionary in _flights:
		var dt: float = minf(delta, float(flight["remaining_s"]))
		var last_pos: Vector3 = flight["position"]
		var velocity: Vector3 = flight["velocity"]
		var next_pos: Vector3 = last_pos + velocity * dt + GRAVITY * (0.5 * dt * dt)
		var hit: Dictionary = trace(owner, last_pos, next_pos, shooter)
		if not hit.is_empty():
			var collider: Object = hit["collider"]
			impacts.append({
				"projectile_id": flight["id"], "ammo_id": flight["ammo_id"], "damage": flight["damage"],
				"weapon_item_id": flight["weapon_item_id"], "weapon_instance_id": flight["weapon_instance_id"],
				"position": hit["position"], "normal": hit["normal"], "direction": velocity.normalized(),
				"creature_id": str(collider.get_meta("weapon_target_id", "")) if is_instance_valid(collider) else "",
			})
			_retire_flight(flight)
			continue
		flight["position"] = next_pos
		flight["velocity"] = velocity + GRAVITY * dt
		flight["remaining_s"] = float(flight["remaining_s"]) - dt
		if float(flight["remaining_s"]) <= 0.0:
			_retire_flight(flight)
			continue
		_place_visual(flight)
		flying.append(flight)
	_flights = flying
	return impacts


static func trace(
	owner: Node3D, origin: Vector3, end: Vector3, shooter: Node, check_creatures: bool = true
) -> Dictionary:
	if not owner.is_inside_tree() or origin.is_equal_approx(end):
		return {}
	var space: PhysicsDirectSpaceState3D = owner.get_world_3d().direct_space_state
	if space == null:
		return {}
	var exclude: Array[RID] = []
	if is_instance_valid(shooter) and shooter is CollisionObject3D:
		exclude.append((shooter as CollisionObject3D).get_rid())
	var ray := PhysicsRayQueryParameters3D.create(origin, end, 0xFFFFFFFF, exclude)
	ray.hit_from_inside = true
	var world_hit: Dictionary = space.intersect_ray(ray)
	if not check_creatures:
		return world_hit
	ray.collision_mask = CREATURE_HURTBOX_LAYER
	ray.collide_with_bodies = false
	ray.collide_with_areas = true
	var creature_hit: Dictionary = space.intersect_ray(ray)
	if creature_hit.is_empty():
		return world_hit
	if world_hit.is_empty() or origin.distance_squared_to(creature_hit["position"]) < origin.distance_squared_to(world_hit["position"]):
		return creature_hit
	return world_hit


func active_count() -> int:
	return _flights.size()


func clear() -> void:
	for flight: Dictionary in _flights:
		_retire_flight(flight)
	_flights.clear()
	_next_id = 1


func export_snapshot() -> Dictionary:
	var flights: Array[Dictionary] = []
	for flight: Dictionary in _flights:
		var position: Vector3 = flight["position"]
		var velocity: Vector3 = flight["velocity"]
		flights.append({
			"id": flight["id"], "ammo_id": flight["ammo_id"], "remaining_s": flight["remaining_s"],
			"damage": flight["damage"], "weapon_item_id": flight["weapon_item_id"],
			"weapon_instance_id": flight["weapon_instance_id"],
			"position": [position.x, position.y, position.z],
			"velocity": [velocity.x, velocity.y, velocity.z],
		})
	return {"next_id": _next_id, "flights": flights}


func import_snapshot(owner: Node3D, data: Dictionary) -> void:
	clear()
	_next_id = maxi(1, int(data.get("next_id", 1)))
	var rows: Variant = data.get("flights", [])
	if not rows is Array or not owner.is_inside_tree():
		return
	for row: Variant in rows:
		if _flights.size() >= MAX_FLIGHTS:
			break
		if not row is Dictionary or str(row.get("ammo_id", "")) not in [ARROW, BOLT]:
			continue
		var position: Variant = row.get("position", [])
		var velocity: Variant = row.get("velocity", [])
		if not position is Array or position.size() != 3 or not velocity is Array or velocity.size() != 3:
			continue
		var flight: Dictionary = row.duplicate()
		flight["position"] = Vector3(float(position[0]), float(position[1]), float(position[2]))
		flight["velocity"] = Vector3(float(velocity[0]), float(velocity[1]), float(velocity[2]))
		flight["remaining_s"] = clampf(float(row.get("remaining_s", 0.0)), 0.0, FLIGHT_S)
		if float(flight["remaining_s"]) <= 0.0 or not (flight["position"] as Vector3).is_finite() or not (flight["velocity"] as Vector3).is_finite():
			continue
		flight["id"] = maxi(1, int(row.get("id", _next_id)))
		flight["damage"] = maxf(0.0, float(row.get("damage", 0.0)))
		_next_id = maxi(_next_id, int(flight["id"]) + 1)
		_add_flight(owner, flight)


func _add_flight(owner: Node3D, flight: Dictionary) -> void:
	var visual := MeshInstance3D.new()
	visual.name = "WeaponProjectile_%d" % int(flight["id"])
	var ammo_id: String = str(flight["ammo_id"])
	if not _meshes.has(ammo_id):
		_meshes[ammo_id] = ProjectileArt.projectile_mesh(ammo_id == BOLT)
	if _material == null:
		_material = ProjectileArt.projectile_material()
	visual.mesh = _meshes[ammo_id]
	visual.material_override = _material
	visual.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	owner.add_child(visual)
	visual.top_level = true
	flight["visual"] = visual
	_place_visual(flight)
	_flights.append(flight)


func _place_visual(flight: Dictionary) -> void:
	var visual: MeshInstance3D = flight["visual"]
	var forward: Vector3 = (flight["velocity"] as Vector3).normalized()
	if forward.is_zero_approx():
		forward = Vector3.FORWARD
	var up: Vector3 = Vector3.RIGHT if absf(forward.y) > 0.99 else Vector3.UP
	var tip_offset: float = -visual.mesh.get_aabb().position.z
	var position: Vector3 = (flight["position"] as Vector3) - forward * tip_offset
	visual.global_transform = Transform3D(Basis.looking_at(forward, up), position)


func _retire_flight(flight: Dictionary) -> void:
	var visual: MeshInstance3D = flight["visual"]
	if is_instance_valid(visual):
		visual.hide()
		visual.queue_free()
