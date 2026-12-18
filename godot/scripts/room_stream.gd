class_name RoomStream
extends Node3D

## Door-portal room streaming, hydrate(room, revision) / dehydrate persistence,
## load-bearing structural damage revision invalidation, disconnect lease revocation
## without item loss, and unified opening thermal/acoustic/lighting coupling
## (M3 Wave 312 Seat 312A, aligned with 311A RoomKit contract).

signal room_hydrated(room_id: String, revision: int, loaded_count: int)
signal room_dehydrated(room_id: String, revision: int, preserved_items: int)
signal spatial_revision_invalidated(room_id: String, member_id: String, new_revision: int)
signal lease_revoked_on_disconnect(room_id: String, actor_id: String, preserved_item_uids: Array)

var _hydrated_rooms: Dictionary = {}
var _persisted_snapshots: Dictionary = {}
var _room_revisions: Dictionary = {}
var _resurvey_required: Dictionary = {}
var _opening_channels: Dictionary = {}


func hydrate(room: Dictionary, revision: int) -> Dictionary:
	var room_id: String = str(room.get("room_id", "")).strip_edges()
	if room_id.is_empty():
		return {"ok": false, "reason": "empty_room_id"}
	if revision < 1:
		return {"ok": false, "reason": "invalid_revision"}

	var prev_rev: int = int(_room_revisions.get(room_id, 0))
	if revision < prev_rev:
		return {
			"ok": false,
			"reason": "stale_revision",
			"current_revision": prev_rev,
			"requested_revision": revision,
		}

	if bool(_resurvey_required.get(room_id, false)) and not bool(room.get("resurvey_approved", false)):
		return {
			"ok": false,
			"reason": "spatial_resurvey_required",
			"current_revision": prev_rev,
		}

	var working: Dictionary = room.duplicate(true)
	working["revision"] = revision

	# Restore persisted state across leave -> re-enter cycles so no item UIDs, hinges,
	# customized parts, or hearth state are ever lost.
	if _persisted_snapshots.has(room_id):
		var saved: Dictionary = _persisted_snapshots[room_id] as Dictionary
		working["cabinet_items"] = (saved.get("cabinet_items", {}) as Dictionary).duplicate(true)
		working["hinge_states"] = (saved.get("hinge_states", {}) as Dictionary).duplicate(true)
		working["hearth_states"] = (saved.get("hearth_states", {}) as Dictionary).duplicate(true)
		working["parts"] = (saved.get("parts", working.get("parts", {})) as Dictionary).duplicate(true)
		working["atomic_ports"] = (saved.get("atomic_ports", working.get("atomic_ports", {})) as Dictionary).duplicate(true)

	# Load furniture scoped by door portal zones.
	var portal_id: String = str(working.get("portal_id", "door_main"))
	var furniture_list: Array = working.get("furniture", []) as Array
	var loaded_furniture_ids: Array[String] = []
	for raw_item: Variant in furniture_list:
		if not (raw_item is Dictionary):
			continue
		var item: Dictionary = raw_item as Dictionary
		var item_portal: String = str(item.get("portal_id", portal_id))
		if item_portal == portal_id or item_portal == "shared":
			loaded_furniture_ids.append(str(item.get("id", "")))

	# Couple thermal, acoustic, and lighting channels to the exact same opening IDs.
	var openings: Array = working.get("openings", []) as Array
	var coupled_openings: Dictionary = {}
	for raw_op: Variant in openings:
		if not (raw_op is Dictionary):
			continue
		var op: Dictionary = raw_op as Dictionary
		var op_id: String = str(op.get("id", "")).strip_edges()
		if op_id.is_empty():
			continue
		var open_ratio: float = clampf(float(op.get("open_ratio", 0.0)), 0.0, 1.0)
		var infill: String = str(op.get("infill", "glass"))
		coupled_openings[op_id] = _compute_opening_coupling(op_id, open_ratio, infill)

	_opening_channels[room_id] = coupled_openings
	_room_revisions[room_id] = revision
	_resurvey_required[room_id] = false
	_hydrated_rooms[room_id] = working

	room_hydrated.emit(room_id, revision, loaded_furniture_ids.size())
	return {
		"ok": true,
		"room_id": room_id,
		"revision": revision,
		"portal_id": portal_id,
		"loaded_furniture_ids": loaded_furniture_ids,
		"coupled_opening_ids": coupled_openings.keys(),
		"restored_from_snapshot": _persisted_snapshots.has(room_id),
	}


func dehydrate(room_id: String, reason: String = "leave") -> Dictionary:
	if not _hydrated_rooms.has(room_id):
		return {"ok": false, "reason": "room_not_hydrated"}

	var room: Dictionary = _hydrated_rooms[room_id] as Dictionary
	var rev: int = int(room.get("revision", 1))
	var cab_items: Dictionary = (room.get("cabinet_items", {}) as Dictionary).duplicate(true)
	var preserved_count: int = _count_cabinet_items(cab_items)

	_persisted_snapshots[room_id] = {
		"revision": rev,
		"dehydrate_reason": reason,
		"cabinet_items": cab_items,
		"hinge_states": (room.get("hinge_states", {}) as Dictionary).duplicate(true),
		"hearth_states": (room.get("hearth_states", {}) as Dictionary).duplicate(true),
		"parts": (room.get("parts", {}) as Dictionary).duplicate(true),
		"atomic_ports": (room.get("atomic_ports", {}) as Dictionary).duplicate(true),
	}
	_hydrated_rooms.erase(room_id)

	room_dehydrated.emit(room_id, rev, preserved_count)
	return {
		"ok": true,
		"room_id": room_id,
		"revision": rev,
		"preserved_item_count": preserved_count,
	}


func get_room(room_id: String) -> Dictionary:
	if not _hydrated_rooms.has(room_id):
		return {}
	return _hydrated_rooms[room_id] as Dictionary


func is_room_hydrated(room_id: String) -> bool:
	return _hydrated_rooms.has(room_id)


func get_revision(room_id: String) -> int:
	return int(_room_revisions.get(room_id, 0))


func is_resurvey_required(room_id: String) -> bool:
	return bool(_resurvey_required.get(room_id, false))


func get_opening_coupling(room_id: String, opening_id: String) -> Dictionary:
	if not _opening_channels.has(room_id):
		return {}
	var map: Dictionary = _opening_channels[room_id] as Dictionary
	if not map.has(opening_id):
		return {}
	return (map[opening_id] as Dictionary).duplicate(true)


func sync_opening_coupling(room_id: String, opening_id: String, open_ratio: float, infill: String) -> Dictionary:
	var coupling: Dictionary = _compute_opening_coupling(opening_id, open_ratio, infill)
	if not _opening_channels.has(room_id):
		_opening_channels[room_id] = {}
	(_opening_channels[room_id] as Dictionary)[opening_id] = coupling
	return coupling


## Counterexample guard: damaging a load-bearing structural member invalidates the
## current spatial revision and forces a RoomKit resurvey before further edits/swaps.
func on_structural_member_damaged(
	room_id: String,
	member_id: String,
	is_load_bearing: bool
) -> Dictionary:
	if not _hydrated_rooms.has(room_id):
		return {"ok": false, "reason": "room_not_hydrated"}

	var room: Dictionary = _hydrated_rooms[room_id] as Dictionary
	var current_rev: int = int(room.get("revision", 1))
	if not is_load_bearing:
		return {
			"ok": true,
			"room_id": room_id,
			"member_id": member_id,
			"resurvey_required": false,
			"revision": current_rev,
		}

	var next_rev: int = current_rev + 1
	room["revision"] = next_rev
	room["needs_spatial_resurvey"] = true
	_room_revisions[room_id] = next_rev
	_resurvey_required[room_id] = true

	spatial_revision_invalidated.emit(room_id, member_id, next_rev)
	return {
		"ok": true,
		"room_id": room_id,
		"member_id": member_id,
		"resurvey_required": true,
		"revision": next_rev,
	}


## Approve resurvey after load-bearing repair/revalidation so normal operations resume.
func approve_spatial_resurvey(room_id: String, approved_revision: int) -> Dictionary:
	if not _hydrated_rooms.has(room_id):
		return {"ok": false, "reason": "room_not_hydrated"}
	var current_rev: int = int(_room_revisions.get(room_id, 0))
	if approved_revision < current_rev:
		return {"ok": false, "reason": "stale_resurvey_revision"}
	var room: Dictionary = _hydrated_rooms[room_id] as Dictionary
	room["revision"] = approved_revision
	room["needs_spatial_resurvey"] = false
	_room_revisions[room_id] = approved_revision
	_resurvey_required[room_id] = false
	return {"ok": true, "room_id": room_id, "revision": approved_revision}


## Counterexample guard: revoking leases on actor disconnect frees seats/stations
## while guaranteeing zero loss of stored item UIDs.
func revoke_lease_on_disconnect(
	room_id: String,
	actor_id: String,
	fixture_ctrl: Node = null
) -> Dictionary:
	if not _hydrated_rooms.has(room_id):
		return {"ok": false, "reason": "room_not_hydrated"}

	var released_seats: Array = []
	if fixture_ctrl != null and fixture_ctrl.has_method("release_all_leases_for_actor"):
		released_seats = fixture_ctrl.call("release_all_leases_for_actor", actor_id) as Array

	var room: Dictionary = _hydrated_rooms[room_id] as Dictionary
	var cab_items: Dictionary = room.get("cabinet_items", {}) as Dictionary
	var preserved_uids: Array[String] = []
	for cab_id: Variant in cab_items.keys():
		var entries: Array = cab_items[cab_id] as Array
		for entry: Variant in entries:
			if entry is Dictionary:
				preserved_uids.append(str((entry as Dictionary).get("item_uid", "")))
			else:
				preserved_uids.append(str(entry))

	lease_revoked_on_disconnect.emit(room_id, actor_id, preserved_uids)
	return {
		"ok": true,
		"room_id": room_id,
		"actor_id": actor_id,
		"released_leases": released_seats,
		"preserved_item_uids": preserved_uids,
		"lost_items": 0,
	}


## Traverse stair link between floors while verifying RoomKit floor connectivity.
func traverse_stair(room_id: String, stair_id: String, current_floor_id: int) -> Dictionary:
	if not _hydrated_rooms.has(room_id):
		return {"ok": false, "reason": "room_not_hydrated"}
	var room: Dictionary = _hydrated_rooms[room_id] as Dictionary
	var stairs: Array = room.get("stairs", []) as Array
	for raw: Variant in stairs:
		if not (raw is Dictionary):
			continue
		var s: Dictionary = raw as Dictionary
		if str(s.get("id", "")) != stair_id:
			continue
		var from_f: int = int(s.get("from_floor_id", 0))
		var to_f: int = int(s.get("to_floor_id", 0))
		if current_floor_id == from_f:
			return {"ok": true, "stair_id": stair_id, "from_floor_id": from_f, "to_floor_id": to_f}
		if current_floor_id == to_f:
			return {"ok": true, "stair_id": stair_id, "from_floor_id": to_f, "to_floor_id": from_f}
		return {"ok": false, "reason": "not_at_stair_landing"}
	return {"ok": false, "reason": "unknown_stair"}


func _compute_opening_coupling(opening_id: String, open_ratio: float, infill: String) -> Dictionary:
	var r: float = clampf(open_ratio, 0.0, 1.0)
	var base_light: float = 0.85 if infill == "glass" else (0.35 if infill == "louver" else (0.15 if infill == "shutter" else 1.0))
	var daylight_flux: float = clampf(base_light + (1.0 - base_light) * r, 0.0, 1.0)
	var acoustic_transmission: float = clampf(0.18 + 0.82 * r, 0.0, 1.0)
	var thermal_ventilation: float = clampf(0.10 + 0.90 * r, 0.0, 1.0)
	return {
		"opening_id": opening_id,
		"open_ratio": r,
		"infill": infill,
		"daylight_flux": daylight_flux,
		"acoustic_transmission": acoustic_transmission,
		"thermal_ventilation": thermal_ventilation,
	}


func _count_cabinet_items(cab_items: Dictionary) -> int:
	var total: int = 0
	for cab_id: Variant in cab_items.keys():
		var entries: Variant = cab_items[cab_id]
		if entries is Array:
			total += (entries as Array).size()
	return total
