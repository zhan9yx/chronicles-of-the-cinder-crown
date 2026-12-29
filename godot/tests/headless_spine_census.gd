extends SceneTree

## WP-B Live SceneTree Spine Census (`headless_spine_census.gd`).
##
## Strictly headless:
##   godot --headless --path godot --script res://tests/headless_spine_census.gd
##
## Boots the real `SeedWorldMain`, calls `flush_pending_boot_work()`, and audits the live
## SceneTree across all 6 world-gen single spines plus a negative mirror-plane self-check:
##   1. Mirror plane ban (zero non-spine horizontal smooth materials: area > 16m², height < 0.05m, roughness < 0.2)
##   2. Water spine (approved canonical water shader, UV2 shoreline attributes, <= 2 surfaces/body)
##   3. Ground spine (near terrain binds SeedGroundMaterial + carries vertical risers)
##   4. Flora spine (mounted species pass SeedFloraPolicy.admit and spawner matches owner_of)
##   5. Spans spine (mounted bridges carry catalog GLB provenance, zero box fallbacks)
##   6. Capitals spine (idempotent mount_once, max_empty_circle <= 14m, multi-level precinct compounds active)
##   7. Lighting spine (sole Environment writer == SeedLightingFrame)
##   8. Negative fixture self-check (synthetic mirror-plane StandardMaterial3D fails census predicate)
##   9. Clean teardown (orphan_delta == 0, node_delta == 0, nav_delta == 0)

const WORLD_MAIN_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const WORLD_SEED: int = 20261221
const APPROVED_WATER_SHADERS: PackedStringArray = [
	"res://shaders/seed_water_surface.gdshader",
	"res://shaders/river_surface.gdshader",
	"res://shaders/seed_waterfall_volume.gdshader",
]
const APPROVED_GROUND_SHADERS: PackedStringArray = [
	"res://shaders/seed_terrain_triplanar_pbr.gdshader",
	"res://shaders/capital_cobble_relief.gdshader",
]

var _checks: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("FAIL headless_spine_census: " + msg)


static func _node_world_aabb(mi: MeshInstance3D) -> AABB:
	if mi == null or mi.mesh == null:
		return AABB()
	var local_aabb: AABB = mi.mesh.get_aabb()
	if not local_aabb.has_surface():
		return AABB()
	var xf: Transform3D = mi.global_transform if mi.is_inside_tree() else mi.transform
	var corners: Array[Vector3] = [
		xf * Vector3(local_aabb.position.x, local_aabb.position.y, local_aabb.position.z),
		xf * Vector3(local_aabb.end.x, local_aabb.position.y, local_aabb.position.z),
		xf * Vector3(local_aabb.position.x, local_aabb.end.y, local_aabb.position.z),
		xf * Vector3(local_aabb.position.x, local_aabb.position.y, local_aabb.end.z),
		xf * Vector3(local_aabb.end.x, local_aabb.end.y, local_aabb.position.z),
		xf * Vector3(local_aabb.end.x, local_aabb.position.y, local_aabb.end.z),
		xf * Vector3(local_aabb.position.x, local_aabb.end.y, local_aabb.end.z),
		xf * Vector3(local_aabb.end.x, local_aabb.end.y, local_aabb.end.z),
	]
	var out := AABB(corners[0], Vector3.ZERO)
	for i: int in range(1, corners.size()):
		out = out.expand(corners[i])
	return out


static func _collect_effective_materials(mi: MeshInstance3D) -> Array[Material]:
	var mats: Array[Material] = []
	if mi.material_override != null:
		mats.append(mi.material_override)
		return mats
	if mi.mesh != null:
		for s: int in range(mi.mesh.get_surface_count()):
			var m: Material = mi.get_surface_override_material(s)
			if m == null:
				m = mi.mesh.surface_get_material(s)
			if m != null:
				mats.append(m)
	return mats


static func _is_approved_spine_shader(mat: Material) -> bool:
	if not (mat is ShaderMaterial):
		return false
	var sh: Shader = (mat as ShaderMaterial).shader
	if sh == null:
		return false
	var spath: String = sh.resource_path
	return spath in APPROVED_WATER_SHADERS or spath in APPROVED_GROUND_SHADERS


static func _audit_mirror_planes(scan_root: Node) -> Array[String]:
	var hits: Array[String] = []
	if scan_root == null or not is_instance_valid(scan_root):
		return hits
	var stack: Array[Node] = [scan_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.visible and mi.mesh != null:
				var waabb: AABB = _node_world_aabb(mi)
				var area_xz: float = waabb.size.x * waabb.size.z
				if area_xz > 16.0 and waabb.size.y < 0.05:
					for mat: Material in _collect_effective_materials(mi):
						if _is_approved_spine_shader(mat):
							continue
						if mat is BaseMaterial3D:
							var bm: BaseMaterial3D = mat as BaseMaterial3D
							if bm.roughness < 0.2:
								hits.append("%s (area=%.1fm2 h=%.4fm roughness=%.3f)" % [
									String(mi.get_path()) if mi.is_inside_tree() else mi.name,
									area_xz, waabb.size.y, bm.roughness
								])
		for ch: Node in cur.get_children():
			stack.append(ch)
	return hits


static func _audit_water_subtree(scan_root: Node, max_surfaces: int) -> Dictionary:
	var checked_meshes: int = 0
	var checked_bodies: int = 0
	var shader_violations: Array[String] = []
	var uv2_violations: Array[String] = []
	var surface_count_violations: Array[String] = []
	var stack: Array[Node] = [scan_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if bool(cur.get_meta("is_water_spine_body", false)):
			checked_bodies += 1
			var body_surfaces: int = 0
			var bstack: Array[Node] = [cur]
			while not bstack.is_empty():
				var bc: Node = bstack.pop_back()
				if bc is MeshInstance3D and (bc as MeshInstance3D).mesh != null:
					body_surfaces += (bc as MeshInstance3D).mesh.get_surface_count()
				for bch: Node in bc.get_children():
					bstack.append(bch)
			if body_surfaces <= 0 or body_surfaces > max_surfaces:
				surface_count_violations.append("%s surfaces=%d (expected 1..%d)" % [cur.name, body_surfaces, max_surfaces])

		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			var is_water_meta: bool = bool(mi.get_meta("is_water_surface", false)) or bool(mi.get_meta("water_spine_mounted", false))
			var mats: Array[Material] = _collect_effective_materials(mi)
			var binds_water_shader: bool = false
			var bound_shader_path: String = ""
			for m: Material in mats:
				if m is ShaderMaterial and (m as ShaderMaterial).shader != null:
					var sp: String = (m as ShaderMaterial).shader.resource_path
					if sp in APPROVED_WATER_SHADERS:
						binds_water_shader = true
						bound_shader_path = sp
			if is_water_meta or binds_water_shader:
				checked_meshes += 1
				if not binds_water_shader:
					shader_violations.append("%s missing approved water shader" % mi.name)
				if bound_shader_path != "res://shaders/seed_waterfall_volume.gdshader" and mi.mesh is ArrayMesh:
					var am: ArrayMesh = mi.mesh as ArrayMesh
					for s: int in range(am.get_surface_count()):
						var arr: Array = am.surface_get_arrays(s)
						var has_uv2: bool = arr.size() > Mesh.ARRAY_TEX_UV2 \
							and arr[Mesh.ARRAY_TEX_UV2] is PackedVector2Array \
							and not (arr[Mesh.ARRAY_TEX_UV2] as PackedVector2Array).is_empty()
						if not has_uv2:
							uv2_violations.append("%s surf=%d missing UV2" % [mi.name, s])
		for ch: Node in cur.get_children():
			stack.append(ch)
	return {
		"checked_meshes": checked_meshes,
		"checked_bodies": checked_bodies,
		"shader_violations": shader_violations,
		"uv2_violations": uv2_violations,
		"surface_count_violations": surface_count_violations,
	}


static func _audit_near_ground_subtree(scan_root: Node) -> Dictionary:
	var near_meshes: int = 0
	var approved_shader_meshes: int = 0
	var riser_verts_total: int = 0
	var bad_materials: Array[String] = []
	var riser_thresh: float = float(SeedWorldgenConfig.get_value("ground", "vertical_riser_normal_y_threshold", 0.55))
	var stack: Array[Node] = [scan_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			var nlow: String = mi.name.to_lower()
			var p_nlow: String = mi.get_parent().name.to_lower() if mi.get_parent() != null else ""
			var src_meta: String = str(mi.get_meta("mesh_source", "")).to_lower()
			var is_near_terrain: bool = (
				nlow == "voxelsurfacemesh"
				or p_nlow.begins_with("terrainchunk_")
				or nlow.begins_with("v6relief")
				or nlow.begins_with("relief")
				or nlow.begins_with("terrainchunk_")
				or nlow == "settlementterraceground"
				or src_meta.contains("relief_v")
				or src_meta.contains("terrace_ground")
			)
			if is_near_terrain and mi.mesh != null:
				near_meshes += 1
				var mats: Array[Material] = _collect_effective_materials(mi)
				var has_ground_shader: bool = false
				for m: Material in mats:
					if m is ShaderMaterial and (m as ShaderMaterial).shader != null:
						if (m as ShaderMaterial).shader.resource_path in APPROVED_GROUND_SHADERS:
							has_ground_shader = true
				if has_ground_shader:
					approved_shader_meshes += 1
				else:
					bad_materials.append(mi.name)
				if mi.mesh is ArrayMesh and riser_verts_total < 50000:
					var am: ArrayMesh = mi.mesh as ArrayMesh
					for s: int in range(am.get_surface_count()):
						var arr: Array = am.surface_get_arrays(s)
						if arr.size() > Mesh.ARRAY_NORMAL and arr[Mesh.ARRAY_NORMAL] is PackedVector3Array:
							var nrms: PackedVector3Array = arr[Mesh.ARRAY_NORMAL] as PackedVector3Array
							for nv: Vector3 in nrms:
								if absf(nv.y) < riser_thresh:
									riser_verts_total += 1
		for ch: Node in cur.get_children():
			stack.append(ch)
	return {
		"near_meshes": near_meshes,
		"approved_shader_meshes": approved_shader_meshes,
		"riser_verts_total": riser_verts_total,
		"bad_materials": bad_materials,
	}


static func _audit_flora_subtree(scan_root: Node, relief_v5_active: bool) -> Dictionary:
	var checked_nodes: int = 0
	var policy_violations: Array[String] = []
	var owner_violations: Array[String] = []
	var stack: Array[Node] = [scan_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MultiMeshInstance3D or cur is MeshInstance3D:
			var sp_id: String = str(cur.get_meta("flora_species_id", cur.get_meta("species_id", "")))
			var sp_biome: String = str(cur.get_meta("flora_biome", ""))
			var sp_zone: String = str(cur.get_meta("flora_zone", ""))
			var sp_layer: String = str(cur.get_meta("flora_layer", "canopy"))
			var sp_domain: String = str(cur.get_meta("flora_domain", ""))
			var sp_owner: String = str(cur.get_meta("flora_owner", ""))
			if not sp_id.is_empty():
				checked_nodes += 1
				if not SeedFloraPolicy.admit(StringName(sp_id), StringName(sp_biome), StringName(sp_zone), StringName(sp_layer)):
					policy_violations.append("%s species=%s biome=%s zone=%s layer=%s" % [cur.name, sp_id, sp_biome, sp_zone, sp_layer])
			if not sp_domain.is_empty() and not sp_owner.is_empty():
				var expected_owner: StringName = SeedFloraPolicy.owner_of(StringName(sp_domain), relief_v5_active, StringName(sp_layer))
				if String(expected_owner) != sp_owner:
					owner_violations.append("%s domain=%s owner=%s expected=%s" % [cur.name, sp_domain, sp_owner, String(expected_owner)])
		for ch: Node in cur.get_children():
			stack.append(ch)
	return {
		"checked_nodes": checked_nodes,
		"policy_violations": policy_violations,
		"owner_violations": owner_violations,
	}


func _verify_negative_synthetic_reflective_slab() -> void:
	# Self-check: a synthetic 6m x 6m flat low-roughness slab MUST fail _audit_mirror_planes().
	var neg_stage := Node3D.new()
	neg_stage.name = "NegativeMirrorFixtureStage"
	root.add_child(neg_stage)

	var slab := MeshInstance3D.new()
	slab.name = "SyntheticGlossSlab"
	var pm := PlaneMesh.new()
	pm.size = Vector2(6.0, 6.0)
	slab.mesh = pm
	var bad_mat := StandardMaterial3D.new()
	bad_mat.roughness = 0.08
	bad_mat.albedo_color = Color(0.2, 0.4, 0.6, 1.0)
	slab.material_override = bad_mat
	neg_stage.add_child(slab)

	var neg_hits: Array[String] = _audit_mirror_planes(neg_stage)
	_check(neg_hits.size() == 1, "Negative fixture: synthetic glossy slab caught by mirror-plane census (hits=%d)" % neg_hits.size())

	root.remove_child(neg_stage)
	neg_stage.free()


func _run() -> void:
	if not ClassDB.class_exists(&"SeedRuntimeNode"):
		GDExtensionManager.load_extension("res://seed_gdext.gdextension")

	_check(DisplayServer.get_name().to_lower() == "headless", "Strictly headless execution")

	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_nodes: int = get_node_count()
	var baseline_nav_maps: int = NavigationServer3D.get_maps().size()

	# 0. Verify negative fixture predicate first (proves mirror-plane check is non-vacuous)
	_verify_negative_synthetic_reflective_slab()

	# 1. Boot real SeedWorldMain and flush all deferred work (including WaterDomainRenderer.drain_pending)
	var packed: PackedScene = ResourceLoader.load(WORLD_MAIN_SCENE_PATH) as PackedScene
	_check(packed != null, "Loaded res://scenes/seed_world_main.tscn")
	if packed == null:
		quit(1)
		return

	var world: SeedWorldMain = packed.instantiate() as SeedWorldMain
	world.configure_launch({
		"quality_tier": "High",
		"world_seed": WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
		"generator_version": 5,
		"visual_style_preset": "B",
		"progressive_boot": true,
	})
	root.add_child(world)
	var flush_rep: Dictionary = world.flush_pending_boot_work()
	SeedWaterDomainRenderer.drain_pending()
	await process_frame
	await physics_frame
	await process_frame
	_check(bool(flush_rep.get("boot_converged", false)) and world.is_boot_converged(), "SeedWorldMain boot converged after flush_pending_boot_work()")

	# 2. Mirror plane ban on live SceneTree
	var mirror_hits: Array[String] = _audit_mirror_planes(world)
	_check(mirror_hits.is_empty(), "Live SceneTree mirror-plane ban: 0 non-spine glossy horizontal slabs (hits=%s)" % str(mirror_hits.slice(0, 5)))

	# 3. Water spine census on live SceneTree
	var max_surf_per_body: int = int(SeedWorldgenConfig.get_value("water", "max_surfaces_per_body", 2))
	var live_water: Dictionary = _audit_water_subtree(world, max_surf_per_body)
	_check(int(live_water["checked_meshes"]) > 0, "Live SceneTree mounted > 0 canonical water meshes (got %d)" % int(live_water["checked_meshes"]))
	_check((live_water["shader_violations"] as Array).is_empty(), "Live water binds approved canonical shaders (%s)" % str(live_water["shader_violations"]))
	_check((live_water["uv2_violations"] as Array).is_empty(), "Live water surfaces carry UV2 shoreline data (%s)" % str(live_water["uv2_violations"]))
	_check((live_water["surface_count_violations"] as Array).is_empty(), "Live water bodies have <= %d surfaces/body (%s)" % [max_surf_per_body, str(live_water["surface_count_violations"])])

	# 4. Ground spine census on live SceneTree
	var live_ground: Dictionary = _audit_near_ground_subtree(world)
	_check(int(live_ground["near_meshes"]) > 0, "Live SceneTree mounted > 0 near-field terrain meshes (got %d)" % int(live_ground["near_meshes"]))
	_check((live_ground["bad_materials"] as Array).is_empty(), "All near terrain meshes bind SeedGroundMaterial (%s)" % str(live_ground["bad_materials"]))
	_check(int(live_ground["riser_verts_total"]) > 0, "Near terrain meshes carry vertical step risers (riser_verts=%d)" % int(live_ground["riser_verts_total"]))

	# 5. Flora spine policy & domain ownership census
	var relief_v5_active: bool = true
	var ts_node: Node = world.find_child("SeedTerrainStreamer", true, false)
	if ts_node != null and ts_node.has_method("is_relief_v5_active"):
		relief_v5_active = bool(ts_node.call("is_relief_v5_active"))
	var live_flora: Dictionary = _audit_flora_subtree(world, relief_v5_active)
	_check((live_flora["policy_violations"] as Array).is_empty(), "Live flora instances pass SeedFloraPolicy.admit (%s)" % str(live_flora["policy_violations"]))
	_check((live_flora["owner_violations"] as Array).is_empty(), "Live flora spawners match SeedFloraPolicy.owner_of (%s)" % str(live_flora["owner_violations"]))
	_check(
		SeedFloraPolicy.owner_of(&"legacy_chunk", true, &"canopy") == &""
		and SeedFloraPolicy.owner_of(&"regional_ecotone", true, &"canopy") == &"seed_ecotone_stream"
		and SeedFloraPolicy.owner_of(&"capital_relief_near", true, &"urban") == &"seed_city_dresser",
		"SeedFloraPolicy.owner_of enforces spatial domain ownership across regional/capital/legacy"
	)

	# 6. Lighting spine census: sole Environment writer == SeedLightingFrame
	var world_env: WorldEnvironment = world.find_child("WorldEnvironment", true, false) as WorldEnvironment
	var sun_light: DirectionalLight3D = world.find_child("SunLight", true, false) as DirectionalLight3D
	if sun_light == null:
		sun_light = world.find_child("DirectionalLight3D", true, false) as DirectionalLight3D
	_check(world_env != null and world_env.environment != null, "Live WorldEnvironment present in SeedWorldMain")
	if world_env != null and sun_light != null:
		var ldiag: Dictionary = SeedLightingFrame.get_diagnostics(world_env, sun_light)
		_check(str(ldiag.get("last_writer", "")) == SeedLightingFrame.WRITER_ID, "Sole Environment writer == SeedLightingFrame (got '%s')" % str(ldiag.get("last_writer", "")))
		_check(int(ldiag.get("conflicting_overwrite_count", -1)) == 0, "Zero conflicting Environment overwrites (got %d)" % int(ldiag.get("conflicting_overwrite_count", -1)))

	# 7. Spans spine live probe (verify real catalog GLB bridge provenance + zero box fallbacks + mirror ban)
	var span_stage := Node3D.new()
	span_stage.name = "CensusSpanStage"
	root.add_child(span_stage)
	var span_bed := func(x: float, _z: float) -> Dictionary:
		var t: float = clampf(absf(x) / 18.0, 0.0, 1.0)
		return {"ok": true, "height_m": lerpf(15.0, 24.3, t * t), "water_surface_y_m": 18.5}
	var span_node: Node3D = SeedModularSpanAssembler.assemble({
		"id": "CensusVaultedBridge36m",
		"a": Vector3(-18.0, 24.3, 0.0),
		"b": Vector3(18.0, 24.3, 0.0),
		"width_m": 8.4,
		"culture": &"ironvein",
		"cls": &"road_bridge",
		"water_y": 18.5,
		"bed_sampler": span_bed,
		"hydrator": world._hydrator,
		"seed": WORLD_SEED,
	})
	_check(span_node != null and span_node.get_child_count() > 0, "Live Span Spine assembled 36m deep-gorge bridge")
	if span_node != null:
		span_stage.add_child(span_node)
		var splan: Dictionary = span_node.get_meta("span_plan", {}) as Dictionary
		var sdiag: Dictionary = span_node.get_meta("diagnostics", {}) as Dictionary
		_check(not str(splan.get("glb_id", "")).is_empty(), "Bridge carries catalog GLB provenance (%s)" % str(splan.get("glb_id", "")))
		_check(not bool(sdiag.get("box_fallback_used", false)), "Bridge uses zero box fallbacks")
		_check(int(sdiag.get("visual_draw_calls", 99)) <= int(SeedWorldgenConfig.get_value("spans", "max_draw_calls_per_bridge", 6)),
			"Bridge visual_draw_calls <= 6 (got %d)" % int(sdiag.get("visual_draw_calls", 99)))
		_check(_audit_mirror_planes(span_stage).is_empty(), "Bridge subtree passes mirror-plane ban")
		SeedModularSpanAssembler.teardown_span(span_node)
	root.remove_child(span_stage)
	span_stage.free()

	# 8. Capitals spine census: idempotent mount_once, water + mirror audit, max_empty_circle <= 14m, precinct compounds active
	var cap_stage := Node3D.new()
	cap_stage.name = "CensusCapitalStage"
	root.add_child(cap_stage)
	var cap_a: Node3D = V5CapitalMasterplanHydrator.mount_once(cap_stage, &"pilot_port_hydro_megacity")
	var cap_b: Node3D = V5CapitalMasterplanHydrator.mount_once(cap_stage, &"pilot_port_hydro_megacity")
	SeedWaterDomainRenderer.drain_pending()
	_check(cap_a != null and cap_a == cap_b and cap_stage.get_child_count() == 1, "V5CapitalMasterplanHydrator.mount_once is strictly idempotent")
	if cap_a != null:
		var cap_mirror_hits: Array[String] = _audit_mirror_planes(cap_a)
		_check(cap_mirror_hits.is_empty(), "Mounted capital passes mirror-plane ban (hits=%s)" % str(cap_mirror_hits.slice(0, 5)))
		var cap_water: Dictionary = _audit_water_subtree(cap_a, max_surf_per_body)
		_check(int(cap_water["checked_bodies"]) > 0 and (cap_water["shader_violations"] as Array).is_empty() and (cap_water["uv2_violations"] as Array).is_empty() and (cap_water["surface_count_violations"] as Array).is_empty(),
			"Mounted capital water spine clean (bodies=%d, meshes=%d, shader_v=%s, uv2_v=%s, surf_v=%s)" % [
				int(cap_water["checked_bodies"]), int(cap_water["checked_meshes"]),
				str(cap_water["shader_violations"]), str(cap_water["uv2_violations"]), str(cap_water["surface_count_violations"])
			])
		var max_empty_limit: float = float(SeedWorldgenConfig.get_value("terraces", "max_empty_circle_radius_m", 14.0))
		var infill_meta: Dictionary = cap_a.get_meta("terrace_infill", {}) as Dictionary
		var cov_meta: Dictionary = infill_meta.get("coverage", {}) as Dictionary
		var post_empty_r: float = float(cov_meta.get("max_empty_circle_radius_m", -1.0))
		_check(post_empty_r >= 0.0 and post_empty_r <= max_empty_limit + 0.01,
			"Capital terrace infill max_empty_circle <= %.1fm (got %.2fm)" % [max_empty_limit, post_empty_r])
		var comp_meta: Dictionary = cap_a.get_meta("precinct_compounds", {}) as Dictionary
		var compound_count: int = int(comp_meta.get("compound_count", comp_meta.get("compounds_built", 0)))
		var compound_placements: int = int(comp_meta.get("total_placements", 0))
		_check(compound_count > 0 and compound_placements > 0,
			"Capital multi-level flagship precinct compounds active (compounds=%d, placements=%d)" % [compound_count, compound_placements])
		V5CapitalMasterplanHydrator.teardown_scene(cap_a)
	root.remove_child(cap_stage)
	cap_stage.free()

	# 9. Clean teardown & zero-leak verification
	world.cleanup()
	root.remove_child(world)
	world.free()
	SeedWaterDomainRenderer.drain_pending()
	SeedGroundMaterial.release()
	SeedWorldgenConfig.release()
	SeedLightingFrame.reset_diagnostics()
	await process_frame
	await process_frame

	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - baseline_orphans
	var node_delta: int = get_node_count() - baseline_nodes
	var nav_delta: int = NavigationServer3D.get_maps().size() - baseline_nav_maps
	_check(orphan_delta == 0, "Zero orphan node leaks after full live census teardown (delta=%d)" % orphan_delta)
	_check(node_delta == 0, "Zero leftover SceneTree nodes after teardown (delta=%d)" % node_delta)
	_check(nav_delta == 0, "Zero NavigationServer3D map leaks after teardown (delta=%d)" % nav_delta)

	if _failures.is_empty():
		print("PASS headless_spine_census | checks=%d | failures=0 | water_meshes=%d | near_ground=%d | riser_verts=%d | orphan_delta=%d | node_delta=%d | nav_delta=%d" % [
			_checks, int(live_water["checked_meshes"]), int(live_ground["near_meshes"]), int(live_ground["riser_verts_total"]), orphan_delta, node_delta, nav_delta
		])
		quit(0)
	else:
		printerr("FAIL headless_spine_census | checks=%d | failures=%d | orphan_delta=%d" % [_checks, _failures.size(), orphan_delta])
		for f: String in _failures:
			printerr("  - " + f)
		quit(1)
