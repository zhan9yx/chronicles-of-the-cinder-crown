extends SceneTree
## ORCH-BETA-2 Headless Verification Gate:
## Box-Garden Interior Craft, 14 Archetypes x 5 Cultures x 8 Non-Cube Topologies,
## Warm Practical Lighting (<= 2 Shadow Casters / Room), Dynamic Time-of-Day,
## Passage Clearance (>= 1.1m), Zero Collisions/Floating Props, Zero Leaks.
##
## Usage:
##   godot --headless --path godot --script res://tests/headless_beta2_interior_craft.gd
##   godot --headless --path godot --script res://tests/headless_beta2_interior_craft.gd -- --export-dir <abs_dir>

const MaterialBindingScript = preload("res://scripts/seed_interior_material_binding.gd")
const TopologyRegistryScript = preload("res://scripts/seed_interior_topology_registry.gd")
const ShellKitScript = preload("res://scripts/seed_interior_shell_kit.gd")
const CellManagerScript = preload("res://scripts/seed_interior_cell_manager.gd")
const CapitalInteriorScript = preload("res://scripts/seed_capital_interior_and_patrol.gd")
const SceneSnapshotExporterScript = preload("res://scripts/seed_scene_snapshot_exporter.gd")

const EXPECTED_TOPOLOGIES_8: Array[String] = [
	"CompactSingle",
	"LShapeMultiRoom",
	"TShapeAlcoveHall",
	"SunkenHearthPit",
	"LoftMezzanine",
	"OctagonalVaultedHall",
	"SplitLevelStairHall",
	"CourtyardCloisterHall",
]

var _checks: int = 0
var _failures: Array[String] = []


func _init() -> void:
	call_deferred("_run_all")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[BETA2-INTERIOR FAIL] %s" % msg)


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


func _strip_c_comments(src: String) -> String:
	var block_re := RegEx.create_from_string("/\\*[\\s\\S]*?\\*/")
	var no_block: String = block_re.sub(src, "", true)
	var line_re := RegEx.create_from_string("//[^\\n]*")
	return line_re.sub(no_block, "", true)


func _run_all() -> void:
	if not ClassDB.class_exists(&"SeedPropPlacementNode"):
		GDExtensionManager.load_extension("res://seed_gdext.gdextension")

	var export_dir: String = _parse_export_dir()

	# ------------------------------------------------------------------
	# 1. Shader Hygiene & PBR Material-Family Calibration
	# ------------------------------------------------------------------
	var sh_src: String = FileAccess.get_file_as_string("res://shaders/seed_interior_surface.gdshader")
	var sh_clean: String = _strip_c_comments(sh_src)
	var fog_re := RegEx.create_from_string("\\bFOG\\s*=")
	var pow_re := RegEx.create_from_string("\\bpow\\s*\\(")
	_check(fog_re.search(sh_clean) == null, "seed_interior_surface.gdshader has ZERO FOG = writes")
	_check(pow_re.search(sh_clean) == null, "seed_interior_surface.gdshader has ZERO unsafe pow() calls")
	# SPIR-V / Vulkan RTX 4060 UB guard: forbid inverted smoothstep(edge0, edge1, x) where edge0 >= edge1
	var inv_smooth_re := RegEx.create_from_string("smoothstep\\s*\\(\\s*([0-9]+(?:\\.[0-9]+)?)\\s*,\\s*([0-9]+(?:\\.[0-9]+)?)\\s*,")
	var inv_smooth_offenders: Array[String] = []
	for sm: RegExMatch in inv_smooth_re.search_all(sh_clean):
		var e0: float = float(sm.get_string(1))
		var e1: float = float(sm.get_string(2))
		if e0 >= e1:
			inv_smooth_offenders.append(sm.get_string(0))
	_check(inv_smooth_offenders.is_empty(),
		"seed_interior_surface.gdshader has ZERO inverted numeric smoothstep(edge0 >= edge1) calls (got %s)" % str(inv_smooth_offenders))
	_check(sh_clean.contains("1.0 - smoothstep(ceil_lo, room_eave_height_m") and sh_clean.contains("1.0 - smoothstep(0.15, 0.35"),
		"seed_interior_surface.gdshader uses strictly monotonic smoothstep(edge0 < edge1) for ceil_band & pane_mask")
	_check(sh_clean.contains("SEED_IN_ROLE_SCONCE_GLOW") and sh_clean.contains("metal = 0.0;"),
		"seed_interior_surface.gdshader resets metal = 0.0 on SEED_IN_ROLE_SCONCE_GLOW")
	_check(sh_src.contains("SEED_IN_ROLE_SCONCE_GLOW") and sh_src.contains("SEED_IN_ROLE_EMBER"),
		"seed_interior_surface.gdshader defines practical sconce glow & ember roles")
	_check(sh_src.contains("mix(0.85, 0.92") and sh_src.contains("mix(0.48, 0.65") and sh_src.contains("mix(0.78, 0.88") and sh_src.contains("mix(0.22, 0.38"),
		"seed_interior_surface.gdshader calibrates plaster/plank/stone/glazed-tile PBR roughness bands")
	var sh_res: Shader = ResourceLoader.load("res://shaders/seed_interior_surface.gdshader") as Shader
	_check(sh_res != null and sh_res.get_shader_uniform_list().size() >= 16,
		"seed_interior_surface.gdshader compiles cleanly with full uniform set")

	# ------------------------------------------------------------------
	# 2. Byte-Identical Data Mirror & 8+ Non-Cube Topology Registry
	# ------------------------------------------------------------------
	var mirror_a: String = ProjectSettings.globalize_path("res://../data/interiors/interior_craft_profiles.v1.json")
	var mirror_b: String = ProjectSettings.globalize_path("res://data/interiors/interior_craft_profiles.v1.json")
	_check(FileAccess.file_exists(mirror_a) and FileAccess.file_exists(mirror_b),
		"interior_craft_profiles.v1.json exists in both data/interiors/ and godot/data/interiors/")
	if FileAccess.file_exists(mirror_a) and FileAccess.file_exists(mirror_b):
		var sha_a: String = MaterialBindingScript.compute_sha256_hex(FileAccess.get_file_as_bytes(mirror_a))
		var sha_b: String = MaterialBindingScript.compute_sha256_hex(FileAccess.get_file_as_bytes(mirror_b))
		_check(not sha_a.is_empty() and sha_a == sha_b,
			"data/interiors/ and godot/data/interiors/ mirrors are byte-identical (SHA-256 match)")

	var binding = MaterialBindingScript.new()
	_check(binding.load_strict(), "SeedInteriorMaterialBinding.load_strict() STRICT_OK")
	var registry = TopologyRegistryScript.new()
	_check(registry.load_default_catalog(), "SeedInteriorTopologyRegistry.load_default_catalog() OK")
	_check(registry.list_topology_ids().size() >= 8,
		"Topology registry loads >= 8 non-cube topologies (got %d)" % registry.list_topology_ids().size())
	for tid: String in EXPECTED_TOPOLOGIES_8:
		_check(registry.has_topology(tid), "Registered non-cube topology '%s'" % tid)

	var kit = ShellKitScript.new(binding, registry)

	# Establish clean orphan/RID baseline after singletons & caches warm up
	await process_frame
	var base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var base_render_rids: int = int(Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME))
	var base_phys_rids: int = int(Performance.get_monitor(Performance.PHYSICS_3D_ACTIVE_OBJECTS))

	# ------------------------------------------------------------------
	# 3. Verify All 8 Non-Cube Topologies Build Cleanly with <= 2 Shadows
	# ------------------------------------------------------------------
	for tid: String in EXPECTED_TOPOLOGIES_8:
		var tres: Dictionary = kit.build_interior_shell(tid, {"culture": "greyharbor", "time_of_day_h": 18.0, "quality_tier": "High"})
		_check(bool(tres.get("ok", false)), "Topology %s builds cleanly" % tid)
		_check(int(tres.get("triangle_count", 0)) >= 240, "Topology %s has rich architectural geometry (tris=%d)" % [tid, int(tres.get("triangle_count", 0))])
		_check(int(tres.get("total_shadow_lights", 99)) <= 2, "Topology %s active shadow casters <= 2 (got %d)" % [tid, int(tres.get("total_shadow_lights", 99))])
		if tres.has("shell_root") and tres["shell_root"] is Node:
			(tres["shell_root"] as Node).free()

	# ------------------------------------------------------------------
	# 4. Full 14 Archetypes x 5 Cultures Matrix (70 Variants)
	#    Verifies cultural material/tint distinction & <= 2 shadow casters!
	# ------------------------------------------------------------------
	var cultures_5: Array[String] = CapitalInteriorScript.CULTURES_5
	var matrix_ok: int = 0
	var tavern_culture_sigs: Dictionary = {}
	for arch_id: String in CapitalInteriorScript.ROOM_ARCHETYPES_14:
		for cult_id: String in cultures_5:
			var sres: Dictionary = kit.build_interior_shell(arch_id, {
				"culture": cult_id,
				"time_of_day_h": 18.0,
				"quality_tier": "High",
			})
			var ok_s: bool = bool(sres.get("ok", false))
			var tot_sh: int = int(sres.get("total_shadow_lights", 99))
			var sconce_n: int = int(sres.get("practical_sconce_count", 0))
			_check(ok_s, "Matrix shell %s x %s ok" % [arch_id, cult_id])
			_check(str(sres.get("culture_id", "")) == cult_id, "Matrix shell %s x %s applied culture_id" % [arch_id, cult_id])
			_check(tot_sh <= 2, "Matrix shell %s x %s total_shadow_lights <= 2 (got %d)" % [arch_id, cult_id, tot_sh])
			_check(sconce_n >= 1, "Matrix shell %s x %s mounts >= 1 localized warm practical pool (got %d)" % [arch_id, cult_id, sconce_n])
			if arch_id == "tavern_inn":
				var smat: ShaderMaterial = sres.get("material", null) as ShaderMaterial
				var wt: Color = smat.get_shader_parameter("wall_tint") as Color if smat != null else Color.WHITE
				var slots: Dictionary = sres.get("customizer_slots", {}) as Dictionary
				var sig: String = "%d|%d|%d|%.2f,%.2f,%.2f" % [
					int((slots.get("surface_flooring", {}) as Dictionary).get("layer", -1)),
					int((slots.get("surface_wallpaper", {}) as Dictionary).get("layer", -1)),
					int((slots.get("surface_wainscot", {}) as Dictionary).get("layer", -1)),
					wt.r, wt.g, wt.b
				]
				tavern_culture_sigs[sig] = cult_id
			if sres.has("shell_root") and sres["shell_root"] is Node:
				(sres["shell_root"] as Node).free()
			if ok_s:
				matrix_ok += 1

	_check(tavern_culture_sigs.size() == 5,
		"All 5 cultures produce distinct interior material/tint signatures on tavern_inn (unique=%d/5)" % tavern_culture_sigs.size())

	# ------------------------------------------------------------------
	# 5. Live Box-Garden Dressing Audit Across All 14 Archetypes x 5 Cultures
	#    0 missing GLBs, 0 overlaps, 0 door blocks, 0 floating props,
	#    >= 1.1m entrance lane clearance, <= 2 shadow casters, dense 4-layer storytelling
	# ------------------------------------------------------------------
	var mgr: SeedInteriorCellManager = CellManagerScript.new()
	mgr.name = "Beta2CellManager"
	root.add_child(mgr)

	var player := Node3D.new()
	player.name = "Beta2Player"
	root.add_child(player)
	var street_pose := Transform3D(Basis.IDENTITY, Vector3(48.0, 12.0, -24.0))

	var dressed_summary: Dictionary = {}
	for idx: int in range(CapitalInteriorScript.ROOM_ARCHETYPES_14.size()):
		var arch_id: String = CapitalInteriorScript.ROOM_ARCHETYPES_14[idx]
		var cult_id: String = cultures_5[idx % cultures_5.size()]
		var bid: String = "bld_beta2_%s_%s" % [arch_id, cult_id]
		var reg: Dictionary = mgr.register_door_portal({
			"building_id": bid,
			"region_id": cult_id,
			"culture": cult_id,
			"room_archetype": arch_id,
			"label_zh": arch_id,
			"exterior_door_transform": street_pose,
			"outward_normal": Vector3(0.0, 0.0, 1.0),
			"seed": 20261230 + idx * 41,
		})
		_check(bool(reg.get("ok", false)), "register_door_portal ok for %s (%s)" % [arch_id, cult_id])
		mgr.prewarm_building(bid)
		player.global_transform = street_pose
		var ent: Dictionary = mgr.enter_building(bid, player, {"time_of_day_h": 18.0, "quality_tier": "High"})
		_check(bool(ent.get("ok", false)), "enter_building ok for %s (%s)" % [arch_id, cult_id])

		var audit: Dictionary = mgr.audit_active_cell_craft()
		_check(bool(audit.get("ok", false)), "audit_active_cell_craft PASS for %s (%s): %s" % [arch_id, cult_id, JSON.stringify(audit)])
		_check(int(audit.get("active_shadow_lights", 99)) <= 2, "%s active shadow lights <= 2 (got %d)" % [arch_id, int(audit.get("active_shadow_lights", 99))])
		_check(int(audit.get("missing_glb_count", -1)) == 0, "%s 0 missing GLBs" % arch_id)
		_check(int(audit.get("obb_overlap_count", -1)) == 0, "%s 0 OBB overlaps" % arch_id)
		_check(int(audit.get("door_obstructed_count", -1)) == 0, "%s 0 doorway obstructions" % arch_id)
		_check(int(audit.get("floating_prop_count", -1)) == 0, "%s 0 floating props (got %d)" % [arch_id, int(audit.get("floating_prop_count", -1))])
		_check(bool(audit.get("entrance_lane_ok", false)) and float(audit.get("entrance_clear_width_m", 0.0)) >= 1.10,
			"%s entrance clear walk lane >= 1.10m (got %.2fm)" % [arch_id, float(audit.get("entrance_clear_width_m", 0.0))])
		_check(int(ent.get("draw_calls", 99)) <= 22, "%s draw_calls <= 22 (got %d)" % [arch_id, int(ent.get("draw_calls", 99))])

		var dens: float = float(audit.get("density_props_per_m2", 0.0))
		_check(dens >= 0.65 and dens <= 1.20, "%s density in [0.65, 1.20] props/m2 (got %.3f)" % [arch_id, dens])

		dressed_summary[arch_id] = {
			"culture": cult_id,
			"props": int(audit.get("furnished_count", 0)),
			"density": dens,
			"shadow_lights": int(audit.get("active_shadow_lights", 0)),
			"warm_lights": int(audit.get("practical_warm_lights", 0)),
			"entrance_clear_m": float(audit.get("entrance_clear_width_m", 0.0)),
			"floating": int(audit.get("floating_prop_count", 0)),
		}
		mgr.exit_building(player)

	# ------------------------------------------------------------------
	# 6. Dynamic Time-of-Day Response (Noon 12.5h -> Dusk 18.0h -> Night 22.5h)
	# ------------------------------------------------------------------
	var tod_bid: String = "bld_beta2_tavern_inn_greyharbor"
	player.global_transform = street_pose
	var tod_ent: Dictionary = mgr.enter_building(tod_bid, player, {"time_of_day_h": 12.5, "quality_tier": "High"})
	_check(bool(tod_ent.get("ok", false)), "Entered tavern_inn for dynamic time-of-day check")

	var res_noon: Dictionary = mgr.apply_time_of_day(12.5)
	var res_dusk: Dictionary = mgr.apply_time_of_day(18.0)
	var res_night: Dictionary = mgr.apply_time_of_day(22.5)

	_check(float(res_noon.get("window_energy_mul", 0.0)) > float(res_night.get("window_energy_mul", 99.0)) * 2.5,
		"Noon window shafts significantly brighter than night moonlight (noon=%.2f night=%.2f)" % [float(res_noon.get("window_energy_mul", 0.0)), float(res_night.get("window_energy_mul", 0.0))])
	_check(float(res_noon.get("window_glass_emission", 0.0)) >= 1.50 and float(res_night.get("window_glass_emission", 99.0)) <= 0.55,
		"Window glass emission responds dynamically (noon=%.2f night=%.2f)" % [float(res_noon.get("window_glass_emission", 0.0)), float(res_night.get("window_glass_emission", 0.0))])
	_check(float(res_night.get("hearth_energy_mul", 0.0)) > float(res_noon.get("hearth_energy_mul", 99.0)),
		"Night hearth practical intensity increases for cozy contrast (night=%.2f noon=%.2f)" % [float(res_night.get("hearth_energy_mul", 0.0)), float(res_noon.get("hearth_energy_mul", 0.0))])
	_check(float(res_night.get("sconce_energy_mul", 0.0)) > float(res_noon.get("sconce_energy_mul", 99.0)),
		"Night practical sconce pools boost for warm Shadows-of-Doubt glow (night=%.2f noon=%.2f)" % [float(res_night.get("sconce_energy_mul", 0.0)), float(res_noon.get("sconce_energy_mul", 0.0))])
	_check(int(res_dusk.get("active_shadow_lights", 99)) <= 2 and int(res_night.get("active_shadow_lights", 99)) <= 2,
		"Shadow caster count stays <= 2 across all time-of-day transitions")
	mgr.exit_building(player)

	# ------------------------------------------------------------------
	# 7. Optional Visual Proof Export (3 Distinct Archetypes x Cultures x Times)
	# ------------------------------------------------------------------
	var exported_shots: Array[String] = []
	if not export_dir.is_empty():
		var shot_specs: Array[Dictionary] = [
			{
				"id": "01_tavern_loft_ironthorn_dusk",
				"building_id": "bld_beta2_tavern_inn_ironthorn",
				"archetype": "tavern_inn",
				"culture": "ironthorn",
				"time_of_day_h": 18.0,
				"cam_local": Vector3(-3.05, 2.38, 3.85),
				"look_local": Vector3(0.55, 1.08, -2.75),
				"fov": 68.0,
				"ambient_col": Color(0.32, 0.36, 0.48),
				"ambient_energy": 0.14,
				"exposure": 1.18,
			},
			{
				"id": "02_apothecary_emeraldbough_noon",
				"building_id": "bld_beta2_alchemist_apothecary_emeraldbough",
				"archetype": "alchemist_apothecary",
				"culture": "emeraldbough",
				"time_of_day_h": 12.5,
				"cam_local": Vector3(2.85, 1.95, 2.95),
				"look_local": Vector3(-1.20, 1.25, -2.45),
				"fov": 68.0,
				"ambient_col": Color(0.34, 0.44, 0.48),
				"ambient_energy": 0.16,
				"exposure": 1.16,
			},
			{
				"id": "03_forge_copperanvil_night",
				"building_id": "bld_beta2_blacksmith_forge_copperanvil",
				"archetype": "blacksmith_forge",
				"culture": "copperanvil",
				"time_of_day_h": 22.5,
				"cam_local": Vector3(3.45, 2.02, 3.50),
				"look_local": Vector3(-1.35, 1.35, -2.75),
				"fov": 68.0,
				"ambient_col": Color(0.22, 0.28, 0.42),
				"ambient_energy": 0.12,
				"exposure": 1.22,
			},
		]
		for sp: Dictionary in shot_specs:
			var bid_s: String = str(sp["building_id"])
			if mgr.get_registered_portal(bid_s).is_empty():
				mgr.register_door_portal({
					"building_id": bid_s,
					"region_id": str(sp["culture"]),
					"culture": str(sp["culture"]),
					"room_archetype": str(sp["archetype"]),
					"label_zh": str(sp["archetype"]),
					"exterior_door_transform": street_pose,
					"outward_normal": Vector3(0.0, 0.0, 1.0),
					"seed": 20261299,
				})
			var ok_ex: bool = _export_shot(mgr, player, sp, export_dir.path_join(str(sp["id"])))
			_check(ok_ex, "Exported visual self-review snapshot %s" % str(sp["id"]))
			if ok_ex:
				exported_shots.append(str(sp["id"]))

	# ------------------------------------------------------------------
	# 8. Strict Zero-Leak Cleanup (`orphan_delta == 0` & `rid_delta == 0`)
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

	_check(orphan_delta == 0, "Zero orphan leaks (orphan_delta=%d)" % orphan_delta)
	_check(rid_delta == 0, "Zero RID leaks (rid_delta=%d)" % rid_delta)

	var receipt: Dictionary = {
		"ok": _failures.is_empty(),
		"checks": _checks,
		"failures": _failures.size(),
		"topologies_verified": EXPECTED_TOPOLOGIES_8.size(),
		"culture_archetype_matrix_verified": matrix_ok,
		"unique_tavern_culture_signatures": tavern_culture_sigs.size(),
		"archetypes_dressed_audited": dressed_summary.size(),
		"tod_noon_win_mul": float(res_noon.get("window_energy_mul", 0.0)),
		"tod_dusk_win_mul": float(res_dusk.get("window_energy_mul", 0.0)),
		"tod_night_win_mul": float(res_night.get("window_energy_mul", 0.0)),
		"exported_shots": exported_shots,
		"orphan_delta": orphan_delta,
		"rid_delta": rid_delta,
		"dressed_summary": dressed_summary,
	}

	if _failures.is_empty():
		print("[BETA2-INTERIOR PASS] " + JSON.stringify(receipt))
		quit(0)
	else:
		printerr("[BETA2-INTERIOR FAIL] " + JSON.stringify(receipt))
		quit(1)


func _export_shot(mgr: SeedInteriorCellManager, player: Node3D, spec: Dictionary, out_dir: String) -> bool:
	var bid: String = str(spec["building_id"])
	var arch_id: String = str(spec["archetype"])
	var ent: Dictionary = mgr.enter_building(bid, player, {
		"culture": str(spec["culture"]),
		"time_of_day_h": float(spec["time_of_day_h"]),
		"include_architectural_props": false,
		"include_woven_rug": arch_id != "blacksmith_forge",
	})
	if not bool(ent.get("ok", false)):
		return false
	var info: Dictionary = mgr.get_active_cell_info()
	var cell_root: Node3D = info.get("root", null) as Node3D
	if cell_root == null:
		mgr.exit_building(player)
		return false
	var cell_origin: Vector3 = info["cell_origin"] as Vector3

	var aux := Node3D.new()
	aux.name = "Beta2ProofAux"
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
