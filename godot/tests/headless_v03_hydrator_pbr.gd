extends SceneTree

## V03-H Headless Acceptance Test (`godot --headless`).
## Verifies:
## 1. voxel_atlas.gdshader compiles cleanly with 0 errors, eliminates double-darkening AO
##    (ALBEDO stays un-occluded while AO carries single-pass baked AO + optional ao4_tex),
##    and NEVER writes ALPHA in the opaque pass (keeping Forward+ Depth Pre-Pass, SSAO,
##    SDFGI, and crisp opaque shadow maps active).
## 2. Independent cutout & translucent shader pass variants compile cleanly while preserving
##    all Option 2 (Near LOD0) + Option 1 (Far LOD1) living eye cornea uniforms and
##    semantic PBR material differentiation (stone, plaster, timber, forged iron, brass,
##    glazed terracotta, emissive lanterns/runes).
## 3. SeedAssetHydrator binds full 4-channel Blueprint 1.3 atlas textures (albedo_ao, ao4,
##    mat_rg8_ba, coverage_emissive) and legacy M1 mat_id textures onto real catalog and
##    m1_samples GLBs (buildings, fountain, wooden bucket, waterwheel, longsword, lantern,
##    NPCs, creatures) across ALL LODs and extracted MultiMeshInstance3D meshes with 0
##    flat-color regressions, bit-exact non-metallic mat_rg8_ba pixels, shared static
##    materials + per-instance wetness, isolated creature eye materials, lod_multi_vis == 0,
##    and 0 orphan leaks!

const VOXEL_SHADER_PATH: String = "res://shaders/voxel_atlas.gdshader"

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
		print("PASS headless_v03_hydrator_pbr %d" % _checks)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL headless_v03_hydrator_pbr: " + f)
		quit(1)
	return false


func _strip_shader_comments(code: String) -> String:
	var out_lines: PackedStringArray = PackedStringArray()
	for raw_line: String in code.split("\n"):
		var slash_idx: int = raw_line.find("//")
		var clean_line: String = raw_line.substr(0, slash_idx) if slash_idx >= 0 else raw_line
		out_lines.append(clean_line)
	return "\n".join(out_lines)


func _resolve_catalog_dir() -> String:
	var local_cat: String = ProjectSettings.globalize_path("res://assets/catalog")
	if FileAccess.file_exists(local_cat.path_join("pi_item_wooden_bucket.glb")):
		return "res://assets/catalog"
	var env_cat: String = OS.get_environment("SEED_CATALOG_DIR").strip_edges()
	if not env_cat.is_empty() and FileAccess.file_exists(env_cat.path_join("pi_item_wooden_bucket.glb")):
		return env_cat
	# Portable isolated git worktree fallback: locate main repo checkout from ../.git gitdir pointer.
	var repo_root: String = ProjectSettings.globalize_path("res://").simplify_path().get_base_dir()
	var dot_git_path: String = repo_root.path_join(".git")
	if FileAccess.file_exists(dot_git_path):
		var git_txt: String = FileAccess.get_file_as_string(dot_git_path).strip_edges()
		if git_txt.begins_with("gitdir:"):
			var git_dir: String = git_txt.substr(7).strip_edges()
			var wt_idx: int = git_dir.find("/.git/worktrees/")
			if wt_idx > 0:
				var main_repo: String = git_dir.substr(0, wt_idx)
				var main_cat: String = main_repo.path_join("godot/assets/catalog")
				if FileAccess.file_exists(main_cat.path_join("pi_item_wooden_bucket.glb")):
					return main_cat
	return ""


func _collect_meshes(node: Node, out: Array[MeshInstance3D]) -> void:
	if node is MeshInstance3D:
		out.append(node as MeshInstance3D)
	for child: Node in node.get_children():
		_collect_meshes(child, out)


func _count_lod_multi_vis(root_node: Node) -> int:
	var multi_count: int = 0
	if root_node == null:
		return 0
	if root_node is Node3D and root_node.has_meta("lod_nodes"):
		var lod_map_raw: Variant = root_node.get_meta("lod_nodes")
		if lod_map_raw is Dictionary:
			var lod_map: Dictionary = lod_map_raw as Dictionary
			var vis_tiers: int = 0
			for tier_key: int in [0, 1, 2]:
				var group_raw: Variant = lod_map.get(tier_key, [])
				if group_raw is Array:
					var tier_vis: bool = false
					for n_raw: Variant in (group_raw as Array):
						if n_raw is Node3D and is_instance_valid(n_raw) and (n_raw as Node3D).visible:
							tier_vis = true
							break
					if tier_vis:
						vis_tiers += 1
			if vis_tiers > 1:
				multi_count += 1
	for child: Node in root_node.get_children():
		multi_count += _count_lod_multi_vis(child)
	return multi_count


func _find_shader_mat_by_page(root_node: Node, page_key: String) -> ShaderMaterial:
	var mis: Array[MeshInstance3D] = []
	_collect_meshes(root_node, mis)
	for mi: MeshInstance3D in mis:
		if mi.mesh == null:
			continue
		for s_idx: int in range(mi.mesh.get_surface_count()):
			var mat: Material = mi.get_active_material(s_idx)
			if mat is ShaderMaterial:
				var sm: ShaderMaterial = mat as ShaderMaterial
				if str(sm.get_meta("atlas_page_key", "")) == page_key or sm.resource_name == page_key:
					return sm
	return null


func _run_suite() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# ------------------------------------------------------------------
	# 1. Shader compilation, opaque-pass purity, single-pass AO & PBR checks
	# ------------------------------------------------------------------
	var opaque_shader: Shader = ResourceLoader.load(VOXEL_SHADER_PATH) as Shader
	_check(opaque_shader != null, "voxel_atlas.gdshader loads cleanly")
	if opaque_shader == null:
		return

	var code_raw: String = opaque_shader.code
	var code_nocomments: String = _strip_shader_comments(code_raw)
	var uniform_names: Array[String] = []
	for u_raw: Variant in opaque_shader.get_shader_uniform_list():
		if u_raw is Dictionary:
			uniform_names.append(str((u_raw as Dictionary).get("name", "")))

	for req_u: String in [
		"albedo_ao_tex",
		"mat_rg8_ba_tex",
		"ao4_tex",
		"coverage_emissive_tex",
		"mat_id_tex",
		"use_mat_rg8_ba_tex",
		"use_ao4_tex",
		"use_coverage_emissive_tex",
		"use_mat_id_tex",
		"use_vertex_ao4",
		"is_translucent",
		"enable_eye_cornea",
		"ao_strength",
		"emissive_strength",
		"wetness_factor",
		"eye_lod_mode",
		"eye_nocturnal_rim_color",
		"eye_pupil_shape",
		"eye_shutter_steps",
		"eye_shutter_step",
	]:
		_check(uniform_names.has(req_u), "voxel_atlas.gdshader exposes uniform '%s'" % req_u)

	_check(code_nocomments.contains("render_mode cull_back, depth_draw_opaque;"), "opaque shader uses pure depth_draw_opaque without blend_mix")
	_check(not code_nocomments.contains("ALPHA =") and not code_nocomments.contains("ALPHA="), "opaque voxel_atlas.gdshader NEVER assigns ALPHA (keeps Forward+ opaque pass)")
	_check(code_nocomments.contains("ALBEDO = base_albedo;") and not code_nocomments.contains("base_albedo * baked_ao"), "opaque voxel_atlas.gdshader eliminates double-darkening AO in ALBEDO")
	_check(code_nocomments.contains("AO = baked_ao;"), "opaque voxel_atlas.gdshader writes single-pass AO")
	_check(code_nocomments.contains("instance uniform float instance_wetness"), "voxel_atlas.gdshader supports per-instance wetness on shared static materials")
	_check(code_nocomments.contains("enable_eye_cornea && semantic_mat_id == 30"), "eye_cornea branch strictly gated by enable_eye_cornea && semantic_mat_id == 30")
	_check(code_nocomments.contains("semantic_mat_id == 27") and code_nocomments.contains("semantic_mat_id == 10") and code_nocomments.contains("semantic_mat_id == 4"), "shader includes semantic PBR differentiation for plaster(4), brass(10), glaze(27)")

	var hydrator: SeedAssetHydrator = SeedAssetHydrator.new()
	var sh_opaque: Shader = hydrator.get_voxel_shader_for_pass("opaque")
	var sh_cutout: Shader = hydrator.get_voxel_shader_for_pass("cutout")
	var sh_translucent: Shader = hydrator.get_voxel_shader_for_pass("translucent")
	_check(sh_opaque == opaque_shader, "get_voxel_shader_for_pass('opaque') returns pure opaque shader")
	_check(sh_cutout != null and sh_cutout.code.contains("ALPHA_SCISSOR_THRESHOLD") and not sh_cutout.get_shader_uniform_list().is_empty(), "cutout shader variant compiles cleanly with ALPHA_SCISSOR_THRESHOLD")
	_check(sh_translucent != null and sh_translucent.code.contains("blend_mix") and sh_translucent.code.contains("ALPHA =") and not sh_translucent.get_shader_uniform_list().is_empty(), "translucent shader variant compiles cleanly with blend_mix + ALPHA")

	var stage: Node3D = Node3D.new()
	stage.name = "V03HydratorPbrStage"
	root.add_child(stage)

	# ------------------------------------------------------------------
	# 2. Legacy M1 embedded atlas hydration (m1_samples) + Spike vertex PBR
	# ------------------------------------------------------------------
	var m1_sword_res: Dictionary = hydrator.hydrate_asset(
		"c9_wpn_dawn_giltridge_longsword",
		stage,
		Transform3D(Basis.IDENTITY, Vector3(0.0, 0.0, 0.0)),
		{"glb_path": "res://assets/m1_samples/c9_wpn_dawn_giltridge_longsword.glb"}
	)
	_check(bool(m1_sword_res.get("ok", false)), "m1_samples longsword hydrates cleanly")
	var m1_sword_sum: Dictionary = m1_sword_res.get("material_summary", {}) as Dictionary
	_check(int(m1_sword_sum.get("atlas_shader_surfaces", 0)) >= 2, "m1_samples longsword binds voxel_atlas ShaderMaterials (got %d)" % int(m1_sword_sum.get("atlas_shader_surfaces", 0)))
	_check(int(m1_sword_sum.get("flat_fallback_surfaces", 0)) == 0, "m1_samples longsword has 0 flat fallback regressions")
	var m1_sword_op: ShaderMaterial = _find_shader_mat_by_page(m1_sword_res["node"] as Node, "lod0_atlas_opaque_0")
	_check(m1_sword_op != null and m1_sword_op.shader == opaque_shader, "m1_samples longsword opaque surface uses pure opaque voxel_atlas shader")
	_check(m1_sword_op != null and bool(m1_sword_op.get_shader_parameter("use_mat_id_tex")) == true and m1_sword_op.get_shader_parameter("mat_id_tex") != null, "m1_samples longsword binds embedded legacy mat_id texture")
	_check(m1_sword_op != null and bool(m1_sword_op.get_shader_parameter("enable_eye_cornea")) == false, "weapon surface disables eye_cornea")

	var m1_wolf_res: Dictionary = hydrator.hydrate_asset(
		"cfam_wolf_grey_pack",
		stage,
		Transform3D(Basis.IDENTITY, Vector3(2.0, 0.0, 0.0)),
		{"glb_path": "res://assets/m1_samples/cfam_wolf_grey_pack.glb", "as_creature": true, "family_id": "wolf"}
	)
	_check(bool(m1_wolf_res.get("ok", false)), "m1_samples wolf hydrates cleanly")
	_check((m1_wolf_res.get("eye_materials", []) as Array).size() >= 1, "m1_samples wolf preserves Option B eye material channel")
	_check(int((m1_wolf_res.get("material_summary", {}) as Dictionary).get("atlas_shader_surfaces", 0)) >= 1, "m1_samples wolf binds atlas ShaderMaterial on body parts")

	var spike_fountain_res: Dictionary = hydrator.hydrate_asset(
		"c9_blp_fountain_atrium_courtyard",
		stage,
		Transform3D(Basis.IDENTITY, Vector3(6.0, 0.0, 0.0)),
		{"glb_path": "res://assets/spike/c9_blp_fountain_atrium_courtyard.glb"}
	)
	_check(bool(spike_fountain_res.get("ok", false)), "spike vertex-color fountain hydrates cleanly")
	var spike_sum: Dictionary = spike_fountain_res.get("material_summary", {}) as Dictionary
	_check(int(spike_sum.get("pbr_vertex_surfaces", 0)) >= 3, "spike vertex-color fountain preserves semantic PBR surfaces (got %d)" % int(spike_sum.get("pbr_vertex_surfaces", 0)))
	_check(int(spike_sum.get("emissive_surfaces", 0)) >= 1, "spike fountain preserves emissive_lamp glow")

	# ------------------------------------------------------------------
	# 3. Full 4-Channel Baked Catalog GLBs (Sibling PNGs + Embedded + All LODs)
	# ------------------------------------------------------------------
	var cat_dir: String = _resolve_catalog_dir()
	_check(not cat_dir.is_empty(), "located real baked catalog directory (%s)" % cat_dir)
	if not cat_dir.is_empty():
		# 3a. Dawn Giltridge Longsword (opaque + translucent + emissive across LOD0/1/2)
		var cat_sword_res: Dictionary = hydrator.hydrate_asset(
			"c9_wpn_dawn_giltridge_longsword",
			stage,
			Transform3D(Basis.IDENTITY, Vector3(12.0, 0.0, 0.0)),
			{"glb_path": cat_dir.path_join("c9_wpn_dawn_giltridge_longsword.glb")}
		)
		_check(bool(cat_sword_res.get("ok", false)), "catalog Dawn Giltridge longsword hydrates cleanly")
		var sw_sum: Dictionary = cat_sword_res.get("material_summary", {}) as Dictionary
		var sw_ch: Array = sw_sum.get("bound_channels", []) as Array
		_check(sw_ch.has("albedo_ao") and sw_ch.has("ao4") and sw_ch.has("mat_rg8_ba") and sw_ch.has("coverage_emissive"), "catalog longsword binds ALL 4 PBR atlas channels (%s)" % str(sw_ch))
		_check(int(sw_sum.get("flat_fallback_surfaces", 0)) == 0, "catalog longsword has 0 flat fallback surfaces")
		_check(int(sw_sum.get("atlas_shader_surfaces", 0)) >= 9, "catalog longsword binds all 9 LOD0/1/2 x 3-bucket surfaces (got %d)" % int(sw_sum.get("atlas_shader_surfaces", 0)))

		var sw_opaque: ShaderMaterial = _find_shader_mat_by_page(cat_sword_res["node"] as Node, "lod0_atlas_opaque_0")
		var sw_trans: ShaderMaterial = _find_shader_mat_by_page(cat_sword_res["node"] as Node, "lod0_atlas_translucent_0")
		var sw_emi: ShaderMaterial = _find_shader_mat_by_page(cat_sword_res["node"] as Node, "lod0_atlas_emissive_0")
		var sw_lod1: ShaderMaterial = _find_shader_mat_by_page(cat_sword_res["node"] as Node, "lod1_atlas_opaque_0")
		_check(sw_opaque != null and sw_opaque.shader == opaque_shader and bool(sw_opaque.get_shader_parameter("use_ao4_tex")) and bool(sw_opaque.get_shader_parameter("use_mat_rg8_ba_tex")) and bool(sw_opaque.get_shader_parameter("use_coverage_emissive_tex")), "catalog longsword opaque page binds pure opaque shader + 4 channels")
		_check(sw_trans != null and sw_trans.shader == sh_translucent and bool(sw_trans.get_shader_parameter("is_translucent")), "catalog longsword translucent crystal page uses dedicated translucent shader pass")
		_check(sw_emi != null and sw_emi.shader == opaque_shader and float(sw_emi.get_shader_parameter("emissive_strength")) >= 2.0, "catalog longsword emissive rune page uses opaque pass with emissive glow")
		_check(sw_lod1 != null and sw_lod1.shader == opaque_shader and sw_lod1 != sw_opaque, "catalog longsword LOD1 retains its own dedicated atlas ShaderMaterial")

		# 3b. Wooden Bucket (shared static material + bit-exact mat_rg8_ba timber/iron check + per-instance wetness)
		var bucket_a: Dictionary = hydrator.hydrate_asset(
			"pi_item_wooden_bucket",
			stage,
			Transform3D(Basis.IDENTITY, Vector3(14.0, 0.0, 0.0)),
			{"glb_path": cat_dir.path_join("pi_item_wooden_bucket.glb")}
		)
		var bucket_b: Dictionary = hydrator.hydrate_asset(
			"pi_item_wooden_bucket",
			stage,
			Transform3D(Basis.IDENTITY, Vector3(15.0, 0.0, 0.0)),
			{"glb_path": cat_dir.path_join("pi_item_wooden_bucket.glb")}
		)
		var b_sum: Dictionary = bucket_a.get("material_summary", {}) as Dictionary
		var b_ch: Array = b_sum.get("bound_channels", []) as Array
		_check(b_ch.has("albedo_ao") and b_ch.has("ao4") and b_ch.has("mat_rg8_ba") and b_ch.has("coverage_emissive"), "wooden bucket binds all 4 PBR atlas channels (%s)" % str(b_ch))
		_check(str(b_sum.get("texture_source", "")) == "sibling_png", "wooden bucket loads lossless sibling atlas PNGs (got %s)" % str(b_sum.get("texture_source", "")))
		var b_mat_a: ShaderMaterial = _find_shader_mat_by_page(bucket_a["node"] as Node, "lod0_atlas_opaque_0")
		var b_mat_b: ShaderMaterial = _find_shader_mat_by_page(bucket_b["node"] as Node, "lod0_atlas_opaque_0")
		_check(b_mat_a != null and b_mat_a == b_mat_b, "identical static props share cached static ShaderMaterial")
		_check(b_mat_a != null and bool(b_mat_a.get_shader_parameter("enable_eye_cornea")) == false, "wooden bucket strictly disables eye_cornea")

		# Verify bit-exact mat_rg8_ba channels (alpha=0 non-metallic timber NOT corrupted by fix_alpha_border!)
		if b_mat_a != null:
			var mat_tex: Texture2D = b_mat_a.get_shader_parameter("mat_rg8_ba_tex") as Texture2D
			var mat_img: Image = mat_tex.get_image() if mat_tex != null else null
			var saw_timber: bool = false
			var saw_iron_metal: bool = false
			if mat_img != null:
				var bytes: PackedByteArray = mat_img.get_data()
				var idx: int = 0
				while idx + 3 < bytes.size():
					var sid: int = int(bytes[idx]) + int(bytes[idx + 1]) * 256
					var rough_b: int = int(bytes[idx + 2])
					var metal_b: int = int(bytes[idx + 3])
					if sid == 5 and metal_b == 0 and rough_b >= 180:
						saw_timber = true
					elif (sid == 11 or sid == 9) and metal_b >= 190 and rough_b <= 110:
						saw_iron_metal = true
					idx += 4
			_check(saw_timber, "wooden bucket mat_rg8_ba preserves bit-exact non-metallic timber (semId=5, metal=0)")
			_check(saw_iron_metal, "wooden bucket mat_rg8_ba preserves forged iron hoops (semId=9/11, metal>=0.75, rough<=0.43)")

		# Verify per-instance wetness on shared material without mutating sibling instance
		var b_mis_a: Array[MeshInstance3D] = []
		var b_mis_b: Array[MeshInstance3D] = []
		_collect_meshes(bucket_a["node"] as Node, b_mis_a)
		_collect_meshes(bucket_b["node"] as Node, b_mis_b)
		if not b_mis_a.is_empty() and not b_mis_b.is_empty():
			b_mis_a[0].set_instance_shader_parameter("instance_wetness", 0.85)
			b_mis_b[0].set_instance_shader_parameter("instance_wetness", 0.0)
			_check(absf(float(b_mis_a[0].get_instance_shader_parameter("instance_wetness")) - 0.85) < 0.01 and absf(float(b_mis_b[0].get_instance_shader_parameter("instance_wetness"))) < 0.01, "shared static ShaderMaterial supports independent per-instance wetness")

		# 3c. Fountain Courtyard Building (4-channel atlas + dry fluid containers + collision)
		var cat_fountain: Dictionary = hydrator.hydrate_asset(
			"c9_blp_fountain_atrium_courtyard",
			stage,
			Transform3D(Basis.IDENTITY, Vector3(22.0, 0.0, 0.0)),
			{"glb_path": cat_dir.path_join("c9_blp_fountain_atrium_courtyard.glb")}
		)
		var f_sum: Dictionary = cat_fountain.get("material_summary", {}) as Dictionary
		var f_ch: Array = f_sum.get("bound_channels", []) as Array
		_check(bool(cat_fountain.get("ok", false)) and f_ch.has("albedo_ao") and f_ch.has("ao4") and f_ch.has("mat_rg8_ba") and f_ch.has("coverage_emissive"), "catalog fountain atrium binds all 4 PBR atlas channels (%s)" % str(f_ch))
		_check(int(f_sum.get("emissive_surfaces", 0)) >= 1 and int(f_sum.get("flat_fallback_surfaces", 0)) == 0, "catalog fountain binds emissive + 0 flat fallback surfaces")
		_check((cat_fountain.get("fluid_containers", []) as Array).size() == 3, "catalog fountain retains 3 dry fluid containers")

		# 3d. Brick Oven Bakery Building + Small Lantern + Waterwheel
		for extra_id: String in [
			"c5_prem_golden_crust_brick_oven_bakery",
			"pi_item_lantern_small",
			"c10_rdw_stream_timber_waterwheel",
		]:
			var ex_res: Dictionary = hydrator.hydrate_asset(
				extra_id,
				stage,
				Transform3D(Basis.IDENTITY, Vector3(30.0, 0.0, 0.0)),
				{"glb_path": cat_dir.path_join("%s.glb" % extra_id)}
			)
			var ex_sum: Dictionary = ex_res.get("material_summary", {}) as Dictionary
			var ex_ch: Array = ex_sum.get("bound_channels", []) as Array
			_check(bool(ex_res.get("ok", false)) and ex_ch.has("albedo_ao") and ex_ch.has("ao4") and ex_ch.has("mat_rg8_ba") and ex_ch.has("coverage_emissive"), "%s binds full 4-channel PBR atlas (%s)" % [extra_id, str(ex_ch)])
			_check(int(ex_sum.get("emissive_surfaces", 0)) >= 1 and int(ex_sum.get("flat_fallback_surfaces", 0)) == 0, "%s preserves emissive channel with 0 flat fallbacks" % extra_id)

		# 3e. Monumental Non-Atlas Building (L08 Hydro-Millhouse semantic PBR check)
		var l08_res: Dictionary = hydrator.hydrate_asset(
			"l08_lower_gorge_waterwheel_millhouse",
			stage,
			Transform3D(Basis.IDENTITY, Vector3(45.0, 0.0, 0.0)),
			{"glb_path": cat_dir.path_join("l08_lower_gorge_waterwheel_millhouse.glb")}
		)
		_check(bool(l08_res.get("ok", false)), "L08 hydro-millhouse monumental building hydrates cleanly")
		var l08_mis: Array[MeshInstance3D] = []
		_collect_meshes(l08_res["node"] as Node, l08_mis)
		var saw_stone_pbr: bool = false
		var saw_timber_pbr: bool = false
		var saw_iron_pbr: bool = false
		var saw_brass_pbr: bool = false
		var saw_glass_pbr: bool = false
		var saw_emi_pbr: bool = false
		for lmi: MeshInstance3D in l08_mis:
			if lmi.mesh == null:
				continue
			for s_i: int in range(lmi.mesh.get_surface_count()):
				var smat: Material = lmi.get_active_material(s_i)
				if smat is BaseMaterial3D:
					var bm: BaseMaterial3D = smat as BaseMaterial3D
					var mn: String = bm.resource_name.to_lower()
					if (mn == "stone" or mn == "ashlar") and absf(bm.roughness - 0.88) < 0.02 and bm.metallic < 0.01:
						saw_stone_pbr = true
					elif mn == "timber" and absf(bm.roughness - 0.76) < 0.02 and bm.metallic < 0.01:
						saw_timber_pbr = true
					elif mn == "iron" and bm.metallic >= 0.80 and bm.roughness <= 0.40:
						saw_iron_pbr = true
					elif mn == "brass" and bm.metallic >= 0.86 and bm.roughness <= 0.34:
						saw_brass_pbr = true
					elif mn == "glass" and bm.transparency == BaseMaterial3D.TRANSPARENCY_ALPHA and bm.roughness <= 0.20:
						saw_glass_pbr = true
					elif mn == "emissive_rune" and bm.emission_enabled:
						saw_emi_pbr = true
		_check(saw_stone_pbr and saw_timber_pbr and saw_iron_pbr and saw_brass_pbr and saw_glass_pbr and saw_emi_pbr, "L08 millhouse preserves differentiated semantic PBR (stone=%s timber=%s iron=%s brass=%s glass=%s emi=%s)" % [saw_stone_pbr, saw_timber_pbr, saw_iron_pbr, saw_brass_pbr, saw_glass_pbr, saw_emi_pbr])

		# 3f. NPC / Creature with baked eye_cornea (ID 30) + clone isolation + eyelid_skin (ID 31) protection
		var dwarf_a: Dictionary = hydrator.hydrate_asset(
			"c2_rc_race_copperanvil_shield_dwarf",
			stage,
			Transform3D(Basis.IDENTITY, Vector3(60.0, 0.0, 0.0)),
			{"glb_path": cat_dir.path_join("c2_rc_race_copperanvil_shield_dwarf.glb"), "as_creature": true, "family_id": "dwarf"}
		)
		var dwarf_b: Dictionary = hydrator.hydrate_asset(
			"c2_rc_race_copperanvil_shield_dwarf",
			stage,
			Transform3D(Basis.IDENTITY, Vector3(62.0, 0.0, 0.0)),
			{"glb_path": cat_dir.path_join("c2_rc_race_copperanvil_shield_dwarf.glb"), "as_creature": true, "family_id": "dwarf"}
		)
		var dw_sum: Dictionary = dwarf_a.get("material_summary", {}) as Dictionary
		var dw_ch: Array = dw_sum.get("bound_channels", []) as Array
		_check(bool(dwarf_a.get("ok", false)) and dw_ch.has("albedo_ao") and dw_ch.has("ao4") and dw_ch.has("mat_rg8_ba") and dw_ch.has("coverage_emissive"), "NPC dwarf binds full 4-channel PBR atlas (%s)" % str(dw_ch))
		var dw_eyes_a: Array = dwarf_a.get("eye_materials", []) as Array
		var dw_eyes_b: Array = dwarf_b.get("eye_materials", []) as Array
		_check(dw_eyes_a.size() >= 1 and dw_eyes_b.size() >= 1, "NPC dwarf exposes native eye_cornea ShaderMaterial from atlas")
		if not dw_eyes_a.is_empty() and not dw_eyes_b.is_empty():
			var ema: ShaderMaterial = dw_eyes_a[0] as ShaderMaterial
			var emb: ShaderMaterial = dw_eyes_b[0] as ShaderMaterial
			_check(ema != emb, "NPC clone eye ShaderMaterials are isolated per instance")
			_check(bool(ema.get_shader_parameter("enable_eye_cornea")) == true, "NPC atlas page with ID 30 enables eye_cornea")
			ema.set_shader_parameter("eye_blink_closed", 1.0)
			emb.set_shader_parameter("eye_blink_closed", 0.0)
			_check(float(ema.get_shader_parameter("eye_blink_closed")) > 0.99 and float(emb.get_shader_parameter("eye_blink_closed")) < 0.01, "blinking NPC A never mutates NPC B")

		var blocked: Dictionary = hydrator.hydrate_asset(
			"hero_body_standard_100",
			stage,
			Transform3D(Basis.IDENTITY, Vector3(64.0, 0.0, 0.0)),
			{"glb_path": cat_dir.path_join("hero_body_standard_100.glb"), "as_creature": true, "family_id": "human"}
		)
		_check(blocked.get("error") == "not_world_mesh" and blocked.get("worldBakeRoute") == "quality_blocked",
			"Rejected engineering body cannot be hydrated by supplying its old path")
		var hero_res := hydrator.hydrate_asset("c2_rc_race_morningstar_human", stage,
			Transform3D(Basis.IDENTITY, Vector3(64.0, 0.0, 0.0)),
			{"glb_path": cat_dir.path_join("c2_rc_race_morningstar_human.glb"), "as_creature": true, "family_id": "human"})
		_check(hero_res.get("ok", false) and not hero_res.get("used_temp_fallback", true), "formal human hydrates cleanly")
		var eyelid_misclassified: bool = false
		var hero_mis: Array[MeshInstance3D] = []
		if is_instance_valid(hero_res.get("node")):
			_collect_meshes(hero_res["node"] as Node, hero_mis)
		_check(not hero_mis.is_empty(), "formal human eye check requires real geometry")
		for hmi: MeshInstance3D in hero_mis:
			if hmi.mesh == null:
				continue
			for s_i: int in range(hmi.mesh.get_surface_count()):
				var sname: String = (hmi.mesh as ArrayMesh).surface_get_name(s_i).to_lower() if hmi.mesh is ArrayMesh else ""
				if sname.contains("eyelid"):
					var hmat: Material = hmi.get_active_material(s_i)
					if hmat is ShaderMaterial and bool((hmat as ShaderMaterial).get_meta("has_eye_cornea", false)):
						eyelid_misclassified = true
		_check(not eyelid_misclassified, "hero eyelid_skin (ID 31) is NEVER misclassified as eye_cornea (ID 30)")

		# 3g. Extracted MultiMeshInstance3D PBR Material Binding Check
		var mm_bucket: Dictionary = hydrator.extract_multimesh_parts(
			"pi_item_wooden_bucket",
			{"glb_path": cat_dir.path_join("pi_item_wooden_bucket.glb")}
		)
		var mm_sword: Dictionary = hydrator.extract_multimesh_parts(
			"c9_wpn_dawn_giltridge_longsword",
			{"glb_path": cat_dir.path_join("c9_wpn_dawn_giltridge_longsword.glb")}
		)
		var b_parts: Array = mm_bucket.get("parts", []) as Array
		var s_parts: Array = mm_sword.get("parts", []) as Array
		_check(bool(mm_bucket.get("ok", false)) and b_parts.size() >= 1, "extract_multimesh_parts extracts wooden bucket LOD0 mesh cleanly")
		_check(bool(mm_sword.get("ok", false)) and s_parts.size() >= 1, "extract_multimesh_parts extracts longsword LOD0 mesh cleanly")
		if not b_parts.is_empty():
			var pmesh: Mesh = (b_parts[0] as Dictionary).get("mesh", null) as Mesh
			var pmat: Material = pmesh.surface_get_material(0) if (pmesh != null and pmesh.get_surface_count() > 0) else null
			_check(pmat is ShaderMaterial and (pmat as ShaderMaterial).shader == opaque_shader, "MultiMesh extracted bucket mesh carries pure opaque voxel_atlas ShaderMaterial")
			if pmat is ShaderMaterial:
				var psm: ShaderMaterial = pmat as ShaderMaterial
				_check(psm.get_shader_parameter("albedo_ao_tex") != null and psm.get_shader_parameter("ao4_tex") != null and psm.get_shader_parameter("mat_rg8_ba_tex") != null and psm.get_shader_parameter("coverage_emissive_tex") != null, "MultiMesh extracted bucket mesh preserves all 4 PBR atlas texture channels")
			# Instantiate live MultiMeshInstance3D to verify runtime compatibility & zero leaks
			var mm: MultiMesh = MultiMesh.new()
			mm.transform_format = MultiMesh.TRANSFORM_3D
			mm.mesh = pmesh
			mm.instance_count = 3
			for i_mm: int in range(3):
				mm.set_instance_transform(i_mm, Transform3D(Basis.IDENTITY, Vector3(float(i_mm) * 0.6, 0.0, 0.0)))
			var mmi: MultiMeshInstance3D = MultiMeshInstance3D.new()
			mmi.name = "TestPbrMultiMeshBucket"
			mmi.multimesh = mm
			stage.add_child(mmi)
		if not s_parts.is_empty():
			var smesh: Mesh = (s_parts[0] as Dictionary).get("mesh", null) as Mesh
			_check(smesh != null and smesh.get_surface_count() == 3, "MultiMesh extracted longsword preserves all 3 surfaces (opaque/translucent/emissive)")
			if smesh != null and smesh.get_surface_count() == 3:
				var sm_opaque: Material = smesh.surface_get_material(0)
				var sm_trans: Material = smesh.surface_get_material(1)
				var sm_emi: Material = smesh.surface_get_material(2)
				_check(sm_opaque is ShaderMaterial and (sm_opaque as ShaderMaterial).shader == opaque_shader, "MultiMesh longsword surface 0 uses opaque shader pass")
				_check(sm_trans is ShaderMaterial and (sm_trans as ShaderMaterial).shader == sh_translucent, "MultiMesh longsword surface 1 uses translucent shader pass")
				_check(sm_emi is ShaderMaterial and (sm_emi as ShaderMaterial).shader == opaque_shader, "MultiMesh longsword surface 2 uses opaque emissive pass")

	# ------------------------------------------------------------------
	# 4. Single-LOD & Zero-Leak Teardown Verification
	# ------------------------------------------------------------------
	var multi_lod_count: int = _count_lod_multi_vis(stage)
	_check(multi_lod_count == 0, "all hydrated assets keep lod_multi_vis == 0 (got %d)" % multi_lod_count)

	root.remove_child(stage)
	stage.free()
	hydrator.clear_cache()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(final_orphans == baseline_orphans, "0 orphan node leaks on full teardown (got %d vs %d)" % [final_orphans, baseline_orphans])
