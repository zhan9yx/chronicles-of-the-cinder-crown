extends SceneTree

## M-level live verification harness for ticket 204B.
## Supports `-- --case 204b`, verifies real GDExtension loading, logs full lifecycle
## transitions and dual-node same-revision parity across rendered frames, then exits safely.

var _has_run: bool = false
var _frame_count: int = 0
var _case_name: String = "204b"
var _scene_root: Node3D = null
var _access: Node = null
var _combat_node: Object = null
var _npc_node: Object = null
var _world_node: Object = null
var _world_gen_node: Object = null
var _telemetry: Dictionary = {}


func _process(_delta: float) -> bool:
	if not _has_run:
		_has_run = true
		_case_name = _parse_case_arg()
		for cls_name: Variant in [
			&"SeedRuntimeNode",
			&"SeedWorldNode",
			&"SeedCombatNode",
			&"SeedNpcAgentNode",
			&"SeedWorldGenNode",
		]:
			if not ClassDB.class_exists(cls_name as StringName):
				print("FAIL 204b gdext_not_loaded")
				quit(1)
				return false
		var setup_ok: bool = _setup_live_scene()
		if not setup_ok:
			_cleanup()
			quit(1)
			return false
		return false

	_frame_count += 1
	if _frame_count == 1:
		# Step authoritative simulation on live frame 1 and verify dual-node parity
		var seq_before: int = int(_access.call("get_seq"))
		var seq_after: int = int(_access.call("advance_fixed", 6))
		var rev_now: int = int(_access.call("get_revision"))
		var combat_rev: int = int(_combat_node.call("get_bound_revision"))
		var npc_rev: int = int(_npc_node.call("get_bound_revision"))
		if seq_after <= seq_before or combat_rev != rev_now or npc_rev != rev_now:
			printerr("FAIL live_204b dual_node_revision_mismatch_frame1")
			_cleanup()
			quit(1)
			return false
		_telemetry["frame1_seq"] = seq_after
		_telemetry["frame1_rev"] = rev_now
		_telemetry["frame1_dual_node_parity"] = (combat_rev == npc_rev and combat_rev == rev_now)
	elif _frame_count >= 2:
		var active_epoch: int = int(_access.call("get_epoch"))
		var closed_ok: bool = bool(_access.call("close_session", active_epoch))
		var final_state: String = str(_access.call("get_lifecycle_state"))
		if not closed_ok or final_state != "Closed":
			printerr("FAIL live_204b close_transition_failed")
			_cleanup()
			quit(1)
			return false
		_telemetry["frames_rendered"] = _frame_count
		_telemetry["final_lifecycle_state"] = final_state
		print("LIVE_204B_TELEMETRY " + JSON.stringify(_telemetry))
		print("PASS live_204b case=" + _case_name)
		_cleanup()
		quit(0)
	return false


func _parse_case_arg() -> String:
	var all_args: PackedStringArray = OS.get_cmdline_user_args()
	if all_args.is_empty():
		all_args = OS.get_cmdline_args()
	for i: int in range(all_args.size()):
		var arg: String = all_args[i]
		if arg == "--case" and i + 1 < all_args.size():
			return all_args[i + 1].strip_edges()
		if arg.begins_with("--case="):
			return arg.substr(7).strip_edges()
	return "204b"


func _setup_live_scene() -> bool:
	var access_res: Resource = ResourceLoader.load("res://scripts/runtime_access.gd")
	if not (access_res is GDScript):
		printerr("FAIL live_204b load_runtime_access_failed")
		return false
	var access_obj: Object = (access_res as GDScript).new()
	if not (access_obj is Node):
		printerr("FAIL live_204b instantiate_runtime_access_failed")
		return false
	_access = access_obj as Node

	_combat_node = ClassDB.instantiate(&"SeedCombatNode")
	_npc_node = ClassDB.instantiate(&"SeedNpcAgentNode")
	_world_node = ClassDB.instantiate(&"SeedWorldNode")
	_world_gen_node = ClassDB.instantiate(&"SeedWorldGenNode")
	if _combat_node == null or _npc_node == null or _world_node == null or _world_gen_node == null:
		printerr("FAIL live_204b instantiate_projection_nodes_failed")
		return false

	_scene_root = Node3D.new()
	_scene_root.name = "Live204BScene"
	root.add_child(_scene_root)
	_scene_root.add_child(_access)

	var cam: Camera3D = Camera3D.new()
	cam.name = "LiveCamera"
	cam.fov = 60.0
	cam.near = 0.05
	cam.far = 250.0
	_scene_root.add_child(cam)
	cam.position = Vector3(5.0, 4.0, 5.0)
	cam.look_at(Vector3.ZERO, Vector3.UP)
	cam.current = true

	var sun: DirectionalLight3D = DirectionalLight3D.new()
	sun.name = "SunLight"
	sun.rotation_degrees = Vector3(-40.0, 30.0, 0.0)
	_scene_root.add_child(sun)

	_access.call("register_projection_node", _combat_node)
	_access.call("register_projection_node", _npc_node)
	_access.call("register_projection_node", _world_node)
	_access.call("register_projection_node", _world_gen_node)

	var initial_state: String = str(_access.call("get_lifecycle_state"))
	var open_res: Dictionary = _access.call("open_session", {
		"mode": "new",
		"seed": 202604,
		"world_id": "live_world_204b"
	}) as Dictionary
	if not bool(open_res.get("ok", false)):
		printerr("FAIL live_204b open_session_failed: " + JSON.stringify(open_res))
		return false

	var env_json: String = str(_combat_node.call(
		"build_command_envelope_json",
		"live_204b_cmd_01",
		"combat_action",
		JSON.stringify({"actor": "hero", "action": "guard"})
	))
	var submit_res: Dictionary = _access.call("submit_command", env_json) as Dictionary
	if not bool(submit_res.get("ok", false)):
		printerr("FAIL live_204b submit_envelope_failed: " + JSON.stringify(submit_res))
		return false

	var rev_after_submit: int = int(_access.call("get_revision"))
	var combat_rev: int = int(_combat_node.call("get_bound_revision"))
	var npc_rev: int = int(_npc_node.call("get_bound_revision"))
	if combat_rev != rev_after_submit or npc_rev != rev_after_submit:
		printerr("FAIL live_204b dual_node_revision_mismatch_setup")
		return false

	var render_device: String = RenderingServer.get_video_adapter_name()
	if render_device.is_empty():
		render_device = "headless_or_software"

	_telemetry = {
		"case": _case_name,
		"scene": "Live204BScene",
		"camera_pos": [cam.position.x, cam.position.y, cam.position.z],
		"seed": 202604,
		"render_device": render_device,
		"initial_lifecycle_state": initial_state,
		"active_lifecycle_state": str(_access.call("get_lifecycle_state")),
		"epoch": int(_access.call("get_epoch")),
		"rev_after_submit": rev_after_submit,
		"combat_bound_rev": combat_rev,
		"npc_bound_rev": npc_rev,
		"dual_node_same_revision": (combat_rev == npc_rev and combat_rev == rev_after_submit),
	}
	return true


func _cleanup() -> void:
	if _access != null and is_instance_valid(_access):
		_access.call("disconnect_all_safe")
	if _scene_root != null and is_instance_valid(_scene_root):
		if _scene_root.get_parent() != null:
			_scene_root.get_parent().remove_child(_scene_root)
		_scene_root.free()
	_scene_root = null
	_access = null
	for obj: Variant in [_combat_node, _npc_node, _world_node, _world_gen_node]:
		if obj is Object:
			var inst: Object = obj as Object
			if is_instance_valid(inst) and not (inst is RefCounted):
				inst.free()
	_combat_node = null
	_npc_node = null
	_world_node = null
	_world_gen_node = null
