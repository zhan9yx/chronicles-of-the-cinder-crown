extends SceneTree
## ORCH-DELTA-3: Multi-Biome Wilderness Visual Sweep & Live Wildlife/NPC Presence Verifier.
##
## Strictly headless:
##   Verification-only gate (asserts multi-biome streaming, visible wildlife, V7 NPCs, orphan_delta == 0):
##     godot --headless --path godot --script res://tests/headless_delta3_multibiome_living_audit.gd
##
##   Full 6-shot V5-03 world-dump exporter (invoked by scripts/visual/render-multibiome-living-audit.mjs):
##     godot --headless --path godot --script res://tests/headless_delta3_multibiome_living_audit.gd -- \
##       --out-dir /abs/snapshot/dir [--shots s1,s2] [--seed 20261221] [--width 1600] [--height 900]
##
## 6 Randomized / Distinct Non-Temperate Wilderness & Living-World Proof Shots:
##   01_alpine_snowpeak_frostgate_settlement - Alpine Snow Peak / Frostgate wilderness town (snow, conifers, bastion)
##   02_volcanic_basalt_badlands_outpost     - Volcanic Basalt / Ash Badlands terrain & volcanic forge outpost
##   03_mistfen_marsh_wetland_village        - Mistfen Marsh / Wetland stilt/dock hamlet, reeds & stepped water
##   04_amber_canyon_caravan_oasis           - Desert / Amber Canyon arid sandstone terrain & caravan oasis town
##   05_live_wildlife_herd_and_predator      - Live wildlife ecology herd + stalking predators (verified in-frustum)
##   06_living_town_street_v7_npcs           - Living capital street/plaza with visible multi-demographic V7 humanoids

const Exporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")
const MasterplanLoader = preload("res://scripts/v5_capital_masterplan_loader.gd")
const MasterplanHydratorScript = preload("res://scripts/v5_capital_masterplan_hydrator.gd")
const PlazaRuntime = preload("res://scripts/v5_plaza_runtime.gd")
const TerracePlan = preload("res://scripts/seed_terrace_plan.gd")
const GroundMaterial = preload("res://scripts/seed_ground_material.gd")
const WaterDomainRenderer = preload("res://scripts/seed_water_domain_renderer.gd")
const EcologyRuntimeScript = preload("res://scripts/seed_npc_ecology_runtime.gd")
const NpcPopulationScript = preload("res://scripts/npc_population/npc_population_runtime.gd")
const AssetHydratorScript = preload("res://scripts/seed_asset_hydrator.gd")

const DEFAULT_WORLD_SEED: int = 20261221
const QUALITY_TIER: String = "High"
const WORLD_ATLAS_PATH: String = "res://data/world_atlas_v1.json"

const WILDLIFE_CAM_RADIUS_M: float = 14.5
const WILDLIFE_CAM_BASE_AZ_DEG: float = 90.0
const WILDLIFE_CAM_MIN_ELEV_ABOVE_ANCHOR_M: float = 3.3
const WILDLIFE_CAM_MIN_EYE_CLEARANCE_M: float = 2.9
const WILDLIFE_CAM_NEAR_STEP_MAX_M: float = 0.75
const WILDLIFE_CAM_LATERAL_SPREAD: float = 0.36
const WILDLIFE_CAM_LOWER_RAY_SLOPE: float = 0.20
const WILDLIFE_CAM_ACCEPT_LOW_CLEARANCE_M: float = 0.35
const WILDLIFE_TGT_DX_M: float = 0.8
const WILDLIFE_TGT_DY_M: float = 1.4
const WILDLIFE_TGT_DZ_M: float = -1.5
const WILDLIFE_CAM_SAMPLE_DISTANCES_M: Array[float] = [2.0, 3.5, 5.0, 6.5, 8.0]
const WILDLIFE_CAM_LATERAL_LANES: Array[float] = [-1.0, 0.0, 1.0]
const WILDLIFE_CAM_AZ_OFFSETS_DEG: Array[float] = [0.0, -18.0, 18.0, -36.0, 36.0, 180.0, 162.0, -162.0, -60.0, 60.0, 120.0, -120.0]
const WILDLIFE_CAM_ELEV_BOOSTS_M: Array[float] = [0.0, 0.7, 1.3]

const STREET_CAM_FOV_DEG: float = 58.0
const STREET_CAM_NEAR_M: float = 0.1
const STREET_CAM_FAR_M: float = 4200.0
const STREET_CAM_EYE_Y_M: float = 14.35
const STREET_CAM_EYE_Z_M: float = -375.4
const STREET_CAM_TGT_DX_M: float = 28.0
const STREET_CAM_TGT_Y_M: float = 13.6
const STREET_CAM_TGT_Z_M: float = -376.0
const STREET_DIR_EPS_SQ: float = 1e-8

const ALL_SHOTS: Array[String] = [
	"01_alpine_snowpeak_frostgate_settlement",
	"02_volcanic_basalt_badlands_outpost",
	"03_mistfen_marsh_wetland_village",
	"04_amber_canyon_caravan_oasis",
	"05_live_wildlife_herd_and_predator",
	"06_living_town_street_v7_npcs",
]

var _out_dir: String = ""
var _ephemeral_out_dir: String = ""
var _selected_shots: Array[String] = []
var _world_seed: int = DEFAULT_WORLD_SEED
var _viewport_w: int = 1600
var _viewport_h: int = 900
var _atlas: Dictionary = {}
var _manifest_shots: Array[Dictionary] = []
var _checks: int = 0
var _failures: Array[String] = []
var _diagnostics: Dictionary = {}


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, label: String, detail: String = "") -> void:
	_checks += 1
	if not cond:
		var msg: String = label if detail.is_empty() else "%s (%s)" % [label, detail]
		_failures.append(msg)
		printerr("DELTA3_FAIL: " + msg)


static func _write_json(path_str: String, payload: Variant) -> void:
	var fh := FileAccess.open(path_str, FileAccess.WRITE)
	if fh == null:
		return
	fh.store_string(JSON.stringify(payload, "  ") + "\n")
	fh.close()


static func _rm_dir_recursive(abs_dir: String) -> void:
	if abs_dir.is_empty() or not DirAccess.dir_exists_absolute(abs_dir):
		return
	var da := DirAccess.open(abs_dir)
	if da == null:
		return
	da.list_dir_begin()
	var fn: String = da.get_next()
	while not fn.is_empty():
		if fn != "." and fn != "..":
			var child: String = abs_dir.path_join(fn)
			if da.current_is_dir():
				_rm_dir_recursive(child)
			else:
				DirAccess.remove_absolute(child)
		fn = da.get_next()
	da.list_dir_end()
	DirAccess.remove_absolute(abs_dir)


func _want(shot_id: String) -> bool:
	return _selected_shots.has(shot_id)


func _seed_unit(salt: String) -> float:
	var h: int = ("%d|%s" % [_world_seed, salt]).sha256_text().left(8).hex_to_int()
	return float(posmod(h, 10000)) / 10000.0


func _find_atlas_site(site_id: String) -> Dictionary:
	for s_v: Variant in (_atlas.get("sites", []) as Array):
		if s_v is Dictionary and str((s_v as Dictionary).get("id", "")) == site_id:
			return s_v as Dictionary
	return {}


func _orphans() -> int:
	return int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		printerr("DELTA3_AUDIT: Must run strictly with godot --headless")
		quit(1)
		return

	var args: PackedStringArray = OS.get_cmdline_user_args()
	var i: int = 0
	while i < args.size():
		var tok: String = str(args[i])
		if (tok == "--out-dir" or tok == "--export-dir") and i + 1 < args.size():
			_out_dir = str(args[i + 1]).strip_edges()
			i += 2
		elif tok == "--shots" and i + 1 < args.size():
			for s: String in str(args[i + 1]).split(",", false):
				var cs: String = s.strip_edges()
				if not cs.is_empty():
					_selected_shots.append(cs)
			i += 2
		elif tok == "--seed" and i + 1 < args.size():
			_world_seed = int(args[i + 1])
			i += 2
		elif tok == "--width" and i + 1 < args.size():
			_viewport_w = maxi(320, int(args[i + 1]))
			i += 2
		elif tok == "--height" and i + 1 < args.size():
			_viewport_h = maxi(180, int(args[i + 1]))
			i += 2
		else:
			i += 1

	if _selected_shots.is_empty():
		_selected_shots = ALL_SHOTS.duplicate()

	if _out_dir.is_empty():
		_ephemeral_out_dir = OS.get_cache_dir().path_join("seed_delta3_audit_%d" % OS.get_process_id())
		_out_dir = _ephemeral_out_dir

	DirAccess.make_dir_recursive_absolute(_out_dir)
	root.size = Vector2i(_viewport_w, _viewport_h)
	await process_frame

	if not ClassDB.class_exists(&"SeedPropPlacementNode"):
		GDExtensionManager.load_extension("res://seed_gdext.gdextension")

	_atlas = JSON.parse_string(FileAccess.get_file_as_string(WORLD_ATLAS_PATH)) as Dictionary
	_check(not _atlas.is_empty(), "Loaded world_atlas_v1.json")

	# Warm static caches before measuring orphan_delta so one-time singletons do not distort leak checks.
	await process_frame
	var baseline_orphans: int = _orphans()

	var need_live_world: bool = (
		_want("01_alpine_snowpeak_frostgate_settlement")
		or _want("02_volcanic_basalt_badlands_outpost")
		or _want("03_mistfen_marsh_wetland_village")
		or _want("04_amber_canyon_caravan_oasis")
		or _want("05_live_wildlife_herd_and_predator")
	)

	if need_live_world:
		await _run_live_world_shots()

	if _want("06_living_town_street_v7_npcs"):
		await _run_living_town_v7_npc_shot()

	# Clean static caches & drain pending deferred frees
	PlazaRuntime.clear_static_cache()
	TerracePlan.clear_static_cache()
	GroundMaterial.release()
	WaterDomainRenderer.drain_pending()
	await process_frame
	await process_frame
	await process_frame

	var final_orphans: int = _orphans()
	var orphan_delta: int = final_orphans - baseline_orphans
	_check(orphan_delta == 0, "Zero orphan node leaks after full teardown", "baseline=%d final=%d delta=%d" % [baseline_orphans, final_orphans, orphan_delta])

	var summary := {
		"schema": "delta3_multibiome_living_audit_v1",
		"ok": _failures.is_empty(),
		"world_seed": _world_seed,
		"viewport": [_viewport_w, _viewport_h],
		"checks": _checks,
		"failures": _failures,
		"orphan_delta": orphan_delta,
		"exported_count": _manifest_shots.size(),
		"diagnostics": _diagnostics,
		"shots": _manifest_shots,
	}
	if _ephemeral_out_dir.is_empty():
		_write_json(_out_dir.path_join("multibiome_living_export_summary.json"), summary)
	else:
		_rm_dir_recursive(_ephemeral_out_dir)

	if _failures.is_empty():
		print("PASS headless_delta3_multibiome_living_audit checks=%d shots=%d orphan_delta=%d" % [_checks, _manifest_shots.size(), orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_delta3_multibiome_living_audit checks=%d failures=%d shots=%d orphan_delta=%d" % [_checks, _failures.size(), _manifest_shots.size(), orphan_delta])
		quit(1)


func _sample_live_ground(world: Node3D, gen: Node, wx: float, wz: float, fallback_y: float = 40.0) -> Dictionary:
	var h: float = fallback_y
	var biome: String = ""
	var water_y: float = -100.0
	if is_instance_valid(gen) and gen.has_method("sample_world_atlas"):
		var a: Dictionary = gen.call("sample_world_atlas", _world_seed, wx, wz) as Dictionary
		if a.has("height_m"):
			h = float(a["height_m"])
		biome = str(a.get("biome_id", ""))
		if a.has("water_surface_y_m"):
			water_y = float(a["water_surface_y_m"])
	var sky_y: float = maxf(h + 140.0, 720.0)
	var sup: Dictionary = world.call("sample_relief_support_v5", wx, sky_y, wz, sky_y + 160.0, 0.1) as Dictionary
	if bool(sup.get("found", false)):
		h = float(sup.get("y_m", h))
	return {"height_m": h, "biome_id": biome, "water_surface_y_m": water_y}


func _pump_regional_stream_at(world: Node3D, focus_pos: Vector3) -> Dictionary:
	var svc_stream: Variant = world.get("_svc_streaming")
	if svc_stream != null and is_instance_valid(svc_stream):
		if svc_stream.has_method("ensure_wilderness_regions_configured"):
			svc_stream.call("ensure_wilderness_regions_configured")
		var reg_v: Variant = svc_stream.get("_wilderness_regions")
		if reg_v is Node and is_instance_valid(reg_v):
			var reg: Node = reg_v as Node
			reg.call("update_viewer", focus_pos, QUALITY_TIER, 1)
			for _p: int in range(3200):
				var st: Dictionary = reg.call("status") as Dictionary
				var eco: Dictionary = st.get("ecology", {}) as Dictionary
				if int(st.get("pending", 0)) == 0 and int(eco.get("pending_patches", 0)) == 0:
					break
				reg.call("pump", true)
			return reg.call("status") as Dictionary
	return {}


func _set_world_daylight(world: Node3D, baseline_id: String, focus_pos: Vector3, hour_f: float = 11.0) -> void:
	var phase: float = clampf(hour_f / 24.0, 0.0, 1.0)
	world.set("_world_minutes", phase * 1440.0)
	world.set("_v7_style_override_active", false)
	var atmo: Node = world.get_node_or_null("AtmosphereController")
	if atmo != null and atmo.has_method("set_time_of_day"):
		atmo.call("set_time_of_day", phase)
	var wv2: Variant = world.get("_atmosphere_v2")
	if wv2 != null and is_instance_valid(wv2) and wv2.has_method("set_day_phase"):
		wv2.call("set_day_phase", phase)
	world.call("apply_v5_environment_baseline", baseline_id, focus_pos)
	if world.has_method("_sync_v5_aerial_atmosphere"):
		world.call("_sync_v5_aerial_atmosphere", true)


func _locate_basalt_settlement(gen: Node) -> Dictionary:
	# Prefer a real Rust procedural settlement or atlas town sitting on genuine basalt_gorge / copper_uplands volcanic terrain!
	var fallback_site: Dictionary = _find_atlas_site("town_copper_springs")
	var best: Dictionary = {
		"id": "town_copper_springs",
		"x": float(fallback_site.get("x", -8020.0)),
		"z": float(fallback_site.get("z", -3780.0)),
		"biome_id": "terracotta_canyon",
		"source": "atlas_town_copper_springs",
	}
	if ClassDB.class_exists(&"SeedSettlementNode"):
		var sn: Node = ClassDB.instantiate(&"SeedSettlementNode") as Node
		if sn != null:
			var raw: String = str(sn.call("resolve_world_settlements", _world_seed, 1))
			var parsed: Variant = JSON.parse_string(raw)
			if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
				var cands: Array[Dictionary] = []
				for it_v: Variant in ((parsed as Dictionary).get("settlements", []) as Array):
					if not (it_v is Dictionary):
						continue
					var it: Dictionary = it_v as Dictionary
					var bx: float = float(it.get("x", 0.0))
					var bz: float = float(it.get("z", 0.0))
					if Vector2(bx, bz).distance_to(Vector2(0.0, -520.0)) < 1600.0:
						continue
					var bio: String = str(it.get("biome_id", ""))
					if bio != "basalt_gorge" and is_instance_valid(gen) and gen.has_method("sample_world_atlas"):
						var a: Dictionary = gen.call("sample_world_atlas", _world_seed, bx, bz) as Dictionary
						var live_bio: String = str(a.get("biome_id", ""))
						if not live_bio.is_empty():
							bio = live_bio
					if bio == "basalt_gorge":
						cands.append({
							"id": str(it.get("id", "basalt_outpost")),
							"x": bx,
							"z": bz,
							"biome_id": bio,
							"tier": str(it.get("tier", "village")),
							"source": "rust_basalt_settlement",
						})
				if not cands.is_empty():
					var pick_idx: int = posmod(int(floor(_seed_unit("basalt_pick") * 997.0)), cands.size())
					best = cands[pick_idx]
			sn.free()
	return best


func _find_open_sightline_camera(
	world: Node3D,
	gen: Node,
	center_xz: Vector2,
	base_y: float,
	radius_m: float,
	elev_offset_m: float,
	salt: String,
	preferred_az_deg: float = 35.0
) -> Dictionary:
	# Deterministic randomized azimuth with terrain-clearance safety check so camera never clips a ridge!
	var jitter_deg: float = (_seed_unit(salt) - 0.5) * 50.0
	var best_eye := Vector3(center_xz.x + radius_m, base_y + elev_offset_m, center_xz.y + radius_m)
	var best_score: float = -1.0e9
	for attempt: int in range(6):
		var az: float = deg_to_rad(preferred_az_deg + jitter_deg + float(attempt) * 60.0)
		var dir2 := Vector2(cos(az), sin(az))
		var ex: float = center_xz.x + dir2.x * radius_m
		var ez: float = center_xz.y + dir2.y * radius_m
		var g_eye: Dictionary = _sample_live_ground(world, gen, ex, ez, base_y)
		var eye_g_y: float = float(g_eye["height_m"])
		var mid_x: float = lerpf(ex, center_xz.x, 0.5)
		var mid_z: float = lerpf(ez, center_xz.y, 0.5)
		var mid_g_y: float = float(_sample_live_ground(world, gen, mid_x, mid_z, base_y)["height_m"])
		var cand_eye_y: float = maxf(base_y + elev_offset_m, eye_g_y + 10.0)
		var mid_ray_y: float = lerpf(cand_eye_y, base_y + 3.0, 0.5)
		var clearance: float = mid_ray_y - mid_g_y
		var score: float = clearance - absf(eye_g_y - base_y) * 0.25
		if score > best_score:
			best_score = score
			best_eye = Vector3(ex, cand_eye_y, ez)
		if clearance >= 6.0:
			break
	return {"eye": best_eye, "target": Vector3(center_xz.x, base_y + 3.0, center_xz.y)}


func _export_live_world_shot(
	world: Node3D,
	shot_id: String,
	eye: Vector3,
	target: Vector3,
	stream_focus: Vector3,
	fov_deg: float,
	extra_meta: Dictionary = {},
	post_settle_extra: Callable = Callable()
) -> Dictionary:
	var spec := {
		"ok": true,
		"id": shot_id,
		"pos": eye,
		"look_at": target,
		"stream_focus_pos": stream_focus,
		"fov_deg": fov_deg,
		"far_m": 4500.0,
		"expected_tier": QUALITY_TIER,
	}
	var shot_dir: String = _out_dir.path_join(shot_id)
	DirAccess.make_dir_recursive_absolute(shot_dir)
	var reg_state_box: Array[Dictionary] = [{}]
	var after_cb := func() -> Dictionary:
		reg_state_box[0] = _pump_regional_stream_at(world, stream_focus)
		if post_settle_extra.is_valid():
			post_settle_extra.call()
		return {"ok": true}
	var exp_opts := {
		"camera_spec_override": spec,
		"viewport_size": Vector2(_viewport_w, _viewport_h),
		"skip_hud": true,
		"after_camera_settle": after_cb,
		"require_horizon_rings": true,
		"expected_horizon_rings": 3,
		"require_exported_horizon_meshes": true,
	}
	var exp_res: Dictionary = Exporter.export_camera_snapshot(world, shot_id, QUALITY_TIER, _world_seed, shot_dir, exp_opts)
	var reg_st: Dictionary = reg_state_box[0]

	var ok: bool = bool(exp_res.get("ok", false))
	_check(ok, "%s exported cleanly from live SeedWorldMain" % shot_id, str(exp_res.get("error", "")))
	if not ok:
		return exp_res

	var dump: Dictionary = exp_res.get("world_dump", {}) as Dictionary
	var glb_arr: Array = dump.get("hydrated_assets", []) as Array
	var inst_glb_arr: Array = dump.get("instanced_glb_batches", []) as Array
	var arr_meshes: Array = dump.get("array_meshes", []) as Array
	var mm_arr: Array = dump.get("multimeshes", []) as Array
	var water_meshes: int = 0
	for am_v: Variant in arr_meshes:
		if am_v is Dictionary and str((am_v as Dictionary).get("category", "")) == "water":
			water_meshes += 1

	var rec := {
		"id": shot_id,
		"ok": true,
		"source": "live_seed_world_main",
		"eye": [eye.x, eye.y, eye.z],
		"target": [target.x, target.y, target.z],
		"stream_focus": [stream_focus.x, stream_focus.y, stream_focus.z],
		"fov_deg": fov_deg,
		"hydrated_assets": glb_arr.size(),
		"instanced_glb_batches": inst_glb_arr.size(),
		"array_meshes": arr_meshes.size(),
		"multimeshes": mm_arr.size(),
		"water_meshes": water_meshes,
		"regional_status": reg_st,
		"geometry_digest": str(exp_res.get("geometry_digest", "")),
	}
	for k: Variant in extra_meta.keys():
		rec[str(k)] = extra_meta[k]
	_manifest_shots.append(rec)
	print("DELTA3_SHOT_OK %s glbs=%d inst_glbs=%d mm=%d arr=%d water=%d digest=%s" % [
		shot_id,
		glb_arr.size(),
		inst_glb_arr.size(),
		mm_arr.size(),
		arr_meshes.size(),
		water_meshes,
		str(exp_res.get("geometry_digest", "")).substr(0, 12),
	])
	return exp_res


func _run_live_world_shots() -> void:
	var scene: PackedScene = load("res://scenes/seed_world_main.tscn") as PackedScene
	_check(scene != null and ClassDB.class_exists(&"SeedWorldGenNode"), "Live SeedWorldMain and SeedWorldGenNode available")
	if scene == null or not ClassDB.class_exists(&"SeedWorldGenNode"):
		return

	var world: Node3D = scene.instantiate() as Node3D
	world.call("configure_launch", {
		"quality_tier": QUALITY_TIER,
		"world_seed": _world_seed,
		"load_save": false,
		"generator_version": 5,
		"selected_character_id": "race_morningstar_human",
		"visual_style_preset": "B",
	})
	root.add_child(world)
	world.set_process(false)
	world.set_physics_process(false)
	world.get_node("Player").set_physics_process(false)
	world.call("set_camera_perspective_v2", true)
	world.get_node("SeedHud").call("set_clean_hud_hidden", true)
	await process_frame
	await process_frame

	var gen: Node = world.call("get_world_gen_node")

	# -------------------------------------------------------------------------
	# Shot 01: Alpine Snow Peak / Frostgate Wilderness Settlement
	# -------------------------------------------------------------------------
	if _want("01_alpine_snowpeak_frostgate_settlement"):
		# Prefer town_white_horn (elev ~264m, deep above alpine_snowline_m=178m) or town_observatory (178m)
		var alpine_id: String = "town_white_horn" if _seed_unit("alpine_site") < 0.7 else "town_observatory"
		var site1: Dictionary = _find_atlas_site(alpine_id)
		var cx1: float = float(site1.get("x", -3150.0))
		var cz1: float = float(site1.get("z", -10500.0))
		var elev1_hint: float = float(site1.get("elevation_m", 264.0))
		var g1: Dictionary = _sample_live_ground(world, gen, cx1, cz1, elev1_hint)
		var by1: float = float(g1["height_m"])
		var focus1 := Vector3(cx1, by1 + 4.0, cz1)
		_set_world_daylight(world, "noon_clear", focus1, 10.8)
		var cam1: Dictionary = _find_open_sightline_camera(world, gen, Vector2(cx1, cz1), by1, 56.0, 26.0, "cam_alpine", 42.0)
		var exp1: Dictionary = await _export_live_world_shot(
			world,
			"01_alpine_snowpeak_frostgate_settlement",
			cam1["eye"] as Vector3,
			cam1["target"] as Vector3,
			focus1,
			60.0,
			{"town_id": alpine_id, "sampled_biome": g1["biome_id"], "ground_y_m": by1}
		)
		var d1: Dictionary = exp1.get("world_dump", {}) as Dictionary
		_check((d1.get("hydrated_assets", []) as Array).size() >= 10, "Alpine settlement renders >= 10 hydrated assets", "got=%d" % (d1.get("hydrated_assets", []) as Array).size())

	# -------------------------------------------------------------------------
	# Shot 02: Volcanic Basalt / Ash Badlands Settlement & Terrain
	# -------------------------------------------------------------------------
	if _want("02_volcanic_basalt_badlands_outpost"):
		var b_site: Dictionary = _locate_basalt_settlement(gen)
		var cx2: float = float(b_site.get("x", -8020.0))
		var cz2: float = float(b_site.get("z", -3780.0))
		var g2: Dictionary = _sample_live_ground(world, gen, cx2, cz2, 145.0)
		var by2: float = float(g2["height_m"])
		var focus2 := Vector3(cx2, by2 + 4.0, cz2)
		# Use clear warm daylight (or crisp overcast) so basalt/obsidian ground & slag outpost read cleanly without dark mud
		_set_world_daylight(world, "noon_clear", focus2, 15.2)
		var cam2: Dictionary = _find_open_sightline_camera(world, gen, Vector2(cx2, cz2), by2, 54.0, 24.0, "cam_volcanic", 130.0)
		var exp2: Dictionary = await _export_live_world_shot(
			world,
			"02_volcanic_basalt_badlands_outpost",
			cam2["eye"] as Vector3,
			cam2["target"] as Vector3,
			focus2,
			60.0,
			{"site_id": b_site.get("id", ""), "site_source": b_site.get("source", ""), "sampled_biome": g2["biome_id"], "ground_y_m": by2}
		)
		var d2: Dictionary = exp2.get("world_dump", {}) as Dictionary
		_check((d2.get("hydrated_assets", []) as Array).size() >= 5, "Volcanic basalt outpost renders >= 5 hydrated assets", "got=%d" % (d2.get("hydrated_assets", []) as Array).size())

	# -------------------------------------------------------------------------
	# Shot 03: Mistfen Marsh / Wetland Stilt Village & Stepped Water
	# -------------------------------------------------------------------------
	if _want("03_mistfen_marsh_wetland_village"):
		var site3: Dictionary = _find_atlas_site("town_mistfen")
		var cx3: float = float(site3.get("x", 1580.0))
		var cz3: float = float(site3.get("z", -515.0))
		var g3: Dictionary = _sample_live_ground(world, gen, cx3, cz3, 14.0)
		var by3: float = float(g3["height_m"])
		var focus3 := Vector3(cx3, by3 + 4.0, cz3)
		_set_world_daylight(world, "noon_clear", focus3, 9.5)
		var cam3: Dictionary = _find_open_sightline_camera(world, gen, Vector2(cx3, cz3), by3, 52.0, 22.0, "cam_mistfen", 215.0)
		var exp3: Dictionary = await _export_live_world_shot(
			world,
			"03_mistfen_marsh_wetland_village",
			cam3["eye"] as Vector3,
			cam3["target"] as Vector3,
			focus3,
			60.0,
			{"town_id": "town_mistfen", "sampled_biome": g3["biome_id"], "ground_y_m": by3, "water_surface_y_m": g3["water_surface_y_m"]}
		)
		var d3: Dictionary = exp3.get("world_dump", {}) as Dictionary
		_check((d3.get("hydrated_assets", []) as Array).size() >= 10, "Mistfen marsh village renders >= 10 hydrated assets", "got=%d" % (d3.get("hydrated_assets", []) as Array).size())

	# -------------------------------------------------------------------------
	# Shot 04: Desert / Amber Canyon Caravan Oasis Settlement
	# -------------------------------------------------------------------------
	if _want("04_amber_canyon_caravan_oasis"):
		var site4: Dictionary = _find_atlas_site("town_silver_claim")
		var cx4: float = float(site4.get("x", -3030.0))
		var cz4: float = float(site4.get("z", -1060.0))
		var g4: Dictionary = _sample_live_ground(world, gen, cx4, cz4, 76.0)
		var by4: float = float(g4["height_m"])
		var focus4 := Vector3(cx4, by4 + 4.0, cz4)
		_set_world_daylight(world, "noon_clear", focus4, 14.5)
		var cam4: Dictionary = _find_open_sightline_camera(world, gen, Vector2(cx4, cz4), by4, 56.0, 25.0, "cam_canyon", -45.0)
		var exp4: Dictionary = await _export_live_world_shot(
			world,
			"04_amber_canyon_caravan_oasis",
			cam4["eye"] as Vector3,
			cam4["target"] as Vector3,
			focus4,
			60.0,
			{"town_id": "town_silver_claim", "sampled_biome": g4["biome_id"], "ground_y_m": by4}
		)
		var d4: Dictionary = exp4.get("world_dump", {}) as Dictionary
		_check((d4.get("hydrated_assets", []) as Array).size() >= 10, "Amber canyon caravan town renders >= 10 hydrated assets", "got=%d" % (d4.get("hydrated_assets", []) as Array).size())

	# -------------------------------------------------------------------------
	# Shot 05: Live Wildlife Ecology Herd & Predator Scene
	# -------------------------------------------------------------------------
	if _want("05_live_wildlife_herd_and_predator"):
		await _run_wildlife_ecology_shot(world, gen)

	world.call("cleanup")
	world.free()
	await process_frame


func _run_wildlife_ecology_shot(world: Node3D, gen: Node) -> void:
	# Scan a small deterministic grid in highland_steppe / meadow ecotone to pick a gently sloped scenic clearing
	# (avoiding steep cliff drops in foreground) so live wildlife herds + predators read cleanly at eye level!
	var base_cx: float = -2460.0 + (_seed_unit("wildlife_x") - 0.5) * 140.0
	var base_cz: float = -2440.0 + (_seed_unit("wildlife_z") - 0.5) * 140.0
	var cx5: float = base_cx
	var cz5: float = base_cz
	var best_flat_score: float = 1.0e9
	for gx: int in range(-2, 3):
		for gz: int in range(-2, 3):
			var tx: float = base_cx + float(gx) * 32.0
			var tz: float = base_cz + float(gz) * 32.0
			var hc: float = float(_sample_live_ground(world, gen, tx, tz, 96.0)["height_m"])
			var h_n: float = float(_sample_live_ground(world, gen, tx, tz - 14.0, hc)["height_m"])
			var h_s: float = float(_sample_live_ground(world, gen, tx, tz + 14.0, hc)["height_m"])
			var h_e: float = float(_sample_live_ground(world, gen, tx + 14.0, tz, hc)["height_m"])
			var h_w: float = float(_sample_live_ground(world, gen, tx - 14.0, tz, hc)["height_m"])
			var relief: float = maxf(maxf(absf(h_n - hc), absf(h_s - hc)), maxf(absf(h_e - hc), absf(h_w - hc)))
			if relief < best_flat_score:
				best_flat_score = relief
				cx5 = tx
				cz5 = tz
	var g5: Dictionary = _sample_live_ground(world, gen, cx5, cz5, 96.0)
	var by5: float = float(g5["height_m"])
	var anchor5 := Vector3(cx5, by5, cz5)

	_set_world_daylight(world, "noon_clear", anchor5 + Vector3(0.0, 4.0, 0.0), 10.2)

	var eco_stage := Node3D.new()
	eco_stage.name = "Delta3LiveWildlifeStage"
	world.add_child(eco_stage)

	var hydrator: RefCounted = AssetHydratorScript.new()
	hydrator.call("set_lru_capacity", 256)

	var eco: Node3D = EcologyRuntimeScript.new() as Node3D
	eco.name = "Delta3WildlifeEcologyRuntime"
	eco_stage.add_child(eco)

	var specs: Array[Dictionary] = [
		{"id": "herd_elk_01", "entry_id": "c2_fauna_tundra_antler_elk", "family_id": "deer", "clade": "herbivore", "archetype": "quadruped", "disposition": "skittish", "pack_group": "steppe_elk_herd", "dx": -3.2, "dz": -0.8, "rot_y_deg": 32.0, "initial_primitive": "walk"},
		{"id": "herd_elk_02", "entry_id": "c2_fauna_tundra_antler_elk", "family_id": "deer", "clade": "herbivore", "archetype": "quadruped", "disposition": "skittish", "pack_group": "steppe_elk_herd", "dx": -0.6, "dz": 1.2, "rot_y_deg": 65.0, "initial_primitive": "graze"},
		{"id": "herd_deer_03", "entry_id": "c2_fauna_forest_sika_deer", "family_id": "deer", "clade": "herbivore", "archetype": "quadruped", "disposition": "skittish", "pack_group": "steppe_elk_herd", "dx": -5.4, "dz": 2.0, "rot_y_deg": 48.0, "initial_primitive": "graze"},
		{"id": "herd_mustang_04", "entry_id": "c3_sk_fauna_steppe_wild_mustang", "family_id": "horse", "clade": "herbivore", "archetype": "quadruped", "disposition": "skittish", "pack_group": "steppe_mustang_herd", "dx": 1.8, "dz": -2.2, "rot_y_deg": -35.0, "initial_primitive": "walk"},
		{"id": "herd_sheep_05", "entry_id": "c10_amb_alpine_bighorn_sheep", "family_id": "sheep", "clade": "herbivore", "archetype": "quadruped", "disposition": "skittish", "pack_group": "steppe_sheep_herd", "dx": -2.4, "dz": 3.4, "rot_y_deg": 78.0, "initial_primitive": "graze"},
		{"id": "pred_wolf_01", "entry_id": "cfam_wolf_grey_pack", "family_id": "wolf", "clade": "pack_hostile", "archetype": "quadruped", "disposition": "hostile", "pack_group": "wolf_hunt_pack", "dx": 5.6, "dz": 1.6, "rot_y_deg": -100.0, "initial_primitive": "stalk"},
		{"id": "pred_wolf_02", "entry_id": "cfam_wolf_grey_pack", "family_id": "wolf", "clade": "pack_hostile", "archetype": "quadruped", "disposition": "hostile", "pack_group": "wolf_hunt_pack", "dx": 7.0, "dz": -0.8, "rot_y_deg": -118.0, "initial_primitive": "walk"},
		{"id": "pred_hound_03", "entry_id": "c11_mhb_mon_obsidian_bonecrush_hound", "family_id": "wolf", "clade": "pack_hostile", "archetype": "quadruped", "disposition": "hostile", "pack_group": "wolf_hunt_pack", "dx": 4.8, "dz": -3.6, "rot_y_deg": -135.0, "initial_primitive": "stalk"},
	]

	var spawn_state := {"herd": 0, "pred": 0, "ids": []}
	var spawn_after_settle := func() -> void:
		var settled_g: Dictionary = _sample_live_ground(world, gen, cx5, cz5, by5)
		var base_h: float = float(settled_g["height_m"])
		var ground_cb := func(wx: float, wz: float) -> float:
			return float(_sample_live_ground(world, gen, wx, wz, base_h)["height_m"])
		if eco.has_method("set_ground_height_sampler"):
			eco.call("set_ground_height_sampler", ground_cb)
		elif eco.has_method("set_ground_sampler"):
			eco.call("set_ground_sampler", ground_cb)
		for sp: Dictionary in specs:
			var wx: float = cx5 + float(sp["dx"])
			var wz: float = cz5 + float(sp["dz"])
			var gy: float = float(_sample_live_ground(world, gen, wx, wz, base_h)["height_m"])
			var cspec: Dictionary = sp.duplicate(true)
			cspec["pos"] = Vector3(wx, gy, wz)
			cspec["preserve_exact_pos"] = true
			cspec["roam_radius"] = 14.0
			cspec["move_speed"] = 2.4
			var rec: Dictionary = eco.call("register_creature_from_spec", hydrator, cspec) as Dictionary
			if not rec.is_empty() and str(rec.get("hydrated_from", "fallback")) != "fallback":
				(spawn_state["ids"] as Array).append(str(rec.get("id", "")))
				if str(sp["clade"]) == "herbivore":
					spawn_state["herd"] = int(spawn_state["herd"]) + 1
				else:
					spawn_state["pred"] = int(spawn_state["pred"]) + 1
				var hp_lbl: Variant = rec.get("hp_label", null)
				if hp_lbl is Node3D and is_instance_valid(hp_lbl):
					(hp_lbl as Node3D).visible = false
		for _step_i: int in range(24):
			for rec_v: Variant in eco.call("get_creatures"):
				if not (rec_v is Dictionary):
					continue
				var rec: Dictionary = rec_v as Dictionary
				var anim: Variant = rec.get("animator", null)
				if anim != null and is_instance_valid(anim) and anim.has_method("step_visuals"):
					anim.call("step_visuals", 1.0 / 30.0)

	# Probe deterministic azimuths and elevations around the clearing so near-field (2m..8m)
	# 1m voxel terrain steps never jut into the lower foreground directly ahead of the lens.
	var wildlife_tgt_center := Vector3(cx5 + WILDLIFE_TGT_DX_M, by5 + WILDLIFE_TGT_DY_M, cz5 + WILDLIFE_TGT_DZ_M)
	var eye5 := Vector3(cx5 + 0.6, by5 + WILDLIFE_CAM_MIN_ELEV_ABOVE_ANCHOR_M, cz5 + WILDLIFE_CAM_RADIUS_M)
	var tgt5 := wildlife_tgt_center
	var best_cam_score: float = -1.0e9
	var best_az_deg: float = WILDLIFE_CAM_BASE_AZ_DEG
	var best_near_step: float = 0.0
	var best_low_clearance: float = 0.0
	var found_clean_cam: bool = false
	for az_off_deg: float in WILDLIFE_CAM_AZ_OFFSETS_DEG:
		var cand_az_deg: float = WILDLIFE_CAM_BASE_AZ_DEG + az_off_deg
		var cand_az_rad: float = deg_to_rad(cand_az_deg)
		var out_dir2 := Vector2(cos(cand_az_rad), sin(cand_az_rad))
		var ex: float = wildlife_tgt_center.x + out_dir2.x * WILDLIFE_CAM_RADIUS_M
		var ez: float = wildlife_tgt_center.z + out_dir2.y * WILDLIFE_CAM_RADIUS_M
		var cam_eye_g: float = float(_sample_live_ground(world, gen, ex, ez, by5)["height_m"])
		var fwd2 := -out_dir2
		var right2 := Vector2(-fwd2.y, fwd2.x)
		var near_max_step: float = 0.0
		var near_max_rise: float = 0.0
		var sampled_ground: Array[Dictionary] = []
		for lat_sign: float in WILDLIFE_CAM_LATERAL_LANES:
			var prev_h: float = cam_eye_g
			for d_m: float in WILDLIFE_CAM_SAMPLE_DISTANCES_M:
				var sx: float = ex + fwd2.x * d_m + right2.x * (lat_sign * d_m * WILDLIFE_CAM_LATERAL_SPREAD)
				var sz: float = ez + fwd2.y * d_m + right2.y * (lat_sign * d_m * WILDLIFE_CAM_LATERAL_SPREAD)
				var sh: float = float(_sample_live_ground(world, gen, sx, sz, by5)["height_m"])
				near_max_step = maxf(near_max_step, absf(sh - prev_h))
				near_max_rise = maxf(near_max_rise, sh - minf(cam_eye_g, by5))
				prev_h = sh
				sampled_ground.append({"d": d_m, "h": sh})
		var base_eye_y: float = maxf(cam_eye_g + WILDLIFE_CAM_MIN_EYE_CLEARANCE_M, by5 + WILDLIFE_CAM_MIN_ELEV_ABOVE_ANCHOR_M)
		var side_axis_penalty_deg: float = minf(absf(az_off_deg), absf(absf(az_off_deg) - 180.0))
		for elev_boost: float in WILDLIFE_CAM_ELEV_BOOSTS_M:
			var cand_eye_y: float = base_eye_y + elev_boost
			var min_ray_clear: float = 1.0e9
			var min_low_clear: float = 1.0e9
			for sg: Dictionary in sampled_ground:
				var d_m: float = float(sg["d"])
				var sh: float = float(sg["h"])
				var t_ray: float = clampf(d_m / WILDLIFE_CAM_RADIUS_M, 0.0, 1.0)
				var ray_y: float = lerpf(cand_eye_y, tgt5.y, t_ray)
				var low_ray_y: float = ray_y - d_m * WILDLIFE_CAM_LOWER_RAY_SLOPE
				min_ray_clear = minf(min_ray_clear, ray_y - sh)
				min_low_clear = minf(min_low_clear, low_ray_y - sh)
			var score: float = min_low_clear * 1.5 + min_ray_clear
			if near_max_step >= WILDLIFE_CAM_NEAR_STEP_MAX_M:
				score -= 25.0 + (near_max_step - WILDLIFE_CAM_NEAR_STEP_MAX_M) * 12.0
			if near_max_rise >= WILDLIFE_CAM_NEAR_STEP_MAX_M:
				score -= 18.0 + (near_max_rise - WILDLIFE_CAM_NEAR_STEP_MAX_M) * 10.0
			score -= absf(cam_eye_g - by5) * 2.5
			score -= elev_boost * 1.1
			score -= side_axis_penalty_deg * 0.015
			if score > best_cam_score:
				best_cam_score = score
				eye5 = Vector3(ex, cand_eye_y, ez)
				best_az_deg = cand_az_deg
				best_near_step = near_max_step
				best_low_clearance = min_low_clear
			if (
				elev_boost == 0.0
				and near_max_step < WILDLIFE_CAM_NEAR_STEP_MAX_M
				and near_max_rise < WILDLIFE_CAM_NEAR_STEP_MAX_M
				and min_low_clear >= WILDLIFE_CAM_ACCEPT_LOW_CLEARANCE_M
			):
				found_clean_cam = true
				break
		if found_clean_cam:
			break

	var exp5: Dictionary = await _export_live_world_shot(
		world,
		"05_live_wildlife_herd_and_predator",
		eye5,
		tgt5,
		anchor5 + Vector3(0.0, 2.0, 0.0),
		56.0,
		{
			"sampled_biome": g5["biome_id"],
			"herd_spawned": spawn_state["herd"],
			"predators_spawned": spawn_state["pred"],
			"spawned_ids": spawn_state["ids"],
			"wildlife_cam_az_deg": best_az_deg,
			"wildlife_near_max_step_m": best_near_step,
			"wildlife_min_low_clearance_m": best_low_clearance,
		},
		spawn_after_settle
	)
	_check(int(spawn_state["herd"]) >= 4, "Live wildlife scene hydrated >= 4 grazing herbivores", "got=%d" % int(spawn_state["herd"]))
	_check(int(spawn_state["pred"]) >= 2, "Live wildlife scene hydrated >= 2 predators", "got=%d" % int(spawn_state["pred"]))

	# Strictly verify that >= 6 live hydrated wildlife creatures are exported IN CAMERA FRUSTUM!
	var d5: Dictionary = exp5.get("world_dump", {}) as Dictionary
	var visible_creatures: Array[String] = []
	for ha_v: Variant in (d5.get("hydrated_assets", []) as Array):
		if not (ha_v is Dictionary):
			continue
		var ha: Dictionary = ha_v as Dictionary
		var np: String = str(ha.get("node_path", ""))
		if np.contains("Delta3WildlifeEcologyRuntime"):
			visible_creatures.append("%s(%s)" % [str(ha.get("asset_id", "")), np.get_file()])
	_diagnostics["shot05_visible_wildlife_in_frustum"] = visible_creatures
	_check(visible_creatures.size() >= 6, "Shot 05 verifies >= 6 live hydrated wildlife creatures visible in camera frustum", "got=%d list=%s" % [visible_creatures.size(), str(visible_creatures)])

	# Clean teardown of wildlife stage
	eco.clear_actors()
	hydrator.call("clear_cache")
	world.remove_child(eco_stage)
	eco_stage.free()
	await process_frame


func _run_living_town_v7_npc_shot() -> void:
	var mp: Dictionary = MasterplanLoader.load_masterplan(MasterplanLoader.DEFAULT_GREYHARBOR_REL_PATH)
	_check(not mp.is_empty(), "Loaded Greyharbor masterplan for Shot 06")
	if mp.is_empty():
		return

	var hyd := MasterplanHydratorScript.new()
	var res: Dictionary = hyd.hydrate_masterplan(mp, {
		"with_collision": false,
		"with_lighting": true,
		"with_fixture_lights": true,
		"with_horizon": true,
		"with_atmosphere_v2": true,
		"weather_condition": "noon_clear",
		"day_phase": 0.58,
		"quality_tier": QUALITY_TIER,
	})
	var scene_root: Node3D = res.get("root", null) as Node3D
	_check(bool(res.get("ok", false)) and scene_root != null, "Hydrated Greyharbor masterplan cleanly", str(res.get("errors", [])))
	if scene_root == null:
		hyd.cleanup()
		return
	root.add_child(scene_root)
	await process_frame

	# Anchor live NpcPopulationRuntime directly onto Greyharbor Commercial Street corridor (y = 12.0m, 16.4m wide!)
	# Road centerline runs along z = -376.0 from x = -116 to +192 with continuous double-sided streetwalls & streetlamps.
	var street_x: float = -34.0 + (_seed_unit("street_x") - 0.5) * 40.0
	var cam_x: float = street_x + 1.5
	var street_focus := Vector3(cam_x + 14.0, 12.0, -376.0)
	var eye6 := Vector3(cam_x, STREET_CAM_EYE_Y_M, STREET_CAM_EYE_Z_M)
	var tgt6 := Vector3(cam_x + STREET_CAM_TGT_DX_M, STREET_CAM_TGT_Y_M, STREET_CAM_TGT_Z_M)
	var cam_fwd6_raw: Vector3 = tgt6 - eye6
	var cam_fwd6: Vector3 = cam_fwd6_raw.normalized() if cam_fwd6_raw.length_squared() > STREET_DIR_EPS_SQ else Vector3.RIGHT

	# Disable existing masterplan cameras and mount our street audit camera BEFORE classify/step
	# so both viewport detection and explicit set_camera_view target the live street corridor.
	var prev_cams: Array[Camera3D] = []
	for ec_v: Node in scene_root.find_children("*", "Camera3D", true, false):
		var ec: Camera3D = ec_v as Camera3D
		if ec != null and ec.current:
			prev_cams.append(ec)
			ec.current = false
	var cam := Camera3D.new()
	cam.name = "Delta3StreetNpcCamera"
	cam.fov = STREET_CAM_FOV_DEG
	cam.near = STREET_CAM_NEAR_M
	cam.far = STREET_CAM_FAR_M
	scene_root.add_child(cam)
	cam.global_position = eye6
	cam.look_at(tgt6, Vector3.UP)
	cam.current = true

	var pop: Node3D = NpcPopulationScript.new() as Node3D
	pop.name = "Delta3LivingStreetNpcPop"
	scene_root.add_child(pop)
	# Spread the 7 cultural districts realistically across Greyharbor (matching Registry.DISTRICT_ANCHORS scale)
	# so the Commercial Street gets an authentic local crowd of live V7 Option-3 AvatarRigs without cramming
	# all 1,000 capital residents onto a single 20m crosswalk!
	var anchors := {
		"freeport": street_focus,
		"steppe_nomad": street_focus + Vector3(-240.0, 0.0, 110.0),
		"morningstar": street_focus + Vector3(180.0, 0.0, -160.0),
		"copperanvil": street_focus + Vector3(240.0, 0.0, 130.0),
		"emerald_bough": street_focus + Vector3(-190.0, 0.0, -210.0),
		"ironthorn": street_focus + Vector3(310.0, 0.0, -50.0),
		"mistfen": street_focus + Vector3(-310.0, 0.0, -70.0),
	}
	var pop_ok: bool = bool(pop.call("setup", _world_seed, 1000, {
		"settlement_archetype": "capital",
		"quality": "Ultra",
		"world_hours": 12.0,
		"hours_per_second": 0.0,
		"district_anchors": anchors,
	}))
	_check(pop_ok, "NpcPopulationRuntime initialized 1,000 capital residents")

	# Explicitly bind camera view, then classify & step crowd at noon right at street_focus so foreground pedestrians are full V7 Option-3 AvatarRigs!
	pop.call("set_camera_view", eye6, cam_fwd6, STREET_CAM_FOV_DEG)
	pop.call("classify", street_focus)
	for _f: int in range(18):
		pop.call("step", 1.0 / 30.0, street_focus)
	await process_frame

	var v7_sum: Dictionary = pop.call("get_v7_crowd_summary") as Dictionary
	var live_rigs: int = int(v7_sum.get("live_rigs", 0))
	var live_v7_heads: int = int(v7_sum.get("live_v7_option3_heads", 0))
	_check(bool(v7_sum.get("canonical_v7", false)) and not bool(v7_sum.get("legacy_fallback_active", true)), "Shot 06 NPC crowd strictly canonical V7 with 0 legacy fallbacks", str(v7_sum))
	_check(live_rigs >= 8 and live_v7_heads == live_rigs, "Shot 06 spawned >= 8 live V7 Option-3 humanoid rigs", "live=%d v7_heads=%d" % [live_rigs, live_v7_heads])

	# Arrange ALL active live V7 Option-3 humanoid rigs cleanly along the open walkable 12m-wide cobblestone street
	# (z in [-379.4, -372.6], y = 12.0) with >= 1.8m spacing so ZERO NPCs clip into buildings, stairs, or overlap each other!
	var rig_pool: Node = pop.call("get_rig_pool")
	var live_ids: Array = rig_pool.call("live_ids") as Array if rig_pool != null else []
	live_ids.sort()

	var placed_npcs: Array[Dictionary] = []
	var lane_slots: Array[Dictionary] = [
		{"dx": 6.5, "dz": -2.2, "yaw": 0.35, "act": "walk"},
		{"dx": 8.0, "dz": 2.0, "yaw": 2.80, "act": "walk"},
		{"dx": 10.5, "dz": -0.7, "yaw": -0.80, "act": "talk_gesture"},
		{"dx": 12.0, "dz": -1.4, "yaw": 2.25, "act": "talk_gesture"},
		{"dx": 13.8, "dz": 2.8, "yaw": 0.12, "act": "walk"},
		{"dx": 15.6, "dz": -3.0, "yaw": 3.00, "act": "walk"},
		{"dx": 17.5, "dz": 0.6, "yaw": -1.10, "act": "idle"},
		{"dx": 19.2, "dz": -1.8, "yaw": 0.45, "act": "walk"},
		{"dx": 21.6, "dz": 2.3, "yaw": 2.75, "act": "walk"},
		{"dx": 23.4, "dz": -2.6, "yaw": -0.25, "act": "walk"},
		{"dx": 25.8, "dz": 1.0, "yaw": 1.55, "act": "talk_gesture"},
		{"dx": 27.2, "dz": 0.3, "yaw": -1.55, "act": "talk_gesture"},
		{"dx": 29.8, "dz": -2.1, "yaw": 0.18, "act": "walk"},
		{"dx": 31.6, "dz": 2.4, "yaw": 3.05, "act": "walk"},
		{"dx": 34.5, "dz": -0.8, "yaw": 0.05, "act": "walk"},
		{"dx": 37.0, "dz": 1.6, "yaw": 2.95, "act": "walk"},
		{"dx": 40.0, "dz": -2.2, "yaw": -0.15, "act": "walk"},
		{"dx": 43.0, "dz": 0.9, "yaw": 3.00, "act": "walk"},
	]

	var tilted_npcs: Array[String] = []
	var slot_i: int = 0
	for lid_v: Variant in live_ids:
		var lid: String = str(lid_v)
		var h: Dictionary = pop.call("get_rig_handle", lid) as Dictionary
		var hr: Node3D = h.get("root", null) as Node3D
		if hr == null or not is_instance_valid(hr):
			continue
		var rig_n: AvatarRig = h.get("rig", null) as AvatarRig
		if rig_n != null and is_instance_valid(rig_n):
			rig_n.rotation = Vector3.ZERO
			if rig_n.has_method("reset_blend_state"):
				rig_n.reset_blend_state()
		var act_use: String = "walk"
		if slot_i < lane_slots.size():
			var sl: Dictionary = lane_slots[slot_i]
			var px: float = cam_x + float(sl["dx"])
			var pz: float = -376.0 + float(sl["dz"])
			act_use = str(sl["act"])
			hr.global_position = Vector3(px, 12.0, pz)
			hr.rotation = Vector3(0.0, float(sl["yaw"]), 0.0)
			rig_pool.call("step", lid, 0.28 + float(slot_i) * 0.07, act_use, Vector3.ZERO, "", 0.0, "", 0.0)
			var res_d: Dictionary = h.get("resident", {}) as Dictionary
			placed_npcs.append({
				"id": lid,
				"race": str(res_d.get("race_id", "")),
				"pos": [px, 12.0, pz],
				"action": act_use,
			})
		else:
			# Place any extra pooled rigs further down the open avenue and step with upright poses
			# so ZERO residual bow_courtesy/dodge/cower_rain/lean_wall poses survive pop.step().
			var extra_idx: int = slot_i - lane_slots.size()
			act_use = "walk" if (extra_idx % 3 != 0) else "idle"
			hr.global_position = Vector3(cam_x + 46.0 + float(extra_idx) * 3.0, 12.0, -376.0 + (-2.0 if (extra_idx % 2 == 0) else 2.0))
			hr.rotation = Vector3(0.0, 0.0 if (extra_idx % 2 == 0) else PI, 0.0)
			rig_pool.call("step", lid, 0.30 + float(extra_idx) * 0.09, act_use, Vector3.ZERO, "", 0.0, "", 0.0)
		if rig_n != null and is_instance_valid(rig_n) and rig_n.skeleton != null:
			for bn_chk: String in ["pelvis", "spine", "chest"]:
				var b_up: Vector3 = rig_n.get_bone_world_pose(bn_chk).basis.y.normalized()
				if b_up.dot(Vector3.UP) < 0.90:
					tilted_npcs.append("%s:%s:%s:%.2f" % [lid, act_use, bn_chk, b_up.dot(Vector3.UP)])
		slot_i += 1
	_check(tilted_npcs.is_empty(), "Shot 06 all placed V7 NPCs remain upright (up.y >= 0.90)", str(tilted_npcs))

	# Allow Skeleton3D + BoneAttachment3D global transforms to update cleanly before snapshot dump
	await process_frame
	await process_frame

	# Street audit camera is already mounted at eye6 looking toward tgt6.
	var hz: Node = scene_root.get_node_or_null("MasterplanHorizon")
	if hz != null and hz.has_method("rebuild_relief_rings_atomic"):
		hz.call("rebuild_relief_rings_atomic", eye6)

	var shot_dir: String = _out_dir.path_join("06_living_town_street_v7_npcs")
	DirAccess.make_dir_recursive_absolute(shot_dir)
	var exp_res: Dictionary = Exporter.export_world_dump(scene_root, {
		"camera_id": "06_living_town_street_v7_npcs",
		"camera_node": cam,
		"quality_tier": QUALITY_TIER,
		"world_seed": _world_seed,
		"out_dir": shot_dir,
		"viewport_size": Vector2(_viewport_w, _viewport_h),
		"cam_pos": eye6,
		"look_at_pos": tgt6,
		"stream_focus_pos": eye6,
		"fov_deg": STREET_CAM_FOV_DEG,
		"far_m": STREET_CAM_FAR_M,
		"skip_hud": true,
		"enable_frustum_culling": true,
	})
	cam.current = false
	scene_root.remove_child(cam)
	cam.free()
	for ec: Camera3D in prev_cams:
		if is_instance_valid(ec):
			ec.current = true

	var ok6: bool = bool(exp_res.get("ok", false))
	_check(ok6, "Shot 06 exported cleanly from Greyharbor + live NpcPopulationRuntime", str(exp_res.get("error", "")))

	var d6: Dictionary = exp_res.get("world_dump", {}) as Dictionary
	var visible_npc_ids: Dictionary = {}
	var npc_mesh_count: int = 0
	for am_v: Variant in (d6.get("array_meshes", []) as Array):
		if not (am_v is Dictionary):
			continue
		var np: String = str((am_v as Dictionary).get("node_path", ""))
		if np.contains("NpcPop_"):
			npc_mesh_count += 1
			var idx_p: int = np.find("NpcPop_")
			var tail: String = np.substr(idx_p)
			var slash: int = tail.find("/")
			var npc_node_name: String = tail if slash < 0 else tail.substr(0, slash)
			visible_npc_ids[npc_node_name] = true

	_diagnostics["shot06_visible_v7_npcs_in_frustum"] = visible_npc_ids.keys()
	_diagnostics["shot06_v7_npc_mesh_parts"] = npc_mesh_count
	_check(visible_npc_ids.size() >= 6, "Shot 06 verifies >= 6 distinct live V7 humanoid NPCs exported in camera frustum", "got=%d meshes=%d" % [visible_npc_ids.size(), npc_mesh_count])

	if ok6:
		_manifest_shots.append({
			"id": "06_living_town_street_v7_npcs",
			"ok": true,
			"source": "greyharbor_masterplan_plus_live_npc_population",
			"eye": [eye6.x, eye6.y, eye6.z],
			"target": [tgt6.x, tgt6.y, tgt6.z],
			"fov_deg": 58.0,
			"hydrated_assets": (d6.get("hydrated_assets", []) as Array).size(),
			"array_meshes": (d6.get("array_meshes", []) as Array).size(),
			"multimeshes": (d6.get("multimeshes", []) as Array).size(),
			"visible_v7_npcs": visible_npc_ids.size(),
			"visible_v7_npc_meshes": npc_mesh_count,
			"placed_npcs": placed_npcs,
			"v7_crowd_summary": v7_sum,
			"geometry_digest": str(exp_res.get("geometry_digest", "")),
		})
		print("DELTA3_SHOT_OK 06_living_town_street_v7_npcs v7_npcs=%d npc_meshes=%d glbs=%d arr=%d" % [
			visible_npc_ids.size(),
			npc_mesh_count,
			(d6.get("hydrated_assets", []) as Array).size(),
			(d6.get("array_meshes", []) as Array).size(),
		])

	# Clean teardown of NpcPopulationRuntime + MasterplanHydrator
	pop.call("clear_camera_view")
	pop.call("teardown")
	scene_root.remove_child(pop)
	pop.free()
	hyd.cleanup()
	await process_frame
