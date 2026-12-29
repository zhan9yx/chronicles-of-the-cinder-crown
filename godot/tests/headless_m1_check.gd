extends SceneTree

## M1 Vertical Slice headless verification harness.
## Executes on the first _process() frame so all scene child _ready() callbacks
## complete before assertions run, mirroring headless_spike_check.gd.

var _has_run: bool = false
var _failure_reason: String = ""


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var ok: bool = true
	ok = _check_vertical_slice_scene() and ok
	if ok:
		ok = _check_gdextension_or_fallback() and ok
	if ok:
		ok = _check_m1_subsystems() and ok

	if ok:
		print("M1_HEADLESS_PASS")
		quit(0)
	else:
		printerr("M1_HEADLESS_FAIL: ", _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _check_vertical_slice_scene() -> bool:
	var scene_path: String = "res://scenes/vertical_slice_main.tscn"
	if not ResourceLoader.exists(scene_path):
		return _fail("Missing scene: " + scene_path)

	var packed: Resource = ResourceLoader.load(scene_path)
	if packed == null or not (packed is PackedScene):
		return _fail("Failed to load PackedScene: " + scene_path)

	var inst: Node = (packed as PackedScene).instantiate()
	if inst == null:
		return _fail("Failed to instantiate: " + scene_path)

	root.add_child(inst)
	var child_count: int = inst.get_child_count()
	root.remove_child(inst)
	inst.free()

	if child_count < 0:
		return _fail("Invalid child count on vertical_slice_main")
	return true


func _check_gdextension_or_fallback() -> bool:
	var class_names: PackedStringArray = PackedStringArray([
		"SeedRuntimeNode",
		"SeedVoxelChunkNode",
		"SeedNpcAgentNode",
		"SeedCombatNode",
		"SeedWorldGenNode",
	])

	var loaded_count: int = 0
	for cname: String in class_names:
		if ClassDB.class_exists(StringName(cname)):
			loaded_count += 1

	if loaded_count == 0:
		print("GDEXT_NOT_LOADED_FALLBACK_OK")
		return _verify_gdscript_fallback()

	if loaded_count < class_names.size():
		return _fail("Partial GDExtension registration: %d/%d classes" % [loaded_count, class_names.size()])

	# 1. SeedRuntimeNode roundtrip: init_seed -> step_ms -> snapshot_json -> restore_snapshot_json
	var rt_obj: Object = ClassDB.instantiate(&"SeedRuntimeNode")
	if rt_obj == null:
		return _fail("Failed to instantiate SeedRuntimeNode")
	var rt_ok: bool = true
	if rt_obj.has_method("init_seed"):
		rt_obj.call("init_seed", 202604)
	else:
		rt_ok = _fail("SeedRuntimeNode missing init_seed")
	if rt_ok and rt_obj.has_method("step_ms"):
		rt_obj.call("step_ms", 16)
	else:
		rt_ok = _fail("SeedRuntimeNode missing step_ms")
	var snap_str: String = ""
	if rt_ok and rt_obj.has_method("snapshot_json"):
		snap_str = str(rt_obj.call("snapshot_json"))
		if not _is_valid_non_empty_json(snap_str):
			rt_ok = _fail("SeedRuntimeNode.snapshot_json returned invalid JSON")
	else:
		rt_ok = _fail("SeedRuntimeNode missing snapshot_json")
	if rt_ok and rt_obj.has_method("restore_snapshot_json"):
		var restore_res: Variant = rt_obj.call("restore_snapshot_json", snap_str)
		if restore_res is bool and not (restore_res as bool):
			rt_ok = _fail("SeedRuntimeNode.restore_snapshot_json returned false")
	else:
		rt_ok = _fail("SeedRuntimeNode missing restore_snapshot_json")
	_free_object(rt_obj)
	if not rt_ok:
		return false

	# 2. SeedVoxelChunkNode instantiation check
	var chunk_obj: Object = ClassDB.instantiate(&"SeedVoxelChunkNode")
	if chunk_obj == null:
		return _fail("Failed to instantiate SeedVoxelChunkNode")
	_free_object(chunk_obj)

	# 3. SeedCombatNode realtime / turn-based toggle check
	var combat_obj: Object = ClassDB.instantiate(&"SeedCombatNode")
	if combat_obj == null:
		return _fail("Failed to instantiate SeedCombatNode")
	var combat_ok: bool = _exercise_combat_node(combat_obj)
	_free_object(combat_obj)
	if not combat_ok:
		return false

	# 4. SeedWorldGenNode.sample_height(0, 0)
	var wg_obj: Object = ClassDB.instantiate(&"SeedWorldGenNode")
	if wg_obj == null:
		return _fail("Failed to instantiate SeedWorldGenNode")
	var wg_ok: bool = true
	if wg_obj.has_method("sample_height"):
		var h_val: Variant = wg_obj.call("sample_height", 0, 0)
		if h_val == null or (h_val is float and is_nan(h_val as float)):
			wg_ok = _fail("SeedWorldGenNode.sample_height returned null or NaN")
	else:
		wg_ok = _fail("SeedWorldGenNode missing sample_height")
	_free_object(wg_obj)
	if not wg_ok:
		return false

	# 5. SeedNpcAgentNode.resolve_action_cue_json("howl", 7)
	var npc_obj: Object = ClassDB.instantiate(&"SeedNpcAgentNode")
	if npc_obj == null:
		return _fail("Failed to instantiate SeedNpcAgentNode")
	var npc_ok: bool = true
	if npc_obj.has_method("resolve_action_cue_json"):
		var cue_str: String = str(npc_obj.call("resolve_action_cue_json", "howl", 7))
		if not _is_valid_non_empty_json(cue_str):
			npc_ok = _fail("SeedNpcAgentNode.resolve_action_cue_json returned invalid JSON")
	else:
		npc_ok = _fail("SeedNpcAgentNode missing resolve_action_cue_json")
	_free_object(npc_obj)
	if not npc_ok:
		return false

	return true


func _exercise_combat_node(combat_obj: Object) -> bool:
	var toggled: bool = false
	if combat_obj.has_method("set_mode"):
		combat_obj.call("set_mode", "turn_based")
		combat_obj.call("set_mode", "realtime")
		toggled = true
	elif combat_obj.has_method("set_turn_based"):
		combat_obj.call("set_turn_based", true)
		combat_obj.call("set_turn_based", false)
		toggled = true
	elif combat_obj.has_method("toggle_mode"):
		combat_obj.call("toggle_mode")
		combat_obj.call("toggle_mode")
		toggled = true

	var json_getters: PackedStringArray = PackedStringArray([
		"get_state_json",
		"snapshot_json",
		"state_json",
	])
	for getter: String in json_getters:
		if combat_obj.has_method(getter):
			var state_str: String = str(combat_obj.call(getter))
			if not _is_valid_non_empty_json(state_str):
				return _fail("SeedCombatNode." + getter + " returned invalid JSON")
			return true

	if not toggled:
		return _fail("SeedCombatNode exposes no recognized mode toggle or JSON state method")
	return true


func _verify_gdscript_fallback() -> bool:
	var net: NetSession = NetSession.new()
	var resp: String = net.submit_command_json('{"cmd":"ping","tick":1}')
	var valid: bool = _is_valid_non_empty_json(resp)
	net.leave_session()
	net.free()
	if not valid:
		return _fail("GDScript fallback NetSession.submit_command_json failed")
	return true


func _check_m1_subsystems() -> bool:
	# Dynamically verify sibling scripts TerrainStreamer and AtmosphereController
	var sibling_scripts: Array[Dictionary] = [
		{"name": "SeedTerrainStreamer", "path": "res://scripts/seed_terrain_streamer.gd"},
		{"name": "AtmosphereController", "path": "res://scripts/atmosphere_controller.gd"},
	]
	for item: Dictionary in sibling_scripts:
		var cname: String = str(item["name"])
		var spath: String = str(item["path"])
		var obj: Object = _instantiate_script_or_class(cname, spath)
		if obj == null:
			return _fail("Failed to instantiate " + cname + " (" + spath + ")")
		_free_object(obj)

	# Verify MegacityHlod + ComplexAssembler
	var hlod: MegacityHlod = MegacityHlod.new()
	var assembler: ComplexAssembler = ComplexAssembler.new()
	assembler.set_hlod_manager(hlod)
	var layout: Dictionary = {
		"name": "TestComplex",
		"modules": [
			{"asset_path": "", "pos": [0.0, 0.0, 0.0], "rot_y": 0.0, "scale": [1.0, 1.0, 1.0]},
			{"asset_path": "", "pos": [80.0, 0.0, 0.0], "rot_y": 1.57, "scale": 1.0},
			{"asset_path": "", "pos": [200.0, 0.0, 0.0], "rot_y": 0.0, "scale": 1.0},
			{"asset_path": "", "pos": [400.0, 0.0, 0.0], "rot_y": 0.0, "scale": 1.0},
		],
	}
	var complex_root: Node3D = assembler.assemble_complex(layout, hlod)
	if complex_root == null:
		hlod.free()
		assembler.free()
		return _fail("ComplexAssembler.assemble_complex returned null")

	hlod.update_for_camera(Vector3.ZERO)
	var stats: Dictionary = hlod.get_lod_stats()
	var lod_ok: bool = (
		int(stats.get("total", 0)) == 4
		and int(stats.get("lod0", 0)) == 1
		and int(stats.get("lod1", 0)) == 1
		and int(stats.get("lod2", 0)) == 1
		and int(stats.get("impostor", 0)) == 1
	)
	assembler.free()
	hlod.free()
	if not lod_ok:
		return _fail("MegacityHlod tier classification mismatch: " + str(stats))

	# Verify CreatureAnimator distinct emergent cues
	var creature_root: Node3D = Node3D.new()
	var anim: CreatureAnimator = CreatureAnimator.new()
	anim.bind_target(creature_root)
	var cue_howl_ok: bool = anim.apply_action_cue_json('{"primitive":"howl","channel":"jaw","intensity":0.9,"loop_mode":"once"}')
	var howl_pose: Dictionary = anim.step_animation(0.1)
	var cue_drink_ok: bool = anim.apply_action_cue_json('{"primitive":"drink","channel":"forage","intensity":0.7,"loop_mode":"loop"}')
	var drink_pose: Dictionary = anim.step_animation(0.1)
	anim.free()
	creature_root.free()
	if not cue_howl_ok or not cue_drink_ok:
		return _fail("CreatureAnimator failed to parse ActionCue JSON")
	if absf(float(howl_pose.get("head_pitch", 0.0)) - float(drink_pose.get("head_pitch", 0.0))) < 0.1:
		return _fail("CreatureAnimator failed to differentiate howl vs drink head_pitch")

	# Verify WearableFitter anti-clipping secondary motion
	var actor_root: Node3D = Node3D.new()
	var cloak: Node3D = Node3D.new()
	var fitter: WearableFitter = WearableFitter.new()
	var anchor: Node3D = fitter.fit_wearable(actor_root, "cape", cloak, 0.28)
	var anchor_ok: bool = anchor != null
	fitter.step_secondary_motion(0.016, Vector3(0.0, 0.0, -5.0), Vector3(1.5, 0.0, 2.0))
	var w_state: Dictionary = fitter.get_wearable_state(cloak)
	fitter.free()
	actor_root.free()
	if not anchor_ok or float(w_state.get("swing_pitch", -1.0)) <= 0.0:
		return _fail("WearableFitter failed cloak attachment or capsule anti-clipping clamp")

	# Verify NetSession instantiation and offline status
	var net: NetSession = NetSession.new()
	var status: Dictionary = net.get_session_status()
	net.leave_session()
	net.free()
	if str(status.get("mode", "")) != NetSession.MODE_OFFLINE:
		return _fail("NetSession did not initialize in offline mode")

	return true


func _instantiate_script_or_class(cname: String, script_path: String) -> Object:
	if ResourceLoader.exists(script_path):
		var res: Resource = ResourceLoader.load(script_path)
		if res is GDScript:
			var inst: Object = (res as GDScript).new()
			if inst != null:
				return inst
	if ClassDB.class_exists(StringName(cname)):
		return ClassDB.instantiate(StringName(cname))
	return null


func _is_valid_non_empty_json(raw: String) -> bool:
	var trimmed: String = raw.strip_edges()
	if trimmed.is_empty():
		return false
	var parsed: Variant = JSON.parse_string(trimmed)
	return parsed is Dictionary or parsed is Array


func _free_object(obj: Object) -> void:
	if obj == null:
		return
	if obj is RefCounted:
		return
	if is_instance_valid(obj):
		obj.free()
