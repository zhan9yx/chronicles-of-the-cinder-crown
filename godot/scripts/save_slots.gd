class_name SaveSlots
extends Node

## Local atomic save slot manager and cold-start repair engine
## (Blueprint section 3.5 Seat 412A).
##
## Invariants:
## - stage_save(slot, payload) writes ONLY to <slot>.tmp with SHA-256 checksum;
##   it NEVER mutates the live <slot>.seed file directly.
## - verify_temp(slot) validates magic, schema_version, slot name, and SHA-256 digest.
## - activate(slot) backs up existing <slot>.seed -> <slot>.bak, then atomically
##   renames <slot>.tmp -> <slot>.seed.
## - cold_start_repair(save_dir) cleans up orphaned/truncated .tmp files and recovers
##   corrupted/missing .seed slots from verified .bak files.

const PlayerTheme := preload("res://scripts/player_ui/freeport_player_theme.gd")

const SLOT_MAGIC: String = "SEED_SLOT_V1"
const SLOT_SCHEMA_VERSION: int = 4

var save_dir: String = "user://seed_saves"
var _save_node: Object = null
var _character_adapter: CharacterSaveAdapter = null


func _ready() -> void:
	_bind_optional_save_node()


func _exit_tree() -> void:
	cleanup()


func _bind_optional_save_node() -> void:
	if _save_node == null and ClassDB.class_exists("SeedSaveNode"):
		var inst = ClassDB.instantiate("SeedSaveNode")
		if inst != null:
			_save_node = inst


func cleanup() -> void:
	if _save_node != null and is_instance_valid(_save_node):
		if _save_node is Node:
			(_save_node as Node).free()
	_save_node = null
	_character_adapter = null


func get_character_adapter() -> CharacterSaveAdapter:
	if _character_adapter == null:
		_character_adapter = CharacterSaveAdapter.new()
	return _character_adapter


func _is_valid_slot_name(slot: String) -> bool:
	var s: String = slot.strip_edges()
	if s.is_empty():
		return false
	if s.contains("..") or s.contains("/") or s.contains("\\") or s.contains(":"):
		return false
	return true


func _canonical_json(value: Variant) -> Variant:
	if value is Dictionary:
		var src: Dictionary = value
		var keys: Array = src.keys()
		keys.sort()
		var out: Dictionary = {}
		for k in keys:
			out[k] = _canonical_json(src[k])
		return out
	if value is Array:
		var arr: Array = []
		for item in value:
			arr.append(_canonical_json(item))
		return arr
	if value is float:
		var f: float = value
		if is_finite(f) and f == floor(f) and abs(f) <= 9007199254740991.0:
			return int(f)
	return value


func _sha256_hex(bytes: PackedByteArray) -> String:
	var ctx: HashingContext = HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(bytes)
	var digest: PackedByteArray = ctx.finish()
	return digest.hex_encode()


func _slot_path(dir_path: String, slot: String, ext: String) -> String:
	return dir_path.path_join("%s.%s" % [slot, ext])


func _ensure_dir(dir_path: String) -> Error:
	var abs_path: String = ProjectSettings.globalize_path(dir_path)
	return DirAccess.make_dir_recursive_absolute(abs_path)


func _verify_file(file_path: String, expected_slot: String) -> Dictionary:
	if not FileAccess.file_exists(file_path):
		return {"ok": false, "reason": "file_missing", "path": file_path}

	var raw_text: String = FileAccess.get_file_as_string(file_path)
	if raw_text.is_empty():
		return {"ok": false, "reason": "empty_or_truncated", "path": file_path}

	var json_parser: JSON = JSON.new()
	if json_parser.parse(raw_text) != OK:
		return {"ok": false, "reason": "corrupt_json", "path": file_path}
	var parsed: Variant = json_parser.data
	if not (parsed is Dictionary):
		return {"ok": false, "reason": "corrupt_json", "path": file_path}

	var env: Dictionary = parsed
	if str(env.get("magic", "")) != SLOT_MAGIC:
		return {"ok": false, "reason": "invalid_magic", "path": file_path}
	if int(env.get("schema_version", 0)) != SLOT_SCHEMA_VERSION:
		return {"ok": false, "reason": "unsupported_schema_version", "path": file_path}
	var rec_slot: String = str(env.get("slot", ""))
	if not expected_slot.is_empty() and rec_slot != expected_slot:
		return {"ok": false, "reason": "slot_name_mismatch", "path": file_path}
	if not (env.get("payload", null) is Dictionary):
		return {"ok": false, "reason": "missing_payload", "path": file_path}

	var canonical_payload: Variant = _canonical_json(env["payload"])
	var payload_str: String = JSON.stringify(canonical_payload)
	var payload_bytes: PackedByteArray = payload_str.to_utf8_buffer()
	var actual_sha: String = _sha256_hex(payload_bytes)
	var expected_sha: String = str(env.get("payload_sha256", ""))
	if actual_sha != expected_sha:
		return {
			"ok": false,
			"reason": "checksum_mismatch",
			"expected_sha256": expected_sha,
			"actual_sha256": actual_sha,
			"path": file_path,
		}
	if payload_bytes.size() != int(env.get("payload_bytes", -1)):
		return {
			"ok": false,
			"reason": "byte_length_mismatch",
			"path": file_path,
		}

	return {
		"ok": true,
		"slot": rec_slot,
		"schema_version": SLOT_SCHEMA_VERSION,
		"payload_sha256": actual_sha,
		"payload_bytes": payload_bytes.size(),
		"payload": canonical_payload,
		"path": file_path,
	}


func stage_save(slot: String, payload: Dictionary) -> Dictionary:
	if not _is_valid_slot_name(slot):
		return {"ok": false, "reason": "invalid_slot_name", "slot": slot}

	var mk_err: Error = _ensure_dir(save_dir)
	if mk_err != OK:
		return {"ok": false, "reason": "mkdir_failed", "error_code": mk_err}

	var canonical_payload: Variant = _canonical_json(payload)
	var payload_str: String = JSON.stringify(canonical_payload)
	var payload_bytes: PackedByteArray = payload_str.to_utf8_buffer()
	var sha: String = _sha256_hex(payload_bytes)

	var envelope: Dictionary = {
		"magic": SLOT_MAGIC,
		"schema_version": SLOT_SCHEMA_VERSION,
		"slot": slot,
		"payload_sha256": sha,
		"payload_bytes": payload_bytes.size(),
		"payload": canonical_payload,
	}

	var tmp_path: String = _slot_path(save_dir, slot, "tmp")
	var f: FileAccess = FileAccess.open(tmp_path, FileAccess.WRITE)
	if f == null:
		return {"ok": false, "reason": "temp_open_failed", "path": tmp_path}
	f.store_string(JSON.stringify(envelope))
	f.flush()
	f.close()

	return {
		"ok": true,
		"slot": slot,
		"temp_path": tmp_path,
		"payload_sha256": sha,
		"payload_bytes": payload_bytes.size(),
		"live_mutated": false,
	}


func verify_temp(slot: String) -> Dictionary:
	if not _is_valid_slot_name(slot):
		return {"ok": false, "reason": "invalid_slot_name", "slot": slot}
	var tmp_path: String = _slot_path(save_dir, slot, "tmp")
	return _verify_file(tmp_path, slot)


func activate(slot: String) -> Dictionary:
	if not _is_valid_slot_name(slot):
		return {"ok": false, "reason": "invalid_slot_name", "slot": slot}

	var check: Dictionary = verify_temp(slot)
	if not bool(check.get("ok", false)):
		return {
			"ok": false,
			"slot": slot,
			"reason": "temp_verification_failed",
			"detail": check,
		}

	var tmp_abs: String = ProjectSettings.globalize_path(_slot_path(save_dir, slot, "tmp"))
	var live_path: String = _slot_path(save_dir, slot, "seed")
	var live_abs: String = ProjectSettings.globalize_path(live_path)
	var bak_path: String = _slot_path(save_dir, slot, "bak")
	var bak_abs: String = ProjectSettings.globalize_path(bak_path)

	var backup_created: bool = false
	if FileAccess.file_exists(live_path):
		if FileAccess.file_exists(bak_path):
			DirAccess.remove_absolute(bak_abs)
		var bak_err: Error = DirAccess.rename_absolute(live_abs, bak_abs)
		if bak_err != OK:
			return {"ok": false, "slot": slot, "reason": "backup_rename_failed", "error_code": bak_err}
		backup_created = true

	var swap_err: Error = DirAccess.rename_absolute(tmp_abs, live_abs)
	if swap_err != OK:
		# Roll back backup if atomic swap failed
		if backup_created and FileAccess.file_exists(bak_path):
			DirAccess.rename_absolute(bak_abs, live_abs)
		return {"ok": false, "slot": slot, "reason": "atomic_swap_failed", "error_code": swap_err}

	return {
		"ok": true,
		"slot": slot,
		"live_path": live_path,
		"backup_created": backup_created,
		"payload_sha256": str(check.get("payload_sha256", "")),
	}


func read_slot(slot: String) -> Dictionary:
	if not _is_valid_slot_name(slot):
		return {"ok": false, "reason": "invalid_slot_name", "slot": slot}
	return _verify_file(_slot_path(save_dir, slot, "seed"), slot)


func cold_start_repair(dir_path: String = "") -> Dictionary:
	var target_dir: String = save_dir if dir_path.is_empty() else dir_path
	var abs_dir: String = ProjectSettings.globalize_path(target_dir)
	var da: DirAccess = DirAccess.open(abs_dir)
	if da == null:
		return {
			"ok": true,
			"dir": target_dir,
			"removed_temps": [],
			"recovered_from_backup": [],
			"unrecoverable_slots": [],
		}

	var removed_temps: Array[String] = []
	var recovered_from_backup: Array[String] = []
	var unrecoverable_slots: Array[String] = []
	var candidate_slots: Dictionary = {}

	da.list_dir_begin()
	var fname: String = da.get_next()
	while not fname.is_empty():
		if not da.current_is_dir():
			if fname.ends_with(".tmp"):
				var tmp_abs: String = abs_dir.path_join(fname)
				if DirAccess.remove_absolute(tmp_abs) == OK:
					removed_temps.append(fname)
			elif fname.ends_with(".seed"):
				candidate_slots[fname.trim_suffix(".seed")] = true
			elif fname.ends_with(".bak"):
				candidate_slots[fname.trim_suffix(".bak")] = true
		fname = da.get_next()
	da.list_dir_end()

	var slot_names: Array = candidate_slots.keys()
	slot_names.sort()
	for s_any in slot_names:
		var slot: String = str(s_any)
		var live_path: String = _slot_path(target_dir, slot, "seed")
		var bak_path: String = _slot_path(target_dir, slot, "bak")
		var live_check: Dictionary = _verify_file(live_path, slot)
		if bool(live_check.get("ok", false)):
			continue

		var bak_check: Dictionary = _verify_file(bak_path, slot)
		if bool(bak_check.get("ok", false)):
			var live_abs: String = ProjectSettings.globalize_path(live_path)
			var bak_abs: String = ProjectSettings.globalize_path(bak_path)
			if FileAccess.file_exists(live_path):
				DirAccess.remove_absolute(live_abs)
			if DirAccess.rename_absolute(bak_abs, live_abs) == OK:
				recovered_from_backup.append(slot)
			else:
				unrecoverable_slots.append(slot)
		else:
			unrecoverable_slots.append(slot)

	return {
		"ok": unrecoverable_slots.is_empty(),
		"dir": target_dir,
		"removed_temps": removed_temps,
		"recovered_from_backup": recovered_from_backup,
		"unrecoverable_slots": unrecoverable_slots,
	}


# =============================================================================
# WP-AC29: Versioned v2 Character Save/Load, Slot Isolation & Legacy Migration
# =============================================================================

func save_character_slot(
	slot: String,
	hub: Node = null,
	extra_progress: Dictionary = {},
	adapter: CharacterSaveAdapter = null
) -> Dictionary:
	if not _is_valid_slot_name(slot):
		return {"ok": false, "code": "invalid_slot_name", "reason": "invalid_slot_name", "slot": slot}

	var active_adapter: CharacterSaveAdapter = adapter if adapter != null else get_character_adapter()
	var exported: Dictionary = active_adapter.export_character_snapshot(hub, slot, extra_progress)
	if not bool(exported.get("ok", false)):
		return exported

	var snapshot_payload: Dictionary = exported["snapshot"] as Dictionary
	var staged: Dictionary = stage_save(slot, snapshot_payload)
	if not bool(staged.get("ok", false)):
		return staged

	var verified: Dictionary = verify_temp(slot)
	if not bool(verified.get("ok", false)):
		return {
			"ok": false,
			"code": "temp_verification_failed",
			"reason": "temp_verification_failed",
			"slot": slot,
			"detail": verified,
		}

	var activated: Dictionary = activate(slot)
	if not bool(activated.get("ok", false)):
		return activated

	return {
		"ok": true,
		"slot": slot,
		"character_schema_version": int(exported.get("character_schema_version", CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION)),
		"actor_count": int(exported.get("actor_count", 0)),
		"npc_count": int(exported.get("npc_count", 0)),
		"duplicate_npc_count": int(exported.get("duplicate_npc_count", 0)),
		"character_digest_sha256": str(exported.get("character_digest_sha256", "")),
		"snapshot_digest_sha256": str(exported.get("snapshot_digest_sha256", "")),
		"rust_hub_digest": str(exported.get("rust_hub_digest", "")),
		"payload_sha256": str(activated.get("payload_sha256", "")),
		"backup_created": bool(activated.get("backup_created", false)),
		"live_path": str(activated.get("live_path", "")),
	}


func load_character_slot(
	slot: String,
	hub: Node = null,
	adapter: CharacterSaveAdapter = null
) -> Dictionary:
	if not _is_valid_slot_name(slot):
		return {"ok": false, "code": "invalid_slot_name", "reason": "invalid_slot_name", "slot": slot, "state_mutated": false}

	var active_adapter: CharacterSaveAdapter = adapter if adapter != null else get_character_adapter()
	var live_path: String = _slot_path(save_dir, slot, "seed")
	var slot_read: Dictionary = _verify_file(live_path, slot)

	if bool(slot_read.get("ok", false)):
		var payload: Dictionary = slot_read["payload"] as Dictionary
		var imported: Dictionary = active_adapter.import_character_snapshot(payload, hub)
		if not bool(imported.get("ok", false)):
			imported["slot"] = slot
			return imported
		imported["slot"] = slot
		imported["outer_payload_sha256"] = str(slot_read.get("payload_sha256", ""))
		return imported

	# Support loading raw v0.1-v0.5 legacy JSON files stored directly in <slot>.seed
	# ONLY when outer SEED_SLOT_V1 magic is absent and payload is a legitimate legacy save.
	var fail_reason: String = str(slot_read.get("reason", "read_failed"))
	if fail_reason == "invalid_magic" and FileAccess.file_exists(live_path):
		var raw_text: String = FileAccess.get_file_as_string(live_path)
		var parsed: Variant = JSON.parse_string(raw_text)
		if parsed is Dictionary:
			var raw_dict: Dictionary = parsed as Dictionary
			if not raw_dict.has("magic"):
				var ver: int = CharacterSaveAdapter._extract_character_schema_version(raw_dict)
				if ver > CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION:
					return {
						"ok": false,
						"code": "unsupported_future_schema_version",
						"reason": "unsupported_future_schema_version",
						"slot": slot,
						"found_version": ver,
						"state_mutated": false,
					}
				if CharacterSaveAdapter.is_legacy_payload(raw_dict):
					var mig_import: Dictionary = active_adapter.import_character_snapshot(raw_dict, hub, slot)
					mig_import["slot"] = slot
					return mig_import

	return {
		"ok": false,
		"code": fail_reason,
		"reason": fail_reason,
		"slot": slot,
		"detail": slot_read,
		"state_mutated": false,
	}


func migrate_legacy_save_into_slot(
	slot: String,
	legacy_payload: Dictionary,
	hub: Node = null,
	adapter: CharacterSaveAdapter = null
) -> Dictionary:
	if not _is_valid_slot_name(slot):
		return {"ok": false, "code": "invalid_slot_name", "reason": "invalid_slot_name", "slot": slot, "state_mutated": false}

	var active_adapter: CharacterSaveAdapter = adapter if adapter != null else get_character_adapter()
	var imported: Dictionary = active_adapter.import_character_snapshot(legacy_payload, hub, slot)
	if not bool(imported.get("ok", false)):
		imported["slot"] = slot
		return imported

	var saved: Dictionary = save_character_slot(slot, hub, {}, active_adapter)
	if not bool(saved.get("ok", false)):
		return saved

	var out: Dictionary = imported.duplicate(true)
	out["slot"] = slot
	out["live_path"] = str(saved.get("live_path", ""))
	out["payload_sha256"] = str(saved.get("payload_sha256", ""))
	out["backup_created"] = bool(saved.get("backup_created", false))
	return out


func inspect_character_slot(slot: String, adapter: CharacterSaveAdapter = null) -> Dictionary:
	if not _is_valid_slot_name(slot):
		return {"ok": false, "code": "invalid_slot_name", "slot": slot}
	var slot_read: Dictionary = read_slot(slot)
	if not bool(slot_read.get("ok", false)):
		return {
			"ok": false,
			"code": str(slot_read.get("reason", "read_failed")),
			"slot": slot,
			"detail": slot_read,
		}
	var active_adapter: CharacterSaveAdapter = adapter if adapter != null else get_character_adapter()
	var payload: Dictionary = slot_read["payload"] as Dictionary
	var val_res: Dictionary = active_adapter.validate_v2_snapshot(payload)
	val_res["slot"] = slot
	val_res["outer_payload_sha256"] = str(slot_read.get("payload_sha256", ""))
	return val_res


# =============================================================================
# Unified FreeportPlayerTheme Save-Slot Presentation (Zero Technical Jargon)
# =============================================================================

func describe_slot_for_ui(slot: String) -> Dictionary:
	var slot_label: String = PlayerTheme.humanize_identifier(slot)
	if not _is_valid_slot_name(slot):
		return {
			"slot": slot,
			"slot_label": slot_label,
			"status_label": "无效档案",
			"status_color": PlayerTheme.STATUS_DANGER,
			"summary_line": "档案位不可用",
			"can_load": false,
		}
	var live_path: String = _slot_path(save_dir, slot, "seed")
	if not FileAccess.file_exists(live_path):
		return {
			"slot": slot,
			"slot_label": slot_label,
			"status_label": "空档",
			"status_color": PlayerTheme.MIST,
			"summary_line": "尚未记录旅途",
			"can_load": false,
		}
	var slot_read: Dictionary = read_slot(slot)
	if not bool(slot_read.get("ok", false)):
		return {
			"slot": slot,
			"slot_label": slot_label,
			"status_label": "待修复",
			"status_color": PlayerTheme.STATUS_WARN,
			"summary_line": "存档文件异常",
			"can_load": false,
		}
	var payload: Dictionary = slot_read.get("payload", {}) as Dictionary
	var location: String = str(payload.get("district_label", payload.get("location_label", ""))).strip_edges()
	if location.is_empty():
		var player_dict: Variant = payload.get("player", {})
		if player_dict is Dictionary:
			location = str((player_dict as Dictionary).get("district_label", "")).strip_edges()
	var character: String = str(payload.get("character_label", payload.get("character_name", ""))).strip_edges()
	var parts: PackedStringArray = PackedStringArray()
	if not character.is_empty():
		parts.append(PlayerTheme.humanize_identifier(character))
	if not location.is_empty():
		parts.append(PlayerTheme.humanize_identifier(location))
	var tick_val: int = int(payload.get("sim_tick", payload.get("tick", -1)))
	if tick_val >= 0:
		parts.append("第 %d 刻" % tick_val)
	var summary_line: String = "  ".join(parts) if not parts.is_empty() else "灰帆港旅途档案"
	return {
		"slot": slot,
		"slot_label": slot_label,
		"status_label": "可读取",
		"status_color": PlayerTheme.VERDIGRIS,
		"summary_line": PlayerTheme.sanitize_copy(summary_line),
		"can_load": true,
	}


func list_slot_summaries(slot_names: Array[String] = ["slot_01", "slot_02", "slot_03"]) -> Array[Dictionary]:
	var summaries: Array[Dictionary] = []
	for slot_name: String in slot_names:
		summaries.append(describe_slot_for_ui(slot_name))
	return summaries


func build_slot_card(summary: Dictionary, on_load: Callable = Callable(), on_save: Callable = Callable()) -> PanelContainer:
	var card := PanelContainer.new()
	card.name = "SaveSlotCard_" + str(summary.get("slot", "slot"))
	card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var can_load: bool = bool(summary.get("can_load", false))
	card.add_theme_stylebox_override(&"panel", PlayerTheme.glass_plate(Vector2(14.0, 10.0), PlayerTheme.VERDIGRIS if can_load else Color.TRANSPARENT, PlayerTheme.RADIUS_MD, false))

	var row := HBoxContainer.new()
	row.add_theme_constant_override(&"separation", PlayerTheme.SPACE_MD)
	card.add_child(row)

	var info_col := VBoxContainer.new()
	info_col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	info_col.add_theme_constant_override(&"separation", PlayerTheme.SPACE_XS)
	row.add_child(info_col)

	var top_line := HBoxContainer.new()
	top_line.add_theme_constant_override(&"separation", PlayerTheme.SPACE_SM)
	info_col.add_child(top_line)

	var title := PlayerTheme.make_label(str(summary.get("slot_label", "档案")), PlayerTheme.FONT_H3, PlayerTheme.SALT, true)
	PlayerTheme.configure_single_line_label(title, true)
	top_line.add_child(title)
	top_line.add_child(PlayerTheme.make_status_pill(str(summary.get("status_label", "空档")), summary.get("status_color", PlayerTheme.MIST) as Color, true))

	var detail := PlayerTheme.make_label(str(summary.get("summary_line", "尚未记录旅途")), PlayerTheme.FONT_CAPTION, PlayerTheme.MIST, false)
	PlayerTheme.configure_single_line_label(detail, true)
	info_col.add_child(detail)

	var actions := HBoxContainer.new()
	actions.add_theme_constant_override(&"separation", PlayerTheme.SPACE_SM)
	actions.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	row.add_child(actions)

	var slot_id: String = str(summary.get("slot", ""))
	if can_load:
		var load_btn := Button.new()
		load_btn.name = "LoadSlotButton"
		load_btn.text = "读取"
		PlayerTheme.style_button(load_btn, &"primary", PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
		if on_load.is_valid():
			load_btn.pressed.connect(on_load.bind(slot_id))
		actions.add_child(load_btn)

	var save_btn := Button.new()
	save_btn.name = "SaveSlotButton"
	save_btn.text = "覆盖保存" if can_load else "保存进度"
	PlayerTheme.style_button(save_btn, &"secondary", PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
	if on_save.is_valid():
		save_btn.pressed.connect(on_save.bind(slot_id))
	actions.add_child(save_btn)

	return card


func build_slot_list_panel(
	slot_names: Array[String] = ["slot_01", "slot_02", "slot_03"],
	on_load: Callable = Callable(),
	on_save: Callable = Callable()
) -> PanelContainer:
	var root := PanelContainer.new()
	root.name = "SaveSlotsPanel"
	PlayerTheme.apply_to_control(root)
	root.add_theme_stylebox_override(&"panel", PlayerTheme.glass_plate(Vector2(16.0, 16.0), PlayerTheme.BRASS_BORDER, PlayerTheme.RADIUS_MD, true))

	var stack := VBoxContainer.new()
	stack.name = "SaveSlotsStack"
	stack.add_theme_constant_override(&"separation", PlayerTheme.SPACE_MD)
	root.add_child(stack)

	var heading := PlayerTheme.make_label("旅途档案", PlayerTheme.FONT_H2, PlayerTheme.OCHRE, true)
	stack.add_child(heading)
	stack.add_child(PlayerTheme.make_divider())

	for summary: Dictionary in list_slot_summaries(slot_names):
		stack.add_child(build_slot_card(summary, on_load, on_save))

	return root
