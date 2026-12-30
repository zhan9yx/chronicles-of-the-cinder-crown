extends Node3D

## M3-05 crowd runtime: 3 simulation tiers x 4 presentation tiers over a
## deterministic seeded roster of 1,000+ residents.
##
## Simulation: SIM_FULL (near, dialogue, combat) ticks every frame with an
## interaction body and sockets; SIM_MEDIUM steers at a reduced rate with a
## bare body node; SIM_ABSTRACT owns no nodes and reads the analytic schedule.
## Presentation: VIS_HERO_7SLOT and VIS_REDUCED_OUTFIT use pooled fitted rigs,
## VIS_IMPOSTOR_BATCH one MultiMesh, VIS_CULLED nothing.
## Quality presets only move presentation distances and budgets. Roster,
## identity, schedule authority and outfit ids depend on the world seed alone.
const Registry = preload("res://scripts/npc_population/npc_population_registry.gd")
const Schedule = preload("res://scripts/npc_population/npc_schedule.gd")
const Tier = preload("res://scripts/npc_population/npc_tier_policy.gd")
const Impostors = preload("res://scripts/npc_population/npc_impostor_batch.gd")
const RigPool = preload("res://scripts/npc_population/npc_rig_pool.gd")
const OutfitLOD = preload("res://scripts/seed_npc_outfit_lod.gd")
const FitterV7 = preload("res://scripts/wearable_fitter.gd")
const FacialChannelsScript = preload("res://scripts/facial_channels.gd")
const V7_STYLE_ID := "teardown_v7_option3"
const V7_FACE_STYLE := "v7_option3"
const SNAPSHOT_VERSION := 1
const CLASSIFY_INTERVAL_S := 0.25
const MEDIUM_STEP_S := 0.2
const DEFAULT_HOURS_PER_SECOND := 1.0 / 60.0
const STEER_SPEED_MPS := 3.0
const SNAP_DISTANCE_M := 8.0
const FACE_PLAYER_M := 7.5
const MAX_AUTO_CAMERA_OFFSET_M := 40.0
const MAX_AUTO_CAMERA_OFFSET_SQ := MAX_AUTO_CAMERA_OFFSET_M * MAX_AUTO_CAMERA_OFFSET_M
const APPEARANCE_CACHE := 128
const FOCUS_REASONS: Array[String] = ["dialogue", "combat", "quest", "script"]
const DISTURB_NONE := 0
const DISTURB_CIVILIAN_FLEE := 1
const DISTURB_CIVILIAN_COWER := 2
const DISTURB_GUARD_CONVERGE := 3
const DISTURB_GUARD_ENGAGE := 4
const DISTURB_FLEE_HYSTERESIS_M := 16.0
const DISTURB_NAMES: Array[String] = ["", "civilian_flee", "civilian_cower", "guard_converge", "guard_engage"]
const UNANCHORED_STREET_ACTION_REMAPS := {
	"sleep_bed": "idle",
	"sit_chair": "idle",
	"sit_ground": "idle",
	"eat_seated": "drink_mug",
	"harvest_gather": "carry_crate",
	"inspect_clue": "point_direction",
	"mine_pickaxe": "carry_crate",
	"chop_wood": "carry_crate",
	"smith_hammer": "talk_gesture",
	"pick_lock": "idle",
	"open_chest": "idle",
}

signal tier_changed(npc_id: String, sim_tier: int, vis_tier: int)
signal world_disturbance_notified(world_pos: Vector3, kind: String, radius_m: float, affected_count: int)

var registry := Registry.new()
var quality := Tier.DEFAULT_QUALITY
var hours_per_second := DEFAULT_HOURS_PER_SECOND
var world_hours := 8.0
var sim_transitions := 0
var vis_transitions := 0

var _profile: Dictionary = Tier.profile(Tier.DEFAULT_QUALITY)
var _sim := PackedByteArray()
var _vis := PackedByteArray()
var _pos := PackedVector3Array()
var _yaw := PackedFloat32Array()
var _focus: Dictionary = {} # npc_id -> reason
var _sim_nodes: Dictionary = {} # registry index -> Node3D
var _vis_dist := PackedFloat32Array()
var _in_frustum := PackedByteArray()
var _at := PackedVector3Array()
var _next_sim := PackedByteArray()
var _next_vis := PackedByteArray()
var _indoors := PackedByteArray()
var _disturb_state := PackedByteArray()
var _hero_buf: Array[int] = []
var _reduced_buf: Array[int] = []
var _far_buf: Array[int] = []
var _impostor_index := PackedInt32Array()
var _impostor_pos := PackedVector3Array()
var _impostor_yaw := PackedFloat32Array()
var _impostor_height := PackedFloat32Array()
var _impostor_dye := PackedColorArray()
var _impostor_tint := PackedColorArray()
var _race_tint := PackedColorArray()
var _race_stature := PackedFloat32Array()
var _classify_accum := 0.0
var _medium_accum := 0.0
var _sim_clock_s := 0.0
var _dirty := true
var _player := Vector3.ZERO
var _sim_root: Node3D
var _impostors: Node3D
var _pool: Node3D
var _appearance: NpcAppearancePresenter
var _appearance_cache: Dictionary = {}
var _weather_id: String = "clear"
var _is_wet: bool = false
var _disturbances: Array[Dictionary] = []
var _station_context: Dictionary = {} # npc_id -> action_name
var _active_action_by_id: Dictionary = {} # live rigged npc_id -> active action key
var _v7_impostor_mesh_upgraded: bool = false
var _v7_crowd_blink_stage: Dictionary = {} # npc_id -> last Option-B blink stage (0..3)
var _v7_hood_state_by_id: Dictionary = {} # npc_id -> bool rain hood drawn
var _cam_override_active: bool = false
var _cam_pos: Vector3 = Vector3.ZERO
var _cam_forward: Vector3 = Vector3.ZERO
var _cam_cos_half_fov: float = Tier.FRUSTUM_COS_HALF_FOV_DEFAULT


func setup(world_seed: int, count: int = Registry.DEFAULT_COUNT, options: Dictionary = {}) -> bool:
	var built := Registry.new()
	if not built.generate(world_seed, count, options):
		return false
	_install(built, options)
	return true


func _install(built: Registry, options: Dictionary) -> void:
	teardown()
	registry = built
	if options.has("quality"):
		quality = str(options.quality) if Tier.QUALITY.has(str(options.quality)) else Tier.DEFAULT_QUALITY
	_profile = Tier.profile(quality)
	world_hours = float(options.get("world_hours", 8.0))
	hours_per_second = float(options.get("hours_per_second", hours_per_second))
	var n := registry.count
	_sim.resize(n)
	_sim.fill(Tier.Sim.ABSTRACT)
	_vis.resize(n)
	_vis.fill(Tier.Vis.CULLED)
	_next_sim.resize(n)
	_next_vis.resize(n)
	_indoors.resize(n)
	_indoors.fill(0)
	_disturb_state.resize(n)
	_disturb_state.fill(DISTURB_NONE)
	_vis_dist.resize(n)
	_in_frustum.resize(n)
	_in_frustum.fill(1)
	_at.resize(n)
	_impostor_pos.resize(n)
	_impostor_yaw.resize(n)
	_impostor_height.resize(n)
	_impostor_dye.resize(n)
	_impostor_tint.resize(n)
	_pos.resize(n)
	_yaw.resize(n)
	_race_tables()
	_sim_root = Node3D.new()
	_sim_root.name = "NpcSimBodies"
	add_child(_sim_root)
	_pool = RigPool.new()
	_pool.name = "NpcRigPool"
	add_child(_pool)
	_impostors = Impostors.new()
	_impostors.name = "NpcImpostors"
	add_child(_impostors)
	_impostors.configure(int(_profile.impostor_cap))
	_upgrade_impostors_to_v7_silhouette()
	for i: int in n:
		_pos[i] = authoritative_position(i)
		_yaw[i] = _travel_yaw(i)
	_dirty = true


func teardown() -> void:
	for node: Variant in [_sim_root, _pool, _impostors]:
		if node != null and is_instance_valid(node):
			if node == _pool:
				_pool.clear()
			if node == _impostors:
				_impostors.teardown()
			remove_child(node)
			node.free()
	_sim_root = null
	_pool = null
	_impostors = null
	_sim_nodes.clear()
	_impostor_index.resize(0)
	_at.resize(0)
	_focus.clear()
	_appearance_cache.clear()
	if _appearance != null:
		_appearance.teardown_all()
	_appearance = null
	_station_context.clear()
	_active_action_by_id.clear()
	_v7_crowd_blink_stage.clear()
	_v7_hood_state_by_id.clear()
	_v7_impostor_mesh_upgraded = false
	_cam_override_active = false
	_cam_pos = Vector3.ZERO
	_cam_forward = Vector3.ZERO
	_cam_cos_half_fov = Tier.FRUSTUM_COS_HALF_FOV_DEFAULT
	_weather_id = "clear"
	_is_wet = false
	_disturbances.clear()
	_sim_clock_s = 0.0
	registry = Registry.new()
	_sim.resize(0)
	_vis.resize(0)
	_next_sim.resize(0)
	_next_vis.resize(0)
	_indoors.resize(0)
	_disturb_state.resize(0)
	_vis_dist.resize(0)
	_in_frustum.resize(0)
	_hero_buf.clear()
	_reduced_buf.clear()
	_far_buf.clear()
	_pos.resize(0)
	_yaw.resize(0)
	sim_transitions = 0
	vis_transitions = 0


func _exit_tree() -> void:
	teardown()


func is_ready() -> bool:
	return registry.count > 0 and _pool != null


func set_quality(level: String) -> bool:
	if not Tier.QUALITY.has(level):
		return false
	quality = level
	_profile = Tier.profile(level)
	if _impostors != null:
		_impostors.configure(int(_profile.impostor_cap))
	_dirty = true
	return true


func get_quality_profile() -> Dictionary:
	return _profile.duplicate()


func set_focus(npc_id: String, reason: String = "dialogue") -> bool:
	if registry.index_of(npc_id) < 0 or not reason in FOCUS_REASONS:
		return false
	_focus[npc_id] = reason
	_dirty = true
	return true


func clear_focus(npc_id: String) -> void:
	if _focus.erase(npc_id):
		_dirty = true


## Explicitly supplies the active camera origin, forward direction, and horizontal
## half-FOV cone for frustum-prioritized V7 rig allotment and close-range impostor floor.
## When unset, `classify()` automatically reads `get_viewport().get_camera_3d()` if present.
func set_camera_view(cam_pos: Vector3, cam_forward: Vector3, half_fov_deg: float = 75.0) -> void:
	var fwd := Vector3(cam_forward.x, 0.0, cam_forward.z)
	if fwd.length_squared() < 1e-6:
		fwd = cam_forward
	if fwd.length_squared() < 1e-6:
		clear_camera_view()
		return
	_cam_override_active = true
	_cam_pos = cam_pos
	_cam_forward = fwd.normalized()
	_cam_cos_half_fov = cos(deg_to_rad(clampf(half_fov_deg, 15.0, 120.0)))
	_dirty = true


func clear_camera_view() -> void:
	_cam_override_active = false
	_cam_pos = Vector3.ZERO
	_cam_forward = Vector3.ZERO
	_cam_cos_half_fov = Tier.FRUSTUM_COS_HALF_FOV_DEFAULT
	_dirty = true


func set_weather(weather_id: String) -> void:
	var clean: String = weather_id.strip_edges().to_lower()
	var next_wx: String = "clear" if clean.is_empty() else clean
	if next_wx != _weather_id:
		_weather_id = next_wx
		_is_wet = Schedule.is_wet_weather(_weather_id)
		_dirty = true


func get_weather() -> String:
	return _weather_id


func is_wet_weather() -> bool:
	return _is_wet


## Notifies the town crowd of a local combat, fire, explosion, or danger event.
## Nearby civilians smoothly flee/cower away while guards alert and converge.
func notify_world_disturbance(
	world_pos: Vector3,
	kind: String = "combat",
	radius_m: float = 35.0,
	duration_s: float = 20.0
) -> Dictionary:
	var clean_kind: String = kind.strip_edges().to_lower()
	if clean_kind.is_empty():
		clean_kind = "combat"
	var safe_r: float = clampf(radius_m, 4.0, 250.0)
	var safe_dur: float = clampf(duration_s, 1.0, 180.0)
	var exit_r: float = safe_r + DISTURB_FLEE_HYSTERESIS_M
	var rec := {
		"pos": world_pos,
		"kind": clean_kind,
		"radius_m": safe_r,
		"radius_sq": safe_r * safe_r,
		"exit_radius_sq": exit_r * exit_r,
		"expires_at_s": _sim_clock_s + safe_dur,
	}
	_disturbances.append(rec)
	if _disturbances.size() > 8:
		_disturbances.pop_front()
	var stats := _evaluate_disturbances()
	_dirty = true
	world_disturbance_notified.emit(world_pos, clean_kind, safe_r, int(stats.get("affected_count", 0)))
	return {
		"ok": true,
		"kind": clean_kind,
		"world_pos": world_pos,
		"radius_m": safe_r,
		"duration_s": safe_dur,
		"affected_count": int(stats.get("affected_count", 0)),
		"civilians_fleeing": int(stats.get("civilians_fleeing", 0)),
		"civilians_cowering": int(stats.get("civilians_cowering", 0)),
		"guards_converging": int(stats.get("guards_converging", 0)),
		"guards_engaging": int(stats.get("guards_engaging", 0)),
	}


func clear_world_disturbances() -> void:
	if _disturbances.is_empty():
		return
	_disturbances.clear()
	_disturb_state.fill(DISTURB_NONE)
	_dirty = true


func get_active_disturbances() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for d: Dictionary in _disturbances:
		out.append({
			"pos": d.pos,
			"kind": d.kind,
			"radius_m": d.radius_m,
			"remaining_s": maxf(0.0, float(d.expires_at_s) - _sim_clock_s),
		})
	return out


func get_disturbance_state(npc_id: String) -> String:
	var i := registry.index_of(npc_id)
	if i < 0 or i >= _disturb_state.size():
		return ""
	return DISTURB_NAMES[_disturb_state[i]]


func _uses_custom_schedule_override() -> bool:
	return false


func _prune_disturbances() -> bool:
	if _disturbances.is_empty():
		return false
	var changed := false
	for k: int in range(_disturbances.size() - 1, -1, -1):
		if _sim_clock_s >= float(_disturbances[k].expires_at_s):
			_disturbances.remove_at(k)
			changed = true
	return changed


func _evaluate_disturbances() -> Dictionary:
	var n := registry.count
	var civ_flee := 0
	var civ_cower := 0
	var grd_conv := 0
	var grd_eng := 0
	if _disturbances.is_empty():
		if _disturb_state.size() == n:
			_disturb_state.fill(DISTURB_NONE)
		return {
			"affected_count": 0, "civilians_fleeing": 0, "civilians_cowering": 0,
			"guards_converging": 0, "guards_engaging": 0,
		}
	var rk := registry.role_kind
	var hours := world_hours
	var offsets := registry.schedule_offset_h
	for i: int in n:
		var prev_st := _disturb_state[i]
		var state := DISTURB_NONE
		var is_guard := rk[i] == Schedule.RoleKind.GUARD
		var local_h := fposmod(hours + offsets[i], 24.0)
		var base_pos := _pos[i] if _sim[i] != Tier.Sim.ABSTRACT else _fast_schedule_position(i, local_h)
		var indoors := (not is_guard) and _fast_is_indoors(rk[i], i, local_h)
		if not indoors:
			var best_d_sq := INF
			var hit_r_sq := 0.0
			var was_fleeing := (not is_guard) and (prev_st == DISTURB_CIVILIAN_FLEE or prev_st == DISTURB_CIVILIAN_COWER)
			for d: Dictionary in _disturbances:
				var d_sq := base_pos.distance_squared_to(d.pos)
				var limit_sq := float(d.exit_radius_sq) if was_fleeing else float(d.radius_sq)
				if d_sq <= limit_sq and d_sq < best_d_sq:
					best_d_sq = d_sq
					hit_r_sq = limit_sq
			if hit_r_sq > 0.0:
				if is_guard:
					state = DISTURB_GUARD_ENGAGE if best_d_sq <= 36.0 else DISTURB_GUARD_CONVERGE
				else:
					state = DISTURB_CIVILIAN_COWER if best_d_sq <= 25.0 else DISTURB_CIVILIAN_FLEE
		_disturb_state[i] = state
		match state:
			DISTURB_CIVILIAN_FLEE: civ_flee += 1
			DISTURB_CIVILIAN_COWER: civ_cower += 1
			DISTURB_GUARD_CONVERGE: grd_conv += 1
			DISTURB_GUARD_ENGAGE: grd_eng += 1
	return {
		"affected_count": civ_flee + civ_cower + grd_conv + grd_eng,
		"civilians_fleeing": civ_flee,
		"civilians_cowering": civ_cower,
		"guards_converging": grd_conv,
		"guards_engaging": grd_eng,
	}


func _disturbance_target_for(i: int, base_pos: Vector3) -> Vector3:
	if _disturbances.is_empty():
		return base_pos
	var st := _disturb_state[i]
	if st == DISTURB_NONE:
		return base_pos
	var best_d: Dictionary = {}
	var best_d_sq := INF
	var use_exit := (st == DISTURB_CIVILIAN_FLEE or st == DISTURB_CIVILIAN_COWER)
	for d: Dictionary in _disturbances:
		var d_sq := base_pos.distance_squared_to(d.pos)
		var limit_sq := float(d.exit_radius_sq) if use_exit else float(d.radius_sq)
		if d_sq <= limit_sq and d_sq < best_d_sq:
			best_d_sq = d_sq
			best_d = d
	if best_d.is_empty():
		best_d = _disturbances[_disturbances.size() - 1]
	var center: Vector3 = best_d.pos
	var delta := base_pos - center
	delta.y = 0.0
	var len_sq := delta.length_squared()
	var dir := delta / sqrt(len_sq) if len_sq > 1e-4 else Vector3(cos(float(i % 64) * 0.1), 0.0, sin(float(i % 64) * 0.1))
	if st == DISTURB_GUARD_CONVERGE or st == DISTURB_GUARD_ENGAGE:
		# Guards form a protective perimeter ~3.5m around the disturbance.
		return center + dir * 3.5
	if st == DISTURB_CIVILIAN_COWER:
		# Civilians very close to danger duck slightly outward toward shelter.
		return base_pos.lerp(registry.shelter[i], 0.35) + dir * 2.5
	# Civilians flee cleanly outside the danger radius toward safety.
	var escape_dist := float(best_d.radius_m) + 12.0
	var flee_pt := center + dir * escape_dist
	return flee_pt.lerp(registry.shelter[i], 0.25)


func set_station_context(npc_id: String, station_action: String) -> void:
	var clean_id: String = npc_id.strip_edges()
	var clean_act: String = station_action.strip_edges().to_lower()
	if clean_id.is_empty():
		return
	if clean_act.is_empty():
		_station_context.erase(clean_id)
	else:
		_station_context[clean_id] = clean_act


func clear_station_context(npc_id: String = "") -> void:
	if npc_id.is_empty():
		_station_context.clear()
	else:
		_station_context.erase(npc_id.strip_edges())


func authoritative_position(i: int) -> Vector3:
	var local_h := fposmod(world_hours + registry.schedule_offset_h[i], 24.0)
	var base := _fast_schedule_position(i, local_h)
	if not _disturbances.is_empty() and i < _disturb_state.size() and _disturb_state[i] != DISTURB_NONE:
		return _disturbance_target_for(i, base)
	return base


func schedule_phase(i: int) -> int:
	return Schedule.phase_at(fposmod(world_hours + registry.schedule_offset_h[i], 24.0))


func is_resident_indoors(i: int) -> bool:
	var local_h := fposmod(world_hours + registry.schedule_offset_h[i], 24.0)
	return _fast_is_indoors(registry.role_kind[i], i, local_h)


func resident_building_state(i: int) -> String:
	var local_h := fposmod(world_hours + registry.schedule_offset_h[i], 24.0)
	return Schedule.building_state_at(registry.role_kind[i], i, local_h, _is_wet)


func resident_activity(i: int) -> String:
	var local_h := fposmod(world_hours + registry.schedule_offset_h[i], 24.0)
	var dist_s := DISTURB_NAMES[_disturb_state[i]] if (i < _disturb_state.size()) else ""
	return Schedule.living_activity_at(registry.role_kind[i], i, local_h, _is_wet, dist_s)


## Zero-allocation fast indoor test matching Schedule.is_indoors_at().
func _fast_is_indoors(rk: int, i: int, h: float) -> bool:
	if rk == Schedule.RoleKind.GUARD:
		if h >= Schedule.NIGHT_START_H or h < Schedule.DAWN_START_H:
			if i % 3 != 0:
				return false
			return not (h >= Schedule.NIGHT_START_H and h < Schedule.NIGHT_START_H + 0.5)
		return false
	if rk == Schedule.RoleKind.CHILD:
		return h >= 19.75 or h < 6.5
	if rk == Schedule.RoleKind.ELDER:
		return h >= 20.25 or h < 6.0
	if h >= Schedule.NIGHT_START_H or h < Schedule.DAWN_START_H:
		if rk == Schedule.RoleKind.TAVERN_PATRON:
			return false
		if (rk == Schedule.RoleKind.CIVILIAN or rk == Schedule.RoleKind.TRAVELER or rk == Schedule.RoleKind.MERCHANT) and (i % 11 == 0):
			return false
		if h >= Schedule.NIGHT_START_H and h < Schedule.NIGHT_START_H + 0.6:
			return false
		return true
	if h < Schedule.DAWN_START_H + 0.15 and rk != Schedule.RoleKind.ARTISAN:
		return true
	return false


## Zero-allocation fast position evaluator matching Schedule.living_position_at().
func _fast_schedule_position(i: int, h: float) -> Vector3:
	return _fast_schedule_position_arrays(
		i, registry.role_kind[i], h, _is_wet,
		registry.home, registry.work, registry.shelter, registry.tavern, false
	)


func _fast_schedule_position_arrays(
	i: int,
	rk: int,
	h: float,
	wet_flag: bool,
	homes: PackedVector3Array,
	works: PackedVector3Array,
	shelters: PackedVector3Array,
	taverns: PackedVector3Array,
	already_checked_outdoors: bool = false
) -> Vector3:
	var home_p := homes[i]
	if not already_checked_outdoors and _fast_is_indoors(rk, i, h):
		return home_p
	var swirl := float(i % 97) * 0.37
	if wet_flag and rk != Schedule.RoleKind.GUARD:
		var sa := swirl * 1.3
		return shelters[i] + Vector3(cos(sa), 0.0, sin(sa)) * 1.35
	var work_p := works[i]
	if h >= Schedule.DAWN_START_H and h < Schedule.DAYTIME_START_H:
		var t := (h - Schedule.DAWN_START_H) / (Schedule.DAYTIME_START_H - Schedule.DAWN_START_H)
		t = t * t * (3.0 - 2.0 * t)
		if rk == Schedule.RoleKind.GUARD:
			var ga := h * 1.4 + swirl
			return home_p.lerp(work_p + Vector3(cos(ga), 0.0, sin(ga)) * (Schedule.GUARD_PATROL_RADIUS_M * 0.6), t)
		return home_p.lerp(work_p, t)
	if h >= Schedule.DAYTIME_START_H and h < Schedule.DUSK_START_H:
		if rk == Schedule.RoleKind.GUARD:
			var pa := h * 2.4 + swirl
			return work_p + Vector3(cos(pa) * Schedule.GUARD_PATROL_RADIUS_M, 0.0, sin(pa) * (Schedule.GUARD_PATROL_RADIUS_M * 0.72))
		if rk == Schedule.RoleKind.CHILD:
			var ca := h * 4.2 + swirl
			return (home_p + work_p) * 0.5 + Vector3(cos(ca) * Schedule.CHILD_PLAY_RADIUS_M, 0.0, sin(ca * 2.0) * (Schedule.CHILD_PLAY_RADIUS_M * 0.55))
		if rk == Schedule.RoleKind.ELDER:
			var pe := (home_p + work_p) * 0.5
			if (i & 1) == 0:
				return pe + Vector3(cos(swirl), 0.0, sin(swirl)) * 3.2
			var ea := h * 0.8 + swirl
			return pe + Vector3(cos(ea), 0.0, sin(ea)) * Schedule.ELDER_STROLL_RADIUS_M
		if rk == Schedule.RoleKind.TRAVELER:
			var ping := 0.5 - 0.5 * cos((h - Schedule.DAYTIME_START_H) * 1.15 + swirl)
			return home_p.lerp(taverns[i], ping)
		if rk == Schedule.RoleKind.MERCHANT:
			var ma := h * 1.2 + swirl
			return work_p + Vector3(cos(ma), 0.0, sin(ma)) * 0.9
		var wa := h * 1.7 + swirl
		return work_p + Vector3(cos(wa), 0.0, sin(wa)) * Schedule.WORK_WANDER_M
	if h >= Schedule.DUSK_START_H and h < Schedule.NIGHT_START_H:
		if rk == Schedule.RoleKind.GUARD:
			var ea_g := h * 2.1 + swirl
			return work_p + Vector3(cos(ea_g) * Schedule.GUARD_PATROL_RADIUS_M, 0.0, sin(ea_g) * (Schedule.GUARD_PATROL_RADIUS_M * 0.72))
		var tav_p := taverns[i]
		if h >= Schedule.NIGHT_START_H - 0.5 and not ((rk == Schedule.RoleKind.TAVERN_PATRON) or ((rk == Schedule.RoleKind.CIVILIAN or rk == Schedule.RoleKind.TRAVELER or rk == Schedule.RoleKind.MERCHANT) and (i % 11 == 0))):
			var rt := clampf((h - (Schedule.NIGHT_START_H - 0.5)) / 0.5, 0.0, 1.0)
			rt = rt * rt * (3.0 - 2.0 * rt)
			return tav_p.lerp(home_p, rt)
		if h < Schedule.PHASE_START_H[Schedule.Phase.LEISURE]:
			var st := clampf((h - Schedule.DUSK_START_H) / (Schedule.PHASE_START_H[Schedule.Phase.LEISURE] - Schedule.DUSK_START_H), 0.0, 1.0)
			st = st * st * (3.0 - 2.0 * st)
			return work_p.lerp(tav_p, st)
		var lb := h * 0.9 + swirl
		return tav_p + Vector3(cos(lb), 0.0, sin(lb)) * Schedule.LEISURE_WANDER_M
	# NIGHT
	if rk == Schedule.RoleKind.GUARD and i % 3 != 0:
		var na := h * 1.85 + swirl
		return work_p + Vector3(cos(na) * Schedule.GUARD_PATROL_RADIUS_M, 0.0, sin(na) * (Schedule.GUARD_PATROL_RADIUS_M * 0.72))
	if rk == Schedule.RoleKind.TAVERN_PATRON or ((rk == Schedule.RoleKind.CIVILIAN or rk == Schedule.RoleKind.TRAVELER or rk == Schedule.RoleKind.MERCHANT) and (i % 11 == 0)):
		var ta := h * 0.65 + swirl
		return taverns[i] + Vector3(cos(ta), 0.0, sin(ta)) * 2.8
	return home_p


func step(delta: float, player_pos: Vector3, wind: Vector3 = Vector3.ZERO) -> void:
	if not is_ready():
		return
	var dt := clampf(delta, 0.0, 0.25)
	_sim_clock_s += dt
	world_hours += dt * hours_per_second
	_player = player_pos
	if _prune_disturbances():
		_evaluate_disturbances()
		_dirty = true
	_classify_accum += dt
	if _dirty or _classify_accum >= CLASSIFY_INTERVAL_S:
		_classify_accum = 0.0
		classify(player_pos)
	_medium_accum += dt
	var medium_due := _medium_accum >= MEDIUM_STEP_S
	var medium_dt := _medium_accum
	if medium_due:
		_medium_accum = 0.0
	for i: int in _sim_nodes:
		if _sim[i] == Tier.Sim.FULL:
			_steer(i, dt)
		elif medium_due:
			_steer(i, medium_dt)
		else:
			continue
		_present(i, dt if _sim[i] == Tier.Sim.FULL else medium_dt, wind)


## Re-tiers every resident. Called on a fixed cadence and on any focus,
## quality or restore change; deterministic for equal inputs.
## Optimized for RTX 4060 CPU budget (< 1.5 ms for 1,000 residents).
func classify(player_pos: Vector3) -> void:
	_player = player_pos
	_dirty = false
	var n := registry.count
	_hero_buf.clear()
	_reduced_buf.clear()
	_far_buf.clear()
	if _vis_dist.size() != n:
		_vis_dist.resize(n)
	if _in_frustum.size() != n:
		_in_frustum.resize(n)
		_in_frustum.fill(1)
	if _at.size() != n:
		_at.resize(n)
	if _next_sim.size() != n:
		_next_sim.resize(n)
	if _next_vis.size() != n:
		_next_vis.resize(n)
	if _indoors.size() != n:
		_indoors.resize(n)
	if _disturb_state.size() != n:
		_disturb_state.resize(n)
		_disturb_state.fill(DISTURB_NONE)
	var has_cam := false
	var cam_origin := player_pos
	var cam_fwd_x := 0.0
	var cam_fwd_z := 0.0
	var cam_cos := Tier.FRUSTUM_COS_HALF_FOV_DEFAULT
	var cam_cos_sq := cam_cos * cam_cos
	var cam_cos_pos := cam_cos >= 0.0
	if _cam_override_active:
		has_cam = true
		cam_origin = _cam_pos
		cam_fwd_x = _cam_forward.x
		cam_fwd_z = _cam_forward.z
		cam_cos = _cam_cos_half_fov
		cam_cos_sq = cam_cos * cam_cos
		cam_cos_pos = cam_cos >= 0.0
	elif is_inside_tree():
		var vp := get_viewport()
		if vp != null:
			var cam := vp.get_camera_3d()
			if cam != null and is_instance_valid(cam) and cam.global_position.distance_squared_to(player_pos) <= MAX_AUTO_CAMERA_OFFSET_SQ:
				var fwd := -cam.global_transform.basis.z
				var flat_len_sq := fwd.x * fwd.x + fwd.z * fwd.z
				if flat_len_sq > 1e-6:
					var inv_len := 1.0 / sqrt(flat_len_sq)
					has_cam = true
					cam_origin = cam.global_position
					cam_fwd_x = fwd.x * inv_len
					cam_fwd_z = fwd.z * inv_len
					var aspect := 16.0 / 9.0
					var vr := vp.get_visible_rect().size
					if vr.y > 1.0:
						aspect = clampf(vr.x / vr.y, 1.0, 2.5)
					var half_v := deg_to_rad(clampf(cam.fov * 0.5, 15.0, 75.0))
					var half_h := maxf(atan(tan(half_v) * aspect) + deg_to_rad(10.0), deg_to_rad(68.0))
					cam_cos = cos(minf(half_h, deg_to_rad(85.0)))
					cam_cos_sq = cam_cos * cam_cos
					cam_cos_pos = cam_cos >= 0.0
	var px := player_pos.x
	var py := player_pos.y
	var pz := player_pos.z
	var cam_ox := cam_origin.x
	var cam_oy := cam_origin.y
	var cam_oz := cam_origin.z
	var cam_diff_origin := has_cam and (absf(cam_ox - px) + absf(cam_oy - py) + absf(cam_oz - pz) > 1e-3)
	var has_focus := not _focus.is_empty()
	var has_disturb := not _disturbances.is_empty()
	if has_disturb:
		_evaluate_disturbances()
	var custom_sched := _uses_custom_schedule_override()
	# Enter at the limit, leave past limit + margin (see npc_tier_policy).
	var full_m := Tier.SIM_FULL_M
	var medium_m := Tier.SIM_MEDIUM_M
	var full_out := full_m + Tier.margin(full_m)
	var medium_out := medium_m + Tier.margin(medium_m)
	var hero_m := float(_profile.hero_m)
	var reduced_m := float(_profile.reduced_m)
	var impostor_m := float(_profile.impostor_m)
	var hero_out := hero_m + Tier.margin(hero_m)
	var reduced_out := reduced_m + Tier.margin(reduced_m)
	var impostor_out := impostor_m + Tier.margin(impostor_m)
	var full_m_sq := full_m * full_m
	var full_out_sq := full_out * full_out
	var medium_m_sq := medium_m * medium_m
	var medium_out_sq := medium_out * medium_out
	var hero_m_sq := hero_m * hero_m
	var hero_out_sq := hero_out * hero_out
	var reduced_m_sq := reduced_m * reduced_m
	var reduced_out_sq := reduced_out * reduced_out
	var impostor_m_sq := impostor_m * impostor_m
	var impostor_out_sq := impostor_out * impostor_out
	var max_active_sq := maxf(medium_out_sq, impostor_out_sq)
	var hours := fposmod(world_hours, 24.0)
	var offsets := registry.schedule_offset_h
	var rk_arr := registry.role_kind
	var ids_arr := registry.ids
	var homes := registry.home
	var works := registry.work
	var shelters := registry.shelter
	var taverns := registry.tavern
	var wet_flag := _is_wet
	const DAWN_H := Schedule.DAWN_START_H
	const DAY_H := Schedule.DAYTIME_START_H
	const DUSK_H := Schedule.DUSK_START_H
	const NIGHT_H := Schedule.NIGHT_START_H
	const GUARD_R := Schedule.GUARD_PATROL_RADIUS_M
	const CHILD_R := Schedule.CHILD_PLAY_RADIUS_M
	const ELDER_R := Schedule.ELDER_STROLL_RADIUS_M
	const WORK_R := Schedule.WORK_WANDER_M
	const RK_GUARD := Schedule.RoleKind.GUARD
	const RK_CHILD := Schedule.RoleKind.CHILD
	const RK_ELDER := Schedule.RoleKind.ELDER
	const RK_TRAVELER := Schedule.RoleKind.TRAVELER
	const RK_MERCHANT := Schedule.RoleKind.MERCHANT
	for i: int in n:
		var sim := _sim[i]
		var local_h := hours + offsets[i]
		if local_h < 0.0:
			local_h += 24.0
		elif local_h >= 24.0:
			local_h -= 24.0
		var rk := rk_arr[i]
		var in_day_window := local_h >= DAY_H and local_h < DUSK_H
		var indoors := false
		if not custom_sched and not in_day_window:
			indoors = _fast_is_indoors(rk, i, local_h)
		var d_st := _disturb_state[i] if has_disturb else DISTURB_NONE
		if d_st != DISTURB_NONE:
			indoors = false
		_indoors[i] = 1 if indoors else 0
		var focused := has_focus and _focus.has(ids_arr[i])
		if indoors and not focused:
			_at[i] = homes[i]
			_next_sim[i] = Tier.Sim.ABSTRACT
			continue
		var at: Vector3
		if sim != Tier.Sim.ABSTRACT:
			at = _pos[i]
		elif custom_sched:
			at = authoritative_position(i)
		elif in_day_window and not wet_flag:
			var swirl := float(i % 97) * 0.37
			var work_p := works[i]
			if rk == RK_GUARD:
				var pa := local_h * 2.4 + swirl
				at = Vector3(work_p.x + cos(pa) * GUARD_R, work_p.y, work_p.z + sin(pa) * (GUARD_R * 0.72))
			elif rk == RK_CHILD:
				var ca := local_h * 4.2 + swirl
				var hp := homes[i]
				at = Vector3((hp.x + work_p.x) * 0.5 + cos(ca) * CHILD_R, (hp.y + work_p.y) * 0.5, (hp.z + work_p.z) * 0.5 + sin(ca * 2.0) * (CHILD_R * 0.55))
			elif rk == RK_ELDER:
				var hp := homes[i]
				var px_e := (hp.x + work_p.x) * 0.5
				var py_e := (hp.y + work_p.y) * 0.5
				var pz_e := (hp.z + work_p.z) * 0.5
				if (i & 1) == 0:
					at = Vector3(px_e + cos(swirl) * 3.2, py_e, pz_e + sin(swirl) * 3.2)
				else:
					var ea := local_h * 0.8 + swirl
					at = Vector3(px_e + cos(ea) * ELDER_R, py_e, pz_e + sin(ea) * ELDER_R)
			elif rk == RK_TRAVELER:
				var ping := 0.5 - 0.5 * cos((local_h - DAY_H) * 1.15 + swirl)
				at = homes[i].lerp(taverns[i], ping)
			elif rk == RK_MERCHANT:
				var ma := local_h * 1.2 + swirl
				at = Vector3(work_p.x + cos(ma) * 0.9, work_p.y, work_p.z + sin(ma) * 0.9)
			else:
				var wa := local_h * 1.7 + swirl
				at = Vector3(work_p.x + cos(wa) * WORK_R, work_p.y, work_p.z + sin(wa) * WORK_R)
			if d_st != DISTURB_NONE:
				at = _disturbance_target_for(i, at)
		else:
			at = _fast_schedule_position_arrays(i, rk, local_h, wet_flag, homes, works, shelters, taverns, true)
			if d_st != DISTURB_NONE:
				at = _disturbance_target_for(i, at)
		_at[i] = at
		var dx := at.x - px
		var dy := at.y - py
		var dz := at.z - pz
		var d_sq := dx * dx + dy * dy + dz * dz
		var vd_sq := d_sq
		if cam_diff_origin:
			var cdx := at.x - cam_ox
			var cdy := at.y - cam_oy
			var cdz := at.z - cam_oz
			vd_sq = cdx * cdx + cdy * cdy + cdz * cdz
		if not focused and d_sq > max_active_sq and vd_sq > max_active_sq:
			_vis_dist[i] = 1.0e6
			_in_frustum[i] = 0
			_next_sim[i] = Tier.Sim.ABSTRACT
			continue
		var next := Tier.Sim.ABSTRACT
		if focused or d_sq <= (full_out_sq if sim == Tier.Sim.FULL else full_m_sq):
			next = Tier.Sim.FULL
		elif d_sq <= (medium_out_sq if sim <= Tier.Sim.MEDIUM else medium_m_sq):
			next = Tier.Sim.MEDIUM
		_next_sim[i] = next
		var in_view := true
		if has_cam:
			var vx := at.x - cam_ox
			var vz := at.z - cam_oz
			var flat_sq := vx * vx + vz * vz
			if flat_sq > 0.25:
				var dot := vx * cam_fwd_x + vz * cam_fwd_z
				if cam_cos_pos:
					in_view = dot >= 0.0 and dot * dot >= flat_sq * cam_cos_sq
				else:
					in_view = dot >= 0.0 or dot * dot <= flat_sq * cam_cos_sq
		_in_frustum[i] = 1 if in_view else 0
		var vis := _vis[i]
		if focused or vd_sq <= (hero_out_sq if vis == Tier.Vis.HERO_7SLOT else hero_m_sq):
			_vis_dist[i] = sqrt(vd_sq)
			if next == Tier.Sim.ABSTRACT:
				_far_buf.append(i)
			else:
				_hero_buf.append(i)
		elif vd_sq <= (reduced_out_sq if vis <= Tier.Vis.REDUCED_OUTFIT else reduced_m_sq):
			_vis_dist[i] = sqrt(vd_sq)
			if next == Tier.Sim.ABSTRACT:
				_far_buf.append(i)
			else:
				_reduced_buf.append(i)
		elif vd_sq <= (impostor_out_sq if vis <= Tier.Vis.IMPOSTOR_BATCH else impostor_m_sq):
			_vis_dist[i] = sqrt(vd_sq)
			_far_buf.append(i)
	_next_vis.fill(Tier.Vis.CULLED)
	_reduced_buf.append_array(_allot(_hero_buf, Tier.Vis.HERO_7SLOT, int(_profile.hero_cap), hero_m, _next_vis))
	_far_buf.append_array(_allot(_reduced_buf, Tier.Vis.REDUCED_OUTFIT, int(_profile.reduced_cap), reduced_m, _next_vis))
	# Enforce minimum in-frustum impostor distance floor: never render crude impostors
	# inside foreground <= impostor_min_front_m (14m at High) ahead of the camera.
	var min_front_m := float(_profile.get("impostor_min_front_m", Tier.MIN_IMPOSTOR_FRONT_DISTANCE_M))
	var enter_front_m := min_front_m + 1.0
	var far_write := 0
	for fk: int in _far_buf.size():
		var fi := _far_buf[fk]
		if _in_frustum[fi] == 1:
			var f_floor := min_front_m if _vis[fi] == Tier.Vis.IMPOSTOR_BATCH else enter_front_m
			if _vis_dist[fi] <= f_floor:
				continue
		_far_buf[far_write] = fi
		far_write += 1
	_far_buf.resize(far_write)
	_allot(_far_buf, Tier.Vis.IMPOSTOR_BATCH, int(_profile.impostor_cap), impostor_m, _next_vis)
	for i: int in n:
		if _next_sim[i] != _sim[i]:
			_apply_sim(i, _next_sim[i])
		if _next_vis[i] != _vis[i]:
			_apply_vis(i, _next_vis[i])
	_publish_impostors()


## Grants `tier` to the best `cap` candidates and returns the rest. Ranking
## only matters when the tier is over budget, so smaller sets skip the sort.
func _allot(candidates: Array[int], tier: int, cap: int, limit: float, out: PackedByteArray) -> Array[int]:
	var count := candidates.size()
	if count <= cap:
		for i: int in candidates:
			out[i] = tier
		return []
	# Native sort on packed keys: rank in 1/1024 m steps, ties by index.
	var keyed := PackedInt64Array()
	keyed.resize(count)
	var band_margin := Tier.margin(limit)
	var has_focus := not _focus.is_empty()
	var dists := _vis_dist
	var frust := _in_frustum
	var vis_arr := _vis
	var ids := registry.ids
	for k: int in count:
		var i := candidates[k]
		var d := dists[i]
		var rank: float
		if has_focus and _focus.has(ids[i]):
			rank = -1.0e6 + d
		else:
			var penalty := 0.0 if frust[i] == 1 else Tier.FRUSTUM_BEHIND_PENALTY_M
			if vis_arr[i] <= tier:
				rank = d + penalty - band_margin
			else:
				rank = d + penalty
		keyed[k] = (int((rank + 2.0e6) * 1024.0) << 16) | i
	keyed.sort()
	var spill: Array[int] = []
	for k: int in count:
		var i := keyed[k] & 0xFFFF
		if k < cap:
			out[i] = tier
		else:
			spill.append(i)
	return spill


func _apply_sim(i: int, tier: int) -> void:
	var previous := _sim[i]
	if previous == tier:
		return
	sim_transitions += 1
	_sim[i] = tier
	if previous == Tier.Sim.ABSTRACT:
		_pos[i] = authoritative_position(i)
	var node: Node3D = _sim_nodes.get(i)
	if tier == Tier.Sim.ABSTRACT:
		if node != null:
			_sim_nodes.erase(i)
			node.free()
		return
	if node == null:
		node = Node3D.new()
		node.name = "NpcSim_" + registry.ids[i]
		node.set_meta("npc_population_id", registry.ids[i])
		node.position = _pos[i]
		_sim_root.add_child(node)
		_sim_nodes[i] = node
	var sockets := node.get_node_or_null("InteractSocket")
	if tier == Tier.Sim.FULL and sockets == null:
		for socket: Array in [["InteractSocket", Vector3(0, 1.0, 0.45)], ["LookAtSocket", Vector3(0, 1.6, 0)]]:
			var marker := Marker3D.new()
			marker.name = socket[0]
			marker.position = socket[1]
			node.add_child(marker)
	elif tier != Tier.Sim.FULL and sockets != null:
		for child: Node in node.get_children():
			child.free()
	node.set_meta("sim_tier", tier)
	tier_changed.emit(registry.ids[i], tier, _vis[i])


func _apply_vis(i: int, tier: int) -> void:
	var previous := _vis[i]
	if previous == tier:
		return
	vis_transitions += 1
	_vis[i] = tier
	var id := registry.ids[i]
	if tier <= Tier.Vis.REDUCED_OUTFIT:
		var slots := OutfitLOD.presentation_slots(tier == Tier.Vis.HERO_7SLOT)
		var handle: Dictionary = _pool.get_handle(id)
		if handle.is_empty():
			handle = _pool.acquire(_resident(i), slots)
		else:
			handle = _pool.dress(id, slots)
		var root: Node3D = handle.root
		root.position = _pos[i]
		root.rotation = Vector3(0.0, _yaw[i], 0.0)
		root.set_meta("vis_tier", tier)
		_apply_demographic_presentation(i, handle)
		handle.anim_accum = OutfitLOD.REDUCED_ANIM_STEP_S
	elif previous <= Tier.Vis.REDUCED_OUTFIT:
		_active_action_by_id.erase(id)
		_v7_crowd_blink_stage.erase(id)
		_v7_hood_state_by_id.erase(id)
		var old_handle: Dictionary = _pool.get_handle(id)
		if not old_handle.is_empty():
			_detach_v7_crowd_head(old_handle)
		_pool.release(id)
	tier_changed.emit(id, _sim[i], tier)


func _steer(i: int, dt: float) -> void:
	var target := authoritative_position(i)
	var here := _pos[i]
	var gap := here.distance_to(target)
	var speed_mul := 1.0
	var d_st := _disturb_state[i] if i < _disturb_state.size() else DISTURB_NONE
	if d_st == DISTURB_CIVILIAN_FLEE:
		speed_mul = 1.75
	elif d_st == DISTURB_GUARD_CONVERGE:
		speed_mul = 1.65
	elif _is_wet and registry.role_kind[i] != Schedule.RoleKind.GUARD and gap > 2.8:
		speed_mul = 1.55
	elif registry.role_kind[i] == Schedule.RoleKind.CHILD:
		speed_mul = 1.35
	elif registry.role_kind[i] == Schedule.RoleKind.ELDER:
		speed_mul = 0.65
	var next := target if (d_st == DISTURB_NONE and gap > SNAP_DISTANCE_M) else here.move_toward(target, STEER_SPEED_MPS * speed_mul * dt)
	var travel := next - here
	if Vector2(travel.x, travel.z).length_squared() > 1e-8:
		_yaw[i] = atan2(travel.x, travel.z)
	if _sim[i] == Tier.Sim.FULL and d_st == DISTURB_NONE:
		var to_player := _player - next
		var flat := Vector2(to_player.x, to_player.z).length()
		if flat < FACE_PLAYER_M and flat > 0.2:
			_yaw[i] = atan2(to_player.x, to_player.z)
	_pos[i] = next
	var node: Node3D = _sim_nodes[i]
	node.position = next
	node.rotation.y = _yaw[i]


func _present(i: int, dt: float, wind: Vector3) -> void:
	if _vis[i] > Tier.Vis.REDUCED_OUTFIT:
		return
	var handle: Dictionary = _pool.get_handle(registry.ids[i])
	if handle.is_empty():
		return
	var root: Node3D = handle.root
	root.position = _pos[i]
	root.rotation = Vector3(0.0, _yaw[i], 0.0)
	var step_dt := dt
	if _vis[i] == Tier.Vis.REDUCED_OUTFIT:
		handle.anim_accum += dt
		if handle.anim_accum < OutfitLOD.REDUCED_ANIM_STEP_S:
			return
		step_dt = minf(handle.anim_accum, 0.25)
		handle.anim_accum = 0.0
	var phase: int = schedule_phase(i)
	var npc_id: String = registry.ids[i]
	var profession: String = registry.occupation_of(i)
	var focus_reason: String = str(_focus.get(npc_id, ""))
	var near_player: bool = (_pos[i].distance_to(_player) <= FACE_PLAYER_M)
	var local_h: float = fposmod(world_hours + registry.schedule_offset_h[i], 24.0)
	var d_st: int = _disturb_state[i] if i < _disturb_state.size() else DISTURB_NONE
	var disturb_str: String = DISTURB_NAMES[d_st]
	var act_hint: String = Schedule.living_activity_at(registry.role_kind[i], i, local_h, _is_wet, disturb_str)
	if _is_wet and d_st == DISTURB_NONE and registry.role_kind[i] != Schedule.RoleKind.GUARD and _pos[i].distance_squared_to(registry.shelter[i]) > 7.84:
		# Hasten gait while running to cover in rain before tucking under awning/porch.
		phase = Schedule.Phase.COMMUTE_HOME
	var choreo: Dictionary = Schedule.resolve_scheduled_action(
		phase, profession, i, local_h, _weather_id, near_player, focus_reason,
		registry.age_cohort_of(i), disturb_str, act_hint
	)
	if _station_context.has(npc_id) and focus_reason.is_empty() and d_st == DISTURB_NONE:
		var st_act: String = str(_station_context[npc_id]).strip_edges().to_lower()
		if not st_act.is_empty():
			choreo["action"] = st_act
			choreo["upper_action"] = ""
			choreo["upper_weight"] = 0.0
	var action: String = str(choreo.get("action", "walk" if Schedule.is_moving(phase) else "idle"))
	var upper_action: String = str(choreo.get("upper_action", ""))
	var upper_weight: float = float(choreo.get("upper_weight", 0.0))
	if not _station_context.has(npc_id) and focus_reason.is_empty() and d_st == DISTURB_NONE:
		if UNANCHORED_STREET_ACTION_REMAPS.has(action):
			action = str(UNANCHORED_STREET_ACTION_REMAPS[action])
	var expression: String = str(choreo.get("expression", ""))
	var blend_s: float = float(choreo.get("blend_s", -1.0))
	_active_action_by_id[npc_id] = action if upper_action.is_empty() else "%s+%s" % [action, upper_action]
	root.set_meta("gait", str(choreo.get("gait", "idle")))
	root.set_meta("activity", str(choreo.get("activity", act_hint)))
	root.set_meta("day_period", str(choreo.get("day_period", Schedule.day_period_name(local_h))))
	root.set_meta("building_state", Schedule.building_state_at(registry.role_kind[i], i, local_h, _is_wet))
	root.set_meta("carrying_lantern", bool(choreo.get("carrying_lantern", false)))
	root.set_meta("disturbance_state", disturb_str)
	var hood_drawn: bool = bool(choreo.get("cloak_hood_drawn", false)) and registry.has_rain_cloak[i] == 1
	root.set_meta("cloak_hood_drawn", hood_drawn)
	_pool.step(npc_id, step_dt, action, wind, upper_action, upper_weight, expression, blend_s)
	var rig_live: AvatarRig = handle.get("rig", null) as AvatarRig
	if rig_live != null and is_instance_valid(rig_live):
		if bool(_v7_hood_state_by_id.get(npc_id, false)) != hood_drawn:
			_v7_hood_state_by_id[npc_id] = hood_drawn
			var base_tier: String = str(root.get_meta("hair_coexistence_tier", "OPEN_CROWN"))
			if hood_drawn and base_tier != "FULL_HELM":
				rig_live.apply_hair_coexistence("hair.under_hood", "rain_cloak_hood", ["scalp_crown", "scalp_sides"])
			else:
				var restore_var: String = str(FitterV7.V7_HAIR_VARIANT_BY_TIER.get(base_tier, "hair.default"))
				var restore_hw: String = str(registry.loadout_of(i).get("headwear_hat", ""))
				var restore_hidden: Array = ["scalp_crown", "scalp_sides"] if base_tier in ["HOOD_COWL", "FULL_HELM"] else (["scalp_crown"] if base_tier == "BRIMMED_HAT" else [])
				rig_live.apply_hair_coexistence(restore_var, restore_hw, restore_hidden)
		if _appearance != null and registry.posture_stoop_deg[i] > 0.01:
			_appearance.apply_demographic_posture(rig_live, registry.posture_stoop_deg[i], true)
		if _vis[i] == Tier.Vis.HERO_7SLOT:
			var blink_cycle: float = fposmod(float(handle.get("expr_clock", 0.0)) + float(i % 19) * 0.37, 4.2)
			var b_stage: int = 0
			if blink_cycle > 3.92 and blink_cycle < 4.10:
				var bt: float = 1.0 - absf((blink_cycle - 4.01) / 0.09)
				b_stage = clampi(int(round(bt * 3.0)), 0, 3)
			if int(_v7_crowd_blink_stage.get(npc_id, -1)) != b_stage:
				_v7_crowd_blink_stage[npc_id] = b_stage
				var b_sample: Dictionary = FacialChannelsScript.sample_option3_expression(
					str(handle.get("active_expression", "neutral")), 0.0, float(b_stage) / 3.0
				)
				if rig_live.skeleton != null:
					FacialChannelsScript.apply_option3_expression_to_skeleton(rig_live.skeleton, b_sample)
				root.set_meta("v7_blink_stage", b_stage)
				root.set_meta("v7_blink_mode", str(b_sample.get("blink_mode", "open")))


func _publish_impostors() -> void:
	var n := registry.count
	var k := 0
	if _impostor_index.size() < n:
		_impostor_index.resize(n)
	if _impostor_pos.size() != n:
		_impostor_pos.resize(n)
		_impostor_yaw.resize(n)
		_impostor_height.resize(n)
		_impostor_dye.resize(n)
		_impostor_tint.resize(n)
	var use_at := _at.size() == n
	for i: int in n:
		if _vis[i] != Tier.Vis.IMPOSTOR_BATCH:
			continue
		var r := registry.race_index[i]
		_impostor_index[k] = i
		_impostor_pos[k] = _at[i] if use_at else _pos[i]
		_impostor_yaw[k] = _yaw[i]
		_impostor_height[k] = _race_stature[r] * float(registry.height_permille[i]) * 0.001
		_impostor_dye[k] = registry.primary_color[i]
		_impostor_tint[k] = _race_tint[r]
		k += 1
	_impostor_index.resize(k)
	_impostors.publish(k, _impostor_pos, _impostor_yaw, _impostor_height, _impostor_dye, _impostor_tint)


func _travel_yaw(i: int) -> float:
	var span := registry.work[i] - registry.home[i]
	var phase := schedule_phase(i)
	if phase == Schedule.Phase.COMMUTE_HOME:
		span = -span
	return atan2(span.x, span.z) if Vector2(span.x, span.z).length_squared() > 1e-6 else 0.0


func _resident(i: int) -> Dictionary:
	var id := registry.ids[i]
	var appearance := _appearance_of(i)
	return {
		"npc_id": id,
		"race_id": registry.race_of(i),
		"loadout": registry.loadout_of(i),
		"height_permille": registry.height_permille[i],
		"dye": registry.dye_of(i),
		"sex": appearance.get("sex", registry.sex_of(i)),
		"age_cohort": appearance.get("age_cohort", registry.age_cohort_of(i)),
		"head_scale_mul": appearance.get("head_scale_mul", registry.head_scale_of(i)),
		"posture_stoop_deg": appearance.get("posture_stoop_deg", registry.posture_stoop_of(i)),
		"face_preset_id": appearance.get("face_preset_id", ""),
		"hairstyle_id": appearance.get("hairstyle_id", ""),
		"beard_id": appearance.get("beard_id", ""),
		"eyebrow_id": appearance.get("eyebrow_id", ""),
		"eye_shape_id": appearance.get("eye_shape_id", ""),
		"nose_style_id": appearance.get("nose_style_id", ""),
		"mouth_style_id": appearance.get("mouth_style_id", ""),
		"lip_palette_id": appearance.get("lip_palette_id", ""),
		"skin_palette_id": appearance.get("skin_palette_id", ""),
		"hair_palette_id": appearance.get("hair_palette_id", ""),
		"iris_palette_id": appearance.get("iris_palette_id", ""),
		"profession_id": appearance.get("profession_id", ""),
		"stat_profile_id": appearance.get("stat_profile_id", ""),
		"hostile_variant_id": appearance.get("hostile_variant_id", ""),
		"palette_overrides": appearance.get("palette_overrides", {}),
	}


func _apply_demographic_presentation(i: int, handle: Dictionary) -> void:
	var appearance := _appearance_of(i)
	var rig: AvatarRig = handle.get("rig", null) as AvatarRig
	var v7_head_ok := false
	var hair_tier := "OPEN_CROWN"
	if rig != null and is_instance_valid(rig) and _appearance != null:
		_appearance.apply_demographic_rig_scale(rig, appearance, true)
		var body_node: Node3D = handle.get("body", null) as Node3D
		if body_node != null and is_instance_valid(body_node):
			body_node.set_meta("v7_style_id", V7_STYLE_ID)
			body_node.set_meta("canonical_v7", true)
			for child in body_node.get_children():
				if child is BoneAttachment3D and (child as BoneAttachment3D).bone_name == "head":
					(child as BoneAttachment3D).visible = false
		var h_res: Dictionary = _appearance.mount_v7_option3_head_on_rig(rig, appearance, 0, "neutral")
		v7_head_ok = bool(h_res.get("ok", false))
		var loadout: Dictionary = registry.loadout_of(i)
		var hw_id: String = str(loadout.get("headwear_hat", ""))
		if not hw_id.is_empty():
			hair_tier = FitterV7.classify_v7_hair_coexistence_tier(hw_id, {"host_slot": "headwear_hat"})
			var h_var: String = str(FitterV7.V7_HAIR_VARIANT_BY_TIER.get(hair_tier, "hair.default"))
			var hidden_regs: Array = ["scalp_crown", "scalp_sides"] if hair_tier in ["HOOD_COWL", "FULL_HELM"] else (["scalp_crown"] if hair_tier == "BRIMMED_HAT" else [])
			rig.apply_hair_coexistence(h_var, hw_id, hidden_regs)
		else:
			rig.apply_hair_coexistence("hair.default", "", [])
		_v7_hood_state_by_id[registry.ids[i]] = false
	var root: Node3D = handle.get("root", null) as Node3D
	if root != null and is_instance_valid(root):
		root.set_meta("v7_style_id", V7_STYLE_ID)
		root.set_meta("face_style", V7_FACE_STYLE)
		root.set_meta("canonical_v7", true)
		root.set_meta("legacy_fallback_active", false)
		root.set_meta("v7_option3_head", v7_head_ok)
		root.set_meta("v7_option_b_blink", true)
		root.set_meta("v7_sub_chin_ao", true)
		root.set_meta("hair_coexistence_tier", hair_tier)
		root.set_meta("option3_presets", (appearance.get("option3_presets", {}) as Dictionary).duplicate(true))
		root.set_meta("sex", str(appearance.get("sex", "")))
		root.set_meta("age_cohort", str(appearance.get("age_cohort", "")))
		root.set_meta("face_preset_id", str(appearance.get("face_preset_id", "")))
		root.set_meta("hairstyle_id", str(appearance.get("hairstyle_id", "")))
		root.set_meta("beard_id", str(appearance.get("beard_id", "")))
		root.set_meta("eyebrow_id", str(appearance.get("eyebrow_id", "")))
		root.set_meta("eye_shape_id", str(appearance.get("eye_shape_id", "")))
		root.set_meta("nose_style_id", str(appearance.get("nose_style_id", "")))
		root.set_meta("mouth_style_id", str(appearance.get("mouth_style_id", "")))
		root.set_meta("lip_palette_id", str(appearance.get("lip_palette_id", "")))
		root.set_meta("skin_palette_id", str(appearance.get("skin_palette_id", "")))
		root.set_meta("hair_palette_id", str(appearance.get("hair_palette_id", "")))
		root.set_meta("iris_palette_id", str(appearance.get("iris_palette_id", "")))
		root.set_meta("head_scale_mul", float(appearance.get("head_scale_mul", 1.0)))
		root.set_meta("posture_stoop_deg", float(appearance.get("posture_stoop_deg", 0.0)))
		root.set_meta("profession_id", str(appearance.get("profession_id", "")))
		root.set_meta("stat_profile_id", str(appearance.get("stat_profile_id", "")))
		root.set_meta("hostile_variant_id", str(appearance.get("hostile_variant_id", "")))
		root.set_meta("v7_glove_id", registry.glove_of(i))
		root.set_meta("outfit_signature", registry.outfit_signature_of(i))
		root.set_meta("has_rain_cloak", registry.has_rain_cloak[i] == 1)


func _detach_v7_crowd_head(handle: Dictionary) -> void:
	var rig: AvatarRig = handle.get("rig", null) as AvatarRig
	if rig != null and is_instance_valid(rig):
		for slot_s: String in ["face", "hair", "beard", "brow", "ears", "eye_patch", "nose_patch", "mouth_patch", "mark_patch", "face_accessory", "species_crest"]:
			rig.detach_modular_part(slot_s, true)
		rig.apply_hair_coexistence("hair.default", "", [])
	var body_node: Node3D = handle.get("body", null) as Node3D
	if body_node != null and is_instance_valid(body_node):
		for child in body_node.get_children():
			if child is BoneAttachment3D and (child as BoneAttachment3D).bone_name == "head":
				(child as BoneAttachment3D).visible = true


func _upgrade_impostors_to_v7_silhouette() -> void:
	if _impostors == null or not is_instance_valid(_impostors):
		return
	var mm: MultiMesh = _impostors.get("multimesh") as MultiMesh
	if mm == null:
		return
	var existing_mat: Material = null
	if mm.mesh != null and mm.mesh.get_surface_count() > 0:
		existing_mat = mm.mesh.surface_get_material(0)
	var v7_mesh: ArrayMesh = _build_v7_impostor_silhouette_mesh(existing_mat)
	mm.mesh = v7_mesh
	_impostors.set_meta("v7_style_id", V7_STYLE_ID)
	_impostors.set_meta("canonical_v7_impostor", true)
	_v7_impostor_mesh_upgraded = true


## Proportional V7 Teardown multi-voxel silhouette delegated cleanly to
## NpcImpostorBatch (SSOT: 1 MultiMeshInstance3D, 1 draw call, distinct
## boots/legs/belt/torso/skin/hair shading zones).
static func _build_v7_impostor_silhouette_mesh(existing_mat: Material = null) -> ArrayMesh:
	return Impostors.build_v7_silhouette_mesh(existing_mat)


## Face, hair, demographics and palette choices come from the canonical
## appearance contract (NpcAppearancePresenter) with all 12+ demographic and
## Option-3 facial channels forwarded losslessly when a rig is needed.
func _appearance_of(i: int) -> Dictionary:
	var id := registry.ids[i]
	if _appearance_cache.has(id):
		return _appearance_cache[id]
	if _appearance == null:
		_appearance = NpcAppearancePresenter.new()
		_appearance.configure(registry.world_seed)
	var identity := _appearance.resolve_npc_identity({
		"id": id,
		"culture_id": registry.culture_of(i),
		"role": registry.occupation_of(i),
		"race_id": registry.race_of(i),
		"pin_race": true,
		"settlement_archetype": registry.settlement_archetype,
		"sex": registry.sex_of(i),
		"age_cohort": registry.age_cohort_of(i),
		"height_permille": registry.height_permille[i],
		"face_preset_id": registry.face_preset_id[i],
		"hairstyle_id": registry.hairstyle_of(i),
		"hair_palette_id": registry.hair_palette_of(i),
		"beard_id": registry.beard_of(i),
		"eyebrow_id": registry.eyebrow_of(i),
		"eye_shape_id": registry.eye_shape_of(i),
		"nose_style_id": registry.nose_style_of(i),
		"mouth_style_id": registry.mouth_style_of(i),
		"lip_palette_id": registry.lip_palette_of(i),
		"iris_palette_id": registry.iris_palette_id[i],
		"skin_palette_id": registry.skin_palette_id[i],
		"profession_id": registry.profession_slot_of(i),
		"stat_profile_id": registry.stat_profile_slot_of(i),
		"hostile_variant_id": registry.hostile_variant_slot_of(i),
	}, registry.world_seed, 0)
	var overrides: Dictionary = identity.get("palette_overrides", {}).duplicate()
	overrides["cloth_primary"] = registry.primary_color[i]
	overrides["cloth_secondary"] = registry.secondary_color[i]
	var entry := {
		"race_id": registry.race_of(i),
		"style_id": V7_STYLE_ID,
		"face_style": V7_FACE_STYLE,
		"skin_tone_hex": str(identity.get("skin_tone_hex", "#dfb18b")),
		"hair_color_hex": str(identity.get("hair_color_hex", "#663c26")),
		"eye_iris_hex": str(identity.get("eye_iris_hex", "#3882c6")),
		"lip_color_hex": str(identity.get("lip_color_hex", "#c9886a")),
		"ear_horn_attachment_id": str(identity.get("ear_horn_attachment_id", "")),
		"sex": str(identity.get("sex", registry.sex_of(i))),
		"age_cohort": str(identity.get("age_cohort", registry.age_cohort_of(i))),
		"height_scale": float(identity.get("height_scale", float(registry.height_permille[i]) * 0.001)),
		"height_permille": int(identity.get("height_permille", registry.height_permille[i])),
		"head_scale_mul": float(identity.get("head_scale_mul", registry.head_scale_of(i))),
		"posture_stoop_deg": float(identity.get("posture_stoop_deg", registry.posture_stoop_of(i))),
		"face_preset_id": str(identity.get("face_preset_id", "")),
		"hairstyle_id": str(identity.get("hairstyle_id", "")),
		"beard_id": str(identity.get("beard_id", "")),
		"eyebrow_id": str(identity.get("eyebrow_id", "")),
		"eye_shape_id": str(identity.get("eye_shape_id", "")),
		"nose_style_id": str(identity.get("nose_style_id", "")),
		"mouth_style_id": str(identity.get("mouth_style_id", "")),
		"lip_palette_id": str(identity.get("lip_palette_id", "")),
		"skin_palette_id": str(identity.get("skin_palette_id", "")),
		"hair_palette_id": str(identity.get("hair_palette_id", "")),
		"iris_palette_id": str(identity.get("iris_palette_id", "")),
		"profession_id": str(identity.get("profession_id", registry.profession_slot_of(i))),
		"stat_profile_id": str(identity.get("stat_profile_id", registry.stat_profile_slot_of(i))),
		"hostile_variant_id": str(identity.get("hostile_variant_id", registry.hostile_variant_slot_of(i))),
		"option3_presets": (identity.get("option3_presets", {}) as Dictionary).duplicate(true),
		"palette_overrides": overrides,
	}
	if _appearance_cache.size() >= APPEARANCE_CACHE:
		_appearance_cache.erase(_appearance_cache.keys()[0])
	_appearance_cache[id] = entry
	return entry


func _race_tables() -> void:
	_race_tint.resize(registry.races.size())
	_race_stature.resize(registry.races.size())
	var body := Registry._read_json("res://../data/characters/body_profiles.json")
	var profiles: Dictionary = body.get("raceProfiles", {})
	for r: int in registry.races.size():
		var race: String = registry.races[r]
		_race_tint[r] = _natural_impostor_skin_tone(race)
		var stature := float(profiles.get(race, {}).get("referenceBodyM", {}).get("stature", 1.72))
		_race_stature[r] = clampf(stature, 0.9, 2.6)


static func _natural_impostor_skin_tone(race_id: String) -> Color:
	var rl := race_id.to_lower()
	if rl.contains("drow") or rl.contains("duergar"):
		return Color(0.42, 0.40, 0.48)
	if rl.contains("orc"):
		return Color(0.56, 0.64, 0.48)
	if rl.contains("tiefling"):
		return Color(0.74, 0.46, 0.40)
	if rl.contains("dragonborn") or rl.contains("lizard"):
		return Color(0.58, 0.62, 0.46)
	if rl.contains("catfolk"):
		return Color(0.78, 0.66, 0.50)
	if rl.contains("aasimar"):
		return Color(0.90, 0.78, 0.66)
	if rl.contains("elf"):
		return Color(0.88, 0.75, 0.63)
	if rl.contains("dwarf") or rl.contains("gnome") or rl.contains("halfling"):
		return Color(0.84, 0.67, 0.54)
	# Warm natural human skin tone palette variation by race slug
	var bucket := race_id.sha256_text().left(4).hex_to_int() % 4
	match bucket:
		0: return Color(0.87, 0.71, 0.58)
		1: return Color(0.78, 0.60, 0.46)
		2: return Color(0.66, 0.48, 0.36)
		_: return Color(0.83, 0.66, 0.52)


# --- Queries ----------------------------------------------------------------

func get_sim_tier(npc_id: String) -> int:
	var i := registry.index_of(npc_id)
	return _sim[i] if i >= 0 else -1


func get_vis_tier(npc_id: String) -> int:
	var i := registry.index_of(npc_id)
	return _vis[i] if i >= 0 else -1


func get_identity(npc_id: String) -> Dictionary:
	var i := registry.index_of(npc_id)
	return registry.identity_of(i) if i >= 0 else {}


func get_appearance(npc_id: String) -> Dictionary:
	var i := registry.index_of(npc_id)
	return _appearance_of(i).duplicate(true) if i >= 0 else {}


func get_rig_handle(npc_id: String) -> Dictionary:
	return _pool.get_handle(npc_id) if _pool != null else {}


func get_rig_pool() -> Node3D:
	return _pool


func get_impostor_batch() -> Node3D:
	return _impostors


## Registry index of each published impostor instance, in instance order.
func get_impostor_indices() -> PackedInt32Array:
	return _impostor_index


func get_sim_body(npc_id: String) -> Node3D:
	return _sim_nodes.get(registry.index_of(npc_id))


## SIM_FULL residents expose sockets for dialogue, trade and combat targeting.
func get_interaction_targets(player_pos: Vector3, max_dist: float = 4.0) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for i: int in _sim_nodes:
		if _sim[i] != Tier.Sim.FULL:
			continue
		var node: Node3D = _sim_nodes[i]
		var d := node.position.distance_to(player_pos)
		if d > max_dist:
			continue
		var socket: Marker3D = node.get_node("InteractSocket")
		out.append({
			"npc_id": registry.ids[i], "distance": d, "occupation": registry.occupation_of(i),
			"culture_id": registry.culture_of(i), "socket": socket.global_position if socket.is_inside_tree() else node.position + socket.position,
		})
	out.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return a.distance < b.distance or (a.distance == b.distance and a.npc_id < b.npc_id))
	return out


func get_summary() -> Dictionary:
	var sim_counts := [0, 0, 0]
	var vis_counts := [0, 0, 0, 0]
	for i: int in registry.count:
		sim_counts[_sim[i]] += 1
		vis_counts[_vis[i]] += 1
	var sims := {}
	var viss := {}
	for t: int in 3:
		sims[Tier.SIM_NAMES[t]] = sim_counts[t]
	for t: int in 4:
		viss[Tier.VIS_NAMES[t]] = vis_counts[t]
	return {
		"resident_count": registry.count, "world_seed": registry.world_seed, "roster_digest": registry.digest,
		"style_id": V7_STYLE_ID, "canonical_v7": true, "legacy_fallback_active": false,
		"v7_impostor_mesh_upgraded": _v7_impostor_mesh_upgraded,
		"quality": quality, "budgets": _profile.duplicate(), "sim": sims, "vis": viss,
		"sim_nodes": _sim_nodes.size(), "live_rigs": _pool.live_count() if _pool != null else 0,
		"spare_rigs": _pool.spare_count() if _pool != null else 0,
		"impostor_instances": _impostors.active if _impostors != null else 0,
		"mount_failures": (_pool.mount_failures.duplicate() if _pool != null else []),
		"sim_transitions": sim_transitions, "vis_transitions": vis_transitions,
		"world_hours": world_hours,
	}


func get_v7_crowd_summary() -> Dictionary:
	var live_v7_heads := 0
	if _pool != null:
		for lid: Variant in _pool.live_ids():
			var h: Dictionary = _pool.get_handle(str(lid))
			var hr: Node3D = h.get("root", null) as Node3D
			if hr != null and is_instance_valid(hr) and bool(hr.get_meta("v7_option3_head", false)):
				live_v7_heads += 1
	return {
		"canonical_v7": true,
		"style_id": V7_STYLE_ID,
		"face_style": V7_FACE_STYLE,
		"legacy_fallback_active": false,
		"v7_impostor_mesh_upgraded": _v7_impostor_mesh_upgraded,
		"live_rigs": _pool.live_count() if _pool != null else 0,
		"live_v7_option3_heads": live_v7_heads,
		"race_count": registry.races.size(),
		"resident_count": registry.count,
	}


func get_active_action_diversity() -> Dictionary:
	var counts: Dictionary = {}
	for id_v: Variant in _active_action_by_id.keys():
		var act_key: String = str(_active_action_by_id[id_v])
		counts[act_key] = int(counts.get(act_key, 0)) + 1
	return {
		"active_npc_count": _active_action_by_id.size(),
		"unique_action_count": counts.size(),
		"action_counts": counts,
		"weather_id": _weather_id,
	}


## Summarizes the 24-hour living-town state across all 1,000 residents:
## outdoor/indoor counts, building door transitions, role activities, rain
## sheltering, lantern patrols, and active disturbance reactions.
func get_living_town_summary() -> Dictionary:
	var n := registry.count
	var outdoor := 0
	var indoor := 0
	var exit_bldg := 0
	var enter_bldg := 0
	var activities: Dictionary = {}
	var night_watch := 0
	var tavern_patrons := 0
	var sheltering_rain := 0
	var rain_patrol := 0
	var fleeing := 0
	var converging := 0
	var lanterns := 0
	var cloaks_drawn := 0
	var hours := world_hours
	var offsets := registry.schedule_offset_h
	var rk_arr := registry.role_kind
	for i: int in n:
		var local_h := fposmod(hours + offsets[i], 24.0)
		var rk := rk_arr[i]
		var d_st := _disturb_state[i] if i < _disturb_state.size() else DISTURB_NONE
		var dist_str := DISTURB_NAMES[d_st]
		var bstate := "outdoor" if d_st != DISTURB_NONE else Schedule.building_state_at(rk, i, local_h, _is_wet)
		if bstate == "inside_building":
			indoor += 1
		else:
			outdoor += 1
			if bstate == "exit_building":
				exit_bldg += 1
			elif bstate == "enter_building":
				enter_bldg += 1
		var act := Schedule.living_activity_at(rk, i, local_h, _is_wet, dist_str)
		activities[act] = int(activities.get(act, 0)) + 1
		if act == "night_watch_patrol":
			night_watch += 1
		elif act == "tavern_night_patron" or act == "tavern_hearth":
			tavern_patrons += 1
		elif act == "sheltering_rain":
			sheltering_rain += 1
		elif act == "rain_patrol":
			rain_patrol += 1
		elif act == "civilian_flee" or act == "civilian_cower":
			fleeing += 1
		elif act == "guard_converge" or act == "guard_engage":
			converging += 1
		if bstate != "inside_building" and Schedule.carries_lantern(rk, local_h, act):
			lanterns += 1
		if bstate != "inside_building" and _is_wet and registry.has_rain_cloak[i] == 1:
			cloaks_drawn += 1
	return {
		"resident_count": n,
		"world_hours": world_hours,
		"day_period": Schedule.day_period_name(world_hours),
		"weather_id": _weather_id,
		"is_wet": _is_wet,
		"outdoor_count": outdoor,
		"indoor_count": indoor,
		"outdoor_ratio": float(outdoor) / maxf(1.0, float(n)),
		"exit_building_count": exit_bldg,
		"enter_building_count": enter_bldg,
		"activity_counts": activities,
		"night_watch_active": night_watch,
		"tavern_patrons_active": tavern_patrons,
		"sheltering_rain_count": sheltering_rain,
		"guards_rain_patrol_count": rain_patrol,
		"civilians_fleeing_count": fleeing,
		"guards_converging_count": converging,
		"carrying_lantern_count": lanterns,
		"cloak_hood_drawn_count": cloaks_drawn,
		"active_disturbances": _disturbances.size(),
	}


## Hash of the authoritative world state: identity, loadout and the schedule
## position of every resident at the current clock. Excludes all tiers.
func state_digest() -> String:
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(registry.digest.to_utf8_buffer())
	for i: int in registry.count:
		var at := authoritative_position(i)
		ctx.update(("%s|%d|%.2f,%.2f\n" % [registry.ids[i], schedule_phase(i), at.x, at.z]).to_utf8_buffer())
	return ctx.finish().hex_encode()


# --- Save / restore -----------------------------------------------------------

func export_snapshot() -> Dictionary:
	var focus := {}
	for id: String in _focus:
		focus[id] = _focus[id]
	return {
		"version": SNAPSHOT_VERSION, "world_seed": str(registry.world_seed), "count": registry.count,
		"settlement_archetype": registry.settlement_archetype,
		"roster_digest": registry.digest, "world_hours": world_hours, "focus": focus,
	}


## Replays a snapshot on this runtime. The roster is rebuilt from the seed and
## must reproduce the saved digest; quality is never part of the save.
func restore_snapshot(data: Dictionary, options: Dictionary = {}) -> bool:
	if data.get("version") != SNAPSHOT_VERSION or not data.get("world_seed") is String:
		return false
	var seed_value := int(data.world_seed)
	var count := int(data.get("count", 0))
	var hours: Variant = data.get("world_hours")
	if seed_value <= 0 or count <= 0 or not (hours is float or hours is int) or not data.get("focus") is Dictionary:
		return false
	var gen_options := options.duplicate(true)
	var snap_arch := str(data.get("settlement_archetype", ""))
	if not snap_arch.is_empty() and not gen_options.has("settlement_archetype"):
		gen_options["settlement_archetype"] = snap_arch
	var probe := Registry.new()
	if registry.world_seed == seed_value and registry.count == count and (snap_arch.is_empty() or registry.settlement_archetype == snap_arch):
		probe = registry
	elif not probe.generate(seed_value, count, gen_options):
		return false
	if probe.digest != str(data.get("roster_digest", "")):
		return false
	for id: Variant in data.focus:
		if not id is String or probe.index_of(id) < 0 or not data.focus[id] in FOCUS_REASONS:
			return false
	if probe != registry:
		_install(probe, options.merged({"world_hours": float(hours)}, true))
	else:
		_reset_tiers()
	world_hours = float(hours)
	for id: String in data.focus:
		_focus[id] = data.focus[id]
	for i: int in registry.count:
		_pos[i] = authoritative_position(i)
		_yaw[i] = _travel_yaw(i)
	_dirty = true
	return true


func _reset_tiers() -> void:
	_at.resize(0)
	for i: int in registry.count:
		_apply_vis(i, Tier.Vis.CULLED)
		_apply_sim(i, Tier.Sim.ABSTRACT)
	_focus.clear()
	_publish_impostors()
