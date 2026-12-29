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
const APPEARANCE_CACHE := 128
const FOCUS_REASONS: Array[String] = ["dialogue", "combat", "quest", "script"]

signal tier_changed(npc_id: String, sim_tier: int, vis_tier: int)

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
var _dist := PackedFloat32Array()
var _at := PackedVector3Array()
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
var _dirty := true
var _player := Vector3.ZERO
var _sim_root: Node3D
var _impostors: Node3D
var _pool: Node3D
var _appearance: NpcAppearancePresenter
var _appearance_cache: Dictionary = {}
var _weather_id: String = "clear"
var _station_context: Dictionary = {} # npc_id -> action_name
var _active_action_by_id: Dictionary = {} # live rigged npc_id -> active action key
var _v7_impostor_mesh_upgraded: bool = false
var _v7_crowd_blink_stage: Dictionary = {} # npc_id -> last Option-B blink stage (0..3)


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
	_v7_impostor_mesh_upgraded = false
	_weather_id = "clear"
	registry = Registry.new()
	_sim.resize(0)
	_vis.resize(0)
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


func set_weather(weather_id: String) -> void:
	var clean: String = weather_id.strip_edges().to_lower()
	_weather_id = "clear" if clean.is_empty() else clean


func get_weather() -> String:
	return _weather_id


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
	var hour := Schedule.local_hour(world_hours, registry.schedule_offset_h[i])
	return Schedule.position_at(registry.home[i], registry.work[i], i, hour)


func schedule_phase(i: int) -> int:
	return Schedule.phase_at(Schedule.local_hour(world_hours, registry.schedule_offset_h[i]))


func step(delta: float, player_pos: Vector3, wind: Vector3 = Vector3.ZERO) -> void:
	if not is_ready():
		return
	var dt := clampf(delta, 0.0, 0.25)
	world_hours += dt * hours_per_second
	_player = player_pos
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
func classify(player_pos: Vector3) -> void:
	_player = player_pos
	_dirty = false
	var n := registry.count
	var hero: Array[int] = []
	var reduced: Array[int] = []
	var far: Array[int] = []
	_dist.resize(n)
	_at.resize(n)
	var next_sim := PackedByteArray()
	next_sim.resize(n)
	var has_focus := not _focus.is_empty()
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
	for i: int in n:
		var sim := _sim[i]
		var at := _pos[i] if sim != Tier.Sim.ABSTRACT else authoritative_position(i)
		_at[i] = at
		var d := at.distance_to(player_pos)
		_dist[i] = d
		var focused := has_focus and _focus.has(registry.ids[i])
		var next := Tier.Sim.ABSTRACT
		if focused or d <= (full_out if sim == Tier.Sim.FULL else full_m):
			next = Tier.Sim.FULL
		elif d <= (medium_out if sim <= Tier.Sim.MEDIUM else medium_m):
			next = Tier.Sim.MEDIUM
		next_sim[i] = next
		var vis := _vis[i]
		if focused or d <= (hero_out if vis == Tier.Vis.HERO_7SLOT else hero_m):
			if next == Tier.Sim.ABSTRACT:
				far.append(i)
			else:
				hero.append(i)
		elif d <= (reduced_out if vis <= Tier.Vis.REDUCED_OUTFIT else reduced_m):
			if next == Tier.Sim.ABSTRACT:
				far.append(i)
			else:
				reduced.append(i)
		elif d <= (impostor_out if vis <= Tier.Vis.IMPOSTOR_BATCH else impostor_m):
			far.append(i)
	var next_vis := PackedByteArray()
	next_vis.resize(n)
	next_vis.fill(Tier.Vis.CULLED)
	reduced.append_array(_allot(hero, Tier.Vis.HERO_7SLOT, int(_profile.hero_cap), hero_m, next_vis))
	far.append_array(_allot(reduced, Tier.Vis.REDUCED_OUTFIT, int(_profile.reduced_cap), reduced_m, next_vis))
	_allot(far, Tier.Vis.IMPOSTOR_BATCH, int(_profile.impostor_cap), impostor_m, next_vis)
	for i: int in n:
		if next_sim[i] != _sim[i]:
			_apply_sim(i, next_sim[i])
	for i: int in n:
		if next_vis[i] != _vis[i]:
			_apply_vis(i, next_vis[i])
	_publish_impostors()


## Grants `tier` to the best `cap` candidates and returns the rest. Ranking
## only matters when the tier is over budget, so smaller sets skip the sort.
func _allot(candidates: Array[int], tier: int, cap: int, limit: float, out: PackedByteArray) -> Array[int]:
	if candidates.size() <= cap:
		for i: int in candidates:
			out[i] = tier
		return []
	# Native sort on packed keys: rank in 1/1024 m steps, ties by index.
	var keyed := PackedInt64Array()
	keyed.resize(candidates.size())
	for k: int in candidates.size():
		var i := candidates[k]
		var rank := Tier.rank_key(_dist[i], _focus.has(registry.ids[i]), _vis[i] <= tier, limit)
		keyed[k] = (int((rank + 2.0e6) * 1024.0) << 16) | i
	keyed.sort()
	var spill: Array[int] = []
	for k: int in keyed.size():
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
		root.rotation.y = _yaw[i]
		root.set_meta("vis_tier", tier)
		_apply_demographic_presentation(i, handle)
		handle.anim_accum = OutfitLOD.REDUCED_ANIM_STEP_S
	elif previous <= Tier.Vis.REDUCED_OUTFIT:
		_active_action_by_id.erase(id)
		_v7_crowd_blink_stage.erase(id)
		var old_handle: Dictionary = _pool.get_handle(id)
		if not old_handle.is_empty():
			_detach_v7_crowd_head(old_handle)
		_pool.release(id)
	tier_changed.emit(id, _sim[i], tier)


func _steer(i: int, dt: float) -> void:
	var target := authoritative_position(i)
	var here := _pos[i]
	var gap := here.distance_to(target)
	var next := target if gap > SNAP_DISTANCE_M else here.move_toward(target, STEER_SPEED_MPS * dt)
	var travel := next - here
	if Vector2(travel.x, travel.z).length_squared() > 1e-8:
		_yaw[i] = atan2(travel.x, travel.z)
	if _sim[i] == Tier.Sim.FULL:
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
	root.rotation.y = _yaw[i]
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
	var local_h: float = Schedule.local_hour(world_hours, registry.schedule_offset_h[i])
	var choreo: Dictionary = Schedule.resolve_scheduled_action(
		phase, profession, i, local_h, _weather_id, near_player, focus_reason
	)
	if _station_context.has(npc_id) and focus_reason.is_empty():
		var st_act: String = str(_station_context[npc_id]).strip_edges().to_lower()
		if not st_act.is_empty():
			choreo["action"] = st_act
			choreo["upper_action"] = ""
			choreo["upper_weight"] = 0.0
	var action: String = str(choreo.get("action", "walk" if Schedule.is_moving(phase) else "idle"))
	var upper_action: String = str(choreo.get("upper_action", ""))
	var upper_weight: float = float(choreo.get("upper_weight", 0.0))
	var expression: String = str(choreo.get("expression", ""))
	var blend_s: float = float(choreo.get("blend_s", -1.0))
	_active_action_by_id[npc_id] = action if upper_action.is_empty() else "%s+%s" % [action, upper_action]
	_pool.step(npc_id, step_dt, action, wind, upper_action, upper_weight, expression, blend_s)
	var rig_live: AvatarRig = handle.get("rig", null) as AvatarRig
	if rig_live != null and is_instance_valid(rig_live):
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
	_impostor_index.resize(n)
	_impostor_pos.resize(n)
	_impostor_yaw.resize(n)
	_impostor_height.resize(n)
	_impostor_dye.resize(n)
	_impostor_tint.resize(n)
	for i: int in n:
		if _vis[i] != Tier.Vis.IMPOSTOR_BATCH:
			continue
		var r := registry.race_index[i]
		_impostor_index[k] = i
		_impostor_pos[k] = _at[i] if _at.size() == n else _pos[i]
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


func _detach_v7_crowd_head(handle: Dictionary) -> void:
	var rig: AvatarRig = handle.get("rig", null) as AvatarRig
	if rig != null and is_instance_valid(rig):
		for slot_s: String in ["face", "hair", "beard", "brow", "ears", "eye_patch", "nose_patch", "mouth_patch", "mark_patch", "face_accessory", "species_crest"]:
			rig.detach_modular_part(slot_s, true)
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


## Proportional V7 Teardown multi-voxel silhouette (4W bilateral boots, 3x3 shins/arms,
## 4x4 thighs, tapered 9W chest/pelvis, circular-chamfered neck, Option-3 curved head
## + fuller hair crown) scaled to 1.0 unit stature so MultiMesh impostors match V7 rigs.
static func _build_v7_impostor_silhouette_mesh(existing_mat: Material = null) -> ArrayMesh:
	# [center_norm, size_norm, shade_mul, uv_zone] matching V7 landmark ratios
	# uv_zone: (0,0) legs/boots (darker dye), (1,0) torso/arms (primary dye), (0,1) neck/head (race tint)
	const V7_SEGMENTS := [
		# Bilateral 4W chunky boots + ankles
		[Vector3(-0.055, 0.036, 0.014), Vector3(0.072, 0.072, 0.115), 0.72, Vector2(0.0, 0.0)],
		[Vector3(0.055, 0.036, 0.014), Vector3(0.072, 0.072, 0.115), 0.72, Vector2(0.0, 0.0)],
		# 3x3 shins
		[Vector3(-0.055, 0.168, 0.0), Vector3(0.055, 0.198, 0.058), 0.80, Vector2(0.0, 0.0)],
		[Vector3(0.055, 0.168, 0.0), Vector3(0.055, 0.198, 0.058), 0.80, Vector2(0.0, 0.0)],
		# 4x4 thighs
		[Vector3(-0.058, 0.370, 0.0), Vector3(0.074, 0.210, 0.076), 0.86, Vector2(0.0, 0.0)],
		[Vector3(0.058, 0.370, 0.0), Vector3(0.074, 0.210, 0.076), 0.86, Vector2(0.0, 0.0)],
		# Tapered 9W pelvis & waist & chest
		[Vector3(0.0, 0.520, 0.0), Vector3(0.172, 0.100, 0.112), 0.90, Vector2(1.0, 0.0)],
		[Vector3(0.0, 0.620, 0.0), Vector3(0.156, 0.110, 0.104), 0.94, Vector2(1.0, 0.0)],
		[Vector3(0.0, 0.745, 0.0), Vector3(0.198, 0.155, 0.122), 1.00, Vector2(1.0, 0.0)],
		# Bilateral shoulders, 3x3 arms & C-grip hands
		[Vector3(-0.132, 0.790, 0.0), Vector3(0.068, 0.072, 0.068), 0.96, Vector2(1.0, 0.0)],
		[Vector3(0.132, 0.790, 0.0), Vector3(0.068, 0.072, 0.068), 0.96, Vector2(1.0, 0.0)],
		[Vector3(-0.145, 0.650, 0.008), Vector3(0.054, 0.220, 0.056), 0.88, Vector2(1.0, 0.0)],
		[Vector3(0.145, 0.650, 0.008), Vector3(0.054, 0.220, 0.056), 0.88, Vector2(1.0, 0.0)],
		[Vector3(-0.146, 0.515, 0.018), Vector3(0.044, 0.062, 0.052), 0.92, Vector2(0.0, 1.0)],
		[Vector3(0.146, 0.515, 0.018), Vector3(0.044, 0.062, 0.052), 0.92, Vector2(0.0, 1.0)],
		# Chamfered neck with warm sub-chin AO shade
		[Vector3(0.0, 0.845, 0.002), Vector3(0.058, 0.050, 0.058), 0.82, Vector2(0.0, 1.0)],
		# Option-3 1.25cm head envelope + fuller Option-A lateral/crown hair silhouette
		[Vector3(0.0, 0.915, 0.008), Vector3(0.118, 0.122, 0.120), 0.98, Vector2(0.0, 1.0)],
		[Vector3(0.0, 0.955, -0.006), Vector3(0.144, 0.088, 0.142), 0.78, Vector2(0.0, 1.0)],
	]
	const FACES := [
		[Vector3(1, 0, 0), 0.90, [Vector3(1, -1, 1), Vector3(1, -1, -1), Vector3(1, 1, -1), Vector3(1, 1, 1)]],
		[Vector3(-1, 0, 0), 0.84, [Vector3(-1, -1, -1), Vector3(-1, -1, 1), Vector3(-1, 1, 1), Vector3(-1, 1, -1)]],
		[Vector3(0, 1, 0), 1.00, [Vector3(-1, 1, 1), Vector3(1, 1, 1), Vector3(1, 1, -1), Vector3(-1, 1, -1)]],
		[Vector3(0, -1, 0), 0.74, [Vector3(-1, -1, -1), Vector3(1, -1, -1), Vector3(1, -1, 1), Vector3(-1, -1, 1)]],
		[Vector3(0, 0, 1), 0.96, [Vector3(-1, -1, 1), Vector3(1, -1, 1), Vector3(1, 1, 1), Vector3(-1, 1, 1)]],
		[Vector3(0, 0, -1), 0.80, [Vector3(1, -1, -1), Vector3(-1, -1, -1), Vector3(-1, 1, -1), Vector3(1, 1, -1)]],
	]
	var verts := PackedVector3Array()
	var norms := PackedVector3Array()
	var cols := PackedColorArray()
	var uvs := PackedVector2Array()
	for seg: Array in V7_SEGMENTS:
		var c: Vector3 = seg[0]
		var half: Vector3 = (seg[1] as Vector3) * 0.5
		var shade_base: float = float(seg[2])
		var uv_z: Vector2 = seg[3]
		for f: Array in FACES:
			var nrm: Vector3 = f[0]
			var s: float = shade_base * float(f[1])
			var col := Color(s, s, s, 1.0)
			var q: Array = f[2]
			var p0 := c + Vector3((q[0] as Vector3).x * half.x, (q[0] as Vector3).y * half.y, (q[0] as Vector3).z * half.z)
			var p1 := c + Vector3((q[1] as Vector3).x * half.x, (q[1] as Vector3).y * half.y, (q[1] as Vector3).z * half.z)
			var p2 := c + Vector3((q[2] as Vector3).x * half.x, (q[2] as Vector3).y * half.y, (q[2] as Vector3).z * half.z)
			var p3 := c + Vector3((q[3] as Vector3).x * half.x, (q[3] as Vector3).y * half.y, (q[3] as Vector3).z * half.z)
			verts.append(p0); verts.append(p1); verts.append(p2)
			verts.append(p0); verts.append(p2); verts.append(p3)
			for _k: int in range(6):
				norms.append(nrm)
				cols.append(col)
				uvs.append(uv_z)
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = verts
	arr[Mesh.ARRAY_NORMAL] = norms
	arr[Mesh.ARRAY_COLOR] = cols
	arr[Mesh.ARRAY_TEX_UV] = uvs
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	if existing_mat != null:
		mesh.surface_set_material(0, existing_mat)
	return mesh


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
		var hue := float(race.sha256_text().left(6).hex_to_int() % 360) / 360.0
		_race_tint[r] = Color.from_hsv(hue, 0.35, 0.8)
		var stature := float(profiles.get(race, {}).get("referenceBodyM", {}).get("stature", 1.72))
		_race_stature[r] = clampf(stature, 0.9, 2.6)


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
