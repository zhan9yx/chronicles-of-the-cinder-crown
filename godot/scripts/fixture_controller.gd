class_name FixtureController
extends Node3D

## Indoor fixture controller managing cabinet hinges & item UID storage/retrieval,
## workshop hearth ignition (heat + light + acoustic output with atomic port preservation),
## seat/bed/workstation occupancy leases, and opening-coupled environmental channels
## (M3 Wave 312 Seat 312A).

signal cabinet_toggled(cabinet_id: String, is_open: bool, hinge_angle_deg: float)
signal item_stored(cabinet_id: String, item_uid: String)
signal item_taken(cabinet_id: String, item_uid: String)
signal hearth_state_changed(hearth_id: String, lit: bool, heat_kw: float, light_lumens: float)
signal seat_lease_changed(seat_id: String, actor_id: String, posture: String)

var _cabinets: Dictionary = {}
var _hearths: Dictionary = {}
var _seats: Dictionary = {}


func register_cabinet(cabinet_id: String, atomic_port_id: String = "") -> void:
	if _cabinets.has(cabinet_id):
		return
	_cabinets[cabinet_id] = {
		"cabinet_id": cabinet_id,
		"atomic_port_id": atomic_port_id,
		"is_open": false,
		"hinge_angle_deg": 0.0,
		"items": [],
	}


func register_hearth(hearth_id: String, atomic_port_id: String, opening_id: String) -> void:
	_hearths[hearth_id] = {
		"hearth_id": hearth_id,
		"atomic_port_id": atomic_port_id,
		"opening_id": opening_id,
		"lit": false,
		"fuel_units": 0,
		"heat_output_kw": 0.0,
		"light_lumens": 0.0,
		"acoustic_crackle_db": 0.0,
	}


func register_seat(seat_id: String, allowed_postures: Array = ["sit", "lie", "work"]) -> void:
	_seats[seat_id] = {
		"seat_id": seat_id,
		"allowed_postures": allowed_postures.duplicate(),
		"occupant_id": "",
		"posture": "",
	}


func toggle_cabinet(cabinet_id: String, room: Dictionary = {}) -> Dictionary:
	if not _cabinets.has(cabinet_id):
		register_cabinet(cabinet_id)
	var cab: Dictionary = _cabinets[cabinet_id] as Dictionary
	var next_open: bool = not bool(cab["is_open"])
	cab["is_open"] = next_open
	cab["hinge_angle_deg"] = 95.0 if next_open else 0.0

	if not room.is_empty():
		if not room.has("hinge_states"):
			room["hinge_states"] = {}
		(room["hinge_states"] as Dictionary)[cabinet_id] = float(cab["hinge_angle_deg"])

	cabinet_toggled.emit(cabinet_id, next_open, float(cab["hinge_angle_deg"]))
	return {
		"ok": true,
		"cabinet_id": cabinet_id,
		"is_open": next_open,
		"hinge_angle_deg": float(cab["hinge_angle_deg"]),
	}


func store_item(
	cabinet_id: String,
	item_uid: String,
	owner_id: String = "",
	room: Dictionary = {}
) -> Dictionary:
	if item_uid.strip_edges().is_empty():
		return {"ok": false, "reason": "empty_item_uid"}
	if not _cabinets.has(cabinet_id):
		return {"ok": false, "reason": "unknown_cabinet"}

	var cab: Dictionary = _cabinets[cabinet_id] as Dictionary
	if not bool(cab["is_open"]):
		return {"ok": false, "reason": "cabinet_closed"}

	var items: Array = cab["items"] as Array
	for existing: Variant in items:
		if existing is Dictionary and str((existing as Dictionary).get("item_uid", "")) == item_uid:
			return {"ok": false, "reason": "duplicate_item_uid"}

	var record: Dictionary = {"item_uid": item_uid, "owner_id": owner_id}
	items.append(record)

	if not room.is_empty():
		if not room.has("cabinet_items"):
			room["cabinet_items"] = {}
		(room["cabinet_items"] as Dictionary)[cabinet_id] = items.duplicate(true)

	item_stored.emit(cabinet_id, item_uid)
	return {"ok": true, "cabinet_id": cabinet_id, "item_uid": item_uid, "count": items.size()}


func take_item(cabinet_id: String, item_uid: String, room: Dictionary = {}) -> Dictionary:
	if not _cabinets.has(cabinet_id):
		return {"ok": false, "reason": "unknown_cabinet"}
	var cab: Dictionary = _cabinets[cabinet_id] as Dictionary
	if not bool(cab["is_open"]):
		return {"ok": false, "reason": "cabinet_closed"}

	var items: Array = cab["items"] as Array
	for i: int in range(items.size()):
		var entry: Variant = items[i]
		if entry is Dictionary and str((entry as Dictionary).get("item_uid", "")) == item_uid:
			items.remove_at(i)
			if not room.is_empty():
				if not room.has("cabinet_items"):
					room["cabinet_items"] = {}
				(room["cabinet_items"] as Dictionary)[cabinet_id] = items.duplicate(true)
			item_taken.emit(cabinet_id, item_uid)
			return {"ok": true, "cabinet_id": cabinet_id, "item_uid": item_uid, "remaining": items.size()}

	return {"ok": false, "reason": "item_uid_not_found"}


func list_cabinet_item_uids(cabinet_id: String) -> Array[String]:
	var out: Array[String] = []
	if not _cabinets.has(cabinet_id):
		return out
	var items: Array = (_cabinets[cabinet_id] as Dictionary)["items"] as Array
	for entry: Variant in items:
		if entry is Dictionary:
			out.append(str((entry as Dictionary).get("item_uid", "")))
	return out


func set_hearth_lit(
	hearth_id: String,
	lit: bool,
	fuel_units: int = 1,
	room: Dictionary = {}
) -> Dictionary:
	if not _hearths.has(hearth_id):
		return {"ok": false, "reason": "unknown_hearth"}
	var h: Dictionary = _hearths[hearth_id] as Dictionary
	if lit and fuel_units <= 0 and int(h["fuel_units"]) <= 0:
		return {"ok": false, "reason": "no_fuel"}

	h["lit"] = lit
	if lit:
		h["fuel_units"] = int(h["fuel_units"]) + maxi(0, fuel_units)
		h["heat_output_kw"] = 6.5
		h["light_lumens"] = 480.0
		h["acoustic_crackle_db"] = 34.0
	else:
		h["heat_output_kw"] = 0.0
		h["light_lumens"] = 0.0
		h["acoustic_crackle_db"] = 0.0

	if not room.is_empty():
		if not room.has("hearth_states"):
			room["hearth_states"] = {}
		(room["hearth_states"] as Dictionary)[hearth_id] = h.duplicate(true)

	hearth_state_changed.emit(hearth_id, lit, float(h["heat_output_kw"]), float(h["light_lumens"]))
	return {
		"ok": true,
		"hearth_id": hearth_id,
		"atomic_port_id": str(h["atomic_port_id"]),
		"opening_id": str(h["opening_id"]),
		"lit": lit,
		"heat_output_kw": float(h["heat_output_kw"]),
		"light_lumens": float(h["light_lumens"]),
		"acoustic_crackle_db": float(h["acoustic_crackle_db"]),
	}


func occupy_seat(seat_id: String, actor_id: String, posture: String = "sit") -> Dictionary:
	if actor_id.strip_edges().is_empty():
		return {"ok": false, "reason": "empty_actor_id"}
	if not _seats.has(seat_id):
		return {"ok": false, "reason": "unknown_seat"}

	var s: Dictionary = _seats[seat_id] as Dictionary
	var allowed: Array = s["allowed_postures"] as Array
	if not allowed.has(posture):
		return {"ok": false, "reason": "posture_not_supported"}

	var current_occupant: String = str(s["occupant_id"])
	if not current_occupant.is_empty() and current_occupant != actor_id:
		return {"ok": false, "reason": "seat_occupied", "occupant_id": current_occupant}

	s["occupant_id"] = actor_id
	s["posture"] = posture
	seat_lease_changed.emit(seat_id, actor_id, posture)
	return {"ok": true, "seat_id": seat_id, "actor_id": actor_id, "posture": posture}


func release_seat(seat_id: String, actor_id: String) -> Dictionary:
	if not _seats.has(seat_id):
		return {"ok": false, "reason": "unknown_seat"}
	var s: Dictionary = _seats[seat_id] as Dictionary
	if str(s["occupant_id"]) != actor_id:
		return {"ok": false, "reason": "not_seat_occupant"}
	s["occupant_id"] = ""
	s["posture"] = ""
	seat_lease_changed.emit(seat_id, "", "")
	return {"ok": true, "seat_id": seat_id}


## Release all active seat/bed/workstation leases held by `actor_id` (used on disconnect)
## without touching or dropping any stored cabinet item UIDs.
func release_all_leases_for_actor(actor_id: String) -> Array[String]:
	var released: Array[String] = []
	for seat_id: Variant in _seats.keys():
		var s: Dictionary = _seats[seat_id] as Dictionary
		if str(s["occupant_id"]) == actor_id:
			s["occupant_id"] = ""
			s["posture"] = ""
			released.append(str(seat_id))
			seat_lease_changed.emit(str(seat_id), "", "")
	return released


func get_seat_occupant(seat_id: String) -> String:
	if not _seats.has(seat_id):
		return ""
	return str((_seats[seat_id] as Dictionary).get("occupant_id", ""))
