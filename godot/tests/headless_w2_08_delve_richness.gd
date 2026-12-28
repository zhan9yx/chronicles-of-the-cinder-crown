extends SceneTree

## Headless verification suite for W2-08 Deepwell 10-Strata Underground Delve Richness:
## - Verifies all 10 strata (F01-F100) load 100% real baked catalog GLBs via MultiMeshInstance3D
##   (missing_glbs == 0, zero matte placeholder boxes).
## - Verifies all 10 strata have distinct architectural/storytelling palettes across all 4 zones
##   (pillars, braziers, stratum accents, floor rubble, corner clutter, focal shrines).
## - Verifies dramatic warm-brazier vs cool-accent OmniLight3D contrast within the strict <= 18 cap.
## - Verifies unobstructed traversal & boss combat lanes (>= 2.2m corridor clearance, >= 5.5m boss
##   arena clearance, and live Jolt raycasts through all 4 corridors).
## - Verifies 0 ParticleProcessMaterial, 0 orphan node leaks, and 0 physics/render RID leaks across
##   all 10 stratum transitions and full teardown.

var _started: bool = false
var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _process(_delta: float) -> bool:
	if _started:
		return false
	_started = true
	_run_suite_async()
	return false


func _cast_segment_ray(world_3d: World3D, from_pos: Vector3, to_pos: Vector3) -> Dictionary:
	var space: PhysicsDirectSpaceState3D = world_3d.direct_space_state
	if space == null:
		return {}
	var query: PhysicsRayQueryParameters3D = PhysicsRayQueryParameters3D.create(from_pos, to_pos)
	query.collide_with_bodies = true
	query.collide_with_areas = false
	return space.intersect_ray(query)


func _audit_tree_nodes(node: Node, stats: Dictionary) -> void:
	if node == null or not is_instance_valid(node):
		return
	if node is MultiMeshInstance3D:
		var mmi: MultiMeshInstance3D = node as MultiMeshInstance3D
		stats["multimesh_nodes"] = int(stats["multimesh_nodes"]) + 1
		if mmi.multimesh != null and mmi.multimesh.mesh != null and mmi.multimesh.instance_count > 0:
			stats["valid_multimesh_nodes"] = int(stats["valid_multimesh_nodes"]) + 1
			stats["total_mm_instances"] = int(stats["total_mm_instances"]) + mmi.multimesh.instance_count
	elif node is OmniLight3D:
		var ol: OmniLight3D = node as OmniLight3D
		stats["omni_lights"] = int(stats["omni_lights"]) + 1
		if ol.name.begins_with("BrazierLight_"):
			stats["warm_braziers"] = int(stats["warm_braziers"]) + 1
			if ol.light_color.r > ol.light_color.b + 0.12:
				stats["warm_tinted_lights"] = int(stats["warm_tinted_lights"]) + 1
		elif ol.name.begins_with("AccentLight_"):
			stats["cool_accents"] = int(stats["cool_accents"]) + 1
			if ol.light_color.b >= ol.light_color.r or ol.light_color.g >= ol.light_color.r:
				stats["cool_tinted_lights"] = int(stats["cool_tinted_lights"]) + 1
	elif node is GPUParticles3D:
		stats["particle_nodes"] = int(stats["particle_nodes"]) + 1
		var gp: GPUParticles3D = node as GPUParticles3D
		if gp.process_material is ParticleProcessMaterial:
			stats["particle_process_materials"] = int(stats["particle_process_materials"]) + 1
	for child: Node in node.get_children():
		_audit_tree_nodes(child, stats)


func _run_suite_async() -> void:
	await physics_frame
	await process_frame

	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_phys_active: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)
	var baseline_render_objs: int = RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)

	var delve: SeedDungeonDelveRuntime = SeedDungeonDelveRuntime.new()
	delve.name = "SeedDungeonDelveRuntime"
	root.add_child(delve)
	var init_ok: bool = delve.initialize_director(202604)
	_check(init_ok, "initialize_director(202604) succeeded")

	var hydrator: SeedAssetHydrator = SeedAssetHydrator.new()

	# Probe one representative floor in each of the 10 strata (mix of standard & boss/capstone floors)
	var probe_floors: Array[int] = [1, 15, 24, 33, 45, 54, 66, 75, 84, 100]
	var seen_themes: Dictionary = {}
	var seen_palette_signatures: Dictionary = {}
	var total_missing_glbs: int = 0
	var summary_lines: Array[String] = []
	var world_3d: World3D = root.get_world_3d()

	for f_idx: int in probe_floors:
		var res: Dictionary = delve.enter_deepwell_floor(f_idx, hydrator)
		_check(bool(res.get("ok", false)), "Floor %03d entered cleanly" % f_idx)

		var rich: Dictionary = delve.get_floor_richness_telemetry()
		var theme_id: String = str(rich.get("stratum_theme", ""))
		var stratum_code: String = str(rich.get("stratum_code", ""))
		var missing_arr: Array = rich.get("missing_glbs", []) as Array
		var unique_ids: Array = rich.get("unique_entry_ids", []) as Array
		var total_props: int = int(rich.get("total_prop_instances", 0))
		var room_props: int = int(rich.get("room_prop_instances", 0))
		var corr_props: int = int(rich.get("corridor_prop_instances", 0))
		var mm_batches: int = int(rich.get("multimesh_batch_count", 0))
		var zone_counts: Dictionary = rich.get("zone_counts", {}) as Dictionary
		var omni_count: int = int(rich.get("omni_light_count", 0))
		var warm_count: int = int(rich.get("warm_light_count", 0))
		var accent_count: int = int(rich.get("accent_light_count", 0))
		var min_corr_clear: float = float(rich.get("min_corridor_clearance_m", 0.0))
		var min_boss_clear: float = float(rich.get("min_boss_center_clearance_m", -1.0))

		total_missing_glbs += missing_arr.size()
		seen_themes[theme_id] = true
		var sig: String = ",".join(PackedStringArray(unique_ids))
		seen_palette_signatures[sig] = true

		_check(missing_arr.is_empty(), "Floor %03d (%s) missing_glbs == 0 (missing: %s)" % [f_idx, stratum_code, str(missing_arr)])
		_check(unique_ids.size() >= 8, "Floor %03d (%s) hydrated >= 8 distinct baked GLBs (got %d)" % [f_idx, stratum_code, unique_ids.size()])
		_check(total_props >= 36, "Floor %03d (%s) placed >= 36 architectural props (got %d)" % [f_idx, stratum_code, total_props])
		_check(room_props >= 30, "Floor %03d (%s) placed >= 30 room props (got %d)" % [f_idx, stratum_code, room_props])
		_check(corr_props >= 4, "Floor %03d (%s) placed >= 4 corridor wall-hug props (got %d)" % [f_idx, stratum_code, corr_props])
		_check(mm_batches > 0 and mm_batches <= total_props, "Floor %03d (%s) batched into MultiMeshInstance3D (%d batches for %d instances)" % [f_idx, stratum_code, mm_batches, total_props])

		# 4-Zone coverage checks
		_check(int(zone_counts.get("pillar", 0)) >= 6, "Floor %03d (%s) pillars >= 6 (got %d)" % [f_idx, stratum_code, int(zone_counts.get("pillar", 0))])
		_check(int(zone_counts.get("brazier", 0)) >= 6, "Floor %03d (%s) braziers >= 6 (got %d)" % [f_idx, stratum_code, int(zone_counts.get("brazier", 0))])
		_check(int(zone_counts.get("accent", 0)) >= 4, "Floor %03d (%s) stratum accents >= 4 (got %d)" % [f_idx, stratum_code, int(zone_counts.get("accent", 0))])
		_check(int(zone_counts.get("rubble", 0)) >= 4, "Floor %03d (%s) floor rubble >= 4 (got %d)" % [f_idx, stratum_code, int(zone_counts.get("rubble", 0))])
		_check(int(zone_counts.get("clutter", 0)) >= 4, "Floor %03d (%s) corner clutter >= 4 (got %d)" % [f_idx, stratum_code, int(zone_counts.get("clutter", 0))])
		_check(int(zone_counts.get("shrine", 0)) >= 2, "Floor %03d (%s) alcove shrines >= 2 (got %d)" % [f_idx, stratum_code, int(zone_counts.get("shrine", 0))])

		# Lighting budget & warm-vs-cool contrast checks
		_check(omni_count <= SeedDungeonDelveRuntime.MAX_FLOOR_OMNI_LIGHTS, "Floor %03d (%s) OmniLight3D <= %d (got %d)" % [f_idx, stratum_code, SeedDungeonDelveRuntime.MAX_FLOOR_OMNI_LIGHTS, omni_count])
		_check(warm_count >= 6, "Floor %03d (%s) warm brazier lights >= 6 (got %d)" % [f_idx, stratum_code, warm_count])
		_check(accent_count >= 3, "Floor %03d (%s) cool accent lights >= 3 (got %d)" % [f_idx, stratum_code, accent_count])

		# Corridor & boss combat arena clearance checks
		_check(min_corr_clear >= 2.2, "Floor %03d (%s) corridor clear lane >= 2.2m (got %.2fm)" % [f_idx, stratum_code, min_corr_clear])
		var is_boss_floor: bool = not str(res.get("boss_id", "")).is_empty()
		if is_boss_floor:
			_check(min_boss_clear >= 5.5, "Floor %03d (%s) boss arena center clearance >= 5.5m (got %.2fm)" % [f_idx, stratum_code, min_boss_clear])

		# Scene-tree node audit (MultiMesh validity, warm/cool hues, 0 ParticleProcessMaterial)
		var tree_stats: Dictionary = {
			"multimesh_nodes": 0,
			"valid_multimesh_nodes": 0,
			"total_mm_instances": 0,
			"omni_lights": 0,
			"warm_braziers": 0,
			"warm_tinted_lights": 0,
			"cool_accents": 0,
			"cool_tinted_lights": 0,
			"particle_nodes": 0,
			"particle_process_materials": 0,
		}
		_audit_tree_nodes(delve, tree_stats)
		_check(int(tree_stats["valid_multimesh_nodes"]) == mm_batches, "Floor %03d (%s) all MultiMeshInstance3D batches valid (%d/%d)" % [f_idx, stratum_code, int(tree_stats["valid_multimesh_nodes"]), mm_batches])
		_check(int(tree_stats["warm_tinted_lights"]) >= 6, "Floor %03d (%s) warm brazier hue verified (%d)" % [f_idx, stratum_code, int(tree_stats["warm_tinted_lights"])])
		_check(int(tree_stats["cool_tinted_lights"]) >= 3, "Floor %03d (%s) cool accent hue verified (%d)" % [f_idx, stratum_code, int(tree_stats["cool_tinted_lights"])])
		_check(int(tree_stats["particle_process_materials"]) == 0, "Floor %03d (%s) strict 0 ParticleProcessMaterial" % [f_idx, stratum_code])

		# Step animation & lighting flicker check
		var spawn_p: Vector3 = res.get("spawn_pos", Vector3(0.0, -180.0, 2.5)) as Vector3
		for _step_i: int in range(6):
			var st_res: Dictionary = delve.step_delve(1.0 / 30.0, spawn_p)
			_check(bool(st_res.get("in_dungeon", false)), "Floor %03d step_delve active" % f_idx)

		# Live Jolt corridor unobstructed lane raycasts on sampled floors (F01, F45, F100)
		if world_3d != null and (f_idx == 1 or f_idx == 45 or f_idx == 100):
			await physics_frame
			await physics_frame
			var r_c01: Dictionary = _cast_segment_ray(world_3d, Vector3(0.0, -178.8, -4.5), Vector3(0.0, -178.8, -18.5))
			var r_c12: Dictionary = _cast_segment_ray(world_3d, Vector3(-5.5, -178.8, -24.0), Vector3(-16.5, -178.8, -24.0))
			var r_c13: Dictionary = _cast_segment_ray(world_3d, Vector3(5.5, -178.8, -24.0), Vector3(16.5, -178.8, -24.0))
			var r_c14: Dictionary = _cast_segment_ray(world_3d, Vector3(0.0, -178.8, -29.5), Vector3(0.0, -178.8, -44.0))
			_check(r_c01.is_empty(), "Floor %03d Jolt corridor c0_1 centerline unobstructed" % f_idx)
			_check(r_c12.is_empty(), "Floor %03d Jolt corridor c1_2 centerline unobstructed" % f_idx)
			_check(r_c13.is_empty(), "Floor %03d Jolt corridor c1_3 centerline unobstructed" % f_idx)
			_check(r_c14.is_empty(), "Floor %03d Jolt corridor c1_4 centerline unobstructed" % f_idx)

		summary_lines.append(
			"  %s (F%03d %-18s): props=%2d (rooms=%2d corr=%d) batches=%2d unique_glbs=%2d lights=%2d (warm=%2d cool=%d) corr_clear=%.2fm boss_clear=%.2fm" % [
				stratum_code,
				f_idx,
				theme_id,
				total_props,
				room_props,
				corr_props,
				mm_batches,
				unique_ids.size(),
				omni_count,
				warm_count,
				accent_count,
				min_corr_clear,
				min_boss_clear,
			]
		)

	_check(total_missing_glbs == 0, "Total missing_glbs across all 10 strata == 0 (got %d)" % total_missing_glbs)
	_check(seen_themes.size() == 10, "All 10 strata themes distinct (got %d/10)" % seen_themes.size())
	_check(seen_palette_signatures.size() == 10, "All 10 strata prop palettes visually distinct (got %d/10)" % seen_palette_signatures.size())

	# Repeated exit -> re-enter -> exit cycle + full teardown leak verification
	var exit_1: Dictionary = delve.exit_to_overworld()
	_check(bool(exit_1.get("ok", false)), "First exit_to_overworld succeeded")
	var reenter_f1: Dictionary = delve.enter_deepwell_floor(1, hydrator)
	_check(bool(reenter_f1.get("ok", false)), "Re-enter Floor 1 after exit succeeded")
	var exit_2: Dictionary = delve.exit_to_overworld()
	_check(bool(exit_2.get("ok", false)), "Second exit_to_overworld succeeded")

	delve.clear_delve()
	root.remove_child(delve)
	delve.free()
	hydrator.clear_cache()

	await physics_frame
	await process_frame
	await physics_frame
	await process_frame

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var final_phys_active: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)
	var final_render_objs: int = RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)
	var orphan_delta: int = final_orphans - baseline_orphans
	var phys_delta: int = final_phys_active - baseline_phys_active
	var render_delta: int = final_render_objs - baseline_render_objs

	_check(orphan_delta == 0, "Stratum teardown orphan_delta == 0 (got %d: %d vs %d)" % [orphan_delta, final_orphans, baseline_orphans])
	_check(phys_delta <= 0, "Stratum teardown physics RID delta <= 0 (got %d: %d vs %d)" % [phys_delta, final_phys_active, baseline_phys_active])
	_check(render_delta == 0, "Stratum teardown render RID delta == 0 (got %d: %d vs %d)" % [render_delta, final_render_objs, baseline_render_objs])

	print("=== W2-08 Deepwell 10-Strata Richness Telemetry ===")
	for line: String in summary_lines:
		print(line)
	print("  Teardown deltas: orphan_delta=%d phys_rid_delta=%d render_rid_delta=%d missing_glbs=%d" % [
		orphan_delta,
		phys_delta,
		render_delta,
		total_missing_glbs,
	])

	if _failures.is_empty():
		print("PASS headless_w2_08_delve_richness %d" % _checks)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL headless_w2_08_delve_richness: " + f)
		quit(1)
