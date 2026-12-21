extends SceneTree

## Headless verification for Seat 411A (`SeedSaveNode` GDExtension boundary).
## Iron Rules:
## - ZERO static Seed*Node type annotations (always untyped var + ClassDB.instantiate).
## - Clean resource teardown and quit(0).

const FIXTURE_PATH: String = "res://../rust/seed_core/fixtures/native/410b.json"

var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _initialize() -> void:
	_check(FileAccess.file_exists(FIXTURE_PATH), "410b.json fixture missing")
	var raw_fixture: String = FileAccess.get_file_as_string(FIXTURE_PATH)
	var parsed = JSON.parse_string(raw_fixture)
	_check(parsed is Dictionary, "410b.json must parse as Dictionary")

	var vectors: Array = (parsed as Dictionary).get("vectors", [])
	_check(vectors.size() == 3, "expected 3 vectors in 410b.json")

	if not ClassDB.class_exists("SeedSaveNode"):
		push_error("FAIL 411a - class SeedSaveNode not registered in ClassDB")
		quit(1)
		return

	var save_node = ClassDB.instantiate("SeedSaveNode")
	_check(save_node != null, "failed to instantiate SeedSaveNode")
	get_root().add_child(save_node)

	for entry in vectors:
		var ed: Dictionary = entry
		var env_json: String = str(ed.get("envelopeJson", ""))
		var env_bytes: PackedByteArray = env_json.to_utf8_buffer()

		# 1. Decode original legacy envelope
		var dec_str: String = str(save_node.call("decode_original_json", env_bytes))
		var dec = JSON.parse_string(dec_str)
		_check(dec is Dictionary and bool((dec as Dictionary).get("ok", false)), "decode_original_json failed")

		# 2. Exact legacy round-trip
		var exact_bytes: PackedByteArray = save_node.call("encode_legacy_exact_bytes", env_bytes)
		_check(exact_bytes == env_bytes, "encode_legacy_exact_bytes must match original bytes")

		# 3. Step-by-step migration to native v4
		var mig_str: String = str(save_node.call("migrate_save_json", env_bytes, 4))
		var mig = JSON.parse_string(mig_str)
		_check(mig is Dictionary and bool((mig as Dictionary).get("ok", false)), "migrate_save_json failed")

		# 4. Native SEED4 encode + verify
		var native_bytes: PackedByteArray = save_node.call("encode_native_bytes", env_bytes)
		_check(native_bytes.size() > 53, "encode_native_bytes produced empty/short payload")

		var ver_str: String = str(save_node.call("verify_save_bytes", native_bytes))
		var ver = JSON.parse_string(ver_str)
		_check(ver is Dictionary and bool((ver as Dictionary).get("ok", false)), "verify_save_bytes failed")
		_check(int((ver as Dictionary).get("schema_version", 0)) == 4, "native schema_version must be 4")

		# 5. Corrupt byte rejection
		var corrupt: PackedByteArray = native_bytes.duplicate()
		corrupt[corrupt.size() - 1] = corrupt[corrupt.size() - 1] ^ 0xFF
		var bad_ver = JSON.parse_string(str(save_node.call("verify_save_bytes", corrupt)))
		_check(bad_ver is Dictionary and not bool((bad_ver as Dictionary).get("ok", true)), "corrupt bytes must be rejected")

	# Clean teardown
	get_root().remove_child(save_node)
	save_node.free()

	if _failures.is_empty():
		print("PASS 411a %d" % _checks)
		quit(0)
	else:
		for f in _failures:
			push_error("FAIL 411a: " + f)
		quit(1)
