extends SceneTree

## Headless verification harness for WP-V02-B:
## Procedural Micro-Landscape & Causal Scenic Diorama World-Gen Engine
## (`seed_core::micro_landscape` + `SeedMicroLandscapeNode` + `SeedMicroLandscapeRuntime`)
##
## Verifies:
## 1. Rust GDExtension `SeedMicroLandscapeNode` registration, catalog IDs, 8 archetype recipes,
##    seed determinism (alpha == alpha, alpha != beta), and continuous `sample_terrain_delta`.
## 2. `SeedMicroLandscapeRuntime.attach_to_world(...)` against real `capital_site_plan.json` masks:
##    - All 8 causal micro-landscape archetypes spawn cleanly.
##    - Every diorama prop anchor & real-GLB biome scatter item hydrates from REAL `.glb` assets
##      (`catalog` / `m1_samples`, strictly 0 fallback placeholders).
##    - ZERO `BoxMesh` flat colored cubes in sculpted terrain stamps, archetype features, or scatter.
##    - ZERO overlaps with Capital mask rectangles & ZERO inter-diorama overlaps.
##    - Dry carved basins + dynamic `fluid_sources[]` lips + ecology spawn tags.
##    - Live Jolt Physics 3D raycast hits sculpted terrain stamp collider.
## 3. Interactive shrine, chest, ore vein, and campfire anchors + F5/F9 deterministic JSON
##    serialization round-trip preserving digest, placements, and interaction states.
## 4. Clean teardown with strictly 0 orphan node leaks.

const SEED_ALPHA: int = 20261221
const SEED_BETA: int = 77742429
const SITE_PLAN_PATH: String = "res://data/capital_site_plan.json"
const HYDRATOR_SCRIPT: Script = preload("res://scripts/seed_asset_hydrator.gd")
const RUNTIME_SCRIPT: Script = preload("res://scripts/seed_micro_landscape_runtime.gd")

const REQUIRED_ARCHETYPES: Array[String] = [
	"waterfall_plunge_gorge",
	"ancient_aqueduct_ruin_crossing",
	"wayside_shrine_grove",
	"crystal_basalt_outcrop",
	"coastal_sea_arch_cove",
	"shepherd_terraced_hollow",
	"sunken_waystone_ring",
	"bandit_watch_crag",
]

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0

var _stage: Node3D = null
var _hydrator: RefCounted = null
var _runtime: Node3D = null
var _capital_masks: Array = []

var _saved_json: String = ""
var _saved_digest: String = ""
var _saved_diorama_count: int = 0
var _saved_scatter_count: int = 0
var _tested_shrine_key: Dictionary = {}
var _tested_chest_key: Dictionary = {}
var _tested_ore_key: Dictionary = {}
var _tested_campfire_key: Dictionary = {}
var _probe_diorama_pos: Vector3 = Vector3.ZERO
var _summary_stats: Dictionary = {}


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
			_phase_0_rust_node_and_attach()
			_phase = 1
			_wait_frames = 2
		1:
			_phase_1_jolt_physics_interactions_and_f5_save()
			_phase = 2
			_wait_frames = 2
		2:
			_phase_2_f9_restore_and_teardown()
			_phase = 3
			_wait_frames = 2
		3:
			_phase_3_verify_zero_leaks_and_finish()
			_phase = 4
	return false


func _load_capital_masks() -> Array:
	var out: Array = []
	if FileAccess.file_exists(SITE_PLAN_PATH):
		var raw: String = FileAccess.get_file_as_string(SITE_PLAN_PATH)
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			var terraces_v: Variant = (parsed as Dictionary).get("terraces", [])
			if terraces_v is Array:
				for t_v: Variant in (terraces_v as Array):
					if not (t_v is Dictionary):
						continue
					var td: Dictionary = t_v as Dictionary
					if str(td.get("zone_id", "")) == "Zone W":
						continue
					out.append({
						"id": str(td.get("id", "mask")),
						"min_x": float(td.get("x_min", 0.0)),
						"max_x": float(td.get("x_max", 0.0)),
						"min_z": float(td.get("z_min", 0.0)),
						"max_z": float(td.get("z_max", 0.0)),
						"y": float(td.get("top_y", 0.0)),
					})
	if out.is_empty():
		out = [
			{"id": "seabed_harbor_basin", "min_x": -900.0, "max_x": 900.0, "min_z": -320.0, "max_z": 60.0, "y": -6.0},
			{"id": "t1_port_market_terrace", "min_x": -220.0, "max_x": 780.0, "min_z": -520.0, "max_z": -296.0, "y": 12.0},
			{"id": "t2_guild_terrace", "min_x": -620.0, "max_x": 780.0, "min_z": -800.0, "max_z": -450.0, "y": 40.0},
			{"id": "t3_inner_rampart", "min_x": -220.0, "max_x": 720.0, "min_z": -1060.0, "max_z": -800.0, "y": 78.0},
			{"id": "t4_t5_citadel", "min_x": 120.0, "max_x": 660.0, "min_z": -1360.0, "max_z": -1030.0, "y": 148.0},
		]
	return out


func _circle_overlaps_rect(wx: float, wz: float, r: float, rect: Dictionary) -> bool:
	var cx: float = clampf(wx, float(rect["min_x"]), float(rect["max_x"]))
	var cz: float = clampf(wz, float(rect["min_z"]), float(rect["max_z"]))
	var dx: float = wx - cx
	var dz: float = wz - cz
	return (dx * dx + dz * dz) <= (r * r)


func _count_box_meshes_under(node: Node) -> int:
	if node == null or not is_instance_valid(node):
		return 0
	var count: int = 0
	if node is MeshInstance3D:
		var m: Mesh = (node as MeshInstance3D).mesh
		if m is BoxMesh:
			count += 1
	elif node is MultiMeshInstance3D:
		var mm: MultiMesh = (node as MultiMeshInstance3D).multimesh
		if mm != null and mm.mesh is BoxMesh:
			count += 1
	for child: Node in node.get_children():
		count += _count_box_meshes_under(child)
	return count


func _phase_0_rust_node_and_attach() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_capital_masks = _load_capital_masks()
	_check(_capital_masks.size() >= 5, "loaded capital mask rects (%d)" % _capital_masks.size())

	# 1. Verify Rust GDExtension SeedMicroLandscapeNode directly
	var has_node_cls: bool = ClassDB.class_exists(&"SeedMicroLandscapeNode")
	_check(has_node_cls, "GDExtension class SeedMicroLandscapeNode is registered")
	if not has_node_cls:
		return

	var n_a: Node = ClassDB.instantiate(&"SeedMicroLandscapeNode") as Node
	var n_a2: Node = ClassDB.instantiate(&"SeedMicroLandscapeNode") as Node
	var n_b: Node = ClassDB.instantiate(&"SeedMicroLandscapeNode") as Node
	root.add_child(n_a)
	root.add_child(n_a2)
	root.add_child(n_b)

	var cat_ids: PackedStringArray = n_a.call("get_diorama_catalog_ids") as PackedStringArray
	_check(cat_ids.size() >= 10, "get_diorama_catalog_ids returns real catalog IDs (got %d)" % cat_ids.size())
	_check(cat_ids.has("c9_blp_fountain_atrium_courtyard"), "catalog IDs include fountain courtyard")
	_check(cat_ids.has("c10_run_vine_broken_belfry"), "catalog IDs include vine broken belfry")
	_check(cat_ids.has("c9_blp_windmill_granary_estate"), "catalog IDs include windmill granary estate")

	var recipes_v: Variant = JSON.parse_string(str(n_a.call("get_archetype_recipes_json")))
	_check(recipes_v is Array and (recipes_v as Array).size() == 8, "get_archetype_recipes_json returns all 8 recipes")

	var gen_a: Array = n_a.call("generate_region", SEED_ALPHA, 0.0, -640.0, 1650.0, _capital_masks) as Array
	var gen_a2: Array = n_a2.call("generate_region", SEED_ALPHA, 0.0, -640.0, 1650.0, _capital_masks) as Array
	var gen_b: Array = n_b.call("generate_region", SEED_BETA, 0.0, -640.0, 1650.0, _capital_masks) as Array

	var dig_a: String = str(n_a.call("get_state_digest"))
	var dig_a2: String = str(n_a2.call("get_state_digest"))
	var dig_b: String = str(n_b.call("get_state_digest"))

	_check(gen_a.size() >= 8 and gen_a.size() == gen_a2.size(), "same seed generates identical diorama count (%d)" % gen_a.size())
	_check(not dig_a.is_empty() and dig_a == dig_a2, "same seed produces identical state digest (%s)" % dig_a)
	_check(dig_a != dig_b and not gen_b.is_empty(), "different seed produces distinct world digest")

	for n_tmp: Node in [n_a, n_a2, n_b]:
		root.remove_child(n_tmp)
		n_tmp.free()

	# 2. Attach SeedMicroLandscapeRuntime with real SeedAssetHydrator
	_stage = Node3D.new()
	_stage.name = "MicroLandscapeTestWorld"
	root.add_child(_stage)

	_hydrator = HYDRATOR_SCRIPT.new() as RefCounted
	_runtime = RUNTIME_SCRIPT.new() as Node3D
	_runtime.name = "SeedMicroLandscapeRuntime"

	var attach_stats: Dictionary = _runtime.call(
		"attach_to_world",
		_stage,
		SEED_ALPHA,
		_hydrator,
		_capital_masks,
		{
			"center_x": 0.0,
			"center_z": -640.0,
			"radius_m": 1650.0,
			"scatter_count": 72,
			"enable_collision": true,
			"enable_scatter": true,
		}
	) as Dictionary
	_summary_stats = attach_stats
	_check(bool(attach_stats.get("ok", false)), "attach_to_world succeeded")
	_check(bool(attach_stats.get("rust_active", false)), "runtime activated Rust SeedMicroLandscapeNode")
	_check(int(attach_stats.get("diorama_count", 0)) >= 8, "spawned >= 8 dioramas (got %d)" % int(attach_stats.get("diorama_count", 0)))
	_check(int(attach_stats.get("archetype_diversity", 0)) == 8, "all 8 archetypes present (got %d)" % int(attach_stats.get("archetype_diversity", 0)))

	# 3. Verify all 8 archetypes, real GLB hydration, zero capital overlap, zero inter-diorama overlap
	var dioramas: Array = _runtime.call("get_dioramas") as Array
	var seen_archetypes: Dictionary = {}
	var capital_overlaps: int = 0
	var pair_overlaps: int = 0
	var fallback_prop_count: int = 0
	var real_glb_prop_count: int = 0

	for i: int in range(dioramas.size()):
		var d: Dictionary = dioramas[i]
		var arch: String = str(d.get("archetype", ""))
		var wpos: Vector3 = d.get("world_pos", Vector3.ZERO) as Vector3
		var stamp: Dictionary = d.get("terrain_stamp", {}) as Dictionary
		var outer_r: float = float(stamp.get("outer_radius_m", float(d.get("radius_m", 20.0))))
		seen_archetypes[arch] = true

		if i == 0:
			_probe_diorama_pos = wpos

		for mask: Dictionary in _capital_masks:
			if _circle_overlaps_rect(wpos.x, wpos.z, outer_r, mask):
				capital_overlaps += 1

		for j: int in range(i + 1, dioramas.size()):
			var other: Dictionary = dioramas[j]
			var opos: Vector3 = other.get("world_pos", Vector3.ZERO) as Vector3
			var ostamp: Dictionary = other.get("terrain_stamp", {}) as Dictionary
			var o_outer_r: float = float(ostamp.get("outer_radius_m", float(other.get("radius_m", 20.0))))
			var dist_xz: float = Vector2(wpos.x - opos.x, wpos.z - opos.z).length()
			if dist_xz < (outer_r + o_outer_r):
				pair_overlaps += 1

		var props: Array = d.get("hydrated_props", []) as Array
		_check(not props.is_empty(), "archetype %s hydrated >= 1 real prop" % arch)
		for p_v: Variant in props:
			var p: Dictionary = p_v as Dictionary
			var src: String = str(p.get("hydrated_from", "fallback"))
			if src in ["catalog", "m1_samples"]:
				real_glb_prop_count += 1
			else:
				fallback_prop_count += 1

		# Check terrain stamp interior vs exterior boundary fade
		if arch == "waterfall_plunge_gorge":
			var found_delta: bool = false
			var found_dry_basin: bool = false
			for ox: int in range(-8, 9, 2):
				for oz: int in range(-8, 9, 2):
					var td: Dictionary = _runtime.call("sample_terrain_delta", wpos.x + float(ox), wpos.z + float(oz)) as Dictionary
					if bool(td.get("has_stamp", false)) and absf(float(td.get("delta_y_m", 0.0))) > 0.2:
						found_delta = true
					if bool(td.get("is_dry_basin", false)):
						found_dry_basin = true
			_check(found_delta, "waterfall_plunge_gorge terrain stamp modifies interior elevation")
			_check(found_dry_basin, "waterfall_plunge_gorge carves dry watertight plunge basin")
			var outside_td: Dictionary = _runtime.call("sample_terrain_delta", wpos.x + outer_r + 1.0, wpos.z) as Dictionary
			_check(not bool(outside_td.get("has_stamp", true)) and is_equal_approx(float(outside_td.get("delta_y_m", 1.0)), 0.0), "terrain stamp fades cleanly to 0 outside outer_radius_m")

	for req_arch: String in REQUIRED_ARCHETYPES:
		_check(seen_archetypes.has(req_arch), "required archetype %s spawned and hydrated" % req_arch)

	_check(capital_overlaps == 0, "zero diorama overlaps with capital masks (got %d)" % capital_overlaps)
	_check(pair_overlaps == 0, "zero inter-diorama overlaps (got %d)" % pair_overlaps)
	_check(fallback_prop_count == 0, "zero fallback placeholder props across all 8 archetypes (got %d)" % fallback_prop_count)
	_check(real_glb_prop_count >= 20, "hydrated >= 20 real catalog GLB props across dioramas (got %d)" % real_glb_prop_count)

	# 4. Verify zero BoxMesh primitives anywhere in sculpted landforms or biome scatter
	#    and confirm sculpted archetype centerpiece + scatter ArrayMeshes actually built real surfaces.
	var box_count: int = _count_box_meshes_under(_runtime)
	_check(box_count == 0, "zero flat BoxMesh cubes in micro-landscape runtime (got %d)" % box_count)
	_check(int(attach_stats.get("sculpted_mesh_count", 0)) >= 20, "built >= 20 non-empty sculpted centerpiece/fixture ArrayMeshes (got %d)" % int(attach_stats.get("sculpted_mesh_count", 0)))

	# 5. Verify fluid sources, ecology zones, and real-catalog biome scatter
	var fluids: Array = _runtime.call("get_fluid_sources") as Array
	var eco_zones: Array = _runtime.call("get_ecology_spawn_zones") as Array
	var hcounts: Dictionary = attach_stats.get("hydration_counts", {}) as Dictionary
	_check(fluids.size() >= 4, "dioramas expose >= 4 runtime fluid_sources (got %d)" % fluids.size())
	_check(eco_zones.size() == dioramas.size(), "every diorama exports ecology_spawn_tags (%d)" % eco_zones.size())
	_check(int(hcounts.get("fallback", 1)) == 0, "overall runtime hydration has strictly 0 fallbacks (counts=%s)" % str(hcounts))
	_check(int(attach_stats.get("scatter_glb_count", 0)) >= 4, "biome scatter hydrated >= 4 real catalog GLBs (got %d)" % int(attach_stats.get("scatter_glb_count", 0)))
	_check(int(attach_stats.get("scatter_multimesh_count", 0)) >= 20, "biome scatter rendered >= 20 sculpted organic MultiMesh items (got %d)" % int(attach_stats.get("scatter_multimesh_count", 0)))


func _phase_1_jolt_physics_interactions_and_f5_save() -> void:
	if _runtime == null or not is_instance_valid(_runtime):
		return

	# 1. Verify live Jolt Physics 3D raycast hits sculpted terrain stamp collider
	var space: PhysicsDirectSpaceState3D = root.world_3d.direct_space_state
	var ray_from: Vector3 = Vector3(_probe_diorama_pos.x, _probe_diorama_pos.y + 40.0, _probe_diorama_pos.z)
	var ray_to: Vector3 = Vector3(_probe_diorama_pos.x, _probe_diorama_pos.y - 40.0, _probe_diorama_pos.z)
	var query: PhysicsRayQueryParameters3D = PhysicsRayQueryParameters3D.create(ray_from, ray_to)
	query.collide_with_bodies = true
	query.collide_with_areas = false
	var hit: Dictionary = space.intersect_ray(query)
	_check(not hit.is_empty(), "Jolt Physics 3D raycast hits sculpted diorama terrain collider")

	# 2. Interact with one shrine, one chest, one ore vein, and one campfire
	var inters: Array = _runtime.call("get_interactables") as Array
	_check(inters.size() >= 10, "dioramas expose >= 10 interactive anchors (got %d)" % inters.size())

	for rec: Dictionary in inters:
		var kind: String = str(rec.get("kind", ""))
		if kind == "shrine" and _tested_shrine_key.is_empty():
			_tested_shrine_key = {"d": str(rec["diorama_id"]), "a": str(rec["anchor_id"]), "pos": rec["world_pos"] as Vector3}
		elif kind == "chest" and _tested_chest_key.is_empty():
			_tested_chest_key = {"d": str(rec["diorama_id"]), "a": str(rec["anchor_id"])}
		elif kind == "ore_vein" and _tested_ore_key.is_empty():
			_tested_ore_key = {"d": str(rec["diorama_id"]), "a": str(rec["anchor_id"])}
		elif kind == "campfire" and _tested_campfire_key.is_empty():
			_tested_campfire_key = {"d": str(rec["diorama_id"]), "a": str(rec["anchor_id"])}

	_check(not _tested_shrine_key.is_empty(), "found interactive shrine anchor")
	_check(not _tested_chest_key.is_empty(), "found interactive chest anchor")
	_check(not _tested_ore_key.is_empty(), "found interactive ore_vein anchor")
	_check(not _tested_campfire_key.is_empty(), "found interactive campfire anchor")

	var digest_before: String = str(_runtime.call("get_state_digest"))
	if not _tested_shrine_key.is_empty():
		var r_shrine: Dictionary = _runtime.call("interact_nearest", _tested_shrine_key["pos"] as Vector3, 3.0) as Dictionary
		_check(bool(r_shrine.get("ok", false)) and str(r_shrine.get("state", "")) == "blessed", "shrine interaction transitions to blessed")
	if not _tested_chest_key.is_empty():
		var r_chest: Dictionary = _runtime.call("interact_anchor", str(_tested_chest_key["d"]), str(_tested_chest_key["a"])) as Dictionary
		_check(bool(r_chest.get("ok", false)) and str(r_chest.get("state", "")) == "opened", "chest interaction transitions to opened")
	if not _tested_ore_key.is_empty():
		var r_ore: Dictionary = _runtime.call("interact_anchor", str(_tested_ore_key["d"]), str(_tested_ore_key["a"])) as Dictionary
		_check(bool(r_ore.get("ok", false)) and str(r_ore.get("state", "")) == "mined", "ore_vein interaction transitions to mined")
	if not _tested_campfire_key.is_empty():
		var r_camp: Dictionary = _runtime.call("interact_anchor", str(_tested_campfire_key["d"]), str(_tested_campfire_key["a"])) as Dictionary
		_check(bool(r_camp.get("ok", false)) and str(r_camp.get("state", "")) == "extinguished", "campfire interaction toggles to extinguished")

	# 3. F5 Deterministic Snapshot Save
	_saved_json = str(_runtime.call("serialize_state_json"))
	_saved_digest = str(_runtime.call("get_state_digest"))
	_saved_diorama_count = (_runtime.call("get_dioramas") as Array).size()
	_saved_scatter_count = int((_runtime.call("get_stats") as Dictionary).get("scatter_total_count", 0))
	_check(_saved_json.length() > 1000, "F5 serialized micro-landscape snapshot JSON is non-empty (%d bytes)" % _saved_json.length())
	_check(not _saved_digest.is_empty() and _saved_digest != digest_before, "interactions mutate deterministic state digest")


func _phase_2_f9_restore_and_teardown() -> void:
	if _runtime != null and is_instance_valid(_runtime):
		_runtime.call("clear_world")
		if _runtime.get_parent() != null:
			_runtime.get_parent().remove_child(_runtime)
		_runtime.free()
		_runtime = null

	# F9 Restore into a brand-new SeedMicroLandscapeRuntime instance
	var restored_rt: Node3D = RUNTIME_SCRIPT.new() as Node3D
	restored_rt.name = "SeedMicroLandscapeRuntimeRestored"
	var restore_res: Dictionary = restored_rt.call("restore_state_json", _saved_json, _stage, _hydrator, true) as Dictionary

	_check(bool(restore_res.get("ok", false)), "F9 restore_state_json succeeded")
	_check(str(restore_res.get("restored_digest", "")) == _saved_digest, "F9 restored digest matches F5 saved digest exactly")
	_check(int(restore_res.get("diorama_count", 0)) == _saved_diorama_count, "F9 diorama count matches exactly (%d)" % _saved_diorama_count)
	_check(int(restore_res.get("scatter_total_count", 0)) == _saved_scatter_count, "F9 scatter count matches exactly (%d)" % _saved_scatter_count)
	_check(int(restore_res.get("restored_interactions", 0)) == 4, "F9 restored all 4 interaction records")

	var restored_inters: Array = restored_rt.call("get_interactables") as Array
	var state_map: Dictionary = {}
	for rec: Dictionary in restored_inters:
		state_map[str(rec.get("key", ""))] = str(rec.get("state", ""))

	if not _tested_shrine_key.is_empty():
		var k: String = "%s::%s" % [str(_tested_shrine_key["d"]), str(_tested_shrine_key["a"])]
		_check(str(state_map.get(k, "")) == "blessed", "F9 preserved shrine state = blessed")
	if not _tested_chest_key.is_empty():
		var k: String = "%s::%s" % [str(_tested_chest_key["d"]), str(_tested_chest_key["a"])]
		_check(str(state_map.get(k, "")) == "opened", "F9 preserved chest state = opened")
	if not _tested_ore_key.is_empty():
		var k: String = "%s::%s" % [str(_tested_ore_key["d"]), str(_tested_ore_key["a"])]
		_check(str(state_map.get(k, "")) == "mined", "F9 preserved ore_vein state = mined")
	if not _tested_campfire_key.is_empty():
		var k: String = "%s::%s" % [str(_tested_campfire_key["d"]), str(_tested_campfire_key["a"])]
		_check(str(state_map.get(k, "")) == "extinguished", "F9 preserved campfire state = extinguished")

	# Full teardown for 0-leak audit
	restored_rt.call("clear_world")
	if restored_rt.get_parent() != null:
		restored_rt.get_parent().remove_child(restored_rt)
	restored_rt.free()

	if _hydrator != null:
		_hydrator.call("clear_cache")
		_hydrator = null

	if _stage != null and is_instance_valid(_stage):
		root.remove_child(_stage)
		_stage.free()
		_stage = null


func _phase_3_verify_zero_leaks_and_finish() -> void:
	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(final_orphans <= _baseline_orphans, "0 orphan node leaks after teardown (baseline=%d final=%d)" % [_baseline_orphans, final_orphans])

	if _failures.is_empty():
		print(
			"PASS headless_v02_micro_landscape %d (dioramas=%d archetypes=%d glb_props=%d scatter_glb=%d scatter_mm=%d fluids=%d interactables=%d digest=%s)"
			% [
				_checks,
				int(_summary_stats.get("diorama_count", 0)),
				int(_summary_stats.get("archetype_diversity", 0)),
				int(_summary_stats.get("diorama_glb_prop_count", 0)),
				int(_summary_stats.get("scatter_glb_count", 0)),
				int(_summary_stats.get("scatter_multimesh_count", 0)),
				int(_summary_stats.get("fluid_source_count", 0)),
				int(_summary_stats.get("interactable_count", 0)),
				_saved_digest,
			]
		)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL headless_v02_micro_landscape: " + f)
		quit(1)
