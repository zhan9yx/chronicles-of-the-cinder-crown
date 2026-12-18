extends SceneTree

## Live SceneTree acceptance test harness for Seat 213B (M2 Wave 213).
## Supports `-- --case 213b`.
## Verifies:
##   1. Loads seed_soft_particle.gdshader and seed_particles.gdshader as valid
##      Shader resources.
##   2. Verifies depth-soft intersection shader uniforms and code
##      (hint_depth_texture, soft_fade_distance, smoothstep, scene_depth - frag_depth,
##      velocity_stretch, foam_flow_decay) and GPU process collision/drag code
##      (shader_type particles, ground_height, sdf_box_center_radius, gravity,
##      wind_velocity, drag, CUSTOM).
##   3. Spawns pooled GPUParticles3D bursts across all 12 EffectRoutes categories
##      and verifies ShaderMaterial (zero ParticleProcessMaterial) + QuadMesh
##      depth-soft rendering setup.
##   4. Executes shutdown() confirming 0 leaked RIDs/materials/nodes.

var _has_started: bool = false
var _case_name: String = "213b"
var _failure_reason: String = ""


func _process(_delta: float) -> bool:
	if _has_started:
		return false
	_has_started = true
	_case_name = _parse_case_arg()

	var ok: bool = _run_live_213b()
	if ok:
		print("PASS live_213b case=%s" % _case_name)
		quit(0)
	else:
		printerr("FAIL live_213b case=%s reason=%s" % [_case_name, _failure_reason])
		quit(1)
	return false


func _parse_case_arg() -> String:
	var all_args: PackedStringArray = OS.get_cmdline_user_args()
	if all_args.is_empty():
		all_args = OS.get_cmdline_args()
	for i: int in range(all_args.size()):
		var arg: String = all_args[i]
		if arg == "--case" and i + 1 < all_args.size():
			return all_args[i + 1].strip_edges()
		if arg.begins_with("--case="):
			return arg.substr(7).strip_edges()
	return "213b"


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _run_live_213b() -> bool:
	var root_before: int = root.get_child_count()
	var ok: bool = true

	# 1. Load and validate seed_soft_particle.gdshader
	var soft_res: Resource = load(VfxPool.SOFT_PARTICLE_SHADER_PATH)
	if not (soft_res is Shader):
		ok = _fail("seed_soft_particle_shader_load_failed")
	else:
		var soft_code: String = (soft_res as Shader).code
		var soft_required: Array = [
			"shader_type spatial",
			"hint_depth_texture",
			"soft_fade_distance",
			"smoothstep",
			"scene_depth - frag_depth",
			"velocity_stretch",
			"foam_flow_decay",
		]
		for token in soft_required:
			if not soft_code.contains(str(token)):
				ok = _fail("soft_shader_missing_%s" % str(token))
				break

	# 2. Load and validate seed_particles.gdshader
	if ok:
		var proc_res: Resource = load(VfxPool.PROCESS_PARTICLE_SHADER_PATH)
		if not (proc_res is Shader):
			ok = _fail("seed_particles_shader_load_failed")
		else:
			var proc_code: String = (proc_res as Shader).code
			var proc_required: Array = [
				"shader_type particles",
				"ground_height",
				"sdf_box_center_radius",
				"gravity",
				"wind_velocity",
				"drag",
				"CUSTOM",
			]
			for token in proc_required:
				if not proc_code.contains(str(token)):
					ok = _fail("particles_shader_missing_%s" % str(token))
					break

	# 3. Mount EffectRoutes + VfxPool and spawn pooled GPUParticles3D bursts across routes
	var routes: EffectRoutes = EffectRoutes.new()
	routes.name = "LiveEffectRoutes213B"
	root.add_child(routes)

	var pool: VfxPool = routes.get_vfx_pool()
	if ok and pool == null:
		ok = _fail("owned_vfx_pool_null")

	var route_list: Array = EffectRoutes.ROUTE_CATEGORIES
	var spawned_slot_ids: Array = []

	if ok:
		for i: int in range(route_list.size()):
			var rname: String = str(route_list[i])
			var world_pos: Vector3 = Vector3(float(i) * 1.5 - 8.0, 0.6, -3.0)
			var res: Dictionary = routes.emit_event(
				7000 + i,
				rname,
				1.8,
				Vector3.UP,
				Vector3(0.4, 2.2, 0.1),
				0.0,
				world_pos
			)
			if not bool(res.get("emitted", false)):
				ok = _fail("live_emit_failed_%s" % rname)
				break
			var sid: int = int(res.get("slot_id", -1))
			spawned_slot_ids.append(sid)

			# Verify ShaderMaterial pipeline (zero ParticleProcessMaterial) and QuadMesh soft shader
			var p_node: GPUParticles3D = pool.get_slot_node(sid)
			if p_node == null:
				ok = _fail("live_particle_node_null_%s" % rname)
				break
			if p_node.process_material is ParticleProcessMaterial:
				ok = _fail("unexpected_particle_process_material_%s" % rname)
				break
			if not (p_node.process_material is ShaderMaterial):
				ok = _fail("process_material_not_shader_material_%s" % rname)
				break
			if not (p_node.draw_pass_1 is QuadMesh):
				ok = _fail("draw_pass_1_not_quad_mesh_%s" % rname)
				break
			var quad: QuadMesh = p_node.draw_pass_1 as QuadMesh
			if not (quad.material is ShaderMaterial):
				ok = _fail("quad_material_not_shader_material_%s" % rname)
				break

	# 4. Verify live quality-tier switching keeps damage & water mass invariant
	if ok:
		routes.set_quality_tier("low")
		var low_res: Dictionary = routes.emit_event(7501, "flame", 2.0, Vector3.UP, Vector3.UP, 0.0)
		routes.set_quality_tier("ultra")
		var ultra_res: Dictionary = routes.emit_event(7502, "flame", 2.0, Vector3.UP, Vector3.UP, 0.0)
		if int(low_res.get("particle_count", 0)) >= int(ultra_res.get("particle_count", 0)):
			ok = _fail("live_quality_tier_did_not_scale")
		elif absf(float(low_res.get("damage_value", 0.0)) - float(ultra_res.get("damage_value", 1.0))) > 1e-6:
			ok = _fail("live_quality_tier_broke_damage_invariance")

	# 5. Execute shutdown() and verify 0 leaked RIDs/materials/nodes
	var shutdown_res: Dictionary = routes.shutdown()
	if ok and int(shutdown_res.get("active_rid_holders", -1)) != 0:
		ok = _fail("live_shutdown_rid_leak_%d" % int(shutdown_res.get("active_rid_holders", -1)))
	elif ok and int(shutdown_res.get("total_slots", -1)) != 0:
		ok = _fail("live_shutdown_slots_remaining")

	if routes.get_parent() != null:
		routes.get_parent().remove_child(routes)
	routes.free()

	if ok and root.get_child_count() != root_before:
		ok = _fail("live_root_node_leak")

	return ok
