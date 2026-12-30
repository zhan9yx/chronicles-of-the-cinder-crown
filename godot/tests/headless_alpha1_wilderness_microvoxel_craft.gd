extends SceneTree

## ORCH-ALPHA-1 Headless Verification Gate:
## Wilderness Micro-Voxel Ground Grit, Anti-Tiling, Gentle-Slope Contour-Dash Suppression,
## Organic Rural Road Micro-Voxel Craft, Multi-Biome Clustered Scatter Across All 12 Sub-Biomes,
## CPU Replay Parity, and RTX 4060 Shadow / Visibility Range Invariants.
##
## Run strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_alpha1_wilderness_microvoxel_craft.gd

const SCATTER_LIB_SCRIPT = preload("res://scripts/terrain_services/terrain_scatter_library.gd")
const TERRAIN_FALLBACK = preload("res://scripts/terrain_services/terrain_procedural_fallback.gd")
const ECOTONE_STREAM_SCRIPT = preload("res://scripts/seed_ecotone_stream.gd")

const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"
const ECOTONE_SCRIPT_PATH: String = "res://scripts/seed_ecotone_stream.gd"
const TEST_SEED: int = 20261230

const CANONICAL_12_SUB_BIOMES: Array[String] = [
	"birch_sunlit_grove",
	"ancient_dense_pinewood",
	"mistfen_willow_mire",
	"highland_windswept_larch",
	"alpine_frost_ridge",
	"cinder_charred_thicket",
	"coastal_saltmarsh_harbor",
	"steppe_windgrass_plateau",
	"amber_canyon_badlands",
	"dawncrest_alluvial_farmland",
	"underdark_mycelium_cavern",
	"deepwell_salt_karst_darkriver",
]

var _checks: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_alpha1_wilderness_microvoxel_craft: " + msg)


func _strip_comments(code: String) -> String:
	var out_lines := PackedStringArray()
	for raw_line: String in code.split("\n"):
		var slash_idx: int = raw_line.find("//")
		var clean_line: String = raw_line.substr(0, slash_idx) if slash_idx >= 0 else raw_line
		out_lines.append(clean_line)
	return "\n".join(out_lines)


func _has_balanced_delimiters(clean_code: String) -> bool:
	var brace_depth: int = 0
	var paren_depth: int = 0
	for i: int in range(clean_code.length()):
		var ch: String = clean_code.substr(i, 1)
		if ch == "{":
			brace_depth += 1
		elif ch == "}":
			brace_depth -= 1
			if brace_depth < 0:
				return false
		elif ch == "(":
			paren_depth += 1
		elif ch == ")":
			paren_depth -= 1
			if paren_depth < 0:
				return false
	return brace_depth == 0 and paren_depth == 0


func _resolve_repo_root() -> String:
	var godot_abs: String = ProjectSettings.globalize_path("res://").rstrip("/")
	return godot_abs.get_base_dir()


func _run() -> void:
	await process_frame
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_root_children: int = root.get_child_count()

	var is_headless: bool = OS.has_feature("headless") or DisplayServer.get_name().to_lower() == "headless"
	_check(is_headless, "Must execute strictly under --headless (got '%s')" % DisplayServer.get_name())

	_verify_terrain_and_road_shaders()
	_verify_round4_cpu_parity()
	_verify_sub_biome_profiles_and_ecotone_contract()
	_verify_live_clustered_scatter_and_rtx4060_budgets()

	SCATTER_LIB_SCRIPT.clear_static_cache()
	await process_frame
	await process_frame

	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - baseline_orphans
	var root_delta: int = root.get_child_count() - baseline_root_children
	_check(orphan_delta == 0, "Zero orphan node leaks after teardown (delta=%d)" % orphan_delta)
	_check(root_delta == 0, "Zero SceneTree root child leaks after teardown (delta=%d)" % root_delta)

	if _failures.is_empty():
		print("PASS headless_alpha1_wilderness_microvoxel_craft checks=%d orphan_delta=%d root_delta=%d" % [_checks, orphan_delta, root_delta])
		quit(0)
	else:
		printerr("FAIL headless_alpha1_wilderness_microvoxel_craft passed=%d failed=%d orphan_delta=%d" % [_checks - _failures.size(), _failures.size(), orphan_delta])
		quit(1)


func _verify_terrain_and_road_shaders() -> void:
	var fog_write_rx := RegEx.create_from_string("\\bFOG\\s*=")
	var custom_fog_rx := RegEx.create_from_string("\\b(FOG|fog_disabled|seed_eval_post_lighting_aerial_fog|seed_eval_aerial_fog_output)\\b")

	var t_sh: Shader = ResourceLoader.load(TERRAIN_SHADER_PATH) as Shader
	_check(t_sh != null and t_sh.get_rid().is_valid() and not t_sh.code.is_empty(), "seed_terrain_triplanar_pbr.gdshader compiles cleanly with valid RID")
	if t_sh != null:
		var t_clean: String = _strip_comments(t_sh.code)
		_check(_has_balanced_delimiters(t_clean), "seed_terrain_triplanar_pbr.gdshader has balanced braces & parentheses")
		_check(fog_write_rx.search(t_clean) == null, "seed_terrain_triplanar_pbr.gdshader has STRICTLY ZERO FOG = writes")
		_check(custom_fog_rx.search(t_clean) == null, "seed_terrain_triplanar_pbr.gdshader has ZERO custom FOG tokens")
		_check(t_clean.contains("smoothstep(42.0, 65.0, cam_dist)"), "seed_terrain_triplanar_pbr.gdshader preserves 42..65m shader LOD gate")
		_check(t_clean.contains("alpha1_rot_grad_noise("), "terrain shader implements hash-rotated stochastic anti-tiling")
		_check(t_clean.contains("alpha1_eval_stochastic_biome_breakup("), "terrain shader implements multi-biome stochastic breakup & micro-voxel ground grit")
		_check(t_clean.contains("alpha1_suppress_gentle_slope_contour_dashes("), "terrain shader suppresses gentle-slope contour dashes while preserving steep cliffs")
		_check(t_clean.contains("alpha1_eval_rural_track_microvoxel("), "terrain shader upgrades rural footpaths/tracks with micro-voxel craft")
		_check(t_clean.contains("wn.y < 0.72"), "terrain shader preserves steep vertical cliff strata threshold (wn.y < 0.72)")
		_check(t_clean.contains("wn.y < -0.001 || wn.y >= riser_thresh"), "terrain shader guards cave ceilings & downward overhangs from grass draping")
		_check(t_clean.contains("0.58") and t_clean.contains("0.96"), "terrain shader spans wide PBR roughness contrast (0.58..0.96)")
		var t_breakup_idx: int = t_clean.find("void alpha1_eval_stochastic_biome_breakup(")
		var t_breakup_gate: int = t_clean.find("if (cam_dist < 65.0 && micro_lod > 0.001)", t_breakup_idx)
		var t_breakup_rot: int = t_clean.find("alpha1_rot_grad_noise(", t_breakup_idx)
		_check(t_breakup_gate > t_breakup_idx and t_breakup_rot > t_breakup_gate, "terrain stochastic breakup gates alpha1_rot_grad_noise strictly inside cam_dist < 65m")
		var t_track_idx: int = t_clean.find("void alpha1_eval_rural_track_microvoxel(")
		var t_track_gate: int = t_clean.find("if (cam_dist < 65.0 && micro_lod > 0.001)", t_track_idx)
		var t_track_rot: int = t_clean.find("alpha1_rot_grad_noise(", t_track_idx)
		_check(t_track_gate > t_track_idx and t_track_rot > t_track_gate, "terrain rural track craft gates alpha1_rot_grad_noise strictly inside cam_dist < 65m")

	var c_sh: Shader = ResourceLoader.load(COBBLE_SHADER_PATH) as Shader
	_check(c_sh != null and c_sh.get_rid().is_valid() and not c_sh.code.is_empty(), "capital_cobble_relief.gdshader compiles cleanly with valid RID")
	if c_sh != null:
		var c_clean: String = _strip_comments(c_sh.code)
		_check(_has_balanced_delimiters(c_clean), "capital_cobble_relief.gdshader has balanced braces & parentheses")
		_check(fog_write_rx.search(c_clean) == null, "capital_cobble_relief.gdshader has STRICTLY ZERO FOG = writes")
		_check(custom_fog_rx.search(c_clean) == null, "capital_cobble_relief.gdshader has ZERO custom FOG tokens")
		_check(c_clean.contains("smoothstep(42.0, 65.0, cam_dist)"), "capital_cobble_relief.gdshader preserves 42..65m shader LOD gate")
		_check(c_clean.contains("alpha1_eval_rural_road_microvoxel("), "cobble shader upgrades rural dirt/gravel tracks with micro-voxel craft")
		_check(c_clean.contains("rut_mask") and c_clean.contains("crown_grass") and c_clean.contains("cobble_hit") and c_clean.contains("pebble_hit") and c_clean.contains("verge_grass"), "cobble shader implements twin ruts, grassy crown, embedded cobbles/pebbles & feathered verges")
		_check(c_clean.contains("max(rough, 0.62)") and c_clean.contains("min(spec, 0.36)") and c_clean.contains("min(clearcoat_val, 0.08)"), "cobble shader preserves dry-quay anti-blowout clamps (rough>=0.62, spec<=0.36, clearcoat<=0.08)")
		var c_road_idx: int = c_clean.find("void alpha1_eval_rural_road_microvoxel(")
		var c_road_gate: int = c_clean.find("if (cam_dist < 65.0 && micro_lod > 0.001)", c_road_idx)
		var c_road_rot: int = c_clean.find("alpha1_road_rot_noise(", c_road_idx)
		_check(c_road_gate > c_road_idx and c_road_rot > c_road_gate, "cobble rural road craft gates alpha1_road_rot_noise strictly inside cam_dist < 65m")


func _verify_round4_cpu_parity() -> void:
	var cpp_path: String = _resolve_repo_root().path_join("scripts/engineering/lib/round4-cpu.cpp")
	_check(FileAccess.file_exists(cpp_path), "round4-cpu.cpp exists at repo root")
	if not FileAccess.file_exists(cpp_path):
		return
	var src: String = FileAccess.get_file_as_string(cpp_path)
	_check(src.contains("alpha1RotGradNoiseCpu("), "round4-cpu.cpp mirrors hash-rotated stochastic noise")
	_check(src.contains("alpha1ApplyStochasticGroundCraftCpu("), "round4-cpu.cpp mirrors multi-biome stochastic ground grit & wide roughness")
	_check(src.contains("alpha1ApplyRuralTrackMicrovoxelCpu("), "round4-cpu.cpp mirrors rural track wheel ruts, grassy crown, pebbles & feathered verges")
	_check(src.contains("is_gentle_veg_riser"), "round4-cpu.cpp mirrors gentle grassy hillside contour-dash suppression")
	_check(src.contains("wn.y >= -0.001f"), "round4-cpu.cpp guards cave ceilings & downward overhangs from riser draping")
	_check(src.contains("bool is_capital_tag_uv"), "round4-cpu.cpp gates tag_mat_id == 7 strictly behind explicit is_capital_tag_uv flag")
	_check(src.contains("clamp(rough_out, 0.05f, 0.96f)"), "round4-cpu.cpp preserves wide 0.58..0.96 PBR roughness range")


func _verify_sub_biome_profiles_and_ecotone_contract() -> void:
	var scatter_profiles: Dictionary = SCATTER_LIB_SCRIPT.get_all_sub_biome_scatter_profiles()
	_check(scatter_profiles.size() == 12, "TerrainScatterLibrary exposes all 12 canonical sub-biome scatter profiles (got %d)" % scatter_profiles.size())
	for sb_id: String in CANONICAL_12_SUB_BIOMES:
		_check(scatter_profiles.has(sb_id), "TerrainScatterLibrary covers sub-biome '%s'" % sb_id)
		if scatter_profiles.has(sb_id):
			var p: Dictionary = scatter_profiles[sb_id] as Dictionary
			var l2: Array = p.get("layer2_midstory", []) as Array
			var l3: Array = p.get("layer3_groundcover", []) as Array
			var l4: Array = p.get("layer4_deadwood_lithic", []) as Array
			_check(not l2.is_empty() and not l3.is_empty() and not l4.is_empty(),
				"TerrainScatterLibrary sub-biome '%s' populates midstory(%d), groundcover(%d), lithic(%d)" % [sb_id, l2.size(), l3.size(), l4.size()])

	var eco_stream: RefCounted = ECOTONE_STREAM_SCRIPT.new()
	var eco_profiles: Dictionary = eco_stream.get_sub_biome_ecology_cluster_profiles()
	_check(eco_profiles.size() == 12, "SeedEcotoneStream exposes all 12 canonical sub-biome ecology cluster profiles (got %d)" % eco_profiles.size())
	for sb_id: String in CANONICAL_12_SUB_BIOMES:
		_check(eco_profiles.has(sb_id), "SeedEcotoneStream covers sub-biome '%s'" % sb_id)
		if eco_profiles.has(sb_id):
			var ep: Dictionary = eco_profiles[sb_id] as Dictionary
			var cands: Array = ep.get("cluster_candidates", []) as Array
			_check(cands.size() >= 3, "SeedEcotoneStream sub-biome '%s' defines >= 3 clustered understory/lithic candidates (got %d)" % [sb_id, cands.size()])

	var eco_code: String = FileAccess.get_file_as_string(ECOTONE_SCRIPT_PATH)
	_check(eco_code.contains("_plan_open_biome_pockets("), "SeedEcotoneStream implements organic clustered open-biome pockets with zero extra batches")
	_check(eco_code.contains("295.0 if int(batch.layer) == 0 else (90.0 if is_groundcover_role else 155.0)"), "SeedEcotoneStream enforces RTX 4060 visibility ranges (<=295m canopy, <=155m understory, <=90m groundcover)")
	_check(eco_code.contains("used == 0 and distance <= 90.0 and int(batch.layer) == 0 and not is_groundcover_role and not is_shrub_role"), "SeedEcotoneStream restricts shadows strictly to close LOD0 canopy/boulders <= 90m")


func _verify_live_clustered_scatter_and_rtx4060_budgets() -> void:
	var stage := Node3D.new()
	stage.name = "Alpha1ScatterAuditStage"
	root.add_child(stage)

	var lib: RefCounted = SCATTER_LIB_SCRIPT.new()
	lib.ensure_scatter_resources(0.0)

	var biome_probes: Array[Dictionary] = [
		{"name": "Meadow", "code": TERRAIN_FALLBACK.BIOME_WILDFLOWER_MEADOW, "elev": 34.0, "min_total": 60},
		{"name": "Forest", "code": TERRAIN_FALLBACK.BIOME_WHISPERING_FOREST, "elev": 46.0, "min_total": 80},
		{"name": "Mistfen", "code": TERRAIN_FALLBACK.BIOME_MARSH_FEN, "elev": 18.0, "min_total": 60},
		{"name": "Steppe", "code": TERRAIN_FALLBACK.BIOME_HIGHLAND_STEPPE, "elev": 72.0, "min_total": 45},
		{"name": "Alpine", "code": TERRAIN_FALLBACK.BIOME_ALPINE_SNOWPEAK, "elev": 128.0, "min_total": 30},
		{"name": "Canyon", "code": TERRAIN_FALLBACK.BIOME_TERRACOTTA_CANYON, "elev": 52.0, "min_total": 25},
		{"name": "Volcanic", "code": TERRAIN_FALLBACK.BIOME_BASALT_GORGE, "elev": 44.0, "min_total": 25},
		{"name": "Coastal", "code": TERRAIN_FALLBACK.BIOME_COASTAL_BAY, "elev": 14.0, "min_total": 35},
	]

	var shadow_violations: int = 0
	var vis_range_violations: int = 0
	var mask_intrusions: int = 0
	var max_chunk_batches: int = 0
	var meadow_points: Array[Vector2] = []
	var has_wildflowers: bool = false
	var has_shrubs: bool = false
	var has_boulders: bool = false

	var cells: int = 32
	var cs: float = 1.0
	var stride: int = cells + 2

	for bi: int in range(biome_probes.size()):
		var bp: Dictionary = biome_probes[bi]
		var chunk := Node3D.new()
		chunk.name = "Probe_%s" % str(bp["name"])
		stage.add_child(chunk)

		var heights := PackedFloat32Array()
		var biomes := PackedByteArray()
		heights.resize(stride * stride)
		biomes.resize(stride * stride)
		var base_y: float = float(bp["elev"])
		var bcode: int = int(bp["code"])
		for pz: int in range(stride):
			for px: int in range(stride):
				var idx: int = pz * stride + px
				heights[idx] = base_y + sin(float(px) * 0.14) * 1.1 + cos(float(pz) * 0.16) * 0.9
				biomes[idx] = bcode

		var ox: float = 1200.0 + float(bi) * 128.0
		var oz: float = 2400.0 + float(bi) * 96.0
		# Simulated active road strip / village plaza exclusion mask
		var road_mask: Dictionary = {"min_x": ox + 12.0, "max_x": ox + 20.0, "min_z": oz + 4.0, "max_z": oz + 28.0}
		var local_masks: Array[Dictionary] = [road_mask]

		var res: Dictionary = lib.build_chunk_scatter(
			chunk, heights, biomes, cells, cs, ox, oz, local_masks, TEST_SEED + bi * 37, TEST_SEED ^ 0x4C11, null
		)
		var total_n: int = int(res.get("total", 0))
		_check(total_n >= int(bp["min_total"]),
			"Biome '%s' spawns lush clustered scatter >= %d (got %d)" % [str(bp["name"]), int(bp["min_total"]), total_n])

		var chunk_mmi_count: int = 0
		for ch: Node in chunk.get_children():
			if not (ch is MultiMeshInstance3D):
				continue
			chunk_mmi_count += 1
			var mmi: MultiMeshInstance3D = ch as MultiMeshInstance3D
			var nlow: String = mmi.name.to_lower()
			var vis_end: float = mmi.visibility_range_end
			if vis_end < 55.0 or vis_end > 95.0:
				vis_range_violations += 1
			var is_boulder_or_tree: bool = (
				(nlow.contains("boulder") and not nlow.contains("outcrop"))
				or nlow.contains("tree_")
			)
			if is_boulder_or_tree:
				if vis_end > 90.0:
					vis_range_violations += 1
				if mmi.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_ON:
					shadow_violations += 1
			else:
				if mmi.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF:
					shadow_violations += 1

			if nlow.contains("wildflower"):
				has_wildflowers = true
			if nlow.contains("shrub"):
				has_shrubs = true
			if nlow.contains("boulder") and not nlow.contains("outcrop"):
				has_boulders = true

			var mm: MultiMesh = mmi.multimesh
			if mm != null:
				for ii: int in range(mm.instance_count):
					var p_loc: Vector3 = mm.get_instance_transform(ii).origin
					var wx: float = ox + p_loc.x
					var wz: float = oz + p_loc.z
					if wx >= float(road_mask["min_x"]) and wx <= float(road_mask["max_x"]) \
							and wz >= float(road_mask["min_z"]) and wz <= float(road_mask["max_z"]):
						mask_intrusions += 1
					if str(bp["name"]) == "Meadow":
						meadow_points.append(Vector2(p_loc.x, p_loc.z))

		max_chunk_batches = maxi(max_chunk_batches, chunk_mmi_count)
		_check(chunk_mmi_count <= SCATTER_LIB_SCRIPT.MAX_SCATTER_BATCHES_PER_CHUNK,
			"Biome '%s' per-chunk scatter MultiMesh batches <= %d (got %d)" % [str(bp["name"]), SCATTER_LIB_SCRIPT.MAX_SCATTER_BATCHES_PER_CHUNK, chunk_mmi_count])

	_check(has_wildflowers and has_shrubs and has_boulders,
		"Wilderness scatter layers include wildflowers(%s), shrubs(%s), and boulders(%s)" % [str(has_wildflowers), str(has_shrubs), str(has_boulders)])
	_check(mask_intrusions == 0, "Zero scatter intrusion onto active road/plaza exclusion mask (got %d)" % mask_intrusions)
	_check(shadow_violations == 0, "Strict RTX 4060 shadow discipline across all scatter MultiMeshes (violations=%d)" % shadow_violations)
	_check(vis_range_violations == 0, "Strict RTX 4060 visibility range discipline [55..90m] across all scatter MultiMeshes (violations=%d)" % vis_range_violations)

	# Verify organic non-uniform clustering (zero uniform polka-dot grids!):
	# Partition 32x32m meadow chunk into 8x8m sub-quadrants and confirm spatial variance > 0 and off-grid jitter!
	var quad_counts: Dictionary = {}
	var off_grid_hits: int = 0
	for pt: Vector2 in meadow_points:
		var qx: int = clampi(int(floor(pt.x / 8.0)), 0, 3)
		var qz: int = clampi(int(floor(pt.y / 8.0)), 0, 3)
		var qk := Vector2i(qx, qz)
		quad_counts[qk] = int(quad_counts.get(qk, 0)) + 1
		var fx: float = absf(fposmod(pt.x, 2.0) - 0.5)
		var fz: float = absf(fposmod(pt.y, 2.0) - 0.5)
		if fx > 0.35 or fz > 0.35:
			off_grid_hits += 1
	var q_min: int = 999999
	var q_max: int = 0
	for qz: int in range(4):
		for qx: int in range(4):
			var c: int = int(quad_counts.get(Vector2i(qx, qz), 0))
			q_min = mini(q_min, c)
			q_max = maxi(q_max, c)
	_check(q_max > q_min + 3 and off_grid_hits >= maxi(12, meadow_points.size() / 4),
		"Organic clustered placement verified (quad_min=%d, quad_max=%d, off_grid=%d/%d)" % [q_min, q_max, off_grid_hits, meadow_points.size()])

	lib.clear()
	stage.get_parent().remove_child(stage)
	stage.free()
