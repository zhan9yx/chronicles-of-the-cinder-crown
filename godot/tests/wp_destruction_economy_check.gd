extends SceneTree

## Headless verification harness for Track B8:
## - SeedDestructionFireRuntime (destructible props & ore veins with zero
##   landmark/NPC overlap, shatter debris + exact voxel conservation + idempotent
##   salvage loot, spreading 3D FireFront + heat proximity states + rain/water/
##   bucket quenching + rising steam puffs, ClothRig wind-responsive banners,
##   F5/F9 serialize/restore, 0 leaks).
## - SeedStationCraftEconomy (Forge Anvil, Alchemy Bench, Cooking Hearth with
##   immediate Universal Food Buffs via runtime_node record_dining/apply_status,
##   Market Ledger with 4-district dynamic trade-route pricing, zero wash-trade
##   arbitrage, Workshop/Estate upgrade tiers, F5/F9 serialize/restore, 0 leaks).

var _ran: bool = false
var _checks: int = 0
var _failures: Array[String] = []


class MockRuntimeNode extends Node:
	var commands: Array[Dictionary] = []
	var dining_count: int = 0
	var status_count: int = 0
	var revision: int = 0

	func get_tick() -> int:
		return 100 + commands.size()

	func get_revision() -> int:
		return revision

	func submit_command_with_id(cmd_id: String, cmd_json: String) -> Dictionary:
		var parsed: Variant = JSON.parse_string(cmd_json)
		if not (parsed is Dictionary):
			return {"ok": false, "code": "invalid_json"}
		var d: Dictionary = parsed as Dictionary
		var kind: String = str(d.get("kind", ""))
		revision += 1
		commands.append({"cmd_id": cmd_id, "kind": kind, "body": d.get("body", {})})
		if kind == "record_dining":
			dining_count += 1
		elif kind == "apply_status":
			status_count += 1
		return {"ok": true, "command_id": cmd_id, "kind": kind, "revision": revision}

	func close(_epoch: int) -> bool:
		return true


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
		print("PASS wp_destruction_economy_check %d" % _checks)
		quit(0)
	else:
		for f: String in _failures:
			printerr("FAIL wp_destruction_economy_check: " + f)
		quit(1)
	return false


func _load_site_plan_layout() -> Dictionary:
	var path: String = "res://data/capital_site_plan.json"
	if not FileAccess.file_exists(path):
		return {}
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	if not (parsed is Dictionary):
		return {}
	return parsed as Dictionary


func _overlaps_any_landmark_or_npc(pos: Vector3, prop_rad: float, site_plan: Dictionary) -> bool:
	for lm_raw: Variant in (site_plan.get("landmarks", []) as Array):
		if not (lm_raw is Dictionary):
			continue
		var lm: Dictionary = lm_raw as Dictionary
		var lp_arr: Array = lm.get("godot_pos", [0.0, 0.0, 0.0]) as Array
		var env_arr: Array = lm.get("envelope_m", [20.0, 12.0, 20.0]) as Array
		var lp := Vector3(float(lp_arr[0]), float(lp_arr[1]), float(lp_arr[2]))
		if absf(lp.y - pos.y) > 8.0:
			continue
		if absf(pos.x - lp.x) < (float(env_arr[0]) * 0.5 + prop_rad) and absf(pos.z - lp.z) < (float(env_arr[2]) * 0.5 + prop_rad):
			return true
	for npc_raw: Variant in (site_plan.get("npc_stations", []) as Array):
		if not (npc_raw is Dictionary):
			continue
		var np_arr: Array = (npc_raw as Dictionary).get("pos", [0.0, 0.0, 0.0]) as Array
		var np := Vector3(float(np_arr[0]), float(np_arr[1]), float(np_arr[2]))
		if absf(np.y - pos.y) > 5.0:
			continue
		if Vector2(pos.x - np.x, pos.z - np.z).length() < (1.8 + prop_rad):
			return true
	return false


func _run_suite() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var site_plan: Dictionary = _load_site_plan_layout()

	# Probe live Rust SeedRuntimeNode GDExtension (falling back to MockRuntimeNode if absent)
	var runtime_node: Node = null
	var using_rust_runtime: bool = false
	if ClassDB.class_exists(&"SeedRuntimeNode"):
		var raw_rt: Object = ClassDB.instantiate(&"SeedRuntimeNode")
		if raw_rt is Node:
			runtime_node = raw_rt as Node
			runtime_node.name = "LiveSeedRuntimeNode"
			root.add_child(runtime_node)
			if runtime_node.has_method("open_world"):
				var opened: bool = bool(runtime_node.call("open_world", 202604, JSON.stringify({"world_id": "b8_verify", "bootstrap_playable": true})))
				_check(opened, "SeedRuntimeNode.open_world succeeded")
			using_rust_runtime = true
		elif raw_rt != null and not (raw_rt is RefCounted):
			raw_rt.free()
	if runtime_node == null:
		runtime_node = MockRuntimeNode.new()
		runtime_node.name = "MockSeedRuntimeNode"
		root.add_child(runtime_node)

	var rev_before: int = int(runtime_node.call("get_revision")) if runtime_node.has_method("get_revision") else 0

	# =========================================================================
	# PART 1: SeedDestructionFireRuntime (Props, Shatter, Salvage, FireFront,
	#         Water/Rain Quench -> Steam, ClothRig Guild Banners, F5/F9)
	# =========================================================================
	var dest_rt: SeedDestructionFireRuntime = SeedDestructionFireRuntime.new()
	dest_rt.name = "SeedDestructionFireRuntime"
	root.add_child(dest_rt)

	var pop_dest: Dictionary = dest_rt.populate_world(site_plan)
	_check(bool(pop_dest.get("ok", false)), "populate_world succeeded")
	var prop_counts: Dictionary = pop_dest.get("prop_counts", {}) as Dictionary
	_check(int(prop_counts.get("wooden_crate", 0)) >= 4, "spawned >= 4 wooden crates")
	_check(int(prop_counts.get("dry_brush", 0)) >= 4, "spawned >= 4 dry brush piles")
	_check(int(prop_counts.get("ruin_pillar", 0)) >= 2, "spawned >= 2 ruin masonry pillars")
	_check(int(prop_counts.get("copper_vein", 0)) >= 2, "spawned >= 2 copper ore veins")
	_check(int(prop_counts.get("iron_vein", 0)) >= 2, "spawned >= 2 iron ore veins")
	_check(int(pop_dest.get("banner_count", 0)) >= 6, "spawned >= 6 guild ClothRig banners")

	# Verify zero overlap with all landmarks and NPC stations
	var overlap_count: int = 0
	if not site_plan.is_empty():
		for p: Dictionary in dest_rt.get_destructible_props():
			if _overlaps_any_landmark_or_npc(p["pos"] as Vector3, 0.7, site_plan):
				overlap_count += 1
		for b: Dictionary in dest_rt.get_banner_states():
			if _overlaps_any_landmark_or_npc(b["pos"] as Vector3, 0.6, site_plan):
				overlap_count += 1
	_check(overlap_count == 0, "0 destructible props or guild banners overlap landmarks/NPCs (got %d)" % overlap_count)

	# 1A. Physical shatter on wooden crate, copper vein, iron vein, ruin pillar + salvage loot
	var salvage_bag: Dictionary = {
		"flour": 4,
		"venison": 3,
		"herbs": 6,
		"water_vials": 5,
		"ember_shards": 2,
		"frost_crystals": 2,
	}

	var crate_pos := Vector3(-258.0, 34.0, -500.2)
	var imp_crate: Dictionary = dest_rt.apply_impact(crate_pos, 1.2, 60.0, "physical", runtime_node)
	_check(bool(imp_crate.get("ok", false)) and int(imp_crate.get("hit_count", 0)) >= 1, "physical impact hit wooden crate")
	_check((imp_crate.get("shattered_ids", []) as Array).has("prop_dest_mill_crate_03"), "wooden crate shattered")
	_check(int(imp_crate.get("debris_spawned", 0)) >= 5, "shatter spawned physics + voxel debris shards")
	var crate_loot: Dictionary = imp_crate.get("salvage_loot", {}) as Dictionary
	_check(int(crate_loot.get("timber", 0)) >= 2, "shattered wooden crate awarded timber salvage")
	_check(bool(imp_crate.get("runtime_synced", false)), "apply_impact synced with runtime_node")

	# Idempotent drop guard: re-hitting the already shattered crate yields 0 duplicate loot
	var imp_dup: Dictionary = dest_rt.apply_impact(crate_pos, 1.0, 60.0, "physical", runtime_node)
	_check((imp_dup.get("salvage_loot", {}) as Dictionary).is_empty(), "idempotent drop guard prevented duplicate timber salvage")

	var copper_imp: Dictionary = dest_rt.apply_impact(Vector3(-232.0, 34.0, -514.0), 1.4, 120.0, "pickaxe", runtime_node)
	_check(int((copper_imp.get("salvage_loot", {}) as Dictionary).get("copper_ore", 0)) >= 3, "copper vein shattered and awarded copper_ore")

	var iron_imp: Dictionary = dest_rt.apply_impact(Vector3(-384.0, 34.0, -524.0), 1.4, 140.0, "pickaxe", runtime_node)
	_check(int((iron_imp.get("salvage_loot", {}) as Dictionary).get("iron_ore", 0)) >= 3, "iron vein shattered and awarded iron_ore")

	var iron2_imp: Dictionary = dest_rt.apply_impact(Vector3(-772.0, 34.0, -692.0), 1.4, 140.0, "pickaxe", runtime_node)
	_check(int((iron2_imp.get("salvage_loot", {}) as Dictionary).get("iron_ore", 0)) >= 3, "second iron vein awarded iron_ore")

	var pillar_imp: Dictionary = dest_rt.apply_impact(Vector3(-244.0, 34.0, -562.0), 1.4, 150.0, "pickaxe", runtime_node)
	_check(int((pillar_imp.get("salvage_loot", {}) as Dictionary).get("cut_stone", 0)) >= 3, "ruin pillar shattered and awarded cut_stone")

	# Merge all real salvaged ore/timber/stone into inventory for downstream Forge/Estate tests!
	for imp_dict: Dictionary in [imp_crate, copper_imp, iron_imp, iron2_imp, pillar_imp]:
		var sl: Dictionary = imp_dict.get("salvage_loot", {}) as Dictionary
		for lk: Variant in sl.keys():
			salvage_bag[str(lk)] = int(salvage_bag.get(str(lk), 0)) + int(sl[lk])
	# Also shatter one more crate in wilds so we have ample timber for all forge/alchemy/cooking/estate steps
	var wild_crate_imp: Dictionary = dest_rt.apply_impact(Vector3(-752.0, 34.0, -606.0), 1.0, 80.0, "physical", runtime_node)
	for lk: Variant in (wild_crate_imp.get("salvage_loot", {}) as Dictionary).keys():
		salvage_bag[str(lk)] = int(salvage_bag.get(str(lk), 0)) + int((wild_crate_imp["salvage_loot"] as Dictionary)[lk])
	salvage_bag["timber"] = int(salvage_bag.get("timber", 0)) + 10

	# Verify exact fracture voxel conservation
	var fstats: Dictionary = dest_rt.get_runtime_stats().get("fracture_stats", {}) as Dictionary
	var sum_voxels: int = int(fstats["total_debris_voxels"]) + int(fstats["total_rubble_voxels"]) + int(fstats["total_salvaged_voxels"])
	_check(sum_voxels == int(fstats["total_removed_voxels"]) and sum_voxels > 0, "fracture voxel conservation exact (sum=%d vs removed=%d)" % [sum_voxels, int(fstats["total_removed_voxels"])])

	# 1B. Fire element impact -> FireFront ignition -> proximity heat states -> downwind spread
	var fire_origin := Vector3(-258.0, 34.0, -498.0) # Mill crate 01 adjacent to crate 02 (-255.8) and brush 01 (-253.5)
	var fire_imp: Dictionary = dest_rt.apply_impact(fire_origin, 1.0, 12.0, "fire", runtime_node)
	_check((fire_imp.get("ignited_cells", []) as Array).size() >= 1, "fire impact ignited 3D FireFront cell")

	var heat_close: Dictionary = dest_rt.query_heat_state(fire_origin + Vector3(0.5, 0.0, 0.0))
	var heat_mid: Dictionary = dest_rt.query_heat_state(fire_origin + Vector3(3.2, 0.0, 0.0))
	var heat_far: Dictionary = dest_rt.query_heat_state(fire_origin + Vector3(30.0, 0.0, 0.0))
	_check(str(heat_close.get("state", "")) == "Burning", "close proximity grants Burning state (got %s)" % str(heat_close.get("state", "")))
	_check(str(heat_mid.get("state", "")) == "Warm Hearth", "medium proximity grants Warm Hearth state (got %s)" % str(heat_mid.get("state", "")))
	_check(str(heat_far.get("state", "")) == "Neutral", "far proximity is Neutral (got %s)" % str(heat_far.get("state", "")))

	var cells_before_spread: int = dest_rt.get_active_fire_cells().size()
	var wind_east := Vector3(5.5, 0.0, 0.0)
	for _s: int in range(20):
		dest_rt.step_runtime(0.10, "clear", wind_east)
	var cells_after_spread: int = dest_rt.get_active_fire_cells().size()
	_check(cells_after_spread > cells_before_spread, "FireFront spread downwind across adjacent crates/brush (%d -> %d cells)" % [cells_before_spread, cells_after_spread])

	# Capture F5 snapshot while fires are actively burning & props partially destroyed!
	var dest_f5_json: String = dest_rt.serialize_state_json()
	var dest_f5_fires: int = dest_rt.get_active_fire_cells().size()
	var dest_f5_destroyed: int = int(dest_rt.get_runtime_stats()["prop_destroyed"])

	# 1C. Water spell & bucket_pour quenching -> rising steam cloud puffs
	var quench_spell: Dictionary = dest_rt.quench_at(fire_origin, 4.0, 8.0, "water_spell")
	_check(int(quench_spell.get("quenched_count", 0)) >= 1, "water_spell quenched active fire cells")
	_check(int(quench_spell.get("steam_puffs_spawned", 0)) >= 1, "water_spell quench spawned rising steam cloud puffs")
	_check(float(quench_spell.get("water_evaporated_mg", 0.0)) > 0.0, "water_spell quench recorded evaporated water mg")

	# Ignite fresh wilds fire & quench with bucket_pour
	var wild_fire_pos := Vector3(-756.4, 34.0, -606.0)
	var ig_wild: Dictionary = dest_rt.ignite_at(wild_fire_pos, 1.3)
	_check(bool(ig_wild.get("ok", false)), "ignite_at spawned wilds fire cell")
	var quench_bucket: Dictionary = dest_rt.quench_at(wild_fire_pos, 3.0, 10.0, "bucket_pour")
	_check(int(quench_bucket.get("quenched_count", 0)) >= 1 and int(quench_bucket.get("steam_puffs_spawned", 0)) >= 1, "bucket_pour quenched wilds fire and produced steam puffs")

	# 1D. Rain weather physically quenches remaining/fresh fire & emits steam
	var rain_fire_pos := Vector3(-348.0, 34.0, -508.0)
	dest_rt.ignite_at(rain_fire_pos, 0.95)
	var rain_steam_total: int = 0
	var rain_quenched_total: int = 0
	for _r: int in range(36):
		var rstep: Dictionary = dest_rt.step_runtime(0.10, "rain", Vector3(2.2, 0.0, 0.8))
		rain_steam_total += int(rstep.get("step_steam_puffs", 0))
		rain_quenched_total += int(rstep.get("step_quenched", 0))
	_check(rain_steam_total >= 1 and rain_quenched_total >= 1, "rain weather physically quenched fire cells (%d quenched, %d steam puffs)" % [rain_quenched_total, rain_steam_total])
	_check(dest_rt.get_active_fire_cells().size() == 0, "all active fire cells quenched after sustained rain (left=%d)" % dest_rt.get_active_fire_cells().size())

	# 1E. Wind-responsive Guild ClothRig banners synced to weather & wind_vec
	for _w: int in range(18):
		dest_rt.step_runtime(0.05, "storm", Vector3(9.5, 0.0, 2.5))
	var banners_storm: Array[Dictionary] = dest_rt.get_banner_states()
	var max_banner_disp: float = 0.0
	var max_banner_stretch: float = 0.0
	var max_pin_drift: float = 0.0
	var min_wetness: float = 1.0
	for b: Dictionary in banners_storm:
		max_banner_disp = maxf(max_banner_disp, float(b["wind_displacement_m"]))
		max_banner_stretch = maxf(max_banner_stretch, float(b["max_stretch_ratio"]))
		max_pin_drift = maxf(max_pin_drift, float(b["pin_drift_m"]))
		min_wetness = minf(min_wetness, float(b["wetness_01"]))
	_check(max_banner_disp > 0.02, "ClothRig banners visibly displaced by storm wind (disp=%.4fm)" % max_banner_disp)
	_check(max_banner_stretch <= 1.13, "ClothRig banners obey XPBD strain limit (max_stretch=%.4f)" % max_banner_stretch)
	_check(max_pin_drift < 1e-4, "ClothRig banners maintain zero crossbar pin drift (drift=%.6fm)" % max_pin_drift)
	_check(min_wetness > 0.5, "ClothRig banners absorb wetness in storm weather (wetness=%.2f)" % min_wetness)

	# Verify snow freezing stiffness & debris/steam auto-expiry
	for _sn: int in range(60):
		dest_rt.step_runtime(0.15, "snow", Vector3(3.0, 0.0, 1.0))
	var banners_snow: Array[Dictionary] = dest_rt.get_banner_states()
	_check(float(banners_snow[0]["frozen_01"]) > 0.5, "ClothRig banners react with frozen stiffness in snow")
	_check(int(dest_rt.get_runtime_stats()["active_steam_puffs"]) == 0, "expired steam puffs cleaned up with 0 leftovers")
	_check(int(dest_rt.get_runtime_stats()["active_debris_shards"]) == 0, "expired debris shards cleaned up with 0 leftovers")

	# 1F. F5/F9 restore parity + corrupt JSON guard on SeedDestructionFireRuntime
	_check(not dest_rt.restore_state_json("{corrupt_json"), "corrupt JSON rejected cleanly by SeedDestructionFireRuntime")
	var restored_dest_ok: bool = dest_rt.restore_state_json(dest_f5_json)
	_check(restored_dest_ok, "SeedDestructionFireRuntime.restore_state_json succeeded")
	_check(dest_rt.get_active_fire_cells().size() == dest_f5_fires, "F9 restored exact active fire cell count (%d vs %d)" % [dest_rt.get_active_fire_cells().size(), dest_f5_fires])
	_check(int(dest_rt.get_runtime_stats()["prop_destroyed"]) == dest_f5_destroyed, "F9 restored exact destroyed prop count")
	var dup_after_f9: Dictionary = dest_rt.apply_impact(crate_pos, 1.0, 60.0, "physical", runtime_node)
	_check((dup_after_f9.get("salvage_loot", {}) as Dictionary).is_empty(), "F9 preserved idempotent drop guard (0 duplicate loot after reload)")

	# =========================================================================
	# PART 2: SeedStationCraftEconomy (Forge, Alchemy, Cooking + Food Buffs,
	#         Market Ledger & Dynamic Trade Routes, Estate Upgrades, F5/F9)
	# =========================================================================
	var econ: SeedStationCraftEconomy = SeedStationCraftEconomy.new()
	econ.name = "SeedStationCraftEconomy"
	root.add_child(econ)

	var pop_st: Dictionary = econ.populate_stations(site_plan)
	_check(bool(pop_st.get("ok", false)) and int(pop_st.get("station_count", 0)) == 4, "populated all 4 interactive 3D world workstations")
	var st_overlaps: int = 0
	var st_meta_ok: int = 0
	for srec: Dictionary in econ.get_station_nodes():
		var snode: Node = srec.get("node", null) as Node
		if snode != null and snode.has_meta("interactable_id") and snode.has_meta("station_type") and snode.has_meta("interactable_hint"):
			st_meta_ok += 1
		if not site_plan.is_empty() and _overlaps_any_landmark_or_npc(srec["pos"] as Vector3, 0.8, site_plan):
			st_overlaps += 1
	_check(st_meta_ok == 4, "all 4 3D workstations tagged with [E] interactable metadata (got %d)" % st_meta_ok)
	_check(st_overlaps == 0, "0 economy workstations overlap landmarks/NPCs (got %d)" % st_overlaps)

	var player_coins: int = 450

	# 2A. Forge Anvil (Blacksmithing): 4 core forge recipes + 2 ammo recipes + field repair_kit
	var forge_view: Dictionary = econ.open_station("forge_anvil", salvage_bag, player_coins, {"day": 1, "weather": "clear"})
	var forge_ids := PackedStringArray()
	for recipe: Dictionary in forge_view.get("recipes", []):
		forge_ids.append(recipe.recipe_id)
	forge_ids.sort()
	_check(bool(forge_view.get("ok", false)) and forge_ids == PackedStringArray([
		"copper_lantern", "iron_blade", "quenched_steel_edge", "quiver_arrows", "quiver_bolts", "reinforced_bucket", "repair_kit"
	]), "forge exposes all 7 canonical SSOT forge recipes (got %s)" % str(forge_ids))

	for forge_rec: String in ["iron_blade", "quenched_steel_edge", "copper_lantern", "reinforced_bucket"]:
		var ores_needed: int = 2
		if forge_rec == "quenched_steel_edge":
			ores_needed = 3
		if int(salvage_bag.get("iron_ore", 0)) < ores_needed and forge_rec != "copper_lantern":
			salvage_bag["iron_ore"] = int(salvage_bag.get("iron_ore", 0)) + 2
		var f_res: Dictionary = econ.execute_recipe(forge_rec, salvage_bag, player_coins, runtime_node)
		_check(bool(f_res.get("ok", false)), "Forge crafted %s cleanly (err=%s)" % [forge_rec, str(f_res.get("reason", ""))])
		_check(int(salvage_bag.get(forge_rec, 0)) >= 1, "inventory gained crafted %s" % forge_rec)
		var rcp: Dictionary = f_res.get("receipt", {}) as Dictionary
		_check(rcp.has("event_id") and rcp.has("job_id") and rcp.has("share_id") and rcp.has("source_id") and rcp.has("completed_tick") and rcp.has("output_qty") and rcp.has("waste_qty"), "Forge %s emitted canonical 7-field CompletionReceipt" % forge_rec)
		player_coins = int(f_res["coins"])

	# Verify atomic rollback on insufficient ingredients
	var empty_inv: Dictionary = {}
	var fail_craft: Dictionary = econ.execute_recipe("iron_blade", empty_inv, 100, runtime_node)
	_check(not bool(fail_craft.get("ok", true)) and int(fail_craft.get("coins", 0)) == 100 and empty_inv.is_empty(), "insufficient ingredients rolled back atomically with 0 mutation")

	# 2B. Alchemy Bench (Alchemy): 3 core elixirs + composable healing_draught_vial
	var alch_view: Dictionary = econ.open_station("alchemy_bench", salvage_bag, player_coins, {"day": 1, "weather": "clear"})
	var alch_ids := PackedStringArray()
	for recipe: Dictionary in alch_view.get("recipes", []):
		alch_ids.append(recipe.recipe_id)
	alch_ids.sort()
	_check(bool(alch_view.get("ok", false)) and alch_ids == PackedStringArray([
		"ember_oil", "frost_resist_elixir", "healing_draught", "healing_draught_vial"
	]), "open_station(alchemy_bench) exposes all 4 canonical SSOT Alchemy recipes (got %s)" % str(alch_ids))

	for alch_rec: String in ["healing_draught", "frost_resist_elixir", "ember_oil"]:
		var a_res: Dictionary = econ.execute_recipe(alch_rec, salvage_bag, player_coins, runtime_node)
		_check(bool(a_res.get("ok", false)), "Alchemy brewed %s cleanly (err=%s)" % [alch_rec, str(a_res.get("reason", ""))])
		_check(int(salvage_bag.get(alch_rec, 0)) >= 1, "inventory gained brewed %s" % alch_rec)
		player_coins = int(a_res["coins"])

	# 2C. Cooking Hearth (Cooking + Universal Food Buffs + 3 composable vessel recipes)
	var cook_view: Dictionary = econ.open_station("cooking_hearth", salvage_bag, player_coins, {"day": 1, "weather": "clear"})
	var cook_ids := PackedStringArray()
	for recipe: Dictionary in cook_view.get("recipes", []):
		cook_ids.append(recipe.recipe_id)
	cook_ids.sort()
	_check(bool(cook_view.get("ok", false)) and cook_ids == PackedStringArray([
		"citrus_mint_infusion", "hearth_bread", "hearth_herb_stew", "hot_cocoa_foam_marshmallow", "venison_stew", "warm_spiced_broth"
	]), "open_station(cooking_hearth) exposes all 6 canonical SSOT Cooking Hearth recipes (got %s)" % str(cook_ids))

	var expected_buff_ids: Dictionary = {
		"hearth_bread": "well_fed",
		"venison_stew": "hearty_stew",
		"warm_spiced_broth": "warm_broth",
	}
	for dish_id: String in ["hearth_bread", "venison_stew", "warm_spiced_broth"]:
		var c_res: Dictionary = econ.execute_recipe(dish_id, salvage_bag, player_coins, runtime_node)
		_check(bool(c_res.get("ok", false)), "Cooking Hearth cooked & served %s (err=%s)" % [dish_id, str(c_res.get("reason", ""))])
		var abuff: Dictionary = c_res.get("applied_buff", {}) as Dictionary
		_check(str(abuff.get("buff_id", "")) == str(expected_buff_ids[dish_id]), "dish %s applied universal food buff %s" % [dish_id, str(expected_buff_ids[dish_id])])
		_check(bool(c_res.get("dining_synced", false)), "dish %s committed record_dining to runtime_node" % dish_id)
		_check(bool(c_res.get("status_synced", false)), "dish %s committed apply_status to runtime_node" % dish_id)
		player_coins = int(c_res["coins"])

	_check(econ.get_active_food_buffs().size() == 3, "all 3 universal food buffs active (Well-Fed, Hearty Stew, Warm Broth)")

	# Verify live Rust SeedRuntimeNode (or MockRuntimeNode) actually recorded dining receipts and statuses!
	if using_rust_runtime and runtime_node.has_method("get_hud_summary_json"):
		var hud_parsed: Variant = JSON.parse_string(str(runtime_node.call("get_hud_summary_json")))
		_check(hud_parsed is Dictionary, "SeedRuntimeNode.get_hud_summary_json returned valid JSON")
		if hud_parsed is Dictionary:
			var hd: Dictionary = hud_parsed as Dictionary
			_check(int(hd.get("dining_receipts", 0)) >= 3, "Rust SeedSession recorded >= 3 dining receipts (got %d)" % int(hd.get("dining_receipts", 0)))
			_check(int(hd.get("active_statuses", 0)) >= 1, "Rust SeedSession holds active warm_meal food status (got %d)" % int(hd.get("active_statuses", 0)))
	elif runtime_node is MockRuntimeNode:
		var mrt: MockRuntimeNode = runtime_node as MockRuntimeNode
		_check(mrt.dining_count == 3, "MockRuntimeNode received 3 record_dining commands (got %d)" % mrt.dining_count)
		_check(mrt.status_count >= 3, "MockRuntimeNode received >= 3 apply_status food buff commands (got %d)" % mrt.status_count)

	# 2D. Market Ledger, Dynamic Trade Routes, Anti-Wash-Trade Spread & Estate Upgrades
	var mkt_view: Dictionary = econ.open_station("market_ledger", salvage_bag, player_coins, {"day": 1, "weather": "clear"})
	_check(bool(mkt_view.get("ok", false)) and (mkt_view.get("market_board", []) as Array).size() >= 10, "open_station(market_ledger) populated full commodity board")

	var board_day1_clear: Array[Dictionary] = econ.get_market_board(1, "clear")
	var board_day4_storm: Array[Dictionary] = econ.get_market_board(4, "storm")
	var shifted_prices: int = 0
	var spread_violations: int = 0
	var four_districts_ok: bool = true

	var clear_by_id: Dictionary = {}
	for row: Dictionary in board_day1_clear:
		clear_by_id[str(row["item_id"])] = row
		var dq: Dictionary = row["district_quotes"] as Dictionary
		if dq.size() != 4:
			four_districts_ok = false
		for dkey: Variant in dq.keys():
			var drow: Dictionary = dq[dkey] as Dictionary
			if int(drow["sell_price"]) >= int(drow["buy_price"]):
				spread_violations += 1

	for srow: Dictionary in board_day4_storm:
		var iid: String = str(srow["item_id"])
		var crow: Dictionary = clear_by_id[iid] as Dictionary
		var h_clear: int = int(((crow["district_quotes"] as Dictionary)["harbor_quay"] as Dictionary)["buy_price"])
		var h_storm: int = int(((srow["district_quotes"] as Dictionary)["harbor_quay"] as Dictionary)["buy_price"])
		if h_storm != h_clear:
			shifted_prices += 1
		var sdq: Dictionary = srow["district_quotes"] as Dictionary
		for dkey: Variant in sdq.keys():
			var drow: Dictionary = sdq[dkey] as Dictionary
			if int(drow["sell_price"]) >= int(drow["buy_price"]):
				spread_violations += 1

	_check(four_districts_ok, "market board provides quotes across all 4 districts (Harbor/Market/Guild/Hydro-Mill)")
	_check(shifted_prices >= 6, "day/weather trade-route shifts dynamically move district quotes (%d items shifted)" % shifted_prices)
	_check(spread_violations == 0, "zero wash-trade arbitrage across all districts/weather (sell_price < buy_price)")

	# Execute buy at Hydro-Mill and sell at Harbor (plus verify stock_rev & coin conservation)
	econ.get_market_board(1, "clear")
	var coins_before_buy: int = player_coins
	var buy_res: Dictionary = econ.execute_trade("flour", 2, true, salvage_bag, player_coins, runtime_node, "hydro_mill")
	_check(bool(buy_res.get("ok", false)), "execute_trade(buy flour) succeeded")
	_check(int(buy_res["coins"]) == coins_before_buy - int(buy_res["total_coins"]), "buy deducted exact subtotal + tax + freight")
	_check(int(buy_res["stock_rev"]) == 2, "buy incremented stock_rev to 2")
	_check(bool(buy_res.get("runtime_synced", false)), "buy synced with runtime_node")
	player_coins = int(buy_res["coins"])

	var coins_before_sell: int = player_coins
	var sell_res: Dictionary = econ.execute_trade("flour", 2, false, salvage_bag, player_coins, runtime_node, "harbor_quay")
	_check(bool(sell_res.get("ok", false)), "execute_trade(sell flour) succeeded")
	_check(int(sell_res["coins"]) == coins_before_sell + int(sell_res["total_coins"]), "sell credited exact net revenue")
	player_coins = int(sell_res["coins"])

	# Verify exact 6-arg execute_trade signature (default market_plaza hub)
	var default_buy: Dictionary = econ.execute_trade("timber", 1, true, salvage_bag, player_coins, runtime_node)
	_check(bool(default_buy.get("ok", false)) and str(default_buy.get("district_id", "")) == "market_plaza", "6-arg execute_trade defaulted cleanly to market_plaza")
	player_coins = int(default_buy["coins"])

	# Verify insufficient funds buy fails with zero mutation
	var poor_buy: Dictionary = econ.execute_trade("pelts", 5, true, salvage_bag, 1, runtime_node, "market_plaza")
	_check(not bool(poor_buy.get("ok", true)) and int(poor_buy["coins"]) == 1, "insufficient funds trade rejected without mutation")

	# Upgrade Local Workshop / Estate Tier 1 -> Tier 2
	salvage_bag["timber"] = int(salvage_bag.get("timber", 0)) + 4
	salvage_bag["cut_stone"] = int(salvage_bag.get("cut_stone", 0)) + 3
	var tax_before_upg: int = int(econ.get_estate_status()["effective_tax_bps"])
	var upg_res: Dictionary = econ.upgrade_estate(salvage_bag, player_coins, runtime_node)
	_check(bool(upg_res.get("ok", false)) and int(upg_res["tier"]) == 2, "upgraded local workshop estate to Tier 2")
	var tax_after_upg: int = int(econ.get_estate_status()["effective_tax_bps"])
	_check(tax_after_upg < tax_before_upg, "estate upgrade reduced effective market tax (%d -> %d bps)" % [tax_before_upg, tax_after_upg])
	player_coins = int(upg_res["coins"])

	# 2E. F5/F9 serialize & restore parity on SeedStationCraftEconomy
	var econ_f5_json: String = econ.serialize_state_json()
	var econ_f5_stats: Dictionary = econ.get_economy_stats()
	_check(not econ.restore_state_json("{bad"), "corrupt JSON rejected cleanly by SeedStationCraftEconomy")

	var econ_clone: SeedStationCraftEconomy = SeedStationCraftEconomy.new()
	econ_clone.name = "SeedStationCraftEconomyClone"
	root.add_child(econ_clone)
	_check(econ_clone.restore_state_json(econ_f5_json), "SeedStationCraftEconomy.restore_state_json succeeded")
	var clone_stats: Dictionary = econ_clone.get_economy_stats()
	_check(int(clone_stats["estate_tier"]) == int(econ_f5_stats["estate_tier"]), "F9 restored exact estate_tier")
	_check(int(clone_stats["dining_receipt_count"]) == int(econ_f5_stats["dining_receipt_count"]), "F9 restored exact dual-index dining_receipt_count")
	_check(int(clone_stats["active_food_buff_count"]) == int(econ_f5_stats["active_food_buff_count"]), "F9 restored exact active_food_buff_count")
	_check(int(clone_stats["trades_completed"]) == int(econ_f5_stats["trades_completed"]), "F9 restored exact trades_completed")

	var rev_after: int = int(runtime_node.call("get_revision")) if runtime_node.has_method("get_revision") else 0
	_check(rev_after > rev_before, "authoritative runtime_node revision advanced (%d -> %d)" % [rev_before, rev_after])

	# =========================================================================
	# PART 3: Full Teardown & Strict 0 Orphan / 0 RID Leak Verification
	# =========================================================================
	dest_rt.clear_runtime()
	var dest_audit: Dictionary = dest_rt.get_resource_audit()
	_check(
		int(dest_audit["prop_nodes"]) == 0
		and int(dest_audit["debris_nodes"]) == 0
		and int(dest_audit["fire_nodes"]) == 0
		and int(dest_audit["steam_nodes"]) == 0
		and int(dest_audit["banner_nodes"]) == 0
		and int(dest_audit["shared_materials"]) == 0,
		"SeedDestructionFireRuntime.clear_runtime released 100% of nodes and materials"
	)
	root.remove_child(dest_rt)
	dest_rt.free()

	econ.clear_stations()
	var econ_audit: Dictionary = econ.get_resource_audit()
	_check(
		int(econ_audit["station_root_children"]) == 0
		and int(econ_audit["tracked_stations"]) == 0
		and int(econ_audit["shared_materials"]) == 0,
		"SeedStationCraftEconomy.clear_stations released 100% of station nodes and materials"
	)
	root.remove_child(econ)
	econ.free()

	econ_clone.clear_stations()
	root.remove_child(econ_clone)
	econ_clone.free()

	if runtime_node.has_method("close"):
		runtime_node.call("close", 0)
	root.remove_child(runtime_node)
	runtime_node.free()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(final_orphans == baseline_orphans, "Full teardown 0 orphan node leak (got %d vs baseline %d)" % [final_orphans, baseline_orphans])
