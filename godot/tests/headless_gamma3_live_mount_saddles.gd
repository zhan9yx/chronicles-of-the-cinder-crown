extends SceneTree

## Headless Acceptance Gate: ORCH-GAMMA-3 Live Decoupled Mount Saddle Wiring & Traversal Feel.
##
## Proves end-to-end live integration of `SeedMountSaddleRuntime` into `PlayerController`:
##   1. Catalog Parity: All 115 bare-back decoupled mounts in `mount_saddle_catalog.v1.json`
##      load cleanly through `PlayerController` -> `SeedMountSaddleRuntime` (0 baked saddles).
##   2. Species/Demihuman Policy: V7 `AvatarRig` humanoids, race IDs, demihuman IDs, and
##      non-rideable critters are strictly rejected as mount or saddle targets.
##   3. Live Hot-Swap & V7 Pelvis Socket Alignment: Bareback -> plain leather scout ->
##      caravan pack -> armored war barding -> cultural saddles -> bareback on equine,
##      single-hump camel, double-hump camel, and mammoth rigs with a real V7 `AvatarRig`
##      pelvis locked to the exact `rider_seat` socket (< 0.002m error, 0 clipping, 0 float)
##      including animated torso heave/pitch lockstep.
##   4. Mounted Traversal Feel: Walk/trot/gallop gait tiers, stamina drain & recovery,
##      gallop FOV kick, speed-scaled turn inertia, mounted jump, and slope pitch/roll alignment.
##   5. Safe Dismount Clearance: Flat ground, wall-blocked left side -> automatic clear right side,
##      20-deg sloped terrain (never under terrain), and boxed-in fail-closed protection.
##   6. Zero Leaks: `orphan_delta == 0`, `node_delta == 0`, `rid_delta == 0` across teardown
##      and 24-swap stress cycles.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_gamma3_live_mount_saddles.gd

const PlayerScript := preload("res://scripts/player_controller.gd")
const SaddleRuntimeScript := preload("res://scripts/seed_mount_saddle_runtime.gd")
const AvatarRigScript := preload("res://scripts/avatar_rig.gd")

var _passed: int = 0
var _failed: int = 0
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
		printerr("[FAIL] " + msg)


func _orphans() -> int:
	return int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))


func _nodes() -> int:
	return int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT))


func _render_objs() -> int:
	return int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))


func _resources() -> int:
	return int(Performance.get_monitor(Performance.OBJECT_RESOURCE_COUNT))


func _build_test_player(with_v7_rig: bool = true) -> PlayerScript:
	var player: PlayerScript = PlayerScript.new() as PlayerScript
	player.name = "Gamma3Player"

	var col := CollisionShape3D.new()
	col.name = "CollisionShape3D"
	var cap := CapsuleShape3D.new()
	cap.radius = 0.34
	cap.height = 1.76
	col.shape = cap
	col.position = Vector3(0.0, 0.88, 0.0)
	player.add_child(col)

	var arm := SpringArm3D.new()
	arm.name = "SpringArm3D"
	arm.position = Vector3(0.0, 1.62, 0.0)
	var cam := Camera3D.new()
	cam.name = "Camera3D"
	arm.add_child(cam)
	player.add_child(arm)

	if with_v7_rig:
		var avatar_vis := Node3D.new()
		avatar_vis.name = "AvatarVisual"
		var v7: Node3D = AvatarRigScript.new() as Node3D
		v7.name = "HeroV7Rig"
		avatar_vis.add_child(v7)
		player.add_child(avatar_vis)

	return player


func _build_rigged_mount(mount_id: String, bone_name: String, bone_pivot: Vector3) -> Node3D:
	var m := Node3D.new()
	m.name = mount_id
	m.set_meta("asset_id", mount_id)
	var bone := Node3D.new()
	bone.name = bone_name
	bone.position = bone_pivot
	m.add_child(bone)
	return m


func _build_static_box(node_name: String, size: Vector3, pos: Vector3, rot_deg: Vector3 = Vector3.ZERO) -> StaticBody3D:
	var body := StaticBody3D.new()
	body.name = node_name
	body.position = pos
	body.rotation_degrees = rot_deg
	var col := CollisionShape3D.new()
	var box := BoxShape3D.new()
	box.size = size
	col.shape = box
	body.add_child(col)
	return body


func _run() -> void:
	await process_frame

	# Warm static caches once so leak baselines measure true per-instance leaks
	var warmup_player := _build_test_player(true)
	root.add_child(warmup_player)
	await process_frame
	var warmup_mount := _build_rigged_mount("crt_steppe_painted_mustang_stallion", "torso", Vector3(0.0, 1.0, 0.0))
	root.add_child(warmup_mount)
	await process_frame
	warmup_player.mount_creature(warmup_mount, "crt_steppe_painted_mustang_stallion", "saddle_leather_scout")
	warmup_player.remove_mount_saddle()
	warmup_player.dismount_creature(true)
	root.remove_child(warmup_mount)
	warmup_mount.free()
	root.remove_child(warmup_player)
	warmup_player.free()
	await process_frame
	await process_frame

	var baseline_orphans := _orphans()
	var baseline_nodes := _nodes()
	var baseline_render_objs := _render_objs()

	# Create main live test player with canonical V7 AvatarRig
	var player := _build_test_player(true)
	root.add_child(player)
	await process_frame

	# =========================================================================
	# 1. Live Runtime Binding & Full Catalog Parity (All 115 Bare-Back Mounts)
	# =========================================================================
	var rt: SaddleRuntimeScript = player.get_mount_saddle_runtime()
	_check(rt != null and rt is SaddleRuntimeScript, "PlayerController exposes live SeedMountSaddleRuntime")
	var catalog: Dictionary = rt.load_catalog()
	var mounts: Array = catalog.get("mounts", [])
	var saddle_ids: Array[String] = player.list_available_saddles()
	var mount_ids: Array[String] = player.list_available_mounts()
	_check(mounts.size() == 115, "Catalog exposes all 115 bare-back mounts", "got=%d" % mounts.size())
	_check(mount_ids.size() == 115, "PlayerController.list_available_mounts returns all 115 mounts", "got=%d" % mount_ids.size())
	_check(saddle_ids.size() == 8, "PlayerController.list_available_saddles returns all 8 saddles", "got=%d" % saddle_ids.size())

	var all_bare_verified := 0
	var all_mounted_ok := 0
	var max_catalog_align_err := 0.0
	for m_raw: Variant in mounts:
		var m_rec: Dictionary = m_raw as Dictionary
		var mid: String = str(m_rec.get("id", ""))
		if not bool(m_rec.get("hasBakedSaddle", true)):
			all_bare_verified += 1
		var sock: Dictionary = m_rec.get("mountSaddleSocket", {}) as Dictionary
		var bone_name: String = str(sock.get("torsoBoneName", "torso"))
		var anchor_arr: Array = sock.get("anchorLocal", [0.0, 0.25, 0.0]) as Array
		var back_y: float = float(sock.get("torsoBackY", 1.2))
		var pivot_y: float = maxf(0.2, back_y - float(anchor_arr[1]))
		var def_saddle: String = str(sock.get("defaultSaddleId", "saddle_leather_scout"))

		var m_node := _build_rigged_mount(mid, bone_name, Vector3(0.0, pivot_y, 0.0))
		root.add_child(m_node)
		var m_res: Dictionary = player.mount_creature(m_node, mid)
		var eq_res: Dictionary = player.equip_mount_saddle(def_saddle)
		var align: Dictionary = player.get_rider_seat_alignment()
		var err: float = float(align.get("alignment_error_m", 99.0))
		max_catalog_align_err = maxf(max_catalog_align_err, err)
		var rem_res: Dictionary = player.remove_mount_saddle()
		var dm_res: Dictionary = player.dismount_creature(true)
		if (
			bool(m_res.get("ok", false))
			and bool(eq_res.get("ok", false))
			and bool(rem_res.get("ok", false))
			and bool(dm_res.get("ok", false))
			and err < 0.002
			and not bool(align.get("clipping_into_back", true))
			and not bool(align.get("floating_above_seat", true))
		):
			all_mounted_ok += 1
		root.remove_child(m_node)
		m_node.free()

	_check(all_bare_verified == 115, "All 115 catalog mounts are bare-back decoupled (hasBakedSaddle == false)", "bare=%d/115" % all_bare_verified)
	_check(all_mounted_ok == 115, "All 115 catalog mounts mount + equip default saddle + align V7 pelvis + strip + dismount cleanly", "ok=%d/115 max_err=%.5f" % [all_mounted_ok, max_catalog_align_err])

	# =========================================================================
	# 2. 2026-12-30 Species / Demihuman Policy Enforcement
	# =========================================================================
	var fake_v7: Node3D = AvatarRigScript.new() as Node3D
	fake_v7.name = "UnauthorizedHumanoidMount"
	root.add_child(fake_v7)
	await process_frame
	var rej_v7_mount: Dictionary = player.mount_creature(fake_v7)
	_check(not bool(rej_v7_mount.get("ok", true)) and str(rej_v7_mount.get("reason", "")) == "humanoid_rig_forbidden_as_mount",
		"V7 AvatarRig strictly rejected as mount target", str(rej_v7_mount))
	var rej_v7_saddle: Dictionary = player.equip_mount_saddle("saddle_leather_scout", fake_v7)
	_check(not bool(rej_v7_saddle.get("ok", true)) and str(rej_v7_saddle.get("reason", "")) == "humanoid_rig_forbidden_as_mount",
		"V7 AvatarRig strictly rejected for saddle attachment", str(rej_v7_saddle))
	root.remove_child(fake_v7)
	fake_v7.free()

	var fake_demi := _build_rigged_mount("demihuman_beastkin_npc", "torso", Vector3(0.0, 0.9, 0.0))
	root.add_child(fake_demi)
	var rej_demi: Dictionary = player.mount_creature(fake_demi, "race_morningstar_human")
	_check(not bool(rej_demi.get("ok", true)) and str(rej_demi.get("reason", "")) == "humanoid_rig_forbidden_as_mount",
		"Playable race/demihuman ID strictly rejected as mount", str(rej_demi))
	root.remove_child(fake_demi)
	fake_demi.free()

	var sparrow := _build_rigged_mount("c2_fauna_tree_sparrow", "torso", Vector3(0.0, 0.1, 0.0))
	root.add_child(sparrow)
	var rej_sparrow: Dictionary = player.mount_creature(sparrow, "c2_fauna_tree_sparrow")
	_check(not bool(rej_sparrow.get("ok", true)), "Non-rideable small critter rejected", str(rej_sparrow))
	root.remove_child(sparrow)
	sparrow.free()

	# =========================================================================
	# 3. Live Hot-Swap (Bareback <-> Leather <-> Pack <-> War Barding <-> Cultural <-> Bareback)
	#    + Exact V7 Pelvis Alignment + Animated Torso Lockstep + Signal Verification
	# =========================================================================
	var mount_signals: Array[Array] = []
	var saddle_signals: Array[Array] = []
	var gait_signals: Array[Array] = []
	player.mount_state_changed.connect(func(mounted: bool, mid: String, sid: String) -> void:
		mount_signals.append([mounted, mid, sid]))
	player.mount_saddle_changed.connect(func(mid: String, prev_s: String, next_s: String) -> void:
		saddle_signals.append([mid, prev_s, next_s]))
	player.mount_gait_changed.connect(func(prev_g: int, next_g: int, spd: float) -> void:
		gait_signals.append([prev_g, next_g, spd]))

	var archetypes := [
		{"id": "crt_steppe_painted_mustang_stallion", "bone": "torso", "pivot": Vector3(0.0, 1.02, 0.0), "override": {}},
		{"id": "mnt_des_caravan_dromedary_camel", "bone": "spine", "pivot": Vector3(0.0, 1.15, 0.0), "override": {}},
		{"id": "c6_mnt_twin_hump_pack_camel", "bone": "torso", "pivot": Vector3(0.0, 1.10, 0.0), "override": {"humpType": "double", "humpClearance": 0.16}},
		{"id": "crt_alpine_frost_mammoth_bull", "bone": "torso", "pivot": Vector3(0.0, 1.45, 0.0), "override": {}},
	]
	var swap_sequence: Array[String] = [
		"saddle_leather_scout",
		"saddle_caravan_pack",
		"saddle_morningstar_knight",
		"saddle_silverwoods_elven",
		"saddle_copperanvil_iron",
		"saddle_frostgate_fur",
		"saddle_steppe_nomad",
		"saddle_noble_ceremonial",
	]

	for arch: Dictionary in archetypes:
		var mid: String = str(arch["id"])
		var bname: String = str(arch["bone"])
		var m_node := _build_rigged_mount(mid, bname, arch["pivot"] as Vector3)
		m_node.position = Vector3(4.0, 0.0, -3.0)
		root.add_child(m_node)
		await process_frame

		var m_bare: Dictionary = player.mount_creature(m_node, mid, "", arch["override"] as Dictionary)
		_check(bool(m_bare.get("ok", false)) and bool(m_bare.get("is_bareback", false)), "Mounted %s bareback" % mid)
		_check(player.is_mounted() and player.get_mounted_id() == mid, "Active mount state reports %s" % mid)
		_check(player.get_mounted_saddle_id().is_empty(), "Bareback mount reports empty saddle ID on %s" % mid)
		_check(str(player.resolve_player_action_state().get("base_locomotion", "")) == "mount_ride", "Mounted base locomotion resolves to mount_ride on %s" % mid)

		var bare_align: Dictionary = player.get_rider_seat_alignment()
		var bare_pelvis_y: float = (bare_align["rider_pelvis_world"] as Vector3).y
		var dorsal_y: float = (bare_align["dorsal_back_world"] as Vector3).y
		_check(float(bare_align["alignment_error_m"]) < 0.002, "Bareback V7 pelvis locked to seat on %s" % mid, "err=%.5f" % float(bare_align["alignment_error_m"]))
		_check(bare_pelvis_y > dorsal_y and not bool(bare_align["clipping_into_back"]), "Bareback V7 pelvis sits cleanly above dorsal back on %s" % mid)

		var leather_y := 0.0
		var pack_y := 0.0
		for sid: String in swap_sequence:
			var sw_res: Dictionary = player.equip_mount_saddle(sid)
			_check(bool(sw_res.get("ok", false)), "Hot-swapped %s onto %s" % [sid, mid])
			_check(player.get_mounted_saddle_id() == sid, "Active saddle matches %s on %s" % [sid, mid])
			var al: Dictionary = player.get_rider_seat_alignment()
			var py: float = (al["rider_pelvis_world"] as Vector3).y
			_check(float(al["alignment_error_m"]) < 0.002, "V7 pelvis locked to %s seat on %s" % [sid, mid], "err=%.5f" % float(al["alignment_error_m"]))
			_check(not bool(al["clipping_into_back"]) and not bool(al["floating_above_seat"]), "Zero clipping/floating with %s on %s" % [sid, mid])
			if sid == "saddle_leather_scout":
				leather_y = py
			elif sid == "saddle_caravan_pack":
				pack_y = py

		_check(leather_y > bare_pelvis_y + 0.03, "Leather saddle lifts V7 pelvis cleanly above bareback on %s" % mid, "bare=%.3f leather=%.3f" % [bare_pelvis_y, leather_y])
		_check(pack_y > leather_y + 0.015, "Caravan pack saddle lifts V7 pelvis cleanly above scout leather on %s" % mid, "leather=%.3f pack=%.3f" % [leather_y, pack_y])

		# Animated torso bone heave & pitch lockstep check
		var torso_bone: Node3D = m_node.get_node(bname) as Node3D
		var pre_heave_pelvis: Vector3 = (player.get_rider_seat_alignment()["rider_pelvis_world"] as Vector3)
		torso_bone.position.y += 0.14
		torso_bone.rotation.x += 0.18
		var post_align: Dictionary = player.sync_mounted_rider_seat()
		var post_heave_pelvis: Vector3 = post_align["rider_pelvis_world"] as Vector3
		_check(post_heave_pelvis.distance_to(pre_heave_pelvis) > 0.08, "V7 rider pelvis follows animated torso heave on %s" % mid)
		_check(float(post_align["alignment_error_m"]) < 0.002, "V7 pelvis stays locked during torso heave on %s" % mid, "err=%.5f" % float(post_align["alignment_error_m"]))

		# Strip back to bareback
		var strip_res: Dictionary = player.remove_mount_saddle()
		_check(bool(strip_res.get("ok", false)) and bool(strip_res.get("is_bareback", false)), "Stripped saddle back to bareback on %s" % mid)
		_check(torso_bone.get_child_count() == 0, "Zero saddle child nodes left on %s torso after strip" % mid)

		var dm_res: Dictionary = player.dismount_creature(true)
		_check(bool(dm_res.get("ok", false)) and not player.is_mounted(), "Dismounted %s cleanly" % mid)
		root.remove_child(m_node)
		m_node.free()

	_check(mount_signals.size() >= 8, "mount_state_changed signals fired across mount/swap/dismount", "count=%d" % mount_signals.size())
	_check(saddle_signals.size() >= 32, "mount_saddle_changed signals fired across saddle swaps", "count=%d" % saddle_signals.size())

	# =========================================================================
	# 4. Stress Cycle for Zero RID & Zero Resource Leaks (24 Consecutive Swaps)
	# =========================================================================
	var stress_mount := _build_rigged_mount("crt_steppe_painted_mustang_stallion", "torso", Vector3(0.0, 1.02, 0.0))
	root.add_child(stress_mount)
	await process_frame
	player.mount_creature(stress_mount, "crt_steppe_painted_mustang_stallion")
	player.equip_mount_saddle("saddle_leather_scout")
	player.remove_mount_saddle()
	await process_frame
	var res_before_stress := _resources()
	var render_before_stress := _render_objs()
	var orphans_before_stress := _orphans()
	for cycle: int in range(3):
		for sid: String in swap_sequence:
			player.equip_mount_saddle(sid)
		player.remove_mount_saddle()
	await process_frame
	var res_delta_stress := _resources() - res_before_stress
	var render_delta_stress := _render_objs() - render_before_stress
	var orphan_delta_stress := _orphans() - orphans_before_stress
	_check(orphan_delta_stress == 0, "Zero orphan leaks across 24 hot-swaps", "delta=%d" % orphan_delta_stress)
	_check(render_delta_stress == 0, "Zero render object / RID leaks across 24 hot-swaps", "delta=%d" % render_delta_stress)
	_check(res_delta_stress <= 0, "Zero leaked ArrayMesh/Material resources across 24 hot-swaps", "res_delta=%d" % res_delta_stress)

	# =========================================================================
	# 5. Mounted Traversal Feel: Walk/Trot/Gallop/Jump, Turn Inertia, Slope Alignment
	# =========================================================================
	player.equip_mount_saddle("saddle_leather_scout")
	player.set_camera_orbit(0.0, -6.0, 4.5)
	player.global_position = Vector3.ZERO
	var base_fov: float = player.get_camera_fov()

	# Walk gait
	var walk_res: Dictionary = {}
	for _i: int in range(20):
		walk_res = player.step_mounted_locomotion(Vector2(0.0, -1.0), "walk", false, 0.05, Vector3.UP, 1)
	var walk_spd := float(walk_res.get("speed_mps", 0.0))
	var walk_turn_rate := float(walk_res.get("effective_turn_rate_rad_s", 0.0))
	_check(str(walk_res.get("gait_name", "")) == "walk" and walk_spd > 3.5, "Mounted walk gait engages smoothly", "gait=%s spd=%.2f" % [str(walk_res.get("gait_name", "")), walk_spd])

	# Trot gait
	var trot_res: Dictionary = {}
	for _i: int in range(25):
		trot_res = player.step_mounted_locomotion(Vector2(0.0, -1.0), "trot", false, 0.05, Vector3.UP, 1)
	var trot_spd := float(trot_res.get("speed_mps", 0.0))
	_check(str(trot_res.get("gait_name", "")) == "trot" and trot_spd > walk_spd + 2.0, "Mounted trot gait exceeds walk speed", "walk=%.2f trot=%.2f" % [walk_spd, trot_spd])

	# Gallop gait + stamina drain + FOV kick + turn inertia reduction
	var stam_before_gallop: float = float(trot_res.get("mount_stamina", 100.0))
	var gallop_res: Dictionary = {}
	for _i: int in range(30):
		gallop_res = player.step_mounted_locomotion(Vector2(0.0, -1.0), "gallop", false, 0.05, Vector3.UP, 1)
	var gallop_spd := float(gallop_res.get("speed_mps", 0.0))
	var gallop_turn_rate := float(gallop_res.get("effective_turn_rate_rad_s", 99.0))
	var stam_after_gallop: float = float(gallop_res.get("mount_stamina", 100.0))
	var gallop_fov: float = player.get_camera_fov()
	_check(str(gallop_res.get("gait_name", "")) == "gallop" and gallop_spd > trot_spd + 3.0, "Mounted gallop gait exceeds trot speed", "trot=%.2f gallop=%.2f" % [trot_spd, gallop_spd])
	_check(stam_after_gallop < stam_before_gallop - 5.0, "Galloping drains mount stamina", "before=%.1f after=%.1f" % [stam_before_gallop, stam_after_gallop])
	_check(gallop_fov > base_fov + 2.0, "Galloping applies dynamic FOV boost", "base=%.1f gallop=%.1f" % [base_fov, gallop_fov])
	_check(gallop_turn_rate < walk_turn_rate * 0.72, "Turn inertia scales down cleanly at gallop vs walk", "walk_tr=%.2f gallop_tr=%.2f" % [walk_turn_rate, gallop_turn_rate])
	_check(gait_signals.size() >= 3, "mount_gait_changed fired across gait transitions", "count=%d" % gait_signals.size())

	# Slope pitch (22-deg uphill facing -Z -> normal tilted toward +Z)
	var slope_angle := deg_to_rad(22.0)
	var uphill_normal := Vector3(0.0, cos(slope_angle), sin(slope_angle)).normalized()
	var slope_res: Dictionary = {}
	for _i: int in range(20):
		slope_res = player.step_mounted_locomotion(Vector2(0.0, -1.0), "trot", false, 0.05, uphill_normal, 1)
	var slope_align: Dictionary = slope_res.get("seat_alignment", {}) as Dictionary
	_check(float(slope_res.get("slope_pitch_rad", 0.0)) > 0.25, "Mount pitches upward cleanly on 22-deg uphill slope", "pitch_rad=%.3f" % float(slope_res.get("slope_pitch_rad", 0.0)))
	_check(float(slope_align.get("alignment_error_m", 99.0)) < 0.002, "V7 rider pelvis remains locked on 22-deg uphill slope", "err=%.5f" % float(slope_align.get("alignment_error_m", 99.0)))

	# Cross-slope roll (16-deg side bank)
	var roll_angle := deg_to_rad(16.0)
	var bank_normal := Vector3(sin(roll_angle), cos(roll_angle), 0.0).normalized()
	var bank_res: Dictionary = {}
	for _i: int in range(20):
		bank_res = player.step_mounted_locomotion(Vector2(0.0, -1.0), "trot", false, 0.05, bank_normal, 1)
	_check(absf(float(bank_res.get("slope_roll_rad", 0.0))) > 0.16, "Mount rolls cleanly on 16-deg cross-slope", "roll_rad=%.3f" % float(bank_res.get("slope_roll_rad", 0.0)))

	# Mounted jump
	var jump_res: Dictionary = player.step_mounted_locomotion(Vector2(0.0, -1.0), "trot", true, 0.05, Vector3.UP, 1)
	_check(bool(jump_res.get("jumped", false)) and str(jump_res.get("gait_name", "")) == "airborne" and player.velocity.y > 4.0,
		"Mounted jump launches cleanly into airborne gait", "vy=%.2f gait=%s" % [player.velocity.y, str(jump_res.get("gait_name", ""))])

	# Regression check: buffered jump while airborne must decay and expire after input_buffer_window_sec
	player.buffer_input_action("jump", 0.14)
	_check(player.has_buffered_input("jump"), "Mounted jump buffer initially active")
	for _i: int in range(4):
		player.step_mounted_locomotion(Vector2(0.0, -1.0), "trot", false, 0.05, Vector3.UP, 0)
	_check(not player.has_buffered_input("jump"), "Expired mounted jump buffer clears cleanly after 0.20s airborne")
	var land_after_expired: Dictionary = player.step_mounted_locomotion(Vector2(0.0, -1.0), "trot", false, 0.05, Vector3.UP, 1)
	_check(not bool(land_after_expired.get("jumped", true)), "No unintended delayed auto-jump on landing after buffer expiry")

	# Regression check: fresh jump buffer within window while truly airborne (coyote == 0) fires on landing
	for _i: int in range(4):
		player.step_mounted_locomotion(Vector2(0.0, -1.0), "trot", false, 0.05, Vector3.UP, 0)
	player.buffer_input_action("jump", 0.14)
	var midair_step: Dictionary = player.step_mounted_locomotion(Vector2(0.0, -1.0), "trot", false, 0.05, Vector3.UP, 0)
	_check(not bool(midair_step.get("jumped", true)) and player.has_buffered_input("jump"), "Fresh jump buffer stays queued while airborne past coyote")
	var land_within_buf: Dictionary = player.step_mounted_locomotion(Vector2(0.0, -1.0), "trot", false, 0.05, Vector3.UP, 1)
	_check(bool(land_within_buf.get("jumped", false)), "Fresh mounted jump buffer fires cleanly on landing")

	# Regression check: _player_action_elapsed advances without double-ticking + root scale preserved
	var scaled_mount := _build_rigged_mount("crt_steppe_painted_mustang_stallion", "torso", Vector3(0.0, 1.02, 0.0))
	scaled_mount.scale = Vector3(1.15, 1.15, 1.15)
	root.add_child(scaled_mount)
	await process_frame
	player.mount_creature(scaled_mount, "crt_steppe_painted_mustang_stallion", "saddle_leather_scout")
	var elapsed_before: float = float(player.get("_player_action_elapsed"))
	player.step_mounted_locomotion(Vector2.ZERO, "walk", false, 0.10, Vector3.UP, 1)
	var elapsed_delta: float = float(player.get("_player_action_elapsed")) - elapsed_before
	_check(absf(elapsed_delta - 0.06) < 0.005, "Mounted _player_action_elapsed advances at exact 0.6x idle rate (no double tick)", "delta=%.4f" % elapsed_delta)
	var post_scale: Vector3 = scaled_mount.global_transform.basis.get_scale()
	_check(post_scale.distance_to(Vector3(1.15, 1.15, 1.15)) < 0.002, "Scaled mount preserves root scale across mounted updates", "scale=%s" % str(post_scale))
	player.dismount_creature(true)
	root.remove_child(scaled_mount)
	scaled_mount.free()

	# Dismount stress mount
	player.dismount_creature(true)
	root.remove_child(stress_mount)
	stress_mount.free()

	# =========================================================================
	# 6. Safe Dismount Clearance Checks (Flat, Wall-Blocked, Sloped Ground, Boxed-In)
	# =========================================================================
	var arena := Node3D.new()
	arena.name = "DismountArena"
	root.add_child(arena)
	var flat_floor := _build_static_box("FlatFloor", Vector3(40.0, 1.0, 40.0), Vector3(0.0, -0.5, 0.0))
	arena.add_child(flat_floor)

	var dismount_mount := _build_rigged_mount("cfam_horse_saddle_domestic", "torso", Vector3(0.0, 1.20, 0.0))
	dismount_mount.position = Vector3(0.0, 0.0, 0.0)
	arena.add_child(dismount_mount)
	await physics_frame
	await physics_frame

	# 6a. Flat unobstructed ground -> left-side dismount on ground (y >= 0)
	player.mount_creature(dismount_mount, "cfam_horse_saddle_domestic", "saddle_leather_scout")
	await physics_frame
	var dm_flat: Dictionary = player.dismount_creature(false)
	var flat_pos: Vector3 = dm_flat.get("dismount_position", Vector3.ZERO) as Vector3
	_check(bool(dm_flat.get("ok", false)) and str(dm_flat.get("dismount_side", "")) == "left", "Flat unobstructed dismount chooses preferred left side", str(dm_flat))
	_check(flat_pos.y >= -0.01 and flat_pos.distance_to(Vector3.ZERO) >= 0.85, "Flat dismount lands cleanly beside mount on ground", "pos=%s" % str(flat_pos))

	# 6b. Wall blocking left side (+X in mount +Z forward frame) -> automatically chooses right side (-X)
	var left_wall := _build_static_box("LeftWall", Vector3(1.0, 4.0, 6.0), Vector3(1.05, 2.0, 0.0))
	arena.add_child(left_wall)
	await physics_frame
	await physics_frame
	dismount_mount.position = Vector3(0.0, 0.0, 0.0)
	dismount_mount.rotation = Vector3.ZERO
	player.mount_creature(dismount_mount, "cfam_horse_saddle_domestic")
	await physics_frame
	var dm_wall: Dictionary = player.dismount_creature(false)
	var wall_pos: Vector3 = dm_wall.get("dismount_position", Vector3.ZERO) as Vector3
	_check(bool(dm_wall.get("ok", false)) and str(dm_wall.get("dismount_side", "")) == "right",
		"Wall on left side redirects dismount safely to right side", str(dm_wall))
	_check(wall_pos.x < -0.5, "Right-side dismount avoids left wall cleanly", "pos=%s" % str(wall_pos))

	# 6c. Sloped terrain dismount (20-deg ramp rising along +X) -> never under terrain
	var slope_fn := func(x: float, _z: float) -> float:
		return maxf(0.0, (x - 10.0) * tan(deg_to_rad(20.0)))
	var ramp_box := _build_static_box("SlopeRamp", Vector3(10.0, 0.6, 10.0), Vector3(14.0, 1.15, 0.0), Vector3(0.0, 0.0, 20.0))
	arena.add_child(ramp_box)
	await physics_frame
	await physics_frame
	dismount_mount.position = Vector3(13.0, slope_fn.call(13.0, 0.0), 0.0)
	dismount_mount.rotation = Vector3.ZERO
	player.mount_creature(dismount_mount, "cfam_horse_saddle_domestic")
	await physics_frame
	var dm_slope: Dictionary = player.dismount_creature(false, slope_fn)
	var slope_pos: Vector3 = dm_slope.get("dismount_position", Vector3.ZERO) as Vector3
	var ground_at_slope: float = float(slope_fn.call(slope_pos.x, slope_pos.z))
	_check(bool(dm_slope.get("ok", false)), "Sloped ground dismount succeeds cleanly", str(dm_slope))
	_check(slope_pos.y >= ground_at_slope - 0.01, "Sloped dismount never lands under terrain", "y=%.3f ground=%.3f" % [slope_pos.y, ground_at_slope])

	# 6d. Completely boxed-in mount -> non-forced dismount fails closed safely (never inside wall)
	var box_center := Vector3(-12.0, 0.0, 0.0)
	arena.add_child(_build_static_box("BoxLeft", Vector3(0.8, 4.0, 4.0), box_center + Vector3(0.95, 2.0, 0.0)))
	arena.add_child(_build_static_box("BoxRight", Vector3(0.8, 4.0, 4.0), box_center + Vector3(-0.95, 2.0, 0.0)))
	arena.add_child(_build_static_box("BoxFront", Vector3(4.0, 4.0, 0.8), box_center + Vector3(0.0, 2.0, 1.05)))
	arena.add_child(_build_static_box("BoxBack", Vector3(4.0, 4.0, 0.8), box_center + Vector3(0.0, 2.0, -1.05)))
	await physics_frame
	await physics_frame
	dismount_mount.position = box_center
	dismount_mount.rotation = Vector3.ZERO
	player.mount_creature(dismount_mount, "cfam_horse_saddle_domestic")
	await physics_frame
	var dm_boxed: Dictionary = player.dismount_creature(false)
	_check(not bool(dm_boxed.get("ok", true)) and str(dm_boxed.get("reason", "")) == "dismount_blocked_no_clearance" and player.is_mounted(),
		"Completely boxed-in mount refuses unsafe wall-clipping dismount", str(dm_boxed))
	var dm_forced: Dictionary = player.dismount_creature(true)
	_check(bool(dm_forced.get("ok", false)) and not player.is_mounted(), "Forced dismount cleanly exits boxed-in mount", str(dm_forced))

	# Clean teardown of arena + player
	root.remove_child(arena)
	arena.free()
	root.remove_child(player)
	player.free()
	await process_frame
	await process_frame

	var orphan_delta := _orphans() - baseline_orphans
	var node_delta := _nodes() - baseline_nodes
	var rid_delta := _render_objs() - baseline_render_objs
	_check(orphan_delta == 0, "Zero orphan node leaks across entire suite", "orphan_delta=%d" % orphan_delta)
	_check(node_delta == 0, "Zero scene node leaks across entire suite", "node_delta=%d" % node_delta)
	_check(rid_delta == 0, "Zero render object / RID leaks across entire suite", "rid_delta=%d" % rid_delta)

	if _failed > 0:
		printerr("FAIL GAMMA3-LIVE-MOUNT-SADDLES passed=%d failed=%d orphan_delta=%d node_delta=%d rid_delta=%d" % [
			_passed, _failed, orphan_delta, node_delta, rid_delta
		])
		quit(1)
	else:
		print("PASS GAMMA3-LIVE-MOUNT-SADDLES checks=%d failed=0 mounts=115 saddles=8 orphan_delta=%d node_delta=%d rid_delta=%d" % [
			_passed, orphan_delta, node_delta, rid_delta
		])
		quit(0)
