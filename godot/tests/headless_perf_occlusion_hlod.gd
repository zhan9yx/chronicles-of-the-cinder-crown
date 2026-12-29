extends SceneTree

## WP-PERF-4 Headless Verification Suite (`godot --headless`).
##
## Verifies:
## 1. SeedNativeVisibility batched inset (>= 0.35 m) ArrayOccluder3D cores for
##    solid closed buildings across capitals (individual + UrbanBlocks MultiMesh)
##    and regional towns, while skipping open arcades, gates, bridges, enterable
##    open-portal shells, skyline-protected spires, and low buildings (< 4.0 m).
## 2. SeedMountainCity + SeedWorldStream async WorkerThreadPool HLOD voxel
##    decimation off the main thread (original mesh stays visible until ready,
##    main-thread ArrayMesh upload with freed-node guard, clean drain on teardown).
## 3. SeedWorldStream distant terrain shadow cutoff beyond district_shadow_distance_m
##    while keeping distant terrain visible to 2800 m.
## 4. SeedGroundContacts <= 128 active GroundSeam Decal budget prioritizing nearest
##    seams, crisp per-tier distance fade cutoffs (45 m Low/Medium, 75 m High),
##    and clean collinear adjacent short-segment merging.
## 5. Strict orphan_delta == 0 and root_delta == 0 after full teardown.

const Visibility := preload("res://scripts/seed_native_visibility.gd")
const GroundContacts := preload("res://scripts/seed_ground_contacts.gd")

var _checks: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("FAIL [headless_perf_occlusion_hlod]: ", msg)


static func _make_box_array_mesh(size: Vector3, subdiv: int = 0, center_offset: Vector3 = Vector3.ZERO) -> ArrayMesh:
	var bm := BoxMesh.new()
	bm.size = size
	bm.subdivide_width = subdiv
	bm.subdivide_height = subdiv
	bm.subdivide_depth = subdiv
	var arrs: Array = bm.get_mesh_arrays()
	if center_offset != Vector3.ZERO:
		var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
		for i: int in range(verts.size()):
			verts[i] += center_offset
		arrs[Mesh.ARRAY_VERTEX] = verts
	var norms: PackedVector3Array = arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array
	var cols := PackedColorArray()
	cols.resize(norms.size())
	for i: int in range(norms.size()):
		cols[i] = Color(0.75, 0.28, 0.22, 1.0) if norms[i].y > 0.7 else Color(0.68, 0.65, 0.58, 1.0)
	arrs[Mesh.ARRAY_COLOR] = cols
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrs)
	return am


static func _crosses_any_occluder(root_node: Node, a: Vector3, b: Vector3) -> bool:
	for inst_n: Node in root_node.find_children("*", "OccluderInstance3D", true, false):
		var inst: OccluderInstance3D = inst_n as OccluderInstance3D
		if inst == null or not inst.is_visible_in_tree() or inst.occluder == null:
			continue
		var verts: PackedVector3Array = inst.global_transform * inst.occluder.get_vertices()
		var idxs: PackedInt32Array = inst.occluder.get_indices()
		for i: int in range(0, idxs.size(), 3):
			if Geometry3D.segment_intersects_triangle(
				a, b, verts[idxs[i]], verts[idxs[i + 1]], verts[idxs[i + 2]]
			) != null:
				return true
	return false


func _make_building_node(
	bname: String,
	pos: Vector3,
	mesh: Mesh,
	meta: Dictionary = {},
	rot_y: float = 0.0,
	scale_v: Vector3 = Vector3.ONE
) -> Node3D:
	var n := Node3D.new()
	n.name = bname
	n.position = pos
	n.rotation.y = rot_y
	n.scale = scale_v
	for k: Variant in meta.keys():
		n.set_meta(str(k), meta[k])
	var mi := MeshInstance3D.new()
	mi.name = "BodyMesh"
	mi.mesh = mesh
	n.add_child(mi)
	return n


func _run() -> void:
	_check(
		DisplayServer.get_name().to_lower() == "headless",
		"Must run strictly headless (got %s)" % DisplayServer.get_name()
	)
	await process_frame

	var orphan_baseline: int = Node.get_orphan_node_ids().size()
	var root_children_baseline: int = root.get_child_count()

	await _test_building_and_town_occlusion_cores()
	await _test_async_worker_hlod_decimation()
	_test_terrain_shadow_distance_cutoff()
	_test_ground_seam_decal_budget_and_merging()

	GroundContacts.clear_static_cache()
	SeedMountainCity.clear_v6_asset_cache()
	await process_frame

	var orphan_delta: int = Node.get_orphan_node_ids().size() - orphan_baseline
	var root_delta: int = root.get_child_count() - root_children_baseline
	_check(orphan_delta == 0, "Zero orphan node leaks after full teardown (delta=%d)" % orphan_delta)
	_check(root_delta == 0, "Zero SceneTree root child leaks after teardown (delta=%d)" % root_delta)

	if _failures.is_empty():
		print("PASS headless_perf_occlusion_hlod checks=%d orphan_delta=%d" % [_checks, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_perf_occlusion_hlod checks=%d failures=%d orphan_delta=%d" % [_checks, _failures.size(), orphan_delta])
		quit(1)


# ------------------------------------------------------------------------------
# 1. Batched Inset Building & Regional Town Occlusion Cores
# ------------------------------------------------------------------------------

func _test_building_and_town_occlusion_cores() -> void:
	var orig_occ: bool = root.use_occlusion_culling
	root.use_occlusion_culling = false

	var world := Node3D.new()
	world.name = "PerfOcclusionWorld"
	root.add_child(world)

	var camera := Camera3D.new()
	camera.position = Vector3(0.0, 6.0, -40.0)
	root.add_child(camera)
	camera.current = true

	var player := CharacterBody3D.new()
	var pcol := CollisionShape3D.new()
	pcol.shape = SphereShape3D.new()
	player.add_child(pcol)
	root.add_child(player)

	# Capital DistrictBuildingsV1: 3 qualifying solid buildings + 5 skipped open/short structures
	var dist_root := Node3D.new()
	dist_root.name = "DistrictBuildingsV1"
	world.add_child(dist_root)

	# Solid Building A: flat box 10x8x8 centered at (0, 4, 0)
	var solid_mesh := _make_box_array_mesh(Vector3(10.0, 8.0, 8.0), 0, Vector3(0.0, 4.0, 0.0))
	var b_solid_a := _make_building_node("MarketShopA", Vector3(0.0, 0.0, 0.0), solid_mesh, {
		"entry_id": "bld_market_stone_shophouse",
		"interior_tier": "tier2_instanced_cell",
		"district_zone": "Zone B",
	})
	dist_root.add_child(b_solid_a)

	# Solid Building B: rotated & scaled (0.8x) 10x8x8 at (25, 0, 0) -> world 8x6.4x6.4, must still inset >= 0.35m!
	var b_solid_b := _make_building_node("GuildHallB", Vector3(25.0, 0.0, 0.0), solid_mesh, {
		"entry_id": "bld_guild_masonry_hall",
		"interior_tier": "tier2_instanced_cell",
		"district_zone": "Zone B",
	}, 0.52, Vector3(0.8, 0.8, 0.8))
	dist_root.add_child(b_solid_b)

	# Solid Building C: pitched-roof building (total height 12m, walls up to eave ~7.8m, sloped roof above)
	var pitched_mesh: ArrayMesh = SeedMountainCity._build_v6_pitched_building_mesh(
		Vector3(8.0, 12.0, 10.0),
		"terracotta",
		"limestone",
		101
	)
	var b_pitched := _make_building_node("TerraceHouseC", Vector3(-25.0, 0.0, 0.0), pitched_mesh, {
		"entry_id": "bld_terraced_townhouse",
		"interior_tier": "tier2_instanced_cell",
		"district_zone": "Zone B",
	})
	dist_root.add_child(b_pitched)

	# Excluded 1: Open vaulted arcade
	dist_root.add_child(_make_building_node("VaultedArcadeMarket", Vector3(50.0, 0.0, 0.0), solid_mesh, {
		"entry_id": "bld_covered_arcade_market",
		"is_vaulted_arcade": true,
		"district_zone": "Zone B",
	}))
	# Excluded 2: Gatehouse arch
	dist_root.add_child(_make_building_node("NorthGatehouse", Vector3(75.0, 0.0, 0.0), solid_mesh, {
		"entry_id": "ironthorn_pass_gatehouse_arch",
		"interior_tier": "tier1_seamless",
		"district_zone": "Zone B",
	}))
	# Excluded 3: Bridge
	dist_root.add_child(_make_building_node("StoneCanalBridge", Vector3(100.0, 0.0, 0.0), solid_mesh, {
		"entry_id": "brg_arched_stone_bridge",
		"district_zone": "Zone B",
	}))
	# Excluded 4: Enterable open-portal shell
	dist_root.add_child(_make_building_node("GrandCivicHall", Vector3(125.0, 0.0, 0.0), solid_mesh, {
		"entry_id": "bld_civic_assembly_hall",
		"interior_tier": "tier3_modular_landmark",
		"open_portal_shell": true,
		"district_zone": "Zone B",
	}))
	# Excluded 5: Short building / shed (< 4.0 m)
	var short_mesh := _make_box_array_mesh(Vector3(8.0, 3.2, 6.0), 0, Vector3(0.0, 1.6, 0.0))
	dist_root.add_child(_make_building_node("LowStorageShed", Vector3(150.0, 0.0, 0.0), short_mesh, {
		"entry_id": "bld_stone_house_small",
		"interior_tier": "tier2_instanced_cell",
		"district_zone": "Zone B",
	}))

	# Excluded 6: Skyline-protected HeroLandmark (L18)
	var hero_root := Node3D.new()
	hero_root.name = "HeroLandmarks"
	world.add_child(hero_root)
	var l18_mesh := _make_box_array_mesh(Vector3(20.0, 44.0, 20.0), 0, Vector3(0.0, 22.0, 0.0))
	hero_root.add_child(_make_building_node("L18_l18_twin_bell_observatory_spires", Vector3(192.0, 136.0, -1144.0), l18_mesh, {
		"entry_id": "l18_twin_bell_observatory_spires",
		"landmark_id": "L18",
		"interior_tier": "tier2_instanced_cell",
	}))

	# Capital UrbanBlocks MultiMeshInstance3D: 4 solid buildings batched into 1 district occluder
	var urban_blocks := Node3D.new()
	urban_blocks.name = "UrbanBlocks"
	world.add_child(urban_blocks)
	var blk := Node3D.new()
	blk.name = "Block_market_01"
	blk.set_meta("district_id", "Zone B")
	urban_blocks.add_child(blk)
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = solid_mesh
	mm.instance_count = 4
	for ii: int in range(4):
		mm.set_instance_transform(ii, Transform3D(Basis.IDENTITY, Vector3(float(ii) * 18.0, 0.0, 40.0)))
	var mmi := MultiMeshInstance3D.new()
	mmi.name = "HLOD_bld_rowhouse_P0"
	mmi.multimesh = mm
	mmi.set_meta("relief_category", "building")
	mmi.set_meta("entry_id", "bld_stone_rowhouse")
	mmi.set_meta("district_id", "Zone B")
	mmi.set_meta("hlod_part_index", 0)
	mmi.set_meta("hlod_is_minor_subpart", false)
	blk.add_child(mmi)

	# Regional Town: 3 solid buildings + 1 town gate -> 1 batched town OccluderInstance3D
	var town := Node3D.new()
	town.name = "town_caravan_crossing"
	town.set_meta("regional_kind", "town")
	town.position = Vector3(0.0, 0.0, 140.0)
	world.add_child(town)
	for ti: int in range(3):
		town.add_child(_make_building_node("housing_%d" % ti, Vector3(float(ti) * 16.0, 0.0, 0.0), solid_mesh, {
			"regional_building": true,
			"regional_role": "housing",
			"entry_id": "bld_timber_cottage",
			"interior_tier": "tier2_instanced_cell",
		}))
	town.add_child(_make_building_node("CulturalTownGate_0", Vector3(-20.0, 0.0, 0.0), solid_mesh, {
		"regional_building": true,
		"regional_role": "town_gate",
		"entry_id": "town_entrance_caravan",
	}))

	var vis := Visibility.new()
	root.add_child(vis)
	var summary: Dictionary = vis.bind(world, player)
	await process_frame

	_check(bool(summary.get("occlusion_enabled", false)), "SeedNativeVisibility enables viewport occlusion culling")
	_check(
		int(summary.get("building_cores", 0)) == 10,
		"Expected 10 qualifying solid building cores (3 capital + 4 UrbanBlocks + 3 town), got %d" % int(summary.get("building_cores", 0))
	)
	_check(
		int(summary.get("building_occluders", 99)) == 3,
		"Buildings merge into 3 batched district/town OccluderInstance3D nodes (got %d)" % int(summary.get("building_occluders", 99))
	)
	_check(
		int(summary.get("building_skipped", 0)) >= 7,
		"Excluded open arcades, gates, bridges, portals, short sheds, and L18 (skipped=%d)" % int(summary.get("building_skipped", 0))
	)

	# Solid Building A: center ray hits, rays within 0.30m of outer shell miss (strict >= 0.35m inset!)
	_check(_crosses_any_occluder(world, Vector3(0.0, 4.0, -10.0), Vector3(0.0, 4.0, 10.0)), "Solid Building A center occludes")
	_check(not _crosses_any_occluder(world, Vector3(4.70, 4.0, -10.0), Vector3(4.70, 4.0, 10.0)), "Solid Building A +X wall inset >= 0.35m (0.30m skim misses)")
	_check(not _crosses_any_occluder(world, Vector3(-4.70, 4.0, -10.0), Vector3(-4.70, 4.0, 10.0)), "Solid Building A -X wall inset >= 0.35m")
	_check(not _crosses_any_occluder(world, Vector3(-10.0, 4.0, 3.70), Vector3(10.0, 4.0, 3.70)), "Solid Building A +Z wall inset >= 0.35m")
	_check(not _crosses_any_occluder(world, Vector3(0.0, 7.70, -10.0), Vector3(0.0, 7.70, 10.0)), "Solid Building A top inset >= 0.35m")
	_check(not _crosses_any_occluder(world, Vector3(0.0, 0.30, -10.0), Vector3(0.0, 0.30, 10.0)), "Solid Building A bottom inset >= 0.35m")

	# Scaled & rotated Building B (0.8x -> world half-width 4.0m): center hits, 0.30m skim along local X misses
	var b_center: Vector3 = b_solid_b.to_global(Vector3(0.0, 4.0, 0.0))
	var b_local_x: Vector3 = b_solid_b.global_transform.basis.x.normalized()
	var b_local_z: Vector3 = b_solid_b.global_transform.basis.z.normalized()
	_check(_crosses_any_occluder(world, b_center - b_local_z * 10.0, b_center + b_local_z * 10.0), "Scaled rotated Building B core occludes")
	var b_skim: Vector3 = b_center + b_local_x * (4.0 - 0.30)
	_check(not _crosses_any_occluder(world, b_skim - b_local_z * 10.0, b_skim + b_local_z * 10.0), "Scaled rotated Building B preserves >= 0.35m world-space inset")

	# Pitched Building C: lower masonry wall core occludes, upper gable corner airspace does NOT occlude
	_check(_crosses_any_occluder(world, Vector3(-25.0, 3.0, -12.0), Vector3(-25.0, 3.0, 12.0)), "Pitched Building C lower wall core occludes")
	_check(not _crosses_any_occluder(world, Vector3(-21.6, 10.8, -12.0), Vector3(-21.6, 10.8, 12.0)), "Pitched Building C upper sloped-roof airspace never falsely occludes")

	# Regional town solid buildings occlude; town gate remains open
	_check(_crosses_any_occluder(world, Vector3(0.0, 4.0, 130.0), Vector3(0.0, 4.0, 150.0)), "Regional town solid building occludes")
	_check(not _crosses_any_occluder(world, Vector3(-20.0, 4.0, 130.0), Vector3(-20.0, 4.0, 150.0)), "Regional town gate never occludes")

	# All excluded capital structures remain 100% open (arcade, gate, bridge, portal shell, shed, L18)
	for ex_pair: Array in [
		["open arcade", Vector3(50.0, 4.0, 0.0)],
		["gatehouse", Vector3(75.0, 4.0, 0.0)],
		["bridge", Vector3(100.0, 4.0, 0.0)],
		["enterable open-portal shell", Vector3(125.0, 4.0, 0.0)],
		["low building < 4.0m", Vector3(150.0, 1.6, 0.0)],
		["L18 skyline landmark", Vector3(192.0, 158.0, -1144.0)],
	]:
		var lbl: String = str(ex_pair[0])
		var pt: Vector3 = ex_pair[1] as Vector3
		_check(
			not _crosses_any_occluder(world, pt + Vector3(0.0, 0.0, -25.0), pt + Vector3(0.0, 0.0, 25.0)),
			"Excluded %s has zero occluder geometry" % lbl
		)

	# Verify clean teardown
	vis.clear()
	_check(world.find_children("*", "OccluderInstance3D", true, false).is_empty(), "SeedNativeVisibility.clear() frees all building OccluderInstance3D nodes")
	_check(not root.use_occlusion_culling, "SeedNativeVisibility.clear() restores viewport occlusion flag")
	root.use_occlusion_culling = orig_occ

	vis.free()
	player.free()
	camera.free()
	world.free()


# ------------------------------------------------------------------------------
# 2. Async WorkerThreadPool HLOD Decimation + Freed-Node Guard + Clean Drain
# ------------------------------------------------------------------------------

func _test_async_worker_hlod_decimation() -> void:
	SeedMountainCity.clear_v6_asset_cache()

	# High-poly (> 20,000 tris) meshes: 6 faces * 2 tris * (44+1)^2 = 24,300 tris!
	var mesh_a: ArrayMesh = _make_box_array_mesh(Vector3(12.0, 10.0, 12.0), 44, Vector3(0.0, 5.0, 0.0))
	var mesh_b: ArrayMesh = _make_box_array_mesh(Vector3(10.0, 12.0, 10.0), 44, Vector3(0.0, 6.0, 0.0))
	var mesh_c: ArrayMesh = _make_box_array_mesh(Vector3(14.0, 8.0, 10.0), 44, Vector3(0.0, 4.0, 0.0))
	var src_tris_a: int = SeedMountainCity._estimate_mesh_triangles(mesh_a)
	_check(src_tris_a > 18000, "Test mesh A exceeds 18K tris (got %d)" % src_tris_a)

	var stream := SeedWorldStream.new()
	root.add_child(stream)
	stream._buildings_root = Node3D.new()
	stream._buildings_root.name = "DistrictBuildingsV1"
	stream.add_child(stream._buildings_root)

	var mi_a := MeshInstance3D.new()
	mi_a.name = "HighPolyBuildingA"
	mi_a.mesh = mesh_a
	mi_a.position = Vector3(0.0, 0.0, 0.0)
	stream._buildings_root.add_child(mi_a)

	var mi_b := MeshInstance3D.new()
	mi_b.name = "FreedWhileDecimatingB"
	mi_b.mesh = mesh_b
	mi_b.position = Vector3(20.0, 0.0, 0.0)
	stream._buildings_root.add_child(mi_b)

	stream._build_world_stream_shadow_lod_index()

	# Jump camera to far LOD2 band (> 220m on High): dispatches WorkerThreadPool jobs without blocking!
	var far_cam := Vector3(0.0, 10.0, -420.0)
	var t0_us: int = Time.get_ticks_usec()
	stream.update_streaming(far_cam, "High", 0.016)
	var dispatch_ms: float = float(Time.get_ticks_usec() - t0_us) / 1000.0

	var metrics_dispatch: Dictionary = stream.get_hlod_async_metrics()
	_check(int(metrics_dispatch.get("dispatched", 0)) >= 2, "Async HLOD dispatched WorkerThreadPool jobs (%s)" % str(metrics_dispatch))
	_check(mi_a.mesh == mesh_a, "Original mesh stays visible while WorkerThreadPool decimation runs")
	_check(dispatch_ms < 25.0, "Main-thread async HLOD dispatch stays lightweight (%.2f ms)" % dispatch_ms)

	# Free mi_b BEFORE worker completes to prove freed-node guard never crashes!
	mi_b.free()

	# Wait for WorkerThreadPool jobs to complete & upload strictly on the main thread
	var wait_frames: int = 0
	while stream.has_pending_hlod_jobs() and wait_frames < 240:
		await process_frame
		stream.poll_pending_hlod_jobs(4)
		wait_frames += 1

	_check(not stream.has_pending_hlod_jobs(), "Async HLOD WorkerThreadPool jobs completed cleanly (%d frames)" % wait_frames)
	var metrics_done: Dictionary = stream.get_hlod_async_metrics()
	_check(int(metrics_done.get("completed", 0)) >= 2, "WorkerThreadPool jobs completed (%s)" % str(metrics_done))
	_check(int(metrics_done.get("skipped_freed", 0)) >= 1, "Freed-node guard safely skipped freed MeshInstance3D (%s)" % str(metrics_done))
	_check(mi_a.mesh != mesh_a and mi_a.mesh is ArrayMesh, "Surviving MeshInstance3D received main-thread uploaded decimated ArrayMesh")
	var dec_tris_a: int = SeedMountainCity._estimate_mesh_triangles(mi_a.mesh)
	_check(dec_tris_a > 0 and dec_tris_a < int(float(src_tris_a) * 0.35), "Async decimated mesh significantly reduces triangles (%d -> %d)" % [src_tris_a, dec_tris_a])
	_check(mi_a.mesh.get_aabb().is_equal_approx(mesh_a.get_aabb()), "Async decimated ArrayMesh preserves source AABB")

	# Verify pure worker result matches synchronous _build_decimated_voxel_hlod_mesh parity
	var job_direct: Dictionary = SeedMountainCity.extract_decimation_job_data(mesh_c, 1.45)
	var worker_res: Dictionary = SeedMountainCity.decimate_mesh_arrays_worker(job_direct)
	var mesh_c_worker: Mesh = SeedMountainCity.build_mesh_from_decimated_data(mesh_c, worker_res)
	var mesh_c_sync: Mesh = SeedMountainCity._build_decimated_voxel_hlod_mesh(mesh_c, 1.45)
	_check(
		SeedMountainCity._estimate_mesh_triangles(mesh_c_worker) == SeedMountainCity._estimate_mesh_triangles(mesh_c_sync),
		"Worker decimation matches synchronous _build_decimated_voxel_hlod_mesh triangle count"
	)

	# Verify clean drain_pending_hlod_jobs(false) on teardown with an in-flight job!
	var mesh_d: ArrayMesh = _make_box_array_mesh(Vector3(16.0, 10.0, 12.0), 44, Vector3(0.0, 5.0, 0.0))
	var mi_d := MeshInstance3D.new()
	mi_d.name = "DrainTestBuildingD"
	mi_d.mesh = mesh_d
	mi_d.position = Vector3(50.0, 0.0, 0.0)
	stream._buildings_root.add_child(mi_d)
	stream._build_world_stream_shadow_lod_index()
	stream.update_streaming(Vector3(50.0, 10.0, -450.0), "High", 0.016)
	var had_pending: bool = stream.has_pending_hlod_jobs()
	stream.clear_world(true)
	_check(had_pending, "Fresh high-poly mesh dispatched async HLOD job prior to teardown")
	_check(not stream.has_pending_hlod_jobs(), "clear_world() drains all pending HLOD WorkerThreadPool jobs cleanly")

	stream.free()


# ------------------------------------------------------------------------------
# 3. Distant Terrain Shadow Cutoff (Keep Visible to 2800 m)
# ------------------------------------------------------------------------------

func _test_terrain_shadow_distance_cutoff() -> void:
	var stream := SeedWorldStream.new()
	root.add_child(stream)
	stream._terrain_root = Node3D.new()
	stream._terrain_root.name = "TerracedTerrain"
	stream.add_child(stream._terrain_root)

	var chunk_mesh := _make_box_array_mesh(Vector3(20.0, 4.0, 20.0))

	var near_terrain := MeshInstance3D.new()
	near_terrain.name = "TerrainNear"
	near_terrain.mesh = chunk_mesh
	near_terrain.position = Vector3(0.0, 0.0, 30.0)
	stream._terrain_root.add_child(near_terrain)

	var mid_terrain := MeshInstance3D.new()
	mid_terrain.name = "TerrainMid"
	mid_terrain.mesh = chunk_mesh
	mid_terrain.position = Vector3(0.0, 0.0, 120.0)
	stream._terrain_root.add_child(mid_terrain)

	var far_terrain := MeshInstance3D.new()
	far_terrain.name = "TerrainFar"
	far_terrain.mesh = chunk_mesh
	far_terrain.position = Vector3(0.0, 0.0, 500.0)
	stream._terrain_root.add_child(far_terrain)

	stream._build_world_stream_shadow_lod_index()

	# High tier: district_shadow_distance_m is 140m (or <= 220m); near & mid cast shadows, far does NOT
	stream.update_streaming(Vector3.ZERO, "High", 0.0)
	_check(near_terrain.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON, "High: near terrain (30m) casts shadows")
	_check(far_terrain.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_OFF, "High: distant terrain (500m) disables shadow casting")
	_check(is_equal_approx(far_terrain.visibility_range_end, 2800.0), "High: distant terrain remains visible to 2800m (got %.1f)" % far_terrain.visibility_range_end)

	# Low tier: district_shadow_distance_m is 90m -> mid terrain at 110m (edge) disables shadow casting!
	stream.update_streaming(Vector3.ZERO, "Low", 0.0)
	_check(near_terrain.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON, "Low: near terrain (30m) casts shadows")
	_check(mid_terrain.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_OFF, "Low: terrain beyond 90m cutoff disables shadow casting")
	_check(is_equal_approx(far_terrain.visibility_range_end, 2800.0), "Low: distant terrain still retains 2800m visibility range")

	stream.free()


# ------------------------------------------------------------------------------
# 4. GroundSeam Decal Budget (<= 128), Nearest Priority, Tier Fade & Merging
# ------------------------------------------------------------------------------

func _test_ground_seam_decal_budget_and_merging() -> void:
	GroundContacts.clear_static_cache()

	var stage := Node3D.new()
	stage.name = "GroundSeamBudgetStage"
	root.add_child(stage)

	# 4a. Dense town cluster: 45 buildings x 4 seams = 180 GroundSeam decals within 36m of origin!
	var all_decals: Array[Decal] = []
	for bi: int in range(45):
		var ring_r: float = 4.0 + float(bi) * 0.7
		var angle: float = float(bi) * 0.85
		var holder := Node3D.new()
		holder.name = "TownBld_%02d" % bi
		holder.position = Vector3(cos(angle) * ring_r, 0.0, sin(angle) * ring_r)
		stage.add_child(holder)
		var fp := AABB(Vector3(-2.5, 0.0, -2.5), Vector3(5.0, 6.0, 5.0))
		var created: Array[Decal] = GroundContacts.attach_building_ground_seam_decals(holder, fp, "grass_moss", {})
		for d: Decal in created:
			all_decals.append(d)

	_check(all_decals.size() == 180, "Spawned 180 GroundSeam decals across 45 buildings (got %d)" % all_decals.size())

	# Even immediately after spawn, active count MUST already obey <= 128 cap
	var immediate_stats: Dictionary = GroundContacts.get_active_decal_stats()
	_check(
		int(immediate_stats.get("active", 999)) <= GroundContacts.MAX_ACTIVE_GROUND_SEAM_DECALS,
		"Immediate post-spawn active GroundSeam decals <= 128 (got %d)" % int(immediate_stats.get("active", 999))
	)

	# Update budget on High tier around origin: exactly 128 nearest decals active!
	var high_res: Dictionary = GroundContacts.update_active_decal_budget(Vector3.ZERO, "High")
	_check(int(high_res.get("active", 0)) == 128, "High tier caps dense 180-decal cluster to exactly 128 active (got %d)" % int(high_res.get("active", 0)))
	_check(is_equal_approx(float(high_res.get("fade_cutoff_m", 0.0)), 75.0), "High tier fade cutoff == 75.0m (got %.1f)" % float(high_res.get("fade_cutoff_m", 0.0)))

	# Verify strict nearest-priority ordering: max(active dist) <= min(inactive dist)
	var max_active_d: float = 0.0
	var min_inactive_d: float = INF
	for d: Decal in all_decals:
		_check(d.distance_fade_enabled, "Every GroundSeam decal has distance_fade_enabled == true")
		var dist: float = d.global_position.length()
		if d.visible:
			max_active_d = maxf(max_active_d, dist)
		else:
			min_inactive_d = minf(min_inactive_d, dist)
	_check(
		max_active_d <= min_inactive_d + 1e-4,
		"Active 128 decals strictly prioritize nearest seams (max_active=%.2fm <= min_inactive=%.2fm)" % [max_active_d, min_inactive_d]
	)

	# 4b. Verify Low & Medium 45m crisp distance cutoff vs High 75m cutoff
	var far_holder := Node3D.new()
	far_holder.name = "FarBuilding60m"
	far_holder.position = Vector3(60.0, 0.0, 0.0)
	stage.add_child(far_holder)
	var far_decals: Array[Decal] = GroundContacts.attach_building_ground_seam_decals(
		far_holder,
		AABB(Vector3(-3.0, 0.0, -3.0), Vector3(6.0, 6.0, 6.0)),
		"damp_earth",
		{}
	)
	var low_res: Dictionary = GroundContacts.update_active_decal_budget(Vector3.ZERO, "Low")
	_check(is_equal_approx(float(low_res.get("fade_cutoff_m", 0.0)), 45.0), "Low tier fade cutoff == 45.0m (got %.1f)" % float(low_res.get("fade_cutoff_m", 0.0)))
	_check(int(low_res.get("active", 999)) <= 128, "Low tier active decals <= 128 (got %d)" % int(low_res.get("active", 999)))
	for d: Decal in far_decals:
		_check(not d.visible, "Low tier culls 60m seam decal beyond 45m cutoff")
		_check(is_equal_approx(d.distance_fade_begin + d.distance_fade_length, 45.0), "Low tier decal begin+length == 45.0m")

	var med_res: Dictionary = GroundContacts.update_active_decal_budget(Vector3.ZERO, "Medium")
	_check(is_equal_approx(float(med_res.get("fade_cutoff_m", 0.0)), 45.0), "Medium tier fade cutoff == 45.0m (got %.1f)" % float(med_res.get("fade_cutoff_m", 0.0)))

	# 4c. Verify clean merging of collinear adjacent short segments (while preserving perpendicular sides)
	var merge_host := Node3D.new()
	merge_host.name = "RowhouseFrontageSeams"
	stage.add_child(merge_host)
	# 3 collinear short north strips (each 4.0m long, separated by 0.1m gap) along z = -3.0
	for si: int in range(3):
		var x0: float = float(si) * 4.1
		GroundContacts.attach_building_ground_seam_decals(
			merge_host,
			AABB(Vector3(x0, 0.0, -3.0), Vector3(4.0, 6.0, 6.0)),
			"urban_cobble_grime",
			{"skip_sides": ["south", "east", "west"], "corner_overlap_m": 0.0}
		)
	# 1 perpendicular west strip at x = 0.0 (must NOT merge with north strips!)
	GroundContacts.attach_building_ground_seam_decals(
		merge_host,
		AABB(Vector3(0.0, 0.0, -3.0), Vector3(4.0, 6.0, 6.0)),
		"urban_cobble_grime",
		{"skip_sides": ["north", "south", "east"], "corner_overlap_m": 0.0}
	)
	var m_res: Dictionary = GroundContacts.merge_adjacent_seam_decals(merge_host, 24.0)
	_check(
		int(m_res.get("before", 0)) == 4 and int(m_res.get("after", 0)) == 2 and int(m_res.get("merged", 0)) == 2,
		"Collinear adjacent short GroundSeam segments merge cleanly (4 -> 2, got %s)" % str(m_res)
	)

	stage.free()
