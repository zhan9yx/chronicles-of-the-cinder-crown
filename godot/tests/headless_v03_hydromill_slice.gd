extends SceneTree

## Headless verification harness for V03-KM:
##   - 0 primitive BoxMesh relics across WaterwheelRig, SluiceGate, BucketController,
##     SeedVesselWindRig, SeedHydromillSliceComposer, and upgraded HydroMillAnchor!
##   - Real sculpted catalog .glb hydration for WaterwheelRig (separated static frame
##     vs rotating paddle wheel), SluiceGate (coursed masonry archway + portcullis +
##     winch + catalog lock), BucketController (`pi_item_wooden_bucket.glb` + dynamic
##     `seed_water_surface.gdshader` water disc), and SeedVesselWindRig (auto-discover
##     catalog vessels + sculpted lapstrake curved-hull ArrayMesh + XPBD sails/shrouds).
##   - >= 180 tightly composed real catalog props inside the 120m x 125m Hydro-Mill
##     vertical slice (`x: -380..-260`, `z: -545..-420`, `y = 34m`) with 0 overlaps
##     against buildings, NPCs, spawns, and unobstructed sightlines from spawn
##     `[-324, 34, -468]` to Tomas, Sluice/Waterwheel, and Harbor/Wilds Overlook!
##   - Strictly 0 orphan node leaks and 0 windows (`godot --headless`).

const SLICE_X_MIN: float = -380.0
const SLICE_X_MAX: float = -260.0
const SLICE_Z_MIN: float = -545.0
const SLICE_Z_MAX: float = -420.0

var _ran: bool = false
var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_suite()
	if _failures.is_empty():
		print("PASS headless_v03_hydromill_slice %d" % _checks)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL headless_v03_hydromill_slice: " + f)
		quit(1)
	return false


func _count_box_meshes(node: Node) -> int:
	if node == null:
		return 0
	var count: int = 0
	if node is MeshInstance3D and (node as MeshInstance3D).mesh is BoxMesh:
		count += 1
	for child: Node in node.get_children():
		count += _count_box_meshes(child)
	return count


func _rotated_xz_rect(pos: Vector3, sz: Vector3, rot_y_deg: float) -> Dictionary:
	var r: float = deg_to_rad(rot_y_deg)
	var c: float = absf(cos(r))
	var s: float = absf(sin(r))
	var hx: float = sz.x * 0.5 * c + sz.z * 0.5 * s
	var hz: float = sz.x * 0.5 * s + sz.z * 0.5 * c
	return {
		"x0": pos.x - hx,
		"x1": pos.x + hx,
		"z0": pos.z - hz,
		"z1": pos.z + hz,
		"y": pos.y,
	}


func _vec3_from_arr(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3.ZERO


func _build_mock_legacy_hydro_anchor() -> Node3D:
	# Mirrors the exact legacy BoxMesh placeholders from seed_world_main.tscn
	var anchor := Node3D.new()
	anchor.name = "HydroMillAnchor"
	anchor.position = Vector3(-318.0, 34.0, -482.0)

	var cliff := StaticBody3D.new()
	cliff.name = "CanalCliff"
	cliff.position = Vector3(-3.1, 3.0, 0.0)
	var cliff_mi := MeshInstance3D.new()
	cliff_mi.name = "CliffMesh"
	var cbox := BoxMesh.new()
	cbox.size = Vector3(3.8, 6.0, 5.4)
	cliff_mi.mesh = cbox
	cliff.add_child(cliff_mi)
	anchor.add_child(cliff)

	for wname: String in ["CanalWall_N", "CanalWall_S"]:
		var cw := StaticBody3D.new()
		cw.name = wname
		var cw_mi := MeshInstance3D.new()
		var wbox := BoxMesh.new()
		wbox.size = Vector3(3.45, 1.05, 0.42)
		cw_mi.mesh = wbox
		cw.add_child(cw_mi)
		anchor.add_child(cw)

	var sg := AnimatableBody3D.new()
	sg.name = "SluiceGate"
	sg.position = Vector3(-1.33, 7.45, 0.0)
	var gm := MeshInstance3D.new()
	gm.name = "GateMesh"
	var gbox := BoxMesh.new()
	gbox.size = Vector3(0.28, 1.05, 1.48)
	gm.mesh = gbox
	sg.add_child(gm)
	anchor.add_child(sg)

	var trough_root := Node3D.new()
	trough_root.name = "StoneTroughRoot"
	trough_root.position = Vector3(2.4, 0.0, 0.0)
	var tb := StaticBody3D.new()
	tb.name = "TroughBody"
	var tmi := MeshInstance3D.new()
	tmi.name = "Base"
	tmi.mesh = BoxMesh.new()
	tb.add_child(tmi)
	trough_root.add_child(tb)
	anchor.add_child(trough_root)

	var lever := Node3D.new()
	lever.name = "SluiceLever"
	lever.position = Vector3(-0.9, 0.0, 2.6)
	var lmi := MeshInstance3D.new()
	lmi.mesh = BoxMesh.new()
	lever.add_child(lmi)
	anchor.add_child(lever)

	return anchor


func _run_suite() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var test_root := Node3D.new()
	test_root.name = "V03_KM_TestWorld"
	root.add_child(test_root)

	var hydrator: SeedAssetHydrator = SeedAssetHydrator.new()

	# ------------------------------------------------------------------
	# 1. WaterwheelRig: 0 BoxMesh, real catalog rotor extraction & static frame separation
	# ------------------------------------------------------------------
	var wheel := WaterwheelRig.new()
	wheel.name = "WaterwheelRig"
	wheel.auto_hydrate_catalog = false
	test_root.add_child(wheel)
	var wheel_hres: Dictionary = wheel.hydrate_catalog_visual(hydrator)
	var wheel_diag: Dictionary = wheel.get_visual_diagnostics()
	var wheel_boxes: int = _count_box_meshes(wheel)
	_check(wheel_boxes == 0, "WaterwheelRig has 0 BoxMesh primitives (got %d)" % wheel_boxes)
	_check(wheel.axle_anchor != null and wheel.wheel_body != null and wheel.hinge_joint != null, "WaterwheelRig preserves Jolt AxleAnchor, RigidBody3D, HingeJoint3D")
	_check(bool(wheel_diag.get("has_static_frame", false)), "WaterwheelRig has separate static timber trestle frame on axle_anchor")
	_check(bool(wheel_hres.get("ok", false)), "WaterwheelRig hydrated real catalog waterwheel (mode=%s)" % str(wheel_diag.get("visual_mode", "")))
	_check(int(wheel_diag.get("catalog_rotor_verts", 0)) >= 500 or str(wheel_diag.get("visual_mode", "")) == "catalog_glb_separated", "WaterwheelRig cleanly extracted/separated sculpted catalog rotor (verts=%d)" % int(wheel_diag.get("catalog_rotor_verts", 0)))

	# ------------------------------------------------------------------
	# 2. SluiceGate: 0 BoxMesh, coursed masonry archway + portcullis + winch + catalog accent
	# ------------------------------------------------------------------
	var sluice_host := Node3D.new()
	sluice_host.name = "SluiceHost"
	test_root.add_child(sluice_host)
	var sluice := SluiceGate.new()
	sluice.name = "SluiceGate"
	sluice.position = Vector3(-1.33, 7.45, 0.0)
	sluice.auto_build_archway = false
	sluice_host.add_child(sluice)
	var sluice_arch: Dictionary = sluice.attach_archway_to_parent(sluice_host, hydrator)
	var sluice_diag: Dictionary = sluice.get_visual_diagnostics()
	var sluice_boxes: int = _count_box_meshes(sluice_host)
	_check(sluice_boxes == 0, "SluiceGate + ArchwayFrame has 0 BoxMesh primitives (got %d)" % sluice_boxes)
	_check(bool(sluice_arch.get("ok", false)), "SluiceGate built coursed-masonry archway + gear-winch frame")
	_check(int(sluice_diag.get("duplicate_whole_gate_count", -1)) == 0 and bool(sluice_diag.get("has_structural_supports", false)), "SluiceGate forbids duplicate whole-gate stacking and seats pier/headwall structural supports (dup=%d supports=%s)" % [int(sluice_diag.get("duplicate_whole_gate_count", -1)), str(sluice_diag.get("has_structural_supports", false))])
	_check(sluice.get_node_or_null("GateMesh") != null, "SluiceGate preserves GateMesh path compatibility")
	sluice.set_gate_open(false, true)
	_check(sluice.get_open_fraction() < 0.05, "SluiceGate closes cleanly to open_fraction ~0.0")
	sluice.set_gate_open(true, true)
	_check(sluice.get_open_fraction() > 0.95, "SluiceGate opens cleanly to open_fraction ~1.0")

	# ------------------------------------------------------------------
	# 3. BucketController: 0 BoxMesh, pi_item_wooden_bucket.glb + dynamic water disc
	# ------------------------------------------------------------------
	var bucket := BucketController.new()
	bucket.name = "BucketController"
	bucket.auto_hydrate_catalog = false
	test_root.add_child(bucket)
	var bucket_hres: Dictionary = bucket.hydrate_catalog_visual(hydrator)
	var bucket_diag: Dictionary = bucket.get_visual_diagnostics()
	var bucket_boxes: int = _count_box_meshes(bucket)
	_check(bucket_boxes == 0, "BucketController has 0 BoxMesh primitives (got %d)" % bucket_boxes)
	_check(bool(bucket_hres.get("ok", false)) and str(bucket_diag.get("visual_mode", "")) == "catalog_glb", "BucketController hydrated real mastercraft pi_item_wooden_bucket.glb")
	_check(bool(bucket_diag.get("has_water_level_disc", false)) and bool(bucket_diag.get("water_disc_uses_shader", false)), "BucketController carries dynamic seed_water_surface.gdshader water-level disc")
	_check(not bool(bucket_diag.get("water_disc_visible", true)), "BucketController water disc hidden when empty (dry closed-shell invariant)")
	bucket.apply_ledger_receipt({"liquid_mass_mg": 14000000, "capacity_mg": 28000000, "liquid_kind": "water", "liquid_uid": 7, "state": "carrying"})
	var bucket_filled_diag: Dictionary = bucket.get_visual_diagnostics()
	_check(bool(bucket_filled_diag.get("water_disc_visible", false)), "BucketController water disc becomes visible dynamically when filled")

	# ------------------------------------------------------------------
	# 4. SeedVesselWindRig: 0 BoxMesh, 30m Brigantine, lapstrake/catalog hull + XPBD sails
	# ------------------------------------------------------------------
	var vessel := SeedVesselWindRig.new()
	vessel.name = "HarborBrigantineRig"
	var vessel_info: Dictionary = vessel.attach_to_world(test_root, "Brigantine", Vector3(-92.0, 0.0, -168.0), 0.0, null, null)
	var vessel_boxes: int = _count_box_meshes(vessel)
	_check(vessel_boxes == 0, "SeedVesselWindRig has 0 BoxMesh primitives (got %d)" % vessel_boxes)
	_check(absf(float(vessel_info.get("length_m", 0.0)) - 30.0) < 0.01, "Brigantine scaled to exact 30.0m maritime length")
	_check(int(vessel_info.get("sail_panel_count", 0)) == 2 and int(vessel_info.get("shroud_rope_count", 0)) >= 14, "Brigantine preserves dynamic XPBD sails and taut continuous shrouds")
	vessel.set_controls(PI * 0.5, 0.0, 0.0, false, 0.0)
	var vm: Dictionary = {}
	for _i: int in range(120):
		vm = vessel.step_vessel(0.05, Vector3(0.0, 0.0, -10.0))
	_check(float(vm.get("forward_speed_mps", 0.0)) > 1.2 and float(vm.get("max_sail_billow_disp_m", 0.0)) > 0.05, "Brigantine wind propulsion & XPBD sail billow live (spd=%.2f, billow=%.3f)" % [float(vm.get("forward_speed_mps", 0.0)), float(vm.get("max_sail_billow_disp_m", 0.0))])
	vessel.shutdown()

	# ------------------------------------------------------------------
	# 5. Hydro-Mill 120m x 125m Vertical Slice (SeedWorldStream + Composer + Dresser)
	# ------------------------------------------------------------------
	var mock_anchor: Node3D = _build_mock_legacy_hydro_anchor()
	test_root.add_child(mock_anchor)
	_check(_count_box_meshes(mock_anchor) >= 5, "Mock legacy HydroMillAnchor starts with >= 5 BoxMesh relics before upgrade")

	var world_stream := SeedWorldStream.new()
	world_stream.name = "SeedWorldStream"
	test_root.add_child(world_stream)
	var layout: Dictionary = world_stream.build_true_scale_world(hydrator, null, "High")
	_check(bool(layout.get("ok", false)), "SeedWorldStream.build_true_scale_world succeeded")

	var composer: SeedHydromillSliceComposer = world_stream.get_hydromill_slice_composer()
	var dresser: SeedCityDresser = world_stream.get_city_dresser()
	_check(composer != null, "SeedHydromillSliceComposer attached cleanly to SeedWorldStream")
	_check(dresser != null, "SeedCityDresser attached cleanly to SeedWorldStream")

	var slice_stats: Dictionary = layout.get("hydromill_slice", {}) as Dictionary
	var dressing_stats: Dictionary = layout.get("city_dressing", {}) as Dictionary
	var composer_boxes: int = _count_box_meshes(composer)
	var upgraded_anchor_boxes: int = _count_box_meshes(mock_anchor)
	_check(composer_boxes == 0, "SeedHydromillSliceComposer has 0 BoxMesh primitives (got %d)" % composer_boxes)
	_check(upgraded_anchor_boxes == 0, "Upgraded HydroMillAnchor (CanalCliff, SluiceGate, StoneTrough, Lever) has 0 BoxMesh primitives (got %d)" % upgraded_anchor_boxes)
	_check(bool(slice_stats.get("hydro_anchor_upgraded", false)), "Composer upgraded HydroMillAnchor primitives in-place")
	_check(int(slice_stats.get("framing_cottage_count", 0)) >= 4, "Composer hydrated >= 4 real V1 framing cottages/workshops (got %d)" % int(slice_stats.get("framing_cottage_count", 0)))
	_check(int(slice_stats.get("tree_and_flora_count", 0)) >= 10, "Composer placed >= 10 sculpted/catalog slice trees (got %d)" % int(slice_stats.get("tree_and_flora_count", 0)))
	_check(int(slice_stats.get("fallback_count", -1)) == 0, "SeedHydromillSliceComposer has 0 fallback assets (got %d)" % int(slice_stats.get("fallback_count", -1)))
	_check(int(dressing_stats.get("fallback_count", -1)) == 0, "SeedCityDresser has 0 fallback assets (got %d)" % int(dressing_stats.get("fallback_count", -1)))

	# Verify all 5 cohesive human-scale spatial zones are populated
	var zcounts: Dictionary = slice_stats.get("zone_counts", {}) as Dictionary
	for req_zone: String in ["spawn_forecourt", "artisan_bridge_lane", "sluice_gorge_core", "tomas_courtyard", "wilds_overlook"]:
		_check(int(zcounts.get(req_zone, 0)) >= 8, "Hydro-Mill spatial zone '%s' richly composed (>= 8 elements, got %d)" % [req_zone, int(zcounts.get(req_zone, 0))])

	# Count ALL real catalog props inside the 120m x 125m Hydro-Mill vertical slice
	var slice_props_all: Array[Dictionary] = []
	for rec: Dictionary in dresser.get_placed_props():
		var pos: Vector3 = rec["pos"] as Vector3
		if pos.x >= SLICE_X_MIN and pos.x <= SLICE_X_MAX and pos.z >= SLICE_Z_MIN and pos.z <= SLICE_Z_MAX and absf(pos.y - 34.0) <= 6.0:
			slice_props_all.append(rec)
	for crec: Dictionary in composer.get_placed_props():
		var cpos: Vector3 = crec["pos"] as Vector3
		if cpos.x >= SLICE_X_MIN and cpos.x <= SLICE_X_MAX and cpos.z >= SLICE_Z_MIN and cpos.z <= SLICE_Z_MAX and absf(cpos.y - 34.0) <= 6.0:
			slice_props_all.append(crec)

	var total_slice_props: int = slice_props_all.size()
	_check(total_slice_props >= 180, "Hydro-Mill 120m x 125m vertical slice contains >= 180 tightly composed real catalog props (got %d)" % total_slice_props)

	# Independent strict overlap audit across ALL slice props (buildings + extra cottages + NPCs + spawn)
	var plan: Dictionary = world_stream.load_site_plan()
	var building_rects: Array[Dictionary] = []
	for lm_raw: Variant in (plan.get("landmarks", []) as Array):
		if lm_raw is Dictionary:
			var lm: Dictionary = lm_raw as Dictionary
			building_rects.append(_rotated_xz_rect(_vec3_from_arr(lm.get("godot_pos", [0, 0, 0])), _vec3_from_arr(lm.get("envelope_m", [24, 16, 24])), 0.0))
	for k_raw: Variant in (plan.get("kit_placements", []) as Array):
		if k_raw is Dictionary:
			var k: Dictionary = k_raw as Dictionary
			building_rects.append(_rotated_xz_rect(_vec3_from_arr(k.get("pos", [0, 0, 0])), _vec3_from_arr(k.get("size_m", [16, 12, 12])), float(k.get("rot_y_deg", 0.0))))
	for b_raw: Variant in (plan.get("v1_buildings", []) as Array):
		if b_raw is Dictionary:
			var b: Dictionary = b_raw as Dictionary
			building_rects.append(_rotated_xz_rect(_vec3_from_arr(b.get("pos", [0, 0, 0])), _vec3_from_arr(b.get("size_m", [12, 9, 10])), float(b.get("rot_y_deg", 0.0))))
	for eb: Dictionary in SeedHydromillSliceComposer.get_framing_building_exclusions():
		building_rects.append({"x0": float(eb["raw_x0"]), "x1": float(eb["raw_x1"]), "z0": float(eb["raw_z0"]), "z1": float(eb["raw_z1"]), "y": float(eb["y"])})

	var npc_pts: Array[Vector3] = []
	for n_raw: Variant in (plan.get("npc_stations", []) as Array):
		if n_raw is Dictionary:
			npc_pts.append(_vec3_from_arr((n_raw as Dictionary).get("pos", [0, 0, 0])))
	var spawn_pt: Vector3 = _vec3_from_arr(plan.get("player_spawn", [-324.0, 34.0, -468.0]))

	var slice_bld_overlaps: int = 0
	var slice_npc_overlaps: int = 0
	var slice_spawn_overlaps: int = 0
	var sightline_blocks: int = 0

	for rec: Dictionary in slice_props_all:
		var pos: Vector3 = rec["pos"] as Vector3
		var rad: float = float(rec.get("footprint_radius", 0.55))
		for br: Dictionary in building_rects:
			if absf(pos.y - float(br["y"])) > 16.0:
				continue
			if pos.x >= float(br["x0"]) - rad and pos.x <= float(br["x1"]) + rad and pos.z >= float(br["z0"]) - rad and pos.z <= float(br["z1"]) + rad:
				slice_bld_overlaps += 1
				break
		for np: Vector3 in npc_pts:
			if absf(pos.y - np.y) <= 6.0 and Vector2(pos.x - np.x, pos.z - np.z).length() < 3.0:
				slice_npc_overlaps += 1
				break
		if Vector2(pos.x - spawn_pt.x, pos.z - spawn_pt.z).length() < 4.5:
			slice_spawn_overlaps += 1
		if str(rec.get("entry_id", "")) != "c9_exh_brass_harbor_spyglass" and SeedHydromillSliceComposer.point_in_protected_sightline(pos.x, pos.z, -0.35):
			sightline_blocks += 1

	_check(slice_bld_overlaps == 0, "Hydro-Mill slice audit: 0 building overlaps (got %d)" % slice_bld_overlaps)
	_check(slice_npc_overlaps == 0, "Hydro-Mill slice audit: 0 NPC overlaps (got %d)" % slice_npc_overlaps)
	_check(slice_spawn_overlaps == 0, "Hydro-Mill slice audit: 0 spawn overlaps (got %d)" % slice_spawn_overlaps)
	_check(sightline_blocks == 0 and bool(slice_stats.get("sightlines_unobstructed", false)), "Unobstructed sightlines from spawn [-324,34,-468] to Tomas, Sluice/Waterwheel & Harbor Overlook (blocks=%d)" % sightline_blocks)

	print("V03_KM_SUMMARY ", JSON.stringify({
		"waterwheel_mode": str(wheel_diag.get("visual_mode", "")),
		"waterwheel_rotor_verts": int(wheel_diag.get("catalog_rotor_verts", 0)),
		"sluice_catalog_accent": str(sluice_diag.get("catalog_entry_id", "")),
		"bucket_mode": str(bucket_diag.get("visual_mode", "")),
		"vessel_mode": str(vessel_info.get("hull_visual_mode", "")),
		"vessel_length_m": float(vessel_info.get("length_m", 0.0)),
		"slice_total_real_props": total_slice_props,
		"slice_curated_props": composer.get_placed_props().size(),
		"slice_dresser_props": int(dressing_stats.get("hydromill_slice_props", 0)),
		"slice_framing_cottages": int(slice_stats.get("framing_cottage_count", 0)),
		"slice_trees_and_flora": int(slice_stats.get("tree_and_flora_count", 0)),
		"zone_counts": zcounts,
		"total_box_meshes": wheel_boxes + sluice_boxes + bucket_boxes + vessel_boxes + composer_boxes + upgraded_anchor_boxes,
		"overlaps": {"building": slice_bld_overlaps, "npc": slice_npc_overlaps, "spawn": slice_spawn_overlaps, "sightline": sightline_blocks},
	}))

	# ------------------------------------------------------------------
	# 6. Full Teardown & 0-Leak Verification
	# ------------------------------------------------------------------
	world_stream.clear_world()
	sluice.cleanup()
	root.remove_child(test_root)
	test_root.free()
	hydrator.clear_cache()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(final_orphans == baseline_orphans, "Full teardown 0 orphan node leak (got %d vs %d)" % [final_orphans, baseline_orphans])
