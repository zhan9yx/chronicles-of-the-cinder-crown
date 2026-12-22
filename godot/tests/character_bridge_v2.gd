extends SceneTree

## Headless verification suite for WP-AC21:
## Rust Subsystem Hub & gdext Single Authoritative Bridge (Motion v2 + Character v2).
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/character_bridge_v2.gd

const HUB_SCRIPT_PATH: String = "res://scripts/seed_subsystem_hub.gd"

var _passed: int = 0
var _failed: int = 0
var _failures: Array[String] = []


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg: String = label if detail.is_empty() else "%s (%s)" % [label, detail]
		_failures.append(msg)
		push_error("[FAIL] %s" % msg)


func _check_packed_unit_quats(packed: PackedFloat32Array, bone_count: int, label: String) -> void:
	_check(
		packed.size() == bone_count * 7,
		"%s packed length == 7 * bone_count" % label,
		"packed=%d bones=%d" % [packed.size(), bone_count]
	)
	if packed.size() != bone_count * 7:
		return
	var max_norm_err: float = 0.0
	var all_finite: bool = true
	var min_qw: float = 1.0
	for i in range(bone_count):
		var base: int = i * 7
		for k in range(7):
			if not is_finite(packed[base + k]):
				all_finite = false
		var qx: float = packed[base + 3]
		var qy: float = packed[base + 4]
		var qz: float = packed[base + 5]
		var qw: float = packed[base + 6]
		var norm: float = sqrt(qx * qx + qy * qy + qz * qz + qw * qw)
		max_norm_err = maxf(max_norm_err, absf(norm - 1.0))
		min_qw = minf(min_qw, qw)
	_check(all_finite, "%s packed floats are finite" % label)
	_check(
		max_norm_err <= 0.001,
		"%s packed quaternions are unit length" % label,
		"max_norm_err=%.6f" % max_norm_err
	)
	_check(
		min_qw >= -0.0001,
		"%s packed quaternions normalized to qw >= 0" % label,
		"min_qw=%.6f" % min_qw
	)


func _initialize() -> void:
	call_deferred("_run_suite")


func _run_suite() -> void:
	print("=== WP-AC21 Headless Character & Motion v2 Single-Bridge Suite ===")

	_check(
		ClassDB.class_exists(&"SeedSubsystemHubNode"),
		"GDExtension exposes SeedSubsystemHubNode"
	)
	_check(
		ClassDB.class_exists(&"SeedCharacterMotionNode"),
		"GDExtension exposes SeedCharacterMotionNode"
	)

	var base_render_objects: int = int(
		RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)
	)
	var base_video_mem: int = int(
		RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED)
	)

	var hub_script: Script = load(HUB_SCRIPT_PATH) as Script
	_check(hub_script != null, "seed_subsystem_hub.gd loads cleanly")

	var world_root: Node3D = Node3D.new()
	world_root.name = "CharacterBridgeV2TestWorld"
	root.add_child(world_root)

	var hub: Node = hub_script.call("attach_to_world", world_root, null, null)
	_check(hub != null and is_instance_valid(hub), "SeedSubsystemHub attaches cleanly")
	_check(
		int(hub.call("get_activated_rust_module_count")) == 39,
		"Activated unwired Rust module count preserved at 39"
	)

	var rust_hub: Node = hub.call("get_rust_hub_node") as Node
	var motion_node: Node = hub.call("get_character_motion_node") as Node
	_check(rust_hub != null and is_instance_valid(rust_hub), "Rust SeedSubsystemHubNode instantiated")
	_check(
		motion_node != null and is_instance_valid(motion_node),
		"Rust SeedCharacterMotionNode instantiated"
	)
	_check(
		bool(motion_node.call("is_bound_to_hub")),
		"SeedCharacterMotionNode is bound to single authoritative SeedSubsystemHubNode"
	)

	# -------------------------------------------------------------------------
	# 1. Motion v2: Avian Z-fold (Goose + Chicken) & Fail-Closed Capability Check
	# -------------------------------------------------------------------------
	var goose_req: Dictionary = {
		"actor_id": "goose_01",
		"rig_id": "c10_amb_riverbend_white_goose",
		"profile_id": "c10_amb_riverbend_white_goose",
		"topology": "avian",
		"activity": "rest",
		"sim_ms": 2400,
		"environment": {"surface": "land", "ground_y_m": 0.0, "ground_normal": [0.0, 1.0, 0.0]},
	}
	var goose_res: Dictionary = hub.call("resolve_motion_v2", goose_req)
	_check(bool(goose_res.get("ok", false)), "Goose resolve_motion_v2 succeeds", str(goose_res.get("error", "")))
	_check(str(goose_res.get("topology", "")) == "avian", "Goose resolved topology == avian")
	_check(not str(goose_res.get("posture_profile_id", "")).is_empty(), "Goose resolved posture_profile_id")

	var goose_sample: Dictionary = hub.call("sample_motion_v2", goose_req)
	_check(bool(goose_sample.get("ok", false)), "Goose sample_motion_v2 succeeds", str(goose_sample.get("error", "")))
	var goose_bones: PackedStringArray = goose_sample.get("bone_names", PackedStringArray())
	var goose_packed_from_dict: PackedFloat32Array = goose_sample.get("packed_poses_7f", PackedFloat32Array())
	_check(goose_bones.size() >= 6, "Goose canonical bone count >= 6", "count=%d" % goose_bones.size())
	_check_packed_unit_quats(goose_packed_from_dict, goose_bones.size(), "goose_dict")

	var goose_packed: PackedFloat32Array = hub.call("sample_motion_v2_packed", goose_req)
	var goose_packed_bones: PackedStringArray = hub.call("get_last_packed_bone_names")
	_check(str(hub.call("get_last_packed_error")).is_empty(), "Goose packed error is empty")
	_check(goose_packed_bones == goose_bones, "Goose packed bone_names match sample_motion_v2")
	_check(goose_packed == goose_packed_from_dict, "Goose sample_motion_v2_packed bit-exact parity")

	var goose_diag: Dictionary = goose_sample.get("extra_diagnostics", {})
	var goose_avian: Dictionary = goose_diag.get("avian", {})
	_check(float(goose_avian.get("leg_l_upper_rx", 0.0)) > 0.0, "Goose Z-fold upper leg_rx > 0")
	_check(float(goose_avian.get("leg_l_lower_rx", 0.0)) < 0.0, "Goose Z-fold lower leg_rx < 0")
	_check(int(goose_avian.get("feet_ahead_of_chest", 99)) == 0, "Goose feet_ahead_of_chest == 0")
	_check(
		float(goose_avian.get("max_visible_tibia_ratio", 99.0)) <= 0.15,
		"Goose max_visible_tibia_ratio <= 0.15",
		"val=%.4f" % float(goose_avian.get("max_visible_tibia_ratio", 99.0))
	)
	_check(
		float(goose_avian.get("max_contact_residual_m", 99.0)) <= 0.001,
		"Goose max_contact_residual_m <= 1mm",
		"val=%.6f" % float(goose_avian.get("max_contact_residual_m", 99.0))
	)
	_check(not bool(goose_avian.get("inversion_detected", true)), "Goose Z-fold zero inversion")

	# Chicken avian Z-fold
	var chicken_req: Dictionary = goose_req.duplicate(true)
	chicken_req["actor_id"] = "chicken_01"
	chicken_req["rig_id"] = "c4_wildlife_chicken"
	chicken_req["profile_id"] = "c4_wildlife_chicken"
	var chicken_sample: Dictionary = hub.call("sample_motion_v2", chicken_req)
	_check(bool(chicken_sample.get("ok", false)), "Chicken sample_motion_v2 succeeds")
	var chicken_avian: Dictionary = chicken_sample.get("extra_diagnostics", {}).get("avian", {})
	_check(float(chicken_avian.get("leg_l_upper_rx", 0.0)) > 0.0, "Chicken Z-fold upper leg_rx > 0")
	_check(float(chicken_avian.get("leg_l_lower_rx", 0.0)) < 0.0, "Chicken Z-fold lower leg_rx < 0")
	_check(int(chicken_avian.get("feet_ahead_of_chest", 99)) == 0, "Chicken feet_ahead_of_chest == 0")

	# Goose chair sit must fail closed
	var goose_chair: Dictionary = goose_req.duplicate(true)
	goose_chair["activity"] = "humanoid_seated_rest"
	var goose_chair_res: Dictionary = hub.call("resolve_motion_v2", goose_chair)
	_check(not bool(goose_chair_res.get("ok", true)), "Goose chair sit rejected fail-closed")
	_check(not str(goose_chair_res.get("code", "")).is_empty(), "Goose rejection has structured code")
	var goose_chair_packed: PackedFloat32Array = hub.call("sample_motion_v2_packed", goose_chair)
	_check(goose_chair_packed.is_empty(), "Rejected packed sample returns empty PackedFloat32Array")
	_check(not str(hub.call("get_last_packed_error")).is_empty(), "Rejected packed sample records error")

	# -------------------------------------------------------------------------
	# 2. Motion v2: Sheep 4-Hoof Transverse Gallop
	# -------------------------------------------------------------------------
	var sheep_req: Dictionary = {
		"actor_id": "sheep_01",
		"rig_id": "c4_wildlife_sheep",
		"profile_id": "c4_wildlife_sheep",
		"topology": "ruminant",
		"activity": "quadruped_gallop_transverse",
		"sim_ms": 600,
		"speed_mm_s": 4500,
		"travel_mm": 1100,
	}
	var sheep_sample: Dictionary = hub.call("sample_motion_v2", sheep_req)
	_check(bool(sheep_sample.get("ok", false)), "Sheep gallop sample_motion_v2 succeeds", str(sheep_sample.get("error", "")))
	var sheep_bones: PackedStringArray = sheep_sample.get("bone_names", PackedStringArray())
	var sheep_packed: PackedFloat32Array = hub.call("sample_motion_v2_packed", sheep_req)
	_check_packed_unit_quats(sheep_packed, sheep_bones.size(), "sheep_gallop")

	var sheep_diag: Dictionary = sheep_sample.get("extra_diagnostics", {})
	var sheep_feet: Array = sheep_diag.get("feet", [])
	_check(sheep_feet.size() == 4, "Sheep gallop has 4 independent hoof chains", "len=%d" % sheep_feet.size())
	var fl_td: float = -1.0
	var bl_td: float = -1.0
	var bend_signs_ok: bool = true
	for f_var in sheep_feet:
		var f: Dictionary = f_var as Dictionary
		var cid: String = str(f.get("contact_id", ""))
		var bs: float = float(f.get("bend_sign", 0.0))
		if cid.find("FL") >= 0 or cid.find("FR") >= 0:
			if bs <= 0.0:
				bend_signs_ok = false
		else:
			if bs >= 0.0:
				bend_signs_ok = false
		if cid.find("FL") >= 0:
			fl_td = float(f.get("touchdown_phase", -1.0))
		if cid.find("BL") >= 0:
			bl_td = float(f.get("touchdown_phase", -1.0))
	_check(bend_signs_ok, "Sheep forelimbs bend_sign +1 and hindlimbs bend_sign -1")
	_check(absf(fl_td - bl_td) > 0.05, "Sheep FL and BL touchdown phases are distinct in gallop")
	var sheep_h: float = float(sheep_diag.get("body_height_m", 0.7))
	var sheep_pelvis_delta: Array = sheep_diag.get("pelvis_delta_m", [0.0, 0.0, 0.0])
	var sheep_pelvis_dy: float = absf(float(sheep_pelvis_delta[1])) if sheep_pelvis_delta.size() >= 2 else 99.0
	_check(sheep_pelvis_dy <= 0.14 * sheep_h, "Sheep gallop pelvis bounce <= 14% H")
	var sheep_spine_deg: float = absf(rad_to_deg(float(sheep_diag.get("cumulative_spine_pitch_rad", 99.0))))
	_check(sheep_spine_deg <= 22.0, "Sheep gallop cumulative spine pitch <= 22 deg", "deg=%.2f" % sheep_spine_deg)

	# -------------------------------------------------------------------------
	# 3. Motion v2: Humanoid 1h_sword vs magic_staff (ActionTimeline + Silenced)
	# -------------------------------------------------------------------------
	var sword_req: Dictionary = {
		"actor_id": "player_hero",
		"rig_id": "hero_standard",
		"profile_id": "humanoid_standard",
		"topology": "humanoid",
		"activity": "1h_sword",
		"sim_ms": 260,
		"equipment": {
			"weapon_class": "1h_sword",
			"grip": "one_hand",
			"can_cast_magic": true,
		},
		"action": {
			"action_id": 101,
			"skill_id": "skill_sword_slash",
			"phase": "ACTIVE",
			"start_ms": 0,
			"active_at_ms": 140,
			"recover_at_ms": 380,
			"end_ms": 600,
			"impact_at_ms": 260,
			"elapsed_ms": 260,
		},
	}
	var staff_req: Dictionary = {
		"actor_id": "player_hero",
		"rig_id": "hero_standard",
		"profile_id": "humanoid_standard",
		"topology": "humanoid",
		"activity": "magic_staff",
		"sim_ms": 260,
		"equipment": {
			"weapon_class": "magic_staff",
			"grip": "two_hand",
			"can_cast_magic": true,
		},
		"action": {
			"action_id": 102,
			"skill_id": "skill_arcane_bolt",
			"phase": "ACTIVE",
			"start_ms": 0,
			"active_at_ms": 140,
			"recover_at_ms": 380,
			"end_ms": 600,
			"impact_at_ms": 260,
			"elapsed_ms": 260,
			"is_projectile": true,
		},
	}
	var sword_sample: Dictionary = hub.call("sample_motion_v2", sword_req)
	var staff_sample: Dictionary = hub.call("sample_motion_v2", staff_req)
	_check(bool(sword_sample.get("ok", false)), "Humanoid 1h_sword sample succeeds", str(sword_sample.get("error", "")))
	_check(bool(staff_sample.get("ok", false)), "Humanoid magic_staff sample succeeds", str(staff_sample.get("error", "")))
	_check(
		str(sword_sample.get("primary_layer_id", "")) == "upper_combat_weapon",
		"1h_sword routes to upper_combat_weapon"
	)
	_check(
		str(staff_sample.get("primary_layer_id", "")) == "upper_combat_magic",
		"magic_staff routes to upper_combat_magic"
	)

	var sword_packed: PackedFloat32Array = hub.call("sample_motion_v2_packed", sword_req)
	var staff_packed: PackedFloat32Array = hub.call("sample_motion_v2_packed", staff_req)
	_check_packed_unit_quats(sword_packed, int(sword_sample.get("bone_count", 0)), "sword_packed")
	_check_packed_unit_quats(staff_packed, int(staff_sample.get("bone_count", 0)), "staff_packed")
	var max_pose_diff: float = 0.0
	if sword_packed.size() == staff_packed.size():
		for i in range(sword_packed.size()):
			max_pose_diff = maxf(max_pose_diff, absf(sword_packed[i] - staff_packed[i]))
	_check(
		max_pose_diff > 0.05,
		"1h_sword and magic_staff packed poses are distinct",
		"max_diff=%.4f" % max_pose_diff
	)
	var staff_diag: Dictionary = staff_sample.get("extra_diagnostics", {})
	if staff_diag.has("secondary_grip_residual_m") and staff_diag["secondary_grip_residual_m"] != null:
		_check(
			float(staff_diag["secondary_grip_residual_m"]) <= 0.001,
			"magic_staff two-hand grip residual <= 1mm",
			"res=%.6f" % float(staff_diag["secondary_grip_residual_m"])
		)

	# Silenced mage fails closed with approved fallback `staff_melee`
	var silenced_staff: Dictionary = staff_req.duplicate(true)
	silenced_staff["equipment"]["silenced"] = true
	var silenced_res: Dictionary = hub.call("resolve_motion_v2", silenced_staff)
	_check(not bool(silenced_res.get("ok", true)), "Silenced magic_staff fails closed")
	_check(str(silenced_res.get("code", "")) == "silenced", "Silenced rejection code == silenced")
	_check(
		str(silenced_res.get("approved_fallback", "")) == "staff_melee",
		"Silenced magic_staff approved_fallback == staff_melee"
	)

	# Humanoid chair sit without seat anchor fails closed
	var sit_no_anchor: Dictionary = {
		"actor_id": "player_hero",
		"rig_id": "hero_standard",
		"profile_id": "humanoid_standard",
		"topology": "humanoid",
		"activity": "humanoid_seated_rest",
		"sim_ms": 500,
	}
	var sit_err: Dictionary = hub.call("resolve_motion_v2", sit_no_anchor)
	_check(not bool(sit_err.get("ok", true)), "Humanoid seated rest without seat anchor fails closed")
	_check(
		str(sit_err.get("code", "")) == "missing_required_anchor",
		"Seated rest rejection code == missing_required_anchor"
	)

	# -------------------------------------------------------------------------
	# 4. 2PC Equipment: prepare -> abort (ZERO state mutation)
	# -------------------------------------------------------------------------
	var digest_before_abort: String = str(rust_hub.call("get_state_digest"))
	var qty_before_abort: int = int(hub.call("get_inventory_item_quantity_v2", "player_hero", "inst_hero_deel_inner"))
	_check(qty_before_abort == 1, "Hero starter inventory holds inst_hero_deel_inner (qty=1)")

	var prep_abort: Dictionary = hub.call(
		"prepare_equipment_v2",
		"cmd_gd_abort_1",
		"player_hero",
		0,
		{
			"op": "equip",
			"item_instance_id": "inst_hero_deel_inner",
			"target_host_slot": "upper_outfit",
			"allow_replace": false,
		}
	)
	_check(bool(prep_abort.get("ok", false)), "prepare_equipment_v2 for abort succeeds", str(prep_abort.get("error", "")))
	_check(bool(prep_abort.get("all_fits_passed", false)), "WearableFitterV2 fit passed during prepare")
	_check(str(rust_hub.call("get_state_digest")) == digest_before_abort, "Prepare does not mutate hub digest")

	var abort_rcpt: Dictionary = hub.call("abort_equipment_v2", str(prep_abort.get("tx_id", "")), "player_hero")
	_check(bool(abort_rcpt.get("ok", false)), "abort_equipment_v2 succeeds", str(abort_rcpt.get("error", "")))
	_check(str(abort_rcpt.get("state", "")) == "Aborted", "abort state == Aborted", "actual=%s" % str(abort_rcpt.get("state", "")))
	_check(str(rust_hub.call("get_state_digest")) == digest_before_abort, "Abort leaves hub state digest untouched")
	_check(
		int(hub.call("get_inventory_item_quantity_v2", "player_hero", "inst_hero_deel_inner")) == 1,
		"Abort leaves inventory item quantity untouched"
	)

	# -------------------------------------------------------------------------
	# 5. 2PC Equipment: prepare -> commit (L1+L2+L3+L4), idempotent replay, cross-actor rejection
	# -------------------------------------------------------------------------
	var layers: Array[Dictionary] = [
		{"rev": 0, "cmd": "cmd_gd_l1", "inst": "inst_hero_deel_inner", "slot": "upper_outfit"},
		{"rev": 1, "cmd": "cmd_gd_l2", "inst": "inst_hero_deel_outer", "slot": "upper_outfit"},
		{"rev": 2, "cmd": "cmd_gd_l3", "inst": "inst_hero_falconer_vest", "slot": "upper_outfit"},
		{"rev": 3, "cmd": "cmd_gd_l4", "inst": "inst_hero_halfcape", "slot": "cloak_backpiece"},
	]
	for entry in layers:
		var p: Dictionary = hub.call(
			"prepare_equipment_v2",
			str(entry["cmd"]),
			"player_hero",
			int(entry["rev"]),
			{
				"op": "equip",
				"item_instance_id": str(entry["inst"]),
				"target_host_slot": str(entry["slot"]),
				"allow_replace": false,
			}
		)
		_check(bool(p.get("ok", false)), "Prepare %s succeeds" % str(entry["cmd"]), str(p.get("error", "")))
		_check(bool(p.get("all_fits_passed", false)), "WearableFitterV2 passed for %s" % str(entry["inst"]))
		var c: Dictionary = hub.call("commit_equipment_v2", str(p.get("tx_id", "")), "player_hero")
		_check(bool(c.get("ok", false)), "Commit %s succeeds" % str(entry["cmd"]), str(c.get("error", "")))
		_check(int(c.get("committed_revision", 0)) == int(entry["rev"]) + 1, "Revision advances to %d" % (int(entry["rev"]) + 1))
		_check(
			int(hub.call("get_inventory_item_quantity_v2", "player_hero", str(entry["inst"]))) == 0,
			"Atomic inventory deduct to 0 for %s" % str(entry["inst"])
		)

	# Single-authoritative parity: query via SeedSubsystemHubNode directly
	var hero_via_hub_node: Dictionary = rust_hub.call("get_character_appearance", "player_hero")
	_check(bool(hero_via_hub_node.get("ok", false)), "Direct SeedSubsystemHubNode appearance query succeeds")
	_check(int(hero_via_hub_node.get("worn_item_count", 0)) == 4, "Single authoritative hub reflects all 4 worn items")

	# Idempotent replay of cmd_gd_l1 (zero double-deduct)
	var digest_before_replay: String = str(rust_hub.call("get_state_digest"))
	var replay_p: Dictionary = hub.call(
		"prepare_equipment_v2",
		"cmd_gd_l1",
		"player_hero",
		0,
		{
			"op": "equip",
			"item_instance_id": "inst_hero_deel_inner",
			"target_host_slot": "upper_outfit",
			"allow_replace": false,
		}
	)
	_check(bool(replay_p.get("ok", false)), "Idempotent replay prepare succeeds")
	_check(bool(replay_p.get("is_idempotent_replay", false)), "Idempotent replay flagged true")
	var replay_c: Dictionary = hub.call("commit_equipment_v2", str(replay_p.get("tx_id", "")), "player_hero")
	_check(bool(replay_c.get("ok", false)), "Idempotent replay commit succeeds")
	_check(int(replay_c.get("committed_revision", 0)) == 1, "Idempotent replay preserves original revision 1")
	_check(str(rust_hub.call("get_state_digest")) == digest_before_replay, "Idempotent replay performs zero extra mutation")

	# Mutated payload with same cmd_id -> command_conflict
	var conflict_p: Dictionary = hub.call(
		"prepare_equipment_v2",
		"cmd_gd_l1",
		"player_hero",
		0,
		{
			"op": "equip",
			"item_instance_id": "inst_hero_deel_boots",
			"target_host_slot": "footwear_shoes",
			"allow_replace": false,
		}
	)
	_check(not bool(conflict_p.get("ok", true)), "Altered payload for committed cmd_id fails closed")
	_check(str(conflict_p.get("code", "")) == "command_conflict", "Conflict code == command_conflict")

	# Cross-actor rejection (prepare foreign item, commit foreign tx, abort foreign tx)
	var cross_prep: Dictionary = hub.call(
		"prepare_equipment_v2",
		"cmd_gd_cross_1",
		"player_hero",
		-1,
		{
			"op": "equip",
			"item_instance_id": "inst_arin_deel_outer",
			"target_host_slot": "upper_outfit",
			"allow_replace": false,
		}
	)
	_check(not bool(cross_prep.get("ok", true)), "Cross-actor item equip rejected fail-closed")

	var arin_prep: Dictionary = hub.call(
		"prepare_equipment_v2",
		"cmd_gd_arin_1",
		"npc_companion_arin",
		0,
		{
			"op": "equip",
			"item_instance_id": "inst_arin_deel_outer",
			"target_host_slot": "upper_outfit",
			"allow_replace": false,
		}
	)
	_check(bool(arin_prep.get("ok", false)), "Companion Arin prepare succeeds")
	var arin_tx_id: String = str(arin_prep.get("tx_id", ""))
	var hijack_commit: Dictionary = hub.call("commit_equipment_v2", arin_tx_id, "player_hero")
	_check(not bool(hijack_commit.get("ok", true)), "Cross-actor commit hijack rejected")
	_check(str(hijack_commit.get("code", "")) == "cross_actor_violation", "Hijack commit code == cross_actor_violation")
	var hijack_abort: Dictionary = hub.call("abort_equipment_v2", arin_tx_id, "player_hero")
	_check(not bool(hijack_abort.get("ok", true)), "Cross-actor abort hijack rejected")
	_check(str(hijack_abort.get("code", "")) == "cross_actor_violation", "Hijack abort code == cross_actor_violation")
	var arin_abort: Dictionary = hub.call("abort_equipment_v2", arin_tx_id, "npc_companion_arin")
	_check(bool(arin_abort.get("ok", false)), "Owner Arin aborts own tx cleanly")

	# -------------------------------------------------------------------------
	# 6. Legacy equip_item() Routed Through Validated v2 Path
	# -------------------------------------------------------------------------
	var wep_ok: Dictionary = hub.call("equip_item", "main_hand", "c2_wep_copperanvil_runic_warhammer")
	_check(bool(wep_ok.get("ok", false)), "Legacy weapon equip_item succeeds", str(wep_ok.get("error", "")))

	var coat_ok: Dictionary = hub.call("equip_item", "torso", "c2_ward_upper_copperanvil_riveted_forgecoat")
	_check(bool(coat_ok.get("ok", false)), "Legacy wearable equip_item succeeds via v2 fitter", str(coat_ok.get("error", "")))
	_check(str(coat_ok.get("validated_via", "")) == "v2_tx_fitter", "Legacy wearable validated_via == v2_tx_fitter")
	_check(bool(coat_ok.get("fit_passed", false)), "Legacy wearable fit_passed == true")

	var bad_unknown: Dictionary = hub.call("equip_item", "torso", "nonexistent_ghost_tunic")
	_check(not bool(bad_unknown.get("ok", true)), "Legacy equip_item rejects unknown garment")
	_check(str(bad_unknown.get("code", "")) == "unknown_garment_descriptor", "Unknown garment code matches")

	var bad_slot_mismatch: Dictionary = hub.call("equip_item", "cloak", "steppe_deel_boots")
	_check(not bool(bad_slot_mismatch.get("ok", true)), "Legacy equip_item rejects hostSlot mismatch")
	_check(str(bad_slot_mismatch.get("code", "")) == "host_slot_mismatch", "HostSlot mismatch code matches")

	var bad_slot_name: Dictionary = hub.call("equip_item", "wings", "steppe_deel_outer")
	_check(not bool(bad_slot_name.get("ok", true)), "Legacy equip_item rejects unsupported slot")
	_check(str(bad_slot_name.get("code", "")) == "invalid_slot", "Invalid slot code matches")

	# Protected-zone HEAD mask garment must be rejected both on registration and transaction-time equip_item
	var illegal_head_desc: Dictionary = {
		"schemaVersion": 2,
		"id": "audit_illegal_head_cull",
		"entryId": "audit_illegal_head_cull",
		"hostSlot": "headwear_hat",
		"mountSlots": ["helmet"],
		"layer": 3,
		"optTier": "G-OPT1",
		"voxelSizeMeters": 0.010,
		"requiredBones": ["head"],
		"requiredSockets": ["head.crown"],
		"coverageMask": ["HEAD"],
		"preserveMask": [],
		"clearanceByRegionM": {"HEAD": 0.036},
		"shellOffsetMeters": 0.036,
		"compatibleRigProfiles": ["all_humanoids", "steppe_standard"],
		"excludedTraits": [],
		"accommodationIds": [],
		"garmentParts": [{
			"partId": "part_illegal_head",
			"bone": "head",
			"rigidity": "rigid",
			"layer": 3,
			"clearanceM": 0.036,
			"voxelSizeMeters": 0.010,
			"materialId": "metal",
			"cuffThicknessM": 0.008,
			"requiresClosedCrown": true,
			"declaredOpenings": [],
			"firstPersonVisible": false,
		}],
		"clothParts": [],
		"paletteSlots": ["metal_primary"],
	}
	var reg_reject: Dictionary = hub.call("register_garment_v2", illegal_head_desc)
	_check(not bool(reg_reject.get("ok", true)), "register_garment_v2 blocks protected HEAD mask")
	_check(str(reg_reject.get("code", "")) == "protected_body_mask_violation", "Registration code == protected_body_mask_violation")

	var audit_inject: Dictionary = hub.call("register_garment_unchecked_for_audit_v2", illegal_head_desc)
	_check(bool(audit_inject.get("ok", false)), "Audit injection of unchecked descriptor succeeds")
	var digest_before_head: String = str(rust_hub.call("get_state_digest"))
	var head_reject: Dictionary = hub.call("equip_item", "head", "audit_illegal_head_cull")
	_check(not bool(head_reject.get("ok", true)), "Legacy equip_item rejects protected HEAD mask fail-closed")
	_check(str(head_reject.get("code", "")) == "protected_body_mask_violation", "equip_item code == protected_body_mask_violation")
	_check(str(rust_hub.call("get_state_digest")) == digest_before_head, "Failed protected-zone equip leaves hub digest untouched")

	# -------------------------------------------------------------------------
	# 7. Character Appearance Roundtrip + Idempotency + Fail-Closed + F5/F9 Persistence
	# -------------------------------------------------------------------------
	var app0: Dictionary = hub.call("get_character_appearance", "player_hero")
	_check(bool(app0.get("ok", false)), "get_character_appearance succeeds")
	_check(int(app0.get("appearance_revision", 0)) == 1, "Initial appearance_revision == 1")

	var app_upd: Dictionary = hub.call(
		"update_character_appearance",
		"cmd_gd_app_1",
		"player_hero",
		{
			"expected_revision": 1,
			"hairstyle_id": "steppe_braid_07",
			"hair_color_hex": "#3a2618",
			"eye_iris_hex": "#2b6f8e",
		}
	)
	_check(bool(app_upd.get("ok", false)), "update_character_appearance succeeds", str(app_upd.get("error", "")))
	_check(int(app_upd.get("committed_revision", 0)) == 2, "Appearance revision increments to 2")
	_check(not bool(app_upd.get("is_idempotent_replay", true)), "First appearance update is not replay")

	var app1: Dictionary = hub.call("get_character_appearance", "player_hero")
	var recipe1: Dictionary = app1.get("recipe", {})
	_check(str(recipe1.get("hairstyleId", "")) == "steppe_braid_07", "Updated hairstyleId persisted")
	_check(str(recipe1.get("hairColorHex", "")) == "#3a2618", "Updated hairColorHex persisted")
	_check(str(recipe1.get("eyeIrisHex", "")) == "#2b6f8e", "Updated eyeIrisHex persisted")

	# Idempotent replay of appearance update
	var app_replay: Dictionary = hub.call(
		"update_character_appearance",
		"cmd_gd_app_1",
		"player_hero",
		{
			"expected_revision": 1,
			"hairstyle_id": "steppe_braid_07",
			"hair_color_hex": "#3a2618",
			"eye_iris_hex": "#2b6f8e",
		}
	)
	_check(bool(app_replay.get("ok", false)), "Appearance idempotent replay succeeds")
	_check(bool(app_replay.get("is_idempotent_replay", false)), "Appearance replay flagged true")
	_check(int(app_replay.get("committed_revision", 0)) == 2, "Appearance replay preserves revision 2")

	# Invalid hex fails closed with zero state mutation
	var digest_before_bad_hex: String = str(rust_hub.call("get_state_digest"))
	var bad_hex: Dictionary = hub.call(
		"update_character_appearance",
		"cmd_gd_app_bad_hex",
		"player_hero",
		{"hair_color_hex": "#ZZZZZZ"}
	)
	_check(not bool(bad_hex.get("ok", true)), "Invalid hex appearance edit fails closed")
	_check(str(rust_hub.call("get_state_digest")) == digest_before_bad_hex, "Failed appearance edit leaves digest untouched")

	# F5 save -> mutate -> F9 load restores exact appearance + loadout + digest across BOTH nodes
	var snap: Dictionary = hub.call("save_full_hub_state")
	var saved_digest: String = str(rust_hub.call("get_state_digest"))
	var mutate_after_save: Dictionary = hub.call(
		"update_character_appearance",
		"cmd_gd_app_post_f5",
		"player_hero",
		{"hairstyle_id": "steppe_topknot_02"}
	)
	_check(bool(mutate_after_save.get("ok", false)), "Post-F5 appearance mutation succeeds")
	_check(str(rust_hub.call("get_state_digest")) != saved_digest, "Post-F5 mutation changes digest")

	var loaded_ok: bool = bool(hub.call("load_full_hub_state", snap))
	_check(loaded_ok, "F9 load_full_hub_state succeeds")
	_check(str(rust_hub.call("get_state_digest")) == saved_digest, "F9 restores exact hub state digest")
	var app_restored: Dictionary = motion_node.call("get_character_appearance", "player_hero")
	_check(
		str(app_restored.get("recipe", {}).get("hairstyleId", "")) == "steppe_braid_07",
		"SeedCharacterMotionNode immediately reflects F9 restored appearance (single authoritative state)"
	)

	# -------------------------------------------------------------------------
	# 8. Strict Teardown: 0 Orphan Nodes & 0 RID Leaks
	# -------------------------------------------------------------------------
	hub.call("cleanup")
	world_root.remove_child(hub)
	hub.free()
	root.remove_child(world_root)
	world_root.free()

	await process_frame
	await process_frame

	var orphan_count: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var final_render_objects: int = int(
		RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)
	)
	var final_video_mem: int = int(
		RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED)
	)
	_check(orphan_count == 0, "0 orphan nodes on teardown", "orphans=%d" % orphan_count)
	_check(
		final_render_objects <= base_render_objects,
		"0 leaked render objects/RIDs on teardown",
		"base=%d final=%d" % [base_render_objects, final_render_objects]
	)
	_check(
		final_video_mem <= base_video_mem,
		"0 leaked video memory on teardown",
		"base=%d final=%d" % [base_video_mem, final_video_mem]
	)

	print("WP-AC21 Results: passed=%d failed=%d orphans=%d" % [_passed, _failed, orphan_count])
	if _failed > 0:
		for fmsg in _failures:
			print("  FAILED: %s" % fmsg)
		quit(1)
	else:
		print("WP-AC21 ALL CHECKS PASSED")
		quit(0)
