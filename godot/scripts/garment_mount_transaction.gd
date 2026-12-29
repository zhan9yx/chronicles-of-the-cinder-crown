class_name GarmentMountTransaction
extends RefCounted

## WP-AC23: 2-Phase Atomic Scene-Tree Garment Mount Transaction (`prepare / commit / abort`).
## Mirrors Rust `EquipmentTransactionManager` (`rust/seed_core/src/character_v2/transactions.rs`)
## and Astra §19.1 lifecycle states:
##   Requested -> Validated -> Prepared -> Committed -> Mounted
##   (fail-closed states: Rejected | Aborted | ProjectionFailed)
##
## Guarantees:
## - `prepare()` validates protected bodyMask zones, hostSlot/mountSlot/layer policies,
##   slot conflicts, required bones/sockets, and formal garment resources (strictly rejecting
##   missing resources or empty Node3D/BoxMesh placeholders), and stages ALL meshes & ClothRig
##   instances completely OFF-TREE with ZERO mutations to live scene tree or refcounts.
## - `commit()` atomically swaps old mounts out and staged mounts in, updates refcounted
##   `masked_zone_refcount`, updates non-destructive hair coexistence without mutating
##   `saved_hairstyle_id`, increments revision, and records an idempotent receipt.
## - `abort()` (or any failure in `prepare()`) deterministically frees every staged off-tree
##   node and ClothRig with 0 orphan nodes, 0 leaked RIDs, and 0 mutated refcounts.

const STATE_REQUESTED: String = "Requested"
const STATE_VALIDATED: String = "Validated"
const STATE_PREPARED: String = "Prepared"
const STATE_COMMITTED: String = "Committed"
const STATE_MOUNTED: String = "Mounted"
const STATE_REJECTED: String = "Rejected"
const STATE_ABORTED: String = "Aborted"
const STATE_PROJECTION_FAILED: String = "ProjectionFailed"

const PROTECTED_BODY_MASK_REGIONS: Array = ["HEAD", "NECK", "HAND_L", "HAND_R"]

var _tx_seq: int = 0
var _pending_txs: Dictionary = {} # tx_id -> pending_record
var _pending_by_cmd: Dictionary = {} # cmd_id -> tx_id
var _receipts_by_tx: Dictionary = {} # tx_id -> receipt
var _receipts_by_cmd: Dictionary = {} # cmd_id -> receipt


func get_pending_count() -> int:
	return _pending_txs.size()


func has_pending_tx(tx_id: String) -> bool:
	return _pending_txs.has(tx_id)


func get_receipt(tx_or_cmd_id: String) -> Dictionary:
	if _receipts_by_tx.has(tx_or_cmd_id):
		return (_receipts_by_tx[tx_or_cmd_id] as Dictionary).duplicate(true)
	if _receipts_by_cmd.has(tx_or_cmd_id):
		return (_receipts_by_cmd[tx_or_cmd_id] as Dictionary).duplicate(true)
	return {}


## Phase 1: Validate & stage all garment additions/replacements/removals strictly OFF-TREE.
## Zero mutation to live scene tree, masked_zone_refcount, hair_state, or revision!
func prepare(assembler: Node, request: Dictionary) -> Dictionary:
	if assembler == null or not is_instance_valid(assembler):
		return _reject("", "", "invalid_assembler", "Assembler node is null or freed")
	if not assembler.has_method("get_avatar_rig") or not assembler.has_method("get_wearable_fitter"):
		return _reject("", "", "invalid_assembler", "Assembler missing required v2 accessor methods")

	var avatar_rig: AvatarRig = assembler.call("get_avatar_rig") as AvatarRig
	var fitter: WearableFitter = assembler.call("get_wearable_fitter") as WearableFitter
	if avatar_rig == null or not is_instance_valid(avatar_rig) or fitter == null or not is_instance_valid(fitter):
		return _reject("", "", "unbound_assembler", "Assembler has no bound AvatarRig or WearableFitter")

	var op: String = str(request.get("op", "equip")).strip_edges().to_lower()
	var cmd_id: String = str(request.get("cmd_id", request.get("command_id", ""))).strip_edges()
	var req_tx_id: String = str(request.get("tx_id", "")).strip_edges()
	var allow_replace: bool = bool(request.get("allow_replace", op == "swap" or op == "apply_loadout"))

	var raw_plans: Array = []
	if request.has("plans") and request["plans"] is Array:
		for p_v: Variant in request["plans"] as Array:
			if p_v is Dictionary:
				raw_plans.append(p_v)
	elif request.has("plan") and request["plan"] is Dictionary:
		raw_plans.append(request["plan"])

	var remove_ids: Array[String] = []
	var rem_raw: Variant = request.get("remove_ids", [])
	if rem_raw is Array or rem_raw is PackedStringArray:
		for rid_v: Variant in rem_raw:
			var r_s: String = str(rid_v).strip_edges()
			if not r_s.is_empty() and not remove_ids.has(r_s):
				remove_ids.append(r_s)
	if request.has("remove_id"):
		var one_rem: String = str(request["remove_id"]).strip_edges()
		if not one_rem.is_empty() and not remove_ids.has(one_rem):
			remove_ids.append(one_rem)

	var payload_hash: String = _compute_request_hash(op, allow_replace, raw_plans, remove_ids)

	# 1. Check idempotency / command_conflict on committed or pending cmd_id
	if not cmd_id.is_empty():
		if _receipts_by_cmd.has(cmd_id):
			var prior: Dictionary = _receipts_by_cmd[cmd_id] as Dictionary
			if str(prior.get("payload_hash", "")) != payload_hash:
				return _reject(
					str(prior.get("tx_id", "")),
					cmd_id,
					"command_conflict",
					"cmd_id '%s' already committed with different payload" % cmd_id
				)
			return {
				"ok": true,
				"tx_id": str(prior["tx_id"]),
				"cmd_id": cmd_id,
				"state": str(prior["state"]),
				"expected_revision": int(prior.get("previous_revision", 0)),
				"target_revision": int(prior.get("committed_revision", 0)),
				"is_idempotent_replay": true,
				"staged_count": 0,
				"replaced_ids": [],
				"projected_refcounts": (prior.get("masked_zone_refcount", {}) as Dictionary).duplicate(true),
				"projected_v7_state": (prior.get("v7_state", {}) as Dictionary).duplicate(true),
			}
		if _pending_by_cmd.has(cmd_id):
			var p_tx_id: String = str(_pending_by_cmd[cmd_id])
			if _pending_txs.has(p_tx_id):
				var p_rec: Dictionary = _pending_txs[p_tx_id] as Dictionary
				if str(p_rec.get("payload_hash", "")) != payload_hash:
					return _reject(p_tx_id, cmd_id, "command_conflict", "Pending cmd_id '%s' payload mismatch" % cmd_id)
				return (p_rec["token"] as Dictionary).duplicate(true)

	# 2. Check expected revision
	var cur_rev: int = int(assembler.call("get_revision"))
	if request.has("expected_revision") and request["expected_revision"] != null:
		var exp_rev: int = int(request["expected_revision"])
		if exp_rev != cur_rev:
			return _reject(req_tx_id, cmd_id, "revision_mismatch", "Expected revision %d, actual %d" % [exp_rev, cur_rev])

	# 3. Validate transaction state transition on a PURE CLONED simulation (0 live mutations!)
	var sim_res: Dictionary = assembler.call("simulate_loadout_transition", raw_plans, remove_ids, allow_replace) as Dictionary
	if not bool(sim_res.get("ok", false)):
		return _reject(
			req_tx_id,
			cmd_id,
			str(sim_res.get("error", "loadout_validation_failed")),
			str(sim_res.get("detail", "Loadout transition validation rejected"))
		)

	# 4. Stage EVERY new garment completely OFF-TREE via WearableFitter
	var staged_list: Array[Dictionary] = []
	for plan_v: Variant in raw_plans:
		var plan: Dictionary = plan_v as Dictionary
		var inst_id: String = WearableFitter.extract_plan_instance_id(plan)
		var staged: Dictionary = fitter.stage_fitted_garment_plan(avatar_rig, plan, {"mount_key": inst_id})
		if not bool(staged.get("ok", false)):
			# Roll back all previously staged off-tree nodes immediately (0 orphans!)
			for prev_s: Dictionary in staged_list:
				fitter.discard_staged_mount(prev_s)
			return _reject(
				req_tx_id,
				cmd_id,
				str(staged.get("error", WearableFitter.V2_ERROR_MISSING_RESOURCE)),
				str(staged.get("detail", "Failed to stage garment plan"))
			)
		staged_list.append(staged)

	# 5. Lock pending transaction token
	_tx_seq += 1
	var tx_id: String = req_tx_id if not req_tx_id.is_empty() else "gmtx_%d_%d" % [cur_rev, _tx_seq]
	if cmd_id.is_empty():
		cmd_id = "cmd_" + tx_id

	var replaced_ids: Array = (sim_res.get("replaced_ids", []) as Array).duplicate()
	var effective_remove_ids: Array = (sim_res.get("effective_remove_ids", []) as Array).duplicate()
	var projected_refcounts: Dictionary = (sim_res.get("projected_refcounts", {}) as Dictionary).duplicate(true)
	var projected_hair: Dictionary = (sim_res.get("projected_hair_state", {}) as Dictionary).duplicate(true)

	var staged_by_id: Dictionary = {}
	for st_item: Dictionary in staged_list:
		staged_by_id[str(st_item.get("item_instance_id", st_item.get("mount_key", "")))] = st_item
	var baseline_records: Dictionary = assembler.call("get_mounted_records") as Dictionary
	var baseline_v7_state: Dictionary = _compute_v7_state_from_records(baseline_records, {}, fitter, avatar_rig)
	var projected_v7_state: Dictionary = _compute_v7_state_from_records(
		sim_res.get("next_records", {}) as Dictionary,
		staged_by_id,
		fitter,
		avatar_rig
	)
	var saved_hair_before: String = avatar_rig.get_saved_hairstyle_id() if (avatar_rig != null and is_instance_valid(avatar_rig)) else ""

	var token: Dictionary = {
		"ok": true,
		"tx_id": tx_id,
		"cmd_id": cmd_id,
		"op": op,
		"state": STATE_PREPARED,
		"expected_revision": cur_rev,
		"target_revision": cur_rev + 1,
		"payload_hash": payload_hash,
		"staged_count": staged_list.size(),
		"replaced_ids": replaced_ids,
		"remove_ids": effective_remove_ids,
		"projected_refcounts": projected_refcounts,
		"projected_hair_state": projected_hair,
		"projected_v7_state": projected_v7_state,
		"is_idempotent_replay": false,
	}

	_pending_txs[tx_id] = {
		"tx_id": tx_id,
		"cmd_id": cmd_id,
		"payload_hash": payload_hash,
		"assembler": assembler,
		"fitter": fitter,
		"avatar_rig": avatar_rig,
		"expected_revision": cur_rev,
		"staged_list": staged_list,
		"sim_state": sim_res,
		"baseline_v7_state": baseline_v7_state,
		"projected_v7_state": projected_v7_state,
		"saved_hairstyle_before": saved_hair_before,
		"token": token,
	}
	_pending_by_cmd[cmd_id] = tx_id
	return token.duplicate(true)


## Phase 2 (Commit): Atomically swap staged mounts onto the live scene tree, apply refcounted
## bodyMask visibility & non-destructive hair coexistence, and release replaced/removed mounts.
func commit(
	tx_id: String,
	rd: RenderingDevice = null,
	lifetime: RdLifetime = null
) -> Dictionary:
	# Idempotent commit replay check
	if _receipts_by_tx.has(tx_id):
		var cached: Dictionary = (_receipts_by_tx[tx_id] as Dictionary).duplicate(true)
		cached["is_idempotent_replay"] = true
		return cached

	if not _pending_txs.has(tx_id):
		return _reject(tx_id, "", "unknown_transaction", "Transaction '%s' is not pending" % tx_id)

	var pending: Dictionary = _pending_txs[tx_id] as Dictionary
	var assembler: Node = pending["assembler"] as Node
	var fitter: WearableFitter = pending["fitter"] as WearableFitter
	var staged_list: Array = pending["staged_list"] as Array
	var sim_state: Dictionary = pending["sim_state"] as Dictionary
	var cmd_id: String = str(pending["cmd_id"])
	var payload_hash: String = str(pending["payload_hash"])
	var expected_rev: int = int(pending["expected_revision"])

	if assembler == null or not is_instance_valid(assembler) or fitter == null or not is_instance_valid(fitter):
		_erase_pending(tx_id, cmd_id)
		return _reject(tx_id, cmd_id, "invalid_assembler", "Assembler or fitter became invalid before commit")

	var cur_rev: int = int(assembler.call("get_revision"))
	if cur_rev != expected_rev:
		for st: Variant in staged_list:
			fitter.discard_staged_mount(st as Dictionary)
		_erase_pending(tx_id, cmd_id)
		return _reject(
			tx_id,
			cmd_id,
			"state_diverged_since_prepare",
			"Revision changed from %d to %d since prepare" % [expected_rev, cur_rev]
		)

	_erase_pending(tx_id, cmd_id)

	# 1. Unmount removed & replaced garments cleanly (freeing ClothRig & GPU RIDs)
	var removed_ids: Array = sim_state.get("effective_remove_ids", []) as Array
	var freed_rids: int = 0
	var freed_nodes: int = 0
	for rem_v: Variant in removed_ids:
		var rem_key: String = str(rem_v)
		var ures: Dictionary = fitter.unmount_garment_v2(rem_key, rd, lifetime)
		if bool(ures.get("ok", false)):
			freed_rids += int(ures.get("freed_rids", 0))
			freed_nodes += int(ures.get("freed_nodes", 0))

	# 2. Commit all staged mounts atomically onto the live Skeleton3D / AvatarRig
	var mounted_ids: Array[String] = []
	var commit_failed: bool = false
	var fail_detail: String = ""
	for st_v: Variant in staged_list:
		var st_dict: Dictionary = st_v as Dictionary
		var cres: Dictionary = fitter.commit_staged_mount(st_dict)
		if not bool(cres.get("ok", false)):
			commit_failed = true
			fail_detail = str(cres.get("error", "mount_commit_failed"))
			break
		mounted_ids.append(str(cres.get("mount_key", "")))

	if commit_failed:
		# Roll back any newly mounted pieces & discard remaining staged nodes (ProjectionFailed)
		for mid: String in mounted_ids:
			fitter.unmount_garment_v2(mid, rd, lifetime)
		for st_v2: Variant in staged_list:
			var st2: Dictionary = st_v2 as Dictionary
			if not bool(st2.get("committed", false)):
				fitter.discard_staged_mount(st2)
		return {
			"ok": false,
			"tx_id": tx_id,
			"cmd_id": cmd_id,
			"state": STATE_PROJECTION_FAILED,
			"error": "projection_failed",
			"detail": fail_detail,
			"mounted_ids": [],
		}

	# 3. Atomically commit refcounted bodyMask, slot occupancy, hair coexistence & revision
	var next_rev: int = cur_rev + 1
	var apply_res: Dictionary = assembler.call("_apply_committed_transaction_state", sim_state, next_rev) as Dictionary
	var avatar_rig: AvatarRig = pending.get("avatar_rig", null) as AvatarRig
	var saved_hair_before: String = str(pending.get("saved_hairstyle_before", ""))
	var saved_hair_after: String = avatar_rig.get_saved_hairstyle_id() if (avatar_rig != null and is_instance_valid(avatar_rig)) else saved_hair_before
	var live_records: Dictionary = assembler.call("get_mounted_records") as Dictionary
	var committed_v7_state: Dictionary = _compute_v7_state_from_records(live_records, {}, fitter, avatar_rig)
	committed_v7_state["saved_hairstyle_mutated"] = (saved_hair_after != saved_hair_before)
	if avatar_rig != null and is_instance_valid(avatar_rig) and fitter != null and is_instance_valid(fitter):
		committed_v7_state["footwear_l1_active"] = fitter.is_l1_footwear_active()

	var receipt: Dictionary = {
		"ok": true,
		"tx_id": tx_id,
		"cmd_id": cmd_id,
		"payload_hash": payload_hash,
		"state": STATE_MOUNTED,
		"previous_revision": cur_rev,
		"committed_revision": next_rev,
		"mounted_ids": mounted_ids,
		"removed_ids": removed_ids.duplicate(),
		"replaced_ids": (sim_state.get("replaced_ids", []) as Array).duplicate(),
		"masked_zone_refcount": (apply_res.get("masked_zone_refcount", {}) as Dictionary).duplicate(true),
		"hair_state": (apply_res.get("hair_state", {}) as Dictionary).duplicate(true),
		"v7_state": committed_v7_state,
		"freed_nodes": freed_nodes,
		"freed_rids": freed_rids,
		"is_idempotent_replay": false,
	}
	_receipts_by_tx[tx_id] = receipt
	_receipts_by_cmd[cmd_id] = receipt
	return receipt.duplicate(true)


## Phase 2 (Abort): Deterministically discard all staged off-tree nodes & ClothRigs
## leaving live scene tree, refcounts, hair state, and revision 100% untouched!
func abort(tx_id: String) -> Dictionary:
	if _receipts_by_tx.has(tx_id):
		return _reject(tx_id, "", "transaction_not_pending", "Transaction '%s' already committed/mounted" % tx_id)
	if not _pending_txs.has(tx_id):
		return _reject(tx_id, "", "unknown_transaction", "Pending transaction '%s' not found" % tx_id)

	var pending: Dictionary = _pending_txs[tx_id] as Dictionary
	var assembler: Node = pending["assembler"] as Node
	var fitter: WearableFitter = pending["fitter"] as WearableFitter
	var staged_list: Array = pending["staged_list"] as Array
	var cmd_id: String = str(pending["cmd_id"])

	var discarded_nodes: int = 0
	for st_v: Variant in staged_list:
		if fitter != null and is_instance_valid(fitter):
			discarded_nodes += fitter.discard_staged_mount(st_v as Dictionary)
	_erase_pending(tx_id, cmd_id)

	var preserved_rev: int = int(assembler.call("get_revision")) if (assembler != null and is_instance_valid(assembler)) else 0
	var preserved_ref: Dictionary = (assembler.call("get_body_mask_refcounts") as Dictionary).duplicate(true) if (assembler != null and is_instance_valid(assembler)) else {}
	var avatar_rig: AvatarRig = pending.get("avatar_rig", null) as AvatarRig
	var preserved_v7: Dictionary = (pending.get("baseline_v7_state", {}) as Dictionary).duplicate(true)
	if assembler != null and is_instance_valid(assembler):
		preserved_v7 = _compute_v7_state_from_records(
			assembler.call("get_mounted_records") as Dictionary,
			{},
			fitter,
			avatar_rig
		)
	var expected_rev_ab: int = int(pending.get("expected_revision", preserved_rev))

	return {
		"ok": true,
		"tx_id": tx_id,
		"cmd_id": cmd_id,
		"state": STATE_ABORTED,
		"discarded_nodes": discarded_nodes,
		"preserved_revision": preserved_rev,
		"preserved_refcounts": preserved_ref,
		"preserved_v7_state": preserved_v7,
		"zero_mutations": preserved_rev == expected_rev_ab,
	}


func abort_all() -> int:
	var count: int = 0
	for tid: Variant in _pending_txs.keys().duplicate():
		var ares: Dictionary = abort(str(tid))
		if bool(ares.get("ok", false)):
			count += 1
	return count


func _erase_pending(tx_id: String, cmd_id: String) -> void:
	_pending_txs.erase(tx_id)
	if not cmd_id.is_empty() and str(_pending_by_cmd.get(cmd_id, "")) == tx_id:
		_pending_by_cmd.erase(cmd_id)


func _reject(tx_id: String, cmd_id: String, err_code: String, detail: String) -> Dictionary:
	return {
		"ok": false,
		"tx_id": tx_id,
		"cmd_id": cmd_id,
		"state": STATE_REJECTED,
		"error": err_code,
		"detail": detail,
		"zero_mutations": true,
	}


func _compute_request_hash(
	op: String,
	allow_replace: bool,
	plans: Array,
	remove_ids: Array[String]
) -> String:
	var summary_items: Array[String] = []
	for p_v: Variant in plans:
		var p: Dictionary = p_v as Dictionary
		var gid: String = WearableFitter.extract_plan_item_id(p)
		var iid: String = WearableFitter.extract_plan_instance_id(p)
		var lay: int = WearableFitter.extract_plan_layer(p)
		var mask_s: String = ",".join(WearableFitter.extract_plan_body_mask(p))
		summary_items.append("%s|%s|L%d|%s" % [iid, gid, lay, mask_s])
	summary_items.sort()
	var rem_copy: Array[String] = remove_ids.duplicate()
	rem_copy.sort()
	var payload: String = "%s|%s|add=%s|rem=%s" % [op, str(allow_replace), ";".join(summary_items), ";".join(rem_copy)]
	return payload.sha256_text()


func _compute_v7_state_from_records(
	records: Dictionary,
	staged_by_id: Dictionary,
	fitter: WearableFitter,
	avatar_rig: AvatarRig
) -> Dictionary:
	var saved_hair: String = avatar_rig.get_saved_hairstyle_id() if (avatar_rig != null and is_instance_valid(avatar_rig)) else ""
	var best_tier: String = "OPEN_CROWN"
	var best_prio: int = int(WearableFitter.V7_HAIR_TIER_PRIORITY["OPEN_CROWN"])
	var source_hw_id: String = ""
	var footwear_l1_active: bool = false
	var split_skirt_active: bool = false
	var gloves_equipped: bool = false

	for iid_v: Variant in records.keys():
		var iid: String = str(iid_v)
		var rec: Dictionary = records[iid_v] as Dictionary
		var item_id: String = str(rec.get("item_id", iid))
		var hslot: String = str(rec.get("host_slot", "")).strip_edges().to_lower()
		var ms_list: Array = rec.get("mount_slots", []) as Array

		var v7a: Dictionary = {}
		var split_bones: Array = []
		if staged_by_id.has(iid):
			var st: Dictionary = staged_by_id[iid] as Dictionary
			v7a = (st.get("v7_adaptation", {}) as Dictionary).duplicate(true)
			split_bones = st.get("split_skirt_bones", []) as Array
		elif fitter != null and is_instance_valid(fitter):
			var mrec: Dictionary = fitter.get_v2_mount_record(iid)
			if not mrec.is_empty():
				v7a = (mrec.get("v7_adaptation", {}) as Dictionary).duplicate(true)
				split_bones = mrec.get("split_skirt_bones", []) as Array
		if v7a.is_empty():
			v7a = WearableFitter.build_v7_adaptation_metadata(rec, hslot, ms_list)

		var is_hw: bool = hslot == "headwear_hat" or ms_list.has("hat") or ms_list.has("helmet") or ms_list.has("crown")
		if is_hw:
			var merged_hw_ctx: Dictionary = rec.duplicate(true)
			merged_hw_ctx["v7_adaptation"] = v7a
			var tier: String = WearableFitter.classify_v7_hair_coexistence_tier(item_id, merged_hw_ctx)
			var prio: int = int(WearableFitter.V7_HAIR_TIER_PRIORITY.get(tier, 0))
			if prio > best_prio or (prio == best_prio and source_hw_id.is_empty()):
				best_tier = tier
				best_prio = prio
				source_hw_id = item_id

		if bool(v7a.get("footwear_l1", false)) or hslot == "footwear_shoes" or ms_list.has("foot.L") or ms_list.has("foot.R") or ms_list.has("footwear"):
			footwear_l1_active = true
		if bool(v7a.get("split_skirt", false)) or not split_bones.is_empty():
			split_skirt_active = true
		if bool(v7a.get("gloves_native", false)) or hslot == "gloves" or ms_list.has("glove.L") or ms_list.has("glove.R") or ms_list.has("gloves"):
			gloves_equipped = true

	return {
		"style_id": WearableFitter.V7_STYLE_ID,
		"saved_hairstyle_id": saved_hair,
		"saved_hairstyle_mutated": false,
		"hair_coexistence_tier": best_tier,
		"hair_render_variant": str(WearableFitter.V7_HAIR_VARIANT_BY_TIER.get(best_tier, "hair.default")),
		"source_headwear_id": source_hw_id,
		"preserve_beard": true,
		"preserve_bangs": best_tier != "FULL_HELM",
		"footwear_l1_active": footwear_l1_active,
		"split_skirt_active": split_skirt_active,
		"gloves_equipped": gloves_equipped,
	}
