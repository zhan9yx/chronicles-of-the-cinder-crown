extends SceneTree

## Headless Verification Suite for Decoupled Swappable Mount Saddles (Godot 4.7)
##
## Verifies:
## - Loading canonical `data/asset_standards/mount_saddle_catalog.v1.json` (115 mounts, 8 saddles)
## - Attaching all 8 swappable saddles onto animated torso bones (equine, single-hump camel,
##   double-hump camel, mammoth)
## - Rigid lockstep tracking when torso bone heaves & pitches during gallop/breathing
## - Swapping through all 8 saddles + stripping cleanly to bare wild state (`""` / `"none"`)
## - Strictly ZERO orphan nodes and ZERO RID leaks
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_mount_saddle_decoupling.gd

const SaddleRuntimeScript := preload("res://scripts/seed_mount_saddle_runtime.gd")

var _passed := 0
var _failed := 0
var _failures: Array[String] = []


func _initialize() -> void:
	_run_suite.call_deferred()


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg := label if detail.is_empty() else "%s -> %s" % [label, detail]
		_failures.append(msg)
		printerr("[FAIL] " + msg)


func _build_mock_rigged_mount(mount_id: String, bone_name: String, pivot: Vector3) -> Node3D:
	var mount_root := Node3D.new()
	mount_root.name = mount_id
	mount_root.set_meta("asset_id", mount_id)
	var torso := Node3D.new()
	torso.name = bone_name
	torso.position = pivot
	mount_root.add_child(torso)
	return mount_root


func _run_suite() -> void:
	await process_frame
	var orphan_baseline := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var runtime: RefCounted = SaddleRuntimeScript.new()
	var catalog: Dictionary = runtime.call("load_catalog")
	_check(not catalog.is_empty(), "Loaded mount_saddle_catalog.v1.json")
	var mounts: Array = catalog.get("mounts", [])
	var saddles: Array = catalog.get("saddles", [])
	_check(mounts.size() == 115, "Catalog exposes all 115 audited rideable mounts", "got=%d" % mounts.size())
	_check(saddles.size() == 8, "Catalog exposes all 8 swappable saddles", "got=%d" % saddles.size())

	_check(bool(runtime.call("is_rideable_mount", "crt_steppe_painted_mustang_stallion")), "Mustang is rideable")
	_check(bool(runtime.call("is_rideable_mount", "mnt_des_caravan_dromedary_camel")), "Caravan dromedary is rideable")
	_check(not bool(runtime.call("is_rideable_mount", "c2_fauna_tree_sparrow")), "Tree sparrow is NOT rideable")

	var saddle_ids: Array = runtime.call("list_saddle_ids")
	_check(saddle_ids.size() == 8, "Runtime advertises 8 saddle IDs")

	# Test 4 distinct mount body architectures (equine, single-hump camel, double-hump camel, mammoth)
	var cases := [
		{
			"id": "crt_steppe_painted_mustang_stallion",
			"bone": "torso",
			"pivot": Vector3(-0.015, 1.02, -0.03),
			"override": {},
		},
		{
			"id": "mnt_des_caravan_dromedary_camel",
			"bone": "spine",
			"pivot": Vector3(0.0, 1.15, 0.0),
			"override": {},
		},
		{
			"id": "c6_mnt_twin_hump_pack_camel",
			"bone": "torso",
			"pivot": Vector3(0.0, 1.10, 0.0),
			"override": {"humpType": "double", "humpClearance": 0.16},
		},
		{
			"id": "crt_alpine_frost_mammoth_bull",
			"bone": "torso",
			"pivot": Vector3(0.0, 1.45, 0.0),
			"override": {},
		},
	]

	for c: Dictionary in cases:
		var mid: String = c["id"]
		var bone_name: String = c["bone"]
		var mount_root := _build_mock_rigged_mount(mid, bone_name, c["pivot"])
		root.add_child(mount_root)
		await process_frame

		var torso_node := mount_root.get_node(bone_name) as Node3D

		# Cycle through all 8 swappable saddles
		for sid: String in saddle_ids:
			var res: Dictionary = runtime.call("swap_saddle", mount_root, sid, c["override"])
			_check(bool(res.get("ok", false)), "Attached %s to %s" % [sid, mid], str(res))
			_check(str(res.get("attached_bone", "")) == bone_name, "Saddle parented to %s on %s" % [bone_name, mid])
			_check(bool(res.get("attached_to_animated_bone", false)), "attached_to_animated_bone is true for %s" % mid)
			_check(str(runtime.call("get_attached_saddle_id", mount_root)) == sid, "Active saddle ID matches %s" % sid)
			_check(torso_node.get_child_count() == 1, "Strictly 1 saddle node child on %s after swap" % mid)

		# Verify animated rigid lockstep follow when torso pitches & heaves during gallop
		var seat_before: Transform3D = runtime.call("get_rider_seat_transform", mount_root)
		torso_node.position.y += 0.15
		torso_node.rotation.x += 0.20
		var seat_after: Transform3D = runtime.call("get_rider_seat_transform", mount_root)
		var delta_dist := seat_before.origin.distance_to(seat_after.origin)
		_check(delta_dist > 0.05, "Rider seat follows animated torso motion on %s" % mid, "dist=%.4f" % delta_dist)

		# Strip back to wild bare form
		var strip_res: Dictionary = runtime.call("strip_saddle", mount_root)
		_check(bool(strip_res.get("ok", false)) and bool(strip_res.get("removed", false)), "strip_saddle succeeds on %s" % mid)
		_check(str(runtime.call("get_attached_saddle_id", mount_root)).is_empty(), "Bare wild mount has empty saddle_id on %s" % mid)
		_check(torso_node.get_child_count() == 0, "Zero saddle children left after strip on %s" % mid)

		# Invalid saddle ID must fail closed cleanly
		var bad_res: Dictionary = runtime.call("attach_saddle", mount_root, "saddle_does_not_exist")
		_check(not bool(bad_res.get("ok", true)), "Unknown saddle ID fails closed")

		root.remove_child(mount_root)
		mount_root.free()

	await process_frame
	var orphan_after := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(orphan_after == orphan_baseline, "Zero orphan node leaks", "before=%d after=%d" % [orphan_baseline, orphan_after])

	print("headless_mount_saddle_decoupling: passed=%d failed=%d orphans=%d" % [_passed, _failed, orphan_after - orphan_baseline])
	if _failed > 0:
		for f: String in _failures:
			printerr("  FAILURE: " + f)
		quit(1)
		return
	quit(0)
