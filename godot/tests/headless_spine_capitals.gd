extends SceneTree

## Headless WP-A6 Single-Spine Verification Suite:
## Capital Host, Water Spine, 5-Capital Terrace Infill, Multi-Level Landmark
## Precinct Compounds, RTX 4060 Guardrails, and Zero-Orphan Teardown.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_spine_capitals.gd

const Loader = preload("res://scripts/v5_capital_masterplan_loader.gd")
const HydratorScript = preload("res://scripts/v5_capital_masterplan_hydrator.gd")
const TerracePlan = preload("res://scripts/seed_terrace_plan.gd")
const WorldgenConfig = preload("res://scripts/seed_worldgen_config.gd")
const PlazaRuntime = preload("res://scripts/v5_plaza_runtime.gd")
const AssetHydratorScript = preload("res://scripts/seed_asset_hydrator.gd")
const MountainCity = preload("res://scripts/seed_mountain_city.gd")
const MegacityHlodScript = preload("res://scripts/megacity_hlod.gd")

var _checks: int = 0
var _errors: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, msg: String) -> void:
	_checks += 1
	if not ok:
		_errors += 1
		_failures.append(msg)
		push_error("SPINE_CAPITALS FAIL: " + msg)


static func _collect_mesh_instances(node: Node) -> Array[MeshInstance3D]:
	var out: Array[MeshInstance3D] = []
	if node == null:
		return out
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			out.append(cur as MeshInstance3D)
		for ch: Node in cur.get_children():
			stack.append(ch)
	return out


static func _collect_multimeshes(node: Node) -> Array[MultiMeshInstance3D]:
	var out: Array[MultiMeshInstance3D] = []
	if node == null:
		return out
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MultiMeshInstance3D:
			out.append(cur as MultiMeshInstance3D)
		for ch: Node in cur.get_children():
			stack.append(ch)
	return out


static func _ray_hits_point_sphere(eye: Vector3, tgt: Vector3, pt: Vector3, radius_m: float) -> bool:
	var ab: Vector3 = tgt - eye
	var len_sq: float = ab.length_squared()
	if len_sq < 1e-6:
		return false
	var t: float = clampf((pt - eye).dot(ab) / len_sq, 0.0, 1.0)
	if t <= 0.02 or t >= 0.94:
		return false
	var closest: Vector3 = eye + ab * t
	return closest.distance_to(pt) < radius_m


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "must execute in headless mode only")
	await process_frame

	var base_orphans: int = Node.get_orphan_node_ids().size()
	var tcfg: Dictionary = WorldgenConfig.get_section("terraces")
	var pcfg: Dictionary = tcfg.get("precinct_compounds", {}) as Dictionary
	var perf_cfg: Dictionary = WorldgenConfig.get_section("perf_guardrails")
	var max_empty_r_target: float = float(tcfg.get("max_empty_circle_radius_m", 14.0))
	var artisan_target: float = float(tcfg.get("artisan_area_per_anchor_m2", 3000.0))
	var citadel_target: float = float(tcfg.get("citadel_area_per_anchor_m2", 5000.0))
	var max_infill_batches: int = int(tcfg.get("max_new_batches", 8))
	var max_compound_batches: int = int(pcfg.get("max_compound_batches_per_capital", 4))
	var max_night_lights_cap: int = int(perf_cfg.get("outer_capital_max_night_lights", 28))

	_check(WorldgenConfig.is_loaded(), "SeedWorldgenConfig loaded worldgen_tuning.v1.json")
	_check(max_empty_r_target <= 14.01, "config max_empty_circle_radius_m <= 14.0")
	_check(max_night_lights_cap <= 32, "config outer_capital_max_night_lights <= 32 (got %d)" % max_night_lights_cap)

	var registry: Dictionary = Loader.load_capitals_registry()
	var caps: Array = registry.get("capitals", []) as Array
	_check(caps.size() == 5, "registry indexes all 5 capitals (got %d)" % caps.size())

	var hydrator: RefCounted = HydratorScript.new()
	var verified_water_bodies: Dictionary = {}
	var observed_archetypes: Dictionary = {}
	var total_compounds: int = 0
	var total_infill_instances: int = 0

	# ------------------------------------------------------------------
	# 1. Full 5-Capital Hydration Audit (Water, Compounds, Infill, LOS, Budgets)
	# ------------------------------------------------------------------
	for c_raw: Variant in caps:
		var cap: Dictionary = c_raw as Dictionary
		var cid: String = str(cap.get("cityId", ""))
		var bp_rel: String = "../" + str(cap.get("blueprintPath", ""))
		var mp: Dictionary = Loader.load_masterplan(bp_rel)
		_check(not mp.is_empty(), "%s masterplan loaded" % cid)
		if mp.is_empty():
			continue

		var resident_set: Dictionary = {}
		for b_v: Variant in (mp.get("buildings", []) as Array):
			if b_v is Dictionary:
				resident_set[str((b_v as Dictionary).get("assetId", ""))] = true
		for p_v: Variant in (mp.get("props", []) as Array):
			if p_v is Dictionary:
				resident_set[str((p_v as Dictionary).get("assetId", ""))] = true

		var res: Dictionary = hydrator.call("hydrate_masterplan", mp, {
			"with_collision": false,
			"with_lighting": true,
			"with_fixture_lights": true,
			"with_horizon": false,
			"with_atmosphere_v2": false,
			"weather_condition": "night" if cid == "capital_ironthorn_frostgate" else "noon_clear",
			"quality_tier": "High",
		}) as Dictionary
		_check(bool(res.get("ok", false)), "%s hydrate_masterplan ok=true (errors=%s)" % [cid, str(res.get("errors", []))])
		_check(int(res.get("missing_glb_count", -1)) == 0, "%s zero missing GLBs" % cid)

		var scene_root: Node3D = res.get("root", null) as Node3D
		_check(scene_root != null, "%s scene_root valid" % cid)
		if scene_root == null:
			continue
		root.add_child(scene_root)
		await process_frame

		# 1a. Water Spine Verification (0 StandardMaterial3D mirror water, ShaderMaterial + UV2)
		var water_root: Node = scene_root.get_node_or_null("Water")
		if water_root != null:
			for body_ch: Node in water_root.get_children():
				var bname: String = str(body_ch.name)
				var meshes: Array[MeshInstance3D] = _collect_mesh_instances(body_ch)
				_check(not meshes.is_empty(), "%s water body %s mounted mesh" % [cid, bname])
				for wmi: MeshInstance3D in meshes:
					var wmat: Material = wmi.material_override
					if wmat == null and wmi.mesh != null and wmi.mesh.get_surface_count() > 0:
						wmat = wmi.mesh.surface_get_material(0)
					_check(not (wmat is StandardMaterial3D), "%s %s has NO StandardMaterial3D mirror water" % [cid, bname])
					_check(wmat is ShaderMaterial, "%s %s uses ShaderMaterial from SeedWaterDomainRenderer" % [cid, bname])
					if wmat is ShaderMaterial:
						var sm: ShaderMaterial = wmat as ShaderMaterial
						var spath: String = sm.shader.resource_path if sm.shader != null else ""
						var ok_shader: bool = spath.ends_with("seed_water_surface.gdshader") or spath.ends_with("river_surface.gdshader")
						_check(ok_shader, "%s %s shader is approved water spine shader (got %s)" % [cid, bname, spath])
						_check(bool(sm.get_shader_parameter("use_vertex_shoreline_data")), "%s %s enables use_vertex_shoreline_data" % [cid, bname])
					if wmi.mesh != null and wmi.mesh.get_surface_count() > 0:
						var arrs: Array = wmi.mesh.surface_get_arrays(0)
						var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
						var uv2s: PackedVector2Array = arrs[Mesh.ARRAY_TEX_UV2] as PackedVector2Array
						_check(not verts.is_empty() and uv2s.size() == verts.size(), "%s %s carries full UV2 shoreline data" % [cid, bname])
				verified_water_bodies[bname] = true

		# 1b. RTX 4060 Guardrails (Night light cap + RoadRelief / Quay visibility_range_end)
		if cid == "capital_ironthorn_frostgate":
			var fix_stats: Dictionary = res.get("fixture_lights", {}) as Dictionary
			var fix_cnt: int = int(fix_stats.get("count", 999))
			_check(fix_cnt <= max_night_lights_cap, "%s night fixture lights <= %d (got %d)" % [cid, max_night_lights_cap, fix_cnt])

		var roads_node: Node = scene_root.get_node_or_null("Roads")
		if roads_node != null:
			var relief_checked: int = 0
			var relief_missing_vis: int = 0
			for rmi: MeshInstance3D in _collect_mesh_instances(roads_node):
				if str(rmi.name).begins_with("RoadRelief_"):
					relief_checked += 1
					if rmi.visibility_range_end <= 0.0:
						relief_missing_vis += 1
			_check(relief_checked > 0 and relief_missing_vis == 0, "%s all RoadRelief_* set visibility_range_end (%d checked, %d missing)" % [cid, relief_checked, relief_missing_vis])
		if cid == "pilot_port_hydro_megacity":
			var q_node: Node = scene_root.get_node_or_null("WaterfrontQuays")
			var q_meshes: Array[MeshInstance3D] = _collect_mesh_instances(q_node)
			_check(not q_meshes.is_empty() and q_meshes[0].visibility_range_end > 0.0, "%s WaterfrontQuayRelief sets visibility_range_end" % cid)

		# 1c. Multi-Level Enclosing Landmark Precinct Compounds
		var comp_summary: Dictionary = res.get("precinct_compounds", {}) as Dictionary
		var comp_arch: String = str(comp_summary.get("culture_archetype", ""))
		if not comp_arch.is_empty():
			observed_archetypes[comp_arch] = true
		var comp_list: Array = comp_summary.get("compounds", []) as Array
		var comp_batches: int = int(comp_summary.get("multimesh_batches", -1))
		_check(comp_list.size() >= 2, "%s mounts >= 2 landmark precinct compounds (got %d)" % [cid, comp_list.size()])
		_check(comp_batches >= 1 and comp_batches <= max_compound_batches, "%s compound MultiMesh batches in [1, %d] (got %d)" % [cid, max_compound_batches, comp_batches])
		total_compounds += comp_list.size()

		var flagship_comp_ok: int = 0
		for c_item: Variant in comp_list:
			var cd: Dictionary = c_item as Dictionary
			var cname: String = str(cd.get("compound_id", ""))
			var tiers_n: int = int(cd.get("distinct_elevation_count", 0))
			var wings_n: int = int(cd.get("flanking_structure_count", 0))
			var focal_n: int = int(cd.get("focal_prop_count", 0))
			var has_gate_or_wall: bool = bool(cd.get("has_gatehouse_threshold", false)) or int(cd.get("enclosing_wall_count", 0)) > 0
			if bool(cd.get("is_flagship_hall", false)):
				_check(tiers_n >= 2, "%s %s has >= 2 distinct elevation tiers (got %d)" % [cid, cname, tiers_n])
				_check(has_gate_or_wall, "%s %s has gatehouse threshold / enclosing walls" % [cid, cname])
				_check(wings_n >= 2, "%s %s has >= 2 flanking wings (got %d)" % [cid, cname, wings_n])
				_check(focal_n >= 4, "%s %s has >= 4 courtyard focal props (got %d)" % [cid, cname, focal_n])
				flagship_comp_ok += 1
		_check(flagship_comp_ok == 2, "%s both Grand Flagship Halls carry multi-level enclosing precinct compounds (got %d)" % [cid, flagship_comp_ok])

		var comp_node: Node = scene_root.get_node_or_null("PrecinctCompounds")
		var comp_mmis: Array[MultiMeshInstance3D] = _collect_multimeshes(comp_node)
		_check(comp_mmis.size() == comp_batches and comp_mmis.size() <= max_compound_batches, "%s PrecinctCompounds MultiMesh count matches budget (%d <= %d)" % [cid, comp_mmis.size(), max_compound_batches])
		for mmi: MultiMeshInstance3D in comp_mmis:
			var ic: int = mmi.multimesh.instance_count if mmi.multimesh != null else 0
			var eid: String = str(mmi.get_meta("entry_id", ""))
			_check(resident_set.has(eid), "%s compound batch %s uses already-resident capital GLB" % [cid, eid])
			_check(mmi.custom_aabb.has_volume(), "%s compound batch %s carries custom_aabb" % [cid, mmi.name])
			_check(mmi.has_meta("instance_transforms") and (mmi.get_meta("instance_transforms") as Array).size() == ic, "%s compound batch %s carries instance_transforms" % [cid, mmi.name])
			_check(mmi.has_meta("instance_transforms_12") and (mmi.get_meta("instance_transforms_12") as PackedFloat32Array).size() == ic * 12, "%s compound batch %s carries instance_transforms_12" % [cid, mmi.name])

		# 1d. 5-Capital Terrace Infill & Road Verge Density + Draw-Call Budget
		var inf_summary: Dictionary = res.get("terrace_infill", {}) as Dictionary
		var inf_batches: int = int(inf_summary.get("multimesh_batches", -1))
		var inf_count: int = int(inf_summary.get("total_placements", 0))
		var cov: Dictionary = inf_summary.get("coverage", {}) as Dictionary
		var max_empty_r: float = float(cov.get("max_empty_circle_radius_m", 999.0))
		var art_m2: float = float(cov.get("artisan_area_per_anchor_m2", 0.0))
		var cit_m2: float = float(cov.get("citadel_area_per_anchor_m2", 0.0))
		_check(inf_batches >= 1 and inf_batches <= max_infill_batches, "%s terrace infill MultiMesh batches in [1, %d] (got %d)" % [cid, max_infill_batches, inf_batches])
		_check(inf_count > 0, "%s terrace infill placed anchors (got %d)" % [cid, inf_count])
		_check(max_empty_r <= max_empty_r_target, "%s max_empty_circle_radius_m <= %.1fm (got %.1fm)" % [cid, max_empty_r_target, max_empty_r])
		if float(cov.get("artisan_area_m2", 0.0)) > 0.0:
			_check(art_m2 <= artisan_target, "%s artisan area/anchor <= %.0f m2 (got %.0f m2)" % [cid, artisan_target, art_m2])
		if float(cov.get("citadel_area_m2", 0.0)) > 0.0:
			_check(cit_m2 <= citadel_target, "%s citadel area/anchor <= %.0f m2 (got %.0f m2)" % [cid, citadel_target, cit_m2])
		total_infill_instances += inf_count

		var inf_node: Node = scene_root.get_node_or_null("TerraceInfill")
		var inf_mmis: Array[MultiMeshInstance3D] = _collect_multimeshes(inf_node)
		_check(inf_mmis.size() == inf_batches and inf_mmis.size() <= max_infill_batches, "%s TerraceInfill MultiMesh count matches budget (%d <= %d)" % [cid, inf_mmis.size(), max_infill_batches])

		# Audit resident-only GLBs, MultiMesh metadata, and zero doorway / camera LOS blockage on every batch!
		var fh_halls: Array = (res.get("grand_flagship_halls", {}) as Dictionary).get("halls", []) as Array
		var cam_list: Array = mp.get("masterplan_cameras", []) as Array
		var doorway_blocks: int = 0
		var camera_blocks: int = 0
		for mmi: MultiMeshInstance3D in inf_mmis + comp_mmis:
			var ic: int = mmi.multimesh.instance_count if mmi.multimesh != null else 0
			var eid: String = str(mmi.get_meta("entry_id", ""))
			_check(resident_set.has(eid), "%s batch %s uses already-resident capital GLB" % [cid, eid])
			_check(mmi.custom_aabb.has_volume(), "%s batch %s carries custom_aabb" % [cid, mmi.name])
			var xfs: Array = mmi.get_meta("instance_transforms", []) as Array
			_check(xfs.size() == ic, "%s batch %s instance_transforms count == %d" % [cid, mmi.name, ic])
			for xf_v: Variant in xfs:
				var pos: Vector3 = (xf_v as Transform3D).origin
				for h_v: Variant in fh_halls:
					var hm: Dictionary = h_v as Dictionary
					var thr_a: Array = hm.get("portal_threshold_world", [0, 0, 0]) as Array
					var out_a: Array = hm.get("portal_outward_world", [0, 0, 1]) as Array
					var thr := Vector3(float(thr_a[0]), float(thr_a[1]), float(thr_a[2]))
					var out2 := Vector2(float(out_a[0]), float(out_a[2])).normalized()
					if absf(pos.y - thr.y) <= 3.5:
						var rel := Vector2(pos.x - thr.x, pos.z - thr.z)
						var fwd: float = rel.dot(out2)
						var lat: float = absf(rel.x * (-out2.y) + rel.y * out2.x)
						var pw: float = float(hm.get("portal_width_m", 4.4)) * 0.5 + 0.8
						if fwd >= -1.0 and fwd <= 10.0 and lat < pw:
							doorway_blocks += 1
				for cm_v: Variant in cam_list:
					var cm: Dictionary = cm_v as Dictionary
					var e_a: Array = cm.get("eyeM", [0, 0, 0]) as Array
					var t_a: Array = cm.get("targetM", [0, 0, 0]) as Array
					var eye_v := Vector3(float(e_a[0]), float(e_a[1]), float(e_a[2]))
					var tgt_v := Vector3(float(t_a[0]), float(t_a[1]), float(t_a[2]))
					if _ray_hits_point_sphere(eye_v, tgt_v, pos + Vector3(0.0, 1.5, 0.0), 0.75):
						camera_blocks += 1
		_check(doorway_blocks == 0, "%s zero compound/infill placements block Flagship Hall doorways (got %d)" % [cid, doorway_blocks])
		_check(camera_blocks == 0, "%s zero compound/infill placements block masterplan camera LOS (got %d)" % [cid, camera_blocks])

		# Teardown this capital cleanly before moving to the next
		hydrator.call("cleanup")
		await process_frame

	# Verify ALL 4 capital water bodies were verified through SeedWaterDomainRenderer
	for req_water: String in ["Water_HarborBasin", "Water_DawnwaterRiver", "Water_SilverbrookCanal", "Water_MoonwellBasin"]:
		_check(verified_water_bodies.has(req_water), "verified water spine body: %s" % req_water)

	# Verify distinct cultural archetypes across the 5 independent capitals (zero homogenization)
	_check(observed_archetypes.size() == 5, "all 5 capitals resolved to 5 distinct cultural archetypes (got %s)" % str(observed_archetypes.keys()))

	# ------------------------------------------------------------------
	# 2. Idempotent mount_once() + Unmount/Remount Cycle
	# ------------------------------------------------------------------
	var mount_stage := Node3D.new()
	mount_stage.name = "MountOnceStage"
	root.add_child(mount_stage)
	var m1: Node3D = HydratorScript.mount_once(mount_stage, &"capital_ironthorn_frostgate")
	var m2: Node3D = HydratorScript.mount_once(mount_stage, &"capital_ironthorn_frostgate")
	_check(m1 != null and m1 == m2, "mount_once() is strictly idempotent for capital_ironthorn_frostgate")
	_check(mount_stage.get_child_count() == 1, "mount_once() leaves exactly 1 mounted child (got %d)" % mount_stage.get_child_count())
	HydratorScript.teardown_scene(m1)
	var m3: Node3D = HydratorScript.mount_once(mount_stage, &"capital_ironthorn_frostgate")
	_check(m3 != null and is_instance_valid(m3), "mount_once() cleanly remounts after teardown_scene()")
	HydratorScript.teardown_scene(m3)
	root.remove_child(mount_stage)
	mount_stage.free()
	await process_frame

	# ------------------------------------------------------------------
	# 3. Live Deferred Greyharbor Upper-Terrace Spine + MegacityHlod Guard
	# ------------------------------------------------------------------
	var live_stage := Node3D.new()
	live_stage.name = "LiveGreyharborStage"
	root.add_child(live_stage)
	var live_hyd := AssetHydratorScript.new()
	live_hyd.set_lru_capacity(128)
	var gh_mp: Dictionary = Loader.load_masterplan(Loader.DEFAULT_GREYHARBOR_REL_PATH)
	var gh_res_ids: Array[String] = []
	var gh_seen: Dictionary = {}
	for b_v: Variant in (gh_mp.get("buildings", []) as Array):
		if b_v is Dictionary:
			var aid: String = str((b_v as Dictionary).get("assetId", ""))
			if not aid.is_empty() and not gh_seen.has(aid):
				gh_seen[aid] = true
				gh_res_ids.append(aid)
	for p_v: Variant in (gh_mp.get("props", []) as Array):
		if p_v is Dictionary:
			var aid: String = str((p_v as Dictionary).get("assetId", ""))
			if not aid.is_empty() and not gh_seen.has(aid):
				gh_seen[aid] = true
				gh_res_ids.append(aid)
	var live_landmarks: Array = [
		{"id": "L17_LiveCivicHall", "district": "acropolis_citadel", "pos_m": Vector3(344.0, 136.0, -1148.0), "dimensions_m": [32.0, 28.0, 30.0], "yaw_deg": 0.0, "is_flagship_hall": true},
		{"id": "L20_LiveCitadelKeep", "district": "acropolis_citadel", "pos_m": Vector3(552.0, 152.0, -1184.0), "dimensions_m": [36.0, 32.0, 32.0], "yaw_deg": 0.0, "is_flagship_hall": false},
	]
	var live_res: Dictionary = MountainCity.build_live_upper_terrace_spine(
		live_stage, live_hyd, Callable(), PackedStringArray(gh_res_ids), [], live_landmarks, {"seed": 20261221, "measure_coverage": true}
	)
	_check(bool(live_res.get("ok", false)), "live Greyharbor upper-terrace spine mounted ok")
	_check(int(live_res.get("compound_batches", 0)) >= 1 and int(live_res.get("compound_batches", 99)) <= max_compound_batches, "live upper-terrace compound batches in [1, %d]" % max_compound_batches)
	_check(int(live_res.get("infill_batches", 0)) >= 1 and int(live_res.get("infill_batches", 99)) <= max_infill_batches, "live upper-terrace infill batches in [1, %d]" % max_infill_batches)
	var live_cov: Dictionary = live_res.get("coverage", {}) as Dictionary
	_check(float(live_cov.get("max_empty_circle_radius_m", 999.0)) <= max_empty_r_target, "live Greyharbor upper terraces max_empty_circle <= %.1fm (got %.1fm)" % [max_empty_r_target, float(live_cov.get("max_empty_circle_radius_m", 999.0))])
	MountainCity.teardown_live_upper_terrace_spine(live_res.get("node", null) as Node3D)
	live_hyd.clear_cache()
	live_hyd = null
	root.remove_child(live_stage)
	live_stage.free()

	# MegacityHlod duplicate _process() elimination check
	var hlod: Node3D = MegacityHlodScript.new() as Node3D
	hlod.set("auto_update_active_camera", false)
	root.add_child(hlod)
	hlod.call("update_for_camera", Vector3(10.0, 20.0, -50.0), true)
	_check(not hlod.is_processing(), "MegacityHlod disables _process() when externally driven by SeedWorldStream")
	root.remove_child(hlod)
	hlod.free()

	# Final clean teardown check
	MountainCity.clear_static_cache()
	PlazaRuntime.clear_static_cache()
	hydrator = null
	await process_frame
	await process_frame

	var orphan_delta: int = Node.get_orphan_node_ids().size() - base_orphans
	_check(orphan_delta == 0, "zero orphan nodes leaked on teardown (delta=%d)" % orphan_delta)

	print("SPINE_CAPITALS capitals=5/5 water_bodies=%d/4 archetypes=%d/5 compounds=%d infill_instances=%d checks=%d failures=%d orphan_delta=%d" % [
		verified_water_bodies.size(),
		observed_archetypes.size(),
		total_compounds,
		total_infill_instances,
		_checks,
		_errors,
		orphan_delta,
	])
	quit(1 if _errors > 0 else 0)
