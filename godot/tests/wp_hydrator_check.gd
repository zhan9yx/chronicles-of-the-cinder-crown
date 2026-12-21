extends SceneTree

## Headless verification harness for Track A3:
## - SeedAssetHydrator (catalog_manifest, real m1_samples & spike GLB+meta hydration,
##   Jolt colliders, pure-data sidecars, Option B eye ShaderMaterials, CreatureAnimator,
##   WearableFitter, and 0-leak clear_cache).
## - SeedWorldStream (1:1 capital_site_plan.json terraces, L01..L20, MC-01..MC-20,
##   V1 buildings, dry fluid basins, wooden bucket pickup, 6 grounded district_spawns,
##   MegacityHlod streaming & zero-fake-physics kinetic parts).
## - SeedNpcEcologyRuntime (ZERO CapsuleMesh/BoxMesh humans, Option B creatures across
##   all ecology zones, 30+ frame step_visuals with nocturnal glow & blinking,
##   interact_nearest dialogue/quest/trade/craft, apply_player_attack elemental reactions
##   & loot drop, and 0 orphan leaks on teardown).

var _ran: bool = false
var _checks: int = 0
var _failures: Array[String] = []


class MockRuntimeBridge extends RefCounted:
	var commands: Array[Dictionary] = []

	func get_lifecycle_state() -> String:
		return "Running"

	func get_epoch() -> int:
		return 1

	func get_revision() -> int:
		return commands.size()

	func get_world_id() -> String:
		return "pilot_port_hydro_megacity"

	func submit(command_bytes: PackedByteArray) -> String:
		var parsed: Variant = JSON.parse_string(command_bytes.get_string_from_utf8())
		if parsed is Dictionary:
			commands.append(parsed as Dictionary)
			return JSON.stringify({"ok": true, "code": "ok", "afterRev": commands.size()})
		return JSON.stringify({"ok": false, "code": "invalid_schema"})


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
		print("PASS wp_hydrator_check %d" % _checks)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL wp_hydrator_check: " + f)
		quit(1)
	return false


func _has_primitive_human_mesh(node: Node) -> bool:
	if node is MeshInstance3D:
		var m: Mesh = (node as MeshInstance3D).mesh
		if m is CapsuleMesh or m is BoxMesh:
			return true
	for child: Node in node.get_children():
		if _has_primitive_human_mesh(child):
			return true
	return false


func _find_first_static_body(node: Node) -> StaticBody3D:
	if node is StaticBody3D:
		return node as StaticBody3D
	for child: Node in node.get_children():
		var found: StaticBody3D = _find_first_static_body(child)
		if found != null:
			return found
	return null


func _run_suite() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# ------------------------------------------------------------------
	# 1. SeedAssetHydrator: manifest + real GLB/meta hydration + teardown
	# ------------------------------------------------------------------
	var missing_cat: Dictionary = SeedAssetHydrator.load_catalog_manifest("res://assets/catalog/catalog_manifest.json")
	_check(missing_cat.has("ok") and missing_cat.has("by_id"), "load_catalog_manifest returns structured dict when unbaked")

	var sample_manifest: Dictionary = SeedAssetHydrator.load_catalog_manifest("res://assets/m1_samples/manifest.json")
	_check(bool(sample_manifest.get("ok", false)), "load_catalog_manifest parses m1_samples/manifest.json")
	_check(int(sample_manifest.get("count", 0)) == 12, "m1_samples manifest has 12 entries")

	var hydrator: SeedAssetHydrator = SeedAssetHydrator.new()
	var test_stage: Node3D = Node3D.new()
	test_stage.name = "HydratorUnitStage"
	root.add_child(test_stage)

	var fountain_res: Dictionary = hydrator.hydrate_asset(
		"c9_blp_fountain_atrium_courtyard",
		test_stage,
		Transform3D(Basis.IDENTITY, Vector3(0.0, 0.0, 0.0))
	)
	_check(bool(fountain_res.get("ok", false)), "hydrate fountain ok")
	var fountain_src: String = str(fountain_res.get("hydrated_from", ""))
	_check(fountain_src in ["catalog", "m1_samples"], "fountain hydrated from real GLB (got %s)" % fountain_src)
	_check((fountain_res.get("fluid_containers", []) as Array).size() == 3, "fountain has 3 dry fluid containers")
	var fountain_sources: Array = fountain_res.get("fluid_sources", []) as Array
	if fountain_src == "catalog":
		_check(fountain_sources.size() >= 1, "fountain catalog asset has >= 1 native fluid source (got %d)" % fountain_sources.size())
	else:
		_check(fountain_sources.size() == 5, "fountain m1_samples asset has 5 legacy fluid sources (got %d)" % fountain_sources.size())
	_check(_find_first_static_body(fountain_res["node"] as Node) != null, "fountain has Jolt StaticBody3D collision")

	var trough_res: Dictionary = hydrator.hydrate_asset(
		"c4_ca_furn_basalt_quenching_oil_trough",
		test_stage,
		Transform3D(Basis.IDENTITY, Vector3(8.0, 0.0, 0.0))
	)
	var trough_src: String = str(trough_res.get("hydrated_from", ""))
	_check(bool(trough_res.get("ok", false)) and (trough_src in ["catalog", "m1_samples"]), "trough hydrated from real GLB (got %s)" % trough_src)
	var trough_fcs: Array = trough_res.get("fluid_containers", []) as Array
	_check(trough_fcs.size() == 1 and bool((trough_fcs[0] as Dictionary).get("watertight", false)), "trough fluid container watertight")

	var counter_res: Dictionary = hydrator.hydrate_asset(
		"c1_furn_oak_abacus_shop_counter",
		test_stage,
		Transform3D(Basis.IDENTITY, Vector3(12.0, 0.0, 0.0))
	)
	_check(bool(counter_res.get("ok", false)) and (counter_res.get("interactables", []) as Array).size() >= 1, "shop counter extracts atomicSpec interactables")
	_check((counter_res["node"] as Node).has_meta("interactable_id"), "shop counter tagged for InteractionRay")

	var wolf_res: Dictionary = hydrator.hydrate_asset(
		"cfam_wolf_grey_pack",
		test_stage,
		Transform3D(Basis.IDENTITY, Vector3(16.0, 0.0, 0.0)),
		{"as_creature": true, "family_id": "wolf"}
	)
	var wolf_src: String = str(wolf_res.get("hydrated_from", ""))
	_check(bool(wolf_res.get("ok", false)) and (wolf_src in ["catalog", "m1_samples"]), "wolf hydrated from real GLB (got %s)" % wolf_src)
	_check(wolf_res.get("animator", null) is CreatureAnimator, "wolf attached CreatureAnimator")
	_check((wolf_res.get("eye_materials", []) as Array).size() >= 1, "wolf bound Option B eye ShaderMaterial")

	var goblin_res: Dictionary = hydrator.hydrate_asset(
		"cfam_goblin_camp_scavenger",
		test_stage,
		Transform3D(Basis.IDENTITY, Vector3(20.0, 0.0, 0.0)),
		{
			"as_creature": true,
			"family_id": "goblin",
			"wearables": [{"entry_id": "c9_wpn_dawn_giltridge_longsword", "slot": "hand_r", "body_radius": 0.22}],
		}
	)
	var goblin_src: String = str(goblin_res.get("hydrated_from", ""))
	_check(bool(goblin_res.get("ok", false)) and (goblin_src in ["catalog", "m1_samples"]), "goblin hydrated from real GLB (got %s)" % goblin_src)
	var g_fitter: WearableFitter = goblin_res.get("wearable_fitter", null) as WearableFitter
	_check(g_fitter != null and g_fitter.get_fitted_count() == 1, "goblin attached WearableFitter with real sword wearable")

	var spike_res: Dictionary = hydrator.hydrate_asset(
		"cfam_wolf_grey_pack",
		test_stage,
		Transform3D(Basis.IDENTITY, Vector3(24.0, 0.0, 0.0)),
		{"glb_path": "res://assets/spike/cfam_wolf_grey_pack.glb", "as_creature": true}
	)
	_check(bool(spike_res.get("ok", false)) and str(spike_res.get("hydrated_from", "")) == "spike", "spike override path resolves to spike")

	var fb_res: Dictionary = hydrator.hydrate_asset(
		"unbaked_sample_architectural_id",
		test_stage,
		Transform3D(Basis.IDENTITY, Vector3(30.0, 0.0, 0.0)),
		{"fallback_size": Vector3(6.0, 5.0, 6.0)}
	)
	_check(bool(fb_res.get("ok", false)) and str(fb_res.get("hydrated_from", "")) == "fallback", "unbaked ID falls back cleanly with labeled source")

	# Verify catalog_manifest resolution path returns hydrated_from == "catalog"
	var cat_hydrator: SeedAssetHydrator = SeedAssetHydrator.new()
	cat_hydrator.set_catalog_manifest_path("res://assets/m1_samples/manifest.json")
	var cat_res: Dictionary = cat_hydrator.hydrate_asset(
		"cfam_wolf_grey_pack",
		test_stage,
		Transform3D(Basis.IDENTITY, Vector3(34.0, 0.0, 0.0)),
		{"as_creature": true, "family_id": "wolf"}
	)
	_check(bool(cat_res.get("ok", false)) and str(cat_res.get("hydrated_from", "")) == "catalog", "manifest-resolved GLB reports hydrated_from == catalog")
	cat_hydrator.clear_cache()

	root.remove_child(test_stage)
	test_stage.free()
	hydrator.clear_cache()
	var post_hydrator_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(post_hydrator_orphans == baseline_orphans, "SeedAssetHydrator teardown 0 orphan leak (got %d vs %d)" % [post_hydrator_orphans, baseline_orphans])

	# ------------------------------------------------------------------
	# 2. SeedWorldStream: true-scale terraced capital + L01..L20 + MC-01..MC-20
	# ------------------------------------------------------------------
	var world_stream: SeedWorldStream = SeedWorldStream.new()
	world_stream.name = "SeedWorldStream"
	root.add_child(world_stream)

	var mock_rt: MockRuntimeBridge = MockRuntimeBridge.new()
	var layout: Dictionary = world_stream.build_true_scale_world(hydrator, mock_rt, "High")
	_check(bool(layout.get("ok", false)), "SeedWorldStream.build_true_scale_world succeeded")

	var lms: Dictionary = layout.get("landmarks", {}) as Dictionary
	_check(lms.size() == 20, "all 20 L01..L20 hero landmarks populated (got %d)" % lms.size())
	for idx: int in range(1, 21):
		var lid: String = "L%02d" % idx
		_check(lms.has(lid), "landmark %s present" % lid)

	# Verify exact site_plan_metrics.json elevation tiers across landmarks
	_check(is_equal_approx((lms["L01"]["pos"] as Vector3).y, 0.0), "L01 Sea Gate at y=0m")
	_check(is_equal_approx((lms["L05"]["pos"] as Vector3).y, 12.0), "L05 Harbor Bridge at y=12m")
	_check(is_equal_approx((lms["L08"]["pos"] as Vector3).y, 34.0), "L08 Hydro-Mill at y=34m")
	_check(is_equal_approx((lms["L12"]["pos"] as Vector3).y, 44.0), "L12 Processional Stairway at y=44m")
	_check(is_equal_approx((lms["L15"]["pos"] as Vector3).y, 78.0), "L15 Inner Rampart Gate at y=78m")
	_check(is_equal_approx((lms["L17"]["pos"] as Vector3).y, 136.0), "L17 Acropolis Civic Plaza at y=136m")
	_check(is_equal_approx((lms["L19"]["pos"] as Vector3).y, 148.0), "L19 High Reservoir at y=148m")
	_check(is_equal_approx((lms["L20"]["pos"] as Vector3).y, 152.0), "L20 Eastern Keep at y=152m")

	var stats: Dictionary = layout.get("stats", {}) as Dictionary
	_check(int(stats.get("unique_kit_types", 0)) == 20, "all 20 MC-01..MC-20 kits placed (got %d)" % int(stats.get("unique_kit_types", 0)))
	_check(int(stats.get("v1_building_count", 0)) >= 16, "V1 district buildings populated (got %d)" % int(stats.get("v1_building_count", 0)))
	var h_sources: Dictionary = stats.get("hydrated_sources", {}) as Dictionary
	var real_glb_total: int = int(h_sources.get("catalog", 0)) + int(h_sources.get("m1_samples", 0))
	_check(real_glb_total >= 8, "real catalog/m1_samples GLBs hydrated inside capital (got %d)" % real_glb_total)
	if bool(missing_cat.get("ok", false)):
		_check(int(h_sources.get("fallback", 0)) == 0, "baked capital has 0 fallback meshes (got %d)" % int(h_sources.get("fallback", 0)))

	var spawns: Dictionary = layout.get("district_spawns", {}) as Dictionary
	for req_key: String in ["hydro_mill", "harbor_quay", "market_plaza", "guild_terrace", "citadel_crown", "wilds_camp"]:
		_check(spawns.has(req_key), "district_spawns includes %s" % req_key)
		if spawns.has(req_key):
			var sp: Vector3 = spawns[req_key] as Vector3
			var gy: float = world_stream.get_ground_height_at(Vector2(sp.x, sp.z))
			_check(absf(sp.y - gy) <= 0.1, "spawn %s grounded (spawn.y=%.2f vs terrace=%.2f)" % [req_key, sp.y, gy])

	_check((layout.get("fluid_basins", []) as Array).size() >= 15, "dry fluid basins registered")
	_check((layout.get("waterwheel_anchors", []) as Array).size() >= 5, "hydro waterwheel anchors registered")
	_check((layout.get("interactables", []) as Array).size() >= 12, "atomic & prop interactables registered")

	# Verify streaming across camera positions & quality tiers + decorative vs physical kinetic_parts rule
	world_stream.update_streaming(spawns["harbor_quay"] as Vector3, "Low", 0.016)
	world_stream.update_streaming(spawns["citadel_crown"] as Vector3, "Ultra", 0.016)
	for _s: int in range(10):
		world_stream.update_streaming(spawns["hydro_mill"] as Vector3, "High", 0.05)
	var hlod_stats: Dictionary = world_stream.get_hlod().get_lod_stats()
	_check(int(hlod_stats.get("total", 0)) >= 60, "MegacityHlod tracks landmarks + kits + V1 buildings (got %d)" % int(hlod_stats.get("total", 0)))
	var decorative_moved: bool = false
	var physical_fake_moved: bool = false
	for kp_raw: Variant in world_stream._kinetic_parts:
		var kp: Dictionary = kp_raw as Dictionary
		var kpn: Node3D = kp.get("node", null) as Node3D
		if kpn == null:
			continue
		var delta_rot: float = kpn.rotation.distance_to(kp.get("base_rotation", Vector3.ZERO) as Vector3)
		if bool(kp.get("is_physical", false)):
			if delta_rot > 1e-4:
				physical_fake_moved = true
		elif delta_rot > 1e-3:
			decorative_moved = true
	_check(decorative_moved, "decorative kinetic_parts animate cleanly during update_streaming")
	_check(not physical_fake_moved, "physical kinetic_parts strictly obey zero-fake-physics rule")

	# ------------------------------------------------------------------
	# 3. SeedNpcEcologyRuntime: NPCs + Option B creatures + combat + interact
	# ------------------------------------------------------------------
	var ecology: SeedNpcEcologyRuntime = SeedNpcEcologyRuntime.new()
	ecology.name = "SeedNpcEcologyRuntime"
	root.add_child(ecology)

	var pop_res: Dictionary = ecology.populate_world(hydrator, mock_rt, layout)
	_check(bool(pop_res.get("ok", false)), "SeedNpcEcologyRuntime.populate_world succeeded")
	_check(int(pop_res.get("npc_count", 0)) >= 7, "spawned >= 7 district NPCs (got %d)" % int(pop_res.get("npc_count", 0)))
	_check(int(pop_res.get("creature_count", 0)) >= 14, "spawned >= 14 Option B creatures (got %d)" % int(pop_res.get("creature_count", 0)))
	_check(int(pop_res.get("hostile_count", 0)) >= 7, "spawned >= 7 hostile wild/frontier monsters")
	_check(int(pop_res.get("passive_count", 0)) >= 7, "spawned >= 7 town bird & meadow wildlife creatures")

	# Strictly verify ZERO CapsuleMesh or BoxMesh humans
	var npcs: Array[Dictionary] = ecology.get_npcs()
	for npc: Dictionary in npcs:
		var nnode: Node = npc.get("node", null) as Node
		_check(nnode != null and not _has_primitive_human_mesh(nnode), "NPC %s uses ZERO CapsuleMesh/BoxMesh" % str(npc.get("id", "")))

	# Step 30 nocturnal frames + verify Option B eye night_glow & blinking
	var wolf_rec: Dictionary = {}
	for c: Dictionary in ecology.get_creatures():
		if str(c.get("id", "")) == "wild_wolf_alpha_01":
			wolf_rec = c
			break
	_check(not wolf_rec.is_empty(), "found wild_wolf_alpha_01 in ecology roster")
	var wild_wolf_src: String = str(wolf_rec.get("hydrated_from", ""))
	_check(wild_wolf_src in ["catalog", "m1_samples"], "wild_wolf_alpha_01 hydrated from real GLB (got %s)" % wild_wolf_src)
	if bool(missing_cat.get("ok", false)):
		var pop_sources: Dictionary = pop_res.get("hydrated_stats", {}) as Dictionary
		_check(int(pop_sources.get("fallback", 0)) == 0, "baked NPC + creature ecology has 0 fallback meshes (got %d)" % int(pop_sources.get("fallback", 0)))

	var wolf_pos: Vector3 = (wolf_rec["node"] as Node3D).position
	var saw_night_glow: bool = false
	var saw_blink: bool = false
	for _frame: int in range(30):
		ecology.step_visuals(1.0 / 30.0, {"ambient_light": 0.08, "hour": 23.0}, wolf_pos + Vector3(0.0, 0.0, 8.0))
		for m_raw: Variant in (wolf_rec.get("eye_materials", []) as Array):
			if m_raw is ShaderMaterial:
				var glow_v: float = float((m_raw as ShaderMaterial).get_shader_parameter("eye_night_glow"))
				if glow_v > 0.20:
					saw_night_glow = true
		for c: Dictionary in ecology.get_creatures():
			for m_raw: Variant in (c.get("eye_materials", []) as Array):
				if m_raw is ShaderMaterial:
					if float((m_raw as ShaderMaterial).get_shader_parameter("eye_blink_closed")) > 0.05:
						saw_blink = true
	# Advance additional frames if needed to guarantee at least one natural blink cycle
	var extra_steps: int = 0
	while not saw_blink and extra_steps < 120:
		ecology.step_visuals(0.04, {"ambient_light": 0.08}, wolf_pos + Vector3(0.0, 0.0, 8.0))
		for c: Dictionary in ecology.get_creatures():
			for m_raw: Variant in (c.get("eye_materials", []) as Array):
				if m_raw is ShaderMaterial and float((m_raw as ShaderMaterial).get_shader_parameter("eye_blink_closed")) > 0.05:
					saw_blink = true
		extra_steps += 1
	_check(saw_night_glow, "Option B nocturnal eye_night_glow active on wolf ShaderMaterial")
	_check(saw_blink, "Option B eye_blink_closed cycle triggered across creatures")

	# Test interact_nearest beside Blacksmith Bren
	var smith_pos: Vector3 = (npcs[0]["node"] as Node3D).position
	var interact_res: Dictionary = ecology.interact_nearest(smith_pos + Vector3(0.0, 0.0, 1.8), Vector3(0.0, 0.0, -1.0), 4.0)
	_check(bool(interact_res.get("ok", false)), "interact_nearest found nearby NPC")
	_check(str(interact_res.get("kind", "")) == "npc" and str(interact_res.get("role", "")) == "blacksmith", "interact_nearest resolved Blacksmith Bren")
	_check(not str(interact_res.get("dialogue_line", "")).is_empty(), "blacksmith returned dialogue line")
	_check(not (interact_res.get("quest", {}) as Dictionary).is_empty(), "blacksmith returned quest payload")
	_check((interact_res.get("craft_recipes", []) as Array).size() >= 1, "blacksmith returned craft recipes")

	# Test apply_player_attack + elemental chemistry (water -> ice freeze -> fire melt -> defeat -> loot)
	var live_wolf_pos: Vector3 = (wolf_rec["node"] as Node3D).position
	var atk_origin: Vector3 = live_wolf_pos + Vector3(0.0, 0.0, 2.0)
	var atk_fwd: Vector3 = Vector3(0.0, 0.0, -1.0)

	var atk1: Dictionary = ecology.apply_player_attack(atk_origin, atk_fwd, 15.0, "water")
	_check(int(atk1.get("hit_count", 0)) >= 1, "water attack hit hostile wolf")
	_check(str(wolf_rec.get("element_status", "")) == "wet", "water attack applied wet status")

	live_wolf_pos = (wolf_rec["node"] as Node3D).position
	var atk2: Dictionary = ecology.apply_player_attack(live_wolf_pos + Vector3(0.0, 0.0, 1.8), atk_fwd, 20.0, "ice")
	_check((atk2.get("reactions", []) as Array).has("freeze"), "wet + ice triggered freeze elemental reaction")
	_check(str(wolf_rec.get("element_status", "")) == "frozen", "freeze applied frozen status")

	live_wolf_pos = (wolf_rec["node"] as Node3D).position
	var atk3: Dictionary = ecology.apply_player_attack(live_wolf_pos + Vector3(0.0, 0.0, 1.8), atk_fwd, 40.0, "fire")
	_check((atk3.get("reactions", []) as Array).has("melt"), "frozen + fire triggered melt elemental reaction")
	_check(not bool(wolf_rec.get("alive", true)), "wolf defeated after elemental combo")
	_check((atk3.get("defeated_ids", []) as Array).has("wild_wolf_alpha_01"), "defeated_ids includes wild_wolf_alpha_01")
	_check((atk3.get("loot_drops", []) as Array).size() >= 1, "defeat produced loot drop")

	var loot_res: Dictionary = ecology.interact_nearest(live_wolf_pos + Vector3(0.0, 0.0, 1.0), atk_fwd, 4.0)
	_check(bool(loot_res.get("ok", false)) and str(loot_res.get("kind", "")) == "loot", "interact_nearest collected defeated wolf loot")
	_check(int(loot_res.get("gold_gain", 0)) > 0, "loot granted gold")
	_check(bool(interact_res.get("runtime_synced", false)) and bool(atk1.get("runtime_synced", false)), "runtime_node byte-envelope submit synced NPC quest and combat status")
	_check(mock_rt.commands.size() >= 4, "mock runtime received >= 4 authoritative command envelopes (got %d)" % mock_rt.commands.size())

	# ------------------------------------------------------------------
	# 4. Full Teardown & 0-Leak Verification
	# ------------------------------------------------------------------
	ecology.clear_actors()
	root.remove_child(ecology)
	ecology.free()

	world_stream.clear_world()
	root.remove_child(world_stream)
	world_stream.free()

	hydrator.clear_cache()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(final_orphans == baseline_orphans, "Full teardown 0 orphan leak (got %d vs %d)" % [final_orphans, baseline_orphans])
