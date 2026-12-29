extends SceneTree

## Headless Spine Gate: WP-ECOLOGY-LIVE
## Full-World Creature AI 9/9 Guilds, 12-Biome + Road/Water/Subterranean Grounded
## Spawning, Nocturnal/Weather Weighting, Collective Camp AI & Ecological Respawning.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_spine_ecology_live.gd

const NpcEcologyScript = preload("res://scripts/seed_npc_ecology_runtime.gd")
const WorldPresentationScript = preload("res://scripts/world_services/world_presentation_service.gd")
const HydratorScript = preload("res://scripts/seed_asset_hydrator.gd")

const ALL_NINE_GUILDS: Array[String] = [
	"fish_school_flock",
	"dog_companion_life",
	"cat_playful_stalk",
	"spider_web_ambush",
	"insect_forage_swarm",
	"avian_flock_perch",
	"herd_graze_sentinel",
	"pack_flank_hunt",
	"amphibian_chorus_ambush",
]

var _checks: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("FAIL headless_spine_ecology_live: " + msg)


static func _slope_ground_y(x: float, z: float) -> float:
	return 14.0 + 0.35 * x - 0.22 * z


static func _basin_bed_y(x: float, z: float) -> float:
	return 8.0 + 0.12 * x - 0.08 * z


static func _basin_water_y(_x: float, _z: float) -> float:
	return 14.5


func _test_all_nine_guilds_live_and_zero_gc_stimuli() -> void:
	var eco := NpcEcologyScript.new()
	eco.name = "EcoNineGuilds"
	root.add_child(eco)

	var pres := WorldPresentationScript.new()
	var hyd := HydratorScript.new()
	var viewer_pos := Vector3(10.0, _slope_ground_y(10.0, 10.0), 10.0)
	var viewer_vel := Vector3(2.4, 0.0, -1.2)
	eco.set_ground_height_sampler(Callable(self, "_slope_ground_y"))
	eco.set_water_surface_sampler(Callable(self, "_basin_water_y"))

	var guild_specs: Array[Dictionary] = [
		{"id": "g_fish", "entry_id": "fa_carp_koi_orange", "family_id": "fish", "species_id": "carp", "archetype": "fish_aquatic", "disposition": "passive", "habitat_domain": "water", "pos": Vector3(16.0, 12.0, 10.0), "roam_radius": 12.0},
		{"id": "g_dog", "entry_id": "pet_shepherd_dog", "family_id": "dog", "species_id": "shepherd_dog", "archetype": "quadruped", "disposition": "passive", "habitat_domain": "land", "pos": Vector3(14.0, 0.0, 12.0), "roam_radius": 12.0},
		{"id": "g_cat", "entry_id": "pet_calico_cat", "family_id": "cat", "species_id": "calico_cat", "archetype": "quadruped", "disposition": "passive", "habitat_domain": "land", "pos": Vector3(15.0, 0.0, 6.0), "roam_radius": 12.0},
		{"id": "g_spider", "entry_id": "cfam_spider_cave_weaver", "family_id": "spider", "species_id": "cave_spider", "archetype": "crustacean_arachnid", "disposition": "hostile", "habitat_domain": "land", "pos": Vector3(22.0, 0.0, 16.0), "roam_radius": 14.0},
		{"id": "g_insect", "entry_id": "fa_honeybee_swarm", "family_id": "bee", "species_id": "honeybee", "archetype": "avian_winged", "disposition": "passive", "habitat_domain": "air", "flight_altitude_m": 2.4, "pos": Vector3(13.0, 0.0, 15.0), "roam_radius": 12.0},
		{"id": "g_avian", "entry_id": "fa_sparrow_brown", "family_id": "sparrow", "species_id": "sparrow", "archetype": "avian_winged", "disposition": "passive", "habitat_domain": "air", "flight_altitude_m": 4.2, "pos": Vector3(18.0, 0.0, 6.0), "roam_radius": 14.0},
		{"id": "g_herd", "entry_id": "fa_deer_stag", "family_id": "deer", "species_id": "deer_stag", "archetype": "quadruped", "disposition": "skittish", "habitat_domain": "land", "pos": Vector3(24.0, 0.0, 8.0), "roam_radius": 16.0},
		{"id": "g_pack", "entry_id": "cfam_wolf_grey_pack", "family_id": "wolf", "species_id": "grey_wolf", "archetype": "quadruped", "disposition": "hostile", "habitat_domain": "land", "pos": Vector3(21.0, 0.0, 22.0), "roam_radius": 16.0},
		{"id": "g_amph", "entry_id": "fa_frog_marsh_green", "family_id": "frog", "species_id": "marsh_frog", "archetype": "amphibian", "disposition": "passive", "habitat_domain": "land", "pos": Vector3(12.0, 0.0, 18.0), "roam_radius": 12.0},
	]

	var seen_classified: Dictionary = {}
	for sp: Dictionary in guild_specs:
		var rec: Dictionary = eco.register_creature_from_spec(hyd, sp)
		_check(not rec.is_empty(), "Registered guild representative %s" % str(sp["id"]))
		var g_id: String = str(rec.get("ecology_guild", ""))
		seen_classified[g_id] = true
	for g_req: String in ALL_NINE_GUILDS:
		_check(seen_classified.has(g_req), "Guild %s classified accurately" % g_req)

	var agent: Node = eco.ensure_rust_npc_agent()
	_check(agent != null and eco.get_rust_npc_agent_backend() == "SeedNpcAgentNode", "Live Rust SeedNpcAgentNode backend active for 9-guild AI")

	var sim_state: Dictionary = {"hour": 14.0, "weather": "rain", "quality_tier": "High"}
	var stim_1: Dictionary = pres.populate_guild_stimuli(sim_state, 0.05, viewer_pos, viewer_vel, eco)
	_check(sim_state.has("guild_stimuli") and is_same(sim_state["guild_stimuli"], stim_1), "WorldPresentationService populates sim_state['guild_stimuli']")
	_check(absf(float(stim_1.get("hour", -1.0)) - 14.0) < 0.01, "guild_stimuli forwards sim hour")
	_check(bool(stim_1.get("is_raining", false)), "guild_stimuli marks rain weather active")
	_check(float(stim_1.get("player_speed", 0.0)) > 2.0, "guild_stimuli forwards viewer horizontal speed")
	_check(stim_1.get("threat_pos", null) != null and float(stim_1.get("threat_level01", 0.0)) > 0.0, "guild_stimuli detects nearby hostile threat")
	_check(stim_1.get("insect_prey_pos", null) != null, "guild_stimuli detects nearby insect/avian prey")

	eco.reset_guild_step_counts()
	for frame_i: int in range(3):
		var stim_next: Dictionary = pres.populate_guild_stimuli(sim_state, 0.05, viewer_pos + Vector3(0.05 * float(frame_i), 0.0, 0.0), viewer_vel, eco)
		_check(is_same(stim_1, stim_next), "guild_stimuli reuses exact same zero-GC Dictionary across frame %d" % frame_i)
		eco.step_visuals(0.05, sim_state, viewer_pos)

	var counts: Dictionary = eco.get_guild_step_counts()
	for g_req: String in ALL_NINE_GUILDS:
		var cnt: int = int(counts.get(g_req, 0))
		_check(cnt >= 3, "Guild %s ticked live via step_visuals (count=%d >= 3)" % [g_req, cnt])

	eco.clear_actors()
	root.remove_child(eco)
	eco.free()
	pres = null


func _test_spawn_pools_ssot_and_12_biomes() -> void:
	var root_path: String = ProjectSettings.globalize_path("res://../data/worldgen/ecology_spawn_pools.v1.json")
	var mirror_path: String = ProjectSettings.globalize_path("res://data/worldgen/ecology_spawn_pools.v1.json")
	var root_bytes: PackedByteArray = FileAccess.get_file_as_bytes(root_path)
	var mirror_bytes: PackedByteArray = FileAccess.get_file_as_bytes(mirror_path)
	_check(root_bytes.size() > 1000, "SSOT data/worldgen/ecology_spawn_pools.v1.json exists and is non-empty")
	_check(root_bytes == mirror_bytes, "godot/data/worldgen/ecology_spawn_pools.v1.json is byte-identical mirror of SSOT")

	var biome_cat_txt: String = FileAccess.get_file_as_string("res://data/wave_expansion_biome_catalog_v1.json")
	var biome_cat_v: Variant = JSON.parse_string(biome_cat_txt)
	_check(biome_cat_v is Dictionary, "Loaded wave_expansion_biome_catalog_v1.json")
	var canonical_sub_biomes: Array = (biome_cat_v as Dictionary).get("canonicalSubBiomes", []) as Array
	_check(canonical_sub_biomes.size() == 12, "Canonical sub-biome catalog contains exact 12 biomes (got %d)" % canonical_sub_biomes.size())

	var reg_txt: String = FileAccess.get_file_as_string("res://data/full_catalog_registry.json")
	var reg_v: Variant = JSON.parse_string(reg_txt)
	_check(reg_v is Dictionary, "Loaded full_catalog_registry.json")
	var reg_items: Dictionary = {}
	var reg_entries: Variant = (reg_v as Dictionary).get("entries", [])
	if reg_entries is Array:
		for re_v: Variant in (reg_entries as Array):
			if re_v is Dictionary:
				var rid: String = str((re_v as Dictionary).get("id", ""))
				if not rid.is_empty():
					reg_items[rid] = re_v
	_check(reg_items.size() >= 2000, "Indexed full_catalog_registry entries (count=%d)" % reg_items.size())

	var pools: Dictionary = NpcEcologyScript.get_ecology_spawn_pools()
	_check(pools.size() >= 15, "SSOT spawn pools loaded >= 15 pools (got %d)" % pools.size())

	var required_pool_ids: Array[String] = []
	for sb_v: Variant in canonical_sub_biomes:
		required_pool_ids.append(str(sb_v))
	required_pool_ids.append("postroad_verge")
	required_pool_ids.append("river_and_coast_water")
	required_pool_ids.append("subterranean_delve")

	var valid_tw: Array[String] = ["diurnal", "nocturnal", "crepuscular", "any"]
	var valid_wa: Array[String] = ["clear", "rain", "storm", "snow", "any"]
	var valid_dom: Array[String] = ["land", "water", "air", "subterranean"]
	var total_entries: int = 0
	var bad_entries: int = 0

	for pid: String in required_pool_ids:
		_check(pools.has(pid), "Spawn pool covers required biome/habitat '%s'" % pid)
		var arr_v: Variant = pools.get(pid, [])
		_check(arr_v is Array and (arr_v as Array).size() >= 4, "Spawn pool '%s' has >= 4 species entries" % pid)
		if arr_v is Array:
			for e_v: Variant in (arr_v as Array):
				total_entries += 1
				if not (e_v is Dictionary):
					bad_entries += 1
					continue
				var e: Dictionary = e_v as Dictionary
				var eid: String = str(e.get("entry_id", ""))
				var tw: String = str(e.get("time_window", ""))
				var wa: String = str(e.get("weather_affinity", ""))
				var dom: String = str(e.get("habitat_domain", ""))
				var cd: float = float(e.get("respawn_cooldown_s", 0.0))
				var ps_v: Variant = e.get("pack_size", null)
				var ps_ok: bool = ps_v is Array and (ps_v as Array).size() == 2 and int((ps_v as Array)[0]) >= 1 and int((ps_v as Array)[1]) >= int((ps_v as Array)[0])
				if not reg_items.has(eid) or not (tw in valid_tw) or not (wa in valid_wa) or not (dom in valid_dom) or cd <= 0.0 or not ps_ok:
					bad_entries += 1
					printerr("Invalid pool entry in %s: %s" % [pid, str(e)])

	_check(total_entries >= 100 and bad_entries == 0, "All %d pool entries have valid catalog IDs and schema fields (bad=%d)" % [total_entries, bad_entries])
	_check(NpcEcologyScript.get_quality_tier_cap("Low") == 12, "Quality tier Low cap == 12")
	_check(NpcEcologyScript.get_quality_tier_cap("Medium") == 18, "Quality tier Medium cap == 18")
	_check(NpcEcologyScript.get_quality_tier_cap("High") == 24, "Quality tier High cap == 24")
	_check(NpcEcologyScript.get_quality_tier_cap("Ultra") == 36, "Quality tier Ultra cap == 36")

	var eco := NpcEcologyScript.new()
	eco.name = "EcoAll15Pools"
	root.add_child(eco)
	eco.set_ground_height_sampler(Callable(self, "_slope_ground_y"))
	eco.set_water_surface_sampler(Callable(self, "_basin_water_y"))
	var hyd := HydratorScript.new()
	for idx: int in range(required_pool_ids.size()):
		var pid: String = required_pool_ids[idx]
		var batch: Array[Dictionary] = eco.spawn_biome_belt_encounter(hyd, pid, Vector3(float(idx) * 30.0, 0.0, -20.0), 2, 100 + idx, 12.0, "clear")
		_check(batch.size() == 2, "Pool '%s' dynamically spawns encounter batch (got %d)" % [pid, batch.size()])
	eco.clear_actors()
	root.remove_child(eco)
	eco.free()


func _test_sloped_terrain_grounding_spawn_and_steering() -> void:
	var eco := NpcEcologyScript.new()
	eco.name = "EcoSlopeGrounding"
	root.add_child(eco)
	eco.set_ground_height_sampler(Callable(self, "_slope_ground_y"))
	var hyd := HydratorScript.new()

	# Spawn with deliberately wrong flat anchor y = 0.0 while true terrain is > 20m!
	var anchor := Vector3(20.0, 0.0, -10.0)
	var batch: Array[Dictionary] = eco.spawn_biome_belt_encounter(hyd, "steppe_windgrass_plateau", anchor, 5, 42, 12.0, "clear")
	_check(batch.size() == 5, "Spawned 5 sloped-terrain dynamic creatures")

	var land_max_err_spawn: float = 0.0
	var land_checked: int = 0
	for rec: Dictionary in batch:
		var p: Vector3 = rec.get("world_pos", Vector3.ZERO) as Vector3
		var gy: float = _slope_ground_y(p.x, p.z)
		var dom: String = eco.resolve_creature_habitat_domain(rec)
		if dom == "air":
			var alt: float = float(rec.get("flight_altitude_m", 4.2))
			_check(absf(p.y - (gy + alt)) <= 0.05, "Dynamic aerial spawn hovers at ground_y + flight_altitude_m (err=%.4f)" % absf(p.y - (gy + alt)))
		else:
			land_checked += 1
			land_max_err_spawn = maxf(land_max_err_spawn, absf(p.y - gy))
	_check(land_checked >= 1 and land_max_err_spawn <= 0.05, "Dynamic land spawns grounded on sloped terrain <= 0.05m (max_err=%.4f, n=%d)" % [land_max_err_spawn, land_checked])

	# Verify horizontal steering updates Y continuously along terrain slope (not locked to home_pos.y)
	var runner_spec: Dictionary = {
		"id": "slope_runner_wolf",
		"entry_id": "cfam_wolf_grey_pack",
		"family_id": "wolf",
		"species_id": "grey_wolf",
		"archetype": "quadruped",
		"disposition": "hostile",
		"habitat_domain": "land",
		"pos": Vector3(0.0, 0.0, 0.0),
		"roam_radius": 24.0,
		"aggro_radius": 26.0,
		"move_speed": 4.2,
	}
	var runner: Dictionary = eco.register_creature_from_spec(hyd, runner_spec)
	var start_pos: Vector3 = runner["world_pos"] as Vector3
	_check(absf(start_pos.y - _slope_ground_y(start_pos.x, start_pos.z)) <= 0.05, "Runner initial spawn grounded on slope")

	# Place aerial bird on slope too to verify aerial steering stays above slope
	var bird_spec: Dictionary = {
		"id": "slope_hawk",
		"entry_id": "fa_hawk_redtail",
		"family_id": "hawk",
		"species_id": "redtail_hawk",
		"archetype": "avian_winged",
		"disposition": "passive",
		"habitat_domain": "air",
		"flight_altitude_m": 4.5,
		"pos": Vector3(4.0, 0.0, -4.0),
		"roam_radius": 18.0,
	}
	var bird: Dictionary = eco.register_creature_from_spec(hyd, bird_spec)
	var b_start: Vector3 = bird["world_pos"] as Vector3
	_check(absf(b_start.y - (_slope_ground_y(b_start.x, b_start.z) + 4.5)) <= 0.05, "Aerial bird spawns at ground_y + flight_altitude_m")

	# Chase player up-slope along +X / -Z so terrain height rises significantly
	var chase_player_pos := Vector3(14.0, _slope_ground_y(14.0, -8.0), -8.0)
	var sim_state: Dictionary = {"hour": 12.0, "weather": "clear", "quality_tier": "High"}
	var max_steer_err: float = 0.0
	var bird_ok: bool = true
	for _s: int in range(32):
		eco.step_visuals(0.05, sim_state, chase_player_pos)
		var cur_p: Vector3 = runner["world_pos"] as Vector3
		var exp_y: float = _slope_ground_y(cur_p.x, cur_p.z)
		max_steer_err = maxf(max_steer_err, absf(cur_p.y - exp_y))
		var bp: Vector3 = bird["world_pos"] as Vector3
		if bp.y < _slope_ground_y(bp.x, bp.z) + 0.1:
			bird_ok = false

	var end_pos: Vector3 = runner["world_pos"] as Vector3
	var horiz_moved: float = Vector2(end_pos.x - start_pos.x, end_pos.z - start_pos.z).length()
	var vert_changed: float = absf(end_pos.y - start_pos.y)
	_check(horiz_moved >= 2.0, "Steered land creature moved horizontally across slope (dist=%.2fm)" % horiz_moved)
	_check(vert_changed >= 0.5, "Steered land creature followed slope elevation rather than locking home_pos.y (dy=%.2fm)" % vert_changed)
	_check(max_steer_err <= 0.05, "Every steered frame grounded within <= 0.05m of terrain slope (max_err=%.4f)" % max_steer_err)
	_check(bird_ok, "Aerial creature remained cleanly above sloped terrain during flight steering")

	# Verify aquatic creature stays inside water bounds [bed_y + 0.25, water_y - 0.25]
	eco.clear_actors()
	eco.set_ground_height_sampler(Callable(self, "_basin_bed_y"))
	eco.set_water_surface_sampler(Callable(self, "_basin_water_y"))
	var fish_batch: Array[Dictionary] = eco.spawn_biome_belt_encounter(hyd, "river_and_coast_water", Vector3(5.0, 40.0, 5.0), 3, 9, 12.0, "clear")
	_check(fish_batch.size() == 3, "Spawned 3 aquatic creatures from river_and_coast_water")
	var water_bounds_ok: bool = true
	for _f: int in range(12):
		eco.step_visuals(0.05, sim_state, Vector3(6.0, 14.5, 6.0))
		for fc: Dictionary in fish_batch:
			var dom_f: String = eco.resolve_creature_habitat_domain(fc)
			if dom_f != "water":
				continue
			var fp: Vector3 = fc["world_pos"] as Vector3
			var bed: float = _basin_bed_y(fp.x, fp.z)
			var surf: float = _basin_water_y(fp.x, fp.z)
			if fp.y < bed + 0.24 or fp.y > surf - 0.24:
				water_bounds_ok = false
	_check(water_bounds_ok, "Aquatic creatures stayed strictly within [bed_y + 0.25, water_y - 0.25] on spawn and steering")

	# Verify streaming spawn also grounds on sloped terrain (not player_pos.y = 0.0)
	eco.clear_actors()
	eco.set_ground_height_sampler(Callable(self, "_slope_ground_y"))
	var wild_pos := Vector3(3558.0, 0.0, -2242.0) # silverwoods belt outside core Freeport terrace
	var stream_res: Dictionary = eco.update_biome_ecology_streaming(hyd, wild_pos, "Low", 280.0, 460.0, 12.0, "clear")
	_check(bool(stream_res.get("ok", false)) and int(stream_res.get("spawned_now", 0)) >= 1, "update_biome_ecology_streaming spawned biome creatures (belt=%s, spawned_now=%d)" % [str(stream_res.get("active_belt_id", "")), int(stream_res.get("spawned_now", 0))])
	var stream_ground_ok: bool = true
	for sc: Dictionary in eco.get_creatures():
		var sp_v: Vector3 = sc["world_pos"] as Vector3
		var dom_s: String = eco.resolve_creature_habitat_domain(sc)
		if dom_s == "land" and absf(sp_v.y - _slope_ground_y(sp_v.x, sp_v.z)) > 0.05:
			stream_ground_ok = false
	_check(stream_ground_ok, "Streamed biome creatures grounded on sloped terrain (not flat player_pos.y)")

	eco.clear_actors()
	root.remove_child(eco)
	eco.free()


func _test_ecological_respawn_lifecycle() -> void:
	var eco := NpcEcologyScript.new()
	eco.name = "EcoRespawnLifecycle"
	root.add_child(eco)
	eco.set_ground_height_sampler(Callable(self, "_slope_ground_y"))
	var hyd := HydratorScript.new()

	var anchor := Vector3(12.0, 0.0, -6.0)
	var batch: Array[Dictionary] = eco.spawn_biome_belt_encounter(hyd, "ancient_dense_pinewood", anchor, 1, 51, 23.0, "clear")
	_check(batch.size() == 1, "Spawned single creature for respawn lifecycle verification")
	var victim: Dictionary = batch[0]
	var victim_id: String = str(victim["id"])
	var home_pos: Vector3 = victim["home_pos"] as Vector3
	victim["disposition"] = "hostile"
	victim["corpse_despawn_s"] = 0.40
	victim["respawn_cooldown_s"] = 1.20
	victim["hp"] = 10.0

	var close_viewer: Vector3 = home_pos + Vector3(1.5, 0.0, 0.0)
	var atk_dir: Vector3 = (home_pos - close_viewer).normalized()
	var atk_res: Dictionary = eco.apply_player_attack(close_viewer, atk_dir, 50.0, "physical")
	var killed_ids: Array = atk_res.get("defeated_ids", []) as Array
	_check(int(atk_res.get("hit_count", 0)) >= 1 and killed_ids.has(victim_id), "Player attack killed target creature cleanly")
	_check(not bool(victim.get("alive", true)), "Killed creature marked alive == false")
	_check(int(eco.get_respawn_stats().get("kills", 0)) == 1, "Respawn telemetry recorded kill")
	_check(eco.get_creatures().size() == 1, "Corpse remains in scene immediately after death")

	var sim_state: Dictionary = {"hour": 12.0, "weather": "clear", "quality_tier": "Low", "min_respawn_viewer_dist_m": 45.0}
	# Step 0.25s (< 0.40s corpse decay): corpse still lingers
	for _i: int in range(5):
		eco.step_visuals(0.05, sim_state, close_viewer)
	_check(eco.get_creatures().size() == 1 and int(eco.get_respawn_stats().get("corpses_decayed", 0)) == 0, "Corpse lingers before corpse_despawn_s elapses")

	# Step another 0.30s (total 0.55s > 0.40s corpse decay, still < 1.20s cooldown)
	for _i: int in range(6):
		eco.step_visuals(0.05, sim_state, close_viewer)
	_check(eco.get_creatures().size() == 0, "Decayed corpse removed cleanly from _creatures")
	_check(int(eco.get_respawn_stats().get("corpses_decayed", 0)) == 1, "Corpse decay counter incremented")
	_check(eco.get_pending_respawn_queue().size() == 1, "Decayed creature queued into pending respawn queue")
	_check(int(eco.get_respawn_stats().get("respawns_completed", 0)) == 0, "Creature does not respawn before respawn_cooldown_s")

	# Keep viewer at 12m (< 45m safe exclusion radius) past full cooldown (1.10s more -> total 1.65s > 1.20s)
	var near_viewer: Vector3 = home_pos + Vector3(12.0, 0.0, 0.0)
	for _i: int in range(22):
		eco.step_visuals(0.05, sim_state, near_viewer)
	_check(int(eco.get_respawn_stats().get("respawns_completed", 0)) == 0, "Respawn strictly blocked while viewer is < 45m away (zero pop-in)")
	_check(int(eco.get_respawn_stats().get("respawns_deferred_distance", 0)) > 0, "Distance exclusion deferral recorded")
	_check(eco.get_pending_respawn_queue().size() == 1, "Pending respawn slot preserved while viewer is close")

	# Move viewer >= 45m away (60m) -> respawn triggers cleanly!
	var far_viewer: Vector3 = home_pos + Vector3(60.0, 0.0, 0.0)
	for _i: int in range(3):
		eco.step_visuals(0.05, sim_state, far_viewer)
	_check(int(eco.get_respawn_stats().get("respawns_completed", 0)) == 1, "Respawn completed once cooldown elapsed and viewer >= 45m away")
	_check(eco.get_pending_respawn_queue().is_empty(), "Pending respawn queue drained after respawn")
	_check(eco.get_creatures().size() == 1, "Fresh creature present in _creatures after respawn")
	if eco.get_creatures().size() == 1:
		var fresh: Dictionary = eco.get_creatures()[0]
		_check(bool(fresh.get("alive", false)), "Respawned creature is alive")
		_check(int(fresh.get("respawn_generation", 0)) == 1, "Respawned creature incremented respawn_generation == 1")
		_check(str(fresh.get("id", "")) != victim_id, "Respawned creature uses fresh actor ID")
		var fp: Vector3 = fresh["world_pos"] as Vector3
		var dom_r: String = eco.resolve_creature_habitat_domain(fresh)
		if dom_r == "land":
			_check(absf(fp.y - _slope_ground_y(fp.x, fp.z)) <= 0.05, "Respawned land creature is grounded on sloped terrain (err=%.4f)" % absf(fp.y - _slope_ground_y(fp.x, fp.z)))
		elif dom_r == "air":
			_check(fp.y >= _slope_ground_y(fp.x, fp.z) + 0.5, "Respawned aerial creature hovers cleanly above sloped terrain")

	# Quality-tier cap check: Low cap == 12 -> fill 12 living creatures + 1 dead -> must defer respawn at cap
	eco.clear_actors()
	var cap_fill: Array[Dictionary] = []
	for k: int in range(13):
		var c_rec: Dictionary = eco.register_creature_from_spec(hyd, {
			"id": "cap_deer_%d" % k,
			"entry_id": "fa_deer_stag",
			"family_id": "deer",
			"archetype": "quadruped",
			"disposition": "hostile" if k == 12 else "passive",
			"habitat_domain": "land",
			"belt_id": "dawncrest_alluvial_farmland",
			"sub_biome_id": "dawncrest_alluvial_farmland",
			"pos": Vector3(float(k) * 3.0, 0.0, 0.0),
			"corpse_despawn_s": 0.1,
			"respawn_cooldown_s": 0.15,
			"max_hp": 10.0,
		})
		cap_fill.append(c_rec)
	# Kill index 12 -> 12 remain alive (exact Low cap == 12!)
	var cap_victim: Dictionary = cap_fill[12]
	var cap_pos: Vector3 = cap_victim["world_pos"] as Vector3
	var cap_atk: Dictionary = eco.apply_player_attack(cap_pos + Vector3(1.0, 0.0, 0.0), Vector3(-1.0, 0.0, 0.0), 50.0, "physical")
	_check((cap_atk.get("defeated_ids", []) as Array).has("cap_deer_12"), "Cap test killed 13th creature cleanly")
	var far_cap_viewer := Vector3(200.0, 0.0, 200.0)
	for _i: int in range(10):
		eco.step_visuals(0.05, sim_state, far_cap_viewer)
	_check(int(eco.get_respawn_stats().get("respawns_deferred_cap", 0)) > 0, "Quality-tier Low cap (12) defers excess respawn")
	_check(eco.get_live_creatures(false).size() <= 12, "Living creature count respects Low tier cap <= 12")

	eco.clear_actors()
	root.remove_child(eco)
	eco.free()


func _test_time_of_day_and_weather_spawn_filtering() -> void:
	var nocturnal_entry: Dictionary = {"entry_id": "cfam_vampire_base", "time_window": "nocturnal", "weather_affinity": "any", "weight": 10}
	var diurnal_entry: Dictionary = {"entry_id": "fa_deer_stag", "time_window": "diurnal", "weather_affinity": "clear", "weight": 10}
	var rain_entry: Dictionary = {"entry_id": "fa_frog_marsh_green", "time_window": "any", "weather_affinity": "rain", "weight": 10}
	var storm_entry: Dictionary = {"entry_id": "el_storm_wisp", "time_window": "any", "weather_affinity": "storm", "weight": 10}
	var snow_entry: Dictionary = {"entry_id": "fa_snow_fox", "time_window": "any", "weather_affinity": "snow", "weight": 10}

	var w_noc_night: float = NpcEcologyScript.compute_spawn_entry_weight(nocturnal_entry, 2, 23.0, "clear")
	var w_noc_noon: float = NpcEcologyScript.compute_spawn_entry_weight(nocturnal_entry, 2, 12.0, "clear")
	_check(w_noc_night >= w_noc_noon * 10.0, "Nocturnal entry weighted strongly at 23:00 vs suppressed at 12:00 (%.2f vs %.2f)" % [w_noc_night, w_noc_noon])

	var w_diu_noon: float = NpcEcologyScript.compute_spawn_entry_weight(diurnal_entry, 2, 12.0, "clear")
	var w_diu_night: float = NpcEcologyScript.compute_spawn_entry_weight(diurnal_entry, 2, 23.0, "clear")
	_check(w_diu_noon >= w_diu_night * 4.0, "Diurnal entry peaks at 12:00 vs 23:00 (%.2f vs %.2f)" % [w_diu_noon, w_diu_night])

	var w_rain_wet: float = NpcEcologyScript.compute_spawn_entry_weight(rain_entry, 2, 12.0, "rain")
	var w_rain_dry: float = NpcEcologyScript.compute_spawn_entry_weight(rain_entry, 2, 12.0, "clear")
	_check(w_rain_wet > w_rain_dry * 2.0, "Rain weather boosts rain-affinity amphibians (%.2f vs %.2f)" % [w_rain_wet, w_rain_dry])

	var w_storm_on: float = NpcEcologyScript.compute_spawn_entry_weight(storm_entry, 2, 12.0, "storm")
	var w_storm_off: float = NpcEcologyScript.compute_spawn_entry_weight(storm_entry, 2, 12.0, "clear")
	_check(w_storm_on > w_storm_off * 2.0, "Storm weather boosts storm-affinity species (%.2f vs %.2f)" % [w_storm_on, w_storm_off])

	var w_snow_on: float = NpcEcologyScript.compute_spawn_entry_weight(snow_entry, 2, 12.0, "snow")
	var w_snow_off: float = NpcEcologyScript.compute_spawn_entry_weight(snow_entry, 2, 12.0, "clear")
	_check(w_snow_on > w_snow_off * 2.0, "Snow weather boosts snow-affinity species (%.2f vs %.2f)" % [w_snow_on, w_snow_off])

	# Sampling test through live spawn_biome_belt_encounter across 24 seeds at 12:00 vs 23:00
	var eco := NpcEcologyScript.new()
	eco.name = "EcoTimeWeather"
	root.add_child(eco)
	var hyd := HydratorScript.new()

	var noon_nocturnal: int = 0
	var noon_diurnal: int = 0
	for s: int in range(24):
		var b: Array[Dictionary] = eco.spawn_biome_belt_encounter(hyd, "ancient_dense_pinewood", Vector3(float(s) * 10.0, 0.0, 0.0), 2, 200 + s, 12.0, "clear")
		for rec: Dictionary in b:
			var tw: String = str(rec.get("time_window", "any"))
			if tw == "nocturnal":
				noon_nocturnal += 1
			elif tw == "diurnal":
				noon_diurnal += 1
	eco.clear_actors()

	var night_nocturnal: int = 0
	var night_diurnal: int = 0
	for s: int in range(24):
		var b: Array[Dictionary] = eco.spawn_biome_belt_encounter(hyd, "ancient_dense_pinewood", Vector3(float(s) * 10.0, 0.0, 0.0), 2, 200 + s, 23.0, "clear")
		for rec: Dictionary in b:
			var tw: String = str(rec.get("time_window", "any"))
			if tw == "nocturnal":
				night_nocturnal += 1
			elif tw == "diurnal":
				night_diurnal += 1
	eco.clear_actors()

	_check(night_nocturnal > noon_nocturnal * 2 and night_nocturnal >= 10, "Nighttime 23:00 spawns dramatically more nocturnal fauna than noon 12:00 (night=%d, noon=%d)" % [night_nocturnal, noon_nocturnal])
	_check(noon_diurnal > night_diurnal, "Daytime 12:00 spawns more diurnal fauna than night 23:00 (noon=%d, night=%d)" % [noon_diurnal, night_diurnal])

	# Weather sampling test in mistfen_willow_mire (rain vs clear)
	var rain_aff_in_rain: int = 0
	for s: int in range(24):
		var b: Array[Dictionary] = eco.spawn_biome_belt_encounter(hyd, "mistfen_willow_mire", Vector3(float(s) * 10.0, 0.0, 0.0), 2, 300 + s, 12.0, "rain")
		for rec: Dictionary in b:
			if str(rec.get("weather_affinity", "any")) == "rain":
				rain_aff_in_rain += 1
	eco.clear_actors()

	var rain_aff_in_clear: int = 0
	for s: int in range(24):
		var b: Array[Dictionary] = eco.spawn_biome_belt_encounter(hyd, "mistfen_willow_mire", Vector3(float(s) * 10.0, 0.0, 0.0), 2, 300 + s, 12.0, "clear")
		for rec: Dictionary in b:
			if str(rec.get("weather_affinity", "any")) == "rain":
				rain_aff_in_clear += 1
	eco.clear_actors()

	_check(rain_aff_in_rain > rain_aff_in_clear, "Rainy weather increases rain-affinity spawns in mistfen_willow_mire (rain=%d > clear=%d)" % [rain_aff_in_rain, rain_aff_in_clear])

	root.remove_child(eco)
	eco.free()


func _test_collective_camp_coordination() -> void:
	var eco := NpcEcologyScript.new()
	eco.name = "EcoCampCoordination"
	root.add_child(eco)
	eco.set_ground_height_sampler(Callable(self, "_slope_ground_y"))
	var hyd := HydratorScript.new()

	var camp_center := Vector3(30.0, 0.0, -15.0)
	var camp_meta: Dictionary = {
		"camp_id": "camp_goblin_ridge_01",
		"biome_id": "whispering_forest",
		"sub_biome_id": "birch_sunlit_grove",
		"lair_tier": "T2_camp",
		"danger_tier": 2,
		"center": camp_center,
		"footprint_radius_m": 16.0,
		"alarm_radius_m": 46.0,
		"weapon_rack_pos": camp_center + Vector3(3.0, 0.0, 1.0),
		"burrow_entry_pos": camp_center + Vector3(-4.0, 0.0, -2.0),
	}
	var roster: Array[Dictionary] = [
		{"actor_id": "cg_grunt_1", "species": "goblin_scavenger", "role": "grunt", "tier": "T1", "anchor_pos": camp_center + Vector3(2.0, 0.0, 2.0)},
		{"actor_id": "cg_lookout_1", "species": "goblin_lookout", "role": "horn_blower", "tier": "T1", "anchor_pos": camp_center + Vector3(-3.0, 0.0, 4.0)},
		{"actor_id": "cg_bomber_1", "species": "goblin_bomber", "role": "sapper", "tier": "T2", "anchor_pos": camp_center + Vector3(4.0, 0.0, -3.0)},
		{"actor_id": "cg_chief_1", "species": "goblin_scrap_chief", "role": "chief", "tier": "T2", "rank_id": "elite", "anchor_pos": camp_center + Vector3(-1.0, 0.0, -2.0)},
	]

	var spawned_members: Array[Dictionary] = []
	for m_spec: Dictionary in roster:
		var m_rec: Dictionary = eco.spawn_camp_roster_member(camp_meta, m_spec, hyd)
		_check(not m_rec.is_empty(), "Spawned monster camp member %s" % str(m_spec["actor_id"]))
		var mp: Vector3 = m_rec["world_pos"] as Vector3
		_check(absf(mp.y - _slope_ground_y(mp.x, mp.z)) <= 0.05, "Camp member %s grounded on sloped terrain" % str(m_spec["actor_id"]))
		spawned_members.append(m_rec)

	var intruder_pos := Vector3(camp_center.x + 24.0, _slope_ground_y(camp_center.x + 24.0, camp_center.z), camp_center.z)
	var sim_state: Dictionary = {"hour": 21.0, "weather": "clear", "quality_tier": "High"}

	# Step 0.30s (< 1.0s throttle cadence) -> must remain throttled
	for _i: int in range(6):
		eco.step_visuals(0.05, sim_state, intruder_pos)
	_check(int(eco.get_camp_coordination_stats().get("evaluations", 0)) == 0, "Collective camp AI respects ~1.0s throttled cadence before first trigger")

	# Step another 0.85s (total 1.15s >= 1.0s) -> must fire Rust decide_collective_camp_behavior!
	for _i: int in range(17):
		eco.step_visuals(0.05, sim_state, intruder_pos)

	var stats: Dictionary = eco.get_camp_coordination_stats()
	_check(int(stats.get("evaluations", 0)) >= 1, "Collective camp AI evaluated on throttled cadence (evals=%d)" % int(stats.get("evaluations", 0)))
	_check(int(stats.get("rust_calls", 0)) >= 1, "Rust decide_collective_camp_behavior executed live (rust_calls=%d)" % int(stats.get("rust_calls", 0)))
	_check(int(stats.get("orders_applied", 0)) >= 4, "Collective camp orders applied to all 4 members (orders=%d)" % int(stats.get("orders_applied", 0)))

	for m_rec: Dictionary in spawned_members:
		var aid: String = str(m_rec["id"])
		_check(not str(m_rec.get("camp_order_kind", "")).is_empty(), "Camp member %s received camp_order_kind (%s)" % [aid, str(m_rec.get("camp_order_kind", ""))])
		_check(m_rec.has("camp_order_target_pos"), "Camp member %s received grounded camp_order_target_pos" % aid)
		if m_rec.has("camp_order_target_pos"):
			var tp: Vector3 = m_rec["camp_order_target_pos"] as Vector3
			_check(absf(tp.y - _slope_ground_y(tp.x, tp.z)) <= 0.05, "Camp member %s tactical slot target grounded <= 0.05m" % aid)

	eco.clear_actors()
	root.remove_child(eco)
	eco.free()


func _run() -> void:
	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_test_all_nine_guilds_live_and_zero_gc_stimuli()
	_test_spawn_pools_ssot_and_12_biomes()
	_test_sloped_terrain_grounding_spawn_and_steering()
	_test_ecological_respawn_lifecycle()
	_test_time_of_day_and_weather_spawn_filtering()
	_test_collective_camp_coordination()

	await process_frame
	await process_frame
	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	_check(orphan_delta == 0, "Zero orphan node leaks (orphan_delta=%d)" % orphan_delta)

	if _failures.is_empty():
		print("PASS headless_spine_ecology_live: %d/%d checks passed (orphan_delta=%d)" % [_checks, _checks, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_spine_ecology_live: %d/%d failures (orphan_delta=%d)" % [_failures.size(), _checks, orphan_delta])
		quit(1)
