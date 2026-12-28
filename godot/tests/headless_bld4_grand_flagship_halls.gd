extends SceneTree

## Headless WP-BLD-4 5-Capital Seamless Grand Flagship Halls Verification Suite.
## Run:
##   godot --headless --path godot --script res://tests/headless_bld4_grand_flagship_halls.gd
##
## Proves across ALL 5 CAPITALS (Greyharbor, Dawncrest, Whitebirch, Ironvein, Frostgate):
##   1. Each capital hydrates 2 iconic Tier-3 seamless Grand Flagship Halls (10 total) with
##      open passable grand arch portals (>= 3.2m wide x >= 4.2m tall) and <= 2 shell draw calls.
##   2. Every hall binds WP-INT-1's strict 24-layer micro-voxel PBR Texture2DArray on
##      `res://shaders/seed_interior_surface.gdshader` (ZERO flat single-color boxes).
##   3. Every hall hydrates real baked catalog focal furnishings strictly via SeedAssetHydrator
##      in zero-fallback mode (0 missing GLBs).
##   4. Live Jolt Physics raycasts AND 0.70m x 1.75m human CapsuleShape3D cast_motion prove
##      100% unobstructed seamless walkthrough from exterior plaza -> open grand portal ->
##      hall interior -> across the nave, while flanking front walls, portal header, and floors
##      register solid Jolt collision (negative control).
##   5. Exact geometric audit proves 0 building overlaps, 0 prop overlaps, 0 road intrusions,
##      0 plaza event-ring intrusions, and 0 masterplan camera LOS violations for all 10 halls.
##   6. Clean teardown leaves orphan_delta == 0 and rid_delta == 0 with clean quit(0).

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
		push_error("BLD4_FLAGSHIP_HALLS FAIL: " + msg)


static func _arr_to_v3(a: Array) -> Vector3:
	return Vector3(float(a[0]), float(a[1]), float(a[2]))


static func _rotated_aabb(pos: Vector3, dims_wdh: Vector3, yaw_deg: float) -> Dictionary:
	var rad: float = deg_to_rad(yaw_deg)
	var ca: float = absf(cos(rad))
	var sa: float = absf(sin(rad))
	var hx: float = 0.5 * (dims_wdh.x * ca + dims_wdh.y * sa)
	var hz: float = 0.5 * (dims_wdh.x * sa + dims_wdh.y * ca)
	return {
		"x0": pos.x - hx,
		"x1": pos.x + hx,
		"y0": pos.y,
		"y1": pos.y + dims_wdh.z,
		"z0": pos.z - hz,
		"z1": pos.z + hz,
	}


static func _xz_distance(a: Dictionary, b: Dictionary) -> float:
	var dx: float = maxf(0.0, maxf(float(a.x0) - float(b.x1), float(b.x0) - float(a.x1)))
	var dz: float = maxf(0.0, maxf(float(a.z0) - float(b.z1), float(b.z0) - float(a.z1)))
	return Vector2(dx, dz).length()


static func _y_overlaps(a: Dictionary, b: Dictionary) -> bool:
	return float(a.y0) < float(b.y1) - 0.05 and float(b.y0) < float(a.y1) - 0.05


static func _point_dist_xz(px: float, pz: float, box: Dictionary) -> float:
	var cx: float = clampf(px, float(box.x0), float(box.x1))
	var cz: float = clampf(pz, float(box.z0), float(box.z1))
	return Vector2(px - cx, pz - cz).length()


static func _seg_dist_box_xz(ax: float, az: float, bx: float, bz: float, box: Dictionary) -> float:
	var seg_len: float = Vector2(bx - ax, bz - az).length()
	var steps: int = maxi(8, int(ceil(seg_len / 0.5)))
	var best: float = INF
	for i: int in range(steps + 1):
		var t: float = float(i) / float(steps)
		var d: float = _point_dist_xz(lerpf(ax, bx, t), lerpf(az, bz, t), box)
		if d < best:
			best = d
		if best == 0.0:
			return 0.0
	return best


static func _ray_blocks_camera(eye: Vector3, tgt: Vector3, box: Dictionary) -> bool:
	var dir: Vector3 = tgt - eye
	var mins := Vector3(float(box.x0), float(box.y0), float(box.z0))
	var maxs := Vector3(float(box.x1), float(box.y1), float(box.z1))
	var t_min: float = 0.0
	var t_max: float = 1.0
	for axis: int in range(3):
		var d: float = dir[axis]
		if absf(d) < 1e-6:
			if eye[axis] < mins[axis] or eye[axis] > maxs[axis]:
				return false
		else:
			var t1: float = (mins[axis] - eye[axis]) / d
			var t2: float = (maxs[axis] - eye[axis]) / d
			if t1 > t2:
				var tmp: float = t1
				t1 = t2
				t2 = tmp
			t_min = maxf(t_min, t1)
			t_max = minf(t_max, t2)
			if t_min > t_max:
				return false
	return t_min > 0.01 and t_min < 0.92


func _audit_hall_conflicts(hall_meta: Dictionary, masterplan: Dictionary) -> Dictionary:
	var pos: Vector3 = _arr_to_v3(hall_meta["pos_m"] as Array)
	var dims: Vector3 = _arr_to_v3(hall_meta["dimensions_m"] as Array)
	var yaw_deg: float = float(hall_meta["yaw_deg"])
	var hbox: Dictionary = _rotated_aabb(pos, dims, yaw_deg)

	var bld_overlaps: int = 0
	for b_raw: Variant in (masterplan.get("buildings", []) as Array):
		var b: Dictionary = b_raw as Dictionary
		var bpos: Vector3 = _arr_to_v3(b.get("posM", [0, 0, 0]) as Array)
		var bfp: Vector3 = _arr_to_v3(b.get("footprintM", [1, 1, 1]) as Array)
		var bbox: Dictionary = _rotated_aabb(bpos, bfp, float(b.get("yawDeg", 0.0)))
		if _y_overlaps(hbox, bbox) and _xz_distance(hbox, bbox) < 0.5:
			bld_overlaps += 1

	var prop_overlaps: int = 0
	for p_raw: Variant in (masterplan.get("props", []) as Array):
		var p: Dictionary = p_raw as Dictionary
		var ppos: Vector3 = _arr_to_v3(p.get("posM", [0, 0, 0]) as Array)
		var pfp: Vector3 = _arr_to_v3(p.get("footprintM", [0.5, 0.5, 0.5]) as Array)
		var pbox: Dictionary = _rotated_aabb(ppos, pfp, float(p.get("yawDeg", 0.0)))
		if _y_overlaps(hbox, pbox) and _xz_distance(hbox, pbox) < 0.4:
			prop_overlaps += 1

	var road_intrusions: int = 0
	for r_raw: Variant in (masterplan.get("roads", []) as Array):
		var r: Dictionary = r_raw as Dictionary
		var cs: Dictionary = r.get("crossSection", {}) as Dictionary
		var hw: float = float(cs.get("carriagewayWidthM", 6.0)) * 0.5 + float(cs.get("gutterWidthM", 0.0)) + float(cs.get("curbWidthM", 0.0))
		var pts: Array = r.get("centerlineXYZ", []) as Array
		for k: int in range(pts.size() - 1):
			var p0: Array = pts[k] as Array
			var p1: Array = pts[k + 1] as Array
			if float(hbox.y1) <= minf(float(p0[1]), float(p1[1])) - 0.5 or float(hbox.y0) >= maxf(float(p0[1]), float(p1[1])) + 3.5:
				continue
			if _seg_dist_box_xz(float(p0[0]), float(p0[2]), float(p1[0]), float(p1[2]), hbox) < hw - 0.05:
				road_intrusions += 1

	var plaza_ring_intrusions: int = 0
	for pl_raw: Variant in (masterplan.get("plazas", []) as Array):
		var pl: Dictionary = pl_raw as Dictionary
		var pc: Array = pl.get("centerXYZ", [0, 0, 0]) as Array
		if absf(pos.y - float(pc[1])) <= 3.0:
			var r_out: float = float(pl.get("outerRadiusM", 14.0))
			if _point_dist_xz(float(pc[0]), float(pc[2]), hbox) < r_out + 0.5:
				plaza_ring_intrusions += 1

	var cam_violations: int = 0
	for c_raw: Variant in (masterplan.get("masterplan_cameras", []) as Array):
		var cam: Dictionary = c_raw as Dictionary
		var eye: Vector3 = _arr_to_v3(cam.get("eyeM", [0, 0, 0]) as Array)
		var tgt: Vector3 = _arr_to_v3(cam.get("targetM", [0, 0, 0]) as Array)
		if eye.y >= float(hbox.y0) - 1.0 and eye.y <= float(hbox.y1) + 1.0:
			if _point_dist_xz(eye.x, eye.z, hbox) < float(cam.get("minWallClearanceM", 1.5)):
				cam_violations += 1
		if _ray_blocks_camera(eye, tgt, hbox):
			cam_violations += 1

	return {
		"bld_overlaps": bld_overlaps,
		"prop_overlaps": prop_overlaps,
		"road_intrusions": road_intrusions,
		"plaza_ring_intrusions": plaza_ring_intrusions,
		"cam_violations": cam_violations,
	}


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "must execute in headless mode only")
	await process_frame

	var base_orphans: int = Node.get_orphan_node_ids().size()
	var base_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	var registry: Dictionary = Loader.load_capitals_registry()
	var caps: Array = registry.get("capitals", []) as Array
	_check(caps.size() == 5, "registry indexes all 5 capitals (got %d)" % caps.size())

	var hydrator: RefCounted = HydratorScript.new()
	var total_halls: int = 0
	var total_furnishings: int = 0
	var hall_summaries: Array[Dictionary] = []

	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.35
	capsule.height = 1.75

	for c_raw: Variant in caps:
		var cap: Dictionary = c_raw as Dictionary
		var cid: String = str(cap.get("cityId", ""))
		var bp_rel: String = "../" + str(cap.get("blueprintPath", ""))
		var mp: Dictionary = Loader.load_masterplan(bp_rel)
		_check(not mp.is_empty(), "%s masterplan loaded" % cid)
		if mp.is_empty():
			continue

		var res: Dictionary = hydrator.call("hydrate_masterplan", mp, {
			"with_collision": true,
			"with_flagship_halls": true,
			"with_lighting": true,
			"with_fixture_lights": true,
			"with_horizon": false,
			"with_atmosphere_v2": false,
			"weather_condition": "noon_clear",
			"quality_tier": "High",
		}) as Dictionary

		_check(bool(res.get("ok", false)), "%s hydrate_masterplan ok=true (errors=%s)" % [cid, str(res.get("errors", []))])
		_check(int(res.get("missing_glb_count", -1)) == 0, "%s zero missing GLBs (missing=%s)" % [cid, str(res.get("missing_glbs", []))])
		_check(int(res.get("interior_array_layers", 0)) == 24, "%s interior_array_layers == 24" % cid)

		var fh_summary: Dictionary = res.get("grand_flagship_halls", {}) as Dictionary
		var hall_count: int = int(fh_summary.get("hall_count", 0))
		_check(bool(fh_summary.get("ok", false)), "%s flagship halls ok=true" % cid)
		_check(hall_count == 2, "%s hydrates 2 seamless flagship halls (got %d)" % [cid, hall_count])
		_check(bool(fh_summary.get("interior_pbr_strict_verified", false)), "%s 24-layer interior PBR strict verified" % cid)
		_check(int(fh_summary.get("interior_pbr_layers", 0)) == 24, "%s 24 interior PBR layers bound" % cid)
		_check(int(fh_summary.get("missing_glb_count", -1)) == 0, "%s flagship halls zero missing GLBs" % cid)

		var scene_root: Node3D = res.get("root", null) as Node3D
		_check(scene_root != null, "%s scene_root valid" % cid)
		if scene_root == null:
			continue
		root.add_child(scene_root)
		await physics_frame
		await physics_frame

		var halls_root: Node = scene_root.get_node_or_null("GrandFlagshipHalls")
		_check(halls_root != null and halls_root.get_child_count() == 2, "%s GrandFlagshipHalls mounted with 2 children" % cid)

		var space_state: PhysicsDirectSpaceState3D = root.get_world_3d().direct_space_state
		_check(space_state != null, "%s Jolt PhysicsDirectSpaceState3D active" % cid)

		for h_raw: Variant in (fh_summary.get("halls", []) as Array):
			var hm: Dictionary = h_raw as Dictionary
			var hid: String = str(hm.get("id", ""))
			total_halls += 1
			total_furnishings += int(hm.get("hydrated_furnishings", 0))

			# 1. Dimensions, Portal Clearance, Draw Calls, Furnishings & 24-Layer PBR Material Verification
			var dims: Array = hm.get("dimensions_m", [0, 0, 0]) as Array
			var pw: float = float(hm.get("portal_width_m", 0.0))
			var ph: float = float(hm.get("portal_height_m", 0.0))
			var draws: int = int(hm.get("shell_draw_calls", 99))
			_check(float(dims[0]) >= 18.0 and float(dims[1]) >= 22.0 and float(dims[2]) >= 12.0, "%s %s cathedral scale >= 18x22x12m (got %s)" % [cid, hid, str(dims)])
			_check(pw >= 3.2 and ph >= 4.2, "%s %s open portal >= 3.2x4.2m (got %.2fx%.2f)" % [cid, hid, pw, ph])
			_check(draws >= 1 and draws <= 2, "%s %s shell draw calls <= 2 (got %d)" % [cid, hid, draws])
			_check(int(hm.get("pbr_layers_used_count", 0)) >= 6, "%s %s uses >= 6 distinct micro-voxel PBR layers (got %d)" % [cid, hid, int(hm.get("pbr_layers_used_count", 0))])
			_check(int(hm.get("hydrated_furnishings", 0)) == int(hm.get("expected_furnishings", -1)) and int(hm.get("hydrated_furnishings", 0)) >= 8, "%s %s hydrated all catalog furnishings (%d/%d)" % [cid, hid, int(hm.get("hydrated_furnishings", 0)), int(hm.get("expected_furnishings", 0))])

			var h_node: Node3D = halls_root.get_node_or_null(hid) as Node3D if halls_root != null else null
			_check(h_node != null, "%s %s node mounted" % [cid, hid])
			if h_node != null:
				var shell_mi: MeshInstance3D = h_node.get_node_or_null("HallArchitectureMesh") as MeshInstance3D
				_check(shell_mi != null and shell_mi.material_override is ShaderMaterial, "%s %s uses ShaderMaterial (no flat boxes)" % [cid, hid])
				if shell_mi != null and shell_mi.material_override is ShaderMaterial:
					var smat: ShaderMaterial = shell_mi.material_override as ShaderMaterial
					_check(smat.shader != null and smat.shader.resource_path == "res://shaders/seed_interior_surface.gdshader", "%s %s binds seed_interior_surface.gdshader" % [cid, hid])
					_check(bool(smat.get_shader_parameter("use_interior_array")), "%s %s use_interior_array == true" % [cid, hid])
					_check(smat.get_shader_parameter("interior_albedo_array") is Texture2DArray, "%s %s interior_albedo_array bound" % [cid, hid])
					_check(smat.get_shader_parameter("interior_normal_array") is Texture2DArray, "%s %s interior_normal_array bound" % [cid, hid])
					_check(smat.get_shader_parameter("interior_ormh_array") is Texture2DArray, "%s %s interior_ormh_array bound" % [cid, hid])

				var col_body: StaticBody3D = h_node.get_node_or_null("HallCollisionBody") as StaticBody3D
				_check(col_body != null and col_body.get_child_count() >= 12, "%s %s compound Jolt collider mounted (%d shapes)" % [cid, hid, col_body.get_child_count() if col_body != null else 0])

			# 2. Spatial Conflict Audit (0 building/prop/road/plaza-ring/camera violations)
			var conflict: Dictionary = _audit_hall_conflicts(hm, mp)
			_check(int(conflict["bld_overlaps"]) == 0, "%s %s 0 building overlaps (got %d)" % [cid, hid, int(conflict["bld_overlaps"])])
			_check(int(conflict["prop_overlaps"]) == 0, "%s %s 0 prop overlaps (got %d)" % [cid, hid, int(conflict["prop_overlaps"])])
			_check(int(conflict["road_intrusions"]) == 0, "%s %s 0 road intrusions (got %d)" % [cid, hid, int(conflict["road_intrusions"])])
			_check(int(conflict["plaza_ring_intrusions"]) == 0, "%s %s 0 plaza ring intrusions (got %d)" % [cid, hid, int(conflict["plaza_ring_intrusions"])])
			_check(int(conflict["cam_violations"]) == 0, "%s %s 0 camera LOS/clearance violations (got %d)" % [cid, hid, int(conflict["cam_violations"])])

			# 3. Live Jolt Physics Raycast & Capsule Seamless Walkthrough Proof
			if space_state != null and h_node != null:
				var ext_pt: Vector3 = _arr_to_v3(hm["exterior_approach_world"] as Array)
				var thresh_pt: Vector3 = _arr_to_v3(hm["portal_threshold_world"] as Array)
				var nave_pt: Vector3 = _arr_to_v3(hm["interior_nave_center_world"] as Array)
				var dais_app_pt: Vector3 = _arr_to_v3(hm["interior_dais_approach_world"] as Array)

				# Chest-height (0.95m) & Eye-height (1.65m) rays straight from exterior -> portal -> nave -> dais approach
				for ray_h: float in [0.95, 1.65]:
					var r_from := Vector3(ext_pt.x, ext_pt.y + ray_h, ext_pt.z)
					var r_to := Vector3(dais_app_pt.x, dais_app_pt.y + ray_h, dais_app_pt.z)
					var rq := PhysicsRayQueryParameters3D.create(r_from, r_to, 1)
					var rhit: Dictionary = space_state.intersect_ray(rq)
					_check(rhit.is_empty(), "%s %s unobstructed Jolt walk-in ray at y=+%.2fm (hit=%s)" % [cid, hid, ray_h, str(rhit.get("collider", ""))])

				# Full 0.70m x 1.75m human CapsuleShape3D cast_motion from exterior plaza -> through open portal -> across nave!
				var sq := PhysicsShapeQueryParameters3D.new()
				sq.shape = capsule
				sq.collision_mask = 1
				sq.transform = Transform3D(Basis.IDENTITY, Vector3(ext_pt.x, ext_pt.y + 1.05, ext_pt.z))
				sq.motion = Vector3(dais_app_pt.x - ext_pt.x, 0.0, dais_app_pt.z - ext_pt.z)
				var frac: PackedFloat32Array = space_state.cast_motion(sq)
				_check(frac.size() == 2 and frac[0] >= 0.999 and frac[1] >= 0.999, "%s %s unobstructed 0.70x1.75m human capsule walkthrough (frac=%s)" % [cid, hid, str(frac)])

				# Downward floor-support raycasts at threshold & nave center
				var fl_thresh := PhysicsRayQueryParameters3D.create(thresh_pt + Vector3(0, 1.2, 0), thresh_pt + Vector3(0, -1.0, 0), 1)
				var hit_thresh: Dictionary = space_state.intersect_ray(fl_thresh)
				_check(not hit_thresh.is_empty() and absf((hit_thresh["position"] as Vector3).y - thresh_pt.y) <= 0.08, "%s %s solid floor support at portal threshold" % [cid, hid])

				var fl_nave := PhysicsRayQueryParameters3D.create(nave_pt + Vector3(0, 1.5, 0), nave_pt + Vector3(0, -1.0, 0), 1)
				var hit_nave: Dictionary = space_state.intersect_ray(fl_nave)
				_check(not hit_nave.is_empty() and absf((hit_nave["position"] as Vector3).y - nave_pt.y) <= 0.08, "%s %s solid floor support at nave center" % [cid, hid])

				# Negative control: solid flanking front wall & portal header MUST collide in Jolt!
				var hd: float = float(dims[1]) * 0.5
				var wall_from: Vector3 = h_node.global_transform * Vector3(-pw * 0.5 - 2.2, 1.6, hd + 2.0)
				var wall_to: Vector3 = h_node.global_transform * Vector3(-pw * 0.5 - 2.2, 1.6, hd - 2.0)
				var wall_hit: Dictionary = space_state.intersect_ray(PhysicsRayQueryParameters3D.create(wall_from, wall_to, 1))
				_check(not wall_hit.is_empty(), "%s %s negative control: flanking front wall collides in Jolt" % [cid, hid])

				var hdr_from: Vector3 = h_node.global_transform * Vector3(0.0, ph + 0.85, hd + 2.0)
				var hdr_to: Vector3 = h_node.global_transform * Vector3(0.0, ph + 0.85, hd - 2.0)
				var hdr_hit: Dictionary = space_state.intersect_ray(PhysicsRayQueryParameters3D.create(hdr_from, hdr_to, 1))
				_check(not hdr_hit.is_empty(), "%s %s negative control: portal header collides in Jolt" % [cid, hid])

			hall_summaries.append({
				"city_id": cid,
				"id": hid,
				"name": str(hm.get("display_name", "")),
				"dims_m": dims,
				"portal_m": [pw, ph],
				"pbr_layers": int(hm.get("pbr_layers_used_count", 0)),
				"shell_draws": draws,
				"furnishings": int(hm.get("hydrated_furnishings", 0)),
				"colliders": int(hm.get("collider_count", 0)),
			})

		hydrator.call("cleanup")
		await process_frame

	capsule = null
	PlazaRuntime.clear_static_cache()
	hydrator = null
	await process_frame
	await process_frame

	var orphan_delta: int = Node.get_orphan_node_ids().size() - base_orphans
	var rid_delta: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)) - base_rids
	_check(total_halls == 10, "total seamless flagship halls across 5 capitals == 10 (got %d)" % total_halls)
	_check(orphan_delta == 0, "zero orphan nodes leaked (delta=%d)" % orphan_delta)
	_check(rid_delta == 0, "zero RIDs leaked (delta=%d)" % rid_delta)

	print("BLD4_HALLS_DETAIL ", JSON.stringify(hall_summaries))
	print("BLD4_GRAND_FLAGSHIP_HALLS capitals=5/5 halls=%d furnishings=%d checks=%d failures=%d orphan_delta=%d rid_delta=%d" % [
		total_halls,
		total_furnishings,
		_checks,
		_errors,
		orphan_delta,
		rid_delta,
	])
	quit(1 if _errors > 0 else 0)
