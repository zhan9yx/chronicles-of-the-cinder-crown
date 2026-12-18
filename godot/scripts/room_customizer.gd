class_name RoomCustomizer
extends Node3D

## Indoor part customizer enforcing trial-fit before atomic swap for windows, shutters,
## railings, wallpaper, flooring, pillars, doors, banners, and signboards, plus furniture
## placement collision & clearance-zone validation (M3 Wave 312 Seat 312A).
##
## Hard invariants:
## - Always trial-fit first (`trial_fit_replacement`) without mutating room state;
##   `commit_swap` rejects unverified or stale-revision receipts.
## - Preserves atomic_port_id, item_uids, seat leases, hinge states, and stair links.
## - Refuses swaps when `needs_spatial_resurvey` is active (after load-bearing damage).
## - Furniture placement must stay inside room bounds and clear escape corridors,
##   door swing sweeps, and work surfaces.

signal part_swapped(room_id: String, part_id: String, new_asset_id: String)

const ALLOWED_PART_KINDS: Array[String] = [
	"window",
	"shutter",
	"railing",
	"wallpaper",
	"flooring",
	"pillar",
	"door",
	"banner",
	"signboard",
]

const MIN_DOOR_CLEAR_WIDTH_M: float = 0.8
const MIN_DOOR_CLEAR_HEIGHT_M: float = 1.9

var _trial_seq: int = 0


## Read-only trial-fit validation; NEVER mutates `room`.
func trial_fit_replacement(
	room: Dictionary,
	target_part_id: String,
	replacement: Dictionary
) -> Dictionary:
	var room_id: String = str(room.get("room_id", ""))
	var rev: int = int(room.get("revision", 0))
	if bool(room.get("needs_spatial_resurvey", false)):
		return {"ok": false, "reason": "spatial_resurvey_required", "revision": rev}

	var parts: Dictionary = room.get("parts", {}) as Dictionary
	if not parts.has(target_part_id):
		return {"ok": false, "reason": "unknown_target_part", "revision": rev}

	var current_part: Dictionary = parts[target_part_id] as Dictionary
	var part_kind: String = str(replacement.get("kind", current_part.get("kind", "")))
	if not ALLOWED_PART_KINDS.has(part_kind):
		return {"ok": false, "reason": "unsupported_part_kind", "part_kind": part_kind, "revision": rev}

	var new_asset_id: String = str(replacement.get("asset_id", "")).strip_edges()
	if new_asset_id.is_empty():
		return {"ok": false, "reason": "empty_replacement_asset_id", "revision": rev}

	# Load-bearing pillar cannot be replaced with a non-load-bearing piece.
	if bool(current_part.get("is_load_bearing", false)) and not bool(replacement.get("is_load_bearing", false)):
		return {"ok": false, "reason": "load_bearing_downgrade_rejected", "revision": rev}

	# Door replacements must preserve minimum 311A aperture clearance.
	if part_kind == "door":
		var w: float = float(replacement.get("width_m", current_part.get("width_m", 1.0)))
		var h: float = float(replacement.get("height_m", current_part.get("height_m", 2.1)))
		if w < MIN_DOOR_CLEAR_WIDTH_M or h < MIN_DOOR_CLEAR_HEIGHT_M:
			return {"ok": false, "reason": "door_clearance_too_small", "revision": rev}

	# Optional AABB clearance check against escape corridors & door sweeps.
	if replacement.has("aabb") and replacement["aabb"] is AABB:
		var placement_check: Dictionary = validate_furniture_placement(
			room,
			replacement["aabb"] as AABB,
			int(current_part.get("floor_id", 0)),
			target_part_id
		)
		if not bool(placement_check.get("ok", false)):
			return {
				"ok": false,
				"reason": str(placement_check.get("reason", "clearance_blocked")),
				"revision": rev,
			}

	_trial_seq += 1
	return {
		"ok": true,
		"trial_id": "trial_%d" % _trial_seq,
		"room_id": room_id,
		"revision": rev,
		"target_part_id": target_part_id,
		"part_kind": part_kind,
		"new_asset_id": new_asset_id,
		"new_infill": str(replacement.get("infill", current_part.get("infill", "glass"))),
		"preserved_atomic_port_id": str(current_part.get("atomic_port_id", "")),
		"preserved_opening_id": str(current_part.get("opening_id", "")),
		"preserved_hinge_id": str(current_part.get("hinge_id", "")),
	}


## Atomically commit a previously validated trial-fit receipt, preserving atomic ports,
## item UIDs, seat leases, hinge states, and stair links, and syncing opening coupling.
func commit_swap(
	room: Dictionary,
	trial_receipt: Dictionary,
	room_stream: Node = null
) -> Dictionary:
	if not bool(trial_receipt.get("ok", false)):
		return {"ok": false, "reason": "trial_fit_not_passed"}
	if bool(room.get("needs_spatial_resurvey", false)):
		return {"ok": false, "reason": "spatial_resurvey_required"}

	var current_rev: int = int(room.get("revision", 0))
	var receipt_rev: int = int(trial_receipt.get("revision", -1))
	if receipt_rev != current_rev:
		return {
			"ok": false,
			"reason": "stale_trial_revision",
			"current_revision": current_rev,
			"receipt_revision": receipt_rev,
		}

	var target_part_id: String = str(trial_receipt.get("target_part_id", ""))
	var parts: Dictionary = room.get("parts", {}) as Dictionary
	if not parts.has(target_part_id):
		return {"ok": false, "reason": "unknown_target_part"}

	var part: Dictionary = parts[target_part_id] as Dictionary
	var prev_asset_id: String = str(part.get("asset_id", ""))
	var new_asset_id: String = str(trial_receipt.get("new_asset_id", ""))
	var new_infill: String = str(trial_receipt.get("new_infill", part.get("infill", "glass")))

	part["asset_id"] = new_asset_id
	part["infill"] = new_infill
	# Explicitly preserve atomic port, opening binding, and hinge ID.
	part["atomic_port_id"] = str(trial_receipt.get("preserved_atomic_port_id", part.get("atomic_port_id", "")))
	part["opening_id"] = str(trial_receipt.get("preserved_opening_id", part.get("opening_id", "")))
	part["hinge_id"] = str(trial_receipt.get("preserved_hinge_id", part.get("hinge_id", "")))

	var coupled: Dictionary = {}
	var opening_id: String = str(part.get("opening_id", ""))
	if not opening_id.is_empty() and room_stream != null and room_stream.has_method("sync_opening_coupling"):
		var open_ratio: float = float(part.get("open_ratio", 0.0))
		coupled = room_stream.call("sync_opening_coupling", str(room.get("room_id", "")), opening_id, open_ratio, new_infill)

	part_swapped.emit(str(room.get("room_id", "")), target_part_id, new_asset_id)
	return {
		"ok": true,
		"target_part_id": target_part_id,
		"previous_asset_id": prev_asset_id,
		"new_asset_id": new_asset_id,
		"preserved_atomic_port_id": str(part["atomic_port_id"]),
		"preserved_opening_id": opening_id,
		"opening_coupling": coupled,
	}


## Validate custom indoor furniture placement against room bounds, 311A clearance boxes
## (EscapeCorridor, DoorSwingSweep, WorkSurface), and existing furniture AABBs.
func validate_furniture_placement(
	room: Dictionary,
	candidate_aabb: AABB,
	floor_id: int,
	ignore_id: String = ""
) -> Dictionary:
	if candidate_aabb.size.x <= 0.0 or candidate_aabb.size.y <= 0.0 or candidate_aabb.size.z <= 0.0:
		return {"ok": false, "reason": "degenerate_aabb"}

	# 1. Room boundary enclosure check.
	if room.has("bounds_aabb") and room["bounds_aabb"] is AABB:
		var bounds: AABB = room["bounds_aabb"] as AABB
		if not bounds.encloses(candidate_aabb):
			return {"ok": false, "reason": "out_of_room_bounds"}

	# 2. 311A clearance boxes (escape corridor, door swing sweep, work surface).
	var clearances: Array = room.get("clearance", []) as Array
	for raw_c: Variant in clearances:
		if not (raw_c is Dictionary):
			continue
		var c: Dictionary = raw_c as Dictionary
		if int(c.get("floor_id", floor_id)) != floor_id:
			continue
		if str(c.get("id", "")) == ignore_id:
			continue
		var c_box: AABB = _clearance_dict_to_aabb(c)
		if candidate_aabb.intersects(c_box):
			return {
				"ok": false,
				"reason": "blocks_clearance_zone",
				"clearance_id": str(c.get("id", "")),
				"clearance_kind": str(c.get("kind", "EscapeCorridor")),
			}

	# 3. Existing placed furniture collision check.
	var placed: Array = room.get("furniture", []) as Array
	for raw_f: Variant in placed:
		if not (raw_f is Dictionary):
			continue
		var f: Dictionary = raw_f as Dictionary
		if int(f.get("floor_id", floor_id)) != floor_id:
			continue
		if str(f.get("id", "")) == ignore_id:
			continue
		if f.has("aabb") and f["aabb"] is AABB:
			if candidate_aabb.intersects(f["aabb"] as AABB):
				return {
					"ok": false,
					"reason": "collides_with_furniture",
					"blocker_id": str(f.get("id", "")),
				}

	return {"ok": true, "reason": "clear"}


func _clearance_dict_to_aabb(c: Dictionary) -> AABB:
	if c.has("aabb") and c["aabb"] is AABB:
		return c["aabb"] as AABB
	var min_x: float = float(c.get("min_x", 0.0))
	var max_x: float = float(c.get("max_x", 0.0))
	var min_z: float = float(c.get("min_z", 0.0))
	var max_z: float = float(c.get("max_z", 0.0))
	var min_y: float = float(c.get("min_y", 0.0))
	var max_y: float = float(c.get("max_y", 2.6))
	return AABB(
		Vector3(min_x, min_y, min_z),
		Vector3(maxf(0.01, max_x - min_x), maxf(0.01, max_y - min_y), maxf(0.01, max_z - min_z))
	)
