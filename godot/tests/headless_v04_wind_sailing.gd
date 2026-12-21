extends SceneTree

## V04-SAIL Headless Verification Harness:
## `godot --headless --path godot --script res://tests/headless_v04_wind_sailing.gd`
##
## Proves:
## 1. Clean `attach_to_world(world_root, vessel_rig, player, atmo, hud)` integration
##    with walkable Harbor Quay gangplank socket (Zone A), interactive quarterdeck
##    Ship's Wheel (`[E] 登船掌舵` / `[E] 离舵上岸`), and strictly 0 BoxMesh primitives.
## 2. Board -> take helm -> W/S sail unfurl/reef visibly animates XPBD cloth sail area
##    and billow; Q/R yard trimming rotates yards to catch live apparent wind (`V_wind - V_ship`)
##    from `SeedAtmosphereWeatherV2`.
## 3. Tailwind & Broad-Reach speed + tangible `顺风鼓帆 +XX% 航速` wind buff strictly exceed
##    dead-calm and headwind-in-irons, with realistic leeward heel, 8-point wave buoyancy
##    pitching, and bow/stern wake foam intensity propagated into `seed_water_surface.gdshader`.
## 4. A/D rudder steering (`-35 deg .. +35 deg`) smoothly turns heading port & starboard
##    with water-speed-coupled yaw torque and spinning Ship's Wheel.
## 5. Oriented 30m hull collision clamp prevents clipping into West Wharf Quay, East Quay,
##    North Seawall, South Seawall, and Sea Gate inner piers at all headings.
## 6. Disembark (`[E] 离舵上岸`) cleanly returns player to safe dry Harbor Quay pier coordinates.
## 7. Deterministic F5/F9 `export_state()` / `import_state()` JSON round-trip restores exact
##    ship position, heading, velocity, sail unfurl, yard trim, and rudder angle with 0 leaks.

const WATER_SHADER_PATH: String = "res://shaders/seed_water_surface.gdshader"
const ATMO_V2_SCRIPT: GDScript = preload("res://scripts/seed_atmosphere_weather_v2.gd")
const VESSEL_RIG_SCRIPT: GDScript = preload("res://scripts/seed_vessel_wind_rig.gd")
const HELM_CTRL_SCRIPT: GDScript = preload("res://scripts/seed_vessel_helm_controller.gd")
const PLAYER_CTRL_SCRIPT: GDScript = preload("res://scripts/player_controller.gd")
const INTERACTION_RAY_SCRIPT: GDScript = preload("res://scripts/interaction_ray.gd")
const SEED_HUD_SCRIPT: GDScript = preload("res://scripts/seed_hud.gd")

var _has_run: bool = false
var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	_run_verification()

	if _failures.is_empty():
		print("PASS headless_v04_wind_sailing checks=%d" % _checks)
		quit(0)
	else:
		for f: String in _failures:
			printerr("FAIL headless_v04_wind_sailing: ", f)
		quit(1)
	return false


func _make_dummy_fluid_texture(color: Color) -> ImageTexture:
	var img: Image = Image.create(8, 8, false, Image.FORMAT_RGBAF)
	img.fill(color)
	return ImageTexture.create_from_image(img)


func _build_test_player() -> CharacterBody3D:
	var p: CharacterBody3D = PLAYER_CTRL_SCRIPT.new() as CharacterBody3D
	p.name = "TestPlayer"
	var col := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.34
	cap.height = 1.76
	col.shape = cap
	col.position = Vector3(0.0, 0.88, 0.0)
	p.add_child(col)

	var arm := SpringArm3D.new()
	arm.name = "SpringArm3D"
	arm.position = Vector3(0.0, 1.62, 0.0)
	var cam := Camera3D.new()
	cam.name = "Camera3D"
	var iray: RayCast3D = INTERACTION_RAY_SCRIPT.new() as RayCast3D
	iray.name = "InteractionRay"
	iray.target_position = Vector3(0.0, 0.0, -4.2)
	cam.add_child(iray)
	arm.add_child(cam)
	p.add_child(arm)
	return p


func _assert_hull_inside_harbor(rig: Node3D, label: String) -> void:
	var pts: Array = rig.call("get_hull_footprint_world_points") as Array
	var hb: Dictionary = rig.call("get_harbor_collision_bounds") as Dictionary
	var x_min: float = float(hb["x_min"])
	var x_max: float = float(hb["x_max"])
	var z_min: float = float(hb["z_min"])
	var z_max: float = float(hb["z_max"])
	var eps: float = 0.05
	var all_inside: bool = not pts.is_empty()
	var worst_pen: float = 0.0
	for p_raw: Variant in pts:
		var pt: Vector3 = p_raw as Vector3
		if pt.x < x_min - eps:
			all_inside = false
			worst_pen = maxf(worst_pen, x_min - pt.x)
		if pt.x > x_max + eps:
			all_inside = false
			worst_pen = maxf(worst_pen, pt.x - x_max)
		if pt.z < z_min - eps:
			all_inside = false
			worst_pen = maxf(worst_pen, z_min - pt.z)
		if pt.z > z_max + eps:
			all_inside = false
			worst_pen = maxf(worst_pen, pt.z - z_max)
	_check(all_inside, "30m hull perimeter strictly inside Zone A harbor basin [%s] (worst_pen=%.3fm)" % [label, worst_pen])


func _run_verification() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_root_children: int = root.get_child_count()

	var world_root := Node3D.new()
	world_root.name = "V04_HarborBayTestWorld"
	root.add_child(world_root)

	# 1. Live water shader material + SeedAtmosphereWeatherV2 + Player + SeedHud
	var water_shader: Shader = ResourceLoader.load(WATER_SHADER_PATH) as Shader
	_check(water_shader != null, "seed_water_surface.gdshader loaded cleanly")
	var height_tex: ImageTexture = _make_dummy_fluid_texture(Color(0.0, 6.0, 0.0, 0.0))
	var vel_tex: ImageTexture = _make_dummy_fluid_texture(Color(0.2, -0.4, 0.0, 0.0))
	var water_mat := ShaderMaterial.new()
	water_mat.shader = water_shader
	water_mat.set_shader_parameter("physical_height_tex", height_tex)
	water_mat.set_shader_parameter("physical_velocity_tex", vel_tex)

	var atmo: Node3D = ATMO_V2_SCRIPT.new() as Node3D
	atmo.name = "TestAtmosphereWeatherV2"
	var atmo_res: Dictionary = atmo.attach_to_world(world_root, null, null, [], [water_mat], [])
	_check(bool(atmo_res.get("ok", false)), "SeedAtmosphereWeatherV2 attached cleanly")
	atmo.set_everyday_weather("Storm")
	atmo.set_base_wind_direction(Vector3(0.0, 0.0, -1.0))
	atmo.step_atmosphere(0.2, Vector3(-133.5, 0.0, -184.0))
	var live_wind_v: Vector3 = atmo.get_wind_vector()
	_check(live_wind_v.length() > 8.0 and live_wind_v.z < -8.0, "SeedAtmosphereWeatherV2 produces live harbor tailwind (%.2f m/s)" % live_wind_v.length())

	var player: CharacterBody3D = _build_test_player()
	world_root.add_child(player)
	player.global_position = Vector3(-142.0, 2.15, -184.0)

	var hud: CanvasLayer = SEED_HUD_SCRIPT.new() as CanvasLayer
	hud.name = "TestSeedHud"
	world_root.add_child(hud)
	hud.bind_player_controller(player)

	# 2. Real-scale 30m Brigantine moored alongside Zone A West Wharf Quay + Helm Controller
	var vessel: Node3D = VESSEL_RIG_SCRIPT.new() as Node3D
	vessel.name = "HarborBrigantineRig"
	var v_attach: Dictionary = vessel.attach_to_world(
		world_root,
		"Brigantine",
		Vector3(-133.5, 0.0, -184.0),
		0.0,
		atmo,
		water_mat
	)
	_check(bool(v_attach.get("ok", false)), "30m Brigantine SeedVesselWindRig attached cleanly")
	_check(absf(float(v_attach.get("length_m", 0.0)) - 30.0) < 0.01, "Brigantine true scale is 30.0m")
	_check(int(vessel.call("count_box_meshes")) == 0, "SeedVesselWindRig has 0 BoxMesh primitives (sculpted wheel + hull)")
	vessel.set_controls(PI * 0.5, 1.0, 0.0, false, 0.0)
	for _m_settle: int in range(18):
		vessel.step_vessel(0.05)

	var helm: Node3D = HELM_CTRL_SCRIPT.new() as Node3D
	helm.name = "HarborVesselHelmController"
	var h_attach: Dictionary = helm.attach_to_world(world_root, vessel, player, atmo, hud)
	helm.auto_step_physics = false
	_check(bool(h_attach.get("ok", false)), "SeedVesselHelmController.attach_to_world succeeded")
	_check(int(h_attach.get("box_mesh_count", -1)) == 0, "SeedVesselHelmController has 0 BoxMesh primitives (sculpted gangplank & pier)")
	_check(bool(h_attach.get("gangplank_deployed", false)), "Walkable Harbor Quay gangplank deployed to moored Brigantine")
	_check(bool(helm.call("can_board")), "Player at Harbor Quay boarding socket can board Brigantine")

	var pre_hud: Dictionary = helm.call("get_sailing_hud_state") as Dictionary
	_check(str(pre_hud.get("interact_prompt", "")) == "[E] 登船掌舵", "Boarding prompt displays '[E] 登船掌舵'")
	_check(not bool(pre_hud.get("is_at_helm", true)), "Player starts unboarded prior to [E]")

	# 2b. Verify board_to_deck() -> take_helm() -> release_helm(false) -> disembark() transitions
	var deck_res: Dictionary = helm.call("board_to_deck") as Dictionary
	_check(bool(deck_res.get("ok", false)) and bool(helm.call("is_boarded")) and not bool(helm.call("is_at_helm")), "board_to_deck() places player on walkable deck without locking helm")
	var rel_dis: Dictionary = helm.call("disembark") as Dictionary
	_check(bool(rel_dis.get("ok", false)) and not bool(helm.call("is_boarded")), "disembark() from deck returns player safely to quay")

	# ------------------------------------------------------------------
	# 3. Board -> Take Helm ([E]) -> W/S Unfurl & Reef XPBD Cloth Sails
	# ------------------------------------------------------------------
	var board_res: Dictionary = helm.call("handle_interact") as Dictionary
	_check(bool(board_res.get("ok", false)), "Interact [E] boarded Brigantine and took quarterdeck helm")
	_check(bool(helm.call("is_boarded")) and bool(helm.call("is_at_helm")), "Helm controller active in at_helm mode")
	_check(not bool(helm.call("is_gangplank_deployed")), "Gangplank stows cleanly when captain takes helm")
	var helm_sock_world: Vector3 = vessel.call("get_helm_socket_world") as Vector3
	_check(player.global_position.distance_to(helm_sock_world) < 0.15, "Player anchored cleanly at Quarterdeck Ship's Wheel socket")
	_check(str((helm.call("get_sailing_hud_state") as Dictionary).get("interact_prompt", "")) == "[E] 离舵上岸", "At-helm prompt switches to '[E] 离舵上岸'")

	# Move to southern Harbor Bay channel (`z = -92`) for uninterrupted ~180m northbound run
	vessel.set_initial_state(Vector3(-40.0, 0.0, -92.0), Vector3.ZERO, 0.0)
	var m_furled: Dictionary = vessel.call("get_vessel_metrics") as Dictionary
	var drop_furled: float = float(m_furled.get("sail_visible_drop_m", 0.0))

	# Hold W to unfurl sails from 0% -> 100%
	var hud_st: Dictionary = {}
	for _u: int in range(50):
		hud_st = helm.call("step_sailing", 0.05, {"w_pressed": true}) as Dictionary
	_check(float(hud_st.get("sail_unfurl_pct", 0.0)) >= 99.0, "Holding W unfurls sails to 100%% (got %.1f%%)" % float(hud_st.get("sail_unfurl_pct", 0.0)))

	# Sail under live SeedAtmosphereWeatherV2 tailwind for 16s (320 * 0.05s) across Harbor Bay
	var max_abs_pitch_deg: float = 0.0
	for _t: int in range(320):
		hud_st = helm.call("step_sailing", 0.05, {}) as Dictionary
		max_abs_pitch_deg = maxf(max_abs_pitch_deg, absf(float(hud_st.get("pitch_deg", 0.0))))
		var cur_p: Vector3 = hud_st.get("position_m", Vector3.ZERO) as Vector3
		if cur_p.z < -250.0:
			vessel.set_initial_state(Vector3(cur_p.x, cur_p.y, -96.0), hud_st.get("velocity_mps", Vector3.ZERO) as Vector3, float(hud_st.get("heading_rad", 0.0)), false)

	var m_unfurled: Dictionary = vessel.call("get_vessel_metrics") as Dictionary
	var drop_unfurled: float = float(m_unfurled.get("sail_visible_drop_m", 0.0))
	var v_tailwind_mps: float = float(hud_st.get("speed_mps", 0.0))
	var v_tailwind_kn: float = float(hud_st.get("speed_knots", 0.0))
	_check(drop_unfurled > drop_furled * 2.2, "Unfurling sails visibly expands XPBD cloth drop (furled=%.2fm -> full=%.2fm)" % [drop_furled, drop_unfurled])
	_check(float(hud_st.get("max_sail_billow_disp_m", 0.0)) > 0.05, "XPBD sails billow dynamically under live weather wind (disp=%.3fm)" % float(hud_st.get("max_sail_billow_disp_m", 0.0)))
	_check(str(hud_st.get("point_of_sail", "")) == "Running", "Tailwind classified as Running (got %s)" % str(hud_st.get("point_of_sail", "")))
	_check(bool(hud_st.get("wind_buff_active", false)), "Tailwind activates tangible wind buff")
	_check(str(hud_st.get("wind_buff_label", "")).contains("顺风鼓帆") and int(hud_st.get("wind_buff_pct", 0)) >= 12, "Tailwind buff label reports '顺风鼓帆 +XX%% 航速' (got '%s')" % str(hud_st.get("wind_buff_label", "")))
	_check(float(hud_st.get("apparent_wind_speed_mps", 99.0)) < float(hud_st.get("true_wind_speed_mps", 0.0)) - 1.5, "Apparent wind (V_wind - V_ship) strictly lower than true wind downwind (app=%.2f < true=%.2f)" % [float(hud_st.get("apparent_wind_speed_mps", 0.0)), float(hud_st.get("true_wind_speed_mps", 0.0))])
	_check(max_abs_pitch_deg > 0.15, "8-point wave buoyancy produces measurable wave pitching (max_pitch=%.2f deg)" % max_abs_pitch_deg)

	# Verify bow/stern wake foam intensity propagates cleanly into seed_water_surface.gdshader
	var wake_v4: Vector4 = water_mat.get_shader_parameter("vessel_wake") as Vector4
	var splash_v4: Vector4 = water_mat.get_shader_parameter("splash_impulse") as Vector4
	_check(wake_v4.w > 3.0, "Stern Kelvin wake speed propagated to seed_water_surface.gdshader (wake.w=%.2f)" % wake_v4.w)
	_check(splash_v4.z > 0.02, "Bow wave foam splash propagated to seed_water_surface.gdshader (splash.z=%.3f)" % splash_v4.z)
	_check(float(hud_st.get("bow_wake_foam_01", 0.0)) > 0.35 and float(hud_st.get("stern_wake_foam_01", 0.0)) > 0.35, "Bow & stern wake foam telemetry active")

	# Verify S key reefs sails smoothly
	var unfurl_before_s: float = float(hud_st.get("sail_unfurl_pct", 100.0))
	for _s: int in range(20):
		hud_st = helm.call("step_sailing", 0.05, {"s_pressed": true}) as Dictionary
	_check(float(hud_st.get("sail_unfurl_pct", 100.0)) < unfurl_before_s - 30.0, "Holding S reefs sails smoothly (%.1f%% -> %.1f%%)" % [unfurl_before_s, float(hud_st.get("sail_unfurl_pct", 0.0))])
	helm.call("set_sail_unfurl_01", 1.0)

	# ------------------------------------------------------------------
	# 4. Broad-Reach Yard Trim (Q/R) + Leeward Heel vs Dead-Calm & Headwind In-Irons
	# ------------------------------------------------------------------
	vessel.set_initial_state(Vector3(-40.0, 0.0, -140.0), Vector3.ZERO, 0.0)
	helm.call("set_sail_trim_deg", 90.0, true)
	# Trim yards port-ward using Q key to align cleanly for a port-quarter Broad Reach
	for _q: int in range(12):
		hud_st = helm.call("step_sailing", 0.05, {"q_pressed": true}, Vector3(8.5, 0.0, -8.5)) as Dictionary
	var trimmed_deg: float = float(hud_st.get("sail_trim_deg", 90.0))
	_check(trimmed_deg < 70.0 and trimmed_deg > 35.0, "Holding Q rotates yardarms cleanly (trim=%.1f deg)" % trimmed_deg)
	for _br: int in range(240):
		hud_st = helm.call("step_sailing", 0.05, {}, Vector3(8.5, 0.0, -8.5)) as Dictionary
		var bp: Vector3 = hud_st.get("position_m", Vector3.ZERO) as Vector3
		if bp.x > 80.0 or bp.z < -245.0:
			vessel.set_initial_state(Vector3(-50.0, bp.y, -135.0), hud_st.get("velocity_mps", Vector3.ZERO) as Vector3, float(hud_st.get("heading_rad", 0.0)), false)
	var v_broad_reach_mps: float = float(hud_st.get("speed_mps", 0.0))
	var broad_heel_deg: float = float(hud_st.get("heel_deg", 0.0))
	_check(str(hud_st.get("point_of_sail", "")) == "BroadReach", "Port-quarter wind classified as BroadReach (got %s)" % str(hud_st.get("point_of_sail", "")))
	_check(bool(hud_st.get("wind_buff_active", false)) and str(hud_st.get("wind_buff_label", "")).contains("顺风鼓帆"), "Broad-Reach activates '顺风鼓帆' wind buff (got '%s')" % str(hud_st.get("wind_buff_label", "")))
	_check(broad_heel_deg > 1.0, "Port broad-reach wind creates realistic starboard leeward heel (heel=%.2f deg)" % broad_heel_deg)

	# Dead-Calm comparison
	vessel.set_initial_state(Vector3(0.0, 0.0, -180.0), Vector3.ZERO, 0.0)
	helm.call("set_sail_trim_deg", 90.0, true)
	var hud_calm: Dictionary = {}
	for _c: int in range(160):
		hud_calm = helm.call("step_sailing", 0.05, {}, Vector3.ZERO) as Dictionary
	var v_calm_mps: float = float(hud_calm.get("speed_mps", 0.0))
	_check(v_tailwind_mps > v_calm_mps + 2.5, "Tailwind speed (%.2f m/s / %.1f kt) strictly > dead-calm (%.2f m/s)" % [v_tailwind_mps, v_tailwind_kn, v_calm_mps])
	_check(v_broad_reach_mps > v_calm_mps + 2.0, "Broad-reach speed (%.2f m/s) strictly > dead-calm (%.2f m/s)" % [v_broad_reach_mps, v_calm_mps])
	_check(not bool(hud_calm.get("wind_buff_active", true)), "Dead-calm never activates wind buff")

	# Headwind In-Irons comparison (wind blowing straight into -Z bow -> +Z vector)
	vessel.set_initial_state(Vector3(0.0, 0.0, -180.0), Vector3(0.0, 0.0, -3.0), 0.0)
	helm.call("set_sail_trim_deg", 90.0, true)
	var hud_irons: Dictionary = {}
	for _h: int in range(180):
		hud_irons = helm.call("step_sailing", 0.05, {}, Vector3(0.0, 0.0, 11.5)) as Dictionary
	var v_irons_mps: float = float(hud_irons.get("speed_mps", 0.0))
	_check(str(hud_irons.get("point_of_sail", "")) == "InIrons", "Headwind directly into bow classified as InIrons (got %s)" % str(hud_irons.get("point_of_sail", "")))
	_check(v_tailwind_mps > v_irons_mps + 3.0 and v_irons_mps < 0.6, "Tailwind (%.2f m/s) strictly >> headwind in-irons stall (%.2f m/s)" % [v_tailwind_mps, v_irons_mps])
	_check(not bool(hud_irons.get("wind_buff_active", true)), "Headwind in-irons does not grant wind buff")

	# ------------------------------------------------------------------
	# 5. Rudder Steering (A / D -> -35..+35 deg) Port & Starboard Turns
	# ------------------------------------------------------------------
	vessel.set_initial_state(Vector3(0.0, 0.0, -160.0), Vector3(0.0, 0.0, -5.0), 0.0)
	helm.call("set_rudder_deg", 0.0, false)
	var hud_stbd: Dictionary = {}
	for _ds: int in range(45):
		hud_stbd = helm.call("step_sailing", 0.05, {"d_pressed": true}, Vector3(0.0, 0.0, -10.0)) as Dictionary
	var wheel_pivot: Node3D = vessel.call("get_helm_wheel_pivot") as Node3D
	_check(float(hud_stbd.get("rudder_deg", 0.0)) > 30.0 and float(hud_stbd.get("rudder_deg", 0.0)) <= 35.01, "Holding D steers rudder smoothly to +35 deg (got %.1f deg)" % float(hud_stbd.get("rudder_deg", 0.0)))
	_check(float(hud_stbd.get("heading_rad", 0.0)) < -0.10, "Starboard rudder turns heading smoothly starboard (heading=%.3f rad)" % float(hud_stbd.get("heading_rad", 0.0)))
	_check(wheel_pivot != null and wheel_pivot.rotation.z < -1.0, "Quarterdeck Ship's Wheel visibly spins starboard (rot_z=%.2f)" % (wheel_pivot.rotation.z if wheel_pivot != null else 0.0))

	vessel.set_initial_state(Vector3(0.0, 0.0, -160.0), Vector3(0.0, 0.0, -5.0), 0.0)
	helm.call("set_rudder_deg", 0.0, false)
	var hud_port: Dictionary = {}
	for _ap: int in range(45):
		hud_port = helm.call("step_sailing", 0.05, {"a_pressed": true}, Vector3(0.0, 0.0, -10.0)) as Dictionary
	_check(float(hud_port.get("rudder_deg", 0.0)) < -30.0 and float(hud_port.get("rudder_deg", 0.0)) >= -35.01, "Holding A steers rudder smoothly to -35 deg (got %.1f deg)" % float(hud_port.get("rudder_deg", 0.0)))
	_check(float(hud_port.get("heading_rad", 0.0)) > 0.10, "Port rudder turns heading smoothly port (heading=%.3f rad)" % float(hud_port.get("heading_rad", 0.0)))
	_check(wheel_pivot != null and wheel_pivot.rotation.z > 1.0, "Quarterdeck Ship's Wheel visibly spins port (rot_z=%.2f)" % (wheel_pivot.rotation.z if wheel_pivot != null else 0.0))

	# ------------------------------------------------------------------
	# 6. Harbor Quay / Coastline / Sea Gate Collision Clamp (Zero Hull Clipping!)
	# ------------------------------------------------------------------
	# Drive bow-first into West Wharf Quay (x = -140), East Quay (x = +140), North Wall (z = -296), South Sea Gate (z = -64)
	var wall_probes: Array[Dictionary] = [
		{"name": "west_quay", "pos": Vector3(-118.0, 0.0, -180.0), "vel": Vector3(-7.0, 0.0, 0.0), "hdg": PI * 0.5, "wind": Vector3(-12.0, 0.0, 0.0)},
		{"name": "east_quay", "pos": Vector3(118.0, 0.0, -180.0), "vel": Vector3(7.0, 0.0, 0.0), "hdg": -PI * 0.5, "wind": Vector3(12.0, 0.0, 0.0)},
		{"name": "north_seawall", "pos": Vector3(0.0, 0.0, -274.0), "vel": Vector3(0.0, 0.0, -7.0), "hdg": 0.0, "wind": Vector3(0.0, 0.0, -12.0)},
		{"name": "south_seagate", "pos": Vector3(0.0, 0.0, -86.0), "vel": Vector3(0.0, 0.0, 7.0), "hdg": PI, "wind": Vector3(0.0, 0.0, 12.0)},
	]
	for wp: Dictionary in wall_probes:
		vessel.set_initial_state(wp["pos"] as Vector3, wp["vel"] as Vector3, float(wp["hdg"]))
		helm.call("set_rudder_deg", 0.0, true)
		helm.call("set_sail_unfurl_01", 1.0)
		helm.call("set_sail_trim_deg", 90.0, true)
		for _wstep: int in range(60):
			helm.call("step_sailing", 0.05, {}, wp["wind"] as Vector3)
		_assert_hull_inside_harbor(vessel, str(wp["name"]))

	# Diagonal turning swing right beside West Wharf Quay (tests oriented 30m bow/stern sweep clamp)
	vessel.set_initial_state(Vector3(-133.5, 0.0, -184.0), Vector3(0.0, 0.0, -4.5), 0.0)
	helm.call("set_rudder_deg", -35.0, true)
	for _swing: int in range(50):
		helm.call("step_sailing", 0.05, {}, Vector3(-6.0, 0.0, -8.0))
	_assert_hull_inside_harbor(vessel, "west_quay_diagonal_turn_sweep")

	# Sea Gate inner pier obstacle clamp check (`sea_gate_west_pier`: x in [-36,-10], z in [-68,0])
	vessel.set_initial_state(Vector3(-23.0, 0.0, -88.0), Vector3(0.0, 0.0, 6.5), PI)
	helm.call("set_rudder_deg", 0.0, true)
	for _sg: int in range(50):
		helm.call("step_sailing", 0.05, {}, Vector3(0.0, 0.0, 12.0))
	_assert_hull_inside_harbor(vessel, "sea_gate_west_pier_approach")
	var sg_pts: Array = vessel.call("get_hull_footprint_world_points") as Array
	var sg_clear: bool = true
	for spt_raw: Variant in sg_pts:
		var spt: Vector3 = spt_raw as Vector3
		if spt.x > -35.95 and spt.x < -10.05 and spt.z > -67.95 and spt.z < 0.0:
			sg_clear = false
	_check(sg_clear, "30m hull never penetrates Sea Gate west pier masonry")

	var col_hud: Dictionary = helm.call("get_sailing_hud_state") as Dictionary
	_check(int(col_hud.get("collision_count", 0)) >= 4, "Harbor collision clamp engaged against quay & seawall boundaries (count=%d)" % int(col_hud.get("collision_count", 0)))

	# Verify full get_sailing_hud_state() contract fields
	for req_key: String in [
		"speed_knots",
		"knots",
		"heading_deg",
		"true_wind_angle_deg",
		"apparent_wind_angle_deg",
		"sail_unfurl_pct",
		"wind_buff_label",
		"heel_deg",
		"pitch_deg",
		"rudder_deg",
		"sail_trim_deg",
		"wake_foam_intensity_01",
		"interact_prompt",
	]:
		_check(col_hud.has(req_key), "get_sailing_hud_state() exposes required key: " + req_key)

	# ------------------------------------------------------------------
	# 7. Deterministic F5/F9 export_state() / import_state() Round-Trip
	# ------------------------------------------------------------------
	vessel.set_initial_state(Vector3(-28.0, 0.0, -172.0), Vector3(1.6, 0.0, -4.2), deg_to_rad(-18.0))
	helm.call("set_sail_unfurl_01", 0.67)
	helm.call("set_rudder_deg", 22.0, true)
	helm.call("set_sail_trim_deg", 54.0, true)
	for _pre: int in range(15):
		helm.call("step_sailing", 0.05, {}, Vector3(3.0, 0.0, -9.5))

	var snap_before: Dictionary = helm.call("export_state") as Dictionary
	var snap_json: String = JSON.stringify(snap_before)
	var snap_parsed: Variant = JSON.parse_string(snap_json)
	_check(snap_parsed is Dictionary, "F5 export_state() serializes cleanly to valid JSON")

	var expected_pos: Vector3 = (vessel.call("get_vessel_metrics") as Dictionary).get("position_m", Vector3.ZERO) as Vector3
	var expected_vel: Vector3 = (vessel.call("get_vessel_metrics") as Dictionary).get("velocity_mps", Vector3.ZERO) as Vector3
	var expected_hdg: float = float((vessel.call("get_vessel_metrics") as Dictionary).get("heading_rad", 0.0))
	var expected_unfurl: float = float(helm.call("get_sail_unfurl_01"))
	var expected_rudder: float = float(helm.call("get_rudder_deg"))
	var expected_trim: float = float(helm.call("get_sail_trim_deg"))
	var expected_digest: String = str(vessel.call("get_state_digest"))

	# Advance reference trajectory 20 steps to verify post-F9 deterministic parity
	for _ref_s: int in range(20):
		helm.call("step_sailing", 0.05, {}, Vector3(3.0, 0.0, -9.5))
	var ref_after_20_pos: Vector3 = (vessel.call("get_vessel_metrics") as Dictionary).get("position_m", Vector3.ZERO) as Vector3
	var ref_after_20_digest: String = str(vessel.call("get_state_digest"))

	# Heavily mutate state + disembark before F9 restore
	helm.call("disembark")
	vessel.set_initial_state(Vector3(75.0, 0.8, -110.0), Vector3(-2.0, 0.4, 3.0), 1.9)
	helm.call("set_sail_unfurl_01", 0.0)
	helm.call("set_rudder_deg", -30.0, true)

	# F9 import_state restore
	var restore_res: Dictionary = helm.call("import_state", snap_parsed as Dictionary) as Dictionary
	_check(bool(restore_res.get("ok", false)), "F9 import_state() restored sailing snapshot cleanly")

	var rest_m: Dictionary = vessel.call("get_vessel_metrics") as Dictionary
	var rest_pos: Vector3 = rest_m.get("position_m", Vector3.ZERO) as Vector3
	var rest_vel: Vector3 = rest_m.get("velocity_mps", Vector3.ZERO) as Vector3
	var rest_hdg: float = float(rest_m.get("heading_rad", 0.0))
	_check(rest_pos.distance_to(expected_pos) < 1e-4, "F9 restored exact ship position (err=%.6fm)" % rest_pos.distance_to(expected_pos))
	_check(rest_vel.distance_to(expected_vel) < 1e-4, "F9 restored exact ship velocity (err=%.6f m/s)" % rest_vel.distance_to(expected_vel))
	_check(absf(rest_hdg - expected_hdg) < 1e-4, "F9 restored exact ship heading (err=%.6f rad)" % absf(rest_hdg - expected_hdg))
	_check(absf(float(helm.call("get_sail_unfurl_01")) - expected_unfurl) < 1e-4, "F9 restored exact sail unfurl ratio")
	_check(absf(float(helm.call("get_rudder_deg")) - expected_rudder) < 1e-4, "F9 restored exact rudder angle")
	_check(absf(float(helm.call("get_sail_trim_deg")) - expected_trim) < 1e-4, "F9 restored exact yard trim angle")
	_check(bool(helm.call("is_at_helm")), "F9 restored active at_helm state")
	_check(str(vessel.call("get_state_digest")) == expected_digest, "F9 restored bit-exact vessel state digest")

	# Step restored snapshot 20 ticks and confirm exact deterministic continuation
	for _post_s: int in range(20):
		helm.call("step_sailing", 0.05, {}, Vector3(3.0, 0.0, -9.5))
	var post_20_pos: Vector3 = (vessel.call("get_vessel_metrics") as Dictionary).get("position_m", Vector3.ZERO) as Vector3
	_check(post_20_pos.distance_to(ref_after_20_pos) < 1e-4, "Post-F9 trajectory matches pre-save continuation exactly (err=%.6fm)" % post_20_pos.distance_to(ref_after_20_pos))
	_check(str(vessel.call("get_state_digest")) == ref_after_20_digest, "Post-F9 continuation preserves exact state digest")

	# ------------------------------------------------------------------
	# 8. Disembark ([E] 离舵上岸) Returns Player Cleanly to Safe Quay Pier
	# ------------------------------------------------------------------
	var dis_res: Dictionary = helm.call("handle_interact") as Dictionary
	_check(bool(dis_res.get("ok", false)), "Interact [E] at helm cleanly disembarked player")
	_check(not bool(helm.call("is_at_helm")) and not bool(helm.call("is_boarded")), "Helm and boarding state cleared on disembark")
	_check(not player.is_ui_focused(), "Player on-foot locomotion restored on disembark")
	var landed_pos: Vector3 = player.global_position
	_check(bool(helm.call("is_point_on_safe_quay", landed_pos)), "Disembark returned player strictly to safe dry quay pier (pos=%s)" % str(landed_pos))
	_check(landed_pos.x <= -141.5 and landed_pos.y >= 2.0, "Disembark coordinates strictly clear of Harbor Bay water (x=%.2f, y=%.2f)" % [landed_pos.x, landed_pos.y])

	# ------------------------------------------------------------------
	# 9. Strict Zero-Leak Teardown Verification
	# ------------------------------------------------------------------
	helm.call("shutdown")
	vessel.call("shutdown")
	atmo.call("shutdown")
	water_mat.shader = null

	root.remove_child(world_root)
	world_root.free()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var final_root_children: int = root.get_child_count()
	_check(final_orphans == baseline_orphans, "Zero orphan node leaks (before=%d after=%d)" % [baseline_orphans, final_orphans])
	_check(final_root_children == baseline_root_children, "Zero root scene child leaks (before=%d after=%d)" % [baseline_root_children, final_root_children])
