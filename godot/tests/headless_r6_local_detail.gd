extends SceneTree

const Runtime = preload("res://scripts/seed_micro_landscape_runtime.gd")
const Pool = preload("res://scripts/seed_world_asset_pool.gd")
const Hydrator = preload("res://scripts/seed_asset_hydrator.gd")
const Sites = preload("res://scripts/seed_local_detail_sites.gd")
const Stamp = preload("res://scripts/seed_local_detail_stamp.gd")
const SEED := 20261221
const FOCUS := Vector3(-324, 34, -468)
const MILESTONE := "c5_bio_rutted_cobble_verge_milestone"
var failures := 0
var checks := 0


func _initialize() -> void:
	_run.call_deferred()


func _check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		push_error(label)


func _run() -> void:
	for type in ["SeedWorldGenNode", "SeedSurfacePatchNode", "SeedWorldAssetIndex", "SeedVoxelChunkNode"]:
		_check(ClassDB.class_exists(type), "Required native class missing: " + type)
	if failures:
		quit(1)
		return
	var world: Node = ClassDB.instantiate("SeedWorldGenNode")
	var raw := FileAccess.get_file_as_string("res://data/capital_relief_v05.json")
	var plan: Dictionary = JSON.parse_string(raw)
	var cfg: Dictionary = world.call("configure_relief_v5", SEED, raw, {"worker_threads": 1, "landforms_r6": true})
	var patch: Node = ClassDB.instantiate("SeedSurfacePatchNode")
	_check(cfg.get("ok", false) and patch.call("configure", world), "Live terrain binding")
	var sites := Sites.new()
	sites.configure(plan, world, SEED, FOCUS)
	_check(sites.blocked(Vector2(-312, -496), 0.01), "Millhouse door approach was not protected")
	_check(sites.blocked(Vector2(-336, -520), 0.01), "Canal bridge was not protected")
	var micro := Runtime.new()
	root.add_child(micro)
	var hydrator := Hydrator.new()
	var receipt := micro.install_local_details_v6(plan, world, patch, hydrator, SEED, FOCUS)
	_check(receipt.get("ok", false), "Local placement failed: " + str(receipt.get("error", "")))
	if receipt.get("ok", false):
		await _verify(receipt, micro, patch)
		var epoch: int = patch.call("source_epoch")
		var replay := micro.install_local_details_v6(plan, world, patch, hydrator, SEED, FOCUS)
		_check(receipt == replay and epoch == patch.call("source_epoch"), "Non-deterministic rebind")
		_check(micro.get_child_count() == 1, "Duplicate local detail branch")
		micro.clear_world()
		_check(micro.get_child_count() == 0 and patch.call("source_epoch") > epoch, "Stale stamp clearings or patches")
	micro.free()
	patch.free()
	world.free()
	print("R6 local detail checks=", checks, " failures=", failures, " counts=", receipt.get("counts", {}))
	quit(1 if failures else 0)


func _verify(receipt: Dictionary, micro: Node, patch: Node) -> void:
	var pool := Pool.shared()
	var prototypes := JSON.parse_string(FileAccess.get_file_as_string(Pool.SOURCE_PATH)).entries as Array
	for row: Dictionary in prototypes:
		if row.get("scaleSemantic") == "landform_prototype":
			_check(not micro.get_node("LocalDetailsV6")._available(row), "Static prototype admitted")
			break
	var stamps := Stamp.entries()
	var seen := {}
	var points := PackedVector3Array()
	for item: Dictionary in receipt.placements:
		var id: String = item.asset_id
		var row := pool.get_entry(id)
		_check(pool.is_reviewed(id) and not row.previewOnlyMesh and row.get("scaleSemantic") != "landform_prototype"
			and row.world.integration.mode == item.mode, "Ineligible route " + id)
		var host := micro.get_node("LocalDetailsV6/" + item.slot_id) as Node3D
		_check(host.get_meta("asset_id") == id and host.global_position == item.position, "Incorrect instance " + id)
		_check(host.find_children("*", "MeshInstance3D", true, false).size() > 0, "Missing geometry " + id)
		points.append(item.position)
		print(item.slot_id, " ", id, " ", item.position)
		if item.mode != "terrain_stamp":
			var visual := host.get_child(0)
			_check(visual.get_meta("entry_id") == id and not visual.has_meta("fallback_resolved")
				and visual.get_meta("hydrated_from") != "fallback", "Fallback mesh " + id)
			_check(item.climate.weight > 0.0 and item.position.y <= item.support_y_m + 0.01, "Floating detail " + id)
			continue
		var stamp: Dictionary = stamps[id]
		seen[id] = true
		var authored := Vector3(stamp.axisXZ[0], 0, stamp.axisXZ[1])
		var along := host.basis * authored
		_check(Vector2(along.x, along.z).is_equal_approx(item.tangent_xz), "Wrong road axis " + id)
		_check(is_equal_approx(host.position.y + stamp.referenceYM, item.support_y_m), "Wrong stamp datum " + id)
		for layer in ["bearing", "subject"]:
			var part := host.get_node("SurveyedGeometry/Chunk_" + layer)
			_check(part.get_node("ChunkCollider").get_child_count() > 0, "Missing collision " + id)
			_check(part.get_node("ChunkMesh").mesh.get_surface_count() > 0, "Empty stamped mesh " + id)
		for port: Dictionary in stamp.atomicSpec.ports:
			var socket := host.get_node(port.socket) as Marker3D
			var at := Vector3(port.at[0], port.at[1], port.at[2])
			_check(socket.get_meta("port").id == port.id and socket.global_position.is_equal_approx(host.to_global(at)),
				"Socket transform mismatch " + port.id)
		if id == MILESTONE:
			await _check_patch(patch, item.position)
	_check(seen.size() == stamps.size() and seen.has(MILESTONE), "Not all surveyed stamps placed")
	_check(receipt.counts.embedded_landmark >= 1 and receipt.counts.ecology_cluster >= 2, "Missing embedded landmark or grove")
	points.append(Vector3.ZERO)
	var filtered: Dictionary = micro._filter_habitat_packet_against_dioramas({"positions": points})
	_check(filtered.positions == PackedVector3Array([Vector3.ZERO]), "Grass leaked into an occupied footprint")


func _check_patch(patch: Node, p: Vector3) -> void:
	var tile := Vector2i((Vector2(p.x, p.z) / 8.0).floor())
	_check(patch.call("request_tile", tile, 2, 9000, 32, 16, false), "Patch queue rejected valid tile")
	var until := Time.get_ticks_msec() + 8000
	while Time.get_ticks_msec() < until:
		var frame: Dictionary = patch.call("poll_tile")
		if not frame.is_empty():
			_check(frame.get("ok", false) and frame.get("stamp_error", "") == "" and frame.get("stamp_cells", 0) > 0,
				"Native patch missing stamp: " + str(frame.get("stamp_error", frame.get("error", ""))))
			print("Milestone patch cells=", frame.get("stamp_cells", 0))
			return
		await create_timer(0.01).timeout
	_check(false, "Native stamp tile timed out")
