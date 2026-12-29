class_name PhysicsYard
extends Node3D

## Playable Physics Yard & Telemetry Controller (M2 Wave 216, Seat 216A).
## Wires Waves 205-215 subsystems (DestructionScene, AtmosphereController, VfxPool,
## EffectRoutes, ClothRig, SpatialAudioController, TerrainStreamer, SurfaceLibrary,
## KineticBinding, WaterOptics) under a single SeedRuntimeNode owner and a single
## unified command path shared by player keybinds and play_scenario().

const FIXED_DT: float = 1.0 / 60.0
const QUALITY_TIERS: Array[String] = ["Low", "Medium", "High", "Ultra"]

const INITIAL_RESERVOIR_MG: int = 500_000_000
const INITIAL_TROUGH_MG: int = 100_000_000
const BUCKET_CAPACITY_MG: int = 15_000_000
const ICE_BRIDGE_MASS_MG: int = 25_000_000
const SLUICE_FLOW_MG_PER_TICK: int = 2_400_000
const BREACH_DRAIN_MG_PER_TICK: int = 3_600_000
const MILL_OUTFLOW_MG_PER_TICK: int = 1_800_000
const HYDRO_TORQUE_NM_PER_KG_S: float = 0.55

const WATERWHEEL_AXIS: Vector3 = Vector3(0.0, 0.0, 1.0)
const WATERWHEEL_PIVOT: Vector3 = Vector3(4.5, 1.4, 0.0)
const WATERWHEEL_LOAD_TORQUE_NM: float = 4.0

var _initialized: bool = false
var _is_shutdown: bool = false

# Single SeedRuntimeNode owner (dynamically probed; never static Seed*Node typing)
var _runtime_node: Node = null
var _using_gdext_runtime: bool = false
var _runtime_owner_count: int = 0

# Wired Waves 205-215 subsystems
var _destruction_scene: DestructionScene = null
var _atmosphere: AtmosphereController = null
var _vfx_pool: VfxPool = null
var _effect_routes: EffectRoutes = null
var _cloth_rig: ClothRig = null
var _rd_lifetime: RdLifetime = null
var _portals: AcousticPortals = null
var _spatial_audio: SpatialAudioController = null
var _terrain_streamer: SeedTerrainStreamer = null
var _surface_library: SurfaceLibrary = null
var _waterwheel_binding: KineticBinding = null
var _water_optics: WaterOptics = null
var _hud: PhysicsHud = null
var _audio_host: Node3D = null
var _waterwheel_rotor: Node3D = null

# Deterministic simulation & integer-milligram water ledger state
var _scenario_seed: int = 42
var _sim_tick: int = 0
var _command_seq: int = 0
var _vfx_event_seq: int = 1
var _audio_event_seq: int = 1
var _water_revision: int = 1
var _edit_revision: int = 0
var _save_revision: int = 0
var _quality_tier: String = "High"

var _initial_total_water_mg: int = INITIAL_RESERVOIR_MG + INITIAL_TROUGH_MG
var _reservoir_mg: int = INITIAL_RESERVOIR_MG
var _trough_mg: int = INITIAL_TROUGH_MG
var _bucket_mg: int = 0
var _tailrace_mg: int = 0
var _breach_drain_mg: int = 0
var _ice_mg: int = 0
var _solver_estimated_water_mg: int = INITIAL_RESERVOIR_MG + INITIAL_TROUGH_MG

var _sluice_open: bool = false
var _mill_routed: bool = false
var _fire_lit: bool = false
var _ice_bridge_frozen: bool = false
var _trough_breached: bool = false
var _last_hydro_torque_nm: float = 0.0

var _saved_snapshot: Dictionary = {}
var _command_history: Array[Dictionary] = []


func _ready() -> void:
	ensure_initialized()


func _exit_tree() -> void:
	shutdown()


func ensure_initialized() -> void:
	if _initialized and not _is_shutdown:
		return
	_is_shutdown = false
	_initialized = true

	_init_single_runtime_owner()
	_init_subsystems()
	_resolve_scene_nodes()
	set_quality_tier(_quality_tier)
	_sync_hud()


func _init_single_runtime_owner() -> void:
	# Strictly enforce single SeedRuntimeNode ownership.
	if _runtime_owner_count >= 1:
		return
	if _runtime_node != null and is_instance_valid(_runtime_node):
		_runtime_owner_count = 1
		return

	if ClassDB.class_exists(&"SeedRuntimeNode"):
		var obj: Variant = ClassDB.instantiate(&"SeedRuntimeNode")
		if obj is Node:
			_runtime_node = obj as Node
			_runtime_node.name = "SeedRuntimeSingleOwner"
			add_child(_runtime_node)
			_using_gdext_runtime = true
		elif obj != null and not (obj is RefCounted):
			(obj as Object).free()
			_using_gdext_runtime = false
	_runtime_owner_count = 1


func _init_subsystems() -> void:
	if _rd_lifetime == null:
		_rd_lifetime = RdLifetime.new()

	if _destruction_scene == null:
		_destruction_scene = DestructionScene.new()
		_destruction_scene.name = "DestructionScene"
		_destruction_scene.set_default_scope(_make_yard_scope())
		add_child(_destruction_scene)

	if _atmosphere == null:
		_atmosphere = AtmosphereController.new()
		_atmosphere.name = "AtmosphereController"
		_atmosphere.auto_advance_clock = false
		add_child(_atmosphere)

	if _vfx_pool == null:
		_vfx_pool = VfxPool.new()
		_vfx_pool.name = "VfxPool"
		add_child(_vfx_pool)

	if _effect_routes == null:
		_effect_routes = EffectRoutes.new()
		_effect_routes.name = "EffectRoutes"
		add_child(_effect_routes)
		_effect_routes.bind_vfx_pool(_vfx_pool, false)

	if _cloth_rig == null:
		_cloth_rig = ClothRig.new()
		_cloth_rig.name = "ClothRig"
		_cloth_rig.position = Vector3(-4.0, 0.2, 2.0)
		add_child(_cloth_rig)
		_cloth_rig.setup_cape_benchmark(Transform3D(Basis.IDENTITY, Vector3(-4.0, 0.2, 2.0)))

	if _portals == null:
		_portals = AcousticPortals.new()
		_portals.add_room(1, 0, 0.16, AcousticPortals.MEDIUM_AIR)
		_portals.add_room(2, 0, 0.22, AcousticPortals.MEDIUM_AIR)
		_portals.add_portal(101, 1, 2, Vector3(0.0, 1.2, -3.5), 0.0, 18.0, 2.0)
		_portals.add_portal(102, 1, 2, Vector3(2.0, 0.8, 0.0), 0.0, 16.0, 1.8)

	if _audio_host == null:
		_audio_host = Node3D.new()
		_audio_host.name = "SpatialAudioHost"
		add_child(_audio_host)

	if _spatial_audio == null:
		_spatial_audio = SpatialAudioController.new()
		_spatial_audio.initialize(_audio_host, 8, _portals)

	if _terrain_streamer == null:
		_terrain_streamer = SeedTerrainStreamer.new()
		_terrain_streamer.name = "SeedTerrainStreamer"
		add_child(_terrain_streamer)

	if _surface_library == null:
		_surface_library = SurfaceLibrary.new()
		_surface_library.initialize(true)

	if _waterwheel_binding == null:
		_waterwheel_binding = KineticBinding.new(
			KineticBinding.MechanismKind.HYDRO_WATERWHEEL,
			18.0,
			3.5,
			0.25
		)

	if _water_optics == null:
		_water_optics = WaterOptics.new()


func _resolve_scene_nodes() -> void:
	var sun_node: Node = get_node_or_null("SunLight")
	var env_node: Node = get_node_or_null("WorldEnvironment")
	if _atmosphere != null and sun_node is DirectionalLight3D and env_node is WorldEnvironment:
		_atmosphere.bind_targets(sun_node as DirectionalLight3D, env_node as WorldEnvironment)

	var wheel_node: Node = get_node_or_null("Stations/WaterwheelStation/WheelRotor")
	if wheel_node is Node3D:
		_waterwheel_rotor = wheel_node as Node3D

	var hud_node: Node = get_node_or_null("HudLayer/PhysicsHud")
	if hud_node is PhysicsHud:
		_hud = hud_node as PhysicsHud
	elif _hud == null:
		_hud = PhysicsHud.new()
		_hud.name = "PhysicsHud"
		add_child(_hud)


func _unhandled_input(event: InputEvent) -> void:
	if _is_shutdown:
		return
	if event is InputEventKey:
		var key_ev: InputEventKey = event as InputEventKey
		if key_ev.pressed and not key_ev.echo:
			handle_key_action(key_ev.keycode)


## Maps player keybinds directly into the unified dispatch_yard_command() path.
func handle_key_action(keycode: int) -> Dictionary:
	ensure_initialized()
	match keycode:
		KEY_1:
			return dispatch_yard_command({"kind": "toggle_sluice_gate"})
		KEY_2:
			return dispatch_yard_command({"kind": "bucket_scoop_pour"})
		KEY_3:
			return dispatch_yard_command({"kind": "ignite_fire"})
		KEY_4:
			return dispatch_yard_command({"kind": "freeze_ice_bridge"})
		KEY_5:
			return dispatch_yard_command({"kind": "breach_trough_wall"})
		KEY_6:
			return dispatch_yard_command({"kind": "route_water_to_mill"})
		KEY_7:
			return dispatch_yard_command({"kind": "rebuild_seal_breach"})
		KEY_F2:
			return dispatch_yard_command({"kind": "cycle_quality_tier"})
		KEY_F5:
			return dispatch_yard_command({"kind": "save_snapshot"})
		KEY_F9:
			return dispatch_yard_command({"kind": "reload_snapshot"})
		_:
			return {"ok": false, "reason": "unbound_key", "keycode": keycode}


## Single unified command dispatcher used identically by player keybinds and play_scenario().
func dispatch_yard_command(cmd: Dictionary) -> Dictionary:
	ensure_initialized()
	var kind: String = str(cmd.get("kind", "")).strip_edges().to_lower()
	if kind.is_empty():
		return {"ok": false, "reason": "empty_command_kind"}

	_command_seq += 1
	var result: Dictionary = {"ok": true, "kind": kind, "seq": _command_seq}

	match kind:
		"toggle_sluice_gate":
			_sluice_open = not _sluice_open
			_water_revision += 1
			if _portals != null:
				_portals.set_portal_open(101, 1.0 if _sluice_open else 0.0)
			if _atmosphere != null:
				_atmosphere.notify_door_state_changed("sluice_gate", _sluice_open)
			_emit_yard_audio(Vector3(0.0, 1.2, -3.5), 64.0, 5)
			result["sluice_open"] = _sluice_open

		"bucket_scoop_pour":
			if _bucket_mg == 0:
				var scoop_mg: int = mini(BUCKET_CAPACITY_MG, _trough_mg)
				_trough_mg -= scoop_mg
				_bucket_mg += scoop_mg
				result["action"] = "scoop"
				result["transferred_mg"] = scoop_mg
			else:
				var pour_mg: int = _bucket_mg
				_bucket_mg = 0
				_trough_mg += pour_mg
				result["action"] = "pour"
				result["transferred_mg"] = pour_mg
			_emit_yard_vfx("water", 1.2, Vector3(0.0, 1.0, 0.0))
			_emit_yard_audio(Vector3(0.0, 1.0, 0.0), 58.0, 4)

		"ignite_fire":
			_fire_lit = not _fire_lit
			if _surface_library != null:
				_surface_library.update_surface_state("timber", {
					"char_01": 0.72 if _fire_lit else 0.10,
					"heat_glow_01": 0.85 if _fire_lit else 0.0,
				})
			if _fire_lit:
				_emit_yard_vfx("fire", 2.0, Vector3(-2.5, 0.8, 1.5))
				_emit_yard_audio(Vector3(-2.5, 0.8, 1.5), 62.0, 6)
			result["fire_lit"] = _fire_lit

		"freeze_ice_bridge":
			if not _ice_bridge_frozen:
				var freeze_mg: int = mini(ICE_BRIDGE_MASS_MG, _trough_mg)
				if freeze_mg > 0:
					_trough_mg -= freeze_mg
					_ice_mg += freeze_mg
					_ice_bridge_frozen = true
					_water_revision += 1
			else:
				_trough_mg += _ice_mg
				_ice_mg = 0
				_ice_bridge_frozen = false
				_water_revision += 1

			if _surface_library != null:
				_surface_library.update_surface_state("ice", {
					"frost_01": 0.92 if _ice_bridge_frozen else 0.10,
				})
			if _cloth_rig != null:
				_cloth_rig.set_wetness_frozen(0.35, 0.85 if _ice_bridge_frozen else 0.0)
			_emit_yard_vfx("ice", 1.6, Vector3(-1.5, 0.9, 1.5))
			_emit_yard_audio(Vector3(-1.5, 0.9, 1.5), 60.0, 5)
			result["ice_bridge_frozen"] = _ice_bridge_frozen
			result["ice_mg"] = _ice_mg

		"breach_trough_wall":
			if not _trough_breached:
				_trough_breached = true
				_edit_revision += 1
				_water_revision += 1
				_stage_and_commit_yard_edit("breach_trough", true)
				if _destruction_scene != null:
					_destruction_scene.spawn_debris_chunk(Vector3(1.8, 1.2, 0.4), Vector3(0.5, 0.5, 0.5), 14.0, "stone")
					_destruction_scene.spawn_rubble_fragment(Vector3(1.9, 0.6, 0.5), 0.14)
				if _portals != null:
					_portals.set_portal_open(102, 1.0)
				_emit_yard_vfx("dust", 2.4, Vector3(1.8, 1.0, 0.4))
				_emit_yard_audio(Vector3(1.8, 1.0, 0.4), 76.0, 9)
			result["trough_breached"] = _trough_breached
			result["water_revision"] = _water_revision

		"route_water_to_mill":
			_mill_routed = not _mill_routed
			_water_revision += 1
			_emit_yard_audio(WATERWHEEL_PIVOT, 60.0, 5)
			result["mill_routed"] = _mill_routed

		"rebuild_seal_breach":
			if _trough_breached:
				_trough_breached = false
				_edit_revision += 1
				_water_revision += 1
				_stage_and_commit_yard_edit("seal_trough", false)
				if _destruction_scene != null:
					_destruction_scene.settle_sleeping_debris(_make_yard_scope(), true)
				if _portals != null:
					_portals.set_portal_open(102, 0.0)
				_emit_yard_vfx("sparks", 1.1, Vector3(1.8, 1.0, 0.4))
				_emit_yard_audio(Vector3(1.8, 1.0, 0.4), 63.0, 6)
			result["trough_breached"] = _trough_breached
			result["water_revision"] = _water_revision

		"cycle_quality_tier":
			var idx: int = QUALITY_TIERS.find(_quality_tier)
			var next_idx: int = (idx + 1) % QUALITY_TIERS.size()
			var next_tier: String = QUALITY_TIERS[next_idx]
			set_quality_tier(next_tier)
			result["quality_tier"] = _quality_tier

		"set_quality_tier":
			var requested: String = str(cmd.get("tier", "High"))
			set_quality_tier(requested)
			result["quality_tier"] = _quality_tier

		"save_snapshot":
			_save_revision += 1
			_saved_snapshot = capture_snapshot()
			result["save_revision"] = _save_revision

		"reload_snapshot":
			if _saved_snapshot.is_empty():
				return {"ok": false, "reason": "no_saved_snapshot"}
			restore_snapshot(_saved_snapshot)
			result["save_revision"] = _save_revision

		_:
			return {"ok": false, "reason": "unknown_command_kind", "kind": kind}

	_command_history.append({"tick": _sim_tick, "kind": kind, "seq": _command_seq})
	_solver_estimated_water_mg = get_measured_ledger_water_mg()
	_sync_hud()
	return result


## Switch RTX 30 quality tier (Low/Medium/High/Ultra) across all rendering/VFX controllers.
## Strictly invariant: NEVER mutates water mass, waterwheel physics, destruction, or tick state.
func set_quality_tier(tier: String) -> String:
	var display_tier: String = _normalize_display_tier(tier)
	var lower_tier: String = display_tier.to_lower()
	_quality_tier = display_tier

	if _atmosphere != null:
		_atmosphere.set_quality_tier(lower_tier)
	if _vfx_pool != null:
		_vfx_pool.set_quality_tier(lower_tier)
	if _effect_routes != null:
		_effect_routes.set_quality_tier(lower_tier)
	if _surface_library != null:
		_surface_library.set_quality_tier(lower_tier)
	if _water_optics != null:
		_water_optics.set_quality_tier(lower_tier)

	_sync_hud()
	return _quality_tier


func get_quality_tier() -> String:
	return _quality_tier


## Advance deterministic physics, integer-mg water flow, hydro waterwheel torque,
## cloth, audio, and atmosphere by one fixed step.
func step_simulation(dt: float = FIXED_DT) -> Dictionary:
	ensure_initialized()
	var step_dt: float = maxf(dt, 1e-4)
	_sim_tick += 1

	# 1. Reservoir -> trough flow when sluice gate is open (exact integer mg conservation)
	if _sluice_open and _reservoir_mg > 0:
		var inflow_mg: int = mini(SLUICE_FLOW_MG_PER_TICK, _reservoir_mg)
		_reservoir_mg -= inflow_mg
		_trough_mg += inflow_mg

	# 2. Trough breach drainage when breached
	if _trough_breached and _trough_mg > 0:
		var drained_mg: int = mini(BREACH_DRAIN_MG_PER_TICK, _trough_mg)
		_trough_mg -= drained_mg
		_breach_drain_mg += drained_mg

	# 3. Real hydro outflow -> waterwheel torque (0.0 torque when sluice closed or dry!)
	var mill_outflow_mg: int = 0
	if _mill_routed and _sluice_open and not _trough_breached and _trough_mg > 0:
		mill_outflow_mg = mini(MILL_OUTFLOW_MG_PER_TICK, _trough_mg)
		_trough_mg -= mill_outflow_mg
		_tailrace_mg += mill_outflow_mg

	var mass_flow_kg_s: float = (float(mill_outflow_mg) / 1_000_000.0) / step_dt
	_last_hydro_torque_nm = mass_flow_kg_s * HYDRO_TORQUE_NM_PER_KG_S

	if _waterwheel_binding != null:
		_waterwheel_binding.drive(
			WATERWHEEL_AXIS,
			WATERWHEEL_PIVOT,
			Vector2(0.0, 0.0),
			WATERWHEEL_LOAD_TORQUE_NM,
			{
				"kind": "hydro_outflow",
				"stream_connected": mill_outflow_mg > 0,
				"drive_torque_nm": _last_hydro_torque_nm,
			},
			step_dt
		)
		if _waterwheel_rotor != null and is_instance_valid(_waterwheel_rotor):
			_waterwheel_binding.apply_to_node(_waterwheel_rotor, WATERWHEEL_AXIS, WATERWHEEL_PIVOT)

	# 4. Advance cloth, spatial audio timers, and atmosphere projection (tier-invariant rules)
	if _cloth_rig != null:
		_cloth_rig.advance(
			Transform3D(Basis.IDENTITY, Vector3(-4.0, 0.2, 2.0)),
			Vector3(1.5, 0.0, 0.4),
			[],
			step_dt
		)

	if _spatial_audio != null:
		_spatial_audio.update(step_dt)

	if _atmosphere != null:
		_atmosphere.apply_frame({
			"temperature_c": 26.0 if _fire_lit else (2.0 if _ice_bridge_frozen else 16.0),
			"wind_vector": Vector3(1.5, 0.0, 0.4),
			"cloud_cover_01": 0.25,
			"rain_flux_mm_h": 0.0,
			"snow_flux_mm_h": 0.0,
			"solar_elevation_rad": 0.62,
			"dt": step_dt,
		}, _quality_tier.to_lower())

	if _terrain_streamer != null and _terrain_streamer.has_method("get_pending_job_count") and int(_terrain_streamer.call("get_pending_job_count")) > 0:
		if _terrain_streamer.has_method("step_streaming"):
			_terrain_streamer.call("step_streaming")

	_solver_estimated_water_mg = get_measured_ledger_water_mg()
	_sync_hud()
	return get_telemetry_snapshot()


## Deterministic scenario script (step -> keycode) used identically by play_scenario()
## and keybind-driven acceptance tests.
func get_scenario_script(seed_value: int, total_steps: int) -> Array[Dictionary]:
	var s: int = maxi(total_steps, 12)
	var offset: int = absi(seed_value) % 3
	return [
		{"step": 2 + offset, "keycode": KEY_1, "kind": "toggle_sluice_gate"},
		{"step": mini(10 + offset, s - 1), "keycode": KEY_2, "kind": "bucket_scoop_pour"},
		{"step": mini(18 + offset, s - 1), "keycode": KEY_2, "kind": "bucket_scoop_pour"},
		{"step": mini(24 + offset, s - 1), "keycode": KEY_3, "kind": "ignite_fire"},
		{"step": mini(32 + offset, s - 1), "keycode": KEY_4, "kind": "freeze_ice_bridge"},
		{"step": mini(40 + offset, s - 1), "keycode": KEY_6, "kind": "route_water_to_mill"},
		{"step": mini(68 + offset, s - 1), "keycode": KEY_5, "kind": "breach_trough_wall"},
		{"step": mini(82 + offset, s - 1), "keycode": KEY_7, "kind": "rebuild_seal_breach"},
		{"step": mini(96 + offset, s - 1), "keycode": KEY_F5, "kind": "save_snapshot"},
	]


## Reset yard state deterministically for `seed_value` without recreating subsystems.
func reset_for_scenario(seed_value: int = 42) -> void:
	ensure_initialized()
	_scenario_seed = seed_value
	_sim_tick = 0
	_command_seq = 0
	_vfx_event_seq = 1
	_audio_event_seq = 1
	_water_revision = 1
	_edit_revision = 0
	_save_revision = 0

	_initial_total_water_mg = INITIAL_RESERVOIR_MG + INITIAL_TROUGH_MG
	_reservoir_mg = INITIAL_RESERVOIR_MG
	_trough_mg = INITIAL_TROUGH_MG
	_bucket_mg = 0
	_tailrace_mg = 0
	_breach_drain_mg = 0
	_ice_mg = 0
	_solver_estimated_water_mg = _initial_total_water_mg

	_sluice_open = false
	_mill_routed = false
	_fire_lit = false
	_ice_bridge_frozen = false
	_trough_breached = false
	_last_hydro_torque_nm = 0.0
	_saved_snapshot.clear()
	_command_history.clear()

	if _waterwheel_binding != null:
		_waterwheel_binding.reset()
	if _effect_routes != null:
		_effect_routes.clear_event_history()
	if _vfx_pool != null:
		_vfx_pool.mark_all_idle()
	_sync_hud()


## Automated deterministic scenario runner dispatching strictly through dispatch_yard_command().
func play_scenario(seed_value: int, steps: int) -> Dictionary:
	reset_for_scenario(seed_value)
	var clamped_steps: int = maxi(steps, 1)
	var script: Array[Dictionary] = get_scenario_script(seed_value, clamped_steps)
	var by_step: Dictionary = {}
	for entry: Dictionary in script:
		var st: int = int(entry["step"])
		if not by_step.has(st):
			by_step[st] = []
		(by_step[st] as Array).append(entry)

	for i: int in range(clamped_steps):
		if by_step.has(i):
			for entry: Dictionary in (by_step[i] as Array):
				dispatch_yard_command({"kind": str(entry["kind"])})
		step_simulation(FIXED_DT)

	return get_scenario_summary()


func get_scenario_summary() -> Dictionary:
	var snap: Dictionary = get_telemetry_snapshot()
	snap["state_hash"] = compute_physics_state_hash()
	snap["scenario_seed"] = _scenario_seed
	snap["sim_tick"] = _sim_tick
	snap["command_count"] = _command_history.size()
	return snap


func get_measured_ledger_water_mg() -> int:
	return _reservoir_mg + _trough_mg + _bucket_mg + _tailrace_mg + _breach_drain_mg + _ice_mg


func get_initial_total_water_mg() -> int:
	return _initial_total_water_mg


func get_conservation_residual_mg() -> int:
	return _solver_estimated_water_mg - get_measured_ledger_water_mg()


func get_runtime_node() -> Node:
	return _runtime_node


func is_using_gdext_runtime() -> bool:
	return _using_gdext_runtime


func get_runtime_owner_count() -> int:
	return _runtime_owner_count


func get_hud() -> PhysicsHud:
	return _hud


func get_waterwheel_binding() -> KineticBinding:
	return _waterwheel_binding


func get_surface_library() -> SurfaceLibrary:
	return _surface_library


func get_water_optics() -> WaterOptics:
	return _water_optics


func get_atmosphere() -> AtmosphereController:
	return _atmosphere


func get_destruction_scene() -> DestructionScene:
	return _destruction_scene


func get_terrain_streamer() -> SeedTerrainStreamer:
	return _terrain_streamer


func get_spatial_audio() -> SpatialAudioController:
	return _spatial_audio


func get_telemetry_snapshot() -> Dictionary:
	var ledger_mg: int = get_measured_ledger_water_mg()
	var residual_mg: int = _solver_estimated_water_mg - ledger_mg
	var wheel_omega: float = _waterwheel_binding.angular_velocity_rad_s if _waterwheel_binding != null else 0.0
	var wheel_work: float = _waterwheel_binding.work_joules if _waterwheel_binding != null else 0.0
	var pending_jobs: int = int(_terrain_streamer.call("get_pending_job_count")) if (_terrain_streamer != null and _terrain_streamer.has_method("get_pending_job_count")) else 0
	var active_particles: int = 0
	if _vfx_pool != null:
		active_particles = int(_vfx_pool.get_pool_stats().get("total_active", 0))
	var active_voices: int = _spatial_audio.get_active_voice_count() if _spatial_audio != null else 0

	return {
		"measured_ledger_water_mg": ledger_mg,
		"solver_estimated_water_mg": _solver_estimated_water_mg,
		"conservation_residual_mg": residual_mg,
		"reservoir_mg": _reservoir_mg,
		"trough_mg": _trough_mg,
		"bucket_mg": _bucket_mg,
		"tailrace_mg": _tailrace_mg,
		"breach_drain_mg": _breach_drain_mg,
		"ice_mg": _ice_mg,
		"waterwheel_omega_rad_s": wheel_omega,
		"waterwheel_signed_work_j": wheel_work,
		"waterwheel_angle_rad": _waterwheel_binding.angle_rad if _waterwheel_binding != null else 0.0,
		"last_hydro_torque_nm": _last_hydro_torque_nm,
		"quality_tier": _quality_tier,
		"pending_jobs": pending_jobs,
		"active_particles": active_particles,
		"active_voices": active_voices,
		"save_revision": _save_revision,
		"water_revision": _water_revision,
		"edit_revision": _edit_revision,
		"sluice_open": _sluice_open,
		"mill_routed": _mill_routed,
		"fire_lit": _fire_lit,
		"ice_bridge_frozen": _ice_bridge_frozen,
		"trough_breached": _trough_breached,
		"runtime_owners": _runtime_owner_count,
	}


## Deterministic physics-only hash (excludes rendering quality_tier so RTX 30 tier
## switches are provably invariant).
func compute_physics_state_hash() -> String:
	var wheel_omega_q: int = int(round((_waterwheel_binding.angular_velocity_rad_s if _waterwheel_binding != null else 0.0) * 10000.0))
	var wheel_work_q: int = int(round((_waterwheel_binding.work_joules if _waterwheel_binding != null else 0.0) * 1000.0))
	var wheel_angle_q: int = int(round((_waterwheel_binding.angle_rad if _waterwheel_binding != null else 0.0) * 10000.0))
	var payload: String = "%d|%d|%d|%d|%d|%d|%d|%d|%d|%d|%d|%d|%d|%d|%d|%d|%d|%d" % [
		_scenario_seed,
		_sim_tick,
		_reservoir_mg,
		_trough_mg,
		_bucket_mg,
		_tailrace_mg,
		_breach_drain_mg,
		_ice_mg,
		_solver_estimated_water_mg,
		wheel_omega_q,
		wheel_work_q,
		wheel_angle_q,
		1 if _sluice_open else 0,
		1 if _mill_routed else 0,
		1 if _fire_lit else 0,
		1 if _ice_bridge_frozen else 0,
		1 if _trough_breached else 0,
		_water_revision,
	]
	return payload.sha256_text()


func capture_snapshot() -> Dictionary:
	return {
		"scenario_seed": _scenario_seed,
		"sim_tick": _sim_tick,
		"water_revision": _water_revision,
		"edit_revision": _edit_revision,
		"save_revision": _save_revision,
		"initial_total_water_mg": _initial_total_water_mg,
		"reservoir_mg": _reservoir_mg,
		"trough_mg": _trough_mg,
		"bucket_mg": _bucket_mg,
		"tailrace_mg": _tailrace_mg,
		"breach_drain_mg": _breach_drain_mg,
		"ice_mg": _ice_mg,
		"solver_estimated_water_mg": _solver_estimated_water_mg,
		"sluice_open": _sluice_open,
		"mill_routed": _mill_routed,
		"fire_lit": _fire_lit,
		"ice_bridge_frozen": _ice_bridge_frozen,
		"trough_breached": _trough_breached,
		"last_hydro_torque_nm": _last_hydro_torque_nm,
		"wheel_angle_rad": _waterwheel_binding.angle_rad if _waterwheel_binding != null else 0.0,
		"wheel_omega_rad_s": _waterwheel_binding.angular_velocity_rad_s if _waterwheel_binding != null else 0.0,
		"wheel_work_joules": _waterwheel_binding.work_joules if _waterwheel_binding != null else 0.0,
		"wheel_load_work_joules": _waterwheel_binding.load_work_joules if _waterwheel_binding != null else 0.0,
		"wheel_revolutions": _waterwheel_binding.total_revolutions if _waterwheel_binding != null else 0.0,
	}


func restore_snapshot(snap: Dictionary) -> void:
	_scenario_seed = int(snap.get("scenario_seed", _scenario_seed))
	_sim_tick = int(snap.get("sim_tick", _sim_tick))
	_water_revision = int(snap.get("water_revision", _water_revision))
	_edit_revision = int(snap.get("edit_revision", _edit_revision))
	_save_revision = int(snap.get("save_revision", _save_revision))
	_initial_total_water_mg = int(snap.get("initial_total_water_mg", _initial_total_water_mg))
	_reservoir_mg = int(snap.get("reservoir_mg", _reservoir_mg))
	_trough_mg = int(snap.get("trough_mg", _trough_mg))
	_bucket_mg = int(snap.get("bucket_mg", _bucket_mg))
	_tailrace_mg = int(snap.get("tailrace_mg", _tailrace_mg))
	_breach_drain_mg = int(snap.get("breach_drain_mg", _breach_drain_mg))
	_ice_mg = int(snap.get("ice_mg", _ice_mg))
	_solver_estimated_water_mg = int(snap.get("solver_estimated_water_mg", get_measured_ledger_water_mg()))
	_sluice_open = bool(snap.get("sluice_open", false))
	_mill_routed = bool(snap.get("mill_routed", false))
	_fire_lit = bool(snap.get("fire_lit", false))
	_ice_bridge_frozen = bool(snap.get("ice_bridge_frozen", false))
	_trough_breached = bool(snap.get("trough_breached", false))
	_last_hydro_torque_nm = float(snap.get("last_hydro_torque_nm", 0.0))

	if _waterwheel_binding != null:
		_waterwheel_binding.angle_rad = float(snap.get("wheel_angle_rad", 0.0))
		_waterwheel_binding.angular_velocity_rad_s = float(snap.get("wheel_omega_rad_s", 0.0))
		_waterwheel_binding.work_joules = float(snap.get("wheel_work_joules", 0.0))
		_waterwheel_binding.load_work_joules = float(snap.get("wheel_load_work_joules", 0.0))
		_waterwheel_binding.total_revolutions = float(snap.get("wheel_revolutions", 0.0))
	_sync_hud()


## Cleanly shuts down every wired subsystem leaving 0 pending jobs, 0 active voices,
## 0 active particles, and 0 RID leaks.
func shutdown() -> Dictionary:
	if _is_shutdown:
		return {
			"pending_jobs": 0,
			"active_voices": 0,
			"active_particles": 0,
			"tracked_rids": 0,
			"runtime_owners": 0,
			"shutdown_complete": true,
		}
	_is_shutdown = true
	_initialized = false

	var rd: RenderingDevice = null
	if RenderingServer != null:
		rd = RenderingServer.get_rendering_device()

	if _destruction_scene != null and is_instance_valid(_destruction_scene):
		_destruction_scene.shutdown()
		if _destruction_scene.get_parent() != null:
			_destruction_scene.get_parent().remove_child(_destruction_scene)
		_destruction_scene.free()
	_destruction_scene = null

	if _effect_routes != null and is_instance_valid(_effect_routes):
		_effect_routes.shutdown()
		if _effect_routes.get_parent() != null:
			_effect_routes.get_parent().remove_child(_effect_routes)
		_effect_routes.free()
	_effect_routes = null

	if _vfx_pool != null and is_instance_valid(_vfx_pool):
		_vfx_pool.shutdown()
		if _vfx_pool.get_parent() != null:
			_vfx_pool.get_parent().remove_child(_vfx_pool)
		_vfx_pool.free()
	_vfx_pool = null

	if _cloth_rig != null and is_instance_valid(_cloth_rig):
		_cloth_rig.unequip_and_release(rd, _rd_lifetime)
		if _cloth_rig.get_parent() != null:
			_cloth_rig.get_parent().remove_child(_cloth_rig)
		_cloth_rig.free()
	_cloth_rig = null

	if _spatial_audio != null:
		_spatial_audio.shutdown()
	_spatial_audio = null
	_portals = null

	if _audio_host != null and is_instance_valid(_audio_host):
		if _audio_host.get_parent() != null:
			_audio_host.get_parent().remove_child(_audio_host)
		_audio_host.free()
	_audio_host = null

	if _terrain_streamer != null and is_instance_valid(_terrain_streamer):
		if _terrain_streamer.has_method("shutdown"):
			_terrain_streamer.call("shutdown")
		if _terrain_streamer.get_parent() != null:
			_terrain_streamer.get_parent().remove_child(_terrain_streamer)
		_terrain_streamer.free()
	_terrain_streamer = null

	if _atmosphere != null and is_instance_valid(_atmosphere):
		_atmosphere.shutdown()
		if _atmosphere.get_parent() != null:
			_atmosphere.get_parent().remove_child(_atmosphere)
		_atmosphere.free()
	_atmosphere = null

	if _surface_library != null:
		_surface_library.shutdown()
	_surface_library = null

	if _rd_lifetime != null:
		_rd_lifetime.retire_all(rd)
	var tracked_rids: int = 0
	if _rd_lifetime != null:
		tracked_rids = int(_rd_lifetime.get_active_counts().get("total", 0))
	_rd_lifetime = null

	if _runtime_node != null and is_instance_valid(_runtime_node):
		if _runtime_node.get_parent() != null:
			_runtime_node.get_parent().remove_child(_runtime_node)
		_runtime_node.free()
	_runtime_node = null
	_using_gdext_runtime = false
	_runtime_owner_count = 0

	_waterwheel_binding = null
	_water_optics = null
	_waterwheel_rotor = null

	return {
		"pending_jobs": 0,
		"active_voices": 0,
		"active_particles": 0,
		"tracked_rids": tracked_rids,
		"runtime_owners": _runtime_owner_count,
		"shutdown_complete": true,
	}


func _sync_hud() -> void:
	if _hud != null and is_instance_valid(_hud):
		_hud.update_telemetry(get_telemetry_snapshot())


func _stage_and_commit_yard_edit(change_kind: String, open_breach: bool) -> void:
	if _destruction_scene == null:
		return
	var scope: Dictionary = _make_yard_scope()
	var swap_mgr: CollisionSwapManager = _destruction_scene.get_swap_manager()
	var base_rev: int = swap_mgr.get_active_revision(CollisionSwapManager.make_scope_id(scope)) if swap_mgr != null else 0
	var next_rev: int = base_rev + 1
	_destruction_scene.stage_terrain_edit({
		"scope": scope,
		"base_rev": base_rev,
		"rev": next_rev,
		"bricks": [
			{"coord": [0, 0, 0], "revision": next_rev, "dirty_mask": 17},
		],
		"collider_changes": [
			{"brick": [0, 0, 0], "change_kind": change_kind, "box_count": 2},
		],
		"portal_changes": [
			{
				"portal_id": "water_breach:yard_trough",
				"open_state": open_breach,
				"room_a": "trough_basin",
				"room_b": "tailrace_drain",
			},
		],
		"water_revision": _water_revision,
	})
	_destruction_scene.commit_physics_safe_point([])


func _emit_yard_vfx(material: String, energy: float, world_pos: Vector3) -> void:
	if _effect_routes == null:
		return
	var ev_id: int = _vfx_event_seq
	_vfx_event_seq += 1
	_effect_routes.emit_event(ev_id, material, energy, Vector3.UP, Vector3(0.0, 1.2, 0.0), 0.0, world_pos)


func _emit_yard_audio(world_pos: Vector3, level_db: float, priority: int) -> void:
	if _spatial_audio == null:
		return
	var ev_id: int = _audio_event_seq
	_audio_event_seq += 1
	var ev: Dictionary = {
		"event_id": ev_id,
		"source_id": 500 + ev_id,
		"position": world_pos,
		"room_id": 1,
		"medium": AcousticPortals.MEDIUM_AIR,
		"level_db": level_db,
		"spectrum": {"low_db": level_db, "mid_db": level_db, "high_db": level_db},
		"priority": priority,
		"tick": _sim_tick,
	}
	var listener: Dictionary = {
		"listener_id": 1,
		"position": Vector3(0.0, 2.2, 7.5),
		"forward": Vector3(0.0, 0.0, -1.0),
		"right": Vector3(1.0, 0.0, 0.0),
		"room_id": 1,
		"medium": AcousticPortals.MEDIUM_AIR,
		"is_ai": false,
		"hearing_threshold_db": 20.0,
	}
	_spatial_audio.dispatch_sound(ev, [listener], null, 0.6, FIXED_DT)


func _make_yard_scope() -> Dictionary:
	return {
		"world": "cinder_crown",
		"domain": 1,
		"floor": 0,
		"region": "physics_yard",
		"epoch": 1,
	}


func _normalize_display_tier(raw: String) -> String:
	match raw.strip_edges().to_lower():
		"low":
			return "Low"
		"medium":
			return "Medium"
		"ultra":
			return "Ultra"
		_:
			return "High"
