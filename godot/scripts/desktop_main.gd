class_name DesktopMain
extends Node

## Official single-player desktop entry controller composing 318 (SeedGame),
## 410 (CapitalSlice), 412 (SaveSlots + CloudSync), 413 (QualityPolicy + StreamBudget
## + AccessibilityVideo), DesktopServices (Blueprint section 3.5 Seat 414A),
## and Track A4 interactive LaunchMenu -> SeedWorldMain unified playable world.
##
## Invariants:
## - Single official desktop entry point: res://scenes/desktop_main.tscn.
## - Preflights GDExtension classes via untyped ClassDB.class_exists (zero static Seed*Node types).
## - Fails gracefully to offline diagnostic mode when native extensions are absent.
## - Multiplayer entry strictly reports "multiplayer_tbd" unavailable.
## - 100% backwards-compatible with wp_414a.gd and live_414a.gd.

const SEED_GAME_SCENE_PATH: String = "res://scenes/seed_game.tscn"
const CAPITAL_SLICE_SCENE_PATH: String = "res://scenes/capital_slice.tscn"
const LAUNCH_MENU_SCENE_PATH: String = "res://scenes/launch_menu.tscn"
const SEED_WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const QUICKSAVE_PATH: String = "user://saves/quicksave.json"
const VISUAL_TOUR_V07_CONFIG_PATH: String = "res://data/visual_tour_v07.json"
const VISUAL_TOUR_DELIVERY_CONFIG_PATH: String = "res://data/visual_tour_delivery.json"
const REQUIRED_EXTENSION_CLASSES: Array[String] = ["SeedRuntimeNode", "SeedSaveNode"]
const HIDPI_3D_CAP_MAX_HEIGHT_PX: int = 1080
const HIDPI_3D_CAP_MIN_SCALE: float = 0.5
const HIDPI_3D_CAP_MAX_SCALE: float = 1.0
const QualityProfileScript = preload("res://scripts/seed_quality_profile.gd")
const PerfCaptureScript = preload("res://scripts/perf_capture.gd")
const TelemetryCollectorScript = preload("res://scripts/performance/perf_telemetry_collector.gd")

@export var force_auto_boot: bool = false

var boot_mode: String = "uninitialized"
var paused: bool = false
var active_quality_tier: String = "High"
var active_platform_profile: String = "default"

var _mounted_game: Node = null
var _mounted_city: Node = null
var _mounted_launch_menu: Node = null
var _mounted_world: Node = null
var _live_controls: SeedDesktopLiveControls = null
var _last_boot_report: Dictionary = {}
var _interactive_booted: bool = false
var _visual_capture: SeedNativeVisualCapture = null
var _visual_tour_world_ref: WeakRef = null
var _visual_tour_quit_on_done: bool = false
var _last_visual_tour_receipt: Dictionary = {}
var _hidpi_3d_cap_enabled: bool = false
var _hidpi_3d_cap_applied_scale: float = 1.0
var _hidpi_3d_cap_applied_mode: int = int(Viewport.SCALING_3D_MODE_BILINEAR)
var _hidpi_3d_cap_last_vp_size: Vector2i = Vector2i.ZERO
var _hidpi_3d_cap_fill_reduction: float = 1.0
var _visual_tour_scaling_bypass: bool = false
var _active_visual_tour_profile: String = ""
var _viewport_size_signal_connected: bool = false
var _connected_viewport: Viewport = null
var _perf_overlay_requested: bool = false
var _native_retina_requested: bool = false
var _macos_tbdr_applied: bool = false
var _macos_tbdr_state: Dictionary = {}
var _benchmark_requested: bool = false
var _benchmark_target_frames: int = 120
var _benchmark_warmup_frames: int = 30
var _benchmark_out_path: String = ""
var _benchmark_quit_on_done: bool = false
var _benchmark_capture: Node = null
var _benchmark_frames_collected: int = 0
var _benchmark_device_profile: Dictionary = {}
var _last_benchmark_receipt: Dictionary = {}


func _ready() -> void:
	set_process(false)
	var cli: Dictionary = parse_launch_args()
	var requested_tier: String = str(cli.get("quality", ""))
	if not requested_tier.is_empty():
		active_quality_tier = _normalize_tier(requested_tier)
	var requested_platform: String = str(cli.get("platform_profile", "")).strip_edges()
	if not requested_platform.is_empty():
		active_platform_profile = QualityProfileScript.normalize_platform_profile(requested_platform)
	else:
		active_platform_profile = QualityProfileScript.detect_host_platform_profile()
	_perf_overlay_requested = bool(cli.get("perf_overlay", false))
	_native_retina_requested = bool(cli.get("native_retina", false))
	_benchmark_requested = bool(cli.get("benchmark", false))
	_benchmark_target_frames = maxi(10, int(cli.get("benchmark_frames", 120)))
	_benchmark_out_path = str(cli.get("benchmark_out", "")).strip_edges()
	_benchmark_quit_on_done = bool(cli.get("benchmark_quit", false))

	if bool(cli.get("no_auto_boot", false)):
		return

	# Keep passive for unit/integration SceneTree harnesses (wp_414a / live_414a)
	# unless explicitly opted in via force_auto_boot or --auto-boot / --quick-play.
	if _is_script_runner() and not force_auto_boot and not bool(cli.get("auto_boot", false)) and not bool(cli.get("quick_play", false)):
		return

	var boot_opts: Dictionary = {
		"quick_play": bool(cli.get("quick_play", false)) or _benchmark_requested,
		"quality": active_quality_tier,
		"platform_profile": active_platform_profile,
		"perf_overlay": _perf_overlay_requested,
		"native_retina": _native_retina_requested,
		"benchmark": _benchmark_requested,
		"benchmark_frames": _benchmark_target_frames,
		"benchmark_out": _benchmark_out_path,
		"benchmark_quit": _benchmark_quit_on_done,
	}
	var requested_tour: String = str(cli.get("visual_tour", "")).strip_edges()
	if not requested_tour.is_empty():
		boot_opts["visual_tour"] = requested_tour
		boot_opts["visual_tour_profile"] = str(cli.get("visual_tour_profile", ""))
		boot_opts["visual_tour_out"] = str(cli.get("visual_tour_out", ""))
		boot_opts["visual_tour_quit"] = bool(cli.get("visual_tour_quit", false))
		boot_opts["visual_tour_cameras"] = cli.get("visual_tour_cameras", [])
		boot_opts["visual_tour_conditions"] = cli.get("visual_tour_conditions", [])
		boot_opts["visual_tour_commit"] = str(cli.get("visual_tour_commit", ""))
		boot_opts["visual_tour_build_hash"] = str(cli.get("visual_tour_build_hash", ""))

	boot_interactive(boot_opts)


func _process(delta: float) -> void:
	var delegated_world: Node = _get_delegated_visual_tour_world()
	if delegated_world != null:
		var w_step: Dictionary = delegated_world.call("poll_visual_tour_v7") as Dictionary
		if bool(w_step.get("done", false)):
			if not w_step.has("receipt") or not (w_step["receipt"] is Dictionary) or (w_step["receipt"] as Dictionary).is_empty():
				w_step["receipt"] = delegated_world.call("get_visual_tour_v7_receipt")
			_finish_visual_tour(w_step)
		return
	if _visual_capture != null and _visual_capture.is_active():
		var step: Dictionary = _visual_capture.poll_capture()
		if bool(step.get("done", false)):
			_finish_visual_tour(step)
		return
	if _benchmark_capture != null and is_instance_valid(_benchmark_capture):
		_step_live_benchmark(delta)
		return
	set_process(false)


func _exit_tree() -> void:
	_disconnect_viewport_resize_signal()
	cancel_visual_tour()
	cancel_live_benchmark()
	_detach_and_free_live_controls(true)
	_disconnect_launch_menu_signals()
	_disconnect_world_signals()


func _is_script_runner() -> bool:
	var args: PackedStringArray = OS.get_cmdline_args()
	for i: int in range(args.size()):
		var tok: String = args[i]
		if tok == "--script" or tok == "-s":
			return true
	return false


func parse_launch_args() -> Dictionary:
	return parse_launch_args_from([
		OS.get_cmdline_args(),
		OS.get_cmdline_user_args(),
	])


func parse_launch_args_from(arg_lists: Array) -> Dictionary:
	var no_auto_boot: bool = false
	var auto_boot: bool = false
	var quick_play: bool = false
	var quality: String = ""
	var visual_tour: String = ""
	var visual_tour_profile: String = ""
	var visual_tour_out: String = ""
	var visual_tour_quit: bool = false
	var visual_tour_cameras: Array[String] = []
	var visual_tour_conditions: Array[String] = []
	var visual_tour_commit: String = ""
	var visual_tour_build_hash: String = ""
	var platform_profile: String = ""
	var perf_overlay: bool = false
	var native_retina: bool = false
	var benchmark: bool = false
	var benchmark_frames: int = 120
	var benchmark_out: String = ""
	var benchmark_quit: bool = false

	for raw_list: Variant in arg_lists:
		var args: PackedStringArray = PackedStringArray()
		if raw_list is PackedStringArray:
			args = raw_list as PackedStringArray
		elif raw_list is Array:
			for item: Variant in (raw_list as Array):
				args.append(str(item))
		for i: int in range(args.size()):
			var tok: String = args[i].strip_edges()
			if tok == "--no-auto-boot":
				no_auto_boot = true
			elif tok == "--auto-boot":
				auto_boot = true
			elif tok == "--quick-play":
				quick_play = true
			elif tok == "--quality" and i + 1 < args.size():
				quality = args[i + 1].strip_edges()
			elif tok.begins_with("--quality="):
				quality = tok.substr("--quality=".length()).strip_edges()
			elif tok == "--visual-tour" and i + 1 < args.size():
				visual_tour = args[i + 1].strip_edges()
			elif tok.begins_with("--visual-tour="):
				visual_tour = tok.substr("--visual-tour=".length()).strip_edges()
			elif (tok == "--tour-profile" or tok == "--visual-tour-profile") and i + 1 < args.size():
				visual_tour_profile = args[i + 1].strip_edges()
			elif tok.begins_with("--tour-profile="):
				visual_tour_profile = tok.substr("--tour-profile=".length()).strip_edges()
			elif tok.begins_with("--visual-tour-profile="):
				visual_tour_profile = tok.substr("--visual-tour-profile=".length()).strip_edges()
			elif tok == "--visual-tour-out" and i + 1 < args.size():
				visual_tour_out = args[i + 1].strip_edges()
			elif tok.begins_with("--visual-tour-out="):
				visual_tour_out = tok.substr("--visual-tour-out=".length()).strip_edges()
			elif tok == "--visual-tour-quit":
				visual_tour_quit = true
			elif tok.begins_with("--visual-tour-quit="):
				var qval: String = tok.substr("--visual-tour-quit=".length()).strip_edges().to_lower()
				visual_tour_quit = (qval == "1" or qval == "true" or qval == "yes")
			elif (tok == "--visual-tour-cameras" or tok == "--cameras") and i + 1 < args.size():
				visual_tour_cameras = _parse_csv_list(args[i + 1])
			elif tok.begins_with("--visual-tour-cameras="):
				visual_tour_cameras = _parse_csv_list(tok.substr("--visual-tour-cameras=".length()))
			elif tok.begins_with("--cameras="):
				visual_tour_cameras = _parse_csv_list(tok.substr("--cameras=".length()))
			elif (tok == "--conditions" or tok == "--visual-tour-conditions") and i + 1 < args.size():
				visual_tour_conditions = _parse_csv_list(args[i + 1])
			elif tok.begins_with("--conditions="):
				visual_tour_conditions = _parse_csv_list(tok.substr("--conditions=".length()))
			elif tok.begins_with("--visual-tour-conditions="):
				visual_tour_conditions = _parse_csv_list(tok.substr("--visual-tour-conditions=".length()))
			elif tok == "--commit" and i + 1 < args.size():
				visual_tour_commit = args[i + 1].strip_edges()
			elif tok.begins_with("--commit="):
				visual_tour_commit = tok.substr("--commit=".length()).strip_edges()
			elif tok == "--build-hash" and i + 1 < args.size():
				visual_tour_build_hash = args[i + 1].strip_edges()
			elif tok.begins_with("--build-hash="):
				visual_tour_build_hash = tok.substr("--build-hash=".length()).strip_edges()
			elif tok == "--platform-profile" and i + 1 < args.size():
				platform_profile = args[i + 1].strip_edges()
			elif tok.begins_with("--platform-profile="):
				platform_profile = tok.substr("--platform-profile=".length()).strip_edges()
			elif tok == "--perf-overlay":
				perf_overlay = true
			elif tok.begins_with("--perf-overlay="):
				var pval: String = tok.substr("--perf-overlay=".length()).strip_edges().to_lower()
				perf_overlay = (pval == "1" or pval == "true" or pval == "yes")
			elif tok == "--native-retina":
				native_retina = true
			elif tok == "--benchmark":
				benchmark = true
			elif tok.begins_with("--benchmark="):
				benchmark = true
				var bval: String = tok.substr("--benchmark=".length()).strip_edges()
				if bval.is_valid_int():
					benchmark_frames = maxi(10, int(bval))
			elif tok == "--benchmark-out" and i + 1 < args.size():
				benchmark_out = args[i + 1].strip_edges()
			elif tok.begins_with("--benchmark-out="):
				benchmark_out = tok.substr("--benchmark-out=".length()).strip_edges()
			elif tok == "--benchmark-quit":
				benchmark_quit = true
			elif tok.begins_with("--benchmark-quit="):
				var bqv: String = tok.substr("--benchmark-quit=".length()).strip_edges().to_lower()
				benchmark_quit = (bqv == "1" or bqv == "true" or bqv == "yes")

	return {
		"no_auto_boot": no_auto_boot,
		"auto_boot": auto_boot,
		"quick_play": quick_play,
		"quality": quality,
		"platform_profile": platform_profile,
		"perf_overlay": perf_overlay,
		"native_retina": native_retina,
		"benchmark": benchmark,
		"benchmark_frames": benchmark_frames,
		"benchmark_out": benchmark_out,
		"benchmark_quit": benchmark_quit,
		"visual_tour": visual_tour,
		"visual_tour_profile": visual_tour_profile,
		"visual_tour_out": visual_tour_out,
		"visual_tour_quit": visual_tour_quit,
		"visual_tour_cameras": visual_tour_cameras,
		"visual_tour_conditions": visual_tour_conditions,
		"visual_tour_commit": visual_tour_commit,
		"visual_tour_build_hash": visual_tour_build_hash,
	}


func _parse_csv_list(raw: String) -> Array[String]:
	var out: Array[String] = []
	for part: String in raw.split(",", false):
		var clean: String = part.strip_edges()
		if not clean.is_empty():
			out.append(clean)
	return out


func _normalize_tier(raw: String) -> String:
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


func _policy_tier_name(tier: String) -> String:
	var norm: String = _normalize_tier(tier)
	if norm == "Medium":
		return "Med"
	return norm


func preflight_extensions() -> Dictionary:
	var present: Array[String] = []
	var missing: Array[String] = []
	for cls_name in REQUIRED_EXTENSION_CLASSES:
		if ClassDB.class_exists(cls_name):
			present.append(cls_name)
		else:
			missing.append(cls_name)

	var all_ok: bool = missing.is_empty()
	boot_mode = "official_desktop_ready" if all_ok else "offline_diagnostic_fallback"

	var banner: Node = get_node_or_null("DiagnosticLayer/DiagnosticBanner")
	if banner != null and banner is Label:
		if all_ok:
			(banner as Label).text = "DesktopMain: Extensions verified (official single-player ready)"
		else:
			(banner as Label).text = (
				"DesktopMain: Offline diagnostic fallback (missing extensions: %s)"
				% ", ".join(missing)
			)

	return {
		"ok": all_ok,
		"boot_mode": boot_mode,
		"present_classes": present,
		"missing_classes": missing,
		"fallback_active": not all_ok,
	}


func boot_sequence(save_dir: String = "") -> Dictionary:
	var preflight: Dictionary = preflight_extensions()

	var services: Node = get_node_or_null("DesktopServices")
	var platform: Dictionary = {}
	if services != null and services.has_method("get_platform_summary"):
		platform = services.call("get_platform_summary")
		services.call(
			"record_diagnostic_event",
			"boot_preflight",
			"Completed extension preflight",
			{"boot_mode": boot_mode, "missing_count": (preflight["missing_classes"] as Array).size()}
		)

	var save_slots: Node = get_node_or_null("SaveSlots")
	var repair: Dictionary = {"ok": true, "skipped": true}
	if save_slots != null:
		if not save_dir.is_empty():
			save_slots.set("save_dir", save_dir)
		if save_slots.has_method("cold_start_repair"):
			repair = save_slots.call("cold_start_repair", save_dir)

	var cloud_sync: Node = get_node_or_null("CloudSync")
	var cloud_status: Dictionary = {"available": false, "status": "steam_cloud_unavailable"}
	if cloud_sync != null and cloud_sync.has_method("get_cloud_status"):
		cloud_status = cloud_sync.call("get_cloud_status")

	var qp: Node = get_node_or_null("QualityPolicy")
	var quality_plan: Dictionary = {}
	if qp != null and qp.has_method("select"):
		quality_plan = qp.call("select", {"p95_frame_ms": 14.0}, _detect_gpu_backend(), _policy_tier_name(active_quality_tier))

	var sb: Node = get_node_or_null("StreamBudget")
	var stream_plan: Dictionary = {}
	if sb != null and sb.has_method("allocate_frame_budget"):
		stream_plan = sb.call("allocate_frame_budget", str(quality_plan.get("tier", "High")), 1024.0)

	var av: Node = get_node_or_null("AccessibilityVideo")
	var access_opts: Dictionary = {}
	if av != null and av.has_method("get_options"):
		access_opts = av.call("get_options")

	if active_platform_profile == QualityProfileScript.PLATFORM_PROFILE_DEFAULT:
		active_platform_profile = QualityProfileScript.detect_host_platform_profile()

	var report: Dictionary = {
		"ok": true,
		"entry_scene": "res://scenes/desktop_main.tscn",
		"preflight": preflight,
		"platform": platform,
		"platform_profile": active_platform_profile,
		"save_repair": repair,
		"cloud_status": cloud_status,
		"quality_plan": quality_plan,
		"stream_budget": stream_plan,
		"accessibility_video": access_opts,
		"multiplayer": request_multiplayer_entry(),
		"quality_tier": active_quality_tier,
	}
	_last_boot_report = report.duplicate(true)
	return report


func get_boot_report() -> Dictionary:
	var report: Dictionary = _last_boot_report.duplicate(true)
	report["boot_mode"] = boot_mode
	report["paused"] = paused
	report["quality_tier"] = active_quality_tier
	report["platform_profile"] = active_platform_profile
	report["interactive_booted"] = _interactive_booted
	report["launch_menu_mounted"] = (_mounted_launch_menu != null and is_instance_valid(_mounted_launch_menu))
	report["seed_world_mounted"] = (_mounted_world != null and is_instance_valid(_mounted_world))
	report["live_controls_attached"] = (_live_controls != null and is_instance_valid(_live_controls))
	report["legacy_game_mounted"] = (_mounted_game != null and is_instance_valid(_mounted_game))
	report["capital_slice_mounted"] = (_mounted_city != null and is_instance_valid(_mounted_city))
	report["perf_overlay_requested"] = _perf_overlay_requested
	report["benchmark_active"] = (_benchmark_capture != null and is_instance_valid(_benchmark_capture))
	report["macos_tbdr_applied"] = _macos_tbdr_applied
	report["macos_tbdr_profile"] = _macos_tbdr_state.duplicate(true)
	var tour_st: Dictionary = get_visual_tour_status()
	report["visual_tour_active"] = bool(tour_st.get("active", false))
	report["visual_tour_status"] = str(tour_st.get("status", "idle"))
	var scale_summary: Dictionary = get_viewport_3d_scaling_summary()
	report["scaling_3d_scale"] = float(scale_summary.get("scaling_3d_scale", 1.0))
	report["viewport_3d_scaling"] = scale_summary
	return report


func boot_interactive(opts: Dictionary = {}) -> Dictionary:
	if opts.has("quality"):
		active_quality_tier = _normalize_tier(str(opts["quality"]))
	if opts.has("platform_profile") and not str(opts["platform_profile"]).strip_edges().is_empty():
		active_platform_profile = QualityProfileScript.normalize_platform_profile(str(opts["platform_profile"]))
	elif active_platform_profile == QualityProfileScript.PLATFORM_PROFILE_DEFAULT:
		active_platform_profile = QualityProfileScript.detect_host_platform_profile()
	if opts.has("perf_overlay"):
		_perf_overlay_requested = bool(opts["perf_overlay"])
	if opts.has("native_retina"):
		_native_retina_requested = bool(opts["native_retina"])
	if opts.has("benchmark"):
		_benchmark_requested = bool(opts["benchmark"])
	if opts.has("benchmark_frames"):
		_benchmark_target_frames = maxi(10, int(opts["benchmark_frames"]))
	if opts.has("benchmark_out"):
		_benchmark_out_path = str(opts["benchmark_out"]).strip_edges()
	if opts.has("benchmark_quit"):
		_benchmark_quit_on_done = bool(opts["benchmark_quit"])

	var boot_rep: Dictionary = boot_sequence(str(opts.get("save_dir", "")))
	_interactive_booted = true

	var banner: Node = get_node_or_null("DiagnosticLayer/DiagnosticBanner")
	if banner is CanvasItem:
		(banner as CanvasItem).visible = false

	var requested_tour: String = str(opts.get("visual_tour", "")).strip_edges()
	var requested_profile: String = _normalize_visual_tour_profile(requested_tour, str(opts.get("visual_tour_profile", opts.get("tour_profile", ""))))
	_active_visual_tour_profile = requested_profile
	_visual_tour_scaling_bypass = _resolve_visual_tour_scaling_bypass(requested_tour, requested_profile)
	_connect_viewport_resize_signal()
	if active_platform_profile == QualityProfileScript.PLATFORM_PROFILE_MACOS_APPLE_SILICON:
		apply_macos_apple_silicon_profile()
	else:
		apply_hidpi_3d_resolution_cap()
	if not requested_tour.is_empty():
		var cfg_path: String = _resolve_visual_tour_config_path(requested_tour)
		var tour_cfg: Dictionary = SeedNativeVisualCapture.load_tour_config(cfg_path)
		var tour_seed: int = int(tour_cfg.get("world_seed", 20261221))
		var tour_seed_id: String = str(tour_cfg.get("world_seed_id", "cinder_crown_%d" % tour_seed))
		var tour_gen_ver: int = int(tour_cfg.get("generator_version", 5))
		var world_res_tour: Dictionary = mount_seed_world({
			"quality_tier": active_quality_tier,
			"load_save": false,
			"world_seed": tour_seed,
			"world_seed_id": tour_seed_id,
			"generator_version": tour_gen_ver,
			"visual_tour_mode": true,
			"visual_tour_profile": requested_profile,
		})
		if not bool(world_res_tour.get("ok", false)):
			return {
				"ok": false,
				"mode": "visual_tour",
				"boot": boot_rep,
				"world": world_res_tour,
				"visual_tour": {"ok": false, "status": "world_mount_failed"},
			}
		var tour_res: Dictionary = start_visual_tour({
			"tour_id": requested_tour,
			"tour_profile": requested_profile,
			"tour_config_path": cfg_path,
			"quality_tier": active_quality_tier,
			"output_dir": str(opts.get("visual_tour_out", "")),
			"quit_on_complete": bool(opts.get("visual_tour_quit", false)),
			"camera_ids": opts.get("visual_tour_cameras", []),
			"condition_ids": opts.get("visual_tour_conditions", []),
			"commit": str(opts.get("visual_tour_commit", "")),
			"build_hash": str(opts.get("visual_tour_build_hash", "")),
			"mock_renderer_hook": opts.get("mock_renderer_hook", {}),
		})
		return {
			"ok": bool(tour_res.get("ok", false)),
			"mode": "visual_tour",
			"boot": boot_rep,
			"world": world_res_tour,
			"visual_tour": tour_res,
		}

	if bool(opts.get("quick_play", false)) or _benchmark_requested:
		var world_res: Dictionary = mount_seed_world({
			"quality_tier": active_quality_tier,
			"load_save": bool(opts.get("load_save", false)),
			"perf_overlay": _perf_overlay_requested,
		})
		if _benchmark_requested and bool(world_res.get("ok", false)):
			start_live_benchmark({
				"frames": _benchmark_target_frames,
				"warmup": _benchmark_warmup_frames,
				"output_path": _benchmark_out_path,
				"quit_on_complete": _benchmark_quit_on_done,
			})
		return {
			"ok": bool(world_res.get("ok", false)),
			"mode": "benchmark" if _benchmark_requested else "quick_play",
			"boot": boot_rep,
			"world": world_res,
		}

	var menu_res: Dictionary = mount_launch_menu()
	return {
		"ok": bool(menu_res.get("ok", false)),
		"mode": "launch_menu",
		"boot": boot_rep,
		"launch_menu": menu_res,
	}


func mount_launch_menu() -> Dictionary:
	if _mounted_launch_menu != null and is_instance_valid(_mounted_launch_menu):
		_refresh_launch_menu_diagnostics()
		return {"ok": true, "scene": LAUNCH_MENU_SCENE_PATH, "already_mounted": true}
	if not ResourceLoader.exists(LAUNCH_MENU_SCENE_PATH):
		return {"ok": false, "reason": "launch_menu_scene_missing", "scene": LAUNCH_MENU_SCENE_PATH}
	var packed: Resource = ResourceLoader.load(LAUNCH_MENU_SCENE_PATH)
	if packed == null or not (packed is PackedScene):
		return {"ok": false, "reason": "launch_menu_load_failed", "scene": LAUNCH_MENU_SCENE_PATH}

	var inst: Node = (packed as PackedScene).instantiate()
	var menu_layer: Node = get_node_or_null("MenuLayer")
	if menu_layer != null:
		menu_layer.add_child(inst)
	else:
		add_child(inst)
	_mounted_launch_menu = inst
	_connect_launch_menu_signals()
	if _mounted_launch_menu.has_method("set_quality_tier"):
		_mounted_launch_menu.call("set_quality_tier", active_quality_tier)
	_refresh_launch_menu_diagnostics()
	return {"ok": true, "scene": LAUNCH_MENU_SCENE_PATH, "already_mounted": false}


func unmount_launch_menu(immediate: bool = false) -> void:
	_disconnect_launch_menu_signals()
	var menu: Node = _mounted_launch_menu
	_mounted_launch_menu = null
	if menu != null and is_instance_valid(menu):
		if menu.get_parent() != null:
			menu.get_parent().remove_child(menu)
		if immediate:
			menu.free()
		else:
			menu.queue_free()


func get_mounted_launch_menu() -> Node:
	if _mounted_launch_menu != null and is_instance_valid(_mounted_launch_menu):
		return _mounted_launch_menu
	return null


func mount_seed_world(opts: Dictionary = {}) -> Dictionary:
	if opts.has("quality_tier"):
		active_quality_tier = _normalize_tier(str(opts["quality_tier"]))
	if not ResourceLoader.exists(SEED_WORLD_SCENE_PATH):
		return {"ok": false, "reason": "seed_world_scene_missing", "scene": SEED_WORLD_SCENE_PATH}
	var packed: Resource = ResourceLoader.load(SEED_WORLD_SCENE_PATH)
	if packed == null or not (packed is PackedScene):
		return {"ok": false, "reason": "seed_world_load_failed", "scene": SEED_WORLD_SCENE_PATH}

	unmount_launch_menu()
	unmount_seed_world()

	var inst: Node = (packed as PackedScene).instantiate()
	if inst.has_method("configure_launch"):
		var launch_cfg: Dictionary = {
			"quality_tier": active_quality_tier,
			"load_save": bool(opts.get("load_save", false)),
			"save_path": str(opts.get("save_path", QUICKSAVE_PATH)),
			"world_seed": int(opts.get("world_seed", 202604)),
			"world_seed_id": str(opts.get("world_seed_id", "cinder_crown_202604")),
			"selected_character_id": str(opts.get("selected_character_id", "char_cinder")),
			"managed_by_desktop_main": true,
		}
		if opts.has("generator_version"):
			launch_cfg["generator_version"] = int(opts["generator_version"])
		if bool(opts.get("studio_embark", false)) and not bool(launch_cfg["load_save"]):
			var recipe: Variant = opts.get("appearance_recipe")
			if recipe is Dictionary:
				launch_cfg["studio_embark"] = true
				launch_cfg["appearance_recipe"] = (recipe as Dictionary).duplicate(true)
		inst.call("configure_launch", launch_cfg)

	var mount_parent: Node = get_node_or_null("WorldMount")
	if mount_parent != null:
		mount_parent.add_child(inst)
	else:
		add_child(inst)
	_mounted_world = inst
	_connect_world_signals()
	var is_visual_tour_mount: bool = bool(opts.get("visual_tour_mode", false))
	if is_visual_tour_mount:
		var mount_profile: String = str(opts.get("visual_tour_profile", _active_visual_tour_profile)).strip_edges().to_lower()
		_visual_tour_scaling_bypass = (mount_profile != "default_player_scaling")
	_connect_viewport_resize_signal()
	if active_platform_profile == QualityProfileScript.PLATFORM_PROFILE_MACOS_APPLE_SILICON:
		apply_macos_apple_silicon_profile()
	else:
		apply_hidpi_3d_resolution_cap()
	_attach_live_controls_for_world(inst, is_visual_tour_mount)
	if (_perf_overlay_requested or bool(opts.get("perf_overlay", false))) and not is_visual_tour_mount:
		_apply_perf_overlay_to_world(inst, true)
	return {
		"ok": true,
		"scene": SEED_WORLD_SCENE_PATH,
		"quality_tier": active_quality_tier,
		"platform_profile": active_platform_profile,
		"scaling_3d_scale": get_scaling_3d_scale(),
	}


func unmount_seed_world(immediate: bool = false) -> void:
	cancel_visual_tour()
	cancel_live_benchmark()
	_detach_and_free_live_controls(immediate)
	_disconnect_world_signals()
	var world: Node = _mounted_world
	_mounted_world = null
	if world != null and is_instance_valid(world):
		if world.has_method("cleanup"):
			world.call("cleanup")
		if world.get_parent() != null:
			world.get_parent().remove_child(world)
		if immediate:
			world.free()
		else:
			world.queue_free()


func get_mounted_seed_world() -> Node:
	if _mounted_world != null and is_instance_valid(_mounted_world):
		return _mounted_world
	return null


func get_live_controls() -> SeedDesktopLiveControls:
	if _live_controls != null and is_instance_valid(_live_controls):
		return _live_controls
	return null


func _attach_live_controls_for_world(world_inst: Node, visual_tour_mode: bool = false) -> void:
	_detach_and_free_live_controls(true)
	if world_inst == null or not is_instance_valid(world_inst):
		return
	var ctrl := SeedDesktopLiveControls.new()
	ctrl.name = "SeedDesktopLiveControls"
	# Add as last child of DesktopMain so reverse-tree _input handles F1/F6/F7/F8 cleanly first.
	add_child(ctrl)
	ctrl.set_visual_tour_active(visual_tour_mode)
	ctrl.attach_world(world_inst)
	_live_controls = ctrl


func _detach_and_free_live_controls(immediate: bool = false) -> void:
	var ctrl: SeedDesktopLiveControls = _live_controls
	_live_controls = null
	if ctrl != null and is_instance_valid(ctrl):
		ctrl.cleanup()
		if ctrl.get_parent() != null:
			ctrl.get_parent().remove_child(ctrl)
		if immediate:
			ctrl.free()
		else:
			ctrl.queue_free()


func set_quality_tier(tier: String) -> String:
	active_quality_tier = _normalize_tier(tier)
	var qp: Node = get_node_or_null("QualityPolicy")
	if qp != null and qp.has_method("select"):
		qp.call("select", {"p95_frame_ms": 14.0}, _detect_gpu_backend(), _policy_tier_name(active_quality_tier))
	var sb: Node = get_node_or_null("StreamBudget")
	if sb != null and sb.has_method("allocate_frame_budget"):
		sb.call("allocate_frame_budget", _policy_tier_name(active_quality_tier), 1024.0)
	if active_quality_tier == "Ultra":
		apply_hidpi_3d_resolution_cap()
	if _mounted_launch_menu != null and is_instance_valid(_mounted_launch_menu) and _mounted_launch_menu.has_method("set_quality_tier"):
		_mounted_launch_menu.call("set_quality_tier", active_quality_tier)
	if _mounted_world != null and is_instance_valid(_mounted_world) and _mounted_world.has_method("set_quality_tier"):
		_mounted_world.call("set_quality_tier", active_quality_tier)
	if active_quality_tier != "Ultra":
		apply_hidpi_3d_resolution_cap()
	if active_platform_profile == QualityProfileScript.PLATFORM_PROFILE_MACOS_APPLE_SILICON:
		apply_macos_apple_silicon_profile()
	if _live_controls != null and is_instance_valid(_live_controls):
		_live_controls.sync_quality_tier(active_quality_tier)
	return active_quality_tier


func mount_game_scene() -> Dictionary:
	if _mounted_game != null and is_instance_valid(_mounted_game):
		return {"ok": true, "scene": SEED_GAME_SCENE_PATH, "already_mounted": true}
	if not ResourceLoader.exists(SEED_GAME_SCENE_PATH):
		return {"ok": false, "reason": "seed_game_scene_missing", "scene": SEED_GAME_SCENE_PATH}
	var packed = ResourceLoader.load(SEED_GAME_SCENE_PATH)
	if packed == null or not (packed is PackedScene):
		return {"ok": false, "reason": "seed_game_load_failed", "scene": SEED_GAME_SCENE_PATH}
	var inst: Node = (packed as PackedScene).instantiate()
	var mount_parent: Node = get_node_or_null("GameMount")
	if mount_parent != null:
		mount_parent.add_child(inst)
	else:
		add_child(inst)
	_mounted_game = inst
	return {"ok": true, "scene": SEED_GAME_SCENE_PATH, "already_mounted": false}


func mount_capital_slice() -> Dictionary:
	if _mounted_city != null and is_instance_valid(_mounted_city):
		return {"ok": true, "scene": CAPITAL_SLICE_SCENE_PATH, "already_mounted": true}
	if not ResourceLoader.exists(CAPITAL_SLICE_SCENE_PATH):
		return {"ok": false, "reason": "capital_slice_scene_missing", "scene": CAPITAL_SLICE_SCENE_PATH}
	var packed = ResourceLoader.load(CAPITAL_SLICE_SCENE_PATH)
	if packed == null or not (packed is PackedScene):
		return {"ok": false, "reason": "capital_slice_load_failed", "scene": CAPITAL_SLICE_SCENE_PATH}
	var inst: Node = (packed as PackedScene).instantiate()
	var mount_parent: Node = get_node_or_null("CityMount")
	if mount_parent != null:
		mount_parent.add_child(inst)
	else:
		add_child(inst)
	_mounted_city = inst
	return {"ok": true, "scene": CAPITAL_SLICE_SCENE_PATH, "already_mounted": false}


func request_multiplayer_entry() -> Dictionary:
	return {
		"ok": false,
		"available": false,
		"status": "multiplayer_tbd",
		"reason": "singleplayer_only_rc",
	}


func pause_session(next_paused: bool) -> Dictionary:
	paused = next_paused
	if _mounted_world != null and is_instance_valid(_mounted_world) and _mounted_world.has_method("set_world_paused"):
		_mounted_world.call("set_world_paused", paused)
	return {"ok": true, "paused": paused}


func shutdown_clean() -> Dictionary:
	_disconnect_viewport_resize_signal()
	_visual_tour_scaling_bypass = false
	_active_visual_tour_profile = ""
	cancel_visual_tour()
	cancel_live_benchmark()
	unmount_seed_world(true)
	unmount_launch_menu(true)

	if _mounted_city != null and is_instance_valid(_mounted_city):
		if _mounted_city.has_method("cleanup"):
			_mounted_city.call("cleanup")
		if _mounted_city.get_parent() != null:
			_mounted_city.get_parent().remove_child(_mounted_city)
		_mounted_city.free()
	_mounted_city = null

	if _mounted_game != null and is_instance_valid(_mounted_game):
		if _mounted_game.get_parent() != null:
			_mounted_game.get_parent().remove_child(_mounted_game)
		_mounted_game.free()
	_mounted_game = null

	var save_slots: Node = get_node_or_null("SaveSlots")
	if save_slots != null and save_slots.has_method("cleanup"):
		save_slots.call("cleanup")

	paused = false
	_interactive_booted = false
	_macos_tbdr_applied = false
	_macos_tbdr_state.clear()
	_restore_native_3d_scaling()
	boot_mode = "shutdown_complete"
	return {"ok": true, "boot_mode": boot_mode}


func _detect_gpu_backend() -> String:
	if OS.get_name() == "macOS":
		return "metal"
	return "vulkan"


func _refresh_launch_menu_diagnostics() -> void:
	if _mounted_launch_menu == null or not is_instance_valid(_mounted_launch_menu):
		return
	if not _mounted_launch_menu.has_method("set_diagnostics"):
		return
	var preflight: Dictionary = _last_boot_report.get("preflight", preflight_extensions()) as Dictionary
	var present: Array = preflight.get("present_classes", []) as Array
	_mounted_launch_menu.call("set_diagnostics", {
		"runtime_loaded": present.has("SeedRuntimeNode") or ClassDB.class_exists("SeedRuntimeNode"),
		"save_loaded": present.has("SeedSaveNode") or ClassDB.class_exists("SeedSaveNode"),
		"boot_mode": boot_mode,
	})


func _connect_launch_menu_signals() -> void:
	if _mounted_launch_menu == null:
		return
	if _mounted_launch_menu.has_signal("new_world_requested") and not _mounted_launch_menu.is_connected("new_world_requested", _on_menu_new_world):
		_mounted_launch_menu.connect("new_world_requested", _on_menu_new_world)
	if _mounted_launch_menu.has_signal("continue_save_requested") and not _mounted_launch_menu.is_connected("continue_save_requested", _on_menu_continue_save):
		_mounted_launch_menu.connect("continue_save_requested", _on_menu_continue_save)
	if _mounted_launch_menu.has_signal("quality_tier_changed") and not _mounted_launch_menu.is_connected("quality_tier_changed", _on_menu_quality_changed):
		_mounted_launch_menu.connect("quality_tier_changed", _on_menu_quality_changed)
	if _mounted_launch_menu.has_signal("quit_requested") and not _mounted_launch_menu.is_connected("quit_requested", _on_menu_quit):
		_mounted_launch_menu.connect("quit_requested", _on_menu_quit)


func _disconnect_launch_menu_signals() -> void:
	if _mounted_launch_menu == null or not is_instance_valid(_mounted_launch_menu):
		return
	if _mounted_launch_menu.has_signal("new_world_requested") and _mounted_launch_menu.is_connected("new_world_requested", _on_menu_new_world):
		_mounted_launch_menu.disconnect("new_world_requested", _on_menu_new_world)
	if _mounted_launch_menu.has_signal("continue_save_requested") and _mounted_launch_menu.is_connected("continue_save_requested", _on_menu_continue_save):
		_mounted_launch_menu.disconnect("continue_save_requested", _on_menu_continue_save)
	if _mounted_launch_menu.has_signal("quality_tier_changed") and _mounted_launch_menu.is_connected("quality_tier_changed", _on_menu_quality_changed):
		_mounted_launch_menu.disconnect("quality_tier_changed", _on_menu_quality_changed)
	if _mounted_launch_menu.has_signal("quit_requested") and _mounted_launch_menu.is_connected("quit_requested", _on_menu_quit):
		_mounted_launch_menu.disconnect("quit_requested", _on_menu_quit)


func _connect_world_signals() -> void:
	if _mounted_world == null:
		return
	if _mounted_world.has_signal("return_to_menu_requested") and not _mounted_world.is_connected("return_to_menu_requested", _on_world_return_to_menu):
		_mounted_world.connect("return_to_menu_requested", _on_world_return_to_menu)
	if _mounted_world.has_signal("quality_tier_changed") and not _mounted_world.is_connected("quality_tier_changed", _on_world_quality_changed):
		_mounted_world.connect("quality_tier_changed", _on_world_quality_changed)


func _disconnect_world_signals() -> void:
	if _mounted_world == null or not is_instance_valid(_mounted_world):
		return
	if _mounted_world.has_signal("return_to_menu_requested") and _mounted_world.is_connected("return_to_menu_requested", _on_world_return_to_menu):
		_mounted_world.disconnect("return_to_menu_requested", _on_world_return_to_menu)
	if _mounted_world.has_signal("quality_tier_changed") and _mounted_world.is_connected("quality_tier_changed", _on_world_quality_changed):
		_mounted_world.disconnect("quality_tier_changed", _on_world_quality_changed)


func _on_menu_new_world(options: Dictionary) -> void:
	var launch_opts: Dictionary = options.duplicate(true)
	launch_opts["load_save"] = false
	mount_seed_world(launch_opts)


func _on_menu_continue_save(options: Dictionary) -> void:
	var launch_opts: Dictionary = options.duplicate(true)
	launch_opts["load_save"] = true
	mount_seed_world(launch_opts)


func _on_menu_quality_changed(tier: String) -> void:
	set_quality_tier(tier)


func _on_menu_quit() -> void:
	shutdown_clean()
	if get_tree() != null:
		get_tree().quit(0)


func _on_world_return_to_menu() -> void:
	unmount_seed_world()
	mount_launch_menu()


func _on_world_quality_changed(tier: String) -> void:
	active_quality_tier = _normalize_tier(tier)
	var qp: Node = get_node_or_null("QualityPolicy")
	if qp != null and qp.has_method("select"):
		qp.call("select", {"p95_frame_ms": 14.0}, _detect_gpu_backend(), _policy_tier_name(active_quality_tier))
	if active_platform_profile == QualityProfileScript.PLATFORM_PROFILE_MACOS_APPLE_SILICON:
		apply_macos_apple_silicon_profile()
	else:
		apply_hidpi_3d_resolution_cap()
	if _live_controls != null and is_instance_valid(_live_controls):
		_live_controls.sync_quality_tier(active_quality_tier)


# ============================================================================
# WP-PERF-F + ETA-2: Desktop & macOS Apple Silicon Retina 3D Scaling (2D UI Native)
# ============================================================================

static func compute_hidpi_3d_scaling_plan(
	viewport_size: Vector2i,
	quality_tier: String,
	visual_tour_active: bool = false,
	platform_profile: String = "",
	force_native: bool = false
) -> Dictionary:
	var opts: Dictionary = {
		"visual_tour_active": visual_tour_active,
		"force_native": force_native,
	}
	if not platform_profile.strip_edges().is_empty():
		opts["platform_profile"] = platform_profile
	return QualityProfileScript.compute_retina_3d_scaling_plan(viewport_size, quality_tier, opts)


func apply_macos_apple_silicon_profile(
	viewport_override: Viewport = null,
	size_override: Vector2i = Vector2i.ZERO
) -> Dictionary:
	var profile: Dictionary = QualityProfileScript.get_macos_apple_silicon_profile(active_quality_tier)
	var froxels: Array = profile.get("volumetric_fog_froxels", [64, 64, 64]) as Array
	var vf_sz: int = int(froxels[0]) if froxels.size() >= 1 else 64
	var vf_dp: int = int(froxels[2]) if froxels.size() >= 3 else vf_sz
	RenderingServer.environment_set_volumetric_fog_volume_size(vf_sz, vf_dp)
	RenderingServer.environment_set_ssao_quality(
		RenderingServer.ENV_SSAO_QUALITY_MEDIUM,
		bool(profile.get("ssao_half_size", true)),
		0.5,
		2,
		50.0,
		260.0
	)
	RenderingServer.environment_set_ssil_quality(
		RenderingServer.ENV_SSIL_QUALITY_MEDIUM,
		bool(profile.get("ssil_half_size", true)),
		0.5,
		4,
		50.0,
		260.0
	)
	RenderingServer.directional_shadow_atlas_set_size(
		int(profile.get("directional_shadow_size", 2048)),
		bool(profile.get("directional_atlas_16_bits", true))
	)
	var vp_summary: Dictionary = apply_hidpi_3d_resolution_cap(viewport_override, size_override)
	_macos_tbdr_applied = true
	_macos_tbdr_state = {
		"platform_profile": QualityProfileScript.PLATFORM_PROFILE_MACOS_APPLE_SILICON,
		"quality_tier": active_quality_tier,
		"graphics_api_preferred": "metal",
		"directional_shadow_size": int(profile.get("directional_shadow_size", 2048)),
		"directional_shadow_splits": int(profile.get("directional_shadow_splits", 2)),
		"ssao_half_size": bool(profile.get("ssao_half_size", true)),
		"ssil_enabled": bool(profile.get("ssil_enabled", false)),
		"volumetric_fog_froxels": [vf_sz, vf_sz, vf_dp],
		"ssr_enabled": bool(profile.get("ssr_enabled", true)),
		"ssr_max_steps": int(profile.get("ssr_max_steps", 20)),
		"aniso_level": int(profile.get("aniso_level", 8)),
		"max_active_shadow_lights": int(profile.get("max_active_shadow_lights", 2)),
		"msaa_3d": int(profile.get("msaa_3d", 0)),
		"shader_pipeline_cache_prewarm": bool(profile.get("shader_pipeline_cache_prewarm", true)),
		"viewport_scaling": vp_summary,
	}
	return _macos_tbdr_state.duplicate(true)


func apply_hidpi_3d_resolution_cap(
	viewport_override: Viewport = null,
	size_override: Vector2i = Vector2i.ZERO
) -> Dictionary:
	var vp: Viewport = viewport_override if viewport_override != null else (get_viewport() if is_inside_tree() else null)
	var vp_size: Vector2i = size_override
	if vp_size.x <= 0 or vp_size.y <= 0:
		if vp is Window:
			vp_size = (vp as Window).size
		elif vp is SubViewport:
			vp_size = (vp as SubViewport).size
		elif vp != null:
			var rsz: Vector2 = vp.get_visible_rect().size
			vp_size = Vector2i(int(rsz.x), int(rsz.y))

	var tour_active: bool = _visual_tour_scaling_bypass or (
		bool(get_visual_tour_status().get("active", false))
		and _active_visual_tour_profile != "default_player_scaling"
	)
	var eff_platform: String = active_platform_profile
	if eff_platform == QualityProfileScript.PLATFORM_PROFILE_DEFAULT:
		eff_platform = QualityProfileScript.detect_host_platform_profile()
	var plan: Dictionary = compute_hidpi_3d_scaling_plan(
		vp_size,
		active_quality_tier,
		tour_active,
		eff_platform,
		_native_retina_requested
	)
	var want_mode: Viewport.Scaling3DMode = int(plan["scaling_3d_mode"]) as Viewport.Scaling3DMode
	var want_scale: float = float(plan["scaling_3d_scale"])

	_hidpi_3d_cap_enabled = bool(plan["cap_active"])
	_hidpi_3d_cap_applied_scale = want_scale
	_hidpi_3d_cap_applied_mode = int(want_mode)
	_hidpi_3d_cap_last_vp_size = vp_size
	_hidpi_3d_cap_fill_reduction = float(plan.get("pixel_fill_reduction_ratio", 1.0))

	if vp != null and is_instance_valid(vp):
		var is_scaled_mode: bool = int(want_mode) != int(Viewport.SCALING_3D_MODE_BILINEAR)
		var is_macos_silicon: bool = (eff_platform == QualityProfileScript.PLATFORM_PROFILE_MACOS_APPLE_SILICON)
		if (is_scaled_mode or is_macos_silicon) and vp.msaa_3d != Viewport.MSAA_DISABLED:
			vp.msaa_3d = Viewport.MSAA_DISABLED
		if QualityProfileScript.is_temporal_scaling_mode(int(want_mode)):
			if vp.use_taa:
				vp.use_taa = false
			if vp.screen_space_aa != Viewport.SCREEN_SPACE_AA_DISABLED:
				vp.screen_space_aa = Viewport.SCREEN_SPACE_AA_DISABLED
		elif is_scaled_mode and int(want_mode) == QualityProfileScript.get_metalfx_spatial_scaling_mode():
			var aa_c: Dictionary = QualityProfileScript.resolve_aa_contract(active_quality_tier, want_scale, {
				"platform_profile": eff_platform,
			})
			vp.use_taa = bool(aa_c["use_taa"])
			vp.screen_space_aa = int(aa_c["screen_space_aa"]) as Viewport.ScreenSpaceAA
		if vp.scaling_3d_mode != want_mode:
			vp.scaling_3d_mode = want_mode
		if absf(vp.scaling_3d_scale - want_scale) > 0.0005:
			vp.scaling_3d_scale = want_scale

	return get_viewport_3d_scaling_summary(vp)


func get_scaling_3d_scale() -> float:
	var vp: Viewport = get_viewport() if is_inside_tree() else null
	if vp != null and is_instance_valid(vp):
		return vp.scaling_3d_scale
	return _hidpi_3d_cap_applied_scale


func get_viewport_3d_scaling_summary(viewport_override: Viewport = null) -> Dictionary:
	var vp: Viewport = viewport_override if (viewport_override != null and is_instance_valid(viewport_override)) else (get_viewport() if is_inside_tree() else null)
	var live_scale: float = vp.scaling_3d_scale if (vp != null and is_instance_valid(vp)) else _hidpi_3d_cap_applied_scale
	var live_mode: int = int(vp.scaling_3d_mode) if (vp != null and is_instance_valid(vp)) else _hidpi_3d_cap_applied_mode
	var mode_name: String = QualityProfileScript.get_scaling_mode_name(live_mode).to_lower()
	var vp_w: int = _hidpi_3d_cap_last_vp_size.x
	var vp_h: int = _hidpi_3d_cap_last_vp_size.y
	if (vp_w <= 0 or vp_h <= 0) and vp != null and is_instance_valid(vp):
		if vp is Window:
			vp_w = (vp as Window).size.x
			vp_h = (vp as Window).size.y
		elif vp is SubViewport:
			vp_w = (vp as SubViewport).size.x
			vp_h = (vp as SubViewport).size.y
	var eff_w: int = int(round(float(vp_w) * live_scale))
	var eff_h: int = int(round(float(vp_h) * live_scale))
	var fill_ratio: float = (float(vp_w * vp_h) / float(maxi(1, eff_w * eff_h))) if (vp_w > 0 and vp_h > 0) else _hidpi_3d_cap_fill_reduction
	return {
		"cap_active": _hidpi_3d_cap_enabled,
		"cap_max_height_px": HIDPI_3D_CAP_MAX_HEIGHT_PX,
		"platform_profile": active_platform_profile,
		"quality_tier": active_quality_tier,
		"visual_tour_bypass": _visual_tour_scaling_bypass,
		"ui_2d_native_retina": true,
		"viewport_size": [vp_w, vp_h],
		"effective_3d_size": [eff_w, eff_h],
		"pixel_fill_reduction_ratio": snappedf(fill_ratio, 0.01),
		"scaling_3d_mode": live_mode,
		"scaling_3d_mode_name": mode_name,
		"scaling_3d_scale": snappedf(live_scale, 0.0001),
		"msaa_3d": int(vp.msaa_3d) if (vp != null and is_instance_valid(vp)) else 0,
		"use_taa": bool(vp.use_taa) if (vp != null and is_instance_valid(vp)) else false,
	}


func _restore_native_3d_scaling() -> void:
	_hidpi_3d_cap_enabled = false
	_hidpi_3d_cap_applied_scale = 1.0
	_hidpi_3d_cap_applied_mode = int(Viewport.SCALING_3D_MODE_BILINEAR)
	_hidpi_3d_cap_last_vp_size = Vector2i.ZERO
	_hidpi_3d_cap_fill_reduction = 1.0
	var vp: Viewport = get_viewport() if is_inside_tree() else null
	if vp != null and is_instance_valid(vp):
		if vp.scaling_3d_mode != Viewport.SCALING_3D_MODE_BILINEAR:
			vp.scaling_3d_mode = Viewport.SCALING_3D_MODE_BILINEAR
		if absf(vp.scaling_3d_scale - 1.0) > 0.0005:
			vp.scaling_3d_scale = 1.0


func _apply_perf_overlay_to_world(world_inst: Node, enabled: bool) -> bool:
	if world_inst == null or not is_instance_valid(world_inst):
		return false
	if world_inst.has_method("get_presentation_service"):
		var pres: Variant = world_inst.call("get_presentation_service")
		if pres != null and pres.has_method("set_perf_debug_overlay_enabled"):
			return bool(pres.call("set_perf_debug_overlay_enabled", enabled))
	return false


func start_live_benchmark(opts: Dictionary = {}) -> Dictionary:
	cancel_live_benchmark()
	var vp: Viewport = get_viewport() if is_inside_tree() else null
	_benchmark_target_frames = maxi(10, int(opts.get("frames", _benchmark_target_frames)))
	_benchmark_warmup_frames = maxi(0, int(opts.get("warmup", _benchmark_warmup_frames)))
	_benchmark_out_path = str(opts.get("output_path", _benchmark_out_path)).strip_edges()
	_benchmark_quit_on_done = bool(opts.get("quit_on_complete", _benchmark_quit_on_done))
	_benchmark_frames_collected = 0
	_benchmark_device_profile = TelemetryCollectorScript.collect_device_profile()

	if vp != null and is_instance_valid(vp) and bool(_benchmark_device_profile.get("hardware_gpu_timing_capable", false)):
		var vp_rid: RID = vp.get_viewport_rid()
		if vp_rid.is_valid() and RenderingServer.has_method("viewport_set_measure_render_time"):
			RenderingServer.call("viewport_set_measure_render_time", vp_rid, true)

	var pc: Node = PerfCaptureScript.new() as Node
	pc.name = "LiveBenchmarkPerfCapture"
	add_child(pc)
	pc.call("begin_session", {
		"scene": SEED_WORLD_SCENE_PATH,
		"route": "local_macos_playable_benchmark" if active_platform_profile == QualityProfileScript.PLATFORM_PROFILE_MACOS_APPLE_SILICON else "local_desktop_benchmark",
		"quality_tier": active_quality_tier,
		"platform_profile": active_platform_profile,
		"warmup": _benchmark_warmup_frames,
		"scene_root": _mounted_world,
		"viewport": vp,
		"host_measured": not bool(_benchmark_device_profile.get("is_headless", true)),
		"gpu_timestamps_available": bool(_benchmark_device_profile.get("hardware_gpu_timing_capable", false)),
	})
	_benchmark_capture = pc
	set_process(true)
	return {
		"ok": true,
		"frames": _benchmark_target_frames,
		"warmup": _benchmark_warmup_frames,
		"platform_profile": active_platform_profile,
		"quality_tier": active_quality_tier,
	}


func cancel_live_benchmark() -> void:
	var pc: Node = _benchmark_capture
	_benchmark_capture = null
	_benchmark_frames_collected = 0
	if pc != null and is_instance_valid(pc):
		if pc.has_method("cleanup"):
			pc.call("cleanup")
		if pc.get_parent() != null:
			pc.get_parent().remove_child(pc)
		pc.free()


func get_last_benchmark_receipt() -> Dictionary:
	return _last_benchmark_receipt.duplicate(true)


func _step_live_benchmark(delta: float) -> void:
	if _benchmark_capture == null or not is_instance_valid(_benchmark_capture):
		set_process(false)
		return
	var vp: Viewport = get_viewport() if is_inside_tree() else null
	var gpu_ms: Variant = TelemetryCollectorScript.probe_native_gpu_frame_ms(vp, _benchmark_device_profile)
	var proc_ms: float = float(Performance.get_monitor(Performance.TIME_PROCESS)) * 1000.0
	var sim_ms: float = float(Performance.get_monitor(Performance.TIME_PHYSICS_PROCESS)) * 1000.0
	_benchmark_capture.call("record_frame", {
		"cpu_frame_ms": maxf(delta * 1000.0, 0.01),
		"process_ms": proc_ms,
		"sim_ms": sim_ms,
		"gpu_frame_ms": gpu_ms,
	})
	_benchmark_frames_collected += 1
	if _benchmark_frames_collected >= _benchmark_warmup_frames + _benchmark_target_frames:
		var receipt: Dictionary = _benchmark_capture.call("finish_session", {
			"platform_profile": active_platform_profile,
		}) as Dictionary
		_last_benchmark_receipt = receipt.duplicate(true)
		if not _benchmark_out_path.is_empty():
			_benchmark_capture.call("export_receipt_json", _benchmark_out_path, receipt, true)
		var cpu_p95: Variant = ((receipt.get("cpu", {}) as Dictionary).get("frame_ms", {}) as Dictionary).get("p95", null)
		var gpu_p95: Variant = ((receipt.get("gpu", {}) as Dictionary).get("frame_ms", {}) as Dictionary).get("p95", null)
		var res_info: Dictionary = receipt.get("resolution", {}) as Dictionary
		print("[Benchmark] profile=%s tier=%s mode=%s internal=%s cpu_p95=%s gpu_p95=%s verdict=%s" % [
			active_platform_profile,
			active_quality_tier,
			str(res_info.get("scaling_mode", "BILINEAR")),
			str(res_info.get("internal_resolution", [])),
			str(cpu_p95),
			str(gpu_p95),
			str(receipt.get("pass_verdict", "unknown")),
		])
		var should_quit: bool = _benchmark_quit_on_done
		cancel_live_benchmark()
		if _visual_capture == null and _get_delegated_visual_tour_world() == null:
			set_process(false)
		if should_quit and get_tree() != null:
			call_deferred("_quit_after_visual_tour", 0)


func _connect_viewport_resize_signal() -> void:
	var vp: Viewport = get_viewport() if is_inside_tree() else null
	if vp == null or not is_instance_valid(vp):
		return
	if _connected_viewport == vp and _viewport_size_signal_connected:
		return
	_disconnect_viewport_resize_signal()
	if not vp.size_changed.is_connected(_on_viewport_size_changed):
		vp.size_changed.connect(_on_viewport_size_changed)
	_connected_viewport = vp
	_viewport_size_signal_connected = true


func _disconnect_viewport_resize_signal() -> void:
	if _connected_viewport != null and is_instance_valid(_connected_viewport):
		if _connected_viewport.size_changed.is_connected(_on_viewport_size_changed):
			_connected_viewport.size_changed.disconnect(_on_viewport_size_changed)
	_connected_viewport = null
	_viewport_size_signal_connected = false


func _on_viewport_size_changed() -> void:
	if _interactive_booted:
		apply_hidpi_3d_resolution_cap()


# ============================================================================
# WP-070-B: User-Initiated Native Forward+ Visual Tour Capture Wiring
# ============================================================================

func _resolve_visual_tour_config_path(tour_arg: String) -> String:
	var clean: String = tour_arg.strip_edges()
	var low: String = clean.to_lower()
	if low == "delivery" or low == "m1" or low == "all_conditions":
		return VISUAL_TOUR_DELIVERY_CONFIG_PATH
	if clean.ends_with(".json") and FileAccess.file_exists(clean):
		return clean
	return VISUAL_TOUR_V07_CONFIG_PATH


func _normalize_visual_tour_profile(tour_arg: String, raw_profile: String) -> String:
	var clean: String = raw_profile.strip_edges().to_lower()
	if clean == "native_1080p" or clean == "default_player_scaling":
		return clean
	var tour_low: String = tour_arg.strip_edges().to_lower()
	if tour_low == "delivery" or tour_low == "m1" or tour_low == "all_conditions":
		return "native_1080p"
	return ""


func _resolve_visual_tour_scaling_bypass(tour_arg: String, normalized_profile: String) -> bool:
	if tour_arg.strip_edges().is_empty():
		return false
	if normalized_profile == "default_player_scaling":
		return false
	return true


func _get_delegated_visual_tour_world() -> Node:
	if _visual_tour_world_ref == null:
		return null
	var obj: Variant = _visual_tour_world_ref.get_ref()
	if obj is Node and is_instance_valid(obj):
		return obj as Node
	return null


func start_visual_tour(opts: Dictionary = {}) -> Dictionary:
	cancel_visual_tour()
	var target_world: Node = opts.get("world", _mounted_world) as Node
	if target_world == null or not is_instance_valid(target_world):
		var fail_rec: Dictionary = {
			"ok": false,
			"status": "world_not_mounted",
			"native_godot_forward_plus": false,
		}
		_last_visual_tour_receipt = fail_rec
		return fail_rec

	var tour_id_str: String = str(opts.get("tour_id", "v07")).strip_edges()
	var tour_profile_str: String = _normalize_visual_tour_profile(tour_id_str, str(opts.get("tour_profile", opts.get("visual_tour_profile", ""))))
	_active_visual_tour_profile = tour_profile_str
	_visual_tour_scaling_bypass = _resolve_visual_tour_scaling_bypass(tour_id_str, tour_profile_str)
	var scaling_summary: Dictionary = apply_hidpi_3d_resolution_cap()
	_visual_tour_quit_on_done = bool(opts.get("quit_on_complete", false))
	var default_cfg_path: String = _resolve_visual_tour_config_path(tour_id_str)
	var cap_opts: Dictionary = {
		"tour_id": tour_id_str,
		"tour_config_path": str(opts.get("tour_config_path", default_cfg_path)),
		"quality_tier": str(opts.get("quality_tier", active_quality_tier)),
		"scaling_summary": scaling_summary,
	}
	if not tour_profile_str.is_empty():
		cap_opts["tour_profile"] = tour_profile_str
		cap_opts["scaling_mode"] = tour_profile_str
	var out_dir: String = str(opts.get("output_dir", "")).strip_edges()
	if not out_dir.is_empty():
		cap_opts["output_dir"] = out_dir
	if opts.has("camera_ids"):
		cap_opts["camera_ids"] = opts["camera_ids"]
	if opts.has("condition_ids"):
		cap_opts["condition_ids"] = opts["condition_ids"]
	for meta_k: String in ["commit", "build_hash", "asset_manifest_hash"]:
		var mv: String = str(opts.get(meta_k, "")).strip_edges()
		if not mv.is_empty():
			cap_opts[meta_k] = mv
	if opts.has("tour_config") and opts["tour_config"] is Dictionary:
		cap_opts["tour_config"] = opts["tour_config"]
	if opts.has("mock_renderer_hook") and opts["mock_renderer_hook"] is Dictionary and not (opts["mock_renderer_hook"] as Dictionary).is_empty():
		cap_opts["mock_renderer_hook"] = opts["mock_renderer_hook"]
	for opt_k: String in ["min_streaming_frames", "stable_ready_frames", "min_history_frames", "max_wait_frames"]:
		if opts.has(opt_k):
			cap_opts[opt_k] = opts[opt_k]

	# Forward directly to SeedWorldMain.start_visual_tour_v7 when available so world clock,
	# streaming focus, and get_v07_release_status() share one authoritative capture session.
	if target_world.has_method("start_visual_tour_v7") and target_world.has_method("poll_visual_tour_v7"):
		var world_opts: Dictionary = cap_opts.duplicate(true)
		world_opts["quit_on_complete"] = false
		world_opts["external_poll"] = true
		var wres: Dictionary = target_world.call("start_visual_tour_v7", world_opts) as Dictionary
		var wrec: Dictionary = (wres.get("receipt", {}) as Dictionary).duplicate(true)
		if not bool(wres.get("ok", false)):
			_last_visual_tour_receipt = wrec
			_visual_tour_world_ref = null
			_visual_tour_scaling_bypass = false
			_active_visual_tour_profile = ""
			if _interactive_booted:
				apply_hidpi_3d_resolution_cap()
			set_process(false)
			push_warning("DesktopMain: Visual tour unavailable (status=%s, backend=%s)" % [
				str(wres.get("status", wrec.get("status", "error"))),
				str(wres.get("proof_backend", wrec.get("proof_backend", "dummy_headless"))),
			])
			if _visual_tour_quit_on_done and get_tree() != null:
				call_deferred("_quit_after_visual_tour", 1)
			return {
				"ok": false,
				"error_code": int(wres.get("error_code", ERR_UNAVAILABLE)),
				"status": str(wres.get("status", wrec.get("status", "error"))),
				"proof_backend": str(wres.get("proof_backend", wrec.get("proof_backend", "dummy_headless"))),
				"native_godot_forward_plus": bool(wres.get("native_godot_forward_plus", false)),
				"delegated_to_world": true,
				"receipt": wrec,
			}

		_visual_tour_world_ref = weakref(target_world)
		if _live_controls != null and is_instance_valid(_live_controls):
			_live_controls.set_visual_tour_active(true)
		set_process(true)
		return {
			"ok": true,
			"error_code": OK,
			"status": "running",
			"state": str(wres.get("state", "PREPARE")),
			"proof_backend": str(wres.get("proof_backend", "")),
			"native_godot_forward_plus": bool(wres.get("native_godot_forward_plus", false)),
			"delegated_to_world": true,
		}

	var cap := SeedNativeVisualCapture.new()
	var err: Error = cap.begin_capture(target_world, cap_opts)
	if err != OK:
		var rec: Dictionary = cap.build_receipt()
		_last_visual_tour_receipt = rec.duplicate(true)
		_visual_capture = null
		_visual_tour_scaling_bypass = false
		_active_visual_tour_profile = ""
		if _interactive_booted:
			apply_hidpi_3d_resolution_cap()
		set_process(false)
		push_warning("DesktopMain: Visual tour unavailable (status=%s, backend=%s)" % [
			str(rec.get("status", "error")),
			str(rec.get("proof_backend", "dummy_headless")),
		])
		if _visual_tour_quit_on_done and get_tree() != null:
			call_deferred("_quit_after_visual_tour", 1)
		return {
			"ok": false,
			"error_code": int(err),
			"status": str(rec.get("status", "error")),
			"proof_backend": str(rec.get("proof_backend", "dummy_headless")),
			"native_godot_forward_plus": bool(rec.get("native_godot_forward_plus", false)),
			"receipt": rec,
		}

	_visual_capture = cap
	if _live_controls != null and is_instance_valid(_live_controls):
		_live_controls.set_visual_tour_active(true)
	set_process(true)
	return {
		"ok": true,
		"error_code": OK,
		"status": "running",
		"state": cap.get_state_name(),
		"proof_backend": str(cap.build_receipt().get("proof_backend", "")),
		"native_godot_forward_plus": bool(cap.build_receipt().get("native_godot_forward_plus", false)),
	}


func cancel_visual_tour() -> void:
	set_process(false)
	var delegated_world: Node = _get_delegated_visual_tour_world()
	if delegated_world != null:
		if delegated_world.has_method("cancel_visual_tour_v7"):
			delegated_world.call("cancel_visual_tour_v7")
		if delegated_world.has_method("get_visual_tour_v7_receipt"):
			_last_visual_tour_receipt = (delegated_world.call("get_visual_tour_v7_receipt") as Dictionary).duplicate(true)
	_visual_tour_world_ref = null
	if _visual_capture != null:
		_visual_capture.cancel_capture()
		_last_visual_tour_receipt = _visual_capture.build_receipt()
		_visual_capture = null
	_visual_tour_quit_on_done = false
	_visual_tour_scaling_bypass = false
	_active_visual_tour_profile = ""
	if _interactive_booted and _mounted_world != null and is_instance_valid(_mounted_world):
		apply_hidpi_3d_resolution_cap()
	if _live_controls != null and is_instance_valid(_live_controls):
		_live_controls.set_visual_tour_active(false)


func get_visual_tour_status() -> Dictionary:
	var delegated_world: Node = _get_delegated_visual_tour_world()
	if delegated_world != null and delegated_world.has_method("get_visual_tour_v7_status"):
		return (delegated_world.call("get_visual_tour_v7_status") as Dictionary).duplicate(true)
	if _visual_capture != null:
		var rec: Dictionary = _visual_capture.build_receipt()
		return {
			"active": _visual_capture.is_active(),
			"state": _visual_capture.get_state_name(),
			"status": str(rec.get("status", "idle")),
			"captures_completed": int(rec.get("captures_completed", 0)),
			"captures_expected": int(rec.get("captures_expected", 0)),
			"proof_backend": str(rec.get("proof_backend", "dummy_headless")),
			"native_godot_forward_plus": bool(rec.get("native_godot_forward_plus", false)),
		}
	return {
		"active": false,
		"state": "Idle",
		"status": str(_last_visual_tour_receipt.get("status", "idle")),
		"captures_completed": int(_last_visual_tour_receipt.get("captures_completed", 0)),
		"captures_expected": int(_last_visual_tour_receipt.get("captures_expected", 0)),
		"proof_backend": str(_last_visual_tour_receipt.get("proof_backend", "dummy_headless")),
		"native_godot_forward_plus": bool(_last_visual_tour_receipt.get("native_godot_forward_plus", false)),
	}


func get_visual_tour_receipt() -> Dictionary:
	var delegated_world: Node = _get_delegated_visual_tour_world()
	if delegated_world != null and delegated_world.has_method("get_visual_tour_v7_receipt"):
		return (delegated_world.call("get_visual_tour_v7_receipt") as Dictionary).duplicate(true)
	if _visual_capture != null:
		return _visual_capture.build_receipt()
	return _last_visual_tour_receipt.duplicate(true)


func _finish_visual_tour(step: Dictionary) -> void:
	set_process(false)
	var rec: Dictionary = step.get("receipt", {}) as Dictionary
	var delegated_world: Node = _get_delegated_visual_tour_world()
	if rec.is_empty() and delegated_world != null and delegated_world.has_method("get_visual_tour_v7_receipt"):
		rec = delegated_world.call("get_visual_tour_v7_receipt") as Dictionary
	if rec.is_empty() and _visual_capture != null:
		rec = _visual_capture.build_receipt()
	_last_visual_tour_receipt = rec.duplicate(true)
	_visual_capture = null
	_visual_tour_world_ref = null
	_visual_tour_scaling_bypass = false
	_active_visual_tour_profile = ""
	if _interactive_booted and _mounted_world != null and is_instance_valid(_mounted_world):
		apply_hidpi_3d_resolution_cap()
	if _live_controls != null and is_instance_valid(_live_controls):
		_live_controls.set_visual_tour_active(false)

	var services: Node = get_node_or_null("DesktopServices")
	if services != null and services.has_method("record_diagnostic_event"):
		services.call(
			"record_diagnostic_event",
			"visual_tour_complete",
			"Completed visual tour capture",
			{
				"tour_id": str(rec.get("tour_id", "v07")),
				"status": str(rec.get("status", "")),
				"proof_backend": str(rec.get("proof_backend", "")),
				"captures_completed": int(rec.get("captures_completed", 0)),
			}
		)

	print("[VisualTour] status=%s backend=%s native_fp=%s captures=%d/%d receipt=%s" % [
		str(rec.get("status", "")),
		str(rec.get("proof_backend", "")),
		str(bool(rec.get("native_godot_forward_plus", false))),
		int(rec.get("captures_completed", 0)),
		int(rec.get("captures_expected", 0)),
		str(rec.get("tour_receipt_path", "")),
	])

	var should_quit: bool = _visual_tour_quit_on_done
	_visual_tour_quit_on_done = false
	if should_quit and get_tree() != null:
		var exit_code: int = 0 if bool(rec.get("ok", false)) else 1
		call_deferred("_quit_after_visual_tour", exit_code)


func _quit_after_visual_tour(exit_code: int) -> void:
	shutdown_clean()
	if get_tree() != null:
		get_tree().quit(exit_code)
