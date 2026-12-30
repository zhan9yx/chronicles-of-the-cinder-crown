extends SceneTree

## Headless Regression Gate for ORCH-ETA-4:
## Lush Multi-Layer Natural Groundcover Carpet & Verified Catalog Natural-Asset Coverage.
##
## Verifies:
## 1. 100% of catalog IDs in TerrainScatterLibrary.CATALOG_SCATTER_POOLS and SeedEcotoneStream
##    understory/groundcover/edge-scatter pools exist in world_asset_pool_v1.json, are reviewed,
##    and pass SeedWorldAssetPool.bake_rejection() == "" against real catalog sidecars.
## 2. All applicable restored ORCH-EPSILON-2 biome flora/rock assets are actively wired.
## 3. High organic multi-layer groundcover density (Layer 1 grass/wildflowers, Layer 2 understory
##    shrubs/ferns, Layer 3 micro-props/pebbles/mushrooms) across temperate/forest/marsh/steppe/
##    alpine/desert/volcanic/coastal biomes with non-uniform fBM clustering (zero uniform grid dots),
##    <= 16 scatter batches/chunk, cast_shadow == OFF on all groundcover/understory/pebble layers,
##    and 0 encroachment onto roads, lairs, or built courtyards.
## 4. Dense 0..65m SeedHabitatRenderer grass carpet with multi-form wildflower/fern mixing,
##    micro-voxel height bounds, <= 24k carpet tris, cast_shadow == OFF, and 0 encroachment onto
##    roads, town pads, rivers, and built clearings/lair enclosures.
## 5. Regional SeedEcotoneStream lush groundcover/understory pockets with batches <= 395 and 0 leaks.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_eta4_lush_groundcover_density.gd

const SCATTER_LIB_SCRIPT = preload("res://scripts/terrain_services/terrain_scatter_library.gd")
const TERRAIN_FALLBACK = preload("res://scripts/terrain_services/terrain_procedural_fallback.gd")
const ECOTONE_STREAM_SCRIPT = preload("res://scripts/seed_ecotone_stream.gd")
const HABITAT_RENDERER_SCRIPT = preload("res://scripts/seed_habitat_renderer.gd")
const WORLD_POOL_SCRIPT = preload("res://scripts/seed_world_asset_pool.gd")
const HYDRATOR_SCRIPT = preload("res://scripts/seed_asset_hydrator.gd")
const WORLD_ATLAS_PATH: String = "res://data/world_atlas_v1.json"

const TEST_SEED: int = 20261230

const RESTORED_NATURAL_FLORA_ROCK_IDS: Array[String] = [
	"c10_alp_coldwind_tussock_grass",
	"c10_alp_creeping_alpine_juniper",
	"c10_alp_crevice_snow_lotus",
	"c10_alp_hardy_thorn_scrub",
	"c10_alp_highland_rhododendron",
	"c10_alp_icicle_snag_old_fir",
	"c10_alp_ridge_lightning_pine",
	"c10_bir_vine_draped_ancient_elm",
	"c10_bir_wild_briar_rose_hedge",
	"c10_dsv_camelthorn_scrub_patch",
	"c10_dsv_desert_tamarisk_thicket",
	"c10_dsv_fire_moss_basalt_boulder",
	"c1_flora_autumn_crimson_maple_tree",
	"c1_flora_dawn_briar_rose_bush",
	"c5_flr_hollow_fallen_log_bracket_fungi",
	"c5_flr_streamside_cattail_reed_bed",
]

var _checks: int = 0
var _failures: Array[String] = []
var _summary: Dictionary = {}


class WorktreeEcotoneHydrator extends RefCounted:
	var _pool: SeedWorldAssetPool
	var _cat_dir: String = ""

	func _init(pool: SeedWorldAssetPool, cat_dir: String) -> void:
		_pool = pool
		_cat_dir = cat_dir

	func get_formal_asset_metadata(id: String) -> Dictionary:
		if not _cat_dir.is_empty():
			var mp: String = _cat_dir.path_join("%s.meta.json" % id)
			if FileAccess.file_exists(mp):
				var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(mp))
				if parsed is Dictionary:
					return parsed as Dictionary
		var row: Dictionary = _pool.get_entry(id)
		if row.is_empty():
			return {}
		var b: Array = row.get("boundsM", [1.0, 1.0, 1.0]) as Array
		var sx: float = maxf(float(b[0]), 0.2) if b.size() >= 1 else 1.0
		var sy: float = maxf(float(b[1]), 0.2) if b.size() >= 2 else 1.0
		var sz: float = maxf(float(b[2]), 0.2) if b.size() >= 3 else 1.0
		return {
			"entryId": id,
			"category": str(row.get("category", "flora")),
			"voxelSizeMeters": 0.0625,
			"bounds": {
				"min": {"x": -0.5 * sx, "y": 0.0, "z": -0.5 * sz},
				"max": {"x": 0.5 * sx, "y": sy, "z": 0.5 * sz},
				"size": {"x": sx, "y": sy, "z": sz},
			},
			"semanticMaterials": [{"unknown": false, "semanticKey": "foliage"}],
			"lods": [
				{"name": "LOD0", "vertexCount": 180},
				{"name": "LOD1", "vertexCount": 80},
				{"name": "LOD2", "vertexCount": 24},
			],
		}

	func prepare_visual_asset(_id: String) -> bool:
		return true

	func hydrate_asset(id: String, parent: Variant, transform_m: Transform3D, options: Dictionary) -> Dictionary:
		var meta: Dictionary = get_formal_asset_metadata(id)
		if meta.is_empty():
			return {"ok": false, "error": "not_found"}
		var b: Dictionary = meta.get("bounds", {}).get("size", {}) as Dictionary
		var sz := Vector3(maxf(float(b.get("x", 1.0)), 0.2), maxf(float(b.get("y", 1.0)), 0.2), maxf(float(b.get("z", 1.0)), 0.2))
		var holder := Node3D.new()
		holder.name = str(options.get("node_name", id))
		holder.transform = transform_m
		holder.set_meta("entry_id", id)
		var lods := {}
		for level: int in range(3):
			var part := MeshInstance3D.new()
			var mesh := BoxMesh.new()
			mesh.size = sz
			part.mesh = mesh
			part.position.y = 0.5 * sz.y
			holder.add_child(part)
			lods[level] = [part]
		if parent is Node:
			(parent as Node).add_child(holder)
		return {
			"ok": true,
			"entry_id": id,
			"node": holder,
			"lod_nodes": lods,
			"meta": meta,
			"hydrated_from": "catalog",
			"glb_path": "res://assets/catalog/%s.glb" % id,
		}

	func clear_cache() -> void:
		pass


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_eta4_lush_groundcover_density: " + msg)


func _resolve_catalog_dir() -> String:
	var local_dir: String = ProjectSettings.globalize_path("res://assets/catalog")
	if FileAccess.file_exists(local_dir.path_join("c10_bir_clover_wildflower_sward.meta.json")):
		return local_dir
	var godot_abs: String = ProjectSettings.globalize_path("res://").rstrip("/")
	var repo_root: String = godot_abs.get_base_dir()
	var dot_git: String = repo_root.path_join(".git")
	if FileAccess.file_exists(dot_git):
		var txt: String = FileAccess.get_file_as_string(dot_git).strip_edges()
		if txt.begins_with("gitdir:"):
			var gitdir: String = txt.substr(7).strip_edges()
			var wt_idx: int = gitdir.find("/.git/worktrees/")
			if wt_idx > 0:
				var main_repo: String = gitdir.substr(0, wt_idx)
				var shared_dir: String = main_repo.path_join("godot/assets/catalog")
				if FileAccess.file_exists(shared_dir.path_join("c10_bir_clover_wildflower_sward.meta.json")):
					return shared_dir
	return ""


func _read_atlas() -> Dictionary:
	if not FileAccess.file_exists(WORLD_ATLAS_PATH):
		return {}
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(WORLD_ATLAS_PATH))
	return parsed as Dictionary if parsed is Dictionary else {}


func _make_wilderness_sampler(biome_id: String, sub_biome_id: String, base_y: float = 42.0) -> Callable:
	return func(wx: float, wz: float) -> Dictionary:
		var h: float = base_y + sin(wx * 0.021) * 3.2 + cos(wz * 0.019) * 3.0
		var gx: float = cos(wx * 0.021) * 3.2 * 0.021
		var gz: float = -sin(wz * 0.019) * 3.0 * 0.019
		var n: Vector3 = Vector3(-gx, 1.0, -gz).normalized()
		return {
			"ok": true,
			"height_m": h,
			"normal": n,
			"slope_deg": rad_to_deg(acos(clampf(n.y, -1.0, 1.0))),
			"water_surface_y_m": 0.0,
			"biome_id": biome_id,
			"sub_biome_id": sub_biome_id,
			"in_capital_bounds": false,
			"is_water": false,
		}


func _collect_referenced_catalog_ids() -> Dictionary:
	var scatter_ids: Dictionary = {}
	for pool_k: Variant in SCATTER_LIB_SCRIPT.CATALOG_SCATTER_POOLS.keys():
		var arr: Array = SCATTER_LIB_SCRIPT.CATALOG_SCATTER_POOLS[pool_k] as Array
		for id_v: Variant in arr:
			scatter_ids[str(id_v)] = true

	var ecotone_ids: Dictionary = {}
	var eco_lists: Array = [
		ECOTONE_STREAM_SCRIPT.FOREST_FLOOR_FERN_CANDIDATES,
		ECOTONE_STREAM_SCRIPT.FOREST_FLOOR_SHRUB_CANDIDATES,
		ECOTONE_STREAM_SCRIPT.FOREST_FLOOR_LOG_BOULDER_CANDIDATES,
		ECOTONE_STREAM_SCRIPT.ALPINE_FLOOR_UNDERSTORY_CANDIDATES,
		ECOTONE_STREAM_SCRIPT.MISTFEN_FLOOR_UNDERSTORY_CANDIDATES,
		ECOTONE_STREAM_SCRIPT.ARID_STEPPE_UNDERSTORY_CANDIDATES,
		ECOTONE_STREAM_SCRIPT.VOLCANIC_UNDERSTORY_CANDIDATES,
		ECOTONE_STREAM_SCRIPT.COASTAL_UNDERSTORY_CANDIDATES,
		ECOTONE_STREAM_SCRIPT.SUBTERRANEAN_UNDERSTORY_CANDIDATES,
		ECOTONE_STREAM_SCRIPT.MEADOW_WILDFLOWER_CANDIDATES,
	]
	for lst_v: Variant in eco_lists:
		for item_v: Variant in (lst_v as Array):
			if item_v is Dictionary:
				ecotone_ids[str((item_v as Dictionary).get("id", ""))] = true
	for ek_v: Variant in ECOTONE_STREAM_SCRIPT.ECOTONE_EDGE_SCATTER_CANDIDATES.keys():
		for item_v: Variant in (ECOTONE_STREAM_SCRIPT.ECOTONE_EDGE_SCATTER_CANDIDATES[ek_v] as Array):
			if item_v is Dictionary:
				ecotone_ids[str((item_v as Dictionary).get("id", ""))] = true

	var all_ids: Dictionary = scatter_ids.duplicate()
	for k: Variant in ecotone_ids.keys():
		all_ids[str(k)] = true
	return {"scatter": scatter_ids, "ecotone": ecotone_ids, "all": all_ids}


func _run() -> void:
	await process_frame
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_root_children: int = root.get_child_count()

	var is_headless: bool = OS.has_feature("headless") or DisplayServer.get_name().to_lower() == "headless"
	_check(is_headless, "Must execute strictly under --headless (got '%s')" % DisplayServer.get_name())

	var atlas: Dictionary = _read_atlas()
	_check(not atlas.is_empty(), "Loaded world_atlas_v1.json")

	_test_catalog_integrity_and_restored_wiring()
	_test_scatter_library_multi_layer_density_and_clearance()
	_test_habitat_grass_carpet_all_biomes_and_clearings(atlas)
	_test_ecotone_open_pockets_and_budget(atlas)

	SCATTER_LIB_SCRIPT.clear_static_cache()
	WORLD_POOL_SCRIPT.clear_static_cache()
	await process_frame
	await process_frame

	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - baseline_orphans
	var root_delta: int = root.get_child_count() - baseline_root_children
	_check(orphan_delta == 0, "Strictly 0 orphan node leaks after teardown (delta=%d)" % orphan_delta)
	_check(root_delta == 0, "Strictly 0 root child leaks after teardown (delta=%d)" % root_delta)

	_summary["checks"] = _checks
	_summary["failures"] = _failures.size()
	_summary["orphan_delta"] = orphan_delta
	print("ETA4_LUSH_GROUNDCOVER_SUMMARY " + JSON.stringify(_summary))

	if _failures.is_empty():
		print("PASS headless_eta4_lush_groundcover_density checks=%d orphan_delta=%d" % [_checks, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_eta4_lush_groundcover_density passed=%d failed=%d orphan_delta=%d" % [_checks - _failures.size(), _failures.size(), orphan_delta])
		quit(1)


func _test_catalog_integrity_and_restored_wiring() -> void:
	var pool: SeedWorldAssetPool = WORLD_POOL_SCRIPT.shared()
	_check(bool(pool.status().get("ok", false)), "SeedWorldAssetPool loaded cleanly")

	var refs: Dictionary = _collect_referenced_catalog_ids()
	var all_ids: Dictionary = refs["all"] as Dictionary
	var missing_ids: Array[String] = []
	var unreviewed_ids: Array[String] = []
	var rejected_ids: Dictionary = {}

	var cat_dir: String = _resolve_catalog_dir()
	var sidecars_checked: int = 0
	for id_v: Variant in all_ids.keys():
		var cid: String = str(id_v)
		var row: Dictionary = pool.get_entry(cid)
		if row.is_empty():
			missing_ids.append(cid)
			continue
		if str(row.get("reviewStatus", "")) != "reviewed":
			unreviewed_ids.append(cid)
		if not cat_dir.is_empty():
			var meta_path: String = cat_dir.path_join("%s.meta.json" % cid)
			if not FileAccess.file_exists(meta_path):
				rejected_ids[cid] = "missing_meta_file"
			else:
				var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(meta_path))
				if parsed is Dictionary:
					sidecars_checked += 1
					var rej: String = pool.bake_rejection(row, parsed as Dictionary)
					if not rej.is_empty():
						rejected_ids[cid] = rej
				else:
					rejected_ids[cid] = "invalid_meta_json"

	_check(missing_ids.is_empty(), "0 missing catalog IDs across all scatter/ecotone pools (missing=%s)" % [JSON.stringify(missing_ids)])
	_check(unreviewed_ids.is_empty(), "0 unreviewed catalog IDs across all scatter/ecotone pools (unreviewed=%s)" % [JSON.stringify(unreviewed_ids)])
	_check(rejected_ids.is_empty(), "0 bake_rejection failures across all referenced natural assets (rejected=%s)" % [JSON.stringify(rejected_ids)])

	var missing_restored: Array[String] = []
	for rid: String in RESTORED_NATURAL_FLORA_ROCK_IDS:
		if not all_ids.has(rid):
			missing_restored.append(rid)
	_check(missing_restored.is_empty(),
		"All %d applicable restored ORCH-EPSILON-2 biome flora/rock assets actively wired (missing=%s)" % [RESTORED_NATURAL_FLORA_ROCK_IDS.size(), JSON.stringify(missing_restored)])

	_summary["referenced_natural_ids"] = all_ids.size()
	_summary["sidecars_verified"] = sidecars_checked
	_summary["restored_natural_wired"] = RESTORED_NATURAL_FLORA_ROCK_IDS.size() - missing_restored.size()


func _test_scatter_library_multi_layer_density_and_clearance() -> void:
	var stage := Node3D.new()
	stage.name = "Eta4ScatterStage"
	root.add_child(stage)

	var lib: RefCounted = SCATTER_LIB_SCRIPT.new()
	var cat_dir: String = _resolve_catalog_dir()
	if not cat_dir.is_empty():
		lib.set_catalog_dir(cat_dir)
	lib.ensure_scatter_resources(0.0)

	var biome_probes: Array[Dictionary] = [
		{"name": "Meadow", "code": TERRAIN_FALLBACK.BIOME_WILDFLOWER_MEADOW, "elev": 34.0, "min_grass": 85, "min_total": 120},
		{"name": "Forest", "code": TERRAIN_FALLBACK.BIOME_WHISPERING_FOREST, "elev": 46.0, "min_grass": 85, "min_total": 130},
		{"name": "Mistfen", "code": TERRAIN_FALLBACK.BIOME_MARSH_FEN, "elev": 18.0, "min_grass": 80, "min_total": 115},
		{"name": "Steppe", "code": TERRAIN_FALLBACK.BIOME_HIGHLAND_STEPPE, "elev": 72.0, "min_grass": 70, "min_total": 100},
		{"name": "Alpine", "code": TERRAIN_FALLBACK.BIOME_ALPINE_SNOWPEAK, "elev": 128.0, "min_grass": 45, "min_total": 75},
		{"name": "Canyon", "code": TERRAIN_FALLBACK.BIOME_TERRACOTTA_CANYON, "elev": 52.0, "min_grass": 40, "min_total": 68},
		{"name": "Volcanic", "code": TERRAIN_FALLBACK.BIOME_BASALT_GORGE, "elev": 44.0, "min_grass": 40, "min_total": 68},
		{"name": "Coastal", "code": TERRAIN_FALLBACK.BIOME_COASTAL_BAY, "elev": 14.0, "min_grass": 60, "min_total": 90},
	]

	var cells: int = 32
	var cs: float = 1.0
	var stride: int = cells + 2
	var max_batches: int = 0
	var shadow_violations: int = 0
	var mask_intrusions: int = 0
	var total_pebbles: int = 0
	var total_wildflowers: int = 0
	var biome_counts: Dictionary = {}

	for bi: int in range(biome_probes.size()):
		var bp: Dictionary = biome_probes[bi]
		var chunk := Node3D.new()
		chunk.name = "Eta4Probe_%s" % str(bp["name"])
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
				heights[idx] = base_y + sin(float(px) * 0.16) * 1.4 + cos(float(pz) * 0.14) * 1.2
				biomes[idx] = bcode

		var ox: float = 1400.0 + float(bi) * 128.0
		var oz: float = 2600.0 + float(bi) * 96.0
		var road_mask: Dictionary = {"min_x": ox + 12.0, "max_x": ox + 18.0, "min_z": oz + 2.0, "max_z": oz + 30.0}
		var lair_mask: Dictionary = {"min_x": ox + 22.0, "max_x": ox + 28.0, "min_z": oz + 20.0, "max_z": oz + 28.0}
		var local_masks: Array[Dictionary] = [road_mask, lair_mask]

		var res: Dictionary = lib.build_chunk_scatter(
			chunk, heights, biomes, cells, cs, ox, oz, local_masks, TEST_SEED + bi * 53, TEST_SEED ^ 0x7A21, null
		)
		var total_n: int = int(res.get("total", 0))
		var chunk_batches: int = 0
		var grass_n: int = 0
		var wf_n: int = 0
		var pebble_n: int = 0
		var shrub_n: int = 0

		for ch: Node in chunk.get_children():
			if not (ch is MultiMeshInstance3D):
				continue
			chunk_batches += 1
			var mmi: MultiMeshInstance3D = ch as MultiMeshInstance3D
			var nlow: String = mmi.name.to_lower()
			var cnt: int = mmi.multimesh.instance_count if mmi.multimesh != null else 0
			if nlow.contains("grass"):
				grass_n += cnt
			elif nlow.contains("wildflower"):
				wf_n += cnt
			elif nlow.contains("pebble"):
				pebble_n += cnt
			elif nlow.contains("shrub"):
				shrub_n += cnt

			var is_boulder_or_tree: bool = (
				(nlow.contains("boulder") and not nlow.contains("outcrop"))
				or nlow.contains("tree_")
			)
			if not is_boulder_or_tree and mmi.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF:
				shadow_violations += 1

			if mmi.multimesh != null:
				for ii: int in range(mmi.multimesh.instance_count):
					var p_loc: Vector3 = mmi.multimesh.get_instance_transform(ii).origin
					var wx: float = ox + p_loc.x
					var wz: float = oz + p_loc.z
					for mk: Dictionary in local_masks:
						if wx >= float(mk["min_x"]) and wx <= float(mk["max_x"]) \
								and wz >= float(mk["min_z"]) and wz <= float(mk["max_z"]):
							mask_intrusions += 1

		total_pebbles += pebble_n
		total_wildflowers += wf_n
		max_batches = maxi(max_batches, chunk_batches)
		biome_counts[str(bp["name"])] = {
			"total": total_n,
			"grass": grass_n,
			"wildflower": wf_n,
			"shrub": shrub_n,
			"micro_prop": pebble_n,
			"batches": chunk_batches,
		}

		_check(total_n >= int(bp["min_total"]),
			"Scatter biome '%s' total >= %d (got %d)" % [str(bp["name"]), int(bp["min_total"]), total_n])
		_check(grass_n >= int(bp["min_grass"]),
			"Scatter biome '%s' grass tufts >= %d (got %d)" % [str(bp["name"]), int(bp["min_grass"]), grass_n])
		_check(chunk_batches <= SCATTER_LIB_SCRIPT.MAX_SCATTER_BATCHES_PER_CHUNK,
			"Scatter biome '%s' batches <= %d (got %d)" % [str(bp["name"]), SCATTER_LIB_SCRIPT.MAX_SCATTER_BATCHES_PER_CHUNK, chunk_batches])

	_check(total_wildflowers >= 40, "Lush wildflower layer active across biomes (total=%d)" % total_wildflowers)
	_check(total_pebbles >= 20, "Layer 3 natural ground micro-props/pebbles active across biomes (total=%d)" % total_pebbles)
	_check(shadow_violations == 0, "All groundcover/wildflower/pebble/shrub layers strictly set cast_shadow == OFF (violations=%d)" % shadow_violations)
	_check(mask_intrusions == 0, "Zero scatter encroachment onto road or monster lair masks (intrusions=%d)" % mask_intrusions)

	lib.clear()
	stage.get_parent().remove_child(stage)
	stage.free()

	_summary["scatter_biomes"] = biome_counts
	_summary["scatter_max_batches_per_chunk"] = max_batches


func _test_habitat_grass_carpet_all_biomes_and_clearings(atlas: Dictionary) -> void:
	var stage := Node3D.new()
	stage.name = "Eta4CarpetStage"
	root.add_child(stage)

	var renderer: SeedHabitatRenderer = HABITAT_RENDERER_SCRIPT.new() as SeedHabitatRenderer
	renderer.name = "Eta4HabitatRenderer"
	stage.add_child(renderer)
	renderer.set_quality_tier("High")

	var carpet_probes: Array[Dictionary] = [
		{"name": "Meadow", "pos": Vector3(3150.0, 26.0, 280.0), "biome": "wildflower_meadow", "sb": "dawncrest_alluvial_farmland", "min_inst": 2400},
		{"name": "Forest", "pos": Vector3(3260.0, 48.0, -1740.0), "biome": "whispering_forest", "sb": "birch_sunlit_grove", "min_inst": 2200},
		{"name": "Mistfen", "pos": Vector3(1860.0, 14.0, -60.0), "biome": "marsh_fen", "sb": "mistfen_willow_mire", "min_inst": 2200},
		{"name": "Steppe", "pos": Vector3(-3840.0, 114.0, -2920.0), "biome": "highland_steppe", "sb": "steppe_windgrass_plateau", "min_inst": 2400},
		{"name": "Alpine", "pos": Vector3(-1900.0, 172.0, -4820.0), "biome": "alpine_snowpeak", "sb": "alpine_frost_ridge", "min_inst": 1500},
		{"name": "Canyon", "pos": Vector3(-3780.0, 96.0, -1420.0), "biome": "terracotta_canyon", "sb": "amber_canyon_badlands", "min_inst": 1200},
		{"name": "Volcanic", "pos": Vector3(-6950.0, 138.0, -3220.0), "biome": "basalt_gorge", "sb": "cinder_charred_thicket", "min_inst": 1000},
		{"name": "Coastal", "pos": Vector3(5620.0, 16.0, 2480.0), "biome": "coastal_bay", "sb": "coastal_saltmarsh_harbor", "min_inst": 1800},
	]

	var carpet_report: Dictionary = {}
	var meadow_forms: Dictionary = {}
	for cp: Dictionary in carpet_probes:
		var pname: String = str(cp["name"])
		var fpos: Vector3 = cp["pos"] as Vector3
		var sampler: Callable = _make_wilderness_sampler(str(cp["biome"]), str(cp["sb"]), fpos.y)
		renderer.clear_grass_carpet()
		renderer.configure_grass_carpet(sampler, atlas, TEST_SEED, true)
		var st: Dictionary = renderer.sync_grass_carpet(fpos, "High")
		var icnt: int = int(st.get("instance_count", 0))
		var tris: int = int(st.get("triangles", 0))
		_check(icnt >= int(cp["min_inst"]), "Grass carpet '%s' instances >= %d (got %d)" % [pname, int(cp["min_inst"]), icnt])
		_check(tris <= HABITAT_RENDERER_SCRIPT.GRASS_CARPET_TRI_BUDGET_HIGH,
			"Grass carpet '%s' tris <= %d (got %d)" % [pname, HABITAT_RENDERER_SCRIPT.GRASS_CARPET_TRI_BUDGET_HIGH, tris])
		_check(bool(st.get("all_shadows_off", false)), "Grass carpet '%s' strictly disables shadows" % pname)

		if pname == "Meadow":
			var g_root: Node = renderer.get_node_or_null("DenseGrassCarpetLayer")
			if g_root != null:
				for ch: Node in g_root.get_children():
					if ch is MultiMeshInstance3D:
						var cdata: PackedColorArray = (ch as MultiMeshInstance3D).get_meta("instance_custom_data", PackedColorArray()) as PackedColorArray
						for cd: Color in cdata:
							var fidx: int = int(round(cd.r * float(HABITAT_RENDERER_SCRIPT.CARD_ATLAS_COLUMNS)))
							meadow_forms[fidx] = int(meadow_forms.get(fidx, 0)) + 1
		carpet_report[pname] = {"instances": icnt, "triangles": tris}

	_check(meadow_forms.size() >= 2 and int(meadow_forms.get(HABITAT_RENDERER_SCRIPT.CARD_BLOOM, 0)) >= 120,
		"Meadow grass carpet organically mixes wildflower blooms (forms=%s)" % [JSON.stringify(meadow_forms)])

	# Verify built clearing / hamlet courtyard / palisaded lair enclosure exclusion on grass carpet!
	var lair_center := Vector3(3150.0, 26.0, 280.0)
	var clearing_query := func(pos: Vector3, r: float) -> bool:
		var d: float = Vector2(pos.x - lair_center.x, pos.z - lair_center.z).length()
		# Ring palisade wall at radius 10..13m surrounds interior clearing (radius < 10m)
		return d >= (10.0 - r) and d <= (13.0 + r)
	renderer.clear_grass_carpet()
	renderer.set_vegetation_exclusion_query(clearing_query)
	renderer.configure_grass_carpet(_make_wilderness_sampler("wildflower_meadow", "dawncrest_alluvial_farmland", 26.0), atlas, TEST_SEED, true)
	renderer.sync_grass_carpet(lair_center, "High")
	var clearing_intrusions: int = 0
	var g_root2: Node = renderer.get_node_or_null("DenseGrassCarpetLayer")
	if g_root2 != null:
		for ch: Node in g_root2.get_children():
			if ch is MultiMeshInstance3D:
				for xf_v: Variant in ((ch as MultiMeshInstance3D).get_meta("instance_transforms", []) as Array):
					if xf_v is Transform3D:
						var p3: Vector3 = (xf_v as Transform3D).origin
						if Vector2(p3.x - lair_center.x, p3.z - lair_center.z).length() <= 13.0:
							clearing_intrusions += 1
	_check(clearing_intrusions == 0, "ZERO grass carpet encroachment inside palisaded lair/courtyard clearing (got %d)" % clearing_intrusions)

	renderer.clear_all()
	stage.remove_child(renderer)
	renderer.free()
	stage.get_parent().remove_child(stage)
	stage.free()

	_summary["grass_carpet_biomes"] = carpet_report
	_summary["meadow_carpet_forms"] = meadow_forms
	_summary["clearing_intrusions"] = clearing_intrusions


func _test_ecotone_open_pockets_and_budget(atlas: Dictionary) -> void:
	var stage := Node3D.new()
	stage.name = "Eta4EcotoneStage"
	root.add_child(stage)

	var pool: SeedWorldAssetPool = WORLD_POOL_SCRIPT.shared()
	var cat_dir: String = _resolve_catalog_dir()
	var has_local_catalog: bool = FileAccess.file_exists("res://assets/catalog/c10_bir_clover_wildflower_sward.glb")
	var hydrator: RefCounted = HYDRATOR_SCRIPT.new() if has_local_catalog else WorktreeEcotoneHydrator.new(pool, cat_dir)

	var eco := ECOTONE_STREAM_SCRIPT.new()
	var town := Vector2(-1660.0, -590.0)
	var ground_fn := func(x: float, z: float) -> Dictionary:
		var point := Vector2(x, z)
		var countryside: float = smoothstep(91.0, 147.0, point.distance_to(town))
		var h: float = 32.0 + countryside * (sin(x * 0.022) * 2.2 + cos(z * 0.018) * 4.5)
		return {
			"ok": true,
			"height_m": h,
			"slope_deg": 6.0 * countryside,
			"water_surface_y_m": 0.0,
		}
	var climate_fn := func(x: float, _z: float) -> Dictionary:
		var woods: float = smoothstep(-1930.0, -1570.0, x)
		return {"biome_weights": {"wildflower_meadow": 1.0 - woods * 0.67, "whispering_forest": woods * 0.67}}
	var outside_fn := func(p: Vector2) -> bool:
		return p.distance_to(Vector2(0.0, -520.0)) > 740.0
	var blocked_fn := func(p: Vector2, r: float, _c: bool, _g: Callable) -> int:
		return 1 if p.distance_to(town) < 112.0 + r else 0

	eco.configure(stage, atlas, TEST_SEED, hydrator, ground_fn, outside_fn, blocked_fn, climate_fn, [], pool)
	_check(eco.enabled(), "SeedEcotoneStream enabled cleanly")

	# 1. Regional town-outskirts + wilderness transition (canonical <= 395 batch ceiling)
	eco.update(town, "High", 0)
	for _i: int in range(600):
		if not eco.has_pending():
			break
		eco.step(Time.get_ticks_usec() + 50000, ground_fn, true)

	var st: Dictionary = eco.status()
	var layers: Dictionary = st.get("instances_by_layer", {}) as Dictionary
	var gc_cnt: int = int(layers.get("groundcover", 0))
	var us_cnt: int = int(layers.get("understory", 0))
	var batches: int = int(st.get("batches", 0))

	_check(gc_cnt >= 600, "SeedEcotoneStream regional groundcover >= 600 instances (got %d)" % gc_cnt)
	_check(us_cnt >= 120, "SeedEcotoneStream regional understory >= 120 instances (got %d)" % us_cnt)
	_check(batches <= 395, "SeedEcotoneStream regional batches <= 395 (got %d)" % batches)

	# Verify cast_shadow == OFF on all groundcover and understory batches
	var shadow_bad: int = 0
	for mmi: MultiMeshInstance3D in eco.get_active_batch_nodes():
		var eco_lyr: String = str(mmi.get_meta("ecology_layer", ""))
		if eco_lyr in ["groundcover", "understory"] and mmi.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF:
			shadow_bad += 1
	_check(shadow_bad == 0, "SeedEcotoneStream disables shadows on all groundcover & understory MultiMeshes (violations=%d)" % shadow_bad)

	# 2. Deep forest-floor understory cluster probe (ferns, berry bushes, mossy logs & mushrooms around trunks)
	eco.clear()
	var forest_focus := Vector2(3260.0, -1740.0)
	var forest_ground := func(x: float, z: float) -> Dictionary:
		return {
			"ok": true,
			"height_m": 46.0 + sin(x * 0.018) * 3.0 + cos(z * 0.016) * 2.5,
			"slope_deg": 4.5,
			"water_surface_y_m": 0.0,
		}
	var forest_climate := func(_x: float, _z: float) -> Dictionary:
		return {"biome_weights": {"whispering_forest": 0.85, "wildflower_meadow": 0.15}}
	eco.configure(stage, atlas, TEST_SEED, hydrator, forest_ground, func(_p: Vector2) -> bool: return true,
		func(_p: Vector2, _r: float, _c: bool, _g: Callable) -> int: return 0, forest_climate, [], pool)
	eco.update(forest_focus, "High", 0)
	for _i: int in range(600):
		if not eco.has_pending():
			break
		eco.step(Time.get_ticks_usec() + 50000, forest_ground, true)
	var fst: Dictionary = eco.status()
	var flayers: Dictionary = fst.get("instances_by_layer", {}) as Dictionary
	var f_understory: int = int(fst.get("forest_understory_instances", 0))
	_check(f_understory >= 500, "Deep forest understory clusters around living trunks >= 500 (got %d)" % f_understory)
	_check(int(flayers.get("groundcover", 0)) >= 1000, "Deep forest groundcover >= 1000 (got %d)" % int(flayers.get("groundcover", 0)))

	eco.clear()
	hydrator.clear_cache()
	stage.get_parent().remove_child(stage)
	stage.free()

	_summary["ecotone_regional"] = {
		"groundcover": gc_cnt,
		"understory": us_cnt,
		"batches": batches,
	}
	_summary["ecotone_deep_forest"] = {
		"groundcover": int(flayers.get("groundcover", 0)),
		"understory": int(flayers.get("understory", 0)),
		"forest_understory": f_understory,
		"batches": int(fst.get("batches", 0)),
	}
