extends SceneTree

## Headless Acceptance Test for WP-060-F:
## Near-Field Adaptive LOD0/LOD1/LOD2/CrownProxy Habitat Renderer
## (`SeedHabitatRenderer` + `SeedMicroLandscapeRuntime` camera projection forwarding).
##
## Verifies:
## 1. `select_species_lod(projected_px, distance_m, tier, layer, prev_lod)`:
##    - <= 12 m guaranteed LOD0 on High/Ultra, LOD0/1 on Medium; <= 18 m strictly LOD0/1
##      across hero trees, saplings, shrubs, and boulders (ban forcing LOD2 up close).
##    - Smooth +/-3 m hysteresis deadbands across LOD0<->LOD1, LOD1<->LOD2, LOD2<->CrownProxy.
##    - Screen-projected pixel responsiveness via real camera FOV & viewport height.
## 2. Cached real catalog LOD0/LOD1/LOD2 sub-meshes (`_species_lod_mesh_cache`) without
##    texture duplication or RID leaks, with matched scale bounds (<= 5% AABB ratio delta
##    across LOD0/LOD1/LOD2/CrownProxy).
## 3. Live MultiMesh scene-tree audit across H1 -> H2 -> H3 -> Market -> Bluff focuses:
##    - Within 12 m on High/Ultra, 100% of hero trees & boulders render at LOD0 or LOD1
##      (0 forced LOD2 or CrownProxy inside 12 m).
##    - Dynamic promotion & demotion when moving H1 -> H2 -> H3 with 0 scale jumps
##      (<= 5% live world AABB ratio delta per tracked instance_id).
##    - Distant hillside canopies (> 110-140 m) step down to LOD2 / CrownProxy keeping
##      total visible foliage triangles <= 250,000 across all focuses and quality tiers.
##    - 0 authoritative instance_id drift, 0 position drift, 0 trunk collider drift.
##    - Exact per-LOD counts in `get_active_stats()` match live MultiMesh `habitat_lod` nodes.
## 4. Clean teardown with strictly 0 orphan node leaks.
##
## Run strictly headless (macOS zero-window redline):
##   godot --headless --path godot --script res://tests/headless_v06_habitat_lod.gd

const RELIEF_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const CATALOG_MANIFEST_PATH: String = "res://assets/catalog/catalog_manifest.json"
const HYDRATOR_SCRIPT: Script = preload("res://scripts/seed_asset_hydrator.gd")
const MICRO_RUNTIME_SCRIPT: Script = preload("res://scripts/seed_micro_landscape_runtime.gd")

const TEST_SEED: int = 20261221
const TILE_SIZE_M: float = 32.0
const TRIANGLE_BUDGET: int = 250000
const MAX_AABB_RATIO_DELTA: float = 0.05

const LAYER_CANOPY_TREE: int = 0
const LAYER_SAPLING: int = 1
const LAYER_SHRUB: int = 2
const LAYER_GRASS_CLUMP: int = 3
const LAYER_BOULDER: int = 4
const LAYER_WILDFLOWER: int = 5

const LOD_0: int = 0
const LOD_1: int = 1
const LOD_2: int = 2
const LOD_CROWN_PROXY: int = 3

const FOCUS_H1: Vector3 = Vector3(-324.0, 35.62, -468.0)
const FOCUS_H2: Vector3 = Vector3(-321.0, 35.62, -452.0)
const FOCUS_H3: Vector3 = Vector3(-184.0, 60.12, -584.0)
const FOCUS_MARKET: Vector3 = Vector3(-225.0, 14.0, -380.0)
const FOCUS_BLUFF: Vector3 = Vector3(-432.0, 24.0, -368.0)

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0

var _stage: Node3D = null
var _hydrator: RefCounted = null
var _runtime: Node3D = null
var _renderer: Node3D = null
var _report: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_run_lod_suite()
			_phase = 1
			_wait_frames = 2
		1:
			_phase_1_teardown()
			_phase = 2
			_wait_frames = 2
		2:
			_phase_2_verify_zero_leaks_and_finish()
			_phase = 3
	return false


func _resolve_catalog_manifest_path() -> String:
	if FileAccess.file_exists(CATALOG_MANIFEST_PATH):
		return CATALOG_MANIFEST_PATH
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
				var shared_manifest: String = main_repo.path_join("godot/assets/catalog/catalog_manifest.json")
				if FileAccess.file_exists(shared_manifest):
					return shared_manifest
	return CATALOG_MANIFEST_PATH


func _phase_0_run_lod_suite() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# 1. Headless + GDExtension registration check
	var is_headless: bool = OS.has_feature("headless") or DisplayServer.get_name() == "headless"
	_check(is_headless, "running strictly in --headless mode")
	var has_cls: bool = ClassDB.class_exists(&"SeedMicroLandscapeNode")
	_check(has_cls, "GDExtension class SeedMicroLandscapeNode is registered")
	if not has_cls:
		return

	_check(FileAccess.file_exists(RELIEF_PLAN_PATH), "capital_relief_v05.json exists")
	var plan_json: String = FileAccess.get_file_as_string(RELIEF_PLAN_PATH)

	_stage = Node3D.new()
	_stage.name = "HabitatV06LodStage"
	root.add_child(_stage)

	_hydrator = HYDRATOR_SCRIPT.new() as RefCounted
	var manifest_path: String = _resolve_catalog_manifest_path()
	var mload: Dictionary = _hydrator.call("set_catalog_manifest_path", manifest_path) as Dictionary
	_check(bool(mload.get("ok", false)), "loaded real catalog_manifest.json (entries=%d)" % int(mload.get("count", 0)))

	_runtime = MICRO_RUNTIME_SCRIPT.new() as Node3D
	_runtime.name = "SeedMicroLandscapeRuntimeV6Lod"
	_stage.add_child(_runtime)

	var cfg: Dictionary = _runtime.call("configure_habitat_v5", TEST_SEED, plan_json, _hydrator) as Dictionary
	_check(bool(cfg.get("ok", false)), "configure_habitat_v5 succeeded")
	_renderer = _runtime.call("get_habitat_renderer") as Node3D
	_check(_renderer != null and is_instance_valid(_renderer), "SeedHabitatRenderer attached via SeedMicroLandscapeRuntime")
	if _renderer == null:
		return
	if not FileAccess.file_exists(CATALOG_MANIFEST_PATH) and FileAccess.file_exists(manifest_path):
		_renderer.call("set_catalog_override_dir", manifest_path.get_base_dir())

	# 2. Unit test `select_species_lod` contract, near-field guarantees, and +/-3 m hysteresis
	_verify_select_species_lod_contract()

	# 3. Forward camera projection through SeedMicroLandscapeRuntime and verify sync
	_runtime.call("set_habitat_camera_projection", 72.0, 1080.0)
	var proj_rt: Dictionary = _runtime.call("get_habitat_camera_projection") as Dictionary
	_check(is_equal_approx(float(proj_rt.get("fov_deg", 0.0)), 72.0), "runtime forwarded fov_deg=72.0 to SeedHabitatRenderer")
	_check(is_equal_approx(float(proj_rt.get("viewport_h", 0.0)), 1080.0), "runtime forwarded viewport_h=1080.0 to SeedHabitatRenderer")

	# 4. Stream real habitat tiles spanning H1, H2, H3, Market, and South Bluff
	#    Collect tiles within a 2-tile neighborhood of each focus camera (deterministic, real Rust tiles).
	var tile_set: Dictionary = {}
	for focus_pos: Vector3 in [FOCUS_H1, FOCUS_H2, FOCUS_H3, FOCUS_MARKET, FOCUS_BLUFF]:
		var cx: int = int(floor(focus_pos.x / TILE_SIZE_M))
		var cz: int = int(floor(focus_pos.z / TILE_SIZE_M))
		for dz: int in range(-1, 2):
			for dx: int in range(-1, 2):
				var tx: int = cx + dx
				var tz: int = cz + dz
				var tk: String = "%d_%d" % [tx, tz]
				tile_set[tk] = Vector2i(tx, tz)

	_runtime.call("set_habitat_quality_tier", "High")
	_runtime.call("set_habitat_focus_position", FOCUS_H1, 72.0, 1080.0)

	var streamed_tiles: int = 0
	var tile_keys_sorted: Array[String] = []
	for k_v: Variant in tile_set.keys():
		tile_keys_sorted.append(str(k_v))
	tile_keys_sorted.sort()
	for tk: String in tile_keys_sorted:
		var tc: Vector2i = tile_set[tk] as Vector2i
		var tnode: Variant = _runtime.call("stream_habitat_tile_v5", tc.x, tc.y, TILE_SIZE_M, 1, _hydrator)
		_check(tnode is Node3D, "stream_habitat_tile_v5(%d,%d) succeeded" % [tc.x, tc.y])
		if tnode is Node3D:
			streamed_tiles += 1

	var init_stats: Dictionary = _runtime.call("get_habitat_stats") as Dictionary
	_check(streamed_tiles >= 25, "streamed %d real habitat tiles spanning H1/H2/H3/Market/Bluff" % streamed_tiles)
	_check(int(init_stats.get("fallback_species_count", 1)) == 0, "0 fallback species placeholders")
	_check(int(init_stats.get("resolved_catalog_species_count", 0)) >= 10, "resolved >= 10 real catalog species (got %d)" % int(init_stats.get("resolved_catalog_species_count", 0)))
	_check(int(init_stats.get("species_lod_cache_count", 0)) == int(init_stats.get("resolved_catalog_species_count", 0)), "species_lod_mesh_cache populated for every resolved catalog species")
	_check(_count_box_meshes(_renderer) == 0, "strictly 0 BoxMesh primitives")

	# 5. Verify cached LOD0/LOD1/LOD2 + CrownProxy triangle hierarchy & matched scale bounds (<= 5% delta)
	var sp_sources: Dictionary = init_stats.get("resolved_species_sources", {}) as Dictionary
	var worst_cache_delta: float = 0.0
	var lod_hierarchy_violations: Array[String] = []
	var multi_lod_species_count: int = 0
	var checked_species: int = 0
	for sp_v: Variant in sp_sources.keys():
		var sp_id: String = str(sp_v)
		var info: Dictionary = _renderer.call("get_species_lod_cache_info", sp_id) as Dictionary
		if not bool(info.get("ok", false)):
			continue
		checked_species += 1
		var lods_d: Dictionary = info.get("lods", {}) as Dictionary
		var r0: Dictionary = lods_d.get(LOD_0, {}) as Dictionary
		var r1: Dictionary = lods_d.get(LOD_1, {}) as Dictionary
		var r2: Dictionary = lods_d.get(LOD_2, {}) as Dictionary
		var t0: int = int(r0.get("tris", 0))
		var t1: int = int(r1.get("tris", 0))
		var t2: int = int(r2.get("tris", 0))
		var has_distinct_3lods: bool = (
			int(r0.get("source_lod", -1)) == LOD_0
			and int(r1.get("source_lod", -1)) == LOD_1
			and int(r2.get("source_lod", -1)) == LOD_2
		)
		if has_distinct_3lods:
			multi_lod_species_count += 1
			if not (t0 > t1 and t1 > t2 and t2 > 0):
				lod_hierarchy_violations.append("%s(L0=%d,L1=%d,L2=%d)" % [sp_id, t0, t1, t2])
		elif t0 <= 0:
			lod_hierarchy_violations.append("%s(empty_L0)" % sp_id)
		var sp_delta: float = float(info.get("max_aabb_ratio_delta", 1.0))
		worst_cache_delta = maxf(worst_cache_delta, sp_delta)
	_check(checked_species >= 10, "audited cached LOD0/1/2/proxy bounds for %d real catalog species" % checked_species)
	_check(multi_lod_species_count >= 10, "at least 10 real catalog species provide distinct LOD0/LOD1/LOD2 meshes (got %d/%d)" % [multi_lod_species_count, checked_species])
	_check(lod_hierarchy_violations.is_empty(), "all multi-LOD catalog species satisfy LOD0 tris > LOD1 tris > LOD2 tris > 0 (violations=%s)" % str(lod_hierarchy_violations))
	_check(worst_cache_delta <= MAX_AABB_RATIO_DELTA, "all cached species LOD0/1/2/CrownProxy AABB ratio deltas <= 5%% (max=%.4f)" % worst_cache_delta)

	# 6. Capture authoritative baseline before moving focus across H1 -> H2 -> H3 -> Market -> Bluff
	var baseline_auth_ids: PackedInt64Array = _renderer.call("get_authoritative_instance_ids") as PackedInt64Array
	var baseline_trunks: int = int(init_stats.get("collision_trunk_count", 0))
	var sample_tk: String = tile_keys_sorted[0]
	var baseline_positions: PackedVector3Array = (_renderer.call("get_tile_authoritative_data", sample_tk) as Dictionary).get("positions", PackedVector3Array()) as PackedVector3Array

	# Resolve real terrain eye-level height for Market and South Bluff focuses so cameras stand on the ground.
	var bluff_sup: Dictionary = _runtime.call("sample_habitat_ground_support_v5", FOCUS_BLUFF.x, FOCUS_BLUFF.z) as Dictionary
	var bluff_eye: Vector3 = Vector3(FOCUS_BLUFF.x, float(bluff_sup.get("y_m", FOCUS_BLUFF.y)) + 1.62, FOCUS_BLUFF.z)
	var market_sup: Dictionary = _runtime.call("sample_habitat_ground_support_v5", FOCUS_MARKET.x, FOCUS_MARKET.z) as Dictionary
	var market_eye: Vector3 = Vector3(FOCUS_MARKET.x, float(market_sup.get("y_m", FOCUS_MARKET.y)) + 1.62, FOCUS_MARKET.z)

	# Audit each camera focus sequentially: H1 -> H2 -> H3 -> Market -> Bluff
	var focus_sequence: Array[Dictionary] = [
		{"name": "H1", "pos": FOCUS_H1, "fov": 72.0, "vh": 1080.0},
		{"name": "H2", "pos": FOCUS_H2, "fov": 72.0, "vh": 1080.0},
		{"name": "H3", "pos": FOCUS_H3, "fov": 72.0, "vh": 1080.0},
		{"name": "Market", "pos": market_eye, "fov": 72.0, "vh": 1080.0},
		{"name": "Bluff", "pos": bluff_eye, "fov": 72.0, "vh": 1080.0},
	]

	var focus_snapshots: Dictionary = {}  # name -> Dictionary{stats, audit}
	var per_id_aabb_history: Dictionary = {}  # instance_id -> Dictionary{lod -> Vector3(aabb_size)}
	var per_id_lod_by_focus: Dictionary = {}  # instance_id -> Dictionary{focus_name -> int}
	var focus_summaries: Dictionary = {}

	for fcfg: Dictionary in focus_sequence:
		var fname: String = str(fcfg["name"])
		var fpos: Vector3 = fcfg["pos"] as Vector3
		var ffov: float = float(fcfg["fov"])
		var fvh: float = float(fcfg["vh"])
		_runtime.call("set_habitat_focus_position", fpos, ffov, fvh)

		var st: Dictionary = _runtime.call("get_habitat_stats") as Dictionary
		var audit: Dictionary = _audit_scene_tree_multimeshes(_renderer, fpos)
		focus_snapshots[fname] = {"stats": st, "audit": audit}

		var vis_tris: int = int(st.get("estimated_visible_triangles", 999999))
		_check(vis_tris > 0 and vis_tris <= TRIANGLE_BUDGET, "focus %s High visible foliage tris %d <= %d" % [fname, vis_tris, TRIANGLE_BUDGET])
		_check(bool(st.get("within_triangle_budget", false)), "focus %s within_triangle_budget == true" % fname)

		# Verify stats per-LOD counts match live MultiMeshInstance3D scene tree counts exactly!
		_check(int(st.get("lod0_instances", -1)) == int(audit["lod0"]), "focus %s stats lod0_instances (%d) == live MMI count (%d)" % [fname, int(st.get("lod0_instances", -1)), int(audit["lod0"])])
		_check(int(st.get("lod1_instances", -1)) == int(audit["lod1"]), "focus %s stats lod1_instances (%d) == live MMI count (%d)" % [fname, int(st.get("lod1_instances", -1)), int(audit["lod1"])])
		_check(int(st.get("lod2_instances", -1)) == int(audit["lod2"]), "focus %s stats lod2_instances (%d) == live MMI count (%d)" % [fname, int(st.get("lod2_instances", -1)), int(audit["lod2"])])
		_check(int(st.get("crown_proxy_instances", -1)) == int(audit["crown_proxy"]), "focus %s stats crown_proxy_instances (%d) == live MMI count (%d)" % [fname, int(st.get("crown_proxy_instances", -1)), int(audit["crown_proxy"])])
		_check(int(audit["duplicate_active_ids"]) == 0, "focus %s has 0 duplicate active instance_ids across LOD buckets" % fname)
		_check(int(audit["sidecar_errors"]) == 0, "focus %s has 0 MultiMesh sidecar metadata errors" % fname)

		# CRITICAL REQUIREMENT: Within 12 m on High, 100% of hero trees & boulders render at LOD0 or LOD1!
		var hero_12_total: int = int(audit["hero_12m_total"])
		var hero_12_lod01: int = int(audit["hero_12m_lod0"]) + int(audit["hero_12m_lod1"])
		var hero_12_bad: int = int(audit["hero_12m_lod2_or_proxy"])
		_check(hero_12_total > 0, "focus %s has hero trees/boulders within 12 m (got %d)" % [fname, hero_12_total])
		_check(hero_12_bad == 0 and hero_12_lod01 == hero_12_total, "focus %s High: 100%% of hero trees & boulders within 12 m render at LOD0/1 (total=%d lod0=%d lod1=%d bad=%d)" % [fname, hero_12_total, int(audit["hero_12m_lod0"]), int(audit["hero_12m_lod1"]), hero_12_bad])
		_check(int(audit["hero_12m_lod0"]) > 0, "focus %s High: crisp real LOD0 meshes active inside 12 m (lod0=%d)" % [fname, int(audit["hero_12m_lod0"])])

		# Distant hillside canopies (> 140 m) must step down to CrownProxy (never stuck at LOD0/1)
		var far_140_total: int = int(audit["far_140m_canopy_total"])
		var far_140_hi: int = int(audit["far_140m_canopy_lod01"])
		if far_140_total > 0:
			_check(far_140_hi == 0, "focus %s far hillside canopies (> 140 m) stepped down from LOD0/1 (total=%d stuck_hi=%d)" % [fname, far_140_total, far_140_hi])

		# Authoritative invariance across focus moves
		var cur_ids: PackedInt64Array = _renderer.call("get_authoritative_instance_ids") as PackedInt64Array
		var cur_trunks: int = int(st.get("collision_trunk_count", -1))
		var cur_pos: PackedVector3Array = (_renderer.call("get_tile_authoritative_data", sample_tk) as Dictionary).get("positions", PackedVector3Array()) as PackedVector3Array
		_check(cur_ids == baseline_auth_ids, "focus %s preserves 100%% identical authoritative instance_ids (0 drift)" % fname)
		_check(cur_trunks == baseline_trunks, "focus %s preserves 100%% identical trunk colliders" % fname)
		_check(cur_pos == baseline_positions, "focus %s preserves 100%% identical authoritative positions" % fname)

		# Record per-instance live world AABB & active LOD across focuses for transition checks
		var inst_records: Dictionary = audit["instance_records"] as Dictionary
		for id_v: Variant in inst_records.keys():
			var iid: int = int(id_v)
			var irec: Dictionary = inst_records[id_v] as Dictionary
			var ilod: int = int(irec["lod"])
			var waabb_sz: Vector3 = irec["world_aabb_size"] as Vector3
			if not per_id_aabb_history.has(iid):
				per_id_aabb_history[iid] = {}
			(per_id_aabb_history[iid] as Dictionary)[ilod] = waabb_sz
			if not per_id_lod_by_focus.has(iid):
				per_id_lod_by_focus[iid] = {}
			(per_id_lod_by_focus[iid] as Dictionary)[fname] = ilod

		focus_summaries[fname] = {
			"lod0": int(st.get("lod0_instances", 0)),
			"lod1": int(st.get("lod1_instances", 0)),
			"lod2": int(st.get("lod2_instances", 0)),
			"proxy": int(st.get("crown_proxy_instances", 0)),
			"hero_12m_lod0": int(audit["hero_12m_lod0"]),
			"hero_12m_lod1": int(audit["hero_12m_lod1"]),
			"hero_12m_bad": hero_12_bad,
			"tris": vis_tris,
		}

	# 7. Verify dynamic H1 -> H2 -> H3 promotion/demotion AND 0 live scale jumps (<= 5% AABB ratio delta)!
	var promoted_h2_to_h3: int = 0
	var demoted_h2_to_h3: int = 0
	var promoted_h1_to_h2: int = 0
	var live_transitions_checked: int = 0
	var live_scale_jump_violations: int = 0
	var max_live_aabb_delta: float = 0.0

	for id_v: Variant in per_id_lod_by_focus.keys():
		var fmap: Dictionary = per_id_lod_by_focus[id_v] as Dictionary
		if fmap.has("H1") and fmap.has("H2"):
			var l1: int = int(fmap["H1"])
			var l2: int = int(fmap["H2"])
			if l2 < l1 and l2 <= LOD_1:
				promoted_h1_to_h2 += 1
		if fmap.has("H2") and fmap.has("H3"):
			var l2: int = int(fmap["H2"])
			var l3: int = int(fmap["H3"])
			if l3 < l2 and l3 <= LOD_1:
				promoted_h2_to_h3 += 1
			if l2 <= LOD_1 and l3 >= LOD_2:
				demoted_h2_to_h3 += 1

	for id_v: Variant in per_id_aabb_history.keys():
		var lmap: Dictionary = per_id_aabb_history[id_v] as Dictionary
		if lmap.size() < 2:
			continue
		var lod_keys: Array = lmap.keys()
		lod_keys.sort()
		var ref_sz: Vector3 = lmap[lod_keys[0]] as Vector3
		for k_idx: int in range(1, lod_keys.size()):
			var cmp_sz: Vector3 = lmap[lod_keys[k_idx]] as Vector3
			var delta: float = _size_ratio_delta(ref_sz, cmp_sz)
			live_transitions_checked += 1
			max_live_aabb_delta = maxf(max_live_aabb_delta, delta)
			if delta > MAX_AABB_RATIO_DELTA:
				live_scale_jump_violations += 1

	_check(promoted_h1_to_h2 > 0, "moving focus H1 -> H2 dynamically promoted nearby instances to LOD0/1 (count=%d)" % promoted_h1_to_h2)
	_check(promoted_h2_to_h3 > 0, "moving focus H2 -> H3 dynamically promoted H3 foreground instances to LOD0/1 (count=%d)" % promoted_h2_to_h3)
	_check(demoted_h2_to_h3 > 0, "moving focus H2 -> H3 dynamically demoted now-distant H2 instances to LOD2/proxy (count=%d)" % demoted_h2_to_h3)
	_check(live_transitions_checked >= 20, "verified live AABB continuity across >= 20 real LOD transitions (checked=%d)" % live_transitions_checked)
	_check(live_scale_jump_violations == 0 and max_live_aabb_delta <= MAX_AABB_RATIO_DELTA, "0 live scale jumps across LOD0/1/2/CrownProxy transitions (max_delta=%.4f <= 0.05)" % max_live_aabb_delta)

	# 8. Verify Ultra & Medium quality tiers at H2 (<= 12 m hero guarantee + budget + 0 ID drift)
	for tier_name: String in ["Low", "Medium", "High", "Ultra"]:
		_runtime.call("set_habitat_quality_tier", tier_name)
		_runtime.call("set_habitat_focus_position", FOCUS_H2, 72.0, 1080.0)
		var tst: Dictionary = _runtime.call("get_habitat_stats") as Dictionary
		var taudit: Dictionary = _audit_scene_tree_multimeshes(_renderer, FOCUS_H2)
		var t_tris: int = int(tst.get("estimated_visible_triangles", 999999))
		_check(t_tris > 0 and t_tris <= TRIANGLE_BUDGET, "H2 tier %s visible tris %d <= %d" % [tier_name, t_tris, TRIANGLE_BUDGET])
		_check((_renderer.call("get_authoritative_instance_ids") as PackedInt64Array) == baseline_auth_ids, "H2 tier %s preserves 0 authoritative instance_id drift" % tier_name)
		if tier_name == "High" or tier_name == "Ultra":
			_check(int(taudit["hero_12m_lod2_or_proxy"]) == 0, "H2 tier %s has 0 LOD2/proxy hero trees or boulders within 12 m" % tier_name)
			_check(int(taudit["hero_12m_lod0"]) == int(taudit["hero_12m_total"]), "H2 tier %s renders 100%% of 12 m hero trees & boulders at crisp LOD0 (%d/%d)" % [tier_name, int(taudit["hero_12m_lod0"]), int(taudit["hero_12m_total"])])
		elif tier_name == "Medium":
			_check(int(taudit["hero_12m_lod2_or_proxy"]) == 0, "H2 Medium renders 100%% of 12 m hero trees & boulders at LOD0/1 (bad=%d)" % int(taudit["hero_12m_lod2_or_proxy"]))

	# 9. Verify Camera3D projection sync (`sync_habitat_camera`) & FOV zoom responsiveness
	_runtime.call("set_habitat_quality_tier", "High")
	var cam_node: Camera3D = Camera3D.new()
	cam_node.name = "ProbeCam"
	cam_node.fov = 72.0
	_stage.add_child(cam_node)
	cam_node.global_position = FOCUS_H2
	_runtime.call("sync_habitat_camera", cam_node, 1080.0)
	var wide_stats: Dictionary = _runtime.call("get_habitat_stats") as Dictionary
	var wide_hi: int = int(wide_stats.get("lod0_instances", 0)) + int(wide_stats.get("lod1_instances", 0))

	cam_node.fov = 40.0
	_runtime.call("sync_habitat_camera", cam_node, 1440.0)
	var zoom_proj: Dictionary = _runtime.call("get_habitat_camera_projection") as Dictionary
	var zoom_stats: Dictionary = _runtime.call("get_habitat_stats") as Dictionary
	var zoom_hi: int = int(zoom_stats.get("lod0_instances", 0)) + int(zoom_stats.get("lod1_instances", 0))
	_check(is_equal_approx(float(zoom_proj.get("fov_deg", 0.0)), 40.0), "sync_habitat_camera updated fov_deg to 40.0")
	_check(is_equal_approx(float(zoom_proj.get("viewport_h", 0.0)), 1440.0), "sync_habitat_camera updated viewport_h to 1440.0")
	_check(zoom_hi >= wide_hi, "narrower FOV / taller viewport promotes or preserves LOD0/1 detail (%d >= %d)" % [zoom_hi, wide_hi])
	_check(int(zoom_stats.get("estimated_visible_triangles", 999999)) <= TRIANGLE_BUDGET, "zoomed projection stays within <= 250k triangle budget")
	_stage.remove_child(cam_node)
	cam_node.free()

	# 10. Verify zero texture duplication across multiple tiles using the same species
	var tex_audit: Dictionary = _audit_shared_mesh_and_texture_reuse(_renderer)
	_check(int(tex_audit["shared_mesh_reuses"]) > 0, "MultiMesh tiles share cached species LOD Mesh/Texture resources cleanly (reuses=%d)" % int(tex_audit["shared_mesh_reuses"]))

	_report = {
		"streamed_tiles": streamed_tiles,
		"focuses": focus_summaries,
		"promoted_h1_to_h2": promoted_h1_to_h2,
		"promoted_h2_to_h3": promoted_h2_to_h3,
		"demoted_h2_to_h3": demoted_h2_to_h3,
		"live_transitions_checked": live_transitions_checked,
		"max_cache_aabb_delta": snappedf(worst_cache_delta, 0.0001),
		"max_live_aabb_delta": snappedf(max_live_aabb_delta, 0.0001),
		"shared_mesh_reuses": int(tex_audit["shared_mesh_reuses"]),
	}


func _verify_select_species_lod_contract() -> void:
	# Near-field hard guarantees across hero trees, saplings, shrubs, and boulders
	for lyr: int in [LAYER_CANOPY_TREE, LAYER_SAPLING, LAYER_SHRUB, LAYER_BOULDER]:
		# High & Ultra <= 12 m -> guaranteed LOD0 even for tiny projected_px (e.g. small 0.68m moss boulder)
		_check(int(_renderer.call("select_species_lod", 35.0, 10.0, "High", lyr)) == LOD_0, "High layer=%d at 10m returns LOD0" % lyr)
		_check(int(_renderer.call("select_species_lod", 35.0, 12.0, "High", lyr)) == LOD_0, "High layer=%d at 12m returns LOD0" % lyr)
		_check(int(_renderer.call("select_species_lod", 35.0, 12.0, "Ultra", lyr)) == LOD_0, "Ultra layer=%d at 12m returns LOD0" % lyr)
		# Medium <= 12 m -> guaranteed LOD0 or LOD1 (never LOD2 or CrownProxy!)
		var med_12: int = int(_renderer.call("select_species_lod", 40.0, 12.0, "Medium", lyr))
		_check(med_12 == LOD_0 or med_12 == LOD_1, "Medium layer=%d at 12m returns LOD0/1 (got %d)" % [lyr, med_12])
		# <= 18 m across all tiers -> strictly LOD0 or LOD1 (ban forcing LOD2 up close)
		for tname: String in ["Low", "Medium", "High", "Ultra"]:
			var lod_18: int = int(_renderer.call("select_species_lod", 30.0, 18.0, tname, lyr))
			_check(lod_18 == LOD_0 or lod_18 == LOD_1, "%s layer=%d at 18m strictly selects LOD0/1 (got %d)" % [tname, lyr, lod_18])

	# Screen-projected size promotion: at 24 m on High, 300 px (telephoto/hero) promotes to LOD0 while 140 px stays LOD1
	_check(int(_renderer.call("select_species_lod", 300.0, 24.0, "High", LAYER_CANOPY_TREE)) == LOD_0, "High screen-projected size promotes large hero tree at 24m to LOD0")
	_check(int(_renderer.call("select_species_lod", 140.0, 24.0, "High", LAYER_CANOPY_TREE)) == LOD_1, "High mid-range tree at 24m selects LOD1")
	_check(int(_renderer.call("select_species_lod", 65.0, 62.0, "High", LAYER_CANOPY_TREE)) == LOD_2, "High mid-far tree at 62m selects LOD2")
	_check(int(_renderer.call("select_species_lod", 24.0, 150.0, "High", LAYER_CANOPY_TREE)) == LOD_CROWN_PROXY, "High distant tree at 150m steps down to CrownProxy")

	# Smooth +/-3 m hysteresis verification on High CanopyTree (d01=15m, d12=38m, d23=104m)
	# Around d01=15m (+/-3m => [12m, 18m]):
	var px_17: float = float(_renderer.call("compute_projected_px", 5.5, 17.0, 72.0, 1080.0))
	var px_19: float = float(_renderer.call("compute_projected_px", 5.5, 19.0, 72.0, 1080.0))
	var px_13: float = float(_renderer.call("compute_projected_px", 5.5, 13.0, 72.0, 1080.0))
	var px_12: float = float(_renderer.call("compute_projected_px", 5.5, 12.0, 72.0, 1080.0))
	_check(int(_renderer.call("select_species_lod", px_17, 17.0, "High", LAYER_CANOPY_TREE, LOD_0)) == LOD_0, "hysteresis holds LOD0 at 17m (< 15+3m)")
	_check(int(_renderer.call("select_species_lod", px_19, 19.0, "High", LAYER_CANOPY_TREE, LOD_0)) == LOD_1, "hysteresis demotes LOD0->LOD1 at 19m (> 15+3m)")
	_check(int(_renderer.call("select_species_lod", px_13, 13.0, "High", LAYER_CANOPY_TREE, LOD_1)) == LOD_1, "hysteresis holds LOD1 at 13m (> 15-3m) preventing popping")
	_check(int(_renderer.call("select_species_lod", px_12, 12.0, "High", LAYER_CANOPY_TREE, LOD_1)) == LOD_0, "hysteresis promotes LOD1->LOD0 at 12m (<= 15-3m)")

	# Around d12=38m (+/-3m => [35m, 41m]):
	var px_40: float = float(_renderer.call("compute_projected_px", 5.5, 40.0, 72.0, 1080.0))
	var px_42: float = float(_renderer.call("compute_projected_px", 5.5, 42.0, 72.0, 1080.0))
	var px_36: float = float(_renderer.call("compute_projected_px", 5.5, 36.0, 72.0, 1080.0))
	var px_34: float = float(_renderer.call("compute_projected_px", 5.5, 34.0, 72.0, 1080.0))
	_check(int(_renderer.call("select_species_lod", px_40, 40.0, "High", LAYER_CANOPY_TREE, LOD_1)) == LOD_1, "hysteresis holds LOD1 at 40m (< 38+3m)")
	_check(int(_renderer.call("select_species_lod", px_42, 42.0, "High", LAYER_CANOPY_TREE, LOD_1)) == LOD_2, "hysteresis demotes LOD1->LOD2 at 42m (> 38+3m)")
	_check(int(_renderer.call("select_species_lod", px_36, 36.0, "High", LAYER_CANOPY_TREE, LOD_2)) == LOD_2, "hysteresis holds LOD2 at 36m (> 38-3m)")
	_check(int(_renderer.call("select_species_lod", px_34, 34.0, "High", LAYER_CANOPY_TREE, LOD_2)) == LOD_1, "hysteresis promotes LOD2->LOD1 at 34m (< 38-3m)")

	# Around d23=104m (+/-3m => [101m, 107m]):
	var px_106: float = float(_renderer.call("compute_projected_px", 5.5, 106.0, 72.0, 1080.0))
	var px_109: float = float(_renderer.call("compute_projected_px", 5.5, 109.0, 72.0, 1080.0))
	var px_102: float = float(_renderer.call("compute_projected_px", 5.5, 102.0, 72.0, 1080.0))
	var px_100: float = float(_renderer.call("compute_projected_px", 5.5, 100.0, 72.0, 1080.0))
	_check(int(_renderer.call("select_species_lod", px_106, 106.0, "High", LAYER_CANOPY_TREE, LOD_2)) == LOD_2, "hysteresis holds LOD2 at 106m (< 104+3m)")
	_check(int(_renderer.call("select_species_lod", px_109, 109.0, "High", LAYER_CANOPY_TREE, LOD_2)) == LOD_CROWN_PROXY, "hysteresis demotes LOD2->CrownProxy at 109m (> 104+3m)")
	_check(int(_renderer.call("select_species_lod", px_102, 102.0, "High", LAYER_CANOPY_TREE, LOD_CROWN_PROXY)) == LOD_CROWN_PROXY, "hysteresis holds CrownProxy at 102m (> 104-3m)")
	_check(int(_renderer.call("select_species_lod", px_100, 100.0, "High", LAYER_CANOPY_TREE, LOD_CROWN_PROXY)) == LOD_2, "hysteresis promotes CrownProxy->LOD2 at 100m (< 104-3m)")


func _audit_scene_tree_multimeshes(root_node: Node, focus_pos: Vector3) -> Dictionary:
	var out: Dictionary = {
		"lod0": 0,
		"lod1": 0,
		"lod2": 0,
		"crown_proxy": 0,
		"grass": 0,
		"hero_12m_total": 0,
		"hero_12m_lod0": 0,
		"hero_12m_lod1": 0,
		"hero_12m_lod2_or_proxy": 0,
		"far_140m_canopy_total": 0,
		"far_140m_canopy_lod01": 0,
		"duplicate_active_ids": 0,
		"sidecar_errors": 0,
		"instance_records": {},
	}
	var seen_ids: Dictionary = {}
	_walk_lod_audit(root_node, focus_pos, out, seen_ids)
	return out


func _walk_lod_audit(node: Node, focus_pos: Vector3, out: Dictionary, seen_ids: Dictionary) -> void:
	if node is MultiMeshInstance3D:
		var mmi: MultiMeshInstance3D = node as MultiMeshInstance3D
		var mm: MultiMesh = mmi.multimesh
		if mm != null and mm.instance_count > 0:
			var ic: int = mm.instance_count
			var ok_xfs: bool = mmi.has_meta("instance_transforms") and (mmi.get_meta("instance_transforms") is Array) and (mmi.get_meta("instance_transforms") as Array).size() == ic
			var ok_12: bool = mmi.has_meta("instance_transforms_12") and (mmi.get_meta("instance_transforms_12") is PackedFloat32Array) and (mmi.get_meta("instance_transforms_12") as PackedFloat32Array).size() == ic * 12
			var ok_ids: bool = mmi.has_meta("authoritative_instance_ids") and (mmi.get_meta("authoritative_instance_ids") is PackedInt64Array) and (mmi.get_meta("authoritative_instance_ids") as PackedInt64Array).size() == ic
			var lod_tag: String = str(mmi.get_meta("habitat_lod", ""))
			if not (ok_xfs and ok_12 and ok_ids) or lod_tag.is_empty():
				out["sidecar_errors"] = int(out["sidecar_errors"]) + 1
			elif mmi.visible:
				var vis_cnt: int = mm.visible_instance_count if (mm.visible_instance_count >= 0 and mm.visible_instance_count <= ic) else ic
				if vis_cnt > 0:
					# Skip secondary sub-part nodes (_P1, _P2...) when counting per-instance tallies
					var mname: String = str(mmi.name)
					var is_secondary_part: bool = (mname.contains("_P") and not mname.ends_with("_P0") and (mname.contains("_LOD0_P") or mname.contains("_LOD1_P") or mname.contains("_LOD2_P")))
					if not is_secondary_part:
						if lod_tag == "grass_card":
							out["grass"] = int(out["grass"]) + vis_cnt
						else:
							var lod_idx: int = int(mmi.get_meta("habitat_lod_index", -1))
							match lod_tag:
								"lod0":
									out["lod0"] = int(out["lod0"]) + vis_cnt
								"lod1":
									out["lod1"] = int(out["lod1"]) + vis_cnt
								"lod2":
									out["lod2"] = int(out["lod2"]) + vis_cnt
								"crown_proxy":
									out["crown_proxy"] = int(out["crown_proxy"]) + vis_cnt
								_:
									out["sidecar_errors"] = int(out["sidecar_errors"]) + 1

							var lyr: int = int(mmi.get_meta("habitat_layer", -1))
							var auth_ids: PackedInt64Array = mmi.get_meta("authoritative_instance_ids") as PackedInt64Array
							var xforms: Array = mmi.get_meta("instance_transforms") as Array
							var mesh_aabb: AABB = mm.mesh.get_aabb() if mm.mesh != null else AABB()
							var inst_recs: Dictionary = out["instance_records"] as Dictionary

							for i: int in range(vis_cnt):
								var iid: int = auth_ids[i]
								if seen_ids.has(iid):
									out["duplicate_active_ids"] = int(out["duplicate_active_ids"]) + 1
								else:
									seen_ids[iid] = lod_idx

								var xf: Transform3D = xforms[i] as Transform3D
								var dist_m: float = xf.origin.distance_to(focus_pos)
								if (lyr == LAYER_CANOPY_TREE or lyr == LAYER_BOULDER) and dist_m <= 12.0:
									out["hero_12m_total"] = int(out["hero_12m_total"]) + 1
									if lod_tag == "lod0":
										out["hero_12m_lod0"] = int(out["hero_12m_lod0"]) + 1
									elif lod_tag == "lod1":
										out["hero_12m_lod1"] = int(out["hero_12m_lod1"]) + 1
									else:
										out["hero_12m_lod2_or_proxy"] = int(out["hero_12m_lod2_or_proxy"]) + 1

								if lyr == LAYER_CANOPY_TREE and dist_m > 140.0:
									out["far_140m_canopy_total"] = int(out["far_140m_canopy_total"]) + 1
									if lod_tag == "lod0" or lod_tag == "lod1":
										out["far_140m_canopy_lod01"] = int(out["far_140m_canopy_lod01"]) + 1

								if mesh_aabb.size.length_squared() > 1e-4:
									var waabb: AABB = _transform_aabb(mesh_aabb, xf)
									inst_recs[iid] = {
										"lod": lod_idx,
										"layer": lyr,
										"world_aabb_size": waabb.size,
									}

	for ch: Node in node.get_children():
		_walk_lod_audit(ch, focus_pos, out, seen_ids)


func _audit_shared_mesh_and_texture_reuse(root_node: Node) -> Dictionary:
	var seen_mesh_ids: Dictionary = {}
	var shared_mesh_reuses: int = 0
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MultiMeshInstance3D:
			var mm: MultiMesh = (cur as MultiMeshInstance3D).multimesh
			if mm != null and mm.mesh != null:
				var mid: int = mm.mesh.get_instance_id()
				if seen_mesh_ids.has(mid):
					shared_mesh_reuses += 1
				else:
					seen_mesh_ids[mid] = true
		for ch: Node in cur.get_children():
			stack.append(ch)
	return {
		"unique_meshes": seen_mesh_ids.size(),
		"shared_mesh_reuses": shared_mesh_reuses,
	}


func _transform_aabb(local_aabb: AABB, xf: Transform3D) -> AABB:
	var p: Vector3 = local_aabb.position
	var s: Vector3 = local_aabb.size
	var corners: Array[Vector3] = [
		Vector3(p.x, p.y, p.z),
		Vector3(p.x + s.x, p.y, p.z),
		Vector3(p.x, p.y + s.y, p.z),
		Vector3(p.x, p.y, p.z + s.z),
		Vector3(p.x + s.x, p.y + s.y, p.z),
		Vector3(p.x + s.x, p.y, p.z + s.z),
		Vector3(p.x, p.y + s.y, p.z + s.z),
		Vector3(p.x + s.x, p.y + s.y, p.z + s.z),
	]
	var mn := Vector3(INF, INF, INF)
	var mx := Vector3(-INF, -INF, -INF)
	for c: Vector3 in corners:
		var wc: Vector3 = xf * c
		mn.x = minf(mn.x, wc.x)
		mn.y = minf(mn.y, wc.y)
		mn.z = minf(mn.z, wc.z)
		mx.x = maxf(mx.x, wc.x)
		mx.y = maxf(mx.y, wc.y)
		mx.z = maxf(mx.z, wc.z)
	return AABB(mn, mx - mn)


func _size_ratio_delta(a: Vector3, b: Vector3) -> float:
	if a.length_squared() <= 1e-6 or b.length_squared() <= 1e-6:
		return 0.0
	var dx: float = absf(b.x / maxf(a.x, 1e-4) - 1.0)
	var dy: float = absf(b.y / maxf(a.y, 1e-4) - 1.0)
	var dz: float = absf(b.z / maxf(a.z, 1e-4) - 1.0)
	var dd: float = absf(b.length() / maxf(a.length(), 1e-4) - 1.0)
	return maxf(maxf(dx, dy), maxf(dz, dd))


func _count_box_meshes(node: Node) -> int:
	var c: int = 0
	if node is MeshInstance3D and (node as MeshInstance3D).mesh is BoxMesh:
		c += 1
	elif node is MultiMeshInstance3D:
		var mm: MultiMesh = (node as MultiMeshInstance3D).multimesh
		if mm != null and mm.mesh is BoxMesh:
			c += 1
	for ch: Node in node.get_children():
		c += _count_box_meshes(ch)
	return c


func _phase_1_teardown() -> void:
	if _runtime != null and is_instance_valid(_runtime):
		_runtime.call("clear_world")
		if _runtime.get_parent() != null:
			_runtime.get_parent().remove_child(_runtime)
		_runtime.free()
		_runtime = null
	_renderer = null

	if _hydrator != null:
		if _hydrator.has_method("clear_cache"):
			_hydrator.call("clear_cache")
		_hydrator = null

	if _stage != null and is_instance_valid(_stage):
		root.remove_child(_stage)
		_stage.free()
		_stage = null


func _phase_2_verify_zero_leaks_and_finish() -> void:
	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(final_orphans <= _baseline_orphans, "0 orphan node leaks after teardown (baseline=%d final=%d)" % [_baseline_orphans, final_orphans])

	if _failures.is_empty():
		print(
			"PASS headless_v06_habitat_lod checks=%d tiles=%d focuses=%s promoted_h1_h2=%d promoted_h2_h3=%d demoted_h2_h3=%d live_transitions=%d max_cache_aabb_delta=%.4f max_live_aabb_delta=%.4f shared_mesh_reuses=%d orphans=%d"
			% [
				_checks,
				int(_report.get("streamed_tiles", 0)),
				str(_report.get("focuses", {})),
				int(_report.get("promoted_h1_to_h2", 0)),
				int(_report.get("promoted_h2_to_h3", 0)),
				int(_report.get("demoted_h2_to_h3", 0)),
				int(_report.get("live_transitions_checked", 0)),
				float(_report.get("max_cache_aabb_delta", 0.0)),
				float(_report.get("max_live_aabb_delta", 0.0)),
				int(_report.get("shared_mesh_reuses", 0)),
				final_orphans - _baseline_orphans,
			]
		)
		quit(0)
	else:
		print("DIAGNOSTIC report=%s" % str(_report))
		for f: String in _failures:
			push_error("FAIL headless_v06_habitat_lod: " + f)
		quit(1)
