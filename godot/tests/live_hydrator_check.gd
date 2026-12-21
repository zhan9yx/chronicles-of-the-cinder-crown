extends SceneTree

## Live Forward+ Metal M5 Pro verification harness for Track A3.
## Mounts SeedAssetHydrator + SeedWorldStream + SeedNpcEcologyRuntime inside a real
## rendered 3D viewport with Camera3D, DirectionalLight3D, and WorldEnvironment,
## steps live GPU + Jolt physics frames across all 6 fast-travel districts, validates
## Jolt ground raycasts, Option B eye shader rendering, HLOD streaming, NPC interaction,
## and elemental combat, then tears down cleanly with strictly 0 orphan/RID leaks.

var _stage: int = 0
var _frame_counter: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0

var _hydrator: SeedAssetHydrator = null
var _world_stream: SeedWorldStream = null
var _ecology: SeedNpcEcologyRuntime = null
var _camera: Camera3D = null
var _sun: DirectionalLight3D = null
var _world_env: WorldEnvironment = null
var _layout: Dictionary = {}
var _spawn_keys: Array[String] = [
	"hydro_mill",
	"harbor_quay",
	"market_plaza",
	"guild_terrace",
	"citadel_crown",
	"wilds_camp",
]


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _process(delta: float) -> bool:
	_frame_counter += 1
	var dt: float = clampf(delta, 0.008, 0.05)

	match _stage:
		0:
			_setup_live_world()
			_stage = 1
		1:
			# Let Jolt physics space register StaticBody3D terrace colliders over 2 frames
			if _frame_counter >= 3:
				_verify_jolt_ground_raycasts()
				_stage = 2
		2:
			# Tour all 6 fast-travel districts on live Metal frames with day/night cycle
			var idx: int = _frame_counter - 3
			if idx < _spawn_keys.size():
				var skey: String = _spawn_keys[idx]
				var spawns: Dictionary = _layout.get("district_spawns", {}) as Dictionary
				var sp: Vector3 = spawns[skey] as Vector3
				_camera.global_position = sp + Vector3(0.0, 2.2, 6.0)
				_camera.look_at(sp + Vector3(0.0, 1.5, -12.0), Vector3.UP)
				var is_night: bool = (idx % 2 == 1)
				var ambient: float = 0.08 if is_night else 0.85
				_world_stream.update_streaming(_camera.global_position, "High", dt)
				_ecology.step_visuals(dt, {"ambient_light": ambient, "is_night": is_night}, sp)
			else:
				_verify_live_gameplay()
				_teardown_live_world()
				_stage = 3
		3:
			# One settle frame after free before checking orphan monitors
			var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
			_check(final_orphans == _baseline_orphans, "Live Metal teardown 0 orphan leak (got %d vs %d)" % [final_orphans, _baseline_orphans])
			if _failures.is_empty():
				print("PASS live_hydrator_check %d" % _checks)
				quit(0)
			else:
				for f: String in _failures:
					push_error("FAIL live_hydrator_check: " + f)
				quit(1)
			_stage = 4
	return false


func _setup_live_world() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_world_env = WorldEnvironment.new()
	_world_env.name = "LiveWorldEnv"
	var env: Environment = Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color(0.42, 0.56, 0.72, 1.0)
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.55, 0.60, 0.68, 1.0)
	env.ambient_light_energy = 0.65
	_world_env.environment = env
	root.add_child(_world_env)

	_sun = DirectionalLight3D.new()
	_sun.name = "LiveSunLight"
	_sun.rotation_degrees = Vector3(-42.0, 32.0, 0.0)
	_sun.light_energy = 1.25
	root.add_child(_sun)

	_camera = Camera3D.new()
	_camera.name = "LiveCamera"
	_camera.far = 4000.0
	_camera.current = true
	root.add_child(_camera)

	_hydrator = SeedAssetHydrator.new()
	_world_stream = SeedWorldStream.new()
	_world_stream.name = "SeedWorldStream"
	root.add_child(_world_stream)

	_layout = _world_stream.build_true_scale_world(_hydrator, null, "High")
	_check(bool(_layout.get("ok", false)), "live build_true_scale_world ok")
	_check((_layout.get("landmarks", {}) as Dictionary).size() == 20, "live world has 20 landmarks")

	_ecology = SeedNpcEcologyRuntime.new()
	_ecology.name = "SeedNpcEcologyRuntime"
	root.add_child(_ecology)

	var pop: Dictionary = _ecology.populate_world(_hydrator, null, _layout)
	_check(bool(pop.get("ok", false)), "live populate_world ok")
	_check(int(pop.get("npc_count", 0)) >= 7, "live world has >= 7 voxel NPCs")
	_check(int(pop.get("creature_count", 0)) >= 14, "live world has >= 14 Option B creatures")


func _verify_jolt_ground_raycasts() -> void:
	var w3d: World3D = root.get_world_3d()
	_check(w3d != null, "live viewport has active World3D")
	if w3d == null:
		return
	var space: PhysicsDirectSpaceState3D = w3d.direct_space_state
	_check(space != null, "Jolt direct_space_state active")
	if space == null:
		return

	var spawns: Dictionary = _layout.get("district_spawns", {}) as Dictionary
	for skey: String in _spawn_keys:
		var sp: Vector3 = spawns[skey] as Vector3
		var q: PhysicsRayQueryParameters3D = PhysicsRayQueryParameters3D.create(
			sp + Vector3(0.0, 2.5, 0.0),
			sp + Vector3(0.0, -4.0, 0.0)
		)
		var hit: Dictionary = space.intersect_ray(q)
		_check(not hit.is_empty(), "Jolt raycast hits solid terrace ground at %s" % skey)
		if not hit.is_empty():
			var hit_y: float = (hit["position"] as Vector3).y
			_check(absf(hit_y - sp.y) <= 0.25, "Jolt ground elevation matches %s (hit=%.2f vs spawn=%.2f)" % [skey, hit_y, sp.y])

	# Verify hydro canal south mouth abutment sill blocks the z=-496 seam solidly
	var canal_q: PhysicsRayQueryParameters3D = PhysicsRayQueryParameters3D.create(
		Vector3(-327.0, 36.0, -496.0),
		Vector3(-327.0, 30.0, -496.0)
	)
	var canal_hit: Dictionary = space.intersect_ray(canal_q)
	_check(not canal_hit.is_empty() and (canal_hit["position"] as Vector3).y >= 33.8, "Jolt raycast hits sealed CanalSouthAbutmentSill at z=-496")


func _count_lod_multi_vis(node: Node) -> int:
	var count: int = 0
	if node == null:
		return 0
	if node is Node3D and node.has_meta("lod_nodes"):
		var lod_map_raw: Variant = node.get_meta("lod_nodes")
		if lod_map_raw is Dictionary:
			var lod_map: Dictionary = lod_map_raw as Dictionary
			var vis_tiers: int = 0
			for tk: int in [0, 1, 2]:
				var g_raw: Variant = lod_map.get(tk, [])
				if g_raw is Array:
					for n_raw: Variant in (g_raw as Array):
						if n_raw is Node3D and is_instance_valid(n_raw) and (n_raw as Node3D).visible:
							vis_tiers += 1
							break
			if vis_tiers > 1:
				count += 1
	for ch: Node in node.get_children():
		count += _count_lod_multi_vis(ch)
	return count


func _verify_live_gameplay() -> void:
	var hlod_stats: Dictionary = _world_stream.get_hlod().get_lod_stats()
	_check(int(hlod_stats.get("total", 0)) >= 60, "live MegacityHlod registered >= 60 structures")
	_check(_count_lod_multi_vis(_world_stream) == 0 and _count_lod_multi_vis(_ecology) == 0, "live scene has lod_multi_vis == 0")

	# Verify monumental L17..L20 Citadel skyline visible from hydro_mill at High tier
	var spawns: Dictionary = _layout.get("district_spawns", {}) as Dictionary
	_world_stream.update_streaming(spawns["hydro_mill"] as Vector3, "High", 0.016)
	var lms: Dictionary = _layout.get("landmarks", {}) as Dictionary
	for lid: String in ["L17", "L18", "L19", "L20"]:
		var ln: Node3D = lms[lid]["node"] as Node3D
		_check(ln != null and ln.visible, "live High tier keeps %s visible from hydro_mill" % lid)

	var eco_sum: Dictionary = _ecology.get_ecology_summary()
	_check(int(eco_sum.get("outfitted_npc_count", 0)) >= 7, "live all 7 NPCs outfitted via WearableFitter")

	# Nocturnal Option B eye glow check on live Metal shaders
	var wolf: Dictionary = {}
	for c: Dictionary in _ecology.get_creatures():
		if str(c.get("id", "")) == "wild_wolf_alpha_01":
			wolf = c
			break
	_check(not wolf.is_empty(), "live wild_wolf_alpha_01 exists")
	var wpos: Vector3 = (wolf["node"] as Node3D).position
	for _i: int in range(15):
		_ecology.step_visuals(1.0 / 30.0, {"ambient_light": 0.06, "is_night": true}, wpos + Vector3(0.0, 0.0, 10.0))

	var glow_ok: bool = false
	for m_raw: Variant in (wolf.get("eye_materials", []) as Array):
		if m_raw is ShaderMaterial and float((m_raw as ShaderMaterial).get_shader_parameter("eye_night_glow")) > 0.20:
			glow_ok = true
	_check(glow_ok, "live Metal Option B eye_night_glow > 0.20 at night")

	# Live NPC interaction + elemental attack test
	var npcs: Array[Dictionary] = _ecology.get_npcs()
	var smith_pos: Vector3 = (npcs[0]["node"] as Node3D).position
	var inter: Dictionary = _ecology.interact_nearest(smith_pos + Vector3(0.0, 0.0, 1.6), Vector3(0.0, 0.0, -1.0), 4.0)
	_check(bool(inter.get("ok", false)) and str(inter.get("role", "")) == "blacksmith", "live interact_nearest talks to Blacksmith")

	wpos = (wolf["node"] as Node3D).position
	var a1: Dictionary = _ecology.apply_player_attack(wpos + Vector3(0.0, 0.0, 2.0), Vector3(0.0, 0.0, -1.0), 25.0, "water")
	var a2: Dictionary = _ecology.apply_player_attack((wolf["node"] as Node3D).position + Vector3(0.0, 0.0, 1.8), Vector3(0.0, 0.0, -1.0), 25.0, "ice")
	_check(int(a1.get("hit_count", 0)) >= 1 and (a2.get("reactions", []) as Array).has("freeze"), "live water+ice freeze combo verified")


func _teardown_live_world() -> void:
	if _ecology != null and is_instance_valid(_ecology):
		_ecology.clear_actors()
		root.remove_child(_ecology)
		_ecology.free()
	_ecology = null

	if _world_stream != null and is_instance_valid(_world_stream):
		_world_stream.clear_world()
		root.remove_child(_world_stream)
		_world_stream.free()
	_world_stream = null

	for n: Node in [_camera, _sun, _world_env]:
		if n != null and is_instance_valid(n):
			root.remove_child(n)
			n.free()
	_camera = null
	_sun = null
	_world_env = null

	if _hydrator != null:
		_hydrator.clear_cache()
		_hydrator = null
	_layout.clear()
