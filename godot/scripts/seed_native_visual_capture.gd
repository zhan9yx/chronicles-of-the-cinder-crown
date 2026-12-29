class_name SeedNativeVisualCapture
extends RefCounted

## WP-070-B: Native Forward+ Visual Tour Capture & Device Receipt.
##
## Authoritative state machine for user-initiated native Forward+ visual verification
## (e.g. `./scripts/run-desktop.sh -- --visual-tour=v07`).
##
## Explicit state machine:
##   Idle -> StageCamera -> WaitStreaming -> WaitHistory -> Capture -> SaveReceipt -> NextCamera -> Restore
##
## Invariants:
## - Dummy / headless backend honesty guard: NEVER fakes a native Forward+ receipt
##   under `--headless` / Dummy backend; returns `ERR_UNAVAILABLE` and
##   `{ "ok": false, "status": "native_renderer_unavailable", "proof_backend": "dummy_headless",
##      "native_godot_forward_plus": false }`.
## - Image capture occurs strictly AFTER `RenderingServer.frame_post_draw`, binding
##   PNG bytes, SHA-256, live camera pose, lighting state, frame timing, and scene
##   revision digest to the EXACT same rendered frame.
## - Cleanly restores prior player/camera/time/weather/HUD/streaming state on
##   completion, `cancel_capture()`, or scene exit (`0` orphan nodes, `0` leaked signals).

const RECEIPT_SCHEMA_VERSION: String = "seed_native_visual_receipt_v1"
const DELIVERY_CONTRACT_VERSION: String = "m1_01_native_gpu_delivery_72_shot_v1"
const DEFAULT_TOUR_CONFIG_PATH: String = "res://data/visual_tour_v07.json"
const DELIVERY_TOUR_CONFIG_PATH: String = "res://data/visual_tour_delivery.json"
const DEFAULT_OUTPUT_DIR: String = "user://visual_tours/v07"
const DELIVERY_OUTPUT_DIR: String = "user://visual_tours/delivery"
const TEMP_CAPTURE_CAMERA_NAME: String = "__SeedNativeVisualCaptureCamera"
const MATERIAL_LAYOUT_VERSION_DEFAULT: String = "seed_material_layout_v07"
const FORBIDDEN_GPU_TOKENS: Array[String] = [
	"dummy",
	"headless",
	"mock",
	"cpu_replay",
	"cpu replay",
	"cpu-replay",
	"offline",
	"swiftshader",
	"llvmpipe",
	"lavapipe",
	"softpipe",
	"software",
	"microsoft basic render",
	"warp",
	"webgl",
	"threejs",
	"chromium",
	"playwright",
	"unverified",
]

enum CaptureState {
	IDLE = 0,
	STAGE_CAMERA = 1,
	WAIT_STREAMING = 2,
	WAIT_HISTORY = 3,
	CAPTURE = 4,
	SAVE_RECEIPT = 5,
	NEXT_CAMERA = 6,
	RESTORE = 7,
	MOVING_CAMERA = 8,
}

const STATE_NAMES: Dictionary = {
	CaptureState.IDLE: "Idle",
	CaptureState.STAGE_CAMERA: "StageCamera",
	CaptureState.WAIT_STREAMING: "WaitStreaming",
	CaptureState.WAIT_HISTORY: "WaitHistory",
	CaptureState.CAPTURE: "Capture",
	CaptureState.SAVE_RECEIPT: "SaveReceipt",
	CaptureState.NEXT_CAMERA: "NextCamera",
	CaptureState.RESTORE: "Restore",
	CaptureState.MOVING_CAMERA: "MovingCamera",
}

var _state: int = CaptureState.IDLE
var _state_history: Array[String] = ["Idle"]
var _active: bool = false
var _completed: bool = false
var _cancelled: bool = false
var _restored: bool = false
var _status: String = "idle"
var _last_error: String = ""

var _world_ref: WeakRef = null
var _world_instance_id: int = 0
var _capture_camera: Camera3D = null
var _tree_exiting_connected: bool = false
var _post_draw_connected: bool = false

var _options: Dictionary = {}
var _tour_config: Dictionary = {}
var _renderer_probe: Dictionary = {}
var _mock_hook: Dictionary = {}
var _using_mock_hook: bool = false

var _tour_id: String = "v07"
var _tour_profile: String = ""
var _scaling_mode: String = ""
var _world_seed: int = 20261221
var _quality_tier: String = "High"
var _output_dir_raw: String = DEFAULT_OUTPUT_DIR
var _output_dir_abs: String = ""
var _commit_hash: String = ""
var _build_hash: String = ""
var _asset_manifest_hash: String = ""

var _preset_name: String = "hero_sundown"
var _default_time_hours: float = 16.5
var _default_weather_id: String = "clear"
var _default_weather_index: int = 0
var _default_lighting_preset: String = "sundown_golden"

var _min_streaming_frames: int = 4
var _stable_ready_frames: int = 2
var _min_history_frames: int = 12
var _max_wait_frames: int = 180
var _max_post_draw_wait_frames: int = 30
var _hide_hud_during_capture: bool = true
var _hide_first_person_viewmodel: bool = true
var _freeze_world_clock: bool = true

var _tour_camera_ids: Array[String] = []
var _tour_condition_ids: Array[String] = []
var _queue: Array[Dictionary] = []
var _current_index: int = 0
var _stream_wait_frames: int = 0
var _stream_stable_streak: int = 0
var _stream_timed_out: bool = false
var _last_readiness: Dictionary = {}
var _history_frames: int = 0
var _post_draw_wait_frames: int = 0
var _frame_times_ms: Array[float] = []
var _gpu_frame_times_ms: Array[float] = []
var _gpu_timing_measured_by_us: bool = false
var _measured_viewport_rid: RID = RID()
var _last_poll_usec: int = 0
var _post_draw_ready: bool = false
var _captured_frame_bundle: Dictionary = {}

var _captured_receipts: Array[Dictionary] = []
var _specialty_queue: Array[Dictionary] = []
var _specialty_index: int = 0
var _capturing_specialty: bool = false
var _specialty_receipts: Array[Dictionary] = []
var _moving_queue: Array[Dictionary] = []
var _moving_index: int = 0
var _moving_frame_index: int = 0
var _moving_target_frames: int = 36
var _moving_settled: bool = false
var _moving_settle_frames: int = 0
var _moving_waiting_post_draw: bool = false
var _moving_post_draw_wait_frames: int = 0
var _moving_frame_ready: bool = false
var _moving_captured_frame: Dictionary = {}
var _moving_prev_luma: float = -1.0
var _moving_prev_prev_luma: float = -1.0
var _moving_prev_grid_luma: PackedFloat32Array = PackedFloat32Array()
var _moving_prev_tiles: int = -1
var _moving_flicker_count: int = 0
var _moving_lod_pop_count: int = 0
var _moving_ghosting_sum: float = 0.0
var _moving_ghosting_samples: int = 0
var _moving_seam_px_samples: Array[float] = []
var _moving_seam_cont_samples: Array[float] = []
var _moving_frame_times_ms: Array[float] = []
var _moving_gpu_times_ms: Array[float] = []
var _moving_camera_receipts: Array[Dictionary] = []
var _cameras_by_id: Dictionary = {}
var _saved_state: Dictionary = {}
var _saved_state_captured: bool = false
var _tour_receipt_path: String = ""


# ============================================================================
# Static Probes & Tour Loader
# ============================================================================

static func normalize_graphics_api(rendering_driver: String, gpu_api_version: String = "") -> String:
	var combined: String = (rendering_driver + " " + gpu_api_version).strip_edges().to_lower()
	if combined.is_empty():
		return "dummy"
	for bad: String in ["dummy", "headless", "mock", "cpu_replay", "cpu replay", "software"]:
		if combined.contains(bad):
			return "dummy"
	if combined.contains("vulkan"):
		return "vulkan"
	if combined.contains("d3d12") or combined.contains("direct3d"):
		return "d3d12"
	if combined.contains("metal"):
		return "metal"
	if combined.contains("opengl") or combined.contains("gles"):
		return "opengl3"
	return "dummy"


static func _contains_forbidden_gpu_token(text: String) -> bool:
	var low: String = text.strip_edges().to_lower()
	if low.is_empty() or low == "none" or low == "unknown":
		return true
	for tok: String in FORBIDDEN_GPU_TOKENS:
		if low.contains(tok):
			return true
	return false


static func is_trusted_native_gpu_probe(probe: Dictionary, using_mock_hook: bool = false) -> bool:
	if using_mock_hook:
		return false
	if probe.is_empty():
		return false
	if not bool(probe.get("available", false)):
		return false
	if not bool(probe.get("native_godot_forward_plus", false)):
		return false
	if bool(probe.get("is_mock_test", false)) or bool(probe.get("mock_simulated_forward_plus", false)):
		return false
	if str(probe.get("proof_backend", "")).strip_edges() != "godot_native_forward_plus":
		return false
	if str(probe.get("rendering_method", "")).strip_edges().to_lower() != "forward_plus":
		return false
	var disp: String = str(probe.get("display_server", "")).strip_edges().to_lower()
	if disp.is_empty() or disp.contains("headless") or disp.contains("dummy") or disp == "none" or disp == "unknown":
		return false
	var gpu_dev: String = str(probe.get("gpu_device", "")).strip_edges()
	if _contains_forbidden_gpu_token(gpu_dev):
		return false
	var drv: String = str(probe.get("rendering_driver", "")).strip_edges()
	if _contains_forbidden_gpu_token(drv):
		return false
	var api: String = str(probe.get("graphics_api", normalize_graphics_api(drv, str(probe.get("gpu_api_version", ""))))).strip_edges().to_lower()
	return api == "vulkan" or api == "d3d12" or api == "metal"


static func probe_native_renderer(mock_hook: Dictionary = {}) -> Dictionary:
	var ver: Dictionary = Engine.get_version_info()
	var engine_version: String = "Godot %d.%d.%d" % [
		int(ver.get("major", 4)),
		int(ver.get("minor", 7)),
		int(ver.get("patch", 0)),
	]

	# Explicit unit-test double (NEVER enabled by production CLI or runtime).
	if not mock_hook.is_empty() and bool(mock_hook.get("allow_mock_for_headless_test", false)):
		var mock_avail: bool = bool(mock_hook.get("available", true))
		var mock_method: String = str(mock_hook.get("rendering_method", "forward_plus"))
		var mock_driver: String = str(mock_hook.get("rendering_driver", "mock_metal"))
		var mock_gpu: String = str(mock_hook.get("gpu_device", "Mock Forward+ Test GPU"))
		var mock_vendor: String = str(mock_hook.get("gpu_vendor", "MockVendor"))
		return {
			"available": mock_avail,
			"is_mock_test": true,
			"mock_simulated_forward_plus": mock_avail and mock_method.to_lower() == "forward_plus",
			"status": "mock_forward_plus_ready" if mock_avail else "native_renderer_unavailable",
			"proof_backend": str(mock_hook.get("proof_backend", "mock_forward_plus_test")) if mock_avail else "dummy_headless",
			"native_godot_forward_plus": false,
			"is_native_gpu_verified": false,
			"display_server": DisplayServer.get_name(),
			"rendering_method": mock_method,
			"rendering_driver": mock_driver,
			"graphics_api": "dummy",
			"gpu_device": mock_gpu,
			"gpu_vendor": mock_vendor,
			"gpu_api_version": str(mock_hook.get("gpu_api_version", "mock-1.0")),
			"has_rendering_device": mock_avail,
			"engine_version": engine_version,
		}

	var disp_name: String = DisplayServer.get_name()
	var is_headless: bool = OS.has_feature("headless") or disp_name.to_lower() == "headless"
	var rd: RenderingDevice = RenderingServer.get_rendering_device()

	var rendering_method: String = ""
	if RenderingServer.has_method("get_current_rendering_method"):
		rendering_method = str(RenderingServer.call("get_current_rendering_method")).strip_edges()
	if rendering_method.is_empty():
		rendering_method = str(ProjectSettings.get_setting("rendering/renderer/rendering_method", "")).strip_edges()

	var rendering_driver: String = ""
	if RenderingServer.has_method("get_current_rendering_driver_name"):
		rendering_driver = str(RenderingServer.call("get_current_rendering_driver_name")).strip_edges()

	var gpu_device: String = "Dummy/Headless"
	var gpu_vendor: String = "None"
	var gpu_api_version: String = ""
	if not is_headless and rd != null:
		var adapter_name: String = RenderingServer.get_video_adapter_name()
		if not adapter_name.is_empty():
			gpu_device = adapter_name
		var adapter_vendor: String = RenderingServer.get_video_adapter_vendor()
		if not adapter_vendor.is_empty():
			gpu_vendor = adapter_vendor
		var api_ver: String = RenderingServer.get_video_adapter_api_version()
		if not api_ver.is_empty():
			gpu_api_version = api_ver

	var driver_low: String = rendering_driver.to_lower()
	var method_low: String = rendering_method.to_lower()
	var is_dummy: bool = (
		is_headless
		or rd == null
		or driver_low.contains("dummy")
		or method_low == "dummy"
	)

	if is_dummy:
		return {
			"available": false,
			"is_mock_test": false,
			"mock_simulated_forward_plus": false,
			"status": "native_renderer_unavailable",
			"proof_backend": "dummy_headless",
			"native_godot_forward_plus": false,
			"is_native_gpu_verified": false,
			"display_server": disp_name,
			"rendering_method": rendering_method if not rendering_method.is_empty() else "dummy",
			"rendering_driver": rendering_driver if not rendering_driver.is_empty() else "dummy",
			"graphics_api": "dummy",
			"gpu_device": gpu_device,
			"gpu_vendor": gpu_vendor,
			"gpu_api_version": gpu_api_version,
			"has_rendering_device": rd != null,
			"engine_version": engine_version,
			"reason": "Native Forward+ GPU renderer is unavailable under headless/dummy backend.",
		}

	var is_forward_plus: bool = (method_low == "forward_plus" or method_low.is_empty())
	var graphics_api: String = normalize_graphics_api(rendering_driver, gpu_api_version)
	if not is_forward_plus:
		return {
			"available": false,
			"is_mock_test": false,
			"mock_simulated_forward_plus": false,
			"status": "native_renderer_unavailable",
			"proof_backend": "non_forward_plus_" + method_low,
			"native_godot_forward_plus": false,
			"is_native_gpu_verified": false,
			"display_server": disp_name,
			"rendering_method": rendering_method,
			"rendering_driver": rendering_driver,
			"graphics_api": graphics_api,
			"gpu_device": gpu_device,
			"gpu_vendor": gpu_vendor,
			"gpu_api_version": gpu_api_version,
			"has_rendering_device": true,
			"engine_version": engine_version,
			"reason": "Expected Forward+ rendering method; got '%s'." % rendering_method,
		}

	var native_probe: Dictionary = {
		"available": true,
		"is_mock_test": false,
		"mock_simulated_forward_plus": false,
		"status": "native_forward_plus_ready",
		"proof_backend": "godot_native_forward_plus",
		"native_godot_forward_plus": true,
		"display_server": disp_name,
		"rendering_method": rendering_method if not rendering_method.is_empty() else "forward_plus",
		"rendering_driver": rendering_driver,
		"graphics_api": graphics_api,
		"gpu_device": gpu_device,
		"gpu_vendor": gpu_vendor,
		"gpu_api_version": gpu_api_version,
		"has_rendering_device": true,
		"engine_version": engine_version,
	}
	native_probe["is_native_gpu_verified"] = is_trusted_native_gpu_probe(native_probe, false)
	return native_probe


static func load_tour_config(path: String = DEFAULT_TOUR_CONFIG_PATH) -> Dictionary:
	var target: String = path.strip_edges()
	if target.is_empty():
		target = DEFAULT_TOUR_CONFIG_PATH
	if not FileAccess.file_exists(target):
		return {"ok": false, "error": "tour_config_not_found:" + target}
	var raw: String = FileAccess.get_file_as_string(target)
	if raw.strip_edges().is_empty():
		return {"ok": false, "error": "tour_config_empty:" + target}
	var parsed: Variant = JSON.parse_string(raw)
	if not (parsed is Dictionary):
		return {"ok": false, "error": "tour_config_invalid_json:" + target}
	var cfg: Dictionary = (parsed as Dictionary).duplicate(true)
	cfg["ok"] = true
	cfg["_source_path"] = target
	return cfg


# ============================================================================
# Public API (Astra WP-070-B Contract)
# ============================================================================

func begin_capture(world: Node, options: Dictionary = {}) -> Error:
	if _active:
		return ERR_ALREADY_IN_USE

	_reset_session_fields()
	_options = options.duplicate(true)

	var hook_v: Variant = _options.get("mock_renderer_hook", {})
	if hook_v is Dictionary and bool((hook_v as Dictionary).get("allow_mock_for_headless_test", false)):
		_mock_hook = (hook_v as Dictionary).duplicate(true)
		_using_mock_hook = true
	else:
		_mock_hook = {}
		_using_mock_hook = false

	# 1. Dummy / Headless Honesty Guard FIRST (never mutate scene under Dummy!)
	_renderer_probe = probe_native_renderer(_mock_hook)
	if not bool(_renderer_probe.get("available", false)):
		_status = "native_renderer_unavailable"
		_last_error = str(_renderer_probe.get("reason", "native_renderer_unavailable"))
		_active = false
		_completed = false
		_restored = true
		return ERR_UNAVAILABLE

	# 2. Validate world node
	if world == null or not is_instance_valid(world):
		_status = "error"
		_last_error = "invalid_world_node"
		return ERR_INVALID_PARAMETER

	# 3. Load tour configuration
	if _options.has("tour_config") and _options["tour_config"] is Dictionary:
		_tour_config = (_options["tour_config"] as Dictionary).duplicate(true)
		_tour_config["ok"] = true
	else:
		var cfg_path: String = str(_options.get("tour_config_path", DEFAULT_TOUR_CONFIG_PATH))
		_tour_config = load_tour_config(cfg_path)
		if not bool(_tour_config.get("ok", false)):
			_status = "error"
			_last_error = str(_tour_config.get("error", "tour_config_load_failed"))
			return ERR_CANT_OPEN

	_apply_tour_config_defaults(_tour_config, _options, world)

	# 4. Expand tour camera queue (static cameras, walkthrough waypoints, or camera x condition matrix)
	var filter_ids: Array[String] = _extract_string_array(_options.get("camera_ids", []))
	var condition_filter_ids: Array[String] = _extract_string_array(_options.get("condition_ids", []))
	var expanded: Dictionary = _build_capture_queue(_tour_config, filter_ids, condition_filter_ids)
	if not bool(expanded.get("ok", false)):
		_status = "error"
		_last_error = str(expanded.get("error", "empty_camera_queue"))
		return ERR_INVALID_DATA

	_tour_camera_ids = expanded["tour_camera_ids"] as Array[String]
	_tour_condition_ids = expanded.get("tour_condition_ids", []) as Array[String]
	_queue = expanded["queue"] as Array[Dictionary]
	var unfiltered_full_run: bool = filter_ids.is_empty() and condition_filter_ids.is_empty()
	if unfiltered_full_run and bool(_options.get("include_specialty", true)):
		_specialty_queue = _build_specialty_queue(_tour_config)
	else:
		_specialty_queue.clear()
	if unfiltered_full_run and bool(_options.get("include_moving_camera", true)):
		_moving_queue = _build_moving_camera_queue(_tour_config)
	else:
		_moving_queue.clear()
	_specialty_index = 0
	_capturing_specialty = false
	_moving_index = 0

	# 5. Bind world, save original state, attach scene-exit guard & dedicated camera
	_world_ref = weakref(world)
	_world_instance_id = world.get_instance_id()
	_save_world_state(world)
	_connect_world_exit_guard(world)
	_create_capture_camera(world)
	_apply_tour_environment_lock(world)

	_active = true
	_completed = false
	_cancelled = false
	_restored = false
	_status = "running"
	_current_index = 0
	_transition_state(CaptureState.STAGE_CAMERA)
	return OK


func poll_capture() -> Dictionary:
	if not _active:
		return _build_poll_reply(true)

	var world: Node = _resolve_world()
	if world == null:
		_abort_world_exited()
		return _build_poll_reply(true)

	match _state:
		CaptureState.IDLE:
			_active = false
			return _build_poll_reply(true)

		CaptureState.STAGE_CAMERA:
			_step_stage_camera(world)
			return _build_poll_reply(false)

		CaptureState.WAIT_STREAMING:
			_step_wait_streaming(world)
			return _build_poll_reply(false)

		CaptureState.WAIT_HISTORY:
			_step_wait_history(world)
			return _build_poll_reply(false)

		CaptureState.CAPTURE:
			_step_capture(world)
			return _build_poll_reply(false)

		CaptureState.SAVE_RECEIPT:
			_step_save_receipt(world)
			return _build_poll_reply(false)

		CaptureState.NEXT_CAMERA:
			_step_next_camera(world)
			return _build_poll_reply(false)

		CaptureState.MOVING_CAMERA:
			_step_moving_camera(world)
			return _build_poll_reply(false)

		CaptureState.RESTORE:
			_step_restore()
			return _build_poll_reply(true)

		_:
			_status = "error"
			_last_error = "unknown_capture_state:%d" % _state
			_transition_state(CaptureState.RESTORE)
			_step_restore()
			return _build_poll_reply(true)


func cancel_capture() -> void:
	if not _active and not _saved_state_captured and _capture_camera == null and not _post_draw_connected and not _tree_exiting_connected:
		return
	_cancelled = true
	if _status == "running" or _status == "idle":
		_status = "cancelled"
	_disconnect_post_draw()
	if _state != CaptureState.RESTORE and _state != CaptureState.IDLE:
		_transition_state(CaptureState.RESTORE)
	_restore_world_state()
	_active = false
	_completed = false
	if _state != CaptureState.IDLE:
		_transition_state(CaptureState.IDLE)


func build_receipt() -> Dictionary:
	var probe: Dictionary = _renderer_probe
	if probe.is_empty():
		probe = probe_native_renderer(_mock_hook)

	var native_fp: bool = is_trusted_native_gpu_probe(probe, _using_mock_hook)
	var proof_backend: String = str(probe.get("proof_backend", "dummy_headless"))
	var base_captured: bool = (_queue.size() > 0 and _captured_receipts.size() == _queue.size())
	var specialty_captured: bool = (_specialty_receipts.size() == _specialty_queue.size())
	var moving_captured: bool = (_moving_camera_receipts.size() == _moving_queue.size())
	var all_captured: bool = base_captured and specialty_captured and moving_captured
	var is_ok: bool = (_status == "completed" and all_captured and _last_error.is_empty())
	if _status == "native_renderer_unavailable":
		is_ok = false
		native_fp = false

	var native_proof_verified: bool = (is_ok and native_fp)
	var agg_frame_stats: Dictionary = _aggregate_tour_frame_times()
	var drv_name: String = str(probe.get("rendering_driver", "dummy"))
	var api_ver_str: String = str(probe.get("gpu_api_version", ""))
	var driver_full: String = drv_name if api_ver_str.is_empty() else ("%s %s" % [drv_name, api_ver_str])
	var graphics_api: String = str(probe.get("graphics_api", normalize_graphics_api(drv_name, api_ver_str)))

	var receipt: Dictionary = {
		"schema_version": RECEIPT_SCHEMA_VERSION,
		"delivery_contract_version": DELIVERY_CONTRACT_VERSION if not _tour_condition_ids.is_empty() else "",
		"ok": is_ok,
		"status": _status,
		"state": get_state_name(),
		"proof_backend": proof_backend,
		"native_godot_forward_plus": native_fp,
		"is_native_gpu_verified": native_proof_verified,
		"is_mock_test": _using_mock_hook,
		"mock_simulated_forward_plus": bool(probe.get("mock_simulated_forward_plus", false)),
		"tour_id": _tour_id,
		"tour_profile": _tour_profile,
		"scaling_mode": _scaling_mode,
		"commit": _commit_hash,
		"build_hash": _build_hash,
		"asset_manifest_hash": _asset_manifest_hash,
		"world_seed": _world_seed,
		"quality_tier": _quality_tier,
		"preset": _preset_name,
		"time_hours": _default_time_hours,
		"weather_id": _default_weather_id,
		"device": str(probe.get("gpu_device", "Dummy/Headless")),
		"driver": driver_full,
		"renderer": str(probe.get("rendering_method", "dummy")),
		"graphics_api": graphics_api,
		"gpu_device": str(probe.get("gpu_device", "Dummy/Headless")),
		"gpu_vendor": str(probe.get("gpu_vendor", "None")),
		"gpu_api_version": api_ver_str,
		"display_server": str(probe.get("display_server", DisplayServer.get_name())),
		"rendering_method": str(probe.get("rendering_method", "dummy")),
		"rendering_driver": drv_name,
		"engine_version": str(probe.get("engine_version", "")),
		"output_dir": _output_dir_abs,
		"tour_receipt_path": _tour_receipt_path,
		"restored": _restored,
		"cancelled": _cancelled,
		"state_history": _state_history.duplicate(),
		"tour_camera_ids": _tour_camera_ids.duplicate(),
		"tour_condition_ids": _tour_condition_ids.duplicate(),
		"captures_expected": _queue.size(),
		"captures_completed": _captured_receipts.size(),
		"specialty_shots_expected": _specialty_queue.size(),
		"specialty_shots_completed": _specialty_receipts.size(),
		"moving_camera_sequences_expected": _moving_queue.size(),
		"moving_camera_sequences_completed": _moving_camera_receipts.size(),
		"frame_time_summary_ms": agg_frame_stats,
		"captures": _captured_receipts.duplicate(true),
		"specialty_shots": _specialty_receipts.duplicate(true),
		"moving_camera_sequences": _moving_camera_receipts.duplicate(true),
		"cameras_by_id": _cameras_by_id.duplicate(true),
		"release_gates": {
			"native_visual_pending": not native_proof_verified,
			"native_gpu_performance_pending": not native_proof_verified,
		},
		"error": _last_error,
	}
	return receipt


# ============================================================================
# Read-Only Inspection & Test Helpers
# ============================================================================

func get_state() -> int:
	return _state


func get_state_name() -> String:
	return str(STATE_NAMES.get(_state, "Unknown"))


func is_active() -> bool:
	return _active


func is_restored() -> bool:
	return _restored


func get_last_error() -> String:
	return _last_error


func get_state_history() -> Array[String]:
	return _state_history.duplicate()


func notify_mock_post_draw() -> bool:
	if not _using_mock_hook or not _active or _state != CaptureState.CAPTURE:
		return false
	if _post_draw_ready:
		return false
	_on_frame_post_draw()
	return _post_draw_ready


# ============================================================================
# State Machine Steps
# ============================================================================

func _active_shot() -> Dictionary:
	if _capturing_specialty:
		if _specialty_index >= 0 and _specialty_index < _specialty_queue.size():
			return _specialty_queue[_specialty_index]
		return {}
	if _current_index >= 0 and _current_index < _queue.size():
		return _queue[_current_index]
	return {}


func _active_shot_flat_index() -> int:
	if _capturing_specialty:
		return _queue.size() + _specialty_index
	return _current_index


func _step_stage_camera(world: Node) -> void:
	var shot: Dictionary = _active_shot()
	if shot.is_empty():
		_transition_state(CaptureState.RESTORE)
		return
	_stream_wait_frames = 0
	_stream_stable_streak = 0
	_stream_timed_out = false
	_last_readiness = {}
	_history_frames = 0
	_post_draw_wait_frames = 0
	_frame_times_ms.clear()
	_gpu_frame_times_ms.clear()
	_post_draw_ready = false
	_captured_frame_bundle.clear()
	_last_poll_usec = Time.get_ticks_usec()

	var cam_pos: Vector3 = _to_vec3(shot.get("pos", [0.0, 2.0, 0.0]))
	var look_at_pos: Vector3 = _to_vec3(shot.get("look_at", [0.0, 2.0, -10.0]))
	var focus_pos: Vector3 = _to_vec3(shot.get("stream_focus_pos", shot.get("pos", [0.0, 2.0, 0.0])))
	var fov_deg: float = clampf(float(shot.get("fov_deg", 72.0)), 30.0, 110.0)
	var far_m: float = clampf(float(shot.get("far_m", 4500.0)), 250.0, 12000.0)
	var time_h: float = float(shot.get("time_of_day_hours", _default_time_hours))
	var weather_id: String = str(shot.get("weather_id", _default_weather_id))
	var lighting_preset: String = str(shot.get("lighting_preset", _default_lighting_preset))
	var condition_id: String = str(shot.get("condition_id", ""))

	var pose: Dictionary = _stage_camera_and_player(world, cam_pos, focus_pos, look_at_pos, fov_deg, far_m, true)
	_apply_shot_environment(world, time_h, weather_id, cam_pos, lighting_preset, condition_id)
	_request_streaming_focus(world, pose["transform"] as Transform3D, focus_pos, cam_pos, fov_deg)

	_transition_state(CaptureState.WAIT_STREAMING)


func _step_wait_streaming(world: Node) -> void:
	var shot: Dictionary = _active_shot()
	var focus_pos: Vector3 = _to_vec3(shot.get("stream_focus_pos", shot.get("pos", [0.0, 2.0, 0.0])))
	var time_h: float = float(shot.get("time_of_day_hours", _default_time_hours))
	_pin_world_clock(world, time_h)

	_stream_wait_frames += 1
	_pump_streaming(world, focus_pos)
	var readiness: Dictionary = _query_visual_readiness(world, focus_pos)
	_last_readiness = readiness

	var ready_now: bool = bool(readiness.get("ready", false))
	if ready_now and _stream_wait_frames >= _min_streaming_frames:
		_stream_stable_streak += 1
	else:
		_stream_stable_streak = 0

	var timed_out: bool = (_stream_wait_frames >= _max_wait_frames)
	if _stream_stable_streak >= _stable_ready_frames or timed_out:
		_stream_timed_out = timed_out and (_stream_stable_streak < _stable_ready_frames)
		_history_frames = 0
		_frame_times_ms.clear()
		_gpu_frame_times_ms.clear()
		_last_poll_usec = Time.get_ticks_usec()
		_transition_state(CaptureState.WAIT_HISTORY)


func _step_wait_history(world: Node) -> void:
	var shot: Dictionary = _active_shot()
	var time_h: float = float(shot.get("time_of_day_hours", _default_time_hours))
	_pin_world_clock(world, time_h)

	var now_usec: int = Time.get_ticks_usec()
	var sample_ms: float = 0.0
	if _using_mock_hook and _mock_hook.has("sample_frame_time_ms") and _mock_hook["sample_frame_time_ms"] is Callable:
		sample_ms = maxf(0.05, float((_mock_hook["sample_frame_time_ms"] as Callable).call(_active_shot_flat_index(), _history_frames)))
	else:
		sample_ms = maxf(0.05, float(now_usec - _last_poll_usec) / 1000.0)
	_last_poll_usec = now_usec

	_frame_times_ms.append(sample_ms)
	var gpu_sample_ms: float = _sample_gpu_frame_time_ms(world)
	if gpu_sample_ms > 0.0:
		_gpu_frame_times_ms.append(gpu_sample_ms)
	_history_frames += 1

	if _history_frames >= _min_history_frames:
		_post_draw_ready = false
		_post_draw_wait_frames = 0
		_arm_post_draw_capture()
		_transition_state(CaptureState.CAPTURE)


func _step_capture(world: Node) -> void:
	var shot: Dictionary = _active_shot()
	var time_h: float = float(shot.get("time_of_day_hours", _default_time_hours))
	_pin_world_clock(world, time_h)

	if not _post_draw_ready:
		_post_draw_wait_frames += 1
		if _using_mock_hook:
			var auto_fire: bool = bool(_mock_hook.get("auto_fire_post_draw", true))
			if auto_fire:
				_on_frame_post_draw()
		if not _post_draw_ready and _post_draw_wait_frames >= _max_post_draw_wait_frames:
			_disconnect_post_draw()
			_status = "error"
			_last_error = "post_draw_timeout:%s" % str(shot.get("id", ""))
			_transition_state(CaptureState.RESTORE)
			return

	if _post_draw_ready:
		if not bool(_captured_frame_bundle.get("ok", false)):
			_status = "error"
			_last_error = str(_captured_frame_bundle.get("error", "frame_capture_failed"))
			_transition_state(CaptureState.RESTORE)
			return
		_transition_state(CaptureState.SAVE_RECEIPT)


func _step_save_receipt(_world: Node) -> void:
	var shot: Dictionary = _active_shot()
	var flat_idx: int = _active_shot_flat_index()
	var cam_id: String = str(shot.get("id", "cam_%02d" % flat_idx))
	var tour_cam_id: String = str(shot.get("tour_camera_id", cam_id))

	var mk_err: Error = DirAccess.make_dir_recursive_absolute(_output_dir_abs)
	if mk_err != OK and mk_err != ERR_ALREADY_EXISTS:
		_status = "error"
		_last_error = "mkdir_failed:%s:%d" % [_output_dir_abs, int(mk_err)]
		_transition_state(CaptureState.RESTORE)
		return

	var png_bytes: PackedByteArray = _captured_frame_bundle.get("png_bytes", PackedByteArray()) as PackedByteArray
	if png_bytes.is_empty():
		_status = "error"
		_last_error = "empty_png_bytes:%s" % cam_id
		_transition_state(CaptureState.RESTORE)
		return

	var safe_name: String = _sanitize_filename(cam_id)
	var png_filename: String = safe_name + ".png"
	var png_abs_path: String = _output_dir_abs.path_join(png_filename)
	var f_png: FileAccess = FileAccess.open(png_abs_path, FileAccess.WRITE)
	if f_png == null:
		_status = "error"
		_last_error = "png_write_failed:%s" % png_abs_path
		_transition_state(CaptureState.RESTORE)
		return
	f_png.store_buffer(png_bytes)
	f_png.close()

	var frame_stats: Dictionary = _compute_frame_time_stats(_frame_times_ms)
	var gpu_stats: Dictionary = _compute_frame_time_stats(_gpu_frame_times_ms)
	var native_fp: bool = is_trusted_native_gpu_probe(_renderer_probe, _using_mock_hook)
	var img_sha: String = str(_captured_frame_bundle.get("image_sha256", ""))
	var post_draw_ok: bool = bool(_captured_frame_bundle.get("post_draw_verified", false))
	var shot_native_verified: bool = native_fp and post_draw_ok and img_sha.length() == 64
	gpu_stats["verified"] = shot_native_verified and int(gpu_stats.get("sample_count", 0)) > 0

	var drv_name: String = str(_renderer_probe.get("rendering_driver", "dummy"))
	var api_ver_str: String = str(_renderer_probe.get("gpu_api_version", ""))
	var driver_full: String = drv_name if api_ver_str.is_empty() else ("%s %s" % [drv_name, api_ver_str])
	var graphics_api: String = str(_renderer_probe.get("graphics_api", normalize_graphics_api(drv_name, api_ver_str)))
	var base_cam_id: String = str(shot.get("base_camera_id", tour_cam_id))
	var cond_id: String = str(shot.get("condition_id", ""))
	var indep_req: bool = bool(shot.get("independent_pass_required", false))
	var live_time_h: float = float(_captured_frame_bundle.get("time_hours", _default_time_hours))
	var live_weather: String = str(_captured_frame_bundle.get("weather_id", _default_weather_id))
	var live_lighting: Dictionary = (_captured_frame_bundle.get("lighting_state", {}) as Dictionary).duplicate(true)
	if not live_lighting.has("lighting_preset") or str(live_lighting.get("lighting_preset", "")).strip_edges().is_empty():
		live_lighting["lighting_preset"] = str(shot.get("lighting_preset", _default_lighting_preset))
	if not live_lighting.has("sun_elevation_deg"):
		live_lighting["sun_elevation_deg"] = _derive_sun_elevation_deg(live_lighting, live_time_h)
	if not cond_id.is_empty():
		live_lighting["condition_id"] = cond_id
		live_lighting["independent_pass_required"] = indep_req
	elif _capturing_specialty:
		live_lighting["condition_id"] = "specialty"
		live_lighting["independent_pass_required"] = false

	var vp_res: Array = _captured_frame_bundle.get("viewport", _captured_frame_bundle.get("resolution", [0, 0])) as Array
	var internal_res: Array = _captured_frame_bundle.get("internal_resolution", vp_res) as Array
	var shot_scaling_mode: String = _scaling_mode if not _scaling_mode.is_empty() else str(_captured_frame_bundle.get("scaling_mode", "native_1080p"))
	var cam_obj: Dictionary = {
		"id": cam_id,
		"base_camera_id": base_cam_id,
		"pos": _captured_frame_bundle.get("cam_pos", [0.0, 0.0, 0.0]),
		"look_at": _captured_frame_bundle.get("cam_target", [0.0, 0.0, 0.0]),
		"forward": _captured_frame_bundle.get("cam_forward", [0.0, 0.0, -1.0]),
		"stream_focus_pos": _vec3_to_array(_to_vec3(shot.get("stream_focus_pos", shot.get("pos", [0.0, 0.0, 0.0])))),
		"fov_deg": float(_captured_frame_bundle.get("fov_deg", 72.0)),
		"near_m": float(_captured_frame_bundle.get("near_m", 0.08)),
		"far_m": float(_captured_frame_bundle.get("far_m", 4500.0)),
	}

	var per_shot_receipt: Dictionary = {
		"schema_version": RECEIPT_SCHEMA_VERSION,
		"delivery_contract_version": DELIVERY_CONTRACT_VERSION if not cond_id.is_empty() else "",
		"camera_id": cam_id,
		"tour_camera_id": tour_cam_id,
		"base_camera_id": base_cam_id,
		"condition_id": cond_id,
		"independent_pass_required": indep_req,
		"tour_profile": _tour_profile,
		"mode": str(shot.get("mode", "static")),
		"benchmark_locked": bool(shot.get("benchmark_locked", false)),
		"waypoint_index": int(shot.get("waypoint_index", -1)),
		"waypoint_count": int(shot.get("waypoint_count", 0)),
		"road_node": str(shot.get("road_node", "")),
		"commit": _commit_hash,
		"build_hash": _build_hash,
		"asset_manifest_hash": _asset_manifest_hash,
		"device": str(_renderer_probe.get("gpu_device", "Dummy/Headless")),
		"driver": driver_full,
		"renderer": str(_renderer_probe.get("rendering_method", "dummy")),
		"graphics_api": graphics_api,
		"display_server": str(_renderer_probe.get("display_server", DisplayServer.get_name())),
		"gpu_device": str(_renderer_probe.get("gpu_device", "")),
		"gpu_vendor": str(_renderer_probe.get("gpu_vendor", "")),
		"rendering_method": str(_renderer_probe.get("rendering_method", "")),
		"rendering_driver": drv_name,
		"proof_backend": str(_renderer_probe.get("proof_backend", "dummy_headless")),
		"native_godot_forward_plus": native_fp,
		"is_native_gpu_verified": shot_native_verified,
		"is_mock_test": _using_mock_hook,
		"quality_tier": str(_captured_frame_bundle.get("quality_tier", _quality_tier)),
		"viewport": vp_res,
		"internal_resolution": internal_res,
		"scaling_mode": shot_scaling_mode,
		"scaling_details": _captured_frame_bundle.get("scaling_details", {}),
		"resolution": _captured_frame_bundle.get("resolution", [0, 0]),
		"world_seed": _world_seed,
		"camera": cam_obj,
		"cam_pos": _captured_frame_bundle.get("cam_pos", [0.0, 0.0, 0.0]),
		"cam_target": _captured_frame_bundle.get("cam_target", [0.0, 0.0, 0.0]),
		"cam_forward": _captured_frame_bundle.get("cam_forward", [0.0, 0.0, -1.0]),
		"stream_focus_pos": _vec3_to_array(_to_vec3(shot.get("stream_focus_pos", shot.get("pos", [0.0, 0.0, 0.0])))),
		"fov_deg": float(_captured_frame_bundle.get("fov_deg", 72.0)),
		"near_m": float(_captured_frame_bundle.get("near_m", 0.08)),
		"far_m": float(_captured_frame_bundle.get("far_m", 4500.0)),
		"weather": live_weather,
		"weather_id": live_weather,
		"time": live_time_h,
		"time_hours": live_time_h,
		"day_phase": snappedf(fposmod(live_time_h / 24.0, 1.0), 0.0001),
		"lighting_preset": str(shot.get("lighting_preset", _default_lighting_preset)),
		"resolved_lighting": live_lighting,
		"lighting_state": _captured_frame_bundle.get("lighting_state", {}),
		"visual_metrics": _captured_frame_bundle.get("visual_metrics", {}),
		"material_layout_version": str(_captured_frame_bundle.get("material_layout_version", MATERIAL_LAYOUT_VERSION_DEFAULT)),
		"resident_tiles": _captured_frame_bundle.get("resident_tiles", {}),
		"geometry": _captured_frame_bundle.get("geometry", {}),
		"active_lights": _captured_frame_bundle.get("active_lights", {}),
		"cpu_frame_ms": frame_stats,
		"gpu_frame_ms": gpu_stats,
		"vram_mb": float(_captured_frame_bundle.get("vram_mb", 0.0)),
		"frame_time_ms": frame_stats,
		"captured_process_frame": int(_captured_frame_bundle.get("captured_process_frame", 0)),
		"captured_drawn_frame": int(_captured_frame_bundle.get("captured_drawn_frame", 0)),
		"capture_timestamp_usec": int(_captured_frame_bundle.get("capture_timestamp_usec", 0)),
		"post_draw_verified": post_draw_ok,
		"same_frame_binding_hash": str(_captured_frame_bundle.get("same_frame_binding_hash", "")),
		"scene_revision_digest": str(_captured_frame_bundle.get("scene_revision_digest", "")),
		"scene_revision_components": _captured_frame_bundle.get("scene_revision_components", {}),
		"streaming_readiness": {
			"wait_frames": _stream_wait_frames,
			"history_frames": _history_frames,
			"timed_out": _stream_timed_out,
			"readiness": _to_json_safe(_last_readiness),
		},
		"image_filename": png_filename,
		"image_path": png_abs_path,
		"image_bytes": png_bytes.size(),
		"image_sha256": img_sha,
		"screenshot_sha256": img_sha,
	}
	if _capturing_specialty:
		per_shot_receipt["shot_kind"] = "specialty"
		per_shot_receipt["delivery_contract_version"] = DELIVERY_CONTRACT_VERSION
		for tag_key: String in ["landform_family", "capital_id", "specialty_domain", "region", "biome_id"]:
			if shot.has(tag_key) and not str(shot.get(tag_key, "")).strip_edges().is_empty():
				per_shot_receipt[tag_key] = str(shot[tag_key]).strip_edges()
	elif shot.has("region") and not str(shot.get("region", "")).strip_edges().is_empty():
		per_shot_receipt["region"] = str(shot["region"]).strip_edges()

	var receipt_abs_path: String = _output_dir_abs.path_join(safe_name + "_receipt.json")
	var f_json: FileAccess = FileAccess.open(receipt_abs_path, FileAccess.WRITE)
	if f_json == null:
		_status = "error"
		_last_error = "receipt_write_failed:%s" % receipt_abs_path
		_transition_state(CaptureState.RESTORE)
		return
	f_json.store_string(JSON.stringify(per_shot_receipt, "  ") + "\n")
	f_json.close()
	per_shot_receipt["receipt_path"] = receipt_abs_path

	if _capturing_specialty:
		_specialty_receipts.append(per_shot_receipt)
	else:
		_captured_receipts.append(per_shot_receipt)
		_record_camera_index_entry(tour_cam_id, per_shot_receipt)

	# Release raw PNG buffer immediately after persisting to disk.
	_captured_frame_bundle.clear()
	_post_draw_ready = false
	_transition_state(CaptureState.NEXT_CAMERA)


func _step_next_camera(_world: Node) -> void:
	if not _capturing_specialty:
		_current_index += 1
		if _current_index < _queue.size():
			_transition_state(CaptureState.STAGE_CAMERA)
			return
		if not _specialty_queue.is_empty():
			_capturing_specialty = true
			_specialty_index = 0
			_transition_state(CaptureState.STAGE_CAMERA)
			return
	else:
		_specialty_index += 1
		if _specialty_index < _specialty_queue.size():
			_transition_state(CaptureState.STAGE_CAMERA)
			return
		_capturing_specialty = false

	if not _moving_queue.is_empty():
		_moving_index = 0
		_init_moving_sequence_state()
		_transition_state(CaptureState.MOVING_CAMERA)
		return

	# All shots complete; persist aggregate tour receipt before restoring.
	_status = "completed"
	_completed = true
	_write_aggregate_tour_receipt()
	_transition_state(CaptureState.RESTORE)


func _step_restore() -> void:
	_restore_world_state()
	_active = false
	_transition_state(CaptureState.IDLE)
	if _completed and not _tour_receipt_path.is_empty():
		# Refresh tour receipt on disk with final restored=true & state_history ending in Idle.
		_write_aggregate_tour_receipt()


# ============================================================================
# Post-Draw Atomic Frame Capture
# ============================================================================

func _arm_post_draw_capture() -> void:
	if _using_mock_hook:
		return
	if not _post_draw_connected:
		if not RenderingServer.frame_post_draw.is_connected(_on_frame_post_draw):
			RenderingServer.frame_post_draw.connect(_on_frame_post_draw, CONNECT_ONE_SHOT)
		_post_draw_connected = true


func _disconnect_post_draw() -> void:
	if _post_draw_connected:
		if RenderingServer.frame_post_draw.is_connected(_on_frame_post_draw):
			RenderingServer.frame_post_draw.disconnect(_on_frame_post_draw)
		_post_draw_connected = false


func _on_frame_post_draw() -> void:
	_post_draw_connected = false
	if not _active:
		return
	if _state == CaptureState.MOVING_CAMERA:
		_on_moving_frame_post_draw()
		return
	if _state != CaptureState.CAPTURE:
		return

	var world: Node = _resolve_world()
	if world == null:
		_captured_frame_bundle = {"ok": false, "error": "world_invalid_during_post_draw"}
		_post_draw_ready = true
		return

	var shot: Dictionary = _active_shot()
	var flat_idx: int = _active_shot_flat_index()
	var cam_id: String = str(shot.get("id", "cam_%02d" % flat_idx))
	var proc_frame: int = int(Engine.get_process_frames())
	var drawn_frame: int = int(Engine.get_frames_drawn())
	var ts_usec: int = Time.get_ticks_usec()

	var img: Image = null
	if _using_mock_hook:
		if _mock_hook.has("get_frame_id") and _mock_hook["get_frame_id"] is Callable:
			proc_frame = int((_mock_hook["get_frame_id"] as Callable).call(cam_id, flat_idx))
			drawn_frame = proc_frame
		if _mock_hook.has("capture_image") and _mock_hook["capture_image"] is Callable:
			var img_v: Variant = (_mock_hook["capture_image"] as Callable).call(cam_id, flat_idx, proc_frame)
			if img_v is Image:
				img = img_v as Image
		if img == null:
			img = _build_default_mock_image(cam_id, flat_idx)
	else:
		var vp: Viewport = world.get_viewport()
		if vp == null:
			_captured_frame_bundle = {"ok": false, "error": "viewport_unavailable"}
			_post_draw_ready = true
			return
		var tex: ViewportTexture = vp.get_texture()
		if tex == null:
			_captured_frame_bundle = {"ok": false, "error": "viewport_texture_unavailable"}
			_post_draw_ready = true
			return
		img = tex.get_image()

	if img == null or img.is_empty():
		_captured_frame_bundle = {"ok": false, "error": "captured_image_empty"}
		_post_draw_ready = true
		return

	var png_bytes: PackedByteArray = img.save_png_to_buffer()
	if png_bytes.is_empty():
		_captured_frame_bundle = {"ok": false, "error": "png_encode_failed"}
		_post_draw_ready = true
		return

	var image_sha256: String = _sha256_bytes(png_bytes)

	# Capture ALL scene/camera/lighting/revision facts in the EXACT same frame callback!
	var active_cam: Camera3D = _capture_camera if (_capture_camera != null and is_instance_valid(_capture_camera)) else _find_world_camera(world)
	var active_xform: Transform3D = _get_node3d_xform(active_cam) if active_cam != null else Transform3D(Basis.IDENTITY, _to_vec3(shot.get("pos", [0.0, 0.0, 0.0])))
	var live_pos: Vector3 = active_xform.origin
	var live_fwd: Vector3 = (-active_xform.basis.z).normalized() if active_cam != null else Vector3(0.0, 0.0, -1.0)
	var intended_target: Vector3 = _to_vec3(shot.get("look_at", [0.0, 0.0, -10.0]))
	var target_dist: float = maxf(1.0, live_pos.distance_to(intended_target))
	var live_target: Vector3 = live_pos + live_fwd * target_dist
	var live_fov: float = active_cam.fov if active_cam != null else float(shot.get("fov_deg", 72.0))
	var live_near: float = active_cam.near if active_cam != null else 0.08
	var live_far: float = active_cam.far if active_cam != null else float(shot.get("far_m", 4500.0))

	var live_time_h: float = float(shot.get("time_of_day_hours", _default_time_hours))
	var raw_wm: Variant = world.get("_world_minutes")
	if raw_wm is float or raw_wm is int:
		live_time_h = fposmod(float(raw_wm) / 60.0, 24.0)

	var live_tier: String = _quality_tier
	if world.has_method("get_quality_tier"):
		live_tier = str(world.call("get_quality_tier"))

	var lighting_state: Dictionary = _capture_lighting_state(world)
	var rev_bundle: Dictionary = _compute_scene_revision_digest(world)
	var scene_rev_digest: String = str(rev_bundle.get("digest", ""))
	var vp_telemetry: Dictionary = _capture_viewport_and_scaling_telemetry(world, img)
	var resident_tiles: Dictionary = _capture_resident_tiles_telemetry(world)
	var geometry_telemetry: Dictionary = _capture_geometry_telemetry(world, scene_rev_digest)
	var active_lights: Dictionary = _capture_active_lights_telemetry(world)
	var vram_mb: float = _capture_vram_mb()
	var mat_layout_ver: String = _capture_material_layout_version(world)
	var visual_metrics: Dictionary = _compute_image_visual_metrics(img, _last_readiness, _stream_timed_out)

	var cam_pos_arr: Array[float] = _vec3_to_array(live_pos)
	var cam_tgt_arr: Array[float] = _vec3_to_array(live_target)
	var cam_fwd_arr: Array[float] = _vec3_to_array(live_fwd)

	var binding_payload: String = JSON.stringify({
		"camera_id": cam_id,
		"captured_process_frame": proc_frame,
		"captured_drawn_frame": drawn_frame,
		"image_sha256": image_sha256,
		"cam_pos": cam_pos_arr,
		"cam_target": cam_tgt_arr,
		"fov_deg": snappedf(live_fov, 0.001),
		"time_hours": snappedf(live_time_h, 0.001),
		"scene_revision_digest": scene_rev_digest,
	})
	var same_frame_binding_hash: String = _sha256_str(binding_payload)

	_captured_frame_bundle = {
		"ok": true,
		"png_bytes": png_bytes,
		"image_sha256": image_sha256,
		"resolution": [img.get_width(), img.get_height()],
		"viewport": vp_telemetry.get("viewport", [img.get_width(), img.get_height()]),
		"internal_resolution": vp_telemetry.get("internal_resolution", [img.get_width(), img.get_height()]),
		"scaling_mode": str(vp_telemetry.get("scaling_mode", _scaling_mode)),
		"scaling_details": vp_telemetry.get("scaling_details", {}),
		"cam_pos": cam_pos_arr,
		"cam_target": cam_tgt_arr,
		"cam_forward": cam_fwd_arr,
		"fov_deg": snappedf(live_fov, 0.001),
		"near_m": snappedf(live_near, 0.001),
		"far_m": snappedf(live_far, 0.01),
		"time_hours": snappedf(live_time_h, 0.001),
		"weather_id": str(shot.get("weather_id", _default_weather_id)),
		"quality_tier": live_tier,
		"material_layout_version": mat_layout_ver,
		"resident_tiles": resident_tiles,
		"geometry": geometry_telemetry,
		"active_lights": active_lights,
		"vram_mb": vram_mb,
		"captured_process_frame": proc_frame,
		"captured_drawn_frame": drawn_frame,
		"capture_timestamp_usec": ts_usec,
		"post_draw_verified": true,
		"same_frame_binding_hash": same_frame_binding_hash,
		"scene_revision_digest": scene_rev_digest,
		"scene_revision_components": rev_bundle.get("components", {}),
		"lighting_state": lighting_state,
		"visual_metrics": visual_metrics,
	}
	_post_draw_ready = true


# ============================================================================
# World State Save / Stage / Restore
# ============================================================================

func _save_world_state(world: Node) -> void:
	_saved_state.clear()
	_saved_state["world_processing"] = world.is_processing()
	_saved_state["world_physics_processing"] = world.is_physics_processing()

	var wm: Variant = world.get("_world_minutes")
	if wm is float or wm is int:
		_saved_state["has_world_minutes"] = true
		_saved_state["world_minutes"] = float(wm)
	var wd: Variant = world.get("_world_day")
	if wd is int or wd is float:
		_saved_state["has_world_day"] = true
		_saved_state["world_day"] = int(wd)
	var wi: Variant = world.get("_weather_index")
	if wi is int or wi is float:
		_saved_state["has_weather_index"] = true
		_saved_state["weather_index"] = int(wi)
	var wp: Variant = world.get("_world_paused")
	if wp is bool:
		_saved_state["has_world_paused"] = true
		_saved_state["world_paused"] = bool(wp)
	var pie: Variant = world.get("_player_input_enabled")
	if pie is bool:
		_saved_state["has_player_input_enabled"] = true
		_saved_state["player_input_enabled"] = bool(pie)
	var style_ov: Variant = world.get("_v7_style_override_active")
	if style_ov is bool:
		_saved_state["has_v7_style_override_active"] = true
		_saved_state["v7_style_override_active"] = bool(style_ov)
	if world.has_method("get_quality_tier"):
		_saved_state["has_quality_tier"] = true
		_saved_state["quality_tier"] = str(world.call("get_quality_tier"))

	if not (OS.has_feature("headless") or DisplayServer.get_name().to_lower() == "headless"):
		_saved_state["has_mouse_mode"] = true
		_saved_state["mouse_mode"] = Input.get_mouse_mode()

	var orig_cam: Camera3D = _find_world_camera(world)
	if orig_cam != null and is_instance_valid(orig_cam):
		_saved_state["has_camera"] = true
		_saved_state["camera_ref"] = weakref(orig_cam)
		_saved_state["camera_transform"] = _get_node3d_xform(orig_cam)
		_saved_state["camera_fov"] = orig_cam.fov
		_saved_state["camera_near"] = orig_cam.near
		_saved_state["camera_far"] = orig_cam.far
		_saved_state["camera_current"] = orig_cam.current

	var player_node: Node = world.get_node_or_null("Player")
	if player_node != null and is_instance_valid(player_node):
		var p_state: Dictionary = {
			"ref": weakref(player_node),
			"processing": player_node.is_processing(),
			"physics_processing": player_node.is_physics_processing(),
			"process_input": player_node.is_processing_input(),
			"process_unhandled_input": player_node.is_processing_unhandled_input(),
		}
		if player_node is Node3D:
			p_state["global_transform"] = _get_node3d_xform(player_node as Node3D)
			p_state["visible"] = (player_node as Node3D).visible
		if player_node is CharacterBody3D:
			p_state["velocity"] = (player_node as CharacterBody3D).velocity
		var arm_idx: Variant = player_node.get("_arm_preset_index")
		if arm_idx is int:
			p_state["arm_preset_index"] = int(arm_idx)
		var yaw_v: Variant = player_node.get("_yaw_rad")
		if yaw_v is float or yaw_v is int:
			p_state["yaw_rad"] = float(yaw_v)
		var pitch_v: Variant = player_node.get("_pitch_rad")
		if pitch_v is float or pitch_v is int:
			p_state["pitch_rad"] = float(pitch_v)
		var vm_v: Variant = player_node.get("_fp_viewmodel_root")
		if vm_v is Node3D and is_instance_valid(vm_v):
			p_state["viewmodel_ref"] = weakref(vm_v)
			p_state["viewmodel_visible"] = (vm_v as Node3D).visible
		_saved_state["player"] = p_state

	var hud_node: Node = world.get_node_or_null("SeedHud")
	if hud_node == null:
		var hv: Variant = world.get("hud")
		if hv is Node and is_instance_valid(hv):
			hud_node = hv as Node
	if hud_node != null and is_instance_valid(hud_node):
		var h_state: Dictionary = {"ref": weakref(hud_node)}
		if hud_node is CanvasLayer:
			h_state["visible"] = (hud_node as CanvasLayer).visible
		elif hud_node is CanvasItem:
			h_state["visible"] = (hud_node as CanvasItem).visible
		_saved_state["hud"] = h_state

	var ts_v: Variant = world.get("_terrain_streamer")
	if ts_v is Node and is_instance_valid(ts_v):
		var ts: Node = ts_v as Node
		var ts_state: Dictionary = {"ref": weakref(ts)}
		var ov: Variant = ts.get("_v5_overrides")
		if ov is Dictionary:
			ts_state["v5_overrides"] = (ov as Dictionary).duplicate(true)
		var md: Variant = ts.get("_v5_max_dispatch_per_call")
		if md is int:
			ts_state["v5_max_dispatch_per_call"] = int(md)
		var mh: Variant = ts.get("_v5_max_habitat_per_call")
		if mh is int:
			ts_state["v5_max_habitat_per_call"] = int(mh)
		_saved_state["terrain_streamer"] = ts_state

	_saved_state_captured = true


func _restore_world_state() -> void:
	_disconnect_post_draw()
	_disconnect_world_exit_guard()
	_disable_gpu_render_time_measurement()
	_free_capture_camera()

	if not _saved_state_captured:
		_restored = true
		return

	var world: Node = _resolve_world()
	if world != null:
		if bool(_saved_state.get("has_world_minutes", false)):
			world.set("_world_minutes", float(_saved_state["world_minutes"]))
		if bool(_saved_state.get("has_world_day", false)):
			world.set("_world_day", int(_saved_state["world_day"]))
		if bool(_saved_state.get("has_weather_index", false)):
			world.set("_weather_index", int(_saved_state["weather_index"]))
		if bool(_saved_state.get("has_player_input_enabled", false)):
			world.set("_player_input_enabled", bool(_saved_state["player_input_enabled"]))
		if bool(_saved_state.get("has_v7_style_override_active", false)):
			world.set("_v7_style_override_active", bool(_saved_state["v7_style_override_active"]))
		if bool(_saved_state.get("has_world_paused", false)):
			var prev_paused: bool = bool(_saved_state["world_paused"])
			if world.has_method("set_world_paused"):
				world.call("set_world_paused", prev_paused)
			else:
				world.set("_world_paused", prev_paused)
		if bool(_saved_state.get("has_quality_tier", false)) and world.has_method("set_quality_tier"):
			var prev_tier: String = str(_saved_state["quality_tier"])
			if not world.has_method("get_quality_tier") or str(world.call("get_quality_tier")) != prev_tier:
				world.call("set_quality_tier", prev_tier)

		world.set_process(bool(_saved_state.get("world_processing", true)))
		world.set_physics_process(bool(_saved_state.get("world_physics_processing", true)))

		if _saved_state.has("player") and _saved_state["player"] is Dictionary:
			var p_state: Dictionary = _saved_state["player"] as Dictionary
			var p_obj: Variant = (p_state["ref"] as WeakRef).get_ref() if p_state.has("ref") else null
			if p_obj is Node and is_instance_valid(p_obj):
				var p_node: Node = p_obj as Node
				if p_node is Node3D:
					if p_state.has("global_transform"):
						_set_node3d_xform(p_node as Node3D, p_state["global_transform"] as Transform3D)
					if p_state.has("visible"):
						(p_node as Node3D).visible = bool(p_state["visible"])
				if p_node is CharacterBody3D and p_state.has("velocity"):
					(p_node as CharacterBody3D).velocity = p_state["velocity"] as Vector3
				if p_state.has("arm_preset_index"):
					p_node.set("_arm_preset_index", int(p_state["arm_preset_index"]))
				if p_state.has("yaw_rad"):
					p_node.set("_yaw_rad", float(p_state["yaw_rad"]))
				if p_state.has("pitch_rad"):
					p_node.set("_pitch_rad", float(p_state["pitch_rad"]))
				if p_node.has_method("_apply_camera_angles"):
					p_node.call("_apply_camera_angles")
				if p_state.has("viewmodel_ref"):
					var vm_obj: Variant = (p_state["viewmodel_ref"] as WeakRef).get_ref()
					if vm_obj is Node3D and is_instance_valid(vm_obj):
						(vm_obj as Node3D).visible = bool(p_state.get("viewmodel_visible", true))
				p_node.set_process(bool(p_state.get("processing", true)))
				p_node.set_physics_process(bool(p_state.get("physics_processing", true)))
				p_node.set_process_input(bool(p_state.get("process_input", true)))
				p_node.set_process_unhandled_input(bool(p_state.get("process_unhandled_input", true)))

		if bool(_saved_state.get("has_camera", false)) and _saved_state.has("camera_ref"):
			var cam_obj: Variant = (_saved_state["camera_ref"] as WeakRef).get_ref()
			if cam_obj is Camera3D and is_instance_valid(cam_obj):
				var orig_cam: Camera3D = cam_obj as Camera3D
				_set_node3d_xform(orig_cam, _saved_state["camera_transform"] as Transform3D)
				orig_cam.fov = float(_saved_state["camera_fov"])
				orig_cam.near = float(_saved_state["camera_near"])
				orig_cam.far = float(_saved_state["camera_far"])
				if bool(_saved_state.get("camera_current", true)) and orig_cam.is_inside_tree():
					orig_cam.make_current()

		if _saved_state.has("hud") and _saved_state["hud"] is Dictionary:
			var h_state: Dictionary = _saved_state["hud"] as Dictionary
			var h_obj: Variant = (h_state["ref"] as WeakRef).get_ref() if h_state.has("ref") else null
			if h_obj is CanvasLayer and is_instance_valid(h_obj):
				(h_obj as CanvasLayer).visible = bool(h_state.get("visible", true))
			elif h_obj is CanvasItem and is_instance_valid(h_obj):
				(h_obj as CanvasItem).visible = bool(h_state.get("visible", true))

		if _saved_state.has("terrain_streamer") and _saved_state["terrain_streamer"] is Dictionary:
			var ts_state: Dictionary = _saved_state["terrain_streamer"] as Dictionary
			var ts_obj: Variant = (ts_state["ref"] as WeakRef).get_ref() if ts_state.has("ref") else null
			if ts_obj is Node and is_instance_valid(ts_obj):
				var ts: Node = ts_obj as Node
				if ts_state.has("v5_overrides"):
					ts.set("_v5_overrides", (ts_state["v5_overrides"] as Dictionary).duplicate(true))
				if ts_state.has("v5_max_dispatch_per_call"):
					ts.set("_v5_max_dispatch_per_call", int(ts_state["v5_max_dispatch_per_call"]))
				if ts_state.has("v5_max_habitat_per_call"):
					ts.set("_v5_max_habitat_per_call", int(ts_state["v5_max_habitat_per_call"]))

		# Re-sync atmosphere & lighting back to original time/weather
		_reapply_world_atmosphere_from_current(world)

	if bool(_saved_state.get("has_mouse_mode", false)):
		if not (OS.has_feature("headless") or DisplayServer.get_name().to_lower() == "headless"):
			Input.set_mouse_mode(int(_saved_state["mouse_mode"]))

	_saved_state.clear()
	_saved_state_captured = false
	_world_ref = null
	_world_instance_id = 0
	_restored = true


func _create_capture_camera(world: Node) -> void:
	_free_capture_camera()
	var cam := Camera3D.new()
	cam.name = TEMP_CAPTURE_CAMERA_NAME
	cam.near = 0.08
	cam.far = 4500.0
	cam.fov = 72.0
	world.add_child(cam)
	cam.make_current()
	_capture_camera = cam


func _free_capture_camera() -> void:
	if _capture_camera != null and is_instance_valid(_capture_camera):
		if _capture_camera.get_parent() != null:
			_capture_camera.get_parent().remove_child(_capture_camera)
		_capture_camera.free()
	_capture_camera = null


func _connect_world_exit_guard(world: Node) -> void:
	if not _tree_exiting_connected and world.has_signal("tree_exiting"):
		if not world.tree_exiting.is_connected(_on_world_tree_exiting):
			world.tree_exiting.connect(_on_world_tree_exiting)
		_tree_exiting_connected = true


func _disconnect_world_exit_guard() -> void:
	if _tree_exiting_connected:
		var world: Node = _resolve_world()
		if world != null and world.has_signal("tree_exiting") and world.tree_exiting.is_connected(_on_world_tree_exiting):
			world.tree_exiting.disconnect(_on_world_tree_exiting)
		_tree_exiting_connected = false


func _on_world_tree_exiting() -> void:
	if _active or _saved_state_captured or _capture_camera != null:
		_abort_world_exited()


func _abort_world_exited() -> void:
	_status = "aborted_world_exited"
	_last_error = "world_exited_mid_capture"
	_cancelled = true
	_disconnect_post_draw()
	if _state != CaptureState.RESTORE and _state != CaptureState.IDLE:
		_transition_state(CaptureState.RESTORE)
	_restore_world_state()
	_active = false
	_completed = false
	if _state != CaptureState.IDLE:
		_transition_state(CaptureState.IDLE)


func _apply_tour_environment_lock(world: Node) -> void:
	if world.get("_player_input_enabled") is bool:
		world.set("_player_input_enabled", false)

	var player_node: Node = world.get_node_or_null("Player")
	if player_node != null and is_instance_valid(player_node):
		player_node.set_process(false)
		player_node.set_physics_process(false)
		player_node.set_process_input(false)
		player_node.set_process_unhandled_input(false)
		if player_node is CharacterBody3D:
			(player_node as CharacterBody3D).velocity = Vector3.ZERO
		if _hide_first_person_viewmodel:
			var vm_v: Variant = player_node.get("_fp_viewmodel_root")
			if vm_v is Node3D and is_instance_valid(vm_v):
				(vm_v as Node3D).visible = false
		if player_node is Node3D:
			(player_node as Node3D).visible = false

	if _hide_hud_during_capture:
		var hud_node: Node = world.get_node_or_null("SeedHud")
		if hud_node == null:
			var hv: Variant = world.get("hud")
			if hv is Node and is_instance_valid(hv):
				hud_node = hv as Node
		if hud_node is CanvasLayer and is_instance_valid(hud_node):
			(hud_node as CanvasLayer).visible = false
		elif hud_node is CanvasItem and is_instance_valid(hud_node):
			(hud_node as CanvasItem).visible = false

	if not _quality_tier.is_empty() and world.has_method("set_quality_tier"):
		var cur_t: String = str(world.call("get_quality_tier")) if world.has_method("get_quality_tier") else ""
		if cur_t != _quality_tier:
			world.call("set_quality_tier", _quality_tier)

	_enable_gpu_render_time_measurement(world)
	_apply_shot_environment(world, _default_time_hours, _default_weather_id, Vector3.ZERO, _default_lighting_preset, "")


static func _normalize_shot_lighting_preset(raw_preset: String, raw_cond: String, weather_id: String, time_hours: float) -> String:
	var p: String = raw_preset.strip_edges().to_lower()
	match p:
		"night_clear":
			p = "night"
		"overcast_soft":
			p = "overcast"
		"hero_sundown":
			p = "sundown_golden"
	if not p.is_empty() and SeedLightingFrame.PRESET_CONFIGS.has(p):
		return p
	var c: String = raw_cond.strip_edges().to_lower()
	if not c.is_empty() and SeedLightingFrame.PRESET_CONFIGS.has(c):
		return c
	var w: String = weather_id.strip_edges().to_lower()
	if w in ["rain", "storm"]:
		return "rain"
	if w == "overcast":
		return "overcast"
	var h: float = fposmod(time_hours, 24.0)
	if h < 5.5 or h >= 20.5:
		return "night"
	if h >= 17.0:
		return "dusk"
	if h < 9.0:
		return "dawn_clear"
	return "noon_clear"


static func _normalize_shot_condition_id(raw_cond: String, resolved_preset: String, weather_id: String, time_hours: float) -> String:
	var c: String = raw_cond.strip_edges().to_lower()
	if c in ["dawn_clear", "noon_clear", "overcast", "rain", "dusk", "night"]:
		return c
	if SeedLightingFrame.PRESET_CONFIGS.has(resolved_preset):
		var mapped: String = str((SeedLightingFrame.PRESET_CONFIGS[resolved_preset] as Dictionary).get("condition_id", "")).strip_edges().to_lower()
		if mapped in ["dawn_clear", "noon_clear", "overcast", "rain", "dusk", "night"]:
			return mapped
	var w: String = weather_id.strip_edges().to_lower()
	if w in ["rain", "storm"]:
		return "rain"
	if w == "overcast":
		return "overcast"
	var h: float = fposmod(time_hours, 24.0)
	if h < 5.5 or h >= 20.5:
		return "night"
	if h >= 17.0:
		return "dusk"
	if h < 9.0:
		return "dawn_clear"
	return "noon_clear"


func _apply_shot_environment(
	world: Node,
	time_hours: float,
	weather_id: String,
	cam_pos: Vector3 = Vector3.ZERO,
	lighting_preset: String = "",
	condition_id: String = ""
) -> void:
	_pin_world_clock(world, time_hours)
	if not _tour_condition_ids.is_empty() and world.get("_v7_style_override_active") is bool:
		# Ensure independent all-conditions shots (especially noon_clear & overcast) are never hijacked by dusk style overrides.
		world.set("_v7_style_override_active", false)
	var w_idx: int = _weather_id_to_index(weather_id)
	if world.get("_weather_index") is int or world.get("_weather_index") is float:
		world.set("_weather_index", w_idx)

	var day_phase: float = fposmod(time_hours / 24.0, 1.0)
	var resolved_preset: String = _normalize_shot_lighting_preset(lighting_preset, condition_id, weather_id, time_hours)
	var resolved_cond: String = _normalize_shot_condition_id(condition_id, resolved_preset, weather_id, time_hours)

	var atmo_v2: Variant = world.get("_atmosphere_v2")
	var has_atmo_v2: bool = atmo_v2 is Node and is_instance_valid(atmo_v2)

	if not has_atmo_v2:
		var atmo: Variant = world.get("atmo_ctrl")
		if atmo is Node and is_instance_valid(atmo):
			if (atmo as Node).has_method("set_weather"):
				(atmo as Node).call("set_weather", weather_id)
			if (atmo as Node).has_method("set_time_of_day"):
				(atmo as Node).call("set_time_of_day", day_phase)

	if has_atmo_v2:
		var av2: Node = atmo_v2 as Node
		var prev_defer: bool = bool(av2.get("defer_lighting_apply")) if av2.get("defer_lighting_apply") is bool else false
		var has_explicit: bool = (not condition_id.strip_edges().is_empty()) or (not lighting_preset.strip_edges().is_empty())
		if has_explicit and av2.has_method("apply_condition"):
			# Preserve _explicit_condition_id instead of clearing it via set_day_phase,
			# and defer its apply so SeedLightingFrame receives one clean authoritative write.
			av2.set("defer_lighting_apply", true)
			av2.call("apply_condition", resolved_cond, true)
			av2.set("defer_lighting_apply", prev_defer)
		else:
			if av2.has_method("set_day_phase"):
				av2.call("set_day_phase", day_phase)
			if av2.has_method("set_everyday_weather"):
				var mapped: String = str(world.call("_map_weather_id_to_v2", weather_id)) if world.has_method("_map_weather_id_to_v2") else weather_id
				av2.call("set_everyday_weather", mapped)

		var sun_node: DirectionalLight3D = world.get("sun_light") as DirectionalLight3D
		var env_node: WorldEnvironment = world.get("world_env") as WorldEnvironment
		if sun_node != null and is_instance_valid(sun_node) and env_node != null and is_instance_valid(env_node):
			var intent: Dictionary = av2.call("produce_lighting_intent") as Dictionary if av2.has_method("produce_lighting_intent") else {}
			intent["producer"] = "SeedNativeVisualCapture"
			intent["time_of_day_h"] = fposmod(time_hours, 24.0)
			intent["day_phase01"] = day_phase
			intent["weather_id"] = weather_id
			intent["temporal_reprojection_reset"] = true
			if not resolved_preset.is_empty() and SeedLightingFrame.PRESET_CONFIGS.has(resolved_preset):
				var pcfg: Dictionary = SeedLightingFrame.PRESET_CONFIGS[resolved_preset] as Dictionary
				intent["preset"] = resolved_preset
				intent["has_explicit_solar_elevation"] = true
				intent["solar_elevation_rad"] = deg_to_rad(float(pcfg.get("default_elevation_deg", 35.0)))
				if pcfg.has("default_azimuth_deg"):
					intent["sun_azimuth_degrees"] = float(pcfg["default_azimuth_deg"])
			SeedLightingFrame.submit_producer_intent(
				"SeedNativeVisualCapture",
				intent,
				sun_node,
				env_node,
				null,
				{
					"update_time": true,
					"update_weather": true,
					"update_anomalous": true,
					"update_tier": false,
					"defer_apply": false,
				}
			)

		if av2.has_method("step_atmosphere"):
			av2.call("step_atmosphere", 0.0, cam_pos, false, false)
		if av2.has_method("get_sunshine_clouds_bridge"):
			var bridge_v: Variant = av2.call("get_sunshine_clouds_bridge")
			if bridge_v is Object and is_instance_valid(bridge_v) and (bridge_v as Object).has_method("reset_temporal_accumulation"):
				(bridge_v as Object).call("reset_temporal_accumulation")

	if world.has_method("_sync_v5_aerial_atmosphere"):
		world.call("_sync_v5_aerial_atmosphere")
	if world.has_method("_update_night_glow"):
		world.call("_update_night_glow", day_phase)
	if cam_pos != Vector3.ZERO and world.has_method("update_fixture_viewer"):
		world.call("update_fixture_viewer", cam_pos)


func _reapply_world_atmosphere_from_current(world: Node) -> void:
	var wm: Variant = world.get("_world_minutes")
	var time_h: float = fposmod(float(wm) / 60.0, 24.0) if (wm is float or wm is int) else _default_time_hours
	var wi: int = int(world.get("_weather_index")) if (world.get("_weather_index") is int or world.get("_weather_index") is float) else 0
	var weather_id: String = _weather_index_to_id(wi)
	_apply_shot_environment(world, time_h, weather_id)


func _pin_world_clock(world: Node, time_hours: float) -> void:
	if not _freeze_world_clock:
		return
	var cur_v: Variant = world.get("_world_minutes")
	if cur_v is float or cur_v is int:
		var target_m: float = fposmod(time_hours, 24.0) * 60.0
		if absf(float(cur_v) - target_m) > 1e-4:
			world.set("_world_minutes", target_m)


func _trim_hydrator_lru_for_station_switch(world: Node) -> void:
	if world == null or not is_instance_valid(world):
		return
	var hyd: Variant = world.get("_hydrator")
	if hyd == null:
		var svc_s: Variant = world.get("_svc_streaming")
		if svc_s is Object and is_instance_valid(svc_s):
			hyd = (svc_s as Object).get("_hydrator")
	if hyd is Object and is_instance_valid(hyd) and (hyd as Object).has_method("trim_lru_to"):
		(hyd as Object).call("trim_lru_to", 64)


func _stage_camera_and_player(
	world: Node,
	cam_pos: Vector3,
	focus_pos: Vector3,
	look_at_pos: Vector3,
	fov_deg: float,
	far_m: float,
	is_station_switch: bool = false
) -> Dictionary:
	if is_station_switch:
		_trim_hydrator_lru_for_station_switch(world)
	var fwd: Vector3 = look_at_pos - cam_pos
	if fwd.length_squared() < 1e-6:
		fwd = Vector3(0.0, 0.0, -1.0)
	else:
		fwd = fwd.normalized()
	var ref_up: Vector3 = Vector3.UP if absf(fwd.dot(Vector3.UP)) < 0.995 else Vector3(0.0, 0.0, -1.0)
	var right_v: Vector3 = fwd.cross(ref_up).normalized()
	var up_v: Vector3 = right_v.cross(fwd).normalized()
	var cam_basis: Basis = Basis(right_v, up_v, -fwd)
	var cam_xform := Transform3D(cam_basis, cam_pos)

	if _capture_camera != null and is_instance_valid(_capture_camera):
		_capture_camera.fov = fov_deg
		_capture_camera.far = far_m
		_capture_camera.near = 0.08
		_set_node3d_xform(_capture_camera, cam_xform)
		if _capture_camera.is_inside_tree():
			_capture_camera.make_current()

	var player_node: Node = world.get_node_or_null("Player")
	if player_node is Node3D and is_instance_valid(player_node):
		var eye_h: float = 1.62
		if player_node.has_method("get_eye_height"):
			eye_h = float(player_node.call("get_eye_height"))
		var p3: Node3D = player_node as Node3D
		var target_p := Vector3(focus_pos.x, focus_pos.y - eye_h, focus_pos.z)
		if p3.is_inside_tree():
			p3.global_position = target_p
		else:
			p3.position = target_p

	_sync_water_reflection_camera(world)
	return {"transform": cam_xform, "forward": fwd, "up": up_v, "right": right_v}


func _sync_water_reflection_camera(world: Node) -> void:
	if _capture_camera == null or not is_instance_valid(_capture_camera):
		return
	var comp_v: Variant = world.get("_city_composition_runtime")
	if comp_v is Object and is_instance_valid(comp_v) and (comp_v as Object).has_method("sync_water_reflection_camera"):
		(comp_v as Object).call("sync_water_reflection_camera", _capture_camera, 0.0)


# ============================================================================
# Streaming Focus & Readiness (Duck-Typed WP-070-D + v0.6 Fallback)
# ============================================================================

func _request_streaming_focus(
	world: Node,
	cam_xform: Transform3D,
	focus_pos: Vector3,
	cam_pos: Vector3,
	fov_deg: float
) -> void:
	var vp: Viewport = world.get_viewport()
	var vp_size := Vector2i(1280, 720)
	if vp != null:
		var rsz: Vector2 = vp.get_visible_rect().size
		if rsz.x >= 16.0 and rsz.y >= 16.0:
			vp_size = Vector2i(int(rsz.x), int(rsz.y))

	var ts: Node = _get_node_prop(world, "_terrain_streamer")
	var ml: Node = _get_node_prop(world, "_micro_landscape")
	var ws: Node = _get_node_prop(world, "_world_stream")
	var hz: Node = _get_node_prop(world, "_v5_horizon")
	if hz == null and ts != null:
		hz = _get_node_prop(ts, "_v5_horizon")

	# WP-070-D duck-typed visual focus API (preferred when present)
	if world.has_method("request_visual_focus"):
		world.call("request_visual_focus", cam_xform, fov_deg, vp_size)
	elif ts != null and ts.has_method("request_visual_focus"):
		ts.call("request_visual_focus", cam_xform, fov_deg, vp_size)

	# Existing v0.6 terrain / habitat / world stream / horizon staging
	if ts != null:
		ts.set("_v5_overrides", {})
		if ts.has_method("set_relief_quality_tier"):
			ts.call("set_relief_quality_tier", _quality_tier)
		if ts.has_method("stream_relief_v6_around"):
			ts.call("stream_relief_v6_around", focus_pos, 1, 8.0)
		elif ts.has_method("stream_relief_around"):
			ts.call("stream_relief_around", focus_pos, 1, 8.0)

	if ml != null:
		if ml.has_method("set_habitat_quality_tier"):
			ml.call("set_habitat_quality_tier", _quality_tier)
		if ml.has_method("set_habitat_focus_position"):
			ml.call("set_habitat_focus_position", focus_pos)

	if ws != null:
		if ws.has_method("update_streaming"):
			ws.call("update_streaming", focus_pos, _quality_tier, 0.016)
		elif ws.has_method("update_around"):
			ws.call("update_around", focus_pos, _quality_tier, 0.016)

	if hz != null and hz.has_method("rebuild_relief_rings_atomic"):
		var ring0_outer: float = 256.0
		if ts != null and ts.has_method("_get_v5_ring0_outer_m"):
			ring0_outer = float(ts.call("_get_v5_ring0_outer_m"))
		hz.call("rebuild_relief_rings_atomic", cam_pos, ring0_outer)
		if ts != null:
			ts.set("_v5_horizon_built", true)
			ts.set("_v5_horizon_anchor_xz", Vector2(cam_pos.x, cam_pos.z))
			if ts.has_method("_sync_v5_aerial_uniforms"):
				ts.call("_sync_v5_aerial_uniforms")


func _pump_streaming(world: Node, focus_pos: Vector3) -> void:
	var ts: Node = _get_node_prop(world, "_terrain_streamer")

	if world.has_method("pump_visual_work"):
		world.call("pump_visual_work", 4.0)
		return
	if ts != null and ts.has_method("pump_visual_work"):
		ts.call("pump_visual_work", 4.0)
		return

	if ts != null:
		if ts.has_method("stream_relief_v6_around"):
			ts.call("stream_relief_v6_around", focus_pos, 0, 4.0)
		elif ts.has_method("stream_relief_around"):
			ts.call("stream_relief_around", focus_pos, 0, 4.0)


func _query_visual_readiness(world: Node, _focus_pos: Vector3) -> Dictionary:
	var ts: Node = _get_node_prop(world, "_terrain_streamer")

	# Priority 1: Duck-type WP-070-D get_visual_readiness() on world or terrain streamer
	for target: Node in [world, ts]:
		if target == null or not is_instance_valid(target):
			continue
		if target.has_method("get_visual_readiness"):
			var rd_v: Variant = target.call("get_visual_readiness")
			if rd_v is Dictionary:
				var rd: Dictionary = (rd_v as Dictionary).duplicate(true)
				var pending_flag: bool = false
				if target.has_method("has_pending_visual_work"):
					pending_flag = bool(target.call("has_pending_visual_work"))
				var is_ready: bool = bool(rd.get("ready", rd.get("is_ready", false))) and (not pending_flag)
				rd["ready"] = is_ready
				rd["source"] = "get_visual_readiness"
				return rd

	# Priority 2: v0.6 terrain streamer stats
	if ts != null:
		var st_v: Variant = null
		if ts.has_method("get_v6_streaming_stats"):
			st_v = ts.call("get_v6_streaming_stats")
		elif ts.has_method("get_relief_streaming_stats"):
			st_v = ts.call("get_relief_streaming_stats")
		if st_v is Dictionary:
			var st: Dictionary = st_v as Dictionary
			var pending: int = int(st.get("pending_tiles", 0))
			var queued: int = int(st.get("queued_tiles", 0))
			var inflight: int = int(st.get("inflight_tiles", 0))
			var staging: int = int(st.get("staging_tiles", 0))
			var ready_q: int = int(st.get("ready_to_commit", 0))
			var is_ready: bool = (pending == 0 and queued == 0 and inflight == 0 and staging == 0 and ready_q == 0)
			return {
				"ready": is_ready,
				"source": "terrain_streamer_stats",
				"pending_tiles": pending,
				"queued_tiles": queued,
				"inflight_tiles": inflight,
				"staging_tiles": staging,
				"ready_to_commit": ready_q,
				"refined_tiles": int(st.get("refined_tiles", 0)),
				"loaded_tiles": int(st.get("loaded_tiles", 0)),
			}

	# Priority 3: Bounded frame settle fallback when world has no streamer
	return {
		"ready": _stream_wait_frames >= _min_streaming_frames,
		"source": "bounded_frames_fallback",
		"stream_wait_frames": _stream_wait_frames,
	}


# ============================================================================
# Lighting State & Scene Revision Digest
# ============================================================================

func _capture_lighting_state(world: Node) -> Dictionary:
	var out: Dictionary = {}
	# Priority 1: WP-070-M duck-typed capture_effective_lighting_state()
	if world.has_method("capture_effective_lighting_state"):
		var ls_v: Variant = world.call("capture_effective_lighting_state")
		if ls_v is Dictionary and not (ls_v as Dictionary).is_empty():
			out = _to_json_safe(ls_v) as Dictionary
			out["_source"] = "world.capture_effective_lighting_state"

	if out.is_empty():
		var comp_v: Variant = world.get("_city_composition_runtime")
		if comp_v is Object and is_instance_valid(comp_v) and (comp_v as Object).has_method("capture_effective_lighting_state"):
			var ls2_v: Variant = (comp_v as Object).call("capture_effective_lighting_state")
			if ls2_v is Dictionary and not (ls2_v as Dictionary).is_empty():
				out = _to_json_safe(ls2_v) as Dictionary
				out["_source"] = "composition_runtime.capture_effective_lighting_state"
		if out.is_empty() and world.has_method("get_active_lighting_frame"):
			var lf_v: Variant = world.call("get_active_lighting_frame")
			if lf_v is Dictionary and not (lf_v as Dictionary).is_empty():
				out = _to_json_safe(lf_v) as Dictionary
				out["_source"] = "world.get_active_lighting_frame"
		if out.is_empty() and comp_v is Object and is_instance_valid(comp_v) and (comp_v as Object).has_method("get_active_lighting_frame"):
			var lf2_v: Variant = (comp_v as Object).call("get_active_lighting_frame")
			if lf2_v is Dictionary and not (lf2_v as Dictionary).is_empty():
				out = _to_json_safe(lf2_v) as Dictionary
				out["_source"] = "composition_runtime.get_active_lighting_frame"

	if out.is_empty():
		out["_source"] = "live_scene_nodes"

	# Backfill top-level live SunLight + WorldEnvironment keys if absent from delegated frame
	var sun: DirectionalLight3D = world.get_node_or_null("SunLight") as DirectionalLight3D
	if sun != null and is_instance_valid(sun):
		var sdir: Vector3 = sun.global_transform.basis.z.normalized()
		if not out.has("sun_dir"):
			out["sun_dir"] = _vec3_to_array(sdir)
		if not out.has("sun_color"):
			out["sun_color"] = [snappedf(sun.light_color.r, 0.0001), snappedf(sun.light_color.g, 0.0001), snappedf(sun.light_color.b, 0.0001)]
		if not out.has("sun_energy"):
			out["sun_energy"] = snappedf(sun.light_energy, 0.0001)
		if not out.has("sun_shadow_enabled"):
			out["sun_shadow_enabled"] = sun.shadow_enabled
		if not out.has("sun_shadow_max_distance_m"):
			out["sun_shadow_max_distance_m"] = snappedf(sun.directional_shadow_max_distance, 0.01)
		if not out.has("sun_shadow_mode"):
			out["sun_shadow_mode"] = sun.directional_shadow_mode

	var wenv: WorldEnvironment = world.get_node_or_null("WorldEnvironment") as WorldEnvironment
	if wenv != null and is_instance_valid(wenv) and wenv.environment != null:
		var env: Environment = wenv.environment
		if not out.has("tonemap_mode"):
			out["tonemap_mode"] = env.tonemap_mode
		if not out.has("tonemap_exposure"):
			out["tonemap_exposure"] = snappedf(env.tonemap_exposure, 0.0001)
		if not out.has("ambient_energy"):
			out["ambient_energy"] = snappedf(env.ambient_light_energy, 0.0001)
		if not out.has("ambient_sky_contribution"):
			out["ambient_sky_contribution"] = snappedf(env.ambient_light_sky_contribution, 0.0001)
		if not out.has("fog_enabled"):
			out["fog_enabled"] = env.fog_enabled
		if not out.has("volumetric_fog_enabled"):
			out["volumetric_fog_enabled"] = env.volumetric_fog_enabled
		if not out.has("volumetric_fog_density"):
			out["volumetric_fog_density"] = snappedf(env.volumetric_fog_density, 0.00001)
		if not out.has("ssao_enabled"):
			out["ssao_enabled"] = env.ssao_enabled
		if not out.has("ssil_enabled"):
			out["ssil_enabled"] = env.ssil_enabled
		if not out.has("sdfgi_enabled"):
			out["sdfgi_enabled"] = env.sdfgi_enabled
		if not out.has("ssr_enabled"):
			out["ssr_enabled"] = env.ssr_enabled
		if not out.has("contact_shadows_enabled"):
			var sh_ok: bool = bool(out.get("sun_shadow_enabled", true))
			out["contact_shadows_enabled"] = sh_ok and env.ssao_enabled

	if not out.has("v7_style_override_active"):
		var raw_ov: Variant = world.get("_v7_style_override_active")
		out["v7_style_override_active"] = bool(raw_ov) if raw_ov is bool else false
	return out


func _compute_scene_revision_digest(world: Node) -> Dictionary:
	var comps: Dictionary = {
		"world_seed": int(world.call("get_world_seed")) if world.has_method("get_world_seed") else _world_seed,
		"generator_version": int(world.call("get_generator_version")) if world.has_method("get_generator_version") else 5,
		"site_plan_version": int(world.call("get_site_plan_version")) if world.has_method("get_site_plan_version") else 2,
		"terrain_plan_digest": str(world.call("get_terrain_plan_digest")) if world.has_method("get_terrain_plan_digest") else "",
		"terrain_edit_revision": int(world.call("get_terrain_edit_revision")) if world.has_method("get_terrain_edit_revision") else 0,
		"city_layout_revision": int(world.call("get_city_layout_revision")) if world.has_method("get_city_layout_revision") else 1,
		"composition_packet_hash": "",
		"site_v7_revision": {},
	}
	if world.has_method("get_v6_composition_status"):
		var cst: Variant = world.call("get_v6_composition_status")
		if cst is Dictionary:
			comps["composition_packet_hash"] = str((cst as Dictionary).get("packet_hash", ""))
	if world.has_method("get_site_revision_v7"):
		comps["site_v7_revision"] = _to_json_safe(world.call("get_site_revision_v7"))
	else:
		var wg: Node = _get_node_prop(world, "_world_gen_node")
		if wg != null and wg.has_method("get_site_revision_v7"):
			comps["site_v7_revision"] = _to_json_safe(wg.call("get_site_revision_v7"))

	var canonical: String = JSON.stringify(comps)
	return {
		"digest": _sha256_str(canonical),
		"components": comps,
	}


# ============================================================================
# Queue Building, Config Defaults, Receipts & Utilities
# ============================================================================

func _apply_tour_config_defaults(cfg: Dictionary, opts: Dictionary, world: Node) -> void:
	_tour_id = str(opts.get("tour_id", cfg.get("tour_id", "v07"))).strip_edges()
	if _tour_id.is_empty():
		_tour_id = "v07"

	var raw_profile: String = str(opts.get("tour_profile", cfg.get("default_profile", ""))).strip_edges().to_lower()
	if raw_profile == "native_1080p" or raw_profile == "default_player_scaling":
		_tour_profile = raw_profile
	elif _tour_id.to_lower() == "delivery":
		_tour_profile = "native_1080p"
	else:
		_tour_profile = ""

	var raw_scaling_mode: String = str(opts.get("scaling_mode", "")).strip_edges()
	if not raw_scaling_mode.is_empty():
		_scaling_mode = raw_scaling_mode
	elif not _tour_profile.is_empty():
		_scaling_mode = _tour_profile
	else:
		_scaling_mode = "v07_native_bypass"

	_world_seed = int(opts.get("world_seed", cfg.get("world_seed", 20261221)))
	if world.has_method("get_world_seed") and not opts.has("world_seed"):
		var live_seed: int = int(world.call("get_world_seed"))
		if live_seed > 0:
			_world_seed = live_seed

	var raw_tier: String = str(opts.get("quality_tier", ""))
	if raw_tier.is_empty():
		if world.has_method("get_quality_tier"):
			raw_tier = str(world.call("get_quality_tier"))
		else:
			raw_tier = str(cfg.get("default_quality_tier", "High"))
	_quality_tier = _normalize_tier(raw_tier)

	var presets: Dictionary = cfg.get("presets", {}) as Dictionary
	_preset_name = str(opts.get("preset", cfg.get("default_preset", "hero_sundown"))).strip_edges()
	var preset_cfg: Dictionary = presets.get(_preset_name, {}) as Dictionary
	_default_time_hours = float(opts.get("time_of_day_hours", preset_cfg.get("time_of_day_hours", 16.5)))
	_default_weather_id = str(opts.get("weather_id", preset_cfg.get("weather_id", "clear"))).strip_edges().to_lower()
	_default_weather_index = _weather_id_to_index(_default_weather_id)
	_default_lighting_preset = str(opts.get("lighting_preset", preset_cfg.get("lighting_preset", "sundown_golden")))

	var settle: Dictionary = cfg.get("streaming_settle", {}) as Dictionary
	_min_streaming_frames = maxi(0, int(opts.get("min_streaming_frames", settle.get("min_streaming_frames", 4))))
	_stable_ready_frames = maxi(1, int(opts.get("stable_ready_frames", settle.get("stable_ready_frames", 2))))
	_min_history_frames = maxi(1, int(opts.get("min_history_frames", settle.get("min_history_frames", cfg.get("min_history_frames", 12)))))
	_max_wait_frames = maxi(1, int(opts.get("max_wait_frames", settle.get("max_wait_frames", cfg.get("max_wait_frames", 180)))))
	_max_post_draw_wait_frames = maxi(1, int(opts.get("max_post_draw_wait_frames", settle.get("max_post_draw_wait_frames", 30))))
	_hide_hud_during_capture = bool(opts.get("hide_hud_during_capture", settle.get("hide_hud_during_capture", true)))
	_hide_first_person_viewmodel = bool(opts.get("hide_first_person_viewmodel", settle.get("hide_first_person_viewmodel", true)))
	_freeze_world_clock = bool(opts.get("freeze_world_clock", settle.get("freeze_world_clock", true)))

	var explicit_out: String = str(opts.get("output_dir", "")).strip_edges()
	if not explicit_out.is_empty():
		_output_dir_raw = explicit_out
	else:
		var base_default: String = str(settle.get("output_dir_default", cfg.get("output_dir_default", DEFAULT_OUTPUT_DIR))).strip_edges()
		if base_default.is_empty():
			base_default = DELIVERY_OUTPUT_DIR if _tour_id.to_lower() == "delivery" else DEFAULT_OUTPUT_DIR
		if not _tour_profile.is_empty():
			_output_dir_raw = base_default.rstrip("/") + "/" + _tour_profile
		else:
			_output_dir_raw = base_default

	if _output_dir_raw.begins_with("user://") or _output_dir_raw.begins_with("res://"):
		_output_dir_abs = ProjectSettings.globalize_path(_output_dir_raw)
	elif _output_dir_raw.is_absolute_path():
		_output_dir_abs = _output_dir_raw
	else:
		var godot_abs: String = ProjectSettings.globalize_path("res://").rstrip("/")
		_output_dir_abs = godot_abs.get_base_dir().path_join(_output_dir_raw)

	_commit_hash = _resolve_git_commit(opts)
	_asset_manifest_hash = _resolve_asset_manifest_hash(opts)
	_build_hash = _resolve_build_hash(opts, _commit_hash, str(_renderer_probe.get("engine_version", "")), str(cfg.get("_source_path", "")))


func _build_capture_queue(
	cfg: Dictionary,
	filter_ids: Array[String],
	condition_filter_ids: Array[String] = []
) -> Dictionary:
	var raw_cams: Variant = cfg.get("cameras", [])
	if not (raw_cams is Array) or (raw_cams as Array).is_empty():
		return {"ok": false, "error": "tour_config_missing_cameras"}

	var filter_set: Dictionary = {}
	for fid: String in filter_ids:
		var clean: String = fid.strip_edges()
		if not clean.is_empty():
			filter_set[clean.to_lower()] = true

	var cond_filter_set: Dictionary = {}
	for cfid: String in condition_filter_ids:
		var cclean: String = cfid.strip_edges()
		if not cclean.is_empty():
			cond_filter_set[cclean.to_lower()] = true

	var raw_conditions: Variant = cfg.get("conditions", [])
	var active_conditions: Array[Dictionary] = []
	var cond_ids: Array[String] = []
	if raw_conditions is Array and not (raw_conditions as Array).is_empty():
		for cv: Variant in (raw_conditions as Array):
			if not (cv is Dictionary):
				continue
			var cd: Dictionary = cv as Dictionary
			var cond_id: String = str(cd.get("id", "")).strip_edges()
			if cond_id.is_empty():
				continue
			if not cond_filter_set.is_empty() and not cond_filter_set.has(cond_id.to_lower()):
				continue
			active_conditions.append(cd)
			cond_ids.append(cond_id)
		if active_conditions.is_empty():
			return {"ok": false, "error": "no_matching_conditions"}

	var tour_ids: Array[String] = []
	var queue: Array[Dictionary] = []

	for cam_v: Variant in (raw_cams as Array):
		if not (cam_v is Dictionary):
			continue
		var cam: Dictionary = cam_v as Dictionary
		var cid: String = str(cam.get("id", "")).strip_edges()
		if cid.is_empty():
			continue
		if not filter_set.is_empty() and not filter_set.has(cid.to_lower()):
			continue

		tour_ids.append(cid)
		if not active_conditions.is_empty():
			for cond: Dictionary in active_conditions:
				var cond_id: String = str(cond.get("id", "")).strip_edges()
				var entry: Dictionary = cam.duplicate(true)
				entry["id"] = "%s__%s" % [cid, cond_id]
				entry["tour_camera_id"] = cid
				entry["base_camera_id"] = cid
				entry["condition_id"] = cond_id
				entry["mode"] = "all_conditions_matrix"
				entry["waypoint_index"] = -1
				entry["waypoint_count"] = 0
				entry["time_of_day_hours"] = float(cond.get("time_of_day_hours", _default_time_hours))
				entry["weather_id"] = str(cond.get("weather_id", _default_weather_id)).strip_edges().to_lower()
				entry["lighting_preset"] = str(cond.get("lighting_preset", _default_lighting_preset))
				entry["independent_pass_required"] = bool(cond.get("independentPassRequired", cond.get("independent_pass_required", false)))
				if not entry.has("stream_focus_pos") and entry.has("pos"):
					entry["stream_focus_pos"] = entry["pos"]
				queue.append(entry)
			continue

		var waypoints_v: Variant = cam.get("waypoints", [])
		if waypoints_v is Array and not (waypoints_v as Array).is_empty():
			var wps: Array = waypoints_v as Array
			var wp_count: int = wps.size()
			for idx: int in range(wp_count):
				if not (wps[idx] is Dictionary):
					continue
				var wp: Dictionary = (wps[idx] as Dictionary).duplicate(true)
				var wp_id: String = str(wp.get("id", "%s_%02d" % [cid, idx + 1])).strip_edges()
				wp["id"] = wp_id
				wp["tour_camera_id"] = cid
				wp["base_camera_id"] = cid
				wp["mode"] = str(cam.get("mode", "walkthrough_sequence"))
				wp["benchmark_locked"] = bool(cam.get("benchmark_locked", false))
				wp["waypoint_index"] = idx
				wp["waypoint_count"] = wp_count
				if not wp.has("fov_deg"):
					wp["fov_deg"] = float(cam.get("fov_deg", 72.0))
				if not wp.has("far_m"):
					wp["far_m"] = float(cam.get("far_m", 4500.0))
				if not wp.has("stream_focus_pos") and wp.has("pos"):
					wp["stream_focus_pos"] = wp["pos"]
				queue.append(wp)
		else:
			var entry: Dictionary = cam.duplicate(true)
			entry["id"] = cid
			entry["tour_camera_id"] = cid
			entry["base_camera_id"] = cid
			entry["mode"] = str(cam.get("mode", "static"))
			entry["waypoint_index"] = -1
			entry["waypoint_count"] = 0
			if not entry.has("stream_focus_pos") and entry.has("pos"):
				entry["stream_focus_pos"] = entry["pos"]
			queue.append(entry)

	if queue.is_empty():
		return {"ok": false, "error": "no_matching_cameras"}
	return {"ok": true, "tour_camera_ids": tour_ids, "tour_condition_ids": cond_ids, "queue": queue}


func _record_camera_index_entry(tour_cam_id: String, per_shot: Dictionary) -> void:
	var cond_id: String = str(per_shot.get("condition_id", "")).strip_edges()
	if not cond_id.is_empty():
		var cgroup: Dictionary = _cameras_by_id.get(tour_cam_id, {
			"camera_id": tour_cam_id,
			"mode": "all_conditions_matrix",
			"conditions": {},
		}) as Dictionary
		var cond_map: Dictionary = cgroup.get("conditions", {}) as Dictionary
		cond_map[cond_id] = per_shot.duplicate(true)
		cgroup["conditions"] = cond_map
		cgroup["conditions_completed"] = cond_map.size()
		if cond_map.size() == 1:
			cgroup["image_path"] = str(per_shot.get("image_path", ""))
			cgroup["image_sha256"] = str(per_shot.get("image_sha256", ""))
		_cameras_by_id[tour_cam_id] = cgroup
		return

	var wp_count: int = int(per_shot.get("waypoint_count", 0))
	if wp_count <= 0:
		_cameras_by_id[tour_cam_id] = per_shot.duplicate(true)
		return

	var group: Dictionary = _cameras_by_id.get(tour_cam_id, {
		"camera_id": tour_cam_id,
		"mode": str(per_shot.get("mode", "walkthrough_sequence")),
		"waypoint_count": wp_count,
		"waypoints": [],
	}) as Dictionary
	var wp_list: Array = group.get("waypoints", []) as Array
	wp_list.append(per_shot.duplicate(true))
	group["waypoints"] = wp_list
	group["waypoints_completed"] = wp_list.size()
	if wp_list.size() == 1:
		group["image_path"] = str(per_shot.get("image_path", ""))
		group["image_sha256"] = str(per_shot.get("image_sha256", ""))
	_cameras_by_id[tour_cam_id] = group


func _write_aggregate_tour_receipt() -> void:
	var mk_err: Error = DirAccess.make_dir_recursive_absolute(_output_dir_abs)
	if mk_err != OK and mk_err != ERR_ALREADY_EXISTS:
		return
	_tour_receipt_path = _output_dir_abs.path_join("tour_receipt.json")
	var receipt: Dictionary = build_receipt()
	var f: FileAccess = FileAccess.open(_tour_receipt_path, FileAccess.WRITE)
	if f != null:
		f.store_string(JSON.stringify(receipt, "  ") + "\n")
		f.close()


func _build_poll_reply(done: bool) -> Dictionary:
	var cur_cam_id: String = ""
	if _current_index >= 0 and _current_index < _queue.size():
		cur_cam_id = str(_queue[_current_index].get("id", ""))
	var probe: Dictionary = _renderer_probe if not _renderer_probe.is_empty() else probe_native_renderer(_mock_hook)
	var ok_flag: bool = (_status == "running" or _status == "completed")
	if _status == "native_renderer_unavailable":
		ok_flag = false
	var reply: Dictionary = {
		"ok": ok_flag,
		"done": done,
		"status": _status,
		"state": get_state_name(),
		"proof_backend": str(probe.get("proof_backend", "dummy_headless")),
		"native_godot_forward_plus": bool(probe.get("native_godot_forward_plus", false)) and (not _using_mock_hook),
		"camera_id": cur_cam_id,
		"index": _current_index,
		"total": _queue.size(),
		"captures_completed": _captured_receipts.size(),
		"restored": _restored,
		"error": _last_error,
	}
	if done:
		reply["receipt"] = build_receipt()
	return reply


func _transition_state(next_state: int) -> void:
	_state = next_state
	var name_str: String = str(STATE_NAMES.get(next_state, "Unknown"))
	_state_history.append(name_str)


func _reset_session_fields() -> void:
	_state = CaptureState.IDLE
	_state_history = ["Idle"]
	_active = false
	_completed = false
	_cancelled = false
	_restored = false
	_status = "idle"
	_last_error = ""
	_world_ref = null
	_world_instance_id = 0
	_free_capture_camera()
	_disconnect_post_draw()
	_tree_exiting_connected = false
	_tour_camera_ids.clear()
	_tour_condition_ids.clear()
	_queue.clear()
	_current_index = 0
	_stream_wait_frames = 0
	_stream_stable_streak = 0
	_stream_timed_out = false
	_last_readiness.clear()
	_history_frames = 0
	_post_draw_wait_frames = 0
	_frame_times_ms.clear()
	_gpu_frame_times_ms.clear()
	_disable_gpu_render_time_measurement()
	_post_draw_ready = false
	_captured_frame_bundle.clear()
	_captured_receipts.clear()
	_specialty_queue.clear()
	_specialty_index = 0
	_capturing_specialty = false
	_specialty_receipts.clear()
	_moving_queue.clear()
	_moving_index = 0
	_moving_frame_index = 0
	_moving_target_frames = 36
	_moving_settled = false
	_moving_settle_frames = 0
	_moving_waiting_post_draw = false
	_moving_post_draw_wait_frames = 0
	_moving_frame_ready = false
	_moving_captured_frame.clear()
	_moving_prev_luma = -1.0
	_moving_prev_prev_luma = -1.0
	_moving_prev_grid_luma = PackedFloat32Array()
	_moving_prev_tiles = -1
	_moving_flicker_count = 0
	_moving_lod_pop_count = 0
	_moving_ghosting_sum = 0.0
	_moving_ghosting_samples = 0
	_moving_seam_px_samples.clear()
	_moving_seam_cont_samples.clear()
	_moving_frame_times_ms.clear()
	_moving_gpu_times_ms.clear()
	_moving_camera_receipts.clear()
	_cameras_by_id.clear()
	_saved_state.clear()
	_saved_state_captured = false
	_tour_receipt_path = ""
	_tour_profile = ""
	_scaling_mode = ""
	_commit_hash = ""
	_build_hash = ""
	_asset_manifest_hash = ""


func _resolve_world() -> Node:
	if _world_ref == null:
		return null
	var obj: Variant = _world_ref.get_ref()
	if obj is Node and is_instance_valid(obj):
		return obj as Node
	return null


func _find_world_camera(world: Node) -> Camera3D:
	var vp: Viewport = world.get_viewport()
	if vp != null:
		var cur_cam: Camera3D = vp.get_camera_3d()
		if cur_cam != null and is_instance_valid(cur_cam) and cur_cam != _capture_camera:
			return cur_cam
	var p_node: Node = world.get_node_or_null("Player")
	if p_node != null and is_instance_valid(p_node):
		var pc_v: Variant = p_node.get("camera")
		if pc_v is Camera3D and is_instance_valid(pc_v):
			return pc_v as Camera3D
	var stack: Array[Node] = [world]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Camera3D and cur != _capture_camera:
			return cur as Camera3D
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


func _get_node_prop(obj: Object, prop_name: String) -> Node:
	if obj == null or not is_instance_valid(obj):
		return null
	var v: Variant = obj.get(prop_name)
	if v is Node and is_instance_valid(v):
		return v as Node
	return null


func _build_default_mock_image(cam_id: String, idx: int) -> Image:
	var img: Image = Image.create(32, 18, false, Image.FORMAT_RGBA8)
	var h: int = absi(cam_id.hash()) + idx * 37
	var r: float = float((h >> 0) & 0xFF) / 255.0
	var g: float = float((h >> 8) & 0xFF) / 255.0
	var b: float = float((h >> 16) & 0xFF) / 255.0
	img.fill(Color(r, g, b, 1.0))
	img.set_pixel(idx % 32, (idx / 32) % 18, Color(1.0, 0.9, 0.4, 1.0))
	return img


func _compute_frame_time_stats(samples: Array[float]) -> Dictionary:
	if samples.is_empty():
		return {"median": 0.0, "p95": 0.0, "mean": 0.0, "min": 0.0, "max": 0.0, "sample_count": 0}
	var sorted: Array[float] = samples.duplicate()
	sorted.sort()
	var n: int = sorted.size()
	var sum_v: float = 0.0
	for v: float in sorted:
		sum_v += v
	var median_v: float = sorted[n / 2] if (n % 2 == 1) else 0.5 * (sorted[n / 2 - 1] + sorted[n / 2])
	var p95_idx: int = clampi(int(ceil(0.95 * float(n))) - 1, 0, n - 1)
	return {
		"median": snappedf(median_v, 0.001),
		"p95": snappedf(sorted[p95_idx], 0.001),
		"mean": snappedf(sum_v / float(n), 0.001),
		"min": snappedf(sorted[0], 0.001),
		"max": snappedf(sorted[n - 1], 0.001),
		"sample_count": n,
	}


func _aggregate_tour_frame_times() -> Dictionary:
	var medians: Array[float] = []
	var p95s: Array[float] = []
	for cap: Dictionary in _captured_receipts:
		var ft: Dictionary = cap.get("frame_time_ms", {}) as Dictionary
		if int(ft.get("sample_count", 0)) > 0:
			medians.append(float(ft.get("median", 0.0)))
			p95s.append(float(ft.get("p95", 0.0)))
	if medians.is_empty():
		return {"median_of_medians_ms": 0.0, "worst_p95_ms": 0.0, "cameras_sampled": 0}
	medians.sort()
	p95s.sort()
	var m_n: int = medians.size()
	var med_val: float = medians[m_n / 2] if (m_n % 2 == 1) else 0.5 * (medians[m_n / 2 - 1] + medians[m_n / 2])
	return {
		"median_of_medians_ms": snappedf(med_val, 0.001),
		"worst_p95_ms": snappedf(p95s[p95s.size() - 1], 0.001),
		"cameras_sampled": m_n,
	}


static func _sha256_bytes(data: PackedByteArray) -> String:
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(data)
	return ctx.finish().hex_encode()


static func _sha256_str(text: String) -> String:
	return _sha256_bytes(text.to_utf8_buffer())


static func _to_vec3(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var a: Array = raw as Array
		if a.size() >= 3:
			return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3.ZERO


static func _vec3_to_array(v: Vector3) -> Array[float]:
	return [snappedf(v.x, 0.0001), snappedf(v.y, 0.0001), snappedf(v.z, 0.0001)]


static func _extract_string_array(raw: Variant) -> Array[String]:
	var out: Array[String] = []
	if raw is Array:
		for item: Variant in (raw as Array):
			var s: String = str(item).strip_edges()
			if not s.is_empty():
				out.append(s)
	elif raw is PackedStringArray:
		for s: String in (raw as PackedStringArray):
			var c: String = s.strip_edges()
			if not c.is_empty():
				out.append(c)
	return out


static func _normalize_tier(raw: String) -> String:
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


static func _weather_id_to_index(weather_id: String) -> int:
	match weather_id.strip_edges().to_lower():
		"overcast":
			return 1
		"rain":
			return 2
		"ash_storm":
			return 3
		_:
			return 0


static func _weather_index_to_id(idx: int) -> String:
	match idx:
		1:
			return "overcast"
		2:
			return "rain"
		3:
			return "ash_storm"
		_:
			return "clear"


static func _sanitize_filename(raw: String) -> String:
	var out: String = ""
	for i: int in range(raw.length()):
		var ch: String = raw.substr(i, 1)
		var code: int = ch.unicode_at(0)
		var ok_char: bool = (
			(code >= 48 and code <= 57)
			or (code >= 65 and code <= 90)
			or (code >= 97 and code <= 122)
			or ch == "_"
			or ch == "-"
		)
		out += ch if ok_char else "_"
	return out if not out.is_empty() else "capture"


static func _get_node3d_xform(n: Node3D) -> Transform3D:
	if n == null or not is_instance_valid(n):
		return Transform3D.IDENTITY
	return n.global_transform if n.is_inside_tree() else n.transform


static func _set_node3d_xform(n: Node3D, xform: Transform3D) -> void:
	if n == null or not is_instance_valid(n):
		return
	if n.is_inside_tree():
		n.global_transform = xform
	else:
		n.transform = xform


static func _to_json_safe(v: Variant) -> Variant:
	if v == null or v is bool or v is int or v is float or v is String:
		return v
	if v is Vector3:
		var v3: Vector3 = v as Vector3
		return [snappedf(v3.x, 0.0001), snappedf(v3.y, 0.0001), snappedf(v3.z, 0.0001)]
	if v is Vector2:
		var v2: Vector2 = v as Vector2
		return [snappedf(v2.x, 0.0001), snappedf(v2.y, 0.0001)]
	if v is Vector2i:
		var v2i: Vector2i = v as Vector2i
		return [v2i.x, v2i.y]
	if v is Color:
		var c: Color = v as Color
		return [snappedf(c.r, 0.0001), snappedf(c.g, 0.0001), snappedf(c.b, 0.0001), snappedf(c.a, 0.0001)]
	if v is Dictionary:
		var out_d: Dictionary = {}
		for k_v: Variant in (v as Dictionary).keys():
			out_d[str(k_v)] = _to_json_safe((v as Dictionary)[k_v])
		return out_d
	if v is Array:
		var out_a: Array = []
		for item: Variant in (v as Array):
			out_a.append(_to_json_safe(item))
		return out_a
	if v is PackedStringArray:
		var out_s: Array[String] = []
		for s: String in (v as PackedStringArray):
			out_s.append(s)
		return out_s
	return str(v)


# ============================================================================
# M1-01 Delivery Telemetry & Provenance Helpers
# ============================================================================

func _enable_gpu_render_time_measurement(world: Node) -> void:
	_disable_gpu_render_time_measurement()
	if _using_mock_hook:
		return
	if not is_trusted_native_gpu_probe(_renderer_probe, false):
		return
	var vp: Viewport = world.get_viewport()
	if vp == null or not is_instance_valid(vp):
		return
	if RenderingServer.has_method("viewport_set_measure_render_time"):
		var rid: RID = vp.get_viewport_rid()
		if rid.is_valid():
			RenderingServer.call("viewport_set_measure_render_time", rid, true)
			_measured_viewport_rid = rid
			_gpu_timing_measured_by_us = true


func _disable_gpu_render_time_measurement() -> void:
	if _gpu_timing_measured_by_us and _measured_viewport_rid.is_valid():
		if RenderingServer.has_method("viewport_set_measure_render_time"):
			RenderingServer.call("viewport_set_measure_render_time", _measured_viewport_rid, false)
	_gpu_timing_measured_by_us = false
	_measured_viewport_rid = RID()


func _sample_gpu_frame_time_ms(world: Node) -> float:
	if _using_mock_hook:
		if _mock_hook.has("sample_gpu_frame_time_ms") and _mock_hook["sample_gpu_frame_time_ms"] is Callable:
			return maxf(0.0, float((_mock_hook["sample_gpu_frame_time_ms"] as Callable).call(_current_index, _history_frames)))
		return 0.0
	if not is_trusted_native_gpu_probe(_renderer_probe, false):
		return 0.0
	var vp: Viewport = world.get_viewport()
	if vp == null or not is_instance_valid(vp):
		return 0.0
	if RenderingServer.has_method("viewport_get_measured_render_time_gpu"):
		var rid: RID = vp.get_viewport_rid()
		if rid.is_valid():
			var ms: float = float(RenderingServer.call("viewport_get_measured_render_time_gpu", rid))
			if is_finite(ms) and ms > 0.0:
				return snappedf(ms, 0.001)
	return 0.0


func _capture_vram_mb() -> float:
	if _using_mock_hook:
		return maxf(0.0, float(_mock_hook.get("vram_mb", 0.0)))
	if not is_trusted_native_gpu_probe(_renderer_probe, false):
		return 0.0
	var bytes: float = float(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED))
	if not is_finite(bytes) or bytes <= 0.0:
		return 0.0
	return snappedf(bytes / (1024.0 * 1024.0), 0.01)


func _capture_viewport_and_scaling_telemetry(world: Node, img: Image) -> Dictionary:
	var vp_w: int = img.get_width() if img != null else 0
	var vp_h: int = img.get_height() if img != null else 0
	var scale_val: float = 1.0
	var vp_mode_name: String = "bilinear"
	var vp: Viewport = world.get_viewport()
	if vp != null and is_instance_valid(vp):
		scale_val = vp.scaling_3d_scale
		var m_int: int = int(vp.scaling_3d_mode)
		vp_mode_name = "fsr2" if m_int == int(Viewport.SCALING_3D_MODE_FSR2) else ("fsr" if m_int == int(Viewport.SCALING_3D_MODE_FSR) else "bilinear")
		if not _using_mock_hook:
			if vp is Window:
				var wsz: Vector2i = (vp as Window).size
				if wsz.x > 0 and wsz.y > 0:
					vp_w = wsz.x
					vp_h = wsz.y
			elif vp is SubViewport:
				var ssz: Vector2i = (vp as SubViewport).size
				if ssz.x > 0 and ssz.y > 0:
					vp_w = ssz.x
					vp_h = ssz.y

	var int_w: int = int(round(float(vp_w) * scale_val))
	var int_h: int = int(round(float(vp_h) * scale_val))
	var details: Dictionary = {
		"tour_profile": _tour_profile,
		"bypass_hidpi_scaling": _tour_profile == "native_1080p",
		"viewport_scaling_3d_mode": vp_mode_name,
		"scaling_3d_scale": snappedf(scale_val, 0.0001),
		"hidpi_cap_active": scale_val < 0.9995,
	}
	if _options.has("scaling_summary") and _options["scaling_summary"] is Dictionary:
		details["desktop_main_scaling_summary"] = _to_json_safe(_options["scaling_summary"])

	return {
		"viewport": [vp_w, vp_h],
		"internal_resolution": [int_w, int_h],
		"scaling_mode": _scaling_mode if not _scaling_mode.is_empty() else "v07_native_bypass",
		"scaling_details": details,
	}


func _capture_resident_tiles_telemetry(world: Node) -> Dictionary:
	var terrain_loaded: int = int(_last_readiness.get("loaded_tiles", 0))
	var terrain_refined: int = int(_last_readiness.get("refined_tiles", 0))
	var sp_resident: int = 0
	var sp_pending: bool = false
	var sp_node: Node = world.find_child("SeedSurfacePatchStreamer", true, false)
	if sp_node != null and is_instance_valid(sp_node) and sp_node.has_method("get_stats"):
		var st_v: Variant = sp_node.call("get_stats")
		if st_v is Dictionary:
			var st: Dictionary = st_v as Dictionary
			sp_resident = int(st.get("resident", 0))
			sp_pending = bool(st.get("pending", false))
	return {
		"total": terrain_loaded + sp_resident,
		"terrain_loaded_tiles": terrain_loaded,
		"terrain_refined_tiles": terrain_refined,
		"surface_patch_resident": sp_resident,
		"surface_patch_pending": sp_pending,
	}


func _capture_geometry_telemetry(world: Node, scene_rev_digest: String) -> Dictionary:
	var draw_calls: int = int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
	var primitives: int = int(Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME))
	var sp_tris: int = 0
	var sp_node: Node = world.find_child("SeedSurfacePatchStreamer", true, false)
	if sp_node != null and is_instance_valid(sp_node) and sp_node.has_method("get_stats"):
		var st_v: Variant = sp_node.call("get_stats")
		if st_v is Dictionary:
			sp_tris = int((st_v as Dictionary).get("mesh_triangles", 0))
	return {
		"draw_calls": draw_calls,
		"primitives": primitives,
		"surface_patch_triangles": sp_tris,
		"scene_revision_digest": scene_rev_digest,
	}


func _capture_active_lights_telemetry(world: Node) -> Dictionary:
	var dir_count: int = 0
	var sun: Node = world.get_node_or_null("SunLight")
	if sun is DirectionalLight3D and is_instance_valid(sun) and (sun as DirectionalLight3D).visible and (sun as DirectionalLight3D).light_energy > 0.001:
		dir_count = 1
	var fixture_active: int = 0
	var fixture_total: int = 0
	if world.has_method("get_fixture_lighting_status"):
		var fs_v: Variant = world.call("get_fixture_lighting_status")
		if fs_v is Dictionary:
			var fs_d: Dictionary = fs_v as Dictionary
			fixture_active = int(fs_d.get("active_omni_lights", fs_d.get("active_lights", fs_d.get("active", 0))))
			fixture_total = int(fs_d.get("registered_sockets", fs_d.get("registered_lights", fs_d.get("total", fixture_active))))
	return {
		"directional": dir_count,
		"fixture_active": fixture_active,
		"fixture_total": fixture_total,
		"total": dir_count + fixture_active,
	}


func _capture_material_layout_version(world: Node) -> String:
	if world.has_method("get_material_layout_version"):
		var mv: String = str(world.call("get_material_layout_version")).strip_edges()
		if not mv.is_empty():
			return mv
	var sp_node: Node = world.find_child("SeedSurfacePatchStreamer", true, false)
	if sp_node != null and is_instance_valid(sp_node) and sp_node.has_method("get_material_layout_version"):
		var sv: String = str(sp_node.call("get_material_layout_version")).strip_edges()
		if not sv.is_empty():
			return sv
	return MATERIAL_LAYOUT_VERSION_DEFAULT


static func _resolve_git_commit(opts: Dictionary) -> String:
	var explicit: String = str(opts.get("commit", "")).strip_edges()
	if not explicit.is_empty():
		return explicit
	var env_sha: String = OS.get_environment("SEED_BUILD_COMMIT").strip_edges()
	if not env_sha.is_empty():
		return env_sha

	var repo_root: String = ProjectSettings.globalize_path("res://").rstrip("/").get_base_dir()
	var git_entry: String = repo_root.path_join(".git")
	var git_dir: String = git_entry
	if FileAccess.file_exists(git_entry):
		var ptr: String = FileAccess.get_file_as_string(git_entry).strip_edges()
		if ptr.begins_with("gitdir:"):
			var raw_dir: String = ptr.substr("gitdir:".length()).strip_edges()
			git_dir = raw_dir if raw_dir.is_absolute_path() else repo_root.path_join(raw_dir)
	var head_path: String = git_dir.path_join("HEAD")
	if not FileAccess.file_exists(head_path):
		return "unknown"
	var head_txt: String = FileAccess.get_file_as_string(head_path).strip_edges()
	if head_txt.begins_with("ref:"):
		var ref_rel: String = head_txt.substr("ref:".length()).strip_edges()
		var ref_path: String = git_dir.path_join(ref_rel)
		if FileAccess.file_exists(ref_path):
			return FileAccess.get_file_as_string(ref_path).strip_edges()
		var common_file: String = git_dir.path_join("commondir")
		if FileAccess.file_exists(common_file):
			var common_rel: String = FileAccess.get_file_as_string(common_file).strip_edges()
			var common_dir: String = common_rel if common_rel.is_absolute_path() else git_dir.path_join(common_rel)
			var common_ref: String = common_dir.path_join(ref_rel)
			if FileAccess.file_exists(common_ref):
				return FileAccess.get_file_as_string(common_ref).strip_edges()
			var packed_refs: String = common_dir.path_join("packed-refs")
			if FileAccess.file_exists(packed_refs):
				for line: String in FileAccess.get_file_as_string(packed_refs).split("\n", false):
					if line.ends_with(" " + ref_rel):
						return line.split(" ", false)[0].strip_edges()
	elif head_txt.length() >= 7:
		return head_txt
	return "unknown"


static func _resolve_asset_manifest_hash(opts: Dictionary) -> String:
	var explicit: String = str(opts.get("asset_manifest_hash", "")).strip_edges()
	if not explicit.is_empty():
		return explicit
	for candidate: String in [
		"res://assets/catalog/catalog_manifest.json",
		"res://data/world_asset_pool_v1.json",
		DELIVERY_TOUR_CONFIG_PATH,
	]:
		if FileAccess.file_exists(candidate):
			var bytes: PackedByteArray = FileAccess.get_file_as_bytes(candidate)
			if not bytes.is_empty():
				return _sha256_bytes(bytes)
	return "unbaked_manifest"


func _resolve_build_hash(opts: Dictionary, commit_str: String, engine_ver: String, cfg_path: String) -> String:
	var explicit: String = str(opts.get("build_hash", "")).strip_edges()
	if not explicit.is_empty():
		return explicit
	var env_hash: String = OS.get_environment("SEED_BUILD_HASH").strip_edges()
	if not env_hash.is_empty():
		return env_hash
	return _sha256_str(JSON.stringify({
		"commit": commit_str,
		"engine_version": engine_ver,
		"tour_id": _tour_id,
		"tour_profile": _tour_profile,
		"config_path": cfg_path,
		"quality_tier": _quality_tier,
		"world_seed": _world_seed,
	}))


# ============================================================================
# M4-03 Per-Shot Image Metrics, Specialty Queue & Moving-Camera Telemetry
# ============================================================================

static func _derive_sun_elevation_deg(lighting: Dictionary, time_hours: float) -> float:
	if lighting.has("sun_elevation_deg"):
		var raw_el: float = float(lighting["sun_elevation_deg"])
		if is_finite(raw_el):
			return snappedf(raw_el, 0.01)
	var sdir_v: Variant = lighting.get("sun_dir", null)
	if sdir_v is Array and (sdir_v as Array).size() >= 3:
		var sa: Array = sdir_v as Array
		var sv := Vector3(float(sa[0]), float(sa[1]), float(sa[2]))
		if sv.length_squared() > 1e-6:
			var sn: Vector3 = sv.normalized()
			if absf(sn.y) > 0.001 or absf(sn.x) > 0.001:
				return snappedf(rad_to_deg(asin(clampf(sn.y, -1.0, 1.0))), 0.01)
	var h: float = fposmod(time_hours, 24.0)
	var arc: float = sin(((h - 6.0) / 12.0) * PI)
	return snappedf(clampf(arc * 62.0, -35.0, 68.0), 0.01)


static func _compute_image_visual_metrics(img: Image, readiness: Dictionary, timed_out: bool) -> Dictionary:
	if img == null or img.is_empty():
		return {
			"source": "viewport_image_pixel_analysis",
			"sample_pixels": 0,
			"image_width": 0,
			"image_height": 0,
			"brightness": 0.0,
			"mean_luma": 0.0,
			"luma_p05": 0.0,
			"luma_p50": 0.0,
			"luma_p95": 0.0,
			"contrast": 0.0,
			"luma_stddev": 0.0,
			"contrast_ratio": 1.0,
			"blown_out_ratio": 0.0,
			"crushed_black_ratio": 1.0,
			"contact_shadow_score": 0.0,
			"readability_score": 0.0,
			"material_separation_score": 0.0,
			"completeness_score": 0.0,
			"void_pixel_ratio": 1.0,
		}

	var w: int = img.get_width()
	var h: int = img.get_height()
	var step_x: int = maxi(1, int(ceil(float(w) / 128.0)))
	var step_y: int = maxi(1, int(ceil(float(h) / 72.0)))
	var cols: int = maxi(1, (w + step_x - 1) / step_x)
	var rows: int = maxi(1, (h + step_y - 1) / step_y)
	var total: int = cols * rows

	var lumas: PackedFloat32Array = PackedFloat32Array()
	lumas.resize(total)
	var sum_l: float = 0.0
	var blown_cnt: int = 0
	var crushed_cnt: int = 0
	var void_cnt: int = 0
	var lower_cnt: int = 0
	var ground_shadow_dips: int = 0
	var dark_mid_cnt: int = 0
	var buckets: Dictionary = {}

	var idx: int = 0
	for ry: int in range(rows):
		var py: int = mini(h - 1, ry * step_y)
		var is_lower: bool = (py >= int(h * 0.25))
		for rx: int in range(cols):
			var px: int = mini(w - 1, rx * step_x)
			var c: Color = img.get_pixel(px, py)
			var luma: float = clampf(0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, 0.0, 1.0)
			lumas[idx] = luma
			sum_l += luma
			if luma >= 0.985 or (c.r >= 0.99 and c.g >= 0.99 and c.b >= 0.99):
				blown_cnt += 1
			if luma <= 0.015:
				crushed_cnt += 1
			if is_lower:
				lower_cnt += 1
				if c.a < 0.05 or (c.r <= 0.0005 and c.g <= 0.0005 and c.b <= 0.0005):
					void_cnt += 1
				if luma >= 0.04 and luma <= 0.38:
					dark_mid_cnt += 1
			var l_bin: int = clampi(int(luma * 5.0), 0, 4)
			var sat: float = c.s
			var h_bin: int = 0 if sat < 0.08 else (1 + clampi(int(c.h * 6.0), 0, 5))
			buckets[l_bin * 8 + h_bin] = true
			idx += 1

	var mean_l: float = sum_l / float(maxi(1, total))
	var var_sum: float = 0.0
	var edge_pairs: int = 0
	var edge_hits: int = 0
	for ry: int in range(rows):
		var row_off: int = ry * cols
		var is_lower_row: bool = (ry >= rows / 4)
		for rx: int in range(cols):
			var lv: float = lumas[row_off + rx]
			var diff_m: float = lv - mean_l
			var_sum += diff_m * diff_m
			if rx + 1 < cols:
				var dr: float = absf(lv - lumas[row_off + rx + 1])
				edge_pairs += 1
				if dr >= 0.025:
					edge_hits += 1
			if ry + 1 < rows:
				var dd: float = absf(lv - lumas[row_off + cols + rx])
				edge_pairs += 1
				if dd >= 0.025:
					edge_hits += 1
			if is_lower_row and rx > 0 and rx + 1 < cols and ry > 0 and ry + 1 < rows:
				var nb_mean: float = 0.25 * (
					lumas[row_off + rx - 1]
					+ lumas[row_off + rx + 1]
					+ lumas[row_off - cols + rx]
					+ lumas[row_off + cols + rx]
				)
				if nb_mean - lv >= 0.03:
					ground_shadow_dips += 1

	var stddev_l: float = sqrt(var_sum / float(maxi(1, total)))
	var sorted_l: Array[float] = []
	sorted_l.resize(total)
	for i: int in range(total):
		sorted_l[i] = lumas[i]
	sorted_l.sort()
	var p05: float = sorted_l[clampi(int(float(total) * 0.05), 0, total - 1)]
	var p50: float = sorted_l[clampi(int(float(total) * 0.50), 0, total - 1)]
	var p95: float = sorted_l[clampi(int(float(total) * 0.95), 0, total - 1)]
	var contrast_ratio: float = (p95 + 0.05) / (p05 + 0.05)
	var blown_ratio: float = float(blown_cnt) / float(maxi(1, total))
	var crushed_ratio: float = float(crushed_cnt) / float(maxi(1, total))
	var void_ratio: float = float(void_cnt) / float(maxi(1, lower_cnt))

	var edge_density: float = float(edge_hits) / float(maxi(1, edge_pairs))
	var dip_density: float = float(ground_shadow_dips) / float(maxi(1, lower_cnt))
	var dark_mid_ratio: float = float(dark_mid_cnt) / float(maxi(1, lower_cnt))
	var contact_shadow_score: float = clampf(
		minf(1.0, dip_density * 6.5) * 0.65 + minf(1.0, dark_mid_ratio * 2.5) * 0.35,
		0.0,
		1.0
	)
	var readability_score: float = clampf(
		minf(1.0, edge_density * 3.8) * 0.65
		+ minf(1.0, stddev_l / 0.14) * 0.35
		- blown_ratio * 0.5
		- crushed_ratio * 0.5,
		0.0,
		1.0
	)
	var material_sep_score: float = clampf(float(buckets.size()) / 14.0, 0.0, 1.0)
	var has_pending: bool = bool(readiness.get("has_pending_work", false))
	var ready_mul: float = 0.0 if timed_out else (0.85 if has_pending else 1.0)
	var completeness_score: float = clampf((1.0 - void_ratio) * ready_mul, 0.0, 1.0)

	return {
		"source": "viewport_image_pixel_analysis",
		"sample_pixels": total,
		"image_width": w,
		"image_height": h,
		"brightness": snappedf(mean_l, 0.0001),
		"mean_luma": snappedf(mean_l, 0.0001),
		"luma_p05": snappedf(p05, 0.0001),
		"luma_p50": snappedf(p50, 0.0001),
		"luma_p95": snappedf(p95, 0.0001),
		"contrast": snappedf(stddev_l, 0.0001),
		"luma_stddev": snappedf(stddev_l, 0.0001),
		"contrast_ratio": snappedf(contrast_ratio, 0.001),
		"blown_out_ratio": snappedf(blown_ratio, 0.0001),
		"crushed_black_ratio": snappedf(crushed_ratio, 0.0001),
		"contact_shadow_score": snappedf(contact_shadow_score, 0.0001),
		"readability_score": snappedf(readability_score, 0.0001),
		"material_separation_score": snappedf(material_sep_score, 0.0001),
		"completeness_score": snappedf(completeness_score, 0.0001),
		"void_pixel_ratio": snappedf(void_ratio, 0.0001),
	}


func _build_specialty_queue(cfg: Dictionary) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var raw_spec: Variant = cfg.get("specialty_cameras", [])
	if not (raw_spec is Array):
		return out
	for item_v: Variant in (raw_spec as Array):
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = (item_v as Dictionary).duplicate(true)
		var sid: String = str(item.get("id", "")).strip_edges()
		if sid.is_empty():
			continue
		item["id"] = sid
		item["tour_camera_id"] = sid
		item["base_camera_id"] = sid
		item["shot_kind"] = "specialty"
		item["condition_id"] = ""
		item["mode"] = str(item.get("mode", "static"))
		item["waypoint_index"] = -1
		item["waypoint_count"] = 0
		item["independent_pass_required"] = false
		if not item.has("time_of_day_hours"):
			item["time_of_day_hours"] = 11.25
		if not item.has("weather_id"):
			item["weather_id"] = "clear"
		if not item.has("lighting_preset"):
			item["lighting_preset"] = "day_clear"
		if not item.has("stream_focus_pos") and item.has("pos"):
			item["stream_focus_pos"] = item["pos"]
		out.append(item)
	return out


func _build_moving_camera_queue(cfg: Dictionary) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var raw_mv: Variant = cfg.get("moving_camera_sequences", [])
	if not (raw_mv is Array):
		return out
	for item_v: Variant in (raw_mv as Array):
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = (item_v as Dictionary).duplicate(true)
		var wps: Variant = item.get("waypoints", [])
		if not (wps is Array) or (wps as Array).size() < 2:
			continue
		if not item.has("sequence_id"):
			item["sequence_id"] = str(item.get("id", "moving_seq_%02d" % (out.size() + 1)))
		out.append(item)
	return out


func _init_moving_sequence_state() -> void:
	_moving_frame_index = 0
	_moving_settled = false
	_moving_settle_frames = 0
	_moving_waiting_post_draw = false
	_moving_post_draw_wait_frames = 0
	_moving_frame_ready = false
	_moving_captured_frame.clear()
	_moving_prev_luma = -1.0
	_moving_prev_prev_luma = -1.0
	_moving_prev_grid_luma = PackedFloat32Array()
	_moving_prev_tiles = -1
	_moving_flicker_count = 0
	_moving_lod_pop_count = 0
	_moving_ghosting_sum = 0.0
	_moving_ghosting_samples = 0
	_moving_seam_px_samples.clear()
	_moving_seam_cont_samples.clear()
	_moving_frame_times_ms.clear()
	_moving_gpu_times_ms.clear()
	_last_poll_usec = Time.get_ticks_usec()
	if _moving_index >= 0 and _moving_index < _moving_queue.size():
		var seq: Dictionary = _moving_queue[_moving_index]
		var min_f: int = maxi(30, int(seq.get("min_frames", 30)))
		_moving_target_frames = maxi(min_f, int(_options.get("moving_camera_frames", seq.get("target_frames", 36))))


func _interpolate_moving_pose(waypoints: Array, t_norm: float) -> Dictionary:
	var n: int = waypoints.size()
	if n == 0:
		return {"pos": Vector3.ZERO, "look_at": Vector3(0.0, 0.0, -10.0), "fov_deg": 70.0, "far_m": 4500.0}
	if n == 1:
		var w0: Dictionary = waypoints[0] as Dictionary
		return {
			"pos": _to_vec3(w0.get("pos", [0.0, 2.0, 0.0])),
			"look_at": _to_vec3(w0.get("look_at", [0.0, 2.0, -10.0])),
			"fov_deg": float(w0.get("fov_deg", 70.0)),
			"far_m": float(w0.get("far_m", 4500.0)),
		}
	var seg_f: float = clampf(t_norm, 0.0, 1.0) * float(n - 1)
	var i0: int = clampi(int(floor(seg_f)), 0, n - 2)
	var i1: int = i0 + 1
	var local_t: float = clampf(seg_f - float(i0), 0.0, 1.0)
	var a: Dictionary = waypoints[i0] as Dictionary
	var b: Dictionary = waypoints[i1] as Dictionary
	var p0: Vector3 = _to_vec3(a.get("pos", [0.0, 2.0, 0.0]))
	var p1: Vector3 = _to_vec3(b.get("pos", [0.0, 2.0, 0.0]))
	var l0: Vector3 = _to_vec3(a.get("look_at", [0.0, 2.0, -10.0]))
	var l1: Vector3 = _to_vec3(b.get("look_at", [0.0, 2.0, -10.0]))
	var fov0: float = float(a.get("fov_deg", 70.0))
	var fov1: float = float(b.get("fov_deg", 70.0))
	var far0: float = float(a.get("far_m", 4500.0))
	var far1: float = float(b.get("far_m", 4500.0))
	return {
		"pos": p0.lerp(p1, local_t),
		"look_at": l0.lerp(l1, local_t),
		"fov_deg": lerpf(fov0, fov1, local_t),
		"far_m": lerpf(far0, far1, local_t),
	}


func _step_moving_camera(world: Node) -> void:
	if _moving_index < 0 or _moving_index >= _moving_queue.size():
		_status = "completed"
		_completed = true
		_write_aggregate_tour_receipt()
		_transition_state(CaptureState.RESTORE)
		return

	var seq: Dictionary = _moving_queue[_moving_index]
	var waypoints: Array = seq.get("waypoints", []) as Array
	var time_h: float = float(seq.get("time_of_day_hours", 11.25))
	var weather_id: String = str(seq.get("weather_id", "clear"))

	if not _moving_settled:
		var pose0: Dictionary = _interpolate_moving_pose(waypoints, 0.0)
		var pos0: Vector3 = pose0["pos"] as Vector3
		var look0: Vector3 = pose0["look_at"] as Vector3
		if _moving_settle_frames == 0:
			var st0: Dictionary = _stage_camera_and_player(world, pos0, pos0, look0, float(pose0["fov_deg"]), float(pose0["far_m"]), true)
			_apply_shot_environment(world, time_h, weather_id, pos0, str(seq.get("lighting_preset", "")), str(seq.get("condition_id", "")))
			_request_streaming_focus(world, st0["transform"] as Transform3D, pos0, pos0, float(pose0["fov_deg"]))
		_moving_settle_frames += 1
		_pump_streaming(world, pos0)
		var rd0: Dictionary = _query_visual_readiness(world, pos0)
		if (bool(rd0.get("ready", false)) and _moving_settle_frames >= maxi(1, _min_streaming_frames)) or _moving_settle_frames >= _max_wait_frames:
			_moving_settled = true
			_last_poll_usec = Time.get_ticks_usec()
		return

	if not _moving_waiting_post_draw:
		var t_norm: float = float(_moving_frame_index) / float(maxi(1, _moving_target_frames - 1))
		var pose: Dictionary = _interpolate_moving_pose(waypoints, t_norm)
		var cam_pos: Vector3 = pose["pos"] as Vector3
		var look_at: Vector3 = pose["look_at"] as Vector3
		var fov_deg: float = clampf(float(pose["fov_deg"]), 30.0, 110.0)
		var far_m: float = clampf(float(pose["far_m"]), 250.0, 12000.0)
		_pin_world_clock(world, time_h)
		var staged: Dictionary = _stage_camera_and_player(world, cam_pos, cam_pos, look_at, fov_deg, far_m, false)
		_request_streaming_focus(world, staged["transform"] as Transform3D, cam_pos, cam_pos, fov_deg)
		_pump_streaming(world, cam_pos)

		_moving_waiting_post_draw = true
		_moving_post_draw_wait_frames = 0
		_moving_frame_ready = false
		_moving_captured_frame.clear()
		if _using_mock_hook:
			_on_moving_frame_post_draw()
		else:
			_arm_post_draw_capture()
			return

	if _moving_waiting_post_draw and not _moving_frame_ready:
		_moving_post_draw_wait_frames += 1
		if _moving_post_draw_wait_frames >= _max_post_draw_wait_frames:
			_disconnect_post_draw()
			_status = "error"
			_last_error = "moving_camera_post_draw_timeout:%s" % str(seq.get("sequence_id", ""))
			_transition_state(CaptureState.RESTORE)
		return

	if _moving_frame_ready:
		_ingest_moving_camera_frame(_moving_captured_frame)
		_moving_waiting_post_draw = false
		_moving_frame_ready = false
		_moving_captured_frame.clear()
		_moving_frame_index += 1
		if _moving_frame_index >= _moving_target_frames:
			var rec: Dictionary = _finalize_moving_camera_record(seq)
			_moving_camera_receipts.append(rec)
			_moving_index += 1
			if _moving_index < _moving_queue.size():
				_init_moving_sequence_state()
			else:
				_status = "completed"
				_completed = true
				_write_aggregate_tour_receipt()
				_transition_state(CaptureState.RESTORE)


func _on_moving_frame_post_draw() -> void:
	if not _active or _state != CaptureState.MOVING_CAMERA:
		return
	var world: Node = _resolve_world()
	if world == null:
		_moving_frame_ready = true
		return
	var img: Image = null
	if _using_mock_hook:
		img = _build_moving_mock_image(_moving_frame_index)
	else:
		var vp: Viewport = world.get_viewport()
		if vp != null:
			var tex: ViewportTexture = vp.get_texture()
			if tex != null:
				img = tex.get_image()
	var now_usec: int = Time.get_ticks_usec()
	var dt_ms: float = maxf(0.05, float(now_usec - _last_poll_usec) / 1000.0)
	_last_poll_usec = now_usec
	var gpu_ms: float = _sample_gpu_frame_time_ms(world)
	var rd: Dictionary = _query_visual_readiness(world, Vector3.ZERO)
	var tiles: int = int(rd.get("loaded_tiles", 0)) + int(rd.get("refined_tiles", 0))
	_moving_captured_frame = _analyze_moving_frame_image(img, dt_ms, gpu_ms, tiles)
	_moving_frame_ready = true


static func _build_moving_mock_image(frame_idx: int) -> Image:
	var img: Image = Image.create(32, 18, false, Image.FORMAT_RGBA8)
	var drift: float = clampf(float(frame_idx) * 0.002, 0.0, 0.12)
	for y: int in range(18):
		var sky_t: float = float(y) / 17.0
		for x: int in range(32):
			var u: float = float(x) / 31.0
			var c: Color = Color(
				clampf(0.42 + 0.12 * u + drift * 0.3, 0.0, 1.0),
				clampf(0.46 + 0.10 * (1.0 - sky_t), 0.0, 1.0),
				clampf(0.50 + 0.16 * (1.0 - sky_t), 0.0, 1.0),
				1.0
			)
			img.set_pixel(x, y, c)
	return img


static func _analyze_moving_frame_image(img: Image, dt_ms: float, gpu_ms: float, tiles: int) -> Dictionary:
	var gx: int = 16
	var gy: int = 9
	var grid_luma: PackedFloat32Array = PackedFloat32Array()
	grid_luma.resize(gx * gy)
	if img == null or img.is_empty():
		return {
			"mean_luma": 0.0,
			"grid_luma": grid_luma,
			"seam_px": 0.0,
			"seam_continuity": 1.0,
			"dt_ms": dt_ms,
			"gpu_ms": gpu_ms,
			"tiles": tiles,
		}
	var w: int = img.get_width()
	var h: int = img.get_height()
	var sum_l: float = 0.0
	for y: int in range(gy):
		var py: int = clampi(int((float(y) + 0.5) / float(gy) * float(h)), 0, h - 1)
		for x: int in range(gx):
			var px: int = clampi(int((float(x) + 0.5) / float(gx) * float(w)), 0, w - 1)
			var c: Color = img.get_pixel(px, py)
			var lv: float = clampf(0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, 0.0, 1.0)
			grid_luma[y * gx + x] = lv
			sum_l += lv
	var mean_l: float = sum_l / float(gx * gy)

	# Inspect horizon band (rows 30%..55%) for horizontal void/tear discontinuities
	var band_cols: int = mini(64, w)
	var band_y0: int = clampi(int(float(h) * 0.30), 0, maxi(0, h - 2))
	var band_y1: int = clampi(int(float(h) * 0.55), band_y0 + 1, h - 1)
	var void_cols: int = 0
	var max_gap_px: float = 0.0
	for cx: int in range(band_cols):
		var px: int = clampi(int((float(cx) + 0.5) / float(band_cols) * float(w)), 0, w - 1)
		var col_void_run: int = 0
		for py: int in range(band_y0, band_y1):
			var pc: Color = img.get_pixel(px, py)
			if pc.a < 0.05 or (pc.r <= 0.0005 and pc.g <= 0.0005 and pc.b <= 0.0005):
				col_void_run += 1
		if col_void_run > 0:
			void_cols += 1
			max_gap_px = maxf(max_gap_px, float(col_void_run))
	var seam_cont: float = clampf(1.0 - float(void_cols) / float(maxi(1, band_cols)), 0.0, 1.0)
	return {
		"mean_luma": mean_l,
		"grid_luma": grid_luma,
		"seam_px": snappedf(max_gap_px, 0.01),
		"seam_continuity": snappedf(seam_cont, 0.0001),
		"dt_ms": dt_ms,
		"gpu_ms": gpu_ms,
		"tiles": tiles,
	}


func _ingest_moving_camera_frame(sample: Dictionary) -> void:
	var mean_l: float = float(sample.get("mean_luma", 0.0))
	var grid_l: PackedFloat32Array = sample.get("grid_luma", PackedFloat32Array()) as PackedFloat32Array
	var tiles: int = int(sample.get("tiles", 0))
	_moving_seam_px_samples.append(float(sample.get("seam_px", 0.0)))
	_moving_seam_cont_samples.append(float(sample.get("seam_continuity", 1.0)))
	_moving_frame_times_ms.append(float(sample.get("dt_ms", 0.0)))
	var gm: float = float(sample.get("gpu_ms", 0.0))
	if gm > 0.0:
		_moving_gpu_times_ms.append(gm)

	if mean_l < 0.015:
		_moving_flicker_count += 1
	elif _moving_prev_luma >= 0.0 and _moving_prev_prev_luma >= 0.0:
		var d1: float = _moving_prev_luma - _moving_prev_prev_luma
		var d2: float = mean_l - _moving_prev_luma
		if absf(d1) > 0.22 and absf(d2) > 0.22 and (d1 * d2 < 0.0):
			_moving_flicker_count += 1

	if _moving_prev_grid_luma.size() == grid_l.size() and grid_l.size() > 0:
		var mad: float = 0.0
		var high_delta: int = 0
		for i: int in range(grid_l.size()):
			var d: float = absf(grid_l[i] - _moving_prev_grid_luma[i])
			mad += d
			if d > 0.30:
				high_delta += 1
		mad /= float(grid_l.size())
		_moving_ghosting_sum += clampf(mad, 0.0, 1.0)
		_moving_ghosting_samples += 1
		if high_delta > grid_l.size() / 4 or (_moving_prev_tiles >= 0 and absi(tiles - _moving_prev_tiles) > 12):
			_moving_lod_pop_count += 1

	_moving_prev_prev_luma = _moving_prev_luma
	_moving_prev_luma = mean_l
	_moving_prev_grid_luma = grid_l
	_moving_prev_tiles = tiles


func _finalize_moving_camera_record(seq: Dictionary) -> Dictionary:
	var frames_captured: int = _moving_frame_index
	var flicker_rate: float = float(_moving_flicker_count) / float(maxi(1, frames_captured))
	var ghosting_score: float = _moving_ghosting_sum / float(maxi(1, _moving_ghosting_samples))
	var seam_p95: float = 0.0
	if not _moving_seam_px_samples.is_empty():
		var sorted_px: Array[float] = _moving_seam_px_samples.duplicate()
		sorted_px.sort()
		var p95_idx: int = clampi(int(ceil(0.95 * float(sorted_px.size()))) - 1, 0, sorted_px.size() - 1)
		seam_p95 = sorted_px[p95_idx]
	var seam_cont_min: float = 1.0
	for sc: float in _moving_seam_cont_samples:
		seam_cont_min = minf(seam_cont_min, sc)

	var native_fp: bool = is_trusted_native_gpu_probe(_renderer_probe, _using_mock_hook)
	var drv_name: String = str(_renderer_probe.get("rendering_driver", "dummy"))
	var api_ver_str: String = str(_renderer_probe.get("gpu_api_version", ""))
	var driver_full: String = drv_name if api_ver_str.is_empty() else ("%s %s" % [drv_name, api_ver_str])
	var graphics_api: String = str(_renderer_probe.get("graphics_api", normalize_graphics_api(drv_name, api_ver_str)))
	var seq_scaling_mode: String = _scaling_mode if not _scaling_mode.is_empty() else "native_1080p"

	return {
		"sequence_id": str(seq.get("sequence_id", "moving_seq_%02d" % (_moving_index + 1))),
		"label": str(seq.get("label", "")),
		"region": str(seq.get("region", "")),
		"tour_profile": _tour_profile,
		"scaling_mode": seq_scaling_mode,
		"commit": _commit_hash,
		"build_hash": _build_hash,
		"asset_manifest_hash": _asset_manifest_hash,
		"world_seed": _world_seed,
		"device": str(_renderer_probe.get("gpu_device", "Dummy/Headless")),
		"driver": driver_full,
		"renderer": str(_renderer_probe.get("rendering_method", "dummy")),
		"graphics_api": graphics_api,
		"display_server": str(_renderer_probe.get("display_server", DisplayServer.get_name())),
		"proof_backend": str(_renderer_probe.get("proof_backend", "dummy_headless")),
		"native_godot_forward_plus": native_fp,
		"is_native_gpu_verified": native_fp and frames_captured >= 30,
		"is_mock_test": _using_mock_hook,
		"frames_captured": frames_captured,
		"flicker_count": _moving_flicker_count,
		"flicker_rate": snappedf(flicker_rate, 0.0001),
		"lod_pop_count": _moving_lod_pop_count,
		"temporal_ghosting_score": snappedf(ghosting_score, 0.0001),
		"horizon_seam_p95_px": snappedf(seam_p95, 0.01),
		"horizon_seam_continuity": snappedf(seam_cont_min, 0.0001),
		"horizon_seam_continuous": seam_p95 <= 2.0 and seam_cont_min >= 0.98,
		"cpu_frame_ms": _compute_frame_time_stats(_moving_frame_times_ms),
		"gpu_frame_ms": _compute_frame_time_stats(_moving_gpu_times_ms),
	}
