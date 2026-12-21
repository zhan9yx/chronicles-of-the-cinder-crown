extends SceneTree

## Strictly Headless Live v0.5.0 Hillside-City + Horizon + Pine Forest Exporter (V05-WEBGL2-PROOFS).
##
## Boots REAL `SeedWorldMain` (`generatorVersion = 5`, `Ultra` tier) with compiled Rust
## `SeedWorldGenNode` + `SeedMicroLandscapeNode` + `SeedRuntimeNode`, drives the live
## authoritative Hydro-Mill (open sluice, spinning waterwheel, waterfall, filled trough &
## bucket), pumps async v0.5 multi-span relief terrain + dense `SeedHabitatRenderer` pine
## forest tiles across Hydro-Mill (H1), South Coastal Bluff + Rock Arch (H2), Lower Market
## climbing stairs, and Mill-to-Guild Corner (H3), and exports:
##   1. `scratch/v05_scene_snapshot/v05_scene_snapshot.json` (authoritative SeedSceneSnapshotExporter)
##   2. `scratch/v05_scene_snapshot/v05_world_dump.json` + `.bin` (binary geometry + CUSTOM0/CUSTOM1
##      semantic relief channels + Horizon 3-ring alpine meshes + MountainCityPatch masonry +
##      33 hillside .glb buildings + L01..L20 landmarks + instanced pine forest batches)
##
## Run strictly headless (macOS zero-window privacy redline):
##   godot --headless --path godot --script res://tests/headless_export_v05_snapshot.gd

const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const SnapshotExporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")

const WORLD_SEED: int = 20261221
const QUALITY_TIER: String = "Ultra"

# Single unified pilot center covering Hydro-Mill (H1), South Bluff + Rock Arch (H2),
# Lower Market Climbing Stairs, and Mill-to-Guild Corner (H3) inside Ultra's 256m terrain
# & 160m habitat disk without redundant Horizon rebuilds.
const PILOT_CENTER: Vector3 = Vector3(-285.0, 34.0, -465.0)
const MAX_STREAM_TICKS: int = 450

var _phase: int = 0
var _frames: int = 0
var _stream_ticks: int = 0
var _world: Node = null
var _bin_bytes: PackedByteArray = PackedByteArray()


func _process(_delta: float) -> bool:
	match _phase:
		0:
			if not _boot_live_v05_world():
				quit(1)
				_phase = 99
				return false
			_phase = 1
			_stream_ticks = 0
		1:
			if _pump_relief_streaming_step():
				_phase = 2
				_frames = 0
		2:
			_frames += 1
			if _frames >= 2:
				_export_v05_scene_and_cleanup()
				_phase = 3
				_frames = 0
		3:
			_frames += 1
			if _frames >= 2:
				quit(0)
				_phase = 4
	return false


func _boot_live_v05_world() -> bool:
	var disp: String = DisplayServer.get_name().to_lower()
	if disp != "headless":
		printerr("FAIL headless_export_v05_snapshot: Must run strictly --headless (got '%s')" % disp)
		return false
	if not ClassDB.class_exists(&"SeedWorldGenNode") or not ClassDB.class_exists(&"SeedRuntimeNode"):
		printerr("FAIL headless_export_v05_snapshot: Compiled Rust GDExtension (SeedWorldGenNode/SeedRuntimeNode) missing!")
		return false

	var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
	if packed == null:
		printerr("FAIL headless_export_v05_snapshot: Failed to load %s" % WORLD_SCENE_PATH)
		return false

	_world = packed.instantiate()
	if _world == null:
		printerr("FAIL headless_export_v05_snapshot: Failed to instantiate SeedWorldMain")
		return false

	_world.call("configure_launch", {
		"quality_tier": QUALITY_TIER,
		"world_seed": WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
		"generator_version": 5,
	})
	root.add_child(_world)

	var v5_st: Dictionary = _world.call("get_v5_relief_status") as Dictionary
	if int(v5_st.get("generatorVersion", 0)) != 5 or not bool(v5_st.get("v5_relief_active", false)):
		printerr("FAIL headless_export_v05_snapshot: SeedWorldMain did not boot in v0.5 relief mode: %s" % str(v5_st))
		return false

	# Drive real authoritative Rust Hydro-Mill state so waterfall, spinning wheel,
	# milled flour, stone trough water, and filled wooden bucket are LIVE!
	_world.call("mill_accept_contract")
	_world.call("set_sluice_open", true)
	for _i: int in range(25):
		_world.call("mill_step_authoritative", 0.1)
	_world.call("mill_scoop_water", 6.0)
	_world.call("mill_pour_trough", 6.0)
	_world.call("mill_scoop_water", 6.0)
	_world.call("mill_pour_trough", 6.0)
	_world.call("mill_scoop_water", 6.0)

	# Pause SeedWorldMain's per-frame streaming loop so it cannot ping-pong against our offline
	# pilot-center streaming settle, and widen offline habitat radius to cover South Bluff + Market + H3.
	_world.set_process(false)
	_world.set_physics_process(false)
	var ts: Node = _world.get("_terrain_streamer") as Node
	if ts != null and is_instance_valid(ts):
		ts.set("_v5_max_habitat_per_call", 8)
		ts.set("_v5_horizon_recenter_m", 256.0)
		var ov_v: Variant = ts.get("_v5_overrides")
		var ov: Dictionary = (ov_v as Dictionary).duplicate(true) if (ov_v is Dictionary) else {}
		ov["lod3_radius"] = 7
		ov["habitat_radius"] = 5
		ts.set("_v5_overrides", ov)

	print("[V05-EXPORT] Booted live SeedWorldMain generatorVersion=5 quality=%s digest=%s" % [
		QUALITY_TIER,
		str(v5_st.get("terrainPlanDigest", "")).left(16),
	])
	return true


func _pump_relief_streaming_step() -> bool:
	var ts: Node = _world.get("_terrain_streamer") as Node
	if ts == null or not is_instance_valid(ts) or not ts.has_method("stream_relief_around"):
		return true

	var res: Dictionary = ts.call("stream_relief_around", PILOT_CENTER, 1, 45.0) as Dictionary
	_stream_ticks += 1

	var pending: int = int(res.get("pending_tiles", 0))
	var staging: int = int(res.get("staging_tiles", 0))
	var ready_q: int = int(res.get("ready_to_commit", 0))
	var hab_streamed: int = int(res.get("habitat_streamed", 0))
	var loaded: int = int(res.get("loaded_tiles", 0))
	var hab_tiles: int = int(res.get("habitat_tiles", 0))

	if _stream_ticks == 1 or (_stream_ticks % 20) == 0:
		print("[V05-EXPORT] tick=%d loaded=%d pending=%d staging=%d ready=%d hab=%d(+%d) tris=%d" % [
			_stream_ticks, loaded, pending, staging, ready_q, hab_tiles, hab_streamed, int(res.get("terrain_tris", 0)),
		])

	var settled: bool = (pending == 0 and staging == 0 and ready_q == 0 and hab_streamed == 0 and _stream_ticks >= 12)
	if not settled and _stream_ticks < MAX_STREAM_TICKS:
		if ready_q == 0 and staging == 0 and hab_streamed == 0 and pending > 0:
			OS.delay_msec(35)
		return false

	var hz: Node = _world.get("_v5_horizon") as Node
	var hz_tris: int = 0
	if hz != null and is_instance_valid(hz) and hz.has_method("get_ring_stats"):
		hz_tris = int((hz.call("get_ring_stats") as Dictionary).get("total_triangles", 0))
	print("[V05-EXPORT] Settled pilot_center ticks=%d loaded_tiles=%d habitat_tiles=%d terrain_tris=%d horizon_tris=%d" % [
		_stream_ticks,
		loaded,
		hab_tiles,
		int(res.get("terrain_tris", 0)),
		hz_tris,
	])
	return true


func _export_v05_scene_and_cleanup() -> void:
	# Ensure SeedWorldStream + MegacityHlod + SeedHabitatRenderer are focused on pilot center at Ultra tier
	var ws: Node = _world.get("_world_stream") as Node
	if ws != null and is_instance_valid(ws):
		if ws.has_method("update_streaming"):
			ws.call("update_streaming", PILOT_CENTER, QUALITY_TIER, 0.05)
		if ws.has_method("get_hlod"):
			var hlod_v: Variant = ws.call("get_hlod")
			if hlod_v is Node and is_instance_valid(hlod_v) and (hlod_v as Node).has_method("update_for_camera"):
				(hlod_v as Node).call("update_for_camera", PILOT_CENTER)

	var ml: Node = _world.get("_micro_landscape") as Node
	if ml != null and is_instance_valid(ml):
		if ml.has_method("set_habitat_quality_tier"):
			ml.call("set_habitat_quality_tier", QUALITY_TIER)
		if ml.has_method("set_habitat_focus_position"):
			ml.call("set_habitat_focus_position", PILOT_CENTER)

	# Resolve output directory (`scratch/v05_scene_snapshot/` relative to repo root by default)
	var out_dir: String = OS.get_environment("V05_SNAPSHOT_DIR").strip_edges()
	if out_dir.is_empty():
		var godot_abs: String = ProjectSettings.globalize_path("res://").rstrip("/")
		out_dir = godot_abs.get_base_dir().path_join("scratch/v05_scene_snapshot")
	DirAccess.make_dir_recursive_absolute(out_dir)

	var snap_path: String = out_dir.path_join("v05_scene_snapshot.json")
	var dump_json_path: String = out_dir.path_join("v05_world_dump.json")
	var dump_bin_path: String = out_dir.path_join("v05_world_dump.bin")

	# 1. Export authoritative SeedSceneSnapshotExporter JSON
	var snap_res: Dictionary = SnapshotExporter.export_scene_snapshot_to_file(_world, snap_path, {"pretty_json": false})
	if not bool(snap_res.get("ok", false)):
		printerr("FAIL headless_export_v05_snapshot: SnapshotExporter failed: %s" % str(snap_res.get("error", "")))
		quit(1)
		return
	var snap_parsed: Dictionary = snap_res.get("snapshot", {}) as Dictionary

	# 2. Export binary world geometry pack
	_bin_bytes = PackedByteArray()
	var array_meshes: Array[Dictionary] = []
	var multimeshes: Array[Dictionary] = []
	var hydrated_assets: Array[Dictionary] = []
	var instanced_glb_batches: Array[Dictionary] = []

	var tri_telemetry: Dictionary = {
		"terrain": 0,
		"horizon": 0,
		"masonry": 0,
		"water": 0,
		"foliage_cards": 0,
		"props_arraymesh": 0,
		"capital_outer": 0,
		"other": 0,
	}
	var mesh_counts: Dictionary = {
		"terrain_chunks": 0,
		"terrain_semantic_chunks": 0,
		"horizon_rings": 0,
		"masonry_meshes": 0,
		"pilot_buildings": 0,
		"hero_landmarks": 0,
		"other_glbs": 0,
		"habitat_species_batches": 0,
		"habitat_tree_instances": 0,
		"habitat_shrub_boulder_instances": 0,
		"habitat_grass_card_instances": 0,
		"street_prop_instances": 0,
	}

	# 2a. Walk live SeedWorldMain for all non-GLB ArrayMesh/PlaneMesh surfaces (Terrain, Horizon, MountainCityPatch, Water, Waterfall, Rotor, Sails)
	_collect_world_meshes(_world, "", false, array_meshes, tri_telemetry, mesh_counts)

	# 2b. Export real hydrated .glb assets (ALL HeroLandmarks L01..L20, ALL 33 PilotBuildings,
	#     ALL Harbor vessels, Hydro-Mill props/NPCs, and outer capital buildings within 1250m).
	#     Note: SeedWorldStream._place_relief_v5_pilot_buildings currently reads `center_xz` instead of
	#     parcel `polygonXZ` centroid, leaving the 32 unlocked `PilotV5_bld_*` nodes at (0, floor_y, 0)
	#     while their real MountainCityPatch `Plinth_<placement_id>` decks sit on the hillside.
	#     Resolve authoritative parcel centroids + plinth floor elevations so all 33 real catalog GLBs
	#     seat flush onto their mounted hillside plinths (and report count transparently in telemetry).
	var pilot_plan_lookup: Dictionary = _build_pilot_building_plan_lookup()
	var pilot_relocated_count: int = 0

	var glb_list: Array = snap_parsed.get("glb_instances", []) as Array
	var glb_path_set: Dictionary = {}
	for g_scan: Variant in glb_list:
		if g_scan is Dictionary:
			var np_s: String = str((g_scan as Dictionary).get("node_path", ""))
			if not np_s.is_empty():
				glb_path_set[np_s] = str((g_scan as Dictionary).get("asset_id", ""))
	var dedup_pos_keys: Dictionary = {}

	for g_raw: Variant in glb_list:
		if not (g_raw is Dictionary):
			continue
		var g: Dictionary = g_raw as Dictionary
		var np: String = str(g.get("node_path", ""))
		if np.contains("/Player/") or np.ends_with("/Player") or np.contains("FirstPersonViewmodelRoot") or np.contains("CatalogExtractedWaterwheelRotor"):
			continue
		var is_landmark: bool = np.contains("/HeroLandmarks/")
		var is_pilot_v5_bld: bool = np.contains("/PilotV5_")
		var is_pilot_bld: bool = is_pilot_v5_bld or np.contains("PilotBuildings") or np.contains("PilotBld_") or np.contains("MountainCityPatch")
		var cat: String = str(g.get("category_hint", ""))
		if not bool(g.get("visible_in_tree", true)) and not is_landmark and not is_pilot_bld:
			continue

		var eid: String = str(g.get("asset_id", ""))
		var has_same_child: bool = false
		var np_prefix: String = np + "/"
		for other_np: Variant in glb_path_set.keys():
			var onp: String = str(other_np)
			if onp.begins_with(np_prefix) and str(glb_path_set[other_np]) == eid:
				has_same_child = true
				break
		if has_same_child:
			continue

		var abs_glb: String = ProjectSettings.globalize_path(str(g.get("glb_path", "")))
		if abs_glb.is_empty() or not FileAccess.file_exists(abs_glb):
			continue
		var m4_raw: Array = g.get("world_transform_4x4", []) as Array
		if m4_raw.size() != 16:
			continue
		var m4: Array = m4_raw.duplicate()
		var px: float = float(m4[12])
		var py: float = float(m4[13])
		var pz: float = float(m4[14])

		# Seat any PilotV5_bld_* stuck at origin (0, y, 0) onto its authoritative parcel/plinth deck
		if is_pilot_v5_bld and absf(px) < 0.05 and absf(pz) < 0.05:
			var leaf_name: String = np.get_file()
			var placement_id: String = leaf_name.substr("PilotV5_".length()) if leaf_name.begins_with("PilotV5_") else ""
			if pilot_plan_lookup.has(placement_id):
				var pinfo: Dictionary = pilot_plan_lookup[placement_id] as Dictionary
				px = float(pinfo["cx"])
				pz = float(pinfo["cz"])
				m4[12] = px
				m4[14] = pz
				pilot_relocated_count += 1

		var dist: float = Vector3(px, py, pz).distance_to(PILOT_CENTER)
		var in_slice: bool = bool(g.get("in_vertical_slice", false))
		var keep_glb: bool = is_landmark or is_pilot_bld or in_slice or cat == "vessel" or cat == "npc" or cat == "creature" or dist <= 1250.0
		if not keep_glb:
			continue

		var pkey: String = "%s@%d,%d,%d" % [eid, int(round(px * 4.0)), int(round(py * 4.0)), int(round(pz * 4.0))]
		if dedup_pos_keys.has(pkey):
			continue
		dedup_pos_keys[pkey] = true

		var lod_pick: int = 0
		if is_landmark:
			lod_pick = 0 if dist <= 320.0 else 1
			mesh_counts["hero_landmarks"] = int(mesh_counts["hero_landmarks"]) + 1
		elif is_pilot_bld:
			lod_pick = 0 if (is_pilot_v5_bld or dist <= 220.0) else 1
			mesh_counts["pilot_buildings"] = int(mesh_counts["pilot_buildings"]) + 1
		else:
			lod_pick = 0 if (in_slice or dist <= 160.0 or cat == "vessel" or cat == "npc") else (1 if dist <= 520.0 else 2)
			mesh_counts["other_glbs"] = int(mesh_counts["other_glbs"]) + 1

		hydrated_assets.append({
			"asset_id": eid,
			"node_path": np,
			"category": "landmark" if is_landmark else ("pilot_building_v5" if is_pilot_v5_bld else ("pilot_building" if is_pilot_bld else cat)),
			"glb_abs_path": abs_glb,
			"mat4": m4,
			"lod": lod_pick,
		})
	mesh_counts["pilot_v5_relocated_from_origin_bug"] = pilot_relocated_count

	# 2c. Export dense SeedHabitatRenderer pine forest & ecology MultiMesh batches + CapitalCityDresser street props
	# Group real catalog `.glb` MultiMeshes by (species_id, glb_abs_path, layer) so WebGL2 renders ONE fast InstancedMesh per species!
	var glb_inst_groups: Dictionary = {}  # gkey -> {asset_id, glb_abs_path, layer, lod, category, xforms: PackedFloat32Array}
	var seen_hab_keys: Dictionary = {}    # "tile_key::layer::species_id" -> true (prevent Near + CrownProxy duplication!)

	# Walk SeedHabitatRenderer tiles directly for 100% lossless species transforms + grass cards
	var hab_renderer: Node = _find_node_by_name(_world, "SeedHabitatRenderer")
	if hab_renderer != null and is_instance_valid(hab_renderer):
		_collect_habitat_batches(hab_renderer, glb_inst_groups, seen_hab_keys, multimeshes, tri_telemetry, mesh_counts)

	# Also export CapitalCityDresser & SeedMicroLandscapeRuntime MultiMesh batches from snapshot
	var mm_list: Array = snap_parsed.get("multimesh_batches", []) as Array
	for b_raw: Variant in mm_list:
		if not (b_raw is Dictionary):
			continue
		var b: Dictionary = b_raw as Dictionary
		var b_np: String = str(b.get("node_path", ""))
		# Skip SeedHabitatRenderer batches already exported directly above
		if b_np.contains("SeedHabitatRenderer"):
			continue
		var glb_p: String = str(b.get("glb_path", ""))
		if glb_p.is_empty() or str(b.get("hydrated_from", "")) in ["fallback", "procedural_array_mesh", "primitive_mesh"]:
			continue
		if b_np.contains("_p") and not b_np.ends_with("_p0"):
			continue
		var abs_glb: String = ProjectSettings.globalize_path(glb_p)
		if not FileAccess.file_exists(abs_glb):
			continue
		var t12: Array = b.get("transforms_12", []) as Array
		var cnt: int = t12.size() / 12
		var eid: String = str(b.get("asset_id", ""))
		var cat_h: String = str(b.get("category_hint", "prop"))
		var max_r: float = 420.0 if (cat_h == "flora" or cat_h == "tree") else 260.0
		var gkey: String = "prop::%s" % eid
		for i: int in range(cnt):
			var off: int = i * 12
			var ox: float = float(t12[off + 9])
			var oy: float = float(t12[off + 10])
			var oz: float = float(t12[off + 11])
			if Vector3(ox, oy, oz).distance_to(PILOT_CENTER) > max_r:
				continue
			var pkey2: String = "%s@%d,%d,%d" % [eid, int(round(ox * 4.0)), int(round(oy * 4.0)), int(round(oz * 4.0))]
			if dedup_pos_keys.has(pkey2):
				continue
			dedup_pos_keys[pkey2] = true
			if not glb_inst_groups.has(gkey):
				glb_inst_groups[gkey] = {
					"asset_id": eid,
					"glb_abs_path": abs_glb,
					"layer": -1,
					"lod": 1 if (cat_h == "flora" or cat_h == "tree") else 0,
					"category": "foliage" if (cat_h == "flora" or cat_h == "tree") else "street_prop",
					"xforms": PackedFloat32Array(),
				}
			var xarr: PackedFloat32Array = (glb_inst_groups[gkey] as Dictionary)["xforms"] as PackedFloat32Array
			for k: int in range(12):
				xarr.append(float(t12[off + k]))
			(glb_inst_groups[gkey] as Dictionary)["xforms"] = xarr
			mesh_counts["street_prop_instances"] = int(mesh_counts["street_prop_instances"]) + 1

	# Pack all instanced_glb_batches into _bin_bytes
	var gkeys: Array = glb_inst_groups.keys()
	gkeys.sort()
	for gk_v: Variant in gkeys:
		var rec: Dictionary = glb_inst_groups[gk_v] as Dictionary
		var xarr: PackedFloat32Array = rec["xforms"] as PackedFloat32Array
		var icnt: int = xarr.size() / 12
		if icnt <= 0:
			continue
		var xf_ref: Dictionary = _append_f32_array(xarr)
		instanced_glb_batches.append({
			"asset_id": str(rec["asset_id"]),
			"glb_abs_path": str(rec["glb_abs_path"]),
			"layer": int(rec["layer"]),
			"lod": int(rec["lod"]),
			"category": str(rec["category"]),
			"count": icnt,
			"xforms": xf_ref,
		})

	# Extract authoritative v0.5 aerial uniforms + live relief / city stats
	var aerial_uniforms: Dictionary = _extract_aerial_uniforms()
	var ts_stats: Dictionary = {}
	var ts_n: Node = _world.get("_terrain_streamer") as Node
	if ts_n != null and is_instance_valid(ts_n) and ts_n.has_method("get_relief_streaming_stats"):
		ts_stats = ts_n.call("get_relief_streaming_stats") as Dictionary
	var city_stats: Dictionary = {}
	if ws != null and is_instance_valid(ws) and ws.has_method("get_relief_v5_city_stats"):
		city_stats = ws.call("get_relief_v5_city_stats") as Dictionary
	var live_mill: Dictionary = _world.call("get_authoritative_mill_state") as Dictionary

	var bin_f: FileAccess = FileAccess.open(dump_bin_path, FileAccess.WRITE)
	bin_f.store_buffer(_bin_bytes)
	bin_f.flush()
	bin_f.close()

	var dump_payload: Dictionary = {
		"schema": "seed_v05_live_world_proof_dump_v1",
		"provenance": snap_parsed.get("provenance", {}),
		"aerial_uniforms": aerial_uniforms,
		"authoritative_mill": live_mill,
		"relief_streaming_stats": ts_stats,
		"relief_city_stats": city_stats,
		"triangle_telemetry": tri_telemetry,
		"mesh_counts": mesh_counts,
		"array_meshes": array_meshes,
		"multimeshes": multimeshes,
		"hydrated_assets": hydrated_assets,
		"instanced_glb_batches": instanced_glb_batches,
		"hud_snapshot": snap_parsed.get("hud_snapshot", {}),
	}
	var json_f: FileAccess = FileAccess.open(dump_json_path, FileAccess.WRITE)
	json_f.store_string(JSON.stringify(dump_payload))
	json_f.flush()
	json_f.close()

	print("V05_EXPORT_OK dir=%s bin_mb=%.2f terrain_chunks=%d(sem=%d,tris=%d) horizon_rings=%d(tris=%d) masonry_meshes=%d(tris=%d) water_tris=%d pilot_blds=%d(reloc=%d) landmarks=%d other_glbs=%d hab_trees=%d hab_shrubs_boulders=%d hab_grass=%d street_props=%d residual_flat_slab_m2=%.4f" % [
		out_dir,
		float(_bin_bytes.size()) / (1024.0 * 1024.0),
		int(mesh_counts["terrain_chunks"]),
		int(mesh_counts["terrain_semantic_chunks"]),
		int(tri_telemetry["terrain"]),
		int(mesh_counts["horizon_rings"]),
		int(tri_telemetry["horizon"]),
		int(mesh_counts["masonry_meshes"]),
		int(tri_telemetry["masonry"]),
		int(tri_telemetry["water"]),
		int(mesh_counts["pilot_buildings"]),
		int(mesh_counts.get("pilot_v5_relocated_from_origin_bug", 0)),
		int(mesh_counts["hero_landmarks"]),
		int(mesh_counts["other_glbs"]),
		int(mesh_counts["habitat_tree_instances"]),
		int(mesh_counts["habitat_shrub_boulder_instances"]),
		int(mesh_counts["habitat_grass_card_instances"]),
		int(mesh_counts["street_prop_instances"]),
		float(city_stats.get("residual_pilot_flat_slab_m2", -1.0)),
	])

	_world.call("cleanup")
	root.remove_child(_world)
	_world.free()
	_world = null


func _collect_habitat_batches(
	hab_renderer: Node,
	glb_inst_groups: Dictionary,
	seen_hab_keys: Dictionary,
	out_multimeshes: Array[Dictionary],
	tri_telemetry: Dictionary,
	mesh_counts: Dictionary
) -> void:
	var stack: Array[Node] = [hab_renderer]
	var candidates: Array[MultiMeshInstance3D] = []
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MultiMeshInstance3D:
			candidates.append(cur as MultiMeshInstance3D)
		for ch: Node in cur.get_children():
			stack.append(ch)

	# Sort so Near_P0 / Near come BEFORE CrownProxy for deterministic dedup per (tile, layer, species)
	candidates.sort_custom(func(a: MultiMeshInstance3D, b: MultiMeshInstance3D) -> bool:
		var la: String = str(a.get_meta("habitat_lod", ""))
		var lb: String = str(b.get_meta("habitat_lod", ""))
		var pa: int = 0 if la == "near_glb" else (1 if la == "grass_card" else 2)
		var pb: int = 0 if lb == "near_glb" else (1 if lb == "grass_card" else 2)
		if pa != pb:
			return pa < pb
		return str(a.name) < str(b.name)
	)

	var seen_species: Dictionary = {}
	for mmi: MultiMeshInstance3D in candidates:
		if mmi.multimesh == null or mmi.multimesh.instance_count <= 0:
			continue
		var tile_key: String = str(mmi.get_meta("habitat_tile_key", ""))
		var layer: int = int(mmi.get_meta("habitat_layer", -1))
		var species_id: String = str(mmi.get_meta("species_id", mmi.get_meta("entry_id", "")))
		var lod_tag: String = str(mmi.get_meta("habitat_lod", ""))
		var dedup_k: String = "%s::%d::%s" % [tile_key, layer, species_id]
		if seen_hab_keys.has(dedup_k):
			continue
		# Skip secondary near parts (_Near_P1, _Near_P2) when _Near_P0 already captured the species transforms
		if str(mmi.name).contains("_Near_P") and not str(mmi.name).ends_with("_Near_P0"):
			continue

		var packed12: PackedFloat32Array = PackedFloat32Array()
		if mmi.has_meta("instance_transforms_12"):
			var raw12: Variant = mmi.get_meta("instance_transforms_12")
			if raw12 is PackedFloat32Array:
				packed12 = raw12 as PackedFloat32Array
			elif raw12 is Array:
				packed12 = PackedFloat32Array(raw12 as Array)
		if packed12.size() < 12:
			continue
		var inst_cnt: int = packed12.size() / 12

		# Recover base transforms without sub-part local offset if near_glb has a multi-part GLB
		var glb_res_path: String = str(mmi.get_meta("glb_path", ""))
		var abs_glb: String = ProjectSettings.globalize_path(glb_res_path) if not glb_res_path.is_empty() else ""

		# Layers 0 (CanopyTree), 1 (Sapling), 2 (Shrub), 4 (Boulder): prefer real catalog .glb instancing!
		if layer in [0, 1, 2, 4] and not abs_glb.is_empty() and FileAccess.file_exists(abs_glb):
			seen_hab_keys[dedup_k] = true
			seen_species[species_id] = true
			# Retrieve pure tile authoritative transforms directly from SeedHabitatRenderer tile record
			# so multi-part GLBs use the true root transform (without part_local_xf baked in).
			var world_xf: Transform3D = mmi.global_transform
			var clean_xforms: PackedFloat32Array = _extract_clean_habitat_xforms(hab_renderer, tile_key, layer, species_id, world_xf, packed12)
			var clean_cnt: int = clean_xforms.size() / 12
			if clean_cnt <= 0:
				continue

			var gkey: String = "hab::L%d::%s" % [layer, species_id]
			if not glb_inst_groups.has(gkey):
				glb_inst_groups[gkey] = {
					"asset_id": species_id,
					"glb_abs_path": abs_glb,
					"layer": layer,
					"lod": 2 if (layer == 0 or layer == 1) else 1,
					"category": "foliage",
					"xforms": PackedFloat32Array(),
				}
			var dst: PackedFloat32Array = (glb_inst_groups[gkey] as Dictionary)["xforms"] as PackedFloat32Array
			dst.append_array(clean_xforms)
			(glb_inst_groups[gkey] as Dictionary)["xforms"] = dst

			if layer == 0 or layer == 1:
				mesh_counts["habitat_tree_instances"] = int(mesh_counts["habitat_tree_instances"]) + clean_cnt
			else:
				mesh_counts["habitat_shrub_boulder_instances"] = int(mesh_counts["habitat_shrub_boulder_instances"]) + clean_cnt
		elif layer == 3 or layer == 5:
			# Grass clump / wildflower cards: export visible count as lightweight MultiMesh cards
			if not mmi.visible:
				continue
			seen_hab_keys[dedup_k] = true
			var vis_cnt: int = mini(inst_cnt, mmi.multimesh.visible_instance_count if mmi.multimesh.visible_instance_count >= 0 else inst_cnt)
			# Subsample very dense grass cards slightly for crisp SwiftShader WebGL2 speed while keeping lush groundcover
			var stride_step: int = 2 if (layer == 3 and vis_cnt > 120) else 1
			var sub_xfs := PackedFloat32Array()
			var sub_cols := PackedFloat32Array()
			var base_tint: Color = Color(0.24, 0.39, 0.16) if layer == 3 else Color(0.84, 0.78, 0.36)
			var wxf: Transform3D = mmi.global_transform
			var kept: int = 0
			for i: int in range(0, vis_cnt, stride_step):
				var b: int = i * 12
				var lxf := Transform3D(
					Basis(
						Vector3(packed12[b + 0], packed12[b + 1], packed12[b + 2]),
						Vector3(packed12[b + 3], packed12[b + 4], packed12[b + 5]),
						Vector3(packed12[b + 6], packed12[b + 7], packed12[b + 8])
					),
					Vector3(packed12[b + 9], packed12[b + 10], packed12[b + 11])
				)
				var gxf: Transform3D = wxf * lxf
				sub_xfs.append_array([
					gxf.basis.x.x, gxf.basis.x.y, gxf.basis.x.z,
					gxf.basis.y.x, gxf.basis.y.y, gxf.basis.y.z,
					gxf.basis.z.x, gxf.basis.z.y, gxf.basis.z.z,
					gxf.origin.x, gxf.origin.y, gxf.origin.z,
				])
				var shade: float = 0.86 + 0.24 * float((i * 73) % 17) / 16.0
				sub_cols.append_array([
					clampf(base_tint.r * shade, 0.0, 1.0),
					clampf(base_tint.g * shade, 0.0, 1.0),
					clampf(base_tint.b * shade, 0.0, 1.0),
				])
				kept += 1
			if kept > 0 and mmi.multimesh.mesh != null:
				var surfs: Array[Dictionary] = _serialize_mesh_surfaces(mmi.multimesh.mesh, mmi.material_override, null, str(mmi.name), "SeedHabitatRenderer", Transform3D.IDENTITY, false)
				if not surfs.is_empty():
					var tpi: int = 0
					for sf: Dictionary in surfs:
						var idx_d: Dictionary = sf.get("idx", {}) as Dictionary
						tpi += int(idx_d.get("count", 0)) / 3
					tri_telemetry["foliage_cards"] = int(tri_telemetry["foliage_cards"]) + tpi * kept
					mesh_counts["habitat_grass_card_instances"] = int(mesh_counts["habitat_grass_card_instances"]) + kept
					out_multimeshes.append({
						"name": str(mmi.name),
						"tag": "foliage_card",
						"layer": layer,
						"count": kept,
						"xforms": _append_f32_array(sub_xfs),
						"cols": _append_f32_array(sub_cols),
						"surfaces": surfs,
					})
	mesh_counts["habitat_species_batches"] = seen_species.size()


func _extract_clean_habitat_xforms(
	hab_renderer: Node,
	tile_key: String,
	layer: int,
	species_id: String,
	world_xf: Transform3D,
	fallback_packed12: PackedFloat32Array
) -> PackedFloat32Array:
	var tiles_v: Variant = hab_renderer.get("_tiles")
	if tiles_v is Dictionary and (tiles_v as Dictionary).has(tile_key):
		var rec: Dictionary = (tiles_v as Dictionary)[tile_key] as Dictionary
		var batches: Array = rec.get("batches", []) as Array
		for b_v: Variant in batches:
			if not (b_v is Dictionary):
				continue
			var b: Dictionary = b_v as Dictionary
			if int(b.get("layer", -1)) == layer and str(b.get("species_id", "")) == species_id:
				var xfs: Array = b.get("transforms", []) as Array
				if not xfs.is_empty():
					var out := PackedFloat32Array()
					out.resize(xfs.size() * 12)
					for i: int in range(xfs.size()):
						var gxf: Transform3D = world_xf * (xfs[i] as Transform3D)
						var off: int = i * 12
						out[off + 0] = gxf.basis.x.x
						out[off + 1] = gxf.basis.x.y
						out[off + 2] = gxf.basis.x.z
						out[off + 3] = gxf.basis.y.x
						out[off + 4] = gxf.basis.y.y
						out[off + 5] = gxf.basis.y.z
						out[off + 6] = gxf.basis.z.x
						out[off + 7] = gxf.basis.z.y
						out[off + 8] = gxf.basis.z.z
						out[off + 9] = gxf.origin.x
						out[off + 10] = gxf.origin.y
						out[off + 11] = gxf.origin.z
					return out
	# Fallback to sidecar packed12 multiplied by world_xf
	var cnt: int = fallback_packed12.size() / 12
	var fb := PackedFloat32Array()
	fb.resize(cnt * 12)
	for i: int in range(cnt):
		var off: int = i * 12
		var lxf := Transform3D(
			Basis(
				Vector3(fallback_packed12[off + 0], fallback_packed12[off + 1], fallback_packed12[off + 2]),
				Vector3(fallback_packed12[off + 3], fallback_packed12[off + 4], fallback_packed12[off + 5]),
				Vector3(fallback_packed12[off + 6], fallback_packed12[off + 7], fallback_packed12[off + 8])
			),
			Vector3(fallback_packed12[off + 9], fallback_packed12[off + 10], fallback_packed12[off + 11])
		)
		var gxf: Transform3D = world_xf * lxf
		fb[off + 0] = gxf.basis.x.x
		fb[off + 1] = gxf.basis.x.y
		fb[off + 2] = gxf.basis.x.z
		fb[off + 3] = gxf.basis.y.x
		fb[off + 4] = gxf.basis.y.y
		fb[off + 5] = gxf.basis.y.z
		fb[off + 6] = gxf.basis.z.x
		fb[off + 7] = gxf.basis.z.y
		fb[off + 8] = gxf.basis.z.z
		fb[off + 9] = gxf.origin.x
		fb[off + 10] = gxf.origin.y
		fb[off + 11] = gxf.origin.z
	return fb


func _collect_world_meshes(
	node: Node,
	parent_path: String,
	inside_glb: bool,
	out_list: Array[Dictionary],
	tri_telemetry: Dictionary,
	mesh_counts: Dictionary
) -> void:
	if node == null or not is_instance_valid(node):
		return
	var nname: String = str(node.name)
	if nname in [
		"FirstPersonViewmodelRoot",
		"InstantCombatFx",
		"InteractFocusRing",
		"Player",
		"_StagingReliefTiles",
		"SeedHabitatRenderer",
	] or nname.begins_with("_RetiringHorizonRing_"):
		return
	if node is Node3D and not (node as Node3D).visible:
		return

	var node_path: String = nname if parent_path.is_empty() else ("%s/%s" % [parent_path, nname])
	var is_extracted_rotor: bool = (nname == "CatalogExtractedWaterwheelRotor")
	var is_glb_root: bool = inside_glb or (
		(not is_extracted_rotor)
		and (
			(node.has_meta("glb_path") and not str(node.get_meta("glb_path", "")).is_empty())
			or (node.has_meta("entry_id") and str(node.get_meta("hydrated_from", "")) in ["catalog", "m1_samples", "spike"])
		)
	)
	if is_glb_root:
		return

	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var rec: Dictionary = _serialize_mesh_instance(mi, node_path, tri_telemetry, mesh_counts)
			if not rec.is_empty():
				out_list.append(rec)

	for ch: Node in node.get_children():
		_collect_world_meshes(ch, node_path, false, out_list, tri_telemetry, mesh_counts)


func _serialize_mesh_instance(
	mi: MeshInstance3D,
	node_path: String,
	tri_telemetry: Dictionary,
	mesh_counts: Dictionary
) -> Dictionary:
	var mesh: Mesh = mi.mesh
	var xf: Transform3D = mi.global_transform
	var nname: String = str(mi.name)
	var parent_n: Node = mi.get_parent()
	var parent_name: String = str(parent_n.name) if parent_n != null else ""
	var path_lower: String = node_path.to_lower()

	var is_v5_terrain: bool = path_lower.contains("proceduralterrainchunks") or nname == "VoxelSurfaceMesh"
	var is_horizon_terrain: bool = (nname == "TerrainSkirtMesh" or (path_lower.contains("horizonring") and not path_lower.contains("water")))
	var is_masonry: bool = path_lower.contains("mountaincitypatch")
	var is_water: bool = path_lower.contains("water") and not path_lower.contains("waterfall") and not path_lower.contains("waterwheel")
	var is_waterfall: bool = path_lower.contains("waterfall")

	var surfaces: Array[Dictionary] = _serialize_mesh_surfaces(mesh, mi.material_override, mi, nname, parent_name, xf, is_v5_terrain or is_horizon_terrain)
	if surfaces.is_empty():
		return {}

	var tris: int = 0
	var has_sem: bool = false
	for sf: Dictionary in surfaces:
		var idxd: Dictionary = sf.get("idx", {}) as Dictionary
		var posd: Dictionary = sf.get("pos", {}) as Dictionary
		var ic: int = int(idxd.get("count", 0))
		tris += (ic / 3) if ic > 0 else (int(posd.get("count", 0)) / 9)
		if bool(sf.get("has_semantic_channels", false)):
			has_sem = true

	var category: String = "other"
	if is_v5_terrain:
		category = "terrain"
		tri_telemetry["terrain"] = int(tri_telemetry["terrain"]) + tris
		mesh_counts["terrain_chunks"] = int(mesh_counts["terrain_chunks"]) + 1
		if has_sem:
			mesh_counts["terrain_semantic_chunks"] = int(mesh_counts["terrain_semantic_chunks"]) + 1
	elif is_horizon_terrain:
		category = "horizon"
		tri_telemetry["horizon"] = int(tri_telemetry["horizon"]) + tris
		mesh_counts["horizon_rings"] = int(mesh_counts["horizon_rings"]) + 1
	elif is_masonry:
		category = "masonry"
		tri_telemetry["masonry"] = int(tri_telemetry["masonry"]) + tris
		mesh_counts["masonry_meshes"] = int(mesh_counts["masonry_meshes"]) + 1
	elif is_water or is_waterfall:
		category = "water"
		tri_telemetry["water"] = int(tri_telemetry["water"]) + tris
	elif path_lower.contains("capitalterrace"):
		category = "capital_outer"
		tri_telemetry["capital_outer"] = int(tri_telemetry["capital_outer"]) + tris
	else:
		category = "props_arraymesh"
		tri_telemetry["props_arraymesh"] = int(tri_telemetry["props_arraymesh"]) + tris

	var tag: String = _infer_tag(nname, parent_name, path_lower)
	var ring_idx: int = int(mi.get_meta("horizon_ring_index", parent_n.get_meta("horizon_ring_index", 0) if parent_n != null else 0))

	return {
		"tag": tag,
		"category": category,
		"name": nname,
		"node_path": node_path,
		"horizon_ring_index": ring_idx,
		"xform": [
			xf.basis.x.x, xf.basis.x.y, xf.basis.x.z,
			xf.basis.y.x, xf.basis.y.y, xf.basis.y.z,
			xf.basis.z.x, xf.basis.z.y, xf.basis.z.z,
			xf.origin.x, xf.origin.y, xf.origin.z,
		],
		"surfaces": surfaces,
	}


func _serialize_mesh_surfaces(
	mesh: Mesh,
	mat_override: Material,
	mi: MeshInstance3D,
	nname: String,
	parent_name: String,
	world_xf: Transform3D,
	export_semantic: bool
) -> Array[Dictionary]:
	var surfaces: Array[Dictionary] = []
	for si: int in range(mesh.get_surface_count()):
		var arrays: Array = mesh.surface_get_arrays(si)
		if arrays.size() <= Mesh.ARRAY_VERTEX:
			continue
		var verts_raw: Variant = arrays[Mesh.ARRAY_VERTEX]
		if not (verts_raw is PackedVector3Array) or (verts_raw as PackedVector3Array).is_empty():
			continue
		var verts: PackedVector3Array = verts_raw as PackedVector3Array
		var pos_ref: Dictionary = _append_vec3_array(verts)

		var norms := PackedVector3Array()
		var nrm_ref: Dictionary = {"off": -1, "count": 0}
		if arrays.size() > Mesh.ARRAY_NORMAL and arrays[Mesh.ARRAY_NORMAL] is PackedVector3Array and not (arrays[Mesh.ARRAY_NORMAL] as PackedVector3Array).is_empty():
			norms = arrays[Mesh.ARRAY_NORMAL] as PackedVector3Array
			nrm_ref = _append_vec3_array(norms)

		var uv_ref: Dictionary = {"off": -1, "count": 0}
		if arrays.size() > Mesh.ARRAY_TEX_UV and arrays[Mesh.ARRAY_TEX_UV] is PackedVector2Array and not (arrays[Mesh.ARRAY_TEX_UV] as PackedVector2Array).is_empty():
			uv_ref = _append_vec2_array(arrays[Mesh.ARRAY_TEX_UV] as PackedVector2Array)

		var raw_cols := PackedColorArray()
		if arrays.size() > Mesh.ARRAY_COLOR and arrays[Mesh.ARRAY_COLOR] is PackedColorArray and not (arrays[Mesh.ARRAY_COLOR] as PackedColorArray).is_empty():
			raw_cols = arrays[Mesh.ARRAY_COLOR] as PackedColorArray

		var custom0_ref: Dictionary = {"off": -1, "count": 0}
		var custom1_ref: Dictionary = {"off": -1, "count": 0}
		var c0_arr := PackedFloat32Array()
		var c1_arr := PackedFloat32Array()
		var has_sem: bool = false
		if export_semantic and arrays.size() > Mesh.ARRAY_CUSTOM1:
			c0_arr = _as_f32_custom(arrays[Mesh.ARRAY_CUSTOM0])
			c1_arr = _as_f32_custom(arrays[Mesh.ARRAY_CUSTOM1])
			if c0_arr.size() == verts.size() * 4 and c1_arr.size() == verts.size() * 4:
				custom0_ref = _append_f32_array(c0_arr)
				custom1_ref = _append_f32_array(c1_arr)
				has_sem = true

		var col4_ref: Dictionary = {"off": -1, "count": 0}
		var col_ref: Dictionary = {"off": -1, "count": 0}
		if not raw_cols.is_empty():
			if export_semantic:
				col4_ref = _append_color_rgba_array(raw_cols)
			if has_sem:
				var eval_cols: PackedColorArray = SnapshotExporter.evaluate_v5_semantic_vertex_colors(
					verts, norms, raw_cols, c0_arr, c1_arr, world_xf
				)
				col_ref = _append_color_rgb_array(eval_cols)
			else:
				col_ref = _append_color_rgb_array(raw_cols)
		elif has_sem:
			var eval_cols2: PackedColorArray = SnapshotExporter.evaluate_v5_semantic_vertex_colors(
				verts, norms, PackedColorArray(), c0_arr, c1_arr, world_xf
			)
			col_ref = _append_color_rgb_array(eval_cols2)
			col4_ref = _append_color_rgba_array(eval_cols2)

		var idx_ref: Dictionary = {"off": -1, "count": 0}
		if arrays.size() > Mesh.ARRAY_INDEX and arrays[Mesh.ARRAY_INDEX] is PackedInt32Array and not (arrays[Mesh.ARRAY_INDEX] as PackedInt32Array).is_empty():
			idx_ref = _append_u32_array(arrays[Mesh.ARRAY_INDEX] as PackedInt32Array)

		var mat_res: Material = mat_override
		if mat_res == null and mi != null:
			mat_res = mi.get_surface_override_material(si)
		if mat_res == null:
			mat_res = mesh.surface_get_material(si)

		if col_ref["count"] == 0 and arrays.size() > Mesh.ARRAY_TEX_UV and arrays[Mesh.ARRAY_TEX_UV] is PackedVector2Array and mat_res != null:
			var baked_cols: PackedColorArray = _bake_uv_albedo_colors(arrays[Mesh.ARRAY_TEX_UV] as PackedVector2Array, mat_res)
			if not baked_cols.is_empty():
				col_ref = _append_color_rgb_array(baked_cols)

		var mat_hint: Dictionary = _extract_material_hint(mat_res, nname, parent_name, col_ref["count"] > 0, has_sem)
		surfaces.append({
			"pos": pos_ref,
			"nrm": nrm_ref,
			"uv": uv_ref,
			"col": col_ref,
			"col4": col4_ref,
			"custom0": custom0_ref,
			"custom1": custom1_ref,
			"idx": idx_ref,
			"has_semantic_channels": has_sem,
			"mat": mat_hint,
		})
	return surfaces


func _as_f32_custom(v: Variant) -> PackedFloat32Array:
	if v is PackedFloat32Array:
		return v as PackedFloat32Array
	if v is PackedByteArray:
		var pb: PackedByteArray = v as PackedByteArray
		if pb.size() >= 16 and (pb.size() % 4) == 0:
			return pb.to_float32_array()
	return PackedFloat32Array()


func _infer_tag(nname: String, parent_name: String, path_lower: String) -> String:
	var s: String = (nname + " " + parent_name + " " + path_lower).to_lower()
	if s.contains("paddlewheel") or s.contains("waterwheel") or s.contains("trough") or s.contains("bucket"):
		if s.contains("waterdisc") or s.contains("watersurface"):
			return "water"
		return "prop"
	if s.contains("waterfall"):
		return "waterfall"
	if s.contains("horizonbaywater") or s.contains("harborbaywater") or s.contains("outersea") or s.contains("watersurface") or s.contains("canalwater"):
		return "water"
	if s.contains("horizonring") or nname == "TerrainSkirtMesh":
		return "horizon"
	if s.contains("proceduralterrainchunks") or nname == "VoxelSurfaceMesh":
		return "terrain"
	if s.contains("mountaincitypatch") or s.contains("plinth") or s.contains("retaining") or s.contains("climbingstreet") or s.contains("vaultedbridge"):
		return "masonry"
	if s.contains("cobble") or s.contains("terrace") or s.contains("flume") or s.contains("balustrade") or s.contains("buttress") or s.contains("apron") or s.contains("sluicearchway"):
		return "capital"
	return "prop"


func _extract_material_hint(mat: Material, nname: String, parent_name: String, has_vcol: bool, has_sem: bool) -> Dictionary:
	var out: Dictionary = {
		"color": [0.68, 0.66, 0.62, 1.0],
		"use_vcol": has_vcol,
		"translucent": false,
		"double_sided": false,
		"roughness": 0.82,
		"metalness": 0.04,
	}
	var low: String = (nname + " " + parent_name).to_lower()
	if mat is ShaderMaterial:
		var sm: ShaderMaterial = mat as ShaderMaterial
		var spath: String = sm.shader.resource_path.to_lower() if sm.shader != null else ""
		var scode: String = sm.shader.code if sm.shader != null else ""
		if spath.contains("waterfall"):
			out["shaderKind"] = "waterfall"
			out["translucent"] = true
			out["double_sided"] = true
		elif spath.contains("water"):
			out["shaderKind"] = "water"
			out["translucent"] = true
			out["double_sided"] = true
		elif spath.contains("cobble"):
			out["shaderKind"] = "cobble"
			out["matId"] = 2 if (low.contains("street") or low.contains("stair") or low.contains("terrace")) else 3
			out["role"] = 0.25 if (low.contains("street") or low.contains("stair")) else 0.0
		elif scode.contains("seed_horizon_aerial") or nname == "TerrainSkirtMesh":
			out["shaderKind"] = "horizon_v5"
			out["use_vcol"] = true
		elif spath.contains("terrain") or has_sem:
			out["shaderKind"] = "terrain_v5" if has_sem else "terrain"
			out["use_vcol"] = true
		elif spath.contains("flora"):
			out["shaderKind"] = "foliage_card"
			out["double_sided"] = true
	elif mat is StandardMaterial3D:
		var sm2: StandardMaterial3D = mat as StandardMaterial3D
		out["color"] = [sm2.albedo_color.r, sm2.albedo_color.g, sm2.albedo_color.b, sm2.albedo_color.a]
		out["use_vcol"] = sm2.vertex_color_use_as_albedo and has_vcol
		out["roughness"] = sm2.roughness
		out["metalness"] = sm2.metallic
		out["translucent"] = sm2.transparency != BaseMaterial3D.TRANSPARENCY_DISABLED
		out["alpha"] = sm2.albedo_color.a
		out["double_sided"] = sm2.cull_mode == BaseMaterial3D.CULL_DISABLED
		if sm2.emission_enabled:
			out["emission"] = [
				sm2.emission.r * sm2.emission_energy_multiplier,
				sm2.emission.g * sm2.emission_energy_multiplier,
				sm2.emission.b * sm2.emission_energy_multiplier,
			]
	if nname == "CatalogPaddleWheelMesh":
		out["color"] = [1.0, 1.0, 1.0, 1.0]
		out["use_vcol"] = has_vcol
		out["double_sided"] = true
		out["roughness"] = 0.78
		out["metalness"] = 0.08
	return out


func _extract_aerial_uniforms() -> Dictionary:
	var out: Dictionary = {
		"aerial_fog_enabled": true,
		"aerial_beta0": 0.00038,
		"aerial_scale_height_m": 320.0,
		"aerial_near_start_m": 180.0,
		"aerial_sun_dir": [0.46, 0.44, -0.77],
		"aerial_air_color": [0.60, 0.74, 0.89],
		"aerial_sun_inscatter_color": [0.99, 0.84, 0.62],
	}
	var hz: Node = _world.get("_v5_horizon") as Node
	if hz != null and is_instance_valid(hz) and hz.has_method("get_aerial_material"):
		var mat_v: Variant = hz.call("get_aerial_material")
		if mat_v is ShaderMaterial:
			var sm: ShaderMaterial = mat_v as ShaderMaterial
			for k: String in ["aerial_fog_enabled", "aerial_beta0", "aerial_scale_height_m", "aerial_near_start_m", "aerial_sun_dir", "aerial_air_color", "aerial_sun_inscatter_color"]:
				var val: Variant = sm.get_shader_parameter(k)
				if val is Vector3:
					var v3: Vector3 = val as Vector3
					out[k] = [v3.x, v3.y, v3.z]
				elif val is Color:
					var c: Color = val as Color
					out[k] = [c.r, c.g, c.b]
				elif val != null:
					out[k] = val
	return out


func _build_pilot_building_plan_lookup() -> Dictionary:
	var out: Dictionary = {}
	var plan_path: String = "res://data/capital_relief_v05.json"
	if not FileAccess.file_exists(plan_path):
		return out
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(plan_path))
	if not (parsed is Dictionary):
		return out
	var plan: Dictionary = parsed as Dictionary
	var parcel_centroids: Dictionary = {}
	for p_v: Variant in (plan.get("parcels", []) as Array):
		if not (p_v is Dictionary):
			continue
		var p: Dictionary = p_v as Dictionary
		var pid: String = str(p.get("id", ""))
		var poly: Array = p.get("polygonXZ", []) as Array
		if pid.is_empty() or poly.is_empty():
			continue
		var sx: float = 0.0
		var sz: float = 0.0
		for pt_v: Variant in poly:
			if pt_v is Array and (pt_v as Array).size() >= 2:
				sx += float((pt_v as Array)[0])
				sz += float((pt_v as Array)[1])
		parcel_centroids[pid] = Vector2(sx / float(poly.size()), sz / float(poly.size()))
	for b_v: Variant in (plan.get("buildingBindings", []) as Array):
		if not (b_v is Dictionary):
			continue
		var b: Dictionary = b_v as Dictionary
		var bid: String = str(b.get("placementId", ""))
		var pid: String = str(b.get("parcelId", ""))
		if bid.is_empty() or not parcel_centroids.has(pid):
			continue
		var c: Vector2 = parcel_centroids[pid] as Vector2
		out[bid] = {
			"cx": c.x,
			"cz": c.y,
			"floor_y_m": float(b.get("floorElevationYM", 34.0)),
			"rotation_deg": float(b.get("rotationDeg", 0.0)),
		}
	return out


func _find_node_by_name(root_n: Node, target: String) -> Node:
	var stack: Array[Node] = [root_n]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if str(cur.name) == target:
			return cur
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


func _align4() -> void:
	var rem: int = _bin_bytes.size() % 4
	if rem != 0:
		for _i: int in range(4 - rem):
			_bin_bytes.append(0)


func _append_f32_array(arr: PackedFloat32Array) -> Dictionary:
	_align4()
	var off: int = _bin_bytes.size()
	_bin_bytes.append_array(arr.to_byte_array())
	return {"off": off, "count": arr.size()}


func _append_vec3_array(arr: PackedVector3Array) -> Dictionary:
	_align4()
	var off: int = _bin_bytes.size()
	var f32 := PackedFloat32Array()
	f32.resize(arr.size() * 3)
	for i: int in range(arr.size()):
		var v: Vector3 = arr[i]
		f32[i * 3 + 0] = v.x
		f32[i * 3 + 1] = v.y
		f32[i * 3 + 2] = v.z
	_bin_bytes.append_array(f32.to_byte_array())
	return {"off": off, "count": f32.size()}


func _append_vec2_array(arr: PackedVector2Array) -> Dictionary:
	_align4()
	var off: int = _bin_bytes.size()
	var f32 := PackedFloat32Array()
	f32.resize(arr.size() * 2)
	for i: int in range(arr.size()):
		var v: Vector2 = arr[i]
		f32[i * 2 + 0] = v.x
		f32[i * 2 + 1] = v.y
	_bin_bytes.append_array(f32.to_byte_array())
	return {"off": off, "count": f32.size()}


func _append_color_rgb_array(arr: PackedColorArray) -> Dictionary:
	_align4()
	var off: int = _bin_bytes.size()
	var f32 := PackedFloat32Array()
	f32.resize(arr.size() * 3)
	for i: int in range(arr.size()):
		var c: Color = arr[i]
		f32[i * 3 + 0] = c.r
		f32[i * 3 + 1] = c.g
		f32[i * 3 + 2] = c.b
	_bin_bytes.append_array(f32.to_byte_array())
	return {"off": off, "count": f32.size()}


func _append_color_rgba_array(arr: PackedColorArray) -> Dictionary:
	_align4()
	var off: int = _bin_bytes.size()
	var f32 := PackedFloat32Array()
	f32.resize(arr.size() * 4)
	for i: int in range(arr.size()):
		var c: Color = arr[i]
		f32[i * 4 + 0] = c.r
		f32[i * 4 + 1] = c.g
		f32[i * 4 + 2] = c.b
		f32[i * 4 + 3] = c.a
	_bin_bytes.append_array(f32.to_byte_array())
	return {"off": off, "count": f32.size()}


func _append_u32_array(arr: PackedInt32Array) -> Dictionary:
	_align4()
	var off: int = _bin_bytes.size()
	_bin_bytes.append_array(arr.to_byte_array())
	return {"off": off, "count": arr.size()}


func _bake_uv_albedo_colors(uvs: PackedVector2Array, mat_res: Material) -> PackedColorArray:
	var tex: Texture2D = null
	if mat_res is BaseMaterial3D:
		tex = (mat_res as BaseMaterial3D).albedo_texture
	elif mat_res is ShaderMaterial:
		var sm: ShaderMaterial = mat_res as ShaderMaterial
		for param_name: String in ["albedo_ao_tex", "albedo_tex", "texture_albedo", "albedo_texture"]:
			var v: Variant = sm.get_shader_parameter(param_name)
			if v is Texture2D:
				tex = v as Texture2D
				break
	if tex == null:
		return PackedColorArray()
	var img: Image = tex.get_image()
	if img == null or img.is_empty():
		return PackedColorArray()
	var w: int = img.get_width()
	var h: int = img.get_height()
	if w <= 0 or h <= 0:
		return PackedColorArray()
	var cols := PackedColorArray()
	cols.resize(uvs.size())
	for i: int in range(uvs.size()):
		var u: float = clampf(fposmod(uvs[i].x, 1.0), 0.0, 0.9999)
		var v: float = clampf(fposmod(uvs[i].y, 1.0), 0.0, 0.9999)
		var px: int = clampi(int(floor(u * float(w))), 0, w - 1)
		var py: int = clampi(int(floor(v * float(h))), 0, h - 1)
		var c: Color = img.get_pixel(px, py)
		var ao: float = lerpf(1.0, clampf(c.a, 0.35, 1.0), 0.55)
		cols[i] = Color(c.r * ao, c.g * ao, c.b * ao, 1.0)
	return cols
