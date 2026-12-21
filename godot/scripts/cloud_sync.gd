class_name CloudSync
extends Node

## Offline-honest Steam Cloud placeholder and local save-conflict resolver
## (Blueprint section 3.5 Seat 412A).
##
## Invariants:
## - Steam Cloud is NOT active in offline single-player builds and MUST report
##   {available: false, status: "steam_cloud_unavailable", reason: "offline_singleplayer_tbd"}
##   without faking cloud uploads, downloads, or network requests.
## - Divergent branches are NEVER silently overwritten by timestamp and NEVER merged
##   field-by-field; both branches are presented for explicit user resolution.

const VALID_CHOICES: Array[String] = ["keep_local", "keep_incoming", "fork_both"]


func get_cloud_status() -> Dictionary:
	return {
		"available": false,
		"status": "steam_cloud_unavailable",
		"reason": "offline_singleplayer_tbd",
		"provider": "steam_cloud",
		"online": false,
	}


func sync_slot_index(_local_index: Dictionary) -> Dictionary:
	return {
		"ok": false,
		"available": false,
		"status": "steam_cloud_unavailable",
		"reason": "offline_singleplayer_tbd",
		"uploaded_chunks": 0,
		"downloaded_chunks": 0,
	}


func detect_local_conflicts(local_index: Dictionary, remote_stub_index: Dictionary) -> Dictionary:
	var conflicts: Array = []
	var identical_slots: Array[String] = []
	var all_slots: Dictionary = {}

	for k in local_index.keys():
		all_slots[str(k)] = true
	for k in remote_stub_index.keys():
		all_slots[str(k)] = true

	var slot_keys: Array = all_slots.keys()
	slot_keys.sort()

	for s_any in slot_keys:
		var slot_id: String = str(s_any)
		var has_local: bool = local_index.has(slot_id)
		var has_remote: bool = remote_stub_index.has(slot_id)
		if not (has_local and has_remote):
			continue

		var loc: Dictionary = local_index[slot_id]
		var rem: Dictionary = remote_stub_index[slot_id]
		var loc_sum: String = str(loc.get("checksum", ""))
		var rem_sum: String = str(rem.get("checksum", ""))
		var loc_epoch: int = int(loc.get("epoch", 0))
		var rem_epoch: int = int(rem.get("epoch", 0))
		var loc_tick: int = int(loc.get("tick", 0))
		var rem_tick: int = int(rem.get("tick", 0))

		if loc_sum == rem_sum and loc_epoch == rem_epoch and loc_tick == rem_tick:
			identical_slots.append(slot_id)
		else:
			conflicts.append({
				"slot_id": slot_id,
				"conflict": true,
				"auto_merged": false,
				"silent_overwrite_blocked": true,
				"local_branch": loc.duplicate(true),
				"incoming_branch": rem.duplicate(true),
			})

	return {
		"ok": true,
		"has_conflicts": not conflicts.is_empty(),
		"conflict_count": conflicts.size(),
		"conflicts": conflicts,
		"identical_slots": identical_slots,
		"cloud_status": get_cloud_status(),
	}


func resolve_conflict(
	choice: String,
	local_branch: Dictionary,
	remote_branch: Dictionary
) -> Dictionary:
	var norm_choice: String = choice.strip_edges().to_lower()
	if not VALID_CHOICES.has(norm_choice):
		return {
			"ok": false,
			"reason": "invalid_conflict_choice",
			"choice": choice,
		}

	var base_slot: String = str(local_branch.get("slot_id", remote_branch.get("slot_id", "slot_01")))
	var loc_epoch: int = int(local_branch.get("epoch", 0))
	var rem_epoch: int = int(remote_branch.get("epoch", 0))

	match norm_choice:
		"keep_local":
			return {
				"ok": true,
				"choice": "keep_local",
				"active_slot": base_slot,
				"active_branch": local_branch.duplicate(true),
				"archived_slot": "%s_archived_incoming_ep%d" % [base_slot, rem_epoch],
				"archived_branch": remote_branch.duplicate(true),
				"merged_fields": false,
				"original_preserved": true,
			}
		"keep_incoming":
			return {
				"ok": true,
				"choice": "keep_incoming",
				"active_slot": base_slot,
				"active_branch": remote_branch.duplicate(true),
				"archived_slot": "%s_archived_local_ep%d" % [base_slot, loc_epoch],
				"archived_branch": local_branch.duplicate(true),
				"merged_fields": false,
				"original_preserved": true,
			}
		_:
			var local_fork_slot: String = "%s_local_ep%d" % [base_slot, loc_epoch]
			var incoming_fork_slot: String = "%s_incoming_ep%d" % [base_slot, rem_epoch]
			return {
				"ok": true,
				"choice": "fork_both",
				"branches": [
					{
						"slot_id": local_fork_slot,
						"origin": "local",
						"branch": local_branch.duplicate(true),
					},
					{
						"slot_id": incoming_fork_slot,
						"origin": "incoming",
						"branch": remote_branch.duplicate(true),
					},
				],
				"merged_fields": false,
				"original_preserved": true,
			}
