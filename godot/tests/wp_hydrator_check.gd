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


func _count_lod_multi_vis(root_node: Node) -> int:
	var multi_count: int = 0
	if root_node == null:
		return 0
	if root_node is Node3D and root_node.has_meta("lod_nodes"):
		var lod_map_raw: Variant = root_node.get_meta("lod_nodes")
		if lod_map_raw is Dictionary:
			var lod_map: Dictionary = lod_map_raw as Dictionary
			var vis_tiers: int = 0
			for tier_key: int in [0, 1, 2]:
				var group_raw: Variant = lod_map.get(tier_key, [])
				if group_raw is Array:
					var tier_vis: bool = false
					for n_raw: Variant in (group_raw as Array):
						if n_raw is Node3D and is_instance_valid(n_raw) and (n_raw as Node3D).visible:
							tier_vis = true
							break
					if tier_vis:
						vis_tiers += 1
			if vis_tiers > 1:
				multi_count += 1
	for child: Node in root_node.get_children():
		multi_count += _count_lod_multi_vis(child)
	return multi_count


func _world_xz_rect_for_node(node: Node3D, fallback_size: Vector3) -> Dictionary:
	var b: AABB = AABB(Vector3(-fallback_size.x * 0.5, 0.0, -fallback_size.z * 0.5), fallback_size)
	var xform: Transform3D = node.transform
	var min_x: float = INF
	var max_x: float = -INF
	var min_z: float = INF
	var max_z: float = -INF
	for ix: int in range(2):
		for iy: int in range(2):
			for iz: int in range(2):
				var c: Vector3 = Vector3(
					b.position.x + (b.size.x if ix == 1 else 0.0),
					b.position.y + (b.size.y if iy == 1 else 0.0),
					b.position.z + (b.size.z if iz == 1 else 0.0)
				)
				var w: Vector3 = xform * c
				min_x = minf(min_x, w.x)
				max_x = maxf(max_x, w.x)
				min_z = minf(min_z, w.z)
				max_z = maxf(max_z, w.z)
	return {"x0": min_x, "x1": max_x, "z0": min_z, "z1": max_z, "y": xform.origin.y}


func _dist_point_to_xz_rect(pt: Vector3, rect: Dictionary) -> float:
	var dx: float = maxf(float(rect["x0"]) - pt.x, maxf(0.0, pt.x - float(rect["x1"])))
	var dz: float = maxf(float(rect["z0"]) - pt.z, maxf(0.0, pt.z - float(rect["z1"])))
	return sqrt(dx * dx + dz * dz)


func _rect_overlaps_point(pt: Vector3, rect: Dictionary, pad: float = 0.0) -> bool:
	if absf(pt.y - float(rect["y"])) > 18.0:
		return false
	return (
		pt.x >= float(rect["x0"]) - pad
		and pt.x <= float(rect["x1"]) + pad
		and pt.z >= float(rect["z0"]) - pad
		and pt.z <= float(rect["z1"]) + pad
	)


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
	var wolf_lods: Dictionary = wolf_res.get("lod_nodes", {}) as Dictionary
	_check(wolf_lods.has(0) and wolf_lods.has(1) and wolf_lods.has(2), "hydrate_asset returns lod_nodes {0,1,2} dict")

	var hero_res: Dictionary = hydrator.hydrate_asset(
		"hero_body_standard_100",
		test_stage,
		Transform3D(Basis.IDENTITY, Vector3(18.0, 0.0, 0.0)),
		{"as_creature": true, "family_id": "human"}
	)
	_check(bool(hero_res.get("ok", false)), "hero avatar hydrated cleanly")
	_check(_count_lod_multi_vis(test_stage) == 0, "unit stage hydrated assets have lod_multi_vis == 0 (got %d)" % _count_lod_multi_vis(test_stage))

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

	# Verify coplanar Z-fighting +0.025m vertical lift on hydrated terrace structures
	var l17_node: Node3D = lms["L17"]["node"] as Node3D
	var l20_node: Node3D = lms["L20"]["node"] as Node3D
	_check(l17_node != null and absf(l17_node.position.y - 136.025) <= 0.005, "L17 lifted +0.025m above terrace top (got %.4f)" % (l17_node.position.y if l17_node != null else -1.0))
	_check(l20_node != null and absf(l20_node.position.y - 152.025) <= 0.005, "L20 lifted +0.025m above terrace top (got %.4f)" % (l20_node.position.y if l20_node != null else -1.0))

	# Verify sealed hydro canal south abutment + outward terrace normals + low draw calls
	var terrain_root: Node = world_stream.get_node_or_null("TerracedTerrain")
	var terrain_body: Node = terrain_root.get_node_or_null("CapitalTerraceBody") if terrain_root != null else null
	_check(terrain_body != null and terrain_body.get_node_or_null("CanalSouthAbutmentSill") != null, "hydro canal south mouth sealed with CanalSouthAbutmentSill")
	var terrace_mi: MeshInstance3D = terrain_root.get_node_or_null("CapitalTerraceMesh") as MeshInstance3D if terrain_root != null else null
	_check(terrace_mi != null and terrace_mi.mesh != null, "CapitalTerraceMesh built cleanly")
	if terrace_mi != null and terrace_mi.mesh != null:
		var t_arrs: Array = terrace_mi.mesh.surface_get_arrays(0)
		var t_norms: PackedVector3Array = t_arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array
		_check(t_norms.size() >= 6 and t_norms[0].y > 0.9, "CapitalTerraceMesh top face has outward +Y normal (got %s)" % str(t_norms[0] if t_norms.size() > 0 else Vector3.ZERO))
	var terrain_mesh_count: int = 0
	if terrain_root != null:
		for tc: Node in terrain_root.get_children():
			if tc is MeshInstance3D:
				terrain_mesh_count += 1
	_check(terrain_mesh_count <= 2, "enriched terrace paving stays batched <= 2 draw-call meshes (got %d)" % terrain_mesh_count)

	# Verify Track B4 capital terrain mask rects export
	var mask_rects: Array[Dictionary] = world_stream.get_capital_mask_rects()
	_check(mask_rects.size() >= 25, "get_capital_mask_rects exports all capital terraces (got %d)" % mask_rects.size())
	if not mask_rects.is_empty():
		var m0: Dictionary = mask_rects[0]
		_check(m0.has("x_min") and m0.has("x_max") and m0.has("z_min") and m0.has("z_max") and m0.has("top_y") and m0.has("blend_margin_m"), "capital mask rect has full XZ + top_y + blend_margin_m schema")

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

	# Verify streaming across camera positions & quality tiers + monumental horizon distances (>= 1500m High/Ultra, >= 1100m Medium)
	world_stream.update_streaming(spawns["harbor_quay"] as Vector3, "Low", 0.016)
	world_stream.update_streaming(spawns["citadel_crown"] as Vector3, "Ultra", 0.016)
	_check(world_stream.get_hlod().monumental_lod2_max_distance >= 1500.0, "Ultra monumental HLOD horizon >= 1500m (got %.1f)" % world_stream.get_hlod().monumental_lod2_max_distance)

	# Check Medium tier from hydro_mill (>= 1100m)
	world_stream.update_streaming(spawns["hydro_mill"] as Vector3, "Medium", 0.016)
	_check(world_stream.get_hlod().monumental_lod2_max_distance >= 1100.0, "Medium monumental HLOD horizon >= 1100m (got %.1f)" % world_stream.get_hlod().monumental_lod2_max_distance)
	for mid_lid: String in ["L17", "L18", "L19", "L20"]:
		var mln: Node3D = lms[mid_lid]["node"] as Node3D
		_check(mln != null and mln.visible, "Medium tier keeps %s visible from hydro_mill" % mid_lid)

	# Check High tier from harbor_quay (>= 1500m, iconic 184m Citadel silhouette visible from 0m harbor!)
	world_stream.update_streaming(spawns["harbor_quay"] as Vector3, "High", 0.016)
	_check(world_stream.get_hlod().monumental_lod2_max_distance >= 1500.0, "High monumental HLOD horizon >= 1500m (got %.1f)" % world_stream.get_hlod().monumental_lod2_max_distance)
	for hq_lid: String in ["L17", "L18", "L19", "L20"]:
		var hq_ln: Node3D = lms[hq_lid]["node"] as Node3D
		_check(hq_ln != null and hq_ln.visible, "High tier keeps %s visible from harbor_quay" % hq_lid)

	for _s: int in range(10):
		world_stream.update_streaming(spawns["hydro_mill"] as Vector3, "High", 0.05)
	for hm_lid: String in ["L17", "L18", "L19", "L20"]:
		var hm_ln: Node3D = lms[hm_lid]["node"] as Node3D
		_check(hm_ln != null and hm_ln.visible, "High tier keeps %s visible from hydro_mill" % hm_lid)
	var kit_root_node: Node = world_stream.get_node_or_null("MegacityKitModules")
	if kit_root_node != null:
		for k_name: String in ["kit_mc15_acropolis_plaza_wing", "kit_mc16_civic_hall_annex", "kit_mc17_belfry_spire_east", "kit_mc18_keep_bastion_south", "kit_mc19_reservoir_sluice_ctrl"]:
			var kn: Node3D = kit_root_node.get_node_or_null(k_name) as Node3D
			_check(kn != null and kn.visible, "High tier keeps Citadel %s visible from hydro_mill" % k_name)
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

	# Strictly verify ZERO CapsuleMesh or BoxMesh humans + ALL 7 NPCs outfitted with WearableFitter
	var npcs: Array[Dictionary] = ecology.get_npcs()
	for npc: Dictionary in npcs:
		var nnode: Node = npc.get("node", null) as Node
		_check(nnode != null and not _has_primitive_human_mesh(nnode), "NPC %s uses ZERO CapsuleMesh/BoxMesh" % str(npc.get("id", "")))
		var nfitter: WearableFitter = npc.get("wearable_fitter", null) as WearableFitter
		_check(nfitter != null and nfitter.get_fitted_count() >= 1 and bool(npc.get("outfitted", false)), "NPC %s outfitted via WearableFitter" % str(npc.get("id", "")))

	# Verify ZERO simultaneous multi-LOD visibility (lod_multi_vis == 0) across ENTIRE hydrated world + NPCs + creatures
	var world_lod_multi: int = _count_lod_multi_vis(world_stream)
	var eco_lod_multi: int = _count_lod_multi_vis(ecology)
	_check(world_lod_multi == 0, "SeedWorldStream has lod_multi_vis == 0 (got %d)" % world_lod_multi)
	_check(eco_lod_multi == 0, "SeedNpcEcologyRuntime (7 NPCs + wearables + 14 creatures) has lod_multi_vis == 0 (got %d)" % eco_lod_multi)

	# Automated AABB Overlap Audit: ZERO NPCs, ZERO district spawns, ZERO player_spawn, ZERO hydro_mill_anchor overlap ANY landmark/building AABB
	var struct_rects: Array[Dictionary] = []
	var l08_rect: Dictionary = {}
	var l07_rect: Dictionary = {}
	for lid_raw: Variant in lms.keys():
		var lid_s: String = str(lid_raw)
		var lm_rec: Dictionary = lms[lid_raw] as Dictionary
		var lnode: Node3D = lm_rec.get("node", null) as Node3D
		if lnode != null:
			var r: Dictionary = _world_xz_rect_for_node(lnode, lm_rec.get("envelope_m", Vector3(24.0, 16.0, 24.0)) as Vector3)
			r["id"] = lid_s
			struct_rects.append(r)
			if lid_s == "L08":
				l08_rect = r
			elif lid_s == "L07":
				l07_rect = r
	var site_plan_audit: Dictionary = world_stream.load_site_plan()
	var bld_root: Node = world_stream.get_node_or_null("DistrictBuildingsV1")
	if bld_root != null:
		for b_raw: Variant in (site_plan_audit.get("v1_buildings", []) as Array):
			if b_raw is Dictionary:
				var bd: Dictionary = b_raw as Dictionary
				var bn: Node3D = bld_root.get_node_or_null(str(bd.get("id", ""))) as Node3D
				if bn != null:
					var sz_arr: Array = bd.get("size_m", [12.0, 9.0, 10.0]) as Array
					var br: Dictionary = _world_xz_rect_for_node(bn, Vector3(float(sz_arr[0]), float(sz_arr[1]), float(sz_arr[2])))
					br["id"] = str(bd.get("id", ""))
					struct_rects.append(br)
	var kit_root_audit: Node = world_stream.get_node_or_null("MegacityKitModules")
	if kit_root_audit != null:
		for k_raw: Variant in (site_plan_audit.get("kit_placements", []) as Array):
			if k_raw is Dictionary:
				var kd: Dictionary = k_raw as Dictionary
				var kn: Node3D = kit_root_audit.get_node_or_null(str(kd.get("id", ""))) as Node3D
				if kn != null:
					var sz_arr: Array = kd.get("size_m", [16.0, 12.0, 12.0]) as Array
					var kr: Dictionary = _world_xz_rect_for_node(kn, Vector3(float(sz_arr[0]), float(sz_arr[1]), float(sz_arr[2])))
					kr["id"] = str(kd.get("id", ""))
					struct_rects.append(kr)

	var overlap_count: int = 0
	var hydro_anchor_pos: Vector3 = layout.get("hydro_mill_anchor", Vector3.ZERO) as Vector3
	var waterfall_pos: Vector3 = layout.get("waterfall_source_pos", Vector3.ZERO) as Vector3
	var p_spawn_pos: Vector3 = layout.get("player_spawn", Vector3.ZERO) as Vector3
	var audit_points: Array[Dictionary] = [
		{"name": "player_spawn", "pos": p_spawn_pos},
		{"name": "hydro_mill_anchor", "pos": hydro_anchor_pos},
		{"name": "waterfall_source_pos", "pos": waterfall_pos},
	]
	for sk_raw: Variant in spawns.keys():
		audit_points.append({"name": "spawn:%s" % str(sk_raw), "pos": spawns[sk_raw] as Vector3})
	for npc: Dictionary in npcs:
		audit_points.append({"name": "npc:%s" % str(npc.get("id", "")), "pos": (npc["node"] as Node3D).position})

	for ap: Dictionary in audit_points:
		var pt: Vector3 = ap["pos"] as Vector3
		for sr: Dictionary in struct_rects:
			if _rect_overlaps_point(pt, sr, 0.5):
				overlap_count += 1
				_check(false, "AABB overlap detected: %s at %s overlaps %s" % [str(ap["name"]), str(pt), str(sr["id"])])
	_check(overlap_count == 0, "AABB overlap audit passed with 0 NPC/spawn/anchor overlaps (got %d)" % overlap_count)

	if not l08_rect.is_empty():
		var hydro_clear_l08: float = _dist_point_to_xz_rect(hydro_anchor_pos, l08_rect)
		_check(hydro_clear_l08 >= 6.0, "hydro_mill_anchor >= 6m clear of L08 walls (got %.2fm)" % hydro_clear_l08)
	if not l07_rect.is_empty():
		for npc: Dictionary in npcs:
			if str(npc.get("id", "")) == "npc_guard_market_02":
				var g_clear: float = _dist_point_to_xz_rect((npc["node"] as Node3D).position, l07_rect)
				_check(g_clear >= 5.0, "npc_guard_market_02 >= 5m clear of L07 tavern (got %.2fm)" % g_clear)

	# Verify rank/role metadata tags & emergent ecology habits (patrol/forage/rest/alert/flee/pack_call)
	var eco_summary: Dictionary = ecology.get_ecology_summary()
	_check(int(eco_summary.get("outfitted_npc_count", 0)) == npcs.size(), "all %d NPCs outfitted (got %d)" % [npcs.size(), int(eco_summary.get("outfitted_npc_count", 0))])
	var rank_counts: Dictionary = eco_summary.get("rank_counts", {}) as Dictionary
	var role_counts: Dictionary = eco_summary.get("role_counts", {}) as Dictionary
	_check(int(rank_counts.get("普通", 0)) >= 1 and int(rank_counts.get("精英", 0)) >= 1 and int(rank_counts.get("首领", 0)) >= 1, "ecology covers 普通/精英/首领 ranks (%s)" % str(rank_counts))
	_check(int(role_counts.get("战士", 0)) >= 1 and int(role_counts.get("哨兵", 0)) >= 1 and int(role_counts.get("掠夺者", 0)) >= 1, "ecology covers 战士/哨兵/掠夺者 roles (%s)" % str(role_counts))
	for c: Dictionary in ecology.get_creatures():
		var cnode: Node = c.get("node", null) as Node
		_check(cnode != null and cnode.has_meta("rank_zh") and cnode.has_meta("combat_role_zh") and cnode.has_meta("ecology_habit"), "creature %s carries rank/role/habit metadata" % str(c.get("id", "")))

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
	var saw_pack_call: bool = false
	for _frame: int in range(30):
		ecology.step_visuals(1.0 / 30.0, {"ambient_light": 0.08, "hour": 23.0}, wolf_pos + Vector3(0.0, 0.0, 8.0))
		if str(wolf_rec.get("ecology_habit", "")) == "pack_call":
			saw_pack_call = true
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
	_check(saw_pack_call, "alpha wolf triggered emergent pack_call ecology habit")

	# Verify skittish meadow deer triggers flee habit when approached
	var deer_rec: Dictionary = {}
	for c: Dictionary in ecology.get_creatures():
		if str(c.get("id", "")) == "eco_deer_meadow_01":
			deer_rec = c
			break
	if not deer_rec.is_empty():
		var deer_pos: Vector3 = (deer_rec["node"] as Node3D).position
		ecology.step_visuals(0.05, {"ambient_light": 0.80}, deer_pos + Vector3(0.0, 0.0, 3.0))
		_check(str(deer_rec.get("ecology_habit", "")) == "flee", "skittish meadow deer enters flee ecology habit on close approach")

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
