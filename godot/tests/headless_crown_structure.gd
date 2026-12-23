extends SceneTree

## Narrow regression for the as-built belfry load paths. No camera or raster
## thresholds here. The full-scene visual acceptance suite owns those checks.
var failures: Array[String] = []


func _initialize() -> void:
	var plan: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(SeedCityCompositionRuntime.CITADEL_V6_PATH))
	var site: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(SeedCityCompositionRuntime.COMPOSITION_V6_PATH))
	_check(site["citadelClusters"][0] == plan["cluster"], "citadel and composition plans disagree")
	var index := SeedCityCompositionRuntime._index_citadel_structural_support(plan["structuralSupport"])
	var structures: Dictionary = index["structures_by_id"]
	var mounted := {}
	for entry: Dictionary in plan["cluster"]["secondaryTowers"] + plan["cluster"]["wings"] + plan["pitchedRoofClusters"]:
		mounted[entry["id"]] = true
	var group := Node3D.new()
	var rows := SeedCityCompositionRuntime._mount_belfry_stages(group, index, mounted)
	var geometry := {}
	for mi: MeshInstance3D in group.get_children():
		var sid: String = mi.get_meta("structure_id")
		var bounds: AABB = mi.transform * mi.mesh.get_aabb()
		var gallery := sid.begins_with("gallery_")
		var stage: Dictionary = structures[sid.trim_prefix("gallery_")]
		_check(not geometry.has(sid), sid + " has duplicate geometry")
		geometry[sid] = bounds
		var deck_y: float = float(stage["baseYM"] if gallery else stage["topYM"])
		_check(is_equal_approx(bounds.end.y, deck_y), sid + " top has no bearing")
		_check(bounds.position.y <= float(stage["baseYM"]), sid + " begins above its socket")
		_check(int(mi.get_meta("keystone_count")) >= 4, sid + " has no arched bays")
		_check(mi.transform.basis.is_equal_approx(Basis.IDENTITY), sid + " distorted masonry")
	_check(rows.size() == geometry.size(), "unmounted support")
	for stage: Dictionary in structures.values():
		if stage["role"] == "pitched_roof_cluster":
			_check(geometry.has("gallery_" + str(stage["id"])), str(stage["id"]) + " roof is unsupported")
		if stage["role"] in ["tower_shaft", "tower_plinth", "spire_crown"] and not mounted.has(stage["id"]):
			_check(geometry.has(stage["id"]), str(stage["id"]) + " missing")
	var runtime := SeedCityCompositionRuntime.new()
	var spire_bounds := AABB()
	var prefab := load("res://assets/catalog/mc17_twin_belfry_observatory_spire.glb") as PackedScene
	var spire := prefab.instantiate() as Node3D
	for mi: MeshInstance3D in spire.find_children("*", "MeshInstance3D", true, false):
		var local_xf := mi.transform
		var ancestor := mi.get_parent() as Node3D
		while ancestor != null and ancestor != spire:
			local_xf = ancestor.transform * local_xf
			ancestor = ancestor.get_parent() as Node3D
		spire_bounds = spire_bounds.merge(local_xf * mi.mesh.get_aabb())
	for tower: Dictionary in plan["cluster"]["secondaryTowers"]:
		if tower["assetId"] != "mc17_twin_belfry_observatory_spire":
			continue
		var sid: String = tower["id"]
		var links: Array = index["links_by_child"][sid]
		var placement := runtime._resolve_citadel_uniform_segments(sid, tower["assetId"], tower["role"],
			SeedPlinthBuilder.parse_xyz_point(tower["positionXYZ"], false), 0.0, Vector3.ZERO, structures[sid], links)
		var xf: Transform3D = placement["transforms"][0]
		var built: AABB = xf * spire_bounds
		var base: AABB = geometry[links[0]["parentId"]]
		_check(is_equal_approx(built.position.y, base.end.y), sid + " floating above masonry")
		_check(is_equal_approx(built.end.y, structures[sid]["topYM"]), sid + " GLB peak drift")
		_check(base.grow(0.001).has_point(xf.origin), sid + " unseated")
		_check(is_equal_approx(xf.basis.x.length(), xf.basis.y.length())
			and is_equal_approx(xf.basis.x.length(), xf.basis.z.length()), sid + " nonuniform")
	spire.free()
	runtime.free()
	group.free()
	var empty := Node3D.new()
	_check(SeedCityCompositionRuntime._mount_belfry_stages(empty, index, {}).is_empty(), "unrequested towers")
	var west := {"wing_west_minster": true}
	var shelf := SeedMountainCity.create_surface_fixture({"base_y": 136.0, "regions": [
		{"min_x": 80.0, "max_x": 112.0, "min_z": -1120.0, "max_z": -1070.0, "y_m": 102.0},
	]})
	var feet := SeedCityCompositionRuntime._mount_court_footings(empty, index, west, shelf)
	_check(feet.size() == 1 and empty.get_child_count() == 1, "western shelf undercroft missing")
	if empty.get_child_count() == 1:
		var arch := empty.get_child(0) as MeshInstance3D
		var box: AABB = arch.transform * arch.mesh.get_aabb()
		_check(is_equal_approx(box.position.y, 102.0) and is_equal_approx(box.end.y, 136.0), "west footing floats")
		_check(arch.find_children("*", "CollisionShape3D", true, false).size() == 1, "undercroft has no collision")
	empty.free()
	if failures.is_empty():
		print("PASS headless_crown_structure masonry_stages=%d" % rows.size())
	for reason: String in failures:
		push_error(reason)
	quit(0 if failures.is_empty() else 1)


func _check(ok: bool, reason: String) -> void:
	if not ok:
		failures.append(reason)
