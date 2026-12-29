extends SceneTree

## Strictly-headless verification suite for City & Outside-City Wilderness Richness Live Wiring.
##
## Executes strictly under:
##   godot --headless --path godot --script res://tests/headless_city_wilderness_richness.gd
##
## Proves:
## 1. v0.5/v0.7 default mode mounts ALL 8 Rust causal wilderness dioramas + 72 biome scatter
##    items alongside configure_habitat_v5(), with 0 road-boulder intrusions, 0 double fog,
##    and cast_shadow = OFF on distant scatter MultiMeshes.
## 2. SeedPropDresser (WP-PROP-03) + RoomStream are LIVE in Capital with use_prop_placement_v7 = true,
##    strictly <= 5 static draw calls/district, surface loot chests hydrated (0 fallbacks), and
##    < 28m / > 34m interior hydration hysteresis working cleanly.
## 3. Outside-city dynamic wilderness chunks (SeedCatalogSpawnerRegistry + SeedPropDresser)
##    never spawn inside Capital, hydrate across multiple outer regions with <= 5 static draw
##    calls/chunk, dehydrate cleanly when the player leaves (0 memory creep), and preserve
##    bit-exact layout digests across Low/Medium/High/Ultra tiers and F5/F9 save/load.
## 4. Steady-state _process stays strictly < 12 ms and teardown leaks 0 orphans & 0 physics objects.

const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const TEST_WORLD_SEED: int = 20261221
const TEST_SAVE_PATH: String = "user://saves/city_wilderness_richness_test_save.json"

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_root_children: int = 0
var _baseline_phys_active: int = 0

var _world: SeedWorldMain = null
var _summary: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_city_wilderness_richness: " + msg)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_boot_world()
			_phase = 1
			_wait_frames = 2
		1:
			_phase_1_verify_wilderness_dioramas_and_capital_prop_dresser()
			_phase = 2
			_wait_frames = 1
		2:
			_phase_2_verify_outside_city_wilderness_streaming_and_hysteresis()
			_phase = 3
			_wait_frames = 1
		3:
			_phase_3_verify_tiers_saveload_and_process_budget()
			_phase = 4
			_wait_frames = 2
		4:
			_phase_4_teardown_and_leak_audit()
			_phase = 5
	return false


func _phase_0_boot_world() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_root_children = root.get_child_count()
	_baseline_phys_active = int(Performance.get_monitor(Performance.PHYSICS_3D_ACTIVE_OBJECTS))

	_check(
		DisplayServer.get_name().to_lower() == "headless",
		"Must execute strictly --headless (display=%s)" % DisplayServer.get_name()
	)
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "Rust SeedWorldGenNode loaded")
	_check(ClassDB.class_exists(&"SeedMicroLandscapeNode"), "Rust SeedMicroLandscapeNode loaded")
	_check(ClassDB.class_exists(&"SeedPropPlacementNode"), "Rust SeedPropPlacementNode loaded")

	var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
	_check(packed != null, "Loaded scene " + WORLD_SCENE_PATH)
	if packed == null:
		_phase = 4
		return

	_world = packed.instantiate() as SeedWorldMain
	_check(_world != null, "Instantiated SeedWorldMain")
	if _world == null:
		_phase = 4
		return

	_world.configure_launch({
		"generator_version": 5,
		"quality_tier": "High",
		"world_seed": TEST_WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
		"save_path": TEST_SAVE_PATH,
	})
	root.add_child(_world)
	var actions: Dictionary = _world.hud.get_freeport_ui_metadata()
	_check(actions.available_hotbar_slots == 9 and not actions.can_end_turn, "Live HUD exposes only connected world actions")


func _phase_1_verify_wilderness_dioramas_and_capital_prop_dresser() -> void:
	if _world == null or not is_instance_valid(_world):
		return

	var rich: Dictionary = _world.get_city_wilderness_richness_status()
	var v02: Dictionary = _world.get_v02_status()
	var v06: Dictionary = _world.get_v6_composition_status()
	var hyd: Dictionary = _world.get_hydration_summary()
	var site: Dictionary = _world.get("_v7_site_solution")
	var drawn: Dictionary = _world.get_city_composition_runtime().get_composition_packet()
	_check(int(drawn.get("schema_version", 0)) == 7 and drawn.get("packet_hash", "") == site.get("digest_hex", "missing"), "Desktop consumes the solved site's draw packet")
	_check(drawn.get("buildings", []) == site.get("buildings", []) and not site.get("buildings", []).is_empty(), "Site and scene use the same ordered placements, bounds and uniform scales")
	var batch_entries := {}
	for cluster: Dictionary in drawn.get("hlod_clusters", []):
		for batch: Dictionary in cluster.get("asset_batches", []):
			for pid: String in batch.placement_ids:
				batch_entries[pid] = batch.entry_id
	var coherent := not batch_entries.is_empty()
	var planned_ids := {}
	for house: Dictionary in drawn.get("buildings", []):
		coherent = coherent and batch_entries.get(house.placement_id) == house.entry_id
		planned_ids[house.placement_id] = true
	_check(coherent, "Every solved roof-sea placement is present in its actual HLOD batch")
	var patch := _world.get_city_composition_runtime().get_city_patch()
	var rejected := {}
	var visible_ids := {}
	for refusal: Dictionary in patch.get_meta("rejected_plinths", []):
		rejected[refusal.placement_id] = true
	var instances_match := true
	for block: Node in patch.get_node("UrbanBlocks").get_children():
		for batch: Node in block.get_children():
			if batch is MultiMeshInstance3D:
				var ids: Array = batch.get_meta("instance_placement_ids", [])
				instances_match = instances_match and ids.size() == batch.multimesh.instance_count and batch.get_meta("instance_transforms_12", []).size() == 12 * ids.size()
				for pid: String in ids:
					visible_ids[pid] = batch.get_meta("entry_id")
	for house: Dictionary in drawn.buildings:
		var pid: String = house.placement_id
		instances_match = instances_match and (not visible_ids.has(pid) if rejected.has(pid) else visible_ids.get(pid) == house.entry_id)
	_check(instances_match and visible_ids.size() + rejected.size() == drawn.buildings.size(), "No rejected plinth is drawn, no accepted house is lost")
	var export_ok := true
	for anchor: Node in patch.get_node("SnapshotGlbAnchors/UrbanBlockBuildings").get_children():
		export_ok = export_ok and visible_ids.get(anchor.get_meta("placement_id", "")) == anchor.get_meta("entry_id")
	_check(export_ok, "Snapshot anchors exclusively reference mounted houses")
	# Independent evidence: a passing render-time plinth is not proof that the
	# signed cut/fill solver certified the same seat. Keep both counts visible.
	var structural := {}
	var refusal_codes := {}
	var mounted_without_seat := 0
	for seat: Dictionary in site.get("building_seats", []):
		structural[str(seat.get("placement_id", ""))] = true
	for refusal: Dictionary in site.get("rejected_building_seats", []):
		var id := str(refusal.get("placementId", ""))
		var code := str(refusal.get("errorCode", ""))
		structural[id] = false
		refusal_codes[code] = int(refusal_codes.get(code, 0)) + 1
		if visible_ids.has(id):
			mounted_without_seat += 1
	var total_decisions: int = site.get("building_seats", []).size() + site.get("rejected_building_seats", []).size()
	# HLOD also batches the separately supported citadel. Only urban parcels
	# belong to this solver's bearing ledger.
	_check(not structural.has("") and not refusal_codes.has("") and structural.size() == drawn.buildings.size() \
			and structural.size() == total_decisions and planned_ids.size() == structural.size() and structural.has_all(planned_ids.keys()),
			"Every placement has exactly one Rust seat decision and refusals carry a reason")
	_check(rejected.is_empty() and refusal_codes.is_empty() and mounted_without_seat == 0 and visible_ids.size() == planned_ids.size(),
			"All urban addresses must be physically seated and mounted, with no hidden refusals")
	_summary["urban_seats"] = {
		"planned": drawn.buildings.size(), "rejected": rejected.size(), "mounted": visible_ids.size(),
		"rust_accepted": site.get("building_seats", []).size(), "rust_refusals": refusal_codes,
		"mounted_without_rust_seat": mounted_without_seat,
	}
	var foreign: Dictionary = SeedCityCompositionRuntime._site_draw_packet(site, TEST_WORLD_SEED + 1, str(site.get("region_id", "")))
	_check(not foreign.ok and foreign.error == "site_render_identity_mismatch", "Reject a composition from a different world seed")

	# 1. Deliverable 1: 8 Rust causal dioramas + 72 biome scatter LIVE in v0.5/v0.7 mode
	_check(int(rich.get("diorama_count", 0)) >= 8, "v0.5/v0.7 mounts >= 8 Rust causal dioramas (got %d)" % int(rich.get("diorama_count", 0)))
	_check(int(rich.get("diorama_archetype_diversity", 0)) == 8, "All 8 diorama archetypes present (got %d)" % int(rich.get("diorama_archetype_diversity", 0)))
	_check(int(rich.get("scatter_total_count", 0)) == 72, "v0.5/v0.7 mounts all 72 biome scatter items (got %d)" % int(rich.get("scatter_total_count", 0)))
	_check(bool(rich.get("habitat_v5_configured", false)), "configure_habitat_v5() remains active alongside dioramas")
	_check(int(v02.get("dioramas", 0)) >= 8, "get_v02_status() truthfully reports >= 8 mounted dioramas (got %d)" % int(v02.get("dioramas", 0)))
	_check(int(v02.get("scatter_total_count", 0)) == 72, "get_v02_status() truthfully reports 72 scatter items (got %d)" % int(v02.get("scatter_total_count", 0)))
	_check(int(v06.get("road_boulder_intrusions", -1)) == 0, "0 road-boulder intrusions in Capital (got %d)" % int(v06.get("road_boulder_intrusions", -1)))
	var aerial: Dictionary = v06.get("aerial_sync", {}) as Dictionary
	_check(int(aerial.get("double_fog_count", -1)) == 0, "0 double-fog surfaces after mounting dioramas (got %d)" % int(aerial.get("double_fog_count", -1)))

	# Verify distant scatter MultiMeshes disable shadow casting (RTX 4060 budget)
	var ml: Node = _world.get("_micro_landscape") as Node
	var scatter_mm_checked: int = 0
	var scatter_mm_shadows_on: int = 0
	if ml != null and is_instance_valid(ml):
		var sc_root: Node = ml.get_node_or_null("BiomeCatalogScatter")
		if sc_root != null:
			for ch: Node in sc_root.get_children():
				if ch is MultiMeshInstance3D:
					scatter_mm_checked += 1
					if (ch as MultiMeshInstance3D).cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF:
						scatter_mm_shadows_on += 1
	_check(scatter_mm_checked > 0 and scatter_mm_shadows_on == 0, "Distant scatter MultiMeshes keep cast_shadow = OFF (checked=%d, on=%d)" % [scatter_mm_checked, scatter_mm_shadows_on])

	# 2. Deliverable 2: Live Capital SeedPropDresser + RoomStream + Surface Chests + Interior Hysteresis
	var pd: SeedPropDresser = _world.get_prop_dresser()
	var rs: RoomStream = _world.get_room_stream()
	_check(pd != null and is_instance_valid(pd), "SeedPropDresser instantiated & owned by SeedWorldMain")
	_check(rs != null and is_instance_valid(rs), "RoomStream instantiated & bound to SeedPropDresser")
	_check(bool(rich.get("prop_dresser_v7_active", false)), "SeedPropDresser v0.7 is LIVE in SeedWorldMain")
	_check(bool(rich.get("city_dresser_v7_active", false)), "SeedCityDresser has use_prop_placement_v7 = true LIVE")
	_check(int(rich.get("capital_districts_dressed", 0)) >= 5, "SeedPropDresser dressed >= 5 Capital districts (got %d)" % int(rich.get("capital_districts_dressed", 0)))
	_check(int(rich.get("capital_v7_placements", 0)) >= 50, "Capital v0.7 prop placements >= 50 (got %d)" % int(rich.get("capital_v7_placements", 0)))
	_check(int(rich.get("capital_max_static_draw_calls", 99)) <= 5, "Capital static draw calls strictly <= 5 per district (got %d)" % int(rich.get("capital_max_static_draw_calls", 99)))
	_check(int(rich.get("surface_loot_chests_count", 0)) >= 5, "Capital surface loot chests hydrated >= 5 (got %d)" % int(rich.get("surface_loot_chests_count", 0)))
	_check(int(rich.get("registered_interior_buildings", 0)) >= 4, "Capital enterable interior buildings registered >= 4 (got %d)" % int(rich.get("registered_interior_buildings", 0)))
	_check(int(rich.get("fallback_box_count", -1)) == 0, "SeedPropDresser spawned 0 box placeholders (got %d)" % int(rich.get("fallback_box_count", -1)))
	_check(int(rich.get("dry_fluid_violations", -1)) == 0, "SeedPropDresser has 0 dry-fluid violations (got %d)" % int(rich.get("dry_fluid_violations", -1)))
	_check(int(hyd.get("fallback", -1)) == 0, "World SeedAssetHydrator has 0 fallback meshes (got %d)" % int(hyd.get("fallback", -1)))

	# Verify live < 28m hydrate / > 34m dehydrate interior hysteresis on a real registered Capital building
	if pd != null:
		var reg_b_ids: Array = pd.get("_buildings").keys() if (pd.get("_buildings") is Dictionary) else []
		_check(not reg_b_ids.is_empty(), "Registered interior buildings dictionary non-empty")
		if not reg_b_ids.is_empty():
			var sample_bid: String = str(reg_b_ids[0])
			var brec: Dictionary = (pd.get("_buildings") as Dictionary)[sample_bid] as Dictionary
			var bcenter: Vector3 = brec.get("center", Vector3.ZERO) as Vector3
			var pre_orph: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

			# Move far (60m away) -> must be dehydrated
			pd.update_viewer_distance(bcenter + Vector3(60.0, 1.6, 0.0), null)
			_check(not pd.is_building_hydrated(sample_bid), "Capital building '%s' dormant at 60m (> 34m)" % sample_bid)

			# Move within 12m (< 28m) -> must hydrate
			pd.update_viewer_distance(bcenter + Vector3(12.0, 1.6, 0.0), null)
			_check(pd.is_building_hydrated(sample_bid), "Capital building '%s' hydrates cleanly at 12m (< 28m)" % sample_bid)

			# Move back to 60m (> 34m) -> must dehydrate with 0 orphan delta
			pd.update_viewer_distance(bcenter + Vector3(60.0, 1.6, 0.0), null)
			_check(not pd.is_building_hydrated(sample_bid), "Capital building '%s' dehydrates cleanly at 60m (> 34m)" % sample_bid)
			var post_orph: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
			_check(post_orph == pre_orph, "Live Capital interior hydrate -> dehydrate leaks 0 orphans (delta=%d)" % (post_orph - pre_orph))

	# Verify zero wilderness chunks spawn while player is inside Capital
	_check(int(rich.get("wilderness_active_chunk_count", -1)) == 0, "0 wilderness chunks spawn while inside Capital (got %d)" % int(rich.get("wilderness_active_chunk_count", -1)))
	_summary["capital_and_dioramas"] = rich


func _phase_2_verify_outside_city_wilderness_streaming_and_hysteresis() -> void:
	if _world == null or not is_instance_valid(_world):
		return

	# Check Capital exclusion guard directly
	_check(not _world.is_outside_capital_for_wilderness(Vector2(-324.0, -468.0)), "Hydro-Mill spawn inside Capital mask -> excluded from wilderness chunks")
	_check(_world.is_outside_capital_for_wilderness(Vector2(-920.0, -780.0)), "West Gate outer wilds outside Capital mask -> eligible for wilderness chunks")

	# Explore 3 distant wilderness zones to verify hydration, <= 5 DC/chunk, registry picks, and dehydration (0 creep)
	var pre_wild_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var r_west: Dictionary = _world.update_wilderness_chunk_dressing(Vector3(-920.0, 36.0, -780.0), 9)
	_check(bool(r_west.get("ok", false)), "West wilds chunk streaming succeeded")
	_check(int(r_west.get("active_chunk_count", 0)) >= 3, "West wilds hydrated >= 3 wilderness chunks (got %d)" % int(r_west.get("active_chunk_count", 0)))
	_check(int(r_west.get("active_chunk_count", 99)) <= 9, "West wilds bounded <= 9 active chunks (got %d)" % int(r_west.get("active_chunk_count", 99)))

	var rich_west: Dictionary = _world.get_city_wilderness_richness_status()
	_check(int(rich_west.get("wilderness_active_placements", 0)) >= 12, "West wilds placed >= 12 wilderness props (got %d)" % int(rich_west.get("wilderness_active_placements", 0)))
	_check(int(rich_west.get("wilderness_max_static_draw_calls", 99)) <= 5, "Wilderness chunks enforce <= 5 static draw calls/chunk (got %d)" % int(rich_west.get("wilderness_max_static_draw_calls", 99)))
	_check(int(rich_west.get("wilderness_registry_picks_total", 0)) >= 1, "SeedCatalogSpawnerRegistry actively picked baked wilderness props (got %d)" % int(rich_west.get("wilderness_registry_picks_total", 0)))

	# Move far North (> 1km away) -> old West chunks must dehydrate cleanly & North chunks hydrate
	var r_north: Dictionary = _world.update_wilderness_chunk_dressing(Vector3(60.0, 72.0, -1620.0), 9)
	_check(bool(r_north.get("ok", false)), "North wilds chunk streaming succeeded")
	_check((r_north.get("dehydrated_this_call", []) as Array).size() >= 3, "Moving far North dehydrated previous West chunks (dehydrated=%d)" % (r_north.get("dehydrated_this_call", []) as Array).size())
	_check(int(r_north.get("active_chunk_count", 99)) <= 9, "Active wilderness chunk count stays bounded <= 9 (got %d)" % int(r_north.get("active_chunk_count", 99)))

	# Move far East -> North chunks dehydrate, East chunks hydrate
	var r_east: Dictionary = _world.update_wilderness_chunk_dressing(Vector3(1060.0, 48.0, -680.0), 9)
	_check(bool(r_east.get("ok", false)), "East wilds chunk streaming succeeded")
	_check((r_east.get("dehydrated_this_call", []) as Array).size() >= 3, "Moving far East dehydrated previous North chunks (dehydrated=%d)" % (r_east.get("dehydrated_this_call", []) as Array).size())
	_check(int(r_east.get("active_chunk_count", 99)) <= 9, "Active wilderness chunk count stays bounded <= 9 (got %d)" % int(r_east.get("active_chunk_count", 99)))

	# Return to Capital -> ALL outer wilderness chunks dehydrate cleanly with 0 orphans!
	var r_back: Dictionary = _world.update_wilderness_chunk_dressing(Vector3(-324.0, 34.0, -468.0), 9)
	_check(int(r_back.get("active_chunk_count", -1)) == 0, "Returning to Capital dehydrates all outer wilderness chunks (got %d)" % int(r_back.get("active_chunk_count", -1)))
	var post_wild_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(post_wild_orphans == pre_wild_orphans, "Wilderness stream -> dehydrate cycle leaks 0 orphans (delta=%d)" % (post_wild_orphans - pre_wild_orphans))

	# Verify 8-biome sampler discovers multiple real biomes outside Capital
	var seen_biomes: Dictionary = {}
	var found_alpine := false
	var ts: Node = _world._terrain_streamer
	if ts != null and ts.has_method("sample_wilderness_biome_and_ground"):
		for gx: int in range(-4, 5):
			for gz: int in range(-5, 2):
				var wx: float = float(gx) * 520.0
				var wz: float = float(gz) * 520.0 - 400.0
				var bs: Dictionary = ts.call("sample_wilderness_biome_and_ground", Vector3(wx, 0.0, wz)) as Dictionary
				if bool(bs.get("ok", false)):
					seen_biomes[str(bs.get("biome_id", ""))] = true
					if bs.get("biome_id") == "alpine_snowpeak" and not bool(bs.get("in_capital_bounds", true)):
						found_alpine = found_alpine or _world._is_alpine_sky_position(Vector3(wx, 0.0, wz))
	_check(found_alpine, "Live desktop weather can reach a clear alpine twilight")
	_check(not _world._is_alpine_sky_position(Vector3(-324.0, 200.0, -468.0)), "Capital above snowline does not inherit alpine sky")
	_check(seen_biomes.size() >= 5, "Wilderness biome sampler resolves >= 5 distinct biomes across outer world (got %d: %s)" % [seen_biomes.size(), str(seen_biomes.keys())])

	# Re-hydrate one West wilds spot for tier & F5/F9 invariance verification
	_world.update_wilderness_chunk_dressing(Vector3(-920.0, 36.0, -780.0), 4)
	_summary["wilderness_streaming"] = {
		"west_active": int(r_west.get("active_chunk_count", 0)),
		"north_dehydrated": (r_north.get("dehydrated_this_call", []) as Array).size(),
		"east_dehydrated": (r_east.get("dehydrated_this_call", []) as Array).size(),
		"biomes_discovered": seen_biomes.keys(),
		"max_static_dc": int(rich_west.get("wilderness_max_static_draw_calls", 0)),
		"registry_picks": int(rich_west.get("wilderness_registry_picks_total", 0)),
	}


func _phase_3_verify_tiers_saveload_and_process_budget() -> void:
	if _world == null or not is_instance_valid(_world):
		return

	var pd: SeedPropDresser = _world.get_prop_dresser()
	var base_digest: String = pd.get_combined_digest() if pd != null else ""
	_check(base_digest.length() == 64, "Combined SeedPropDresser SHA-256 digest populated")

	# Quality tier invariance across all 4 tiers (Low / Medium / High / Ultra)
	var city := _world.get_city_composition_runtime()
	var last_geometry: Array[int] = [0, 0, 0]
	var geometry_by_tier: Dictionary = {}
	for tier_name: String in ["Low", "Medium", "High", "Ultra", "High"]:
		_world.set_quality_tier(tier_name)
		var cur_d: String = pd.get_combined_digest() if pd != null else ""
		_check(cur_d == base_digest, "PropDresser digest bit-exact invariant under tier '%s'" % tier_name)
		var report := city.update_district_culling_and_hlod(Vector3(-324, 35.62, -468), tier_name)
		var geometry: Array[int] = [report.visible_triangles, report.shadow_triangles, report.shadow_draw_calls]
		if geometry_by_tier.has(tier_name):
			_check(geometry == geometry_by_tier[tier_name], "High city workload restored after Ultra")
			continue
		geometry_by_tier[tier_name] = geometry
		_check(geometry[0] > 0 and geometry[0] >= last_geometry[0] and geometry[1] >= last_geometry[1] and geometry[2] >= last_geometry[2], "Nondecreasing district workload at %s: %s" % [tier_name, geometry])
		if tier_name == "High":
			var budget := SeedVisualBudget.get_tier_visual_policy(tier_name)
			_check(geometry[0] <= budget.soft_visible_triangle_target and geometry[1] <= budget.soft_shadow_triangle_target and geometry[2] <= budget.soft_shadow_draw_call_target, "High district geometry within soft budgets: %s" % [geometry])
		last_geometry = geometry
	_summary["district_geometry_visible_shadow_shadowdc"] = geometry_by_tier

	# F5 / F9 save & load parity
	var save_res: Dictionary = _world.quick_save(TEST_SAVE_PATH)
	_check(bool(save_res.get("ok", false)), "F5 quick_save succeeded with live PropDresser & wilderness state")
	var load_res: Dictionary = _world.quick_load(TEST_SAVE_PATH)
	_check(bool(load_res.get("ok", false)), "F9 quick_load succeeded")
	_check(int(load_res.get("divergence", -1)) == 0, "F5/F9 simulation divergence == 0 (got %d)" % int(load_res.get("divergence", -1)))
	var post_f9_digest: String = pd.get_combined_digest() if pd != null else ""
	_check(post_f9_digest == base_digest, "PropDresser combined digest bit-exact across F5/F9 round-trip")
	if FileAccess.file_exists(TEST_SAVE_PATH):
		DirAccess.remove_absolute(ProjectSettings.globalize_path(TEST_SAVE_PATH))

	# Settle progressive boot & initial async terrain/habitat/horizon streaming queues first so we measure true steady-state _process
	if _world.has_method("flush_pending_boot_work") and _world.has_method("is_boot_converged") and not bool(_world.call("is_boot_converged")):
		_world.call("flush_pending_boot_work")
	var settle_guard: int = 0
	while _world.has_method("has_pending_visual_work") and bool(_world.call("has_pending_visual_work")) and settle_guard < 400:
		_world.call("pump_visual_work", 8.0)
		settle_guard += 1
		if bool(_world.call("has_pending_visual_work")):
			OS.delay_msec(10)

	# Steady-state _process frame budget check (< 12 ms average across 20 steady-state frames)
	var samples_ms: Array[float] = []
	# Warm up post-boot streaming & first-focus surface patch sync so initial throttled sync completes
	for _w: int in range(6):
		_world._process(0.016)
	for _i: int in range(20):
		var t0_us: int = Time.get_ticks_usec()
		_world._process(0.016)
		var dt_ms: float = float(Time.get_ticks_usec() - t0_us) / 1000.0
		samples_ms.append(dt_ms)
	var sum_ms: float = 0.0
	var max_ms: float = 0.0
	for s: float in samples_ms:
		sum_ms += s
		max_ms = maxf(max_ms, s)
	var avg_ms: float = sum_ms / float(maxi(1, samples_ms.size()))
	_check(avg_ms < 12.0, "Steady-state _process avg stays < 12.0 ms (got avg=%.3f ms, max=%.3f ms)" % [avg_ms, max_ms])

	# Also directly time throttled _step_prop_dresser_and_wilderness (< 2.0 ms on trigger, < 0.1 ms throttled)
	var t_prop0: int = Time.get_ticks_usec()
	_world._step_prop_dresser_and_wilderness(0.016)
	var prop_throttled_ms: float = float(Time.get_ticks_usec() - t_prop0) / 1000.0
	_check(prop_throttled_ms < 0.25, "Throttled _step_prop_dresser_and_wilderness overhead < 0.25 ms (got %.4f ms)" % prop_throttled_ms)

	# Verify 0 fallback meshes after all streaming & save/load operations
	var hyd_after: Dictionary = _world.get_hydration_summary()
	_check(int(hyd_after.get("fallback", -1)) == 0, "0 fallback meshes after full wilderness & F5/F9 run (got %d)" % int(hyd_after.get("fallback", -1)))

	_summary["perf_and_invariance"] = {
		"avg_process_ms": snappedf(avg_ms, 0.001),
		"max_process_ms": snappedf(max_ms, 0.001),
		"digest_len": base_digest.length(),
		"f9_divergence": int(load_res.get("divergence", -1)),
	}


func _phase_4_teardown_and_leak_audit() -> void:
	if _world != null and is_instance_valid(_world):
		_world.cleanup()
		if _world.get_parent() != null:
			_world.get_parent().remove_child(_world)
		_world.free()
	_world = null

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - _baseline_orphans
	var root_delta: int = root.get_child_count() - _baseline_root_children
	var phys_after: int = int(Performance.get_monitor(Performance.PHYSICS_3D_ACTIVE_OBJECTS))
	var phys_delta: int = phys_after - _baseline_phys_active

	_check(orphan_delta <= 0, "0 orphan node leaks on teardown (delta=%d)" % orphan_delta)
	_check(root_delta <= 0, "0 SceneTree root child leaks on teardown (delta=%d)" % root_delta)
	_check(phys_delta <= 0, "0 physics active object leaks on teardown (delta=%d)" % phys_delta)

	_summary["teardown"] = {
		"orphan_delta": orphan_delta,
		"root_delta": root_delta,
		"phys_delta": phys_delta,
	}

	print("CITY_WILDERNESS_RICHNESS_SUMMARY ", JSON.stringify(_summary))
	if _failures.is_empty():
		print("PASS: headless_city_wilderness_richness (%d/%d checks passed)" % [_checks, _checks])
		quit(0)
	else:
		printerr("FAIL: headless_city_wilderness_richness (%d/%d checks passed, %d failed)" % [_checks - _failures.size(), _checks, _failures.size()])
		quit(1)
