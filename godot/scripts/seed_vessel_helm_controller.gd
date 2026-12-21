class_name SeedVesselHelmController
extends Node3D

## V04-SAIL (Astra V03-S): Playable 30m Wind-Propelled Harbor Bay Sailing,
## Boarding Gangplank, and Quarterdeck Ship's Wheel Helm Controller.
##
## Features:
## - Clean `attach_to_world(world_root, vessel_rig, player_controller, atmosphere_weather, hud)` API.
## - Walkable sculpted Harbor Quay boarding gangplank & socket in Zone A (`t0_west_wharf_deck`),
##   dynamically deploying onto the 30m Brigantine port waist when moored and retracting underway.
## - Interactive Quarterdeck Ship's Wheel Helm (`[E] 登船掌舵` / `[E] 离舵上岸`).
## - Full tall-ship sailing helm controls:
##     - W / S: unfurl / reef sails (`0%..100%`), driving XPBD cloth area & billow
##     - A / D: steer rudder (`-35 deg .. +35 deg`), applying water-speed-coupled yaw torque
##     - Q / R (or Left/Right arrows / Shift+E): trim yards (`sail_trim_deg`) to catch live
##       apparent wind (`V_wind - V_ship`) from `SeedAtmosphereWeatherV2`
## - Tangible Tailwind / Broad-Reach Wind Buff (`顺风鼓帆 +XX% 航速`), leeward heel angle,
##   8-point wave buoyancy pitching, bow/stern wake foam feed into `seed_water_surface.gdshader`,
##   and oriented Harbor Bay quay / coastline / Sea Gate collision clamping.
## - Full `get_sailing_hud_state() -> Dictionary` telemetry and deterministic F5/F9
##   `export_state()` / `import_state()` round-trip with strict 0 orphan/RID leaks.

signal boarded(vessel_rig: Node3D, at_helm: bool)
signal disembarked(quay_pos: Vector3)
signal helm_state_changed(is_at_helm: bool, mode: String)
signal sailing_hud_updated(hud_state: Dictionary)
signal wind_buff_changed(active: bool, buff_pct: int, buff_label: String)
signal harbor_collision_clamped(boundary_id: String, clearance_m: float)

const MPS_TO_KNOTS: float = 1.94384449
const MAX_RUDDER_DEG: float = 35.0
const MIN_TRIM_DEG: float = -90.0
const MAX_TRIM_DEG: float = 90.0

const SAIL_UNFURL_RATE_PER_SEC: float = 0.48
const RUDDER_STEER_RATE_DEG_S: float = 54.0
const RUDDER_RECENTER_RATE_DEG_S: float = 24.0
const YARD_TRIM_RATE_DEG_S: float = 56.0
const BASELINE_CALM_CRUISE_MPS: float = 1.10

# Zone A Harbor Bay navigable bounds (1:1 with capital_site_plan.json)
# West Wharf (`t0_west_wharf_deck`): x <= -140, y = 2.0
# East Quay (`t0_east_quay_deck`):   x >= +140, y = 2.0
# North Market Terrace:              z <= -296, y = 12.0
# South Seawall & Twin-Arch Sea Gate: z >= -64
const DEFAULT_HARBOR_X_MIN: float = -140.0
const DEFAULT_HARBOR_X_MAX: float = 140.0
const DEFAULT_HARBOR_Z_MIN: float = -296.0
const DEFAULT_HARBOR_Z_MAX: float = -64.0

const DEFAULT_QUAY_PIER_POS: Vector3 = Vector3(-140.0, 2.0, -184.0)
const DEFAULT_QUAY_DISEMBARK_POS: Vector3 = Vector3(-143.5, 2.15, -184.0)
const DEFAULT_QUAY_DISEMBARK_YAW_DEG: float = -90.0
const DEFAULT_MOORED_VESSEL_POS: Vector3 = Vector3(-133.5, 0.0, -184.0)

const GANGPLANK_DEPLOY_MAX_DIST_M: float = 26.0
const GANGPLANK_DEPLOY_MAX_SPEED_MPS: float = 1.5
const BOARDING_INTERACT_RADIUS_M: float = 6.5
const HELM_INTERACT_RADIUS_M: float = 4.5

const PROMPT_BOARD_HELM: String = "[E] 登船掌舵"
const PROMPT_LEAVE_HELM: String = "[E] 离舵上岸"
const CONTROLS_HINT_HELM: String = "[W/S] 升帆/收帆 | [A/D] 掌舵转向 | [Q/R 或 ←/→] 调帆角 | [T] 自动顺风 | [E] 离舵上岸"

const CARDINAL_LABELS_ZH: Array[String] = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"]

@export var auto_step_physics: bool = true
@export var step_vessel_rig_internally: bool = true

# Bound world actors
var _world_root: Node = null
var _vessel_rig: Node3D = null
var _player_controller: Node = null
var _atmosphere_weather: Node = null
var _hud: Node = null
var _connected_interact_player: Node = null
var _connected_interaction_ray: Node = null

# Harbor Quay boarding pier & walkable gangplank hierarchy (strictly 0 BoxMesh)
var _quay_station_root: Node3D = null
var _gangplank_root: Node3D = null
var _gangplank_mesh_inst: MeshInstance3D = null
var _gangplank_collider: CollisionShape3D = null
var _quay_boarding_socket: StaticBody3D = null
var _timber_mat: StandardMaterial3D = null
var _rope_mat: StandardMaterial3D = null

# Quay & Harbor Bay configuration
var _quay_pier_pos: Vector3 = DEFAULT_QUAY_PIER_POS
var _quay_disembark_pos: Vector3 = DEFAULT_QUAY_DISEMBARK_POS
var _quay_disembark_yaw_deg: float = DEFAULT_QUAY_DISEMBARK_YAW_DEG
var _harbor_bounds: Dictionary = {
	"x_min": DEFAULT_HARBOR_X_MIN,
	"x_max": DEFAULT_HARBOR_X_MAX,
	"z_min": DEFAULT_HARBOR_Z_MIN,
	"z_max": DEFAULT_HARBOR_Z_MAX,
}
var _collision_obstacles: Array[Dictionary] = []

# Interactive sailing & helm state
var _mode: String = "unboarded" # "unboarded", "on_deck", "at_helm"
var _is_boarded: bool = false
var _is_at_helm: bool = false
var _sail_unfurl_01: float = 0.0
var _rudder_deg: float = 0.0
var _rudder_hold_lock: bool = false
var _sail_trim_deg: float = 90.0
var _auto_trim_enabled: bool = false
var _anchor_dropped: bool = true
var _gangplank_deployed: bool = false

# Live telemetry & HUD state cache
var _last_vessel_metrics: Dictionary = {}
var _last_hud_state: Dictionary = {}
var _last_wind_buff_active: bool = false
var _last_wind_buff_label: String = ""
var _last_collision_count: int = 0
var _owns_hud_prompt: bool = false
var _helm_camera_yaw_offset_rad: float = 0.0
var _helm_camera_pitch_deg: float = -10.0
var _prev_vessel_pos: Vector3 = Vector3.ZERO
var _prev_vessel_heading_rad: float = 0.0
var _is_shut_down: bool = false


func _exit_tree() -> void:
	shutdown()


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		shutdown()


## Attach playable sailing, Harbor Quay boarding gangplank, and quarterdeck helm
## control to the world, binding the 30m Brigantine rig, player, weather v2, and HUD.
func attach_to_world(
	world_root: Node,
	vessel_rig: Node3D,
	player_controller: Node = null,
	atmosphere_weather: Node = null,
	hud: Node = null,
	options: Dictionary = {}
) -> Dictionary:
	shutdown()
	_is_shut_down = false

	_world_root = world_root
	if world_root != null and get_parent() != world_root:
		if get_parent() != null:
			get_parent().remove_child(self)
		world_root.add_child(self)

	_vessel_rig = vessel_rig
	_player_controller = player_controller
	_atmosphere_weather = atmosphere_weather
	_hud = hud

	if options.has("quay_pier_pos") and options["quay_pier_pos"] is Vector3:
		_quay_pier_pos = options["quay_pier_pos"] as Vector3
	else:
		_quay_pier_pos = DEFAULT_QUAY_PIER_POS

	if options.has("quay_disembark_pos") and options["quay_disembark_pos"] is Vector3:
		_quay_disembark_pos = options["quay_disembark_pos"] as Vector3
	else:
		_quay_disembark_pos = _quay_pier_pos + Vector3(-3.5, 0.15, 0.0)

	_quay_disembark_yaw_deg = float(options.get("quay_disembark_yaw_deg", DEFAULT_QUAY_DISEMBARK_YAW_DEG))
	auto_step_physics = bool(options.get("auto_step_physics", true))
	step_vessel_rig_internally = bool(options.get("step_vessel_rig_internally", true))

	var hb_opt: Variant = options.get("harbor_bounds", null)
	if hb_opt is Dictionary:
		var hb: Dictionary = hb_opt as Dictionary
		_harbor_bounds = {
			"x_min": float(hb.get("x_min", DEFAULT_HARBOR_X_MIN)),
			"x_max": float(hb.get("x_max", DEFAULT_HARBOR_X_MAX)),
			"z_min": float(hb.get("z_min", DEFAULT_HARBOR_Z_MIN)),
			"z_max": float(hb.get("z_max", DEFAULT_HARBOR_Z_MAX)),
		}
	else:
		_harbor_bounds = {
			"x_min": DEFAULT_HARBOR_X_MIN,
			"x_max": DEFAULT_HARBOR_X_MAX,
			"z_min": DEFAULT_HARBOR_Z_MIN,
			"z_max": DEFAULT_HARBOR_Z_MAX,
		}

	_collision_obstacles = _build_default_harbor_obstacles()
	var extra_obs: Variant = options.get("collision_obstacles", null)
	if extra_obs is Array:
		for item: Variant in (extra_obs as Array):
			if item is Dictionary:
				_collision_obstacles.append((item as Dictionary).duplicate(true))

	_mode = "unboarded"
	_is_boarded = false
	_is_at_helm = false
	_rudder_deg = 0.0
	_rudder_hold_lock = false
	_auto_trim_enabled = false
	_anchor_dropped = true
	_last_wind_buff_active = false
	_last_wind_buff_label = ""
	_last_collision_count = 0
	_owns_hud_prompt = false
	_helm_camera_yaw_offset_rad = 0.0
	_helm_camera_pitch_deg = -10.0

	if _vessel_rig != null and is_instance_valid(_vessel_rig):
		if _atmosphere_weather != null and is_instance_valid(_atmosphere_weather) and _vessel_rig.has_method("set_atmosphere_ref"):
			_vessel_rig.call("set_atmosphere_ref", _atmosphere_weather)
		if _vessel_rig.has_method("set_harbor_collision_bounds"):
			_vessel_rig.call(
				"set_harbor_collision_bounds",
				float(_harbor_bounds["x_min"]),
				float(_harbor_bounds["x_max"]),
				float(_harbor_bounds["z_min"]),
				float(_harbor_bounds["z_max"]),
				true
			)
		if _vessel_rig.has_method("set_harbor_collision_obstacles"):
			_vessel_rig.call("set_harbor_collision_obstacles", _collision_obstacles)
		if "drive_bow_splash_uniform" in _vessel_rig:
			_vessel_rig.set("drive_bow_splash_uniform", true)
		if _vessel_rig.has_method("get_sail_unfurl_01"):
			_sail_unfurl_01 = float(_vessel_rig.call("get_sail_unfurl_01"))
		else:
			_sail_unfurl_01 = 0.0
		if _vessel_rig.has_method("get_sail_trim_deg"):
			_sail_trim_deg = float(_vessel_rig.call("get_sail_trim_deg"))
		else:
			_sail_trim_deg = 90.0
		if _vessel_rig.has_method("get_vessel_metrics"):
			_last_vessel_metrics = _vessel_rig.call("get_vessel_metrics") as Dictionary
			_prev_vessel_pos = _last_vessel_metrics.get("position_m", _vessel_rig.position) as Vector3
			_prev_vessel_heading_rad = float(_last_vessel_metrics.get("heading_rad", 0.0))

	_build_quay_boarding_station_and_gangplank()
	_wire_player_interaction_hooks()
	_update_gangplank_bridge()
	_last_hud_state = _compute_sailing_hud_state()

	return {
		"ok": _vessel_rig != null and is_instance_valid(_vessel_rig),
		"mode": _mode,
		"quay_pier_pos": _quay_pier_pos,
		"quay_disembark_pos": _quay_disembark_pos,
		"helm_socket_world": _get_helm_socket_world(),
		"gangplank_deployed": _gangplank_deployed,
		"harbor_bounds": _harbor_bounds.duplicate(true),
		"obstacle_count": _collision_obstacles.size(),
		"box_mesh_count": count_box_meshes(),
	}


func configure_harbor_bounds(
	x_min: float,
	x_max: float,
	z_min: float,
	z_max: float,
	obstacles: Array = []
) -> void:
	_harbor_bounds = {
		"x_min": minf(x_min, x_max),
		"x_max": maxf(x_min, x_max),
		"z_min": minf(z_min, z_max),
		"z_max": maxf(z_min, z_max),
	}
	if not obstacles.is_empty():
		_collision_obstacles.clear()
		for item: Variant in obstacles:
			if item is Dictionary:
				_collision_obstacles.append((item as Dictionary).duplicate(true))
	if _vessel_rig != null and is_instance_valid(_vessel_rig):
		if _vessel_rig.has_method("set_harbor_collision_bounds"):
			_vessel_rig.call(
				"set_harbor_collision_bounds",
				float(_harbor_bounds["x_min"]),
				float(_harbor_bounds["x_max"]),
				float(_harbor_bounds["z_min"]),
				float(_harbor_bounds["z_max"]),
				true
			)
		if _vessel_rig.has_method("set_harbor_collision_obstacles"):
			_vessel_rig.call("set_harbor_collision_obstacles", _collision_obstacles)


func get_quay_pier_pos() -> Vector3:
	return _quay_pier_pos


func get_quay_disembark_pos() -> Vector3:
	return _quay_disembark_pos


func get_gangplank_node() -> Node3D:
	return _gangplank_root


func is_gangplank_deployed() -> bool:
	return _gangplank_deployed


func is_boarded() -> bool:
	return _is_boarded


func is_at_helm() -> bool:
	return _is_at_helm


func get_mode() -> String:
	return _mode


func count_box_meshes() -> int:
	return _count_box_meshes_recursive(self)


func can_board(player_pos_override: Variant = null) -> bool:
	if _vessel_rig == null or not is_instance_valid(_vessel_rig):
		return false
	if _is_at_helm:
		return false
	if _is_boarded:
		return true
	var ppos: Vector3 = _get_player_position(player_pos_override)
	if ppos.distance_to(_quay_pier_pos) <= BOARDING_INTERACT_RADIUS_M:
		return true
	if ppos.distance_to(_quay_disembark_pos) <= BOARDING_INTERACT_RADIUS_M:
		return true
	if ppos.distance_to(_get_helm_wheel_world()) <= HELM_INTERACT_RADIUS_M:
		return true
	if ppos.distance_to(_get_boarding_waist_world("port")) <= BOARDING_INTERACT_RADIUS_M:
		return true
	return false


## Unified [E] interaction handler:
## - While at helm -> `[E] 离舵上岸` (release helm & disembark safely to Harbor Quay pier)
## - While near Quay gangplank socket or Quarterdeck Ship's Wheel -> `[E] 登船掌舵`
func handle_interact(force_board: bool = false) -> Dictionary:
	if _is_at_helm:
		return disembark()
	if force_board or can_board():
		return board_and_take_helm()
	return {
		"ok": false,
		"reason": "out_of_boarding_range",
		"mode": _mode,
	}


## Place player cleanly on the Brigantine walkable main/quarter deck without locking helm yet.
func board_to_deck() -> Dictionary:
	if _vessel_rig == null or not is_instance_valid(_vessel_rig):
		return {"ok": false, "reason": "no_vessel_rig"}

	_is_boarded = true
	_is_at_helm = false
	_mode = "on_deck"
	var deck_pos: Vector3 = _get_boarding_waist_world("port") + Vector3(0.0, 0.2, 0.0)
	_place_player_at(deck_pos, _vessel_heading_to_camera_yaw_deg(_get_vessel_heading_rad()), -8.0)
	_set_player_locomotion_locked(false)
	_update_helm_interact_hints()
	_last_hud_state = _compute_sailing_hud_state()
	_sync_hud_feedback()
	boarded.emit(_vessel_rig, false)
	helm_state_changed.emit(false, _mode)
	return {
		"ok": true,
		"mode": _mode,
		"is_boarded": _is_boarded,
		"is_at_helm": _is_at_helm,
		"player_pos": deck_pos,
	}


## Board the 30m Brigantine quarterdeck and take control of the Ship's Wheel Helm (`[E] 登船掌舵`).
func board_and_take_helm() -> Dictionary:
	if _vessel_rig == null or not is_instance_valid(_vessel_rig):
		return {"ok": false, "reason": "no_vessel_rig"}

	_is_boarded = true
	_is_at_helm = true
	_mode = "at_helm"
	_anchor_dropped = false
	_helm_camera_yaw_offset_rad = 0.0
	_helm_camera_pitch_deg = -10.0

	var v_hdg: float = _get_vessel_heading_rad()
	_prev_vessel_heading_rad = v_hdg
	_prev_vessel_pos = _get_vessel_pos()

	var helm_pos: Vector3 = _get_helm_socket_world()
	_place_player_at(helm_pos, _vessel_heading_to_camera_yaw_deg(v_hdg), _helm_camera_pitch_deg)
	_set_player_locomotion_locked(true)
	_apply_controls_to_rig(0.0)
	_update_helm_interact_hints()
	_update_gangplank_bridge()
	_last_hud_state = _compute_sailing_hud_state()
	_sync_hud_feedback()

	if _hud != null and is_instance_valid(_hud) and _hud.has_method("show_toast"):
		_hud.call("show_toast", "已登船掌舵: 30米双桅商船 (W/S 升收帆 | A/D 舵轮 | Q/R 调帆角 | E 离舵上岸)", 3.0)

	boarded.emit(_vessel_rig, true)
	helm_state_changed.emit(true, _mode)
	return {
		"ok": true,
		"mode": _mode,
		"is_boarded": _is_boarded,
		"is_at_helm": _is_at_helm,
		"helm_pos": helm_pos,
		"interact_prompt": PROMPT_LEAVE_HELM,
	}


func take_helm() -> Dictionary:
	return board_and_take_helm()


## Release the Ship's Wheel; when `disembark_to_quay` is true, safely returns player to quay pier.
func release_helm(disembark_to_quay: bool = false) -> Dictionary:
	if disembark_to_quay:
		return disembark()
	if not _is_at_helm:
		return {"ok": true, "mode": _mode, "is_boarded": _is_boarded, "is_at_helm": false}

	_is_at_helm = false
	_is_boarded = true
	_mode = "on_deck"
	_rudder_deg = 0.0
	_rudder_hold_lock = false
	_apply_controls_to_rig(0.0)
	_set_player_locomotion_locked(false)
	_update_helm_interact_hints()
	_last_hud_state = _compute_sailing_hud_state()
	_sync_hud_feedback()
	helm_state_changed.emit(false, _mode)
	return {
		"ok": true,
		"mode": _mode,
		"is_boarded": _is_boarded,
		"is_at_helm": _is_at_helm,
		"player_pos": _get_player_position(null),
	}


## Leave helm and disembark cleanly to guaranteed safe dry Harbor Quay pier coordinates (`[E] 离舵上岸`).
func disembark() -> Dictionary:
	_is_at_helm = false
	_is_boarded = false
	_mode = "unboarded"
	_sail_unfurl_01 = 0.0
	_rudder_deg = 0.0
	_rudder_hold_lock = false
	_anchor_dropped = true
	_apply_controls_to_rig(0.0)

	var safe_quay_pos: Vector3 = compute_safe_disembark_position()
	_set_player_locomotion_locked(false)
	_place_player_at(safe_quay_pos, _quay_disembark_yaw_deg, -6.0)
	_update_helm_interact_hints()
	_update_gangplank_bridge()
	_last_hud_state = _compute_sailing_hud_state()

	if _hud != null and is_instance_valid(_hud):
		if _owns_hud_prompt and _hud.has_method("update_interaction_prompt"):
			_hud.call("update_interaction_prompt", "", {})
			_owns_hud_prompt = false
		if _hud.has_method("show_toast"):
			_hud.call("show_toast", "已离舵上岸: 安全返回灰帆港码头栈桥", 2.4)

	helm_state_changed.emit(false, _mode)
	disembarked.emit(safe_quay_pos)
	return {
		"ok": true,
		"mode": _mode,
		"is_boarded": false,
		"is_at_helm": false,
		"disembark_pos": safe_quay_pos,
		"safe_on_quay": is_point_on_safe_quay(safe_quay_pos),
	}


func compute_safe_disembark_position() -> Vector3:
	# Default West Wharf boarding pier (`t0_west_wharf_deck`: x in [-460, -140], z in [-265, -64], y = 2.0)
	var candidate: Vector3 = _quay_disembark_pos
	var x_min_water: float = float(_harbor_bounds.get("x_min", DEFAULT_HARBOR_X_MIN))
	var x_max_water: float = float(_harbor_bounds.get("x_max", DEFAULT_HARBOR_X_MAX))
	var z_min_water: float = float(_harbor_bounds.get("z_min", DEFAULT_HARBOR_Z_MIN))
	var z_max_water: float = float(_harbor_bounds.get("z_max", DEFAULT_HARBOR_Z_MAX))

	# Guarantee dry pier setback strictly outside water channel on West Wharf deck
	if candidate.x > x_min_water - 2.0 and candidate.x < x_max_water + 2.0:
		candidate.x = x_min_water - 3.5
	candidate.z = clampf(candidate.z, maxf(z_min_water + 36.0, -256.0), minf(z_max_water - 10.0, -74.0))
	candidate.y = maxf(candidate.y, 2.15)
	return candidate


func is_point_on_safe_quay(pt: Vector3) -> bool:
	var x_min_water: float = float(_harbor_bounds.get("x_min", DEFAULT_HARBOR_X_MIN))
	var x_max_water: float = float(_harbor_bounds.get("x_max", DEFAULT_HARBOR_X_MAX))
	var on_west_wharf: bool = pt.x >= -456.0 and pt.x <= x_min_water - 1.5 and pt.z >= -262.0 and pt.z <= -66.0 and pt.y >= 1.9
	var on_east_quay: bool = pt.x >= x_max_water + 1.5 and pt.x <= 456.0 and pt.z >= -262.0 and pt.z <= -66.0 and pt.y >= 1.9
	return on_west_wharf or on_east_quay


# ============================================================================
# Direct Helm Control Setters (Live Controls + Programmatic/Test API)
# ============================================================================

func set_sail_unfurl_01(unfurl_01: float) -> float:
	_sail_unfurl_01 = clampf(unfurl_01, 0.0, 1.0)
	_apply_controls_to_rig(0.0)
	return _sail_unfurl_01


func set_sail_unfurl_pct(pct: float) -> float:
	return set_sail_unfurl_01(pct * 0.01) * 100.0


func get_sail_unfurl_01() -> float:
	return _sail_unfurl_01


func set_rudder_deg(deg: float, hold_lock: bool = true) -> float:
	_rudder_deg = clampf(deg, -MAX_RUDDER_DEG, MAX_RUDDER_DEG)
	_rudder_hold_lock = hold_lock
	_apply_controls_to_rig(0.0)
	return _rudder_deg


func get_rudder_deg() -> float:
	return _rudder_deg


func set_sail_trim_deg(deg: float, disable_auto_trim: bool = true) -> float:
	if disable_auto_trim:
		_auto_trim_enabled = false
	_sail_trim_deg = clampf(deg, MIN_TRIM_DEG, MAX_TRIM_DEG)
	_apply_controls_to_rig(0.0)
	return _sail_trim_deg


func get_sail_trim_deg() -> float:
	return _sail_trim_deg


func set_auto_trim_enabled(enabled: bool) -> void:
	_auto_trim_enabled = enabled
	_apply_controls_to_rig(0.0)


func is_auto_trim_enabled() -> bool:
	return _auto_trim_enabled


# ============================================================================
# Live Input & Deterministic Physics Step
# ============================================================================

func _unhandled_input(event: InputEvent) -> void:
	if _is_shut_down or _vessel_rig == null or not is_instance_valid(_vessel_rig):
		return

	if event is InputEventMouseMotion and _is_at_helm:
		var mm: InputEventMouseMotion = event as InputEventMouseMotion
		if Input.get_mouse_mode() == Input.MOUSE_MODE_CAPTURED or Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT):
			_helm_camera_yaw_offset_rad = wrapf(_helm_camera_yaw_offset_rad - mm.relative.x * 0.0026, -PI, PI)
			_helm_camera_pitch_deg = clampf(_helm_camera_pitch_deg - mm.relative.y * 0.14, -45.0, 40.0)
			_sync_player_camera_at_helm()
			return

	if event is InputEventKey:
		var kev: InputEventKey = event as InputEventKey
		if not kev.pressed or kev.echo:
			return
		if _is_at_helm:
			if kev.physical_keycode == KEY_E and not kev.shift_pressed:
				disembark()
				var vp: Viewport = get_viewport()
				if vp != null:
					vp.set_input_as_handled()
				return
			if kev.physical_keycode == KEY_F:
				release_helm(false)
				var vp_f: Viewport = get_viewport()
				if vp_f != null:
					vp_f.set_input_as_handled()
				return
			if kev.physical_keycode == KEY_T:
				set_auto_trim_enabled(not _auto_trim_enabled)
				if _hud != null and is_instance_valid(_hud) and _hud.has_method("show_toast"):
					_hud.call("show_toast", "自动顺风调帆: %s" % ("开启" if _auto_trim_enabled else "手动微调"), 1.6)
				var vp_t: Viewport = get_viewport()
				if vp_t != null:
					vp_t.set_input_as_handled()
				return


func _physics_process(delta: float) -> void:
	if _is_shut_down or not auto_step_physics:
		return
	if _vessel_rig == null or not is_instance_valid(_vessel_rig):
		return
	var live_input: Dictionary = _sample_live_helm_keys() if _is_at_helm else {}
	step_sailing(delta, live_input, null)


## Deterministic single-step sailing update (used both by `_physics_process` and headless tests).
## `input_state` supports semantic keys:
##   `sail_delta` (-1..+1), `rudder_axis` (-1 port..+1 stbd), `trim_axis` (-1 port..+1 stbd),
##   `w_pressed`, `s_pressed`, `a_pressed`, `d_pressed`, `q_pressed`, `r_pressed`, `e_trim_pressed`,
##   `auto_trim` (bool), `oar_assist_01` (float), `interact` (bool).
func step_sailing(
	dt_s: float,
	input_state: Dictionary = {},
	wind_override: Variant = null
) -> Dictionary:
	if _vessel_rig == null or not is_instance_valid(_vessel_rig):
		return get_sailing_hud_state()

	var dt: float = clampf(dt_s, 0.0, 0.25)

	if bool(input_state.get("interact", false)):
		handle_interact(false)

	var oar_assist: float = clampf(float(input_state.get("oar_assist_01", 0.0)), -0.5, 1.0)
	if _is_at_helm:
		if input_state.has("auto_trim"):
			_auto_trim_enabled = bool(input_state["auto_trim"])

		# W / S -> unfurl / reef sails (0%..100%)
		var sail_axis: float = float(input_state.get("sail_delta", 0.0))
		if bool(input_state.get("w_pressed", false)):
			sail_axis += 1.0
		if bool(input_state.get("s_pressed", false)):
			sail_axis -= 1.0
		sail_axis = clampf(sail_axis, -1.0, 1.0)
		if input_state.has("sail_unfurl_01"):
			_sail_unfurl_01 = clampf(float(input_state["sail_unfurl_01"]), 0.0, 1.0)
		elif absf(sail_axis) > 1e-4:
			_sail_unfurl_01 = clampf(_sail_unfurl_01 + sail_axis * SAIL_UNFURL_RATE_PER_SEC * dt, 0.0, 1.0)

		# A / D -> steer rudder (-35 deg .. +35 deg)
		var rudder_axis: float = float(input_state.get("rudder_axis", 0.0))
		if bool(input_state.get("a_pressed", false)):
			rudder_axis -= 1.0
		if bool(input_state.get("d_pressed", false)):
			rudder_axis += 1.0
		rudder_axis = clampf(rudder_axis, -1.0, 1.0)
		if input_state.has("rudder_deg"):
			_rudder_deg = clampf(float(input_state["rudder_deg"]), -MAX_RUDDER_DEG, MAX_RUDDER_DEG)
			_rudder_hold_lock = true
		elif absf(rudder_axis) > 1e-4:
			_rudder_hold_lock = false
			_rudder_deg = clampf(_rudder_deg + rudder_axis * RUDDER_STEER_RATE_DEG_S * dt, -MAX_RUDDER_DEG, MAX_RUDDER_DEG)
		elif not _rudder_hold_lock:
			_rudder_deg = move_toward(_rudder_deg, 0.0, RUDDER_RECENTER_RATE_DEG_S * dt)

		# Q / E(trim) / R / Left-Right -> rotate yards (`sail_trim_deg`)
		var trim_axis: float = float(input_state.get("trim_axis", 0.0))
		if bool(input_state.get("q_pressed", false)):
			trim_axis -= 1.0
		if bool(input_state.get("r_pressed", false)) or bool(input_state.get("e_trim_pressed", false)):
			trim_axis += 1.0
		trim_axis = clampf(trim_axis, -1.0, 1.0)
		if input_state.has("sail_trim_deg"):
			_auto_trim_enabled = false
			_sail_trim_deg = clampf(float(input_state["sail_trim_deg"]), MIN_TRIM_DEG, MAX_TRIM_DEG)
		elif absf(trim_axis) > 1e-4:
			_auto_trim_enabled = false
			_sail_trim_deg = clampf(_sail_trim_deg + trim_axis * YARD_TRIM_RATE_DEG_S * dt, MIN_TRIM_DEG, MAX_TRIM_DEG)

		_apply_controls_to_rig(oar_assist)
	elif _anchor_dropped:
		_apply_controls_to_rig(0.0)

	var before_pos: Vector3 = _get_vessel_pos()
	var before_hdg: float = _get_vessel_heading_rad()

	if step_vessel_rig_internally and _vessel_rig.has_method("step_vessel"):
		var stepped: Variant = _vessel_rig.call("step_vessel", dt, wind_override)
		if stepped is Dictionary:
			_last_vessel_metrics = stepped as Dictionary
	elif _vessel_rig.has_method("get_vessel_metrics"):
		_last_vessel_metrics = _vessel_rig.call("get_vessel_metrics") as Dictionary

	if _auto_trim_enabled and _vessel_rig.has_method("get_sail_trim_deg"):
		_sail_trim_deg = float(_vessel_rig.call("get_sail_trim_deg"))

	var after_pos: Vector3 = _get_vessel_pos()
	var after_hdg: float = _get_vessel_heading_rad()

	# Keep player anchored to Quarterdeck Ship's Wheel or carried cleanly on walkable deck
	if _is_at_helm:
		_sync_player_to_helm_socket(before_hdg, after_hdg)
	elif _is_boarded and _player_controller is Node3D and is_instance_valid(_player_controller):
		var delta_ship: Vector3 = after_pos - before_pos
		(_player_controller as Node3D).global_position += Vector3(delta_ship.x, 0.0, delta_ship.z)

	_prev_vessel_pos = after_pos
	_prev_vessel_heading_rad = after_hdg

	_update_gangplank_bridge()
	_last_hud_state = _compute_sailing_hud_state()
	_sync_hud_feedback()
	sailing_hud_updated.emit(_last_hud_state)
	return _last_hud_state


# ============================================================================
# Sailing HUD State Telemetry (`get_sailing_hud_state`)
# ============================================================================

func get_sailing_hud_state() -> Dictionary:
	if _last_hud_state.is_empty():
		_last_hud_state = _compute_sailing_hud_state()
	return _last_hud_state.duplicate(true)


func _compute_sailing_hud_state() -> Dictionary:
	var m: Dictionary = _last_vessel_metrics
	if m.is_empty() and _vessel_rig != null and is_instance_valid(_vessel_rig) and _vessel_rig.has_method("get_vessel_metrics"):
		m = _vessel_rig.call("get_vessel_metrics") as Dictionary
		_last_vessel_metrics = m

	var ship_pos: Vector3 = m.get("position_m", _get_vessel_pos()) as Vector3
	var ship_vel: Vector3 = m.get("velocity_mps", Vector3.ZERO) as Vector3
	var fwd_mps: float = float(m.get("forward_speed_mps", 0.0))
	var leeway_mps: float = float(m.get("leeway_speed_mps", 0.0))
	var hdg_rad: float = float(m.get("heading_rad", 0.0))
	var heel_deg: float = float(m.get("heel_deg", rad_to_deg(float(m.get("heel_rad", 0.0)))))
	var pitch_deg: float = float(m.get("pitch_deg", rad_to_deg(float(m.get("pitch_rad", 0.0)))))
	var sail_thrust_n: float = float(m.get("sail_thrust_forward_n", 0.0))
	var billow_01: float = float(m.get("billow_strength_01", 0.0))
	var max_billow_disp_m: float = float(m.get("max_sail_billow_disp_m", 0.0))
	var sail_drop_m: float = float(m.get("sail_visible_drop_m", 0.0))
	var pos_key: String = str(m.get("point_of_sail", "Calm"))

	var true_wind_world: Vector3 = m.get("true_wind_world", Vector3.ZERO) as Vector3
	if true_wind_world.length_squared() < 1e-6 and _atmosphere_weather != null and is_instance_valid(_atmosphere_weather) and _atmosphere_weather.has_method("get_wind_vector"):
		true_wind_world = _atmosphere_weather.call("get_wind_vector") as Vector3
	var app_wind_world: Vector3 = m.get("apparent_wind_world", true_wind_world - ship_vel) as Vector3

	var fwd_dir := Vector3(-sin(hdg_rad), 0.0, -cos(hdg_rad))
	var stbd_dir := Vector3(cos(hdg_rad), 0.0, -sin(hdg_rad))
	var true_wind_local := Vector3(true_wind_world.dot(stbd_dir), true_wind_world.y, -true_wind_world.dot(fwd_dir))
	var app_wind_local: Vector3 = m.get("apparent_wind_local", Vector3(app_wind_world.dot(stbd_dir), app_wind_world.y, -app_wind_world.dot(fwd_dir))) as Vector3

	var true_wind_spd: float = Vector2(true_wind_world.x, true_wind_world.z).length()
	var app_wind_spd: float = Vector2(app_wind_world.x, app_wind_world.z).length()

	var true_wind_signed_deg: float = _compute_signed_wind_angle_deg(true_wind_local)
	var app_wind_signed_deg: float = _compute_signed_wind_angle_deg(app_wind_local)
	var true_wind_angle_deg: float = absf(true_wind_signed_deg)
	var app_wind_angle_deg: float = absf(app_wind_signed_deg)

	# Compass bearing: 0 = North (-Z), 90 = East (+X), 180 = South (+Z), 270 = West (-X)
	var heading_compass_deg: float = fposmod(-rad_to_deg(hdg_rad), 360.0)
	var cardinal_idx: int = int(floor((heading_compass_deg + 22.5) / 45.0)) % 8
	var heading_cardinal_zh: String = CARDINAL_LABELS_ZH[cardinal_idx]

	var knots: float = maxf(fwd_mps, 0.0) * MPS_TO_KNOTS
	var unfurl_01: float = _sail_unfurl_01 if _is_at_helm else float(m.get("sail_unfurl_01", _sail_unfurl_01))
	var unfurl_pct: float = unfurl_01 * 100.0
	var rudder_deg_val: float = _rudder_deg if _is_at_helm else float(m.get("rudder_angle_deg", _rudder_deg))
	var trim_deg_val: float = _sail_trim_deg if not _auto_trim_enabled else float(m.get("sail_trim_deg", _sail_trim_deg))

	var buff_info: Dictionary = _evaluate_wind_buff(pos_key, fwd_mps, sail_thrust_n, billow_01, unfurl_01)
	var dist_to_quay: float = Vector2(ship_pos.x - _quay_pier_pos.x, ship_pos.z - _quay_pier_pos.z).length()
	var board_allowed: bool = can_board()
	var prompt_str: String = PROMPT_LEAVE_HELM if _is_at_helm else (PROMPT_BOARD_HELM if board_allowed else "")

	return {
		"is_boarded": _is_boarded,
		"is_at_helm": _is_at_helm,
		"mode": _mode,
		"vessel_preset": str(m.get("preset", "Brigantine")),
		"vessel_length_m": float(m.get("length_m", 30.0)),
		"speed_mps": fwd_mps,
		"speed_knots": knots,
		"knots": knots,
		"leeway_mps": leeway_mps,
		"heading_rad": hdg_rad,
		"heading_deg": heading_compass_deg,
		"heading_cardinal_zh": heading_cardinal_zh,
		"true_wind_world": true_wind_world,
		"true_wind_speed_mps": true_wind_spd,
		"true_wind_knots": true_wind_spd * MPS_TO_KNOTS,
		"true_wind_angle_deg": true_wind_angle_deg,
		"true_wind_signed_angle_deg": true_wind_signed_deg,
		"apparent_wind_world": app_wind_world,
		"apparent_wind_speed_mps": app_wind_spd,
		"apparent_wind_knots": app_wind_spd * MPS_TO_KNOTS,
		"apparent_wind_angle_deg": app_wind_angle_deg,
		"apparent_wind_signed_angle_deg": app_wind_signed_deg,
		"point_of_sail": pos_key,
		"point_of_sail_zh": _point_of_sail_zh(pos_key),
		"sail_unfurl_01": unfurl_01,
		"sail_unfurl_pct": unfurl_pct,
		"sail_trim_deg": trim_deg_val,
		"auto_trim_enabled": _auto_trim_enabled,
		"rudder_deg": rudder_deg_val,
		"rudder_input": clampf(rudder_deg_val / MAX_RUDDER_DEG, -1.0, 1.0),
		"wind_buff_active": bool(buff_info["active"]),
		"wind_buff_pct": int(buff_info["pct"]),
		"wind_buff_label": str(buff_info["label"]),
		"wind_buff_tier": str(buff_info["tier"]),
		"heel_deg": heel_deg,
		"pitch_deg": pitch_deg,
		"sail_billow_01": billow_01,
		"max_sail_billow_disp_m": max_billow_disp_m,
		"sail_visible_drop_m": sail_drop_m,
		"bow_wake_foam_01": float(m.get("bow_wake_foam_01", 0.0)),
		"stern_wake_foam_01": float(m.get("stern_wake_foam_01", 0.0)),
		"wake_foam_intensity_01": float(m.get("wake_foam_intensity_01", 0.0)),
		"hull_clearance_m": float(m.get("hull_clearance_m", 999.0)),
		"collision_active": bool(m.get("collision_active", false)),
		"collision_count": int(m.get("collision_count", 0)),
		"last_collision_boundary": str(m.get("last_collision_boundary", "")),
		"gangplank_deployed": _gangplank_deployed,
		"distance_to_quay_m": dist_to_quay,
		"can_board": board_allowed,
		"interact_prompt": prompt_str,
		"controls_hint": CONTROLS_HINT_HELM if _is_at_helm else "",
		"position_m": ship_pos,
		"velocity_mps": ship_vel,
	}


func _evaluate_wind_buff(
	point_of_sail: String,
	fwd_mps: float,
	sail_thrust_n: float,
	billow_01: float,
	unfurl_01: float
) -> Dictionary:
	if unfurl_01 <= 0.05:
		return {"active": false, "pct": 0, "tier": "furled", "label": "收帆泊港"}
	if point_of_sail == "InIrons":
		return {"active": false, "pct": 0, "tier": "in_irons", "label": "顶风失速"}
	if point_of_sail == "Calm":
		return {"active": false, "pct": 0, "tier": "calm", "label": "静风缓行"}

	var speed_gain_ratio: float = maxf(0.0, (fwd_mps - BASELINE_CALM_CRUISE_MPS) / BASELINE_CALM_CRUISE_MPS)
	if (point_of_sail == "Running" or point_of_sail == "BroadReach") and (sail_thrust_n > 200.0 or fwd_mps > 1.4):
		var pct: int = clampi(int(round(speed_gain_ratio * 22.0 + billow_01 * 48.0 * unfurl_01)), 12, 125)
		return {
			"active": true,
			"pct": pct,
			"tier": "tailwind" if point_of_sail == "Running" else "broad_reach",
			"label": "顺风鼓帆 +%d%% 航速" % pct,
		}
	if point_of_sail == "BeamReach" and (sail_thrust_n > 200.0 or fwd_mps > 1.3):
		var pct_b: int = clampi(int(round(speed_gain_ratio * 18.0 + billow_01 * 38.0 * unfurl_01)), 10, 95)
		return {
			"active": true,
			"pct": pct_b,
			"tier": "beam_reach",
			"label": "横风满帆 +%d%% 航速" % pct_b,
		}
	if point_of_sail == "CloseHauled" and sail_thrust_n > 120.0:
		var pct_c: int = clampi(int(round(speed_gain_ratio * 12.0 + billow_01 * 28.0 * unfurl_01)), 6, 48)
		return {
			"active": true,
			"pct": pct_c,
			"tier": "close_hauled",
			"label": "抢风借势 +%d%% 航速" % pct_c,
		}
	return {"active": false, "pct": 0, "tier": "luffing", "label": "帆角未满"}


# ============================================================================
# Deterministic F5/F9 Snapshot Export & Restore (`export_state` / `import_state`)
# ============================================================================

func export_state() -> Dictionary:
	var vessel_snap: Dictionary = {}
	if _vessel_rig != null and is_instance_valid(_vessel_rig) and _vessel_rig.has_method("export_state"):
		vessel_snap = _vessel_rig.call("export_state") as Dictionary

	var p_pos: Vector3 = _get_player_position(null)
	var obs_copy: Array[Dictionary] = []
	for o: Dictionary in _collision_obstacles:
		obs_copy.append(o.duplicate(true))

	var body: Dictionary = {
		"schema_version": 1,
		"mode": _mode,
		"is_boarded": _is_boarded,
		"is_at_helm": _is_at_helm,
		"sail_unfurl_01": _sail_unfurl_01,
		"rudder_deg": _rudder_deg,
		"rudder_hold_lock": _rudder_hold_lock,
		"sail_trim_deg": _sail_trim_deg,
		"auto_trim_enabled": _auto_trim_enabled,
		"anchor_dropped": _anchor_dropped,
		"gangplank_deployed": _gangplank_deployed,
		"helm_camera_yaw_offset_rad": _helm_camera_yaw_offset_rad,
		"helm_camera_pitch_deg": _helm_camera_pitch_deg,
		"quay_pier_pos": [_quay_pier_pos.x, _quay_pier_pos.y, _quay_pier_pos.z],
		"quay_disembark_pos": [_quay_disembark_pos.x, _quay_disembark_pos.y, _quay_disembark_pos.z],
		"quay_disembark_yaw_deg": _quay_disembark_yaw_deg,
		"harbor_bounds": _harbor_bounds.duplicate(true),
		"collision_obstacles": obs_copy,
		"player_pos": [p_pos.x, p_pos.y, p_pos.z],
		"vessel_state": vessel_snap,
	}
	var payload_sha: String = JSON.stringify(body).sha256_text()
	body["payload_sha256"] = payload_sha
	return body


func import_state(state: Dictionary) -> Dictionary:
	if state.is_empty():
		return {"ok": false, "reason": "empty_helm_state"}

	_mode = str(state.get("mode", "unboarded"))
	_is_boarded = bool(state.get("is_boarded", _mode != "unboarded"))
	_is_at_helm = bool(state.get("is_at_helm", _mode == "at_helm"))
	_sail_unfurl_01 = clampf(float(state.get("sail_unfurl_01", 0.0)), 0.0, 1.0)
	_rudder_deg = clampf(float(state.get("rudder_deg", 0.0)), -MAX_RUDDER_DEG, MAX_RUDDER_DEG)
	_rudder_hold_lock = bool(state.get("rudder_hold_lock", false))
	_sail_trim_deg = clampf(float(state.get("sail_trim_deg", 90.0)), MIN_TRIM_DEG, MAX_TRIM_DEG)
	_auto_trim_enabled = bool(state.get("auto_trim_enabled", false))
	_anchor_dropped = bool(state.get("anchor_dropped", not _is_at_helm))
	_helm_camera_yaw_offset_rad = float(state.get("helm_camera_yaw_offset_rad", 0.0))
	_helm_camera_pitch_deg = float(state.get("helm_camera_pitch_deg", -10.0))

	_quay_pier_pos = _parse_vec3_field(state.get("quay_pier_pos", null), _quay_pier_pos)
	_quay_disembark_pos = _parse_vec3_field(state.get("quay_disembark_pos", null), _quay_disembark_pos)
	_quay_disembark_yaw_deg = float(state.get("quay_disembark_yaw_deg", _quay_disembark_yaw_deg))

	var hb_raw: Variant = state.get("harbor_bounds", null)
	if hb_raw is Dictionary:
		var hb: Dictionary = hb_raw as Dictionary
		_harbor_bounds = {
			"x_min": float(hb.get("x_min", DEFAULT_HARBOR_X_MIN)),
			"x_max": float(hb.get("x_max", DEFAULT_HARBOR_X_MAX)),
			"z_min": float(hb.get("z_min", DEFAULT_HARBOR_Z_MIN)),
			"z_max": float(hb.get("z_max", DEFAULT_HARBOR_Z_MAX)),
		}
	var obs_raw: Variant = state.get("collision_obstacles", null)
	if obs_raw is Array:
		_collision_obstacles.clear()
		for item: Variant in (obs_raw as Array):
			if item is Dictionary:
				_collision_obstacles.append((item as Dictionary).duplicate(true))

	var vessel_restore_ok: bool = true
	var vs_raw: Variant = state.get("vessel_state", null)
	if _vessel_rig != null and is_instance_valid(_vessel_rig) and vs_raw is Dictionary and not (vs_raw as Dictionary).is_empty():
		if _vessel_rig.has_method("import_state"):
			var vres: Dictionary = _vessel_rig.call("import_state", vs_raw as Dictionary) as Dictionary
			vessel_restore_ok = bool(vres.get("ok", false))
		if _vessel_rig.has_method("get_vessel_metrics"):
			_last_vessel_metrics = _vessel_rig.call("get_vessel_metrics") as Dictionary

	_prev_vessel_pos = _get_vessel_pos()
	_prev_vessel_heading_rad = _get_vessel_heading_rad()

	if _is_at_helm:
		_set_player_locomotion_locked(true)
		_place_player_at(_get_helm_socket_world(), _vessel_heading_to_camera_yaw_deg(_prev_vessel_heading_rad) + rad_to_deg(_helm_camera_yaw_offset_rad), _helm_camera_pitch_deg)
	else:
		_set_player_locomotion_locked(false)
		var p_saved: Vector3 = _parse_vec3_field(state.get("player_pos", null), _quay_disembark_pos)
		_place_player_at(p_saved, _quay_disembark_yaw_deg, -6.0)

	if _quay_station_root != null and is_instance_valid(_quay_station_root):
		_quay_station_root.position = _quay_pier_pos
	_update_helm_interact_hints()
	_update_gangplank_bridge()
	_last_hud_state = _compute_sailing_hud_state()
	_sync_hud_feedback()

	return {
		"ok": vessel_restore_ok,
		"mode": _mode,
		"is_at_helm": _is_at_helm,
		"sail_unfurl_01": _sail_unfurl_01,
		"rudder_deg": _rudder_deg,
		"sail_trim_deg": _sail_trim_deg,
		"vessel_digest": str(_vessel_rig.call("get_state_digest")) if (_vessel_rig != null and _vessel_rig.has_method("get_state_digest")) else "",
	}


# ============================================================================
# Strict Zero-Leak Shutdown
# ============================================================================

func shutdown() -> Dictionary:
	if _is_shut_down and _quay_station_root == null:
		return {"shutdown_complete": true, "remaining_children": get_child_count()}

	if _is_at_helm:
		_set_player_locomotion_locked(false)

	if _connected_interact_player != null and is_instance_valid(_connected_interact_player):
		if _connected_interact_player.has_signal("interact_requested") and _connected_interact_player.is_connected("interact_requested", _on_player_interact_requested):
			_connected_interact_player.disconnect("interact_requested", _on_player_interact_requested)
	_connected_interact_player = null

	if _connected_interaction_ray != null and is_instance_valid(_connected_interaction_ray):
		if _connected_interaction_ray.has_signal("interacted") and _connected_interaction_ray.is_connected("interacted", _on_interaction_ray_interacted):
			_connected_interaction_ray.disconnect("interacted", _on_interaction_ray_interacted)
	_connected_interaction_ray = null

	if _owns_hud_prompt and _hud != null and is_instance_valid(_hud) and _hud.has_method("update_interaction_prompt"):
		_hud.call("update_interaction_prompt", "", {})
	_owns_hud_prompt = false

	if _quay_station_root != null and is_instance_valid(_quay_station_root):
		_clear_mesh_overrides_recursive(_quay_station_root)
		if _quay_station_root.get_parent() != null:
			_quay_station_root.get_parent().remove_child(_quay_station_root)
		_quay_station_root.free()
	_quay_station_root = null
	_gangplank_root = null
	_gangplank_mesh_inst = null
	_gangplank_collider = null
	_quay_boarding_socket = null
	_timber_mat = null
	_rope_mat = null

	_world_root = null
	_vessel_rig = null
	_player_controller = null
	_atmosphere_weather = null
	_hud = null
	_collision_obstacles.clear()
	_last_vessel_metrics.clear()
	_last_hud_state.clear()
	_is_boarded = false
	_is_at_helm = false
	_mode = "unboarded"
	_gangplank_deployed = false
	_is_shut_down = true

	return {
		"shutdown_complete": true,
		"remaining_children": get_child_count(),
	}


# ============================================================================
# Walkable Harbor Quay Boarding Pier & Sculpted Gangplank (ZERO BoxMesh!)
# ============================================================================

func _build_quay_boarding_station_and_gangplank() -> void:
	_timber_mat = StandardMaterial3D.new()
	_timber_mat.vertex_color_use_as_albedo = true
	_timber_mat.roughness = 0.84
	_timber_mat.metallic = 0.04

	_rope_mat = StandardMaterial3D.new()
	_rope_mat.albedo_color = Color(0.32, 0.24, 0.15, 1.0)
	_rope_mat.roughness = 0.92

	_quay_station_root = Node3D.new()
	_quay_station_root.name = "HarborQuayBoardingStation"
	_quay_station_root.position = _quay_pier_pos
	add_child(_quay_station_root)

	# 1. Sculpted Quay Timber Apron, Twin Mooring Bollards, Fender Pilings & Boarding Signpost
	var pier_mi := MeshInstance3D.new()
	pier_mi.name = "SculptedQuayBoardingPier"
	pier_mi.mesh = _build_quay_pier_furniture_mesh()
	pier_mi.material_override = _timber_mat
	_quay_station_root.add_child(pier_mi)

	# 2. Interactive Quay Boarding Socket
	_quay_boarding_socket = StaticBody3D.new()
	_quay_boarding_socket.name = "HarborQuayBoardingSocket"
	_quay_boarding_socket.position = Vector3(-1.4, 0.9, 0.0)
	_quay_boarding_socket.set_meta("interactable_id", "harbor_brigantine_boarding_gangplank")
	_quay_boarding_socket.set_meta("interactable_kind", "vessel_boarding")
	_quay_boarding_socket.set_meta("interactable_label", "30米双桅商船登船跳板")
	_quay_boarding_socket.set_meta("interactable_hint", PROMPT_BOARD_HELM)
	_quay_boarding_socket.set_meta("action_verb", "登船掌舵")
	_quay_boarding_socket.set_meta("formatted_prompt", PROMPT_BOARD_HELM)
	var b_col := CollisionShape3D.new()
	var b_sphere := SphereShape3D.new()
	b_sphere.radius = 1.15
	b_col.shape = b_sphere
	_quay_boarding_socket.add_child(b_col)
	_quay_station_root.add_child(_quay_boarding_socket)

	# 3. Walkable Sculpted Timber Gangplank Bridge (pivots from quay edge to ship port waist)
	_gangplank_root = Node3D.new()
	_gangplank_root.name = "WalkableBoardingGangplank"
	_gangplank_root.position = Vector3(0.0, 0.08, 0.0)
	_quay_station_root.add_child(_gangplank_root)

	_gangplank_mesh_inst = MeshInstance3D.new()
	_gangplank_mesh_inst.name = "SculptedGangplankPlanks"
	_gangplank_mesh_inst.mesh = _build_walkable_gangplank_mesh(1.0, 1.85)
	_gangplank_mesh_inst.material_override = _timber_mat
	_gangplank_root.add_child(_gangplank_mesh_inst)

	var plank_body := StaticBody3D.new()
	plank_body.name = "WalkableGangplankBody"
	plank_body.set_meta("interactable_id", "harbor_brigantine_boarding_gangplank")
	plank_body.set_meta("interactable_kind", "vessel_boarding")
	plank_body.set_meta("interactable_label", "30米双桅商船登船跳板")
	plank_body.set_meta("interactable_hint", PROMPT_BOARD_HELM)
	plank_body.set_meta("formatted_prompt", PROMPT_BOARD_HELM)
	_gangplank_collider = CollisionShape3D.new()
	var p_shape := BoxShape3D.new()
	p_shape.size = Vector3(1.85, 0.16, 5.2)
	_gangplank_collider.shape = p_shape
	_gangplank_collider.position = Vector3(0.0, -0.06, -2.6)
	plank_body.add_child(_gangplank_collider)
	_gangplank_root.add_child(plank_body)


func _update_gangplank_bridge() -> void:
	if _gangplank_root == null or not is_instance_valid(_gangplank_root):
		return
	if _vessel_rig == null or not is_instance_valid(_vessel_rig):
		_gangplank_deployed = false
		return

	var anchor_world: Vector3 = _quay_pier_pos + Vector3(0.0, 0.08, 0.0)
	var waist_world: Vector3 = _get_boarding_waist_world("port")
	var span_vec: Vector3 = waist_world - anchor_world
	var horiz_dist: float = Vector2(span_vec.x, span_vec.z).length()
	var ship_speed: float = absf(float(_last_vessel_metrics.get("forward_speed_mps", 0.0)))

	if not _is_at_helm and horiz_dist <= GANGPLANK_DEPLOY_MAX_DIST_M and horiz_dist >= 0.8 and ship_speed <= GANGPLANK_DEPLOY_MAX_SPEED_MPS:
		_gangplank_deployed = true
		var span_len: float = clampf(span_vec.length(), 2.2, GANGPLANK_DEPLOY_MAX_DIST_M)
		var dir_norm: Vector3 = span_vec.normalized()
		var up_ref: Vector3 = Vector3.UP if absf(dir_norm.y) < 0.95 else Vector3.RIGHT
		var z_axis: Vector3 = -dir_norm
		var x_axis: Vector3 = up_ref.cross(z_axis).normalized()
		var y_axis: Vector3 = z_axis.cross(x_axis).normalized()
		# Strictly orthonormal parent basis (zero Jolt non-uniform collider scale warnings!)
		_gangplank_root.basis = Basis(x_axis, y_axis, z_axis)
		_gangplank_root.position = Vector3(0.0, 0.08, 0.0)
		if _gangplank_mesh_inst != null and is_instance_valid(_gangplank_mesh_inst):
			_gangplank_mesh_inst.scale = Vector3(1.0, 1.0, span_len)
		if _gangplank_collider != null and _gangplank_collider.shape is BoxShape3D:
			(_gangplank_collider.shape as BoxShape3D).size = Vector3(1.85, 0.16, span_len)
			_gangplank_collider.position = Vector3(0.0, -0.06, -span_len * 0.5)
			_gangplank_collider.disabled = false
	else:
		# Stow gangplank cleanly along quay edge while ship is sailing out in Harbor Bay
		_gangplank_deployed = false
		_gangplank_root.position = Vector3(-1.1, 0.10, -2.4)
		_gangplank_root.basis = Basis.IDENTITY
		if _gangplank_mesh_inst != null and is_instance_valid(_gangplank_mesh_inst):
			_gangplank_mesh_inst.scale = Vector3(1.0, 1.0, 5.2)
		if _gangplank_collider != null and _gangplank_collider.shape is BoxShape3D:
			(_gangplank_collider.shape as BoxShape3D).size = Vector3(1.85, 0.16, 5.2)
			_gangplank_collider.position = Vector3(0.0, -0.06, -2.6)
			_gangplank_collider.disabled = false


func _build_quay_pier_furniture_mesh() -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var oak_dark := Color(0.26, 0.17, 0.10, 1.0)
	var oak_plank := Color(0.46, 0.33, 0.20, 1.0)
	var iron_col := Color(0.22, 0.24, 0.27, 1.0)
	var brass_col := Color(0.78, 0.62, 0.26, 1.0)
	var stone_cap := Color(0.48, 0.46, 0.43, 1.0)

	# Stepped stone-and-timber boarding landing apron flush on West Wharf edge (`x = 0` is water edge)
	_append_chamfered_prism(st, Vector3(-1.4, 0.04, 0.0), Vector3(3.0, 0.08, 7.6), 0.03, oak_plank)
	_append_chamfered_prism(st, Vector3(-0.18, 0.09, 0.0), Vector3(0.42, 0.18, 7.8), 0.03, stone_cap)

	# Heavy timber mooring bollards north & south of gangplank socket
	for bz: float in [-3.1, 3.1]:
		_append_chamfered_prism(st, Vector3(-0.65, 0.48, bz), Vector3(0.42, 0.96, 0.42), 0.06, oak_dark)
		_append_chamfered_prism(st, Vector3(-0.65, 0.96, bz), Vector3(0.50, 0.14, 0.50), 0.04, iron_col)
		# Vertical timber harbor fender piling protecting masonry quay face
		_append_chamfered_prism(st, Vector3(0.18, -0.85, bz), Vector3(0.32, 2.50, 0.32), 0.04, oak_dark.darkened(0.15))

	# Harbor boarding lantern post & brass maritime bell frame
	_append_chamfered_prism(st, Vector3(-1.6, 1.45, -2.5), Vector3(0.18, 2.90, 0.18), 0.03, oak_dark)
	_append_chamfered_prism(st, Vector3(-1.1, 2.72, -2.5), Vector3(1.10, 0.14, 0.16), 0.02, iron_col)
	_append_chamfered_prism(st, Vector3(-0.65, 2.48, -2.5), Vector3(0.24, 0.34, 0.24), 0.04, brass_col)

	st.generate_normals()
	return st.commit()


func _build_walkable_gangplank_mesh(unit_length: float, width_m: float) -> ArrayMesh:
	# Unit length along local -Z (`z in [0, -unit_length]`) so scaling Z stretches cleanly to exact berth span
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var plank_a := Color(0.50, 0.36, 0.22, 1.0)
	var plank_b := Color(0.44, 0.31, 0.18, 1.0)
	var rail_col := Color(0.32, 0.22, 0.13, 1.0)
	var cleat_col := Color(0.36, 0.24, 0.14, 1.0)
	var rope_col := Color(0.62, 0.52, 0.34, 1.0)

	# 4 longitudinal beveled deck planks
	var plank_w: float = width_m * 0.23
	for p_idx: int in range(4):
		var px: float = (float(p_idx) - 1.5) * (width_m * 0.24)
		var pc: Color = plank_a if p_idx % 2 == 0 else plank_b
		_append_chamfered_prism(st, Vector3(px, 0.0, -unit_length * 0.5), Vector3(plank_w, 0.10, unit_length), 0.015, pc)

	# Anti-slip transverse foot cleats across gangplank
	var cleat_count: int = 8
	for c_idx: int in range(cleat_count):
		var zc: float = -unit_length * ((float(c_idx) + 0.5) / float(cleat_count))
		_append_chamfered_prism(st, Vector3(0.0, 0.065, zc), Vector3(width_m * 0.88, 0.032, 0.035), 0.008, cleat_col)

	# Port & Starboard side stringers, stanchion posts, and twin rope handrails
	for side: float in [-1.0, 1.0]:
		var sx: float = side * width_m * 0.48
		_append_chamfered_prism(st, Vector3(sx, 0.04, -unit_length * 0.5), Vector3(0.09, 0.16, unit_length), 0.015, rail_col)
		for st_t: float in [0.06, 0.50, 0.94]:
			_append_chamfered_prism(st, Vector3(sx, 0.52, -unit_length * st_t), Vector3(0.07, 0.96, 0.045), 0.012, rail_col)
		_append_chamfered_prism(st, Vector3(sx, 0.94, -unit_length * 0.5), Vector3(0.055, 0.055, unit_length * 0.90), 0.012, rope_col)
		_append_chamfered_prism(st, Vector3(sx, 0.54, -unit_length * 0.5), Vector3(0.045, 0.045, unit_length * 0.90), 0.010, rope_col.darkened(0.08))

	st.generate_normals()
	return st.commit()


# ============================================================================
# Internal Wiring, Player Sync, HUD Sync, and Geometry Helpers
# ============================================================================

func _wire_player_interaction_hooks() -> void:
	if _player_controller == null or not is_instance_valid(_player_controller):
		return

	if _player_controller.has_signal("interact_requested"):
		if not _player_controller.is_connected("interact_requested", _on_player_interact_requested):
			_player_controller.connect("interact_requested", _on_player_interact_requested)
			_connected_interact_player = _player_controller

	var iray: Variant = _player_controller.get("interaction_ray") if ("interaction_ray" in _player_controller) else null
	if iray is Node and is_instance_valid(iray):
		var ray_node: Node = iray as Node
		if ray_node.has_method("register_proximity_candidate"):
			if _quay_boarding_socket != null and is_instance_valid(_quay_boarding_socket):
				ray_node.call("register_proximity_candidate", {
					"interactable_id": "harbor_brigantine_boarding_gangplank",
					"interactable_kind": "vessel_boarding",
					"interactable_label": "30米双桅商船登船跳板",
					"interactable_hint": PROMPT_BOARD_HELM,
					"action_verb": "登船掌舵",
					"priority": 95,
					"node": _quay_boarding_socket,
					"world_position": _quay_boarding_socket.global_position,
				})
			if _vessel_rig != null and is_instance_valid(_vessel_rig) and _vessel_rig.has_method("get_helm_station_node"):
				var helm_nd: Variant = _vessel_rig.call("get_helm_station_node")
				if helm_nd is Node3D and is_instance_valid(helm_nd):
					ray_node.call("register_proximity_candidate", {
						"interactable_id": "harbor_brigantine_helm_wheel",
						"interactable_kind": "vessel_helm",
						"interactable_label": "双桅商船舵轮",
						"interactable_hint": PROMPT_BOARD_HELM,
						"action_verb": "登船掌舵",
						"priority": 96,
						"node": helm_nd,
						"world_position": (helm_nd as Node3D).global_position,
					})
		if ray_node.has_signal("interacted") and not ray_node.is_connected("interacted", _on_interaction_ray_interacted):
			ray_node.connect("interacted", _on_interaction_ray_interacted)
			_connected_interaction_ray = ray_node


func _on_player_interact_requested() -> void:
	if _is_shut_down:
		return
	if _is_at_helm:
		disembark()
	elif can_board():
		board_and_take_helm()


func _on_interaction_ray_interacted(meta: Dictionary) -> void:
	if _is_shut_down:
		return
	var iid: String = str(meta.get("interactable_id", ""))
	if iid == "harbor_brigantine_boarding_gangplank" or iid == "harbor_brigantine_helm_wheel":
		handle_interact(true)


func _sample_live_helm_keys() -> Dictionary:
	var shift_down: bool = Input.is_physical_key_pressed(KEY_SHIFT)
	return {
		"w_pressed": Input.is_physical_key_pressed(KEY_W) or Input.is_physical_key_pressed(KEY_UP),
		"s_pressed": Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_DOWN),
		"a_pressed": Input.is_physical_key_pressed(KEY_A),
		"d_pressed": Input.is_physical_key_pressed(KEY_D),
		"q_pressed": Input.is_physical_key_pressed(KEY_Q) or Input.is_physical_key_pressed(KEY_LEFT) or Input.is_physical_key_pressed(KEY_BRACKETLEFT),
		"r_pressed": Input.is_physical_key_pressed(KEY_R) or Input.is_physical_key_pressed(KEY_RIGHT) or Input.is_physical_key_pressed(KEY_BRACKETRIGHT),
		"e_trim_pressed": shift_down and Input.is_physical_key_pressed(KEY_E),
	}


func _apply_controls_to_rig(oar_assist_01: float) -> void:
	if _vessel_rig == null or not is_instance_valid(_vessel_rig):
		return
	if _vessel_rig.has_method("set_controls"):
		var trim_rad: float = deg_to_rad(_sail_trim_deg)
		var reef_01: float = clampf(1.0 - _sail_unfurl_01, 0.0, 1.0)
		var rudder_norm: float = clampf(_rudder_deg / MAX_RUDDER_DEG, -1.0, 1.0)
		_vessel_rig.call("set_controls", trim_rad, reef_01, rudder_norm, _auto_trim_enabled, oar_assist_01)


func _sync_player_to_helm_socket(_prev_hdg: float, _cur_hdg: float) -> void:
	if _player_controller == null or not is_instance_valid(_player_controller):
		return
	if _player_controller is Node3D:
		(_player_controller as Node3D).global_position = _get_helm_socket_world()
	if _player_controller is CharacterBody3D:
		(_player_controller as CharacterBody3D).velocity = Vector3.ZERO
	_sync_player_camera_at_helm()


func _sync_player_camera_at_helm() -> void:
	if _player_controller == null or not is_instance_valid(_player_controller):
		return
	if _player_controller.has_method("set_camera_orbit"):
		var ship_yaw_deg: float = _vessel_heading_to_camera_yaw_deg(_get_vessel_heading_rad())
		var target_yaw_deg: float = ship_yaw_deg + rad_to_deg(_helm_camera_yaw_offset_rad)
		var arm_len: float = 0.0
		var spring_arm_v: Variant = _player_controller.get("spring_arm") if ("spring_arm" in _player_controller) else null
		if spring_arm_v is SpringArm3D:
			arm_len = (spring_arm_v as SpringArm3D).spring_length
		_player_controller.call("set_camera_orbit", target_yaw_deg, _helm_camera_pitch_deg, arm_len)


func _place_player_at(world_pos: Vector3, yaw_deg: float, pitch_deg: float) -> void:
	if _player_controller == null or not is_instance_valid(_player_controller):
		return
	if _player_controller is Node3D:
		(_player_controller as Node3D).global_position = world_pos
	if _player_controller is CharacterBody3D:
		(_player_controller as CharacterBody3D).velocity = Vector3.ZERO
	if _player_controller.has_method("set_camera_orbit"):
		var arm_len: float = 0.0
		var spring_arm_v: Variant = _player_controller.get("spring_arm") if ("spring_arm" in _player_controller) else null
		if spring_arm_v is SpringArm3D:
			arm_len = (spring_arm_v as SpringArm3D).spring_length
		_player_controller.call("set_camera_orbit", yaw_deg, pitch_deg, arm_len)


func _set_player_locomotion_locked(locked: bool) -> void:
	if _player_controller != null and is_instance_valid(_player_controller) and _player_controller.has_method("set_ui_focused"):
		_player_controller.call("set_ui_focused", locked)


func _update_helm_interact_hints() -> void:
	var hint_text: String = PROMPT_LEAVE_HELM if _is_at_helm else PROMPT_BOARD_HELM
	if _vessel_rig != null and is_instance_valid(_vessel_rig) and _vessel_rig.has_method("get_helm_station_node"):
		var helm_nd: Variant = _vessel_rig.call("get_helm_station_node")
		if helm_nd is Node and is_instance_valid(helm_nd):
			(helm_nd as Node).set_meta("interactable_hint", hint_text)
			(helm_nd as Node).set_meta("formatted_prompt", hint_text)


func _sync_hud_feedback() -> void:
	var buff_active: bool = bool(_last_hud_state.get("wind_buff_active", false))
	var buff_pct: int = int(_last_hud_state.get("wind_buff_pct", 0))
	var buff_label: String = str(_last_hud_state.get("wind_buff_label", ""))

	if buff_active != _last_wind_buff_active or (buff_active and buff_label != _last_wind_buff_label):
		_last_wind_buff_active = buff_active
		_last_wind_buff_label = buff_label
		wind_buff_changed.emit(buff_active, buff_pct, buff_label)
		if _is_at_helm and buff_active and _hud != null and is_instance_valid(_hud) and _hud.has_method("show_toast"):
			_hud.call("show_toast", "%s (航速 %.1f 节)" % [buff_label, float(_last_hud_state.get("speed_knots", 0.0))], 1.8)

	var col_cnt: int = int(_last_hud_state.get("collision_count", 0))
	if col_cnt > _last_collision_count:
		_last_collision_count = col_cnt
		var b_id: String = str(_last_hud_state.get("last_collision_boundary", "harbor_wall"))
		var clr: float = float(_last_hud_state.get("hull_clearance_m", 0.0))
		harbor_collision_clamped.emit(b_id, clr)
		if _is_at_helm and _hud != null and is_instance_valid(_hud) and _hud.has_method("show_toast"):
			_hud.call("show_toast", "防撞木预警: 已逼近港湾堤岸 (%s), 请及时转向" % b_id, 1.5)

	if _hud == null or not is_instance_valid(_hud):
		return

	if _is_at_helm:
		var spd_kn: float = float(_last_hud_state.get("speed_knots", 0.0))
		var unfurl_i: int = int(round(float(_last_hud_state.get("sail_unfurl_pct", 0.0))))
		var rud_i: int = int(round(float(_last_hud_state.get("rudder_deg", 0.0))))
		var trim_i: int = int(round(float(_last_hud_state.get("sail_trim_deg", 0.0))))
		var helm_prompt: String = "%s | %.1f节 | 帆%d%% | 舵%+d° | 帆角%+d° | %s" % [
			PROMPT_LEAVE_HELM,
			spd_kn,
			unfurl_i,
			rud_i,
			trim_i,
			buff_label,
		]
		if _hud.has_method("update_interaction_prompt"):
			_hud.call("update_interaction_prompt", "双桅商船掌舵", {"formatted_prompt": helm_prompt})
			_owns_hud_prompt = true
		if _hud.has_method("update_compass"):
			_hud.call("update_compass", float(_last_hud_state.get("heading_deg", 0.0)), _get_vessel_pos())
		if _hud.has_method("update_environment_and_buffs"):
			var buffs: Array[Dictionary] = []
			if buff_active:
				buffs.append({
					"id": "sailing_wind_buff",
					"label": buff_label,
					"remaining_s": -1.0,
					"color": Color(0.55, 0.88, 0.81, 1.0),
				})
			var weather_txt: String = "海湾航行"
			if _atmosphere_weather != null and is_instance_valid(_atmosphere_weather) and _atmosphere_weather.has_method("get_everyday_weather_name"):
				weather_txt = str(_atmosphere_weather.call("get_everyday_weather_name"))
			_hud.call("update_environment_and_buffs", "灰港海湾", 18.0, weather_txt, buffs)
	else:
		if can_board() and _hud.has_method("update_interaction_prompt"):
			_hud.call("update_interaction_prompt", "30米双桅商船", {"formatted_prompt": PROMPT_BOARD_HELM})
			_owns_hud_prompt = true
		elif _owns_hud_prompt and _hud.has_method("update_interaction_prompt"):
			_hud.call("update_interaction_prompt", "", {})
			_owns_hud_prompt = false


func _build_default_harbor_obstacles() -> Array[Dictionary]:
	# Explicit Zone A Sea Gate inner masonry piers and quay corners so 30m hull never clips masonry
	return [
		{"id": "sea_gate_west_pier", "x_min": -36.0, "x_max": -10.0, "z_min": -68.0, "z_max": 0.0},
		{"id": "sea_gate_east_pier", "x_min": 10.0, "x_max": 36.0, "z_min": -68.0, "z_max": 0.0},
		{"id": "west_wharf_south_corner", "x_min": -146.0, "x_max": -134.0, "z_min": -70.0, "z_max": -60.0},
		{"id": "east_quay_south_corner", "x_min": 134.0, "x_max": 146.0, "z_min": -70.0, "z_max": -60.0},
	]


func _get_vessel_pos() -> Vector3:
	if _vessel_rig == null or not is_instance_valid(_vessel_rig):
		return Vector3.ZERO
	if _vessel_rig.has_method("get_vessel_metrics"):
		var m: Dictionary = _vessel_rig.call("get_vessel_metrics") as Dictionary
		if m.has("position_m"):
			return m["position_m"] as Vector3
	return _vessel_rig.position


func _get_vessel_heading_rad() -> float:
	if _vessel_rig == null or not is_instance_valid(_vessel_rig):
		return 0.0
	if _vessel_rig.has_method("get_vessel_metrics"):
		var m: Dictionary = _vessel_rig.call("get_vessel_metrics") as Dictionary
		return float(m.get("heading_rad", 0.0))
	return _vessel_rig.rotation.y


func _get_helm_socket_world() -> Vector3:
	if _vessel_rig != null and is_instance_valid(_vessel_rig) and _vessel_rig.has_method("get_helm_socket_world"):
		return _vessel_rig.call("get_helm_socket_world") as Vector3
	return _get_vessel_pos() + Vector3(0.0, 3.7, 10.3)


func _get_helm_wheel_world() -> Vector3:
	if _vessel_rig != null and is_instance_valid(_vessel_rig) and _vessel_rig.has_method("get_helm_wheel_world_pos"):
		return _vessel_rig.call("get_helm_wheel_world_pos") as Vector3
	return _get_vessel_pos() + Vector3(0.0, 4.6, 9.1)


func _get_boarding_waist_world(side: String = "port") -> Vector3:
	if _vessel_rig != null and is_instance_valid(_vessel_rig) and _vessel_rig.has_method("get_boarding_waist_world"):
		return _vessel_rig.call("get_boarding_waist_world", side) as Vector3
	return _get_vessel_pos() + Vector3(-4.0, 2.3, 0.0)


func _get_player_position(override_pos: Variant) -> Vector3:
	if override_pos is Vector3:
		return override_pos as Vector3
	if _player_controller is Node3D and is_instance_valid(_player_controller):
		return (_player_controller as Node3D).global_position
	return _quay_disembark_pos


func _vessel_heading_to_camera_yaw_deg(heading_rad: float) -> float:
	return rad_to_deg(heading_rad)


func _compute_signed_wind_angle_deg(wind_local: Vector3) -> float:
	# Local wind flow vector: +Z = dead headwind coming over bow (0 deg), -Z = dead tailwind (180 deg)
	var spd: float = Vector2(wind_local.x, wind_local.z).length()
	if spd < 0.05:
		return 0.0
	# Wind coming FROM starboard blows toward port (-X); sign positive = wind from starboard
	return rad_to_deg(atan2(-wind_local.x, wind_local.z))


func _point_of_sail_zh(pos_key: String) -> String:
	match pos_key:
		"InIrons":
			return "顶风失速"
		"CloseHauled":
			return "近迎风抢风"
		"BeamReach":
			return "横风疾航"
		"BroadReach":
			return "侧顺风鼓帆"
		"Running":
			return "正顺风鼓帆"
		_:
			return "静风"


func _parse_vec3_field(raw: Variant, fallback: Vector3) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	if raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		return Vector3(float(d.get("x", fallback.x)), float(d.get("y", fallback.y)), float(d.get("z", fallback.z)))
	return fallback


func _append_chamfered_prism(st: SurfaceTool, center: Vector3, size: Vector3, bevel: float, col: Color) -> void:
	var h: Vector3 = size * 0.5
	var bv: float = minf(bevel, minf(h.x, minf(h.y, h.z)) * 0.35)
	var p000 := center + Vector3(-h.x, -h.y, -h.z)
	var p001 := center + Vector3(-h.x, -h.y, h.z)
	var p010 := center + Vector3(-h.x + bv, h.y, -h.z + bv)
	var p011 := center + Vector3(-h.x + bv, h.y, h.z - bv)
	var p100 := center + Vector3(h.x, -h.y, -h.z)
	var p101 := center + Vector3(h.x, -h.y, h.z)
	var p110 := center + Vector3(h.x - bv, h.y, -h.z + bv)
	var p111 := center + Vector3(h.x - bv, h.y, h.z - bv)
	var side_c: Color = col.darkened(0.14)
	_emit_quad(st, p011, p111, p110, p010, col)
	_emit_quad(st, p000, p100, p101, p001, side_c.darkened(0.10))
	_emit_quad(st, p001, p101, p111, p011, side_c)
	_emit_quad(st, p100, p000, p010, p110, side_c)
	_emit_quad(st, p101, p100, p110, p111, side_c.darkened(0.05))
	_emit_quad(st, p000, p001, p011, p010, side_c.darkened(0.05))


func _emit_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
	_emit_tri(st, a, c, b, col)
	_emit_tri(st, a, d, c, col)


func _emit_tri(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, col: Color) -> void:
	st.set_smooth_group(-1)
	st.set_color(col)
	st.add_vertex(a)
	st.set_color(col)
	st.add_vertex(b)
	st.set_color(col)
	st.add_vertex(c)


func _count_box_meshes_recursive(node: Node) -> int:
	var count: int = 0
	if node is MeshInstance3D and (node as MeshInstance3D).mesh is BoxMesh:
		count += 1
	for child: Node in node.get_children():
		count += _count_box_meshes_recursive(child)
	return count


func _clear_mesh_overrides_recursive(node: Node) -> void:
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		mi.material_override = null
		mi.mesh = null
	for child: Node in node.get_children():
		_clear_mesh_overrides_recursive(child)
