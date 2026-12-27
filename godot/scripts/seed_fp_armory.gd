extends RefCounted
## Drives camera-space catalog weapons with the same articulated hands as the hotbar.

const FpGrip := preload("res://scripts/seed_fp_grip.gd")
const Armory := preload("res://scripts/seed_armory.gd")

var mount: Node3D
var weapon: Node3D
var paired_weapon: Node3D
var offhand_shield: Node3D
var shield_profile: Dictionary = {}
var profile: Dictionary
var pose: Dictionary
var id: String
var kind: String
var primary_side: String
var grip: Vector3
var secondary: Vector3
var tip: Vector3 = Vector3.INF
var secondary_tip: Vector3 = Vector3.INF
var bounds: AABB
var hand_bindings: Dictionary = {}

var _basis: Basis
var _off_basis := Basis.IDENTITY
var _shield_basis := Basis.IDENTITY
var _shield_grip := Vector3.ZERO
var _shield_pose: Dictionary = {}
var _shield_bounds := AABB()
var _pair_triangles_removed: Array[int] = []
var _string_low := Vector3.ZERO
var _string_high := Vector3.ZERO
var _nock := Vector3.ZERO
var _string_segments: Array[MeshInstance3D] = []
var _projectile: MeshInstance3D
var _removed_string_triangles := 0
var _removed_bolt_triangles := 0
var _draw := 0.0
var _released_draw := 0.0
var _aim := 0.0
var _guard := 0.0
var _reload := 1.0
var _drawing := false
var _loaded := false
var _leading_left := false
var _dual_finisher := false
var _combo_beat := 0
var _bow_tremor_phase := 0.0
var _ranged_scale := 1.0


static func pose_for(weapon_profile: Dictionary, poses: Dictionary) -> Dictionary:
	var key := str(weapon_profile.get("kind", "default"))
	var combat_set := str(weapon_profile.get("combat_set", ""))
	return poses.get(key, poses.get(combat_set, poses.get("default", {})))


func mount_weapon(model: Node3D, weapon_profile: Dictionary, pose_config: Dictionary, model_bounds: AABB) -> void:
	weapon = model
	profile = weapon_profile
	pose = pose_config
	id = str(profile["id"])
	kind = str(profile["kind"])
	primary_side = "L" if str(profile.get("primary_side", "right")) == "left" or kind in ["bow", "shield"] else "R"
	bounds = model_bounds
	var catalog_entry: Dictionary = Armory.profile(id)
	var raw_grip: Variant = profile.get("grip_m", catalog_entry.get("grip_m"))
	var raw_tip: Variant = profile.get("tip_m", catalog_entry.get("tip_m"))
	var raw_sec_tip: Variant = profile.get("secondary_tip_m", catalog_entry.get("secondary_tip_m"))
	grip = FpGrip.vec3(raw_grip, Vector3.ZERO)
	secondary = FpGrip.vec3(profile.get("secondary_m", catalog_entry.get("secondary_m")), grip)
	tip = FpGrip.vec3(raw_tip, Vector3.INF) if (raw_tip is Array and (raw_tip as Array).size() >= 3) else Vector3.INF
	secondary_tip = FpGrip.vec3(raw_sec_tip, Vector3.INF) if (raw_sec_tip is Array and (raw_sec_tip as Array).size() >= 3) else Vector3.INF
	var source_axis := FpGrip.vec3(profile.get("axis_m"), Vector3.UP)
	var source_face := FpGrip.vec3(profile.get("face_m"), Vector3.BACK)
	var target_axis := FpGrip.vec3(pose.get("axis"), source_axis)
	var target_face := FpGrip.vec3(pose.get("face"), source_face)
	var source_basis := FpGrip.axes_basis(source_axis, source_face)
	var target_basis := FpGrip.axes_basis(target_axis, target_face)
	var render_scale := float(pose.get("scale", 0.83))
	_basis = (target_basis * source_basis.inverse()).scaled(Vector3.ONE * render_scale)

	mount = Node3D.new()
	mount.name = "CatalogWeapon"
	mount.set_meta("asset_id", id)
	mount.add_child(weapon)
	if kind == "dual_blades":
		paired_weapon = weapon.duplicate(0) as Node3D
		paired_weapon.name = "CatalogLeftBlade"
		_pair_triangles_removed = [
			FpGrip.keep_paired_half(weapon, profile, false),
			FpGrip.keep_paired_half(paired_weapon, profile, true),
		]
		mount.add_child(paired_weapon)
		var off_axis := FpGrip.vec3(profile.get("secondary_axis_m"), source_axis)
		var off_face := FpGrip.vec3(profile.get("secondary_face_m"), source_face)
		target_axis.x = -target_axis.x
		_off_basis = (FpGrip.axes_basis(target_axis, target_face) * FpGrip.axes_basis(off_axis, off_face).inverse()).scaled(Vector3.ONE * render_scale)
	elif kind in ["bow", "crossbow"]:
		prepare_ranged(weapon, profile, bounds, render_scale)


func grip_socket() -> String:
	var socket := str(pose.get("grip_socket", "weapon_grip_R"))
	return socket.trim_suffix("_R").trim_suffix("_L") + "_" + primary_side


func mount_shield(model: Node3D, off_profile: Dictionary, off_pose: Dictionary, model_bounds: AABB) -> void:
	offhand_shield = model
	shield_profile = off_profile
	_shield_pose = off_pose
	_shield_bounds = model_bounds
	_shield_grip = FpGrip.vec3(off_profile.get("grip_m"), Vector3.ZERO)
	var axis := FpGrip.vec3(off_profile.get("axis_m"), Vector3.UP)
	var face := FpGrip.vec3(off_profile.get("face_m"), Vector3.BACK)
	var target_axis := FpGrip.vec3(off_pose.get("axis"), Vector3.UP)
	var target_face := FpGrip.vec3(off_pose.get("face"), Vector3.FORWARD)
	_shield_basis = (FpGrip.axes_basis(target_axis, target_face) * FpGrip.axes_basis(axis, face).inverse()).scaled(
		Vector3.ONE * float(off_pose.get("scale", 0.79)))
	mount.add_child(offhand_shield)


func uses_support_hand() -> bool:
	return str(profile.get("hand", "one")) == "two" and not grip.is_equal_approx(secondary)


func restore_hands() -> void:
	for binding: Dictionary in hand_bindings.values():
		FpGrip.restore_arm(binding)


func action(action_name: String, amount: float) -> Dictionary:
	match action_name:
		"draw":
			if kind == "bow":
				_drawing = true
				_draw = amount
		"aim":
			_aim = amount
		"guard":
			_guard = amount
		"reload":
			if kind == "crossbow":
				_reload = amount
				_loaded = is_equal_approx(amount, 1.0)
		"unload":
			_loaded = false
			_reload = 1.0
		"release", "fire":
			_released_draw = _draw
			_drawing = false
			_draw = 0.0
			if kind == "crossbow":
				_loaded = false
				return _timeline(Vector3(0.010, 0.036, 0.095), Vector3(0.0, 0.022, 0.040),
					Vector3(14.0, 0.0, -3.0), Vector3(6.0, 0.0, 0.0), 0.24)
			return _timeline(Vector3(0.0, 0.032, 0.058), Vector3(-0.014, 0.020, 0.022),
				Vector3(9.0, -3.0, 0.0), Vector3(4.0, 0.0, 0.0), 0.20)
		"cancel":
			_drawing = false
			_draw = 0.0
			_aim = 0.0
			_guard = 0.0
			_reload = 1.0
			_dual_finisher = false
		"thrust":
			_combo_beat = (_combo_beat % 3) + 1
			return _thrust(_combo_beat)
		"bash":
			return _timeline(Vector3(-0.10, -0.015, 0.068), Vector3(0.08, 0.02, -0.25),
				Vector3(8.0, -24.0, 12.0), Vector3(-8.0, 14.0, -8.0), 0.32)
		"parry", "riposte":
			return _timeline(Vector3(0.03, 0.03, 0.015), Vector3(-0.13, 0.10, -0.06),
				Vector3(4.0, 2.0, -12.0), Vector3(5.0, -8.0, 32.0), 0.26)
		"cast":
			return _timeline(Vector3(0.09, 0.10, 0.06), Vector3(-0.07, 0.09, -0.13),
				Vector3(22.0, 4.0, -10.0), Vector3(-24.0, 2.0, 10.0), 0.34)
		"light", "heavy", "mine", "slash_1", "slash_2", "slash_3", "cleave", "slam", "flurry", "whip_lash", "staff_sweep":
			var combat_set := str(profile.get("combat_set", ""))
			var max_beats := 4 if kind == "dual_blades" or combat_set == "dagger_dual" else 3
			if action_name == "slash_1":
				_combo_beat = 1
			elif action_name == "slash_2":
				_combo_beat = 2
			elif action_name == "slash_3":
				_combo_beat = 3
			else:
				_combo_beat = (_combo_beat % max_beats) + 1
			_dual_finisher = (kind == "dual_blades" or combat_set == "dagger_dual") and (_combo_beat == 4 or action_name == "heavy")
			_leading_left = (kind == "dual_blades" and not _dual_finisher and (_combo_beat % 2 == 0))
			if kind == "spear" or combat_set == "polearm_spear":
				return _thrust(_combo_beat)
			if kind == "dual_blades" or combat_set == "dagger_dual" or action_name == "flurry":
				if _dual_finisher:
					return _timeline(Vector3(0.09, 0.055, 0.05), Vector3(-0.16, -0.04, -0.15),
						Vector3(16.0, -28.0, -30.0), Vector3(-20.0, 42.0, 46.0), 0.24)
				return _timeline(Vector3(0.055, 0.032, 0.045), Vector3(-0.11, -0.02, -0.13),
					Vector3(10.0, -18.0, -18.0), Vector3(-12.0, 30.0, 28.0), 0.18)
			if combat_set == "2h_hammer" or kind in ["hammer", "mace"] or action_name == "slam":
				return _timeline(Vector3(0.05, 0.185, 0.075), Vector3(-0.08, -0.135, -0.175),
					Vector3(64.0, -5.0, -10.0), Vector3(-68.0, 10.0, 16.0), 0.52 if action_name in ["heavy", "slam"] else 0.44)
			if combat_set == "2h_greatsword" or kind in ["greatsword", "greataxe"] or action_name == "cleave":
				if action_name == "heavy" or _combo_beat == 3:
					return _timeline(Vector3(0.06, 0.165, 0.070), Vector3(-0.10, -0.11, -0.165),
						Vector3(58.0, -12.0, -16.0), Vector3(-56.0, 18.0, 28.0), 0.50)
				var flip := -1.0 if _combo_beat == 2 else 1.0
				return _timeline(Vector3(0.12 * flip, 0.04, 0.075), Vector3(-0.22 * flip, -0.02, -0.14),
					Vector3(10.0, -36.0 * flip, -34.0 * flip), Vector3(-12.0, 56.0 * flip, 52.0 * flip), 0.44)
			if action_name in ["heavy", "mine"] or kind in ["axe", "tool"]:
				return _timeline(Vector3(0.065, 0.13, 0.065), Vector3(-0.11, -0.07, -0.13),
					Vector3(48.0, -7.0, -12.0), Vector3(-48.0, 12.0, 22.0), 0.44 if action_name == "heavy" else 0.32)
			if kind == "whip" or action_name == "whip_lash":
				return _timeline(Vector3(0.11, 0.095, 0.065), Vector3(-0.18, -0.03, -0.16),
					Vector3(24.0, -32.0, -28.0), Vector3(-22.0, 48.0, 42.0), 0.30)
			if combat_set == "staff_melee" or action_name == "staff_sweep":
				var sw_flip := -1.0 if _combo_beat == 2 else 1.0
				return _timeline(Vector3(0.09 * sw_flip, 0.05, 0.05), Vector3(-0.16 * sw_flip, -0.02, -0.13),
					Vector3(12.0, -26.0 * sw_flip, -22.0 * sw_flip), Vector3(-14.0, 38.0 * sw_flip, 34.0 * sw_flip), 0.30)
			# 1H Sword / Sword-Shield / Spellsword 3-beat alternating combo: slash -> backhand -> finisher.
			if _combo_beat == 2:
				return _timeline(Vector3(-0.085, 0.035, 0.048), Vector3(0.135, 0.025, -0.125),
					Vector3(10.0, 26.0, 24.0), Vector3(-14.0, -38.0, -40.0), 0.28)
			if _combo_beat == 3:
				return _timeline(Vector3(0.072, 0.125, 0.065), Vector3(-0.165, -0.075, -0.155),
					Vector3(40.0, -16.0, -20.0), Vector3(-44.0, 34.0, 44.0), 0.36)
			return _timeline(Vector3(0.075, 0.065, 0.058), Vector3(-0.15, -0.035, -0.11),
				Vector3(12.0, -22.0, -23.0), Vector3(-13.0, 37.0, 40.0), 0.30)
		"equip":
			_combo_beat = 0
			_dual_finisher = false
			return _timeline(Vector3(0.0, -0.070, 0.04), Vector3.ZERO, Vector3(-14.0, 0.0, 0.0), Vector3.ZERO, 0.16)
	return {}


func apply_pose(kick: Vector3, rotation: Vector3, action_name: String, elapsed: float, rig_to_eye: Transform3D, near: float) -> void:
	var idle := FpGrip.vec3(pose.get("position"), Vector3(0.246, -0.215, -0.50))
	if kind == "instrument":
		idle.x = absf(idle.x) if primary_side == "R" else -absf(idle.x)
	var position := idle
	var tilt := rotation
	match kind:
		"bow", "crossbow":
			var sight := FpGrip.vec3(pose.get("aim_position"), idle)
			position = idle.lerp(sight, maxf(_draw, _aim))
			if kind == "bow" and _drawing and _draw >= 0.92:
				_bow_tremor_phase += 0.42
				var trem := clampf((_draw - 0.92) / 0.08, 0.0, 1.0) * 0.0028
				position += Vector3(sin(_bow_tremor_phase) * trem, cos(_bow_tremor_phase * 1.37) * trem, 0.0)
			if kind == "crossbow":
				var reload_dip := sin(PI * _reload)
				position += Vector3(0.054, -0.11, 0.038) * reload_dip
				tilt += Vector3(-0.35, 0.24, -0.13) * reload_dip
		"shield":
			position = idle.lerp(FpGrip.vec3(pose.get("guard_position"), idle), _guard)
			tilt += Vector3(-0.12, 0.38, -0.20) * _guard
		_:
			if offhand_shield == null:
				position += Vector3(-0.07, 0.065, -0.045) * _guard
				tilt += Vector3(0.17, -0.11, 0.43) * _guard

	var left_leads := paired_weapon != null and action_name in ["light", "flurry"] and _leading_left and not _dual_finisher
	var main_weight := 0.22 if left_leads or offhand_shield != null and action_name == "bash" else 1.0
	var main_rotation := Basis.from_euler(tilt * main_weight)
	weapon.transform = FpGrip.at_contact(main_rotation * _basis, grip, position + kick * main_weight)
	_keep_in_front(weapon, bounds, rig_to_eye, near)
	FpGrip.plant_arm(hand_bindings.get(primary_side, {}), weapon.transform * grip, main_rotation)

	if offhand_shield != null:
		var shield_idle := FpGrip.vec3(_shield_pose.get("position"), Vector3(-0.32, -0.30, -0.54))
		var shield_guard := FpGrip.vec3(_shield_pose.get("guard_position"), shield_idle)
		var shield_weight := 1.0 if action_name in ["bash", "parry", "riposte", "equip"] else 0.12
		var shield_position := shield_idle.lerp(shield_guard, _guard) + kick * shield_weight
		var shield_rotation := Basis.from_euler(Vector3(-0.12, 0.38, -0.20) * _guard + rotation * shield_weight)
		offhand_shield.transform = FpGrip.at_contact(shield_rotation * _shield_basis, _shield_grip, shield_position)
		_keep_in_front(offhand_shield, _shield_bounds, rig_to_eye, near)
		FpGrip.plant_arm(hand_bindings.get("L", {}), offhand_shield.transform * _shield_grip, shield_rotation)
	elif paired_weapon != null:
		var left_weight := 1.0 if _dual_finisher or left_leads or action_name not in ["light", "flurry"] else 0.22
		var left_rotation := Basis.from_euler(tilt * Vector3(1.0, -1.0, -1.0) * left_weight)
		var left_position := (idle + kick * left_weight) * Vector3(-1.0, 1.0, 1.0)
		paired_weapon.transform = FpGrip.at_contact(left_rotation * _off_basis, secondary, left_position)
		_keep_in_front(paired_weapon, bounds, rig_to_eye, near)
		FpGrip.plant_arm(hand_bindings.get("L", {}), paired_weapon.transform * secondary, left_rotation)
	elif kind == "bow":
		var draw := _draw
		if action_name in ["release", "fire"]:
			draw = _released_draw * maxf(0.0, 1.0 - elapsed * 35.0)
		var anchor := update_ranged(draw, _drawing)
		if _drawing or draw > 0.0:
			FpGrip.plant_arm(hand_bindings.get("R", {}), weapon.transform * anchor, main_rotation)
	elif uses_support_hand():
		var support := secondary
		if kind == "crossbow":
			var hand_load := smoothstep(0.0, 0.3, _reload) * (1.0 - smoothstep(0.67, 1.0, _reload))
			support = secondary.lerp(_nock, hand_load)
			update_ranged(0.0, _loaded or _reload >= 0.72 and _reload < 1.0)
		var support_side := "L" if primary_side == "R" else "R"
		FpGrip.plant_arm(hand_bindings.get(support_side, {}), weapon.transform * support, main_rotation)


func snapshot() -> Dictionary:
	var active_off := paired_weapon if paired_weapon != null else weapon
	var off_contact := active_off.transform * secondary if uses_support_hand() and kind != "bow" else Vector3.INF
	if offhand_shield != null:
		off_contact = offhand_shield.transform * _shield_grip
	elif kind == "bow" and _drawing:
		off_contact = weapon.transform * _projectile.position
	elif kind == "crossbow" and uses_support_hand():
		var hand_load := smoothstep(0.0, 0.3, _reload) * (1.0 - smoothstep(0.67, 1.0, _reload))
		off_contact = weapon.transform * secondary.lerp(_nock, hand_load)
	var off_side := "R" if primary_side == "L" else "L"
	return {
		"asset_id": id,
		"glb_path": str(weapon.get_meta("glb_path", "")),
		"kind": kind,
		"combat_set": str(profile.get("combat_set", "")),
		"primary_side": primary_side,
		"primary_item_contact": weapon.transform * grip,
		"primary_hand_contact": FpGrip.arm_contact(hand_bindings.get(primary_side, {})),
		"secondary_item_contact": off_contact,
		"secondary_hand_contact": FpGrip.arm_contact(hand_bindings.get(off_side, {})),
		"paired_mesh": paired_weapon != null,
		"paired_triangles_removed": _pair_triangles_removed.duplicate(),
		"offhand_shield_id": str(shield_profile.get("id", "")),
		"offhand_shield_glb_path": str(offhand_shield.get_meta("glb_path", "")) if offhand_shield != null else "",
		"draw_fraction": _draw,
		"aim_fraction": _aim,
		"guard_fraction": _guard,
		"reload_fraction": _reload,
		"loaded": _loaded,
		"projectile_visible": _projectile != null and _projectile.visible,
		"nock_local": _projectile.position if _projectile != null else Vector3.ZERO,
		"string_segment_count": _string_segments.size(),
		"removed_string_triangles": _removed_string_triangles,
		"removed_bolt_triangles": _removed_bolt_triangles,
		"combo_beat": _combo_beat,
	}


func get_weapon_blade_segment_world() -> Dictionary:
	var style_id: String = str(profile.get("combat_set", kind))
	var element: String = str(profile.get("element", "physical"))
	var out: Dictionary = {
		"valid": false,
		"hilt_pos": Vector3.ZERO,
		"tip_pos": Vector3.ZERO,
		"style_id": style_id,
		"element": element,
		"offhand_valid": false,
		"offhand_hilt_pos": Vector3.ZERO,
		"offhand_tip_pos": Vector3.ZERO,
	}
	if weapon != null and is_instance_valid(weapon) and grip.is_finite() and tip.is_finite():
		var xf: Transform3D = weapon.global_transform if weapon.is_inside_tree() else weapon.transform
		var h_world: Vector3 = xf * grip
		var t_world: Vector3 = xf * tip
		if h_world.is_finite() and t_world.is_finite() and h_world.distance_squared_to(t_world) > 0.0009:
			out["valid"] = true
			out["hilt_pos"] = h_world
			out["tip_pos"] = t_world
	if paired_weapon != null and is_instance_valid(paired_weapon) and secondary.is_finite() and secondary_tip.is_finite():
		var oxf: Transform3D = paired_weapon.global_transform if paired_weapon.is_inside_tree() else paired_weapon.transform
		var oh_world: Vector3 = oxf * secondary
		var ot_world: Vector3 = oxf * secondary_tip
		if oh_world.is_finite() and ot_world.is_finite() and oh_world.distance_squared_to(ot_world) > 0.0009:
			out["offhand_valid"] = true
			out["offhand_hilt_pos"] = oh_world
			out["offhand_tip_pos"] = ot_world
	return out


func prepare_ranged(model: Node3D, weapon_profile: Dictionary, model_bounds: AABB, render_scale: float = 1.0) -> void:
	weapon = model
	profile = weapon_profile
	kind = str(profile["kind"])
	bounds = model_bounds
	_ranged_scale = render_scale
	var axis := FpGrip.vec3(profile.get("axis_m"), Vector3.UP).normalized()
	var face := FpGrip.vec3(profile.get("face_m"), Vector3.FORWARD).normalized()
	_nock = FpGrip.vec3(profile.get("nock_m"), secondary)
	var bolt_length := 0.0
	if kind == "crossbow":
		var bolt_start := FpGrip.vec3(profile.get("baked_bolt_start_m"), Vector3.INF)
		var bolt_end := FpGrip.vec3(profile.get("baked_bolt_end_m"), Vector3.INF)
		_removed_bolt_triangles = FpGrip.remove_baked_regions(model, profile.get("baked_bolt_boxes_m", []))
		if bolt_start.is_finite() and bolt_end.is_finite():
			if _removed_bolt_triangles == 0:
				_removed_bolt_triangles = FpGrip.remove_baked_string(model, bolt_start, bolt_end,
					bolt_start.lerp(bolt_end, 0.5), float(profile.get("bolt_cut_radius_m", 0.012)))
			_nock = bolt_start
			bolt_length = bolt_start.distance_to(bolt_end)
	_projectile = MeshInstance3D.new()
	_projectile.name = "NockedBolt" if kind == "crossbow" else "NockedArrow"
	_projectile.mesh = projectile_mesh(kind == "crossbow")
	_projectile.material_override = projectile_material()
	_projectile.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	weapon.add_child(_projectile)
	var forward := axis if kind == "crossbow" else face
	var up := face if kind == "crossbow" else axis
	var mesh_scale := Vector3.ONE / render_scale
	if bolt_length > 0.0:
		mesh_scale.z = bolt_length / 0.46
	# The projectile mesh points along -Z and the GLB carries the viewmodel scale.
	_projectile.basis = FpGrip.axes_basis(up, -forward) * Basis.from_scale(mesh_scale)
	_projectile.position = _nock
	_projectile.hide()
	if kind == "crossbow":
		return

	var string_half := absf(axis.x) * bounds.size.x + absf(axis.y) * bounds.size.y + absf(axis.z) * bounds.size.z
	_string_low = FpGrip.vec3(profile.get("string_tip_lo_m"), _nock - axis * string_half * 0.48)
	_string_high = FpGrip.vec3(profile.get("string_tip_hi_m"), _nock + axis * string_half * 0.48)
	if bool(profile.get("string_baked", false)):
		var radius := float(profile.get("string_cut_radius_m", 0.018))
		_removed_string_triangles = FpGrip.remove_baked_string(weapon, _string_low, _string_high, _nock, radius)
	var filament := CylinderMesh.new()
	filament.top_radius = 0.0024
	filament.bottom_radius = 0.0024
	filament.height = 1.0
	filament.radial_segments = 6
	filament.rings = 0
	var material := StandardMaterial3D.new()
	material.albedo_color = Color(0.78, 0.71, 0.54)
	material.roughness = 0.85
	for i: int in range(2):
		var segment := MeshInstance3D.new()
		segment.name = "Bowstring%d" % (i + 1)
		segment.mesh = filament
		segment.material_override = material
		segment.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		weapon.add_child(segment)
		_string_segments.append(segment)
	_set_string(_nock)


func update_ranged(draw: float, nocked: bool) -> Vector3:
	var anchor := _nock
	if kind == "bow":
		var forward := FpGrip.vec3(profile.get("face_m"), Vector3.FORWARD).normalized()
		var draw_m := float(pose.get("draw_distance_m", 0.32))
		anchor -= forward * draw * draw_m / _ranged_scale
		_set_string(anchor)
	_projectile.position = anchor
	_projectile.visible = nocked
	return anchor


func _set_string(anchor: Vector3) -> void:
	_set_segment(_string_segments[0], _string_low, anchor)
	_set_segment(_string_segments[1], anchor, _string_high)


func _keep_in_front(model: Node3D, model_bounds: AABB, rig_to_eye: Transform3D, near: float) -> void:
	var cam_box := (rig_to_eye * model.transform) * model_bounds
	var deficit := cam_box.end.z + near + 0.048
	if deficit > 0.0:
		model.position -= rig_to_eye.basis.inverse() * Vector3(0.0, 0.0, deficit)


static func _set_segment(segment: MeshInstance3D, start: Vector3, end: Vector3) -> void:
	var delta := end - start
	var length := delta.length()
	segment.visible = length > 0.001
	if segment.visible:
		var frame := Basis(Quaternion(Vector3.UP, delta / length))
		segment.transform = Transform3D(frame * Basis.from_scale(Vector3(1.0, length, 1.0)), start.lerp(end, 0.5))


static func _thrust(beat: int = 1) -> Dictionary:
	if beat == 3:
		return _timeline(Vector3(0.032, 0.014, 0.155), Vector3(-0.042, 0.028, -0.34),
			Vector3(7.0, -12.0, -14.0), Vector3(-6.0, 10.0, 18.0), 0.34)
	return _timeline(Vector3(0.026, -0.01, 0.12), Vector3(-0.037, 0.022, -0.29),
		Vector3(5.0, -9.0, -5.0), Vector3(-4.0, 7.0, 4.0), 0.30)


static func _timeline(wind: Vector3, strike: Vector3, wind_deg: Vector3, strike_deg: Vector3, duration: float) -> Dictionary:
	return {
		"total_duration_sec": duration, "windup_sec": duration * 0.28,
		"strike_sec": duration * 0.23, "follow_through_sec": duration * 0.17, "recovery_sec": duration * 0.32,
		"frame0_pos": wind * 0.34, "frame0_rot_deg": wind_deg * 0.28,
		"windup_pos": wind, "windup_rot_deg": wind_deg, "strike_pos": strike, "strike_rot_deg": strike_deg,
		"follow_through_pos": strike * 0.70, "follow_through_rot_deg": strike_deg * 0.74, "hand_curl_delta": 0.12,
	}


static func projectile_material() -> StandardMaterial3D:
	var material := StandardMaterial3D.new()
	material.vertex_color_use_as_albedo = true
	material.cull_mode = BaseMaterial3D.CULL_DISABLED
	material.roughness = 0.82
	return material


static func projectile_mesh(is_bolt: bool) -> ArrayMesh:
	var length := 0.46 if is_bolt else 0.66
	var radius := 0.0040 if is_bolt else 0.0036
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	_taper(tool, 0.0, -length + 0.045, radius, radius, Color(0.45, 0.28, 0.15))
	_taper(tool, -length + 0.068, -length + 0.045, radius * 1.5, radius * 2.5, Color(0.44, 0.48, 0.51))
	_taper(tool, -length + 0.045, -length, radius * 2.5, 0.0004, Color(0.62, 0.67, 0.69))
	for i: int in range(3):
		var angle := TAU * float(i) / 3.0
		var radial := Vector3(cos(angle), sin(angle), 0.0)
		tool.set_color(Color(0.50, 0.25, 0.17) if is_bolt else Color(0.79, 0.68, 0.47))
		tool.add_vertex(radial * radius + Vector3(0.0, 0.0, -0.022))
		tool.add_vertex(radial * 0.015 + Vector3(0.0, 0.0, -0.045))
		tool.add_vertex(radial * radius + Vector3(0.0, 0.0, -0.105))
	tool.generate_normals()
	return tool.commit()


static func _taper(tool: SurfaceTool, z_start: float, z_end: float, start_radius: float, end_radius: float, color: Color) -> void:
	for i: int in range(6):
		var angle := TAU * float(i) / 6.0
		var next := angle + TAU / 6.0
		var radial := Vector3(cos(angle), sin(angle), 0.0)
		var next_radial := Vector3(cos(next), sin(next), 0.0)
		var a := radial * start_radius + Vector3(0.0, 0.0, z_start)
		var b := next_radial * start_radius + Vector3(0.0, 0.0, z_start)
		var c := next_radial * end_radius + Vector3(0.0, 0.0, z_end)
		var d := radial * end_radius + Vector3(0.0, 0.0, z_end)
		for vertex: Vector3 in [a, b, c, a, c, d]:
			tool.set_color(color)
			tool.add_vertex(vertex)
