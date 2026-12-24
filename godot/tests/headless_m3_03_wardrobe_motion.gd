extends SceneTree

## Headless verification suite for M3-03: runtime wearable cloth driver synced to a
## Skeleton3D through the frozen 10-pose library, distance LOD, teleport reset, the
## committed cloth-motion verdict snapshot, and zero orphan-node / mesh leaks.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_m3_03_wardrobe_motion.gd

const Driver := preload("res://scripts/wardrobe_motion/seed_wardrobe_motion_driver.gd")
const Verdicts := preload("res://scripts/wardrobe_motion/seed_wardrobe_motion_verdicts.gd")
const FIXTURE_PATH := "res://scripts/wardrobe_motion/cloth_motion_parity_fixture_v1.json"
const DT := 1.0 / 60.0

var _passed := 0
var _failed := 0
var _failures: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg := label if detail.is_empty() else "%s (%s)" % [label, detail]
		_failures.append(msg)
		printerr("FAIL: ", msg)


func _fixture() -> Dictionary:
	var f := FileAccess.open(FIXTURE_PATH, FileAccess.READ)
	if f == null:
		return {}
	var parsed: Variant = JSON.parse_string(f.get_as_text())
	return parsed if parsed is Dictionary else {}


func _build_skeleton(cage: Dictionary) -> Skeleton3D:
	var skel := Skeleton3D.new()
	skel.name = "WearableTestSkeleton"
	var parents: Dictionary = Verdicts.pose_library().get("boneParents", {})
	var bones: Dictionary = cage.get("bones", {})
	for name: String in Driver.WEARABLE_BONE_ORDER:
		if not bones.has(name):
			continue
		var origin := Driver._v3(bones[name]["origin_m"])
		var parent := str(parents.get(name, ""))
		var idx := skel.add_bone(name)
		if parent.is_empty():
			skel.set_bone_rest(idx, Transform3D(Basis(), origin))
		else:
			var pidx := skel.find_bone(parent)
			skel.set_bone_parent(idx, pidx)
			skel.set_bone_rest(idx, Transform3D(Basis(), origin - Driver._v3(bones[parent]["origin_m"])))
	skel.reset_bone_poses()
	return skel


func _apply_pose(skel: Skeleton3D, pose: Dictionary, s: float) -> void:
	skel.reset_bone_poses()
	var rots: Dictionary = pose.get("rotationsDeg", {})
	for name: Variant in rots.keys():
		var idx := skel.find_bone(str(name))
		if idx < 0:
			continue
		var r: Array = rots[name]
		var e := Vector3(deg_to_rad(float(r[0]) * s), deg_to_rad(float(r[1]) * s), deg_to_rad(float(r[2]) * s))
		skel.set_bone_pose_rotation(idx, Basis.from_euler(e, EULER_ORDER_YXZ).get_rotation_quaternion())


static func _smoothstep01(t: float) -> float:
	var x := clampf(t, 0.0, 1.0)
	return x * x * (3.0 - 2.0 * x)


func _hem_mean_z(driver: Node3D, cols: int) -> float:
	var n: int = driver.particle_count()
	var z := 0.0
	for i in range(n - cols, n):
		z += driver.particle_position(i).z
	return z / float(cols)


func _run() -> void:
	var orphan_before := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# --- Verdict snapshot and pose library ---
	Verdicts.clear_caches()
	var snap := Verdicts.snapshot()
	_check(str(snap.get("schema", "")) == "cloth_motion_verdicts_v1", "verdict snapshot schema")
	_check(Verdicts.is_fresh(), "verdict snapshot matches the pose library sha256")
	var pose_ids := Verdicts.pose_ids()
	_check(pose_ids.size() == 10, "10 sweep poses", str(pose_ids))
	_check(pose_ids == Array(snap.get("poses", []), TYPE_STRING, "", null), "snapshot pose order matches library")
	var items := Verdicts.item_ids()
	_check(items.size() == 64, "64 cloth_motion_unverified items carry a verdict", str(items.size()))
	var summary := Verdicts.summary()
	var total := 0
	for k: String in Verdicts.VERDICT_KINDS:
		total += int(summary["verdicts"][k])
	_check(total == 64, "verdict kinds partition the 64 items", str(summary))
	var consistent := true
	for item_id: String in items:
		var row: Dictionary = snap["items"][item_id]
		var verified: Array = row.get("verified_races", [])
		var fails: Dictionary = row.get("fail", {})
		for r: Variant in verified:
			if fails.has(r):
				consistent = false
		var v := str(row.get("verdict", ""))
		var expect := "motion_unevaluated"
		if not verified.is_empty() or not fails.is_empty():
			expect = "motion_verified_pass" if fails.is_empty() else ("motion_clip_fail" if verified.is_empty() else "motion_partial_pass")
		if v != expect:
			consistent = false
	_check(consistent, "verdicts agree with verified / failing race lists")
	var fixture := _fixture()
	var cases: Array = fixture.get("cases", [])
	_check(cases.size() == 2, "parity fixture cases load")
	if cases.size() < 2:
		_finish(orphan_before)
		return
	var pass_case: Dictionary = cases[0]
	var fail_case: Dictionary = cases[1]
	_check(Verdicts.is_motion_verified(pass_case["item_id"], pass_case["race_id"]), "fixture pass case is motion verified in the snapshot")
	_check(not Verdicts.is_motion_verified(fail_case["item_id"], fail_case["race_id"]), "fixture clip case is not motion verified")
	_check(not Verdicts.failures(fail_case["item_id"], fail_case["race_id"]).is_empty(), "fixture clip case lists failing poses")

	# --- Driver on a Skeleton3D built from the real steppe cage ---
	var cage: Dictionary = pass_case["cage"]
	var avatar := Node3D.new()
	avatar.name = "WearableAvatar"
	root.add_child(avatar)
	var skel := _build_skeleton(cage)
	avatar.add_child(skel)
	var driver: Node3D = Driver.new()
	driver.auto_step = false
	avatar.add_child(driver)
	var cols := 17
	var panel := Driver.build_cape_panel(cage, 0.7, cols, 15)
	var rep: Dictionary = driver.configure(skel, pass_case["item_id"], pass_case["race_id"], cage, panel)
	_check(bool(rep.get("ok", false)), "driver configures", str(rep))
	_check(int(rep.get("particles", 0)) == 255 and int(rep.get("pins", 0)) == cols, "parametric cape lattice", str(rep))
	_check(bool(rep.get("motion_verified", false)), "driver reports snapshot motion verification")
	var labels: Array[String] = driver.collider_labels()
	_check(labels.size() == 21 and labels.has("trapezius.L") and labels.has("upperArm.R") and labels.has("head"), "body collider set", str(labels))

	# --- 10-pose sweep through the live skeleton ---
	var solver := Verdicts.solver()
	var ambient := Driver._v3(solver.get("ambientWindMps", [0, 0, 0]))
	var all_finite := true
	var worst_drift := 0.0
	var idle_pen := {}
	var idle_hem_z := 0.0
	var gust_hem_z := 0.0
	for pose: Dictionary in Verdicts.pose_library()["poses"]:
		var pid := str(pose["id"])
		avatar.global_position = Vector3.ZERO
		_apply_pose(skel, pose, 0.0)
		driver.reset_to_pose()
		var wind: Variant = pose.get("windMps")
		driver.wind_mps = Driver._v3(wind) if wind is Array else ambient
		var blend := float(pose["blendS"])
		var frames := maxi(1, roundi((blend + float(pose["holdS"])) / DT))
		var vel := Driver._v3(pose["rootVelocityMps"])
		for f in range(1, frames + 1):
			var t := f * DT
			var s := _smoothstep01(t / blend) if blend > 0.0 else 1.0
			_apply_pose(skel, pose, s)
			avatar.global_position = vel * t * s
			var st: Dictionary = driver.step(DT, 3.0)
			all_finite = all_finite and bool(st.get("finite", false))
			worst_drift = maxf(worst_drift, float(st.get("max_pin_drift_m", 1.0)))
			if f == 1:
				_check(int(st.get("lod", -1)) == Driver.LOD_NEAR, "near LOD at 3 m", pid)
		if pid == "idle":
			idle_pen = driver.max_body_penetration_m()
			idle_hem_z = _hem_mean_z(driver, cols)
		elif pid == "wind_gust_back":
			gust_hem_z = _hem_mean_z(driver, cols)
	_check(all_finite, "all 10 poses stay finite")
	_check(worst_drift < 1e-4, "pins ride their skeleton bones exactly", "%f m" % worst_drift)
	_check(float(idle_pen.get("depth_m", 1.0)) < 0.005, "idle drape clears the body colliders", str(idle_pen))
	_check(gust_hem_z >= idle_hem_z - 0.005, "back gust presses the hem onto the body, never through it", "idle %.3f gust %.3f" % [idle_hem_z, gust_hem_z])

	# --- Wind sync: a head-on gust lifts the hem behind the body ---
	var idle_pose: Dictionary = Verdicts.pose_library()["poses"][0]
	avatar.global_position = Vector3.ZERO
	_apply_pose(skel, idle_pose, 0.0)
	driver.reset_to_pose()
	driver.wind_mps = Vector3(0.0, 0.0, -9.0)
	for f in 60:
		driver.step(DT, 3.0)
	var headwind_hem_z := _hem_mean_z(driver, cols)
	_check(headwind_hem_z < idle_hem_z - 0.05, "head-on wind streams the hem backward", "idle %.3f headwind %.3f" % [idle_hem_z, headwind_hem_z])
	driver.wind_mps = ambient

	# --- Distance LOD ---
	driver.reset_to_pose()
	var mid: Dictionary = driver.step(DT, 20.0)
	_check(int(mid["lod"]) == Driver.LOD_MID and int(mid["substeps"]) == 1, "mid LOD at 20 m", str(mid))
	var far: Dictionary = driver.step(DT, 80.0)
	_check(int(far["lod"]) == Driver.LOD_FAR and int(far["substeps"]) == 0, "far LOD at 80 m", str(far))
	_check(float(far["max_pin_drift_m"]) < 1e-5, "far LOD keeps exact pins")
	_check(Driver.lod_for_distance(NAN) == Driver.LOD_FAR and Driver.lod_for_distance(INF) == Driver.LOD_FAR, "non-finite distance falls back to far LOD")

	# --- Root velocity and teleport reset ---
	for f in 6:
		avatar.global_position = Vector3(0.0, 0.0, 0.1 * (f + 1))
		driver.step(DT, 3.0)
	_check(absf(driver.root_velocity_mps.z - 6.0) < 0.05, "root velocity synced from the skeleton", str(driver.root_velocity_mps))
	var resets_before: int = driver.teleport_resets
	avatar.global_position += Vector3(50.0, 0.0, 0.0)
	var tp: Dictionary = driver.step(DT, 3.0)
	_check(bool(tp.get("teleport", false)) and driver.teleport_resets == resets_before + 1, "teleport triggers a reset", str(tp))
	var after: Dictionary = driver.step(DT, 3.0)
	_check(bool(after["finite"]) and float(after["max_pin_drift_m"]) < 1e-4, "post-teleport step is finite with exact pins")
	_check(driver.max_body_penetration_m()["depth_m"] < 0.02, "post-teleport drape is not left inside the body", str(driver.max_body_penetration_m()))

	# --- Leak checks ---
	var mesh_node: Node = driver.get_node_or_null("WearableClothMesh")
	_check(mesh_node is MeshInstance3D, "driver owns one render mesh child")
	driver.release()
	driver.release()
	_check(driver.particle_count() == 0 and driver.get_child_count() == 0, "release clears buffers and the mesh child")
	avatar.queue_free()
	await process_frame
	await process_frame
	_finish(orphan_before)


func _finish(orphan_before: int) -> void:
	var orphan_delta := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - orphan_before
	_check(orphan_delta == 0, "zero orphan nodes after teardown", str(orphan_delta))
	print("M3-03 wardrobe motion verification: passed=%d failed=%d orphan_delta=%d" % [_passed, _failed, orphan_delta])
	print("  verdicts=", Verdicts.summary())
	for msg: String in _failures:
		print("  FAIL ", msg)
	quit(0 if _failed == 0 else 1)
