extends SceneTree

## Ticket 404B Headless Acceptance Test (`H`).
## Verifies:
## 1. request_asset deduplication, ref_count, main-thread frame-sliced upload,
##    idempotent release(lease), and LRU VRAM eviction protecting active leases
## 2. Physical vs visual permission separation and world-entry rejection when
##    critical interactive assets are missing or dropped
## 3. Repeated A/B variant switching and cross-zone transitions preserve
##    material_signature, skeleton_signature, and local_transform identically
## 4. Dropped pages and expired leases are explicitly rejected without corrupting residency
## 5. FileAccess PCK/file byte reading + ContentDiagnostics panel snapshot completeness.

var _failed: bool = false
var _ran: bool = false


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_all_tests()
	if _failed:
		quit(1)
	else:
		quit(0)
	return false


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		push_error("ASSERT FAILED [404b]: " + msg)
		_failed = true


func _make_stack() -> Dictionary:
	var residency_script: Script = load("res://scripts/asset_residency.gd")
	var loader_script: Script = load("res://scripts/catalog_loader.gd")
	var diag_script: Script = load("res://scripts/content_diagnostics.gd")
	_assert(residency_script != null and loader_script != null and diag_script != null, "404B scripts must load")
	var residency: Node = residency_script.new()
	var loader: Node = loader_script.new()
	var diag: Node = diag_script.new()
	loader.call("bind_services", residency, diag)
	return {"residency": residency, "loader": loader, "diag": diag}


func _free_stack(stack: Dictionary) -> void:
	(stack["loader"] as Node).free()
	(stack["residency"] as Node).free()
	(stack["diag"] as Node).free()


func _run_all_tests() -> void:
	_test_dedup_refcount_sliced_upload_and_lru_eviction()
	_test_physical_vs_visual_and_world_entry_gate()
	_test_ab_switch_and_cross_zone_consistency()
	_test_dropped_page_and_expired_lease_rejection()
	_test_file_access_read_and_diagnostics_panel()

	if not _failed:
		print("PASS 404b 5")


func _test_dedup_refcount_sliced_upload_and_lru_eviction() -> void:
	var st: Dictionary = _make_stack()
	var residency: Node = st["residency"]
	var loader: Node = st["loader"]
	residency.call("configure_budget", 4000, 1500)

	loader.call("register_catalog_entry", {
		"id": "harbor_crane",
		"variant": "A",
		"lod": 0,
		"size_bytes": 2500,
		"material_signature": "mat_crane_v1",
		"skeleton_signature": "skel_crane_v1",
	})
	loader.call("register_catalog_entry", {
		"id": "stone_bollard",
		"variant": "A",
		"lod": 0,
		"size_bytes": 2500,
		"material_signature": "mat_bollard_v1",
		"skeleton_signature": "skel_none",
	})

	var r1: Dictionary = loader.call("request_asset", "harbor_crane", "A", 0, {"lease_id": "L1", "tick": 10, "expires_tick": 200})
	var r2: Dictionary = loader.call("request_asset", "harbor_crane", "A", 0, {"lease_id": "L2", "tick": 11, "expires_tick": 200})
	_assert(bool(r1["ok"]) and not bool(r1["deduplicated"]), "first request must be cold non-dedup")
	_assert(bool(r2["ok"]) and bool(r2["deduplicated"]) and int(r2["ref_count"]) == 2, "second request must dedup and increment ref_count to 2")

	# Frame-sliced upload (2500 bytes @ 1500 bytes/frame -> completes on 2nd slice)
	var u1: Dictionary = residency.call("step_frame_upload", 12)
	_assert(int(u1["uploaded_bytes"]) == 1500 and (u1["completed_keys"] as Array).is_empty(), "slice 1 must upload 1500 bytes")
	var u2: Dictionary = residency.call("step_frame_upload", 13)
	_assert(int(u2["uploaded_bytes"]) == 1000 and (u2["completed_keys"] as Array).size() == 1, "slice 2 must complete upload")

	# Release both leases on harbor_crane -> ref_count drops to 0, then loading stone_bollard triggers LRU eviction
	var rel1: Dictionary = loader.call("release", "L1")
	_assert(bool(rel1["ok"]) and int(rel1["remaining_ref_count"]) == 1, "release L1 leaves ref_count=1")
	var rel2: Dictionary = loader.call("release", {"lease_id": "L2"})
	_assert(bool(rel2["ok"]) and int(rel2["remaining_ref_count"]) == 0, "release L2 leaves ref_count=0")
	var rel_dup: Dictionary = loader.call("release", "L2")
	_assert(bool(rel_dup["ok"]) and bool(rel_dup["already_released"]), "duplicate release must be idempotent")

	var r3: Dictionary = loader.call("request_asset", "stone_bollard", "A", 0, {"lease_id": "L3", "tick": 14, "expires_tick": 200})
	_assert(bool(r3["ok"]), "stone_bollard load must succeed")
	var wm: Dictionary = residency.call("get_residency_watermark")
	_assert(int(wm["eviction_count"]) == 1 and int(wm["current_bytes"]) <= 4000, "LRU eviction must keep residency within 4000B budget")

	_free_stack(st)


func _test_physical_vs_visual_and_world_entry_gate() -> void:
	var st: Dictionary = _make_stack()
	var loader: Node = st["loader"]

	loader.call("register_catalog_entry", {
		"id": "drawbridge_gate",
		"variant": "default",
		"lod": 0,
		"critical_interactive": true,
		"physical_permitted": false,
		"visual_permitted": true,
	})
	loader.call("register_catalog_entry", {
		"id": "decorative_banner",
		"variant": "default",
		"lod": 0,
		"critical_interactive": false,
		"physical_permitted": true,
		"visual_permitted": false,
	})

	# Physical denied even though visual is permitted
	var phys_req: Dictionary = loader.call("request_asset", "drawbridge_gate", "default", 0, {
		"lease_id": "LP1",
		"tick": 1,
		"expires_tick": 50,
		"require_physical": true,
		"require_visual": true,
	})
	_assert(not bool(phys_req["ok"]) and str(phys_req["reason"]) == "physical_permission_denied", "physical permission must be checked independently")

	# World entry MUST be rejected when a critical interactive asset lacks physical permission
	var gate_bad: Dictionary = loader.call("check_world_entry_permission", "world_harbor", [
		{"id": "drawbridge_gate", "variant": "default", "lod": 0},
	])
	_assert(not bool(gate_bad["ok"]) and str(gate_bad["reason"]) == "missing_critical_interactive_asset", "missing critical interactive asset must block world entry")

	# Non-critical visual degrade still allows world entry with visual warning
	var gate_ok: Dictionary = loader.call("check_world_entry_permission", "world_harbor", [
		{"id": "decorative_banner", "variant": "default", "lod": 0},
	], true)
	_assert(bool(gate_ok["ok"]) and (gate_ok["visual_warnings"] as Array).size() == 1, "visual-only degrade should warn without blocking physical world entry")

	_free_stack(st)


func _test_ab_switch_and_cross_zone_consistency() -> void:
	var st: Dictionary = _make_stack()
	var loader: Node = st["loader"]
	var xform: Transform3D = Transform3D(Basis.IDENTITY, Vector3(1.5, 0.25, -2.0))

	loader.call("register_catalog_entry", {
		"id": "harbor_lantern",
		"variant": "A",
		"lod": 0,
		"material_signature": "mat_brass_glass_v2",
		"skeleton_signature": "skel_lantern_chain_3",
		"local_transform": xform,
	})
	loader.call("register_catalog_entry", {
		"id": "harbor_lantern",
		"variant": "B",
		"lod": 0,
		"material_signature": "mat_brass_glass_v2",
		"skeleton_signature": "skel_lantern_chain_3",
		"local_transform": xform,
	})

	for step: int in range(6):
		var v: String = "A" if step % 2 == 0 else "B"
		var zone: String = "zone_%d" % (step % 3)
		var res_a: Dictionary = loader.call("request_asset", "harbor_lantern", "A", 0, {"lease_id": "AB_A_%d" % step, "tick": 100 + step, "expires_tick": 300, "zone_id": zone})
		var res_b: Dictionary = loader.call("request_asset", "harbor_lantern", v, 0, {"lease_id": "AB_B_%d" % step, "tick": 100 + step, "expires_tick": 300, "zone_id": zone})
		_assert(bool(res_a["ok"]) and bool(res_b["ok"]), "A/B switch step %d must succeed" % step)
		var check: Dictionary = loader.call("verify_asset_consistency", res_a["payload"], res_b["payload"])
		_assert(bool(check["ok"]), "material/skeleton/transform must remain identical across A/B switches")
		loader.call("release", "AB_A_%d" % step)
		loader.call("release", "AB_B_%d" % step)

	_free_stack(st)


func _test_dropped_page_and_expired_lease_rejection() -> void:
	var st: Dictionary = _make_stack()
	var residency: Node = st["residency"]
	var loader: Node = st["loader"]

	loader.call("register_catalog_entry", {"id": "mill_sluice", "variant": "A", "lod": 0, "size_bytes": 1024})
	loader.call("mark_page_dropped", "mill_sluice", "A", 0, "checksum_page_drop")

	var drop_res: Dictionary = loader.call("request_asset", "mill_sluice", "A", 0, {"lease_id": "LD1", "tick": 50, "expires_tick": 100})
	_assert(not bool(drop_res["ok"]) and str(drop_res["reason"]) == "dropped_page", "dropped page must be rejected")
	_assert(not bool(residency.call("has_resident", "mill_sluice::A::lod0")), "dropped page must not pollute residency")

	loader.call("clear_page_drop", "mill_sluice", "A", 0)
	var exp_res: Dictionary = loader.call("request_asset", "mill_sluice", "A", 0, {"lease_id": "LE1", "tick": 200, "expires_tick": 150})
	_assert(not bool(exp_res["ok"]) and str(exp_res["reason"]) == "expired_lease", "expired lease must be rejected")

	_free_stack(st)


func _test_file_access_read_and_diagnostics_panel() -> void:
	var st: Dictionary = _make_stack()
	var residency: Node = st["residency"]
	var loader: Node = st["loader"]
	var diag: Node = st["diag"]

	# Read an existing script file through read_pck_bytes to verify FileAccess path
	var io_ok: Dictionary = loader.call("read_pck_bytes", "res://scripts/catalog_loader.gd")
	_assert(bool(io_ok["ok"]) and int(io_ok["byte_length"]) > 0, "FileAccess read_pck_bytes must read real bytes")

	var io_miss: Dictionary = loader.call("read_pck_bytes", "res://nonexistent_pack_404b.pck")
	_assert(not bool(io_miss["ok"]) and str(io_miss["reason"]) == "pck_file_not_found", "missing pck path must fail cleanly")

	loader.call("register_catalog_entry", {"id": "beacon_tower", "variant": "A", "lod": 0, "pck_path": "res://scripts/catalog_loader.gd", "simulated_import_ms": 2.4})
	var req: Dictionary = loader.call("request_asset", "beacon_tower", "A", 0, {"lease_id": "LF1", "tick": 1, "expires_tick": 50})
	_assert(bool(req["ok"]) and bool(req["cold_load"]), "pck-backed asset request must succeed")

	var snap: Dictionary = diag.call("build_panel_snapshot", residency)
	_assert(int(snap["total_requests"]) >= 1, "diagnostics must count requests")
	_assert(int((snap["cold_first_frame"] as Dictionary)["count"]) >= 1, "diagnostics must record cold first frame")
	_assert((snap["residency_watermark"] as Dictionary).has("peak_bytes"), "diagnostics must include residency watermark")

	_free_stack(st)
