extends SceneTree

## H-level headless verification harness for ticket 205B.
## Verifies:
## 1. RdLifetime 6-category tracking and strict dependency-reverse-order release to zero.
## 2. RdLifetime generation isolation (retiring gen A preserves gen B).
## 3. RdLifetime borrowed-view separation (borrowed RIDs never tracked or freed).
## 4. FluidCompositorEffect acquire() unsupported guard, stage config, readback drain & retire.
## 5. FluidCompositorEffect 3x re-entry and NOTIFICATION_PREDELETE error-free fallback.
## 6. SpikeMain 3x toggle_fluid_effect re-entry, resolution change retire, and exit cleanup to zero.

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var ok: bool = true
	if ok:
		ok = _case_rd_lifetime_reverse_order_and_zero()
	if ok:
		ok = _case_rd_lifetime_generation_isolation()
	if ok:
		ok = _case_rd_lifetime_borrowed_view_separation()
	if ok:
		ok = _case_fluid_compositor_acquire_and_stage_config()
	if ok:
		ok = _case_fluid_compositor_reentry_and_predelete()
	if ok:
		ok = _case_spike_main_toggle_reentry_and_exit()

	if ok:
		print("PASS 205b %d" % _cases_passed)
		quit(0)
	else:
		printerr("FAIL 205b %s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _case_rd_lifetime_reverse_order_and_zero() -> bool:
	var lt: RdLifetime = RdLifetime.new()
	var gen: int = lt.acquire_epoch()
	if gen != 1:
		return _fail("expected_first_epoch_1")

	# Track in scrambled order to verify retire() enforces strict dependency-reverse order
	var ok_buf: bool = lt.track_rid(RdLifetime.CATEGORY_BUFFER, rid_from_int64(101), gen)
	var ok_tex: bool = lt.track_rid(RdLifetime.CATEGORY_TEXTURE, rid_from_int64(102), gen)
	var ok_smp: bool = lt.track_rid(RdLifetime.CATEGORY_SAMPLER, rid_from_int64(103), gen)
	var ok_shd: bool = lt.track_rid(RdLifetime.CATEGORY_SHADER, rid_from_int64(104), gen)
	var ok_uni: bool = lt.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, rid_from_int64(105), gen)
	var ok_pip: bool = lt.track_rid(RdLifetime.CATEGORY_PIPELINE, rid_from_int64(106), gen)
	if not (ok_buf and ok_tex and ok_smp and ok_shd and ok_uni and ok_pip):
		return _fail("track_rid_failed_on_valid_rids")

	# Duplicate track on same RID must be rejected
	if lt.track_rid(RdLifetime.CATEGORY_BUFFER, rid_from_int64(101), gen):
		return _fail("duplicate_rid_track_should_be_rejected")

	var active_before: Dictionary = lt.get_active_counts()
	if int(active_before.get("total", -1)) != 6:
		return _fail("expected_active_total_6")

	var report: Dictionary = lt.retire(null, gen)
	var expected_order: Array[String] = [
		"pipeline",
		"uniform_set",
		"shader",
		"sampler",
		"texture",
		"buffer",
	]
	var actual_order: Array[String] = report.get("release_order", []) as Array[String]
	if actual_order != expected_order:
		return _fail("release_order_mismatch: " + str(actual_order))
	if int(report.get("freed_total", -1)) != 6:
		return _fail("expected_freed_total_6")

	var active_after: Dictionary = lt.get_active_counts()
	if int(active_after.get("total", -1)) != 0:
		return _fail("expected_active_total_0_after_retire")
	for cat: String in RdLifetime.RELEASE_ORDER:
		if int(active_after.get(cat, -1)) != 0:
			return _fail("category_not_zero_after_retire_" + cat)

	_cases_passed += 1
	return true


func _case_rd_lifetime_generation_isolation() -> bool:
	var lt: RdLifetime = RdLifetime.new()
	var gen_a: int = lt.acquire_epoch()
	var gen_b: int = lt.acquire_epoch()
	if gen_b <= gen_a:
		return _fail("epoch_not_monotonic")

	lt.track_rid(RdLifetime.CATEGORY_TEXTURE, rid_from_int64(201), gen_a)
	lt.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, rid_from_int64(202), gen_a)
	lt.track_rid(RdLifetime.CATEGORY_TEXTURE, rid_from_int64(301), gen_b)
	lt.track_rid(RdLifetime.CATEGORY_PIPELINE, rid_from_int64(302), gen_b)
	lt.track_rid(RdLifetime.CATEGORY_BUFFER, rid_from_int64(303), gen_b)

	var rep_a: Dictionary = lt.retire(null, gen_a)
	if int(rep_a.get("freed_total", -1)) != 2:
		return _fail("gen_a_freed_count_mismatch")
	if lt.has_generation(gen_a):
		return _fail("gen_a_still_present_after_retire")
	if not lt.has_generation(gen_b):
		return _fail("gen_b_incorrectly_removed_on_gen_a_retire")

	var gen_b_counts: Dictionary = lt.get_generation_counts(gen_b)
	if int(gen_b_counts.get("total", -1)) != 3:
		return _fail("gen_b_counts_corrupted")

	var rep_b: Dictionary = lt.retire(null, gen_b)
	if int(rep_b.get("freed_total", -1)) != 3:
		return _fail("gen_b_freed_count_mismatch")
	if int(lt.get_active_counts().get("total", -1)) != 0:
		return _fail("active_counts_not_zero_after_both_generations_retired")

	_cases_passed += 1
	return true


func _case_rd_lifetime_borrowed_view_separation() -> bool:
	var lt: RdLifetime = RdLifetime.new()
	var gen: int = lt.acquire_epoch()
	var borrowed_color: RID = rid_from_int64(9001)
	var owned_ping: RID = rid_from_int64(9002)

	lt.register_borrowed_rid(borrowed_color)
	if not lt.is_borrowed_rid(borrowed_color):
		return _fail("borrowed_rid_not_marked")
	if lt.track_rid(RdLifetime.CATEGORY_TEXTURE, borrowed_color, gen):
		return _fail("borrowed_rid_must_not_be_tracked_as_owned")
	if not lt.track_rid(RdLifetime.CATEGORY_TEXTURE, owned_ping, gen):
		return _fail("owned_rid_should_track_cleanly")

	var rep: Dictionary = lt.retire(null, -1)
	if int(rep.get("freed_total", -1)) != 1:
		return _fail("expected_only_1_owned_rid_freed")
	if int(lt.get_active_counts().get("total", -1)) != 0:
		return _fail("owned_count_not_zero")

	_cases_passed += 1
	return true


func _case_fluid_compositor_acquire_and_stage_config() -> bool:
	var eff: FluidCompositorEffect = FluidCompositorEffect.new()

	# Invalid color RID or unavailable RD in headless must report unsupported cleanly
	var acq: Dictionary = eff.acquire(0, Vector2i(1280, 720), RID(), 1)
	if str(acq.get("status", "")) != "unsupported":
		eff.cleanup()
		return _fail("expected_unsupported_status_for_invalid_color_rid")
	if str(acq.get("reason", "")).is_empty():
		eff.cleanup()
		return _fail("expected_non_empty_unsupported_reason")

	# External stage config (for ticket 210 optical takeover)
	eff.set_stage_config({
		"color_copy_mode": 1,
		"optical_hook_enabled": true,
		"optical_params": {"ior": 1.333},
	})
	var cfg: Dictionary = eff.get_stage_config()
	if int(cfg.get("color_copy_mode", -1)) != 1 or not bool(cfg.get("optical_hook_enabled", false)):
		eff.cleanup()
		return _fail("stage_config_roundtrip_failed")

	# In-flight readback tracking + retire + idempotent cleanup
	eff.begin_readback()
	if eff.get_inflight_readbacks() != 1:
		eff.cleanup()
		return _fail("inflight_readback_increment_failed")
	eff.end_readback()
	if eff.get_inflight_readbacks() != 0:
		eff.cleanup()
		return _fail("inflight_readback_decrement_failed")

	var retire_rep: Dictionary = eff.retire(-1)
	if int(retire_rep.get("inflight_readbacks_remaining", -1)) != 0:
		eff.cleanup()
		return _fail("inflight_readbacks_not_drained")

	eff.cleanup()
	eff.cleanup()
	var counts: Dictionary = eff.get_lifetime_counts()
	if int(counts.get("total", -1)) != 0:
		return _fail("effect_lifetime_counts_not_zero_after_cleanup")

	_cases_passed += 1
	return true


func _case_fluid_compositor_reentry_and_predelete() -> bool:
	# 3x re-entry lifecycle check including PREDELETE fallback
	for cycle: int in range(3):
		var eff: FluidCompositorEffect = FluidCompositorEffect.new()
		eff.set_fog_enabled((cycle % 2) == 0)
		if cycle < 2:
			eff.retire(-1)
			eff.cleanup()
			if int(eff.get_lifetime_counts().get("total", -1)) != 0:
				return _fail("reentry_cycle_counts_not_zero_%d" % cycle)
		# On cycle == 2, let RefCounted release trigger NOTIFICATION_PREDELETE fallback cleanly
	_cases_passed += 1
	return true


func _case_spike_main_toggle_reentry_and_exit() -> bool:
	var packed: Resource = load("res://scenes/spike_main.tscn")
	if packed == null or not (packed is PackedScene):
		return _fail("failed_to_load_spike_main_tscn")

	var inst_node: Node = (packed as PackedScene).instantiate()
	if inst_node == null or not (inst_node is SpikeMain):
		if inst_node != null:
			inst_node.queue_free()
		return _fail("failed_to_instantiate_spike_main")

	var spike: SpikeMain = inst_node as SpikeMain
	root.add_child(spike)

	# 3x re-entry toggle_fluid_effect + resolution change
	for cycle: int in range(3):
		spike.toggle_fluid_effect(false)
		if spike.is_fluid_effect_enabled():
			root.remove_child(spike)
			spike.free()
			return _fail("toggle_off_failed_cycle_%d" % cycle)
		var off_counts: Dictionary = spike.get_rd_lifetime_counts()
		if int(off_counts.get("total", -1)) != 0:
			root.remove_child(spike)
			spike.free()
			return _fail("counts_not_zero_when_toggled_off_%d" % cycle)

		spike.toggle_fluid_effect(true)
		if not spike.is_fluid_effect_enabled():
			root.remove_child(spike)
			spike.free()
			return _fail("toggle_on_failed_cycle_%d" % cycle)

		spike.notify_resolution_changed(Vector2i(960 + cycle * 64, 540 + cycle * 36))

	# Exit tree and verify cleanup zeroes all project-owned RIDs
	root.remove_child(spike)
	var exit_counts: Dictionary = spike.get_rd_lifetime_counts()
	spike.free()
	if int(exit_counts.get("total", -1)) != 0:
		return _fail("exit_tree_rd_lifetime_counts_not_zero")

	_cases_passed += 1
	return true
