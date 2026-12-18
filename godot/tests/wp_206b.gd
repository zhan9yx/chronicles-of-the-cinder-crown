extends SceneTree

## H-level headless verification harness for ticket 206B.
## Verifies:
## 1. FluidTilePool negative coordinates & half-open [min, max) cell ownership.
## 2. Stacked vertical layers at identical (x, z) with distinct y or domain.
## 3. Quality-tier tile budgets (low=8, medium=16, high=32, ultra=64).
## 4. Full-pool rejection without overwriting or evicting existing active tiles.
## 5. Empty-domain 0 active tiles and strict lifecycle state transitions.

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var ok: bool = true
	if ok:
		ok = _case_negative_coords_and_half_open_bounds()
	if ok:
		ok = _case_stacked_layers_same_xz()
	if ok:
		ok = _case_quality_tier_budget_caps()
	if ok:
		ok = _case_full_pool_rejects_without_overwriting_active()
	if ok:
		ok = _case_empty_domain_zero_tiles_and_lifecycle()

	if ok:
		print("PASS 206b %d" % _cases_passed)
		quit(0)
	else:
		printerr("FAIL 206b %s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _case_negative_coords_and_half_open_bounds() -> bool:
	if FluidTilePool.div_euclid(0, 16) != 0 or FluidTilePool.rem_euclid(0, 16) != 0:
		return _fail("euclid_zero_mismatch")
	if FluidTilePool.div_euclid(-1, 16) != -1 or FluidTilePool.rem_euclid(-1, 16) != 15:
		return _fail("euclid_neg1_mismatch")
	if FluidTilePool.div_euclid(-16, 16) != -1 or FluidTilePool.rem_euclid(-16, 16) != 0:
		return _fail("euclid_neg16_mismatch")
	if FluidTilePool.div_euclid(-17, 16) != -2 or FluidTilePool.rem_euclid(-17, 16) != 15:
		return _fail("euclid_neg17_mismatch")

	var pool: FluidTilePool = FluidTilePool.new("medium", 16)
	var req_neg: Dictionary = pool.request_tile(0, 0, -1, -1, -1, 10, 1)
	var req_pos: Dictionary = pool.request_tile(0, 0, 0, 0, 0, 10, 1)
	if not bool(req_neg.get("accepted", false)) or not bool(req_pos.get("accepted", false)):
		return _fail("negative_or_positive_tile_request_failed")

	var k_neg: String = str(req_neg.get("key", ""))
	var k_pos: String = str(req_pos.get("key", ""))
	if not pool.transition_tile(k_neg, FluidTilePool.STATE_ACTIVE, 2):
		return _fail("neg_tile_activation_failed")
	if not pool.transition_tile(k_pos, FluidTilePool.STATE_ACTIVE, 2):
		return _fail("pos_tile_activation_failed")

	# Cell (-1, -1, -1) belongs strictly to tile (-1, -1, -1); cell (0, 0, 0) to tile (0, 0, 0).
	var owner_neg: Dictionary = pool.find_owner_tile_for_cell(Vector3i(-1, -1, -1), 0, 0)
	var owner_pos: Dictionary = pool.find_owner_tile_for_cell(Vector3i(0, 0, 0), 0, 0)
	if str(owner_neg.get("key", "")) != k_neg:
		return _fail("cell_neg1_wrong_owner")
	if str(owner_pos.get("key", "")) != k_pos:
		return _fail("cell_zero_wrong_owner")

	# Half-open upper bound (0, 0, 0) must NOT be contained in tile (-1, -1, -1) interior.
	var neg_tile: Dictionary = pool.get_tile(k_neg)
	var neg_interior: Dictionary = neg_tile.get("interior", {}) as Dictionary
	if FluidTilePool.bounds_contain_cell(neg_interior, Vector3i(0, 0, 0)):
		return _fail("half_open_upper_bound_leaked")

	_cases_passed += 1
	return true


func _case_stacked_layers_same_xz() -> bool:
	var pool: FluidTilePool = FluidTilePool.new("medium", 16)
	var desired: Array = [
		{"domain": 0, "level": 0, "x": 0, "y": 0, "z": 0, "owner": 1},
		{"domain": 0, "level": 0, "x": 0, "y": -2, "z": 0, "owner": 1},
		{"domain": 1, "level": 0, "x": 0, "y": 0, "z": 0, "owner": 2},
	]
	pool.sync_desired_tiles(desired, 1)
	var stats: Dictionary = pool.sync_desired_tiles(desired, 2)
	if int(stats.get("active_tiles", -1)) != 3:
		return _fail("expected_3_stacked_active_tiles_got_%d" % int(stats.get("active_tiles", -1)))

	var k_river: String = FluidTilePool.make_tile_key(0, 0, 0, 0, 0)
	var k_cave: String = FluidTilePool.make_tile_key(0, 0, 0, -2, 0)
	var k_container: String = FluidTilePool.make_tile_key(1, 0, 0, 0, 0)
	if not (pool.has_tile(k_river) and pool.has_tile(k_cave) and pool.has_tile(k_container)):
		return _fail("stacked_layer_keys_missing")

	_cases_passed += 1
	return true


func _case_quality_tier_budget_caps() -> bool:
	var pool: FluidTilePool = FluidTilePool.new("low", 16)
	if int(pool.get_budget_config().get("max_active_tiles", -1)) != 8:
		return _fail("low_tier_cap_not_8")

	pool.configure_quality_tier("medium")
	if int(pool.get_budget_config().get("max_active_tiles", -1)) != 16:
		return _fail("medium_tier_cap_not_16")

	pool.configure_quality_tier("high")
	if int(pool.get_budget_config().get("max_active_tiles", -1)) != 32:
		return _fail("high_tier_cap_not_32")

	pool.configure_quality_tier("ultra")
	if int(pool.get_budget_config().get("max_active_tiles", -1)) != 64:
		return _fail("ultra_tier_cap_not_64")

	if FluidTilePool.compute_halo_cells(0.30, 0.125) != 5:
		return _fail("halo_cells_calculation_mismatch")

	_cases_passed += 1
	return true


func _case_full_pool_rejects_without_overwriting_active() -> bool:
	var pool: FluidTilePool = FluidTilePool.new("low", 16)
	pool.set_custom_budget(2, 4096, 8192, "test_cap_2")

	var r_a: Dictionary = pool.request_tile(0, 0, 0, 0, 0, 100, 1)
	var r_b: Dictionary = pool.request_tile(0, 0, 1, 0, 0, 101, 1)
	if not bool(r_a.get("accepted", false)) or not bool(r_b.get("accepted", false)):
		return _fail("initial_two_tiles_rejected")

	var k_a: String = str(r_a.get("key", ""))
	var k_b: String = str(r_b.get("key", ""))
	pool.transition_tile(k_a, FluidTilePool.STATE_ACTIVE, 2)
	pool.transition_tile(k_b, FluidTilePool.STATE_ACTIVE, 2)

	# 3rd tile must be rejected cleanly with pool_full while preserving k_a and k_b.
	var r_c: Dictionary = pool.request_tile(0, 0, 2, 0, 0, 102, 3)
	if bool(r_c.get("accepted", true)):
		return _fail("third_tile_should_be_rejected_when_full")
	if str(r_c.get("reason", "")) != "pool_full":
		return _fail("expected_pool_full_reason")

	var stats: Dictionary = pool.get_pool_stats()
	if not bool(stats.get("pool_full", false)):
		return _fail("pool_full_stat_not_true")
	if int(stats.get("active_tiles", -1)) != 2:
		return _fail("active_tiles_corrupted_after_full_rejection")
	if int(stats.get("deferred_count", -1)) != 1:
		return _fail("deferred_count_not_1")
	if str(pool.get_tile(k_a).get("state", "")) != FluidTilePool.STATE_ACTIVE:
		return _fail("tile_a_overwritten")
	if str(pool.get_tile(k_b).get("state", "")) != FluidTilePool.STATE_ACTIVE:
		return _fail("tile_b_overwritten")

	_cases_passed += 1
	return true


func _case_empty_domain_zero_tiles_and_lifecycle() -> bool:
	var pool: FluidTilePool = FluidTilePool.new("medium", 16)
	var empty_stats: Dictionary = pool.sync_desired_tiles([], 1)
	if int(empty_stats.get("active_tiles", -1)) != 0 or int(empty_stats.get("resident_tiles", -1)) != 0:
		return _fail("empty_domain_must_have_zero_tiles")

	# Verify illegal transition rejection and legal warming -> reclaiming abort.
	var r1: Dictionary = pool.request_tile(0, 0, 3, 0, 0, 5, 2)
	var k1: String = str(r1.get("key", ""))
	if pool.transition_tile(k1, FluidTilePool.STATE_HANDING_OFF, 3):
		return _fail("illegal_warming_to_handing_off_allowed")
	if not pool.transition_tile(k1, FluidTilePool.STATE_RECLAIMING, 3):
		return _fail("legal_warming_to_reclaiming_abort_failed")
	if not pool.transition_tile(k1, FluidTilePool.STATE_IDLE, 4):
		return _fail("legal_reclaiming_to_idle_failed")

	var final_stats: Dictionary = pool.get_pool_stats()
	if int(final_stats.get("resident_tiles", -1)) != 0:
		return _fail("resident_tiles_not_zero_after_reclaim")
	if int(final_stats.get("reclaimed_total", -1)) != 1:
		return _fail("reclaimed_total_not_1")

	_cases_passed += 1
	return true
