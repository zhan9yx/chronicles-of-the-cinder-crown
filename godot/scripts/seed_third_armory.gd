extends RefCounted
## Third-person equipment uses the catalog's model-space contact points at
## native scale. The hero faces +Z. Camera-space viewmodel offsets never enter
## the bone transform.

const Armory := preload("res://scripts/seed_armory.gd")
const Grip := preload("res://scripts/seed_fp_grip.gd")
const Ranged := preload("res://scripts/seed_fp_armory.gd")
const SHIELD := "c9_wpn_holycrest_gilt_towershield"

var _grip_data: Dictionary = {}
var _action := ""
var _amount := 0.0
var _elapsed := 0.0
var _duration := 0.0
var _draw := 0.0
var _released_draw := 0.0
var _aim := 0.0
var _combo_beat := 0
var _tremor_phase := 0.0
var _last_mounts: Dictionary = {}


func _grip_profiles() -> Dictionary:
	if _grip_data.is_empty():
		_grip_data = JSON.parse_string(FileAccess.get_file_as_string("res://data/fp_grip_profiles.json"))
	return _grip_data


func catalog_state(state: Dictionary, profile: Dictionary) -> Dictionary:
	var next := state.duplicate()
	var pose := Ranged.pose_for(profile, _grip_profiles().get("catalog_poses", {}))
	if profile.id != next.mainhand_item_id:
		next.mainhand_instance_id = ""
	next.catalog_weapon_id = profile.id
	next.mainhand_item_id = profile.id
	next.mainhand_weapon_class = profile.combat_set
	next.hand_pose = pose.get("hand_pose", "weapon_grip")
	next.grip_side = "L" if profile.primary_side == "left" else "R"
	next.grip_socket = pose.get("grip_socket", "weapon_grip_" + str(next.grip_side))
	# FP represents a paired item or a shield in both fields. Persist only
	# one loadout selection so restore does not create a second weapon.
	if profile.hand != "one":
		if profile.hand == "offhand" and next.offhand_item_id == profile.id and not next.offhand_instance_id.is_empty():
			next.mainhand_instance_id = next.offhand_instance_id
		next.offhand_item_id = ""
		next.offhand_instance_id = ""
		next.offhand_weapon_class = ""
	return next


func resolve(item_id: String) -> Dictionary:
	var profile := Armory.profile(item_id)
	if not profile.is_empty():
		return profile
	if item_id in ["shield", "shield_kite", "kite_shield"]:
		return Armory.profile(SHIELD)
	if item_id in ["", "none", "empty"]:
		return {}
	# Existing hotbar aliases and non-weapon props share the 1P asset identity.
	var data := _grip_profiles()
	var slot: Dictionary = data.slots.get(item_id, data.extended_slots.get(item_id, {}))
	if slot.is_empty():
		return {}
	var asset_id: String = slot.primary_asset_id
	profile = Armory.profile(asset_id)
	if not profile.is_empty():
		return profile
	if item_id not in ["bucket", "ration", "lantern", "map"]:
		return {}
	return {
		"id": asset_id, "hand": "one", "primary_side": "right", "kind": "prop",
		"axis_m": [0, 1, 0], "face_m": [0, 0, 1], "grip_m": slot.primary_grip,
		"glb_path": "res://assets/catalog/%s.glb" % asset_id,
	}


## Stage all geometry before replacing an existing loadout. A missing catalog
## entry, invalid half or missing hand bone cannot leave a partial dual wield.
func prepare(hydrator: SeedAssetHydrator, skel: Skeleton3D, profile: Dictionary, side: String, secondary := false) -> Dictionary:
	var bone := "hand." + side
	var idx := skel.find_bone(bone)
	if idx < 0 or profile.is_empty():
		return {}
	var path: String = profile.glb_path
	var id: String = profile.id
	var point := Grip.vec3(profile.secondary_m if secondary else profile.grip_m, Vector3.INF)
	var axis := Grip.vec3(profile.get("secondary_axis_m", profile.axis_m) if secondary else profile.axis_m, Vector3.UP)
	var face := Grip.vec3(profile.get("secondary_face_m", profile.face_m) if secondary else profile.face_m, Vector3.BACK)
	if not point.is_finite() or axis.cross(face).length_squared() < 0.000001:
		return {}
	var result := hydrator.hydrate_asset(id, null, Transform3D.IDENTITY, {
		"collision": false, "forbid_temp_fallback": true, "glb_path": path,
	})
	var model := result.get("node") as Node3D
	if model == null:
		return {}
	if result.glb_path != path or result.resolved_entry_id != id or model.find_children("*", "MeshInstance3D", true, false).is_empty():
		model.free()
		return {}
	if profile.kind == "dual_blades" and Grip.keep_paired_half(model, profile, secondary) <= 0:
		model.free()
		return {}
	var ranged: Ranged
	if profile.kind in ["bow", "crossbow"]:
		ranged = Ranged.new()
		ranged.prepare_ranged(model, profile, result.bounds)
		if profile.kind == "crossbow":
			var removed: int = ranged.snapshot().removed_bolt_triangles
			model.set_meta("removed_bolt_triangles", removed)
			if profile.has("baked_bolt_start_m") and removed == 0:
				hydrator.release_hydrated_hierarchy(model)
				return {}
	var socket := "grip." + side
	var socket_pos: Vector3 = AvatarRig.BASE_SOCKETS_9[socket].pos
	var rest_pitch := Basis(Vector3.RIGHT, deg_to_rad(72.0))
	var basis := rest_pitch * Grip.axes_basis(axis, face).inverse()
	if profile.kind == "instrument":
		# Instrument axes describe the long dimension (often horizontal).
		# Keep the original working orientation, with the soundboard upright.
		basis = rest_pitch
	model.transform = Grip.at_contact(basis, point, socket_pos)
	var catalog_entry := Armory.profile(id)
	var raw_tip: Variant = profile.get("secondary_tip_m", catalog_entry.get("secondary_tip_m")) if secondary else profile.get("tip_m", catalog_entry.get("tip_m"))
	var tip_local := Grip.vec3(raw_tip, Vector3.INF) if (raw_tip is Array and (raw_tip as Array).size() >= 3) else Vector3.INF
	model.set_meta("weapon_socket_managed", true)
	model.set_meta("socket_id", socket)
	model.set_meta("grip_m", point)
	if tip_local.is_finite():
		model.set_meta("tip_m", tip_local)
	var anchor := BoneAttachment3D.new()
	anchor.name = "WeaponSocket_grip_" + side
	anchor.bone_name = bone
	anchor.add_child(model)
	return {
		"anchor": anchor, "node": model, "bone_name": bone, "socket_id": socket,
		"profile": profile, "side": side, "grip": point, "tip": tip_local, "rest_pitch": rest_pitch,
		"ranged": ranged, "loaded": false, "secondary": secondary,
	}


func play(action: String, amount: float) -> void:
	_action = action
	_amount = clampf(amount, 0.0, 1.0)
	_elapsed = 0.0
	_duration = 0.0
	match action:
		"draw":
			_draw = _amount
		"aim":
			_aim = _amount
		"guard", "reload", "unload":
			pass
		"release", "fire":
			_released_draw = _draw
			_draw = 0.0
			_duration = 0.24 if action == "fire" else 0.20
		"parry", "riposte":
			_duration = 0.26
		"heavy", "slam":
			_combo_beat = 3
			_duration = 0.50 if action == "slam" else 0.46
		"cleave":
			_combo_beat = (_combo_beat % 3) + 1
			_duration = 0.44
		"flurry":
			_combo_beat = (_combo_beat % 4) + 1
			_duration = 0.20
		"slash_1":
			_combo_beat = 1
			_duration = 0.30
		"slash_2":
			_combo_beat = 2
			_duration = 0.28
		"slash_3":
			_combo_beat = 3
			_duration = 0.36
		"light", "attack", "swing", "thrust", "bash", "cast", "mine", "whip_lash", "staff_sweep":
			_combo_beat = (_combo_beat % 4) + 1
			_duration = 0.32
		_:
			_action = ""
			_amount = 0.0
			_draw = 0.0
			_aim = 0.0
			_combo_beat = 0


func step(mounts: Dictionary, delta: float) -> void:
	_last_mounts = mounts
	if mounts.is_empty():
		return
	_elapsed += delta
	if _duration > 0.0 and _elapsed >= _duration:
		_action = ""
		_duration = 0.0
	var phase := clampf(_elapsed / _duration, 0.0, 1.0) if _duration > 0.0 else 0.0
	var strike := sin(phase * PI) * _amount
	var windup := sin(minf(phase * 3.5, 1.0) * PI) * _amount
	var targets := {}
	var rigid_pair := false
	var first: Dictionary = mounts.values()[0]
	if not is_instance_valid(first.anchor):
		return
	var skel: Skeleton3D = first.anchor.get_parent()
	var rig := skel.get_parent() as AvatarRig
	if rig == null:
		return
	var chest := skel.get_bone_global_pose(skel.find_bone("chest"))
	for rec: Dictionary in mounts.values():
		var profile: Dictionary = rec.profile
		var side: String = rec.side
		var sign_x := -1.0 if side == "L" else 1.0
		var other := "R" if side == "L" else "L"
		var kind: String = profile.kind
		var grip := Vector3(0.295 * sign_x, -0.26, 0.30)
		var pitch := 0.63
		var yaw := 0.14 * sign_x
		var roll := -0.14 * sign_x
		var two: bool = profile.hand == "two" and kind != "dual_blades"
		var hold := _amount if _action in ["draw", "aim", "guard"] else 0.0
		var contact := Grip.vec3(profile.get("secondary_m"), Vector3.INF)
		match kind:
			"shield":
				var block := maxf(hold, strike)
				var parry_sweep := strike if _action in ["parry", "riposte"] else 0.0
				var bash_push := strike if _action == "bash" else 0.0
				grip = Vector3(-0.30 + block * 0.18 - parry_sweep * 0.10, -0.26 + block * 0.25 + parry_sweep * 0.08, 0.31 + block * 0.12 + bash_push * 0.24)
				yaw = lerpf(-0.52, 0.0, block) + parry_sweep * 0.55
				pitch = -0.09 * block
				roll = parry_sweep * 0.35
			"bow":
				var draw := _released_draw * maxf(0.0, 1.0 - _elapsed * 35.0) if _action == "release" else _draw
				var lift := maxf(draw, _aim)
				var trem := Vector3.ZERO
				if _action == "draw" and draw >= 0.92:
					_tremor_phase += delta * 42.0
					var t_amp := clampf((draw - 0.92) / 0.08, 0.0, 1.0) * 0.006
					trem = Vector3(sin(_tremor_phase) * t_amp, cos(_tremor_phase * 1.37) * t_amp, 0.0)
				grip = Vector3(-0.085, -0.19 + lift * 0.27, 0.36 + lift * 0.135) + trem
				roll = 0.25 * (1.0 - lift)
				yaw = 0.0
				pitch = 0.0
				contact = rec.ranged.update_ranged(draw, _draw > 0.0)
				two = draw > 0.0
				if not two:
					targets[other] = chest * Transform3D(Basis(Vector3.RIGHT, -1.3), Vector3(0.20, -0.27, 0.24))
			"crossbow":
				var reload := sin(_amount * PI) if _action == "reload" else 0.0
				var kick := strike if _action == "fire" else 0.0
				grip = Vector3(0.12, -0.13 + _aim * 0.17 - reload * 0.12 + kick * 0.04, 0.235 - kick * 0.11)
				pitch = PI * 0.5 + (1.0 - _aim) * 0.22 - 0.26 * kick
				roll = 0.0
				yaw = -0.20
				if _action in ["fire", "release", "unload"]:
					rec.loaded = false
				elif _action == "reload":
					rec.loaded = is_equal_approx(_amount, 1.0)
				var nock: Vector3 = rec.ranged.update_ranged(0.0, rec.loaded or (_action == "reload" and _amount >= 0.72))
				contact = contact.lerp(nock, reload)
			"prop":
				pitch = 0.0
				roll = 0.0
			"instrument":
				grip = Vector3(0.0, -0.19 + strike * 0.09, 0.33)
				pitch = -0.14
				yaw = 0.0
				roll = strike * 0.14
			_:
				var combat_set := str(profile.get("combat_set", ""))
				if two:
					grip = Vector3(0.09 * sign_x, -0.245, 0.29)
					roll = 0.44 * sign_x
				if kind == "spear" or combat_set == "polearm_spear" or _action in ["thrust", "cast"]:
					pitch = 1.17 + strike * 0.42
					yaw = -0.37 * sign_x
					# Some lances put the primary hand ahead of the support
					# hand. Keep the shaft on the same side as that wrist.
					if two and contact.is_finite() and (contact - rec.grip).dot(Grip.vec3(profile.axis_m, Vector3.UP)) < 0.0:
						yaw = 1.04 * sign_x
						roll = -0.22 * sign_x
						grip = Vector3(0.21 * sign_x, -0.06, 0.46)
					grip += Vector3(0.0, 0.16 * strike, 0.18 * strike - 0.09 * windup)
				elif combat_set == "2h_hammer" or kind in ["hammer", "mace"] or _action == "slam":
					grip += Vector3(0.04 * sign_x * windup, 0.34 * windup - 0.18 * strike + 0.15 * hold, 0.20 * strike)
					pitch += 1.55 * strike - 1.25 * windup - 0.35 * hold
					yaw -= 0.24 * strike * sign_x
					roll += (0.28 * strike + 0.65 * hold) * sign_x
				elif combat_set == "2h_greatsword" or kind in ["greatsword", "greataxe"] or _action == "cleave":
					var dir_flip := -1.0 if (_combo_beat % 3) == 2 else 1.0
					grip += Vector3(sign_x * dir_flip * (0.14 * windup - 0.28 * strike), 0.16 * windup + 0.08 * strike + 0.16 * hold, 0.18 * strike)
					pitch += 0.92 * strike - 0.72 * windup - 0.35 * hold
					yaw -= 1.28 * strike * sign_x * dir_flip
					roll += (0.72 * strike * dir_flip + 0.70 * hold) * sign_x
				elif kind == "dual_blades" or combat_set == "dagger_dual" or _action == "flurry":
					var dual_x := (_combo_beat % 4) == 0 or _action == "heavy"
					var swing := strike if (dual_x or side == "R") else sin(PI * maxf(0.0, (phase - 0.20) / 0.80)) * _amount
					grip += Vector3(sign_x * (0.06 * windup - 0.22 * swing), 0.14 * windup + 0.10 * swing + 0.14 * hold, 0.16 * swing)
					pitch += 1.05 * swing - 0.70 * windup - 0.35 * hold
					yaw -= 1.05 * swing * sign_x
					roll += (0.68 * swing + 0.65 * hold) * sign_x
				else:
					var backhand := -1.0 if ((_combo_beat % 3) == 2 and _action in ["light", "swing", "attack", "slash_2"]) else 1.0
					grip += Vector3(sign_x * backhand * (0.08 * windup - 0.20 * strike), 0.19 * windup + 0.13 * strike + 0.17 * hold, 0.12 * strike)
					pitch += 1.10 * strike - 0.85 * windup - 0.4 * hold
					yaw -= 0.88 * strike * sign_x * backhand
					roll += (0.56 * strike * backhand + 0.75 * hold) * sign_x
		var pose := Basis.from_euler(Vector3(pitch, yaw, roll))
		if kind == "crossbow":
			# Crossbows use the firing axis as +Y and the top rail as +Z.
			var reload := sin(_amount * PI) if _action == "reload" else 0.0
			pose *= Basis(Vector3.UP, PI + reload * 0.62)
		if kind == "instrument" and two and contact.is_finite():
			grip -= pose * (contact - rec.grip) * 0.5
		var hand := pose * (rec.rest_pitch as Basis).inverse()
		var palm := chest * Transform3D(hand, grip)
		targets[side] = palm
		if two and contact.is_finite():
			var offset: Vector3 = rec.node.basis * (contact - rec.grip)
			targets[other] = palm.translated_local(offset)
			rigid_pair = true
	rig.pose_grip_targets(targets, rigid_pair)
	for rec: Dictionary in mounts.values():
		var attachment: BoneAttachment3D = rec.anchor
		attachment.transform = skel.get_bone_global_pose(skel.find_bone(rec.bone_name))


func get_weapon_blade_segment_world(mounts_override: Dictionary = {}) -> Dictionary:
	var mounts: Dictionary = _last_mounts if mounts_override.is_empty() else mounts_override
	var out: Dictionary = {
		"valid": false,
		"hilt_pos": Vector3.ZERO,
		"tip_pos": Vector3.ZERO,
		"style_id": "",
		"element": "physical",
		"offhand_valid": false,
		"offhand_hilt_pos": Vector3.ZERO,
		"offhand_tip_pos": Vector3.ZERO,
	}
	for rec_val: Variant in mounts.values():
		if not (rec_val is Dictionary):
			continue
		var rec: Dictionary = rec_val as Dictionary
		var model: Node3D = rec.get("node", null) as Node3D
		if model == null or not is_instance_valid(model):
			continue
		var rec_profile: Dictionary = rec.get("profile", {}) as Dictionary
		var id: String = str(rec_profile.get("id", ""))
		var is_sec: bool = bool(rec.get("secondary", false))
		var grip_pt: Vector3 = rec.get("grip", Vector3.INF) as Vector3
		var tip_pt: Vector3 = rec.get("tip", Vector3.INF) as Vector3
		if (not grip_pt.is_finite() or not tip_pt.is_finite()) and not id.is_empty():
			var cat: Dictionary = Armory.profile(id)
			if not grip_pt.is_finite():
				grip_pt = Grip.vec3(cat.get("secondary_m" if is_sec else "grip_m"), Vector3.INF)
			if not tip_pt.is_finite():
				var raw_tip: Variant = cat.get("secondary_tip_m" if is_sec else "tip_m")
				if raw_tip is Array and (raw_tip as Array).size() >= 3:
					tip_pt = Grip.vec3(raw_tip, Vector3.INF)
		if not grip_pt.is_finite() or not tip_pt.is_finite():
			continue
		var xf: Transform3D = model.global_transform if model.is_inside_tree() else model.transform
		var h_world: Vector3 = xf * grip_pt
		var t_world: Vector3 = xf * tip_pt
		if not h_world.is_finite() or not t_world.is_finite() or h_world.distance_squared_to(t_world) <= 0.0009:
			continue
		if not bool(out["valid"]) and not is_sec:
			out["valid"] = true
			out["hilt_pos"] = h_world
			out["tip_pos"] = t_world
			out["style_id"] = str(rec_profile.get("combat_set", rec_profile.get("kind", "")))
			out["element"] = str(rec_profile.get("element", "physical"))
		else:
			out["offhand_valid"] = true
			out["offhand_hilt_pos"] = h_world
			out["offhand_tip_pos"] = t_world
			if not bool(out["valid"]):
				out["style_id"] = str(rec_profile.get("combat_set", rec_profile.get("kind", "")))
				out["element"] = str(rec_profile.get("element", "physical"))
	return out
