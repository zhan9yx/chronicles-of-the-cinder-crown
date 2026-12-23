extends SceneTree

## Native lookahead must not change mesh selection, budget, or worker reply order.
var failures: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _check(ok: bool, message: String) -> void:
	if not ok:
		failures.append(message)
		printerr("FAIL ", message)


func _run() -> void:
	var world: Node = ClassDB.instantiate("SeedWorldGenNode")
	root.add_child(world)
	var plan := FileAccess.get_file_as_string("res://data/capital_relief_v05.json")
	var setup: Dictionary = world.call("configure_relief_v5", 20261221, plan, {"worker_threads": 4})
	_check(setup.get("ok", false), "relief context")
	var focus := {"focus_pos": Vector3(-324, 34, -468), "camera_forward": Vector3.FORWARD}
	var future := focus.duplicate()
	future["prefetch"] = true
	var head: int = world.call("enqueue_refined_tile_v7", -11, -15, 11000, "High", focus)
	_check(head > 0, "authoritative request")
	for tx: int in [-10, -12, -9]:
		var ticket: int = world.call("enqueue_refined_tile_v7", tx, -15, 11000, "High", future)
		_check(ticket > head, "lookahead accepted")
		_check(ticket == world.call("enqueue_refined_tile_v7", tx, -15, 11000, "High", future), "deduplication")
	_check(world.call("enqueue_refined_tile_v7", -12, -15, 11000, "High", focus) == 0, "busy slot protected")
	# Promote in a different order and change one budget. Compare with an exact
	# synchronous request, including packed geometry and collision triangles.
	for tx: int in [-11, -12, -10, -9]:
		var budget := 7400 if tx == -10 else 11000
		if tx != -11:
			_check(world.call("poll_refined_tile_v7").is_empty(), "no spontaneous publication")
			head = world.call("enqueue_refined_tile_v7", tx, -15, budget, "High", focus)
		var deadline := Time.get_ticks_msec() + 15000
		var packet: Dictionary = {}
		while packet.is_empty() and Time.get_ticks_msec() < deadline:
			packet = world.call("poll_refined_tile_v7")
			if packet.is_empty():
				await process_frame
		_check(packet.get("ok", false) and packet.get("request_id") == head and packet.get("tile_x") == tx, "request identity")
		var reference: Dictionary = world.call("request_refined_tile_v7", tx, -15, budget, "High", focus)
		_check(reference.get("ok", false) and not reference.get("positions", []).is_empty(), "nonempty reference")
		for key: String in ["positions", "indices", "collider_tris", "digest", "budget_tris", "site_revision"]:
			_check(packet.has(key) and packet.get(key) == reference.get(key), "%d mismatch %s" % [tx, key])
	world.free()
	print("ROUND5_REFINEMENT tiles=4 failures=", failures)
	quit(0 if failures.is_empty() else 1)
