extends SceneTree

const LITRE_MG: int = 1000000
const Renderer = preload("res://scripts/seed_water_domain_renderer.gd")

var _passed: int = 0
var _failed: int = 0
var _cause: int = 0
var _observed: Array[Dictionary] = []


func _initialize() -> void:
	call_deferred("_run")


func _expect(condition: bool, message: String) -> void:
	if condition:
		_passed += 1
	else:
		_failed += 1
		printerr("[FAIL] ", message)


func _decode(raw: String) -> Dictionary:
	var parsed: Variant = JSON.parse_string(raw)
	return parsed if parsed is Dictionary else {}


func _tx(sim: Node, commands: Array) -> Dictionary:
	_cause += 1
	var result := _decode(sim.call("transact_fluid_json", JSON.stringify({
		"causalId": _cause, "commands": commands,
	})))
	_expect(result.get("ok", false), "Native transaction %d committed: %s" % [_cause, result.get("error", "")])
	return result.get("value", {})


func _call_value(object: Node, method: StringName, id: Variant) -> Dictionary:
	return _decode(object.call(method, id)).get("value", {})


func _site(id: String, position: Array, shell: Variant = null, rain: float = 0.0) -> Dictionary:
	return {"op": "registerSite", "site": {
		"id": id, "position": position, "sizeXz": [1.0, 1.0], "rainExposure": rain, "shell": shell,
	}}


func _shell(litres: int) -> Dictionary:
	return {"capacityMg": litres * LITRE_MG, "overflowTo": "road", "volumeCurve": [
		{"heightMeters": 0.0, "volumeLiters": 0.0},
		{"heightMeters": 1.0, "volumeLiters": litres},
	]}


func _add_water(id: String, litres: int, kind: String) -> Dictionary:
	return {"op": "source", "to": id, "amountMg": litres * LITRE_MG, "kind": kind}


func _advance(seconds: float, rain: float = 0.0) -> Dictionary:
	return {"op": "advance", "dtS": seconds, "weather": {
		"ambientTempC": 20.0, "wind": [0.0, 0.0, 0.0], "rainRateMS": rain, "humidity01": 0.5,
	}}


func _record_event(event: Dictionary) -> void:
	_observed.append(event)


func _find_patch(view: Node, id: String) -> MeshInstance3D:
	for child: Node in view.get_children():
		if child is MeshInstance3D and child.get_meta("fluid_site", "") == id:
			return child
	return null


func _count_steam(view: Node) -> int:
	var found: int = 0
	for child: Node in view.get_children():
		if child is FogVolume:
			found += 1
	return found


func _run() -> void:
	_expect(DisplayServer.get_name() == "headless", "Headless display driver")
	if not ClassDB.class_exists("SeedFluidExchangeNode"):
		_expect(false, "Native SeedFluidExchangeNode must be registered")
		_finish()
		return

	var orphan_before := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_before := root.get_child_count()
	var owner := Node3D.new()
	root.add_child(owner)
	var sim: Node = ClassDB.instantiate("SeedFluidExchangeNode")
	owner.add_child(sim)
	var renderer := Renderer.new()
	renderer.fluid_chemistry_event.connect(_record_event)

	_tx(sim, [
		_site("road", [4.0, 0.0, 0.0]),
		_site("bucket", [1.0, 0.0, 0.0], _shell(10)),
		_site("canal", [0.0, 2.0, 0.0], _shell(40)),
		_site("fire", [6.0, 0.0, 0.0], null, 1.0),
		{"op": "bindSurface", "site": "fire", "state": {
			"cellId": 1, "materialId": 5, "tempC": 500.0, "moisture01": 0.0, "fuelMg": 100000.0,
			"char01": 0.0, "oilFilmMg": 0.0, "iceThicknessM": 0.0, "corrosion01": 0.0,
			"oxygen01": 1.0, "chargeV": 0.0, "lastCausalSeq": 0,
		}},
		{"op": "registerChannel", "channel": {
			"id": "race", "from": "canal", "to": "road", "sillYM": 2.0, "areaM2": 0.004,
			"opening": 1.0, "dischargeCoefficient": 0.65, "direction": {"x": 1.0, "y": 0.0, "z": 0.0},
		}},
		{"op": "registerRotor", "channel": "race", "efficiency": 0.75, "rotor": {
			"id": "mill", "axis": {"x": 0.0, "y": 0.0, "z": 1.0}, "blades": [{
				"local_position": {"x": 0.0, "y": -0.75, "z": 0.0},
				"normal": {"x": 1.0, "y": 0.0, "z": 0.0}, "radius_m": 0.75,
				"area_m2": 0.4, "drag_coeff": 1.4,
			}],
			"moment_of_inertia": 1.0, "gear_damping": 1.0, "load_torque_nm": 0.3,
			"fluid_density_kg_m3": 1000.0, "angular_velocity_rad_s": 0.0,
			"accumulated_angle_rad": 0.0, "last_torque_nm": 0.0, "last_power_watts": 0.0,
		}},
	])
	_expect(renderer.attach_fluid_exchange_view(owner, sim), "Renderer binds registered native extension")
	var view: Node = owner.get_node_or_null("LiveFluidExchange")
	if view == null:
		_expect(false, "Live scene root was created")
		owner.free()
		_finish()
		return
	_expect(view.get_child_count() == 0, "Dry shells have no rendered water")

	_tx(sim, [_add_water("bucket", 5, "spell"), _add_water("canal", 40, "spring"), _advance(0.2, 0.125)])
	_expect(renderer.refresh_fluid_exchange_view(), "Renderer reads coherent wet frame")
	var bucket := _find_patch(view, "bucket")
	var road := _find_patch(view, "road")
	_expect(bucket != null and is_equal_approx(bucket.position.y, 0.5), "Bucket renders committed cavity height")
	var road_sample := _call_value(sim, "get_fluid_site_json", "road")
	_expect(road != null and float(road_sample.get("foam", 0.0)) > 0.0
		and float(road_sample.get("wetness", 0.0)) > 0.0, "Transferred flow drives roadway foam and wetness")
	var flood := _decode(sim.call("query_flood_corridor_json", PackedVector3Array([
		Vector3(2.0, 0.0, 0.0), Vector3(5.0, 0.0, 0.0),
	]), 0.0, 0.001))
	_expect(flood.get("value", {}).get("flooded", false), "Native corridor query sees deposited water")
	var shaft: Dictionary = _call_value(sim, "get_hydro_rotor_json", "mill").get("delivery", {})
	_expect(float(shaft.get("rpm", 0.0)) > 0.0 and float(shaft.get("shaftPowerW", 0.0)) > 0.0,
		"Measured channel flow spins the loaded rotor")
	var wet := _call_value(sim, "get_fluid_surface_json", 1)
	_expect(float(wet.get("tempC", 500.0)) < 110.0 and float(wet.get("moisture01", 0.0)) > 0.0,
		"Rain cools and wets hot timber with real mass")
	var extinguished := false
	for event: Dictionary in _observed:
		var reaction: Dictionary = event["effect"].get("reaction", {})
		extinguished = extinguished or (reaction.get("quenched", false) and int(reaction.get("steamMg", 0)) > 0)
	_expect(extinguished and _count_steam(view) > 0, "Steam plume is triggered by the authoritative extinguish event")
	var observed_count := _observed.size()
	_expect(renderer.refresh_fluid_exchange_view(0.3) and _observed.size() == observed_count,
		"Frame reads do not dispatch duplicate events")

	var native_snapshot: String = _decode(sim.call("export_fluid_snapshot_json")).get("value", "")
	var visual_snapshot := renderer.export_fluid_view_snapshot()
	var saved_cause := _cause
	var step := [{"op": "breach", "site": "bucket"}, {"op": "setGate", "id": "race", "opening": 0.0}, _advance(10.0)]
	var first := _tx(sim, step)
	renderer.update_wakes({"delta_s": 2.1})
	_expect(_find_patch(view, "bucket") == null and _count_steam(view) == 0,
		"Breach removes drained surface and expired plumes release nodes")
	var budget := _decode(sim.call("get_water_budget_json")).get("value", {}) as Dictionary
	_expect(not budget.is_empty() and budget.get("conservationErrorMg", -1) == 0,
		"Native budget remains exact through breach and steam")
	_expect(_decode(sim.call("restore_fluid_snapshot_json", native_snapshot)).get("ok", false),
		"Native checkpoint restores")
	_expect(renderer.restore_fluid_view_snapshot(visual_snapshot)
		and renderer.export_fluid_view_snapshot() == visual_snapshot
		and _find_patch(view, "bucket") != null and _count_steam(view) > 0,
		"Renderer restores water geometry, fog and event cursor")
	_cause = saved_cause
	var second := _tx(sim, step)
	_expect(first == second, "Restore and replay preserve ordered native receipts")
	renderer.refresh_fluid_exchange_view(2.1)

	var resource_watch: WeakRef
	if is_instance_valid(road):
		resource_watch = weakref(road.material_override)
	renderer.shutdown()
	renderer.shutdown()
	_expect(not is_instance_valid(view) and owner.get_child_count() == 1,
		"Repeated shutdown releases every renderer-owned scene node")
	_expect(resource_watch != null and resource_watch.get_ref() == null,
		"Water material and its owned textures are released")
	_expect(renderer.attach_fluid_exchange_view(owner, sim), "Renderer can bind again")
	var last_view: Node = owner.get_node_or_null("LiveFluidExchange")
	renderer = null
	_expect(not is_instance_valid(last_view), "Renderer destruction frees the live view")
	var late_renderer := Renderer.new()
	_expect(late_renderer.attach_fluid_exchange_view(owner, sim), "Late attachment reads settled state")
	var late_view: Node = owner.get_node_or_null("LiveFluidExchange")
	_expect(late_view != null and _count_steam(late_view) == 0, "Late attachment does not replay expired steam")
	sim.free()
	late_renderer.update_wakes({"delta_s": 0.01})
	_expect(not is_instance_valid(late_view), "Disappearing authority releases its surfaces")
	owner.free()
	await process_frame
	_expect(root.get_child_count() == root_before
		and int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) == orphan_before,
		"Scene and orphan counts return to baseline")
	_finish()


func _finish() -> void:
	print("M3-09 Godot: %d passed, %d failed" % [_passed, _failed])
	quit(0 if _failed == 0 else 1)
