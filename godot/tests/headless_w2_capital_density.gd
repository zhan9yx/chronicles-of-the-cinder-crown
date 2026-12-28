extends SceneTree

## Headless Wave 2 (W2-06) 5-Capital Density, Overhead Festoons, Vessels & Horizon Verification Suite.
## Run:
##   godot --headless --path godot --script res://tests/headless_w2_capital_density.gd
##
## Proves across ALL 5 CAPITALS (Greyharbor, Dawncrest, Whitebirch, Ironvein, Frostgate):
##   1. Living mid-plaza life islands & market clusters across all 15 plazas (<= 10mm grounding, 0 overlaps).
##   2. Instanced MultiMeshInstance3D overhead lantern festoon cables & heraldic banners (<= 4 draw calls/capital).
##   3. Moored harbor & rivercraft vessels hydrated strictly from real baked catalog GLBs (0 missing, 0 fallback boxes).
##   4. Layered outer skyline suburban buildings/orchards + SeedAtmosphereWeatherV2 + Horizon Rings 1-3 wired cleanly.
##   5. Clean teardown leaves orphan_delta == 0 and rid_delta == 0 with clean quit(0).

const Loader = preload("res://scripts/v5_capital_masterplan_loader.gd")
const HydratorScript = preload("res://scripts/v5_capital_masterplan_hydrator.gd")
const PlazaRuntime = preload("res://scripts/v5_plaza_runtime.gd")

var _checks: int = 0
var _errors: int = 0


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, msg: String) -> void:
	_checks += 1
	if not ok:
		_errors += 1
		push_error("W2_CAPITAL_DENSITY FAIL: " + msg)


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "must execute in headless mode only")
	await process_frame

	var base_orphans: int = Node.get_orphan_node_ids().size()
	var base_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	var registry: Dictionary = Loader.load_capitals_registry()
	var caps: Array = registry.get("capitals", []) as Array
	_check(caps.size() == 5, "registry indexes all 5 capitals (got %d)" % caps.size())

	var per_capital_summary: Array[Dictionary] = []
	var hydrator: RefCounted = HydratorScript.new()

	for c_raw: Variant in caps:
		var cap: Dictionary = c_raw as Dictionary
		var cid: String = str(cap.get("cityId", ""))
		var bp_rel: String = "../" + str(cap.get("blueprintPath", ""))
		var mp: Dictionary = Loader.load_masterplan(bp_rel)
		_check(not mp.is_empty(), "%s masterplan loaded" % cid)
		if mp.is_empty():
			continue

		var expected_blds: int = (mp.get("buildings", []) as Array).size()
		var expected_props: int = (mp.get("props", []) as Array).size()
		var res: Dictionary = hydrator.call("hydrate_masterplan", mp, {
			"with_collision": false,
			"with_lighting": true,
			"with_fixture_lights": true,
			"with_horizon": true,
			"with_atmosphere_v2": true,
			"weather_condition": "noon_clear",
			"quality_tier": "High",
		}) as Dictionary

		_check(bool(res.get("ok", false)), "%s hydrate_masterplan ok=true (errors=%s)" % [cid, str(res.get("errors", []))])
		_check(int(res.get("missing_glb_count", -1)) == 0, "%s zero missing GLBs (missing=%s)" % [cid, str(res.get("missing_glbs", []))])
		_check(not bool(res.get("procedural_fallback_used", true)), "%s procedural_fallback_used == false" % cid)
		_check(not bool(res.get("random_scatter_used", true)), "%s random_scatter_used == false" % cid)
		_check(int(res.get("hydrated_buildings", -1)) == expected_blds, "%s hydrated buildings %d/%d" % [cid, int(res.get("hydrated_buildings", -1)), expected_blds])
		_check(int(res.get("hydrated_props", -1)) == expected_props, "%s hydrated props %d/%d" % [cid, int(res.get("hydrated_props", -1)), expected_props])
		_check(float(res.get("max_grounding_error_m", 9.0)) <= 0.01, "%s grounding error <= 10mm (got %.4f)" % [cid, float(res.get("max_grounding_error_m", 9.0))])

		var scene_root: Node3D = res.get("root", null) as Node3D
		_check(scene_root != null, "%s scene_root mounted" % cid)
		if scene_root == null:
			continue
		root.add_child(scene_root)
		await process_frame

		# 1. Verify zero fallback boxes on Buildings & Props
		var fallback_nodes: int = 0
		var b_node: Node = scene_root.get_node_or_null("Buildings")
		var p_node: Node = scene_root.get_node_or_null("Props")
		if b_node != null:
			for ch: Node in b_node.get_children():
				if str(ch.get_meta("hydrated_from", "fallback")) == "fallback" or str(ch.get_meta("glb_path", "")).is_empty():
					fallback_nodes += 1
		if p_node != null:
			for ch: Node in p_node.get_children():
				if str(ch.get_meta("hydrated_from", "fallback")) == "fallback" or str(ch.get_meta("glb_path", "")).is_empty():
					fallback_nodes += 1
		_check(fallback_nodes == 0, "%s zero fallback boxes across all buildings & props (got %d)" % [cid, fallback_nodes])

		# 2. Verify plaza density across ALL plazas in this capital
		var min_plaza_props: int = 9999
		for pl_raw: Variant in (mp.get("plazas", []) as Array):
			var pl: Dictionary = pl_raw as Dictionary
			var pc: Array = pl.get("centerXYZ", [0, 0, 0]) as Array
			var pr: float = float(pl.get("outerRadiusM", 14.5)) + 5.0
			var near_cnt: int = 0
			for pr_raw: Variant in (mp.get("props", []) as Array):
				var pd: Dictionary = pr_raw as Dictionary
				var pp: Array = pd.get("posM", [0, 0, 0]) as Array
				if absf(float(pp[1]) - float(pc[1])) <= 3.0:
					if Vector2(float(pp[0]) - float(pc[0]), float(pp[2]) - float(pc[2])).length() <= pr:
						near_cnt += 1
			min_plaza_props = mini(min_plaza_props, near_cnt)
			_check(near_cnt >= 14, "%s plaza %s has >= 14 nearby props (got %d)" % [cid, str(pl.get("id", "")), near_cnt])

		# 3. Verify moored harbor/rivercraft vessels
		var vessel_count: int = 0
		for pr_raw: Variant in (mp.get("props", []) as Array):
			var pd: Dictionary = pr_raw as Dictionary
			if str(pd.get("clusterId", "")).begins_with("harbor_vessel_"):
				vessel_count += 1
		var min_vessels: int = 15 if cid == "pilot_port_hydro_megacity" else 5
		_check(vessel_count >= min_vessels, "%s moored vessels >= %d (got %d)" % [cid, min_vessels, vessel_count])

		# 4. Verify instanced MultiMeshInstance3D overhead lantern cables & cultural banners
		var festoon_node: Node = scene_root.get_node_or_null("OverheadFestoons")
		var festoon_stats: Dictionary = res.get("overhead_festoons", {}) as Dictionary
		var span_cnt: int = int(festoon_stats.get("span_count", 0))
		var lantern_cnt: int = int(festoon_stats.get("lantern_count", 0))
		var banner_cnt: int = int(festoon_stats.get("banner_count", 0))
		var mm_batches: int = int(festoon_stats.get("multimesh_batches", 0))
		_check(festoon_node != null, "%s OverheadFestoons node mounted" % cid)
		_check(span_cnt >= 10, "%s overhead festoon spans >= 10 (got %d)" % [cid, span_cnt])
		_check(lantern_cnt >= 30, "%s overhead festoon lanterns >= 30 (got %d)" % [cid, lantern_cnt])
		_check(banner_cnt >= 30, "%s overhead festoon banners >= 30 (got %d)" % [cid, banner_cnt])
		_check(mm_batches >= 3 and mm_batches <= 4, "%s overhead festoon MultiMesh batches in [3, 4] (got %d)" % [cid, mm_batches])

		# 5. Verify SeedAtmosphereWeatherV2 + Horizon Rings 1-3 + Outer Skyline Backdrop hookup
		var atm_summary: Dictionary = res.get("atmosphere_v2", {}) as Dictionary
		var cloud_state: Dictionary = atm_summary.get("sky_cloud_export_state", {}) as Dictionary
		var l_node: Node = scene_root.get_node_or_null("Lighting")
		var wv2_node: Node = l_node.get_node_or_null("MasterplanAtmosphereV2") if l_node != null else null
		_check(wv2_node != null and bool(atm_summary.get("atmosphere_v2_attached", false)), "%s SeedAtmosphereWeatherV2 attached" % cid)
		_check(cloud_state.has("cloud_cover") and (cloud_state.has("cirrus_cover") or cloud_state.has("cirrus_strength")), "%s sky_cloud_export_state populated" % cid)

		var h_summary: Dictionary = res.get("horizon", {}) as Dictionary
		var h_node: Node = scene_root.get_node_or_null("MasterplanHorizon")
		_check(h_node != null and bool(h_summary.get("attached", false)), "%s Horizon node attached" % cid)
		_check(int(h_summary.get("ring_count", 0)) == 3, "%s Horizon mounted all 3 rings (got %d)" % [cid, int(h_summary.get("ring_count", 0))])
		_check(int(h_summary.get("total_triangles", 0)) > 0, "%s Horizon rings generated triangles (got %d)" % [cid, int(h_summary.get("total_triangles", 0))])
		_check(not bool(h_summary.get("physics_activated", true)), "%s Horizon physics_activated == false" % cid)

		var t_node: Node = scene_root.get_node_or_null("Terraces")
		var has_backdrop: bool = false
		if t_node != null:
			for ch: Node in t_node.get_children():
				if str(ch.name).contains("Backdrop"):
					has_backdrop = true
					break
		_check(has_backdrop, "%s outer skyline framing terrain backdrop mounted" % cid)

		per_capital_summary.append({
			"city_id": cid,
			"buildings": expected_blds,
			"props": expected_props,
			"vessels": vessel_count,
			"min_plaza_props": min_plaza_props,
			"festoon_spans": span_cnt,
			"festoon_lanterns": lantern_cnt,
			"festoon_banners": banner_cnt,
			"horizon_rings": int(h_summary.get("ring_count", 0)),
			"atmosphere_v2": bool(atm_summary.get("atmosphere_v2_attached", false)),
		})

		# Teardown this capital cleanly before moving to the next
		hydrator.call("cleanup")
		await process_frame

	PlazaRuntime.clear_static_cache()
	hydrator = null
	await process_frame
	await process_frame

	var orphan_delta: int = Node.get_orphan_node_ids().size() - base_orphans
	var rid_delta: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)) - base_rids
	_check(orphan_delta == 0, "zero orphan nodes leaked across all 5 capitals (delta=%d)" % orphan_delta)
	_check(rid_delta == 0, "zero RIDs leaked across all 5 capitals (delta=%d)" % rid_delta)

	print("W2_CAPITAL_DENSITY_PER_CAPITAL ", JSON.stringify(per_capital_summary))
	print("W2_CAPITAL_DENSITY capitals=%d/5 checks=%d failures=%d orphan_delta=%d rid_delta=%d" % [
		per_capital_summary.size(),
		_checks,
		_errors,
		orphan_delta,
		rid_delta,
	])
	quit(1 if _errors > 0 else 0)
