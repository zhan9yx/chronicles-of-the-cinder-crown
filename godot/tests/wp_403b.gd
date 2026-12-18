extends SceneTree

## Headless unit & counterexample test suite for Seat 403B (Acceptance H).
## Covers:
## 1. Weather, water effects, and facial expressions routing to real engine drivers (Effect)
## 2. Story, polities, wardrobe, layout planners, and marine encounters routing to UI/Data targets
## 3. Missing demonstration/runtime capability hiding entry as Blocked with explicit reason
## 4. Pure record entries NEVER resolving to Physical
## 5. Engineering/test stubs NEVER appearing on default visible gallery page

const RESOLVER_PATH: String = "res://scripts/content_resolver.gd"

var _done: bool = false
var _passed: int = 0
var _failed: int = 0


func _process(_delta: float) -> bool:
	if _done:
		return false
	_done = true
	_run_all_cases()
	if _failed > 0:
		push_error("FAIL 403b failed=%d passed=%d" % [_failed, _passed])
		quit(1)
		return true
	print("PASS 403b %d" % _passed)
	quit(0)
	return true


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		push_error("ASSERT FAILED [403B]: " + msg)


func _run_all_cases() -> void:
	var script_res: Variant = load(RESOLVER_PATH)
	_expect(script_res != null, "content_resolver.gd loaded")
	var resolver: Node = script_res.new()
	root.add_child(resolver)

	var caps: Dictionary = resolver.default_capabilities()

	# 1. Weather, water effects, and facial expressions -> real engine drivers (Effect).
	var w_res: Dictionary = resolver.resolve_use({
		"packId": "pack_c1_weather_curtains_volumetric",
		"assetId": "c1_weather_ash_squall",
	}, caps)
	_expect(str(w_res.get("use_kind", "")) == "Effect" and str(w_res.get("target", "")) == "weather_driver", "weather routes to weather_driver Effect")

	var water_res: Dictionary = resolver.resolve_use({
		"packId": "pack_c7_water_cascade_weather_recipes",
		"assetId": "c7_water_cascade_spray",
	}, caps)
	_expect(str(water_res.get("use_kind", "")) == "Effect" and str(water_res.get("target", "")) == "water_effect_driver", "water effect routes to water_effect_driver Effect")

	var expr_res: Dictionary = resolver.resolve_use({
		"packId": "pack_c7_race_facial_expressions",
		"assetId": "c7_expr_stern_frown",
	}, caps)
	_expect(str(expr_res.get("use_kind", "")) == "Effect" and str(expr_res.get("target", "")) == "facial_driver", "facial expression routes to facial_driver Effect")

	# 2. Story, polities, wardrobe, layout, marine encounter -> UI / Data targets.
	var story_res: Dictionary = resolver.resolve_use({
		"packId": "pack_quests_factions",
		"assetId": "c2_story_harbor_ledger",
		"category": "narrative",
	}, caps)
	_expect(str(story_res.get("use_kind", "")) == "Data" and str(story_res.get("target", "")) == "journal_view", "story_data routes to journal_view Data, never Physical")

	var polity_res: Dictionary = resolver.resolve_use({
		"packId": "pack_cultures",
		"assetId": "c1_settle_polity_morningstar",
		"baseClass": "PolityNationArchetype",
	}, caps)
	_expect(str(polity_res.get("use_kind", "")) == "UI" and str(polity_res.get("target", "")) == "world_map_view", "polity_ui routes to world_map_view UI")

	var ward_res: Dictionary = resolver.resolve_use({
		"packId": "pack_wardrobe",
		"assetId": "c7_wzone_atlas_cloak_01",
	}, caps)
	_expect(str(ward_res.get("use_kind", "")) == "UI" and str(ward_res.get("target", "")) == "wardrobe_tryon_view", "wardrobe_ui routes to wardrobe_tryon_view UI")

	var layout_res: Dictionary = resolver.resolve_use({
		"packId": "pack_settlement",
		"assetId": "c1_settle_planner_port_grid",
	}, caps)
	_expect(str(layout_res.get("use_kind", "")) == "Data" and str(layout_res.get("target", "")) == "world_map_view", "layout routes to world_map_view Data")

	var sea_res: Dictionary = resolver.resolve_use({
		"packId": "pack_maritime",
		"assetId": "c2_sea_encounter_humpback_whale_spout_pod",
	}, caps)
	_expect(str(sea_res.get("use_kind", "")) == "UI" and str(sea_res.get("target", "")) == "scene_event_director", "marine_encounter routes to scene_event_director UI")

	# 3. Missing capability blocks and hides with explicit reason.
	var no_facial_caps: Dictionary = caps.duplicate()
	no_facial_caps["facial_driver"] = false
	var blocked_expr: Dictionary = resolver.resolve_use({
		"packId": "pack_c7_race_facial_expressions",
		"assetId": "c7_expr_stern_frown",
	}, no_facial_caps)
	_expect(str(blocked_expr.get("use_kind", "")) == "Blocked", "missing facial_driver returns Blocked")
	_expect(not bool(blocked_expr.get("visible_default", true)), "missing capability hidden from default")
	_expect(str(blocked_expr.get("reason", "")) == "MissingCapability:facial_driver", "explicit missing capability reason provided")

	# 4. Counterexample: pure record never becomes Physical.
	var pure_rec: Dictionary = resolver.resolve_use({
		"packId": "pack_misc",
		"assetId": "chronicle_entry_01",
		"pure_record": true,
	}, caps)
	_expect(str(pure_rec.get("use_kind", "")) == "Data", "pure record resolves to Data, never Physical")

	# 5. Counterexample: engineering stub hidden from default gallery page.
	var stub_entry: Dictionary = {
		"packId": "pack_debug",
		"assetId": "c1_engineering_stub_box",
		"is_stub": true,
	}
	var stub_res: Dictionary = resolver.resolve_use(stub_entry, caps)
	_expect(str(stub_res.get("use_kind", "")) == "Blocked" and not bool(stub_res.get("visible_default", true)), "engineering stub blocked and hidden")

	var filtered: Array = resolver.filter_default_gallery([
		{"packId": "pack_buildings", "assetId": "c1_stone_well"},
		stub_entry,
	], caps)
	_expect(filtered.size() == 1 and str((filtered[0] as Dictionary).get("asset_id", "")) == "c1_stone_well", "default gallery excludes engineering stubs")

	resolver.queue_free()
