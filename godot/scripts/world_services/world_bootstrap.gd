class_name WorldBootstrap
extends "res://scripts/world_services/world_service_base.gd"

## Service 1/11: World bootstrap, generator version resolution, seed authority,
## authoritative Rust runtime command ledger, v4/v5 world init orchestration,
## and frozen initialization order trace.

const DEFAULT_GENERATOR_VERSION: int = 5
const LEGACY_GENERATOR_VERSION: int = 4
const DEFAULT_WORLD_SEED: int = 20261221
const RELIEF_V5_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const LEGACY_SITE_PLAN_PATH: String = "res://data/capital_site_plan.json"
const RELIEF_V5_SITE_PLAN_VERSION: int = 2
const LEGACY_SITE_PLAN_VERSION: int = 1
const V02_SUBSYSTEM_HUB_PATH: String = "res://scripts/seed_subsystem_hub.gd"
const V02_WORLD_PACK_SDK_PATH: String = "res://scripts/seed_world_pack_sdk.gd"
const TRACK_A3_HYDRATOR_PATH: String = "res://scripts/seed_asset_hydrator.gd"
const CATALOG_SPAWNER_REGISTRY_PATH: String = "res://scripts/seed_catalog_spawner_registry.gd"
const TRACK_A3_ECOLOGY_PATH: String = "res://scripts/seed_npc_ecology_runtime.gd"
const V04_VESSEL_HELM_PATH: String = "res://scripts/seed_vessel_helm_controller.gd"
const V04_WARDROBE_SYNC_PATH: String = "res://scripts/seed_wardrobe_1p_sync.gd"
const V04_COMBAT_ECOLOGY_PATH: String = "res://scripts/seed_combat_ecology_loop.gd"
const V04_PERF_TELEMETRY_PATH: String = "res://scripts/seed_perf_telemetry_v2.gd"
const PlayerWardrobe := preload("res://scripts/seed_player_wardrobe.gd")
const WorldgenConfig := preload("res://scripts/seed_worldgen_config.gd")
const GroundMaterial := preload("res://scripts/seed_ground_material.gd")
const WaterDomainRenderer := preload("res://scripts/seed_water_domain_renderer.gd")
const PROGRESSIVE_BOOT_FRAME_BUDGET_MS: float = 8.0

var _generator_version: int = DEFAULT_GENERATOR_VERSION
var _world_seed: int = DEFAULT_WORLD_SEED
var _world_seed_id: String = "cinder_crown_20261221"
var _launch_config: Dictionary = {}
var _init_trace: PackedStringArray = PackedStringArray()

# Relief v5 / world-gen / launch authority state (single owner)
var _site_plan_version: int = RELIEF_V5_SITE_PLAN_VERSION
var _terrain_plan_digest: String = ""
var _terrain_edit_revision: int = 0
var _city_layout_revision: int = 1
var _v5_relief_active: bool = false
var _v5_plan_json: String = ""
var _v5_plan_dict: Dictionary = {}
var _v5_city_solution: Dictionary = {}
var _v5_protected_volumes: Array = []
var _v5_relief_edits: Array[Dictionary] = []
var _v5_init_order_trace: Array[String] = []
var _landforms_r6: bool = true
var _studio_embarked: bool = false
var _is_headless: bool = false
var _player_input_enabled: bool = false

# Authoritative GDExtension runtime + command ledger (strictly untyped Node handles)
var _world_gen_node: Node = null
var _runtime_node: Node = null
var _runtime_backend_name: String = "GDScript回退"
var _cmd_seq: int = 0
var _submitted_cmd_count: int = 0
var _accepted_cmd_count: int = 0
var _rejected_cmd_count: int = 0
var _rejected_cmd_log: Array[Dictionary] = []
var _last_sim_state: Dictionary = {}
var _recent_explain_lines: Array[String] = []
# WP-PERF-5: Zero-alloc reused runtime state Dictionary + revision/tick-gated legacy JSON cache.
var _reused_runtime_state: Dictionary = {}
var _runtime_state_mode: int = 0
var _cached_json_state: Dictionary = {}
var _cached_json_tick: int = -1
var _cached_json_rev: int = -1
var _cached_json_cmd_seq: int = -1
var _cached_json_runtime_id: int = 0
var _json_fallback_parse_count: int = 0
var _runtime_state_query_count: int = 0

# Converged v0.2 subsystem hub & world pack SDK
var _subsystem_hub: Node = null
var _world_pack_sdk: Node = null
var _using_v02_subsystem_hub: bool = false
var _using_v02_world_pack_sdk: bool = false
var _wave2_wiring_report: Dictionary = {}

# Boot performance & memory telemetry (per-phase wall ms + Godot static RAM delta)
var _boot_profile_enabled: bool = false
var _boot_profile_t0_usec: int = 0
var _boot_profile_mem0_bytes: int = 0
var _boot_profile_phases: Array[Dictionary] = []
var _boot_profile_total_ms: float = 0.0
var _boot_profile_peak_static_mb: float = 0.0
var _boot_profile_final_static_mb: float = 0.0

# WP-BOOT-PERF-2: Non-blocking progressive boot streaming state
var _progressive_boot_active: bool = false
var _boot_converged: bool = true
var _boot_queue: Array[Dictionary] = []
var _boot_queue_total_weight: float = 0.0
var _boot_queue_completed_weight: float = 0.0
var _boot_interactive_ready_ms: float = 0.0
var _boot_full_convergence_ms: float = 0.0
var _boot_deferred_world_layout: Variant = {}
var _boot_deferred_frames_pumped: int = 0
var _boot_deferred_max_frame_ms: float = 0.0
var _boot_deferred_steps_executed: Array[String] = []
var _boot_is_flushing: bool = false

var _rust_build_info: Dictionary = {
	"available": false,
	"opt_level": "unknown",
	"profile": "unknown",
	"is_optimized": true,
	"target_os": "unknown",
	"target_arch": "unknown",
	"warning": "",
}


func begin_boot_profiling() -> void:
	_boot_profile_enabled = (
		OS.get_environment("SEED_BOOT_PROFILE") == "1"
		or bool(_launch_config.get("profile_boot", false))
	)
	_boot_profile_t0_usec = Time.get_ticks_usec()
	_boot_profile_mem0_bytes = OS.get_static_memory_usage()
	_boot_profile_phases.clear()
	_boot_profile_total_ms = 0.0
	_boot_profile_peak_static_mb = float(OS.get_static_memory_peak_usage()) / (1024.0 * 1024.0)
	_boot_profile_final_static_mb = float(_boot_profile_mem0_bytes) / (1024.0 * 1024.0)
	_progressive_boot_active = false
	_boot_converged = true
	_boot_queue.clear()
	_boot_queue_total_weight = 0.0
	_boot_queue_completed_weight = 0.0
	_boot_interactive_ready_ms = 0.0
	_boot_full_convergence_ms = 0.0
	_boot_deferred_world_layout = {}
	_boot_deferred_frames_pumped = 0
	_boot_deferred_max_frame_ms = 0.0
	_boot_deferred_steps_executed.clear()
	_boot_is_flushing = false


func should_use_progressive_boot() -> bool:
	if bool(_launch_config.get("sync_boot_for_tests", false)):
		return false
	if bool(_launch_config.get("load_save", false)):
		return false
	if _generator_version != DEFAULT_GENERATOR_VERSION:
		return false
	if not str(_launch_config.get("visual_tour", "")).strip_edges().is_empty():
		return false
	if _launch_config.has("progressive_boot"):
		return bool(_launch_config.get("progressive_boot", false))
	return not _is_headless


func is_progressive_boot_active() -> bool:
	return _progressive_boot_active


func is_boot_converged() -> bool:
	return _boot_converged


func get_boot_streaming_progress() -> float:
	if _boot_converged or _boot_queue_total_weight <= 0.0:
		return 1.0
	return clampf(_boot_queue_completed_weight / _boot_queue_total_weight, 0.0, 0.995)


func get_boot_streaming_status() -> Dictionary:
	var pending_ids: Array[String] = []
	for item: Dictionary in _boot_queue:
		pending_ids.append(str(item.get("id", "")))
	return {
		"progressive_boot": _progressive_boot_active,
		"converged": _boot_converged,
		"progress": snappedf(get_boot_streaming_progress(), 0.001),
		"pending_count": _boot_queue.size(),
		"pending_steps": pending_ids,
		"executed_steps": _boot_deferred_steps_executed.duplicate(),
		"frames_pumped": _boot_deferred_frames_pumped,
		"interactive_ready_ms": snappedf(_boot_interactive_ready_ms, 0.01),
		"full_convergence_ms": snappedf(_boot_full_convergence_ms, 0.01),
		"max_deferred_frame_ms": snappedf(_boot_deferred_max_frame_ms, 0.01),
	}


func start_boot_phase() -> Dictionary:
	return {
		"t0_usec": Time.get_ticks_usec(),
		"mem0_bytes": OS.get_static_memory_usage(),
		"nodes0": int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT)),
	}


func end_boot_phase(phase_name: String, mark: Dictionary) -> Dictionary:
	var dt_ms: float = float(Time.get_ticks_usec() - int(mark.get("t0_usec", 0))) / 1000.0
	var mem_now: int = OS.get_static_memory_usage()
	var mem0: int = int(mark.get("mem0_bytes", mem_now))
	var delta_mb: float = float(mem_now - mem0) / (1024.0 * 1024.0)
	var static_mb: float = float(mem_now) / (1024.0 * 1024.0)
	var peak_mb: float = float(OS.get_static_memory_peak_usage()) / (1024.0 * 1024.0)
	var nodes_now: int = int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT))
	var delta_nodes: int = nodes_now - int(mark.get("nodes0", nodes_now))
	var rec: Dictionary = {
		"phase": phase_name,
		"ms": snappedf(dt_ms, 0.01),
		"delta_static_mb": snappedf(delta_mb, 0.1),
		"static_mb": snappedf(static_mb, 0.1),
		"peak_static_mb": snappedf(peak_mb, 0.1),
		"delta_nodes": delta_nodes,
		"nodes": nodes_now,
	}
	_boot_profile_phases.append(rec)
	if _boot_profile_enabled:
		print("BOOT_PHASE %-42s ms=%8.1f d_mb=%+7.1f static_mb=%7.1f peak_mb=%7.1f d_nodes=%+6d nodes=%6d" % [
			phase_name, dt_ms, delta_mb, static_mb, peak_mb, delta_nodes, nodes_now
		])
	return rec


func finish_boot_profiling() -> Dictionary:
	_boot_profile_total_ms = float(Time.get_ticks_usec() - _boot_profile_t0_usec) / 1000.0
	_boot_interactive_ready_ms = _boot_profile_total_ms
	if _boot_converged:
		_boot_full_convergence_ms = _boot_profile_total_ms
	_boot_profile_final_static_mb = float(OS.get_static_memory_usage()) / (1024.0 * 1024.0)
	_boot_profile_peak_static_mb = float(OS.get_static_memory_peak_usage()) / (1024.0 * 1024.0)
	if _boot_profile_enabled:
		print("BOOT_TOTAL ms=%.1f static_mb=%.1f peak_static_mb=%.1f progressive=%s converged=%s" % [
			_boot_profile_total_ms,
			_boot_profile_final_static_mb,
			_boot_profile_peak_static_mb,
			str(_progressive_boot_active),
			str(_boot_converged),
		])
	return get_boot_profile_report()


func get_rust_build_info() -> Dictionary:
	return _rust_build_info.duplicate(true)


func get_boot_profile_report() -> Dictionary:
	var w: Variant = _world()
	var lazy_caps: Dictionary = {}
	if w != null and w._svc_streaming != null and w._svc_streaming.has_method("get_lazy_distant_capitals_status"):
		lazy_caps = w._svc_streaming.call("get_lazy_distant_capitals_status") as Dictionary
	var pending_ids: Array[String] = []
	for item: Dictionary in _boot_queue:
		pending_ids.append(str(item.get("id", "")))
	return {
		"ok": true,
		"total_ms": snappedf(_boot_profile_total_ms, 0.01),
		"interactive_ready_ms": snappedf(_boot_interactive_ready_ms, 0.01),
		"full_convergence_ms": snappedf(_boot_full_convergence_ms, 0.01),
		"progressive_boot": _progressive_boot_active,
		"boot_converged": _boot_converged,
		"pending_steps": pending_ids,
		"frames_pumped": _boot_deferred_frames_pumped,
		"final_static_mb": snappedf(_boot_profile_final_static_mb, 0.1),
		"peak_static_mb": snappedf(_boot_profile_peak_static_mb, 0.1),
		"rust_build": get_rust_build_info(),
		"lazy_capitals": lazy_caps,
		"phases": _boot_profile_phases.duplicate(true),
	}


func get_service_id() -> StringName:
	return &"world_bootstrap"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"bootstrap.generator_version",
		"bootstrap.world_seed",
		"bootstrap.launch_config",
		"bootstrap.init_trace",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray()


static func normalize_tier(raw: String) -> String:
	match raw.strip_edges().to_lower():
		"low":
			return "Low"
		"med", "medium":
			return "Medium"
		"high":
			return "High"
		"ultra":
			return "Ultra"
		_:
			return "High"


static func sha256_str(text: String) -> String:
	var bytes: PackedByteArray = text.to_utf8_buffer()
	if bytes.is_empty():
		return "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(bytes)
	return ctx.finish().hex_encode()


func resolve_generator_version(save_header: Dictionary = {}) -> int:
	if not save_header.is_empty():
		var raw_gv: int = int(save_header.get("generatorVersion", LEGACY_GENERATOR_VERSION))
		if raw_gv == LEGACY_GENERATOR_VERSION or raw_gv == DEFAULT_GENERATOR_VERSION:
			_generator_version = raw_gv
	return _generator_version


func get_generator_version() -> int:
	return _generator_version


func get_world_seed() -> int:
	return _world_seed


func get_world_seed_id() -> String:
	return _world_seed_id


func get_launch_config() -> Dictionary:
	return _launch_config.duplicate(true)


func get_init_order_trace() -> PackedStringArray:
	return _init_trace.duplicate()


func record_boot_milestone(milestone: String) -> void:
	if milestone.strip_edges().is_empty():
		return
	_init_trace.append(milestone)
	if not _v5_init_order_trace.has(milestone):
		_v5_init_order_trace.append(milestone)


func configure_launch(opts: Dictionary) -> void:
	_launch_config = opts.duplicate(true)
	_studio_embarked = bool(opts.get("studio_embark", false)) and not bool(opts.get("load_save", false))
	var w: Variant = _world()
	if opts.has("quality_tier") and w != null:
		w._quality_tier = normalize_tier(str(opts["quality_tier"]))
	if opts.has("world_seed"):
		var raw_seed: int = int(opts["world_seed"])
		_world_seed = raw_seed if raw_seed > 0 else DEFAULT_WORLD_SEED
		_world_seed_id = "cinder_crown_%d" % _world_seed
	if opts.has("world_seed_id") and not str(opts["world_seed_id"]).strip_edges().is_empty():
		_world_seed_id = str(opts["world_seed_id"])
	if opts.has("selected_character_id") and w != null:
		w._selected_character_id = str(w.call("_normalize_race_id", str(opts["selected_character_id"])))
	if opts.has("save_path") and not str(opts["save_path"]).is_empty() and w != null:
		w._save_path = str(opts["save_path"])
	if opts.has("generator_version"):
		var gv: int = int(opts["generator_version"])
		if gv == LEGACY_GENERATOR_VERSION or gv == DEFAULT_GENERATOR_VERSION:
			_generator_version = gv
	elif opts.has("generatorVersion"):
		var gv2: int = int(opts["generatorVersion"])
		if gv2 == LEGACY_GENERATOR_VERSION or gv2 == DEFAULT_GENERATOR_VERSION:
			_generator_version = gv2
	if opts.has("visual_style_preset") and w != null:
		w._v7_style_preset_code = str(w.call("_normalize_v7_style_preset_code", str(opts["visual_style_preset"])))
	elif opts.has("style_preset") and w != null:
		w._v7_style_preset_code = str(w.call("_normalize_v7_style_preset_code", str(opts["style_preset"])))
	if opts.has("visual_tour") and not str(opts["visual_tour"]).strip_edges().is_empty() and w != null:
		w._v7_cli_tour_config = {
			"visual_tour": str(opts.get("visual_tour", "")).strip_edges(),
			"output_dir": str(opts.get("visual_tour_out", "")).strip_edges(),
			"quit_on_complete": bool(opts.get("visual_tour_quit", false)),
			"camera_ids": opts.get("visual_tour_cameras", []),
		}


func init_authoritative_runtime() -> void:
	var w: Variant = _world()
	if w == null:
		return
	var host: Node = w.runtime_host if w.runtime_host != null else w
	if ClassDB.class_exists("SeedRuntimeNode"):
		var raw_rt: Variant = ClassDB.instantiate("SeedRuntimeNode")
		if raw_rt is Node:
			_runtime_node = raw_rt as Node
			_runtime_node.name = "SeedRuntimeNode"
			host.add_child(_runtime_node)
			_probe_rust_build_profile(_runtime_node)
			_invalidate_runtime_state_cache()
			open_runtime_world()
			_runtime_backend_name = "Rust SeedRuntimeNode"
			if _context != null:
				_context.runtime_node = _runtime_node

	var save_svc: Variant = w._svc_save
	if save_svc != null and save_svc.has_method("ensure_native_save_node"):
		var sn: Node = save_svc.call("ensure_native_save_node", host) as Node
		if _context != null and sn != null:
			_context.save_node = sn


func _probe_rust_build_profile(rt: Node) -> void:
	var info: Dictionary = {
		"available": true,
		"opt_level": "unknown",
		"profile": "unknown",
		"is_optimized": true,
		"target_os": "unknown",
		"target_arch": "unknown",
		"warning": "",
	}
	if rt != null and is_instance_valid(rt):
		if rt.has_method("get_build_info"):
			var raw_info: Variant = rt.call("get_build_info")
			if raw_info is Dictionary:
				info.merge(raw_info as Dictionary, true)
		else:
			if rt.has_method("get_build_opt_level"):
				info["opt_level"] = str(rt.call("get_build_opt_level"))
			if rt.has_method("get_build_profile"):
				info["profile"] = str(rt.call("get_build_profile"))
			if rt.has_method("is_optimized_build"):
				info["is_optimized"] = bool(rt.call("is_optimized_build"))
	var opt_s: String = str(info.get("opt_level", "unknown"))
	var prof_s: String = str(info.get("profile", "unknown"))
	var is_opt: bool = bool(info.get("is_optimized", opt_s != "0"))
	info["is_optimized"] = is_opt
	if not is_opt or opt_s == "0":
		var warn_msg: String = (
			"CRITICAL PERF WARNING: Rust GDExtension (seed_gdext) was compiled with OPT_LEVEL=%s (profile=%s)! "
			+ "Unoptimized seed_core is 20-40x slower and will cause multi-minute boot freezes & ~1 FPS gameplay. "
			+ "Rebuild with the safe low-RAM Release profile: "
			+ "`cd rust && $env:CARGO_BUILD_JOBS=2; cargo build --release` "
			+ "(or `powershell -ExecutionPolicy Bypass -File scripts\\visual\\verify-desktop.ps1 -BuildRelease`)."
		) % [opt_s, prof_s]
		info["warning"] = warn_msg
		push_error("========================================================================")
		push_error(warn_msg)
		push_error("========================================================================")
		printerr("[SEED_BOOT_GUARD] " + warn_msg)
	_rust_build_info = info


func open_runtime_world() -> void:
	_invalidate_runtime_state_cache()
	if _runtime_node == null or not is_instance_valid(_runtime_node):
		return
	var w: Variant = _world()
	var char_id: String = str(w._selected_character_id) if w != null else "race_morningstar_human"
	var cfg: Dictionary = {
		"seed": _world_seed,
		"world_seed": _world_seed,
		"world_id": _world_seed_id,
		"character_id": char_id,
	}
	if _runtime_node.has_method("open_world"):
		_runtime_node.call("open_world", _world_seed, JSON.stringify(cfg))
	elif _runtime_node.has_method("open"):
		_runtime_node.call("open", JSON.stringify(cfg).to_utf8_buffer())
	elif _runtime_node.has_method("init_seed"):
		_runtime_node.call("init_seed", _world_seed)


func submit_runtime_command(kind: String, body: Dictionary) -> Dictionary:
	_cmd_seq += 1
	_submitted_cmd_count += 1
	var cmd_id: String = "cmd_%06d_%s" % [_cmd_seq, kind]
	var payload: Dictionary = {"kind": kind, "body": body}
	var raw_reply: Variant = null

	if _runtime_node != null and is_instance_valid(_runtime_node):
		if _runtime_node.has_method("submit_command_with_id"):
			raw_reply = _runtime_node.call("submit_command_with_id", cmd_id, JSON.stringify(payload))
		elif _runtime_node.has_method("submit"):
			var epoch: int = int(_runtime_node.call("get_epoch")) if _runtime_node.has_method("get_epoch") else 1
			var rev: int = int(_runtime_node.call("get_revision")) if _runtime_node.has_method("get_revision") else 0
			var wid: String = str(_runtime_node.call("get_world_id")) if _runtime_node.has_method("get_world_id") else _world_seed_id
			var env: Dictionary = {
				"v": 1,
				"scope": {"epoch": epoch, "worldId": wid},
				"commandId": cmd_id,
				"expectedRev": rev,
				"kind": kind,
				"body": body,
			}
			raw_reply = _runtime_node.call("submit", JSON.stringify(env).to_utf8_buffer())
		elif _runtime_node.has_method("dispatch_command_json"):
			raw_reply = _runtime_node.call("dispatch_command_json", JSON.stringify(payload))

	var reply_dict: Dictionary = {
		"ok": false,
		"command_id": cmd_id,
		"kind": kind,
		"reason": "runtime_unavailable" if (_runtime_node == null or not is_instance_valid(_runtime_node)) else "empty_runtime_reply",
		"error": "Authoritative SeedRuntimeNode disconnected or returned no receipt",
		"fallback": _runtime_node == null,
	}
	if raw_reply is Dictionary:
		reply_dict = raw_reply as Dictionary
	elif raw_reply is String and not (raw_reply as String).is_empty():
		var parsed: Variant = JSON.parse_string(raw_reply as String)
		if parsed is Dictionary:
			reply_dict = parsed as Dictionary

	var ok_flag: bool = bool(reply_dict.get("ok", false))
	if ok_flag:
		_accepted_cmd_count += 1
	else:
		_rejected_cmd_count += 1
		var rej_rec: Dictionary = {
			"cmd_id": cmd_id,
			"kind": kind,
			"code": str(reply_dict.get("code", reply_dict.get("reason", "rejected"))),
			"error": str(reply_dict.get("error", reply_dict.get("path", ""))),
		}
		_rejected_cmd_log.append(rej_rec)
		push_warning("WorldBootstrap: Rust command rejected: %s" % JSON.stringify(rej_rec))

	var w: Variant = _world()
	var tick_now: int = int(w.call("get_sim_tick")) if w != null else _last_tick
	_recent_explain_lines.append("Tick %d | %s (%s) [%s]" % [tick_now, cmd_id, kind, "OK" if ok_flag else "ERR"])
	while _recent_explain_lines.size() > 8:
		_recent_explain_lines.remove_at(0)

	return reply_dict


func get_runtime_command_stats() -> Dictionary:
	return {
		"submitted": _submitted_cmd_count,
		"accepted": _accepted_cmd_count,
		"rejected_cmd_count": _rejected_cmd_count,
		"rejected_log": _rejected_cmd_log.duplicate(true),
	}


func capture_runtime_snapshot() -> String:
	if _runtime_node == null or not is_instance_valid(_runtime_node):
		return ""
	if _runtime_node.has_method("capture_full_snapshot_json"):
		return str(_runtime_node.call("capture_full_snapshot_json"))
	if _runtime_node.has_method("snapshot_json"):
		return str(_runtime_node.call("snapshot_json"))
	return ""


func restore_runtime_snapshot(snap_str: String) -> bool:
	_invalidate_runtime_state_cache()
	if _runtime_node == null or not is_instance_valid(_runtime_node):
		return true
	if _runtime_node.has_method("restore_full_snapshot_json"):
		var res: Variant = _runtime_node.call("restore_full_snapshot_json", snap_str)
		if res is bool:
			return res
		if res is String:
			var p: Variant = JSON.parse_string(res)
			return p is Dictionary and bool((p as Dictionary).get("ok", true))
		return true
	if _runtime_node.has_method("restore_snapshot_json"):
		return bool(_runtime_node.call("restore_snapshot_json", snap_str))
	return true


func _invalidate_runtime_state_cache() -> void:
	_runtime_state_mode = 0
	_cached_json_state.clear()
	_cached_json_tick = -1
	_cached_json_rev = -1
	_cached_json_cmd_seq = -1
	_cached_json_runtime_id = 0


func get_runtime_state_query_stats() -> Dictionary:
	return {
		"query_count": _runtime_state_query_count,
		"json_fallback_parse_count": _json_fallback_parse_count,
		"cached_json_tick": _cached_json_tick,
		"cached_json_rev": _cached_json_rev,
		"mode": _runtime_state_mode,
	}


func query_runtime_state() -> Dictionary:
	_runtime_state_query_count += 1
	var w: Variant = _world()
	var tick_val: int = int(w.call("get_sim_tick")) if w != null else _last_tick
	if _runtime_node == null or not is_instance_valid(_runtime_node):
		if _runtime_state_mode != 1:
			_reused_runtime_state.clear()
			_runtime_state_mode = 1
		_reused_runtime_state["tick"] = tick_val
		_reused_runtime_state["rev"] = _cmd_seq
		_reused_runtime_state["fallback"] = true
		return _reused_runtime_state
	if _runtime_node.has_method("get_revision") and _runtime_node.has_method("get_tick"):
		if _runtime_state_mode != 2:
			_reused_runtime_state.clear()
			_runtime_state_mode = 2
		_reused_runtime_state["tick"] = tick_val
		_reused_runtime_state["rev"] = int(_runtime_node.call("get_revision"))
		return _reused_runtime_state
	# Legacy JSON fallback: strictly gated on revision/tick/cmd_seq/runtime change so
	# JSON.parse_string(get_world_state_json()) NEVER runs 60 times/sec on quiet frames.
	var rt_id: int = _runtime_node.get_instance_id()
	var cur_tick: int = int(_runtime_node.call("get_tick")) if _runtime_node.has_method("get_tick") else tick_val
	var cur_rev: int = int(_runtime_node.call("get_revision")) if _runtime_node.has_method("get_revision") else _cmd_seq
	if (
		_runtime_state_mode == 3
		and rt_id == _cached_json_runtime_id
		and cur_tick == _cached_json_tick
		and cur_rev == _cached_json_rev
		and _cmd_seq == _cached_json_cmd_seq
		and not _cached_json_state.is_empty()
	):
		return _reused_runtime_state
	var raw: String = ""
	if _runtime_node.has_method("get_world_state_json"):
		raw = str(_runtime_node.call("get_world_state_json"))
	elif _runtime_node.has_method("get_hud_summary_json"):
		raw = str(_runtime_node.call("get_hud_summary_json"))
	if not raw.is_empty():
		_json_fallback_parse_count += 1
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			_cached_json_state = parsed as Dictionary
			_cached_json_runtime_id = rt_id
			_cached_json_tick = cur_tick
			_cached_json_rev = cur_rev
			_cached_json_cmd_seq = _cmd_seq
			_runtime_state_mode = 3
			_reused_runtime_state.clear()
			for k: Variant in _cached_json_state:
				_reused_runtime_state[k] = _cached_json_state[k]
			return _reused_runtime_state
	if _runtime_state_mode != 4:
		_reused_runtime_state.clear()
		_runtime_state_mode = 4
	_reused_runtime_state["tick"] = cur_tick
	_reused_runtime_state["rev"] = cur_rev
	return _reused_runtime_state


func fetch_explain_lines(limit: int) -> Array[String]:
	if _runtime_node != null and is_instance_valid(_runtime_node) and _runtime_node.has_method("explain_last_ticks"):
		var raw: Variant = _runtime_node.call("explain_last_ticks", limit)
		if raw is String and not (raw as String).is_empty():
			var out: Array[String] = []
			var parsed: Variant = JSON.parse_string(raw as String)
			if parsed is Array:
				for item: Variant in (parsed as Array):
					out.append(str(item))
				if not out.is_empty():
					return out
			else:
				out.append(str(raw))
				return out
	return _recent_explain_lines.duplicate()


func get_terrain_plan_digest() -> String:
	if _generator_version == DEFAULT_GENERATOR_VERSION and _world_gen_node != null and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("get_relief_revision_v5"):
		var rv: Variant = _world_gen_node.call("get_relief_revision_v5")
		if rv is Dictionary and bool((rv as Dictionary).get("configured", false)):
			var d: String = str((rv as Dictionary).get("terrain_plan_digest", "")).strip_edges()
			if d.length() == 64:
				_terrain_plan_digest = d
	return _terrain_plan_digest


func get_terrain_edit_revision() -> int:
	if _generator_version == DEFAULT_GENERATOR_VERSION and _world_gen_node != null and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("get_relief_revision_v5"):
		var rv: Variant = _world_gen_node.call("get_relief_revision_v5")
		if rv is Dictionary and bool((rv as Dictionary).get("configured", false)):
			_terrain_edit_revision = int((rv as Dictionary).get("terrain_edit_revision", _terrain_edit_revision))
	return _terrain_edit_revision


func load_and_validate_relief_v5_plan(plan_path: String) -> Dictionary:
	if not FileAccess.file_exists(plan_path):
		return {"ok": false, "reason": "relief_plan_not_found", "path": plan_path}
	var raw_json: String = FileAccess.get_file_as_string(plan_path)
	if raw_json.strip_edges().is_empty():
		return {"ok": false, "reason": "relief_plan_empty", "path": plan_path}
	var parsed: Variant = JSON.parse_string(raw_json)
	if not (parsed is Dictionary):
		return {"ok": false, "reason": "relief_plan_invalid_json", "path": plan_path}
	var plan: Dictionary = parsed as Dictionary
	var schema_ver: int = int(plan.get("schemaVersion", 0))
	var gen_ver: int = int(plan.get("generatorVersion", 0))
	if schema_ver != RELIEF_V5_SITE_PLAN_VERSION:
		return {"ok": false, "reason": "invalid_schema_version:%d" % schema_ver}
	if gen_ver != DEFAULT_GENERATOR_VERSION:
		return {"ok": false, "reason": "invalid_generator_version:%d" % gen_ver}
	if not (plan.get("protectedVolumes", null) is Array):
		return {"ok": false, "reason": "missing_protected_volumes"}
	var bounds_v: Variant = plan.get("boundsXZ", null)
	if not (bounds_v is Array) or (bounds_v as Array).size() < 4:
		return {"ok": false, "reason": "invalid_bounds_xz"}

	_v5_plan_json = raw_json
	_v5_plan_dict = plan
	_v5_protected_volumes = (plan.get("protectedVolumes", []) as Array).duplicate(true)
	_site_plan_version = schema_ver
	_terrain_plan_digest = sha256_str(raw_json)
	_terrain_edit_revision = 0
	_city_layout_revision = 1
	return {
		"ok": true,
		"schemaVersion": schema_ver,
		"generatorVersion": gen_ver,
		"terrainPlanDigest": _terrain_plan_digest,
		"protected_volume_count": _v5_protected_volumes.size(),
	}


func compute_legacy_site_plan_digest() -> String:
	if FileAccess.file_exists(LEGACY_SITE_PLAN_PATH):
		return sha256_str(FileAccess.get_file_as_string(LEGACY_SITE_PLAN_PATH))
	return ""


func init_shared_rust_relief_context_v5() -> bool:
	var w: Variant = _world()
	if w == null:
		return false
	var host: Node = w.runtime_host if w.runtime_host != null else w
	if _world_gen_node == null or not is_instance_valid(_world_gen_node):
		if ClassDB.class_exists(&"SeedWorldGenNode"):
			var raw_wg: Variant = ClassDB.instantiate(&"SeedWorldGenNode")
			if raw_wg is Node:
				_world_gen_node = raw_wg as Node
				_world_gen_node.name = "SharedSeedWorldGenNode"
				host.add_child(_world_gen_node)
				if _context != null:
					_context.world_gen_node = _world_gen_node
	if _world_gen_node == null or not is_instance_valid(_world_gen_node):
		return false
	if not _world_gen_node.has_method("configure_relief_v5"):
		return false

	var cfg_v: Variant = _world_gen_node.call("configure_relief_v5", _world_seed, _v5_plan_json, {"worker_threads": clampi(OS.get_processor_count() - 2, 2, 6), "landforms_r6": _landforms_r6})
	if not (cfg_v is Dictionary) or not bool((cfg_v as Dictionary).get("ok", false)):
		push_warning("WorldBootstrap: SeedWorldGenNode.configure_relief_v5 failed: %s" % str(cfg_v))
		return false

	var cfg: Dictionary = cfg_v as Dictionary
	if _landforms_r6 and not cfg.get("landforms_r6", false):
		push_error("WorldBootstrap: extension lacks requested terrain revision, rebuild seed_gdext")
		return false
	var rev_v: Variant = cfg.get("revision", null)
	if rev_v is Dictionary:
		var rev_d: Dictionary = rev_v as Dictionary
		var rust_digest: String = str(rev_d.get("terrain_plan_digest", "")).strip_edges()
		if rust_digest.length() == 64:
			_terrain_plan_digest = rust_digest
		_terrain_edit_revision = int(rev_d.get("terrain_edit_revision", 0))
		_city_layout_revision = maxi(1, int(rev_d.get("city_layout_revision", 1)))
	return true


func sample_relief_support_v5(x: float, y: float, z: float, max_drop_m: float = 24.0, clearance_m: float = 2.0) -> Dictionary:
	if _world_gen_node != null and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("sample_support_v5"):
		if _world_gen_node.has_method("is_relief_v5_configured") and bool(_world_gen_node.call("is_relief_v5_configured")):
			var res_v: Variant = _world_gen_node.call("sample_support_v5", x, y, z, max_drop_m, clearance_m)
			if res_v is Dictionary:
				var res: Dictionary = res_v as Dictionary
				if not bool(res.get("found", false)):
					res["ok"] = false
				return res
	return {"ok": false, "found": false, "y_m": y}


func init_v02_subsystem_hub() -> void:
	var w: Variant = _world()
	if w == null:
		return
	if _subsystem_hub == null or not is_instance_valid(_subsystem_hub):
		if not ResourceLoader.exists(V02_SUBSYSTEM_HUB_PATH):
			return
		var hub_res: Resource = ResourceLoader.load(V02_SUBSYSTEM_HUB_PATH)
		if not (hub_res is Script):
			return
		var hub_v: Variant = (hub_res as Script).call("attach_to_world", w, _runtime_node, w._hydrator)
		if hub_v is Node and is_instance_valid(hub_v):
			_subsystem_hub = hub_v as Node
			_using_v02_subsystem_hub = true
	if _subsystem_hub != null and is_instance_valid(_subsystem_hub):
		if w._svc_society != null and w._svc_society.is_living_society_v2_active():
			var shared_soc: Node = w._svc_society.get_living_society_v2()
			if _subsystem_hub.has_method("bind_living_society"):
				_subsystem_hub.call("bind_living_society", shared_soc)
			var rust_hub: Variant = _subsystem_hub.call("get_rust_hub_node") if _subsystem_hub.has_method("get_rust_hub_node") else null
			if rust_hub is Node and is_instance_valid(rust_hub) and shared_soc.has_method("bind_subsystem_hub"):
				shared_soc.call("bind_subsystem_hub", rust_hub as Node)
		if w._npc_ecology != null and is_instance_valid(w._npc_ecology) and _subsystem_hub.has_method("get_rpg_progression"):
			var rpg_v: Variant = _subsystem_hub.call("get_rpg_progression")
			if rpg_v is Node and is_instance_valid(rpg_v) and (rpg_v as Node).has_method("bind_npc_ecology_runtime"):
				(rpg_v as Node).call("bind_npc_ecology_runtime", w._npc_ecology)


func get_wave2_wiring_report() -> Dictionary:
	return _wave2_wiring_report.duplicate(true)


func wire_wave1_world_subsystems() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}

	var report: Dictionary = {
		"ok": true,
		"single_living_society": false,
		"regional_society_active": false,
		"npc_population_active": false,
		"npc_population_count": 0,
		"regional_stations_populated": false,
		"regional_station_count": 0,
		"shared_terrain_edits_bound": false,
		"streaming_governor_bound": false,
		"postroad_regional_bound": false,
		"rpg_ecology_bound": false,
		"companions_synced": 0,
	}

	# 1. Single authoritative SeedLivingSocietyV2 shared between WorldSocietyService & SeedSubsystemHub
	if _subsystem_hub != null and is_instance_valid(_subsystem_hub):
		if w._svc_society != null and w._svc_society.is_living_society_v2_active():
			var shared_soc: Node = w._svc_society.get_living_society_v2()
			if _subsystem_hub.has_method("bind_living_society"):
				_subsystem_hub.call("bind_living_society", shared_soc)
			var rust_hub: Variant = _subsystem_hub.call("get_rust_hub_node") if _subsystem_hub.has_method("get_rust_hub_node") else null
			if rust_hub is Node and is_instance_valid(rust_hub) and shared_soc.has_method("bind_subsystem_hub"):
				shared_soc.call("bind_subsystem_hub", rust_hub as Node)
			if shared_soc.has_method("is_regional_world_active") and not bool(shared_soc.call("is_regional_world_active")):
				if shared_soc.has_method("register_world_settlement_hierarchy"):
					shared_soc.call(
						"register_world_settlement_hierarchy",
						w._svc_society._settlement_node,
						_world_seed,
						w._svc_society._quality_to_settlement_code(str(w._quality_tier))
					)
			var hub_soc: Variant = _subsystem_hub.call("get_living_society") if _subsystem_hub.has_method("get_living_society") else null
			var hub_shared: bool = bool(_subsystem_hub.call("is_living_society_shared")) if _subsystem_hub.has_method("is_living_society_shared") else (hub_soc == shared_soc)
			report["single_living_society"] = (hub_soc == shared_soc) and hub_shared
			report["regional_society_active"] = bool(shared_soc.call("is_regional_world_active")) if shared_soc.has_method("is_regional_world_active") else false

		# Bind SeedRpgProgressionV2 -> SeedNpcEcologyRuntime for NPC appearance/equipment parity
		if w._npc_ecology != null and is_instance_valid(w._npc_ecology) and _subsystem_hub.has_method("get_rpg_progression"):
			var rpg_v: Variant = _subsystem_hub.call("get_rpg_progression")
			if rpg_v is Node and is_instance_valid(rpg_v) and (rpg_v as Node).has_method("bind_npc_ecology_runtime"):
				(rpg_v as Node).call("bind_npc_ecology_runtime", w._npc_ecology)
				report["rpg_ecology_bound"] = true

	# 2. Ensure M3-05 1,000+ NPC crowd is active inside WorldSocietyService
	if w._svc_society != null and w._npc_ecology != null and is_instance_valid(w._npc_ecology):
		if not bool(w._svc_society._npc_population_active) and w._svc_society.has_method("activate_npc_population_crowd"):
			w._svc_society.activate_npc_population_crowd(1000, {
				"world_seed": _world_seed,
				"quality": str(w._quality_tier),
				"world_hours": float(w._world_minutes) / 60.0,
			})
		report["npc_population_active"] = bool(w._svc_society._npc_population_active)
		report["npc_population_count"] = int(w._svc_society._npc_population_count)

	# 3. Populate 14-settlement regional craft & market stations using live world_atlas_v1
	if w._station_economy != null and is_instance_valid(w._station_economy) and w._station_economy.has_method("populate_regional_stations"):
		var reg_st: Variant = w._station_economy.call("populate_regional_stations", w._wilderness_atlas)
		if reg_st is Dictionary:
			report["regional_stations_populated"] = bool((reg_st as Dictionary).get("ok", false))
			report["regional_station_count"] = int((reg_st as Dictionary).get("regional_station_count", 0))

	# 4. Unify M3-10 shared SeedTerrainEditsNode & M4-02 SeedStreamingGovernor across services & streamers
	if w._svc_streaming != null:
		if _launch_config.has("wilderness_hydrate_radius_chunks"):
			w._svc_streaming.set_wilderness_hydration_radii(int(_launch_config["wilderness_hydrate_radius_chunks"]))
		w._svc_streaming._wire_shared_terrain_edits_and_governor()
		report["streaming_governor_bound"] = (w._svc_streaming.get_streaming_governor() != null)
	if w._svc_interaction != null and w._terrain_streamer != null and is_instance_valid(w._terrain_streamer):
		if w._svc_interaction.has_method("bind_terrain_streamer"):
			report["shared_terrain_edits_bound"] = bool(w._svc_interaction.call("bind_terrain_streamer", w._terrain_streamer))
		if w._terrain_streamer.has_method("get_terrain_edits_node") and w._svc_interaction.has_method("get_terrain_edits_node"):
			var ts_edits: Variant = w._terrain_streamer.call("get_terrain_edits_node")
			var in_edits: Variant = w._svc_interaction.call("get_terrain_edits_node")
			if ts_edits != null and in_edits != null and ts_edits == in_edits:
				report["shared_terrain_edits_bound"] = true

	# 5. Coordinate V6 PostRoadRelief <-> SeedRegionalStream deduplication
	if w._world_stream != null and is_instance_valid(w._world_stream) and w._wilderness_regions != null and is_instance_valid(w._wilderness_regions):
		if w._world_stream.has_method("bind_regional_stream"):
			w._world_stream.call("bind_regional_stream", w._wilderness_regions)
			report["postroad_regional_bound"] = true

	# 6. Sync recruited dungeon party companions into WorldCombatService / SeedCombatEcologyLoop
	if w._svc_combat != null and w._combat_ecology_loop != null and is_instance_valid(w._combat_ecology_loop):
		if w._svc_combat.has_method("sync_companions_from_dungeon_party"):
			report["companions_synced"] = int(w._svc_combat.call("sync_companions_from_dungeon_party"))

	_wave2_wiring_report = report.duplicate(true)
	record_boot_milestone("wave1_subsystems_wired")
	return report


func apply_initial_spawn_placement() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}
	var use_homeland: bool = bool(_launch_config.get("use_homeland_spawn", false))
	var origin_spawn: Dictionary = {}
	if w._svc_character != null and w._svc_character.has_method("get_active_origin_spawn"):
		origin_spawn = w._svc_character.call("get_active_origin_spawn") as Dictionary
	if origin_spawn.is_empty() and use_homeland and w._svc_character != null and w._svc_character.has_method("get_homeland_spawn_for_race"):
		origin_spawn = w._svc_character.call(
			"get_homeland_spawn_for_race",
			str(_launch_config.get("character_entry_id", str(w._selected_character_id))),
			str(_launch_config.get("starting_origin_id", "")),
			true
		) as Dictionary

	var spawn_pos_v: Variant = origin_spawn.get("spawn_pos", _launch_config.get("spawn_pos", null))
	var target_site: String = str(origin_spawn.get("site_id", _launch_config.get("homeland_site_id", "pilot_port_hydro_megacity")))
	var target_district: String = str(origin_spawn.get("district_id", _launch_config.get("spawn_district_id", "hydro_mill")))
	var should_place_homeland: bool = (
		use_homeland
		and bool(origin_spawn.get("use_homeland_spawn", false))
		and target_site != "pilot_port_hydro_megacity"
		and target_district != "hydro_mill"
		and spawn_pos_v is Vector3
		and (spawn_pos_v as Vector3).is_finite()
	)
	if not should_place_homeland:
		w.call("_place_player_at_district", "hydro_mill", false)
		return {
			"ok": true,
			"mode": "default_hydro_mill",
			"site_id": "pilot_port_hydro_megacity",
			"district_id": "hydro_mill",
		}

	var sp: Vector3 = spawn_pos_v as Vector3
	if w._svc_streaming != null and w._svc_streaming.has_method("sample_wilderness_point"):
		var ground_s: Dictionary = w._svc_streaming.call("sample_wilderness_point", sp.x, sp.z, false) as Dictionary
		if bool(ground_s.get("ok", false)):
			var gy: float = float(ground_s.get("height_m", sp.y))
			if is_finite(gy) and absf(gy - sp.y) <= 80.0:
				sp.y = gy + 0.35
	w._active_district_id = target_district
	w._visited_districts[target_district] = true
	if w._svc_streaming != null:
		w._svc_streaming.set_focus_position(sp)
	w.call("release_combat_lock")
	if w.player != null and is_instance_valid(w.player):
		w.player.velocity = Vector3.ZERO
		w.player.global_position = sp
		var arm_len: float = w.player.spring_arm.spring_length if w.player.spring_arm != null else 0.0
		w.player.set_camera_orbit(0.0, -14.0, arm_len)
	if w.atmo_ctrl != null:
		w.atmo_ctrl.notify_teleport(sp)
	if w._world_stream != null and is_instance_valid(w._world_stream) and w._world_stream.has_method("update_around"):
		w._world_stream.call("update_around", sp, str(w._quality_tier), 0.0)
	if w._terrain_streamer != null and is_instance_valid(w._terrain_streamer):
		if bool(w._v5_relief_active) and w._terrain_streamer.has_method("stream_relief_around"):
			if bool(w._v6_refined_streaming_active) and w._terrain_streamer.has_method("stream_relief_v6_around"):
				w._terrain_streamer.call("stream_relief_v6_around", sp, 1, 2.0)
			else:
				w._terrain_streamer.call("stream_relief_around", sp, 1, 2.0)
		elif w._terrain_streamer.has_method("update_around"):
			w._terrain_streamer.call("update_around", sp, str(w._quality_tier))
	if w._svc_streaming != null and w._svc_streaming.has_method("ensure_capital_region_hydrated"):
		w._svc_streaming.call("ensure_capital_region_hydrated", target_site, true)
	if w._wilderness_regions != null and is_instance_valid(w._wilderness_regions) and w._wilderness_regions.has_method("update_viewer"):
		w._wilderness_regions.call("update_viewer", sp, str(w._quality_tier), int(w._terrain_edit_revision))
	if w._svc_society != null and w._svc_society.is_living_society_v2_active():
		var living: SeedLivingSocietyV2 = w._svc_society.get_living_society_v2()
		if living.is_regional_world_active():
			living.update_region_proximity_tiers(sp)
	if w._npc_ecology != null and is_instance_valid(w._npc_ecology):
		_bind_ecology_terrain_and_lair_floor(w)
		if w._npc_ecology.has_method("update_biome_ecology_streaming"):
			w._npc_ecology.call("update_biome_ecology_streaming", w._hydrator, sp, str(w._quality_tier))
	record_boot_milestone("homeland_spawn_applied:%s" % target_site)
	return {
		"ok": true,
		"mode": "homeland",
		"site_id": target_site,
		"district_id": target_district,
		"spawn_pos": sp,
	}


func init_v02_world_pack_sdk() -> void:
	var w: Variant = _world()
	if w == null:
		return
	if _world_pack_sdk != null and is_instance_valid(_world_pack_sdk):
		return
	var existing: Node = w.get_node_or_null("SeedWorldPackSdk")
	if existing != null and is_instance_valid(existing):
		_world_pack_sdk = existing
		_using_v02_world_pack_sdk = true
		return
	if not ResourceLoader.exists(V02_WORLD_PACK_SDK_PATH):
		return
	var sdk_res: Resource = ResourceLoader.load(V02_WORLD_PACK_SDK_PATH)
	if not (sdk_res is Script) or not (sdk_res as Script).can_instantiate():
		return
	var sdk_inst: Variant = (sdk_res as Script).new()
	if not (sdk_inst is Node):
		return
	_world_pack_sdk = sdk_inst as Node
	_world_pack_sdk.name = "SeedWorldPackSdk"
	w.add_child(_world_pack_sdk)
	_using_v02_world_pack_sdk = true


func init_catalog_spawner_registry() -> void:
	var w: Variant = _world()
	if w == null:
		return
	if w._catalog_spawner_registry != null:
		return
	var m_reg: Dictionary = start_boot_phase()
	if ResourceLoader.exists(CATALOG_SPAWNER_REGISTRY_PATH):
		var sp_res: Resource = ResourceLoader.load(CATALOG_SPAWNER_REGISTRY_PATH)
		if sp_res is Script and (sp_res as Script).can_instantiate():
			var sp_inst: Variant = (sp_res as Script).new()
			if sp_inst is RefCounted:
				w._catalog_spawner_registry = sp_inst as RefCounted
				if w._catalog_spawner_registry.has_method("set_quality_tier"):
					w._catalog_spawner_registry.call("set_quality_tier", w._quality_tier)
				if w._catalog_spawner_registry.has_method("load_registry"):
					var sp_sum: Variant = w._catalog_spawner_registry.call("load_registry")
					if sp_sum is Dictionary:
						w._catalog_spawner_summary = (sp_sum as Dictionary).duplicate(true)
	end_boot_phase("1b_catalog_spawner_registry", m_reg)


func _bind_ecology_terrain_and_lair_floor(w: Variant) -> void:
	if w == null or w._npc_ecology == null or not is_instance_valid(w._npc_ecology):
		return
	if w._npc_ecology.has_method("bind_terrain_sources") and (w._terrain_streamer != null or w._world_stream != null):
		w._npc_ecology.call("bind_terrain_sources", w._terrain_streamer, w._world_stream)
	if w._wilderness_regions != null and is_instance_valid(w._wilderness_regions) and w._wilderness_regions.has_method("sample_lair_floor_y") and w._npc_ecology.has_method("set_lair_floor_sampler"):
		w._npc_ecology.call("set_lair_floor_sampler", Callable(w._wilderness_regions, "sample_lair_floor_y"))


func init_npc_ecology_phase(world_layout: Variant) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var m_eco: Dictionary = start_boot_phase()
	if ResourceLoader.exists(TRACK_A3_ECOLOGY_PATH):
		var e_res: Resource = ResourceLoader.load(TRACK_A3_ECOLOGY_PATH)
		if e_res is Script and (e_res as Script).can_instantiate():
			var e_inst: Variant = (e_res as Script).new()
			if e_inst is Node:
				w._npc_ecology = e_inst as Node
				w._npc_ecology.name = "SeedNpcEcologyRuntime"
				w.ecology_root.add_child(w._npc_ecology)
				if w._npc_ecology.has_method("set_world_seed"):
					w._npc_ecology.call("set_world_seed", _world_seed)
				_bind_ecology_terrain_and_lair_floor(w)
				var ecology_layout: Dictionary = w.call("_prepare_ecology_layout_for_character_v2", world_layout) as Dictionary
				if w._npc_ecology.has_method("populate_world"):
					var pop: Variant = w._npc_ecology.call("populate_world", w._hydrator, _runtime_node, ecology_layout)
					if pop is Dictionary:
						w._ecology_pop_cache = pop as Dictionary
					w._using_track_a3_ecology = true
				w.call("_strip_npc_temp_fallback_placeholders")
	if not w._using_track_a3_ecology:
		w.call("_build_standalone_npcs_and_creatures")
	end_boot_phase("3b_npc_ecology_populate", m_eco)


func _enqueue_progressive_boot_steps(world_layout: Variant) -> void:
	_boot_deferred_world_layout = world_layout
	_boot_queue = [
		{"id": "v5_terrain_ring_1", "weight": 0.6},
		{"id": "v7_prewarm_site", "weight": 0.8},
		{"id": "v7_mount_visual_site", "weight": 2.5},
		{"id": "ws_prewarm_outer", "weight": 0.8},
		{"id": "ws_deferred_build", "weight": 2.5, "reentrant": true},
		{"id": "catalog_spawner_registry", "weight": 0.8},
		{"id": "npc_ecology_populate", "weight": 1.6},
		{"id": "track_b6_audio", "weight": 0.4},
		{"id": "track_b7_delve", "weight": 0.4},
		{"id": "track_b8_destruction_economy", "weight": 0.4},
		{"id": "track_b9_society", "weight": 0.4},
		{"id": "v04_combat_ecology", "weight": 0.4},
		{"id": "v02_micro_landscape", "weight": 0.3},
		{"id": "v07_prop_dresser_wilderness", "weight": 0.9},
		{"id": "post_dresser_lru_trim", "weight": 0.3},
		{"id": "finalize_ground_and_street_trim", "weight": 0.4},
		{"id": "v02_world_pack_sdk", "weight": 0.2},
		{"id": "wire_wave1_subsystems", "weight": 0.3},
		{"id": "v04_vessel_helm", "weight": 0.3},
		{"id": "v04_wardrobe_sync", "weight": 0.3},
		{"id": "v04_perf_telemetry", "weight": 0.3},
		{"id": "finalize_converged_boot", "weight": 0.3},
	]
	_boot_queue_total_weight = 0.0
	for step_d: Dictionary in _boot_queue:
		_boot_queue_total_weight += float(step_d.get("weight", 1.0))
	_boot_queue_completed_weight = 0.0
	_boot_converged = false


func step_progressive_boot(budget_ms: float = PROGRESSIVE_BOOT_FRAME_BUDGET_MS) -> Dictionary:
	if _boot_converged or _boot_queue.is_empty():
		_boot_converged = true
		return {"done": true, "elapsed_ms": 0.0, "steps_run": 0}
	var w: Variant = _world()
	if w == null or bool(w._cleaned_up):
		_boot_queue.clear()
		_boot_converged = true
		return {"done": true, "elapsed_ms": 0.0, "steps_run": 0}

	var t0_usec: int = Time.get_ticks_usec()
	var budget_usec: int = maxi(500, int(budget_ms * 1000.0))
	var steps_run: int = 0
	var streaming: Variant = w._svc_streaming

	while not _boot_queue.is_empty():
		var item: Dictionary = _boot_queue[0]
		var step_id: String = str(item.get("id", ""))
		var step_weight: float = float(item.get("weight", 1.0))
		if steps_run > 0 and not _boot_is_flushing:
			var spent_usec: int = Time.get_ticks_usec() - t0_usec
			if spent_usec >= budget_usec:
				break
			# Never stack a heavy step onto an already-spent frame; yield cleanly to next frame.
			if step_weight >= 0.8 or (budget_usec - spent_usec) < 1500:
				break
		var step_finished: bool = true

		if step_id == "ws_deferred_build":
			if w._world_stream != null and is_instance_valid(w._world_stream) and w._world_stream.has_method("has_pending_deferred_build"):
				if bool(w._world_stream.call("has_pending_deferred_build")):
					var rem_ms: float = maxf(1.0, (float(budget_usec - (Time.get_ticks_usec() - t0_usec))) / 1000.0)
					if _boot_is_flushing:
						rem_ms = 100000.0
					w._world_stream.call("step_deferred_build", rem_ms)
					if bool(w._world_stream.call("has_pending_deferred_build")):
						step_finished = false
					else:
						streaming.protect_citadel_skyline_landmarks()
						_tighten_hydrator_for_ecology(w)
		else:
			_execute_progressive_boot_step(step_id)

		steps_run += 1
		if step_finished:
			_boot_queue.remove_at(0)
			_boot_queue_completed_weight += step_weight
			_boot_deferred_steps_executed.append(step_id)
		elif not _boot_is_flushing:
			# Reentrant step yielded after spending its slice -> yield frame immediately.
			break

		if not _boot_is_flushing and (Time.get_ticks_usec() - t0_usec) >= budget_usec:
			break

	var elapsed_ms: float = float(Time.get_ticks_usec() - t0_usec) / 1000.0
	if not _boot_is_flushing:
		_boot_deferred_frames_pumped += 1
		_boot_deferred_max_frame_ms = maxf(_boot_deferred_max_frame_ms, elapsed_ms)

	if _boot_queue.is_empty():
		_boot_converged = true
		_boot_deferred_world_layout = {}
		_boot_full_convergence_ms = float(Time.get_ticks_usec() - _boot_profile_t0_usec) / 1000.0
		_boot_profile_final_static_mb = float(OS.get_static_memory_usage()) / (1024.0 * 1024.0)
		_boot_profile_peak_static_mb = float(OS.get_static_memory_peak_usage()) / (1024.0 * 1024.0)
		record_boot_milestone("progressive_boot_converged")
		if _boot_profile_enabled:
			print("BOOT_CONVERGED interactive_ms=%.1f full_ms=%.1f frames=%d static_mb=%.1f peak_static_mb=%.1f" % [
				_boot_interactive_ready_ms,
				_boot_full_convergence_ms,
				_boot_deferred_frames_pumped,
				_boot_profile_final_static_mb,
				_boot_profile_peak_static_mb,
			])
		if w.has_signal("boot_converged"):
			w.boot_converged.emit(get_boot_profile_report())

	return {
		"done": _boot_converged,
		"elapsed_ms": elapsed_ms,
		"steps_run": steps_run,
		"remaining": _boot_queue.size(),
	}


func flush_pending_boot_work() -> Dictionary:
	WaterDomainRenderer.drain_pending()
	if _boot_converged:
		return get_boot_profile_report()
	_boot_is_flushing = true
	var guard: int = 0
	while not _boot_converged and guard < 2048:
		step_progressive_boot(100000.0)
		guard += 1
	_boot_is_flushing = false
	WaterDomainRenderer.drain_pending()
	return get_boot_profile_report()


func _execute_progressive_boot_step(step_id: String) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var streaming: Variant = w._svc_streaming
	match step_id:
		"v5_terrain_ring_1":
			var mt1: Dictionary = start_boot_phase()
			streaming.pump_deferred_v5_terrain_ring_1()
			end_boot_phase("bg_v5_terrain_ring_1", mt1)
		"ws_prewarm_outer":
			var m0: Dictionary = start_boot_phase()
			streaming.prewarm_deferred_outer_world_stream_assets()
			end_boot_phase("bg_ws_prewarm_outer", m0)
		"v7_prewarm_site":
			var m1: Dictionary = start_boot_phase()
			streaming.prewarm_v7_visual_site_assets()
			end_boot_phase("bg_v7_prewarm_site", m1)
		"v7_mount_visual_site":
			streaming.mount_v7_visual_site_phase(true)
			if w._hydrator != null and w._hydrator.has_method("clear_prepared_visuals"):
				w._hydrator.call("clear_prepared_visuals")
		"catalog_spawner_registry":
			_tighten_hydrator_for_ecology(w)
			init_catalog_spawner_registry()
		"npc_ecology_populate":
			init_npc_ecology_phase(_boot_deferred_world_layout)
			SeedAssetHydrator.set_shared_static_caps(48, 128 * SeedAssetHydrator.BYTES_PER_MIB)
			if w._hydrator != null:
				if w._hydrator.has_method("set_lru_capacity"):
					w._hydrator.call("set_lru_capacity", 32)
				if w._hydrator.has_method("set_lru_vram_budget_mb"):
					w._hydrator.call("set_lru_vram_budget_mb", 96.0)
				if w._hydrator.has_method("trim_non_static_lru"):
					w._hydrator.call("trim_non_static_lru")
				if w._hydrator.has_method("trim_lru_to"):
					w._hydrator.call("trim_lru_to", 32, false)
		"track_b6_audio":
			var mb6: Dictionary = start_boot_phase()
			w.call("_init_track_b6_audio_director")
			end_boot_phase("3c1_track_b6_audio", mb6)
		"track_b7_delve":
			var mb7: Dictionary = start_boot_phase()
			w.call("_init_track_b7_dungeon_delve")
			end_boot_phase("3c2_track_b7_delve", mb7)
		"track_b8_destruction_economy":
			var mb8: Dictionary = start_boot_phase()
			w.call("_init_track_b8_destruction_and_economy")
			end_boot_phase("3c3_track_b8_destruction_economy", mb8)
		"track_b9_society":
			var mb9: Dictionary = start_boot_phase()
			w.call("_init_track_b9_society_director")
			end_boot_phase("3c4_track_b9_society", mb9)
		"v02_micro_landscape":
			var m_ml: Dictionary = start_boot_phase()
			streaming.init_v02_micro_landscape()
			end_boot_phase("3d_v02_micro_landscape", m_ml)
		"v07_prop_dresser_wilderness":
			var m_pd: Dictionary = start_boot_phase()
			if w._hydrator != null and w._hydrator.has_method("trim_non_static_lru"):
				w._hydrator.call("trim_non_static_lru")
			streaming.init_v07_prop_dresser_and_wilderness()
			_bind_ecology_terrain_and_lair_floor(w)
			end_boot_phase("3e_v07_prop_dresser_wilderness", m_pd)
		"post_dresser_lru_trim":
			var m_lt: Dictionary = start_boot_phase()
			if w._hydrator != null:
				if w._hydrator.has_method("trim_non_static_lru"):
					w._hydrator.call("trim_non_static_lru")
				if w._hydrator.has_method("trim_lru_to"):
					w._hydrator.call("trim_lru_to", 16, true)
			end_boot_phase("3e2_post_dresser_lru_trim", m_lt)
		"v02_world_pack_sdk":
			var m_sdk: Dictionary = start_boot_phase()
			if is_instance_valid(w._native_visibility):
				w._native_visibility.bind(w.world_stream_root, w.player)
			init_v02_subsystem_hub()
			init_v02_world_pack_sdk()
			end_boot_phase("3f1_v02_world_pack_sdk", m_sdk)
		"wire_wave1_subsystems":
			var m_w1: Dictionary = start_boot_phase()
			wire_wave1_world_subsystems()
			end_boot_phase("3f_wire_wave1_subsystems", m_w1)
		"v04_vessel_helm":
			var mv1: Dictionary = start_boot_phase()
			init_v04_vessel_helm()
			end_boot_phase("4d1_v04_vessel_helm", mv1)
		"v04_wardrobe_sync":
			var mv2: Dictionary = start_boot_phase()
			init_v04_wardrobe_sync()
			end_boot_phase("4d2_v04_wardrobe_sync", mv2)
		"v04_combat_ecology":
			var mv3: Dictionary = start_boot_phase()
			init_v04_combat_ecology()
			end_boot_phase("4d3_v04_combat_ecology", mv3)
		"v04_perf_telemetry":
			var mv4: Dictionary = start_boot_phase()
			init_v04_perf_telemetry()
			end_boot_phase("4d4_v04_perf_telemetry", mv4)
		"finalize_ground_and_street_trim":
			var mtrim: Dictionary = start_boot_phase()
			_finalize_ground_and_street_trim()
			if w._hydrator != null:
				if w._hydrator.has_method("trim_non_static_lru"):
					w._hydrator.call("trim_non_static_lru")
				if w._hydrator.has_method("trim_lru_to"):
					w._hydrator.call("trim_lru_to", 16, true)
			end_boot_phase("5c_finalize_ground_and_street_trim", mtrim)
		"finalize_converged_boot":
			var mfin: Dictionary = start_boot_phase()
			SeedAssetHydrator.reset_shared_static_caps()
			if w._hydrator != null and w._hydrator.has_method("set_quality_tier"):
				w._hydrator.call("set_quality_tier", w._quality_tier)
			_finalize_converged_boot()
			end_boot_phase("5d_finalize_converged_boot", mfin)


func _tighten_hydrator_for_ecology(w: Variant) -> void:
	SeedAssetHydrator.set_shared_static_caps(48, 128 * SeedAssetHydrator.BYTES_PER_MIB)
	if w != null and w._hydrator != null:
		if w._hydrator.has_method("clear_prepared_visuals"):
			w._hydrator.call("clear_prepared_visuals")
		if w._hydrator.has_method("set_lru_capacity"):
			w._hydrator.call("set_lru_capacity", 48)
		if w._hydrator.has_method("set_lru_vram_budget_mb"):
			w._hydrator.call("set_lru_vram_budget_mb", 128.0)
		if w._hydrator.has_method("trim_non_static_lru"):
			w._hydrator.call("trim_non_static_lru")
		if w._hydrator.has_method("trim_lru_to"):
			w._hydrator.call("trim_lru_to", 32, false)


func _finalize_ground_and_street_trim() -> void:
	var w: Variant = _world()
	if w == null:
		return
	var streaming: Variant = w._svc_streaming
	if w._world_stream != null and is_instance_valid(w._world_stream):
		if w._world_stream.has_method("trim_intruding_civil_works_approaches"):
			w._world_stream.call("trim_intruding_civil_works_approaches")
		if w._world_stream.has_method("depress_intruding_terrain_voxel_chunks"):
			w._world_stream.call("depress_intruding_terrain_voxel_chunks")
	streaming.bind_deferred_street_relief_ground_material()
	if is_instance_valid(w._terrain_streamer):
		streaming.bind_ground_exclusions()


func _finalize_converged_boot() -> void:
	var w: Variant = _world()
	if w == null:
		return
	var streaming: Variant = w._svc_streaming
	if w.has_method("_init_hunt_runtime"):
		w.call("_init_hunt_runtime")
	w.call("_index_live_npcs_for_character_v2")
	w.call("_refresh_interaction_magnet_pool")
	if is_instance_valid(w.hud):
		if w.hud.has_method("configure_world_atlas"):
			w.hud.configure_world_atlas(streaming.wilderness_atlas())
		w.hud.bind_event_sources(w)

	var norm_tier: String = str(w._quality_tier)
	if w._city_composition_runtime != null and is_instance_valid(w._city_composition_runtime) and w._city_composition_runtime.is_mounted():
		w._city_composition_runtime.set_quality_tier(
			norm_tier,
			w,
			w.sun_light,
			w.world_env,
			fposmod(float(w._world_minutes) / 60.0, 24.0),
			w.call("_build_current_weather_state")
		)
		w._v5_water_last_synced_tier = norm_tier
	if w._using_v04_perf_telemetry and w._perf_telemetry_v2 != null and is_instance_valid(w._perf_telemetry_v2) and w._perf_telemetry_v2.has_method("apply_quality_tier"):
		w._perf_telemetry_v2.call("apply_quality_tier", norm_tier, false)
	if is_instance_valid(w._native_visibility):
		w._native_visibility.bind(w.world_stream_root, w.player)
		w._native_visibility.refresh_ranges()
	var cur_pos: Vector3 = w.player.global_position if w.player != null else streaming.get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0))
	if w._world_stream != null and is_instance_valid(w._world_stream) and w._world_stream.has_method("update_around"):
		w._world_stream.call("update_around", cur_pos, norm_tier, 0.0)
	if w._v5_relief_active:
		w._v5_aerial_cache_dirty = true
		w.call("_sync_v5_aerial_atmosphere", true)
		w.call("_sync_live_visual_focus_from_player", true)
		if w._v7_style_preset_code != w.V07_DEFAULT_STYLE_PRESET:
			w.call("apply_visual_style_preset", w._v7_style_preset_code)
	if w._hydrator != null:
		if w._hydrator.has_method("set_quality_tier"):
			w._hydrator.call("set_quality_tier", w._quality_tier)
		if w._hydrator.has_method("trim_lru_to"):
			w._hydrator.call("trim_lru_to", 48, true)
	w.call("_refresh_hud_panels")


func init_world_and_ecology() -> void:
	var w: Variant = _world()
	if w == null:
		return
	var streaming: Variant = w._svc_streaming
	var world_layout: Variant = {}
	_v5_relief_active = false
	_v5_plan_dict.clear()
	_v5_city_solution.clear()
	_v5_protected_volumes.clear()
	_v5_relief_edits.clear()
	_progressive_boot_active = should_use_progressive_boot()

	# 1. Dynamic binding to Track A3 SeedAssetHydrator
	var m_hyd: Dictionary = start_boot_phase()
	if ResourceLoader.exists(TRACK_A3_HYDRATOR_PATH):
		var h_res: Resource = ResourceLoader.load(TRACK_A3_HYDRATOR_PATH)
		if h_res is Script and (h_res as Script).can_instantiate():
			var h_inst: Variant = (h_res as Script).new()
			if h_inst is RefCounted:
				w._hydrator = h_inst as RefCounted
				if w._hydrator.has_method("set_catalog_manifest_path"):
					w._hydrator.call("set_catalog_manifest_path", "res://assets/catalog/catalog_manifest.json")
				if w._hydrator.has_method("set_production_strict_character_assets"):
					w._hydrator.call("set_production_strict_character_assets", true)
				if w._hydrator.has_method("set_quality_tier"):
					w._hydrator.call("set_quality_tier", w._quality_tier)
				# Avoid mid-boot LRU & shared-static byte-cap thrashing across repeated capital
				# placements during 2g/2h (prevents duplicate GLB/PNG decodes across WorldStream
				# and CityComposition; immediately tightened via _tighten_hydrator_for_ecology
				# before ecology/prop-dresser phases).
				if w._hydrator.has_method("set_lru_capacity"):
					w._hydrator.call("set_lru_capacity", maxi(384, int(w._hydrator.call("get_lru_capacity"))))
				if w._hydrator.has_method("set_lru_vram_budget_mb") and w._hydrator.has_method("get_lru_vram_budget_bytes"):
					var tier_vram_mb: float = float(w._hydrator.call("get_lru_vram_budget_bytes")) / 1048576.0
					w._hydrator.call("set_lru_vram_budget_mb", maxf(2400.0, tier_vram_mb))
				SeedAssetHydrator.set_shared_static_caps(192, 640 * SeedAssetHydrator.BYTES_PER_MIB)
	end_boot_phase("1a_hydrator_init", m_hyd)

	# 1b. Dynamic binding to Wave B SeedCatalogSpawnerRegistry (deferred in progressive boot)
	if not _progressive_boot_active:
		init_catalog_spawner_registry()

	if _generator_version == DEFAULT_GENERATOR_VERSION:
		world_layout = init_world_v5_relief_frozen_order(_progressive_boot_active)
	else:
		_progressive_boot_active = false
		world_layout = init_world_v4_legacy_order()

	# Initialize v0.2 SubsystemHub BEFORE initial NPC spawning so NpcAppearancePresenter
	# receives the live authoritative world_seed + subsystem_hub on first spawn.
	var m_hub1: Dictionary = start_boot_phase()
	init_v02_subsystem_hub()
	end_boot_phase("3a_v02_subsystem_hub", m_hub1)

	if _progressive_boot_active:
		# Spawn-critical path: hydrate hero avatar immediately, then enqueue outer city & ecology.
		if is_instance_valid(w._native_visibility):
			w._native_visibility.bind(w.world_stream_root, w.player)
		var m_hero_p: Dictionary = start_boot_phase()
		w.call("_hydrate_player_voxel_avatar")
		w.call("_init_character_v2_services")
		end_boot_phase("3g_hero_avatar_and_char_v2", m_hero_p)
		if not w._using_track_a3_world:
			streaming.build_standalone_capital_and_districts()
		_enqueue_progressive_boot_steps(world_layout)
		return

	# Synchronous full-convergence boot path
	_tighten_hydrator_for_ecology(w)
	init_npc_ecology_phase(world_layout)
	SeedAssetHydrator.set_shared_static_caps(48, 128 * SeedAssetHydrator.BYTES_PER_MIB)
	if w._hydrator != null:
		if w._hydrator.has_method("set_lru_capacity"):
			w._hydrator.call("set_lru_capacity", 32)
		if w._hydrator.has_method("set_lru_vram_budget_mb"):
			w._hydrator.call("set_lru_vram_budget_mb", 96.0)
		if w._hydrator.has_method("trim_non_static_lru"):
			w._hydrator.call("trim_non_static_lru")
		if w._hydrator.has_method("trim_lru_to"):
			w._hydrator.call("trim_lru_to", 32, false)

	# Dynamic binding to Track B6-B9 converged living-world runtimes
	var m_b69: Dictionary = start_boot_phase()
	w.call("_init_track_b6_audio_director")
	w.call("_init_track_b7_dungeon_delve")
	w.call("_init_track_b8_destruction_and_economy")
	w.call("_init_track_b9_society_director")
	end_boot_phase("3c_track_b6_b9", m_b69)

	# Dynamic binding to v0.2.0 converged runtimes (Micro-Landscapes, SubsystemHub, WorldPackSdk)
	var m_ml: Dictionary = start_boot_phase()
	streaming.init_v02_micro_landscape()
	end_boot_phase("3d_v02_micro_landscape", m_ml)
	var m_pd: Dictionary = start_boot_phase()
	streaming.init_v07_prop_dresser_and_wilderness()
	_bind_ecology_terrain_and_lair_floor(w)
	SeedAssetHydrator.set_shared_static_caps(48, 128 * SeedAssetHydrator.BYTES_PER_MIB)
	if w._hydrator != null:
		if w._hydrator.has_method("set_lru_capacity"):
			w._hydrator.call("set_lru_capacity", 32)
		if w._hydrator.has_method("set_lru_vram_budget_mb"):
			w._hydrator.call("set_lru_vram_budget_mb", 96.0)
		if w._hydrator.has_method("trim_non_static_lru"):
			w._hydrator.call("trim_non_static_lru")
		if w._hydrator.has_method("trim_lru_to"):
			w._hydrator.call("trim_lru_to", 24, true)
	end_boot_phase("3e_v07_prop_dresser_wilderness", m_pd)
	if is_instance_valid(w._native_visibility):
		w._native_visibility.bind(w.world_stream_root, w.player)
	init_v02_subsystem_hub()
	init_v02_world_pack_sdk()
	var m_w1: Dictionary = start_boot_phase()
	wire_wave1_world_subsystems()
	end_boot_phase("3f_wire_wave1_subsystems", m_w1)

	# Hydrate & clothe sculpted voxel Hero Avatar onto PlayerController
	var m_hero: Dictionary = start_boot_phase()
	w.call("_hydrate_player_voxel_avatar")
	w.call("_init_character_v2_services")
	end_boot_phase("3g_hero_avatar_and_char_v2", m_hero)

	if not w._using_track_a3_world:
		streaming.build_standalone_capital_and_districts()


func init_world_v4_legacy_order() -> Variant:
	var w: Variant = _world()
	if w == null:
		return {}
	var streaming: Variant = w._svc_streaming
	_site_plan_version = LEGACY_SITE_PLAN_VERSION
	_terrain_plan_digest = compute_legacy_site_plan_digest()
	_terrain_edit_revision = 0
	_city_layout_revision = 1
	_v5_relief_active = false
	return streaming.init_world_v4_legacy_stream()


func init_world_v5_relief_frozen_order(progressive_boot: bool = false) -> Variant:
	var w: Variant = _world()
	if w == null:
		return {}
	var streaming: Variant = w._svc_streaming
	var m_p0: Dictionary = start_boot_phase()
	var plan_check: Dictionary = load_and_validate_relief_v5_plan(RELIEF_V5_PLAN_PATH)
	if not bool(plan_check.get("ok", false)):
		push_warning("WorldBootstrap: v0.5 relief plan validation failed (%s), falling back to v0.4" % str(plan_check.get("reason", "unknown")))
		_generator_version = LEGACY_GENERATOR_VERSION
		_progressive_boot_active = false
		return init_world_v4_legacy_order()
	_v5_init_order_trace.append("site_plan_validated")
	end_boot_phase("2a_v5_plan_validate", m_p0)
	if w.has_method("_set_boot_overlay_progress"):
		w.call("_set_boot_overlay_progress", 0.22)

	var m_p1: Dictionary = start_boot_phase()
	var rust_ctx_ok: bool = init_shared_rust_relief_context_v5()
	end_boot_phase("2b_rust_configure_relief_v5", m_p1)
	if w.has_method("_set_boot_overlay_progress"):
		w.call("_set_boot_overlay_progress", 0.36)
	var m_p2: Dictionary = start_boot_phase()
	var support_fn: Callable = Callable(w, "sample_relief_support_v5")
	streaming.init_v5_micro_landscape_habitat(support_fn)
	_v5_init_order_trace.append("rust_relief_context_configured:%s" % ("ok" if rust_ctx_ok else "fallback"))
	end_boot_phase("2c_micro_landscape_habitat", m_p2)

	var m_p3: Dictionary = start_boot_phase()
	_v5_city_solution = {}
	if _world_gen_node != null and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("get_relief_city_solution_v5"):
		var raw_sol: Variant = _world_gen_node.call("get_relief_city_solution_v5")
		if raw_sol is Dictionary:
			_v5_city_solution = raw_sol as Dictionary
	_v5_init_order_trace.append("city_solution_retrieved:%s" % ("ok" if bool(_v5_city_solution.get("ok", false)) else "empty"))
	end_boot_phase("2d_get_city_solution_v5", m_p3)

	var m_p4: Dictionary = start_boot_phase()
	var v7_site_solved: bool = streaming.solve_capital_site_v7()
	if v7_site_solved:
		_v5_init_order_trace.append("v7_capital_site_solved:%d" % int(streaming._v7_site_revision_id))
	end_boot_phase("2e_rust_solve_capital_site_v7", m_p4)
	if w.has_method("_set_boot_overlay_progress"):
		w.call("_set_boot_overlay_progress", 0.52)

	var world_layout: Variant = streaming.init_world_v5_relief_stream(support_fn, v7_site_solved, progressive_boot)
	_v5_relief_active = true
	_v5_init_order_trace.append("terrain_habitat_horizon_bound")
	if w.has_method("_set_boot_overlay_progress"):
		w.call("_set_boot_overlay_progress", 0.78)
	return world_layout


func switch_world_generator_version(target_gen_ver: int, target_seed: int) -> void:
	var w: Variant = _world()
	if w == null:
		return
	_boot_queue.clear()
	_boot_deferred_world_layout = {}
	_progressive_boot_active = false
	_boot_converged = true
	var streaming: Variant = w._svc_streaming
	streaming.drop_surface_detail()
	if w._interaction_ray != null and is_instance_valid(w._interaction_ray):
		if w._interaction_ray.has_method("clear_cached_targets"):
			w._interaction_ray.call("clear_cached_targets")
		elif w._interaction_ray.has_method("clear_proximity_candidates"):
			w._interaction_ray.call("clear_proximity_candidates")
	w._world_layout_cache.clear()
	w._interactive_chests.clear()

	if w._perf_telemetry_v2 != null and is_instance_valid(w._perf_telemetry_v2) and w._perf_telemetry_v2.has_method("detach_and_cleanup"):
		w._perf_telemetry_v2.call("detach_and_cleanup")

	streaming.teardown_world_streaming_nodes()

	if _world_gen_node != null and is_instance_valid(_world_gen_node):
		if _world_gen_node.get_parent() != null:
			_world_gen_node.get_parent().remove_child(_world_gen_node)
		_world_gen_node.free()
	_world_gen_node = null
	if _context != null:
		_context.world_gen_node = null

	_v5_relief_active = false
	_v5_plan_dict.clear()
	_v5_city_solution.clear()
	_v5_protected_volumes.clear()
	_v5_relief_edits.clear()
	w._v5_aerial_sync_report.clear()

	_generator_version = target_gen_ver
	_world_seed = target_seed
	if _context != null:
		_context.generator_version = target_gen_ver
		_context.world_seed = target_seed
	if _generator_version == DEFAULT_GENERATOR_VERSION:
		init_world_v5_relief_frozen_order()
		if streaming._city_composition_runtime != null and is_instance_valid(streaming._city_composition_runtime):
			streaming._city_composition_runtime.bind_water_domain(
				w._harbor_water_mat,
				w._waterfall_volume_mat,
				w._waterfall_volume_mesh,
				w.waterfall_fog,
				w._harbor_water_root,
				w._quality_tier,
				streaming._city_composition_runtime.get_active_lighting_frame(),
				w._sluice_open
			)
	else:
		init_world_v4_legacy_order()
		streaming.init_v02_micro_landscape()
	streaming.init_v07_prop_dresser_and_wilderness()
	if is_instance_valid(w._native_visibility):
		w._native_visibility.bind(w.world_stream_root, w.player)
	if is_instance_valid(w.hud):
		w.hud.configure_world_atlas(streaming.wilderness_atlas())

	if w._perf_telemetry_v2 != null and is_instance_valid(w._perf_telemetry_v2) and w._perf_telemetry_v2.has_method("attach_to_world"):
		w._perf_telemetry_v2.call("attach_to_world", w, streaming._world_stream, streaming._terrain_streamer, w._atmosphere_v2, w.hud, w._quality_tier)
		if w._perf_telemetry_v2.has_method("register_water_material"):
			if w._harbor_water_mat != null:
				w._perf_telemetry_v2.call("register_water_material", w._harbor_water_mat)
			if w._trough_water_mat != null:
				w._perf_telemetry_v2.call("register_water_material", w._trough_water_mat)
		if w.player != null and w.player.camera != null and w._perf_telemetry_v2.has_method("bind_camera"):
			w._perf_telemetry_v2.call("bind_camera", w.player.camera)
	w.call("_refresh_interaction_magnet_pool")
	wire_wave1_world_subsystems()
	if is_instance_valid(w.hud):
		w.hud.bind_event_sources(w)
	w.call("set_quality_tier", w._quality_tier)


func _resolve_rpg_progression_node() -> Node:
	if _subsystem_hub != null and is_instance_valid(_subsystem_hub) and _subsystem_hub.has_method("get_rpg_progression"):
		var raw_rpg: Variant = _subsystem_hub.call("get_rpg_progression")
		if raw_rpg is Node and is_instance_valid(raw_rpg):
			return raw_rpg as Node
	return null


func init_v04_vessel_helm() -> void:
	var w: Variant = _world()
	if w == null:
		return
	# 1. V04-SAIL: Playable Brigantine helm + wind sailing
	if w._vessel_helm_ctrl == null and w._vessel_wind_rig != null and is_instance_valid(w._vessel_wind_rig) and ResourceLoader.exists(V04_VESSEL_HELM_PATH):
		var vh_res: Resource = ResourceLoader.load(V04_VESSEL_HELM_PATH)
		if vh_res is Script and (vh_res as Script).can_instantiate():
			var vh_inst: Variant = (vh_res as Script).new()
			if vh_inst is Node3D:
				w._vessel_helm_ctrl = vh_inst as Node3D
				w._vessel_helm_ctrl.name = "SeedVesselHelmController"
				if w._vessel_helm_ctrl.has_method("attach_to_world"):
					var vh_attach: Variant = w._vessel_helm_ctrl.call(
						"attach_to_world",
						w,
						w._vessel_wind_rig,
						w.player,
						w._atmosphere_v2,
						w.hud,
						{
							"auto_step_physics": true,
							"step_vessel_rig_internally": true,
						}
					)
					if vh_attach is Dictionary and bool((vh_attach as Dictionary).get("ok", false)):
						w._using_v04_vessel_helm = true


func init_v04_wardrobe_sync() -> void:
	var w: Variant = _world()
	if w == null:
		return
	var rpg_prog: Node = _resolve_rpg_progression_node()
	# 2. V04-WARDROBE-SYNC: Unified 3P garment <-> 1P sleeve/bracer sync + stats
	if w._wardrobe_1p_sync == null and w.player != null and ResourceLoader.exists(V04_WARDROBE_SYNC_PATH):
		var ws_res: Resource = ResourceLoader.load(V04_WARDROBE_SYNC_PATH)
		if ws_res is Script and (ws_res as Script).can_instantiate():
			var ws_inst: Variant = (ws_res as Script).new()
			if ws_inst is Node:
				w._wardrobe_1p_sync = ws_inst as Node
				w._wardrobe_1p_sync.name = "SeedWardrobe1pSync"
				w.add_child(w._wardrobe_1p_sync)
				w._wardrobe_1p_sync.set_formal_wardrobe_handler(func(request: Dictionary) -> Dictionary:
					return PlayerWardrobe.handle(w, request))
				if w._hydrator != null and w._wardrobe_1p_sync.has_method("set_shared_hydrator"):
					w._wardrobe_1p_sync.call("set_shared_hydrator", w._hydrator)
				if w._wardrobe_1p_sync.has_method("attach_to_world"):
					w._wardrobe_1p_sync.call("attach_to_world", w.player, w._hero_wearable_fitter, rpg_prog, w.hud, w._hero_avatar_node, w._hydrator)
					w._using_v04_wardrobe_sync = bool(w._wardrobe_1p_sync.call("is_attached")) if w._wardrobe_1p_sync.has_method("is_attached") else true
					if w._hero_wearable_fitter != null and is_instance_valid(w._hero_wearable_fitter):
						w._hero_wearable_count = w._hero_wearable_fitter.get_fitted_count()


func init_v04_combat_ecology() -> void:
	var w: Variant = _world()
	if w == null:
		return
	var rpg_prog: Node = _resolve_rpg_progression_node()
	# 3. V04-COMBAT-ECOLOGY + M3-08 bind_combat_loop bridge
	if w._combat_ecology_loop == null and ResourceLoader.exists(V04_COMBAT_ECOLOGY_PATH):
		var ce_res: Resource = ResourceLoader.load(V04_COMBAT_ECOLOGY_PATH)
		if ce_res is Script and (ce_res as Script).can_instantiate():
			var ce_inst: Variant = (ce_res as Script).new()
			if ce_inst is Node3D:
				w._combat_ecology_loop = ce_inst as Node3D
				w._combat_ecology_loop.name = "SeedCombatEcologyLoop"
				if w._combat_ecology_loop.has_method("attach_to_world"):
					var ce_attach: Variant = w._combat_ecology_loop.call("attach_to_world", w, w._npc_ecology, rpg_prog, w._audio_director, w.hud)
					if ce_attach is Dictionary and bool((ce_attach as Dictionary).get("ok", false)):
						w._using_v04_combat_ecology = true
						w._combat_ecology_loop.set("manage_npc_visuals_stepping", false)
						var wilds_pos: Vector3 = w.call("_get_district_pos", "wilds_camp", Vector3(-740.0, 34.0, -620.0)) as Vector3
						if w._combat_ecology_loop.has_method("register_campfire"):
							w._combat_ecology_loop.call("register_campfire", "wilds_campfire", wilds_pos + Vector3(2.0, 0.2, -4.0), true)
						# Wire M3-08 dual-clock combat loop directly into PlayerController & WorldCombatService
						if w._svc_combat != null and w._svc_combat.has_method("bind_combat_loop"):
							w._svc_combat.call("bind_combat_loop", w._combat_ecology_loop, w.player)
							_wave2_wiring_report["companions_synced"] = w._svc_combat.get_party_companions().size()


func init_v04_perf_telemetry() -> void:
	var w: Variant = _world()
	if w == null:
		return
	# 4. V04-PERF-REGRESSION: 4-tier profiler + visual budget governor
	if w._perf_telemetry_v2 == null and ResourceLoader.exists(V04_PERF_TELEMETRY_PATH):
		var pt_res: Resource = ResourceLoader.load(V04_PERF_TELEMETRY_PATH)
		if pt_res is Script and (pt_res as Script).can_instantiate():
			var pt_inst: Variant = (pt_res as Script).new()
			if pt_inst is Node:
				w._perf_telemetry_v2 = pt_inst as Node
				w._perf_telemetry_v2.name = "SeedPerfTelemetryV2"
				w._perf_telemetry_v2.set("enable_f2_hotkey", false)
				if w._perf_telemetry_v2.has_method("attach_to_world"):
					var pt_attach: Variant = w._perf_telemetry_v2.call(
						"attach_to_world",
						w,
						w._world_stream,
						w._terrain_streamer,
						w._atmosphere_v2,
						w.hud,
						w._quality_tier
					)
					if pt_attach is Dictionary and bool((pt_attach as Dictionary).get("ok", false)):
						w._using_v04_perf_telemetry = true
						if w._perf_telemetry_v2.has_method("register_water_material"):
							if w._harbor_water_mat != null:
								w._perf_telemetry_v2.call("register_water_material", w._harbor_water_mat)
							if w._trough_water_mat != null:
								w._perf_telemetry_v2.call("register_water_material", w._trough_water_mat)
						if w.player != null and w.player.camera != null and w._perf_telemetry_v2.has_method("bind_camera"):
							w._perf_telemetry_v2.call("bind_camera", w.player.camera)


func init_v04_subsystems() -> void:
	init_v04_vessel_helm()
	init_v04_wardrobe_sync()
	init_v04_combat_ecology()
	init_v04_perf_telemetry()
	SeedAssetHydrator.reset_shared_static_caps()
	var w: Variant = _world()
	if w != null and w._hydrator != null:
		if w._hydrator.has_method("set_quality_tier"):
			w._hydrator.call("set_quality_tier", w._quality_tier)
		if w._hydrator.has_method("trim_non_static_lru"):
			w._hydrator.call("trim_non_static_lru")
		if w._hydrator.has_method("trim_lru_to"):
			w._hydrator.call("trim_lru_to", 24, true)


func cleanup_bootstrap_runtime() -> void:
	WaterDomainRenderer.drain_pending()
	GroundMaterial.release()
	WorldgenConfig.release()
	_boot_queue.clear()
	_boot_deferred_world_layout = {}
	_boot_deferred_steps_executed.clear()
	_progressive_boot_active = false
	_boot_converged = true
	_boot_is_flushing = false
	if _world_gen_node != null and is_instance_valid(_world_gen_node):
		if _world_gen_node.get_parent() != null:
			_world_gen_node.get_parent().remove_child(_world_gen_node)
		_world_gen_node.free()
	_world_gen_node = null
	_v5_relief_active = false
	_v5_plan_dict.clear()
	_v5_city_solution.clear()
	_v5_protected_volumes.clear()
	_v5_relief_edits.clear()
	_v5_init_order_trace.clear()
	_player_input_enabled = false
	if _world_pack_sdk != null and is_instance_valid(_world_pack_sdk) and _world_pack_sdk.has_method("cleanup"):
		_world_pack_sdk.call("cleanup")
	if _subsystem_hub != null and is_instance_valid(_subsystem_hub) and _subsystem_hub.has_method("cleanup"):
		_subsystem_hub.call("cleanup")
	_subsystem_hub = null
	_world_pack_sdk = null
	_using_v02_subsystem_hub = false
	_using_v02_world_pack_sdk = false
	_wave2_wiring_report.clear()
	if _runtime_node != null and is_instance_valid(_runtime_node):
		if _runtime_node.has_method("close"):
			_runtime_node.call("close", 0)
	_runtime_node = null


func _on_configure(context: WorldContext) -> Error:
	_world_seed = context.world_seed if context.world_seed > 0 else DEFAULT_WORLD_SEED
	_world_seed_id = context.world_seed_id if not context.world_seed_id.is_empty() else "cinder_crown_%d" % _world_seed
	_generator_version = context.generator_version if (
		context.generator_version == LEGACY_GENERATOR_VERSION or context.generator_version == DEFAULT_GENERATOR_VERSION
	) else DEFAULT_GENERATOR_VERSION
	_launch_config = context.launch_config.duplicate(true)
	_is_headless = context.is_headless
	_init_trace = PackedStringArray(["generator_version_resolved:%d" % _generator_version])
	return OK


func _on_activate() -> Error:
	record_boot_milestone("runtime_world_opened")
	if _context != null:
		_context.emit_domain_event(&"world.bootstrapped", {
			"world_seed": _world_seed,
			"generator_version": _generator_version,
		}, 0)
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"generator_version": _generator_version,
		"world_seed": _world_seed,
		"world_seed_id": _world_seed_id,
		"launch_config": _launch_config.duplicate(true),
		"init_trace": Array(_init_trace),
	}


func _on_restore_state(data: Dictionary) -> Error:
	var gv: int = int(data.get("generator_version", DEFAULT_GENERATOR_VERSION))
	if gv != LEGACY_GENERATOR_VERSION and gv != DEFAULT_GENERATOR_VERSION:
		return ERR_INVALID_DATA
	_generator_version = gv
	_world_seed = int(data.get("world_seed", _world_seed))
	_world_seed_id = str(data.get("world_seed_id", _world_seed_id))
	_launch_config = (data.get("launch_config", {}) as Dictionary).duplicate(true)
	_init_trace = PackedStringArray()
	for entry_v: Variant in (data.get("init_trace", []) as Array):
		_init_trace.append(str(entry_v))
	return OK


func _on_shutdown() -> void:
	cleanup_bootstrap_runtime()
	_init_trace.clear()
