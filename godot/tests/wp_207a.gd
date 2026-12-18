extends SceneTree

## Headless verification harness for ticket 207A.
## Dynamically probes SeedFluidExchangeNode via ClassDB (no static GDExtension typing),
## verifies deterministic CPU reference stepping, frozen 48B+64B binary readback ingestion,
## duplicate (epoch, tick, seq) rejection, stale epoch rejection, and coordinator reset.

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	if not ClassDB.class_exists(&"SeedFluidExchangeNode"):
		print("FAIL 207a gdext_not_loaded")
		quit(1)
		return false

	var ok: bool = _run_all_cases()
	if ok:
		print("PASS 207a %d" % _cases_passed)
		quit(0)
	else:
		print("FAIL 207a %s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _run_all_cases() -> bool:
	var node_obj: Object = ClassDB.instantiate(&"SeedFluidExchangeNode")
	if node_obj == null or not (node_obj is Node):
		_free_object(node_obj)
		return _fail("instantiate_seed_fluid_exchange_node_failed")

	var exchange_node: Node = node_obj as Node
	root.add_child(exchange_node)

	var ok: bool = true
	var readback_bytes: PackedByteArray = PackedByteArray()

	if ok:
		var step_res: Dictionary = _case_valid_reference_step(exchange_node)
		ok = bool(step_res.get("ok", false))
		if ok:
			readback_bytes = step_res.get("bytes", PackedByteArray())
	if ok:
		ok = _case_valid_readback_ingestion(exchange_node, readback_bytes)
	if ok:
		ok = _case_duplicate_and_stale_epoch_rejection(exchange_node, readback_bytes)
	if ok:
		ok = _case_reset_coordinator(exchange_node, readback_bytes)

	if exchange_node.get_parent() != null:
		exchange_node.get_parent().remove_child(exchange_node)
	exchange_node.free()
	return ok


func _case_valid_reference_step(exchange_node: Node) -> Dictionary:
	var spec: Dictionary = {
		"epoch": 5,
		"tick": 12,
		"seq": 1,
		"substep": 0,
		"dtS": 0.02,
		"channels": [
			{
				"boundaryId": 40,
				"bodyKey": 1001,
				"sweCell": [1, 2],
				"tileKey": {
					"domain": 1,
					"level": 0,
					"x": 0,
					"y": 0,
					"z": 0
				},
				"densityKgM3": 1000.0,
				"gravityMS2": 9.81,
				"cellDxM": 1.0,
				"upstreamDepthM": 1.5,
				"downstreamDepthM": 0.2,
				"bedDropM": 0.0,
				"gateOpening01": 1.0,
				"normal": [1.0, 0.0, 0.0],
				"contactPointM": [1.0, 0.5, 2.0],
				"pivotPointM": [0.0, 0.0, 0.0],
				"availableMassMg": 1500000000,
				"cutOut": false
			}
		]
	}
	var spec_json: String = JSON.stringify(spec)
	var out_str: String = str(exchange_node.call("step_reference_json", spec_json))
	var parsed: Variant = JSON.parse_string(out_str)
	if not (parsed is Dictionary):
		_fail("step_reference_json_invalid_json")
		return {"ok": false}
	var out: Dictionary = parsed as Dictionary
	if not bool(out.get("ok", false)):
		_fail("step_reference_json_returned_not_ok")
		return {"ok": false}
	if int(out.get("packetCount", 0)) != 1:
		_fail("step_reference_packet_count_mismatch")
		return {"ok": false}
	if int(out.get("totalMassMg", 0)) <= 0:
		_fail("step_reference_total_mass_nonpositive")
		return {"ok": false}
	if int(exchange_node.call("get_last_packet_count")) != 1:
		_fail("get_last_packet_count_mismatch")
		return {"ok": false}

	var avail_str: String = str(exchange_node.call("get_availability_status"))
	if avail_str.find("cpuReferenceFallback") == -1:
		_fail("availability_status_not_cpu_fallback")
		return {"ok": false}

	var raw_arr: Variant = out.get("readbackBytes", [])
	if not (raw_arr is Array):
		_fail("readback_bytes_missing")
		return {"ok": false}
	var arr: Array = raw_arr as Array
	if arr.size() != 112:
		_fail("readback_bytes_size_not_112")
		return {"ok": false}

	var packed: PackedByteArray = PackedByteArray()
	packed.resize(arr.size())
	for i: int in range(arr.size()):
		packed[i] = int(arr[i]) & 0xFF

	_cases_passed += 1
	return {"ok": true, "bytes": packed}


func _case_valid_readback_ingestion(exchange_node: Node, bytes: PackedByteArray) -> bool:
	var out_str: String = str(exchange_node.call("ingest_gpu_readback_bytes", bytes, 5, 12))
	var parsed: Variant = JSON.parse_string(out_str)
	if not (parsed is Dictionary):
		return _fail("ingest_readback_invalid_json")
	var out: Dictionary = parsed as Dictionary
	if not bool(out.get("ok", false)):
		return _fail("ingest_readback_failed")
	if int(out.get("recordCount", 0)) != 1:
		return _fail("ingest_readback_record_count_mismatch")
	if int(out.get("totalMassMg", 0)) <= 0:
		return _fail("ingest_readback_total_mass_nonpositive")

	_cases_passed += 1
	return true


func _case_duplicate_and_stale_epoch_rejection(exchange_node: Node, bytes: PackedByteArray) -> bool:
	# Duplicate (epoch=5, tick=12, seq=1) must be rejected with payload_conflict.
	var dup_str: String = str(exchange_node.call("ingest_gpu_readback_bytes", bytes, 5, 12))
	var dup_parsed: Variant = JSON.parse_string(dup_str)
	if not (dup_parsed is Dictionary):
		return _fail("duplicate_ingest_invalid_json")
	var dup: Dictionary = dup_parsed as Dictionary
	if bool(dup.get("ok", true)):
		return _fail("duplicate_ingest_not_rejected")
	if str(dup.get("code", "")) != "payload_conflict":
		return _fail("duplicate_ingest_wrong_code")

	# Stale epoch (expected_epoch=4 < current_epoch=5) must be rejected with stale_epoch.
	var stale_str: String = str(exchange_node.call("ingest_gpu_readback_bytes", bytes, 4, 12))
	var stale_parsed: Variant = JSON.parse_string(stale_str)
	if not (stale_parsed is Dictionary):
		return _fail("stale_ingest_invalid_json")
	var stale: Dictionary = stale_parsed as Dictionary
	if bool(stale.get("ok", true)):
		return _fail("stale_epoch_not_rejected")
	if str(stale.get("code", "")) != "stale_epoch":
		return _fail("stale_epoch_wrong_code")

	_cases_passed += 1
	return true


func _case_reset_coordinator(exchange_node: Node, bytes: PackedByteArray) -> bool:
	exchange_node.call("reset_coordinator")
	if int(exchange_node.call("get_last_packet_count")) != 0:
		return _fail("reset_did_not_clear_packet_count")

	var out_str: String = str(exchange_node.call("ingest_gpu_readback_bytes", bytes, 5, 12))
	var parsed: Variant = JSON.parse_string(out_str)
	if not (parsed is Dictionary):
		return _fail("post_reset_ingest_invalid_json")
	var out: Dictionary = parsed as Dictionary
	if not bool(out.get("ok", false)):
		return _fail("post_reset_ingest_failed")

	_cases_passed += 1
	return true


func _free_object(obj: Object) -> void:
	if obj != null and is_instance_valid(obj):
		if not (obj is RefCounted):
			obj.free()
