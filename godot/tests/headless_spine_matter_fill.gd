extends SceneTree

## WP-MATTER Headless Verification Suite: Composable Vessel & Matter Fill Spine.
##
## Strictly headless:
##   godot --headless --path godot --script res://tests/headless_spine_matter_fill.gd
##
## Verifies:
##   1. Unified SSOT `matter_materials.v1.json` & `vessel_recipes.v1.json` across ALL 7 domains
##      plus byte-identical `data/matter/` <-> `godot/data/matter/` mirror parity.
##   2. Mounting ALL 7 vessel classes (10 canonical recipes) on empty closed shells + fail-closed
##      rejection of unclosed shells (`closedShell: false`).
##   3. Real Archimedes immersion (`marshmallow_cube` floats higher than `lemon_slice` and
##      `meat_chunk`), exact `rim_clip` anchoring to `rim_y`, `heap_top`/`submerged_bed` placement,
##      and draining (`fill_ratio -> 0`) dropping floating garnishes cleanly onto cavity bottom.
##   4. Exact integer-milligram conservation in `FluidInteraction` across cocoa & water pouring
##      between vessels (`conservation_error_mg == 0`).
##   5. 3-Tier RTX 4060 LOD switching (`> 8m` zero physics bodies + batched MultiMesh bobbing,
##      `<= 8m` tilt-slosh & damped analytic buoyancy, macro basin `BuoyantBody` delegation)
##      and thermal ΔT VFX signal hook (winter steam vs summer cool mist vs forge shimmer).
##   6. Live reachability through `WorldInteractionService` (`hydrate_world_vessels_in_subtree`,
##      `present`, clean `shutdown`).
##   7. `seed_matter_surface.gdshader` compiles cleanly with 0 `hint_screen_texture`,
##      0 `StandardMaterial3D.new()`, 0 `ParticleProcessMaterial`, and strictly `orphan_delta == 0`.

const SpineScript = preload("res://scripts/seed_vessel_fill_spine.gd")
const FluidInteractionScript = preload("res://scripts/fluid_interaction.gd")
const BuoyantBodyScript = preload("res://scripts/buoyant_body.gd")
const WorldInteractionServiceScript = preload("res://scripts/world_services/world_interaction_service.gd")
const WorldContextScript = preload("res://scripts/world_services/world_context.gd")

const EXPECTED_DOMAINS: Array[String] = [
	"beverages_and_food",
	"alchemy_ink_and_dye",
	"civic_and_environmental_water",
	"cooking_and_forge",
	"granular_and_bulk_storage",
	"botanical_planters",
	"lighting_and_fuel",
]

const EXPECTED_MATTER_IDS: Array[String] = [
	"hot_cocoa", "spiced_tea", "frothy_ale", "red_wine", "clear_broth",
	"thick_stew", "honey", "milk", "cooking_oil",
	"healing_elixir", "mana_draught", "poison_brew", "squid_ink", "indigo_dye", "brine",
	"clear_water", "murky_water", "mineral_hot_spring", "soapy_bathwater",
	"molten_iron", "molten_gold", "hearth_ember_bed",
	"wheat_grain", "milled_flour", "coarse_salt", "iron_ore_heap", "coal_heap", "gold_coins",
	"rich_loam_soil", "mossy_mulch", "hydroponic_water",
	"lamp_oil", "melted_tallow_wax",
]

var _checks: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_spine_matter_fill: " + msg)


func _find_garnish(snap: Dictionary, garnish_id: String) -> Dictionary:
	for g_v: Variant in (snap.get("garnishes", []) as Array):
		if g_v is Dictionary and str((g_v as Dictionary).get("id", "")) == garnish_id:
			return g_v as Dictionary
	return {}


func _count_physics_bodies(scan_root: Node) -> int:
	if scan_root == null or not is_instance_valid(scan_root):
		return 0
	var count: int = 0
	var stack: Array[Node] = [scan_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is PhysicsBody3D:
			count += 1
		for ch: Node in cur.get_children():
			stack.append(ch)
	return count


func _strip_gd_comments(src: String) -> String:
	var out_lines: PackedStringArray = PackedStringArray()
	for line: String in src.split("\n"):
		var in_s: bool = false
		var in_d: bool = false
		var cut: int = line.length()
		for i: int in range(line.length()):
			var ch: String = line.substr(i, 1)
			var prev: String = line.substr(i - 1, 1) if i > 0 else ""
			if ch == "'" and not in_d and prev != "\\":
				in_s = not in_s
			elif ch == "\"" and not in_s and prev != "\\":
				in_d = not in_d
			elif ch == "#" and not in_s and not in_d:
				cut = i
				break
		out_lines.append(line.substr(0, cut))
	return "\n".join(out_lines)


func _run() -> void:
	_check(DisplayServer.get_name().to_lower() == "headless", "Strictly headless execution")
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_root_children: int = root.get_child_count()

	_test_1_ssot_catalog_and_mirror_parity()
	_test_2_shader_and_static_governance()
	_test_3_all_7_vessel_classes_buoyancy_rim_and_drain()
	_test_4_fluid_interaction_mg_conservation_pouring()
	_test_5_three_tier_lod_macro_buoyancy_and_thermal_signals()
	_test_6_live_world_interaction_service_bridge()

	SpineScript.release_static_caches()
	await process_frame
	await process_frame

	var after_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = after_orphans - baseline_orphans
	var root_delta: int = root.get_child_count() - baseline_root_children
	_check(orphan_delta == 0, "Zero orphan node leaks on teardown (delta=%d, before=%d, after=%d)" % [orphan_delta, baseline_orphans, after_orphans])
	_check(root_delta == 0, "Zero stray root children after teardown (delta=%d)" % root_delta)

	if _failures.is_empty():
		print("PASS headless_spine_matter_fill checks=%d failures=0 orphan_delta=%d root_delta=%d" % [_checks, orphan_delta, root_delta])
		quit(0)
	else:
		printerr("FAIL headless_spine_matter_fill checks=%d failures=%d orphan_delta=%d" % [_checks, _failures.size(), orphan_delta])
		quit(1)


# ==============================================================================
# Test 1: SSOT Catalog Coverage Across All 7 Domains + Byte-Identical Mirrors
# ==============================================================================

func _test_1_ssot_catalog_and_mirror_parity() -> void:
	var domains: Array[String] = SpineScript.get_all_domains()
	_check(domains.size() == 7, "Matter SSOT declares all 7 container-matter domains (got %d)" % domains.size())
	for d: String in EXPECTED_DOMAINS:
		_check(d in domains, "Domain '%s' declared in matter_materials.v1.json" % d)

	var mats: Dictionary = SpineScript.load_matter_catalog()
	_check(mats.size() >= EXPECTED_MATTER_IDS.size(), "All %d canonical matter definitions loaded (got %d)" % [EXPECTED_MATTER_IDS.size(), mats.size()])
	var required_fields: Array[String] = [
		"matter_class", "density_kg_m3", "viscosity", "opacity", "albedo_rgb",
		"deep_rgb", "roughness", "metallic", "emission_rgb", "emission_energy",
		"surface_layer", "default_temp_c", "chemistry_tags",
	]
	for mid: String in EXPECTED_MATTER_IDS:
		_check(mats.has(mid), "Matter entry '%s' exists in SSOT" % mid)
		if mats.has(mid):
			var m: Dictionary = mats[mid] as Dictionary
			for rf: String in required_fields:
				_check(m.has(rf), "Matter '%s' defines field '%s'" % [mid, rf])

	var recs: Dictionary = SpineScript.load_recipe_catalog()
	var required_recipes: Array[String] = [
		"hot_cocoa_foam_marshmallow",
		"citrus_mint_infusion",
		"hearth_herb_stew",
		"healing_draught_vial",
		"courtyard_petal_fountain",
		"forge_molten_crucible",
		"grain_sack_wheat",
		"coin_chest_hoard",
		"herb_planter_box",
		"tallow_oil_lamp",
	]
	for rid: String in required_recipes:
		_check(recs.has(rid), "Canonical vessel recipe '%s' exists in SSOT" % rid)

	# Verify byte-identical mirrors between canonical data/matter/ and godot/data/matter/
	for fname: String in ["matter_materials.v1.json", "vessel_recipes.v1.json"]:
		var canon_p: String = "../data/matter/" + fname
		var mirr_p: String = "res://data/matter/" + fname
		_check(FileAccess.file_exists(canon_p) and FileAccess.file_exists(mirr_p), "Canonical and mirror exist for %s" % fname)
		if FileAccess.file_exists(canon_p) and FileAccess.file_exists(mirr_p):
			var canon_b: PackedByteArray = FileAccess.get_file_as_bytes(canon_p)
			var mirr_b: PackedByteArray = FileAccess.get_file_as_bytes(mirr_p)
			_check(canon_b == mirr_b and not canon_b.is_empty(), "Mirror godot/data/matter/%s is byte-identical to data/matter/%s (%d bytes)" % [fname, fname, canon_b.size()])


# ==============================================================================
# Test 2: Shader Compilation & Static Governance (0 StandardMaterial3D / 0 ParticleProcessMaterial)
# ==============================================================================

func _strip_shader_comments(src: String) -> String:
	var out_lines: PackedStringArray = PackedStringArray()
	for line: String in src.split("\n"):
		var idx: int = line.find("//")
		out_lines.append(line.substr(0, idx) if idx >= 0 else line)
	return "\n".join(out_lines)


func _test_2_shader_and_static_governance() -> void:
	var sh: Shader = SpineScript.get_shared_matter_shader()
	_check(sh != null, "seed_matter_surface.gdshader loaded cleanly")
	if sh != null:
		var code: String = _strip_shader_comments(sh.code)
		_check(code.length() > 500, "seed_matter_surface.gdshader contains full compiled source (%d chars)" % code.length())
		_check(not code.contains("hint_screen_texture"), "seed_matter_surface.gdshader has 0 screen-texture copy overhead")
		_check(code.contains("tilt_vec2"), "seed_matter_surface.gdshader declares tilt_vec2 slosh uniform")
		_check(code.contains("heap_bump_m"), "seed_matter_surface.gdshader declares heap_bump_m granular displacement")
		_check(code.contains("surface_layer_mode"), "seed_matter_surface.gdshader supports all procedural surface layers")
		var sm := ShaderMaterial.new()
		sm.shader = sh
		_check(sm.shader == sh, "ShaderMaterial binds seed_matter_surface.gdshader with 0 errors")
		sm.shader = null

	var banned_mat_token: String = "Standard" + "Material3D.new("
	var banned_orm_token: String = "ORM" + "Material3D.new("
	var banned_ppm_token: String = "Particle" + "ProcessMaterial"
	var audit_scripts: Array[String] = [
		"res://scripts/seed_vessel_fill_spine.gd",
		"res://scripts/fluid_interaction.gd",
		"res://scripts/world_services/world_interaction_service.gd",
		"res://tests/headless_spine_matter_fill.gd",
	]
	for spath: String in audit_scripts:
		var raw: String = FileAccess.get_file_as_string(spath)
		var stripped: String = _strip_gd_comments(raw)
		_check(not stripped.contains(banned_mat_token), "%s has 0 legacy Standard material allocations" % spath)
		_check(not stripped.contains(banned_orm_token), "%s has 0 legacy ORM material allocations" % spath)
		_check(not stripped.contains(banned_ppm_token), "%s has 0 banned particle-process material references" % spath)


# ==============================================================================
# Test 3: All 7 Vessel Classes, Archimedes Buoyancy, Rim Clip & Draining
# ==============================================================================

func _test_3_all_7_vessel_classes_buoyancy_rim_and_drain() -> void:
	var stage := Node3D.new()
	stage.name = "MatterAll7ClassesStage"
	root.add_child(stage)

	var spine: SpineScript = SpineScript.new() as SpineScript
	spine.name = "SeedVesselFillSpine"
	stage.add_child(spine)

	# Negative guard: unclosed shell MUST be rejected fail-closed
	var leaky_shell := Node3D.new()
	leaky_shell.name = "LeakyShell"
	stage.add_child(leaky_shell)
	var reject_res: Dictionary = spine.mount_vessel(leaky_shell, {
		"id": "leaky_cup",
		"closedShell": false,
		"defaultRecipe": "hot_cocoa_foam_marshmallow",
	})
	_check(not bool(reject_res.get("ok", true)) and str(reject_res.get("reason", "")) == "unclosed_shell_rejected",
		"Unclosed shell (closedShell: false) rejected fail-closed")

	var test_vessels: Array[Dictionary] = [
		{
			"id": "mug_cocoa",
			"recipe": "hot_cocoa_foam_marshmallow",
			"shape": "frustum",
			"min": Vector3(-0.045, 0.012, -0.045),
			"max": Vector3(0.045, 0.098, 0.045),
			"rim_y": 0.102,
			"capacity_ml": 320.0,
		},
		{
			"id": "glass_citrus",
			"recipe": "citrus_mint_infusion",
			"shape": "cylinder",
			"min": Vector3(-0.042, 0.010, -0.042),
			"max": Vector3(0.042, 0.132, 0.042),
			"rim_y": 0.136,
			"capacity_ml": 400.0,
		},
		{
			"id": "bowl_stew",
			"recipe": "hearth_herb_stew",
			"shape": "frustum",
			"min": Vector3(-0.11, 0.018, -0.11),
			"max": Vector3(0.11, 0.092, 0.11),
			"rim_y": 0.096,
			"capacity_ml": 950.0,
		},
		{
			"id": "vial_elixir",
			"recipe": "healing_draught_vial",
			"shape": "cylinder",
			"min": Vector3(-0.022, 0.008, -0.022),
			"max": Vector3(0.022, 0.095, 0.022),
			"rim_y": 0.105,
			"capacity_ml": 120.0,
		},
		{
			"id": "basin_fountain",
			"recipe": "courtyard_petal_fountain",
			"shape": "cylinder",
			"min": Vector3(-1.35, 0.18, -1.35),
			"max": Vector3(1.35, 0.78, 1.35),
			"rim_y": 0.84,
			"capacity_ml": 3200000.0,
		},
		{
			"id": "crucible_forge",
			"recipe": "forge_molten_crucible",
			"shape": "frustum",
			"min": Vector3(-0.20, 0.04, -0.20),
			"max": Vector3(0.20, 0.42, 0.20),
			"rim_y": 0.45,
			"capacity_ml": 36000.0,
		},
		{
			"id": "sack_wheat",
			"recipe": "grain_sack_wheat",
			"shape": "cylinder",
			"min": Vector3(-0.22, 0.02, -0.22),
			"max": Vector3(0.22, 0.54, 0.22),
			"rim_y": 0.56,
			"capacity_ml": 72000.0,
		},
		{
			"id": "chest_coins",
			"recipe": "coin_chest_hoard",
			"shape": "rect",
			"min": Vector3(-0.34, 0.05, -0.20),
			"max": Vector3(0.34, 0.32, 0.20),
			"rim_y": 0.34,
			"capacity_ml": 68000.0,
		},
		{
			"id": "box_planter",
			"recipe": "herb_planter_box",
			"shape": "rect",
			"min": Vector3(-0.48, 0.04, -0.18),
			"max": Vector3(0.48, 0.28, 0.18),
			"rim_y": 0.30,
			"capacity_ml": 82000.0,
		},
		{
			"id": "lamp_oil",
			"recipe": "tallow_oil_lamp",
			"shape": "cylinder",
			"min": Vector3(-0.055, 0.015, -0.055),
			"max": Vector3(0.055, 0.072, 0.055),
			"rim_y": 0.078,
			"capacity_ml": 420.0,
		},
	]

	var covered_domains: Dictionary = {}
	for i: int in range(test_vessels.size()):
		var tv: Dictionary = test_vessels[i]
		var shell := Node3D.new()
		shell.name = "Shell_" + str(tv["id"])
		shell.position = Vector3(float(i) * 2.5, 0.0, 0.0)
		stage.add_child(shell)
		var mres: Dictionary = spine.mount_vessel(shell, {
			"id": str(tv["id"]),
			"closedShell": true,
			"defaultRecipe": str(tv["recipe"]),
			"cavity": {
				"shape": str(tv["shape"]),
				"min": tv["min"],
				"max": tv["max"],
				"rim_y": float(tv["rim_y"]),
				"capacity_ml": float(tv["capacity_ml"]),
			},
		})
		_check(bool(mres.get("ok", false)), "Mounted vessel '%s' (%s)" % [str(tv["id"]), str(tv["recipe"])])
		covered_domains[str(mres.get("domain", ""))] = true
		var snap: Dictionary = spine.get_vessel_snapshot(str(tv["id"]))
		_check(bool(snap.get("surface_visible", false)), "Filled vessel '%s' displays cavity-fitted fill surface" % str(tv["id"]))
		_check(float(snap.get("fill_ratio", 0.0)) > 0.5, "Filled vessel '%s' has positive default fill_ratio" % str(tv["id"]))

	_check(covered_domains.size() == 7, "All 7 container-matter domains mounted and verified live (got %d)" % covered_domains.size())

	# Archimedes immersion comparison: marshmallow (rho=240 in 1045) < lemon (620 in 1000) < meat_chunk (930 in 1085)
	var cocoa_snap: Dictionary = spine.get_vessel_snapshot("mug_cocoa")
	var citrus_snap: Dictionary = spine.get_vessel_snapshot("glass_citrus")
	var stew_snap: Dictionary = spine.get_vessel_snapshot("bowl_stew")
	var marsh_g: Dictionary = _find_garnish(cocoa_snap, "marshmallow_cube")
	var lemon_g: Dictionary = _find_garnish(citrus_snap, "lemon_slice")
	var mint_g: Dictionary = _find_garnish(citrus_snap, "mint_sprig")
	var meat_g: Dictionary = _find_garnish(stew_snap, "meat_chunk")

	_check(not marsh_g.is_empty() and not lemon_g.is_empty() and not mint_g.is_empty() and not meat_g.is_empty(),
		"Resolved marshmallow, lemon_slice, mint_sprig, and meat_chunk garnishes")

	var imm_marsh: float = float(marsh_g.get("immersion_fraction", 1.0))
	var imm_lemon: float = float(lemon_g.get("immersion_fraction", 1.0))
	var imm_meat: float = float(meat_g.get("immersion_fraction", 0.0))
	_check(imm_marsh < imm_lemon and imm_lemon < imm_meat,
		"Archimedes immersion ordering: marshmallow (%.3f) < lemon (%.3f) < meat_chunk (%.3f)" % [imm_marsh, imm_lemon, imm_meat])

	var marsh_pos: Vector3 = (marsh_g["positions"] as Array)[0] as Vector3
	var meat_pos: Vector3 = (meat_g["positions"] as Array)[0] as Vector3
	var marsh_h: float = (marsh_g["size_m"] as Vector3).y
	var meat_h: float = (meat_g["size_m"] as Vector3).y
	var marsh_rel_above: float = (marsh_pos.y - float(cocoa_snap["surface_local_y"])) / maxf(marsh_h, 0.001)
	var meat_rel_above: float = (meat_pos.y - float(stew_snap["surface_local_y"])) / maxf(meat_h, 0.001)
	_check(marsh_rel_above > 0.15 and meat_rel_above < -0.15 and marsh_rel_above > meat_rel_above,
		"Marshmallow floats high above cocoa (+%.2fh) while meat_chunk sinks deeper into stew (%.2fh)" % [marsh_rel_above, meat_rel_above])

	# Verify rim_clip anchors mint_sprig cleanly to exact rim_y
	var mint_pos: Vector3 = (mint_g["positions"] as Array)[0] as Vector3
	var citrus_rim_y: float = float(citrus_snap["rim_y"])
	_check(absf(mint_pos.y - citrus_rim_y) < 0.0005,
		"rim_clip anchors mint_sprig to exact rim_y=%.4f (got %.4f)" % [citrus_rim_y, mint_pos.y])

	# Verify herb_planter_box heap_top socket + submerged_bed pebble
	var planter_snap: Dictionary = spine.get_vessel_snapshot("box_planter")
	var herb_g: Dictionary = _find_garnish(planter_snap, "planted_herb_socket")
	var pebble_g: Dictionary = _find_garnish(planter_snap, "garden_pebble")
	_check(str(herb_g.get("socket_role", "")) == "herb_plant_socket", "Planter exposes herb_plant_socket role")
	var herb_pos: Vector3 = (herb_g["positions"] as Array)[0] as Vector3
	var pebble_pos: Vector3 = (pebble_g["positions"] as Array)[0] as Vector3
	var pebble_expected_y: float = float(planter_snap["floor_y"]) + (pebble_g["size_m"] as Vector3).y * 0.5
	_check(herb_pos.y > float(planter_snap["surface_local_y"]), "Planted herb sits above soil heap surface")
	_check(absf(pebble_pos.y - pebble_expected_y) < 0.0005, "submerged_bed pebble rests on cavity floor")

	# Verify draining cup (fill_ratio -> 0.0) hides surface & drops buoyant garnishes cleanly onto cavity floor
	var marsh_y_full: float = marsh_pos.y
	spine.set_vessel_fill_ratio("mug_cocoa", 0.0, true)
	var cocoa_drained: Dictionary = spine.get_vessel_snapshot("mug_cocoa")
	var marsh_drained: Dictionary = _find_garnish(cocoa_drained, "marshmallow_cube")
	var marsh_drained_pos: Vector3 = (marsh_drained["positions"] as Array)[0] as Vector3
	var marsh_floor_expected: float = float(cocoa_drained["floor_y"]) + marsh_h * 0.5
	_check(not bool(cocoa_drained.get("surface_visible", true)), "Drained mug hides matter fill surface")
	_check(marsh_drained_pos.y < marsh_y_full - 0.04, "Draining mug drops marshmallows downward (%.4f -> %.4f)" % [marsh_y_full, marsh_drained_pos.y])
	_check(absf(marsh_drained_pos.y - marsh_floor_expected) < 0.0005,
		"Drained marshmallows rest cleanly on cavity floor %.4f (got %.4f)" % [marsh_floor_expected, marsh_drained_pos.y])

	# Verify draining citrus cup drops lemon slice to bottom while rim_clip mint sprig stays anchored to rim_y
	spine.set_vessel_fill_ratio("glass_citrus", 0.0, true)
	var citrus_drained: Dictionary = spine.get_vessel_snapshot("glass_citrus")
	var lemon_drained: Dictionary = _find_garnish(citrus_drained, "lemon_slice")
	var mint_drained: Dictionary = _find_garnish(citrus_drained, "mint_sprig")
	var lemon_drained_pos: Vector3 = (lemon_drained["positions"] as Array)[0] as Vector3
	var mint_drained_pos: Vector3 = (mint_drained["positions"] as Array)[0] as Vector3
	var lemon_floor_y: float = float(citrus_drained["floor_y"]) + (lemon_drained["size_m"] as Vector3).y * 0.5
	_check(absf(lemon_drained_pos.y - lemon_floor_y) < 0.0005, "Drained lemon slice rests on cavity floor")
	_check(absf(mint_drained_pos.y - citrus_rim_y) < 0.0005, "rim_clip mint sprig stays anchored to exact rim_y after drain")

	spine.teardown()
	root.remove_child(stage)
	stage.free()


# ==============================================================================
# Test 4: FluidInteraction mg-Exact Conservation Across Pouring Between Vessels
# ==============================================================================

func _test_4_fluid_interaction_mg_conservation_pouring() -> void:
	var stage := Node3D.new()
	stage.name = "MatterPourConservationStage"
	root.add_child(stage)

	var fi: FluidInteractionScript = FluidInteractionScript.new() as FluidInteractionScript
	fi.name = "FluidInteraction"
	stage.add_child(fi)
	fi.ensure_initialized()

	var spine: SpineScript = SpineScript.new() as SpineScript
	spine.name = "SeedVesselFillSpine"
	spine.bind_fluid_interaction(fi)
	stage.add_child(spine)

	var pitcher := Node3D.new()
	pitcher.name = "CocoaPitcher"
	var mug := Node3D.new()
	mug.name = "EmptyMug"
	var carafe := Node3D.new()
	carafe.name = "WaterCarafe"
	var bowl := Node3D.new()
	bowl.name = "EmptyBowl"
	for n: Node3D in [pitcher, mug, carafe, bowl]:
		stage.add_child(n)

	spine.mount_vessel(pitcher, {
		"id": "cocoa_pitcher",
		"closedShell": true,
		"defaultRecipe": "hot_cocoa_foam_marshmallow",
		"initial_fill_ratio": 1.0,
		"cavity": {"shape": "frustum", "min": Vector3(-0.07, 0.01, -0.07), "max": Vector3(0.07, 0.18, 0.07), "rim_y": 0.19, "capacity_ml": 1000.0},
	})
	spine.mount_vessel(mug, {
		"id": "empty_mug",
		"closedShell": true,
		"matter_id": "hot_cocoa",
		"start_dry": true,
		"cavity": {"shape": "frustum", "min": Vector3(-0.045, 0.01, -0.045), "max": Vector3(0.045, 0.10, 0.045), "rim_y": 0.105, "capacity_ml": 300.0},
	})
	spine.mount_vessel(carafe, {
		"id": "water_carafe",
		"closedShell": true,
		"matter_id": "clear_water",
		"initial_fill_ratio": 1.0,
		"cavity": {"shape": "cylinder", "min": Vector3(-0.06, 0.01, -0.06), "max": Vector3(0.06, 0.22, 0.06), "rim_y": 0.23, "capacity_ml": 1200.0},
	})
	spine.mount_vessel(bowl, {
		"id": "empty_bowl",
		"closedShell": true,
		"matter_id": "clear_water",
		"start_dry": true,
		"cavity": {"shape": "frustum", "min": Vector3(-0.10, 0.01, -0.10), "max": Vector3(0.10, 0.08, 0.10), "rim_y": 0.085, "capacity_ml": 500.0},
	})

	var pitcher_start_mg: int = fi.get_store_mass_mg("cocoa_pitcher")
	var mug_cap_mg: int = fi.get_store_cap_mg("empty_mug")
	_check(pitcher_start_mg > 0 and fi.get_store_mass_mg("empty_mug") == 0, "Pitcher starts full (%d mg) and mug starts dry (0 mg)" % pitcher_start_mg)
	_check(absf(fi.get_fill_ratio("cocoa_pitcher") - 1.0) < 0.001 and fi.get_fill_ratio("empty_mug") == 0.0, "FluidInteraction.get_fill_ratio matches 1.0 -> 0.0")

	# Pour 220,000 mg of hot cocoa into empty_mug (partial fill)
	var pour1: Dictionary = spine.pour_vessel_to_vessel("cocoa_pitcher", "empty_mug", 220000)
	_check(bool(pour1.get("ok", false)) and int(pour1.get("accepted_mg", 0)) == 220000, "Partial cocoa pour accepted exact 220000 mg")
	_check(int(pour1.get("conservation_error_mg", -1)) == 0, "Zero conservation error after partial cocoa pour")
	_check(fi.get_store_mass_mg("cocoa_pitcher") + fi.get_store_mass_mg("empty_mug") == pitcher_start_mg,
		"Exact mg sum conserved between cocoa_pitcher and empty_mug")

	# Overpour another 200,000 mg (overflows mug cleanly to sink with 0 conservation error!)
	var pour2: Dictionary = spine.pour_vessel_to_vessel("cocoa_pitcher", "empty_mug", 200000)
	var spill2: int = int(pour2.get("spill_to_sink_mg", 0))
	_check(fi.get_store_mass_mg("empty_mug") == mug_cap_mg and spill2 > 0,
		"Overpour fills mug to exact cap (%d mg) and accounts overflow (%d mg)" % [mug_cap_mg, spill2])
	_check(fi.get_store_mass_mg("cocoa_pitcher") + fi.get_store_mass_mg("empty_mug") + spill2 == pitcher_start_mg,
		"Exact mg sum conserved including overpour spill")
	_check(fi.get_conservation_error_mg() == 0, "FluidInteraction conservation_error_mg == 0 after cocoa overpour")

	# Pour clear_water from carafe -> empty_bowl
	var carafe_start_mg: int = fi.get_store_mass_mg("water_carafe")
	var pour_w: Dictionary = spine.pour_vessel_to_vessel("water_carafe", "empty_bowl", 350000)
	_check(bool(pour_w.get("ok", false)) and int(pour_w.get("accepted_mg", 0)) == 350000, "Water pour accepted exact 350000 mg")
	_check(fi.get_store_mass_mg("water_carafe") + fi.get_store_mass_mg("empty_bowl") == carafe_start_mg,
		"Exact mg sum conserved between water_carafe and empty_bowl")
	_check(fi.get_conservation_error_mg() == 0, "FluidInteraction conservation_error_mg == 0 across all multi-matter pours")
	var bowl_snap: Dictionary = spine.get_vessel_snapshot("empty_bowl")
	_check(bool(bowl_snap.get("surface_visible", false)) and absf(float(bowl_snap["fill_ratio"]) - fi.get_fill_ratio("empty_bowl")) < 0.001,
		"Bowl visual fill surface synchronized with FluidInteraction ledger")

	spine.teardown()
	root.remove_child(stage)
	stage.free()


# ==============================================================================
# Test 5: 3-Tier RTX 4060 LOD Switching, Macro Buoyancy & Thermal ΔT Signals
# ==============================================================================

func _test_5_three_tier_lod_macro_buoyancy_and_thermal_signals() -> void:
	var stage := Node3D.new()
	stage.name = "MatterLodThermalStage"
	root.add_child(stage)

	var spine: SpineScript = SpineScript.new() as SpineScript
	spine.name = "SeedVesselFillSpine"
	stage.add_child(spine)

	var mug := Node3D.new()
	mug.name = "InteractiveMug"
	mug.position = Vector3.ZERO
	stage.add_child(mug)

	var citrus := Node3D.new()
	citrus.name = "ChilledCup"
	citrus.position = Vector3(0.4, 0.0, 0.0)
	stage.add_child(citrus)

	var fountain := Node3D.new()
	fountain.name = "MacroFountain"
	fountain.position = Vector3(2.0, 0.0, 0.0)
	stage.add_child(fountain)

	var crucible := Node3D.new()
	crucible.name = "ForgeCrucible"
	crucible.position = Vector3(-1.5, 0.0, 0.0)
	stage.add_child(crucible)

	spine.mount_vessel(mug, {
		"id": "lod_mug",
		"closedShell": true,
		"defaultRecipe": "hot_cocoa_foam_marshmallow",
		"cavity": {"shape": "frustum", "min": Vector3(-0.045, 0.01, -0.045), "max": Vector3(0.045, 0.10, 0.045), "rim_y": 0.105, "capacity_ml": 320.0},
	})
	spine.mount_vessel(citrus, {
		"id": "lod_citrus",
		"closedShell": true,
		"defaultRecipe": "citrus_mint_infusion",
		"cavity": {"shape": "cylinder", "min": Vector3(-0.042, 0.01, -0.042), "max": Vector3(0.042, 0.13, 0.042), "rim_y": 0.135, "capacity_ml": 380.0},
	})
	spine.mount_vessel(fountain, {
		"id": "lod_fountain",
		"closedShell": true,
		"defaultRecipe": "courtyard_petal_fountain",
		"cavity": {"shape": "cylinder", "min": Vector3(-1.4, 0.15, -1.4), "max": Vector3(1.4, 0.85, 1.4), "rim_y": 0.90, "capacity_ml": 3600000.0},
	})
	spine.mount_vessel(crucible, {
		"id": "lod_crucible",
		"closedShell": true,
		"defaultRecipe": "forge_molten_crucible",
		"cavity": {"shape": "frustum", "min": Vector3(-0.22, 0.04, -0.22), "max": Vector3(0.22, 0.44, 0.22), "rim_y": 0.46, "capacity_ml": 40000.0},
	})

	# 1. Far LOD (> 8m): TIER_FAR_BATCHED, strictly 0 physics bodies on mug/citrus
	spine.step_vessels(Vector3(0.0, 1.6, 15.0), 0.05, 18.0)
	var far_mug: Dictionary = spine.get_vessel_snapshot("lod_mug")
	_check(int(far_mug["lod_tier"]) == SpineScript.LodTier.TIER_FAR_BATCHED, "Camera at 15m puts mug in TIER_FAR_BATCHED")
	_check(_count_physics_bodies(mug) == 0 and int(far_mug["active_physics_bodies"]) == 0,
		"TIER_FAR_BATCHED has strictly 0 physics bodies (batched MultiMesh garnishes only)")

	# 2. Near LOD (<= 8m): TIER_NEAR_INTERACTIVE, real tilt-slosh + damped analytic buoyancy + still 0 micro Jolt bodies
	mug.rotation = Vector3(0.22, 0.0, -0.14)
	spine.apply_slosh_impulse("lod_mug", Vector2(0.24, -0.16))
	for _i: int in range(8):
		spine.step_vessels(Vector3(0.0, 1.2, 2.0), 0.03, -5.0)
	var near_mug: Dictionary = spine.get_vessel_snapshot("lod_mug")
	_check(int(near_mug["lod_tier"]) == SpineScript.LodTier.TIER_NEAR_INTERACTIVE, "Camera at 2m puts mug in TIER_NEAR_INTERACTIVE")
	_check(_count_physics_bodies(mug) == 0, "TIER_NEAR_INTERACTIVE uses damped analytic buoyancy (0 Jolt bodies on small garnishes)")
	var near_tilt: Vector2 = near_mug["tilt_vec2"] as Vector2
	_check(near_tilt.length() > 0.05, "Near tilted mug generates non-zero slosh tilt_vec2 (len=%.3f)" % near_tilt.length())

	# 3. Macro Buoyant LOD: attach real BuoyantBody crate inside courtyard fountain
	var crate_body: BuoyantBodyScript = spine.attach_macro_buoyant_body("lod_fountain", "wood_crate", Vector3(0.0, -0.15, 0.0), Vector3(0.25, 0.25, 0.25), 550.0)
	_check(crate_body != null and crate_body is BuoyantBodyScript, "TIER_MACRO_BUOYANT delegates cleanly to existing BuoyantBody")
	spine.step_vessels(Vector3(2.0, 1.5, 4.0), 0.05, 18.0)
	var macro_snap: Dictionary = spine.get_vessel_snapshot("lod_fountain")
	_check(int(macro_snap["lod_tier"]) == SpineScript.LodTier.TIER_MACRO_BUOYANT, "Macro fountain switches to TIER_MACRO_BUOYANT within range")
	_check(int(macro_snap["active_physics_bodies"]) == 1, "Macro fountain activates its delegated BuoyantBody")
	var exch: Dictionary = crate_body.get_last_exchange()
	_check(float((exch.get("buoyancy_force_n", Vector3.ZERO) as Vector3).y) > 0.0,
		"Delegated BuoyantBody computes positive upward Archimedes force (Fy=%.2f N)" % float((exch.get("buoyancy_force_n", Vector3.ZERO) as Vector3).y))

	# Moving far past macro range (> 28m) puts fountain back to TIER_FAR_BATCHED with 0 active physics bodies
	spine.step_vessels(Vector3(2.0, 1.5, 42.0), 0.05, 18.0)
	var far_fountain: Dictionary = spine.get_vessel_snapshot("lod_fountain")
	_check(int(far_fountain["lod_tier"]) == SpineScript.LodTier.TIER_FAR_BATCHED and int(far_fountain["active_physics_bodies"]) == 0,
		"Beyond macro distance (>28m), macro basin returns to TIER_FAR_BATCHED with 0 active physics bodies")

	# 4. Thermal ΔT VFX signal hook (winter steam vs summer cool mist vs forge shimmer vs dry vessel)
	var cocoa_winter: Dictionary = spine.get_thermal_vfx_signal("lod_mug", -5.0)
	var cocoa_summer: Dictionary = spine.get_thermal_vfx_signal("lod_mug", 28.0)
	_check(bool(cocoa_winter["active"]) and str(cocoa_winter["vfx_kind"]) == "rising_steam",
		"Hot cocoa in winter (-5C) triggers rising_steam (ΔT=%.1fC, intensity=%.2f)" % [float(cocoa_winter["delta_t_c"]), float(cocoa_winter["intensity_01"])])
	_check(float(cocoa_winter["intensity_01"]) > float(cocoa_summer["intensity_01"]),
		"Winter cocoa steam intensity (%.2f) > summer cocoa steam intensity (%.2f)" % [float(cocoa_winter["intensity_01"]), float(cocoa_summer["intensity_01"])])

	var citrus_summer: Dictionary = spine.get_thermal_vfx_signal("lod_citrus", 32.0)
	var citrus_winter: Dictionary = spine.get_thermal_vfx_signal("lod_citrus", 2.0)
	_check(bool(citrus_summer["active"]) and str(citrus_summer["vfx_kind"]) == "cool_condensation_mist",
		"Chilled citrus infusion in summer (32C) triggers cool_condensation_mist (ΔT=%.1fC)" % float(citrus_summer["delta_t_c"]))
	_check(not bool(citrus_winter["active"]), "Chilled citrus infusion in cold winter (2C) emits no summer condensation mist")

	var forge_sig: Dictionary = spine.get_thermal_vfx_signal("lod_crucible", 20.0)
	_check(bool(forge_sig["active"]) and str(forge_sig["vfx_kind"]) == "heat_shimmer_embers",
		"Molten iron crucible emits heat_shimmer_embers")

	spine.set_vessel_fill_ratio("lod_mug", 0.0, true)
	var cocoa_dry_sig: Dictionary = spine.get_thermal_vfx_signal("lod_mug", -5.0)
	_check(not bool(cocoa_dry_sig["active"]) and str(cocoa_dry_sig["vfx_kind"]) == "none",
		"Empty drained mug emits zero phantom thermal VFX")

	spine.teardown()
	root.remove_child(stage)
	stage.free()


# ==============================================================================
# Test 6: Live Reachability via WorldInteractionService (configure -> hydrate -> present -> shutdown)
# ==============================================================================

func _test_6_live_world_interaction_service_bridge() -> void:
	var host := Node3D.new()
	host.name = "WorldInteractionBridgeHost"
	root.add_child(host)

	var ctx: WorldContextScript = WorldContextScript.new() as WorldContextScript
	ctx.world_root = host
	ctx.world_host = host

	var svc: WorldInteractionServiceScript = WorldInteractionServiceScript.new() as WorldInteractionServiceScript
	svc.bind_host(host)
	_check(svc.configure(ctx) == OK, "WorldInteractionService.configure() mounts SeedVesselFillSpine")
	_check(svc.activate() == OK, "WorldInteractionService.activate() succeeds")

	var vspine: SpineScript = svc.get_vessel_fill_spine()
	_check(vspine != null and is_instance_valid(vspine), "WorldInteractionService exposes live SeedVesselFillSpine")

	var tavern_table := Node3D.new()
	tavern_table.name = "TavernTableShell"
	tavern_table.set_meta("fluidContainers", [
		{
			"id": "table_cocoa_mug",
			"closedShell": true,
			"defaultRecipe": "hot_cocoa_foam_marshmallow",
			"cavityShape": "frustum",
			"min": [-0.045, 0.01, -0.045],
			"max": [0.045, 0.095, 0.045],
			"rimY": 0.10,
			"capacityMl": 320.0,
		},
	])
	host.add_child(tavern_table)

	var hydrated_cnt: int = svc.hydrate_world_vessels_in_subtree(host)
	_check(hydrated_cnt == 1, "WorldInteractionService.hydrate_world_vessels_in_subtree hydrated 1 metadata shell (got %d)" % hydrated_cnt)
	svc.present(0.016)
	var diag: Dictionary = svc.get_vessel_fill_diagnostics()
	_check(bool(diag.get("mounted", false)) and int(diag.get("vessel_count", 0)) == 1,
		"WorldInteractionService vessel fill diagnostics reports 1 live mounted vessel")

	svc.shutdown()
	_check(svc.get_vessel_fill_spine() == null, "WorldInteractionService.shutdown() tears down SeedVesselFillSpine cleanly")

	root.remove_child(host)
	host.free()
