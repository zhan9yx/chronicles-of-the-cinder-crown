extends SceneTree

const CORPUS_PATH := "res://../rust/seed_core/fixtures/native/410b.json"
var checks := 0
var failures := 0


func _initialize() -> void:
	call_deferred("_run")


func _check(condition: bool, label: String) -> void:
	checks += 1
	if not condition:
		failures += 1
		push_error(label)


func _dict(raw: Variant) -> Dictionary:
	var parsed: Variant = JSON.parse_string(str(raw))
	return parsed if parsed is Dictionary else {}


func _replace_file(path: String, bytes: PackedByteArray) -> bool:
	var file := FileAccess.open(path, FileAccess.WRITE)
	if file == null:
		return false
	var written := file.store_buffer(bytes)
	file.close()
	return written


func _run() -> void:
	if not ClassDB.class_exists("SeedSaveNode"):
		GDExtensionManager.load_extension("res://seed_gdext.gdextension")
	_check(ClassDB.class_exists("SeedSaveNode") and ClassDB.class_exists("SeedRuntimeNode"), "Native save and runtime bridges available")
	if failures > 0:
		quit(1)
		return

	var orphans_before := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var nodes_before := get_node_count()
	var save_node: Node = ClassDB.instantiate("SeedSaveNode")
	var session: Node = ClassDB.instantiate("SeedRuntimeNode")
	var restored: Node = ClassDB.instantiate("SeedRuntimeNode")
	root.add_child(save_node)
	root.add_child(session)
	root.add_child(restored)
	var dir := OS.get_temp_dir().path_join("m3_13_%d_%d" % [OS.get_process_id(), Time.get_ticks_usec()])

	_check(bool(session.call("init_seed", 1337)), "Session initialized")
	var command := JSON.stringify({"cmd": "world_transaction", "command_id": "commit_1", "body": {"commands": [
		{"kind": "set_tag", "body": {"key": "water_gate", "value": "open"}},
		{"kind": "bind_catalog_slots", "body": {"catalog_generation": 42, "pinned_slots": [
			{"slotKey": "harbor/deer", "canonicalId": "c10_amb_forest_sika_deer", "catalogGen": 42, "pinned": true}
		]}}
	]}})
	var results := _dict(session.call("dispatch_command_json", command))
	_check(results.get("ok", false) and results.get("results", []).size() == 2, "Runtime committed one multi-domain transaction")
	var snapshot: String = session.call("capture_full_snapshot_json")
	var first: PackedByteArray = save_node.call("encode_session_bytes", "stable", snapshot)
	var again: PackedByteArray = save_node.call("encode_session_bytes", "stable", snapshot)
	_check(first.size() > 53 and first == again, "Native save is deterministic")
	var verified := _dict(save_node.call("verify_save_bytes", first))
	var continuity: Dictionary = verified.get("continuity", {}) if verified.get("ok", false) else {}
	_check(verified.get("ok", false) and continuity.get("world_seed", 0) == 1337, "Checksum and world seed verified")
	_check(continuity.get("catalog_generation", 0) == 42, "Catalog generation sealed")
	var pins: Array = continuity.get("pinned_slots", [])
	_check(pins.size() == 1 and pins[0].get("canonicalId") == "c2_fauna_forest_sika_deer", "M2-10 pin survives alias resolution")
	var digest: String = save_node.call("digest_bytes", first)
	_check(digest == verified.get("sha256"), "Digest API matches verification")

	_check(_dict(save_node.call("write_checkpoint", dir, "checkpoint_latest", first)).get("ok", false), "First rolling checkpoint")
	_check(_dict(save_node.call("write_checkpoint", dir, "slot_before_travel", first)).get("ok", false), "Independent manual slot")
	_check(_dict(session.call("dispatch_command_json", '{"cmd":"fast_travel","region_id":"hill"}')).get("ok", false), "Travel commits before the next save")
	var later: PackedByteArray = save_node.call("encode_session_bytes", "later", session.call("capture_full_snapshot_json"))
	_check(_dict(save_node.call("write_checkpoint", dir, "checkpoint_latest", later)).get("ok", false), "Latest write rotates verified previous")
	_check(_dict(save_node.call("write_checkpoint", dir, "autosave", later)).get("ok", false), "Autosave receives its own sequence")
	var latest_path := dir.path_join("checkpoint_latest.seed")
	var disk := FileAccess.get_file_as_bytes(latest_path)
	if not disk.is_empty():
		disk[disk.size() - 1] ^= 1
	_check(_replace_file(latest_path, disk), "Injected corrupt latest checkpoint")
	var auto_recovery: Dictionary = save_node.call("recover_checkpoint", dir, "checkpoint_latest", "1337")
	var auto_report := _dict(auto_recovery.get("report_json", ""))
	_check(auto_recovery.get("ok", false) and auto_report.get("selected", {}).get("slot") == "autosave", "Newest healthy checkpoint wins")
	_check(auto_report.get("recovered", false) and auto_report.get("diagnostics", [{}])[0].get("reason") == "checksum_mismatch", "Recovery reports latest checksum failure")
	_check(_replace_file(dir.path_join("autosave.seed"), "SEED".to_utf8_buffer()), "Injected truncated autosave")
	var replay: Dictionary = save_node.call("recover_checkpoint", dir, "checkpoint_latest", "1337")
	var report := _dict(replay.get("report_json", ""))
	_check(replay.get("ok", false) and report.get("selected", {}).get("slot") == "checkpoint_prev", "Recovery retries previous checkpoint")
	_check(report.get("diagnostics", [{}, {}]).size() == 2, "Report records checksum and truncation failures")
	_check(replay.get("bytes") == first, "Recovered bytes match the first checkpoint")
	var manual: Dictionary = save_node.call("recover_checkpoint", dir, "slot_before_travel", "1337")
	_check(manual.get("ok", false) and manual.get("bytes") == first, "Manual slot survives rotation")
	var wrong_world: Dictionary = save_node.call("recover_checkpoint", dir, "checkpoint_latest", "1338")
	_check(not wrong_world.get("ok", true), "Wrong world is rejected")
	_check(not _dict(save_node.call("write_checkpoint", dir, "checkpoint_latest", later.slice(0, 20))).get("ok", true), "Truncated native write cannot replace a checkpoint")
	var loaded := _dict(save_node.call("load_save_json", replay.get("bytes", PackedByteArray())))
	_check(bool(restored.call("init_seed", 111)), "Recovery target has its own session epoch")
	_check(loaded.get("ok", false) and bool(restored.call("restore_full_snapshot_json", loaded.get("session_snapshot_json", ""))), "Verified checkpoint installs in a fresh runtime")
	var replayed := _dict(restored.call("dispatch_command_json", command))
	_check(replayed.get("replayed", false) and replayed.get("after_rev") == results.get("after_rev"), "Recovered command receipt prevents duplicate effects")
	var state := _dict(restored.call("capture_full_snapshot_json")).get("payload", {}) as Dictionary
	_check(state.get("world_tags", {}).get("water_gate") == "open" and state.get("scope", {}).get("region") == "default_region", "Recovery restores world state and travel boundary")

	_check_migration(save_node)
	restored.free()
	session.free()
	save_node.free()
	for file: String in DirAccess.get_files_at(dir):
		DirAccess.remove_absolute(dir.path_join(file))
	# Godot may omit dotfiles when listing a directory.
	if FileAccess.file_exists(dir.path_join(".checkpoint.lock")):
		DirAccess.remove_absolute(dir.path_join(".checkpoint.lock"))
	DirAccess.remove_absolute(dir)
	await process_frame
	_check(get_node_count() == nodes_before, "All test nodes removed")
	_check(int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) == orphans_before, "Zero orphan node delta")

	print("M3-13 headless save recovery: %d passed, %d failed" % [checks - failures, failures])
	quit(0 if failures == 0 else 1)


func _check_migration(save_node: Node) -> void:
	var vectors: Array = _dict(FileAccess.get_file_as_string(CORPUS_PATH)).get("vectors", [])
	_check(vectors.size() == 3, "Archived original save vectors available")
	for vector: Dictionary in vectors:
		var original: PackedByteArray = str(vector["envelopeJson"]).to_utf8_buffer()
		_check(save_node.call("encode_legacy_exact_bytes", original) == original, "Archived envelope round-trips exactly")
		var migrate := _dict(save_node.call("migrate_save_json", original, 4))
		_check(migrate.get("ok", false), "Archived envelope migrates with its recorded digest")

	# The v0.5.0 tag and 7f2fe9fa desktop writer hash quantized values and write
	# the original values. The f7a2e8c4 writer hashes and writes the quantized body.
	for release: int in [5, 6, 7]:
		var saved_x := 3.123456789
		var body := {
			"schema_version": 2, "digest_version": 2, "generatorVersion": 5, "world_seed": 1337,
			"inventory": {"iron_sword_v1": 1}, "quests": {"q_customs_audit_v1": {"progress": 3}},
			"combat_ecology_snapshot": {"hp": 0}, "society_director_json": "{\"rank\":2}",
			"relief_edits_v5": [{"x": saved_x, "z": -960}],
		}
		if release == 7:
			body["character_v2_state"] = {"identity": "kept"}
		var digest_body := body.duplicate(true)
		digest_body.relief_edits_v5[0].x = snappedf(saved_x, 1e-6)
		var digest: String = save_node.call("digest_bytes", JSON.stringify(digest_body).to_utf8_buffer())
		if release == 7:
			body = digest_body.duplicate(true)
		body["payload_sha256"] = digest
		body["saved_at_unix"] = 17
		var raw := JSON.stringify(body).to_utf8_buffer()
		var answer := _dict(save_node.call("load_save_json", raw))
		_check(answer.get("ok", false), "Desktop v0.%d writer format migrates: %s" % [release, answer.get("error", "")])
		_check(str(answer.get("desktop_quicksave_json", "")).to_utf8_buffer() == raw, "Original desktop quicksave remains byte-exact")
		var document: Dictionary = answer.get("document", {})
		var world: Dictionary = document.get("world_instance", {})
		var passport: Dictionary = document.get("passport", {})
		_check(world.get("quests", {}).get("quest_customs_audit_01", {}).get("progress") == 3 and passport.get("inventory", {}).get("item_weapon_iron_sword_01") == 1, "Quest and item aliases resolve")
		var written := _dict(raw.get_string_from_utf8())
		_check(world.get("relief_edits_v5") == written.relief_edits_v5 and world.get("society_director_json") == written.society_director_json and world.get("combat_ecology_snapshot") == written.combat_ecology_snapshot, "Terrain, society, and combat stay intact")
		body["quests"]["q_customs_audit_v1"]["progress"] = 4
		_check(not _dict(save_node.call("load_save_json", JSON.stringify(body).to_utf8_buffer())).get("ok", true), "Modified legacy gameplay is rejected")
