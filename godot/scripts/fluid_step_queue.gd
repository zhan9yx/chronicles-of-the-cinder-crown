class_name FluidStepQueue
extends RefCounted

## Ring-buffer async readback queue for M2 MPM GPU steps.
## Enforces explicit slot states (free -> submitted -> ready -> consumed, plus
## cancelled / invalidated), monotonic fence IDs, at-most-once consumption in
## order, stale-epoch isolation, congestion CPU-reference fallback with
## same-ticket GPU invalidation, and zero-RID-leak shutdown.

const STATE_FREE: String = "free"
const STATE_SUBMITTED: String = "submitted"
const STATE_READY: String = "ready"
const STATE_CONSUMED: String = "consumed"
const STATE_CANCELLED: String = "cancelled"
const STATE_INVALIDATED: String = "invalidated"

const DEFAULT_SLOT_COUNT: int = 3

var _slot_count: int = DEFAULT_SLOT_COUNT
var _slots: Array[Dictionary] = []
var _write_cursor: int = 0
var _next_fence_id: int = 1
var _active_epoch: int = 0
var _body_generation: int = 0
var _is_shutting_down: bool = false

var _rd_generation: int = 0
var _readback_byte_size: int = 0

var _invalidated_tickets: Dictionary = {}
var _consumed_fences: Dictionary = {}
var _consumed_tickets: Dictionary = {}
var _fallback_results: Array[Dictionary] = []
var _cpu_fallback_handler: Callable = Callable()

var _submitted_total: int = 0
var _consumed_total: int = 0
var _fallback_total: int = 0
var _invalidated_total: int = 0
var _stale_epoch_discarded_total: int = 0
var _forced_full_sync_count: int = 0


func _init(slot_count: int = DEFAULT_SLOT_COUNT, initial_epoch: int = 0) -> void:
	_slot_count = maxi(slot_count, 2)
	_active_epoch = maxi(initial_epoch, 0)
	_init_slots()


func _init_slots() -> void:
	_slots.clear()
	for i: int in range(_slot_count):
		_slots.append(_make_free_slot(i, RID()))
	_write_cursor = 0


func _make_free_slot(slot_id: int, rb_rid: RID) -> Dictionary:
	return {
		"slot_id": slot_id,
		"fence_id": -1,
		"ticket_id": "",
		"epoch": _active_epoch,
		"tick": 0,
		"seq": 0,
		"substep_count": 0,
		"body_generation": _body_generation,
		"state": STATE_FREE,
		"readback_bytes": PackedByteArray(),
		"fallback_used": false,
		"readback_buffer_rid": rb_rid,
		"ready_frame": -1,
	}


func set_cpu_fallback_handler(handler: Callable) -> void:
	_cpu_fallback_handler = handler


func allocate_rd_buffers(rd: RenderingDevice, lifetime: RdLifetime, byte_size: int) -> bool:
	if rd == null or lifetime == null or byte_size <= 0:
		return false
	if _rd_generation > 0:
		lifetime.retire(rd, _rd_generation)
		_rd_generation = 0

	_rd_generation = lifetime.acquire_epoch()
	_readback_byte_size = byte_size
	var zero_buf := PackedByteArray()
	zero_buf.resize(byte_size)

	for i: int in range(_slots.size()):
		var rb_rid: RID = rd.storage_buffer_create(byte_size, zero_buf)
		if not rb_rid.is_valid():
			lifetime.retire(rd, _rd_generation)
			_rd_generation = 0
			for j: int in range(_slots.size()):
				_slots[j]["readback_buffer_rid"] = RID()
			return false
		lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, rb_rid, _rd_generation)
		_slots[i]["readback_buffer_rid"] = rb_rid
	return true


func get_slot_buffer_rid(slot_id: int) -> RID:
	if slot_id < 0 or slot_id >= _slots.size():
		return RID()
	return _slots[slot_id].get("readback_buffer_rid", RID()) as RID


func get_slot_by_fence(fence_id: int) -> Dictionary:
	for s: Dictionary in _slots:
		if int(s.get("fence_id", -1)) == fence_id:
			return s.duplicate(true)
	return {}


func get_slot_snapshot(slot_id: int) -> Dictionary:
	if slot_id < 0 or slot_id >= _slots.size():
		return {}
	return _slots[slot_id].duplicate(true)


func get_active_epoch() -> int:
	return _active_epoch


func get_body_generation() -> int:
	return _body_generation


func advance_epoch(new_epoch: int) -> int:
	var target: int = maxi(new_epoch, _active_epoch + 1)
	_active_epoch = target
	var invalidated_count: int = 0
	for i: int in range(_slots.size()):
		var st: String = str(_slots[i].get("state", STATE_FREE))
		var slot_epoch: int = int(_slots[i].get("epoch", 0))
		if (st == STATE_SUBMITTED or st == STATE_READY) and slot_epoch < _active_epoch:
			var t_id: String = str(_slots[i].get("ticket_id", ""))
			if not t_id.is_empty():
				_invalidated_tickets[t_id] = true
			_slots[i]["state"] = STATE_INVALIDATED
			_slots[i]["readback_bytes"] = PackedByteArray()
			invalidated_count += 1
			_invalidated_total += 1
			_stale_epoch_discarded_total += 1
	return invalidated_count


func advance_body_generation(next_gen: int = -1) -> int:
	_body_generation = next_gen if next_gen > _body_generation else (_body_generation + 1)
	return _body_generation


func is_ticket_invalidated(ticket_id: String) -> bool:
	return _invalidated_tickets.has(ticket_id)


func invalidate_ticket(ticket_id: String) -> int:
	if ticket_id.is_empty():
		return 0
	_invalidated_tickets[ticket_id] = true
	var count: int = 0
	for i: int in range(_slots.size()):
		var st: String = str(_slots[i].get("state", STATE_FREE))
		if str(_slots[i].get("ticket_id", "")) == ticket_id and (st == STATE_SUBMITTED or st == STATE_READY):
			_slots[i]["state"] = STATE_INVALIDATED
			_slots[i]["readback_bytes"] = PackedByteArray()
			count += 1
			_invalidated_total += 1
	return count


func record_step(ticket: Dictionary, tiles: Array, bodies: Array) -> int:
	if _is_shutting_down:
		return -1

	var ticket_id: String = str(ticket.get("ticket_id", ""))
	if ticket_id.is_empty():
		ticket_id = "t_%d_%d_%d" % [
			int(ticket.get("epoch", _active_epoch)),
			int(ticket.get("tick", 0)),
			int(ticket.get("seq", _next_fence_id)),
		]

	var epoch: int = int(ticket.get("epoch", _active_epoch))
	if epoch < _active_epoch:
		_stale_epoch_discarded_total += 1
		_invalidated_tickets[ticket_id] = true
		return -1
	if epoch > _active_epoch:
		advance_epoch(epoch)

	# Recycle any previously consumed/invalidated/cancelled slots before checking congestion
	recycle_retired_slots()

	var free_idx: int = _find_free_slot_index()
	if free_idx < 0:
		# Queue congested: trigger CPU reference fallback and invalidate any late GPU
		# readback for this ticket_id so double-counting is impossible.
		invalidate_ticket(ticket_id)
		_fallback_total += 1
		var fallback_entry: Dictionary = _run_cpu_reference_fallback(ticket, ticket_id, tiles, bodies)
		_fallback_results.append(fallback_entry)
		return -1

	var fence_id: int = _next_fence_id
	_next_fence_id += 1
	_submitted_total += 1

	var rb_rid: RID = _slots[free_idx].get("readback_buffer_rid", RID()) as RID
	_slots[free_idx] = {
		"slot_id": free_idx,
		"fence_id": fence_id,
		"ticket_id": ticket_id,
		"epoch": epoch,
		"tick": int(ticket.get("tick", 0)),
		"seq": int(ticket.get("seq", fence_id)),
		"substep_count": maxi(int(ticket.get("substep_count", 1)), 1),
		"body_generation": int(ticket.get("body_generation", _body_generation)),
		"state": STATE_SUBMITTED,
		"readback_bytes": PackedByteArray(),
		"fallback_used": false,
		"readback_buffer_rid": rb_rid,
		"ready_frame": -1,
	}
	_write_cursor = (free_idx + 1) % _slot_count
	return fence_id


func mark_slot_ready(fence_id: int, readback_bytes: PackedByteArray, ready_frame: int = -1) -> bool:
	if _is_shutting_down:
		return false
	for i: int in range(_slots.size()):
		if int(_slots[i].get("fence_id", -1)) != fence_id:
			continue
		var st: String = str(_slots[i].get("state", STATE_FREE))
		if st != STATE_SUBMITTED:
			return false
		var ticket_id: String = str(_slots[i].get("ticket_id", ""))
		var slot_epoch: int = int(_slots[i].get("epoch", 0))
		if slot_epoch != _active_epoch:
			_slots[i]["state"] = STATE_INVALIDATED
			_slots[i]["readback_bytes"] = PackedByteArray()
			_invalidated_total += 1
			_stale_epoch_discarded_total += 1
			return false
		if _invalidated_tickets.has(ticket_id) or _consumed_tickets.has(ticket_id):
			_slots[i]["state"] = STATE_INVALIDATED
			_slots[i]["readback_bytes"] = PackedByteArray()
			_invalidated_total += 1
			return false

		_slots[i]["readback_bytes"] = readback_bytes.duplicate()
		_slots[i]["ready_frame"] = ready_frame
		_slots[i]["state"] = STATE_READY
		return true
	return false


func consume_slot(fence_id: int) -> Dictionary:
	if _is_shutting_down:
		return {}
	if _consumed_fences.has(fence_id):
		return {}
	for i: int in range(_slots.size()):
		if int(_slots[i].get("fence_id", -1)) != fence_id:
			continue
		var st: String = str(_slots[i].get("state", STATE_FREE))
		if st != STATE_READY:
			return {}
		var slot_epoch: int = int(_slots[i].get("epoch", 0))
		var ticket_id: String = str(_slots[i].get("ticket_id", ""))
		if slot_epoch != _active_epoch:
			_slots[i]["state"] = STATE_INVALIDATED
			_slots[i]["readback_bytes"] = PackedByteArray()
			_invalidated_total += 1
			_stale_epoch_discarded_total += 1
			return {}
		if _invalidated_tickets.has(ticket_id) or _consumed_tickets.has(ticket_id):
			_slots[i]["state"] = STATE_INVALIDATED
			_slots[i]["readback_bytes"] = PackedByteArray()
			_invalidated_total += 1
			return {}

		_slots[i]["state"] = STATE_CONSUMED
		_consumed_fences[fence_id] = true
		if not ticket_id.is_empty():
			_consumed_tickets[ticket_id] = true
		_consumed_total += 1
		return _slots[i].duplicate(true)
	return {}


func poll_ready(current_frame: int = -1) -> Array[Dictionary]:
	if _is_shutting_down:
		return []

	# Collect ready candidate indices sorted by ascending fence_id (strict order).
	var ready_indices: Array[int] = []
	for i: int in range(_slots.size()):
		var st: String = str(_slots[i].get("state", STATE_FREE))
		if st != STATE_READY:
			continue
		var slot_ready_frame: int = int(_slots[i].get("ready_frame", -1))
		if current_frame >= 0 and slot_ready_frame > current_frame:
			continue
		ready_indices.append(i)

	ready_indices.sort_custom(func(a: int, b: int) -> bool:
		return int(_slots[a].get("fence_id", -1)) < int(_slots[b].get("fence_id", -1))
	)

	var consumed_batch: Array[Dictionary] = []
	for idx: int in ready_indices:
		var f_id: int = int(_slots[idx].get("fence_id", -1))
		var item: Dictionary = consume_slot(f_id)
		if not item.is_empty():
			consumed_batch.append(item)
	return consumed_batch


func recycle_retired_slots() -> int:
	var recycled: int = 0
	for i: int in range(_slots.size()):
		var st: String = str(_slots[i].get("state", STATE_FREE))
		if st == STATE_CONSUMED or st == STATE_INVALIDATED or st == STATE_CANCELLED:
			var rb_rid: RID = _slots[i].get("readback_buffer_rid", RID()) as RID
			_slots[i] = _make_free_slot(i, rb_rid)
			recycled += 1
	return recycled


func drain_fallback_results() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for item: Dictionary in _fallback_results:
		out.append(item.duplicate(true))
	_fallback_results.clear()
	return out


func shutdown_and_drain(rd: RenderingDevice, lifetime: RdLifetime) -> Dictionary:
	_is_shutting_down = true
	var cancelled_inflight: int = 0
	for i: int in range(_slots.size()):
		var st: String = str(_slots[i].get("state", STATE_FREE))
		if st == STATE_SUBMITTED or st == STATE_READY:
			cancelled_inflight += 1
			var t_id: String = str(_slots[i].get("ticket_id", ""))
			if not t_id.is_empty():
				_invalidated_tickets[t_id] = true
		_slots[i]["state"] = STATE_CANCELLED
		_slots[i]["readback_bytes"] = PackedByteArray()
		_slots[i]["readback_buffer_rid"] = RID()

	var retire_report: Dictionary = {}
	if lifetime != null and _rd_generation > 0:
		retire_report = lifetime.retire(rd, _rd_generation)
		_rd_generation = 0

	return {
		"cancelled_inflight": cancelled_inflight,
		"freed_total": int(retire_report.get("freed_total", 0)),
		"rd_generation_retired": true,
	}


func get_inflight_count() -> int:
	var count: int = 0
	for s: Dictionary in _slots:
		var st: String = str(s.get("state", STATE_FREE))
		if st == STATE_SUBMITTED or st == STATE_READY:
			count += 1
	return count


func get_stats() -> Dictionary:
	var counts: Dictionary = {
		STATE_FREE: 0,
		STATE_SUBMITTED: 0,
		STATE_READY: 0,
		STATE_CONSUMED: 0,
		STATE_CANCELLED: 0,
		STATE_INVALIDATED: 0,
	}
	for s: Dictionary in _slots:
		var st: String = str(s.get("state", STATE_FREE))
		counts[st] = int(counts.get(st, 0)) + 1

	return {
		"slot_count": _slot_count,
		"active_epoch": _active_epoch,
		"body_generation": _body_generation,
		"next_fence_id": _next_fence_id,
		"state_counts": counts,
		"submitted_total": _submitted_total,
		"consumed_total": _consumed_total,
		"fallback_total": _fallback_total,
		"invalidated_total": _invalidated_total,
		"stale_epoch_discarded_total": _stale_epoch_discarded_total,
		"forced_full_sync_count": _forced_full_sync_count,
		"is_shutting_down": _is_shutting_down,
	}


func _find_free_slot_index() -> int:
	for offset: int in range(_slot_count):
		var idx: int = (_write_cursor + offset) % _slot_count
		if str(_slots[idx].get("state", STATE_FREE)) == STATE_FREE:
			return idx
	return -1


func _run_cpu_reference_fallback(
	ticket: Dictionary,
	ticket_id: String,
	tiles: Array,
	bodies: Array
) -> Dictionary:
	var fallback_bytes := PackedByteArray()
	var custom_payload: Dictionary = {}
	if _cpu_fallback_handler.is_valid():
		var res: Variant = _cpu_fallback_handler.call(ticket, tiles, bodies)
		if res is Dictionary:
			custom_payload = (res as Dictionary).duplicate(true)
			if custom_payload.has("readback_bytes") and custom_payload["readback_bytes"] is PackedByteArray:
				fallback_bytes = custom_payload["readback_bytes"] as PackedByteArray

	if fallback_bytes.is_empty():
		var hdr: Dictionary = {
			"epoch": int(ticket.get("epoch", _active_epoch)),
			"tick": int(ticket.get("tick", 0)),
			"seq": int(ticket.get("seq", 0)),
			"substep": 0,
			"count": 0,
			"flags": FluidGpuContract.FLAG_OK,
			"unit_code": FluidGpuContract.REDUCE_UNIT_CODE_SI,
		}
		var summary_record: Dictionary = {
			"body_key": 0,
			"boundary_id": 0,
			"flags": FluidGpuContract.FLAG_OK,
			"contact_m": Vector3.ZERO,
			"crossed_mass_kg": 0.0,
			"linear_impulse_ns": Vector3.ZERO,
			"substep_dt_s": float(ticket.get("substep_dt_s", 0.002)),
			"angular_impulse_nms": Vector3.ZERO,
			"energy_j": 0.0,
		}
		fallback_bytes = FluidGpuContract.pack_reduction_output(hdr, [summary_record])

	_consumed_tickets[ticket_id] = true
	return {
		"slot_id": -1,
		"fence_id": -1,
		"ticket_id": ticket_id,
		"epoch": int(ticket.get("epoch", _active_epoch)),
		"tick": int(ticket.get("tick", 0)),
		"seq": int(ticket.get("seq", 0)),
		"substep_count": maxi(int(ticket.get("substep_count", 1)), 1),
		"body_generation": int(ticket.get("body_generation", _body_generation)),
		"state": STATE_CONSUMED,
		"readback_bytes": fallback_bytes,
		"fallback_used": true,
		"custom_payload": custom_payload,
	}
