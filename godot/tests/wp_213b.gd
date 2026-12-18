extends SceneTree

## Headless SceneTree acceptance test harness for Seat 213B (M2 Wave 213).
## Verifies:
##   1. Duplicate event_id emits strictly once (idempotent deduplication).
##   2. All 12 dedicated VFX routes resolve and emit cleanly.
##   3. Pool-full priority preemption: high-priority events (hit_impact, spell,
##      flame, splash) preempt ambient pools (dust, foam) without dropping
##      critical feedback, while ambient events do not preempt critical slots.
##   4. Slot reuse clears stale transform/velocity state (zero stale trail).
##   5. RTX 30-series quality tiers (low/medium/high/ultra -> 0.35x/0.65x/1.0x/1.4x)
##      scale particle density while leaving damage, water mass, and impulse
##      100% invariant.
##   6. M1 VfxPool backward compatibility (spawn_effect, cleanup, get_pool_stats).
##   7. shutdown() clears all GPUParticles3D, materials, meshes, and shaders
##      so active_rid_holders == 0 with zero leaked nodes.

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var ok: bool = _run_all_cases()
	if ok:
		print("PASS wp_213b %d" % _cases_passed)
		quit(0)
	else:
		printerr("FAIL wp_213b %s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _run_all_cases() -> bool:
	var root_before: int = root.get_child_count()
	var ok: bool = true

	if ok:
		ok = _case_idempotent_deduplication()
	if ok:
		ok = _case_all_twelve_routes()
	if ok:
		ok = _case_priority_preemption_when_full()
	if ok:
		ok = _case_slot_reuse_zero_stale_trail()
	if ok:
		ok = _case_quality_tiers_gameplay_invariant()
	if ok:
		ok = _case_m1_backward_compat_and_shutdown_zero_rids()

	if ok and root.get_child_count() != root_before:
		ok = _fail("root_node_leak_before_%d_after_%d" % [root_before, root.get_child_count()])

	return ok


func _case_idempotent_deduplication() -> bool:
	var routes: EffectRoutes = EffectRoutes.new()
	routes.name = "RoutesDedup213B"
	root.add_child(routes)

	var first: Dictionary = routes.emit_event(
		1001,
		"hit_impact",
		2.5,
		Vector3.UP,
		Vector3(1.0, 2.0, 0.0),
		0.0
	)
	var second: Dictionary = routes.emit_event(
		1001,
		"hit_impact",
		2.5,
		Vector3.UP,
		Vector3(1.0, 2.0, 0.0),
		0.05
	)
	var stats: Dictionary = routes.get_route_stats()

	var ok: bool = true
	if not bool(first.get("ok", false)) or not bool(first.get("emitted", false)) or bool(first.get("deduplicated", true)):
		ok = _fail("dedup_first_emit_failed")
	elif not bool(second.get("ok", false)) or bool(second.get("emitted", true)) or not bool(second.get("deduplicated", false)):
		ok = _fail("dedup_second_emit_not_blocked")
	elif int(stats.get("emitted_count", -1)) != 1 or int(stats.get("deduplicated_count", -1)) != 1:
		ok = _fail("dedup_counts_mismatch")

	var sd: Dictionary = routes.shutdown()
	if ok and int(sd.get("active_rid_holders", -1)) != 0:
		ok = _fail("dedup_shutdown_rid_leak")

	root.remove_child(routes)
	routes.free()
	if ok:
		_cases_passed += 1
	return ok


func _case_all_twelve_routes() -> bool:
	var routes: EffectRoutes = EffectRoutes.new()
	routes.name = "RoutesAll12_213B"
	root.add_child(routes)

	var expected_routes: Array = [
		"splash",
		"wave_break",
		"mist_spray",
		"steam",
		"foam",
		"sparks",
		"flame",
		"ice_shards",
		"dust",
		"rain_snow",
		"spell",
		"hit_impact",
	]

	var ok: bool = true
	for i in range(expected_routes.size()):
		var rname: String = str(expected_routes[i])
		var res: Dictionary = routes.emit_event(
			2000 + i,
			rname,
			1.5,
			Vector3.UP,
			Vector3(0.5, 1.0, 0.0),
			0.0
		)
		if not bool(res.get("emitted", false)) or str(res.get("route", "")) != rname:
			ok = _fail("route_failed_%s" % rname)
			break

	var sd: Dictionary = routes.shutdown()
	if ok and int(sd.get("active_rid_holders", -1)) != 0:
		ok = _fail("all12_shutdown_rid_leak")

	root.remove_child(routes)
	routes.free()
	if ok:
		_cases_passed += 1
	return ok


func _case_priority_preemption_when_full() -> bool:
	var pool: VfxPool = VfxPool.new()
	pool.name = "BoundedPool213B"
	pool.pool_size_per_kind = 2
	pool.max_total_slots = 4
	root.add_child(pool)

	var routes: EffectRoutes = EffectRoutes.new()
	routes.name = "RoutesPreempt213B"
	routes.bind_vfx_pool(pool, false)
	root.add_child(routes)

	var ok: bool = true

	# Fill all 4 slots with low-priority ambient dust (2) and foam (2)
	var ambient_materials: Array = ["dust", "dust", "foam", "foam"]
	for i in range(ambient_materials.size()):
		var res: Dictionary = routes.emit_event(
			3000 + i,
			str(ambient_materials[i]),
			1.0,
			Vector3.UP,
			Vector3(0.2, 0.4, 0.0),
			0.0
		)
		if not bool(res.get("emitted", false)):
			ok = _fail("ambient_fill_failed_%d" % i)
			break

	# Emit 4 high-priority events: each must preempt a lower-priority ambient slot
	var high_materials: Array = ["hit_impact", "spell", "flame", "splash"]
	if ok:
		for i in range(high_materials.size()):
			var res_hi: Dictionary = routes.emit_event(
				3100 + i,
				str(high_materials[i]),
				2.0,
				Vector3.UP,
				Vector3(2.0, 3.0, 0.0),
				0.0
			)
			var evicted_route: String = str(res_hi.get("evicted_route", ""))
			if not bool(res_hi.get("emitted", false)):
				ok = _fail("high_priority_not_emitted_%s" % str(high_materials[i]))
				break
			if not bool(res_hi.get("evicted", false)):
				ok = _fail("high_priority_expected_eviction_%s" % str(high_materials[i]))
				break
			if evicted_route != "dust" and evicted_route != "foam":
				ok = _fail("unexpected_evicted_route_%s" % evicted_route)
				break

	# Pool must stay strictly capped at 4 slots
	if ok:
		var stats: Dictionary = pool.get_pool_stats()
		if int(stats.get("total_slots", -1)) != 4:
			ok = _fail("pool_exceeded_max_total_slots_%d" % int(stats.get("total_slots", -1)))

	# Now all 4 slots hold high-priority effects: low-priority dust must be rejected, NOT evict combat VFX
	if ok:
		var res_low: Dictionary = routes.emit_event(
			3200,
			"dust",
			1.0,
			Vector3.UP,
			Vector3.ZERO,
			0.0
		)
		if bool(res_low.get("emitted", true)) or str(res_low.get("reason", "")) != "pool_full_lower_priority":
			ok = _fail("ambient_should_not_preempt_high_priority")

	var sd_routes: Dictionary = routes.shutdown()
	var sd_pool: Dictionary = pool.shutdown()
	if ok and (int(sd_routes.get("active_rid_holders", -1)) != 0 or int(sd_pool.get("active_rid_holders", -1)) != 0):
		ok = _fail("preempt_shutdown_rid_leak")

	root.remove_child(routes)
	routes.free()
	root.remove_child(pool)
	pool.free()
	if ok:
		_cases_passed += 1
	return ok


func _case_slot_reuse_zero_stale_trail() -> bool:
	var pool: VfxPool = VfxPool.new()
	pool.name = "ReusePool213B"
	pool.pool_size_per_kind = 1
	pool.max_total_slots = 1
	root.add_child(pool)

	var routes: EffectRoutes = EffectRoutes.new()
	routes.name = "RoutesReuse213B"
	routes.bind_vfx_pool(pool, false)
	root.add_child(routes)

	var pos_a: Vector3 = Vector3(10.0, 2.0, -5.0)
	var vel_a: Vector3 = Vector3(8.0, 4.0, -3.0)
	var first: Dictionary = routes.emit_event(4001, "sparks", 2.0, Vector3.UP, vel_a, 0.0, pos_a)
	var slot_id: int = int(first.get("slot_id", -1))

	# Mark idle and reuse the exact same slot at a totally new position and velocity
	pool.mark_slot_idle(slot_id)
	var pos_b: Vector3 = Vector3(-14.0, 0.5, 12.0)
	var vel_b: Vector3 = Vector3(-2.0, 1.0, 3.0)
	var second: Dictionary = routes.emit_event(4002, "sparks", 1.2, Vector3(0.0, 1.0, 0.0), vel_b, 0.0, pos_b)

	var rec: Dictionary = pool.get_slot_record(slot_id)
	var p_node: GPUParticles3D = pool.get_slot_node(slot_id)

	var ok: bool = true
	if slot_id <= 0 or int(second.get("slot_id", -1)) != slot_id:
		ok = _fail("expected_same_slot_reuse")
	elif not bool(second.get("reused", false)) or not bool(second.get("stale_trail_cleared", false)):
		ok = _fail("reuse_stale_trail_flag_missing")
	elif (rec.get("position", Vector3.ZERO) as Vector3).distance_to(pos_b) > 0.001:
		ok = _fail("reuse_stale_position")
	elif (rec.get("velocity", Vector3.ZERO) as Vector3).distance_to(vel_b) > 0.001:
		ok = _fail("reuse_stale_velocity")
	elif int(rec.get("event_id", -1)) != 4002:
		ok = _fail("reuse_stale_event_id")
	elif p_node == null or p_node.global_position.distance_to(pos_b) > 0.001:
		ok = _fail("reuse_node_transform_not_reset")

	routes.shutdown()
	var sd: Dictionary = pool.shutdown()
	if ok and int(sd.get("active_rid_holders", -1)) != 0:
		ok = _fail("reuse_shutdown_rid_leak")

	root.remove_child(routes)
	routes.free()
	root.remove_child(pool)
	pool.free()
	if ok:
		_cases_passed += 1
	return ok


func _case_quality_tiers_gameplay_invariant() -> bool:
	var routes: EffectRoutes = EffectRoutes.new()
	routes.name = "RoutesTiers213B"
	root.add_child(routes)

	var tiers: Array = ["low", "medium", "high", "ultra"]
	var expected_scales: Array = [0.35, 0.65, 1.0, 1.4]
	var particle_counts: Array = []
	var damage_values: Array = []
	var water_masses: Array = []
	var impulses: Array = []

	var ok: bool = true
	for i in range(tiers.size()):
		var tier: String = str(tiers[i])
		var applied: String = routes.set_quality_tier(tier)
		if applied != tier:
			ok = _fail("tier_apply_mismatch_%s" % tier)
			break
		if absf(routes.get_density_scale() - float(expected_scales[i])) > 0.0001:
			ok = _fail("tier_scale_mismatch_%s" % tier)
			break

		var hit_res: Dictionary = routes.emit_event(5000 + i, "hit_impact", 2.0, Vector3.UP, Vector3(1.0, 0.0, 0.0), 0.0)
		var splash_res: Dictionary = routes.emit_event(5100 + i, "splash", 2.0, Vector3.UP, Vector3(0.0, 2.0, 0.0), 0.0)

		particle_counts.append(int(hit_res.get("particle_count", 0)))
		damage_values.append(float(hit_res.get("damage_value", -1.0)))
		water_masses.append(float(splash_res.get("water_mass_kg", -1.0)))
		impulses.append(float(hit_res.get("impulse_ns", -1.0)))

	if ok:
		# Particle density must scale strictly low < medium < high < ultra
		if not (int(particle_counts[0]) < int(particle_counts[1]) and int(particle_counts[1]) < int(particle_counts[2]) and int(particle_counts[2]) < int(particle_counts[3])):
			ok = _fail("particle_counts_not_monotonic_%s" % str(particle_counts))
		# Damage, water mass, and impulse must be 100% invariant across all 4 tiers
		for i in range(1, 4):
			if absf(float(damage_values[i]) - float(damage_values[0])) > 1e-6:
				ok = _fail("damage_not_invariant_across_tiers")
				break
			if absf(float(water_masses[i]) - float(water_masses[0])) > 1e-6:
				ok = _fail("water_mass_not_invariant_across_tiers")
				break
			if absf(float(impulses[i]) - float(impulses[0])) > 1e-6:
				ok = _fail("impulse_not_invariant_across_tiers")
				break

	var sd: Dictionary = routes.shutdown()
	if ok and int(sd.get("active_rid_holders", -1)) != 0:
		ok = _fail("tiers_shutdown_rid_leak")

	root.remove_child(routes)
	routes.free()
	if ok:
		_cases_passed += 1
	return ok


func _case_m1_backward_compat_and_shutdown_zero_rids() -> bool:
	var pool: VfxPool = VfxPool.new()
	pool.name = "LegacyCompatPool213B"
	root.add_child(pool)

	var ok: bool = true
	var spawned_spark: bool = pool.spawn_effect("hit_spark", Vector3(1.0, 1.0, 1.0), 1.2)
	var spawned_fire: bool = pool.spawn_effect("fire_burst", Vector3(-1.0, 0.5, 2.0), 1.0)
	var spawned_water: bool = pool.spawn_effect("water_splash", Vector3(0.0, 0.2, -2.0), 0.9)

	if not (spawned_spark and spawned_fire and spawned_water):
		ok = _fail("m1_spawn_effect_failed")

	var stats_before: Dictionary = pool.get_pool_stats()
	if ok and int(stats_before.get("total_slots", 0)) < 3:
		ok = _fail("m1_pool_stats_slots_unexpected")
	if ok and int(stats_before.get("active_rid_holders", 0)) <= 0:
		ok = _fail("expected_nonzero_rid_holders_before_shutdown")

	var sd: Dictionary = pool.shutdown()
	var stats_after: Dictionary = pool.get_pool_stats()
	if ok and int(sd.get("active_rid_holders", -1)) != 0:
		ok = _fail("shutdown_active_rid_holders_nonzero_%d" % int(sd.get("active_rid_holders", -1)))
	elif ok and int(stats_after.get("active_rid_holders", -1)) != 0:
		ok = _fail("post_shutdown_stats_rid_holders_nonzero")
	elif ok and int(stats_after.get("total_slots", -1)) != 0:
		ok = _fail("post_shutdown_total_slots_nonzero")

	# Calling cleanup() / shutdown() again must be safely idempotent
	pool.cleanup()

	root.remove_child(pool)
	pool.free()
	if ok:
		_cases_passed += 1
	return ok
