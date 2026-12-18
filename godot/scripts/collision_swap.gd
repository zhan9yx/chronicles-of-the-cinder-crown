class_name CollisionSwapManager
extends RefCounted

## Atomic 6-subsystem terrain/collision swap manager (Wave 211B).
## Coordinates synchronized swaps across:
##   1. mesh
##   2. jolt_collider
##   3. nav_region
##   4. acoustic_occluder
##   5. fluid_sdf
##   6. room_revision
## Enforces zero invisible collision walls, zero air-step tunneling,
## out-of-order completion rejection, trapped-body pinch protection,
## cross-domain cancellation, and 0 RID leaks.

const SUBSYSTEMS: Array[String] = [
	"mesh",
	"jolt_collider",
	"nav_region",
	"acoustic_occluder",
	"fluid_sdf",
	"room_revision",
]

const STATE_STAGED: String = "staged"
const STATE_READY: String = "ready"
const STATE_COMMITTED: String = "committed"
const STATE_CANCELLED: String = "cancelled"
const STATE_ROLLED_BACK: String = "rolled_back"
const STATE_REJECTED_STALE: String = "rejected_stale"

var _edits_node: Node = null
var _next_local_token_id: int = 1
var _staged_tokens: Dictionary = {}
var _active_fields: Dictionary = {}
var _owned_physics_rids: Dictionary = {}
var _allocated_rids_total: int = 0
var _freed_rids_total: int = 0


func attach_edits_node(edits_node: Node) -> void:
	_edits_node = edits_node


func detach_edits_node() -> void:
	_edits_node = null


static func make_scope_id(scope: Dictionary) -> String:
	var world: String = str(scope.get("world", "")).strip_edges()
	var domain: int = int(scope.get("domain", 0))
	var floor_idx: int = int(scope.get("floor", 0))
	var region: String = str(scope.get("region", "")).strip_edges()
	var epoch: int = int(scope.get("epoch", 0))
	return "%s:%d:%d:%s:%d" % [world, domain, floor_idx, region, epoch]


func stage_patch(edit_set: Dictionary) -> Dictionary:
	var scope: Dictionary = edit_set.get("scope", {}) as Dictionary
	var world: String = str(scope.get("world", "")).strip_edges()
	var base_rev: int = int(edit_set.get("base_rev", 0))
	var rev: int = int(edit_set.get("rev", 0))
	var water_rev: int = int(edit_set.get("water_revision", 0))
	var scope_id: String = make_scope_id(scope)

	if world.is_empty():
		return _make_rejected_token(scope_id, base_rev, rev, water_rev, "invalid_schema", "empty_world_scope")
	if rev <= base_rev:
		return _make_rejected_token(scope_id, base_rev, rev, water_rev, "stale_revision", "non_monotonic_rev")

	var active_rev: int = get_active_revision(scope_id)
	if base_rev < active_rev or rev <= active_rev:
		return _make_rejected_token(scope_id, base_rev, rev, water_rev, "stale_revision", "behind_active_rev")

	var token_id: int = 0
	var rust_token_id: int = 0
	if _edits_node != null and is_instance_valid(_edits_node):
		var frozen_payload: Dictionary = {
			"scope": {
				"world": world,
				"domain": int(scope.get("domain", 0)),
				"floor": int(scope.get("floor", 0)),
				"region": str(scope.get("region", "")),
				"epoch": int(scope.get("epoch", 0)),
			},
			"base_rev": base_rev,
			"rev": rev,
			"bricks": edit_set.get("bricks", []),
			"collider_changes": edit_set.get("collider_changes", []),
			"portal_changes": edit_set.get("portal_changes", []),
			"water_revision": water_rev,
		}
		var res_str: String = str(_edits_node.call("stage_edit_set_json", JSON.stringify(frozen_payload)))
		var parsed: Variant = JSON.parse_string(res_str)
		if not (parsed is Dictionary):
			return _make_rejected_token(scope_id, base_rev, rev, water_rev, "gdext_error", "invalid_json")
		var res_dict: Dictionary = parsed as Dictionary
		if not bool(res_dict.get("ok", false)):
			return _make_rejected_token(
				scope_id,
				base_rev,
				rev,
				water_rev,
				str(res_dict.get("code", "rejected")),
				str(res_dict.get("reason", "gdext_rejected"))
			)
		rust_token_id = int(res_dict.get("token_id", 0))
		token_id = rust_token_id
	else:
		token_id = _next_local_token_id
		_next_local_token_id += 1

	var bricks: Array = edit_set.get("bricks", []) as Array
	var collider_changes: Array = edit_set.get("collider_changes", []) as Array
	var portal_changes: Array = edit_set.get("portal_changes", []) as Array
	var cell_updates: Array = _normalize_cell_updates(edit_set)
	var simulate_render_failure: bool = bool(edit_set.get("simulate_render_failure", false))
	var defer_ready: bool = bool(edit_set.get("defer_ready", false))

	var staged_subsystems: Dictionary = _prepare_subsystems(
		scope_id,
		rev,
		water_rev,
		cell_updates,
		collider_changes,
		portal_changes,
		simulate_render_failure
	)

	var token_state: String = STATE_STAGED if defer_ready else STATE_READY
	var record: Dictionary = {
		"ok": true,
		"token_id": token_id,
		"rust_token_id": rust_token_id,
		"scope_id": scope_id,
		"base_rev": base_rev,
		"rev": rev,
		"water_revision": water_rev,
		"brick_count": bricks.size(),
		"cell_updates": cell_updates,
		"portal_changes": portal_changes,
		"subsystems": staged_subsystems,
		"render_failed": simulate_render_failure,
		"ready": not defer_ready,
		"state": token_state,
	}
	_staged_tokens[token_id] = record

	return {
		"ok": true,
		"token_id": token_id,
		"scope_id": scope_id,
		"base_rev": base_rev,
		"rev": rev,
		"water_revision": water_rev,
		"brick_count": bricks.size(),
		"state": token_state,
		"render_failed": simulate_render_failure,
		"subsystems": SUBSYSTEMS.duplicate(),
	}


func complete_async_build(token_id: int, render_failed: bool = false) -> Dictionary:
	if not _staged_tokens.has(token_id):
		return {"ok": false, "code": "not_found", "token_id": token_id}
	var record: Dictionary = _staged_tokens[token_id] as Dictionary
	var st: String = str(record.get("state", ""))
	if st == STATE_CANCELLED or st == STATE_COMMITTED or st == STATE_ROLLED_BACK or st == STATE_REJECTED_STALE:
		return {"ok": false, "code": st, "token_id": token_id}
	record["ready"] = true
	record["state"] = STATE_READY
	if render_failed:
		record["render_failed"] = true
		var subs: Dictionary = record["subsystems"] as Dictionary
		var mesh_sub: Dictionary = subs["mesh"] as Dictionary
		mesh_sub["built"] = false
		mesh_sub["mesh_resource"] = null
	return {
		"ok": true,
		"token_id": token_id,
		"scope_id": str(record.get("scope_id", "")),
		"rev": int(record.get("rev", 0)),
		"render_failed": bool(record.get("render_failed", false)),
		"state": STATE_READY,
	}


func commit_ready_at_physics_safe_point(active_bodies: Array = []) -> Dictionary:
	var committed_tokens: Array = []
	var rejected_stale_tokens: Array = []
	var rolled_back_tokens: Array = []
	var cancelled_tokens: Array = []
	var depenetrated_bodies: Array = []
	var deferred_cells: Array = []

	var ready_ids: Array[int] = []
	for key: Variant in _staged_tokens.keys():
		var tid: int = int(key)
		var rec: Dictionary = _staged_tokens[tid] as Dictionary
		if bool(rec.get("ready", false)) and str(rec.get("state", "")) == STATE_READY:
			ready_ids.append(tid)
	ready_ids.sort()

	for tid: int in ready_ids:
		if not _staged_tokens.has(tid):
			continue
		var rec: Dictionary = _staged_tokens[tid] as Dictionary
		var scope_id: String = str(rec.get("scope_id", ""))
		var rev: int = int(rec.get("rev", 0))
		var water_rev: int = int(rec.get("water_revision", 0))
		var rust_tid: int = int(rec.get("rust_token_id", 0))

		if str(rec.get("state", "")) == STATE_CANCELLED:
			_free_staged_subsystems(rec["subsystems"] as Dictionary)
			_staged_tokens.erase(tid)
			cancelled_tokens.append(tid)
			continue

		var active_rev: int = get_active_revision(scope_id)
		if rev <= active_rev:
			# Out-of-order completion guard: reject stale revision without overwriting newer state.
			_free_staged_subsystems(rec["subsystems"] as Dictionary)
			if _edits_node != null and is_instance_valid(_edits_node) and rust_tid > 0:
				_edits_node.call("commit_token", rust_tid)
			rec["state"] = STATE_REJECTED_STALE
			_staged_tokens.erase(tid)
			rejected_stale_tokens.append({
				"token_id": tid,
				"scope_id": scope_id,
				"rev": rev,
				"active_rev": active_rev,
			})
			continue

		var subs: Dictionary = rec["subsystems"] as Dictionary
		var mesh_sub: Dictionary = subs.get("mesh", {}) as Dictionary
		var collider_sub: Dictionary = subs.get("jolt_collider", {}) as Dictionary
		var render_failed: bool = bool(rec.get("render_failed", false)) or not bool(mesh_sub.get("built", false))
		var collider_failed: bool = not bool(collider_sub.get("built", false))

		# Zero invisible collision walls & zero air-step tunneling:
		# NEVER swap collider without mesh or mesh without collider.
		if render_failed or collider_failed:
			_free_staged_subsystems(subs)
			if _edits_node != null and is_instance_valid(_edits_node) and rust_tid > 0:
				_edits_node.call("cancel_token", rust_tid)
			rec["state"] = STATE_ROLLED_BACK
			_staged_tokens.erase(tid)
			rolled_back_tokens.append({
				"token_id": tid,
				"scope_id": scope_id,
				"rev": rev,
				"reason": "render_failed" if render_failed else "collider_failed",
			})
			continue

		# Build candidate merged cell map from active field + patch cell_updates
		var active_field: Dictionary = _ensure_active_field(scope_id)
		var next_cells: Dictionary = (active_field["cells"] as Dictionary).duplicate(true)
		var cell_updates: Array = rec.get("cell_updates", []) as Array

		# Pinch / trapped-body protection before solidifying newly solid cells
		var newly_solid_coords: Array[Vector3i] = []
		for upd_v: Variant in cell_updates:
			var upd: Dictionary = upd_v as Dictionary
			var coord: Vector3i = upd["coord"] as Vector3i
			var want_solid: bool = bool(upd.get("solid", true))
			var was_solid: bool = _is_cell_solid(next_cells, coord)
			if want_solid and not was_solid:
				newly_solid_coords.append(coord)

		var deferred_set: Dictionary = {}
		for coord: Vector3i in newly_solid_coords:
			var cell_aabb: AABB = AABB(Vector3(coord.x, coord.y, coord.z), Vector3.ONE)
			for body_v: Variant in active_bodies:
				var body_aabb: AABB = _extract_body_aabb(body_v)
				if not cell_aabb.intersects(body_aabb):
					continue
				var resolved: Dictionary = _resolve_pinch_for_body(body_v, coord, next_cells)
				if bool(resolved.get("depenetrated", false)):
					depenetrated_bodies.append(resolved)
				else:
					deferred_set[coord] = true
					deferred_cells.append({
						"scope_id": scope_id,
						"coord": coord,
						"reason": "trapped_body_pinch_protection",
					})

		# Apply cell updates (skipping deferred cells in BOTH mesh & collider)
		for upd_v: Variant in cell_updates:
			var upd: Dictionary = upd_v as Dictionary
			var coord: Vector3i = upd["coord"] as Vector3i
			if deferred_set.has(coord):
				continue
			var want_solid: bool = bool(upd.get("solid", true))
			if want_solid:
				next_cells[coord] = {
					"solid": true,
					"material": str(upd.get("material", "stone")),
				}
			else:
				next_cells.erase(coord)

		# Commit on Rust edits_node first (authoritative monotonic gate)
		if _edits_node != null and is_instance_valid(_edits_node) and rust_tid > 0:
			var commit_str: String = str(_edits_node.call("commit_token", rust_tid))
			var commit_parsed: Variant = JSON.parse_string(commit_str)
			if not (commit_parsed is Dictionary) or not bool((commit_parsed as Dictionary).get("ok", false)):
				_free_staged_subsystems(subs)
				rec["state"] = STATE_REJECTED_STALE
				_staged_tokens.erase(tid)
				rejected_stale_tokens.append({
					"token_id": tid,
					"scope_id": scope_id,
					"rev": rev,
					"active_rev": get_active_revision(scope_id),
				})
				continue

		# Synchronize mesh & collider cell maps identically (guarantee zero mismatch)
		mesh_sub["cells"] = next_cells.duplicate(true)
		collider_sub["cells"] = next_cells.duplicate(true)

		# Apply portal updates to acoustic_occluder and nav_region
		var next_portals: Dictionary = (active_field["portals"] as Dictionary).duplicate(true)
		var portal_changes: Array = rec.get("portal_changes", []) as Array
		for p_v: Variant in portal_changes:
			if p_v is Dictionary:
				var p: Dictionary = p_v as Dictionary
				var pid: String = str(p.get("portal_id", ""))
				if not pid.is_empty():
					next_portals[pid] = {
						"open_state": bool(p.get("open_state", false)),
						"room_a": str(p.get("room_a", "")),
						"room_b": str(p.get("room_b", "")),
					}
		var nav_sub: Dictionary = subs["nav_region"] as Dictionary
		var acoustic_sub: Dictionary = subs["acoustic_occluder"] as Dictionary
		var fluid_sub: Dictionary = subs["fluid_sdf"] as Dictionary
		var room_sub: Dictionary = subs["room_revision"] as Dictionary
		nav_sub["portals"] = next_portals.duplicate(true)
		acoustic_sub["portals"] = next_portals.duplicate(true)
		fluid_sub["solid_count"] = next_cells.size()
		fluid_sub["water_revision"] = water_rev
		room_sub["rev"] = rev
		room_sub["water_revision"] = water_rev

		# Free previous active field's physics RIDs cleanly before swapping in new ones
		var prev_subs: Dictionary = active_field.get("subsystems", {}) as Dictionary
		if not prev_subs.is_empty():
			_free_staged_subsystems(prev_subs)

		# Atomic swap of all 6 subsystems together
		active_field["rev"] = rev
		active_field["water_revision"] = water_rev
		active_field["cells"] = next_cells
		active_field["portals"] = next_portals
		active_field["subsystems"] = subs
		_active_fields[scope_id] = active_field

		rec["state"] = STATE_COMMITTED
		_staged_tokens.erase(tid)
		committed_tokens.append({
			"token_id": tid,
			"scope_id": scope_id,
			"rev": rev,
			"water_revision": water_rev,
			"solid_cell_count": next_cells.size(),
		})

	return {
		"ok": true,
		"committed_tokens": committed_tokens,
		"rejected_stale_tokens": rejected_stale_tokens,
		"rolled_back_tokens": rolled_back_tokens,
		"cancelled_tokens": cancelled_tokens,
		"depenetrated_bodies": depenetrated_bodies,
		"deferred_cells": deferred_cells,
	}


func cancel_scope(scope_id: String) -> Dictionary:
	var cancelled_ids: Array[int] = []
	var freed_before: int = _freed_rids_total

	for key: Variant in _staged_tokens.keys():
		var tid: int = int(key)
		var rec: Dictionary = _staged_tokens[tid] as Dictionary
		if str(rec.get("scope_id", "")) == scope_id:
			_free_staged_subsystems(rec["subsystems"] as Dictionary)
			rec["state"] = STATE_CANCELLED
			cancelled_ids.append(tid)

	for tid: int in cancelled_ids:
		_staged_tokens.erase(tid)

	if _edits_node != null and is_instance_valid(_edits_node):
		_edits_node.call("cancel_scope", scope_id)

	return {
		"ok": true,
		"scope_id": scope_id,
		"cancelled_count": cancelled_ids.size(),
		"cancelled_token_ids": cancelled_ids,
		"freed_rids": _freed_rids_total - freed_before,
	}


func query_surface_at(scope_id: String, coord: Vector3i) -> Dictionary:
	if not _active_fields.has(scope_id):
		return {
			"mesh_solid": false,
			"collider_solid": false,
			"continuous": true,
			"material": "",
			"rev": 0,
			"water_revision": 0,
		}
	var field: Dictionary = _active_fields[scope_id] as Dictionary
	var subs: Dictionary = field.get("subsystems", {}) as Dictionary
	var mesh_cells: Dictionary = (subs.get("mesh", {}) as Dictionary).get("cells", {}) as Dictionary
	var col_cells: Dictionary = (subs.get("jolt_collider", {}) as Dictionary).get("cells", {}) as Dictionary
	var mesh_solid: bool = _is_cell_solid(mesh_cells, coord)
	var col_solid: bool = _is_cell_solid(col_cells, coord)
	var mat: String = ""
	if mesh_solid and mesh_cells.has(coord):
		mat = str((mesh_cells[coord] as Dictionary).get("material", "stone"))
	return {
		"mesh_solid": mesh_solid,
		"collider_solid": col_solid,
		"continuous": mesh_solid == col_solid,
		"material": mat,
		"rev": int(field.get("rev", 0)),
		"water_revision": int(field.get("water_revision", 0)),
	}


func get_active_revision(scope_id: String) -> int:
	if not _active_fields.has(scope_id):
		return 0
	return int((_active_fields[scope_id] as Dictionary).get("rev", 0))


func get_active_snapshot(scope_id: String) -> Dictionary:
	if not _active_fields.has(scope_id):
		return {
			"scope_id": scope_id,
			"rev": 0,
			"water_revision": 0,
			"mesh_rev": 0,
			"collider_rev": 0,
			"nav_rev": 0,
			"acoustic_rev": 0,
			"fluid_sdf_rev": 0,
			"room_rev": 0,
			"solid_cell_count": 0,
			"portals": {},
		}
	var field: Dictionary = _active_fields[scope_id] as Dictionary
	var subs: Dictionary = field.get("subsystems", {}) as Dictionary
	return {
		"scope_id": scope_id,
		"rev": int(field.get("rev", 0)),
		"water_revision": int(field.get("water_revision", 0)),
		"mesh_rev": int((subs.get("mesh", {}) as Dictionary).get("rev", 0)),
		"collider_rev": int((subs.get("jolt_collider", {}) as Dictionary).get("rev", 0)),
		"nav_rev": int((subs.get("nav_region", {}) as Dictionary).get("rev", 0)),
		"acoustic_rev": int((subs.get("acoustic_occluder", {}) as Dictionary).get("rev", 0)),
		"fluid_sdf_rev": int((subs.get("fluid_sdf", {}) as Dictionary).get("rev", 0)),
		"room_rev": int((subs.get("room_revision", {}) as Dictionary).get("rev", 0)),
		"solid_cell_count": (field.get("cells", {}) as Dictionary).size(),
		"portals": (field.get("portals", {}) as Dictionary).duplicate(true),
	}


func get_pending_count() -> int:
	return _staged_tokens.size()


func get_tracked_rid_count() -> int:
	return _owned_physics_rids.size()


func get_stats() -> Dictionary:
	return {
		"pending_tokens": _staged_tokens.size(),
		"active_scopes": _active_fields.size(),
		"tracked_rids": _owned_physics_rids.size(),
		"allocated_rids_total": _allocated_rids_total,
		"freed_rids_total": _freed_rids_total,
	}


func shutdown() -> Dictionary:
	for key: Variant in _staged_tokens.keys():
		var rec: Dictionary = _staged_tokens[key] as Dictionary
		_free_staged_subsystems(rec["subsystems"] as Dictionary)
	_staged_tokens.clear()

	for scope_key: Variant in _active_fields.keys():
		var field: Dictionary = _active_fields[scope_key] as Dictionary
		var subs: Dictionary = field.get("subsystems", {}) as Dictionary
		if not subs.is_empty():
			_free_staged_subsystems(subs)
	_active_fields.clear()

	# Safety sweep for any remaining tracked PhysicsServer3D RIDs
	var stray_ids: Array = _owned_physics_rids.keys()
	for rid_id: Variant in stray_ids:
		var rid: RID = _owned_physics_rids[rid_id] as RID
		_free_physics_rid(rid)
	_owned_physics_rids.clear()

	return get_stats()


func _ensure_active_field(scope_id: String) -> Dictionary:
	if _active_fields.has(scope_id):
		return _active_fields[scope_id] as Dictionary
	var created: Dictionary = {
		"rev": 0,
		"water_revision": 0,
		"cells": {},
		"portals": {},
		"subsystems": {},
	}
	_active_fields[scope_id] = created
	return created


func _prepare_subsystems(
	scope_id: String,
	rev: int,
	water_rev: int,
	cell_updates: Array,
	collider_changes: Array,
	portal_changes: Array,
	simulate_render_failure: bool
) -> Dictionary:
	var mesh_res: ArrayMesh = null
	var mesh_built: bool = false
	if not simulate_render_failure:
		mesh_res = ArrayMesh.new()
		mesh_built = true

	var shape_rids: Array[RID] = []
	var shape_count: int = maxi(1, collider_changes.size())
	for _i: int in range(shape_count):
		var shape_rid: RID = _alloc_physics_box_shape_rid()
		if shape_rid.is_valid():
			shape_rids.append(shape_rid)

	return {
		"mesh": {
			"rev": rev,
			"built": mesh_built,
			"mesh_resource": mesh_res,
			"cells": {},
		},
		"jolt_collider": {
			"rev": rev,
			"built": true,
			"shape_rids": shape_rids,
			"collider_change_count": collider_changes.size(),
			"cells": {},
		},
		"nav_region": {
			"rev": rev,
			"built": true,
			"scope_id": scope_id,
			"portals": {},
		},
		"acoustic_occluder": {
			"rev": rev,
			"built": true,
			"portal_change_count": portal_changes.size(),
			"portals": {},
		},
		"fluid_sdf": {
			"rev": rev,
			"water_revision": water_rev,
			"built": true,
			"update_count": cell_updates.size(),
		},
		"room_revision": {
			"rev": rev,
			"water_revision": water_rev,
			"built": true,
		},
	}


func _alloc_physics_box_shape_rid() -> RID:
	var rid: RID = PhysicsServer3D.box_shape_create()
	if rid.is_valid():
		PhysicsServer3D.shape_set_data(rid, Vector3(0.5, 0.5, 0.5))
		_owned_physics_rids[rid.get_id()] = rid
		_allocated_rids_total += 1
	return rid


func _free_physics_rid(rid: RID) -> void:
	if not rid.is_valid():
		return
	var rid_id: int = rid.get_id()
	if _owned_physics_rids.has(rid_id):
		_owned_physics_rids.erase(rid_id)
		PhysicsServer3D.free_rid(rid)
		_freed_rids_total += 1


func _free_staged_subsystems(subs: Dictionary) -> void:
	if subs.has("jolt_collider"):
		var col_sub: Dictionary = subs["jolt_collider"] as Dictionary
		var rids: Array = col_sub.get("shape_rids", []) as Array
		for r_v: Variant in rids:
			if r_v is RID:
				_free_physics_rid(r_v as RID)
		col_sub["shape_rids"] = []
	if subs.has("mesh"):
		var mesh_sub: Dictionary = subs["mesh"] as Dictionary
		mesh_sub["mesh_resource"] = null


func _normalize_cell_updates(edit_set: Dictionary) -> Array:
	var out: Array = []
	var raw_updates: Variant = edit_set.get("cell_updates", [])
	if raw_updates is Array:
		for item: Variant in (raw_updates as Array):
			if not (item is Dictionary):
				continue
			var d: Dictionary = item as Dictionary
			var coord: Vector3i = _parse_coord(d.get("coord", Vector3i.ZERO))
			out.append({
				"coord": coord,
				"solid": bool(d.get("solid", true)),
				"material": str(d.get("material", "stone")),
			})
	return out


func _parse_coord(raw: Variant) -> Vector3i:
	if raw is Vector3i:
		return raw as Vector3i
	if raw is Vector3:
		var v: Vector3 = raw as Vector3
		return Vector3i(int(floor(v.x)), int(floor(v.y)), int(floor(v.z)))
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3i(int(arr[0]), int(arr[1]), int(arr[2]))
	return Vector3i.ZERO


func _is_cell_solid(cells: Dictionary, coord: Vector3i) -> bool:
	if not cells.has(coord):
		return false
	return bool((cells[coord] as Dictionary).get("solid", false))


func _extract_body_aabb(body_v: Variant) -> AABB:
	if body_v is Dictionary:
		var d: Dictionary = body_v as Dictionary
		if d.has("aabb") and d["aabb"] is AABB:
			return d["aabb"] as AABB
		var pos: Vector3 = d.get("position", Vector3.ZERO) as Vector3
		var half: Vector3 = d.get("half_extents", Vector3(0.3, 0.9, 0.3)) as Vector3
		return AABB(pos - half, half * 2.0)
	if body_v is Node3D:
		var n: Node3D = body_v as Node3D
		var half: Vector3 = Vector3(0.3, 0.9, 0.3)
		return AABB(n.global_position - half, half * 2.0)
	return AABB()


func _resolve_pinch_for_body(body_v: Variant, coord: Vector3i, current_cells: Dictionary) -> Dictionary:
	var can_depenetrate: bool = true
	var body_id: String = "body"
	if body_v is Dictionary:
		var d: Dictionary = body_v as Dictionary
		can_depenetrate = bool(d.get("can_depenetrate", true))
		body_id = str(d.get("id", "body"))
	elif body_v is Node3D:
		body_id = (body_v as Node3D).name

	if not can_depenetrate:
		return {"body_id": body_id, "depenetrated": false}

	# Prefer upward depenetration first, then cardinal horizontal escape cells
	var candidates: Array[Vector3i] = [
		coord + Vector3i(0, 1, 0),
		coord + Vector3i(1, 0, 0),
		coord + Vector3i(-1, 0, 0),
		coord + Vector3i(0, 0, 1),
		coord + Vector3i(0, 0, -1),
	]
	for escape_cell: Vector3i in candidates:
		if not _is_cell_solid(current_cells, escape_cell):
			var delta: Vector3 = Vector3(escape_cell - coord)
			if body_v is Dictionary:
				var d: Dictionary = body_v as Dictionary
				var old_pos: Vector3 = d.get("position", Vector3(coord.x + 0.5, coord.y + 0.5, coord.z + 0.5)) as Vector3
				var new_pos: Vector3 = old_pos + delta
				d["position"] = new_pos
				if d.has("aabb") and d["aabb"] is AABB:
					var old_aabb: AABB = d["aabb"] as AABB
					d["aabb"] = AABB(old_aabb.position + delta, old_aabb.size)
			elif body_v is Node3D:
				(body_v as Node3D).global_position += delta
			return {
				"body_id": body_id,
				"depenetrated": true,
				"escape_cell": escape_cell,
				"offset": delta,
			}

	return {"body_id": body_id, "depenetrated": false}


func _make_rejected_token(
	scope_id: String,
	base_rev: int,
	rev: int,
	water_rev: int,
	code: String,
	reason: String
) -> Dictionary:
	return {
		"ok": false,
		"code": code,
		"reason": reason,
		"token_id": 0,
		"scope_id": scope_id,
		"base_rev": base_rev,
		"rev": rev,
		"water_revision": water_rev,
		"brick_count": 0,
		"state": "rejected",
	}
