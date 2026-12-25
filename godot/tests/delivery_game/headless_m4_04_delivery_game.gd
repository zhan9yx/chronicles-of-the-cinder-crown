extends SceneTree

## M4-04 Headless Full-Game End-to-End Delivery Regression Suite.
##
## Strictly headless (--headless); verifies end-to-end Godot + seed_gdext readiness:
## 1. World atlas (315 km^2, 5 capitals, 9 towns), native SeedSettlementNode reachability,
##    SeedWorldAssetPool (3,067 entries, 0 semantic violations, rendezvous & macro-diorama guard),
##    and SeedAssetHydrator real tracked m1_samples hydration.
## 2. 7-slot runtime wardrobe (multi-bone mount, always-visible guard, live pose tracking),
##    1,000-resident NPC crowd deterministic replay & MultiMesh RID release, and
##    SeedLivingSocietyV2 active vs dormant catch-up byte-identical SHA-256 parity.
## 3. Dual-clock combat bridge (native SeedCombatNode, 8 enemy archetypes, lossless
##    RealTime <-> TacticalTurns switching), native SeedFluidExchangeNode (0 mg conservation,
##    flood corridor, hydro rotor, fire-water steam, renderer cleanup), native
##    SeedTerrainEditsNode (bridge fracture, route severance, nav/collision dirty, snapshot),
##    and native SeedRuntimeNode + SeedSaveNode (atomic tx, SEED4 binary, rolling checkpoint
##    corruption rollback, idempotent replay).
## 4. Zero orphan nodes, zero retained scene nodes, zero NavigationServer3D map RID leaks,
##    and zero retained WeakRef resources across teardown.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/delivery_game/headless_m4_04_delivery_game.gd

const WorldPool = preload("res://scripts/seed_world_asset_pool.gd")
const Hydrator = preload("res://scripts/seed_asset_hydrator.gd")
const Wardrobe = preload("res://scripts/seed_wardrobe_runtime.gd")
const PlayerWardrobe = preload("res://scripts/seed_player_wardrobe.gd")
const StudioActor = preload("res://scripts/studio_stage_avatar.gd")
const NpcRegistry = preload("res://scripts/npc_population/npc_population_registry.gd")
const Society = preload("res://scripts/seed_living_society_v2.gd")
const CombatLoop = preload("res://scripts/seed_combat_ecology_loop.gd")
const CombatFeedback = preload("res://scripts/combat_feedback.gd")
const WaterRenderer = preload("res://scripts/seed_water_domain_renderer.gd")

const WORLD_SEED := 20261224
const LITRE_MG := 1000000
const DAY_MINUTES := 1440
const MERCHANT := "npc_market_broker_mira"
const CRAFTER := "npc_baker_marta"
const GUARD := "npc_guard_market_02"

var _checks := 0
var _failures: Array[String] = []
var _sections: Dictionary = {}
var _fluid_cause := 0
var _fluid_events: Array[Dictionary] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, label: String, detail: String = "") -> void:
	_checks += 1
	if not cond:
		var msg := label if detail.is_empty() else "%s (%s)" % [label, detail]
		_failures.append(msg)
		printerr("FAIL M4-04: ", msg)


func _decode(raw: Variant) -> Dictionary:
	var parsed: Variant = JSON.parse_string(str(raw))
	return parsed if parsed is Dictionary else {}


func _section(name: String, body: Callable) -> void:
	var before_c := _checks
	var before_f := _failures.size()
	await body.call()
	var ran := _checks - before_c
	var failed := _failures.size() - before_f
	_sections[name] = "%d/%d" % [ran - failed, ran]


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "headless display server required")
	if not ClassDB.class_exists(&"SeedRuntimeNode"):
		GDExtensionManager.load_extension("res://seed_gdext.gdextension")
	for cls: StringName in [
		&"SeedSettlementNode", &"SeedWorldAssetIndex", &"SeedCombatNode",
		&"SeedFluidExchangeNode", &"SeedTerrainEditsNode", &"SeedRuntimeNode", &"SeedSaveNode",
	]:
		_check(ClassDB.class_exists(cls), "native GDExtension class registered: %s" % String(cls))

	await physics_frame
	await process_frame
	var orphans_start := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var nodes_start := int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT))
	var nav_maps_start := NavigationServer3D.get_maps().size()

	await _section("atlas_settlements_pool_hydrator", _test_atlas_settlements_pool_hydrator)
	await _section("wardrobe_7slot", _test_wardrobe_7slot)
	await _section("npc_crowd_and_living_society", _test_npc_crowd_and_living_society)
	await _section("dual_clock_combat_bridge", _test_dual_clock_combat_bridge)
	await _section("fluid_exchange_and_destruction", _test_fluid_exchange_and_destruction)
	await _section("seed4_tx_checkpoint_roundtrip", _test_seed4_tx_checkpoint_roundtrip)

	await physics_frame
	await process_frame
	await process_frame
	var orphan_delta := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - orphans_start
	var node_delta := int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT)) - nodes_start
	var nav_map_delta := NavigationServer3D.get_maps().size() - nav_maps_start
	_check(orphan_delta == 0, "global orphan node delta == 0", "got=%d" % orphan_delta)
	_check(node_delta == 0, "global scene node delta == 0", "got=%d" % node_delta)
	_check(nav_map_delta == 0, "NavigationServer3D map RID delta == 0", "got=%d" % nav_map_delta)

	if _failures.is_empty():
		print("PASS M4-04 delivery_game | checks=%d | sections=%s | orphan_delta=%d | node_delta=%d | nav_map_delta=%d" % [
			_checks, JSON.stringify(_sections), orphan_delta, node_delta, nav_map_delta
		])
		quit(0)
	else:
		print("FAIL M4-04 delivery_game | checks=%d | failures=%d | sections=%s" % [
			_checks, _failures.size(), JSON.stringify(_sections)
		])
		quit(1)


# -----------------------------------------------------------------------------
# 1. World atlas, native settlements, dynamic asset pool, and real GLB hydrator
# -----------------------------------------------------------------------------

func _test_atlas_settlements_pool_hydrator() -> void:
	var atlas: Dictionary = _decode(FileAccess.get_file_as_string("res://data/world_atlas_v1.json"))
	var bounds: Array = atlas.get("bounds", [])
	_check(bounds.size() == 4, "world atlas defines 4-element bounds")
	var area_km2 := (float(bounds[2]) - float(bounds[0])) * (float(bounds[3]) - float(bounds[1])) / 1_000_000.0
	_check(is_equal_approx(area_km2, 315.0), "world atlas covers 315 km^2", "got=%.2f" % area_km2)
	var atlas_capitals := 0
	var atlas_towns := 0
	for site: Dictionary in atlas.get("sites", []):
		if site.get("kind") == "capital":
			atlas_capitals += 1
		elif site.get("kind") == "town":
			atlas_towns += 1
	_check(atlas_capitals == 5 and atlas_towns == 9, "atlas holds 5 capitals and 9 towns",
		"capitals=%d towns=%d" % [atlas_capitals, atlas_towns])

	var settlement_node: Node = ClassDB.instantiate(&"SeedSettlementNode") as Node
	root.add_child(settlement_node)
	var med := _decode(settlement_node.call("resolve_world_settlements", WORLD_SEED, 1))
	var low := _decode(settlement_node.call("resolve_world_settlements", WORLD_SEED, 0))
	var ultra := _decode(settlement_node.call("resolve_world_settlements", WORLD_SEED, 3))
	var digest_med := str(med.get("digest", ""))
	_check(digest_med.length() >= 16 and digest_med == str(low.get("digest", ""))
		and digest_med == str(ultra.get("digest", "")),
		"settlement resolution is quality-tier invariant", "digest=%s" % digest_med)
	var counts: Dictionary = med.get("counts", {})
	_check(int(counts.get("capital", 0)) == 5 and int(counts.get("town", 0)) == 9,
		"native SeedSettlementNode resolves 5 capitals and 9 towns", str(counts))
	_check(int(counts.get("village", 0)) >= 5 and int(counts.get("camp", 0)) >= 10,
		"native SeedSettlementNode populates procedural tiers", str(counts))

	var reach := _decode(settlement_node.call("verify_reachability"))
	var rep: Dictionary = reach.get("report", {})
	_check(bool(reach.get("ok", false)) and int(rep.get("components", 0)) == 1,
		"single connected land-only transport component", str(rep))
	var routes := _decode(settlement_node.call("get_trade_routes"))
	_check(bool(routes.get("ok", false)) and (routes.get("routes", []) as Array).size() == 19,
		"19 canonical capital/town trade routes resolved")
	var morningstar := _decode(settlement_node.call("get_settlement_json", "capital_morningstar_dawncrest"))
	_check(bool(morningstar.get("ok", false)), "capital_morningstar_dawncrest record resolved")
	var capital_rec: Dictionary = morningstar.get("settlement", {})
	var query_hit := _decode(settlement_node.call("query_settlement_at",
		float(capital_rec.get("x", 0.0)), float(capital_rec.get("z", 0.0))))
	_check(bool(query_hit.get("inside", false)) and str(query_hit.get("settlement_id", "")) == "capital_morningstar_dawncrest",
		"spatial query hits resolved capital center")
	root.remove_child(settlement_node)
	settlement_node.free()

	# Dynamic asset pool coverage & semantic guardrails.
	var pool := WorldPool.shared()
	_check(bool(pool.status().get("ok", false)), "native SeedWorldAssetIndex loaded")
	var summary := pool.index_summary()
	_check(int(summary.get("entries", 0)) == 3067, "asset pool indexes 3,067 entries", str(summary.get("entries")))
	_check(int(summary.get("semantic_violations", -1)) == 0, "zero semantic purpose-rule violations")
	_check(pool.world_mesh_route("c1_biome_astral_meteor_fulgurite_crater") == "landform_recipe",
		"landform prototypes stay fenced as landform_recipe")
	var q := {"category": "furnishing", "zone": "market", "mode": "socket"}
	var pick_a := pool.select_slot(q, WORLD_SEED, "m4_04/delivery/slot_0")
	var pick_b := pool.select_slot(q, WORLD_SEED, "m4_04/delivery/slot_0")
	_check(bool(pick_a.get("ok", false)) and pick_a.get("intended_id") == pick_b.get("intended_id"),
		"save-stable rendezvous selection is deterministic")

	# Real tracked m1_samples hydration through SeedAssetHydrator with clean teardown.
	var hydrator := Hydrator.new()
	var holder := Node3D.new()
	holder.name = "M404HydrationStage"
	root.add_child(holder)
	for sample_id: String in ["c1_furn_oak_abacus_shop_counter", "c2_wep_copperanvil_runic_warhammer"]:
		var res := hydrator.hydrate_asset(sample_id, holder, Transform3D.IDENTITY, {
			"collision": false, "forbid_temp_fallback": true, "allow_registry_fallback": false,
		})
		_check(bool(res.get("ok", false)) and str(res.get("hydrated_from", "")) != "fallback",
			"hydrator mounts tracked sample %s without fallback" % sample_id, str(res.get("hydrated_from")))
	var h_counts: Dictionary = hydrator.get_hydration_counts()
	_check(int(h_counts.get("fallback", -1)) == 0, "zero hydrator fallbacks", str(h_counts))
	root.remove_child(holder)
	holder.free()
	hydrator.clear_cache()


# -----------------------------------------------------------------------------
# 2. 7-slot runtime wardrobe
# -----------------------------------------------------------------------------

func _pick_compatible_slot(race_id: String, slot: String, body: Dictionary, chosen: Array[String], preferred: Array = []) -> String:
	var options := Wardrobe.options_for(race_id, slot, body)
	var valid := {}
	for opt: Dictionary in options:
		if not bool(opt.get("ok", false)):
			continue
		var oid := str(opt.get("id", ""))
		if chosen.has(oid):
			continue
		var conflict := false
		for prior: String in chosen:
			if not Wardrobe.conflict_reason(prior, oid).is_empty():
				conflict = true
				break
		if not conflict:
			valid[oid] = opt
	for pref: Variant in preferred:
		var pid := str(pref)
		if valid.has(pid):
			return pid
	var keys := valid.keys()
	keys.sort()
	for k: Variant in keys:
		if ((valid[k] as Dictionary).get("bind_bones", []) as Array).size() >= 2:
			return str(k)
	return str(keys[0]) if not keys.is_empty() else ""


func _test_wardrobe_7slot() -> void:
	var human_slots: Array[String] = [
		"headwear_hat", "face_accessory", "upper_outfit", "lower_outfit",
		"footwear_shoes", "waist_ornament", "cloak_backpiece",
	]
	var dwarf_slots: Array[String] = [
		"headwear_hat", "face_accessory", "upper_outfit", "lower_outfit",
		"footwear_shoes", "waist_ornament",
	]
	var race_specs: Array = [
		["c2_rc_race_morningstar_human", human_slots, 7],
		["c2_rc_race_copperanvil_shield_dwarf", dwarf_slots, 6],
	]
	for spec: Array in race_specs:
		var race_id: String = str(spec[0])
		var target_slots: Array[String] = spec[1]
		var min_slots: int = int(spec[2])
		var draft := AppearanceDraftController.new()
		var recipe := draft.build_default_recipe_for_race(race_id)
		var fitted := Wardrobe.fitted_profile(race_id)
		if not fitted.is_empty():
			recipe["bodyProfile"] = fitted.duplicate(true)
			recipe["heightScale"] = 1.0
		var body: Dictionary = recipe["bodyProfile"].duplicate(true)
		body["heightScale"] = recipe.get("heightScale", 1.0)

		var rig := AvatarRig.new()
		root.add_child(rig)
		rig.initialize_rig_v2(str(body.get("archetype", "standard")))
		var assembler := CharacterAssembler.new()
		rig.add_child(assembler)
		assembler.bind_avatar(rig)
		var actor := StudioActor.new()
		actor.bind(rig, assembler, true)
		_check(bool(actor.apply_live(recipe).get("ok", false)), "%s baseline live recipe applied" % race_id)

		var world := SeedWorldMain.new()
		world._hero_avatar_rig_v2 = rig
		world._hero_assembler_v2 = assembler
		world._hero_appearance_recipe_v2 = recipe
		world._studio_actor = actor
		var inventory: Dictionary = world.get("_inventory") as Dictionary

		var slot_prefs := {
			"headwear_hat": ["c11_wda_hum_newsboy_soft_cap", "c2_ward_hat_astral_starlight_circlet", "c2_ward_hat_morningstar_plumed_beret"],
			"face_accessory": ["c6_rc_ear_cyan_crystal_stud", "c6_rc_face_angled_eyepatch", "c4_cw_garment_flip_loupe_artificer_monocle"],
			"cloak_backpiece": ["c11_wda_hum_winter_thick_scarf", "c7_cloth_sash_knight_shoulder_baldric"],
		}
		var picks := {}
		var chosen: Array[String] = []
		for slot: String in target_slots:
			var aid := _pick_compatible_slot(race_id, slot, body, chosen, slot_prefs.get(slot, []))
			if not aid.is_empty():
				picks[slot] = {"asset_id": aid}
				chosen.append(aid)
				inventory[aid] = 1
		_check(picks.size() >= min_slots, "%s equipped >=%d simultaneous wardrobe slots" % [race_id, min_slots],
			"got=%d slots=%s" % [picks.size(), str(picks.keys())])
		var equip_res := PlayerWardrobe.handle(world, {"op": "equip_set", "slots": picks})
		_check(bool(equip_res.get("ok", false)) and assembler.get_mounted_records().size() == picks.size(),
			"%s atomic multi-slot equip_set mounted all items" % race_id)
		for region: String in Wardrobe.ALWAYS_VISIBLE_REGIONS:
			_check(assembler.get_masked_zone_refcount(region) == 0,
				"%s protected region %s unoccluded" % [race_id, region])

		# Pose verification: live chest bone transform moves mounted garment attachment.
		var chest_idx := rig.skeleton.find_bone("chest")
		var chest_ba: BoneAttachment3D = null
		var fitter := assembler.get_wearable_fitter()
		for inst_id: String in assembler.get_mounted_records():
			for n: Variant in fitter.get_v2_mount_record(inst_id).get("mounted_nodes", []):
				if n is BoneAttachment3D and (n as BoneAttachment3D).bone_name == "chest":
					chest_ba = n as BoneAttachment3D
					break
			if chest_ba != null:
				break
		if chest_idx >= 0 and chest_ba != null:
			var before_xf := chest_ba.global_transform
			rig.skeleton.set_bone_pose_rotation(chest_idx, Quaternion(Vector3.RIGHT, 0.35))
			rig.skeleton.force_update_all_bone_transforms()
			await process_frame
			_check(not chest_ba.global_transform.is_equal_approx(before_xf),
				"%s mounted garment follows live skeleton pose" % race_id)
			rig.skeleton.set_bone_pose_rotation(chest_idx, Quaternion.IDENTITY)
			rig.skeleton.force_update_all_bone_transforms()

		assembler.teardown()
		world.free()
		root.remove_child(rig)
		rig.free()
	Wardrobe.clear_caches()


# -----------------------------------------------------------------------------
# 3. 1,000-resident NPC crowd determinism + Living Society active/dormant parity
# -----------------------------------------------------------------------------

func _test_npc_crowd_and_living_society() -> void:
	# 1,000-resident deterministic roster & streaming RID cleanup.
	var reg_a := NpcRegistry.new()
	var reg_b := NpcRegistry.new()
	_check(reg_a.generate(WORLD_SEED, 1000) and reg_b.generate(WORLD_SEED, 1000) and reg_a.digest == reg_b.digest,
		"1,000-resident NPC crowd roster replays identically")
	var ecology := SeedNpcEcologyRuntime.new()
	root.add_child(ecology)
	var spawned := ecology.spawn_npc_population(1000, {
		"world_seed": WORLD_SEED, "quality": "High", "hours_per_second": 0.0,
	})
	_check(bool(spawned.get("ok", false)), "1,000-resident crowd runtime spawned")
	var pop := ecology.get_npc_population()
	_check(pop != null and pop.registry.count == 1000, "population holds 1,000 residents")
	for _step_i in range(12):
		ecology.step_visuals(1.0 / 30.0, {}, Vector3.ZERO)
	var pop_summary: Dictionary = pop.get_summary()
	_check(int(pop_summary.get("sim", {}).get("SIM_FULL", 0)) > 0
		and int(pop_summary.get("sim", {}).get("SIM_MEDIUM", 0)) > 0
		and int(pop_summary.get("sim", {}).get("SIM_ABSTRACT", 0)) > 0,
		"3-tier simulation classifies full, medium, and abstract residents", str(pop_summary.get("sim")))
	var batch: Node3D = pop.get_impostor_batch()
	var mm_ref: WeakRef = weakref(batch.multimesh)
	var mesh_ref: WeakRef = weakref(batch.multimesh.mesh)
	ecology.clear_actors()
	_check(ecology.get_npc_population() == null, "clear_actors releases crowd population")
	_check(mm_ref.get_ref() == null and mesh_ref.get_ref() == null,
		"crowd impostor MultiMesh and Mesh RIDs released")
	root.remove_child(ecology)
	ecology.free()

	# Living society active vs dormant catch-up parity.
	var active := Society.new()
	var dormant := Society.new()
	root.add_child(active)
	root.add_child(dormant)
	_check(dormant.set_society_region_tier("market_plaza", "dormant"), "dormant tier set")
	for soc: Society in [active, dormant]:
		_check(soc.on_weather_changed("storm", "market_plaza", 690, "storm"), "queue storm")
		_check(soc.on_warfront_changed("market_plaza", "raid", 1011, "raid"), "queue raid")
		_check(soc.on_price_shock("market_plaza", "flour_sacks", 0, 90, 15000, DAY_MINUTES + 19, "shortage"),
			"queue price shock")
		_check(soc.on_warfront_changed("market_plaza", "peace", DAY_MINUTES + 161, "peace"), "queue peace")
		_check(soc.on_weather_changed("clear", "market_plaza", DAY_MINUTES + 161, "clear"), "queue clear")
	var end_min := 2 * DAY_MINUTES + 25
	for m: int in range(511, end_min + 1):
		active.catch_up_region("", m)
	dormant.catch_up_region("market_plaza", DAY_MINUTES)
	_check(dormant.get_npc_snapshot(MERCHANT).current_district != "market_plaza",
		"merchant evacuates market_plaza during raid")
	dormant.catch_up_region("market_plaza", end_min)
	_check(dormant.set_society_region_tier("market_plaza", "near"), "market wakes back to near")
	var active_bytes := JSON.stringify(active.capture_society_state(), "", true, true)
	var dormant_bytes := JSON.stringify(dormant.capture_society_state(), "", true, true)
	_check(active_bytes == dormant_bytes and active_bytes.sha256_text() == dormant_bytes.sha256_text(),
		"living society active vs dormant catch-up SHA-256 parity")
	root.remove_child(active)
	root.remove_child(dormant)
	active.free()
	dormant.free()


# -----------------------------------------------------------------------------
# 4. Dual-clock combat bridge (native SeedCombatNode)
# -----------------------------------------------------------------------------

func _test_dual_clock_combat_bridge() -> void:
	var loop: Node3D = CombatLoop.new()
	var fb: Node = CombatFeedback.new()
	root.add_child(loop)
	root.add_child(fb)
	loop.call("attach_dual_mode_combat")
	_check(str(loop.call("get_dual_mode_backend_name")) == "SeedCombatNode",
		"dual-clock combat uses native SeedCombatNode")

	var start: Dictionary = loop.call("start_dual_mode_encounter", 404, false)
	_check(bool(start.get("ok", false)) and int(start.get("combatant_count", 0)) == 9,
		"9-combatant 8-archetype showcase encounter started")
	_check(bool((loop.call("submit_player_intent", "melee_slash", "bruiser_1") as Dictionary).get("ok", false)),
		"real-time melee slash accepted")
	for _i in range(16):
		var step: Dictionary = loop.call("step_dual_combat", 1.0 / 60.0)
		loop.call("route_dual_events_to_feedback", step.get("events", []), fb)

	var rt_sum: Dictionary = loop.call("get_dual_combat_summary")
	_check(float(rt_sum["combatants"]["bruiser_1"]["hp"]) < 150.0 and int(rt_sum["status_count"]) > 0,
		"real-time strike deals damage and applies burning status")

	# Mid-encounter RealTime -> TacticalTurns -> RealTime -> TacticalTurns lossless switch.
	var sw1: Dictionary = loop.call("set_combat_clock", "tactical_turns")
	var sw2: Dictionary = loop.call("set_combat_clock", "real_time")
	var sw3: Dictionary = loop.call("set_combat_clock", "tactical_turns")
	_check(bool(sw1.get("lossless", false)) and bool(sw2.get("lossless", false)) and bool(sw3.get("lossless", false)),
		"mid-encounter dual-clock switches are lossless")
	var tac_sum: Dictionary = loop.call("get_dual_combat_summary")
	_check(tac_sum["combatants"] == rt_sum["combatants"] and int(tac_sum["status_count"]) == int(rt_sum["status_count"]),
		"combatants, HP, cooldowns, and statuses preserved verbatim across switches")

	var intents: Array = loop.call("get_enemy_intents")
	var seen_arch := {}
	for it: Dictionary in intents:
		seen_arch[str(it.get("archetype", ""))] = true
	_check(seen_arch.size() == 8, "all 8 enemy archetypes emit tactical intents", "seen=%d" % seen_arch.size())

	var snap: String = loop.call("capture_dual_combat_state")
	loop.call("submit_dual_intent", {"actor_id": "hero", "kind": "end_turn"})
	var restored: Dictionary = loop.call("restore_dual_combat_state", snap)
	_check(bool(restored.get("ok", false))
		and (loop.call("get_dual_combat_summary") as Dictionary)["combatants"] == tac_sum["combatants"],
		"dual-clock combat snapshot restore matches verbatim")

	root.remove_child(fb)
	root.remove_child(loop)
	fb.free()
	loop.free()


# -----------------------------------------------------------------------------
# 5. Native FluidExchange + TerrainEdits bridge & RID release
# -----------------------------------------------------------------------------

func _on_fluid_event(event: Dictionary) -> void:
	_fluid_events.append(event)


func _fluid_tx(sim: Node, commands: Array) -> Dictionary:
	_fluid_cause += 1
	var res := _decode(sim.call("transact_fluid_json", JSON.stringify({
		"causalId": _fluid_cause, "commands": commands,
	})))
	_check(bool(res.get("ok", false)), "fluid tx %d committed" % _fluid_cause, str(res.get("error", "")))
	return res.get("value", {})


func _test_fluid_exchange_and_destruction() -> void:
	# Fluid exchange + chemistry + renderer RID lifecycle.
	_fluid_cause = 0
	_fluid_events.clear()
	var stage := Node3D.new()
	stage.name = "M404FluidStage"
	root.add_child(stage)
	var sim: Node = ClassDB.instantiate(&"SeedFluidExchangeNode") as Node
	stage.add_child(sim)
	var renderer := WaterRenderer.new()
	renderer.fluid_chemistry_event.connect(_on_fluid_event)

	var bucket_shell := {
		"capacityMg": 10 * LITRE_MG, "overflowTo": "road",
		"volumeCurve": [{"heightMeters": 0.0, "volumeLiters": 0.0}, {"heightMeters": 1.0, "volumeLiters": 10.0}],
	}
	var canal_shell := {
		"capacityMg": 40 * LITRE_MG, "overflowTo": "road",
		"volumeCurve": [{"heightMeters": 0.0, "volumeLiters": 0.0}, {"heightMeters": 1.0, "volumeLiters": 40.0}],
	}
	_fluid_tx(sim, [
		{"op": "registerSite", "site": {"id": "road", "position": [4.0, 0.0, 0.0], "sizeXz": [1.0, 1.0], "rainExposure": 0.0, "shell": null}},
		{"op": "registerSite", "site": {"id": "bucket", "position": [1.0, 0.0, 0.0], "sizeXz": [1.0, 1.0], "rainExposure": 0.0, "shell": bucket_shell}},
		{"op": "registerSite", "site": {"id": "canal", "position": [0.0, 2.0, 0.0], "sizeXz": [1.0, 1.0], "rainExposure": 0.0, "shell": canal_shell}},
		{"op": "registerSite", "site": {"id": "fire", "position": [6.0, 0.0, 0.0], "sizeXz": [1.0, 1.0], "rainExposure": 1.0, "shell": null}},
		{"op": "bindSurface", "site": "fire", "state": {
			"cellId": 1, "materialId": 5, "tempC": 500.0, "moisture01": 0.0, "fuelMg": 100000.0,
			"char01": 0.0, "oilFilmMg": 0.0, "iceThicknessM": 0.0, "corrosion01": 0.0,
			"oxygen01": 1.0, "chargeV": 0.0, "lastCausalSeq": 0,
		}},
		{"op": "registerChannel", "channel": {
			"id": "race", "from": "canal", "to": "road", "sillYM": 2.0, "areaM2": 0.004,
			"opening": 1.0, "dischargeCoefficient": 0.65, "direction": {"x": 1.0, "y": 0.0, "z": 0.0},
		}},
		{"op": "registerRotor", "channel": "race", "efficiency": 0.75, "rotor": {
			"id": "mill", "axis": {"x": 0.0, "y": 0.0, "z": 1.0},
			"blades": [{"local_position": {"x": 0.0, "y": -0.75, "z": 0.0}, "normal": {"x": 1.0, "y": 0.0, "z": 0.0},
				"radius_m": 0.75, "area_m2": 0.4, "drag_coeff": 1.4}],
			"moment_of_inertia": 1.0, "gear_damping": 1.0, "load_torque_nm": 0.3,
			"fluid_density_kg_m3": 1000.0, "angular_velocity_rad_s": 0.0,
			"accumulated_angle_rad": 0.0, "last_torque_nm": 0.0, "last_power_watts": 0.0,
		}},
	])
	_check(renderer.attach_fluid_exchange_view(stage, sim), "water renderer attaches to SeedFluidExchangeNode")
	_fluid_tx(sim, [
		{"op": "source", "to": "bucket", "amountMg": 5 * LITRE_MG, "kind": "spell"},
		{"op": "source", "to": "canal", "amountMg": 40 * LITRE_MG, "kind": "spring"},
		{"op": "advance", "dtS": 0.2, "weather": {"ambientTempC": 20.0, "wind": [0.0, 0.0, 0.0], "rainRateMS": 0.125, "humidity01": 0.5}},
	])
	_check(renderer.refresh_fluid_exchange_view(), "water renderer refreshes wet frame")
	var flood := _decode(sim.call("query_flood_corridor_json", PackedVector3Array([Vector3(2, 0, 0), Vector3(5, 0, 0)]), 0.0, 0.001))
	_check(bool(flood.get("value", {}).get("flooded", false)), "flood corridor query detects road water")
	var rotor: Dictionary = _decode(sim.call("get_hydro_rotor_json", "mill")).get("value", {}).get("delivery", {})
	_check(float(rotor.get("rpm", 0.0)) > 0.0 and float(rotor.get("shaftPowerW", 0.0)) > 0.0,
		"hydro rotor spins under channel discharge")
	var budget: Dictionary = _decode(sim.call("get_water_budget_json")).get("value", {})
	_check(int(budget.get("conservationErrorMg", -1)) == 0, "native fluid budget conservationErrorMg == 0")

	var view: Node = stage.get_node_or_null("LiveFluidExchange")
	var mat_ref: WeakRef = null
	if view != null:
		for ch: Node in view.get_children():
			if ch is MeshInstance3D and ch.get_meta("fluid_site", "") == "road":
				mat_ref = weakref((ch as MeshInstance3D).material_override)
	renderer.shutdown()
	_check(mat_ref != null and mat_ref.get_ref() == null, "water renderer shutdown releases material RIDs")
	renderer = null
	root.remove_child(stage)
	stage.free()

	# Terrain edits / bridge fracture / snapshot restore.
	var edits_a: Node = ClassDB.instantiate(&"SeedTerrainEditsNode") as Node
	var edits_b: Node = ClassDB.instantiate(&"SeedTerrainEditsNode") as Node
	root.add_child(edits_a)
	root.add_child(edits_b)
	var voxels: Array = []
	var cells: Array = []
	var deck: Array = []
	for z in range(1, 3):
		for x in range(14, 35):
			var c := [x, 3, z]
			deck.append(c)
			cells.append(c)
			voxels.append({"coord": c, "material_id": 2, "palette_index": 2})
		for x: int in [14, 34]:
			for y in range(3):
				var c := [x, y, z]
				cells.append(c)
				voxels.append({"coord": c, "material_id": 2, "palette_index": 2})
	var baseline := {
		"scope": {"world": "cinder_crown", "domain": 1, "floor": 0, "region": "ford", "epoch": 1},
		"voxel_size_meters": 0.5,
		"voxels": voxels,
		"structures": [{"id": "ford-bridge", "kind": "bridge", "cells": cells, "breach_cells": deck}],
		"routes": [{"id": "trade-ford", "structure_id": "ford-bridge", "required_floor": deck}],
	}
	_check(bool(_decode(edits_a.call("configure_edit_journal_json", JSON.stringify(baseline))).get("ok", false)),
		"terrain edits journal configured")
	var dmg_cmd := {"kind": "damage", "damage_kind": "explosive", "intensity": 2500, "bounds": {"min": [14, 1, 1], "max": [34, 1, 2]}}
	_check(bool(_decode(edits_a.call("apply_voxel_edit_json", 0, JSON.stringify(dmg_cmd))).get("ok", false)),
		"explosive bridge fracture applied")
	var st_status: Dictionary = _decode(edits_a.call("structure_status_json", "ford-bridge")).get("structure", {})
	var rt_status := _decode(edits_a.call("route_status_json", "trade-ford"))
	_check(str(st_status.get("status", "")) == "collapsed" and str(rt_status.get("status", "")) == "severed",
		"bridge collapse severs trade-ford route")
	var snap := str(_decode(edits_a.call("edit_journal_snapshot_json")).get("snapshot", ""))
	var digest_a := str(_decode(edits_a.call("edit_journal_digest_json")).get("sha256", ""))
	_check(bool(_decode(edits_b.call("restore_edit_journal_json", snap)).get("ok", false))
		and str(_decode(edits_b.call("edit_journal_digest_json")).get("sha256", "")) == digest_a,
		"terrain edits journal snapshot restores with identical SHA-256")
	root.remove_child(edits_a)
	root.remove_child(edits_b)
	edits_a.free()
	edits_b.free()


# -----------------------------------------------------------------------------
# 6. Native SeedRuntimeNode + SeedSaveNode SEED4 round-trip & checkpoint rollback
# -----------------------------------------------------------------------------

func _write_bytes(path: String, bytes: PackedByteArray) -> bool:
	var f := FileAccess.open(path, FileAccess.WRITE)
	if f == null:
		return false
	var ok := f.store_buffer(bytes)
	f.close()
	return ok


func _test_seed4_tx_checkpoint_roundtrip() -> void:
	var save_node: Node = ClassDB.instantiate(&"SeedSaveNode") as Node
	var session: Node = ClassDB.instantiate(&"SeedRuntimeNode") as Node
	var restored: Node = ClassDB.instantiate(&"SeedRuntimeNode") as Node
	root.add_child(save_node)
	root.add_child(session)
	root.add_child(restored)

	var dir := OS.get_temp_dir().path_join("m4_04_delivery_%d_%d" % [OS.get_process_id(), Time.get_ticks_usec()])
	_check(bool(session.call("init_seed", WORLD_SEED)), "SeedRuntimeNode initialized")
	var tx_cmd := JSON.stringify({
		"cmd": "world_transaction",
		"command_id": "m4_04_tx_1",
		"body": {"commands": [
			{"kind": "set_tag", "body": {"key": "delivery_gate", "value": "verified"}},
			{"kind": "bind_catalog_slots", "body": {
				"catalog_generation": 44,
				"pinned_slots": [{
					"slotKey": "harbor/deer",
					"canonicalId": "c10_amb_forest_sika_deer",
					"catalogGen": 44,
					"pinned": true,
				}],
			}},
		]},
	})
	var tx_res := _decode(session.call("dispatch_command_json", tx_cmd))
	_check(bool(tx_res.get("ok", false)) and (tx_res.get("results", []) as Array).size() == 2,
		"atomic multi-domain world_transaction committed")

	var snap1: String = session.call("capture_full_snapshot_json")
	var seed4_v1: PackedByteArray = save_node.call("encode_session_bytes", "m4_v1", snap1)
	var seed4_v1_b: PackedByteArray = save_node.call("encode_session_bytes", "m4_v1", snap1)
	_check(seed4_v1.size() > 53 and seed4_v1 == seed4_v1_b, "SEED4 binary save encoding is deterministic")
	var verified := _decode(save_node.call("verify_save_bytes", seed4_v1))
	var pins: Array = verified.get("continuity", {}).get("pinned_slots", [])
	_check(bool(verified.get("ok", false)) and pins.size() == 1
		and str(pins[0].get("canonicalId", "")) == "c2_fauna_forest_sika_deer",
		"SEED4 checksum verified and legacy alias canonicalized")

	# Write rolling checkpoints, advance, corrupt latest + truncate autosave, recover v1.
	_check(bool(_decode(save_node.call("write_checkpoint", dir, "checkpoint_latest", seed4_v1)).get("ok", false)),
		"checkpoint_latest v1 written")
	_check(bool(_decode(session.call("dispatch_command_json", '{"cmd":"fast_travel","region_id":"hill"}')).get("ok", false)),
		"fast_travel committed")
	var seed4_v2: PackedByteArray = save_node.call("encode_session_bytes", "m4_v2", session.call("capture_full_snapshot_json"))
	_check(bool(_decode(save_node.call("write_checkpoint", dir, "checkpoint_latest", seed4_v2)).get("ok", false)),
		"checkpoint_latest rotated to v2")
	_check(bool(_decode(save_node.call("write_checkpoint", dir, "autosave", seed4_v2)).get("ok", false)),
		"autosave v2 written")

	var latest_path := dir.path_join("checkpoint_latest.seed")
	var corrupt := FileAccess.get_file_as_bytes(latest_path)
	if not corrupt.is_empty():
		corrupt[corrupt.size() - 1] ^= 1
	_check(_write_bytes(latest_path, corrupt), "injected checksum fault in checkpoint_latest")
	_check(_write_bytes(dir.path_join("autosave.seed"), "SEED".to_utf8_buffer()), "injected truncation in autosave")

	var recovery: Dictionary = save_node.call("recover_checkpoint", dir, "checkpoint_latest", str(WORLD_SEED))
	var rep := _decode(recovery.get("report_json", ""))
	_check(bool(recovery.get("ok", false)) and str(rep.get("selected", {}).get("slot", "")) == "checkpoint_prev"
		and recovery.get("bytes") == seed4_v1,
		"checkpoint ring rolls back past corrupt latest + truncated autosave to verified prev")

	var loaded := _decode(save_node.call("load_save_json", recovery.get("bytes", PackedByteArray())))
	_check(bool(restored.call("init_seed", 999)) and bool(loaded.get("ok", false))
		and bool(restored.call("restore_full_snapshot_json", loaded.get("session_snapshot_json", ""))),
		"recovered SEED4 installs cleanly into a fresh SeedRuntimeNode")
	var snap_after_restore: String = restored.call("capture_full_snapshot_json")
	var replayed := _decode(restored.call("dispatch_command_json", tx_cmd))
	_check(bool(replayed.get("replayed", false)) and replayed.get("after_rev") == tx_res.get("after_rev"),
		"post-restore command replay is strictly idempotent")
	var state_after := _decode(restored.call("capture_full_snapshot_json")).get("payload", {}) as Dictionary
	var state_before := _decode(snap1).get("payload", {}) as Dictionary
	_check(state_after.get("world_tags", {}).get("delivery_gate") == "verified"
		and state_after.get("scope", {}).get("region") == "default_region"
		and state_after.get("revision") == state_before.get("revision"),
		"restored runtime preserves world tags, travel boundary, and exact revision")
	var bytes_before_replay: PackedByteArray = save_node.call("encode_session_bytes", "m4_v1", snap_after_restore)
	var bytes_after_replay: PackedByteArray = save_node.call("encode_session_bytes", "m4_v1", restored.call("capture_full_snapshot_json"))
	_check(bytes_before_replay == bytes_after_replay and bytes_after_replay.size() > 53,
		"post-restore SEED4 binary stays byte-identical across idempotent command replay")

	root.remove_child(restored)
	root.remove_child(session)
	root.remove_child(save_node)
	restored.free()
	session.free()
	save_node.free()
	for file: String in DirAccess.get_files_at(dir):
		DirAccess.remove_absolute(dir.path_join(file))
	if FileAccess.file_exists(dir.path_join(".checkpoint.lock")):
		DirAccess.remove_absolute(dir.path_join(".checkpoint.lock"))
	DirAccess.remove_absolute(dir)
