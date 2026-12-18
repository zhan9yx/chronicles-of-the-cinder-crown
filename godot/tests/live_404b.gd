extends SceneTree

## Ticket 404B Live Acceptance Test (`M`).
## Supports `-- --case 404b`, runs repeated A/B switching, 3-zone streaming
## traversal, LRU VRAM budget pressure, dropped-page/expired-lease injection,
## cold first-frame & residency watermark telemetry, and diagnostics verification.

var _failed: bool = false
var _ran: bool = false
var _case_name: String = "404b"


func _initialize() -> void:
	var args: PackedStringArray = OS.get_cmdline_user_args()
	for i: int in range(args.size()):
		if args[i] == "--case" and i + 1 < args.size():
			_case_name = args[i + 1]


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_live_suite()
	if _failed:
		quit(1)
	else:
		quit(0)
	return false


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		push_error("LIVE ASSERT FAILED [404b]: " + msg)
		_failed = true


func _run_live_suite() -> void:
	var residency: Node = (load("res://scripts/asset_residency.gd") as Script).new()
	var loader: Node = (load("res://scripts/catalog_loader.gd") as Script).new()
	var diag: Node = (load("res://scripts/content_diagnostics.gd") as Script).new()
	loader.call("bind_services", residency, diag)
	residency.call("configure_budget", 8192, 4096)

	var base_xform: Transform3D = Transform3D(Basis.IDENTITY, Vector3(0.0, 1.0, -3.5))
	for i: int in range(6):
		var aid: String = "district_prop_%d" % i
		for v: String in ["A", "B"]:
			loader.call("register_catalog_entry", {
				"id": aid,
				"variant": v,
				"lod": 0,
				"size_bytes": 2048,
				"critical_interactive": i == 0,
				"physical_permitted": true,
				"visual_permitted": true,
				"material_signature": "mat_%s" % aid,
				"skeleton_signature": "skel_%s" % aid,
				"local_transform": base_xform,
				"simulated_import_ms": 1.2 + float(i) * 0.3,
			})

	# 1. Repeated A/B switching across 3 zones with frame-sliced uploads
	var tick: int = 10
	for cycle: int in range(4):
		var zone: String = "zone_%d" % (cycle % 3)
		var ra: Dictionary = loader.call("request_asset", "district_prop_0", "A", 0, {"lease_id": "M_A_%d" % cycle, "tick": tick, "expires_tick": tick + 30, "zone_id": zone, "require_physical": true})
		var rb: Dictionary = loader.call("request_asset", "district_prop_0", "B", 0, {"lease_id": "M_B_%d" % cycle, "tick": tick, "expires_tick": tick + 30, "zone_id": zone, "require_physical": true})
		_assert(bool(ra["ok"]) and bool(rb["ok"]), "live A/B cycle %d must succeed" % cycle)
		var cons: Dictionary = loader.call("verify_asset_consistency", ra["payload"], rb["payload"])
		_assert(bool(cons["ok"]), "live A/B consistency must hold on cycle %d" % cycle)
		residency.call("step_frame_upload", tick)
		loader.call("release", "M_A_%d" % cycle)
		loader.call("release", "M_B_%d" % cycle)
		tick += 5

	# 2. High-pressure cross-zone streaming triggering LRU eviction under 8192B budget
	for i: int in range(1, 6):
		var lid: String = "Z_LOAD_%d" % i
		var res: Dictionary = loader.call("request_asset", "district_prop_%d" % i, "A", 0, {"lease_id": lid, "tick": tick, "expires_tick": tick + 10, "zone_id": "zone_%d" % (i % 3)})
		_assert(bool(res["ok"]), "cross-zone prop %d load ok" % i)
		residency.call("step_frame_upload", tick)
		loader.call("release", lid)
		tick += 2

	# 3. Dropped page & expired lease stress check + critical world-entry gate
	loader.call("mark_page_dropped", "district_prop_0", "A", 0, "live_simulated_drop")
	var gate_rej: Dictionary = loader.call("check_world_entry_permission", "capital_slice", [
		{"id": "district_prop_0", "variant": "A", "lod": 0},
	])
	_assert(not bool(gate_rej["ok"]), "dropped critical interactive asset must block capital_slice entry")
	var exp_rej: Dictionary = loader.call("request_asset", "district_prop_1", "A", 0, {"lease_id": "EXP_LIVE", "tick": tick, "expires_tick": tick - 5})
	_assert(not bool(exp_rej["ok"]) and str(exp_rej["reason"]) == "expired_lease", "expired lease rejected in live run")

	# 4. Cold first-frame & residency watermark diagnostics snapshot
	var snap: Dictionary = diag.call("build_panel_snapshot", residency)
	var wm: Dictionary = snap["residency_watermark"]
	_assert(int(wm["eviction_count"]) >= 1, "live pressure must trigger >=1 LRU eviction")
	_assert(int(wm["current_bytes"]) <= 8192, "residency must stay within 8192B budget")
	_assert(int((snap["cold_first_frame"] as Dictionary)["count"]) >= 6, "cold first-frame telemetry recorded")
	_assert(int((snap["ab_consistency"] as Dictionary)["failed"]) == 0, "zero A/B consistency failures")

	loader.free()
	residency.free()
	diag.free()

	if not _failed:
		print("PASS live_404b 4")
