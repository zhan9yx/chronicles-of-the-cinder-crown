extends SceneTree

## ORCH-ALPHA-5 Headless Acceptance Gate:
## Living Towns & Villages ("活人感"): 24-Hour Multi-Phase Schedules, Rain &
## Combat/Fire Disturbance Reactions, Rich V7 Demographic Outfit Diversity,
## 100% Single V7 Option-3 Compliance, and Strict RTX 4060 < 1.5 ms CPU Budget.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_alpha5_living_towns_and_schedules.gd

const Population = preload("res://scripts/npc_population/npc_population_runtime.gd")
const Registry = preload("res://scripts/npc_population/npc_population_registry.gd")
const Schedule = preload("res://scripts/npc_population/npc_schedule.gd")
const Tier = preload("res://scripts/npc_population/npc_tier_policy.gd")
const Outfit = preload("res://scripts/seed_npc_outfit.gd")
const Wardrobe = preload("res://scripts/seed_wardrobe_runtime.gd")
const LivingSociety = preload("res://scripts/seed_living_society_v2.gd")

const WORLD_SEED := 20261230
const COUNT := 1000
const DT := 1.0 / 30.0
const PLAZA := Vector3(0.0, 0.0, 0.0)

var _passed := 0
var _failed := 0
var _failures: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg := label if detail.is_empty() else "%s (%s)" % [label, detail]
		_failures.append(msg)
		printerr("[FAIL ALPHA-5] " + msg)


func _orphans() -> int:
	return int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))


func _nodes() -> int:
	return int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT))


func _step_pop(pop: Population, frames: int, at: Vector3 = PLAZA) -> void:
	for _k: int in range(frames):
		pop.step(DT, at)


func _run() -> void:
	await process_frame
	var orphan_start := _orphans()
	var node_start := _nodes()

	var pop := Population.new()
	pop.name = "Alpha5LivingTownPop"
	root.add_child(pop)

	var ok := pop.setup(WORLD_SEED, COUNT, {
		"settlement_archetype": "capital",
		"quality": "High",
		"world_hours": 6.0,
		"hours_per_second": 0.0,
	})
	_check(ok and pop.registry.count == COUNT, "1,000-resident settlement initialized cleanly")

	# -------------------------------------------------------------------------
	# 1. Demographic Integrity, Everyday V7 Outfit Diversity & Anti-Clone Plaza
	# -------------------------------------------------------------------------
	var reg: Registry = pop.registry
	var demo := reg.get_demographic_summary()
	_check(int(demo.get("unique_races", 0)) == 17, "All 17 races present in 1,000-resident town", str(demo.get("unique_races", 0)))
	_check((demo.get("by_age_cohort", {}) as Dictionary).size() == 5, "All 5 age cohorts present")
	_check((demo.get("by_sex", {}) as Dictionary).size() == 2, "Both sexes present")
	_check(int(demo.get("forbidden_combo_count", -1)) == 0, "Zero forbidden demographic combos", str(demo))
	_check(int(demo.get("child_with_beard", -1)) == 0, "Zero beards on children")
	_check(int(demo.get("female_with_beard", -1)) == 0, "Zero beards on females in town crowd")

	var invalid_loadouts := 0
	var gloves_worn_total := 0
	for i: int in reg.count:
		var r_id := reg.race_of(i)
		var l8 := reg.loadout_v7_of(i)
		if l8.has("gloves"):
			gloves_worn_total += 1
		if not Outfit.validate_loadout(r_id, l8).ok:
			invalid_loadouts += 1
	_check(invalid_loadouts == 0, "All 1,000 8-slot V7 loadouts validate with zero conflicts", "invalid=%d" % invalid_loadouts)
	_check(gloves_worn_total >= 400, "Rich V7 C-grip gloves worn across town residents", "gloves=%d/1000" % gloves_worn_total)

	var plaza_div := reg.get_plaza_outfit_diversity(PLAZA, 45.0)
	var unique_ratio := float(plaza_div.get("unique_ratio", 0.0))
	_check(int(plaza_div.get("sampled_count", 0)) >= 40, "Plaza neighborhood holds >= 40 sampled residents", str(plaza_div.get("sampled_count", 0)))
	_check(unique_ratio > 0.85, "Adjacent plaza NPCs achieve > 85% unique everyday outfit signatures", "%.1f%% (%d/%d)" % [
		unique_ratio * 100.0,
		int(plaza_div.get("unique_outfit_signatures", 0)),
		int(plaza_div.get("sampled_count", 0)),
	])
	_check(int(plaza_div.get("unique_dye_palettes", 0)) >= 10, "Plaza crowd displays >= 10 distinct dye palettes", str(plaza_div.get("unique_dye_palettes", 0)))
	_check(int(plaza_div.get("unique_upper_garments", 0)) >= 12, "Plaza crowd displays >= 12 distinct upper garments", str(plaza_div.get("unique_upper_garments", 0)))

	# -------------------------------------------------------------------------
	# 2. Dawn (06:00) -> Noon (12:00) -> Rainstorm (13:00) -> Dusk (19:00) -> Night (23:30)
	# -------------------------------------------------------------------------
	# 2A. DAWN (06:00): door exits, stall opening, workshop firing, guard shift rotation
	pop.world_hours = 6.0
	pop.classify(PLAZA)
	_step_pop(pop, 4)
	var dawn := pop.get_living_town_summary()
	var dawn_acts: Dictionary = dawn.get("activity_counts", {}) as Dictionary
	_check(str(dawn.get("day_period", "")) == "dawn", "06:00 resolves to dawn period")
	_check(int(dawn.get("exit_building_count", 0)) > 0, "Dawn shows active exit_building door transitions", str(dawn.get("exit_building_count", 0)))
	_check(
		int(dawn_acts.get("open_market_stall", 0)) > 0
		or int(dawn_acts.get("fire_workshop", 0)) > 0
		or int(dawn_acts.get("shift_rotation", 0)) > 0,
		"Dawn exhibits role-authentic opening/workshop/guard-rotation activities",
		str(dawn_acts)
	)

	# 2B. NOON / DAYTIME (12:00): peak outdoor density + full role-authentic daytime life
	pop.world_hours = 12.0
	pop.classify(PLAZA)
	_step_pop(pop, 6)
	var noon := pop.get_living_town_summary()
	var noon_acts: Dictionary = noon.get("activity_counts", {}) as Dictionary
	var noon_pop_sum := pop.get_summary()
	var noon_visible_crowd := int(noon_pop_sum.live_rigs) + int(noon_pop_sum.impostor_instances)
	_check(str(noon.get("day_period", "")) == "daytime", "12:00 resolves to daytime period")
	_check(float(noon.get("outdoor_ratio", 0.0)) >= 0.90, "Noon outdoor ratio >= 90%", "%.2f" % float(noon.get("outdoor_ratio", 0.0)))
	_check(int(noon_acts.get("tend_market_stall", 0)) > 0, "Noon has merchants tending market stalls", str(noon_acts.get("tend_market_stall", 0)))
	_check(int(noon_acts.get("work_station", 0)) > 0, "Noon has artisans working stations", str(noon_acts.get("work_station", 0)))
	_check(int(noon_acts.get("patrol_street", 0)) > 0, "Noon has guards walking continuous street patrols", str(noon_acts.get("patrol_street", 0)))
	_check(int(noon_acts.get("child_play_chase", 0)) > 0, "Noon has children playing & chasing", str(noon_acts.get("child_play_chase", 0)))
	_check(int(noon_acts.get("elder_plaza_rest", 0)) > 0 and int(noon_acts.get("elder_stroll", 0)) > 0, "Noon has elders resting on benches & strolling", "rest=%d stroll=%d" % [
		int(noon_acts.get("elder_plaza_rest", 0)), int(noon_acts.get("elder_stroll", 0))
	])
	_check(int(noon_acts.get("gate_inn_transit", 0)) > 0, "Noon has travelers walking between gates & inns", str(noon_acts.get("gate_inn_transit", 0)))

	# Verify a patrolling guard moves continuously along their street route across time
	var probe_guard_idx := -1
	for i: int in reg.count:
		if reg.role_kind[i] == Schedule.RoleKind.GUARD:
			probe_guard_idx = i
			break
	_check(probe_guard_idx >= 0, "Settlement includes town guards")
	if probe_guard_idx >= 0:
		var g_pos_a := pop.authoritative_position(probe_guard_idx)
		pop.world_hours = 12.25
		var g_pos_b := pop.authoritative_position(probe_guard_idx)
		_check(g_pos_a.distance_to(g_pos_b) > 2.0, "Guard walks continuous daytime street patrol route", "delta=%.2fm" % g_pos_a.distance_to(g_pos_b))
		pop.world_hours = 12.0

	# Verify 100% Single V7 Option-3 compliance on live plaza crowd rigs & impostors
	var v7_sum := pop.get_v7_crowd_summary()
	_check(bool(v7_sum.get("canonical_v7", false)) and not bool(v7_sum.get("legacy_fallback_active", true)), "Crowd strictly canonical V7 with 0 legacy fallbacks")
	_check(str(v7_sum.get("style_id", "")) == "teardown_v7_option3" and str(v7_sum.get("face_style", "")) == "v7_option3", "Crowd locked to teardown_v7_option3 / v7_option3")
	_check(bool(v7_sum.get("v7_impostor_mesh_upgraded", false)), "18-segment V7 impostor silhouette mesh active")
	_check(int(v7_sum.get("live_rigs", 0)) > 0 and int(v7_sum.get("live_v7_option3_heads", 0)) == int(v7_sum.get("live_rigs", -1)), "100% of live crowd rigs carry canonical V7 Option-3 heads")

	# 2C. RAINSTORM (13:00): civilians shelter & hasten gait + draw cloak/hood; guards maintain rain patrol
	pop.world_hours = 13.0
	pop.set_weather("rain")
	pop.classify(PLAZA)
	_step_pop(pop, 6)
	var rain := pop.get_living_town_summary()
	_check(bool(rain.get("is_wet", false)), "Rain state active on crowd runtime")
	_check(int(rain.get("sheltering_rain_count", 0)) > 700, "Majority of outdoor civilians transition to sheltering_rain", str(rain.get("sheltering_rain_count", 0)))
	_check(int(rain.get("guards_rain_patrol_count", 0)) > 0, "Town guards maintain rain_patrol posture during rain", str(rain.get("guards_rain_patrol_count", 0)))
	_check(int(rain.get("cloak_hood_drawn_count", 0)) > 200, "Cloaked residents pull cloak/hood gear during rain", str(rain.get("cloak_hood_drawn_count", 0)))

	# Check live cloaked rigged resident switched non-destructively to hair.under_hood,
	# then cull -> clear rain -> re-acquire a headwear-free resident to prove pooled rigs reset cleanly!
	var saw_live_hood_coexist := false
	for lid_v: Variant in pop.get_rig_pool().live_ids():
		var h := pop.get_rig_handle(str(lid_v))
		var hr: Node3D = h.get("root", null) as Node3D
		var hrig: AvatarRig = h.get("rig", null) as AvatarRig
		if hr != null and hrig != null and bool(hr.get_meta("cloak_hood_drawn", false)):
			var hst := hrig.get_hair_coexistence_state()
			if str(hst.get("render_variant", "")) in ["hair.under_hood", "hair.under_helmet"]:
				saw_live_hood_coexist = true
				break
	_check(saw_live_hood_coexist, "Live cloaked V7 rig pulls rain hood via non-destructive 4-tier hair coexistence")

	# Regression check: parked/recycled pooled rig must NEVER stay stuck in hair.under_hood!
	pop.classify(Vector3(5000.0, 0.0, 5000.0))
	pop.set_weather("clear")
	var bare_head_id := ""
	for i: int in reg.count:
		if reg.loadout_of(i).get("headwear_hat", "").is_empty():
			bare_head_id = reg.ids[i]
			break
	_check(not bare_head_id.is_empty(), "Located headwear-free resident for pooled-rig hair reset check")
	if not bare_head_id.is_empty():
		pop.set_focus(bare_head_id, "dialogue")
		pop.classify(Vector3(5000.0, 0.0, 5000.0))
		_step_pop(pop, 2, Vector3(5000.0, 0.0, 5000.0))
		var bh := pop.get_rig_handle(bare_head_id)
		var b_rig: AvatarRig = bh.get("rig", null) as AvatarRig
		var b_var := str(b_rig.get_hair_coexistence_state().get("render_variant", "")) if b_rig != null else ""
		_check(b_var == "hair.default", "Recycled pooled rig resets rain hair.under_hood back to hair.default", "got=%s" % b_var)
		pop.clear_focus(bare_head_id)
	pop.classify(PLAZA)
	_step_pop(pop, 3)

	# 2D. DUSK (19:00): stalls close, tavern hearths & lantern squares, evening guards carry lanterns
	pop.world_hours = 19.0
	pop.classify(PLAZA)
	_step_pop(pop, 4)
	var dusk := pop.get_living_town_summary()
	var dusk_acts: Dictionary = dusk.get("activity_counts", {}) as Dictionary
	_check(str(dusk.get("day_period", "")) == "dusk", "19:00 resolves to dusk period")
	_check(int(dusk_acts.get("tend_market_stall", 0)) == 0, "Market stalls closed at dusk (19:00)")
	_check(int(dusk_acts.get("tavern_hearth", 0)) > 0 and int(dusk_acts.get("plaza_lantern_gather", 0)) > 0, "Dusk crowd gathers at warm tavern hearths & lantern squares", "tavern=%d plaza=%d" % [
		int(dusk_acts.get("tavern_hearth", 0)), int(dusk_acts.get("plaza_lantern_gather", 0))
	])
	_check(int(dusk.get("carrying_lantern_count", 0)) > 0, "Evening guard patrols carry lanterns at dusk", str(dusk.get("carrying_lantern_count", 0)))

	# 2E. NIGHT (23:30): civilians retreat indoors lowering outdoor density; night watch + tavern patrons active
	pop.world_hours = 23.5
	pop.classify(PLAZA)
	_step_pop(pop, 4)
	var night := pop.get_living_town_summary()
	var night_pop_sum := pop.get_summary()
	var night_visible_crowd := int(night_pop_sum.live_rigs) + int(night_pop_sum.impostor_instances)
	_check(str(night.get("day_period", "")) == "night", "23:30 resolves to night period")
	_check(float(night.get("outdoor_ratio", 1.0)) < 0.28, "Night outdoor ratio drops cleanly below 28% as civilians sleep indoors", "%.2f (out=%d in=%d)" % [
		float(night.get("outdoor_ratio", 1.0)), int(night.get("outdoor_count", 0)), int(night.get("indoor_count", 0))
	])
	_check(night_visible_crowd < noon_visible_crowd, "Night outdoor rendered crowd density strictly lower than noon", "night=%d noon=%d" % [night_visible_crowd, noon_visible_crowd])
	_check(int(night.get("night_watch_active", 0)) > 0 and int(night.get("carrying_lantern_count", 0)) > 0, "Night watch guards patrol with lanterns", str(night.get("night_watch_active", 0)))
	_check(int(night.get("tavern_patrons_active", 0)) > 0, "Tavern patrons remain active at night", str(night.get("tavern_patrons_active", 0)))

	# Verify enter_building transition window at 20:35
	pop.world_hours = 20.6
	pop.classify(PLAZA)
	var night_enter := pop.get_living_town_summary()
	_check(int(night_enter.get("enter_building_count", 0)) > 0, "20:35 shows active enter_building door retreat transitions", str(night_enter.get("enter_building_count", 0)))

	# -------------------------------------------------------------------------
	# 3. Local Combat & Fire Disturbance Reaction (Civilian Flee vs Guard Converge)
	# -------------------------------------------------------------------------
	pop.world_hours = 12.0
	pop.set_weather("clear")
	pop.classify(PLAZA)
	_step_pop(pop, 4)

	# Pick a plaza civilian and a plaza guard within 55m of PLAZA to measure physical movement!
	var civ_idx := -1
	var grd_idx := -1
	for i: int in reg.count:
		var d := pop.authoritative_position(i).distance_to(PLAZA)
		if d > 8.0 and d < 50.0:
			if civ_idx < 0 and reg.role_kind[i] != Schedule.RoleKind.GUARD:
				civ_idx = i
			elif grd_idx < 0 and reg.role_kind[i] == Schedule.RoleKind.GUARD:
				grd_idx = i
		if civ_idx >= 0 and grd_idx >= 0:
			break
	_check(civ_idx >= 0 and grd_idx >= 0, "Located both plaza civilian and plaza guard for disturbance test")

	var civ_before_d := pop.authoritative_position(civ_idx).distance_to(PLAZA) if civ_idx >= 0 else 0.0
	var grd_before_d := pop.authoritative_position(grd_idx).distance_to(PLAZA) if grd_idx >= 0 else 0.0
	var disturb_res := pop.notify_world_disturbance(PLAZA, "combat", 60.0, 20.0)
	_check(bool(disturb_res.get("ok", false)), "notify_world_disturbance('combat') accepted")
	_check(int(disturb_res.get("civilians_fleeing", 0)) + int(disturb_res.get("civilians_cowering", 0)) > 10, "Nearby civilians react by fleeing/cowering", str(disturb_res))
	_check(int(disturb_res.get("guards_converging", 0)) + int(disturb_res.get("guards_engaging", 0)) > 0, "Nearby guards alert and converge", str(disturb_res))

	pop.classify(PLAZA)
	_step_pop(pop, 10)
	if civ_idx >= 0 and grd_idx >= 0:
		var civ_state := pop.get_disturbance_state(reg.ids[civ_idx])
		var grd_state := pop.get_disturbance_state(reg.ids[grd_idx])
		var civ_after_d := pop.authoritative_position(civ_idx).distance_to(PLAZA)
		var grd_after_d := pop.authoritative_position(grd_idx).distance_to(PLAZA)
		_check(civ_state in ["civilian_flee", "civilian_cower"], "Civilian entered flee/cower state", civ_state)
		_check(grd_state in ["guard_converge", "guard_engage"], "Guard entered converge/engage state", grd_state)
		_check(civ_after_d > civ_before_d, "Fleeing civilian target moved AWAY from disturbance", "%.1fm -> %.1fm" % [civ_before_d, civ_after_d])
		_check(grd_after_d < grd_before_d, "Converging guard target moved TOWARD disturbance", "%.1fm -> %.1fm" % [grd_before_d, grd_after_d])
		# Regression check: fleeing civilian crossing just past radius_m (68m vs 60m) must stay latched
		# via hysteresis instead of dropping to DISTURB_NONE and yo-yoing back into danger!
		pop.set_focus(reg.ids[civ_idx], "script")
		pop.classify(PLAZA)
		pop._pos[civ_idx] = PLAZA + Vector3(68.0, 0.0, 0.0)
		pop.classify(PLAZA)
		var latched_state := pop.get_disturbance_state(reg.ids[civ_idx])
		_check(latched_state == "civilian_flee", "Fleeing civilian stays latched across radius_m boundary via hysteresis (zero yo-yo)", "got=%s" % latched_state)
		pop.clear_focus(reg.ids[civ_idx])

	pop.clear_world_disturbances()
	pop.classify(PLAZA)
	_check(pop.get_active_disturbances().is_empty(), "Disturbances clear cleanly")

	# Also verify SeedLivingSocietyV2 fire disturbance propagation across named NPCs!
	var society := LivingSociety.new()
	society.name = "Alpha5LivingSociety"
	root.add_child(society)
	var market_pos: Vector3 = LivingSociety.DISTRICT_ANCHORS["market_plaza"]
	var fire_res := society.notify_world_disturbance(market_pos, "fire", 45.0, 15.0)
	_check(bool(fire_res.get("ok", false)) and int(fire_res.get("named_civilians_fleeing", 0)) > 0 and int(fire_res.get("named_guards_converging", 0)) > 0,
		"SeedLivingSocietyV2 fire disturbance triggers named civilian flee & guard converge", str(fire_res))
	society.clear_world_disturbances()
	# Regression check: sleeping indoor civilians at night (23:30) must NOT be dragged outdoors by a disturbance!
	society.step_society(0.1, 23.5, "clear")
	var night_fire_res := society.notify_world_disturbance(market_pos, "fire", 45.0, 15.0)
	_check(int(night_fire_res.get("named_civilians_fleeing", -1)) == 0, "Sleeping indoor named civilians stay safely indoors during night disturbance", str(night_fire_res))
	var day_st := society.get_day_period_state(12.0)
	_check(str(day_st.get("day_period", "")) == "daytime" and int(day_st.get("named_outdoor", 0)) > 0, "SeedLivingSocietyV2 day_period overview works", str(day_st))
	society.clear_world_disturbances()
	society.cleanup()
	root.remove_child(society)
	society.free()

	# -------------------------------------------------------------------------
	# 4. Strict RTX 4060 CPU Budget Gate (< 1.5 ms for 1,000 residents!)
	# -------------------------------------------------------------------------
	# Warm up steady-state classification after disturbance clear, then benchmark live 1,000-resident
	# schedule evaluation + classify (advancing world_hours each step so schedules recompute honestly).
	pop.world_hours = 12.0
	pop.set_weather("clear")
	pop.classify(PLAZA)
	_step_pop(pop, 4)
	pop.classify(PLAZA)

	var iters := 20
	var samples_us: Array[int] = []
	for _k: int in range(iters):
		pop.world_hours += 0.002
		var t_one := Time.get_ticks_usec()
		pop.classify(PLAZA)
		samples_us.append(Time.get_ticks_usec() - t_one)
	samples_us.sort()
	# Median suppresses one-off OS scheduler spikes while measuring real steady-state tick cost.
	var classify_avg_us := float(samples_us[iters / 2])
	var classify_avg_ms := classify_avg_us * 0.001
	_check(classify_avg_ms < 1.5, "1,000-resident classify + schedule eval strictly < 1.5 ms (RTX 4060 budget)", "%.3f ms (%d us)" % [classify_avg_ms, int(classify_avg_us)])

	# -------------------------------------------------------------------------
	# 5. Clean Teardown & Zero Leak Verification
	# -------------------------------------------------------------------------
	pop.teardown()
	root.remove_child(pop)
	pop.free()
	await process_frame
	await process_frame

	var orphan_delta := _orphans() - orphan_start
	var node_delta := _nodes() - node_start
	_check(orphan_delta == 0, "Zero orphan node leaks", "orphan_delta=%d" % orphan_delta)
	_check(node_delta == 0, "Zero leaked scene nodes", "node_delta=%d" % node_delta)

	print("ALPHA-5 Living Towns | dawn_out=%.1f%% noon_out=%.1f%% night_out=%.1f%% rain_shelter=%d plaza_unique=%.1f%% classify_1000=%.3fms" % [
		float(dawn.get("outdoor_ratio", 0.0)) * 100.0,
		float(noon.get("outdoor_ratio", 0.0)) * 100.0,
		float(night.get("outdoor_ratio", 0.0)) * 100.0,
		int(rain.get("sheltering_rain_count", 0)),
		unique_ratio * 100.0,
		classify_avg_ms,
	])
	if _failed == 0:
		print("PASS headless_alpha5_living_towns_and_schedules passed=%d failed=0 orphan_delta=%d node_delta=%d" % [_passed, orphan_delta, node_delta])
		quit(0)
	else:
		printerr("FAIL headless_alpha5_living_towns_and_schedules passed=%d failed=%d orphan_delta=%d node_delta=%d" % [_passed, _failed, orphan_delta, node_delta])
		quit(1)
