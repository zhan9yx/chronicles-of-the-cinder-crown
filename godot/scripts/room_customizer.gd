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
signal surface_swapped(room_id: String, part_kind: String, new_asset_id: String, layer_index: int)

const ALLOWED_PART_KINDS: Array[String] = [
	"window",
	"shutter",
	"railing",
	"wallpaper",
	"flooring",
	"wainscot",
	"ceiling",
	"pillar",
	"door",
	"banner",
	"signboard",
]

const SURFACE_SWAP_PART_KINDS: Array[String] = [
	"wallpaper",
	"flooring",
	"wainscot",
	"ceiling",
]

const MIN_DOOR_CLEAR_WIDTH_M: float = 0.8
const MIN_DOOR_CLEAR_HEIGHT_M: float = 1.9

var _trial_seq: int = 0
var _bound_cells: Dictionary = {} # room_id -> {binding, material, cell_root}


func _exit_tree() -> void:
	_bound_cells.clear()


## Bind an active instanced interior cell's SeedInteriorMaterialBinding + ShaderMaterial
## so wallpaper/flooring/wainscot/ceiling swaps execute live in < 0.1 ms with zero mesh rebuild.
func bind_interior_cell(
	room_id: String,
	material_binding: RefCounted,
	shell_material: ShaderMaterial,
	cell_root: Node3D = null
) -> void:
	var rid: String = room_id.strip_edges()
	if rid.is_empty() or material_binding == null or shell_material == null:
		return
	_bound_cells[rid] = {
		"binding": material_binding,
		"material": shell_material,
		"cell_root": cell_root,
	}


func unbind_interior_cell(room_id: String) -> void:
	_bound_cells.erase(room_id.strip_edges())


func is_cell_bound(room_id: String) -> bool:
	return _bound_cells.has(room_id.strip_edges())


## Re-apply persisted RoomCustomizer surface swaps (wallpaper/flooring/wainscot/ceiling)
## onto a freshly hydrated active cell's ShaderMaterial upon re-entry or F9 restore.
func apply_persisted_surface_parts(room_id: String, parts: Dictionary) -> Dictionary:
	var rid: String = room_id.strip_edges()
	if not _bound_cells.has(rid):
		return {"ok": false, "reason": "cell_not_bound", "applied_count": 0}
	var entry: Dictionary = _bound_cells[rid] as Dictionary
	var binding: RefCounted = entry.get("binding", null) as RefCounted
	var mat: ShaderMaterial = entry.get("material", null) as ShaderMaterial
	if binding == null or mat == null:
		return {"ok": false, "reason": "invalid_cell_binding", "applied_count": 0}

	var t0: int = Time.get_ticks_usec()
	var applied: Array[Dictionary] = []
	for pid_raw: Variant in parts.keys():
		var p_raw: Variant = parts[pid_raw]
		if not (p_raw is Dictionary):
			continue
		var p: Dictionary = p_raw as Dictionary
		var kind_low: String = str(p.get("kind", "")).strip_edges().to_lower()
		if not SURFACE_SWAP_PART_KINDS.has(kind_low):
			continue
		if not bool(p.get("customized", false)):
			continue
		var asset_id: String = str(p.get("asset_id", "")).strip_edges()
		if asset_id.is_empty():
			continue
		var res: Dictionary = binding.call("apply_room_customizer_swap", mat, kind_low, asset_id) as Dictionary
		if bool(res.get("ok", false)):
			if p.has("wall_tint") and kind_low == "wallpaper":
				var wt_v: Variant = p["wall_tint"]
				if wt_v is Color:
					mat.set_shader_parameter("wall_tint", wt_v)
				elif wt_v is Array and (wt_v as Array).size() >= 3:
					var wta: Array = wt_v as Array
					mat.set_shader_parameter("wall_tint", Color(float(wta[0]), float(wta[1]), float(wta[2])))
			applied.append(res)
	var elapsed_ms: float = float(Time.get_ticks_usec() - t0) / 1000.0
	return {
		"ok": true,
		"room_id": rid,
		"applied_count": applied.size(),
		"applied": applied,
		"elapsed_ms": elapsed_ms,
	}


## Convenience atomic trial-fit + live shader uniform commit for wallpaper/flooring/wainscot/ceiling.
func swap_surface_live(
	room: Dictionary,
	target_part_id: String,
	new_asset_id: String,
	room_stream: Node = null,
	extra_opts: Dictionary = {}
) -> Dictionary:
	var parts: Dictionary = room.get("parts", {}) as Dictionary
	var cur_kind: String = str((parts.get(target_part_id, {}) as Dictionary).get("kind", ""))
	var rep: Dictionary = {
		"kind": str(extra_opts.get("kind", cur_kind)),
		"asset_id": new_asset_id,
	}
	if extra_opts.has("wall_tint"):
		rep["wall_tint"] = extra_opts["wall_tint"]
	var trial: Dictionary = trial_fit_replacement(room, target_part_id, rep)
	if not bool(trial.get("ok", false)):
		return trial
	return commit_swap(room, trial, room_stream)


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
	var trial_out: Dictionary = {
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
	if replacement.has("wall_tint"):
		trial_out["wall_tint"] = replacement["wall_tint"]
	return trial_out


## Atomically commit a previously validated trial-fit receipt, preserving atomic ports,
## item UIDs, seat leases, hinge states, and stair links, syncing opening coupling,
## and hot-swapping wallpaper/flooring/wainscot/ceiling shader uniforms in < 0.1 ms.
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

	var room_id: String = str(room.get("room_id", ""))
	var part: Dictionary = parts[target_part_id] as Dictionary
	var prev_asset_id: String = str(part.get("asset_id", ""))
	var new_asset_id: String = str(trial_receipt.get("new_asset_id", ""))
	var part_kind: String = str(trial_receipt.get("part_kind", part.get("kind", ""))).strip_edges().to_lower()
	var new_infill: String = str(trial_receipt.get("new_infill", part.get("infill", "glass")))

	part["asset_id"] = new_asset_id
	part["infill"] = new_infill
	part["customized"] = true
	# Explicitly preserve atomic port, opening binding, and hinge ID.
	part["atomic_port_id"] = str(trial_receipt.get("preserved_atomic_port_id", part.get("atomic_port_id", "")))
	part["opening_id"] = str(trial_receipt.get("preserved_opening_id", part.get("opening_id", "")))
	part["hinge_id"] = str(trial_receipt.get("preserved_hinge_id", part.get("hinge_id", "")))

	var surface_swap: Dictionary = {}
	var shader_swap_ms: float = 0.0
	if SURFACE_SWAP_PART_KINDS.has(part_kind) and _bound_cells.has(room_id):
		var cell_bind: Dictionary = _bound_cells[room_id] as Dictionary
		var binding: RefCounted = cell_bind.get("binding", null) as RefCounted
		var shell_mat: ShaderMaterial = cell_bind.get("material", null) as ShaderMaterial
		if binding != null and shell_mat != null:
			var t0_us: int = Time.get_ticks_usec()
			surface_swap = binding.call("apply_room_customizer_swap", shell_mat, part_kind, new_asset_id) as Dictionary
			if trial_receipt.has("wall_tint") and part_kind == "wallpaper":
				var wt_v: Variant = trial_receipt["wall_tint"]
				if wt_v is Color:
					var wc: Color = wt_v as Color
					shell_mat.set_shader_parameter("wall_tint", wc)
					part["wall_tint"] = [wc.r, wc.g, wc.b]
				elif wt_v is Array and (wt_v as Array).size() >= 3:
					var wta: Array = wt_v as Array
					shell_mat.set_shader_parameter("wall_tint", Color(float(wta[0]), float(wta[1]), float(wta[2])))
					part["wall_tint"] = [float(wta[0]), float(wta[1]), float(wta[2])]
			shader_swap_ms = float(Time.get_ticks_usec() - t0_us) / 1000.0
			if bool(surface_swap.get("ok", false)):
				var layer_idx: int = int(surface_swap.get("layer_index", -1))
				part["layer_index"] = layer_idx
				part["uniform"] = str(surface_swap.get("uniform", ""))
				surface_swapped.emit(room_id, part_kind, new_asset_id, layer_idx)

	var coupled: Dictionary = {}
	var opening_id: String = str(part.get("opening_id", ""))
	if not opening_id.is_empty() and room_stream != null and room_stream.has_method("sync_opening_coupling"):
		var open_ratio: float = float(part.get("open_ratio", 0.0))
		coupled = room_stream.call("sync_opening_coupling", room_id, opening_id, open_ratio, new_infill)

	part_swapped.emit(room_id, target_part_id, new_asset_id)
	return {
		"ok": true,
		"target_part_id": target_part_id,
		"part_kind": part_kind,
		"previous_asset_id": prev_asset_id,
		"new_asset_id": new_asset_id,
		"preserved_atomic_port_id": str(part["atomic_port_id"]),
		"preserved_opening_id": opening_id,
		"opening_coupling": coupled,
		"surface_swap": surface_swap,
		"shader_swap_elapsed_ms": shader_swap_ms,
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
