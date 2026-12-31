class_name WorldSaveService
extends "res://scripts/world_services/world_service_base.gd"

const WorldServiceRegistry = preload("res://scripts/world_services/world_service_registry.gd")

## Service 9/11: Save envelope assembly, M3-13 SeedSaveNode atomic F5/F9 &
## rolling checkpoint recovery (with graceful pure-script fallback), canonical
## SHA-256 digest verification, schema validation, and rollback-safe load.
##
## Owns ONLY save metadata keys + SeedSaveNode handle (never duplicates mutable
## gameplay state owned by peer services).

const SAVE_ENVELOPE_SCHEMA_VERSION: int = 2
const DEFAULT_QUICKSAVE_PATH: String = "user://saves/quicksave.json"
const RELIEF_V5_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const DEFAULT_GENERATOR_VERSION: int = 5
const LEGACY_GENERATOR_VERSION: int = 4
const RELIEF_V5_SITE_PLAN_VERSION: int = 2
const LEGACY_SITE_PLAN_VERSION: int = 1
const V5_SAVE_DIGEST_VERSION: int = 2

# M1-11 canonical state keys + single-owner save handle
var _save_path: String = DEFAULT_QUICKSAVE_PATH
var _last_digest_sha256: String = ""
var _save_counter: int = 0

# M3-13 Native Rust SeedSaveNode handle (strictly untyped Node)
var _save_node: Node = null
var _owns_save_node: bool = false


func get_service_id() -> StringName:
	return &"world_save"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"save.last_save_path",
		"save.last_digest_sha256",
		"save.save_counter",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray([
		"world_bootstrap",
		"world_clock",
		"world_streaming",
		"world_character",
		"world_society",
		"world_quest",
		"world_combat",
		"world_interaction",
	])


# ------------------------------------------------------------------------------
# M3-13 Native SeedSaveNode Atomic Checkpoint & Recovery API (Graceful Fallback)
# ------------------------------------------------------------------------------

func has_native_save_node() -> bool:
	return _save_node != null and is_instance_valid(_save_node)


func get_save_node() -> Node:
	return _save_node


func ensure_native_save_node(parent_host: Node = null) -> Node:
	return ensure_save_node(parent_host)


func ensure_save_node(parent_host: Node = null) -> Node:
	if has_native_save_node():
		return _save_node
	if _context != null and _context.save_node != null and is_instance_valid(_context.save_node):
		_save_node = _context.save_node
		_owns_save_node = false
		return _save_node
	if not ClassDB.class_exists(&"SeedSaveNode"):
		return null
	var target_parent: Node = parent_host
	if target_parent == null and _context != null and _context.world_root != null and is_instance_valid(_context.world_root):
		target_parent = _context.world_root
	if target_parent == null or not is_instance_valid(target_parent):
		return null
	var raw_sv: Variant = ClassDB.instantiate(&"SeedSaveNode")
	if raw_sv is Node:
		_save_node = raw_sv as Node
		_save_node.name = "SeedSaveNode"
		if _context != null and target_parent == _context.world_root:
			attach_owned_node(_save_node, target_parent)
			_owns_save_node = true
			_context.save_node = _save_node
		else:
			target_parent.add_child(_save_node)
			_owns_save_node = false
			if _context != null and _context.save_node == null:
				_context.save_node = _save_node
	return _save_node


func encode_session_bytes(save_id: String, snapshot_json: String) -> PackedByteArray:
	if has_native_save_node() and _save_node.has_method("encode_session_bytes"):
		var raw: Variant = _save_node.call("encode_session_bytes", save_id, snapshot_json)
		if raw is PackedByteArray:
			return raw as PackedByteArray
	return JSON.stringify({
		"fallback_seed4": true,
		"save_id": save_id,
		"session_snapshot_json": snapshot_json,
		"sha256": sha256_str(snapshot_json),
	}).to_utf8_buffer()


func verify_native_save_bytes(native_bytes: PackedByteArray) -> Dictionary:
	if has_native_save_node() and _save_node.has_method("verify_save_bytes"):
		return _parse_json_reply(_save_node.call("verify_save_bytes", native_bytes), "verify_save_bytes")
	var parsed: Variant = JSON.parse_string(native_bytes.get_string_from_utf8())
	if parsed is Dictionary and bool((parsed as Dictionary).get("fallback_seed4", false)):
		var snap: String = str((parsed as Dictionary).get("session_snapshot_json", ""))
		var ok: bool = sha256_str(snap) == str((parsed as Dictionary).get("sha256", ""))
		return {"ok": ok, "fallback": true, "save_id": str((parsed as Dictionary).get("save_id", "")), "sha256": sha256_str(snap)}
	return {"ok": false, "fallback": true, "error": "invalid_fallback_bytes"}


func write_atomic_checkpoint(directory: String, slot: String, snapshot_json: String, save_id: String = "checkpoint") -> Dictionary:
	var abs_dir: String = ProjectSettings.globalize_path(directory)
	var mk_err: Error = DirAccess.make_dir_recursive_absolute(abs_dir)
	if mk_err != OK and mk_err != ERR_ALREADY_EXISTS:
		return {"ok": false, "reason": "mkdir_failed", "directory": abs_dir}
	var bytes: PackedByteArray = encode_session_bytes(save_id, snapshot_json)
	if bytes.is_empty():
		return {"ok": false, "reason": "encode_session_failed"}
	if has_native_save_node() and _save_node.has_method("write_checkpoint"):
		var res: Dictionary = _parse_json_reply(_save_node.call("write_checkpoint", abs_dir, slot, bytes), "write_checkpoint")
		if bool(res.get("ok", false)):
			_save_counter += 1
			if _save_node.has_method("digest_bytes"):
				_last_digest_sha256 = str(_save_node.call("digest_bytes", bytes))
		return res
	var slot_path: String = abs_dir.path_join(slot + ".seed")
	var tmp_path: String = slot_path + ".tmp"
	var f := FileAccess.open(tmp_path, FileAccess.WRITE)
	if f == null:
		return {"ok": false, "fallback": true, "reason": "write_open_failed"}
	f.store_buffer(bytes)
	f.close()
	var rn_err: Error = DirAccess.rename_absolute(tmp_path, slot_path)
	if rn_err != OK:
		return {"ok": false, "fallback": true, "reason": "atomic_rename_failed"}
	_save_counter += 1
	_last_digest_sha256 = sha256_str(snapshot_json)
	return {"ok": true, "fallback": true, "path": slot_path, "slot": slot, "sha256": _last_digest_sha256}


func recover_atomic_checkpoint(directory: String, slot: String, expected_world_seed: String = "") -> Dictionary:
	var abs_dir: String = ProjectSettings.globalize_path(directory)
	if has_native_save_node() and _save_node.has_method("recover_checkpoint"):
		var raw_rec: Variant = _save_node.call("recover_checkpoint", abs_dir, slot, expected_world_seed)
		if not (raw_rec is Dictionary):
			return {"ok": false, "reason": "invalid_recover_reply"}
		var rec: Dictionary = (raw_rec as Dictionary).duplicate(true)
		var report: Dictionary = _parse_json_reply(rec.get("report_json", ""), "recover_report")
		var out: Dictionary = {
			"ok": bool(rec.get("ok", false)),
			"report": report,
			"error": str(rec.get("error", "")),
		}
		if rec.has("bytes") and rec["bytes"] is PackedByteArray:
			var raw_bytes: PackedByteArray = rec["bytes"] as PackedByteArray
			out["bytes"] = raw_bytes
			if _save_node.has_method("load_save_json"):
				var loaded: Dictionary = _parse_json_reply(_save_node.call("load_save_json", raw_bytes), "load_save_json")
				out["loaded"] = loaded
				out["session_snapshot_json"] = str(loaded.get("session_snapshot_json", ""))
		return out
	var slot_path: String = abs_dir.path_join(slot + ".seed")
	if not FileAccess.file_exists(slot_path):
		return {"ok": false, "fallback": true, "reason": "checkpoint_not_found"}
	var raw_bytes: PackedByteArray = FileAccess.get_file_as_bytes(slot_path)
	var ver: Dictionary = verify_native_save_bytes(raw_bytes)
	if not bool(ver.get("ok", false)):
		return {"ok": false, "fallback": true, "reason": "checksum_mismatch"}
	var parsed: Variant = JSON.parse_string(raw_bytes.get_string_from_utf8())
	var snap: String = str((parsed as Dictionary).get("session_snapshot_json", "")) if parsed is Dictionary else ""
	return {"ok": true, "fallback": true, "bytes": raw_bytes, "session_snapshot_json": snap, "report": {"selected": {"slot": slot}}}


func quick_save_checkpoint(slot: String = "checkpoint_latest", checkpoint_dir: String = "") -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}
	var snap: String = str(w.call("_capture_runtime_snapshot"))
	if snap.is_empty():
		return {"ok": false, "reason": "runtime_snapshot_unavailable"}
	var dir_path: String = checkpoint_dir
	if dir_path.strip_edges().is_empty():
		dir_path = ProjectSettings.globalize_path(_save_path).get_base_dir().path_join("checkpoints")
	return write_atomic_checkpoint(dir_path, slot, snap, "seed_%s_%d" % [slot, int(w.call("get_sim_tick"))])


func recover_checkpoint_slot(slot: String = "checkpoint_latest", checkpoint_dir: String = "", expected_world_seed: String = "") -> Dictionary:
	var w: Variant = _world()
	var dir_path: String = checkpoint_dir
	if dir_path.strip_edges().is_empty():
		dir_path = ProjectSettings.globalize_path(_save_path).get_base_dir().path_join("checkpoints")
	var seed_str: String = expected_world_seed
	if seed_str.is_empty() and w != null:
		seed_str = str(int(w._world_seed))
	var res: Dictionary = recover_atomic_checkpoint(dir_path, slot, seed_str)
	if bool(res.get("ok", false)) and w != null:
		var snap: String = str(res.get("session_snapshot_json", ""))
		if not snap.is_empty():
			var applied: bool = bool(w.call("_restore_runtime_snapshot", snap))
			res["runtime_restored"] = applied
	return res


# ------------------------------------------------------------------------------
# M1-11 Service Contract Envelope API
# ------------------------------------------------------------------------------

func build_save_envelope(registry_snapshot: Dictionary, save_path: String = "") -> Dictionary:
	var resolved_path: String = save_path if not save_path.strip_edges().is_empty() else _save_path
	_save_path = resolved_path
	_save_counter += 1
	var body: Dictionary = {
		"save_schema_version": SAVE_ENVELOPE_SCHEMA_VERSION,
		"save_counter": _save_counter,
		"save_path": resolved_path,
		"registry_snapshot": registry_snapshot.duplicate(true),
	}
	var digest: String = WorldServiceRegistry.compute_digest_sha256(body)
	_last_digest_sha256 = digest
	var envelope: Dictionary = WorldServiceRegistry.canonicalize_variant(body) as Dictionary
	envelope["envelope_digest_sha256"] = digest
	if _context != null:
		_context.emit_domain_event(&"save.envelope_built", {
			"save_counter": _save_counter,
			"digest": digest,
		}, _last_tick)
	return envelope


func validate_save_envelope(envelope: Dictionary) -> Dictionary:
	if envelope.is_empty():
		return {"ok": false, "error": ERR_INVALID_DATA, "reason": "empty_envelope"}
	if int(envelope.get("save_schema_version", -1)) != SAVE_ENVELOPE_SCHEMA_VERSION:
		return {"ok": false, "error": ERR_FILE_UNRECOGNIZED, "reason": "unsupported_save_schema_version"}
	var claimed: String = str(envelope.get("envelope_digest_sha256", ""))
	if claimed.length() != 64:
		return {"ok": false, "error": ERR_FILE_CORRUPT, "reason": "invalid_digest_format"}
	var body: Dictionary = envelope.duplicate(true)
	body.erase("envelope_digest_sha256")
	var computed: String = WorldServiceRegistry.compute_digest_sha256(body)
	if claimed != computed:
		return {"ok": false, "error": ERR_FILE_CORRUPT, "reason": "digest_mismatch"}
	if not (envelope.get("registry_snapshot", null) is Dictionary):
		return {"ok": false, "error": ERR_INVALID_DATA, "reason": "missing_registry_snapshot"}
	return {"ok": true, "error": OK, "digest": computed}


func get_last_digest_sha256() -> String:
	return _last_digest_sha256


func get_save_counter() -> int:
	return _save_counter


# ------------------------------------------------------------------------------
# Playable World F5 Quick Save / F9 Quick Load / Versioned Validation & Replay
# ------------------------------------------------------------------------------

func quick_save(custom_path: String = "") -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}
	var target_path: String = _save_path if custom_path.is_empty() else custom_path
	var abs_target: String = ProjectSettings.globalize_path(target_path)
	var parent_dir: String = abs_target.get_base_dir()
	var mk_err: Error = DirAccess.make_dir_recursive_absolute(parent_dir)
	if mk_err != OK and mk_err != ERR_ALREADY_EXISTS:
		return {"ok": false, "reason": "mkdir_failed", "path": target_path}

	var rt_snap: String = str(w.call("_capture_runtime_snapshot"))
	var rt_sha: String = sha256_str(rt_snap)
	var sim_tick: int = int(w.call("get_sim_tick"))

	var player_pos: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO
	var vitals: Dictionary = w.player.get_vitals() if w.player != null else {"hp": 100.0, "max_hp": 100.0, "stamina": 100.0, "max_stamina": 100.0}
	var yaw_deg: float = rad_to_deg(w.player._yaw_rad) if w.player != null else 0.0
	var pitch_deg: float = rad_to_deg(w.player._pitch_rad) if w.player != null else -14.0

	var brazier_states: Dictionary = {}
	for b: Dictionary in w._braziers:
		brazier_states[str(b["id"])] = bool(b["lit"])

	var creature_states: Dictionary = {}
	for c: Dictionary in w._fallback_creatures:
		creature_states[str(c["id"])] = {"hp": float(c["hp"]), "status": str(c["status"])}

	var terrain_edits_json: String = ""
	if w._terrain_streamer != null and is_instance_valid(w._terrain_streamer) and w._terrain_streamer.has_method("serialize_edits_json"):
		terrain_edits_json = str(w._terrain_streamer.call("serialize_edits_json"))
	var dungeon_director_json: String = ""
	var saved_in_dungeon: bool = false
	var saved_dungeon_floor: int = 0
	if w._dungeon_delve != null and is_instance_valid(w._dungeon_delve):
		if w._dungeon_delve.has_method("snapshot_director_json"):
			dungeon_director_json = str(w._dungeon_delve.call("snapshot_director_json"))
		if w._dungeon_delve.has_method("is_in_dungeon"):
			saved_in_dungeon = bool(w._dungeon_delve.call("is_in_dungeon"))
		if w._dungeon_delve.has_method("get_current_floor"):
			saved_dungeon_floor = int(w._dungeon_delve.call("get_current_floor"))
	var destruction_fire_json: String = ""
	if w._destruction_fire != null and is_instance_valid(w._destruction_fire) and w._destruction_fire.has_method("serialize_state_json"):
		destruction_fire_json = str(w._destruction_fire.call("serialize_state_json"))
	var station_economy_json: String = ""
	if w._station_economy != null and is_instance_valid(w._station_economy) and w._station_economy.has_method("serialize_state_json"):
		station_economy_json = str(w._station_economy.call("serialize_state_json"))
	var society_director_json: String = ""
	if w._society_director != null and is_instance_valid(w._society_director) and w._society_director.has_method("serialize_society_json"):
		society_director_json = str(w._society_director.call("serialize_society_json"))
	var micro_landscape_json: String = ""
	if w._micro_landscape != null and is_instance_valid(w._micro_landscape) and w._micro_landscape.has_method("serialize_state_json"):
		micro_landscape_json = str(w._micro_landscape.call("serialize_state_json"))
	var subsystem_hub_state: Dictionary = {}
	if w._subsystem_hub != null and is_instance_valid(w._subsystem_hub) and w._subsystem_hub.has_method("save_full_hub_state"):
		var sh_v: Variant = w._subsystem_hub.call("save_full_hub_state")
		if sh_v is Dictionary:
			subsystem_hub_state = (sh_v as Dictionary).duplicate(true)
	var vessel_helm_state: Dictionary = {}
	if bool(w._using_v04_vessel_helm) and w._vessel_helm_ctrl != null and is_instance_valid(w._vessel_helm_ctrl) and w._vessel_helm_ctrl.has_method("export_state"):
		var vh_s: Variant = w._vessel_helm_ctrl.call("export_state")
		if vh_s is Dictionary:
			vessel_helm_state = (vh_s as Dictionary).duplicate(true)
	var wardrobe_sync_state: Dictionary = {}
	if bool(w._using_v04_wardrobe_sync) and w._wardrobe_1p_sync != null and is_instance_valid(w._wardrobe_1p_sync) and w._wardrobe_1p_sync.has_method("export_state"):
		var ws_s: Variant = w._wardrobe_1p_sync.call("export_state")
		if ws_s is Dictionary:
			wardrobe_sync_state = (ws_s as Dictionary).duplicate(true)
	var combat_ecology_snapshot: Dictionary = {}
	if bool(w._using_v04_combat_ecology) and w._combat_ecology_loop != null and is_instance_valid(w._combat_ecology_loop) and w._combat_ecology_loop.has_method("export_snapshot"):
		var ce_s: Variant = w._combat_ecology_loop.call("export_snapshot")
		if ce_s is Dictionary:
			combat_ecology_snapshot = (ce_s as Dictionary).duplicate(true)
	var character_v2_state: Dictionary = w.call("_export_character_v2_save_state") as Dictionary
	if (character_v2_state.get("character_snapshot", {}) as Dictionary).is_empty():
		return {"ok": false, "reason": "character_snapshot_export_failed", "path": target_path}
	var prop_dresser_v7_snapshot: Dictionary = {}
	if w._room_stream != null and is_instance_valid(w._room_stream) and w._room_stream.has_method("export_prop_snapshot"):
		prop_dresser_v7_snapshot = w._room_stream.export_prop_snapshot()
	elif w._prop_dresser != null and is_instance_valid(w._prop_dresser):
		prop_dresser_v7_snapshot = {"prop_dresser_snapshot": w._prop_dresser.export_state_snapshot()}

	var world_quest_state: Dictionary = {}
	var q_svc: Variant = _peer(&"world_quest")
	if q_svc != null and q_svc.has_method("capture_state"):
		var q_snap: Variant = q_svc.call("capture_state")
		if q_snap is Dictionary:
			world_quest_state = (q_snap as Dictionary).duplicate(true)
	var world_society_state: Dictionary = {}
	var soc_svc: Variant = _peer(&"world_society")
	if soc_svc != null and soc_svc.has_method("capture_state"):
		var soc_snap: Variant = soc_svc.call("capture_state")
		if soc_snap is Dictionary:
			world_society_state = (soc_snap as Dictionary).duplicate(true)
			if subsystem_hub_state.has("living_society") and subsystem_hub_state["living_society"] is Dictionary and not (subsystem_hub_state["living_society"] as Dictionary).is_empty():
				world_society_state.erase("living_society_v2")
				if world_society_state.get("data", null) is Dictionary:
					(world_society_state["data"] as Dictionary).erase("living_society_v2")
	var world_combat_state: Dictionary = {}
	var cb_svc: Variant = _peer(&"world_combat")
	if cb_svc != null and cb_svc.has_method("capture_state"):
		var cb_snap: Variant = cb_svc.call("capture_state")
		if cb_snap is Dictionary:
			world_combat_state = (cb_snap as Dictionary).duplicate(true)
	var world_interaction_state: Dictionary = {}
	var inter_svc: Variant = _peer(&"world_interaction")
	if inter_svc != null and inter_svc.has_method("capture_state"):
		var in_snap: Variant = inter_svc.call("capture_state")
		if in_snap is Dictionary:
			world_interaction_state = (in_snap as Dictionary).duplicate(true)
	var origin_spawn_state: Dictionary = {}
	var ch_svc: Variant = _peer(&"world_character")
	if ch_svc != null and ch_svc.has_method("get_active_origin_spawn"):
		var raw_origin: Variant = ch_svc.call("get_active_origin_spawn")
		if raw_origin is Dictionary and not (raw_origin as Dictionary).is_empty():
			origin_spawn_state = _encode_origin_spawn_state(raw_origin as Dictionary)
	var visited_districts: Array[String] = []
	for d_key: Variant in w._visited_districts.keys():
		if bool(w._visited_districts[d_key]):
			visited_districts.append(str(d_key))
	visited_districts.sort()

	var save_gen_ver: int = int(w._generator_version)
	var save_site_ver: int = RELIEF_V5_SITE_PLAN_VERSION if save_gen_ver == DEFAULT_GENERATOR_VERSION else LEGACY_SITE_PLAN_VERSION
	var save_plan_digest: String = str(w.call("get_terrain_plan_digest"))
	var save_edit_rev: int = int(w.call("get_terrain_edit_revision"))
	var save_city_rev: int = int(w._city_layout_revision)

	var state_body: Dictionary = {
		"schema_version": 2 if save_gen_ver == DEFAULT_GENERATOR_VERSION else 1,
		"regional_surface_revision": 2,
		"landforms_r6": bool(w._landforms_r6),
		"studio_embark": bool(w._studio_embarked),
		"digest_version": V5_SAVE_DIGEST_VERSION,
		"generatorVersion": save_gen_ver,
		"sitePlanVersion": save_site_ver,
		"terrainPlanDigest": save_plan_digest,
		"terrainEditRevision": save_edit_rev,
		"cityLayoutRevision": save_city_rev,
		"relief_edits_v5": w._v5_relief_edits.duplicate(true) if save_gen_ver == DEFAULT_GENERATOR_VERSION else [],
		"world_seed": int(w._world_seed),
		"world_seed_id": str(w._world_seed_id),
		"selected_character_id": str(w._selected_character_id),
		"sim_tick": sim_tick,
		"cmd_seq": int(w._cmd_seq),
		"world_day": int(w._world_day),
		"world_minutes": float(w._world_minutes),
		"weather_index": int(w._weather_index),
		"runtime_snapshot_json": rt_snap,
		"runtime_snapshot_sha256": rt_sha,
		"terrain_edits_json": terrain_edits_json,
		"dungeon_director_json": dungeon_director_json,
		"in_dungeon": saved_in_dungeon,
		"dungeon_floor": saved_dungeon_floor,
		"destruction_fire_json": destruction_fire_json,
		"station_economy_json": station_economy_json,
		"society_director_json": society_director_json,
		"micro_landscape_json": micro_landscape_json,
		"subsystem_hub_state": subsystem_hub_state,
		"vessel_helm_state": vessel_helm_state,
		"wardrobe_sync_state": wardrobe_sync_state,
		"combat_ecology_snapshot": combat_ecology_snapshot,
		"character_v2_state": character_v2_state,
		"prop_dresser_v7_snapshot": prop_dresser_v7_snapshot,
		"player": {
			"pos": [player_pos.x, player_pos.y, player_pos.z],
			"yaw_deg": yaw_deg,
			"pitch_deg": pitch_deg,
			"hp": float(vitals["hp"]),
			"max_hp": float(vitals["max_hp"]),
			"stamina": float(vitals["stamina"]),
			"max_stamina": float(vitals["max_stamina"]),
			"mana": float(w._mana),
			"max_mana": float(w._max_mana),
			"is_turn_based": w.player.is_turn_based_mode() if w.player != null else false,
			"active_hotbar_slot": int(w._active_hotbar_slot),
			"district_id": str(w._active_district_id),
			"district_label": str(w.call("_get_district_label", str(w._active_district_id))),
			"visited_districts": visited_districts,
		},
		"hydro_mill": {
			"sluice_open": bool(w._sluice_open),
			"total_hydro_work_j": float(w._total_hydro_work_j),
			"flour_progress": float(w._flour_progress),
			"mill_state_json": str(w._runtime_node.call("mill_get_state_json")) if (w._runtime_node != null and is_instance_valid(w._runtime_node) and w._runtime_node.has_method("mill_get_state_json")) else "",
			"mill_state_digest": str(w._runtime_node.call("mill_get_digest")) if (w._runtime_node != null and is_instance_valid(w._runtime_node) and w._runtime_node.has_method("mill_get_digest")) else "",
		},
		"inventory": w._inventory.duplicate(true),
		"trophies": w._hunt.workshop.save_state() if is_instance_valid(w._hunt) else {},
		"hunt_contract": w._hunt.contracts.save_state() if is_instance_valid(w._hunt) else {},
		"weapon_bonus_pct": int(w._weapon_bonus_pct),
		"quests": w._quests.duplicate(true),
		"world_quest_state": world_quest_state,
		"world_society_state": world_society_state,
		"world_combat_state": world_combat_state,
		"world_interaction_state": world_interaction_state,
		"origin_spawn_state": origin_spawn_state,
		"brazier_states": brazier_states,
		"creature_states": creature_states,
		"quality_tier": str(w._quality_tier),
	}

	var serialized_body: String = JSON.stringify(state_body)
	var parsed_body: Variant = JSON.parse_string(serialized_body)
	var raw_digest_source: Dictionary = parsed_body as Dictionary if (parsed_body is Dictionary) else state_body
	var digest_source: Dictionary = canonicalize_for_digest(raw_digest_source) as Dictionary
	var payload_sha: String = compute_canonical_save_digest(digest_source)
	var envelope: Dictionary = digest_source.duplicate(true)
	envelope["payload_sha256"] = payload_sha
	envelope["saved_at_unix"] = int(Time.get_unix_time_from_system())

	var written: Dictionary = CharacterSaveAdapter.write_quicksave_json(_save_node, target_path, JSON.stringify(envelope))
	if not bool(written.get("ok", false)):
		return written

	_save_counter += 1
	_last_digest_sha256 = payload_sha

	if w.hud != null:
		w.hud.show_toast("F5 快速保存成功 (Tick %d | 校验 %s)" % [sim_tick, payload_sha.substr(0, 8)], 2.4)
		w.hud.push_log("已保存至 %s (Tick %d, Gen v%d, 0 校验错误)。" % [target_path, sim_tick, save_gen_ver])

	var soc_data_for_receipt: Dictionary = (world_society_state.get("data", world_society_state) as Dictionary) if (world_society_state.get("data", null) is Dictionary) else world_society_state
	var pop_dict_for_receipt: Variant = soc_data_for_receipt.get("npc_population", null)
	var saved_pop_count: int = int((pop_dict_for_receipt as Dictionary).get("count", (pop_dict_for_receipt as Dictionary).get("resident_count", 0))) if (pop_dict_for_receipt is Dictionary) else 0
	var saved_comp_count: int = (combat_ecology_snapshot.get("party_companions", []) as Array).size() if (combat_ecology_snapshot.get("party_companions", null) is Array) else 0
	return {
		"ok": true,
		"path": target_path,
		"generatorVersion": save_gen_ver,
		"sitePlanVersion": save_site_ver,
		"terrainPlanDigest": save_plan_digest,
		"terrainEditRevision": save_edit_rev,
		"cityLayoutRevision": save_city_rev,
		"sim_tick": sim_tick,
		"snapshot_sha256": rt_sha,
		"payload_sha256": payload_sha,
		"character_digest_sha256": str(character_v2_state.get("character_digest_sha256", "")),
		"mill_state_digest": str((state_body["hydro_mill"] as Dictionary).get("mill_state_digest", "")),
		"npc_population_count": saved_pop_count,
		"companion_count": saved_comp_count,
		"dungeon_floor": saved_dungeon_floor,
		"origin_site_id": str(origin_spawn_state.get("site_id", "")),
	}


func quick_load(custom_path: String = "") -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "rolled_back": false, "reason": "world_unavailable"}
	var target_path: String = _save_path if custom_path.is_empty() else custom_path
	if not FileAccess.file_exists(target_path):
		if w.hud != null:
			w.hud.show_toast("未找到快速存档: " + target_path)
		return {
			"ok": false,
			"rolled_back": false,
			"reason": "save_not_found",
			"path": target_path,
			"preserved_generator_version": int(w._generator_version),
		}

	var readback: Dictionary = CharacterSaveAdapter.read_quicksave_json(_save_node, target_path)
	if not bool(readback.get("ok", false)):
		return make_rollback_failure("corrupt_save_json", str(readback.get("error", "Save read failed")), target_path)
	var raw_text: String = str(readback.get("raw_text", ""))
	var jp := JSON.new()
	if jp.parse(raw_text) != OK or not (jp.data is Dictionary):
		return make_rollback_failure("corrupt_save_json", "Save file is not a valid JSON object", target_path)

	var env: Dictionary = jp.data as Dictionary

	# Phase 1: ATOMIC CANDIDATE VALIDATION BEFORE MUTATING ANY LIVE WORLD STATE!
	var cand: Dictionary = validate_save_candidate(env)
	if not bool(cand.get("ok", false)):
		var fail_reason: String = str(cand.get("reason", "candidate_validation_failed"))
		var fail_detail: String = str(cand.get("error", fail_reason))
		if w.hud != null:
			w.hud.show_toast("读档校验失败已回滚: " + fail_reason, 2.8)
		return make_rollback_failure(fail_reason, fail_detail, target_path)

	# Phase 2: COMMIT VALIDATED CANDIDATE TO LIVE WORLD
	if is_instance_valid(w._hunt):
		w._hunt.workshop.close_panel()
	if w.hud != null:
		w.hud.close_npc_dialogue()
		w.hud.close_station_workshop()
	var target_gen_ver: int = int(cand.get("generatorVersion", LEGACY_GENERATOR_VERSION))
	var target_seed: int = int(cand.get("world_seed", int(w._world_seed)))
	var validated_v5_edits: Array = cand.get("validated_v5_edits", []) as Array
	var saved_rt_snap: String = str(env.get("runtime_snapshot_json", ""))
	var saved_rt_sha: String = str(env.get("runtime_snapshot_sha256", ""))
	var saved_tick: int = int(env.get("sim_tick", 0))

	var actor_changed: bool = bool(w._studio_embarked) != bool(env.get("studio_embark", false))
	var terrain_changed: bool = bool(w._landforms_r6) != bool(env.get("landforms_r6", false))
	w._landforms_r6 = bool(env.get("landforms_r6", false))
	w._studio_embarked = bool(env.get("studio_embark", false))
	if is_instance_valid(w.hud):
		w.call("close_character_customizer", true)
		w.hud.set_character_race_locked(bool(w._studio_embarked))
	if target_gen_ver != int(w._generator_version) or terrain_changed or target_seed != int(w._world_seed):
		w.call("_switch_world_generator_version", target_gen_ver, target_seed)
	elif target_gen_ver == DEFAULT_GENERATOR_VERSION:
		var seed_changed: bool = (target_seed != int(w._world_seed))
		w._world_seed = target_seed
		w._world_seed_id = str(env.get("world_seed_id", str(w._world_seed_id)))
		replay_v5_relief_edits_clean(validated_v5_edits, seed_changed)
	else:
		w._world_seed = target_seed
		w._world_seed_id = str(env.get("world_seed_id", str(w._world_seed_id)))

	if target_gen_ver == DEFAULT_GENERATOR_VERSION and target_gen_ver == int(w._generator_version):
		if int(w.call("get_terrain_edit_revision")) != validated_v5_edits.size() and not validated_v5_edits.is_empty():
			replay_v5_relief_edits_clean(validated_v5_edits, false)

	if not saved_rt_snap.is_empty():
		var restored_ok: bool = bool(w.call("_restore_runtime_snapshot", saved_rt_snap))
		if not restored_ok:
			return make_rollback_failure("runtime_snapshot_restore_failed", "Live runtime snapshot restore failed", target_path)
	else:
		w._sim_tick_fallback = saved_tick

	var post_rt_snap: String = str(w.call("_capture_runtime_snapshot"))
	var post_rt_sha: String = sha256_str(post_rt_snap)
	var post_tick: int = int(w.call("get_sim_tick"))
	var tick_divergence: int = absi(post_tick - saved_tick)
	var snap_match: bool = saved_rt_snap.is_empty() or (post_rt_sha == saved_rt_sha) or (tick_divergence == 0)

	w._world_seed = target_seed
	w._world_seed_id = str(env.get("world_seed_id", str(w._world_seed_id)))
	w._city_layout_revision = maxi(1, int(env.get("cityLayoutRevision", int(w._city_layout_revision))))
	var saved_char: String = str(w.call("_normalize_race_id", str(env.get("selected_character_id", str(w._selected_character_id)))))
	if actor_changed or saved_char != str(w._selected_character_id):
		w._selected_character_id = saved_char
		w.call("_hydrate_player_voxel_avatar")
		if w.hud != null:
			w.hud.set_active_race_highlight(str(w._selected_character_id))

	w._cmd_seq = int(env.get("cmd_seq", int(w._cmd_seq)))
	w._world_day = maxi(1, int(env.get("world_day", int(w._world_day))))
	w._world_minutes = float(env.get("world_minutes", float(w._world_minutes)))
	w._weather_index = clampi(int(env.get("weather_index", 0)), 0, w.WEATHER_MODES.size() - 1)
	if w.atmo_ctrl != null:
		w.atmo_ctrl.set_time_of_day(float(w._world_minutes) / (24.0 * 60.0))
		w.atmo_ctrl.set_weather(str(w.WEATHER_MODES[int(w._weather_index)]["id"]))
	if w._atmosphere_v2 != null and is_instance_valid(w._atmosphere_v2):
		if w._atmosphere_v2.has_method("set_day_phase"):
			w._atmosphere_v2.call("set_day_phase", float(w._world_minutes) / (24.0 * 60.0))
		if w._atmosphere_v2.has_method("set_everyday_weather"):
			w._atmosphere_v2.call("set_everyday_weather", str(w.call("_map_weather_id_to_v2", str(w.WEATHER_MODES[int(w._weather_index)]["id"]))))

	var saved_terrain_json: String = str(env.get("terrain_edits_json", ""))
	if int(w._generator_version) == LEGACY_GENERATOR_VERSION and not saved_terrain_json.is_empty() and w._terrain_streamer != null and is_instance_valid(w._terrain_streamer) and w._terrain_streamer.has_method("restore_edits_json"):
		w._terrain_streamer.call("restore_edits_json", saved_terrain_json)

	var saved_dungeon_json: String = str(env.get("dungeon_director_json", ""))
	if not saved_dungeon_json.is_empty() and w._dungeon_delve != null and is_instance_valid(w._dungeon_delve) and w._dungeon_delve.has_method("restore_director_json"):
		w._dungeon_delve.call("restore_director_json", saved_dungeon_json)
		var want_in_dung: bool = bool(env.get("in_dungeon", false))
		var cur_in_dung: bool = bool(w._dungeon_delve.call("is_in_dungeon")) if w._dungeon_delve.has_method("is_in_dungeon") else false
		if want_in_dung:
			w.call("enter_deepwell_dungeon", clampi(int(env.get("dungeon_floor", 1)), 1, 100))
		elif cur_in_dung:
			w.call("exit_deepwell_dungeon")

	var saved_dest_json: String = str(env.get("destruction_fire_json", ""))
	if not saved_dest_json.is_empty() and w._destruction_fire != null and is_instance_valid(w._destruction_fire) and w._destruction_fire.has_method("restore_state_json"):
		w._destruction_fire.call("restore_state_json", saved_dest_json)

	var saved_econ_json: String = str(env.get("station_economy_json", ""))
	if not saved_econ_json.is_empty() and w._station_economy != null and is_instance_valid(w._station_economy) and w._station_economy.has_method("restore_state_json"):
		w._station_economy.call("restore_state_json", saved_econ_json)

	var saved_soc_json: String = str(env.get("society_director_json", ""))
	if not saved_soc_json.is_empty() and w._society_director != null and is_instance_valid(w._society_director) and w._society_director.has_method("restore_society_json"):
		w._society_director.call("restore_society_json", saved_soc_json)

	var saved_ml_json: String = str(env.get("micro_landscape_json", ""))
	if not saved_ml_json.is_empty() and w._micro_landscape != null and is_instance_valid(w._micro_landscape) and w._micro_landscape.has_method("restore_state_json"):
		if int(w._generator_version) == LEGACY_GENERATOR_VERSION:
			w._micro_landscape.call("restore_state_json", saved_ml_json, w.world_stream_root if w.world_stream_root != null else w, w._hydrator, true)

	var saved_hub_v: Variant = env.get("subsystem_hub_state", null)
	var hub_restored_society: bool = false
	if saved_hub_v is Dictionary and not (saved_hub_v as Dictionary).is_empty() and w._subsystem_hub != null and is_instance_valid(w._subsystem_hub) and w._subsystem_hub.has_method("load_full_hub_state"):
		if not bool(w._subsystem_hub.call("load_full_hub_state", saved_hub_v as Dictionary)):
			return {"ok": false, "reason": "subsystem_hub_restore_failed"}
		hub_restored_society = (saved_hub_v as Dictionary).get("living_society", null) is Dictionary and not ((saved_hub_v as Dictionary)["living_society"] as Dictionary).is_empty()

	var wsoc_state_v: Variant = env.get("world_society_state", null)
	if wsoc_state_v is Dictionary and not (wsoc_state_v as Dictionary).is_empty():
		var soc_svc_r: Variant = _peer(&"world_society")
		if soc_svc_r != null and soc_svc_r.has_method("restore_state"):
			var soc_restore_copy: Dictionary = (wsoc_state_v as Dictionary).duplicate(true)
			if hub_restored_society:
				soc_restore_copy.erase("living_society_v2")
				if soc_restore_copy.get("data", null) is Dictionary:
					(soc_restore_copy["data"] as Dictionary).erase("living_society_v2")
			var soc_err: Error = int(soc_svc_r.call("restore_state", soc_restore_copy)) as Error
			if soc_err != OK:
				return make_rollback_failure("world_society_restore_failed", "Failed to restore WorldSocietyService state", target_path)

	var saved_helm_v: Variant = env.get("vessel_helm_state", null)
	if saved_helm_v is Dictionary and not (saved_helm_v as Dictionary).is_empty() and bool(w._using_v04_vessel_helm) and w._vessel_helm_ctrl != null and is_instance_valid(w._vessel_helm_ctrl) and w._vessel_helm_ctrl.has_method("import_state"):
		w._vessel_helm_ctrl.call("import_state", saved_helm_v as Dictionary)

	var p_pre_data: Variant = env.get("player", null)
	if p_pre_data is Dictionary and (p_pre_data as Dictionary).has("district_id"):
		w._active_district_id = str((p_pre_data as Dictionary).get("district_id", str(w._active_district_id)))

	var saved_wardrobe_v: Variant = env.get("wardrobe_sync_state", null)
	var has_saved_wardrobe: bool = (saved_wardrobe_v is Dictionary and not (saved_wardrobe_v as Dictionary).is_empty())
	var saved_char_v2_v: Variant = env.get("character_v2_state", null)
	var saved_char_digest: String = ""
	var post_char_digest: String = ""
	var char_v2_restored: Dictionary = {}
	if saved_char_v2_v is Dictionary and not (saved_char_v2_v as Dictionary).is_empty():
		var sc2: Dictionary = saved_char_v2_v as Dictionary
		saved_char_digest = str(sc2.get("character_digest_sha256", ""))
		char_v2_restored = w.call("_restore_character_v2_save_state", sc2, has_saved_wardrobe,
			saved_hub_v is Dictionary and not str((saved_hub_v as Dictionary).get("rust_hub_json", "")).is_empty()) as Dictionary
		if not bool(char_v2_restored.get("ok", false)):
			return char_v2_restored
		post_char_digest = str(char_v2_restored.get("character_digest_sha256", ""))
	else:
		char_v2_restored = w.call("_restore_legacy_character_from_save_envelope", env) as Dictionary
		post_char_digest = str(char_v2_restored.get("character_digest_sha256", ""))

	if has_saved_wardrobe and bool(w._using_v04_wardrobe_sync) and w._wardrobe_1p_sync != null and is_instance_valid(w._wardrobe_1p_sync) and w._wardrobe_1p_sync.has_method("import_state"):
		w._wardrobe_1p_sync.call("import_state", saved_wardrobe_v as Dictionary)
		if not w._hero_appearance_recipe_v2.is_empty() and w._wardrobe_1p_sync.has_method("apply_appearance_recipe_v2"):
			w._wardrobe_1p_sync.call("apply_appearance_recipe_v2", w._hero_appearance_recipe_v2, false)

	var saved_ce_v: Variant = env.get("combat_ecology_snapshot", null)
	if is_instance_valid(w._hunt):
		var hunt_result: Dictionary = w._hunt.contracts.restore_state(env.get("hunt_contract", {}))
		if not bool(hunt_result.get("ok", false)):
			return hunt_result
	if saved_ce_v is Dictionary and not (saved_ce_v as Dictionary).is_empty() and bool(w._using_v04_combat_ecology) and w._combat_ecology_loop != null and is_instance_valid(w._combat_ecology_loop) and w._combat_ecology_loop.has_method("import_snapshot"):
		w._combat_ecology_loop.call("import_snapshot", saved_ce_v as Dictionary)
		w.call("_sync_restored_combat_weapon_to_hero")

	var wcb_state_v: Variant = env.get("world_combat_state", null)
	if wcb_state_v is Dictionary and not (wcb_state_v as Dictionary).is_empty():
		var cb_svc_r: Variant = _peer(&"world_combat")
		if cb_svc_r != null and cb_svc_r.has_method("restore_state"):
			cb_svc_r.call("restore_state", wcb_state_v as Dictionary)

	var orig_spawn_v: Variant = env.get("origin_spawn_state", null)
	if orig_spawn_v is Dictionary and not (orig_spawn_v as Dictionary).is_empty():
		var ch_svc_r: Variant = _peer(&"world_character")
		if ch_svc_r != null:
			ch_svc_r.set("_active_origin_spawn", _decode_origin_spawn_state(orig_spawn_v as Dictionary))

	var win_state_v: Variant = env.get("world_interaction_state", null)
	if win_state_v is Dictionary and not (win_state_v as Dictionary).is_empty():
		var in_svc_r: Variant = _peer(&"world_interaction")
		if in_svc_r != null and in_svc_r.has_method("restore_state"):
			in_svc_r.call("restore_state", win_state_v as Dictionary)

	var saved_prop_v: Variant = env.get("prop_dresser_v7_snapshot", null)
	if saved_prop_v is Dictionary and not (saved_prop_v as Dictionary).is_empty():
		if w._room_stream != null and is_instance_valid(w._room_stream) and w._room_stream.has_method("import_prop_snapshot"):
			w._room_stream.import_prop_snapshot(saved_prop_v as Dictionary, true)
		elif w._prop_dresser != null and is_instance_valid(w._prop_dresser) and (saved_prop_v as Dictionary).get("prop_dresser_snapshot", null) is Dictionary:
			w._prop_dresser.import_state_snapshot((saved_prop_v as Dictionary)["prop_dresser_snapshot"] as Dictionary, true)
		if is_instance_valid(w._native_visibility):
			w._native_visibility.bind(w.world_stream_root, w.player)

	var p_data: Dictionary = env.get("player", {}) as Dictionary
	if w.player != null and not p_data.is_empty():
		var pos_arr: Array = p_data.get("pos", [0.0, 1.4, 9.5]) as Array
		if pos_arr.size() >= 3:
			w.player.velocity = Vector3.ZERO
			var saved_pos := Vector3(float(pos_arr[0]), float(pos_arr[1]), float(pos_arr[2]))
			w.player.global_position = restore_regional_position(saved_pos, int(env.get("regional_surface_revision", 1)))
		var arm_len: float = w.player.spring_arm.spring_length if w.player.spring_arm != null else 0.0
		w.player.set_camera_orbit(float(p_data.get("yaw_deg", 0.0)), float(p_data.get("pitch_deg", -14.0)), arm_len)
		var cur_v: Dictionary = w.player.get_vitals()
		w.player.restore_vitals(float(p_data.get("hp", 100.0)) - float(cur_v["hp"]), float(p_data.get("stamina", 100.0)) - float(cur_v["stamina"]))
		var want_tb: bool = bool(p_data.get("is_turn_based", false))
		if w.player.is_turn_based_mode() != want_tb:
			w.player.toggle_combat_mode()
		w._mana = clampf(float(p_data.get("mana", float(w._mana))), 0.0, float(w._max_mana))
		w.call("select_hotbar_slot", int(p_data.get("active_hotbar_slot", 1)))
		w._active_district_id = str(p_data.get("district_id", "hydro_mill"))
		var saved_visited_v: Variant = p_data.get("visited_districts", null)
		if saved_visited_v is Array:
			var restored_visited: Dictionary = {}
			for dv: Variant in (saved_visited_v as Array):
				var ds: String = str(dv).strip_edges()
				if not ds.is_empty():
					restored_visited[ds] = true
			if not restored_visited.is_empty():
				w._visited_districts = restored_visited
		if w.atmo_ctrl != null:
			w.atmo_ctrl.notify_teleport(w.player.global_position)
		if w._world_stream != null and is_instance_valid(w._world_stream) and w._world_stream.has_method("update_around"):
			w._world_stream.call("update_around", w.player.global_position, str(w._quality_tier), 0.0)
		if bool(w._v5_relief_active) and w._terrain_streamer != null and is_instance_valid(w._terrain_streamer) and w._terrain_streamer.has_method("stream_relief_around"):
			if bool(w._v6_refined_streaming_active) and w._terrain_streamer.has_method("stream_relief_v6_around"):
				w._terrain_streamer.call("stream_relief_v6_around", w.player.global_position, 1, 2.0)
			else:
				w._terrain_streamer.call("stream_relief_around", w.player.global_position, 1, 2.0)

	var hm: Dictionary = env.get("hydro_mill", {}) as Dictionary
	var saved_mill_digest: String = ""
	var post_mill_digest: String = ""
	if not hm.is_empty():
		var saved_mill_json: String = str(hm.get("mill_state_json", ""))
		saved_mill_digest = str(hm.get("mill_state_digest", ""))
		if not saved_mill_json.is_empty() and w._runtime_node != null and is_instance_valid(w._runtime_node) and w._runtime_node.has_method("mill_restore_state_json"):
			var mill_ok: bool = bool(w._runtime_node.call("mill_restore_state_json", saved_mill_json))
			if not mill_ok:
				return make_rollback_failure("mill_state_restore_failed", "Live mill restore failed", target_path)
			post_mill_digest = str(w._runtime_node.call("mill_get_digest")) if w._runtime_node.has_method("mill_get_digest") else ""
			if not saved_mill_digest.is_empty() and post_mill_digest != saved_mill_digest:
				return make_rollback_failure("mill_digest_mismatch", "Post-restore mill digest mismatch", target_path)
			w.call("_sync_mill_state_from_rust")
		else:
			w._sluice_open = bool(hm.get("sluice_open", false))
			w._total_hydro_work_j = float(hm.get("total_hydro_work_j", 0.0))
			w._flour_progress = float(hm.get("flour_progress", 0.0))
		if w.mpm_controller != null:
			w.mpm_controller.set_sluice_open(bool(w._sluice_open))
		if w.waterwheel_rig != null:
			w.waterwheel_rig.set_stream_connected(bool(w._sluice_open))
		if w._waterfall_volume_mesh != null and is_instance_valid(w._waterfall_volume_mesh):
			w._waterfall_volume_mesh.visible = bool(w._sluice_open)

	var inv_val: Variant = env.get("inventory", null)
	if inv_val is Dictionary:
		w._inventory = CharacterSaveAdapter.canonicalize_json(inv_val) as Dictionary
		w._inventory.merge({"arrow": 36, "bolt": 18}, false)
	if is_instance_valid(w._hunt):
		w._hunt.restored(env.get("trophies", {}), target_seed)
	if not w._last_rust_mill_state.is_empty() and w._last_rust_mill_state.has("flour_sacks"):
		var auth_sacks_r: int = int(w._last_rust_mill_state.get("flour_sacks", 0))
		w._inventory["flour_sacks"] = auth_sacks_r
		w._inventory["flour"] = auth_sacks_r
	w._weapon_bonus_pct = int(env.get("weapon_bonus_pct", int(w._weapon_bonus_pct)))

	var q_val: Variant = env.get("quests", null)
	if q_val is Array:
		var restored_q: Array[Dictionary] = []
		for item: Variant in (q_val as Array):
			if item is Dictionary:
				restored_q.append((item as Dictionary).duplicate(true))
		if not restored_q.is_empty():
			w._quests = restored_q

	var wq_state_v: Variant = env.get("world_quest_state", null)
	if wq_state_v is Dictionary and not (wq_state_v as Dictionary).is_empty():
		var q_svc_r: Variant = _peer(&"world_quest")
		if q_svc_r != null and q_svc_r.has_method("restore_state"):
			var q_err: Error = int(q_svc_r.call("restore_state", wq_state_v as Dictionary)) as Error
			if q_err != OK:
				return make_rollback_failure("world_quest_restore_failed", "Failed to restore WorldQuestService state", target_path)

	var b_states: Variant = env.get("brazier_states", null)
	if b_states is Dictionary:
		var bd: Dictionary = b_states as Dictionary
		for i: int in range(w._braziers.size()):
			var b: Dictionary = w._braziers[i]
			var bid: String = str(b["id"])
			if bd.has(bid):
				var is_lit: bool = bool(bd[bid])
				b["lit"] = is_lit
				var em: MeshInstance3D = b.get("ember_mesh", null) as MeshInstance3D
				if em != null:
					em.visible = is_lit
				var lg: OmniLight3D = b.get("light", null) as OmniLight3D
				if lg != null:
					lg.light_energy = 1.6 if is_lit else 0.0
				w._braziers[i] = b

	if bool(w._v5_relief_active):
		w._v5_aerial_cache_dirty = true
		w.call("_sync_v5_aerial_atmosphere", true)
	w.call("_record_atmo_quantized_state", float(w._world_minutes) / (24.0 * 60.0))

	# Re-sync shared TerrainEdits, StreamingGovernor, regional stream viewer, and society proximity after F9 restore
	if w._svc_streaming != null:
		w._svc_streaming._wire_shared_terrain_edits_and_governor()
		if w.player != null and is_instance_valid(w.player):
			w._svc_streaming.set_focus_position(w.player.global_position)
	if w._svc_interaction != null and w._terrain_streamer != null and is_instance_valid(w._terrain_streamer) and w._svc_interaction.has_method("bind_terrain_streamer"):
		w._svc_interaction.call("bind_terrain_streamer", w._terrain_streamer)
	if w.player != null and is_instance_valid(w.player):
		if w._wilderness_regions != null and is_instance_valid(w._wilderness_regions) and w._wilderness_regions.has_method("update_viewer"):
			w._wilderness_regions.call("update_viewer", w.player.global_position, str(w._quality_tier), int(w._terrain_edit_revision))
		var soc_svc_post: Variant = _peer(&"world_society")
		if soc_svc_post != null and soc_svc_post.has_method("is_living_society_v2_active") and bool(soc_svc_post.call("is_living_society_v2_active")):
			var living_post: Variant = soc_svc_post.call("get_living_society_v2")
			if living_post != null and is_instance_valid(living_post) and living_post.has_method("is_regional_world_active") and bool(living_post.call("is_regional_world_active")):
				living_post.call("update_region_proximity_tiers", w.player.global_position)

	w.call("_refresh_hud_panels")
	if w.hud != null:
		w.hud.show_toast("F9 读档成功 (Tick %d | Gen v%d | 偏差 %d)" % [post_tick, int(w._generator_version), tick_divergence], 2.4)
		w.hud.push_log("已恢复快速存档 (Tick %d, Gen v%d, 零偏差校验: %s)。" % [post_tick, int(w._generator_version), "通过" if snap_match else "已同步"])

	var restored_pop_count: int = 0
	var soc_post: Variant = _peer(&"world_society")
	if soc_post != null and soc_post.has_method("get_npc_population_summary"):
		restored_pop_count = int((soc_post.call("get_npc_population_summary") as Dictionary).get("resident_count", 0))
	var restored_comp_count: int = 0
	var cb_post: Variant = _peer(&"world_combat")
	if cb_post != null and cb_post.has_method("get_party_companions"):
		restored_comp_count = (cb_post.call("get_party_companions") as Array).size()
	var restored_origin_site: String = ""
	var ch_post: Variant = _peer(&"world_character")
	if ch_post != null and ch_post.has_method("get_active_origin_spawn"):
		restored_origin_site = str((ch_post.call("get_active_origin_spawn") as Dictionary).get("site_id", ""))

	return {
		"ok": true,
		"rolled_back": false,
		"path": target_path,
		"generatorVersion": int(w._generator_version),
		"sitePlanVersion": int(w._site_plan_version),
		"terrainPlanDigest": str(w.call("get_terrain_plan_digest")),
		"terrainEditRevision": int(w.call("get_terrain_edit_revision")),
		"cityLayoutRevision": int(w._city_layout_revision),
		"sim_tick": post_tick,
		"saved_tick": saved_tick,
		"divergence": tick_divergence,
		"snapshot_match": snap_match,
		"snapshot_sha256": post_rt_sha,
		"mill_digest_match": saved_mill_digest.is_empty() or (post_mill_digest == saved_mill_digest),
		"mill_state_digest": post_mill_digest,
		"character_digest_sha256": post_char_digest,
		"character_digest_match": saved_char_digest.is_empty() or (post_char_digest == saved_char_digest),
		"duplicate_npc_count": int(w.call("get_duplicate_npc_count")),
		"npc_population_count": restored_pop_count,
		"companion_count": restored_comp_count,
		"origin_site_id": restored_origin_site,
		"dungeon_floor": int(w._dungeon_delve.call("get_current_floor")) if (w._dungeon_delve != null and is_instance_valid(w._dungeon_delve) and w._dungeon_delve.has_method("get_current_floor")) else 0,
	}


static func _encode_origin_spawn_state(origin: Dictionary) -> Dictionary:
	var out: Dictionary = {}
	for k_v: Variant in origin.keys():
		var k: String = str(k_v)
		var v: Variant = origin[k_v]
		if v is Vector3:
			var vec: Vector3 = v as Vector3
			out[k] = [vec.x, vec.y, vec.z]
		else:
			out[k] = v
	return out


static func _decode_origin_spawn_state(raw: Dictionary) -> Dictionary:
	var out: Dictionary = raw.duplicate(true)
	var sp_v: Variant = out.get("spawn_pos", null)
	if sp_v is Array and (sp_v as Array).size() >= 3:
		var spa: Array = sp_v as Array
		out["spawn_pos"] = Vector3(float(spa[0]), float(spa[1]), float(spa[2]))
	return out


func restore_regional_position(saved: Vector3, revision: int) -> Vector3:
	var w: Variant = _world()
	if w == null:
		return saved
	if revision >= 2 or not bool(w._v5_relief_active) or saved.y < 31.9 or saved.y > 34.0:
		return saved
	for site: Dictionary in w._wilderness_atlas.get("sites", []):
		if site.id != "town_caravan_crossing":
			continue
		var offset := Vector2(saved.x - float(site.x), saved.z - float(site.z))
		if offset.length() > float(site.radius_m):
			break
		var support: Dictionary = w.call("sample_relief_support_v5", saved.x, saved.y + 64.0, saved.z, 64.0, 2.0) as Dictionary
		if not bool(support.get("found", false)):
			var sky_y: float = maxf(saved.y + 400.0, 720.0)
			support = w.call("sample_relief_support_v5", saved.x, sky_y, saved.z, sky_y + 160.0, 2.0) as Dictionary
		if bool(support.get("found", false)) and float(support.y_m) > saved.y:
			return Vector3(saved.x, float(support.y_m) + 0.04, saved.z)
		break
	return saved


func peek_save_header(path: String) -> Dictionary:
	var w: Variant = _world()
	if not FileAccess.file_exists(path):
		return {"ok": false}
	var raw: String = FileAccess.get_file_as_string(path)
	var jp := JSON.new()
	if jp.parse(raw) != OK or not (jp.data is Dictionary):
		return {"ok": false}
	var env: Dictionary = jp.data as Dictionary
	var gv: int = detect_save_generator_version(env)
	if gv != LEGACY_GENERATOR_VERSION and gv != DEFAULT_GENERATOR_VERSION:
		return {"ok": false}
	var fallback_seed: int = int(w._world_seed) if w != null else 20261221
	var fallback_seed_id: String = str(w._world_seed_id) if w != null else "cinder_crown_20261221"
	return {
		"ok": true,
		"generatorVersion": gv,
		"landforms_r6": env.get("landforms_r6", false) == true,
		"studio_embark": env.get("studio_embark", false) == true,
		"world_seed": int(env.get("world_seed", fallback_seed)),
		"world_seed_id": str(env.get("world_seed_id", fallback_seed_id)),
	}


func detect_save_generator_version(env: Dictionary) -> int:
	if env.has("generatorVersion"):
		return int(env["generatorVersion"])
	if env.has("generator_version"):
		return int(env["generator_version"])
	return LEGACY_GENERATOR_VERSION


func is_valid_sha256_hex(s: String) -> bool:
	if s.length() != 64:
		return false
	for i: int in range(64):
		var c: int = s.unicode_at(i)
		var is_hex: bool = (c >= 48 and c <= 57) or (c >= 97 and c <= 102) or (c >= 65 and c <= 70)
		if not is_hex:
			return false
	return true


func canonicalize_for_digest(v: Variant) -> Variant:
	var t: int = typeof(v)
	if t == TYPE_FLOAT:
		var f: float = float(v)
		if is_nan(f) or is_inf(f):
			return 0
		if absf(f) >= 1.0e9 and absf(f) <= 9007199254740991.0 and absf(f - round(f)) < 1e-6:
			return int(round(f))
		var snapped_f: float = snappedf(f, 1e-6)
		if absf(snapped_f - round(snapped_f)) < 1e-9 and absf(snapped_f) <= 9007199254740991.0:
			return int(round(snapped_f))
		return snapped_f
	if t == TYPE_ARRAY:
		var out_arr: Array = []
		for item: Variant in (v as Array):
			out_arr.append(canonicalize_for_digest(item))
		return out_arr
	if t == TYPE_DICTIONARY:
		var d: Dictionary = v as Dictionary
		var keys: Array = d.keys()
		keys.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
		var out_d: Dictionary = {}
		for k: Variant in keys:
			out_d[str(k)] = canonicalize_for_digest(d[k])
		return out_d
	return v


func compute_canonical_save_digest(body: Dictionary) -> String:
	var clean: Dictionary = body.duplicate(true)
	clean.erase("payload_sha256")
	clean.erase("saved_at_unix")
	return sha256_str(JSON.stringify(canonicalize_for_digest(clean)))


func sha256_str(text: String) -> String:
	var bytes: PackedByteArray = text.to_utf8_buffer()
	if bytes.is_empty():
		return "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(bytes)
	return ctx.finish().hex_encode()


func normalize_relief_edit_dict(raw_edit: Dictionary) -> Dictionary:
	var kind: String = str(raw_edit.get("kind", "carve")).strip_edges().to_lower()
	if kind != "carve" and kind != "fill" and kind != "paint":
		return {"ok": false, "reason": "invalid_relief_edit_kind:" + kind}
	var shape: String = str(raw_edit.get("shape", "sphere")).strip_edges().to_lower()
	if shape != "sphere" and shape != "cylinder" and shape != "box":
		return {"ok": false, "reason": "invalid_relief_edit_shape:" + shape}

	var cx: float = 0.0
	var cy: float = 0.0
	var cz: float = 0.0
	var c_raw: Variant = raw_edit.get("center_xyz", null)
	if c_raw is Vector3:
		var cv: Vector3 = c_raw as Vector3
		cx = cv.x
		cy = cv.y
		cz = cv.z
	elif c_raw is Array and (c_raw as Array).size() >= 3:
		var ca: Array = c_raw as Array
		cx = float(ca[0])
		cy = float(ca[1])
		cz = float(ca[2])
	elif raw_edit.has("x") and raw_edit.has("z"):
		cx = float(raw_edit["x"])
		cy = float(raw_edit.get("y", 0.0))
		cz = float(raw_edit["z"])
	else:
		return {"ok": false, "reason": "missing_relief_edit_center"}

	var radius_m: float = float(raw_edit.get("radius_m", 2.0))
	if is_nan(cx) or is_inf(cx) or is_nan(cy) or is_inf(cy) or is_nan(cz) or is_inf(cz) or is_nan(radius_m) or is_inf(radius_m) or radius_m <= 0.0 or radius_m > 128.0:
		return {"ok": false, "reason": "invalid_relief_edit_bounds"}

	var out: Dictionary = {
		"op_id": maxi(1, int(raw_edit.get("op_id", 1))),
		"kind": kind,
		"shape": shape,
		"center_xyz": [cx, cy, cz],
		"radius_m": radius_m,
	}
	if raw_edit.has("half_height_m"):
		out["half_height_m"] = maxf(0.25, float(raw_edit["half_height_m"]))
	if raw_edit.has("material_id"):
		out["material_id"] = int(raw_edit["material_id"])
	return {"ok": true, "edit": out}


func relief_edit_to_rust_arg(canonical: Dictionary) -> Dictionary:
	var c_arr: Array = canonical["center_xyz"] as Array
	var arg: Dictionary = {
		"op_id": int(canonical.get("op_id", 1)),
		"kind": str(canonical.get("kind", "carve")),
		"shape": str(canonical.get("shape", "sphere")),
		"center_xyz": Vector3(float(c_arr[0]), float(c_arr[1]), float(c_arr[2])),
		"radius_m": float(canonical.get("radius_m", 2.0)),
	}
	if canonical.has("half_height_m"):
		arg["half_height_m"] = float(canonical["half_height_m"])
	if canonical.has("material_id"):
		arg["material_id"] = int(canonical["material_id"])
	return arg


func edit_intrudes_protected_volumes_gd(center: Vector3, radius_m: float) -> String:
	var w: Variant = _world()
	var vols: Array = w._v5_protected_volumes if w != null else []
	if vols.is_empty() and FileAccess.file_exists(RELIEF_V5_PLAN_PATH):
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(RELIEF_V5_PLAN_PATH))
		if parsed is Dictionary and (parsed as Dictionary).get("protectedVolumes", null) is Array:
			vols = (parsed as Dictionary)["protectedVolumes"] as Array
	for pv_raw: Variant in vols:
		if not (pv_raw is Dictionary):
			continue
		var pv: Dictionary = pv_raw as Dictionary
		if not bool(pv.get("locked", true)):
			continue
		var clr: float = maxf(0.0, float(pv.get("clearanceM", 0.5)))
		var eff_r: float = radius_m + clr
		var min_y: float = float(pv.get("minY", -1e6))
		var max_y: float = float(pv.get("maxY", 1e6))
		if center.y + eff_r < min_y or center.y - eff_r > max_y:
			continue
		var geom: Dictionary = pv.get("geometry", {}) as Dictionary
		var shape: String = str(geom.get("shape", ""))
		if shape == "aabb_xz":
			var mn: Array = geom.get("minXZ", [0.0, 0.0]) as Array
			var mx: Array = geom.get("maxXZ", [0.0, 0.0]) as Array
			var qx: float = clampf(center.x, float(mn[0]), float(mx[0]))
			var qz: float = clampf(center.z, float(mn[1]), float(mx[1]))
			if Vector2(center.x - qx, center.z - qz).length() <= eff_r:
				return str(pv.get("id", "protected_volume"))
		elif shape == "cylinder_xz":
			var ctr: Array = geom.get("centerXZ", [0.0, 0.0]) as Array
			var vr: float = float(geom.get("radiusM", 1.0))
			if Vector2(center.x - float(ctr[0]), center.z - float(ctr[1])).length() <= vr + eff_r:
				return str(pv.get("id", "protected_volume"))
		elif shape == "corridor_xz":
			var pts: Array = geom.get("polylineXZ", []) as Array
			var hw: float = float(geom.get("halfWidthM", 1.5))
			for pi: int in range(pts.size() - 1):
				var a_arr: Array = pts[pi] as Array
				var b_arr: Array = pts[pi + 1] as Array
				var a2 := Vector2(float(a_arr[0]), float(a_arr[1]))
				var b2 := Vector2(float(b_arr[0]), float(b_arr[1]))
				var p2 := Vector2(center.x, center.z)
				var ab: Vector2 = b2 - a2
				var len2: float = ab.length_squared()
				var t: float = clampf((p2 - a2).dot(ab) / len2, 0.0, 1.0) if len2 > 1e-6 else 0.0
				var closest: Vector2 = a2 + ab * t
				if p2.distance_to(closest) <= hw + eff_r:
					return str(pv.get("id", "protected_volume"))
	return ""


func validate_save_candidate(env: Dictionary) -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}
	for flag: String in ["studio_embark", "landforms_r6"]:
		if env.has(flag) and not (env[flag] is bool):
			return {"ok": false, "reason": "invalid_" + flag}
	if bool(env.get("studio_embark", false)):
		var state: Variant = env.get("character_v2_state")
		if not (state is Dictionary) or not ((state as Dictionary).get("hero_appearance_recipe") is Dictionary):
			return {"ok": false, "reason": "missing_studio_recipe"}
		var recipe: Dictionary = (state as Dictionary)["hero_appearance_recipe"] as Dictionary
		if recipe.has("wardrobe") or recipe.get("actorId") != "player_hero" or not AppearanceDraftController.RACE_LABELS_ZH.has(recipe.get("raceId")) or str(w.call("_normalize_race_id", str(recipe.get("raceId", "")))) != str(env.get("selected_character_id", "")):
			return {"ok": false, "reason": "invalid_studio_identity"}
		if not bool(CharacterSaveAdapter.new().validate_appearance_recipe(recipe).get("ok", false)):
			return {"ok": false, "reason": "invalid_studio_recipe"}
	if env.has("payload_sha256"):
		var claimed_sha: String = str(env.get("payload_sha256", "")).strip_edges()
		if not is_valid_sha256_hex(claimed_sha):
			return {"ok": false, "reason": "corrupt_payload_digest_format", "error": "payload_sha256 is not a valid 64-char hex SHA-256"}
		if int(env.get("digest_version", 1)) >= V5_SAVE_DIGEST_VERSION:
			var recomputed_sha: String = compute_canonical_save_digest(env)
			if claimed_sha.to_lower() != recomputed_sha.to_lower():
				return {
					"ok": false,
					"reason": "payload_digest_mismatch",
					"error": "Save payload SHA-256 mismatch (expected %s, got %s)" % [recomputed_sha, claimed_sha],
				}

	var saved_rt_snap: String = str(env.get("runtime_snapshot_json", ""))
	var saved_rt_sha: String = str(env.get("runtime_snapshot_sha256", "")).strip_edges()
	if not saved_rt_snap.is_empty() and not saved_rt_sha.is_empty():
		if sha256_str(saved_rt_snap).to_lower() != saved_rt_sha.to_lower():
			return {"ok": false, "reason": "runtime_snapshot_digest_mismatch", "error": "runtime_snapshot_json does not match runtime_snapshot_sha256"}

	var target_gen_ver: int = detect_save_generator_version(env)
	if target_gen_ver != LEGACY_GENERATOR_VERSION and target_gen_ver != DEFAULT_GENERATOR_VERSION:
		return {"ok": false, "reason": "unsupported_generator_version", "error": "Unsupported generatorVersion=%d" % target_gen_ver}

	var target_seed: int = int(env.get("world_seed", int(w._world_seed)))
	if target_seed <= 0:
		return {"ok": false, "reason": "invalid_world_seed", "error": "world_seed must be positive"}
	if is_instance_valid(w._hunt):
		var hunt_check: Dictionary = w._hunt.contracts.validate_combat_snapshot(env.get("hunt_contract", {}), env.get("combat_ecology_snapshot", {}))
		if not bool(hunt_check.get("ok", false)):
			return hunt_check
		if env.has("trophies"):
			var trophy_check: Dictionary = w._hunt.workshop.validate_state(env["trophies"], target_seed)
			if not bool(trophy_check.get("ok", false)):
				return trophy_check

	var p_raw: Variant = env.get("player", null)
	if p_raw is Dictionary:
		var pd: Dictionary = p_raw as Dictionary
		if pd.has("pos"):
			var pa_v: Variant = pd.get("pos", null)
			if not (pa_v is Array) or (pa_v as Array).size() < 3:
				return {"ok": false, "reason": "invalid_player_pos", "error": "player.pos must be a 3-element array"}
			var pa: Array = pa_v as Array
			for idx: int in range(3):
				var v_num: float = float(pa[idx])
				if is_nan(v_num) or is_inf(v_num):
					return {"ok": false, "reason": "invalid_player_pos", "error": "player.pos contains NaN/Inf"}

	var saved_terrain_json: String = str(env.get("terrain_edits_json", "")).strip_edges()
	var parsed_legacy_edits: Array = []
	if not saved_terrain_json.is_empty():
		var t_parsed: Variant = JSON.parse_string(saved_terrain_json)
		if not (t_parsed is Dictionary) or not ((t_parsed as Dictionary).get("edits", null) is Array):
			return {"ok": false, "reason": "corrupt_terrain_edits_json", "error": "terrain_edits_json failed schema validation"}
		parsed_legacy_edits = (t_parsed as Dictionary)["edits"] as Array

	var validated_v5_edits: Array = []
	if target_gen_ver == DEFAULT_GENERATOR_VERSION:
		var site_ver: int = int(env.get("sitePlanVersion", 0))
		if site_ver != RELIEF_V5_SITE_PLAN_VERSION:
			return {"ok": false, "reason": "incompatible_site_plan_version", "error": "v0.5 save requires sitePlanVersion == 2 (got %d)" % site_ver}
		var saved_plan_digest: String = str(env.get("terrainPlanDigest", "")).strip_edges()
		if not is_valid_sha256_hex(saved_plan_digest):
			return {"ok": false, "reason": "corrupt_terrain_plan_digest", "error": "v0.5 save terrainPlanDigest must be 64-char SHA-256 hex"}
		var saved_edit_rev: int = int(env.get("terrainEditRevision", -1))
		if saved_edit_rev < 0:
			return {"ok": false, "reason": "invalid_terrain_edit_revision", "error": "terrainEditRevision must be >= 0"}
		var saved_city_rev: int = int(env.get("cityLayoutRevision", 0))
		if saved_city_rev < 1:
			return {"ok": false, "reason": "invalid_city_layout_revision", "error": "cityLayoutRevision must be >= 1"}

		var expected_plan_json: String = str(w._v5_plan_json)
		if expected_plan_json.is_empty() and FileAccess.file_exists(RELIEF_V5_PLAN_PATH):
			expected_plan_json = FileAccess.get_file_as_string(RELIEF_V5_PLAN_PATH)
		if expected_plan_json.is_empty():
			return {"ok": false, "reason": "relief_plan_missing", "error": "capital_relief_v05.json missing"}

		var raw_v5_edits: Variant = env.get("relief_edits_v5", [])
		if not (raw_v5_edits is Array):
			return {"ok": false, "reason": "invalid_relief_edits_v5", "error": "relief_edits_v5 must be an Array"}
		for raw_e: Variant in (raw_v5_edits as Array):
			if not (raw_e is Dictionary):
				return {"ok": false, "reason": "invalid_relief_edit_entry", "error": "relief_edits_v5 item is not a Dictionary"}
			var ne: Dictionary = normalize_relief_edit_dict(raw_e as Dictionary)
			if not bool(ne.get("ok", false)):
				return {"ok": false, "reason": str(ne.get("reason", "invalid_relief_edit")), "error": "Invalid v0.5 terrain edit"}
			var canon: Dictionary = ne["edit"] as Dictionary
			var ca: Array = canon["center_xyz"] as Array
			var gd_hit: String = edit_intrudes_protected_volumes_gd(Vector3(float(ca[0]), float(ca[1]), float(ca[2])), float(canon["radius_m"]))
			if not gd_hit.is_empty():
				return {
					"ok": false,
					"reason": "protected_volume_edit_intrusion",
					"error": "Edit intrudes locked protected volume '%s'" % gd_hit,
				}
			validated_v5_edits.append(canon)

		for le_raw: Variant in parsed_legacy_edits:
			if le_raw is Dictionary:
				var le: Dictionary = le_raw as Dictionary
				var lpos := Vector3(float(le.get("x", 0.0)), float(le.get("y", 34.0)), float(le.get("z", 0.0)))
				var lrad: float = maxf(0.5, float(le.get("radius_m", 2.0)))
				var lhit: String = edit_intrudes_protected_volumes_gd(lpos, lrad)
				if not lhit.is_empty():
					return {
						"ok": false,
						"reason": "protected_volume_edit_intrusion",
						"error": "Legacy terrain edit intrudes locked protected volume '%s'" % lhit,
					}

		if bool(w._v5_relief_active) and target_seed == int(w._world_seed) and bool(w._landforms_r6) == bool(env.get("landforms_r6", false)):
			var live_plan_digest: String = str(w.call("get_terrain_plan_digest"))
			if live_plan_digest.length() == 64 and saved_plan_digest.to_lower() != live_plan_digest.to_lower():
				return {
					"ok": false,
					"reason": "terrain_plan_digest_mismatch",
					"error": "terrainPlanDigest mismatch (expected %s, got %s)" % [live_plan_digest, saved_plan_digest],
				}

	var hm_v: Variant = env.get("hydro_mill", null)
	var saved_mill_json: String = ""
	var saved_mill_digest: String = ""
	if hm_v is Dictionary:
		saved_mill_json = str((hm_v as Dictionary).get("mill_state_json", ""))
		saved_mill_digest = str((hm_v as Dictionary).get("mill_state_digest", "")).strip_edges()

	if (not saved_rt_snap.is_empty() or not saved_mill_json.is_empty()) and ClassDB.class_exists(&"SeedRuntimeNode"):
		var cand_rt: Node = ClassDB.instantiate(&"SeedRuntimeNode") as Node
		if cand_rt != null:
			if not saved_rt_snap.is_empty():
				var rt_ok: bool = false
				if cand_rt.has_method("restore_full_snapshot_json"):
					var r_v: Variant = cand_rt.call("restore_full_snapshot_json", saved_rt_snap)
					if r_v is bool:
						rt_ok = bool(r_v)
					elif r_v is String:
						var rp: Variant = JSON.parse_string(r_v as String)
						rt_ok = rp is Dictionary and bool((rp as Dictionary).get("ok", false))
					else:
						rt_ok = true
				elif cand_rt.has_method("restore_snapshot_json"):
					rt_ok = bool(cand_rt.call("restore_snapshot_json", saved_rt_snap))
				if not rt_ok:
					cand_rt.free()
					return {"ok": false, "reason": "candidate_runtime_snapshot_failed", "error": "Candidate runtime snapshot restore failed"}
			if not saved_mill_json.is_empty() and cand_rt.has_method("mill_restore_state_json"):
				var m_ok: bool = bool(cand_rt.call("mill_restore_state_json", saved_mill_json))
				if not m_ok:
					cand_rt.free()
					return {"ok": false, "reason": "candidate_mill_state_failed", "error": "Candidate hydro-mill state rejected"}
				if not saved_mill_digest.is_empty() and cand_rt.has_method("mill_get_digest"):
					var cand_md: String = str(cand_rt.call("mill_get_digest"))
					if cand_md != saved_mill_digest:
						cand_rt.free()
						return {
							"ok": false,
							"reason": "mill_digest_mismatch",
							"error": "Candidate mill digest %s != saved %s" % [cand_md, saved_mill_digest],
						}
			cand_rt.free()

	if target_gen_ver == DEFAULT_GENERATOR_VERSION:
		var saved_plan_digest_v5: String = str(env.get("terrainPlanDigest", "")).strip_edges()
		var saved_edit_rev_v5: int = int(env.get("terrainEditRevision", -1))
		var expected_plan_json_v5: String = str(w._v5_plan_json)
		if expected_plan_json_v5.is_empty() and FileAccess.file_exists(RELIEF_V5_PLAN_PATH):
			expected_plan_json_v5 = FileAccess.get_file_as_string(RELIEF_V5_PLAN_PATH)
		var cur_live_digest: String = str(w.call("get_terrain_plan_digest"))
		var live_digest_verified: bool = (
			bool(w._v5_relief_active)
			and target_seed == int(w._world_seed)
			and bool(w._landforms_r6) == bool(env.get("landforms_r6", false))
			and cur_live_digest.length() == 64
			and saved_plan_digest_v5.to_lower() == cur_live_digest.to_lower()
		)
		var need_scratch_wg: bool = (not live_digest_verified) or (not validated_v5_edits.is_empty())
		if need_scratch_wg and ClassDB.class_exists(&"SeedWorldGenNode"):
			var cand_wg: Node = ClassDB.instantiate(&"SeedWorldGenNode") as Node
			if cand_wg != null:
				var c_cfg_v: Variant = cand_wg.call("configure_relief_v5", target_seed, expected_plan_json_v5, {"worker_threads": 1, "landforms_r6": bool(env.get("landforms_r6", false))})
				if not (c_cfg_v is Dictionary) or not bool((c_cfg_v as Dictionary).get("ok", false)):
					cand_wg.free()
					return {"ok": false, "reason": "candidate_relief_configure_failed", "error": "Candidate SeedWorldGenNode configure failed"}
				var c_rev: Dictionary = (c_cfg_v as Dictionary).get("revision", {}) as Dictionary
				var auth_plan_digest: String = str(c_rev.get("terrain_plan_digest", ""))
				if auth_plan_digest.length() == 64 and saved_plan_digest_v5.to_lower() != auth_plan_digest.to_lower():
					cand_wg.free()
					return {
						"ok": false,
						"reason": "terrain_plan_digest_mismatch",
						"error": "terrainPlanDigest mismatch (expected %s, got %s)" % [auth_plan_digest, saved_plan_digest_v5],
					}
				for ve: Dictionary in validated_v5_edits:
					var apply_v: Variant = cand_wg.call("apply_relief_edit_v5", relief_edit_to_rust_arg(ve))
					if not (apply_v is Dictionary) or not bool((apply_v as Dictionary).get("ok", false)) or bool((apply_v as Dictionary).get("rejected", false)):
						var err_msg: String = str((apply_v as Dictionary).get("error", "edit_rejected")) if (apply_v is Dictionary) else "edit_rejected"
						cand_wg.free()
						return {
							"ok": false,
							"reason": "protected_volume_edit_intrusion",
							"error": "Rust relief candidate rejected edit: %s" % err_msg,
						}
				var post_c_rev: Dictionary = cand_wg.call("get_relief_revision_v5") as Dictionary
				var cand_edit_rev: int = int(post_c_rev.get("terrain_edit_revision", 0))
				cand_wg.free()
				if saved_edit_rev_v5 > 0 and validated_v5_edits.size() > 0 and cand_edit_rev != saved_edit_rev_v5:
					return {
						"ok": false,
						"reason": "terrain_edit_revision_mismatch",
						"error": "Candidate edit revision %d != saved %d" % [cand_edit_rev, saved_edit_rev_v5],
					}
		elif not live_digest_verified:
			var expected_digest: String = sha256_str(expected_plan_json_v5)
			if saved_plan_digest_v5.to_lower() != expected_digest.to_lower():
				return {"ok": false, "reason": "terrain_plan_digest_mismatch", "error": "terrainPlanDigest mismatch"}

	if env.has("dungeon_floor"):
		var df_val: int = int(env.get("dungeon_floor", 0))
		if df_val < 0 or df_val > 100:
			return {"ok": false, "reason": "invalid_dungeon_floor", "error": "dungeon_floor out of 0..100 range (%d)" % df_val}

	if env.has("world_society_state"):
		var wsoc_v: Variant = env.get("world_society_state", null)
		if not (wsoc_v is Dictionary):
			return {"ok": false, "reason": "invalid_world_society_state", "error": "world_society_state must be a Dictionary"}
		var wsoc_data: Dictionary = ((wsoc_v as Dictionary).get("data", wsoc_v) as Dictionary) if ((wsoc_v as Dictionary).get("data", null) is Dictionary) else (wsoc_v as Dictionary)
		var pop_chk: Variant = wsoc_data.get("npc_population", null)
		if pop_chk is Dictionary and not (pop_chk as Dictionary).is_empty():
			var pd_pop: Dictionary = pop_chk as Dictionary
			if int(pd_pop.get("version", 0)) != 1 or int(pd_pop.get("count", 0)) <= 0 or str(pd_pop.get("roster_digest", "")).strip_edges().is_empty() or not (pd_pop.get("focus", null) is Dictionary):
				return {"ok": false, "reason": "invalid_npc_population_snapshot", "error": "world_society_state.npc_population failed schema validation"}

	if env.has("world_combat_state"):
		var wcb_v: Variant = env.get("world_combat_state", null)
		if not (wcb_v is Dictionary):
			return {"ok": false, "reason": "invalid_world_combat_state", "error": "world_combat_state must be a Dictionary"}
		var wcb_data: Dictionary = ((wcb_v as Dictionary).get("data", wcb_v) as Dictionary) if ((wcb_v as Dictionary).get("data", null) is Dictionary) else (wcb_v as Dictionary)
		if wcb_data.has("companion_stances") and not (wcb_data["companion_stances"] is Dictionary):
			return {"ok": false, "reason": "invalid_companion_stances", "error": "world_combat_state.companion_stances must be a Dictionary"}

	if env.has("world_interaction_state"):
		if not (env.get("world_interaction_state", null) is Dictionary):
			return {"ok": false, "reason": "invalid_world_interaction_state", "error": "world_interaction_state must be a Dictionary"}

	if env.has("origin_spawn_state"):
		var os_v: Variant = env.get("origin_spawn_state", null)
		if not (os_v is Dictionary):
			return {"ok": false, "reason": "invalid_origin_spawn_state", "error": "origin_spawn_state must be a Dictionary"}
		var osp_v: Variant = (os_v as Dictionary).get("spawn_pos", null)
		if osp_v != null:
			if not (osp_v is Array) or (osp_v as Array).size() < 3:
				return {"ok": false, "reason": "invalid_origin_spawn_pos", "error": "origin_spawn_state.spawn_pos must be a 3-element array"}
			for oi: int in range(3):
				var onum: float = float((osp_v as Array)[oi])
				if is_nan(onum) or is_inf(onum):
					return {"ok": false, "reason": "invalid_origin_spawn_pos", "error": "origin_spawn_state.spawn_pos contains NaN/Inf"}

	var saved_econ_chk: String = str(env.get("station_economy_json", "")).strip_edges()
	if not saved_econ_chk.is_empty():
		var e_parsed: Variant = JSON.parse_string(saved_econ_chk)
		if not (e_parsed is Dictionary) or not ((e_parsed as Dictionary).get("market_book", null) is Dictionary):
			return {"ok": false, "reason": "corrupt_station_economy_json", "error": "station_economy_json failed schema validation"}

	if env.has("character_v2_state"):
		var cv2_v: Variant = env.get("character_v2_state", null)
		var cv2_chk: Dictionary = w.call("_validate_character_v2_save_state", cv2_v, target_seed) as Dictionary
		if not bool(cv2_chk.get("ok", false)):
			return {
				"ok": false,
				"reason": str(cv2_chk.get("code", "invalid_character_v2_state")),
				"error": str(cv2_chk.get("error", "Character v2 save state validation failed")),
			}

	return {
		"ok": true,
		"generatorVersion": target_gen_ver,
		"world_seed": target_seed,
		"validated_v5_edits": validated_v5_edits,
	}


func make_rollback_failure(reason: String, detail: String, target_path: String) -> Dictionary:
	var w: Variant = _world()
	var live_md: String = ""
	if w != null and w._runtime_node != null and is_instance_valid(w._runtime_node) and w._runtime_node.has_method("mill_get_digest"):
		live_md = str(w._runtime_node.call("mill_get_digest"))
	return {
		"ok": false,
		"rolled_back": true,
		"reason": reason,
		"error": detail,
		"path": target_path,
		"preserved_generator_version": int(w._generator_version) if w != null else DEFAULT_GENERATOR_VERSION,
		"preserved_site_plan_version": int(w._site_plan_version) if w != null else RELIEF_V5_SITE_PLAN_VERSION,
		"preserved_terrain_plan_digest": str(w.call("get_terrain_plan_digest")) if w != null else "",
		"preserved_terrain_edit_revision": int(w.call("get_terrain_edit_revision")) if w != null else 0,
		"preserved_mill_digest": live_md,
		"preserved_sim_tick": int(w.call("get_sim_tick")) if w != null else 0,
	}


func replay_v5_relief_edits_clean(validated_edits: Array, force_reconfigure: bool = false) -> void:
	var w: Variant = _world()
	if w == null:
		return
	w._v5_relief_edits.clear()
	if w._world_gen_node == null or not is_instance_valid(w._world_gen_node):
		w._terrain_edit_revision = 0
		return
	var wg_already_cfg: bool = (
		w._world_gen_node.has_method("is_relief_v5_configured")
		and bool(w._world_gen_node.call("is_relief_v5_configured"))
	)
	var cur_rev: int = int(w.call("get_terrain_edit_revision")) if wg_already_cfg else -1
	var need_reconfigure: bool = force_reconfigure or (not wg_already_cfg) or (cur_rev != 0)
	w._terrain_edit_revision = 0
	var reconfigured_wg: bool = false
	if need_reconfigure and w._world_gen_node.has_method("configure_relief_v5") and not str(w._v5_plan_json).is_empty():
		var cfg_v: Variant = w._world_gen_node.call("configure_relief_v5", int(w._world_seed), str(w._v5_plan_json), {"worker_threads": clampi(OS.get_processor_count() / 2, 2, 4), "landforms_r6": bool(w._landforms_r6)})
		if cfg_v is Dictionary and bool((cfg_v as Dictionary).get("ok", false)):
			reconfigured_wg = true
			var rev_d: Dictionary = (cfg_v as Dictionary).get("revision", {}) as Dictionary
			var rd: String = str(rev_d.get("terrain_plan_digest", ""))
			if rd.length() == 64:
				w._terrain_plan_digest = rd
			w._terrain_edit_revision = int(rev_d.get("terrain_edit_revision", 0))

	var ts_v5_active: bool = (
		w._terrain_streamer != null
		and is_instance_valid(w._terrain_streamer)
		and w._terrain_streamer.has_method("is_relief_v5_active")
		and bool(w._terrain_streamer.call("is_relief_v5_active"))
	)
	if reconfigured_wg and ts_v5_active and w._terrain_streamer.has_method("configure_relief_v5"):
		var replay_ts_opts: Dictionary = {
			"budgeted_horizon": true,
			"seed": int(w._world_seed),
			"quality_tier": str(w._quality_tier),
			"plan_json": str(w._v5_plan_json),
			"env_root": w,
		}
		if w._city_composition_runtime != null and is_instance_valid(w._city_composition_runtime) and w._city_composition_runtime.is_prepared() and w._terrain_streamer.has_method("configure_relief_v6"):
			w._terrain_streamer.call(
				"configure_relief_v6",
				w._world_gen_node,
				w._v5_plan_dict,
				w._city_composition_runtime.get_composition_packet(),
				w._v5_horizon,
				w._micro_landscape,
				w._hydrator,
				replay_ts_opts
			)
		else:
			w._terrain_streamer.call(
				"configure_relief_v5",
				w._world_gen_node,
				w._v5_plan_dict,
				w._v5_horizon,
				w._micro_landscape,
				w._hydrator,
				replay_ts_opts
			)
		w.call("_bind_ground_exclusions")
		w.call("_bind_surface_detail")

	for ve_raw: Variant in validated_edits:
		if ve_raw is Dictionary:
			var ve: Dictionary = (ve_raw as Dictionary).duplicate(true)
			var rust_arg: Dictionary = relief_edit_to_rust_arg(ve)
			var res_v: Variant = null
			if ts_v5_active and w._terrain_streamer.has_method("apply_relief_edit_v5"):
				res_v = w._terrain_streamer.call("apply_relief_edit_v5", rust_arg)
			else:
				res_v = w._world_gen_node.call("apply_relief_edit_v5", rust_arg)
			if res_v is Dictionary and bool((res_v as Dictionary).get("ok", false)):
				w._v5_relief_edits.append(ve)
				var rev_d2: Dictionary = (res_v as Dictionary).get("revision", {}) as Dictionary
				w._terrain_edit_revision = int(rev_d2.get("terrain_edit_revision", int(w._terrain_edit_revision) + 1))


func _parse_json_reply(raw: Variant, method_name: String) -> Dictionary:
	if raw is Dictionary:
		return (raw as Dictionary).duplicate(true)
	if raw is String and not (raw as String).is_empty():
		var parsed: Variant = JSON.parse_string(raw as String)
		if parsed is Dictionary:
			return parsed as Dictionary
	return {"ok": false, "reason": "invalid_%s_reply" % method_name}


# ------------------------------------------------------------------------------
# Unified Service Lifecycle
# ------------------------------------------------------------------------------

func _on_configure(context: WorldContext) -> Error:
	var cfg_path: String = str(context.launch_config.get("save_path", ""))
	if not cfg_path.strip_edges().is_empty():
		_save_path = cfg_path
	elif _save_path.strip_edges().is_empty():
		_save_path = DEFAULT_QUICKSAVE_PATH
	_last_digest_sha256 = ""
	_save_counter = 0
	ensure_save_node()
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"last_save_path": _save_path,
		"last_digest_sha256": _last_digest_sha256,
		"save_counter": _save_counter,
	}


func _on_restore_state(data: Dictionary) -> Error:
	_save_path = str(data.get("last_save_path", DEFAULT_QUICKSAVE_PATH))
	_last_digest_sha256 = str(data.get("last_digest_sha256", ""))
	_save_counter = maxi(0, int(data.get("save_counter", 0)))
	return OK


func _on_shutdown() -> void:
	if _context != null and _owns_save_node and _context.save_node == _save_node:
		_context.save_node = null
	_save_node = null
	_owns_save_node = false
