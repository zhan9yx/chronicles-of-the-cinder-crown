extends SceneTree

const Armory = preload("res://scripts/seed_armory.gd")
const BOW := "c2_wep_emeraldbough_heartwood_longbow"
const CROSSBOW := "c3_cw_wep_ratchet_repeating_heavy_crossbow"
const SHIELD := "c2_wep_ironthorn_bastion_tower_pavise"
const STAFF := "c9_wpn_tidalshell_nautilus_staff"
const TOOL := "c2_wep_tool_blast_furnace_smith_hammer"


class TestPlayer extends CharacterBody3D:
	var hp: float = 200.0
	var stamina: float = 100.0
	var visual_actions: Array[String] = []

	func apply_damage(damage: float) -> void:
		hp -= damage

	func get_vitals() -> Dictionary:
		return {"hp": hp, "stamina": stamina}

	func restore_vitals(hp_change: float, stamina_change: float) -> void:
		hp += hp_change
		stamina += stamina_change

	func play_catalog_action(action: String, _amount: float = 1.0) -> void:
		visual_actions.append(action)


var _room: Node3D
var _loop: SeedCombatEcologyLoop
var _ecology: SeedNpcEcologyRuntime
var _actor: TestPlayer
var _stock := {"arrow": 4, "bolt": 2}
var _drops: Array[String] = []
var _deaths: Array[String] = []
var _failures: Array[String] = []
var _checks: int = 0


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	_room = Node3D.new()
	root.add_child(_room)
	_ecology = SeedNpcEcologyRuntime.new()
	_room.add_child(_ecology)
	_actor = TestPlayer.new()
	_room.add_child(_actor)
	var player_shape := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.35
	capsule.height = 1.8
	player_shape.shape = capsule
	player_shape.position.y = 0.9
	_actor.add_child(player_shape)
	_loop = SeedCombatEcologyLoop.new()
	_loop.attach_to_world(_room, _ecology)
	_loop.configure_weapon_actions(_stock, _actor)
	_loop.loot_dropped.connect(func(id: String, _items: Dictionary, _gold: int, _xp: int) -> void: _drops.append(id))
	_loop.trophy_requested.connect(func(id: String, _species: String, _pos: Vector3) -> void: _deaths.append(id))
	_spawn("arrow_target", Vector3(0.0, 0.0, -7.0), 22.0)
	_spawn("after_arrow", Vector3(0.0, 0.0, -12.0), 90.0)
	_spawn("behind_wall", Vector3(10.0, 0.0, -7.0), 110.0)
	_spawn("bolt_target", Vector3(20.0, 0.0, -9.0), 90.0)
	_spawn("melee_front", Vector3(30.0, 0.0, -3.0), 120.0)
	_spawn("melee_side", Vector3(32.2, 0.0, -2.5), 120.0)
	_spawn("spell_target", Vector3(40.0, 0.0, -7.0), 100.0)
	_wall(Vector3(10.0, 0.9, -2.8))
	await physics_frame
	await physics_frame

	_test_bow()
	await physics_frame
	_test_crossbow()
	await physics_frame
	_test_defense()
	_test_melee_and_staff()
	_test_contract()
	_room.queue_free()
	await process_frame
	print("[round5_combat] %d checks, %d failures" % [_checks, _failures.size()])
	quit(0 if _failures.is_empty() else 1)


func _test_bow() -> void:
	var equip: Dictionary = _equip(BOW, "test_bow")
	_check(bool(equip.get("ok", false)) and str(_loop.get_weapon_action_state()["kind"]) == "bow", "Catalog longbow resolves to a drawing weapon")
	var origin := Vector3(0.0, 0.53, 0.0)
	_check(_action("primary_press", origin).get("action") == "bow_draw" and int(_stock["arrow"]) == 4, "Nocking an arrow consumes no inventory")
	_advance(0.05)
	_check(_action("primary_release", origin).get("reason") == "bow_draw_too_short" and int(_stock["arrow"]) == 4, "Early release cancels without spending an arrow")
	_action("primary_press", origin)
	_advance(0.85)
	var shot: Dictionary = _action("primary_release", origin)
	_check(shot.get("action") == "bow_release" and is_equal_approx(float(shot.get("charge", 0.0)), 1.0) and int(_stock["arrow"]) == 3, "Full release launches one projectile and spends exactly one arrow")
	_check(float(_loop.get_unit_state("arrow_target")["hp"]) == 22.0, "Target remains undamaged before projectile travel")
	var snapshot: String = _loop.export_snapshot_json()
	var hits: Array[Dictionary] = _advance(0.45)
	_check(hits.size() == 1 and hits[0].get("creature_id") == "arrow_target" and _drops == ["arrow_target"], "Swept arrow hits, kills, and pays loot once")
	_check(_deaths == ["arrow_target:1"] and float(_loop.get_unit_state("after_arrow")["hp"]) == 90.0, "Projectile stops at the first creature and grants one stable trophy key")
	_check(_loop.import_snapshot_json(snapshot) and _loop.get_weapon_action_state()["projectile_count"] == 1, "F5/F9 restores in-flight projectile through JSON")
	hits = _advance(0.45)
	_check(hits.size() == 1 and _deaths == ["arrow_target:1", "arrow_target:1"] and int(_stock["arrow"]) == 3, "Restored projectile replays the same death key without spending ammunition twice")
	var wall_lane := Vector3(10.0, 0.53, 0.0)
	_action("primary_press", wall_lane)
	_advance(0.85)
	_action("primary_release", wall_lane)
	hits = _advance(0.45)
	_check(hits.size() == 1 and hits[0].get("hit_kind") == "world" and float(_loop.get_unit_state("behind_wall")["hp"]) == 110.0, "Thin Jolt wall intercepts an arrow before damage can reach a creature")


func _test_crossbow() -> void:
	_equip(CROSSBOW, "test_crossbow")
	var origin := Vector3(20.0, 0.53, 0.0)
	_check(_actor.visual_actions.back() == "unload", "Fresh crossbow shows an empty chamber")
	_check(_action("primary_press", origin).get("action") == "crossbow_reload", "Unloaded crossbow starts a timed reload")
	_advance(0.35)
	_check(_action("primary_press", origin).get("reason") == "crossbow_reloading" and int(_stock["bolt"]) == 2, "Crossbow refuses early shots and preserves loose bolts")
	var snapshot: String = _loop.export_snapshot_json()
	_equip(BOW, "test_bow")
	_advance(1.0)
	_check(int(_stock["bolt"]) == 2, "Switching weapons cancels unfinished crossbow reload")
	_check(_loop.import_snapshot_json(snapshot), "Save restores the crossbow reload in progress")
	_advance(0.80)
	_check(bool(_loop.get_weapon_action_state()["loaded"]) and int(_stock["bolt"]) == 1, "Reload completion transfers exactly one bolt to the chamber")
	snapshot = _loop.export_snapshot_json()
	_equip(BOW, "test_bow")
	_equip(CROSSBOW, "test_crossbow")
	_check(bool(_loop.get_weapon_action_state()["loaded"]), "Chamber stays with the original weapon instance when switching away")
	_equip(CROSSBOW, "another_crossbow")
	_check(not bool(_loop.get_weapon_action_state()["loaded"]) and _actor.visual_actions.back() == "unload", "Second crossbow instance has an independent empty chamber and viewmodel")
	_loop.import_snapshot_json(snapshot)
	var shot: Dictionary = _action("primary_press", origin)
	_check(shot.get("action") == "crossbow_fire" and int(_stock["bolt"]) == 1, "Firing restored chamber consumes its bolt and leaves the reserve")
	var hits: Array[Dictionary] = _advance(0.45)
	_check(hits.size() == 1 and hits[0].get("ammo_id") == "bolt" and hits[0].get("creature_id") == "bolt_target" and float(_loop.get_unit_state("bolt_target")["hp"]) < 90.0, "Swept crossbow bolt resolves real creature damage")
	_stock["bolt"] = 0
	_check(_action("reload", origin).get("reason") == "no_ammo", "Empty reserve rejects further crossbow reload")


func _test_defense() -> void:
	_equip(SHIELD, "test_shield")
	_loop.armor_mitigator = func(amount: float) -> float: return amount * 0.5
	var origin := Vector3(30.0, 1.0, 0.0)
	_check(_action("alternate_press", origin).get("action") == "guard", "Standalone catalog shield raises guard")
	var front := Vector3(30.0, 0.0, -3.0)
	var rear := Vector3(30.0, 0.0, 3.0)
	var parry: Dictionary = _loop.resolve_incoming_weapon_hit("melee_front", 20.0, front, origin, Vector3.FORWARD)
	_check(parry.get("outcome") == "parry" and is_equal_approx(_actor.hp, 200.0) and int(_loop.get_unit_state("melee_front")["stun_timer_ms"]) >= 1000, "Timed frontal parry negates damage and staggers the attacker")
	_advance(0.24)
	var block: Dictionary = _loop.resolve_incoming_weapon_hit("melee_front", 20.0, front, origin, Vector3.FORWARD)
	_check(block.get("outcome") == "block" and is_equal_approx(float(block["damage"]), 2.2) and _actor.stamina < 100.0, "Held guard reduces frontal damage before armor and spends stamina")
	var rear_hit: Dictionary = _loop.resolve_incoming_weapon_hit("melee_front", 20.0, rear, origin, Vector3.FORWARD)
	_check(rear_hit.get("outcome") == "hit" and is_equal_approx(float(rear_hit["damage"]), 10.0), "Rear strike bypasses guard and still applies armor")
	var bash: Dictionary = _action("primary_press", origin + Vector3(0, 0, -0.85))
	_check(bash.get("action") == "bash" and int(bash.get("hit_count", 0)) == 1, "Shield bash has its own short hit and stagger action")
	_action("alternate_release", origin)
	_check(not bool(_loop.get_weapon_action_state()["guarding"]) and _actor.visual_actions.has("parry"), "Guard release and parry are projected to the viewmodel")
	_advance(0.55)
	var attack_start := Vector3(60.0, 0.0, 0.0)
	var raider := _loop.spawn_emergent_creature(null, {
		"id": "guard_attacker", "entry_id": "combat_test_creature", "species_id": "goblin",
		"clade": "pack_hostile", "disposition": "hostile", "pos": attack_start + Vector3.FORWARD * 2.0,
	})
	_check(bool(raider.get("ok", false)), "Live creature strike fixture is registered")
	var guard_events: Array[Dictionary] = []
	var observe := func(report: Dictionary) -> void: guard_events.append(report)
	_loop.player_defense_resolved.connect(observe)
	_action("alternate_press", attack_start)
	for i: int in range(2):
		_loop.step_ecology_and_combat(0.05, {"player_pos": attack_start, "player_forward": Vector3.FORWARD})
	_check(guard_events.size() == 1 and guard_events[0].get("attacker_id") == "guard_attacker" and guard_events[0].get("outcome") == "parry", "A live ecology lunge passes through directional player defense once")
	_loop.player_defense_resolved.disconnect(observe)
	_action("alternate_release", attack_start)


func _test_melee_and_staff() -> void:
	var origin := Vector3(30.0, 1.0, 0.0)
	var spear: Dictionary = _equip_kind("spear")
	var thrust: Dictionary = _action("primary_press", origin)
	_check(bool(spear.get("ok", false)) and thrust.get("action") == "thrust" and int(thrust.get("hit_count", 0)) == 1, "Spear uses a narrow single-target thrust")
	_advance(0.55)
	_equip_kind("greatsword")
	var sweep: Dictionary = _action("primary_press", origin)
	_check(sweep.get("action") == "light" and int(sweep.get("hit_count", 0)) == 2 and float(sweep.get("recovery_s", 0.0)) > float(thrust.get("recovery_s", 0.0)), "Greatsword catches a wider arc with longer recovery")
	_advance(0.65)
	_equip(STAFF, "test_staff")
	var magic_origin := Vector3(40.0, 0.53, 0.0)
	var mana: int = _loop.get_player_mana()
	var save: String = _loop.export_snapshot_json()
	var cast: Dictionary = _action("primary_press", magic_origin)
	_check(cast.get("action") == "elemental_staff" and cast.get("element") == "water" and int(cast.get("hit_count", 0)) == 1, "Real catalog water staff casts along camera aim")
	_check(_loop.get_player_mana() == mana - int(cast.get("mana_cost", 0)) and _loop.get_unit_state("spell_target")["element_status"] == "wet", "Staff consumes mana and applies the existing elemental status")
	_loop.import_snapshot_json(save)
	_loop.weapon_power = func() -> int: return 8
	var crafted: Dictionary = _action("primary_press", magic_origin)
	_loop.weapon_power = Callable()
	var base_hits: Array = cast.get("hits", [])
	var crafted_hits: Array = crafted.get("hits", [])
	var boosted: bool = base_hits.size() == 1 and crafted_hits.size() == 1
	if boosted:
		var damage_gain: float = float(crafted_hits[0]["damage"]) - float(base_hits[0]["damage"])
		# The water staff's existing thermal shock also scales crafted power against a golem.
		boosted = is_equal_approx(damage_gain, 8.0 * 1.35)
	_check(boosted, "Crafted power reaches the real magic damage calculation")
	_advance(0.50)
	_loop.set_player_mana(0)
	_check(_action("primary_press", magic_origin).get("reason") == "low_mana", "Staff rejects a cast without mana")
	_equip(TOOL, "test_tool")
	_check(_action("primary_press", origin).get("reason") == "noncombat_item", "Catalog smithing hammer cannot inherit a sword attack")


func _test_contract() -> void:
	const TARGET := "hunt_contract_target"
	var pos := Vector3(50.0, 0.0, -2.7)
	var origin := Vector3(50.0, 1.0, 0.0)
	var spec := {
		"id": TARGET, "hunt_serial": 4, "entry_id": "cfam_wolf_grey_pack", "species_id": "wolf",
		"archetype": "quadruped", "disposition": "hostile", "max_hp": 16.0, "pos": pos,
	}
	_equip_kind("spear")
	var result := _loop.spawn_emergent_creature(null, spec)
	_check(bool(result.get("ok", false)) and _loop.get_unit_state(TARGET).get("hunt_serial") == 4, "Real hunt model is tracked in the single reserved combat slot")
	_check(not bool(_loop.preview_naming_ritual(TARGET, "Limelight").get("ok", false)), "Hunt target cannot become an evolved naming target")
	var save: String = _loop.export_snapshot_json()
	_action("primary_press", origin)
	_check(_deaths.has(TARGET + ":4"), "Hunt kill emits the contract serial as its trophy key")
	_check(_loop.retire_hunt_target() and _loop.get_unit_state(TARGET).is_empty() and _loop.get_state_history(TARGET).is_empty(), "Retirement removes combat and history for the reserved hunt actor")
	_ecology.retire_hunt_target()
	_loop.spawn_emergent_creature(null, spec)
	_check(_loop.import_snapshot_json(save) and _loop.get_unit_state(TARGET).get("hunt_serial") == 4 and bool(_loop.get_unit_state(TARGET).get("alive", false)), "Loading reconstructs the active hunt and restores the saved serial and health")
	_action("primary_press", origin)
	_check(_deaths.count(TARGET + ":4") == 2, "Replayed hunt uses its original trophy identity")
	_loop.retire_hunt_target()
	_ecology.retire_hunt_target()
	spec["hunt_serial"] = 5
	_loop.spawn_emergent_creature(null, spec)
	_advance(0.55)
	_action("primary_press", origin)
	_check(_deaths.has(TARGET + ":5") and int(_loop.export_snapshot()["creature_death_serials"].get(TARGET, 0)) == 5, "Reused hunt slot grants a distinct death key for the next contract")
	_loop.reset_hunt_serial_for_restore()
	var serials: Dictionary = _loop.export_snapshot()["creature_death_serials"]
	_check(not serials.has(TARGET) and serials.has("arrow_target"), "Legacy hunt restore clears only the reserved target serial")


func _spawn(id: String, where: Vector3, health: float) -> void:
	var result: Dictionary = _loop.spawn_emergent_creature(null, {
		"id": id, "entry_id": "combat_test_creature", "species_id": "slag_golem", "clade": "construct",
		"archetype": "biped", "disposition": "hostile", "max_hp": health, "pos": where,
		"fallback_size": Vector3(0.68, 1.65, 0.55),
	})
	_check(bool(result.get("ok", false)), "Creature fixture %s registered" % id)


func _wall(where: Vector3) -> void:
	var body := StaticBody3D.new()
	body.position = where
	var collider := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = Vector3(2.0, 2.0, 0.06)
	collider.shape = shape
	body.add_child(collider)
	_room.add_child(body)


func _equip(id: String, instance_id: String) -> Dictionary:
	return _loop.swap_player_weapon_mid_combat({"item_id": id, "instance_id": instance_id})


func _equip_kind(kind: String) -> Dictionary:
	var ids: Array = Armory.ids()
	ids.sort()
	for id: String in ids:
		if Armory.profile(id).get("kind") == kind:
			return _equip(id, "test_" + kind)
	return {}


func _action(action: String, origin: Vector3) -> Dictionary:
	return _loop.handle_weapon_action(action, origin, Vector3.FORWARD, _actor)


func _advance(seconds: float) -> Array[Dictionary]:
	var events: Array[Dictionary] = []
	var remaining: float = seconds
	while remaining > 0.000001:
		var step: float = minf(remaining, 0.05)
		events.append_array(_loop.step_weapon_actions(step))
		remaining -= step
	return events


func _check(condition: bool, label: String) -> void:
	_checks += 1
	if condition:
		print("PASS %s" % label)
	else:
		_failures.append(label)
		printerr("FAIL %s" % label)
