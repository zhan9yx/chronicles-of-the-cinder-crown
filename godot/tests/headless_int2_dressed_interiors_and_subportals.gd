extends SceneTree
## WP-INT-2 Comprehensive Headless Verification & Dressed Interior Proof Snapshot Exporter.
##
## Usage:
##   godot --headless --path godot --script res://tests/headless_int2_dressed_interiors_and_subportals.gd
##   godot --headless --path godot --script res://tests/headless_int2_dressed_interiors_and_subportals.gd -- --export-dir /abs/path/to/snapshots
##
## Verifies:
##   1. All 14 archetypes dressed via Rust 4-layer SeedPropDresser + SeedInteriorCellManager:
##      - Pre-warmed enter_building() < 80 ms
##      - Density 0.70-1.20 props/m2
##      - 0 missing GLBs, 0 doorway obstructions, 0 OBB overlaps, >= 0.85 m walkable lanes
##      - Draw calls <= 22 per cell, MultiMeshInstance3D batches carry `instance_transforms`
##   2. Sunken pit (-0.5625m) & walkable loft 2F (+2.625m) sub-rooms furnished flush with 0 floating props
##   3. Live RoomCustomizer hot-swap (< 0.1 ms) for wallpaper/flooring/wainscot/ceiling + F5/F9 persistence
##   4. Nested cell_stack InteriorSubPortal roundtrip (Street -> 1F Tavern -> Deep Wine Cellar -> F5 -> F9 -> 1F -> Street)
##   5. Zero orphan nodes (`orphan_delta == 0`) & zero RID leaks (`rid_delta == 0`)

const CellManagerScript = preload("res://scripts/seed_interior_cell_manager.gd")
const CapitalInteriorScript = preload("res://scripts/seed_capital_interior_and_patrol.gd")
const SceneSnapshotExporterScript = preload("res://scripts/seed_scene_snapshot_exporter.gd")

var _checks: int = 0
var _failures: Array[String] = []


func _init() -> void:
	call_deferred("_run_all")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[WP-INT-2 FAIL] %s" % msg)


func _parse_export_dir() -> String:
	var args: PackedStringArray = OS.get_cmdline_user_args()
	for i: int in range(args.size()):
		if args[i] == "--export-dir" and i + 1 < args.size():
			return args[i + 1]
		if args[i].begins_with("--export-dir="):
			return args[i].substr("--export-dir=".length())
	var raw_args: PackedStringArray = OS.get_cmdline_args()
	for j: int in range(raw_args.size()):
		if raw_args[j] == "--export-dir" and j + 1 < raw_args.size():
			return raw_args[j + 1]
	return ""


func _audit_multimeshes_recursive(node: Node, stats: Dictionary) -> void:
	if node == null or not is_instance_valid(node):
		return
	if node is MultiMeshInstance3D:
		var mmi: MultiMeshInstance3D = node as MultiMeshInstance3D
		stats["total_mm"] = int(stats["total_mm"]) + 1
		var mm: MultiMesh = mmi.multimesh
		var expected_n: int = mm.instance_count if mm != null else 0
		var has_meta_xf: bool = mmi.has_meta("instance_transforms")
		var xfs: Array = mmi.get_meta("instance_transforms", []) as Array if has_meta_xf else []
		if has_meta_xf and xfs.size() == expected_n and expected_n > 0:
			stats["valid_meta_mm"] = int(stats["valid_meta_mm"]) + 1
		else:
			stats["invalid_meta_mm"] = int(stats["invalid_meta_mm"]) + 1
	for ch: Node in node.get_children():
		_audit_multimeshes_recursive(ch, stats)


func _run_all() -> void:
	if not ClassDB.class_exists(&"SeedPropPlacementNode"):
		GDExtensionManager.load_extension("res://seed_gdext.gdextension")

	var export_dir: String = _parse_export_dir()

	# Warm up singletons before establishing leak baseline
	await process_frame
	var base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var base_render_rids: int = int(Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME))
	var base_phys_rids: int = int(Performance.get_monitor(Performance.PHYSICS_3D_ACTIVE_OBJECTS))

	var mgr: SeedInteriorCellManager = CellManagerScript.new()
	mgr.name = "WP_INT2_CellManager"
	root.add_child(mgr)

	var player := Node3D.new()
	player.name = "WP_INT2_Player"
	root.add_child(player)

	var street_pose := Transform3D(Basis(Vector3.UP, 0.35), Vector3(124.5, 18.25, -42.75))
	player.global_transform = street_pose

	# ------------------------------------------------------------------
	# 1. Verify all 14 archetypes: prewarm, < 80 ms enter, 0.7-1.2/m2,
	#    0 missing GLBs, 0 door obstructions, >= 0.85m lanes, <= 22 DC
	# ------------------------------------------------------------------
	var per_archetype_metrics: Dictionary = {}
	var max_warm_enter_ms: float = 0.0
	var total_mm_checked: int = 0

	for idx: int in range(CapitalInteriorScript.ROOM_ARCHETYPES_14.size()):
		var arch_id: String = CapitalInteriorScript.ROOM_ARCHETYPES_14[idx]
		var bid: String = "bld_int2_%s" % arch_id
		var reg: Dictionary = mgr.register_door_portal({
			"building_id": bid,
			"region_id": "greyharbor",
			"room_archetype": arch_id,
			"label_zh": arch_id,
			"exterior_door_transform": street_pose,
			"outward_normal": Vector3(0.0, 0.0, 1.0),
			"seed": 20261228 + idx * 37,
		})
		_check(bool(reg.get("ok", false)), "register_door_portal ok for %s" % arch_id)

		var pw: Dictionary = mgr.prewarm_building(bid)
		_check(bool(pw.get("ok", false)), "prewarm_building ok for %s" % arch_id)

		# First warm enter (populates any remaining GLB cache); measure steady pre-warmed enter
		player.global_transform = street_pose
		var ent1: Dictionary = mgr.enter_building(bid, player)
		_check(bool(ent1.get("ok", false)), "enter_building ok for %s" % arch_id)
		var ex1: Dictionary = mgr.exit_building(player)
		_check(bool(ex1.get("ok", false)), "exit_building ok for %s" % arch_id)

		player.global_transform = street_pose
		var ent: Dictionary = mgr.enter_building(bid, player)
		_check(bool(ent.get("ok", false)), "warm enter_building ok for %s" % arch_id)

		var enter_ms: float = float(ent.get("enter_elapsed_ms", 999.0))
		var gross_m2: float = float(ent.get("gross_floor_m2", 0.0))
		var mounted_n: int = int(ent.get("furnished_count", 0))
		var density: float = float(ent.get("density_props_per_m2", 0.0))
		var missing_glb: int = int(ent.get("missing_glb_count", -1))
		var door_obs: int = int(ent.get("door_obstructed_count", -1))
		var obb_ov: int = int(ent.get("obb_overlap_count", -1))
		var lane_ok: bool = bool(ent.get("lane_clearance_ok", false))
		var min_lane: float = float(ent.get("min_lane_m", 0.0))
		var draw_calls: int = int(ent.get("draw_calls", 999))
		var layers: Dictionary = ent.get("layer_counts", {}) as Dictionary

		max_warm_enter_ms = maxf(max_warm_enter_ms, enter_ms)
		_check(enter_ms < 80.0, "%s warm enter < 80ms (got %.2f ms)" % [arch_id, enter_ms])
		_check(density >= 0.70 and density <= 1.20, "%s density in [0.70, 1.20] props/m2 (got %.3f, %d props / %.1f m2)" % [arch_id, density, mounted_n, gross_m2])
		_check(missing_glb == 0, "%s has 0 missing GLBs (got %d)" % [arch_id, missing_glb])
		_check(door_obs == 0, "%s has 0 doorway obstructions (got %d)" % [arch_id, door_obs])
		_check(obb_ov == 0, "%s has 0 OBB overlaps (got %d)" % [arch_id, obb_ov])
		_check(lane_ok and min_lane >= 0.85, "%s walkable lanes >= 0.85m (ok=%s, min=%.2fm)" % [arch_id, str(lane_ok), min_lane])
		_check(draw_calls <= 22, "%s draw_calls <= 22 (got %d)" % [arch_id, draw_calls])

		# Audit MultiMeshInstance3D `instance_transforms` metadata on live cell
		var active_info: Dictionary = mgr.get_active_cell_info()
		var mm_stats: Dictionary = {"total_mm": 0, "valid_meta_mm": 0, "invalid_meta_mm": 0}
		_audit_multimeshes_recursive(active_info.get("root", null) as Node, mm_stats)
		total_mm_checked += int(mm_stats["total_mm"])
		_check(int(mm_stats["invalid_meta_mm"]) == 0, "%s all MultiMeshInstance3D batches carry valid instance_transforms metadata" % arch_id)

		# Deep multi-level floor checks on tavern_inn (sunken pit -0.5625m + walkable loft 2F +2.625m!)
		if arch_id == "tavern_inn":
			var pit_n: int = int(ent.get("sunken_pit_prop_count", 0))
			var loft_n: int = int(ent.get("loft_prop_count", 0))
			_check(pit_n >= 4, "tavern_inn sunken pit (-0.5625m) has >= 4 props (got %d)" % pit_n)
			_check(loft_n >= 4, "tavern_inn walkable loft 2F (+2.625m) has >= 4 props (got %d)" % loft_n)
			_check(int(mm_stats["total_mm"]) >= 1, "tavern_inn uses MultiMeshInstance3D batching (got %d batches)" % int(mm_stats["total_mm"]))
			# Verify zero floor-0 props float over the sunken pit hole!
			var dress_d: Dictionary = mgr._active_cell.get("dress_info", {}) as Dictionary
			var floating_over_pit: int = 0
			for p_v: Variant in (dress_d.get("placements", []) as Array):
				if not (p_v is Dictionary):
					continue
				var pd: Dictionary = p_v as Dictionary
				if int(pd.get("floor_id", 0)) == 0 and not bool(pd.get("is_wall_decor", false)):
					var pos3: Vector3 = pd.get("position", Vector3.ZERO) as Vector3
					if pos3.x > -3.35 and pos3.x < 3.35 and pos3.z > -2.65 and pos3.z < 2.65 and pos3.y > -0.20:
						floating_over_pit += 1
			_check(floating_over_pit == 0, "tavern_inn has 0 floor-0 props floating over sunken pit (got %d)" % floating_over_pit)

		per_archetype_metrics[arch_id] = {
			"enter_ms": enter_ms,
			"props": mounted_n,
			"gross_m2": gross_m2,
			"density": density,
			"draw_calls": draw_calls,
			"mm_batches": int(mm_stats["total_mm"]),
			"layers": layers,
			"sunken_pit_props": int(ent.get("sunken_pit_prop_count", 0)),
			"loft_props": int(ent.get("loft_prop_count", 0)),
		}

		var ex_res: Dictionary = mgr.exit_building(player)
		_check(bool(ex_res.get("ok", false)), "exit_building ok for %s" % arch_id)
		_check(player.global_position.distance_to(street_pose.origin) < 0.001, "%s exact street return position restored" % arch_id)

	# ------------------------------------------------------------------
	# 2. Live RoomCustomizer < 0.1 ms Surface Hot-Swap + Persistence
	# ------------------------------------------------------------------
	player.global_transform = street_pose
	var tav_ent: Dictionary = mgr.enter_building("bld_int2_tavern_inn", player)
	_check(bool(tav_ent.get("ok", false)), "re-enter tavern_inn for RoomCustomizer & sub-portal tests")

	var sw_wall: Dictionary = mgr.swap_active_surface("wallpaper", "int_wall_damask_brocade_wallpaper", {"wall_tint": Color(1.05, 0.90, 0.88)})
	var sw_floor: Dictionary = mgr.swap_active_surface("flooring", "int_floor_walnut_herringbone")
	var sw_wain: Dictionary = mgr.swap_active_surface("wainscot", "int_wainscot_stone_sockle_base")
	var sw_ceil: Dictionary = mgr.swap_active_surface("ceiling", "int_ceiling_plaster_between_joists")

	_check(bool(sw_wall.get("ok", false)) and float(sw_wall.get("shader_swap_elapsed_ms", 99.0)) < 0.1,
		"Live wallpaper swap < 0.1ms (got %.4f ms)" % float(sw_wall.get("shader_swap_elapsed_ms", 99.0)))
	_check(bool(sw_floor.get("ok", false)) and float(sw_floor.get("shader_swap_elapsed_ms", 99.0)) < 0.1,
		"Live flooring swap < 0.1ms (got %.4f ms)" % float(sw_floor.get("shader_swap_elapsed_ms", 99.0)))
	_check(bool(sw_wain.get("ok", false)) and float(sw_wain.get("shader_swap_elapsed_ms", 99.0)) < 0.1,
		"Live wainscot swap < 0.1ms (got %.4f ms)" % float(sw_wain.get("shader_swap_elapsed_ms", 99.0)))
	_check(bool(sw_ceil.get("ok", false)) and float(sw_ceil.get("shader_swap_elapsed_ms", 99.0)) < 0.1,
		"Live ceiling swap < 0.1ms (got %.4f ms)" % float(sw_ceil.get("shader_swap_elapsed_ms", 99.0)))

	_check(mgr.get_active_surface_override_layer("wallpaper") == 10, "Active wallpaper uniform == 10 (damask)")
	_check(mgr.get_active_surface_override_layer("flooring") == 2, "Active flooring uniform == 2 (walnut herringbone)")
	_check(mgr.get_active_surface_override_layer("wainscot") == 13, "Active wainscot uniform == 13 (stone sockle)")
	_check(mgr.get_active_surface_override_layer("ceiling") == 17, "Active ceiling uniform == 17 (plaster joists)")

	# ------------------------------------------------------------------
	# 3. Nested cell_stack InteriorSubPortal Roundtrip + Multi-Level F5/F9
	#    Street -> 1F Tavern -> Deep Wine Cellar -> F5 -> Reset -> F9 -> 1F -> Street
	# ------------------------------------------------------------------
	var sub_portals: Array[Dictionary] = mgr.get_active_sub_portals()
	_check(sub_portals.size() >= 1 and str(sub_portals[0].get("sub_zone_id", "")) == "wine_cellar",
		"1F tavern_inn mounts wine_cellar InteriorSubPortal")

	var tav_origin: Vector3 = mgr.get_active_cell_info()["cell_origin"] as Vector3
	var pose_1f := Transform3D(Basis(Vector3.UP, -0.75), tav_origin + Vector3(-4.2, 0.05, 3.1))
	player.global_transform = pose_1f

	var sub_ent: Dictionary = mgr.enter_sub_cell("wine_cellar", player)
	_check(bool(sub_ent.get("ok", false)), "enter_sub_cell('wine_cellar') succeeded")
	_check(mgr.get_cell_stack_depth() == 1, "cell_stack depth == 1 inside Deep Wine Cellar")
	_check(mgr.get_active_sub_zone_id() == "wine_cellar", "active_sub_zone_id == 'wine_cellar'")
	var cellar_density: float = float(sub_ent.get("density_props_per_m2", 0.0))
	_check(cellar_density >= 0.70 and cellar_density <= 1.20,
		"Deep Wine Cellar density in [0.70, 1.20] props/m2 (got %.3f)" % cellar_density)
	_check(int(sub_ent.get("missing_glb_count", -1)) == 0, "Deep Wine Cellar has 0 missing GLBs")

	# Customize cellar flooring too so F5/F9 verifies BOTH 1F AND cellar customizer persistence!
	var sw_cellar_floor: Dictionary = mgr.swap_active_surface("flooring", "int_floor_terracotta_kitchen_tile")
	_check(bool(sw_cellar_floor.get("ok", false)) and mgr.get_active_surface_override_layer("flooring") == 5,
		"Deep Wine Cellar flooring swapped live to layer 5 (terracotta)")

	var cellar_origin: Vector3 = mgr.get_active_cell_info()["cell_origin"] as Vector3
	var pose_cellar := Transform3D(Basis(Vector3.UP, 1.15), cellar_origin + Vector3(1.2, 0.05, 1.8))
	player.global_transform = pose_cellar

	# F5 Quick-Save deep inside nested wine_cellar!
	var f5_snap: Dictionary = mgr.capture_state(player)
	_check(int(f5_snap.get("schema_version", 0)) == 2, "F5 snapshot schema_version == 2")
	_check((f5_snap.get("cell_stack", []) as Array).size() == 1, "F5 snapshot captures nested cell_stack depth == 1")

	# Exit completely to street & wipe active state
	var force_ex: Dictionary = mgr.exit_building(player, {"force_to_street": true})
	_check(bool(force_ex.get("ok", false)) and not mgr.is_inside_building(), "Exit to street before F9 restore")

	# F9 Quick-Load directly back into nested Deep Wine Cellar!
	var f9_res: Dictionary = mgr.restore_state(f5_snap, player)
	_check(bool(f9_res.get("ok", false)), "F9 restore_state succeeded")
	_check(mgr.is_inside_building() and mgr.get_active_sub_zone_id() == "wine_cellar", "F9 restored inside wine_cellar")
	_check(mgr.get_cell_stack_depth() == 1, "F9 restored cell_stack depth == 1")
	_check(player.global_position.distance_to(pose_cellar.origin) < 0.001, "F9 restored exact player pose inside wine_cellar")
	_check(mgr.get_active_surface_override_layer("flooring") == 5, "F9 preserved wine_cellar RoomCustomizer flooring uniform == 5")

	# Pop 1 level: Deep Wine Cellar -> 1F Tavern
	var ret_1f: Dictionary = mgr.return_to_parent_cell(player)
	_check(bool(ret_1f.get("ok", false)), "return_to_parent_cell(wine_cellar -> 1F Tavern) succeeded")
	_check(mgr.get_active_sub_zone_id() == "main" and mgr.get_cell_stack_depth() == 0, "Back in 1F Tavern with stack_depth == 0")
	_check(player.global_position.distance_to(pose_1f.origin) < 0.001, "Exact 1F Tavern return pose restored (< 1mm)")
	_check(mgr.get_active_surface_override_layer("wallpaper") == 10 and mgr.get_active_surface_override_layer("flooring") == 2,
		"1F Tavern RoomCustomizer wallpaper (10) & flooring (2) persisted across cellar roundtrip + F5/F9!")

	# Final pop: 1F Tavern -> Street
	var ret_street: Dictionary = mgr.exit_building(player)
	_check(bool(ret_street.get("ok", false)) and not mgr.is_inside_building(), "1F Tavern -> Street exit succeeded")
	_check(player.global_position.distance_to(street_pose.origin) < 0.001, "Exact exterior Street pose restored (< 1mm)")

	# ------------------------------------------------------------------
	# 4. Optional: Export 3 FULLY DRESSED 1080p Proof Snapshots for round4-cpu
	# ------------------------------------------------------------------
	var exported_shots: Array[String] = []
	if not export_dir.is_empty():
		var proof_specs: Array[Dictionary] = [
			{
				"id": "01_tavern_sunken_loft_dressed_1080p",
				"building_id": "bld_int2_tavern_inn",
				"archetype": "tavern_inn",
				"cam_local": Vector3(-3.05, 2.38, 3.85),
				"look_local": Vector3(0.55, 1.08, -2.75),
				"fov": 68.0,
				"ambient_col": Color(0.32, 0.40, 0.56),
				"ambient_energy": 0.17,
				"exposure": 1.18,
			},
			{
				"id": "02_smithy_barrel_vault_dressed_1080p",
				"building_id": "bld_int2_blacksmith_forge",
				"archetype": "blacksmith_forge",
				"cam_local": Vector3(3.45, 2.02, 3.50),
				"look_local": Vector3(-1.35, 1.35, -2.75),
				"fov": 68.0,
				"ambient_col": Color(0.28, 0.36, 0.52),
				"ambient_energy": 0.16,
				"exposure": 1.24,
			},
			{
				"id": "03_shop_aframe_dressed_1080p",
				"building_id": "bld_int2_shop_market_interior",
				"archetype": "shop_market_interior",
				"cam_local": Vector3(3.05, 1.92, 3.10),
				"look_local": Vector3(-1.30, 1.55, -2.45),
				"fov": 68.0,
				"ambient_col": Color(0.38, 0.46, 0.60),
				"ambient_energy": 0.20,
				"exposure": 1.16,
			},
		]
		for ps: Dictionary in proof_specs:
			var sid: String = str(ps["id"])
			var sdir: String = export_dir.path_join(sid)
			var ok_exp: bool = _export_dressed_proof_shot(mgr, player, ps, sdir)
			_check(ok_exp, "Exported dressed proof snapshot %s" % sid)
			if ok_exp:
				exported_shots.append(sid)

	# ------------------------------------------------------------------
	# 5. Strict Zero-Leak Cleanup (`orphan_delta == 0` & `rid_delta == 0`)
	# ------------------------------------------------------------------
	mgr.cleanup()
	root.remove_child(mgr)
	mgr.free()
	root.remove_child(player)
	player.free()

	await process_frame
	await process_frame

	var end_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var end_render_rids: int = int(Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME))
	var end_phys_rids: int = int(Performance.get_monitor(Performance.PHYSICS_3D_ACTIVE_OBJECTS))
	var orphan_delta: int = end_orphans - base_orphans
	var rid_delta: int = (end_render_rids - base_render_rids) + (end_phys_rids - base_phys_rids)

	_check(orphan_delta == 0, "Zero orphan node leaks (orphan_delta=%d)" % orphan_delta)
	_check(rid_delta == 0, "Zero RID leaks (rid_delta=%d)" % rid_delta)

	var receipt: Dictionary = {
		"ok": _failures.is_empty(),
		"checks": _checks,
		"failures": _failures.size(),
		"archetypes_verified": per_archetype_metrics.size(),
		"max_warm_enter_ms": snappedf(max_warm_enter_ms, 0.01),
		"multimesh_batches_checked": total_mm_checked,
		"wallpaper_swap_ms": snappedf(float(sw_wall.get("shader_swap_elapsed_ms", 0.0)), 0.0001),
		"flooring_swap_ms": snappedf(float(sw_floor.get("shader_swap_elapsed_ms", 0.0)), 0.0001),
		"exported_shots": exported_shots,
		"orphan_delta": orphan_delta,
		"rid_delta": rid_delta,
		"per_archetype": per_archetype_metrics,
	}

	if _failures.is_empty():
		print("[WP-INT-2 PASS] " + JSON.stringify(receipt))
		quit(0)
	else:
		printerr("[WP-INT-2 FAIL] " + JSON.stringify(receipt))
		quit(1)


func _export_dressed_proof_shot(
	mgr: SeedInteriorCellManager,
	player: Node3D,
	spec: Dictionary,
	out_dir: String
) -> bool:
	var bid: String = str(spec["building_id"])
	var arch_id: String = str(spec["archetype"])
	var ent: Dictionary = mgr.enter_building(bid, player, {
		"include_architectural_props": false,
		"include_woven_rug": arch_id != "blacksmith_forge",
	})
	if not bool(ent.get("ok", false)):
		return false

	# Reset any previous tavern customizer swaps for authentic default look in proof shot 01
	var info: Dictionary = mgr.get_active_cell_info()
	var cell_root: Node3D = info.get("root", null) as Node3D
	if cell_root == null:
		mgr.exit_building(player)
		return false

	if arch_id == "tavern_inn":
		var mat: ShaderMaterial = info.get("shell_material", null) as ShaderMaterial
		if mat != null:
			mat.set_shader_parameter("override_wall_layer", -1)
			mat.set_shader_parameter("override_floor_layer", -1)
			mat.set_shader_parameter("override_wainscot_layer", -1)
			mat.set_shader_parameter("override_ceiling_layer", -1)
			mat.set_shader_parameter("wall_tint", Color(1.02, 0.98, 0.91))

	var cell_origin: Vector3 = info["cell_origin"] as Vector3

	# Attach temporary WorldEnvironment + dim skylight + ProofCamera onto cell_root
	var aux := Node3D.new()
	aux.name = "ProofAuxRig"
	cell_root.add_child(aux)

	var env := Environment.new()
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = spec["ambient_col"] as Color
	env.ambient_light_energy = float(spec["ambient_energy"])
	env.ambient_light_sky_contribution = 0.08
	env.tonemap_exposure = float(spec["exposure"])
	var we := WorldEnvironment.new()
	we.name = "InteriorWorldEnvironment"
	we.environment = env
	aux.add_child(we)

	var sun := DirectionalLight3D.new()
	sun.name = "ExteriorSkylightDim"
	sun.light_color = Color(0.78, 0.88, 1.0)
	sun.light_energy = 0.08
	sun.shadow_enabled = true
	sun.rotation_degrees = Vector3(-42.0, -58.0, 0.0)
	aux.add_child(sun)

	var cam := Camera3D.new()
	cam.name = "ProofCamera"
	cam.fov = float(spec["fov"])
	cam.near = 0.08
	cam.far = 120.0
	aux.add_child(cam)
	cam.global_position = cell_origin + (spec["cam_local"] as Vector3)
	cam.look_at(cell_origin + (spec["look_local"] as Vector3), Vector3.UP)
	cam.current = true

	var exp_res: Dictionary = SceneSnapshotExporterScript.export_world_dump(cell_root, {
		"camera_id": str(spec["id"]),
		"out_dir": out_dir,
		"camera_node": cam,
		"skip_hud": true,
		"disable_frustum_cull": true,
	})

	cell_root.remove_child(aux)
	aux.free()
	mgr.exit_building(player)
	return bool(exp_res.get("ok", false))
