extends SceneTree

## Headless verification test for W4-4 BotW Emergent Ecology, 7 Monster Camps,
## 10 camp procedural animations, 4 non-pilot capital interiors (14 room archetypes),
## and bridge/water-crossing/camp NPC patrol routing.

const WildernessComposition = preload("res://scripts/seed_wilderness_composition.gd")
const CapitalInteriorAndPatrol = preload("res://scripts/seed_capital_interior_and_patrol.gd")
const WorldSocietyService = preload("res://scripts/world_services/world_society_service.gd")
const CreatureAnimator = preload("res://scripts/creature_animator.gd")

var _checks: int = 0
var _failures: int = 0


func _assert_true(cond: bool, label: String) -> void:
	_checks += 1
	if not cond:
		_failures += 1
		push_error("FAIL: %s" % label)


func _init() -> void:
	var raw_atlas: String = FileAccess.get_file_as_string("res://data/world_atlas_v1.json")
	var atlas_v: Variant = JSON.parse_string(raw_atlas)
	_assert_true(atlas_v is Dictionary, "world_atlas_v1.json parsed")
	var atlas: Dictionary = atlas_v as Dictionary if atlas_v is Dictionary else {}

	# 1. All 11 monster camp archetypes emit rich metadata & tier-scaled rosters
	var expected_camps: int = WildernessComposition.MONSTER_CAMP_ARCHETYPES.size()
	var camps: Array[Dictionary] = WildernessComposition.monster_camps_for_atlas(atlas, 20261221)
	_assert_true(camps.size() == expected_camps, "expected %d atlas monster camps (got %d)" % [expected_camps, camps.size()])
	var seen_archs: Dictionary = {}
	for camp: Dictionary in camps:
		var arch: String = str(camp.get("archetype", ""))
		var tier: String = str(camp.get("lair_tier", "T2_camp"))
		seen_archs[arch] = true
		_assert_true(not str(camp.get("camp_id", "")).is_empty(), "camp_id present for %s" % arch)
		var min_alarm: float = 30.0 if tier == "T1_outpost" else 35.0
		_assert_true(float(camp.get("alarm_radius_m", 0.0)) >= min_alarm, "alarm_radius_m >= %.0fm for %s (%s)" % [min_alarm, arch, tier])
		_assert_true((camp.get("props", []) as Array).size() >= 5, "props >= 5 for %s" % arch)
		var min_roster: int = 2 if tier == "T1_outpost" else 3
		_assert_true((camp.get("roster", []) as Array).size() >= min_roster, "roster >= %d for %s (%s)" % [min_roster, arch, tier])
		var sched: Dictionary = camp.get("day_night_schedule", {}) as Dictionary
		_assert_true(sched.has("dawn") and sched.has("dusk") and sched.has("midnight") and sched.has("weather_rain"), "day_night_schedule complete for %s" % arch)
	_assert_true(seen_archs.size() == expected_camps, "all %d distinct camp archetypes covered" % expected_camps)

	# 2. All 10 BotW primitives registered in CreatureAnimator
	_assert_true(CreatureAnimator.BOTW_CAMP_PRIMITIVES.size() == 10, "10 BotW camp primitives")

	# 3. Monster camp FSM in WorldSocietyService
	var society := WorldSocietyService.new()
	var gob_camp: Dictionary = camps[0]
	var reg_res: Dictionary = society.register_monster_camp(gob_camp)
	_assert_true(bool(reg_res.get("ok", false)), "register goblin camp")
	var cid: String = str(gob_camp["camp_id"])
	society.step_monster_camps(0.5, 1.0, "clear")
	var bait_pos: Vector3 = (gob_camp["campfire_pos"] as Vector3) + Vector3(3.0, 0.0, 0.0)
	var bait_res: Dictionary = society.drop_camp_food_bait(bait_pos, "roast_meat")
	_assert_true(int(bait_res.get("lured_actors", 0)) >= 1, "bait food lures calm camp actors")
	var sight_res: Dictionary = society.trigger_camp_intruder_sighting(cid, "horn_blower", bait_pos, 0.75)
	_assert_true(bool(sight_res.get("horn_alarm_triggered", false)), "horn_blower triggers horn_alarm_rally")
	_assert_true(str(sight_res.get("state", "")) == "horn_alarm_rally", "camp enters horn_alarm_rally")
	society.step_monster_camps(2.0, 21.0, "clear")
	var st_engage: Dictionary = society.get_monster_camp_state(cid)
	_assert_true(str(st_engage.get("state", "")) == "coordinated_engage", "rally transitions to coordinated_engage")
	var win_res: Dictionary = society.report_camp_casualty_or_victory(cid, 3, 0.9, true)
	_assert_true(str(win_res.get("state", "")) == "victory_celebrate", "victory enters victory_celebrate")
	var rout_res: Dictionary = society.report_camp_casualty_or_victory(cid, 1, 0.2, false)
	_assert_true(str(rout_res.get("state", "")) == "retreat_burrow", "low HP/allies enters retreat_burrow")
	society = null

	# 4. 4 Non-pilot capitals & 14 interior room archetypes obey clearance rules
	var cap_ids: Array[String] = CapitalInteriorAndPatrol.get_non_pilot_capital_ids()
	_assert_true(cap_ids.size() == 4, "4 non-pilot capitals present")
	for arch_id: String in CapitalInteriorAndPatrol.ROOM_ARCHETYPES_14:
		var plan: Dictionary = CapitalInteriorAndPatrol.plan_building_interior(
			{"id": "test_%s" % arch_id, "role": arch_id, "pos": Vector3.ZERO, "yaw_rad": 0.0},
			"capital_copperanvil_ironvein",
			20261221
		)
		_assert_true(bool(plan.get("ok", false)), "room kit %s passes clearance rules" % arch_id)
		_assert_true(bool(plan.get("doorway_clearance_ok", false)), "room kit %s doorway >= 1.25m" % arch_id)
		_assert_true(int(plan.get("hearth_rug_overlap_count", 1)) == 0, "room kit %s zero hearth-rug overlap" % arch_id)
		_assert_true(int(plan.get("window_cone_blocked_count", 1)) == 0, "room kit %s zero blocked window cones" % arch_id)

	# 5. Bridge crossings, caravan detour routing & frontier guard patrols
	var crossings: Array[Dictionary] = CapitalInteriorAndPatrol.extract_bridge_and_water_crossings(atlas)
	_assert_true(crossings.size() >= 1, "atlas roads/rivers yield bridge crossings")
	var near_road_camp: Dictionary = {
		"camp_id": "test_road_ambush",
		"center": Vector3(-3700.0, 96.0, -1350.0),
		"alarm_radius_m": 48.0,
		"state": "horn_alarm_rally",
		"raid_pressure_active": true,
	}
	var route_plan: Dictionary = CapitalInteriorAndPatrol.plan_caravan_route("west_trade", atlas, [near_road_camp], 2)
	_assert_true(bool(route_plan.get("ok", false)), "caravan route planned")
	_assert_true(int(route_plan.get("detour_count", 0)) >= 1, "caravan detours around camp")
	_assert_true(str(route_plan.get("escort_posture", "")) == "shield_wall_advance", "escort raises guard posture")
	var patrols: Array[Dictionary] = CapitalInteriorAndPatrol.build_frontier_guard_patrols(atlas, [near_road_camp], 22.0)
	_assert_true(patrols.size() == crossings.size(), "frontier guard patrols cover every crossing")

	print("PASS headless_botw_ecology_and_camps | checks=%d | failures=%d" % [_checks, _failures])
	quit(0 if _failures == 0 else 1)
