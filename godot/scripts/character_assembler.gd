class_name CharacterAssembler
extends Node

## WP-AC23: Authoritative Godot Modular Character & Layered Wardrobe Assembler.
## Coordinates `AvatarRig`, `WearableFitter`, `ClothRig`, and `GarmentMountTransaction` to provide:
## - Concentric 4-layer (`L1..L4`) garment occupancy and `hostSlot -> mountSlot` routing
##   matching `data/characters/slot_mapping.json` & Rust `character_v2/loadout.rs`.
## - Reference-counted `bodyMask` (`masked_zone_refcount`) across stacked `L1..L4` garments:
##   unequipping an outer layer decrements counts and restores underlying body visibility ONLY
##   when a region's refcount reaches `0`, while permanently forbidding masking `HEAD`/`NECK`/`HAND_L`/`HAND_R`.
## - Non-destructive hair coexistence (`hair.default` / `hair.under_hat` / `hair.under_helmet`)
##   preserving `AvatarRig.saved_hairstyle_id` across all hat/helmet equip/unequip transitions.
## - Per-instance shader palette isolation (`skin_living`, `hair`, `eye_iris`,
##   `cloth_primary`, `cloth_secondary`, `cloth_accent`) across multiple actors sharing the same asset.
## - Deterministic 2-phase `prepare / commit / abort` mounting and zero-leak teardown.

signal assembly_changed(snapshot: Dictionary)

const Wardrobe := preload("res://scripts/seed_wardrobe_runtime.gd")
const CANONICAL_STYLE_ID: String = "teardown_v7_option3"
const V7_WARDROBE_SLOTS_8: Array[String] = [
	"upper_outfit",
	"lower_outfit",
	"footwear_shoes",
	"waist_ornament",
	"cloak_backpiece",
	"headwear_hat",
	"face_accessory",
	"gloves",
]
const PROTECTED_BODY_MASK_REGIONS: Array = ["HEAD", "NECK", "HAND_L", "HAND_R"]
const LEG_CONTINUITY_REGIONS: Array[String] = ["SHIN_L", "SHIN_R", "THIGH_L", "THIGH_R"]
const SHIN_CONTINUITY_REGIONS: Array[String] = ["SHIN_L", "SHIN_R"]
const LEG_OPEN_HEM_TOKENS: Array[String] = [
	"skirt", "dress", "robe", "tunic", "kilt", "sarong", "kirtle",
	"tasset", "apron", "train", "split_hem", "sash", "girdle",
]
const LEG_COVERAGE_SEAM_TOL_M: float = 0.015
const LEG_COVERAGE_END_TOL_M: float = 0.020
const LEG_COVERAGE_XZ_TOL_M: float = 0.025

const HOST_SLOT_ALLOWED_MOUNTS: Dictionary = {
	"headwear_hat": ["hair", "hat", "helmet", "crown"],
	"face_accessory": ["eyes", "mask", "ear.L", "ear.R", "horn.L", "horn.R"],
	"upper_outfit": ["under_top", "outer_top", "armor_chest", "shawl"],
	"lower_outfit": ["under_bottom", "outer_bottom", "skirt", "greaves"],
	"waist_ornament": ["belt", "belt.L", "belt.R", "apron"],
	"cloak_backpiece": ["cape", "shawl", "back_accessory", "outer_top"],
	"footwear_shoes": ["foot.L", "foot.R"],
	"gloves": ["glove.L", "glove.R", "bracer.L", "bracer.R"],
	"hair": ["hair"],
}

const MOUNT_SLOT_POLICIES: Dictionary = {
	"hair": {"exclusive_group": "scalp_hair", "allowed_layers": [1, 2], "primary_socket": "head.scalp"},
	"hat": {"exclusive_group": "head_crown_wear", "allowed_layers": [2, 3], "primary_socket": "head.crown"},
	"helmet": {"exclusive_group": "head_crown_wear", "allowed_layers": [2, 3], "primary_socket": "head.crown"},
	"crown": {"exclusive_group": "head_crown_wear", "allowed_layers": [2, 3], "primary_socket": "head.crown"},
	"eyes": {"exclusive_group": "face_eyes", "allowed_layers": [1, 2, 3], "primary_socket": "head.face"},
	"mask": {"exclusive_group": "face_lower_mask", "allowed_layers": [1, 2, 3], "primary_socket": "head.face"},
	"ear.L": {"exclusive_group": "ear_L", "allowed_layers": [1, 2], "primary_socket": "head.ear.L"},
	"ear.R": {"exclusive_group": "ear_R", "allowed_layers": [1, 2], "primary_socket": "head.ear.R"},
	"horn.L": {"exclusive_group": "horn_L", "allowed_layers": [1, 2, 3], "primary_socket": "head.horn.L"},
	"horn.R": {"exclusive_group": "horn_R", "allowed_layers": [1, 2, 3], "primary_socket": "head.horn.R"},
	"under_top": {"exclusive_group": "torso_L1", "allowed_layers": [1], "primary_socket": ""},
	"outer_top": {"exclusive_group": "torso_L2", "allowed_layers": [2, 3], "primary_socket": ""},
	"armor_chest": {"exclusive_group": "torso_L3", "allowed_layers": [3], "primary_socket": ""},
	"under_bottom": {"exclusive_group": "legs_L1", "allowed_layers": [1], "primary_socket": "pelvis"},
	"outer_bottom": {"exclusive_group": "legs_L2", "allowed_layers": [2, 3], "primary_socket": "pelvis"},
	"skirt": {"exclusive_group": "pelvis_skirt", "allowed_layers": [2, 3], "primary_socket": "pelvis"},
	"greaves": {"exclusive_group": "legs_L3_greaves", "allowed_layers": [3], "primary_socket": ""},
	"belt": {"exclusive_group": "waist_center", "allowed_layers": [2, 3, 4], "primary_socket": "pelvis"},
	"belt.L": {"exclusive_group": "waist_L", "allowed_layers": [2, 3, 4], "primary_socket": "belt.L"},
	"belt.R": {"exclusive_group": "waist_R", "allowed_layers": [2, 3, 4], "primary_socket": "belt.R"},
	"apron": {"exclusive_group": "waist_apron", "allowed_layers": [2, 3, 4], "primary_socket": "pelvis"},
	"cape": {"exclusive_group": "back_cape", "allowed_layers": [4], "primary_socket": "cape.root"},
	"shawl": {"exclusive_group": "shoulder_shawl", "allowed_layers": [2, 3, 4], "primary_socket": "cape.root"},
	"back_accessory": {"exclusive_group": "back_pack", "allowed_layers": [3, 4], "primary_socket": "back.high"},
	"foot.L": {"exclusive_group": "foot_L", "allowed_layers": [1, 2, 3], "primary_socket": ""},
	"foot.R": {"exclusive_group": "foot_R", "allowed_layers": [1, 2, 3], "primary_socket": ""},
	"bracer.L": {"exclusive_group": "bracer_L", "allowed_layers": [2, 3], "primary_socket": ""},
	"bracer.R": {"exclusive_group": "bracer_R", "allowed_layers": [2, 3], "primary_socket": ""},
	"glove.L": {"exclusive_group": "glove_L", "allowed_layers": [1, 2, 3], "primary_socket": ""},
	"glove.R": {"exclusive_group": "glove_R", "allowed_layers": [1, 2, 3], "primary_socket": ""},
}

var actor_id: String = ""
var avatar_rig: AvatarRig = null
var wearable_fitter: WearableFitter = null
var tx_manager: GarmentMountTransaction = null

var _owns_fitter: bool = false
var _revision: int = 0
var _mounted_records: Dictionary = {} # item_instance_id -> metadata dict
var _slot_occupancy: Dictionary = {} # "L{layer}:{mount_slot}" -> item_instance_id
var _exclusive_group_occupancy: Dictionary = {} # exclusive_group -> item_instance_id
var masked_zone_refcount: Dictionary = {} # BodyMaskRegion -> int (> 0)
var _actor_palette: Dictionary = {}
var _v7_seam_guard_report: Dictionary = {}


func _init() -> void:
	tx_manager = GarmentMountTransaction.new()


func _exit_tree() -> void:
	if tx_manager != null:
		tx_manager.abort_all()


func bind_avatar(
	rig: AvatarRig,
	fitter: WearableFitter = null,
	p_actor_id: String = ""
) -> Dictionary:
	avatar_rig = rig
	actor_id = p_actor_id.strip_edges() if not p_actor_id.strip_edges().is_empty() else (rig.name if rig != null else "actor")

	if _owns_fitter and wearable_fitter != null and is_instance_valid(wearable_fitter) and wearable_fitter != fitter:
		wearable_fitter.unmount_all_v2()
		if wearable_fitter.get_parent() != null:
			wearable_fitter.get_parent().remove_child(wearable_fitter)
		wearable_fitter.free()
		_owns_fitter = false

	if fitter != null:
		wearable_fitter = fitter
		_owns_fitter = false
	else:
		wearable_fitter = WearableFitter.new()
		wearable_fitter.name = "AssemblerWearableFitter"
		add_child(wearable_fitter)
		_owns_fitter = true

	if tx_manager == null:
		tx_manager = GarmentMountTransaction.new()

	_revision = 0
	_mounted_records.clear()
	_slot_occupancy.clear()
	_exclusive_group_occupancy.clear()
	masked_zone_refcount.clear()
	_v7_seam_guard_report.clear()
	if avatar_rig != null:
		_actor_palette = avatar_rig.get_palette_channels()
		_v7_seam_guard_report = avatar_rig.get_v7_seam_status()

	return {
		"ok": avatar_rig != null and wearable_fitter != null,
		"actor_id": actor_id,
		"revision": _revision,
		"v7_seam_ok": bool(_v7_seam_guard_report.get("ok", false)),
		"v7_pivots_intact": bool(_v7_seam_guard_report.get("pivots_intact", false)),
	}


func get_v7_seam_guard_report() -> Dictionary:
	if avatar_rig != null and is_instance_valid(avatar_rig):
		_v7_seam_guard_report = avatar_rig.get_v7_seam_status()
	return _v7_seam_guard_report.duplicate(true)


func get_avatar_rig() -> AvatarRig:
	return avatar_rig


func get_wearable_fitter() -> WearableFitter:
	return wearable_fitter


func get_revision() -> int:
	return _revision


func get_body_mask_refcounts() -> Dictionary:
	return masked_zone_refcount.duplicate(true)


func get_masked_zone_refcount(region: String) -> int:
	return int(masked_zone_refcount.get(region.strip_edges().to_upper(), 0))


func get_mounted_records() -> Dictionary:
	return _mounted_records.duplicate(true)


func get_hair_coexistence_state() -> Dictionary:
	if avatar_rig == null or not is_instance_valid(avatar_rig):
		return {}
	return avatar_rig.get_hair_coexistence_state()


## Sets per-actor palette channels (`skin_living`, `hair`, `eye_iris`, `cloth_primary`,
## `cloth_secondary`, `cloth_accent`, etc.) and pushes isolated shader uniforms to the
## actor's body, modular parts, and all currently mounted garments.
func set_actor_palette(overrides: Dictionary) -> Dictionary:
	if avatar_rig == null or not is_instance_valid(avatar_rig):
		return {}
	_actor_palette = avatar_rig.set_palette_overrides(overrides, true)
	# Re-apply per-garment dye overrides on top of the updated actor base palette
	if wearable_fitter != null and is_instance_valid(wearable_fitter):
		for inst_id_v: Variant in _mounted_records.keys():
			var rec: Dictionary = _mounted_records[inst_id_v] as Dictionary
			if rec.has("r6_wardrobe"):
				continue
			var g_ovr: Dictionary = rec.get("palette_overrides", {}) as Dictionary
			if not g_ovr.is_empty():
				var mrec: Dictionary = wearable_fitter.get_v2_mount_record(str(inst_id_v))
				for mn_v: Variant in mrec.get("mounted_nodes", []) as Array:
					if mn_v is Node and is_instance_valid(mn_v):
						avatar_rig.apply_palette_to_subtree(mn_v as Node, g_ovr)
	return _actor_palette.duplicate(true)


# ============================================================================
# 2-Phase Transaction Entry Points (`prepare / commit / abort`)
# ============================================================================

func prepare_equip(
	plan: Dictionary,
	allow_replace: bool = false,
	cmd_id: String = ""
) -> Dictionary:
	var resolved := _resolve_wardrobe_plan(plan)
	if not resolved.ok:
		return resolved
	return tx_manager.prepare(self, {
		"op": "swap" if allow_replace else "equip",
		"plan": resolved.plan,
		"allow_replace": allow_replace,
		"cmd_id": cmd_id,
	})


func prepare_batch(
	plans: Array,
	remove_ids: Array = [],
	allow_replace: bool = true,
	cmd_id: String = ""
) -> Dictionary:
	var resolved_plans := []
	for plan: Variant in plans:
		if not plan is Dictionary:
			continue
		var resolved := _resolve_wardrobe_plan(plan)
		if not resolved.ok:
			return resolved
		resolved_plans.append(resolved.plan)
	return tx_manager.prepare(self, {
		"op": "apply_loadout",
		"plans": resolved_plans,
		"remove_ids": remove_ids,
		"allow_replace": allow_replace,
		"cmd_id": cmd_id,
	})


func _resolve_wardrobe_plan(plan: Dictionary) -> Dictionary:
	if not plan.has("r6_wardrobe"):
		var pid: String = WearableFitter.extract_plan_item_id(plan)
		var has_direct_v7_geo: bool = (
			Wardrobe.is_v7_cgrip_glove(pid)
			and (plan.has("bone_parts") or plan.has("rigid_sockets") or plan.has("v7_wardrobe"))
		)
		if Wardrobe.has_item(pid) and not has_direct_v7_geo and not bool(plan.get("legacy_cultural_base", false)):
			return {"ok": false, "error": "missing_wardrobe_fit_plan", "reason": "missing_wardrobe_fit_plan"}
		return {"ok": true, "plan": plan}
	var resolved := Wardrobe.resolve_plan_for_rig(plan, avatar_rig.skeleton if is_instance_valid(avatar_rig) else null)
	if not resolved.ok:
		resolved["error"] = resolved.get("reason", "wardrobe_fit_rejected")
	return resolved


func commit_tx(
	tx_id: String,
	rd: RenderingDevice = null,
	lifetime: RdLifetime = null
) -> Dictionary:
	var res: Dictionary = tx_manager.commit(tx_id, rd, lifetime)
	if bool(res.get("ok", false)):
		assembly_changed.emit(get_assembly_snapshot())
	return res


func abort_tx(tx_id: String) -> Dictionary:
	return tx_manager.abort(tx_id)


func equip_garment_plan(
	plan: Dictionary,
	allow_replace: bool = false,
	cmd_id: String = "",
	rd: RenderingDevice = null,
	lifetime: RdLifetime = null
) -> Dictionary:
	var prep: Dictionary = prepare_equip(plan, allow_replace, cmd_id)
	if not bool(prep.get("ok", false)):
		return prep
	return commit_tx(str(prep["tx_id"]), rd, lifetime)


func swap_garment_plan(
	plan: Dictionary,
	cmd_id: String = "",
	rd: RenderingDevice = null,
	lifetime: RdLifetime = null
) -> Dictionary:
	return equip_garment_plan(plan, true, cmd_id, rd, lifetime)


func unequip_garment(
	item_instance_or_id: String,
	cmd_id: String = "",
	rd: RenderingDevice = null,
	lifetime: RdLifetime = null
) -> Dictionary:
	var key: String = _resolve_mounted_instance_key(item_instance_or_id)
	if key.is_empty():
		return {
			"ok": false,
			"state": GarmentMountTransaction.STATE_REJECTED,
			"error": "worn_item_not_found",
			"detail": "Item '%s' is not currently mounted" % item_instance_or_id,
		}
	var prep: Dictionary = tx_manager.prepare(self, {
		"op": "unequip",
		"remove_ids": [key],
		"cmd_id": cmd_id,
	})
	if not bool(prep.get("ok", false)):
		return prep
	return commit_tx(str(prep["tx_id"]), rd, lifetime)


## Consumes a Rust-compatible `PreparedLoadout` dictionary (`active_garments` / `activeGarments`,
## `body_mask_ref_counts` / `bodyMaskRefCounts`, `hair_state` / `hairState`) and atomically
## transitions the scene tree to match via a single 2-phase `GarmentMountTransaction`.
func apply_prepared_loadout(
	prepared_loadout: Dictionary,
	garment_plans_by_id: Dictionary = {},
	rd: RenderingDevice = null,
	lifetime: RdLifetime = null
) -> Dictionary:
	var active_raw: Variant = prepared_loadout.get("active_garments", prepared_loadout.get("activeGarments", []))
	if not (active_raw is Array):
		return {"ok": false, "error": "invalid_prepared_loadout", "detail": "Missing active_garments array"}

	var target_ids: Dictionary = {}
	var plans_to_mount: Array = []
	for entry_v: Variant in active_raw as Array:
		if not (entry_v is Dictionary):
			continue
		var entry: Dictionary = entry_v as Dictionary
		var gid: String = WearableFitter.extract_plan_item_id(entry)
		var iid: String = WearableFitter.extract_plan_instance_id(entry)
		target_ids[iid] = true
		if _mounted_records.has(iid) and str((_mounted_records[iid] as Dictionary).get("item_id", "")) == gid:
			continue
		var merged_plan: Dictionary = entry.duplicate(true)
		if garment_plans_by_id.has(iid) and garment_plans_by_id[iid] is Dictionary:
			var extra: Dictionary = garment_plans_by_id[iid] as Dictionary
			for k: Variant in extra.keys():
				merged_plan[k] = extra[k]
		elif garment_plans_by_id.has(gid) and garment_plans_by_id[gid] is Dictionary:
			var extra2: Dictionary = garment_plans_by_id[gid] as Dictionary
			for k2: Variant in extra2.keys():
				merged_plan[k2] = extra2[k2]
		merged_plan["item_instance_id"] = iid
		merged_plan["item_id"] = gid
		plans_to_mount.append(merged_plan)

	var remove_ids: Array[String] = []
	for cur_id_v: Variant in _mounted_records.keys():
		var cur_id: String = str(cur_id_v)
		if not target_ids.has(cur_id):
			remove_ids.append(cur_id)

	var cmd_id: String = str(prepared_loadout.get("command_id", prepared_loadout.get("commandId", ""))).strip_edges()
	var prep: Dictionary = prepare_batch(plans_to_mount, remove_ids, true, cmd_id)
	if not bool(prep.get("ok", false)):
		return prep
	return commit_tx(str(prep["tx_id"]), rd, lifetime)


# ============================================================================
# Pure Transition Simulation & Atomic Commit Hooks (Called by GarmentMountTransaction)
# ============================================================================

## Pure, side-effect-free simulation on cloned maps; returns projected refcounts,
## slot occupancy, replaced/removed IDs, and hair coexistence state.
func simulate_loadout_transition(
	add_plans: Array,
	remove_ids: Array[String],
	allow_replace: bool
) -> Dictionary:
	var next_records: Dictionary = _mounted_records.duplicate(true)
	var next_slots: Dictionary = _slot_occupancy.duplicate(true)
	var next_groups: Dictionary = _exclusive_group_occupancy.duplicate(true)
	var effective_removes: Array[String] = []
	var replaced_ids: Array[String] = []

	# 1. Simulate explicit removals first
	for rid: String in remove_ids:
		if not next_records.has(rid):
			return {
				"ok": false,
				"error": "worn_item_not_found",
				"detail": "Cannot unequip '%s': not currently worn" % rid,
			}
		_sim_remove_record(rid, next_records, next_slots, next_groups)
		if not effective_removes.has(rid):
			effective_removes.append(rid)

	# 2. Simulate every addition/swap plan
	for plan_v: Variant in add_plans:
		var plan: Dictionary = plan_v as Dictionary
		var item_id: String = WearableFitter.extract_plan_item_id(plan)
		var inst_id: String = WearableFitter.extract_plan_instance_id(plan)
		if item_id.is_empty():
			return {"ok": false, "error": "invalid_garment_id", "detail": "Missing item_id in plan"}

		var layer: int = WearableFitter.extract_plan_layer(plan)
		var host_slot: String = str(plan.get("host_slot", plan.get("hostSlot", ""))).strip_edges()
		var mount_slots: Array[String] = _extract_mount_slots(plan, host_slot)
		if mount_slots.is_empty():
			return {"ok": false, "error": "missing_mount_slots", "detail": "Garment '%s' has no mount_slots" % item_id}

		# Validate hostSlot -> mountSlot compatibility when host_slot provided
		if not host_slot.is_empty() and HOST_SLOT_ALLOWED_MOUNTS.has(host_slot):
			var allowed_ms: Array = HOST_SLOT_ALLOWED_MOUNTS[host_slot] as Array
			for ms: String in mount_slots:
				if not allowed_ms.has(ms):
					return {
						"ok": false,
						"error": "incompatible_host_mount_slot",
						"detail": "mountSlot '%s' is not allowed for hostSlot '%s'" % [ms, host_slot],
					}

		# Validate protected bodyMask regions strictly fail-closed!
		var body_mask: Array[String] = WearableFitter.extract_plan_body_mask(plan)
		for reg: String in body_mask:
			if PROTECTED_BODY_MASK_REGIONS.has(reg):
				return {
					"ok": false,
					"error": WearableFitter.V2_ERROR_PROTECTED_MASK,
					"region": reg,
					"detail": "Garment '%s' illegally attempts to mask protected zone '%s'" % [item_id, reg],
				}

		# Validate layer vs mountSlot policy and detect conflicts
		var conflicting_ids: Array[String] = []
		for ms: String in mount_slots:
			if MOUNT_SLOT_POLICIES.has(ms):
				var pol: Dictionary = MOUNT_SLOT_POLICIES[ms] as Dictionary
				var allowed_layers: Array = pol["allowed_layers"] as Array
				if not allowed_layers.has(layer):
					return {
						"ok": false,
						"error": "layer_slot_incompatible",
						"detail": "Layer L%d is not allowed on mountSlot '%s' (allowed: %s)" % [layer, ms, str(allowed_layers)],
					}
				var ex_group: String = str(pol["exclusive_group"])
				if next_groups.has(ex_group):
					var occ: String = str(next_groups[ex_group])
					if occ != inst_id and not conflicting_ids.has(occ):
						conflicting_ids.append(occ)
			var skey: String = "L%d:%s" % [layer, ms]
			if next_slots.has(skey):
				var occ2: String = str(next_slots[skey])
				if occ2 != inst_id and not conflicting_ids.has(occ2):
					conflicting_ids.append(occ2)

		if not conflicting_ids.is_empty() and not allow_replace:
			return {
				"ok": false,
				"error": "layer_or_slot_conflict",
				"conflicting_ids": conflicting_ids,
				"detail": "Slot/layer conflict with existing item(s): %s" % str(conflicting_ids),
			}

		# Replace conflicting items if allow_replace is true
		for cid: String in conflicting_ids:
			_sim_remove_record(cid, next_records, next_slots, next_groups)
			if not replaced_ids.has(cid):
				replaced_ids.append(cid)
			if not effective_removes.has(cid):
				effective_removes.append(cid)

		# Also handle re-equipping same instance ID cleanly
		if next_records.has(inst_id):
			_sim_remove_record(inst_id, next_records, next_slots, next_groups)
			if not effective_removes.has(inst_id):
				effective_removes.append(inst_id)

		var hair_coex: Dictionary = plan.get("hair_coexistence", plan.get("hairCoexistence", plan.get("hair_interaction", plan.get("hairInteraction", {})))) as Dictionary
		var pal_ovr: Dictionary = plan.get("palette_overrides", plan.get("paletteOverrides", plan.get("dye_channels", plan.get("dyeChannels", {})))) as Dictionary
		var rec: Dictionary = {
			"item_instance_id": inst_id,
			"item_id": item_id,
			"host_slot": host_slot,
			"mount_slots": mount_slots,
			"layer": layer,
			"body_mask": body_mask,
			"hair_coexistence": hair_coex.duplicate(true),
			"palette_overrides": pal_ovr.duplicate(true),
		}
		if plan.has("r6_wardrobe"):
			rec["r6_wardrobe"] = (plan["r6_wardrobe"] as Dictionary).duplicate(true)
		if plan.has("v7_wardrobe"):
			rec["v7_wardrobe"] = (plan["v7_wardrobe"] as Dictionary).duplicate(true)
		next_records[inst_id] = rec
		for ms2: String in mount_slots:
			next_slots["L%d:%s" % [layer, ms2]] = inst_id
			if MOUNT_SLOT_POLICIES.has(ms2):
				var grp: String = str((MOUNT_SLOT_POLICIES[ms2] as Dictionary)["exclusive_group"])
				next_groups[grp] = inst_id

	# Head-space parts wear together only if their authored cells are disjoint.
	var head_items: Array[String] = []
	for entry: Dictionary in next_records.values():
		if not entry.has("r6_wardrobe"):
			continue
		var id: String = entry["item_id"]
		for other: String in head_items:
			var conflict := Wardrobe.conflict_reason(id, other)
			if not conflict.is_empty():
				return {"ok": false, "error": conflict, "detail": "%s / %s" % [id, other]}
		head_items.append(id)

	# 3. Recompute exact integer refcounts (`masked_zone_refcount`) across ALL active worn items
	var next_refcounts: Dictionary = {}
	for iid_v: Variant in next_records.keys():
		var rdict: Dictionary = next_records[iid_v] as Dictionary
		for reg_v: Variant in rdict.get("body_mask", []) as Array:
			var reg: String = str(reg_v).strip_edges().to_upper()
			if reg.is_empty():
				continue
			if PROTECTED_BODY_MASK_REGIONS.has(reg):
				return {"ok": false, "error": WearableFitter.V2_ERROR_PROTECTED_MASK, "region": reg}
			next_refcounts[reg] = int(next_refcounts.get(reg, 0)) + 1

	# 4. Derive non-destructive hair coexistence state (NEVER mutates saved_hairstyle_id!)
	var next_hair: Dictionary = _derive_hair_coexistence_state(next_records)

	return {
		"ok": true,
		"next_records": next_records,
		"next_slots": next_slots,
		"next_groups": next_groups,
		"projected_refcounts": next_refcounts,
		"projected_hair_state": next_hair,
		"replaced_ids": replaced_ids,
		"effective_remove_ids": effective_removes,
	}


func _apply_committed_transaction_state(sim_state: Dictionary, next_revision: int) -> Dictionary:
	var prev_refcounts: Dictionary = masked_zone_refcount.duplicate(true)
	_mounted_records = (sim_state["next_records"] as Dictionary).duplicate(true)
	_slot_occupancy = (sim_state["next_slots"] as Dictionary).duplicate(true)
	_exclusive_group_occupancy = (sim_state["next_groups"] as Dictionary).duplicate(true)
	masked_zone_refcount = (sim_state["projected_refcounts"] as Dictionary).duplicate(true)
	_revision = next_revision

	# Never hide lower-leg/thigh body segments unless mounted closed garments
	# continuously span that bone's full Y & XZ extent (zero floating-footwear air gap!).
	_enforce_leg_continuity_occlusion()

	# Update AvatarRig body patch visibility strictly by refcount == 0 vs > 0!
	if avatar_rig != null and is_instance_valid(avatar_rig):
		var touched_regions: Dictionary = {}
		for k_old: Variant in prev_refcounts.keys():
			touched_regions[str(k_old)] = true
		for k_new: Variant in masked_zone_refcount.keys():
			touched_regions[str(k_new)] = true
		for reg_leg: String in LEG_CONTINUITY_REGIONS:
			touched_regions[reg_leg] = true
		for reg_v: Variant in touched_regions.keys():
			var reg: String = str(reg_v)
			if PROTECTED_BODY_MASK_REGIONS.has(reg):
				continue
			var cnt: int = int(masked_zone_refcount.get(reg, 0))
			avatar_rig.set_patch_visible(reg, cnt <= 0)

		# Apply non-destructive hair coexistence without touching saved_hairstyle_id
		var next_hair: Dictionary = sim_state.get("projected_hair_state", {}) as Dictionary
		avatar_rig.apply_hair_coexistence(
			str(next_hair.get("render_variant", "hair.default")),
			str(next_hair.get("active_headwear_item_id", "")),
			next_hair.get("hidden_regions", []) as Array
		)
		for record: Dictionary in _mounted_records.values():
			if record.has("r6_wardrobe") or record.has("v7_wardrobe"):
				_apply_authored_materials(record)
		if avatar_rig.skeleton != null and is_instance_valid(avatar_rig.skeleton):
			if avatar_rig.skeleton.get_node_or_null("R6FittedBody") != null:
				Wardrobe.sync_body_occlusion(avatar_rig.skeleton, masked_zone_refcount)
		if wearable_fitter != null and is_instance_valid(wearable_fitter) and wearable_fitter.has_method("sync_l1_footwear_boot_visibility"):
			wearable_fitter.sync_l1_footwear_boot_visibility(avatar_rig)
		_v7_seam_guard_report = avatar_rig.get_v7_seam_status()

	return {
		"revision": _revision,
		"masked_zone_refcount": masked_zone_refcount.duplicate(true),
		"hair_state": get_hair_coexistence_state(),
		"v7_seam_ok": bool(_v7_seam_guard_report.get("ok", false)),
	}


func _apply_authored_materials(record: Dictionary) -> void:
	var fitted := wearable_fitter.get_v2_mount_record(str(record["item_instance_id"]))
	for node: Node in fitted.get("mounted_nodes", []):
		if is_instance_valid(node):
			Wardrobe.apply_dyes_to_mount(node, str(record["item_id"]), record["palette_overrides"])


static func _is_open_hem_leg_garment(rec: Dictionary) -> bool:
	var mount_slots: Array = rec.get("mount_slots", []) as Array
	if mount_slots.has("skirt") or mount_slots.has("apron"):
		return true
	var item_id_l: String = str(rec.get("item_id", rec.get("garment_id", ""))).strip_edges().to_lower()
	for tok: String in LEG_OPEN_HEM_TOKENS:
		if item_id_l.contains(tok):
			return true
	return false


static func _is_footwear_garment(rec: Dictionary) -> bool:
	var host_slot: String = str(rec.get("host_slot", "")).strip_edges().to_lower()
	if host_slot == "footwear_shoes":
		return true
	var mount_slots: Array = rec.get("mount_slots", []) as Array
	return mount_slots.has("foot.L") or mount_slots.has("foot.R") or mount_slots.has("footwear")


static func _mesh_skeleton_rest_aabb(mesh_inst: MeshInstance3D, skeleton: Skeleton3D) -> Dictionary:
	if mesh_inst == null or not is_instance_valid(mesh_inst) or mesh_inst.mesh == null or skeleton == null:
		return {"ok": false}
	var cur: Node = mesh_inst
	var local_xf: Transform3D = Transform3D.IDENTITY
	var bone_name: String = ""
	while cur != null and cur != skeleton:
		if cur is BoneAttachment3D:
			bone_name = (cur as BoneAttachment3D).bone_name
			break
		if cur is Node3D:
			local_xf = (cur as Node3D).transform * local_xf
		cur = cur.get_parent()
	if bone_name.is_empty():
		return {"ok": false}
	var bidx: int = skeleton.find_bone(bone_name)
	if bidx < 0:
		return {"ok": false}
	var rest_xf: Transform3D = skeleton.get_bone_global_rest(bidx) * local_xf
	var raw_aabb: AABB = mesh_inst.mesh.get_aabb()
	if raw_aabb.size.length_squared() <= 1e-10:
		return {"ok": false}
	var mn := Vector3(INF, INF, INF)
	var mx := Vector3(-INF, -INF, -INF)
	for ci: int in range(8):
		var pt: Vector3 = rest_xf * raw_aabb.get_endpoint(ci)
		mn = Vector3(minf(mn.x, pt.x), minf(mn.y, pt.y), minf(mn.z, pt.z))
		mx = Vector3(maxf(mx.x, pt.x), maxf(mx.y, pt.y), maxf(mx.z, pt.z))
	return {"ok": true, "bone": bone_name, "min": mn, "max": mx}


static func _interval_fully_covers(intervals: Array, target_min_y: float, target_max_y: float) -> bool:
	if intervals.is_empty():
		return false
	var sorted_iv: Array = intervals.duplicate()
	sorted_iv.sort_custom(func(a: Vector2, b: Vector2) -> bool: return a.x < b.x)
	var cur_min: float = (sorted_iv[0] as Vector2).x
	var cur_max: float = (sorted_iv[0] as Vector2).y
	var req_min: float = target_min_y + LEG_COVERAGE_END_TOL_M
	var req_max: float = target_max_y - LEG_COVERAGE_END_TOL_M
	for k: int in range(1, sorted_iv.size()):
		var iv: Vector2 = sorted_iv[k] as Vector2
		if iv.x <= cur_max + LEG_COVERAGE_SEAM_TOL_M:
			cur_max = maxf(cur_max, iv.y)
		else:
			if cur_min <= req_min and cur_max >= req_max:
				return true
			cur_min = iv.x
			cur_max = iv.y
	return cur_min <= req_min and cur_max >= req_max


func _has_open_hem_lower_outfit() -> bool:
	for rec_v: Variant in _mounted_records.values():
		var rec: Dictionary = rec_v as Dictionary
		if str(rec.get("host_slot", "")) == "lower_outfit" and _is_open_hem_leg_garment(rec):
			return true
	return false


## Audits live leg continuity (SHIN_L/SHIN_R/THIGH_L/THIGH_R) in skeleton rest space.
## Returns which leg regions are genuinely enclosed end-to-end by closed mounted garments.
func audit_leg_continuity_coverage() -> Dictionary:
	var report: Dictionary = {
		"has_fitted_body": false,
		"open_hem_lower": _has_open_hem_lower_outfit(),
		"regions": {},
		"stripped_regions": [],
	}
	if avatar_rig == null or not is_instance_valid(avatar_rig) or avatar_rig.skeleton == null or not is_instance_valid(avatar_rig.skeleton):
		return report
	var skeleton: Skeleton3D = avatar_rig.skeleton
	var body: Node3D = skeleton.get_node_or_null("R6FittedBody") as Node3D
	if body == null or not is_instance_valid(body):
		var synth_stripped: Array[String] = []
		for sreg: String in SHIN_CONTINUITY_REGIONS:
			if int(masked_zone_refcount.get(sreg, 0)) > 0 and not _has_synthetic_closed_shin_cover(sreg):
				synth_stripped.append(sreg)
		report["stripped_regions"] = synth_stripped
		return report
	report["has_fitted_body"] = true

	var body_bounds: Dictionary = {} # reg -> {"min": Vector3, "max": Vector3}
	for mesh_v: Node in body.find_children("*", "MeshInstance3D", true, false):
		var mi: MeshInstance3D = mesh_v as MeshInstance3D
		if mi == null:
			continue
		var reg: String = str(mi.get_meta("body_region", "")).strip_edges().to_upper()
		if not LEG_CONTINUITY_REGIONS.has(reg):
			continue
		var info: Dictionary = _mesh_skeleton_rest_aabb(mi, skeleton)
		if not bool(info.get("ok", false)):
			continue
		var mn: Vector3 = info["min"] as Vector3
		var mx: Vector3 = info["max"] as Vector3
		if body_bounds.has(reg):
			var prev: Dictionary = body_bounds[reg] as Dictionary
			var pmn: Vector3 = prev["min"] as Vector3
			var pmx: Vector3 = prev["max"] as Vector3
			body_bounds[reg] = {
				"min": Vector3(minf(pmn.x, mn.x), minf(pmn.y, mn.y), minf(pmn.z, mn.z)),
				"max": Vector3(maxf(pmx.x, mx.x), maxf(pmx.y, mx.y), maxf(pmx.z, mx.z)),
			}
		else:
			body_bounds[reg] = {"min": mn, "max": mx}

	# Collect mounted closed-garment leg mesh bounds (by side L/R and open-hem flag).
	var garment_parts: Array[Dictionary] = []
	if wearable_fitter != null and is_instance_valid(wearable_fitter):
		for inst_id_v: Variant in _mounted_records.keys():
			var inst_id: String = str(inst_id_v)
			var rec: Dictionary = _mounted_records[inst_id_v] as Dictionary
			var open_hem: bool = _is_open_hem_leg_garment(rec)
			var mrec: Dictionary = wearable_fitter.get_v2_mount_record(inst_id)
			for mn_v: Variant in mrec.get("mounted_nodes", []) as Array:
				if not (mn_v is Node) or not is_instance_valid(mn_v):
					continue
				var root_nd: Node = mn_v as Node
				var meshes: Array = []
				if root_nd is MeshInstance3D:
					meshes.append(root_nd)
				for child_m: Node in root_nd.find_children("*", "MeshInstance3D", true, false):
					meshes.append(child_m)
				for m_item: Variant in meshes:
					var gmi: MeshInstance3D = m_item as MeshInstance3D
					if gmi == null or not gmi.visible:
						continue
					var ginfo: Dictionary = _mesh_skeleton_rest_aabb(gmi, skeleton)
					if not bool(ginfo.get("ok", false)):
						continue
					var bn: String = str(ginfo.get("bone", ""))
					if bn in ["foot.L", "shin.L", "thigh.L", "foot.R", "shin.R", "thigh.R"]:
						garment_parts.append({
							"side": "L" if bn.ends_with(".L") else "R",
							"bone": bn,
							"open_hem": open_hem,
							"min": ginfo["min"],
							"max": ginfo["max"],
						})

	var open_hem_lower: bool = bool(report["open_hem_lower"])
	var regions_out: Dictionary = {}
	for reg: String in LEG_CONTINUITY_REGIONS:
		if not body_bounds.has(reg):
			continue
		var is_shin: bool = SHIN_CONTINUITY_REGIONS.has(reg)
		var side: String = "L" if reg.ends_with("_L") else "R"
		var b_entry: Dictionary = body_bounds[reg] as Dictionary
		var b_min: Vector3 = b_entry["min"] as Vector3
		var b_max: Vector3 = b_entry["max"] as Vector3
		var covered := false
		if not (is_shin and open_hem_lower):
			var intervals: Array = []
			for gp: Dictionary in garment_parts:
				if str(gp["side"]) != side:
					continue
				# Open-hem garments (dresses/skirts/robes/tunics/kilts/sarongs) NEVER
				# wrap closed around shins; only closed tubes (trousers/greaves/boots) qualify.
				if is_shin and bool(gp["open_hem"]):
					continue
				var g_min: Vector3 = gp["min"] as Vector3
				var g_max: Vector3 = gp["max"] as Vector3
				# Require genuine X and Z enclosure so front-only aprons or back-only trains
				# never falsely claim to occlude the leg bone.
				if g_min.x <= b_min.x + LEG_COVERAGE_XZ_TOL_M and g_max.x >= b_max.x - LEG_COVERAGE_XZ_TOL_M \
						and g_min.z <= b_min.z + LEG_COVERAGE_XZ_TOL_M and g_max.z >= b_max.z - LEG_COVERAGE_XZ_TOL_M:
					intervals.append(Vector2(g_min.y, g_max.y))
			covered = _interval_fully_covers(intervals, b_min.y, b_max.y)
		regions_out[reg] = {
			"body_y": [b_min.y, b_max.y],
			"fully_covered": covered,
		}
	report["regions"] = regions_out
	var stripped_out: Array[String] = []
	for reg: String in LEG_CONTINUITY_REGIONS:
		if int(masked_zone_refcount.get(reg, 0)) <= 0:
			continue
		var rinfo: Dictionary = regions_out.get(reg, {}) as Dictionary
		if not bool(rinfo.get("fully_covered", false)):
			stripped_out.append(reg)
	report["stripped_regions"] = stripped_out
	return report


func _has_synthetic_closed_shin_cover(region: String) -> bool:
	for rec_v: Variant in _mounted_records.values():
		var rec: Dictionary = rec_v as Dictionary
		var bm: Array = rec.get("body_mask", []) as Array
		if not bm.has(region):
			continue
		if _is_open_hem_leg_garment(rec) or _is_footwear_garment(rec):
			continue
		return true
	return false


func _enforce_leg_continuity_occlusion() -> void:
	var any_leg_masked := false
	for reg: String in LEG_CONTINUITY_REGIONS:
		if int(masked_zone_refcount.get(reg, 0)) > 0:
			any_leg_masked = true
			break
	if not any_leg_masked:
		return

	var audit: Dictionary = audit_leg_continuity_coverage()
	var stripped: Array = audit.get("stripped_regions", []) as Array
	for reg_v: Variant in stripped:
		masked_zone_refcount.erase(str(reg_v))


func step(delta: float, velocity: Vector3 = Vector3.ZERO, wind: Vector3 = Vector3.ZERO) -> Dictionary:
	if wearable_fitter == null or not is_instance_valid(wearable_fitter) or avatar_rig == null or not is_instance_valid(avatar_rig):
		return {"cloth_stepped": 0}
	return wearable_fitter.step_v2_mounts(avatar_rig, delta, velocity, wind)


func get_assembly_snapshot() -> Dictionary:
	return {
		"actor_id": actor_id,
		"style_id": CANONICAL_STYLE_ID,
		"canonical_v7": true,
		"legacy_fallback_active": false,
		"v7_eight_slot_ready": true,
		"revision": _revision,
		"mounted_count": _mounted_records.size(),
		"mounted_items": _mounted_records.duplicate(true),
		"slot_occupancy": _slot_occupancy.duplicate(true),
		"masked_zone_refcount": masked_zone_refcount.duplicate(true),
		"hair_state": get_hair_coexistence_state(),
		"fitter_v2": wearable_fitter.get_v2_mounted_summary() if (wearable_fitter != null and is_instance_valid(wearable_fitter)) else {},
		"pending_tx_count": tx_manager.get_pending_count() if tx_manager != null else 0,
		"v7_seam_ok": bool(get_v7_seam_guard_report().get("ok", false)),
		"v7_seam_guard": get_v7_seam_guard_report(),
	}


func teardown(rd: RenderingDevice = null, lifetime: RdLifetime = null) -> Dictionary:
	var aborted: int = tx_manager.abort_all() if tx_manager != null else 0
	var unmount_rep: Dictionary = {"unmounted_count": 0, "freed_nodes": 0, "freed_rids": 0}
	if wearable_fitter != null and is_instance_valid(wearable_fitter):
		unmount_rep = wearable_fitter.unmount_all_v2(rd, lifetime)
		wearable_fitter.clear_cache()

	_mounted_records.clear()
	_slot_occupancy.clear()
	_exclusive_group_occupancy.clear()
	masked_zone_refcount.clear()

	if avatar_rig != null and is_instance_valid(avatar_rig):
		avatar_rig.restore_all_patches()
		avatar_rig.apply_hair_coexistence("hair.default", "", [])
		if avatar_rig.skeleton != null and is_instance_valid(avatar_rig.skeleton):
			if avatar_rig.skeleton.get_node_or_null("R6FittedBody") != null:
				Wardrobe.sync_body_occlusion(avatar_rig.skeleton, {})

	return {
		"ok": true,
		"aborted_pending_txs": aborted,
		"unmounted_count": int(unmount_rep.get("unmounted_count", 0)),
		"freed_nodes": int(unmount_rep.get("freed_nodes", 0)),
		"freed_rids": int(unmount_rep.get("freed_rids", 0)),
	}


# Internal Helpers

func _resolve_mounted_instance_key(item_instance_or_id: String) -> String:
	var key: String = item_instance_or_id.strip_edges()
	if _mounted_records.has(key):
		return key
	for iid_v: Variant in _mounted_records.keys():
		var rec: Dictionary = _mounted_records[iid_v] as Dictionary
		if str(rec.get("item_id", "")) == key:
			return str(iid_v)
	return ""


func _extract_mount_slots(plan: Dictionary, host_slot: String) -> Array[String]:
	var out: Array[String] = []
	var ms_raw: Variant = plan.get("mount_slots", plan.get("mountSlots", []))
	if ms_raw is Array or ms_raw is PackedStringArray:
		for m_v: Variant in ms_raw:
			var ms: String = str(m_v).strip_edges()
			if not ms.is_empty() and not out.has(ms):
				out.append(ms)
	if out.is_empty() and not host_slot.is_empty():
		if host_slot == "upper_outfit":
			out.append("outer_top")
		elif host_slot == "lower_outfit":
			out.append("outer_bottom")
		elif host_slot == "cloak_backpiece":
			out.append("cape")
		elif host_slot == "headwear_hat":
			out.append("hat")
		elif host_slot == "waist_ornament":
			out.append("belt")
		elif host_slot == "face_accessory":
			out.append("mask")
		elif host_slot == "footwear_shoes":
			out.append("foot.L")
			out.append("foot.R")
		elif host_slot == "gloves":
			out.append("glove.L")
			out.append("glove.R")
		elif host_slot == "hair":
			out.append("hair")
	return out


func _sim_remove_record(
	inst_id: String,
	records: Dictionary,
	slots: Dictionary,
	groups: Dictionary
) -> void:
	if not records.has(inst_id):
		return
	var rec: Dictionary = records[inst_id] as Dictionary
	var layer: int = int(rec.get("layer", 2))
	for ms_v: Variant in rec.get("mount_slots", []) as Array:
		var ms: String = str(ms_v)
		var skey: String = "L%d:%s" % [layer, ms]
		if str(slots.get(skey, "")) == inst_id:
			slots.erase(skey)
		if MOUNT_SLOT_POLICIES.has(ms):
			var grp: String = str((MOUNT_SLOT_POLICIES[ms] as Dictionary)["exclusive_group"])
			if str(groups.get(grp, "")) == inst_id:
				groups.erase(grp)
	records.erase(inst_id)


func _derive_hair_coexistence_state(records: Dictionary) -> Dictionary:
	var saved_hair: String = avatar_rig.get_saved_hairstyle_id() if (avatar_rig != null and is_instance_valid(avatar_rig)) else ""
	var chosen_variant: String = "hair.default"
	var chosen_tier: String = "OPEN_CROWN"
	var best_prio: int = int(WearableFitter.V7_HAIR_TIER_PRIORITY["OPEN_CROWN"])
	var chosen_hw_id: String = ""
	var hidden_regs: Array[String] = []

	for iid_v: Variant in records.keys():
		var rec: Dictionary = records[iid_v] as Dictionary
		var ms_list: Array = rec.get("mount_slots", []) as Array
		var host_slot: String = str(rec.get("host_slot", "")).strip_edges()
		var is_helmet: bool = ms_list.has("helmet")
		var is_hat: bool = ms_list.has("hat")
		var is_crown: bool = ms_list.has("crown")
		if not (is_helmet or is_hat or is_crown or host_slot == "headwear_hat"):
			continue
		var item_id: String = str(rec.get("item_id", iid_v))
		var hc: Dictionary = rec.get("hair_coexistence", {}) as Dictionary
		var tier: String = WearableFitter.classify_v7_hair_coexistence_tier(item_id, rec)
		var explicit_var: String = str(hc.get("render_variant", hc.get("renderVariant", hc.get("mode", "")))).strip_edges()
		var candidate_var: String = str(WearableFitter.V7_HAIR_VARIANT_BY_TIER.get(tier, "hair.default"))
		if not explicit_var.is_empty() and AvatarRig.HAIR_RENDER_VARIANTS.has(explicit_var):
			candidate_var = explicit_var
			if explicit_var == "hair.under_helmet":
				tier = "FULL_HELM"
			elif explicit_var == "hair.under_hood":
				tier = "HOOD_COWL"
			elif explicit_var == "hair.under_hat":
				tier = "BRIMMED_HAT"
		elif is_helmet and tier != "FULL_HELM":
			tier = "FULL_HELM"
			candidate_var = "hair.under_helmet"
		var prio: int = int(WearableFitter.V7_HAIR_TIER_PRIORITY.get(tier, 0))
		if prio > best_prio or (prio == best_prio and chosen_hw_id.is_empty()):
			best_prio = prio
			chosen_tier = tier
			chosen_variant = candidate_var
			chosen_hw_id = item_id
		var hr_raw: Variant = hc.get("hidden_regions", hc.get("hiddenRegions", hc.get("hiddenHairRegions", [])))
		if hr_raw is Array or hr_raw is PackedStringArray:
			for r_v: Variant in hr_raw:
				var rs: String = str(r_v).strip_edges()
				if not rs.is_empty() and not hidden_regs.has(rs):
					hidden_regs.append(rs)

	return {
		"saved_hairstyle_id": saved_hair,
		"active_hairstyle_id": saved_hair,
		"hair_coexistence_tier": chosen_tier,
		"render_variant": chosen_variant,
		"hidden_regions": hidden_regs,
		"active_headwear_item_id": chosen_hw_id,
	}
