extends SceneTree

## Headless verification for Work Package M1-11:
## Runtime Architecture Split Preparation (11 World Services + 8 Terrain Services).
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_m1_service_contracts.gd

const WorldContext = preload("res://scripts/world_services/world_context.gd")
const WorldServiceBase = preload("res://scripts/world_services/world_service_base.gd")
const WorldServiceRegistry = preload("res://scripts/world_services/world_service_registry.gd")
const WorldBootstrap = preload("res://scripts/world_services/world_bootstrap.gd")
const WorldClockService = preload("res://scripts/world_services/world_clock_service.gd")
const WorldStreamingService = preload("res://scripts/world_services/world_streaming_service.gd")
const WorldCharacterService = preload("res://scripts/world_services/world_character_service.gd")
const WorldSocietyService = preload("res://scripts/world_services/world_society_service.gd")
const WorldQuestService = preload("res://scripts/world_services/world_quest_service.gd")
const WorldCombatService = preload("res://scripts/world_services/world_combat_service.gd")
const WorldInteractionService = preload("res://scripts/world_services/world_interaction_service.gd")
const WorldSaveService = preload("res://scripts/world_services/world_save_service.gd")
const WorldPresentationService = preload("res://scripts/world_services/world_presentation_service.gd")
const WorldDiagnostics = preload("res://scripts/world_services/world_diagnostics.gd")
const TerrainServiceContext = preload("res://scripts/terrain_services/terrain_service_context.gd")
const TerrainStreamingCoordinator = preload("res://scripts/terrain_services/terrain_streaming_coordinator.gd")

const EXPECTED_WORLD_ORDER: Array[String] = [
	"world_bootstrap",
	"world_clock",
	"world_streaming",
	"world_character",
	"world_society",
	"world_quest",
	"world_combat",
	"world_interaction",
	"world_save",
	"world_presentation",
	"world_diagnostics",
]

const EXPECTED_TERRAIN_ORDER: Array[String] = [
	"tile_demand_planner",
	"tile_job_dispatcher",
	"tile_resident_cache",
	"terrain_mesh_uploader",
	"terrain_collision_service",
	"surface_patch_streamer",
	"horizon_coordinator",
	"terrain_diagnostics",
]

var _failures: Array[String] = []


class _DuplicateOwnerMockService extends "res://scripts/world_services/world_service_base.gd":
	func get_service_id() -> StringName:
		return &"mock_duplicate_owner"

	func get_state_owner_keys() -> PackedStringArray:
		return PackedStringArray(["clock.sim_tick"])


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)
		printerr("FAIL: ", msg)


func _build_stack(root_name: String) -> Dictionary:
	var world_root := Node3D.new()
	world_root.name = root_name
	root.add_child(world_root)

	var ctx: WorldContext = WorldContext.new()
	ctx.world_seed = 20261224
	ctx.world_seed_id = "cinder_crown_20261224"
	ctx.generator_version = 5
	ctx.quality_tier = "High"
	ctx.world_root = world_root
	ctx.is_headless = true
	ctx.launch_config = {
		"selected_character_id": "race_shield_dwarf",
		"visual_style_preset": "B",
		"save_path": "user://saves/m1_11_test.json",
	}

	var coord: TerrainStreamingCoordinator = TerrainStreamingCoordinator.new()
	var streaming: WorldStreamingService = WorldStreamingService.new()
	_check(streaming.bind_terrain_coordinator(coord) == OK, "bind_terrain_coordinator must succeed")

	var registry: WorldServiceRegistry = WorldServiceRegistry.new()
	# Deliberately register in scrambled/reverse order to verify canonical ordering.
	var scrambled: Array[WorldServiceBase] = [
		WorldDiagnostics.new(),
		WorldPresentationService.new(),
		WorldSaveService.new(),
		WorldInteractionService.new(),
		WorldCombatService.new(),
		WorldQuestService.new(),
		WorldSocietyService.new(),
		WorldCharacterService.new(),
		streaming,
		WorldClockService.new(),
		WorldBootstrap.new(),
	]
	for svc: WorldServiceBase in scrambled:
		var reg_err: Error = registry.register_service(svc)
		_check(reg_err == OK, "register_service failed for %s: %s" % [String(svc.get_service_id()), registry.get_last_error()])

	return {
		"root": world_root,
		"context": ctx,
		"registry": registry,
		"coordinator": coord,
	}


func _filter_trace_prefix(trace: Array[String], prefix: String) -> Array[String]:
	var out: Array[String] = []
	for item: String in trace:
		if item.begins_with(prefix):
			out.append(item.trim_prefix(prefix))
	return out


func _run() -> void:
	if DisplayServer.get_name().to_lower() != "headless":
		_check(false, "Test must run strictly in headless mode")
		quit(1)
		return

	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# 1. Verify duplicate mutable state owner rejection (peer service + legacy handoff).
	var guard_reg: WorldServiceRegistry = WorldServiceRegistry.new()
	_check(guard_reg.claim_legacy_state_keys("seed_world_main.clock", PackedStringArray(["clock.sim_tick"])) == OK,
		"claim_legacy_state_keys must succeed")
	var blocked_clock: WorldClockService = WorldClockService.new()
	_check(guard_reg.register_service(blocked_clock) == ERR_ALREADY_IN_USE,
		"Rule 6: service colliding with legacy mutable state claim must be rejected with ERR_ALREADY_IN_USE")
	guard_reg.release_legacy_state_keys("seed_world_main.clock")
	_check(guard_reg.register_service(blocked_clock) == OK,
		"Clock service registration must succeed once legacy state claim is released")
	var dup_mock := _DuplicateOwnerMockService.new()
	_check(guard_reg.register_service(dup_mock) == ERR_ALREADY_IN_USE,
		"Rule 6: duplicate peer mutable state owner must be rejected with ERR_ALREADY_IN_USE")
	# Verify missing dependency rejection (world_clock depends on world_bootstrap).
	var missing_dep_ctx: WorldContext = WorldContext.new()
	_check(guard_reg.configure_all(missing_dep_ctx) == ERR_UNCONFIGURED,
		"configure_all must reject registry with missing declared dependency")

	# 2. Build primary 11-service + 8-terrain-service stack in scrambled registration order.
	var stack_a: Dictionary = _build_stack("WorldRootA")
	var reg_a: WorldServiceRegistry = stack_a["registry"] as WorldServiceRegistry
	var ctx_a: WorldContext = stack_a["context"] as WorldContext
	var coord_a: TerrainStreamingCoordinator = stack_a["coordinator"] as TerrainStreamingCoordinator
	var root_a: Node3D = stack_a["root"] as Node3D

	var resolved_ids: Array[String] = []
	for sid: String in reg_a.get_ordered_service_ids():
		resolved_ids.append(sid)
	_check(resolved_ids == EXPECTED_WORLD_ORDER,
		"Deterministic world order mismatch: got=%s" % str(resolved_ids))

	# 3. Configure & activate lifecycle with forward order verification.
	_check(reg_a.configure_all(ctx_a) == OK, "configure_all failed: " + reg_a.get_last_error())
	_check(reg_a.activate_all() == OK, "activate_all failed: " + reg_a.get_last_error())

	var configured_world: Array[String] = _filter_trace_prefix(ctx_a.lifecycle_trace, "configure:")
	var activated_world: Array[String] = _filter_trace_prefix(ctx_a.lifecycle_trace, "activate:")
	_check(configured_world == EXPECTED_WORLD_ORDER, "World configure order mismatch: %s" % str(configured_world))
	_check(activated_world == EXPECTED_WORLD_ORDER, "World activate order mismatch: %s" % str(activated_world))

	var tctx_a: TerrainServiceContext = coord_a.get_terrain_context()
	var configured_terrain: Array[String] = _filter_trace_prefix(tctx_a.lifecycle_trace, "terrain.configure:")
	var activated_terrain: Array[String] = _filter_trace_prefix(tctx_a.lifecycle_trace, "terrain.activate:")
	_check(configured_terrain == EXPECTED_TERRAIN_ORDER, "Terrain configure order mismatch: %s" % str(configured_terrain))
	_check(activated_terrain == EXPECTED_TERRAIN_ORDER, "Terrain activate order mismatch: %s" % str(activated_terrain))

	# 4. Exercise domain contracts across ticks 1..5 and verify deterministic tick ordering.
	var streaming_a: WorldStreamingService = reg_a.get_service(&"world_streaming") as WorldStreamingService
	var character_a: WorldCharacterService = reg_a.get_service(&"world_character") as WorldCharacterService
	var society_a: WorldSocietyService = reg_a.get_service(&"world_society") as WorldSocietyService
	var quest_a: WorldQuestService = reg_a.get_service(&"world_quest") as WorldQuestService
	var combat_a: WorldCombatService = reg_a.get_service(&"world_combat") as WorldCombatService
	var interaction_a: WorldInteractionService = reg_a.get_service(&"world_interaction") as WorldInteractionService
	var save_a: WorldSaveService = reg_a.get_service(&"world_save") as WorldSaveService
	var presentation_a: WorldPresentationService = reg_a.get_service(&"world_presentation") as WorldPresentationService
	var diag_a: WorldDiagnostics = reg_a.get_service(&"world_diagnostics") as WorldDiagnostics

	var focus_target := Vector3(-304.0, 34.0, -512.0)
	streaming_a.request_district_transition("market_plaza", focus_target)
	character_a.execute_equipment_tx({"action": "equip", "slot_id": "boots", "item_id": "iron_greaves"})
	character_a.set_active_weapon("cinder_halberd")
	society_a.register_npc_schedule("npc_miller_01", {"role": "miller", "district": "hydro_mill"})
	society_a.execute_market_trade("grain_sack", 3, true, "market_plaza")
	quest_a.accept_quest("q_hydro_mill_contract", {"stage": "open_sluice"})
	combat_a.set_turn_based_mode(true)
	combat_a.apply_buff("hearth_warmth", 12)
	combat_a.submit_combat_action("melee_strike", {"damage": 24})
	interaction_a.toggle_door("door_mill_north")
	interaction_a.set_sluice_open(true)
	presentation_a.set_style_preset("C")
	presentation_a.set_weather_mode("rain")

	for t: int in range(1, 6):
		ctx_a.clear_trace()
		tctx_a.clear_trace()
		_check(reg_a.tick_simulation_all(t) == OK, "tick_simulation_all(%d) failed" % t)
		reg_a.present_all(0.016)
		var tick_world: Array[String] = _filter_trace_prefix(ctx_a.lifecycle_trace, "tick:%d:" % t)
		var present_world: Array[String] = _filter_trace_prefix(ctx_a.lifecycle_trace, "present:")
		var tick_terrain: Array[String] = _filter_trace_prefix(tctx_a.lifecycle_trace, "terrain.tick:%d:" % t)
		var present_terrain: Array[String] = _filter_trace_prefix(tctx_a.lifecycle_trace, "terrain.present:")
		_check(tick_world == EXPECTED_WORLD_ORDER, "World tick %d order mismatch" % t)
		_check(present_world == EXPECTED_WORLD_ORDER, "World present %d order mismatch" % t)
		_check(tick_terrain == EXPECTED_TERRAIN_ORDER, "Terrain tick %d order mismatch" % t)
		_check(present_terrain == EXPECTED_TERRAIN_ORDER, "Terrain present %d order mismatch" % t)

	_check(reg_a.tick_simulation_all(3) == ERR_INVALID_PARAMETER,
		"Non-monotonic tick regression must be rejected")
	_check(streaming_a.is_destination_collision_ready(focus_target),
		"Focus tile collision must be ready after 5 streaming ticks")
	var tdiag: Dictionary = coord_a.get_diagnostics_report()
	_check(int(tdiag["resident_tiles"]) > 0 and int(tdiag["uploaded_meshes"]) == int(tdiag["resident_tiles"]),
		"Terrain resident cache and mesh uploader counts must stay aligned")
	_check(int(diag_a.collect_world_report()["sample_count"]) == 5,
		"WorldDiagnostics must have observed 5 ticks")

	# 5. State capture, schema validation, tamper rejection, and exact round-trip restore.
	var snap_a: Dictionary = reg_a.capture_all_state()
	var save_env: Dictionary = save_a.build_save_envelope(snap_a)
	var save_val: Dictionary = save_a.validate_save_envelope(save_env)
	_check(bool(save_val.get("ok", false)), "WorldSaveService envelope validation must pass")

	var bad_reg_schema: Dictionary = snap_a.duplicate(true)
	bad_reg_schema["registry_schema_version"] = 999
	_check(reg_a.restore_all_state(bad_reg_schema) == ERR_FILE_UNRECOGNIZED,
		"Unsupported registry_schema_version must fail with ERR_FILE_UNRECOGNIZED")

	var bad_digest: Dictionary = snap_a.duplicate(true)
	bad_digest["last_tick"] = 9999
	_check(reg_a.restore_all_state(bad_digest) == ERR_FILE_CORRUPT,
		"Tampered state envelope must fail digest check with ERR_FILE_CORRUPT")

	var bad_svc_schema: Dictionary = snap_a.duplicate(true)
	bad_svc_schema.erase("state_digest_sha256")
	(bad_svc_schema["services"]["world_clock"] as Dictionary)["schema_version"] = 77
	_check(reg_a.restore_all_state(bad_svc_schema) == ERR_FILE_UNRECOGNIZED,
		"Unsupported per-service schema_version must fail with ERR_FILE_UNRECOGNIZED")

	# Diverge live state, then restore snap_a and verify exact byte-for-byte equality.
	quest_a.complete_quest("q_hydro_mill_contract")
	interaction_a.set_sluice_open(false)
	coord_a.notify_terrain_edit(2)
	_check(reg_a.tick_simulation_all(6) == OK, "Divergent tick 6 failed")
	var snap_diverged: Dictionary = reg_a.capture_all_state()
	_check(snap_diverged["state_digest_sha256"] != snap_a["state_digest_sha256"],
		"Diverged state digest must differ from snap_a")

	_check(reg_a.restore_all_state(snap_a) == OK, "restore_all_state(snap_a) failed: " + reg_a.get_last_error())
	var snap_b: Dictionary = reg_a.capture_all_state()
	_check(snap_b["state_digest_sha256"] == snap_a["state_digest_sha256"],
		"Round-trip restore digest mismatch: a=%s b=%s" % [snap_a["state_digest_sha256"], snap_b["state_digest_sha256"]])
	_check(JSON.stringify(snap_b) == JSON.stringify(snap_a),
		"Round-trip restore canonical JSON must match snap_a identically")

	# 6. Dual-track determinism parity proof across two independent stacks.
	var stack_b: Dictionary = _build_stack("WorldRootB")
	var reg_b: WorldServiceRegistry = stack_b["registry"] as WorldServiceRegistry
	var ctx_b: WorldContext = stack_b["context"] as WorldContext
	var coord_b: TerrainStreamingCoordinator = stack_b["coordinator"] as TerrainStreamingCoordinator
	var root_b: Node3D = stack_b["root"] as Node3D

	_check(reg_b.configure_all(ctx_b) == OK, "Stack B configure_all failed")
	_check(reg_b.activate_all() == OK, "Stack B activate_all failed")
	_check(reg_b.restore_all_state(snap_a) == OK, "Stack B restore_all_state failed: " + reg_b.get_last_error())

	for t: int in range(6, 11):
		_check(reg_a.tick_simulation_all(t) == OK, "Stack A tick %d failed" % t)
		_check(reg_b.tick_simulation_all(t) == OK, "Stack B tick %d failed" % t)
		reg_a.present_all(0.016)
		reg_b.present_all(0.016)

	var replay_a: Dictionary = reg_a.capture_all_state()
	var replay_b: Dictionary = reg_b.capture_all_state()
	_check(replay_a["state_digest_sha256"] == replay_b["state_digest_sha256"],
		"Dual-track replay digest mismatch after ticks 6..10")
	_check(JSON.stringify(replay_a) == JSON.stringify(replay_b),
		"Dual-track replay canonical JSON mismatch after ticks 6..10")

	# 7. Strict reverse-order shutdown and zero orphan node verification.
	ctx_a.clear_trace()
	tctx_a.clear_trace()
	reg_a.shutdown_all()
	reg_b.shutdown_all()

	var expected_world_reverse: Array[String] = EXPECTED_WORLD_ORDER.duplicate()
	expected_world_reverse.reverse()
	var expected_terrain_reverse: Array[String] = EXPECTED_TERRAIN_ORDER.duplicate()
	expected_terrain_reverse.reverse()

	var shutdown_world: Array[String] = _filter_trace_prefix(ctx_a.lifecycle_trace, "shutdown:")
	var shutdown_terrain: Array[String] = _filter_trace_prefix(tctx_a.lifecycle_trace, "terrain.shutdown:")
	_check(shutdown_world == expected_world_reverse,
		"World shutdown reverse order mismatch: got=%s expected=%s" % [str(shutdown_world), str(expected_world_reverse)])
	_check(shutdown_terrain == expected_terrain_reverse,
		"Terrain shutdown reverse order mismatch: got=%s expected=%s" % [str(shutdown_terrain), str(expected_terrain_reverse)])

	_check(root_a.get_child_count() == 0, "WorldRootA must have 0 children after shutdown, got %d" % root_a.get_child_count())
	_check(root_b.get_child_count() == 0, "WorldRootB must have 0 children after shutdown, got %d" % root_b.get_child_count())

	root.remove_child(root_a)
	root_a.free()
	root.remove_child(root_b)
	root_b.free()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(final_orphans == baseline_orphans,
		"Orphan node leak detected: baseline=%d final=%d" % [baseline_orphans, final_orphans])

	if not _failures.is_empty():
		printerr("FAILED M1-11 service contract suite with %d failure(s)." % _failures.size())
		quit(1)
		return

	print("PASS M1-11 service contracts | world_services=%d | terrain_services=%d | replay_digest=%s | orphan_delta=%d" % [
		EXPECTED_WORLD_ORDER.size(),
		EXPECTED_TERRAIN_ORDER.size(),
		str(replay_a["state_digest_sha256"]).substr(0, 16),
		final_orphans - baseline_orphans,
	])
	quit(0)
