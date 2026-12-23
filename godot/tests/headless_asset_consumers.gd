extends "res://tests/headless_asset_dropin.gd"

## Exercise production selectors independently from archive/GLB admission.
## This script deliberately does not issue an admission receipt.
func _run() -> void:
	if DisplayServer.get_name().to_lower() != "headless":
		_fail("Headless only")
		return
	var data_path := ProjectSettings.globalize_path("res://../data/characters/")
	var races: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(data_path + "race_appearance_profiles.json"))
	var slots: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(data_path + "slot_mapping.json"))
	var hair: Array = slots.hairVsHeadwearPolicy.misfiledWave8bHairIds
	var found := 0
	for id: String in races.raceOrder + hair:
		var result := _identity_probe(id, id in hair, {})
		if not result.ok or _identity_probe(id, id in hair, {"seed": result.context.seed}) != result:
			_fail("NPC identity select or replay failed for " + id)
			return
		found += 1
	if found != 33 or _identity_probe("not_a_race", false, {}).ok or _identity_probe("not_hair", true, {"seed": 1}).ok:
		_fail("Unexpected identity count or fallback admitted")
		return
	var request := {
		"world_seed": 20261222, "site_revision": 7, "building_id": "bldg_tavern_inn",
		"building_stratum": "Enterable", "archetype_hint": "tavern_inn", "prefer_baked": true,
		"room": {"room_id": "room_tavern_inn", "floor_id": 0, "kind": "tavern_inn", "work_surfaces": [],
			"vertices": [{"x": -5.5, "z": -4.5}, {"x": 5.5, "z": -4.5}, {"x": 5.5, "z": 4.5}, {"x": -5.5, "z": 4.5}]},
		"floor_slab": {"floor_id": 0, "elevation_m": 0.25, "ceiling_m": 3.3, "thickness_m": 0.2},
		"openings": [{"id": "door_south", "kind": "Door", "floor_id": 0, "room_a": "room_tavern_inn",
			"room_b": null, "is_entrance": true, "center": {"x": 0.0, "z": 4.5}, "width_m": 1.25, "height_m": 2.2,
			"clear_samples": 4, "total_samples": 4, "infill": null, "has_glass_pane": false, "swing_inward": true}],
		"stairs": [], "obstacles": [], "all_rooms": [],
	}
	var hydrator := SeedAssetHydrator.new()
	var dresser := SeedPropDresser.new()
	root.add_child(dresser)
	dresser.configure(hydrator)
	var solved := dresser.hydrate_standalone_room(request, false)
	dresser.free()
	if not solved.get("ok", false) or solved.placements.is_empty():
		_fail("No deterministic room candidate")
		return
	var target := str(solved.placements.front().entry_id)
	var mounted := _observe_dressing(target, request, hydrator)
	var missing := _observe_dressing("not_an_asset", request, hydrator)
	hydrator.clear_cache()
	if not mounted.ok or missing.ok or mounted.layoutDigest != solved.layout_digest_sha256:
		_fail("Room placement mismatch " + str(mounted))
		return
	print("PASS asset consumers identities=", found, " mounted=", JSON.stringify(mounted))
	quit(0)
