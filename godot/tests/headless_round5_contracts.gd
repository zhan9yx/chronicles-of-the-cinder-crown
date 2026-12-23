extends SceneTree

const Contracts := preload("res://scripts/seed_hunt_contracts.gd")
const TARGET := "hunt_contract_target"


class TestWorld extends Node3D:
	var _world_seed := 20261221
	var _v5_relief_active := true
	var _world_gen_node: Node
	var _combat_ecology_loop := SeedCombatEcologyLoop.new()
	var _npc_ecology := SeedNpcEcologyRuntime.new()
	var _world_stream := SeedWorldStream.new()
	var _city_composition_runtime := SeedCityCompositionRuntime.new()
	var _hydrator := SeedAssetHydrator.new()
	var _inventory := {}
	var player := Node3D.new()
	var plan: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/capital_site_plan.json"))

	func _get_district_pos(id: String, _default: Vector3) -> Vector3:
		var a: Array = plan.district_spawns[id].pos
		return Vector3(a[0], a[1], a[2])

	func sample_relief_support_v5(x: float, y: float, z: float, drop: float, clearance: float) -> Dictionary:
		return _world_gen_node.call("sample_support_v5", x, y, z, drop, clearance)

	func setup() -> void:
		_world_gen_node = ClassDB.instantiate("SeedWorldGenNode")
		add_child(_world_gen_node)
		var raw_plan := FileAccess.get_file_as_string("res://data/capital_relief_v05.json")
		var cfg: Dictionary = _world_gen_node.call("configure_relief_v5", _world_seed, raw_plan, {"worker_threads": 1})
		assert(cfg.ok)
		add_child(player)
		add_child(_npc_ecology)
		add_child(_world_stream)
		add_child(_city_composition_runtime)
		_world_stream.set("_terraces_cache", plan.terraces)
		var inputs := SeedWaterDomainRenderer.build_capital_waterfront_domain_inputs()
		var water := SeedWaterDomainRenderer.new()
		water.bind_water_domain(inputs.depth_data, inputs.velocity_data, inputs.shoreline_data, inputs.wakes_data)
		_city_composition_runtime.set("_water_domain_renderer", water)
		_combat_ecology_loop.attach_to_world(self, _npc_ecology)


var failures := 0
var drops: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _check(ok: bool, reason: String) -> void:
	if not ok:
		failures += 1
		printerr("FAIL ", reason)


func _defeat(world: TestWorld) -> void:
	var combat := world._combat_ecology_loop
	var before := drops.size()
	for _i: int in 24:
		var current: Node3D = world._npc_ecology.get_creature_by_id(TARGET).node
		combat.perform_sword_combo(current.position + Vector3.BACK, Vector3.FORWARD)
		if not combat.get_unit_state(TARGET).alive:
			break
	_check(drops.size() == before + 1, "exactly one death is emitted")


func _run() -> void:
	var world := TestWorld.new()
	root.add_child(world)
	world.setup()
	var hunts := Contracts.new()
	world.add_child(hunts)
	hunts.bind(world)
	var combat := world._combat_ecology_loop
	var ecology := world._npc_ecology
	combat.trophy_requested.connect(func(death_id: String, _species: String, _position: Vector3) -> void: drops.append(death_id))
	_check(hunts.accept("mossback_bear").get("reason") == "not_at_camp", "must visit camp")
	world.player.global_position = world._get_district_pos("wilds_camp", Vector3.ZERO)
	_check(hunts.accept("unknown_id").get("reason") == "unknown_hunt_source", "arbitrary species rejected")
	_check(hunts.accept("goblin").get("reason") == "unknown_hunt_source", "only recipe sources allowed")
	_check(not hunts.validate_state({"schema_version": 1, "serial": 1.2, "species_id": "wolf"}).ok, "invalid serial rejected")
	_check(hunts.validate_combat_snapshot({}, {}).ok, "legacy save accepted")
	var sources: Dictionary = {}
	var source_json := FileAccess.get_file_as_string("res://data/trophy_catalog_v1.json")
	var catalog: Dictionary = JSON.parse_string(source_json)
	for recipe: Dictionary in catalog.recipes:
		for id: String in recipe.source_species:
			sources[id] = true
	_check(sources.size() == 112, "112 distinct source profiles")
	for id: String in sources:
		var state := {"schema_version": 1, "serial": 1, "species_id": id}
		var result := hunts.validate_state(state)
		_check(result.ok, "source unavailable %s %s" % [id, result])
	_check(ecology.get_creatures().is_empty(), "preflight spawns nothing")

	var start := hunts.accept("mossback_bear")
	_check(start.get("region") == "wilds", "wilds contract starts")
	if start.ok:
		_check(hunts.accept("frosthorn_stag").get("reason") == "hunt_active", "only one active target")
		var record := ecology.get_creature_by_id(TARGET)
		_check(record.hydrated_from == "catalog" and record.entry_id == "c6_mhe_mossback_bear", "actual bear GLB")
		combat.perform_sword_combo(record.node.position + Vector3.BACK, Vector3.FORWARD)
		var hp := float(combat.get_unit_state(TARGET).hp)
		var state: Dictionary = JSON.parse_string(JSON.stringify(hunts.save_state()))
		var snap: Dictionary = JSON.parse_string(combat.export_snapshot_json())
		_check(hunts.validate_combat_snapshot(state, snap).ok, "live snapshot matches")
		var altered := snap.duplicate(true)
		altered.units[0].pos_mm[1] += 10000
		_check(not hunts.validate_combat_snapshot(state, altered).ok, "invalid vertical position rejected")
		altered = snap.duplicate(true)
		altered.units[0].species_id = "wolf"
		_check(not hunts.validate_combat_snapshot(state, altered).ok, "wrong monster rejected")
		altered = snap.duplicate(true)
		altered.creature_death_serials[TARGET] = 1
		_check(not hunts.validate_combat_snapshot(state, altered).ok, "already minted serial rejected")
		_check(not hunts.validate_combat_snapshot({}, snap).ok, "orphan combat actor rejected")
		_check(hunts.restore_state({}).ok and ecology.get_creatures().is_empty(), "legacy load clears active actor")
		_check(hunts.restore_state(state).ok and combat.import_snapshot(snap), "spawn before combat restore")
		_check(is_equal_approx(float(combat.get_unit_state(TARGET).hp), hp), "wound persists")
		_defeat(world)
		var dead := combat.export_snapshot()
		_check(hunts.validate_combat_snapshot(state, dead).ok, "dead snapshot matches")
		_check(hunts.restore_state(state).ok and combat.import_snapshot(dead), "dead actor restores")
		_check(not combat.get_unit_state(TARGET).alive, "no resurrection")
		for id: String in ["frosthorn_stag", "brook_fish", "mossback_bear"]:
			var result := hunts.accept(id)
			_check(result.ok, "repeatable hunt %s" % str(result))
			if not result.ok:
				continue
			var actor := ecology.get_creature_by_id(TARGET)
			_check(actor.hydrated_from == "catalog" and actor.entry_id == catalog.species[id].asset_id, "exact model " + id)
			_check(ecology.get_creatures().size() == 1 and combat.export_snapshot().units.size() == 1, "bounded actor count")
			if id == "brook_fish":
				_check(actor.archetype == "serpentine_aquatic", "live fish rig comes from its sidecar")
				var wet := world._city_composition_runtime.get_water_domain_renderer().sample_domain_at_world(result.pos.x, result.pos.z)
				_check(result.region == "shoreline" and wet.water_depth_m > 0 and wet.water_depth_m <= 1.5, "shoreline water sampled")
			else:
				var ground := world.sample_relief_support_v5(result.pos.x, result.pos.y + 4.0, result.pos.z, 8.0, 2.0)
				_check(ground.found and is_equal_approx(result.pos.y, ground.y_m), "real relief height")
			_defeat(world)
		_check(drops == ["hunt_contract_target:1", "hunt_contract_target:2", "hunt_contract_target:3", "hunt_contract_target:4"], "unique and stable death IDs after restore")
	if "--exercise-all" in OS.get_cmdline_user_args():
		# Run only after the coordinated catalog bake. Keep the fast test above
		# suitable for iteration while also exercising every model on demand.
		var ledger: RefCounted = ClassDB.instantiate("SeedTrophyLedger")
		var setup: Dictionary = ledger.call("configure", source_json, world._world_seed)
		_check(setup.ok, "Rust trophy schema accepted")
		combat.trophy_requested.connect(func(death_id: String, species: String, _pos: Vector3) -> void:
			var death: Dictionary = ledger.call("record_death", death_id, species)
			_check(death.get("ok", false), "ledger accepted " + species)
			var pickup: Dictionary = ledger.call("pickup", death_id)
			_check(pickup.get("ok", false), "ledger pickup " + species)
		)
		for id: String in sources:
			var result := hunts.accept(id)
			_check(result.ok, "spawn " + id)
			if not result.ok:
				break
			var actor := ecology.get_creature_by_id(TARGET)
			_check(actor.hydrated_from == "catalog" and actor.entry_id == catalog.species[id].asset_id, "exact model " + id)
			_check(ecology.get_creatures().size() == 1 and combat.export_snapshot().units.size() == 1, "bounded " + id)
			ecology.apply_creature_state_override(TARGET, {"position": result.pos + Vector3(18.0, 12.0, 0.0)})
			var moved: Vector3 = actor.world_pos
			if result.region == "shoreline":
				var water := world._city_composition_runtime.get_water_domain_renderer().sample_domain_at_world(moved.x, moved.z)
				_check(water.water_depth_m >= 0.12 and water.water_depth_m <= 1.5, "stays in shallows " + id)
			else:
				var support := world.sample_relief_support_v5(moved.x, moved.y + 4.0, moved.z, 8.0, 2.0)
				_check(support.found and is_equal_approx(moved.y, support.y_m), "movement follows terrain " + id)
				_check(is_equal_approx(moved.x - result.pos.x, 9.0), "bounded movement " + id)
			_check(hunts.validate_combat_snapshot(hunts.save_state(), combat.export_snapshot()).ok, "moved snapshot " + id)
			_defeat(world)
			_check(hunts.validate_combat_snapshot(hunts.save_state(), combat.export_snapshot()).ok, "defeat snapshot " + id)
			await process_frame
		var inventory: Dictionary = ledger.call("inventory")
		for profile: Dictionary in catalog.species.values():
			for part: Dictionary in profile.parts:
				_check(int(inventory.get(part.item_id, 0)) >= 1, "collected " + str(part.item_id))
	_check(hunts.restore_state({}).ok and ecology.get_creature_by_id(TARGET).is_empty(), "retirement clears both indexes")
	_check(not combat.export_snapshot().creature_death_serials.has(TARGET), "old saves reset the contract death counter")
	world.free()
	await process_frame
	print("Round5 hunt contracts sources=", sources.size(), " deaths=", drops.size(), " failures=", failures)
	quit(0 if failures == 0 else 1)
