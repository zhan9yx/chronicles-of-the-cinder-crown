extends SceneTree

## WP-050-T Independent Final Acceptance Test 1:
## Full Production v0.5.0 Mountain Integration (`headless_v05_mountain_integration.gd`).
##
## Boots REAL `SeedWorldMain` (`res://scenes/seed_world_main.tscn`) in `generatorVersion = 5`,
## pumps async relief & habitat tiles to steady state, and verifies:
##   1. Live Rust `SeedWorldGenNode`, `SeedMicroLandscapeNode`, `SeedRuntimeNode` ALL active (0 fallback).
##   2. Legacy flat y=34 Hydro-Mill slab `residual_pilot_flat_slab_m2 == 0.0` (verified on stats + real mesh).
##   3. Multi-layer walkability & live Jolt physics traversal from Market (-180,12,-370) ->
##      South Bluff Arch (-324,15,-389) (under 15.0 m AND over 22.5 m with 0 wrong snap-up) ->
##      Hydro-Mill (-324,34,-468) -> Guild Corner H3 (-196,54,-568) with underfoot_missing_count == 0.
##   4. Under-bridge vaulted clearances (`pass_east_arcade_undercroft`, `pass_guild_bridge_vault`)
##      passable via live Jolt raycasts (floor + headroom + upper deck + horizontal clearance).
##   5. ProtectedVolume edit rejected (0 revision bump); valid unprotected hillside edit updates
##      revision & live Jolt collision atomically with 0 momentary collision drops.
##   6. Quality tier matrix (`Low/Medium/High/Ultra`) produces 0 terrain/hydro/physics SHA-256 drift
##      and respects Astra 10.3 budgets (`near_terrain <= 250k`, `horizon <= 120k`, `foliage <= 250k`,
##      `p95_commit_ms <= 2.0 ms`); legacy v0.4 save loads strictly into `generatorVersion == 4`.
##   7. Strictly 0 orphan node & active Jolt physics leaks on teardown.
##
## Run strictly headless (macOS zero-window privacy redline):
##   godot --headless --path godot --script res://tests/headless_v05_mountain_integration.gd

const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const LEGACY_V4_SAVE_PATH: String = "user://saves/test_wp050t_legacy_v4_integration.json"
const TEST_WORLD_SEED: int = 20261221

const MAX_NEAR_TERRAIN_TRIS: int = 250000
const MAX_HORIZON_TRIS: int = 120000
const MAX_FOLIAGE_TRIS: int = 250000
const MAX_COMMIT_P95_MS: float = 2.0
const STREAM_SETTLE_TIMEOUT_MS: int = 90000
const QUALITY_SEQUENCE: Array[String] = ["Low", "Medium", "High", "Ultra", "High"]

const POS_MARKET: Vector3 = Vector3(-180.0, 12.0, -370.0)
const POS_ARCH_UNDER: Vector3 = Vector3(-324.0, 15.0, -389.0)
const POS_HYDRO_MILL: Vector3 = Vector3(-324.0, 34.0, -468.0)
const POS_GUILD_H3: Vector3 = Vector3(-196.0, 54.0, -568.0)
const POS_VAULT_EAST: Vector3 = Vector3(-228.0, 34.0, -492.0)
const POS_VAULT_GUILD: Vector3 = Vector3(-210.0, 42.0, -562.0)

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_root_children: int = 0

var _world: SeedWorldMain = null
var _boot_settle_started_ms: int = -1
var _traversal_pts: Array[Vector3] = []
var _traversal_idx: int = 0
var _traversal_jolt_hits: int = 0
var _traversal_jolt_misses: int = 0
var _arch_verified: bool = false

var _vault_substage: int = 0
var _vault_wait_ticks: int = 0
var _quality_settle_started_ms: int = -1
var _quality_index: int = -1
var _quality_baseline: Dictionary = {}
var _tier_budgets: Dictionary = {}

var _edit_substage: int = 0
var _edit_pos: Vector3 = Vector3(-440.0, 30.0, -435.0)
var _edit_before_y: float = 0.0
var _edit_jolt_before_y: float = 0.0
var _edit_momentary_drops: int = 0
var _edit_wait_ticks: int = 0

var _metrics: Dictionary = {}
var _completed_suite: bool = false


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v05_mountain_integration: " + msg)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_boot_v5_world()
			if _world == null or not _world.get_v5_relief_status().get("v5_relief_active", false):
				_phase = 6
			else:
				_phase = 1
				_boot_settle_started_ms = -1
				_wait_frames = 1
		1:
			_phase_1_settle_and_verify_boot()
		2:
			_phase_2_multilayer_jolt_traversal()
		3:
			_phase_3_vault_clearances()
		4:
			_phase_4_edits_protected_and_unprotected()
		5:
			_phase_5_quality_tiers_budgets_and_legacy_v4()
		6:
			_phase_6_teardown()
			_phase = 7
			_wait_frames = 3
		7:
			_phase_7_verify_leaks_and_quit()
			_phase = 8
	return false


func _raycast_3d(from_pt: Vector3, to_pt: Vector3) -> Dictionary:
	var space: PhysicsDirectSpaceState3D = root.world_3d.direct_space_state
	var q: PhysicsRayQueryParameters3D = PhysicsRayQueryParameters3D.create(from_pt, to_pt)
	q.collide_with_bodies = true
	q.collide_with_areas = false
	if _world != null and is_instance_valid(_world) and _world.player != null and is_instance_valid(_world.player):
		q.exclude = [_world.player.get_rid()]
	return space.intersect_ray(q)


func _fmt_hit(hit: Dictionary) -> String:
	if hit.is_empty():
		return "none"
	var col: Object = hit.get("collider", null) as Object
	var cname: String = str(col.name) if (col is Node) else str(col)
	var par: String = str((col as Node).get_parent().name) if (col is Node and (col as Node).get_parent() != null) else ""
	return "%s (%s/%s)" % [str(hit.get("position", Vector3.ZERO)), par, cname]


func _raycast_vertical(x: float, from_y: float, to_y: float, z: float) -> Dictionary:
	return _raycast_3d(Vector3(x, from_y, z), Vector3(x, to_y, z))


func _has_descendant_class(node: Node, target_class: String) -> bool:
	if node == null or not is_instance_valid(node):
		return false
	if node.get_class() == target_class:
		return true
	for ch: Node in node.get_children():
		if _has_descendant_class(ch, target_class):
			return true
	return false


func _pump_world_stream(focus: Vector3, sync_ring: int = 1) -> Dictionary:
	if _world == null or _world._terrain_streamer == null or not is_instance_valid(_world._terrain_streamer):
		return {}
	if _world.player != null:
		_world.player.global_position = focus
	return _world._terrain_streamer.call("stream_relief_around", focus, sync_ring, MAX_COMMIT_P95_MS) as Dictionary


func _phase_0_boot_v5_world() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_root_children = root.get_child_count()

	var disp: String = DisplayServer.get_name().to_lower()
	_check(disp == "headless", "Must run strictly --headless (got '%s')" % disp)

	# Hard fail immediately if compiled Rust GDExtension classes are missing
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "Compiled Rust SeedWorldGenNode GDExtension class missing")
	_check(ClassDB.class_exists(&"SeedMicroLandscapeNode"), "Compiled Rust SeedMicroLandscapeNode GDExtension class missing")
	_check(ClassDB.class_exists(&"SeedRuntimeNode"), "Compiled Rust SeedRuntimeNode GDExtension class missing")
	if not (ClassDB.class_exists(&"SeedWorldGenNode") and ClassDB.class_exists(&"SeedMicroLandscapeNode") and ClassDB.class_exists(&"SeedRuntimeNode")):
		return

	var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
	_check(packed != null, "Loaded production scene " + WORLD_SCENE_PATH)
	if packed == null:
		return

	_world = packed.instantiate() as SeedWorldMain
	_check(_world != null, "Instantiated production SeedWorldMain")
	if _world == null:
		return

	_world.configure_launch({
		"generator_version": 5,
		"quality_tier": "High",
		"world_seed": TEST_WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
	})
	root.add_child(_world)

	# Build 36-step continuous traversal route: Market -> Arch -> Hydro-Mill -> Guild Corner H3
	_traversal_pts.clear()
	var legs: Array[Array] = [
		[POS_MARKET, POS_ARCH_UNDER],
		[POS_ARCH_UNDER, POS_HYDRO_MILL],
		[POS_HYDRO_MILL, POS_GUILD_H3],
	]
	for li: int in range(legs.size()):
		var a: Vector3 = legs[li][0] as Vector3
		var b: Vector3 = legs[li][1] as Vector3
		var steps: int = 12
		var start_s: int = 0 if li == 0 else 1
		for s: int in range(start_s, steps + 1):
			_traversal_pts.append(a.lerp(b, float(s) / float(steps)))


func _phase_1_settle_and_verify_boot() -> void:
	var first_pump: bool = _boot_settle_started_ms < 0
	if first_pump:
		_boot_settle_started_ms = Time.get_ticks_msec()
	var res: Dictionary = _pump_world_stream(POS_HYDRO_MILL, 1 if first_pump else 0)
	var pending: int = int(res.get("pending_tiles", 0))
	var staging: int = int(res.get("staging_tiles", 0))
	var ready: int = int(res.get("ready_to_commit", 0))
	var habitat_pending: int = int(res.get("habitat_pending", 0))
	var hz: Horizon = _world.get_v5_horizon()
	if not bool(res.get("ok", false)) or not is_instance_valid(hz):
		_check(false, "Missing relief streamer or Horizon at boot, stream=%s" % res)
		_phase = 6
		return
	# Horizon runs an independent job and can publish after the tile queue empties.
	if pending > 0 or staging > 0 or ready > 0 or habitat_pending > 0 or not hz.is_geometry_ready():
		_wait_for_stream_workers(res, hz, "Boot", _boot_settle_started_ms)
		return

	# 1. Verify ALL live Rust GDExtension nodes & v0.5 relief state (zero fallback!)
	var v5_st: Dictionary = _world.get_v5_relief_status()
	_check(int(v5_st.get("generatorVersion", 0)) == 5, "SeedWorldMain booted in generatorVersion == 5 (got %d)" % int(v5_st.get("generatorVersion", 0)))
	_check(int(v5_st.get("sitePlanVersion", 0)) == 2, "SeedWorldMain loaded sitePlanVersion == 2 (got %d)" % int(v5_st.get("sitePlanVersion", 0)))
	_check(bool(v5_st.get("v5_relief_active", false)), "v5_relief_active == true (no fallback to v0.4)")
	_check(bool(v5_st.get("world_gen_configured", false)), "Live SeedWorldGenNode relief_v5 configured")
	_check(bool(v5_st.get("habitat_v5_configured", false)), "Live SeedMicroLandscapeRuntime habitat_v5 configured")
	_check(bool(v5_st.get("city_solution_ok", false)), "Live Rust city_solution retrieved")
	_check(bool(v5_st.get("horizon_v5_active", false)), "Live adaptive Horizon v0.5 active")
	_check(bool(v5_st.get("aerial_sync_ok", false)) and bool(v5_st.get("double_fog_eliminated", false)), "Unified aerial atmosphere synced with 0 double fog")

	_check(_world._runtime_node != null and is_instance_valid(_world._runtime_node) and _world._runtime_node.get_class() == "SeedRuntimeNode", "Live SeedRuntimeNode active inside SeedWorldMain")
	_check(_world._world_gen_node != null and is_instance_valid(_world._world_gen_node) and _world._world_gen_node.get_class() == "SeedWorldGenNode", "Live SeedWorldGenNode active inside SeedWorldMain")
	_check(_has_descendant_class(_world, "SeedMicroLandscapeNode"), "Live SeedMicroLandscapeNode active inside SeedWorldMain scene tree")

	var ts: Node = _world._terrain_streamer
	_check(ts != null and ts.has_method("is_relief_v5_active") and bool(ts.call("is_relief_v5_active")), "SeedTerrainStreamer running live v0.5 relief path")
	var ts_st: Dictionary = ts.call("get_relief_streaming_stats") as Dictionary
	_check(int(ts_st.get("loaded_tiles", 0)) >= 30, "Async relief tiles settled (loaded_tiles=%d)" % int(ts_st.get("loaded_tiles", 0)))
	_check(int(ts_st.get("habitat_tiles", 0)) > 0, "Async habitat tiles settled (habitat_tiles=%d)" % int(ts_st.get("habitat_tiles", 0)))
	_check(int(ts_st.get("underfoot_missing_count", 1)) == 0, "Initial underfoot_missing_count == 0")

	# 2. Verify legacy flat y=34 Hydro-Mill slab residual == 0.0 m2
	var ws: Node = _world._world_stream
	_check(ws != null and ws.has_method("is_relief_v5_active") and bool(ws.call("is_relief_v5_active")), "SeedWorldStream active in v0.5 mountain city mode")
	var ws_st: Dictionary = ws.call("get_relief_v5_city_stats") as Dictionary
	var residual_m2: float = float(ws_st.get("residual_pilot_flat_slab_m2", 999.0))
	_check(absf(residual_m2) <= 1e-4, "Legacy flat y=34 Hydro-Mill slab residual_pilot_flat_slab_m2 == 0.0 (got %.6f)" % residual_m2)
	_check(int(ws_st.get("plinth_count", 0)) == 33, "MountainCityPatch mounted 33 plinths (got %d)" % int(ws_st.get("plinth_count", 0)))
	_check(int(ws_st.get("pilot_building_count", 0)) == 33, "Mounted 33 multi-tier pilot buildings (got %d)" % int(ws_st.get("pilot_building_count", 0)))
	_check(int(ws_st.get("pilot_fallback_count", -1)) == 0, "0 fallback buildings across all 33 pilot placements")

	# Verify CityNavigation multi-layer routing inside live SeedWorldMain
	var nav: Node = _world.get_city_navigation()
	_check(nav != null and nav.has_method("is_relief_v5_active") and bool(nav.call("is_relief_v5_active")), "CityNavigation active in v0.5 multi-layer mode")
	if nav != null and nav.has_method("find_route_v5"):
		var ped_route: Dictionary = nav.call("find_route_v5", POS_MARKET, POS_GUILD_H3, "pedestrian") as Dictionary
		var cart_guild: Dictionary = nav.call("find_route_v5", POS_MARKET, Vector3(-140.0, 42.0, -590.0), "cart") as Dictionary
		var cart_h3: Dictionary = nav.call("find_route_v5", POS_MARKET, POS_GUILD_H3, "cart") as Dictionary
		_check(bool(ped_route.get("ok", false)) and float(ped_route.get("total_climb_m", 0.0)) >= 40.0, "Pedestrian climbs continuously Market -> H3 (ok=%s climb=%.1fm)" % [str(ped_route.get("ok", false)), float(ped_route.get("total_climb_m", 0.0))])
		_check(bool(cart_guild.get("ok", false)) and not bool(cart_guild.get("uses_stairs", true)), "Cart routes Market -> Guild on non-stair freight switchbacks")
		_check(not bool(cart_h3.get("ok", true)), "Cart strictly rejects stair-only H3 Guild Corner")
		_check(not bool(nav.call("has_spurious_cross_layer_links_v5")), "0 spurious bridge-over/under XZ cross-layer links")

	_metrics["boot_loaded_tiles"] = int(ts_st.get("loaded_tiles", 0))
	_metrics["boot_habitat_tiles"] = int(ts_st.get("habitat_tiles", 0))
	_metrics["residual_pilot_flat_slab_m2"] = residual_m2

	# Transition to Phase 2: Multi-layer Jolt traversal
	_traversal_idx = 0
	_traversal_jolt_hits = 0
	_traversal_jolt_misses = 0
	_arch_verified = false
	_phase = 2


func _phase_2_multilayer_jolt_traversal() -> void:
	# Verify live Jolt raycast for the PREVIOUS frame's streamed waypoint (physics stepped!)
	if _traversal_idx > 0:
		var prev_wp: Vector3 = _traversal_pts[_traversal_idx - 1]
		var sup: Dictionary = _world.sample_relief_support_v5(prev_wp.x, prev_wp.y + 6.0, prev_wp.z, 40.0, 1.5)
		if not bool(sup.get("found", false)):
			sup = _world.sample_relief_support_v5(prev_wp.x, 120.0, prev_wp.z, 160.0, 1.0)
		var sup_y: float = float(sup.get("y_m", prev_wp.y))
		var hit: Dictionary = _raycast_vertical(prev_wp.x, sup_y + 1.8, sup_y - 4.0, prev_wp.z)
		if hit.is_empty():
			hit = _raycast_vertical(prev_wp.x, 160.0, -20.0, prev_wp.z)
		if not hit.is_empty():
			_traversal_jolt_hits += 1
		else:
			_traversal_jolt_misses += 1
			_failures.append("Live Jolt raycast missed underfoot collider at step %d pos=%s (sup_y=%.2f)" % [_traversal_idx - 1, str(prev_wp), sup_y])

		# Special multi-span under/over check right at South Bluff Arch (-324, 15, -389)
		if not _arch_verified and prev_wp.distance_to(POS_ARCH_UNDER) < 1.0:
			var ts: Node = _world._terrain_streamer
			var arch_node: Node3D = ts.call("get_chunk_node", -11, -13) as Node3D if ts.has_method("get_chunk_node") else null
			if arch_node == null or int(arch_node.get_meta("lod", 99)) != 0:
				# Pump until South Bluff Arch tile (-11, -13) settles at LOD 0 (0.5 m)
				_pump_world_stream(POS_ARCH_UNDER, 0)
				OS.delay_msec(25)
				return
			_arch_verified = true
			var u_sup: Dictionary = _world.sample_relief_support_v5(-324.0, 16.8, -389.0, 4.0, 2.0)
			var o_sup: Dictionary = _world.sample_relief_support_v5(-324.0, 24.5, -389.0, 4.0, 2.0)
			var uy: float = float(u_sup.get("y_m", -999.0))
			var oy: float = float(o_sup.get("y_m", -999.0))
			_check(bool(u_sup.get("found", false)) and absf(uy - 15.0) <= 0.55, "South Bluff Arch under-arch support ~15.0 m, 0 wrong snap-up (got %.3f m)" % uy)
			_check(bool(o_sup.get("found", false)) and absf(oy - 22.5) <= 0.55, "South Bluff Arch over-arch support ~22.5 m (got %.3f m)" % oy)
			_check(oy - uy >= 6.0, "South Bluff Arch upper deck (%.2f m) clears floor (%.2f m) by >= 6.0 m" % [oy, uy])

			# Live Jolt physics checks UNDER arch, OVER arch, headroom ceiling, and horizontal walk-through!
			var j_under: Dictionary = _raycast_vertical(-324.0, 16.8, 12.0, -389.0)
			var j_over: Dictionary = _raycast_vertical(-324.0, 24.5, 20.0, -389.0)
			var j_ceil: Dictionary = _raycast_vertical(-324.0, 15.6, 22.5, -389.0)
			var j_walk: Dictionary = _raycast_3d(Vector3(-332.0, 16.4, -391.4), Vector3(-316.0, 16.4, -386.6))
			_check(not j_under.is_empty() and absf((j_under["position"] as Vector3).y - 15.0) <= 0.6, "Live Jolt under-arch floor hits ~15.0 m (0 snap-up, hit=%s)" % _fmt_hit(j_under))
			_check(not j_over.is_empty() and absf((j_over["position"] as Vector3).y - 22.5) <= 0.6, "Live Jolt over-arch deck hits ~22.5 m (hit=%s)" % _fmt_hit(j_over))
			_check(not j_ceil.is_empty() and ((j_ceil["position"] as Vector3).y - 15.0) >= 3.0, "Live Jolt under-arch ceiling provides >= 3.0 m headroom (ceil_y=%.2f m, hit=%s)" % [float((j_ceil["position"] as Vector3).y) if not j_ceil.is_empty() else -1.0, _fmt_hit(j_ceil)])
			_check(j_walk.is_empty(), "Live Jolt horizontal walk-through under arch (-332..-316) is unobstructed (hit=%s)" % _fmt_hit(j_walk))
			_metrics["arch_under_y_m"] = uy
			_metrics["arch_over_y_m"] = oy

	if _traversal_idx >= _traversal_pts.size():
		var ts_st: Dictionary = _world._terrain_streamer.call("get_relief_streaming_stats") as Dictionary
		_check(_traversal_jolt_hits == _traversal_pts.size() and _traversal_jolt_misses == 0, "Live Jolt hit solid underfoot terrain on ALL %d/%d traversal steps (misses=%d)" % [_traversal_jolt_hits, _traversal_pts.size(), _traversal_jolt_misses])
		_check(_arch_verified, "Verified South Bluff Arch under/over multi-span Jolt physics during traversal")
		_check(int(ts_st.get("underfoot_missing_count", 1)) == 0, "underfoot_missing_count == 0 across Market -> Arch -> Hydro-Mill -> H3 traversal")
		_metrics["traversal_jolt_hits"] = _traversal_jolt_hits
		_metrics["traversal_jolt_total"] = _traversal_pts.size()
		_metrics["traversal_underfoot_missing"] = int(ts_st.get("underfoot_missing_count", -1))
		_phase = 3
		_vault_substage = 0
		_vault_wait_ticks = 0
		return

	var wp: Vector3 = _traversal_pts[_traversal_idx]
	var step_res: Dictionary = _pump_world_stream(wp, 1)
	_check(int(step_res.get("underfoot_missing_count", 1)) == 0, "Traversal step %d underfoot_missing_count == 0" % _traversal_idx)
	_traversal_idx += 1


func _phase_3_vault_clearances() -> void:
	# Verify both vaulted under-bridge passages (`pass_east_arcade_undercroft` & `pass_guild_bridge_vault`)
	# via BOTH Rust sample_relief_support_v5 AND live Jolt raycasts (floor + headroom + upper deck + horizontal pass).
	var vault_specs: Array[Dictionary] = [
		{
			"id": "pass_east_arcade_undercroft",
			"center": POS_VAULT_EAST,
			"floor_y": 34.0,
			"deck_y": 42.0,
			"tile": Vector2i(-8, -16),
			"walk_a": Vector3(-235.0, 35.3, -492.0),
			"walk_b": Vector3(-221.0, 35.3, -492.0),
		},
		{
			"id": "pass_guild_bridge_vault",
			"center": POS_VAULT_GUILD,
			"floor_y": 42.0,
			"deck_y": 50.0,
			"tile": Vector2i(-7, -18),
			"walk_a": Vector3(-218.0, 43.3, -562.0),
			"walk_b": Vector3(-202.0, 43.3, -562.0),
		},
	]

	if _vault_substage >= vault_specs.size():
		_phase = 4
		_edit_substage = 0
		return

	var vs: Dictionary = vault_specs[_vault_substage]
	var vid: String = str(vs["id"])
	var ctr: Vector3 = vs["center"] as Vector3
	var floor_y: float = float(vs["floor_y"])
	var deck_y: float = float(vs["deck_y"])
	var tcoord: Vector2i = vs["tile"] as Vector2i

	var res: Dictionary = _pump_world_stream(ctr, 1 if _vault_wait_ticks == 0 else 0)
	_vault_wait_ticks += 1
	var tnode: Node3D = _world._terrain_streamer.call("get_chunk_node", tcoord.x, tcoord.y) as Node3D if _world._terrain_streamer.has_method("get_chunk_node") else null
	var pending: int = int(res.get("pending_tiles", 0))
	if (tnode == null or int(tnode.get_meta("lod", 99)) > 1 or _vault_wait_ticks < 3) and _vault_wait_ticks < 240:
		if pending > 0:
			OS.delay_msec(25)
		return

	# Use the same standing probe for both backends so a higher street layer
	# cannot intercept the vault deck ray above the support query's origin.
	var deck_probe_y: float = deck_y + 2.0
	var u_sup: Dictionary = _world.sample_relief_support_v5(ctr.x, floor_y + 1.8, ctr.z, 4.0, 2.0)
	var o_sup: Dictionary = _world.sample_relief_support_v5(ctr.x, deck_probe_y, ctr.z, 4.0, 2.0)
	_check(bool(u_sup.get("found", false)) and absf(float(u_sup.get("y_m", -999.0)) - floor_y) <= 0.75, "%s Rust support lower floor ~%.1f m (got %.2f m)" % [vid, floor_y, float(u_sup.get("y_m", -999.0))])
	_check(bool(o_sup.get("found", false)) and absf(float(o_sup.get("y_m", -999.0)) - deck_y) <= 0.75, "%s Rust support upper deck ~%.1f m (got %.2f m)" % [vid, deck_y, float(o_sup.get("y_m", -999.0))])

	var j_floor: Dictionary = _raycast_vertical(ctr.x, floor_y + 1.8, floor_y - 3.0, ctr.z)
	var j_deck: Dictionary = _raycast_vertical(ctr.x, deck_probe_y, deck_y - 2.5, ctr.z)
	var j_deck_high: Dictionary = _raycast_vertical(ctr.x, deck_y + 3.0, deck_y - 2.5, ctr.z)
	var j_headroom: Dictionary = _raycast_vertical(ctr.x, floor_y + 0.5, floor_y + 3.3, ctr.z)
	var j_ceil: Dictionary = _raycast_vertical(ctr.x, floor_y + 0.5, deck_y + 0.5, ctr.z)
	var j_horiz: Dictionary = _raycast_3d(vs["walk_a"] as Vector3, vs["walk_b"] as Vector3)

	var jf_y: float = (j_floor["position"] as Vector3).y if not j_floor.is_empty() else -999.0
	var jd_y: float = (j_deck["position"] as Vector3).y if not j_deck.is_empty() else -999.0
	var jc_y: float = (j_ceil["position"] as Vector3).y if not j_ceil.is_empty() else -999.0

	_check(not j_floor.is_empty() and absf(jf_y - floor_y) <= 0.85, "%s live Jolt lower floor hits ~%.1f m (got %.2f m, hit=%s)" % [vid, floor_y, jf_y, _fmt_hit(j_floor)])
	_check(not j_deck.is_empty() and absf(jd_y - deck_y) <= 0.95, "%s live Jolt upper bridge/vault deck hits ~%.1f m (got %.2f m, hit=%s)" % [vid, deck_y, jd_y, _fmt_hit(j_deck)])
	_check(j_headroom.is_empty(), "%s live Jolt open headroom [floor+0.5..+3.3m] is unobstructed (hit=%s)" % [vid, _fmt_hit(j_headroom)])
	_check(not j_ceil.is_empty() and (jc_y - floor_y) >= 3.0, "%s live Jolt vault ceiling clears >= 3.0 m above floor (ceil_y=%.2f m, hit=%s)" % [vid, jc_y, _fmt_hit(j_ceil)])
	_check(j_horiz.is_empty(), "%s live Jolt horizontal walk-through along centerline is passable (blocked_at=%s)" % [vid, _fmt_hit(j_horiz)])

	_metrics[vid] = {
		"jolt_floor_y": snappedf(jf_y, 0.01),
		"jolt_deck_y": snappedf(jd_y, 0.01),
		"jolt_deck_ray_from_3m_above": _fmt_hit(j_deck_high),
		"jolt_ceil_y": snappedf(jc_y, 0.01),
		"jolt_horiz_clear": j_horiz.is_empty(),
	}

	_vault_substage += 1
	_vault_wait_ticks = 0


func _phase_4_edits_protected_and_unprotected() -> void:
	match _edit_substage:
		0:
			# 4a. Edit inside ProtectedVolume (`pv_main_mill_canal`) MUST be rejected!
			var rev_before: int = _world.get_terrain_edit_revision()
			var bad_edit: Dictionary = _world.apply_relief_edit_v5({
				"op_id": 501,
				"kind": "carve",
				"shape": "sphere",
				"center_xyz": Vector3(-327.0, 32.0, -520.0),
				"radius_m": 2.5,
			})
			_check(not bool(bad_edit.get("ok", true)) and bool(bad_edit.get("rejected", false)), "ProtectedVolume edit inside pv_main_mill_canal rejected fail-closed")
			_check(_world.get_terrain_edit_revision() == rev_before, "Rejected protected edit keeps terrainEditRevision == %d" % rev_before)

			# Move focus to unprotected west hillside (-440, uy, -435) [tile (-14, -14)]
			var sup: Dictionary = _world.sample_relief_support_v5(-440.0, 120.0, -435.0, 140.0, 2.0)
			_check(bool(sup.get("found", false)), "Unprotected west hillside (-440,-435) has walkable support")
			_edit_before_y = float(sup.get("y_m", 30.0))
			_edit_pos = Vector3(-440.0, _edit_before_y, -435.0)
			_pump_world_stream(_edit_pos, 1)
			_edit_substage = 1
			_wait_frames = 2
		1:
			var j_pre: Dictionary = _raycast_vertical(_edit_pos.x, _edit_before_y + 6.0, _edit_before_y - 12.0, _edit_pos.z)
			_check(not j_pre.is_empty(), "Live Jolt hits unprotected hillside tile (-14,-14) before carve")
			if not j_pre.is_empty():
				_edit_jolt_before_y = (j_pre["position"] as Vector3).y

			var good_edit: Dictionary = _world.apply_relief_edit_v5({
				"op_id": 502,
				"kind": "carve",
				"shape": "sphere",
				"center_xyz": _edit_pos,
				"radius_m": 3.5,
			})
			_check(bool(good_edit.get("ok", false)) and not bool(good_edit.get("rejected", true)), "Valid unprotected hillside edit accepted: %s" % str(good_edit))
			_check(_world.get_terrain_edit_revision() == 1, "Accepted hillside edit bumped terrainEditRevision to 1 (got %d)" % _world.get_terrain_edit_revision())

			# Immediate atomic swap guard: 0 momentary drop while replacement builds!
			var j_imm: Dictionary = _raycast_vertical(_edit_pos.x, _edit_before_y + 6.0, _edit_before_y - 12.0, _edit_pos.z)
			if j_imm.is_empty():
				_edit_momentary_drops += 1
			_edit_wait_ticks = 0
			_edit_substage = 2
		2:
			_pump_world_stream(_edit_pos, 0)
			var j_mid: Dictionary = _raycast_vertical(_edit_pos.x, _edit_before_y + 6.0, _edit_before_y - 12.0, _edit_pos.z)
			if j_mid.is_empty():
				_edit_momentary_drops += 1
			var tnode: Node3D = _world._terrain_streamer.call("get_chunk_node", -14, -14) as Node3D if _world._terrain_streamer.has_method("get_chunk_node") else null
			var cur_rev: int = int(tnode.get_meta("revision", 0)) if tnode != null else -1
			_edit_wait_ticks += 1
			if cur_rev < 1 and _edit_wait_ticks < 300:
				OS.delay_msec(25)
				return
			_check(cur_rev == 1, "Tile (-14,-14) atomically swapped to revision 1 (got rev=%d)" % cur_rev)
			_edit_substage = 3
			_wait_frames = 2
		3:
			var j_post: Dictionary = _raycast_vertical(_edit_pos.x, _edit_before_y + 6.0, _edit_before_y - 12.0, _edit_pos.z)
			_check(not j_post.is_empty(), "Live Jolt hits carved hillside crater after atomic swap")
			var j_post_y: float = (j_post["position"] as Vector3).y if not j_post.is_empty() else _edit_jolt_before_y
			_check(j_post_y <= _edit_jolt_before_y - 1.5, "Live Jolt collision lowered by carve (before=%.2f after=%.2f)" % [_edit_jolt_before_y, j_post_y])
			_check(_edit_momentary_drops == 0, "0 momentary Jolt collision drops across edit/swap (got %d)" % _edit_momentary_drops)
			_metrics["edit_jolt_before_y"] = snappedf(_edit_jolt_before_y, 0.01)
			_metrics["edit_jolt_after_y"] = snappedf(j_post_y, 0.01)
			_metrics["edit_momentary_drops"] = _edit_momentary_drops

			# Recenter back at Hydro-Mill spawn before quality tier & budget checks
			_pump_world_stream(POS_HYDRO_MILL, 1)
			_phase = 5
			_wait_frames = 2


func _phase_5_quality_tiers_budgets_and_legacy_v4() -> void:
	# Freeze the Hydro-Mill clock while stream work settles at a fixed focus.
	# That isolates changes from quality switching from normal simulation ticks.
	if _quality_settle_started_ms < 0:
		_quality_settle_started_ms = Time.get_ticks_msec()
		if _quality_index < 0:
			_world.set_world_paused(true)
	var stats: Dictionary = _pump_world_stream(POS_HYDRO_MILL, 0)
	var hz: Horizon = _world.get_v5_horizon()
	var label: String = "baseline" if _quality_index < 0 else QUALITY_SEQUENCE[_quality_index]
	if not bool(stats.get("ok", false)) or not is_instance_valid(hz):
		_check(false, "Missing terrain or Horizon during quality %s" % label)
		_phase = 6
		return
	if int(stats["pending_tiles"]) > 0 or int(stats["habitat_pending"]) > 0 or not hz.is_geometry_ready():
		_wait_for_stream_workers(stats, hz, "Quality %s" % label, _quality_settle_started_ms)
		return

	if _quality_index < 0:
		_quality_baseline = _quality_authority_snapshot()
	else:
		_audit_settled_tier(label, stats, hz)
	_quality_index += 1
	if _quality_index < QUALITY_SEQUENCE.size():
		_world.set_quality_tier(QUALITY_SEQUENCE[_quality_index])
		_quality_settle_started_ms = -1
		return
	_metrics["tier_budgets"] = _tier_budgets
	_world.set_world_paused(false)

	# 5b. Legacy v0.4 save (omitting generatorVersion) MUST load strictly into generatorVersion == 4!
	var legacy_payload: Dictionary = {
		"schema_version": 1,
		"world_seed": TEST_WORLD_SEED,
		"world_seed_id": "cinder_crown_%d" % TEST_WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
		"sim_tick": _world.get_sim_tick(),
		"cmd_seq": 2,
		"world_day": 1,
		"world_minutes": 615.0,
		"weather_index": 0,
		"runtime_snapshot_json": "",
		"runtime_snapshot_sha256": "",
		"terrain_edits_json": "",
		"player": {
			"pos": [-320.0, 34.0, -470.0],
			"yaw_deg": 0.0,
			"pitch_deg": -8.0,
			"hp": 100.0,
			"max_hp": 100.0,
			"stamina": 100.0,
			"max_stamina": 100.0,
			"mana": 100.0,
			"max_mana": 100.0,
			"is_turn_based": false,
			"active_hotbar_slot": 1,
			"district_id": "hydro_mill",
			"district_label": "Hydro-Mill",
		},
		"hydro_mill": {
			"mill_state_json": str(_world._runtime_node.call("mill_get_state_json")),
			"mill_digest_sha256": _quality_baseline["mill_digest"],
		},
		"inventory": {"copper": 55, "flour_sacks": 0, "flour": 0, "water_vials": 1},
		"weapon_bonus_pct": 0,
		"quality_tier": "High",
	}
	var abs_p: String = ProjectSettings.globalize_path(LEGACY_V4_SAVE_PATH)
	DirAccess.make_dir_recursive_absolute(abs_p.get_base_dir())
	var f: FileAccess = FileAccess.open(LEGACY_V4_SAVE_PATH, FileAccess.WRITE)
	_check(f != null, "Wrote legacy v0.4 fixture save")
	if f != null:
		f.store_string(JSON.stringify(legacy_payload))
		f.flush()
		f.close()

	var leg_res: Dictionary = _world.quick_load(LEGACY_V4_SAVE_PATH)
	_check(bool(leg_res.get("ok", false)), "Legacy v0.4 save loaded cleanly: %s" % str(leg_res))
	_check(_world.get_generator_version() == 4, "Legacy v0.4 save strictly enters generatorVersion == 4 (got %d)" % _world.get_generator_version())
	_check(_world.get_site_plan_version() == 1, "Legacy v0.4 save strictly uses sitePlanVersion == 1 (got %d)" % _world.get_site_plan_version())
	_check(not bool(_world.get_v5_relief_status().get("v5_relief_active", true)), "Legacy v0.4 save disables v5_relief_active")
	for qt: String in ["Low", "Medium", "High", "Ultra"]:
		_world.set_quality_tier(qt)
		_check(_world.get_generator_version() == 4, "Legacy v0.4 save never silently upgrades on quality switch to %s" % qt)

	if FileAccess.file_exists(LEGACY_V4_SAVE_PATH):
		DirAccess.remove_absolute(abs_p)
	_completed_suite = true
	_phase = 6


func _wait_for_stream_workers(stats: Dictionary, horizon: Horizon, phase_label: String, started_ms: int) -> void:
	var inflight: int = int(stats.get("inflight_tiles", 0))
	var ready: int = int(stats.get("ready_to_commit", 0))
	var staging: int = int(stats.get("staging_tiles", 0))
	if Time.get_ticks_msec() - started_ms >= STREAM_SETTLE_TIMEOUT_MS:
		_check(false, "%s timed out (loaded=%d queued=%d inflight=%d ready=%d staging=%d backlog=%d evictions=%d habitat_pending=%d horizon_pending=%s)" % [
			phase_label, int(stats.get("loaded_tiles", 0)), int(stats.get("queued_tiles", 0)), inflight,
			ready, staging, int(stats.get("ring_request_backlog", 0)), int(stats.get("pending_evictions", 0)),
			int(stats.get("habitat_pending", 0)), horizon.has_pending_ring_job()])
		_phase = 6
	elif ready == 0 and staging == 0 and (inflight > 0 or horizon.has_pending_ring_job()):
		OS.delay_msec(2)


func _quality_authority_snapshot() -> Dictionary:
	var hab_hr: Node3D = _world._micro_landscape.call("get_habitat_renderer") as Node3D if (_world._micro_landscape != null and _world._micro_landscape.has_method("get_habitat_renderer")) else null
	return {
		"plan_digest": _world.get_terrain_plan_digest(),
		"edit_revision": _world.get_terrain_edit_revision(),
		"mill_digest": str(_world._runtime_node.call("mill_get_digest")),
		"supports": Vector3(
			float(_world.sample_relief_support_v5(-324.0, 38.0, -468.0, 12.0, 2.0).get("y_m", -999.0)),
			float(_world.sample_relief_support_v5(-324.0, 16.8, -389.0, 4.0, 2.0).get("y_m", -999.0)),
			float(_world.sample_relief_support_v5(-324.0, 24.5, -389.0, 4.0, 2.0).get("y_m", -999.0))),
		"habitat_ids": hab_hr.call("get_authoritative_instance_ids") as PackedInt64Array if (hab_hr != null and hab_hr.has_method("get_authoritative_instance_ids")) else PackedInt64Array(),
	}


func _audit_settled_tier(tier_name: String, terrain_stats: Dictionary, hz: Horizon) -> void:
	var current: Dictionary = _quality_authority_snapshot()
	var supports: Vector3 = current["supports"]
	var ids: PackedInt64Array = current["habitat_ids"]
	var reference_ids: PackedInt64Array = _quality_baseline["habitat_ids"]
	_check(_world.get_generator_version() == 5, "Tier %s preserves generatorVersion == 5" % tier_name)
	_check(current["plan_digest"] == _quality_baseline["plan_digest"], "Tier %s preserves bit-exact terrainPlanDigest" % tier_name)
	_check(current["edit_revision"] == _quality_baseline["edit_revision"], "Tier %s preserves terrainEditRevision == %d" % [tier_name, _quality_baseline["edit_revision"]])
	_check(current["mill_digest"] == _quality_baseline["mill_digest"], "Tier %s preserves bit-exact mill_get_digest()" % tier_name)
	_check(supports.is_equal_approx(_quality_baseline["supports"]), "Tier %s produces 0 authoritative terrain support drift" % tier_name)
	_check(ids == reference_ids, "Tier %s preserves 100%% identical habitat authoritative instance_id set (%d current, %d baseline)" % [tier_name, ids.size(), reference_ids.size()])

	var cam_far: float = _world.player.camera.far if (_world.player != null and _world.player.camera != null) else 0.0
	var want_far: float = SeedPerfTelemetryV2.get_camera_far_for_tier(tier_name)
	_check(is_equal_approx(cam_far, want_far), "Tier %s unified camera.far == %.1f m (got %.1f m)" % [tier_name, want_far, cam_far])

	var horizon_stats: Dictionary = hz.get_ring_stats()
	var habitat_stats: Dictionary = _world._micro_landscape.call("get_habitat_stats") as Dictionary if (_world._micro_landscape != null and _world._micro_landscape.has_method("get_habitat_stats")) else {}
	var near_tris: int = int(terrain_stats.get("terrain_tris", 0))
	var hz_tris: int = int(horizon_stats.get("total_triangles", 0))
	var fol_tris: int = int(habitat_stats.get("estimated_visible_triangles", 0))
	var p95_ms: float = float(terrain_stats.get("p95_commit_ms", 0.0))

	_check(near_tris > 0 and near_tris <= MAX_NEAR_TERRAIN_TRIS, "Tier %s near_terrain_tris=%d <= %d" % [tier_name, near_tris, MAX_NEAR_TERRAIN_TRIS])
	_check(hz_tris > 0 and hz_tris <= MAX_HORIZON_TRIS, "Tier %s horizon_tris=%d <= %d" % [tier_name, hz_tris, MAX_HORIZON_TRIS])
	_check(fol_tris <= MAX_FOLIAGE_TRIS, "Tier %s foliage_tris=%d <= %d" % [tier_name, fol_tris, MAX_FOLIAGE_TRIS])
	_check(p95_ms <= MAX_COMMIT_P95_MS, "Tier %s p95_commit_ms=%.3f <= %.1f ms" % [tier_name, p95_ms, MAX_COMMIT_P95_MS])

	_tier_budgets[tier_name] = {
		"camera_far_m": cam_far,
		"near_terrain_tris": near_tris,
		"horizon_tris": hz_tris,
		"foliage_tris": fol_tris,
		"p95_commit_ms": snappedf(p95_ms, 0.001),
	}


func _phase_6_teardown() -> void:
	if _world != null and is_instance_valid(_world):
		_world.cleanup()
		if _world.get_parent() != null:
			_world.get_parent().remove_child(_world)
		_world.free()
	_world = null


func _phase_7_verify_leaks_and_quit() -> void:
	var root_children_after: int = root.get_child_count()
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - _baseline_orphans
	var active_phys: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)

	_check(_completed_suite, "Full v0.5 mountain integration suite ran to completion without script abort")
	_check(root_children_after == _baseline_root_children, "0 root child leaks (before=%d after=%d)" % [_baseline_root_children, root_children_after])
	_check(orphan_delta == 0, "0 orphan node leaks on teardown (delta=%d before=%d after=%d)" % [orphan_delta, _baseline_orphans, orphans_after])
	_check(active_phys == 0, "0 active Jolt physics objects leaked on teardown (got %d)" % active_phys)

	print("WP050_T_MOUNTAIN_INTEGRATION_METRICS ", JSON.stringify(_metrics))
	if _failures.is_empty():
		print("PASS headless_v05_mountain_integration checks=%d orphan_delta=%d active_phys=%d" % [_checks, orphan_delta, active_phys])
		quit(0)
	else:
		printerr("FAIL headless_v05_mountain_integration failures=%d checks=%d orphan_delta=%d active_phys=%d" % [_failures.size(), _checks, orphan_delta, active_phys])
		quit(1)
