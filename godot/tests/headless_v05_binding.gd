extends SceneTree

## Headless Acceptance Test for WP-050-M (`Rust 世界整合与绑定`):
## Real `SeedWorldGenNode` GDExtension v0.5.0 relief pipeline, async pure-Rust worker pool,
## main-thread PackedArray marshaling, strict stale-revision rejection, multi-span support queries
## under/over `arch_south_bluff_sea_gate`, complete solved city payload, adaptive Horizon rings
## 1..3 with zero vertex fog baking, v0.4 legacy backwards compatibility, and 0 orphan leaks.
##
## Run strictly headless (macOS zero-window redline):
##   godot --headless --path godot --script res://tests/headless_v05_binding.gd

const PLAN_PATH: String = "res://data/capital_relief_v05.json"
const PILOT_SEED: int = 202604

var _failures: Array[String] = []
var _checks_passed: int = 0


func _init() -> void:
	call_deferred("_run_all")


func _assert_true(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		push_error("FAIL: %s" % msg)


func _run_all() -> void:
	var disp: String = DisplayServer.get_name().to_lower()
	_assert_true(disp == "headless", "must run strictly --headless (got DisplayServer='%s')" % disp)

	# 1. Verify REAL GDExtension `SeedWorldGenNode` class is loaded (zero fallback!).
	_assert_true(
		ClassDB.class_exists("SeedWorldGenNode"),
		"SeedWorldGenNode GDExtension class must be registered"
	)
	if not ClassDB.class_exists("SeedWorldGenNode"):
		_finish_and_quit()
		return

	var wg: Node = ClassDB.instantiate("SeedWorldGenNode")
	_assert_true(wg != null, "SeedWorldGenNode.new() must succeed")
	root.add_child(wg)

	# 2. Verify v0.4 backwards compatibility remains 100% intact.
	wg.call("configure", PILOT_SEED, 0, 0, 48)
	var v04_h: int = int(wg.call("sample_height", 0, 0))
	_assert_true(v04_h == 16, "legacy v0.4 sample_height(0, 0) must stay 16 (got %d)" % v04_h)
	var v04_pt: Dictionary = wg.call("sample_terrain_point", PILOT_SEED, -324.0, -468.0)
	_assert_true(
		bool(v04_pt.get("ok", false)) or v04_pt.has("height_m"),
		"legacy v0.4 sample_terrain_point must continue to work"
	)
	_assert_true(
		not bool(wg.call("is_relief_v5_configured")),
		"is_relief_v5_configured must be false prior to configure_relief_v5"
	)

	# 3. Configure v0.5.0 pipeline with REAL `res://data/capital_relief_v05.json`.
	_assert_true(wg.call("canonical_support_lod", -11, -13) == -1, "Unconfigured geometry fails closed")
	_assert_true(FileAccess.file_exists(PLAN_PATH), "pilot sidecar must exist at %s" % PLAN_PATH)
	var plan_json: String = FileAccess.get_file_as_string(PLAN_PATH)
	_assert_true(plan_json.length() > 1000, "capital_relief_v05.json must be non-empty")

	var cfg: Dictionary = wg.call(
		"configure_relief_v5",
		PILOT_SEED,
		plan_json,
		{"worker_threads": 2}
	)
	_assert_true(
		bool(cfg.get("ok", false)),
		"configure_relief_v5 failed: %s" % str(cfg.get("error", ""))
	)
	_assert_true(
		bool(wg.call("is_relief_v5_configured")),
		"is_relief_v5_configured must return true after configure_relief_v5"
	)

	var rev0: Dictionary = wg.call("get_relief_revision_v5")
	_assert_true(wg.call("canonical_support_lod", -11, -13) == 0, "Sea arch keeps half-metre support")
	_assert_true(wg.call("canonical_support_lod", 100, 100) == 1, "Plain column uses metre support")
	_assert_true(bool(rev0.get("configured", false)), "get_relief_revision_v5 must report configured=true")
	_assert_true(int(rev0.get("generator_version", 0)) == 5, "generator_version must be 5")
	_assert_true(int(rev0.get("site_plan_version", 0)) == 2, "site_plan_version must be 2")
	_assert_true(int(rev0.get("terrain_edit_revision", -1)) == 0, "initial terrain_edit_revision must be 0")

	# 4. Async background worker tile request + main-thread poll (`request_relief_tiles` / `poll_relief_tiles`).
	#    Request the arch tile `(-11, -13)` at LOD 0 and neighboring tile `(-10, -13)` at LOD 1.
	var reqs: Array = [
		{"tile_x": -11, "tile_z": -13, "lod": 0, "neighbor_lods": [1, 1, 0, 1]},
		{"tile_x": -10, "tile_z": -13, "lod": 1, "neighbor_lods": {"west": 0, "east": 1, "north": 1, "south": 1}},
	]
	var enq: int = int(wg.call("request_relief_tiles", reqs))
	_assert_true(enq == 2, "request_relief_tiles must enqueue 2 jobs (got %d)" % enq)

	var polled: Array = []
	var deadline_ms: int = Time.get_ticks_msec() + 15000
	while polled.size() < 2 and Time.get_ticks_msec() < deadline_ms:
		var batch: Array = wg.call("poll_relief_tiles", 8)
		for item in batch:
			polled.append(item)
		if polled.size() < 2:
			OS.delay_msec(10)

	_assert_true(polled.size() == 2, "poll_relief_tiles must deliver both async tiles (got %d)" % polled.size())

	var saw_arch_underside: bool = false
	for pkt_var in polled:
		var pkt: Dictionary = pkt_var
		_assert_true(bool(pkt.get("ok", false)), "polled tile must report ok=true")
		var positions: PackedVector3Array = pkt["positions"]
		var normals: PackedVector3Array = pkt["normals"]
		var uvs: PackedVector2Array = pkt["uvs"]
		var colors: PackedColorArray = pkt["colors"]
		var custom0: PackedFloat32Array = pkt["custom0"]
		var custom1: PackedFloat32Array = pkt["custom1"]
		var indices: PackedInt32Array = pkt["indices"]
		var collider_tris: PackedVector3Array = pkt["collider_tris"]

		_assert_true(positions.size() > 0, "polled tile positions must be non-empty")
		_assert_true(normals.size() == positions.size(), "normals length must match positions")
		_assert_true(uvs.size() == positions.size(), "uvs length must match positions")
		_assert_true(colors.size() == positions.size(), "colors length must match positions")
		_assert_true(custom0.size() == positions.size() * 4, "custom0 must hold 4 floats/vertex")
		_assert_true(custom1.size() == positions.size() * 4, "custom1 must hold 4 floats/vertex")
		_assert_true(indices.size() > 0 and indices.size() % 3 == 0, "indices must be non-empty triangle list")
		_assert_true(
			collider_tris.size() > 0 and collider_tris.size() % 3 == 0,
			"collider_tris must be non-empty triangle list"
		)
		_assert_true(str(pkt.get("digest", "")).length() == 64, "tile digest must be 64-char SHA-256 hex")
		_assert_true(float(pkt.get("build_ms", -1.0)) >= 0.0, "build_ms must be non-negative")

		if int(pkt.get("tile_x", 0)) == -11 and int(pkt.get("tile_z", 0)) == -13:
			for n: Vector3 in normals:
				if n.y < -0.5:
					saw_arch_underside = true
					break
	_assert_true(saw_arch_underside, "arch tile (-11, -13) must contain real -Y underside normals")

	# 5. Synchronous tile helper (`build_relief_tile_sync`).
	var sync_tile: Dictionary = wg.call("build_relief_tile_sync", -11, -13, 1)
	_assert_true(bool(sync_tile.get("ok", false)), "build_relief_tile_sync must succeed")
	_assert_true(
		(sync_tile["positions"] as PackedVector3Array).size() > 0,
		"build_relief_tile_sync must return non-empty positions"
	)

	# 6. Multi-span `sample_support_v5` under vs on top of `arch_south_bluff_sea_gate`.
	var under: Dictionary = wg.call("sample_support_v5", -324.0, 16.8, -389.0, 4.0, 2.0)
	var over: Dictionary = wg.call("sample_support_v5", -324.0, 24.5, -389.0, 4.0, 2.0)
	_assert_true(bool(under.get("found", false)), "sample_support_v5 must find floor under arch")
	_assert_true(bool(over.get("found", false)), "sample_support_v5 must find deck on top of arch")
	var under_y: float = float(under.get("y_m", -999.0))
	var over_y: float = float(over.get("y_m", -999.0))
	_assert_true(
		absf(under_y - 15.0) <= 0.55,
		"under-arch sample_support_v5 must be ~15.0 m (got %.3f m)" % under_y
	)
	_assert_true(
		absf(over_y - 22.5) <= 0.55,
		"over-arch sample_support_v5 must be ~22.5 m (got %.3f m)" % over_y
	)
	_assert_true(
		over_y - under_y >= 6.0,
		"arch upper deck (%.2f m) must sit cleanly above under-arch floor (%.2f m)" % [over_y, under_y]
	)

	# 7. Stale-revision rejection & ProtectedVolume refusal via `apply_relief_edit_v5`.
	# 7a. Locked ProtectedVolume edit MUST be refused without bumping revision.
	var bad_edit: Dictionary = wg.call(
		"apply_relief_edit_v5",
		{
			"op_id": 100,
			"kind": "carve",
			"shape": "sphere",
			"center_xyz": Vector3(-327.0, 32.0, -520.0),
			"radius_m": 2.5,
		}
	)
	_assert_true(
		not bool(bad_edit.get("ok", true)) and bool(bad_edit.get("rejected", false)),
		"edit inside hydro_main_flume ProtectedVolume MUST be rejected"
	)
	var rev_after_bad: Dictionary = wg.call("get_relief_revision_v5")
	_assert_true(
		int(rev_after_bad.get("terrain_edit_revision", -1)) == 0,
		"rejected edit must keep terrain_edit_revision == 0"
	)

	# 7b. Enqueue async tile jobs at edit_rev=0, wait briefly so worker pushes results into rx,
	#     then apply a valid unprotected edit bumping edit_rev -> 1, and assert `poll_relief_tiles`
	#     STRICTLY drops every stale edit_rev=0 packet!
	var stale_reqs: Array = [
		{"tile_x": -14, "tile_z": -14, "lod": 1},
		{"tile_x": -13, "tile_z": -14, "lod": 1},
	]
	var stale_enq: int = int(wg.call("request_relief_tiles", stale_reqs))
	_assert_true(stale_enq == 2, "stale-test batch must enqueue 2 jobs")
	OS.delay_msec(120)

	var sup_edit: Dictionary = wg.call("sample_support_v5", -440.0, 80.0, -435.0, 80.0, 2.0)
	_assert_true(bool(sup_edit.get("found", false)), "unprotected hillside point must have support")
	var edit_y: float = float(sup_edit.get("y_m", 30.0))
	var good_edit: Dictionary = wg.call(
		"apply_relief_edit_v5",
		{
			"op_id": 101,
			"kind": "carve",
			"shape": "sphere",
			"center_xyz": Vector3(-440.0, edit_y, -435.0),
			"radius_m": 3.5,
		}
	)
	_assert_true(
		bool(good_edit.get("ok", false)) and not bool(good_edit.get("rejected", true)),
		"valid unprotected carve edit must succeed: %s" % str(good_edit.get("error", ""))
	)
	var rev1: Dictionary = wg.call("get_relief_revision_v5")
	_assert_true(
		int(rev1.get("terrain_edit_revision", 0)) == 1,
		"valid edit must bump terrain_edit_revision to 1"
	)

	# Drain queue after edit: ZERO stale revision-0 tiles may ever be returned!
	OS.delay_msec(120)
	var post_edit_poll: Array = wg.call("poll_relief_tiles", 32)
	for stale_pkt_var in post_edit_poll:
		var stale_pkt: Dictionary = stale_pkt_var
		var pkt_rev: Dictionary = stale_pkt.get("revision", {})
		_assert_true(
			int(pkt_rev.get("terrain_edit_revision", -1)) == 1,
			"poll_relief_tiles MUST NEVER return stale revision tiles (got edit_rev=%d)"
			% int(pkt_rev.get("terrain_edit_revision", -1))
		)
	var rev1_stats: Dictionary = wg.call("get_relief_revision_v5")
	_assert_true(
		int(rev1_stats.get("dropped_stale_count", 0)) >= 1 or post_edit_poll.is_empty(),
		"stale tiles must be strictly dropped (dropped_stale_count=%d, returned=%d)"
		% [int(rev1_stats.get("dropped_stale_count", 0)), post_edit_poll.size()]
	)

	# Enqueue fresh revision-1 tile and verify it arrives cleanly with revision == 1.
	var fresh_enq: int = int(wg.call("request_relief_tiles", [{"tile_x": -14, "tile_z": -14, "lod": 1}]))
	_assert_true(fresh_enq == 1, "fresh revision-1 request must enqueue 1 job")
	var fresh_polled: Array = []
	var fresh_deadline: int = Time.get_ticks_msec() + 10000
	while fresh_polled.is_empty() and Time.get_ticks_msec() < fresh_deadline:
		fresh_polled = wg.call("poll_relief_tiles", 4)
		if fresh_polled.is_empty():
			OS.delay_msec(10)
	_assert_true(fresh_polled.size() == 1, "fresh revision-1 tile must be delivered")
	if not fresh_polled.is_empty():
		var fp: Dictionary = fresh_polled[0]
		var fp_rev: Dictionary = fp.get("revision", {})
		_assert_true(
			int(fp_rev.get("terrain_edit_revision", -1)) == 1,
			"fresh tile must carry terrain_edit_revision == 1"
		)

	# 8. Complete City Solution export (`get_relief_city_solution_v5`).
	var city: Dictionary = wg.call("get_relief_city_solution_v5")
	_assert_true(bool(city.get("ok", false)), "get_relief_city_solution_v5 must succeed")
	var plinths: Array = city.get("plinths", [])
	var plinth_geoms: Array = city.get("plinth_geometries", [])
	var retaining_runs: Array = city.get("retaining_runs", [])
	var streets: Dictionary = city.get("streets", {})
	var street_edges: Array = streets.get("edges", [])
	var parcels_dict: Dictionary = city.get("parcels", {})
	var solved_parcels: Array = parcels_dict.get("parcels", [])
	var arches: Array = city.get("arches", [])
	var legacy_cuts: Array = city.get("legacyTerraceCuts", [])
	var prot_vols: Array = city.get("protectedVolumes", [])

	_assert_true(solved_parcels.size() == 33, "expected 33 solved parcels (got %d)" % solved_parcels.size())
	_assert_true(plinths.size() == 33, "expected 33 solved plinths (got %d)" % plinths.size())
	_assert_true(plinth_geoms.size() == 33, "expected 33 plinth_geometries (got %d)" % plinth_geoms.size())
	_assert_true(retaining_runs.size() >= 190, "expected >= 190 retaining runs (got %d)" % retaining_runs.size())
	_assert_true(street_edges.size() == 44, "expected 44 street edges (got %d)" % street_edges.size())
	_assert_true(arches.size() >= 3, "expected >= 3 arches (got %d)" % arches.size())
	_assert_true(legacy_cuts.size() >= 1, "expected >= 1 legacyTerraceCuts")
	_assert_true(prot_vols.size() == 18, "expected 18 protectedVolumes (got %d)" % prot_vols.size())
	_assert_true(str(city.get("solution_json", "")).length() > 1000, "solution_json must be populated")

	# 9. Adaptive Horizon Rings 1..3 (`build_relief_horizon`) with ZERO vertex fog baking.
	var cam_h3 := Vector3(-285.0, 41.62, -555.0)
	var total_horizon_tris: int = 0
	for ring_idx: int in [1, 2, 3]:
		var hdict: Dictionary = wg.call("build_relief_horizon", ring_idx, cam_h3, {})
		_assert_true(bool(hdict.get("ok", false)), "build_relief_horizon(%d) must succeed" % ring_idx)
		_assert_true(
			not bool(hdict.get("vertex_fog_baked", true)),
			"Horizon Ring %d must report vertex_fog_baked=false" % ring_idx
		)
		_assert_true(
			not bool(hdict.get("physics_activated", true)),
			"Horizon Ring %d must report physics_activated=false" % ring_idx
		)
		var hpos: PackedVector3Array = hdict["positions"]
		var hc0: PackedFloat32Array = hdict["custom0"]
		var hc1: PackedFloat32Array = hdict["custom1"]
		var hidx: PackedInt32Array = hdict["indices"]
		_assert_true(hpos.size() > 0, "Horizon Ring %d positions must be non-empty" % ring_idx)
		_assert_true(hc0.size() == hpos.size() * 4, "Horizon Ring %d custom0 must match 4*verts" % ring_idx)
		_assert_true(hc1.size() == hpos.size() * 4, "Horizon Ring %d custom1 must match 4*verts" % ring_idx)
		_assert_true(hidx.size() > 0 and hidx.size() % 3 == 0, "Horizon Ring %d indices must be valid" % ring_idx)
		total_horizon_tris += hidx.size() / 3
		if ring_idx == 3:
			var max_y: float = float(hdict.get("max_y", 0.0))
			_assert_true(
				max_y >= 550.0,
				"Horizon Ring 3 max alpine peak must be >= 550 m (got %.1f m)" % max_y
			)
	_assert_true(
		total_horizon_tris <= 120000,
		"total horizon tris must be <= 120000 (got %d)" % total_horizon_tris
	)

	# 10. Clean teardown & strict 0 orphan node leak check.
	root.remove_child(wg)
	wg.free()
	wg = null

	var orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_assert_true(orphans == 0, "must leave strictly 0 orphan nodes after teardown (got %d)" % orphans)

	print(
		"HEADLESS_V05_BINDING_SUMMARY: checks_passed=%d failures=%d plinths=%d retaining=%d streets=%d under_arch_y=%.2fm over_arch_y=%.2fm horizon_tris=%d dropped_stale=%d orphans=%d"
		% [
			_checks_passed,
			_failures.size(),
			plinths.size(),
			retaining_runs.size(),
			street_edges.size(),
			under_y,
			over_y,
			total_horizon_tris,
			int(rev1_stats.get("dropped_stale_count", 0)),
			orphans,
		]
	)
	_finish_and_quit()


func _finish_and_quit() -> void:
	if _failures.is_empty():
		print("PASS: headless_v05_binding (%d assertions)" % _checks_passed)
		quit(0)
	else:
		printerr("FAIL: headless_v05_binding (%d failures):" % _failures.size())
		for f: String in _failures:
			printerr("  - %s" % f)
		quit(1)
