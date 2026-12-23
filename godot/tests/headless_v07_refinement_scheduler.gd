extends SceneTree

## Headless Unit + Live Rust Integration Test for WP-070-D:
## Explicit Terrain Streaming & Refinement Scheduler (`SeedRefinementScheduler` +
## `SeedTerrainStreamer` v0.7 visual focus / pump / readiness API).
##
## Strictly executes under:
##   godot --headless --path godot --script res://tests/headless_v07_refinement_scheduler.gd
##
## Verifies:
## 1. Zero forbidden middot/emoji character hygiene in owned WP-070-D files.
## 2. Exact net-triangle-delta global budget accounting (no unbounded 16000-tri floor).
## 3. Stationary camera continues pumping and completes all budget-eligible refinement candidates.
## 4. Failed / flat / budget-overflow candidates never starve valid candidates (cooldown + terminal skip).
## 5. True 0.0625m focus-band (0-12m) & 0.125m near-field refinement support + explicit zero-uplift reason.
## 6. Atomic coarse->refined collision handoff with 0 collision-missing frames (including corrupt-collider refusal).
## 7. Separate 6-category readiness tracking: base_requests, refinement_candidates, staged_commits,
##    collision_handoff, foliage_stability, horizon_stability.
## 8. Live Rust SeedWorldGenNode integration across ALL 4 hero cameras (H1, H2, H3, Market) with
##    >= 95% budget-eligible high-error seating coverage, real refinement uplift, and 0 Jolt raycast gaps.
## 9. Clean teardown with orphan_delta == 0.

const RELIEF_V5_PATH: String = "res://data/capital_relief_v05.json"
const COMPOSITION_V6_PATH: String = "res://data/capital_composition_v06.json"
const TOUR_V07_PATH: String = "res://data/visual_tour_v07.json"

const TEST_WORLD_SEED: int = 20261221
const HERO_CAMERA_IDS: Array[String] = ["H1", "H2", "H3", "Market"]
const DEFAULT_VP_SIZE: Vector2i = Vector2i(1280, 720)


# ------------------------------------------------------------------------------
# Deterministic Mock WorldGenNode for Controlled Failure / Budget / Focus-Band Unit Tests
# ------------------------------------------------------------------------------

class MockV7WorldGenNode:
	extends Node

	var configured: bool = false
	var revision: int = 0
	var focus_pos: Vector3 = Vector3.ZERO
	var _pending_async: Array[Dictionary] = []

	# Behavior injection maps keyed by "tx,tz"
	var fail_transient_keys: Dictionary = {}      # "tx,tz" -> String error
	var low_error_keys: Dictionary = {}           # "tx,tz" -> true
	var overflow_tri_keys: Dictionary = {}        # "tx,tz" -> int oversized triangle count
	var corrupt_collider_keys: Dictionary = {}    # "tx,tz" -> true (returns empty collider)
	var cross_lod_keys: Dictionary = {}           # "tx,tz" -> int target collider tri count > 1200 for staged swap
	var custom_refined_tris: Dictionary = {}      # "tx,tz" -> int output triangle count

	var call_log: Array[String] = []
	var call_counts_by_key: Dictionary = {}
	var last_focus_specs: Dictionary = {}

	func configure_relief_v5(_seed_v: int, _plan_json: String, _opts: Dictionary = {}) -> Dictionary:
		configured = true
		return {"ok": true, "configured": true}

	func is_relief_v5_configured() -> bool:
		return configured

	func get_relief_revision_v5() -> Dictionary:
		return {
			"configured": configured,
			"terrain_edit_revision": revision,
			"dropped_stale_count": 0,
		}

	func set_refinement_focus_v6(p: Vector3) -> void:
		focus_pos = p

	func request_relief_tiles(reqs: Array) -> int:
		var n: int = 0
		for rv: Variant in reqs:
			if rv is Dictionary:
				var rd: Dictionary = rv as Dictionary
				_pending_async.append({
					"tx": int(rd.get("tile_x", 0)),
					"tz": int(rd.get("tile_z", 0)),
					"lod": int(rd.get("lod", 1)),
				})
				n += 1
		return n

	func poll_relief_tiles(max_results: int) -> Array:
		var out: Array = []
		var take: int = mini(max_results, _pending_async.size())
		for _i: int in range(take):
			var req: Dictionary = _pending_async.pop_front() as Dictionary
			out.append(build_relief_tile_sync(int(req["tx"]), int(req["tz"]), int(req["lod"])))
		return out

	func build_relief_tile_sync(tx: int, tz: int, lod: int) -> Dictionary:
		var base_tris: int = 200 if lod <= 1 else 64
		return _make_tile_packet(tx, tz, lod, base_tris, 16, false, "", 0.5 * float(1 << lod), "base_%d_%d_L%d" % [tx, tz, lod])

	func request_refined_tile(tx: int, tz: int, budget_tris: int, quality_tier: String) -> Dictionary:
		return request_refined_tile_v7(tx, tz, budget_tris, quality_tier, {})

	func request_refined_tile_v7(tx: int, tz: int, budget_tris: int, quality_tier: String, focus_spec: Dictionary) -> Dictionary:
		var tkey: String = "%d,%d" % [tx, tz]
		call_log.append(tkey)
		call_counts_by_key[tkey] = int(call_counts_by_key.get(tkey, 0)) + 1
		last_focus_specs[tkey] = focus_spec.duplicate(true)

		if fail_transient_keys.has(tkey):
			return {
				"ok": false,
				"tile_x": tx,
				"tile_z": tz,
				"refined": false,
				"error": str(fail_transient_keys[tkey]),
			}

		if low_error_keys.has(tkey):
			return _make_tile_packet(tx, tz, 1, 200, 16, false, "low_error_interior", 0.5, "flat_%d_%d" % [tx, tz], quality_tier)

		if budget_tris <= 0:
			return _make_tile_packet(tx, tz, 1, 200, 16, false, "budget_exhausted", 0.5, "b0_%d_%d" % [tx, tz], quality_tier)

		if overflow_tri_keys.has(tkey):
			var over_tris: int = int(overflow_tri_keys[tkey])
			var opkt: Dictionary = _make_tile_packet(tx, tz, 1, 400, 16, true, "", 0.125, "over_%d_%d" % [tx, tz], quality_tier)
			opkt["output_visual_triangles"] = over_tris
			return opkt

		var target_vox: float = float(focus_spec.get("target_voxel_size_m", 0.125))
		var out_tris: int = int(custom_refined_tris.get(tkey, 1200))
		if out_tris > budget_tris:
			return _make_tile_packet(tx, tz, 1, 200, 16, false, "budget_exhausted", 0.5, "bcap_%d_%d" % [tx, tz], quality_tier)

		var col_tris: int = 16
		var out_lod: int = 1
		if corrupt_collider_keys.has(tkey):
			col_tris = 0
			out_lod = 0
		elif cross_lod_keys.has(tkey):
			col_tris = int(cross_lod_keys[tkey])
			out_lod = 0

		return _make_tile_packet(
			tx,
			tz,
			out_lod,
			out_tris,
			col_tris,
			true,
			"",
			target_vox,
			"ref_%d_%d_L%d_T%d" % [tx, tz, out_lod, out_tris],
			quality_tier
		)

	func _make_tile_packet(
		tx: int,
		tz: int,
		lod: int,
		tri_count: int,
		col_tri_count: int,
		is_refined: bool,
		fb_reason: String,
		finest_vox_m: float,
		digest_s: String,
		tier: String = "High"
	) -> Dictionary:
		var safe_tris: int = maxi(2, tri_count)
		var positions := PackedVector3Array()
		var normals := PackedVector3Array()
		var uvs := PackedVector2Array()
		var colors := PackedColorArray()
		var custom0 := PackedFloat32Array()
		var custom1 := PackedFloat32Array()
		var indices := PackedInt32Array()

		# Build a valid horizontal 32m x 32m ground plane subdivided into `safe_tris / 2` strips
		var strips: int = maxi(1, safe_tris / 2)
		var step_x: float = 32.0 / float(strips)
		for i: int in range(strips):
			var x0: float = float(i) * step_x
			var x1: float = x0 + step_x
			var base_v: int = positions.size()
			positions.append(Vector3(x0, 10.0, 0.0))
			positions.append(Vector3(x1, 10.0, 0.0))
			positions.append(Vector3(x1, 10.0, 32.0))
			positions.append(Vector3(x0, 10.0, 32.0))
			for _k: int in range(4):
				normals.append(Vector3.UP)
				uvs.append(Vector2(0.0, 0.0))
				colors.append(Color(0.55, 0.58, 0.45, 1.0))
				custom0.append(0.5)
				custom0.append(0.1)
				custom0.append(0.0)
				custom0.append(1.0)
				custom1.append(0.6)
				custom1.append(0.3)
				custom1.append(0.1)
				custom1.append(0.0)
			indices.append(base_v)
			indices.append(base_v + 1)
			indices.append(base_v + 2)
			indices.append(base_v)
			indices.append(base_v + 2)
			indices.append(base_v + 3)

		var col_faces := PackedVector3Array()
		if col_tri_count > 0:
			var c_strips: int = maxi(1, col_tri_count / 2)
			var c_step_x: float = 32.0 / float(c_strips)
			for ci: int in range(c_strips):
				var cx0: float = float(ci) * c_step_x
				var cx1: float = cx0 + c_step_x
				var p0 := Vector3(cx0, 10.0, 0.0)
				var p1 := Vector3(cx1, 10.0, 0.0)
				var p2 := Vector3(cx1, 10.0, 32.0)
				var p3 := Vector3(cx0, 10.0, 32.0)
				col_faces.append(p0)
				col_faces.append(p1)
				col_faces.append(p2)
				col_faces.append(p0)
				col_faces.append(p2)
				col_faces.append(p3)

		var actual_tris: int = indices.size() / 3
		return {
			"ok": true,
			"schema_version": 6 if (is_refined or not fb_reason.is_empty()) else 5,
			"tile_x": tx,
			"tile_z": tz,
			"lod": lod,
			"revision": {"terrain_edit_revision": revision},
			"digest": digest_s,
			"quality_tier": tier,
			"refined": is_refined,
			"fallback_used": not fb_reason.is_empty(),
			"fallback_reason": fb_reason,
			"finest_voxel_size_m": finest_vox_m,
			"max_walkable_deviation_m": 0.008 if is_refined else 0.0,
			"collider_parity_ok": true,
			"vertex_count": positions.size(),
			"triangle_count": actual_tris,
			"output_visual_triangles": actual_tris,
			"positions": positions,
			"normals": normals,
			"uvs": uvs,
			"colors": colors,
			"custom0": custom0,
			"custom1": custom1,
			"indices": indices,
			"collider_tris": col_faces,
		}


# ------------------------------------------------------------------------------
# Test Harness State
# ------------------------------------------------------------------------------

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0

var _stage: Node3D = null
var _mock_wg: MockV7WorldGenNode = null
var _mock_streamer: SeedTerrainStreamer = null
var _mock_stage_ticks: int = 0
var _mock_jolt_hits: int = 0
var _mock_jolt_misses: int = 0
var _mock_cross_lod_staging_seen: bool = false

var _rust_wg: Node = null
var _rust_horizon: Horizon = null
var _rust_streamer: SeedTerrainStreamer = null
var _v5_plan_json: String = ""
var _v5_plan_dict: Dictionary = {}
var _comp_pkt: Dictionary = {}
var _cameras_by_id: Dictionary = {}
var _cam_idx: int = 0
var _cam_pumps: int = 0
var _cam_started: bool = false
var _cam_focus_pos: Vector3 = Vector3.ZERO
var _cam_jolt_hits: int = 0
var _cam_jolt_misses: int = 0
var _hero_reports: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v07_refinement_scheduler: " + msg)


func _raycast_vertical(x: float, from_y: float, to_y: float, z: float) -> Dictionary:
	var space: PhysicsDirectSpaceState3D = root.world_3d.direct_space_state
	var q: PhysicsRayQueryParameters3D = PhysicsRayQueryParameters3D.create(
		Vector3(x, from_y, z),
		Vector3(x, to_y, z)
	)
	q.collide_with_areas = false
	q.collide_with_bodies = true
	return space.intersect_ray(q)


func _contains_emoji(text: String) -> bool:
	for i: int in range(text.length()):
		var cp: int = text.unicode_at(i)
		if (cp >= 0x1F300 and cp <= 0x1FAFF) or (cp >= 0x2600 and cp <= 0x27BF):
			return true
	return false


func _make_camera_xform(pos_a: Array, look_a: Array) -> Transform3D:
	var pos := Vector3(float(pos_a[0]), float(pos_a[1]), float(pos_a[2]))
	var target := Vector3(float(look_a[0]), float(look_a[1]), float(look_a[2]))
	var xf := Transform3D(Basis.IDENTITY, pos)
	if pos.distance_to(target) > 0.01:
		xf = xf.looking_at(target, Vector3.UP)
	return xf


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_hygiene_and_unit_budget_math()
			_phase = 1
		1:
			_phase_1_mock_stationary_starvation_focus_band_setup()
			_phase = 2
			_wait_frames = 1
		2:
			_phase_2_mock_stationary_pump_and_jolt_handoff()
		3:
			_phase_3_mock_teardown_and_zero_uplift_reason_check()
			_phase = 4
		4:
			_phase_4_live_rust_setup()
			if _rust_streamer == null:
				_phase = 6
			else:
				_phase = 5
		5:
			_phase_5_live_rust_hero_cameras_tick()
		6:
			_phase_6_teardown()
			_phase = 7
			_wait_frames = 3
		7:
			_phase_7_verify_zero_orphans_and_finish()
			_phase = 8
	return false


# ------------------------------------------------------------------------------
# Phase 0: Character Hygiene & Pure Net-Triangle-Delta Unit Tests
# ------------------------------------------------------------------------------

func _phase_0_hygiene_and_unit_budget_math() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var disp: String = DisplayServer.get_name().to_lower()
	_check(disp == "headless", "Must execute strictly --headless (got '%s')" % disp)

	# 1. Character hygiene check on all WP-070-D owned files
	var forbidden_middot: String = " " + String.chr(0x00B7) + " "
	var owned_files: Array[String] = [
		"res://scripts/seed_refinement_scheduler.gd",
		"res://scripts/seed_terrain_streamer.gd",
		"res://tests/headless_v07_refinement_scheduler.gd",
	]
	for fpath: String in owned_files:
		_check(FileAccess.file_exists(fpath), "Owned WP-070-D file exists: %s" % fpath)
		var txt: String = FileAccess.get_file_as_string(fpath)
		_check(not txt.contains(forbidden_middot), "Zero space-middot sequence in %s" % fpath)
		_check(not _contains_emoji(txt), "Zero emoji in %s" % fpath)

	# 2. Pure SeedRefinementScheduler net-triangle-delta enforcement (no fake 16000 floor!)
	var sched := SeedRefinementScheduler.new()
	sched.configure({
		"enabled": true,
		"quality_tier": "High",
		"revision": 0,
		"tile_tri_budget": 48000,
		"total_tri_budget": 250000,
	})

	# 2a. Budget completely exhausted (250000 / 250000) -> MUST deny (0 triangles, NOT 16000!)
	var b_full: Dictionary = sched.compute_budget_state({}, {}, 250000, 0)
	_check(int(b_full["remaining_global_tris"]) == 0, "Remaining budget == 0 at 250000/250000")
	var tb_full: Dictionary = sched.compute_tile_budget("0,0", 4000, b_full)
	_check(not bool(tb_full["allowed"]), "Exhausted budget MUST reject refinement (no unconditional 16000 floor)")
	_check(int(tb_full["tile_budget"]) == 0, "Exhausted budget tile_budget must be 0 (got %d)" % int(tb_full["tile_budget"]))
	_check(str(tb_full["reason"]) == "budget_exhausted", "Exhausted budget reason == budget_exhausted")

	# 2b. Over-budget (260000 / 250000) -> MUST deny
	var b_over: Dictionary = sched.compute_budget_state({}, {}, 260000, 0)
	var tb_over: Dictionary = sched.compute_tile_budget("0,0", 4000, b_over)
	_check(not bool(tb_over["allowed"]) and int(tb_over["tile_budget"]) == 0, "Over-budget state strictly denies refinement")

	# 2c. Partial headroom (240000 / 250000 -> 10000 headroom, tile replaces 4000 old tris -> 14000 max output)
	var b_part: Dictionary = sched.compute_budget_state({}, {}, 240000, 0)
	var tb_part: Dictionary = sched.compute_tile_budget("0,0", 4000, b_part)
	_check(bool(tb_part["allowed"]), "Partial headroom allows net-delta replacement")
	_check(int(tb_part["tile_budget"]) == 14000, "Net-delta tile_budget == old(4000) + remaining(10000) == 14000 (got %d)" % int(tb_part["tile_budget"]))
	_check(int(tb_part["max_net_delta"]) == 10000, "max_net_delta == 10000 (got %d)" % int(tb_part["max_net_delta"]))

	var nd_ok: Dictionary = sched.validate_net_delta(4000, 14000, b_part)
	_check(bool(nd_ok["ok"]) and int(nd_ok["net_delta"]) == 10000 and int(nd_ok["projected_after"]) == 250000, "Exact net delta +10000 passes at 250000 ceiling")
	var nd_bad: Dictionary = sched.validate_net_delta(4000, 14001, b_part)
	_check(not bool(nd_bad["ok"]) and str(nd_bad["reason"]) == "budget_overflow_rejected", "Net delta +10001 rejected as budget_overflow_rejected")

	# 2d. Multi-scale target voxel bands: 0-12m focus band targets 0.0625m on High/Ultra
	_check(is_equal_approx(SeedRefinementScheduler.target_voxel_size_for_distance(5.0, "High"), 0.0625), "0-12m High focus band targets 0.0625m")
	_check(is_equal_approx(SeedRefinementScheduler.target_voxel_size_for_distance(24.0, "High"), 0.125), "12-40m High near field targets 0.125m")
	_check(is_equal_approx(SeedRefinementScheduler.target_voxel_size_for_distance(65.0, "High"), 0.25), "40-100m High mid-near targets 0.25m")
	sched.clear()


# ------------------------------------------------------------------------------
# Phases 1-3: Mock Stationary Camera, Anti-Starvation, 0.0625m Focus-Band,
#             Budget Overflow Guard & Atomic Collision Handoff
# ------------------------------------------------------------------------------

func _phase_1_mock_stationary_starvation_focus_band_setup() -> void:
	_stage = Node3D.new()
	_stage.name = "HeadlessV07RefinementStage"
	root.add_child(_stage)

	_mock_wg = MockV7WorldGenNode.new()
	_mock_wg.name = "MockV7WorldGen"
	_stage.add_child(_mock_wg)

	# Configure deterministic edge-case tiles around focus (16.0, 10.0, 16.0) -> tile (0, 0):
	# - (0, 0): transient failing tile (tests cooldown + max retries + zero queue starvation)
	# - (1, 0): focus-band / seating tile (0.0625m or 0.125m high-priority uplift)
	# - (-1, 0): flat interior tile returning low_error_interior (terminal skip, no re-queue)
	# - (0, 1): oversized output packet exceeding global budget (rejected by net-delta guard)
	# - (0, -1): cross-LOD heavy collider (>1200 tris -> staged time-sliced Jolt atomic handoff!)
	# - (1, 1): corrupt zero-collider packet (atomic swap safety must refuse and preserve live collider!)
	_mock_wg.fail_transient_keys["0,0"] = "simulated_transient_io_err"
	_mock_wg.low_error_keys["-1,0"] = true
	_mock_wg.overflow_tri_keys["0,1"] = 50000
	_mock_wg.cross_lod_keys["0,-1"] = 2400
	_mock_wg.corrupt_collider_keys["1,1"] = true

	_mock_streamer = SeedTerrainStreamer.new()
	_mock_streamer.name = "MockSeedTerrainStreamer"
	_stage.add_child(_mock_streamer)

	var mock_plan: Dictionary = {
		"boundsXZ": [-128.0, -128.0, 128.0, 128.0],
		"parcels": [
			{"id": "p_focus", "polygonXZ": [[0.0, 0.0], [64.0, 0.0], [64.0, 64.0], [0.0, 64.0]]},
			{"id": "p_south", "polygonXZ": [[0.0, -32.0], [32.0, -32.0], [32.0, 0.0], [0.0, 0.0]]},
		],
	}
	var mock_comp: Dictionary = {
		"ok": true,
		"schema_version": 6,
		"packet_hash": "mock_v07_hash",
		"blocks": [
			{"block_id": "blk_focus", "polygon_xz": [[32.0, 0.0], [64.0, 0.0], [64.0, 32.0], [32.0, 32.0]]},
		],
	}

	var cfg: Dictionary = _mock_streamer.configure_relief_v6(
		_mock_wg,
		mock_plan,
		mock_comp,
		null,
		null,
		null,
		{
			"seed": TEST_WORLD_SEED,
			"quality_tier": "High",
			"near_field_radius_tiles": 1,
			"lod1_radius": 1,
			"lod2_radius": 2,
			"lod3_radius": 2,
			"refined_tile_budget_tris": 4000,
			"refined_total_budget_tris": 12000,
			"refinement_max_retries": 2,
			"refinement_cooldown_pumps": 2,
		}
	)
	_check(bool(cfg.get("ok", false)) and bool(cfg.get("v6_active", false)), "Mock configure_relief_v6 activated")

	# Establish the two predecessor tiles before the measured handoffs.
	# The streaming pump only builds exact underfoot support synchronously.
	for source: Vector3i in [Vector3i(0, -1, 1), Vector3i(1, 1, 2)]:
		var packet: Dictionary = _mock_wg.build_relief_tile_sync(source.x, source.y, source.z)
		var install: Dictionary = _mock_streamer.install_tile_packet_compat(packet)
		_check(bool(install.get("ok", false)) and is_instance_valid(_mock_streamer.get_chunk_node(source.x, source.y)),
			"Mock predecessor mounted at tile %d,%d" % [source.x, source.y])

	# Request focus ONCE (camera remains 100% stationary for all pumps!)
	var cam_xf := Transform3D(Basis.IDENTITY, Vector3(26.0, 11.6, 16.0)).looking_at(Vector3(48.0, 10.0, 16.0), Vector3.UP)
	_mock_streamer.request_visual_focus(cam_xf, 72.0, DEFAULT_VP_SIZE)
	_check(_mock_streamer.has_pending_visual_work(), "Immediately after request_visual_focus, has_pending_visual_work() == true")

	# Initial pump mounts exact underfoot synchronously.
	var p0: Dictionary = _mock_streamer.pump_visual_work(4.0)
	_check(bool(p0.get("ok", false)), "Mock initial pump_visual_work succeeded")
	_mock_stage_ticks = 1
	_mock_jolt_hits = 0
	_mock_jolt_misses = 0


func _phase_2_mock_stationary_pump_and_jolt_handoff() -> void:
	_mock_cross_lod_staging_seen = _mock_cross_lod_staging_seen or _mock_streamer.is_tile_staging(0, -1)
	# Fire live Jolt raycasts at (0, -1) (cross-LOD staged tile) & (1, 1) (corrupt collider test) & (0, 0) (underfoot) EVERY frame!
	for probe_xz: Vector2 in [Vector2(16.0, 16.0), Vector2(16.0, -16.0), Vector2(48.0, 48.0)]:
		var hit: Dictionary = _raycast_vertical(probe_xz.x, 40.0, -20.0, probe_xz.y)
		if hit.is_empty():
			_mock_jolt_misses += 1
		else:
			_mock_jolt_hits += 1

	if _mock_streamer.has_pending_visual_work() and _mock_stage_ticks < 80:
		_mock_streamer.pump_visual_work(3.0)
		_mock_stage_ticks += 1
		return

	var rd: Dictionary = _mock_streamer.get_visual_readiness()
	var base_sec: Dictionary = rd.get("base_requests", {}) as Dictionary
	var ref_sec: Dictionary = rd.get("refinement_candidates", {}) as Dictionary
	var stg_sec: Dictionary = rd.get("staged_commits", {}) as Dictionary
	var col_sec: Dictionary = rd.get("collision_handoff", {}) as Dictionary
	var fol_sec: Dictionary = rd.get("foliage_stability", {}) as Dictionary
	var hz_sec: Dictionary = rd.get("horizon_stability", {}) as Dictionary

	# Verify all 6 separate telemetry categories are present & converged
	for req_sec: String in ["base_requests", "refinement_candidates", "staged_commits", "collision_handoff", "foliage_stability", "horizon_stability"]:
		_check(rd.has(req_sec) and (rd[req_sec] is Dictionary), "get_visual_readiness() exposes separate '%s' section" % req_sec)

	_check(not _mock_streamer.has_pending_visual_work(), "Stationary mock camera converged: has_pending_visual_work() == false (ticks=%d, blocking=%s)" % [_mock_stage_ticks, str(rd.get("blocking_reasons", []))])
	_check(bool(rd.get("ready", false)), "Stationary mock camera get_visual_readiness().ready == true")
	_check(bool(base_sec.get("ready", false)), "Mock base_requests.ready == true")
	_check(bool(ref_sec.get("ready", false)), "Mock refinement_candidates.ready == true")
	_check(bool(stg_sec.get("ready", false)), "Mock staged_commits.ready == true")
	_check(bool(col_sec.get("ready", false)), "Mock collision_handoff.ready == true")
	_check(bool(fol_sec.get("ready", false)), "Mock foliage_stability.ready == true")
	_check(bool(hz_sec.get("ready", false)), "Mock horizon_stability.ready == true")

	# Verify anti-starvation & bounded retries for failing tile (0,0)
	var fails: Dictionary = ref_sec.get("per_tile_failures", {}) as Dictionary
	_check(int(ref_sec.get("starvation_events", -1)) == 0, "Zero queue starvation events (got %d)" % int(ref_sec.get("starvation_events", -1)))
	_check(int(_mock_wg.call_counts_by_key.get("0,0", 0)) == 2, "Transiently failing tile (0,0) retried exactly max_retries=2 times (got %d)" % int(_mock_wg.call_counts_by_key.get("0,0", 0)))
	_check(fails.has("0,0") and str((fails["0,0"] as Dictionary).get("reason", "")).begins_with("max_retries_exceeded:"), "Tile (0,0) failure recorded with explicit max_retries_exceeded reason: %s" % str(fails.get("0,0", {})))
	# Verify (0,0) was NEVER attempted twice in a row while other tiles existed
	var consec_00: int = 0
	for ci: int in range(1, _mock_wg.call_log.size()):
		if _mock_wg.call_log[ci] == "0,0" and _mock_wg.call_log[ci - 1] == "0,0":
			consec_00 += 1
	_check(consec_00 == 0, "Failing tile (0,0) NEVER called consecutively ahead of valid tiles (consec=%d, log=%s)" % [consec_00, str(_mock_wg.call_log)])

	# Verify flat interior tile (-1,0) terminally skipped after 1 attempt
	_check(int(_mock_wg.call_counts_by_key.get("-1,0", 0)) == 1, "Low-error tile (-1,0) evaluated once and terminally skipped (got %d)" % int(_mock_wg.call_counts_by_key.get("-1,0", 0)))
	_check(fails.has("-1,0") and str((fails["-1,0"] as Dictionary).get("reason", "")) == "low_error_interior", "Tile (-1,0) records explicit low_error_interior reason")

	# Verify focus-band 0.0625m tile (1,0) was refined!
	var per_status: Dictionary = ref_sec.get("per_tile_status", {}) as Dictionary
	var st_10: Dictionary = per_status.get("1,0", {}) as Dictionary
	_check(bool(st_10.get("refined", false)), "Focus-band tile (1,0) refined despite (0,0) failure")
	_check(is_equal_approx(float(st_10.get("finest_voxel_size_m", 1.0)), 0.0625), "Focus-band tile (1,0) achieved 0.0625m voxel size (got %.4f)" % float(st_10.get("finest_voxel_size_m", 1.0)))
	_check(int(ref_sec.get("focus_band_refined_tiles", 0)) >= 1, "focus_band_refined_tiles >= 1")

	# Verify cross-LOD staged tile (0,-1) completed atomically with ZERO Jolt misses
	var st_0m1: Dictionary = per_status.get("0,-1", {}) as Dictionary
	_check(_mock_cross_lod_staging_seen, "Cross-LOD replacement spent a measured tick staging beside the existing collider")
	_check(bool(st_0m1.get("refined", false)), "Cross-LOD staged tile (0,-1) refined atomically")
	_check(_mock_jolt_misses == 0 and _mock_jolt_hits >= 9, "Zero Jolt raycast misses across staged atomic handoff & corrupt-collider refusal (hits=%d, misses=%d)" % [_mock_jolt_hits, _mock_jolt_misses])
	_check(int(col_sec.get("collision_gap_frames", -1)) == 0, "Mock collision_gap_frames == 0")
	_check(int(col_sec.get("missing_collider_tiles", -1)) == 0, "Mock missing_collider_tiles == 0 (corrupt-collider swap safely refused)")

	# Verify net triangle delta budget enforcement rejected oversized tile (0,1) & kept total <= 12000
	_check(int(ref_sec.get("budget_overflow_rejections", 0)) >= 1, "Oversized tile (0,1) triggered budget_overflow_rejections >= 1 (got %d)" % int(ref_sec.get("budget_overflow_rejections", 0)))
	_check(fails.has("0,1") and str((fails["0,1"] as Dictionary).get("reason", "")) == "budget_overflow_rejected", "Tile (0,1) recorded explicit budget_overflow_rejected reason")
	_check(int(base_sec.get("terrain_tris", 999999)) <= 12000, "Global terrain_tris=%d stayed strictly <= 12000 budget" % int(base_sec.get("terrain_tris", 999999)))

	_phase = 3


func _phase_3_mock_teardown_and_zero_uplift_reason_check() -> void:
	# Verify zero-uplift camera ALWAYS provides concrete zero_uplift_reason (never silent zero!)
	var zero_streamer := SeedTerrainStreamer.new()
	zero_streamer.name = "ZeroBudgetProbeStreamer"
	_stage.add_child(zero_streamer)
	zero_streamer.configure_relief_v6(
		_mock_wg,
		{"boundsXZ": [-64.0, -64.0, 64.0, 64.0]},
		{"ok": true, "schema_version": 6, "packet_hash": "zero_hash", "blocks": []},
		null,
		null,
		null,
		{
			"seed": TEST_WORLD_SEED,
			"quality_tier": "High",
			"near_field_radius_tiles": 1,
			"lod1_radius": 1,
			"lod2_radius": 1,
			"lod3_radius": 1,
			"refined_tile_budget_tris": 4000,
			"refined_total_budget_tris": 0,
		}
	)
	zero_streamer.request_visual_focus(Transform3D(Basis.IDENTITY, Vector3(16.0, 11.6, 16.0)), 72.0, DEFAULT_VP_SIZE)
	for _i: int in range(16):
		if not zero_streamer.has_pending_visual_work():
			break
		zero_streamer.pump_visual_work(4.0)
	var zrd: Dictionary = zero_streamer.get_visual_readiness()
	var zref: Dictionary = zrd.get("refinement_candidates", {}) as Dictionary
	_check(bool(zrd.get("ready", false)), "Zero-budget camera settles cleanly without spinning")
	_check(int(zref.get("refined_tiles", -1)) == 0, "Zero-budget camera refines 0 tiles")
	_check(str(zref.get("zero_uplift_reason", "")) == "budget_exhausted", "Zero-budget camera reports explicit zero_uplift_reason='budget_exhausted' (got '%s')" % str(zref.get("zero_uplift_reason", "")))
	_check(not (zref.get("per_tile_failures", {}) as Dictionary).is_empty(), "Zero-budget camera reports concrete per-tile failure reasons")

	zero_streamer.clear_terrain()
	_stage.remove_child(zero_streamer)
	zero_streamer.free()

	_mock_streamer.clear_terrain()
	_stage.remove_child(_mock_streamer)
	_mock_streamer.free()
	_mock_streamer = null

	_stage.remove_child(_mock_wg)
	_mock_wg.free()
	_mock_wg = null


# ------------------------------------------------------------------------------
# Phases 4-5: Full Live Rust SeedWorldGenNode Integration across H1, H2, H3, Market
# ------------------------------------------------------------------------------

func _phase_4_live_rust_setup() -> void:
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "Compiled Rust SeedWorldGenNode must be loaded")
	if not ClassDB.class_exists(&"SeedWorldGenNode"):
		return

	_v5_plan_json = FileAccess.get_file_as_string(RELIEF_V5_PATH)
	var comp_json: String = FileAccess.get_file_as_string(COMPOSITION_V6_PATH)
	var tour_json: String = FileAccess.get_file_as_string(TOUR_V07_PATH)
	_check(not _v5_plan_json.is_empty() and not comp_json.is_empty() and not tour_json.is_empty(), "Loaded relief v05, composition v06, and visual_tour_v07 JSONs")

	var p_v5: Variant = JSON.parse_string(_v5_plan_json)
	var p_tour: Variant = JSON.parse_string(tour_json)
	_check(p_v5 is Dictionary and p_tour is Dictionary, "Parsed relief v05 and visual_tour_v07 JSONs")
	if not (p_v5 is Dictionary and p_tour is Dictionary):
		return
	_v5_plan_dict = p_v5 as Dictionary
	for c_raw: Variant in ((p_tour as Dictionary).get("cameras", []) as Array):
		if c_raw is Dictionary:
			var cd: Dictionary = c_raw as Dictionary
			_cameras_by_id[str(cd.get("id", ""))] = cd
	for cid: String in HERO_CAMERA_IDS:
		_check(_cameras_by_id.has(cid), "Hero camera '%s' present in visual_tour_v07.json" % cid)

	_rust_wg = ClassDB.instantiate(&"SeedWorldGenNode") as Node
	_rust_wg.name = "LiveRustSeedWorldGen"
	_stage.add_child(_rust_wg)

	var comp_v: Variant = _rust_wg.call("build_composition_packet", comp_json, TEST_WORLD_SEED)
	_check(comp_v is Dictionary and bool((comp_v as Dictionary).get("ok", false)), "Live Rust build_composition_packet succeeded")
	if not (comp_v is Dictionary and bool((comp_v as Dictionary).get("ok", false))):
		return
	_comp_pkt = comp_v as Dictionary

	_rust_horizon = Horizon.new()
	_rust_horizon.name = "LiveV07Horizon"
	_stage.add_child(_rust_horizon)

	_rust_streamer = SeedTerrainStreamer.new()
	_rust_streamer.name = "LiveRustTerrainStreamer"
	_stage.add_child(_rust_streamer)

	var cfg: Dictionary = _rust_streamer.configure_relief_v6(
		_rust_wg,
		_v5_plan_dict,
		_comp_pkt,
		_rust_horizon,
		null,
		null,
		{
			"seed": TEST_WORLD_SEED,
			"plan_json": _v5_plan_json,
			"quality_tier": "High",
			"worker_threads": 4,
			"horizon_world_root": _stage,
		}
	)
	_check(bool(cfg.get("ok", false)) and bool(cfg.get("v6_active", false)), "Live Rust SeedTerrainStreamer.configure_relief_v6 succeeded")
	_cam_idx = 0
	_cam_started = false


func _phase_5_live_rust_hero_cameras_tick() -> void:
	if _cam_idx >= HERO_CAMERA_IDS.size():
		_phase = 6
		return

	var cid: String = HERO_CAMERA_IDS[_cam_idx]
	var cam_dict: Dictionary = _cameras_by_id.get(cid, {}) as Dictionary
	if cam_dict.is_empty():
		_cam_idx += 1
		_cam_started = false
		return

	if not _cam_started:
		var pos_a: Array = cam_dict.get("pos", [0.0, 0.0, 0.0]) as Array
		var look_a: Array = cam_dict.get("look_at", [0.0, 0.0, -10.0]) as Array
		var fov_deg: float = float(cam_dict.get("fov_deg", 72.0))
		var cam_xf: Transform3D = _make_camera_xform(pos_a, look_a)
		_cam_focus_pos = cam_xf.origin
		_cam_pumps = 0
		_cam_jolt_hits = 0
		_cam_jolt_misses = 0
		_cam_started = true

		# Stationary camera focus call ONCE per hero camera!
		_rust_streamer.request_visual_focus(cam_xf, fov_deg, DEFAULT_VP_SIZE)
		_check(_rust_streamer.has_pending_visual_work(), "[%s] has_pending_visual_work() == true right after request_visual_focus" % cid)
		var first_step: Dictionary = _rust_streamer.pump_visual_work(8.0)
		_check(bool(first_step.get("ok", false)), "[%s] initial pump_visual_work succeeded" % cid)
		_cam_pumps += 1
		return

	# Fire live Jolt raycast underfoot on EVERY physics frame while stationary camera pumps!
	var hit: Dictionary = _raycast_vertical(_cam_focus_pos.x, _cam_focus_pos.y + 120.0, _cam_focus_pos.y - 160.0, _cam_focus_pos.z)
	if hit.is_empty():
		_cam_jolt_misses += 1
	else:
		_cam_jolt_hits += 1

	if _rust_streamer.has_pending_visual_work() and _cam_pumps < 600:
		var step: Dictionary = _rust_streamer.pump_visual_work(8.0)
		_cam_pumps += 1
		var rd_mid: Dictionary = step.get("readiness", {}) as Dictionary
		var b_mid: Dictionary = rd_mid.get("base_requests", {}) as Dictionary
		var s_mid: Dictionary = rd_mid.get("staged_commits", {}) as Dictionary
		# Brief yield only while Rust background base workers are computing
		if int(b_mid.get("inflight_tiles", 0)) > 0 and int(s_mid.get("ready_to_commit", 0)) == 0 and int(s_mid.get("staging_tiles", 0)) == 0 and int(step.get("evaluated_candidates", 0)) == 0:
			OS.delay_msec(15)
		return

	# Stationary camera finished pumping -> audit ALL acceptance conditions for this hero camera!
	var rd: Dictionary = _rust_streamer.get_visual_readiness()
	var base_sec: Dictionary = rd.get("base_requests", {}) as Dictionary
	var ref_sec: Dictionary = rd.get("refinement_candidates", {}) as Dictionary
	var stg_sec: Dictionary = rd.get("staged_commits", {}) as Dictionary
	var col_sec: Dictionary = rd.get("collision_handoff", {}) as Dictionary
	var hz_sec: Dictionary = rd.get("horizon_stability", {}) as Dictionary

	var refined_count: int = int(ref_sec.get("refined_tiles", 0))
	var total_cands: int = int(ref_sec.get("total_candidates", 0))
	var finest_vox: float = float(ref_sec.get("finest_voxel_size_m", 0.0))
	var seat_elig: int = int(ref_sec.get("seating_eligible_candidates", 0))
	var seat_ref: int = int(ref_sec.get("seating_refined_candidates", 0))
	var seat_cov: float = float(ref_sec.get("seating_coverage_ratio", 0.0))
	var terrain_tris: int = int(base_sec.get("terrain_tris", 0))
	var budget_total: int = int(ref_sec.get("budget_total_tris", 250000))
	var zero_reason: String = str(ref_sec.get("zero_uplift_reason", ""))
	var fail_counts: Dictionary = ref_sec.get("failure_reason_counts", {}) as Dictionary

	_check(not _rust_streamer.has_pending_visual_work(), "[%s] Stationary camera converged cleanly (pumps=%d, blocking=%s)" % [cid, _cam_pumps, str(rd.get("blocking_reasons", []))])
	_check(bool(rd.get("ready", false)), "[%s] get_visual_readiness().ready == true" % cid)
	_check(bool(base_sec.get("ready", false)), "[%s] base_requests.ready == true" % cid)
	_check(bool(ref_sec.get("ready", false)), "[%s] refinement_candidates.ready == true" % cid)
	_check(bool(stg_sec.get("ready", false)), "[%s] staged_commits.ready == true" % cid)
	_check(bool(col_sec.get("ready", false)), "[%s] collision_handoff.ready == true" % cid)
	_check(bool(hz_sec.get("ready", false)) and bool(hz_sec.get("built", false)), "[%s] horizon_stability.ready == true & built == true" % cid)

	# Must achieve REAL refinement uplift (fixing the v0.6 1, 1, 0, 0 stall!) OR explicit non-empty reason
	_check(total_cands >= 9, "[%s] Near-field candidate window populated (total_candidates=%d)" % [cid, total_cands])
	_check(refined_count >= 2, "[%s] Real stationary refinement uplift achieved (refined_tiles=%d, zero_reason='%s', skips=%s)" % [cid, refined_count, zero_reason, str(fail_counts)])
	_check(finest_vox > 0.0 and finest_vox <= 0.125 + 1e-4, "[%s] Achieved true 0.125m (or finer) voxel refinement (finest=%.4fm)" % [cid, finest_vox])
	_check(seat_cov >= 0.95, "[%s] Budget-eligible high-error seating coverage >= 95%% (got %.1f%% = %d/%d)" % [cid, seat_cov * 100.0, seat_ref, seat_elig])

	# Strict net-triangle-delta global budget compliance & zero collision gaps / starvation
	_check(terrain_tris > 0 and terrain_tris <= budget_total, "[%s] Global terrain_tris=%d strictly <= budget %d" % [cid, terrain_tris, budget_total])
	_check(int(ref_sec.get("starvation_events", -1)) == 0, "[%s] starvation_events == 0" % cid)
	_check(int(col_sec.get("collision_gap_frames", -1)) == 0, "[%s] collision_gap_frames == 0" % cid)
	_check(int(col_sec.get("underfoot_missing_count", -1)) == 0, "[%s] underfoot_missing_count == 0" % cid)
	_check(_cam_jolt_misses == 0 and _cam_jolt_hits >= 1, "[%s] Live Jolt vertical raycast misses == 0 across stationary refinement (hits=%d, misses=%d)" % [cid, _cam_jolt_hits, _cam_jolt_misses])

	_hero_reports[cid] = {
		"pumps": _cam_pumps,
		"loaded_tiles": int(base_sec.get("loaded_tiles", 0)),
		"total_candidates": total_cands,
		"refined_tiles": refined_count,
		"refined_tiles_total": int(ref_sec.get("refined_tiles_total", 0)),
		"finest_voxel_size_m": snappedf(finest_vox, 0.0001),
		"seating_refined": seat_ref,
		"seating_eligible": seat_elig,
		"seating_coverage_pct": snappedf(seat_cov * 100.0, 0.1),
		"terrain_tris": terrain_tris,
		"budget_remaining_tris": int(ref_sec.get("budget_remaining_tris", 0)),
		"net_refined_delta_tris": int(ref_sec.get("budget_net_refined_delta_tris", 0)),
		"failure_reason_counts": fail_counts,
		"jolt_hits": _cam_jolt_hits,
		"jolt_misses": _cam_jolt_misses,
	}

	_cam_idx += 1
	_cam_started = false


# ------------------------------------------------------------------------------
# Phases 6-7: Clean Teardown & Zero-Orphan Verification
# ------------------------------------------------------------------------------

func _phase_6_teardown() -> void:
	if _rust_streamer != null and is_instance_valid(_rust_streamer):
		_rust_streamer.clear_terrain()
		if _rust_streamer.get_parent() != null:
			_rust_streamer.get_parent().remove_child(_rust_streamer)
		_rust_streamer.free()
	_rust_streamer = null

	if _rust_horizon != null and is_instance_valid(_rust_horizon):
		_rust_horizon.detach_from_world()
		if _rust_horizon.get_parent() != null:
			_rust_horizon.get_parent().remove_child(_rust_horizon)
		_rust_horizon.free()
	_rust_horizon = null

	if _rust_wg != null and is_instance_valid(_rust_wg):
		if _rust_wg.get_parent() != null:
			_rust_wg.get_parent().remove_child(_rust_wg)
		_rust_wg.free()
	_rust_wg = null

	if _stage != null and is_instance_valid(_stage):
		if _stage.get_parent() != null:
			_stage.get_parent().remove_child(_stage)
		_stage.free()
	_stage = null

	_v5_plan_dict.clear()
	_comp_pkt.clear()
	_cameras_by_id.clear()


func _phase_7_verify_zero_orphans_and_finish() -> void:
	var after_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = after_orphans - _baseline_orphans
	_check(orphan_delta == 0, "Zero orphan nodes after full teardown (baseline=%d, after=%d, delta=%d)" % [_baseline_orphans, after_orphans, orphan_delta])

	print("WP070D_HERO_CAMERAS ", JSON.stringify(_hero_reports))
	if _failures.is_empty():
		print("PASS headless_v07_refinement_scheduler checks=%d failures=0 orphan_delta=%d" % [_checks, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_v07_refinement_scheduler checks=%d failures=%d orphan_delta=%d" % [_checks, _failures.size(), orphan_delta])
		for f: String in _failures:
			printerr("  - " + f)
		quit(1)
