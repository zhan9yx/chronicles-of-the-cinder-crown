extends SceneTree

## Headless verification suite for Track B7:
## - Rust GDExtension SeedWorldDirectorNode (init, Deepwell Floor 1 & Floor 3 Boss Room,
##   once-only chest loot, campaign + quest DAG + warfront + region scheduler, companion
##   party recruit/dismiss/formation/order, F5/F9 atomic snapshot/restore).
## - Godot SeedDungeonDelveRuntime (Zone W Frontier Ruins Deepwell Entrance Portal with
##   zero overlap, walkable Jolt-collided 3D stepped-voxel underground dungeon at y=-180m,
##   Option B monsters + CreatureAnimator + nocturnal eye glow, Return Portal & Descending
##   Stairs, exit_to_overworld, macro-world Journal summary, and 0 orphan / 0 RID leaks).

var _started: bool = false
var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _process(_delta: float) -> bool:
	if _started:
		return false
	_started = true
	_run_suite_async()
	return false


func _cast_down_ray(world_3d: World3D, xz_pos: Vector3, top_offset: float = 1.8, bottom_offset: float = 3.2) -> Dictionary:
	var space: PhysicsDirectSpaceState3D = world_3d.direct_space_state
	if space == null:
		return {}
	var query: PhysicsRayQueryParameters3D = PhysicsRayQueryParameters3D.create(
		xz_pos + Vector3(0.0, top_offset, 0.0),
		xz_pos + Vector3(0.0, -bottom_offset, 0.0)
	)
	query.collide_with_bodies = true
	query.collide_with_areas = false
	return space.intersect_ray(query)


func _cast_segment_ray(world_3d: World3D, from_pos: Vector3, to_pos: Vector3) -> Dictionary:
	var space: PhysicsDirectSpaceState3D = world_3d.direct_space_state
	if space == null:
		return {}
	var query: PhysicsRayQueryParameters3D = PhysicsRayQueryParameters3D.create(from_pos, to_pos)
	query.collide_with_bodies = true
	query.collide_with_areas = false
	return space.intersect_ray(query)


func _run_suite_async() -> void:
	await physics_frame
	await process_frame

	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_phys_active: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)
	var baseline_render_objs: int = RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)

	# ------------------------------------------------------------------
	# 1. Verify Rust GDExtension SeedWorldDirectorNode Registration & Init
	# ------------------------------------------------------------------
	_check(ClassDB.class_exists("SeedWorldDirectorNode"), "SeedWorldDirectorNode registered in ClassDB")

	var delve: SeedDungeonDelveRuntime = SeedDungeonDelveRuntime.new()
	delve.name = "SeedDungeonDelveRuntime"
	root.add_child(delve)

	var init_ok: bool = delve.initialize_director(202604)
	_check(init_ok, "initialize_director(202604) returned true")
	_check(delve.get_backend_name() == "rust_gdext", "delve runtime bound to rust_gdext (got %s)" % delve.get_backend_name())
	_check(delve.get_director_node() != null, "SeedWorldDirectorNode instance attached")

	# ------------------------------------------------------------------
	# 2. Verify Zone W Frontier Ruins Entrance Portal & Zero Overlap
	# ------------------------------------------------------------------
	var portal_node: Node3D = delve.get_overworld_portal_node()
	var portal_pos: Vector3 = delve.get_overworld_portal_position()
	_check(portal_node != null and is_instance_valid(portal_node), "Deepwell Entrance Portal spawned")
	_check(
		str(portal_node.get_meta("interactable_hint", "")) == "[E] 进入深井地下城 (第 1 层)",
		"Portal carries exact interactable tag '[E] 进入深井地下城 (第 1 层)'"
	)
	_check(is_equal_approx(portal_pos.y, 36.0), "Portal grounded on w_frontier_ruins_ridge y=36m (got %.2f)" % portal_pos.y)
	_check(portal_pos.x >= -970.0 and portal_pos.x <= -760.0 and portal_pos.z >= -920.0 and portal_pos.z <= -770.0, "Portal lies strictly inside Zone W Frontier Ruins ridge bounds")

	if FileAccess.file_exists("res://data/capital_site_plan.json"):
		var plan_raw: Variant = JSON.parse_string(FileAccess.get_file_as_string("res://data/capital_site_plan.json"))
		if plan_raw is Dictionary:
			var plan: Dictionary = plan_raw as Dictionary
			var min_clearance: float = 99999.0
			for b_raw: Variant in (plan.get("v1_buildings", []) as Array):
				if b_raw is Dictionary:
					var bpos_arr: Array = (b_raw as Dictionary).get("pos", [0.0, 0.0, 0.0]) as Array
					var bp: Vector3 = Vector3(float(bpos_arr[0]), float(bpos_arr[1]), float(bpos_arr[2]))
					min_clearance = minf(min_clearance, portal_pos.distance_to(bp))
			for wkey: Variant in (plan.get("wilds_anchors", {}) as Dictionary).keys():
				var wd: Dictionary = (plan["wilds_anchors"] as Dictionary)[wkey] as Dictionary
				var warr: Array = wd.get("pos", [0.0, 0.0, 0.0]) as Array
				var wp: Vector3 = Vector3(float(warr[0]), float(warr[1]), float(warr[2]))
				min_clearance = minf(min_clearance, portal_pos.distance_to(wp))
			for n_raw: Variant in (plan.get("npc_stations", []) as Array):
				if n_raw is Dictionary:
					var narr: Array = (n_raw as Dictionary).get("pos", [0.0, 0.0, 0.0]) as Array
					var np: Vector3 = Vector3(float(narr[0]), float(narr[1]), float(narr[2]))
					min_clearance = minf(min_clearance, portal_pos.distance_to(np))
			_check(min_clearance >= 40.0, "Deepwell Portal has >= 40m clearance from all existing landmarks/buildings/wildlife/NPCs (got %.1fm)" % min_clearance)

	var hydrator: SeedAssetHydrator = SeedAssetHydrator.new()

	# ------------------------------------------------------------------
	# 3. Enter Deepwell Floor 1: Geometry, Jolt Collision, Monsters, Chest Loot
	# ------------------------------------------------------------------
	var f1: Dictionary = delve.enter_deepwell_floor(1, hydrator)
	_check(bool(f1.get("ok", false)), "enter_deepwell_floor(1) succeeded")
	_check(int(f1.get("floor_index", 0)) == 1, "Floor 1 index == 1")
	_check(str(f1.get("backend", "")) == "rust_gdext", "Floor 1 generated by rust_gdext")
	_check(int(f1.get("room_count", 0)) >= 5, "Floor 1 has >= 5 rooms (got %d)" % int(f1.get("room_count", 0)))
	_check(int(f1.get("monster_count", 0)) >= 4, "Floor 1 spawned >= 4 Option B monsters (got %d)" % int(f1.get("monster_count", 0)))
	_check(int(f1.get("chest_count", 0)) >= 2, "Floor 1 spawned >= 2 treasure chests (got %d)" % int(f1.get("chest_count", 0)))
	_check(str(f1.get("boss_id", "")).is_empty(), "Floor 1 is non-boss floor")

	var f1_spawn: Vector3 = f1.get("spawn_pos", Vector3.ZERO) as Vector3
	var f1_ret: Vector3 = f1.get("return_portal_pos", Vector3.ZERO) as Vector3
	var f1_next: Vector3 = f1.get("next_floor_pos", Vector3.ZERO) as Vector3
	_check(absf(f1_spawn.y - (-180.0)) <= 0.25, "Floor 1 positioned underground at y=-180m (got %.2f)" % f1_spawn.y)

	# Wait 2 physics frames so Jolt Physics broadphase indexes all dungeon StaticBody3Ds
	await physics_frame
	await physics_frame

	var world_3d: World3D = root.get_world_3d()
	_check(world_3d != null, "World3D available for Jolt raycasts")
	if world_3d != null:
		var hit_spawn: Dictionary = _cast_down_ray(world_3d, f1_spawn)
		_check(not hit_spawn.is_empty() and absf((hit_spawn["position"] as Vector3).y - (-180.0)) <= 0.15, "Jolt raycast hits Floor 1 spawn floor at y=-180m")

		var hit_corridor: Dictionary = _cast_down_ray(world_3d, Vector3(0.0, -180.0, -11.5))
		_check(not hit_corridor.is_empty() and absf((hit_corridor["position"] as Vector3).y - (-180.0)) <= 0.15, "Jolt raycast hits Floor 1 corridor floor at y=-180m")

		var hit_reliquary: Dictionary = _cast_down_ray(world_3d, Vector3(-20.0, -180.0, -24.0))
		_check(not hit_reliquary.is_empty() and absf((hit_reliquary["position"] as Vector3).y - (-180.0)) <= 0.15, "Jolt raycast hits Floor 1 reliquary chamber floor")

		var hit_next: Dictionary = _cast_down_ray(world_3d, f1_next + Vector3(0.0, 0.0, 2.0))
		_check(not hit_next.is_empty() and absf((hit_next["position"] as Vector3).y - (-180.0)) <= 0.25, "Jolt raycast hits Floor 1 descent chamber floor")

		# Doorway walkability raycast from Room 0 through Corridor 0->1 into Room 1 (chest height)
		var doorway_block: Dictionary = _cast_segment_ray(world_3d, Vector3(0.0, -178.8, -4.5), Vector3(0.0, -178.8, -18.5))
		_check(doorway_block.is_empty(), "Corridor doorway passage Room 0 -> Room 1 is unobstructed")

	# Verify Option B CreatureAnimator + rank/role metadata on Floor 1 monsters
	var f1_monsters: Array[Dictionary] = delve.get_active_monsters()
	var anim_count: int = 0
	var real_glb_mobs: int = 0
	for m: Dictionary in f1_monsters:
		if m.get("animator", null) is CreatureAnimator:
			anim_count += 1
		if str(m.get("hydrated_from", "")) in ["catalog", "m1_samples"]:
			real_glb_mobs += 1
	_check(anim_count == f1_monsters.size(), "All Floor 1 monsters attached CreatureAnimator (%d/%d)" % [anim_count, f1_monsters.size()])
	_check(real_glb_mobs >= 2, "Floor 1 hydrated real Option B monster GLBs (got %d)" % real_glb_mobs)

	# Verify once-only Floor 1 chest loot (backed by Rust LootLedger)
	var f1_chests: Array[Dictionary] = delve.get_active_chests()
	_check(not f1_chests.is_empty(), "Floor 1 chest list non-empty")
	var first_chest_id: String = str(f1_chests[0].get("chest_id", ""))
	var open_1: Dictionary = delve.open_dungeon_chest(first_chest_id, 0)
	_check(bool(open_1.get("ok", false)), "First open of Floor 1 chest succeeded")
	_check(not str(open_1.get("reward_id", "")).is_empty(), "Chest granted deterministic reward_id")
	var prov: Dictionary = open_1.get("provenance", {}) as Dictionary
	_check(str(prov.get("origin_world_digest", "")).length() == 4, "Loot drop carries 4-char provenance origin_world_digest")

	var open_2: Dictionary = delve.open_dungeon_chest(first_chest_id, 0)
	_check(not bool(open_2.get("ok", true)), "Reopening same Floor 1 chest fails closed (ChestAlreadyOpened)")

	# ------------------------------------------------------------------
	# 4. Enter Floor 3 Milestone Boss Room: Apex Boss, Jolt Floor, Step Animation
	# ------------------------------------------------------------------
	var f3: Dictionary = delve.enter_deepwell_floor(3, hydrator)
	_check(bool(f3.get("ok", false)), "enter_deepwell_floor(3) succeeded")
	_check(int(f3.get("floor_index", 0)) == 3, "Floor 3 index == 3")
	var boss_id: String = str(f3.get("boss_id", ""))
	_check(not boss_id.is_empty(), "Floor 3 milestone floor spawned boss_id (%s)" % boss_id)
	var boss_pos: Vector3 = f3.get("boss_pos", Vector3.ZERO) as Vector3
	_check(absf(boss_pos.y - (-180.0)) <= 0.25, "Floor 3 boss grounded in Boss Sanctum at y=-180m")

	await physics_frame
	await physics_frame
	if world_3d != null:
		var hit_boss_floor: Dictionary = _cast_down_ray(world_3d, boss_pos)
		_check(not hit_boss_floor.is_empty() and absf((hit_boss_floor["position"] as Vector3).y - (-180.0)) <= 0.15, "Jolt raycast hits Floor 3 Boss Sanctum floor")

	var boss_rec: Dictionary = {}
	for m: Dictionary in delve.get_active_monsters():
		if bool(m.get("is_boss", false)):
			boss_rec = m
			break
	_check(not boss_rec.is_empty(), "Floor 3 boss record found in active monsters")
	_check(str(boss_rec.get("rank", "")) == "boss", "Floor 3 boss has taxonomy rank == boss")
	_check(not str(boss_rec.get("apex_encounter_id", "")).is_empty(), "Floor 3 boss backed by seed_core::apex encounter")
	_check(boss_rec.get("animator", null) is CreatureAnimator, "Floor 3 boss attached CreatureAnimator")

	# Step delve across 18 frames and verify Option B nocturnal dungeon eye glow + hazard check
	var saw_boss_night_glow: bool = false
	var last_step: Dictionary = {}
	for _i: int in range(18):
		last_step = delve.step_delve(1.0 / 30.0, boss_pos + Vector3(0.0, 0.0, 4.0))
		for em_raw: Variant in (boss_rec.get("eye_materials", []) as Array):
			if em_raw is ShaderMaterial:
				if float((em_raw as ShaderMaterial).get_shader_parameter("eye_night_glow")) > 0.20:
					saw_boss_night_glow = true
	_check(saw_boss_night_glow, "Floor 3 boss Option B eye_night_glow active underground")
	_check(bool(last_step.get("in_dungeon", false)) and int(last_step.get("floor_index", 0)) == 3, "step_delve telemetry tracks Floor 3")

	# Stand on Floor 3 ember grate hazard tile and confirm hazard_damage > 0
	var haz_step: Dictionary = delve.step_delve(0.05, Vector3(5.5, -180.0, -52.0))
	_check(float(haz_step.get("hazard_damage", 0.0)) > 0.0, "step_delve detects hazard tile damage in Boss Sanctum")

	# Defeat all Floor 3 monsters including boss and confirm encounter settlement
	var clear_res: Dictionary = {}
	for m: Dictionary in delve.get_active_monsters():
		clear_res = delve.defeat_dungeon_monster(str(m.get("id", "")))
	_check(bool(clear_res.get("floor_cleared", false)), "Defeating all Floor 3 monsters + boss cleared floor")
	var settle_dict: Dictionary = clear_res.get("settlement", {}) as Dictionary
	_check(bool(settle_dict.get("cleared", false)), "Rust SeedWorldDirectorNode settled Floor 3 encounter & campaign_rewards")

	# ------------------------------------------------------------------
	# 5. Campaign, Quest-Graph & Warfront Advance + Journal Summary
	# ------------------------------------------------------------------
	var adv1: Dictionary = delve.advance_campaign_and_warfront(1, {
		"action": "advance_quest_stage",
		"quest_id": "q_ch1_deepwell_threshold",
		"next_stage_id": "stg_clear_floor1",
	})
	_check(bool(adv1.get("ok", false)) and int(adv1.get("day", 0)) == 1, "Campaign advanced to Day 1")

	var adv2: Dictionary = delve.advance_campaign_and_warfront(2, {
		"action": "advance_quest_stage",
		"quest_id": "q_ch1_deepwell_threshold",
		"next_stage_id": "end_vanguard_push",
	})
	_check(bool(adv2.get("ok", false)), "Quest q_ch1_deepwell_threshold completed ending branch end_vanguard_push")
	_check((adv2.get("completed_quests", []) as Array).size() >= 1, "Completed quest recorded in QuestGraphRuntime")
	_check((adv2.get("unlocked_chapters", []) as Array).size() >= 2, "Chapter 2 unlocked after Chapter 1 ending")

	var adv3: Dictionary = delve.advance_campaign_and_warfront(3, {
		"action": "resolve_border_campaign",
		"polity_id": "polity_cinder_crown",
		"tile_id": "tile_frontier_ruins",
		"region_id": "region_frontier_ruins",
		"contributor_id": "contrib_hero_01",
	})
	_check(bool(adv3.get("ok", false)) and int(adv3.get("day", 0)) == 3, "Campaign & warfront advanced to Day 3")
	var wf3: Dictionary = adv3.get("warfront_status", {}) as Dictionary
	_check(int(wf3.get("population_total", 0)) == 175, "Warfront population conservation exact (expected 175, got %d)" % int(wf3.get("population_total", 0)))
	_check(int(wf3.get("annexation_count", 0)) >= 1, "Campaign border annexation settled (%d)" % int(wf3.get("annexation_count", 0)))
	_check(int(wf3.get("private_contribution_credits", 0)) >= 50, "Private contribution ledger recorded credit separately from public polity")
	_check((adv3.get("regional_events", []) as Array).size() >= 4, "RegionScheduler emitted multi-region day/economic boundary events")

	var macro_sum: Dictionary = delve.get_macro_world_summary()
	_check(bool(macro_sum.get("ok", false)), "get_macro_world_summary() succeeded")
	_check((macro_sum.get("journal_entries", []) as Array).size() >= 2, "Journal J-tab entries populated")
	_check((macro_sum.get("explain_lines", []) as Array).size() >= 4, "Journal J-tab explain_lines populated")

	# ------------------------------------------------------------------
	# 6. Companion Party Recruit, Formation Switch, Tactic Order & Dismiss
	# ------------------------------------------------------------------
	var rec1: Dictionary = delve.manage_companion_party({"cmd": "recruit", "resident_id": "res_comp_kael"})
	_check(bool(rec1.get("ok", false)) and int(rec1.get("party_size", 0)) == 2, "Recruited res_comp_kael -> party_size == 2")

	var rec2: Dictionary = delve.manage_companion_party({"cmd": "recruit", "resident_id": "res_comp_lyra"})
	_check(bool(rec2.get("ok", false)) and int(rec2.get("party_size", 0)) == 3, "Recruited res_comp_lyra -> party_size == 3")
	_check(int((rec2.get("identity_audit", {}) as Dictionary).get("duplicate_clone_count", -1)) == 0, "Single-identity companion invariant: 0 duplicate clones")

	var f_van: Dictionary = delve.manage_companion_party({"cmd": "set_formation", "formation": "vanguard"})
	var f_ski: Dictionary = delve.manage_companion_party({"cmd": "set_formation", "formation": "skirmish"})
	var f_pro: Dictionary = delve.manage_companion_party({"cmd": "set_formation", "formation": "protect"})
	_check(str(f_van.get("formation_kind", "")) == "wedge", "Formation 'vanguard' maps to wedge")
	_check(str(f_ski.get("formation_kind", "")) == "skirmish_line", "Formation 'skirmish' maps to skirmish_line")
	_check(str(f_pro.get("formation_kind", "")) == "protective_ring", "Formation 'protect' maps to protective_ring")

	var van_slots: Array = (f_van.get("formation_layout", {}) as Dictionary).get("slots", []) as Array
	var pro_slots: Array = (f_pro.get("formation_layout", {}) as Dictionary).get("slots", []) as Array
	_check(van_slots.size() == 3 and pro_slots.size() == 3, "Formation layout computed 3 world slots")
	_check(JSON.stringify(van_slots) != JSON.stringify(pro_slots), "Formation switch changes 3D squad slot positions")

	var ord_hold: Dictionary = delve.manage_companion_party({"cmd": "issue_order", "order": "hold_position", "region_id": "region_frontier_ruins"})
	_check(bool(ord_hold.get("ok", false)) and str(ord_hold.get("tactic_order", "")) == "hold_position", "Issued hold_position tactic order")

	var dism: Dictionary = delve.manage_companion_party({"cmd": "dismiss", "resident_id": "res_comp_lyra"})
	_check(bool(dism.get("ok", false)) and int(dism.get("party_size", 0)) == 2, "Dismissed res_comp_lyra cleanly -> party_size == 2")
	_check(int((dism.get("identity_audit", {}) as Dictionary).get("duplicate_clone_count", -1)) == 0, "Post-dismiss single-identity invariant: 0 duplicate clones")

	# ------------------------------------------------------------------
	# 7. F5 / F9 Director Snapshot & Atomic Restore
	# ------------------------------------------------------------------
	var snap_json: String = delve.snapshot_director_json()
	_check(snap_json.length() > 256, "snapshot_director_json produced full director state (%d bytes)" % snap_json.length())

	# Mutate live state forward before restoring
	var _mut_day: Dictionary = delve.advance_campaign_and_warfront(7, {"action": "reinforce_front", "supply_bonus": 100})
	var _mut_form: Dictionary = delve.manage_companion_party({"cmd": "set_formation", "formation": "vanguard"})
	var _mut_rec: Dictionary = delve.manage_companion_party({"cmd": "recruit", "resident_id": "res_comp_thorne"})
	_check(int(delve.get_macro_world_summary().get("day", 0)) == 7, "Mutated state advanced to Day 7 prior to restore")

	# Verify malformed snapshot fails closed without corrupting live Day 7 state
	_check(not delve.restore_director_json("{invalid_json"), "Malformed snapshot rejected cleanly")
	_check(int(delve.get_macro_world_summary().get("day", 0)) == 7, "Failed restore did not corrupt live state")

	# Perform F9 restore and verify exact round-trip parity
	_check(delve.restore_director_json(snap_json), "restore_director_json(snap_json) succeeded")
	var restored_sum: Dictionary = delve.get_macro_world_summary()
	var restored_cp: Dictionary = restored_sum.get("companion_party", {}) as Dictionary
	var restored_dw: Dictionary = restored_sum.get("deepwell_status", {}) as Dictionary
	_check(int(restored_sum.get("day", -1)) == 3, "F9 restored exact day == 3 (got %d)" % int(restored_sum.get("day", -1)))
	_check(str(restored_cp.get("formation", "")) == "protect", "F9 restored exact formation == protect (got %s)" % str(restored_cp.get("formation", "")))
	_check(int(restored_cp.get("party_size", 0)) == 2, "F9 restored exact party_size == 2 (got %d)" % int(restored_cp.get("party_size", 0)))
	_check(int(restored_dw.get("highest_reached_floor", 0)) == 3, "F9 restored highest_reached_floor == 3")
	_check(int(restored_dw.get("opened_chests_count", 0)) == 1, "F9 restored opened_chests_count == 1")

	# ------------------------------------------------------------------
	# 8. Exit to Overworld + Full Teardown with 0 Orphan & 0 RID Leaks
	# ------------------------------------------------------------------
	var exit_res: Dictionary = delve.exit_to_overworld()
	_check(bool(exit_res.get("ok", false)), "exit_to_overworld() succeeded")
	_check(int(exit_res.get("returned_from_floor", 0)) == 3, "Returned from Floor 3")
	_check(not delve.is_in_dungeon(), "is_in_dungeon() == false after exit_to_overworld()")
	var ret_overworld_pos: Vector3 = exit_res.get("overworld_pos", Vector3.ZERO) as Vector3
	_check(ret_overworld_pos.distance_to(portal_pos) <= 6.0, "Returned cleanly beside Frontier Ruins overworld portal")
	_check(delve.get_overworld_portal_node() != null and is_instance_valid(delve.get_overworld_portal_node()), "Overworld entrance portal remains valid after exiting dungeon")

	# Full teardown
	delve.clear_delve()
	root.remove_child(delve)
	delve.free()
	hydrator.clear_cache()

	await physics_frame
	await process_frame
	await physics_frame
	await process_frame

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var final_phys_active: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)
	var final_render_objs: int = RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)
	_check(final_orphans == baseline_orphans, "Full teardown 0 orphan node leak (got %d vs %d)" % [final_orphans, baseline_orphans])
	_check(final_phys_active <= baseline_phys_active, "Full teardown 0 physics RID leak (got %d vs %d)" % [final_phys_active, baseline_phys_active])
	_check(final_render_objs == baseline_render_objs, "Full teardown 0 render object leak (got %d vs %d)" % [final_render_objs, baseline_render_objs])

	if _failures.is_empty():
		print("PASS wp_dungeon_delve_check %d" % _checks)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL wp_dungeon_delve_check: " + f)
		quit(1)
