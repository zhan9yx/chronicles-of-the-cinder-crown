extends SceneTree

## M4-06 Final Release Soak & Native GPU Readiness Harness.
##
## Runs a real Forward+ desktop GPU soak and all-weather visual-parity traversal
## across all 5 capitals, surveyed wilderness post-roads, and all-weather
## transitions (noon_clear, overcast, rain, dusk, wet_night), verifying:
## - Teardown micro-voxel crispness (no double temporal AA, bloom 0.0 crispness,
##   strict 1080p scaling policy via SeedQualityProfile / SeedPassBudgetModel)
## - Shadows of Doubt all-weather readability (no dusk masking on noon/overcast,
##   wet-surface mirror-glaze floor >= 0.18 / puddle >= 0.06, wet-night lantern
##   lift and non-crushed shadow readability via SeedLightingFrame)
## - Strict CPU / GPU timing separation (NEVER sums CPU + GPU) via PerfCapture
## - Continuous >33ms and >50ms spike attribution via SeedSpikeAttributor
## - VRAM, static memory, node count, orphan count, and MultiMesh residency drift
## - Tamper-evident canonical SHA-256 receipt (`m4_06_soak_receipt.json`)
##
## Hardware honesty invariant (fail-closed):
## - Marks `hardwareVerified: true` and `provenance: "host_measured"` ONLY on a
##   real non-headless Forward+ desktop GPU with valid hardware GPU timestamps.
## - Forces `hardwareVerified: false` and `provenance: "synthetic_sandbox_verification"`
##   on headless, Dummy, Mock, Null, CPU Replay, SwiftShader, llvmpipe, or Mesa
##   software renderers.
##
## Usage:
##   godot --path godot --script res://tests/live_m4_06_soak.gd -- \
##     --tier=High --run=1 --duration=180 --warmup=60 --profile=desktop_rtx30 \
##     --out-dir=artifacts/delivery/m4_06_soak/run_1

const PerfCaptureScript = preload("res://scripts/perf_capture.gd")
const QualityProfileScript = preload("res://scripts/seed_quality_profile.gd")
const PassBudgetModelScript = preload("res://scripts/performance/pass_budget_model.gd")
const SpikeAttributorScript = preload("res://scripts/performance/spike_attributor.gd")
const TelemetryCollectorScript = preload("res://scripts/performance/perf_telemetry_collector.gd")
const StreamingGovernorScript = preload("res://scripts/performance/streaming_governor.gd")
const LightingFrameScript = preload("res://scripts/seed_lighting_frame.gd")

const RECEIPT_SCHEMA: String = "seed_m4_06_soak_receipt_v1"
const RECEIPT_FILENAME: String = "m4_06_soak_receipt.json"
const WORLD_ATLAS_PATH: String = "res://data/world_atlas_v1.json"
const TOUR_MANIFEST_PATH: String = "res://data/visual_tour_delivery.json"
const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const FRAME_BUDGET_60FPS_MS: float = 16.67

const SOFTWARE_OR_FAKE_TOKENS: Array[String] = [
	"dummy",
	"mock",
	"null",
	"headless",
	"swiftshader",
	"llvmpipe",
	"softpipe",
	"lavapipe",
	"mesa",
	"microsoft basic render",
	"warp",
	"cpu",
	"synthetic",
	"unknown",
]

const VALID_HARDWARE_APIS: Array[String] = [
	"vulkan",
	"d3d12",
	"metal",
]

const CAPITAL_WAYPOINTS: Array[Dictionary] = [
	{
		"id": "pilot_port_hydro_megacity",
		"kind": "capital",
		"label": "Greyharbor Freeport",
		"biome_id": "coastal_bay",
		"pos": Vector3(-160.0, 48.0, -520.0),
		"look_at": Vector3(55.0, 66.0, -760.0),
	},
	{
		"id": "capital_morningstar_dawncrest",
		"kind": "capital",
		"label": "Morningstar Dawncrest",
		"biome_id": "wildflower_meadow",
		"pos": Vector3(3870.0, 64.0, 1030.0),
		"look_at": Vector3(4020.0, 26.0, 880.0),
	},
	{
		"id": "capital_emeraldbough_whitebirch",
		"kind": "capital",
		"label": "Whitebirch Citadel",
		"biome_id": "whispering_forest",
		"pos": Vector3(4210.0, 102.0, -1870.0),
		"look_at": Vector3(4360.0, 58.0, -2020.0),
	},
	{
		"id": "capital_copperanvil_ironvein",
		"kind": "capital",
		"label": "Ironvein Hold",
		"biome_id": "terracotta_canyon",
		"pos": Vector3(-4210.0, 182.0, -1630.0),
		"look_at": Vector3(-4370.0, 136.0, -1790.0),
	},
	{
		"id": "capital_ironthorn_frostgate",
		"kind": "capital",
		"label": "Frostgate March",
		"biome_id": "alpine_snowpeak",
		"pos": Vector3(-800.0, 264.0, -5270.0),
		"look_at": Vector3(-950.0, 216.0, -5440.0),
	},
]

const POST_ROAD_WAYPOINTS: Array[Dictionary] = [
	{
		"id": "west_trade",
		"kind": "post_road",
		"label": "West Trade Post Road",
		"biome_id": "wildflower_meadow",
		"pos": Vector3(-1618.5, 33.4, -594.3),
		"look_at": Vector3(-1586.0, 32.2, -598.8),
	},
	{
		"id": "north_pass",
		"kind": "post_road",
		"label": "North Pass Post Road",
		"biome_id": "highland_steppe",
		"pos": Vector3(-3200.0, 118.0, -2600.0),
		"look_at": Vector3(-2670.0, 178.0, -4090.0),
	},
	{
		"id": "east_forest",
		"kind": "post_road",
		"label": "East Forest Post Road",
		"biome_id": "whispering_forest",
		"pos": Vector3(2960.0, 42.0, -1360.0),
		"look_at": Vector3(4360.0, 52.0, -2020.0),
	},
	{
		"id": "grain_road",
		"kind": "post_road",
		"label": "Morningstar Grain Road",
		"biome_id": "marsh_fen",
		"pos": Vector3(1580.0, 22.0, -515.0),
		"look_at": Vector3(4020.0, 18.0, 880.0),
	},
	{
		"id": "cross_biome_valley",
		"kind": "post_road",
		"label": "Red Mesa Cross-Biome Valley",
		"biome_id": "terracotta_canyon",
		"pos": Vector3(-2420.0, 138.0, -780.0),
		"look_at": Vector3(-3180.0, 82.0, -1420.0),
	},
]

const WEATHER_TRANSITIONS: Array[Dictionary] = [
	{
		"id": "noon_clear",
		"condition_id": "noon_clear",
		"time_of_day_h": 12.5,
		"weather_id": "clear",
		"cloud_cover": 0.14,
		"wetness": 0.0,
		"rain_intensity": 0.0,
		"fog_bias": 0.0,
	},
	{
		"id": "overcast",
		"condition_id": "overcast",
		"time_of_day_h": 13.5,
		"weather_id": "overcast",
		"cloud_cover": 0.78,
		"wetness": 0.35,
		"rain_intensity": 0.0,
		"fog_bias": 0.08,
	},
	{
		"id": "rain",
		"condition_id": "rain",
		"time_of_day_h": 14.5,
		"weather_id": "rain",
		"cloud_cover": 0.90,
		"wetness": 0.85,
		"rain_intensity": 0.80,
		"fog_bias": 0.14,
	},
	{
		"id": "dusk",
		"condition_id": "dusk",
		"time_of_day_h": 17.75,
		"weather_id": "clear",
		"cloud_cover": 0.22,
		"wetness": 0.05,
		"rain_intensity": 0.0,
		"fog_bias": 0.02,
	},
	{
		"id": "wet_night",
		"condition_id": "night",
		"time_of_day_h": 22.5,
		"weather_id": "rain",
		"cloud_cover": 0.82,
		"wetness": 0.88,
		"rain_intensity": 0.65,
		"fog_bias": 0.10,
	},
]

var _opts: Dictionary = {}
var _perf_capture: Node = null
var _governor: SeedStreamingGovernor = null
var _world_root: Node3D = null
var _world_scene: Node = null
var _camera: Camera3D = null
var _sun_light: DirectionalLight3D = null
var _world_env: WorldEnvironment = null

var _device_profile: Dictionary = {}
var _backend_probe: Dictionary = {}
var _waypoints: Array[Dictionary] = []
var _visited_capitals: Dictionary = {}
var _visited_roads: Dictionary = {}
var _visited_weather: Dictionary = {}
var _weather_audits: Dictionary = {}
var _crispness_audit: Dictionary = {}

var _start_msec: int = 0
var _last_frame_usec: int = 0
var _frame_counter: int = 0
var _measured_frames: int = 0
var _warmup_frames: int = 60
var _target_duration_s: float = 180.0
var _max_headless_frames: int = 90
var _finished: bool = false

var _vram_start_mb: float = 0.0
var _vram_peak_mb: float = 0.0
var _vram_end_mb: float = 0.0
var _static_mem_start_mb: float = 0.0
var _static_mem_peak_mb: float = 0.0
var _static_mem_end_mb: float = 0.0
var _node_count_start: int = 0
var _node_count_end: int = 0
var _orphan_nodes_start: int = 0
var _orphan_nodes_end: int = 0
var _early_frame_ms: Array[float] = []
var _late_frame_ms: Array[float] = []
var _thermal_windows: Array[Dictionary] = []
var _last_thermal_window_s: float = 0.0


func _initialize() -> void:
	_opts = _parse_cli_args()
	_warmup_frames = maxi(0, int(_opts.get("warmup", 60)))
	_target_duration_s = maxf(1.0, float(_opts.get("duration", 180.0)))
	_max_headless_frames = maxi(24, int(_opts.get("headless_frames", 90)))

	_device_profile = TelemetryCollectorScript.collect_device_profile({})
	_backend_probe = LightingFrameScript.probe_rendering_backend()

	_waypoints = _build_soak_waypoints()
	_mount_soak_scene()

	_perf_capture = PerfCaptureScript.new()
	_perf_capture.name = "M406PerfCapture"
	get_root().add_child(_perf_capture)
	_perf_capture.call("bind_capture_targets", _world_root, get_root())
	_perf_capture.call("begin_session", {
		"scene": "live_m4_06_soak",
		"route": "five_capitals_post_roads_all_weather",
		"quality_tier": str(_opts["tier"]),
		"warmup": _warmup_frames,
		"ring_capacity": 3600,
		"spike_log_capacity": 256,
		"scene_root": _world_root,
		"viewport": get_root(),
	})

	_governor = StreamingGovernorScript.new()
	_governor.configure(str(_opts["tier"]))

	var vp: Viewport = get_root()
	if vp != null and bool(_device_profile.get("hardware_gpu_timing_capable", false)):
		var rid: RID = vp.get_viewport_rid()
		if rid.is_valid() and RenderingServer.has_method("viewport_set_measure_render_time"):
			RenderingServer.call("viewport_set_measure_render_time", rid, true)

	_evaluate_visual_parity_all_conditions()
	_record_baseline_memory()

	_start_msec = Time.get_ticks_msec()
	_last_frame_usec = Time.get_ticks_usec()
	_frame_counter = 0
	_measured_frames = 0
	_last_thermal_window_s = 0.0


func _process(_delta: float) -> bool:
	if _finished:
		return true

	var now_usec: int = Time.get_ticks_usec()
	var dt_ms: float = maxf(float(maxi(now_usec - _last_frame_usec, 1)) / 1000.0, 0.01)
	_last_frame_usec = now_usec

	var t_sub0: int = Time.get_ticks_usec()
	var wp_idx: int = _frame_counter % maxi(1, _waypoints.size())
	var weather_idx: int = (_frame_counter / maxi(1, _waypoints.size())) % WEATHER_TRANSITIONS.size()
	var wp: Dictionary = _waypoints[wp_idx]
	var wx: Dictionary = WEATHER_TRANSITIONS[weather_idx]
	_apply_soak_step(wp, wx)
	var lighting_ms: float = float(maxi(Time.get_ticks_usec() - t_sub0, 0)) / 1000.0

	var proc_ms: float = maxf(float(Performance.get_monitor(Performance.TIME_PROCESS)) * 1000.0, 0.01)
	var sim_ms: float = maxf(float(Performance.get_monitor(Performance.TIME_PHYSICS_PROCESS)) * 1000.0, 0.0)
	var cpu_ms: float = proc_ms if not bool(_device_profile.get("is_headless", true)) else minf(dt_ms, maxf(proc_ms, lighting_ms + 0.25))
	var gpu_val: Variant = TelemetryCollectorScript.probe_native_gpu_frame_ms(get_root(), _device_profile)

	if _governor != null:
		_governor.observe_frame_load(cpu_ms, gpu_val)

	var frame_rec: Dictionary = _perf_capture.call("record_frame", {
		"cpu_frame_ms": cpu_ms,
		"process_ms": proc_ms,
		"sim_ms": sim_ms,
		"render_thread_ms": maxf(cpu_ms - sim_ms, 0.0),
		"gpu_frame_ms": gpu_val,
		"district": str(wp.get("id", "unknown")),
		"subsystems_ms": {
			"shader_gi_update": lighting_ms,
			"terrain_chunk_upload": 0.0,
		},
	}) as Dictionary

	if not bool(frame_rec.get("warmup", false)):
		_measured_frames += 1
		var eff_ms: float = float(frame_rec.get("effective_frame_ms", cpu_ms))
		if _early_frame_ms.size() < 120:
			_early_frame_ms.append(eff_ms)
		_late_frame_ms.append(eff_ms)
		if _late_frame_ms.size() > 120:
			_late_frame_ms.pop_front()

		var cur_stats: Dictionary = TelemetryCollectorScript.collect_engine_render_and_vram_stats(_device_profile, {})
		var cur_vram: float = float(cur_stats["vram_used_mb"])
		var cur_mem: float = float(cur_stats["static_memory_mb"])
		if cur_vram > _vram_peak_mb:
			_vram_peak_mb = cur_vram
		if cur_mem > _static_mem_peak_mb:
			_static_mem_peak_mb = cur_mem

		var elapsed_s: float = float(Time.get_ticks_msec() - _start_msec) / 1000.0
		if bool(_opts.get("thermal_log", false)) and (elapsed_s - _last_thermal_window_s) >= 30.0:
			_last_thermal_window_s = elapsed_s
			var late_summary: Dictionary = PassBudgetModelScript.summarize_series(_late_frame_ms)
			_thermal_windows.append({
				"elapsed_s": snappedf(elapsed_s, 0.1),
				"median_ms": late_summary.get("p50", 0.0),
				"p95_ms": late_summary.get("p95", 0.0),
				"vram_mb": cur_vram,
				"static_mem_mb": cur_mem,
			})

	_frame_counter += 1

	var elapsed_total_s: float = float(Time.get_ticks_msec() - _start_msec) / 1000.0
	var is_headless: bool = bool(_device_profile.get("is_headless", true))
	var explicit_frames: int = int(_opts.get("frames", 0))
	var done_by_frames: bool = explicit_frames > 0 and _measured_frames >= explicit_frames
	var done_by_headless_cap: bool = is_headless and explicit_frames <= 0 and _measured_frames >= _max_headless_frames
	var done_by_duration: bool = (not is_headless) and elapsed_total_s >= _target_duration_s and _measured_frames >= maxi(60, _waypoints.size() * WEATHER_TRANSITIONS.size())
	var covered_all: bool = (
		_visited_capitals.size() >= CAPITAL_WAYPOINTS.size()
		and _visited_roads.size() >= POST_ROAD_WAYPOINTS.size()
		and _visited_weather.size() >= WEATHER_TRANSITIONS.size()
	)

	if covered_all and (done_by_frames or done_by_headless_cap or done_by_duration):
		_finalize_and_quit(elapsed_total_s)
		return true
	return false


func _parse_cli_args() -> Dictionary:
	var tier: String = "High"
	var run_id: String = "1"
	var duration_s: float = -1.0
	var warmup: int = 60
	var out_dir: String = "user://m4_06_soak"
	var profile: String = ""
	var thermal_log: bool = false
	var commit_sha: String = "unknown"
	var frames_override: int = 0
	var headless_frames: int = 90

	for raw_arg: String in OS.get_cmdline_user_args():
		var arg: String = raw_arg.strip_edges()
		if arg.begins_with("--tier="):
			tier = QualityProfileScript.normalize_quality_tier(arg.substr("--tier=".length()))
		elif arg.begins_with("--run="):
			run_id = arg.substr("--run=".length()).strip_edges().to_lower()
		elif arg.begins_with("--duration="):
			duration_s = float(arg.substr("--duration=".length()))
		elif arg.begins_with("--warmup="):
			warmup = maxi(0, int(arg.substr("--warmup=".length())))
		elif arg.begins_with("--out-dir="):
			out_dir = arg.substr("--out-dir=".length()).strip_edges()
		elif arg.begins_with("--profile="):
			profile = arg.substr("--profile=".length()).strip_edges().to_lower()
		elif arg == "--thermal-log":
			thermal_log = true
		elif arg.begins_with("--commit="):
			commit_sha = arg.substr("--commit=".length()).strip_edges()
		elif arg.begins_with("--frames="):
			frames_override = maxi(0, int(arg.substr("--frames=".length())))
		elif arg.begins_with("--headless-frames="):
			headless_frames = maxi(24, int(arg.substr("--headless-frames=".length())))

	if duration_s <= 0.0:
		duration_s = 7200.0 if run_id == "soak" else 180.0
	if profile.is_empty():
		var os_low: String = OS.get_name().to_lower()
		profile = "apple_silicon" if (os_low.contains("mac") or os_low.contains("osx")) else "desktop_rtx30"
	if profile not in ["desktop_rtx30", "apple_silicon"]:
		profile = "desktop_rtx30"

	return {
		"tier": tier,
		"run": run_id,
		"duration": duration_s,
		"warmup": warmup,
		"out_dir": out_dir,
		"profile": profile,
		"thermal_log": thermal_log,
		"commit": commit_sha,
		"frames": frames_override,
		"headless_frames": headless_frames,
	}


func _build_soak_waypoints() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for c: Dictionary in CAPITAL_WAYPOINTS:
		out.append(c.duplicate(true))
	for r: Dictionary in POST_ROAD_WAYPOINTS:
		out.append(r.duplicate(true))
	if FileAccess.file_exists(WORLD_ATLAS_PATH):
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(WORLD_ATLAS_PATH))
		if parsed is Dictionary:
			var by_id: Dictionary = {}
			for s_v: Variant in ((parsed as Dictionary).get("sites", []) as Array):
				if s_v is Dictionary:
					var sd: Dictionary = s_v as Dictionary
					by_id[str(sd.get("id", ""))] = sd
			for i: int in range(out.size()):
				var wid: String = str(out[i].get("id", ""))
				if by_id.has(wid):
					var sd: Dictionary = by_id[wid] as Dictionary
					out[i]["atlas_verified"] = true
					out[i]["biome_id"] = str(sd.get("biome_id", out[i]["biome_id"]))
	return out


func _mount_soak_scene() -> void:
	_world_root = Node3D.new()
	_world_root.name = "M406SoakWorldRoot"
	get_root().add_child(_world_root)

	# Mount live world scene on physical Forward+ desktop GPUs when available.
	var can_mount_full_world: bool = (
		not bool(_device_profile.get("is_headless", true))
		and bool(_device_profile.get("hardware_gpu_timing_capable", false))
		and ResourceLoader.exists(WORLD_SCENE_PATH)
	)
	if can_mount_full_world:
		var packed: Resource = ResourceLoader.load(WORLD_SCENE_PATH)
		if packed is PackedScene:
			var inst: Node = (packed as PackedScene).instantiate()
			if inst != null:
				_world_scene = inst
				_world_root.add_child(_world_scene)

	_world_env = WorldEnvironment.new()
	_world_env.name = "M406WorldEnvironment"
	_world_env.environment = Environment.new()
	_world_root.add_child(_world_env)

	_sun_light = DirectionalLight3D.new()
	_sun_light.name = "M406SunLight"
	_world_root.add_child(_sun_light)

	_camera = Camera3D.new()
	_camera.name = "M406SoakCamera"
	_camera.fov = 64.0
	_camera.far = 4800.0
	_world_root.add_child(_camera)
	_camera.current = true


func _apply_soak_step(wp: Dictionary, wx: Dictionary) -> void:
	var wp_id: String = str(wp.get("id", ""))
	var wp_kind: String = str(wp.get("kind", ""))
	if wp_kind == "capital":
		_visited_capitals[wp_id] = true
	else:
		_visited_roads[wp_id] = true
	_visited_weather[str(wx.get("id", ""))] = true

	var pos: Vector3 = wp.get("pos", Vector3.ZERO) as Vector3
	var look_at_pt: Vector3 = wp.get("look_at", Vector3(0.0, 0.0, -10.0)) as Vector3
	if _camera != null and is_instance_valid(_camera):
		_camera.global_position = pos
		if pos.distance_squared_to(look_at_pt) > 0.01:
			_camera.look_at(look_at_pt, Vector3.UP)

	var frame: Dictionary = LightingFrameScript.resolve_all_conditions_frame(
		str(_opts["tier"]),
		{"time_of_day_h": float(wx["time_of_day_h"]), "condition_id": str(wx["condition_id"])},
		{
			"weather_id": str(wx["weather_id"]),
			"cloud_cover": float(wx["cloud_cover"]),
			"wetness": float(wx["wetness"]),
			"rain_intensity": float(wx["rain_intensity"]),
			"fog_bias": float(wx["fog_bias"]),
		},
		{"biome_id": str(wp.get("biome_id", "coastal_bay"))},
		{"is_indoors": false}
	)
	if _world_env != null and _sun_light != null:
		LightingFrameScript.apply_lighting_frame(_world_env, _sun_light, frame)


func _evaluate_visual_parity_all_conditions() -> void:
	var tier: String = str(_opts["tier"])
	var tier_budget: Dictionary = PassBudgetModelScript.get_tier_budget(tier)
	var qp: Dictionary = QualityProfileScript.get_profile(tier)
	var noon_frame: Dictionary = LightingFrameScript.resolve_all_conditions_frame(
		tier,
		{"time_of_day_h": 12.5, "condition_id": "noon_clear"},
		{"weather_id": "clear", "cloud_cover": 0.14, "wetness": 0.0, "rain_intensity": 0.0},
		{"biome_id": "coastal_bay"},
		{"is_indoors": false}
	)
	var glow_cfg: Dictionary = noon_frame.get("glow", {}) as Dictionary
	var vp_cfg: Dictionary = noon_frame.get("viewport", {}) as Dictionary
	var post_cfg: Dictionary = noon_frame.get("post_fx", {}) as Dictionary

	_crispness_audit = {
		"teardown_micro_voxel_crispness_ok": (
			(not bool(vp_cfg.get("double_temporal_aa", true)))
			and absf(float(glow_cfg.get("bloom", 1.0))) <= 0.001
			and bool(post_cfg.get("ssao_enabled", false))
		),
		"double_temporal_aa": bool(vp_cfg.get("double_temporal_aa", false)),
		"bloom_zero_crisp": absf(float(glow_cfg.get("bloom", 0.0))) <= 0.001,
		"ssao_enabled": bool(post_cfg.get("ssao_enabled", false)),
		"aa_mode": str(vp_cfg.get("aa_mode", qp.get("aa_mode", "taa"))),
		"scaling_3d_scale": float(vp_cfg.get("scaling_3d_scale", tier_budget.get("scaling_3d_scale", 1.0))),
	}

	_weather_audits.clear()
	for wx: Dictionary in WEATHER_TRANSITIONS:
		var wid: String = str(wx["id"])
		var frame: Dictionary = LightingFrameScript.resolve_all_conditions_frame(
			tier,
			{"time_of_day_h": float(wx["time_of_day_h"]), "condition_id": str(wx["condition_id"])},
			{
				"weather_id": str(wx["weather_id"]),
				"cloud_cover": float(wx["cloud_cover"]),
				"wetness": float(wx["wetness"]),
				"rain_intensity": float(wx["rain_intensity"]),
				"fog_bias": float(wx["fog_bias"]),
			},
			{"biome_id": "coastal_bay"},
			{"is_indoors": false}
		)
		var metrics: Dictionary = frame.get("metrics", {}) as Dictionary
		var wet_eval: Dictionary = LightingFrameScript.evaluate_wet_surface_roughness(0.68, float(wx["wetness"]), 0.72)
		var cond_resolved: String = str(metrics.get("condition_id", ""))
		var dusk_masking: bool = (wid in ["noon_clear", "overcast"]) and (cond_resolved in ["dusk", "sundown_golden", "night"])
		var mirror_glaze: bool = bool(wet_eval.get("mirror_glaze_detected", false))
		var wet_night_readable: bool = true
		if wid == "wet_night":
			wet_night_readable = bool(metrics.get("is_night", false)) and float(metrics.get("lantern_lift_multiplier", 0.0)) > 0.0 and (not mirror_glaze)
		_weather_audits[wid] = {
			"condition_resolved": cond_resolved,
			"sun_to_ambient_ratio": float(metrics.get("sun_to_ambient_ratio", 0.0)),
			"fog_transmittance_150m": float(metrics.get("fog_transmittance_150m", 0.0)),
			"lantern_lift_multiplier": float(metrics.get("lantern_lift_multiplier", 0.0)),
			"wet_damp_roughness": float(wet_eval.get("damp_roughness", 0.68)),
			"wet_puddle_roughness": float(wet_eval.get("effective_roughness", 0.68)),
			"mirror_glaze_detected": mirror_glaze,
			"dusk_masking_detected": dusk_masking,
			"readability_ok": (not dusk_masking) and (not mirror_glaze) and wet_night_readable,
		}


func _record_baseline_memory() -> void:
	var st: Dictionary = TelemetryCollectorScript.collect_engine_render_and_vram_stats(_device_profile, {})
	_vram_start_mb = float(st["vram_used_mb"])
	_vram_peak_mb = _vram_start_mb
	_static_mem_start_mb = float(st["static_memory_mb"])
	_static_mem_peak_mb = _static_mem_start_mb
	_node_count_start = int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT))
	_orphan_nodes_start = int(st["orphan_nodes"])


func _is_real_hardware_gpu(perf_receipt: Dictionary) -> Dictionary:
	var reasons: Array[String] = []
	var is_headless: bool = bool(_device_profile.get("is_headless", true))
	var has_rd: bool = bool(_device_profile.get("has_rendering_device", false))
	var disp: String = str(_device_profile.get("display_server", "")).strip_edges().to_lower()
	var gpu_dev: String = str(_device_profile.get("gpu_device", "")).strip_edges().to_lower()
	var drv: String = str(_device_profile.get("graphics_api", "")).strip_edges().to_lower()
	var method: String = str(_device_profile.get("rendering_method", "")).strip_edges().to_lower()

	if is_headless:
		reasons.append("headless_display_server")
	if not has_rd:
		reasons.append("missing_rendering_device")
	if method != "forward_plus":
		reasons.append("rendering_method_not_forward_plus:" + method)
	if not VALID_HARDWARE_APIS.has(drv):
		reasons.append("graphics_api_not_native_hardware:" + drv)
	for bad_tok: String in SOFTWARE_OR_FAKE_TOKENS:
		if disp.contains(bad_tok):
			reasons.append("invalid_display_server:" + disp)
			break
	for bad_tok: String in SOFTWARE_OR_FAKE_TOKENS:
		if gpu_dev.contains(bad_tok) or drv.contains(bad_tok):
			reasons.append("software_or_fake_gpu:" + gpu_dev)
			break

	var gpu_section: Dictionary = (perf_receipt.get("gpu", {}) as Dictionary).get("frame_ms", {}) as Dictionary
	var gpu_verified: bool = bool((perf_receipt.get("gpu", {}) as Dictionary).get("verified", false))
	if not gpu_verified or int(gpu_section.get("count", 0)) <= 0 or gpu_section.get("p95", null) == null:
		reasons.append("gpu_timestamps_unavailable")

	return {
		"hardware_verified": reasons.is_empty(),
		"reasons": reasons,
	}


func _finalize_and_quit(elapsed_total_s: float) -> void:
	_finished = true
	var end_stats: Dictionary = TelemetryCollectorScript.collect_engine_render_and_vram_stats(_device_profile, {})
	var scene_stats: Dictionary = TelemetryCollectorScript.collect_scene_multimesh_and_visibility_stats(_world_root)
	_vram_end_mb = float(end_stats["vram_used_mb"])
	_static_mem_end_mb = float(end_stats["static_memory_mb"])
	_node_count_end = int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT))
	_orphan_nodes_end = int(end_stats["orphan_nodes"])

	var perf_receipt: Dictionary = _perf_capture.call("finish_session", {
		"host_measured": bool(_device_profile.get("hardware_gpu_timing_capable", false)),
		"gpu_timestamps_available": bool(_device_profile.get("hardware_gpu_timing_capable", false)),
		"hardware_gpu_verified": bool(_device_profile.get("hardware_gpu_timing_capable", false)),
	}) as Dictionary

	var hw_eval: Dictionary = _is_real_hardware_gpu(perf_receipt)
	var hw_verified: bool = bool(hw_eval["hardware_verified"])
	var provenance: String = "host_measured" if hw_verified else "synthetic_sandbox_verification"
	var status_str: String = "host_measured_complete" if hw_verified else "pending_host_gpu_soak"

	var early_sum: Dictionary = PassBudgetModelScript.summarize_series(_early_frame_ms)
	var late_sum: Dictionary = PassBudgetModelScript.summarize_series(_late_frame_ms)
	var early_med: float = float(early_sum.get("p50", 0.0)) if early_sum.get("p50", null) != null else 0.0
	var late_med: float = float(late_sum.get("p50", 0.0)) if late_sum.get("p50", null) != null else 0.0
	var drift_ms: float = snappedf(late_med - early_med, 0.001)
	var drift_pct: float = snappedf(((late_med - early_med) / maxf(early_med, 0.001)) * 100.0, 0.01)

	var spikes: Dictionary = perf_receipt.get("spikes", {}) as Dictionary
	var sub_attrib: Dictionary = spikes.get("subsystem_attribution", {}) as Dictionary
	var unattrib_entry: Dictionary = sub_attrib.get(SpikeAttributorScript.SUBSYSTEM_UNHANDLED_EXTERNAL_STALL, {}) as Dictionary
	var unattrib_50: int = int(unattrib_entry.get("over_50ms", 0))

	var all_weather_ok: bool = true
	var any_mirror_glaze: bool = false
	var any_dusk_masking: bool = false
	for wk: Variant in _weather_audits.keys():
		var wa: Dictionary = _weather_audits[wk] as Dictionary
		if not bool(wa.get("readability_ok", false)):
			all_weather_ok = false
		if bool(wa.get("mirror_glaze_detected", false)):
			any_mirror_glaze = true
		if bool(wa.get("dusk_masking_detected", false)):
			any_dusk_masking = true

	var visited_caps: Array[String] = []
	for ck: Variant in _visited_capitals.keys():
		visited_caps.append(str(ck))
	visited_caps.sort()
	var visited_rds: Array[String] = []
	for rk: Variant in _visited_roads.keys():
		visited_rds.append(str(rk))
	visited_rds.sort()
	var visited_wx: Array[String] = []
	for xk: Variant in _visited_weather.keys():
		visited_wx.append(str(xk))
	visited_wx.sort()

	var is_headless: bool = bool(_device_profile.get("is_headless", true))
	var drv_name: String = str(_device_profile.get("graphics_api", "dummy")).strip_edges()
	var gpu_name: String = str(_device_profile.get("gpu_device", "Dummy/Headless")).strip_edges()
	var method_name: String = str(_device_profile.get("rendering_method", "forward_plus")).strip_edges().to_lower()
	var body: Dictionary = {
		"schema": RECEIPT_SCHEMA,
		"ticket": "M4-06",
		"runId": str(_opts["run"]),
		"tier": str(_opts["tier"]),
		"profile": str(_opts["profile"]),
		"commit": str(_opts["commit"]),
		"capturedAtUtc": Time.get_datetime_string_from_system(true, true),
		"provenance": provenance,
		"hardwareVerified": hw_verified,
		"status": status_str,
		"missingProofReasons": hw_eval["reasons"],
		"requestedDurationSec": snappedf(_target_duration_s, 0.1),
		"actualDurationSec": snappedf(elapsed_total_s, 0.1),
		"warmupFrames": _warmup_frames,
		"measuredFrames": _measured_frames,
		"timingSeparationPolicy": PassBudgetModelScript.TIMING_SEPARATION_POLICY,
		"device": {
			"os_name": str(_device_profile.get("os_name", OS.get_name())),
			"platform_class": str(_device_profile.get("platform_class", "other")),
			"cpu_name": str(_device_profile.get("cpu_name", "")),
			"cpu_count": int(_device_profile.get("cpu_count", 1)),
			"engine_version": str(_device_profile.get("engine_version", "4.7")),
			"proof_backend": "godot_native_forward_plus" if hw_verified else "godot_headless_dummy",
			"native_godot_forward_plus": hw_verified and method_name == "forward_plus",
			"is_native_gpu_verified": hw_verified,
			"display_server": str(_device_profile.get("display_server", "headless")),
			"renderer": method_name,
			"driver": drv_name,
			"graphics_api": drv_name.to_lower(),
			"gpu_device": gpu_name,
			"device": gpu_name,
			"gpu_vendor": str(_device_profile.get("gpu_vendor", "None")),
			"is_headless": is_headless,
			"is_dummy": is_headless or drv_name.to_lower() == "dummy",
			"is_mock_test": false,
			"is_cpu_replay": false,
			"is_software_renderer": not hw_verified,
		},
		"resolution": perf_receipt.get("resolution", {}),
		"frameTiming": {
			"cpu": perf_receipt.get("cpu", {}),
			"gpu": perf_receipt.get("gpu", {}),
			"effectiveFrame": perf_receipt.get("effective_frame", {}),
		},
		"spikes": {
			"frames_observed": int(spikes.get("frames_observed", _measured_frames)),
			"count_over_33ms": int(spikes.get("count_over_33ms", 0)),
			"count_over_50ms": int(spikes.get("count_over_50ms", 0)),
			"unattributed_over_50ms": unattrib_50,
			"rate_per_1000_frames_33ms": float(spikes.get("rate_per_1000_frames_33ms", 0.0)),
			"rate_per_1000_frames_50ms": float(spikes.get("rate_per_1000_frames_50ms", 0.0)),
			"subsystem_attribution": sub_attrib,
			"worst_spike": spikes.get("worst_spike", null),
		},
		"memoryAndNodes": {
			"vram_start_mb": snappedf(_vram_start_mb, 0.01),
			"vram_end_mb": snappedf(_vram_end_mb, 0.01),
			"vram_peak_mb": snappedf(_vram_peak_mb, 0.01),
			"vram_drift_mb": snappedf(_vram_end_mb - _vram_start_mb, 0.01),
			"static_mem_start_mb": snappedf(_static_mem_start_mb, 0.01),
			"static_mem_end_mb": snappedf(_static_mem_end_mb, 0.01),
			"static_mem_peak_mb": snappedf(_static_mem_peak_mb, 0.01),
			"static_mem_drift_mb": snappedf(_static_mem_end_mb - _static_mem_start_mb, 0.01),
			"node_count_start": _node_count_start,
			"node_count_end": _node_count_end,
			"node_count_drift": _node_count_end - _node_count_start,
			"orphan_nodes_start": _orphan_nodes_start,
			"orphan_nodes_end": _orphan_nodes_end,
			"multimesh_nodes": int(scene_stats.get("multimesh_nodes", 0)),
			"multimesh_total_instances": int(scene_stats.get("multimesh_total_instances", 0)),
			"multimesh_visible_instances": int(scene_stats.get("multimesh_visible_instances", 0)),
			"draw_calls": int(end_stats.get("draw_calls", 0)),
			"primitives": int(end_stats.get("primitives", 0)),
		},
		"thermalSteadyState": {
			"status": "ok" if _early_frame_ms.size() > 0 else "unknown",
			"earlyMedianMs": snappedf(early_med, 0.001),
			"lateMedianMs": snappedf(late_med, 0.001),
			"driftMs": drift_ms,
			"driftPct": drift_pct,
			"throttlingDetected": drift_pct > 15.0 and drift_ms > 1.5,
			"windows": _thermal_windows,
		},
		"visualParity": {
			"teardownCrispness": _crispness_audit,
			"allWeatherReadabilityOk": all_weather_ok,
			"wetMirrorGlazeDetected": any_mirror_glaze,
			"duskMaskingDetected": any_dusk_masking,
			"wetNightReadable": bool((_weather_audits.get("wet_night", {}) as Dictionary).get("readability_ok", false)),
			"conditions": _weather_audits,
			"passBudgetVerdict": str(perf_receipt.get("pass_verdict", "fail")),
			"verdictReasons": perf_receipt.get("verdict_reasons", []),
		},
		"routeCoverage": {
			"capitalsVisited": visited_caps,
			"postRoadsVisited": visited_rds,
			"weatherTransitionsVisited": visited_wx,
		},
		"perfCaptureValidation": PerfCaptureScript.validate_receipt(perf_receipt),
	}

	var canonical_text: String = _canonical_json(body)
	var digest_hex: String = _sha256_hex(canonical_text)
	var receipt: Dictionary = body.duplicate(true)
	receipt["sha256"] = digest_hex

	var out_path: String = _write_receipt_json(receipt)
	_teardown()

	print("M4-06 SOAK COMPLETE | run=%s | tier=%s | profile=%s | hardwareVerified=%s | sha256=%s | out=%s" % [
		str(_opts["run"]),
		str(_opts["tier"]),
		str(_opts["profile"]),
		str(hw_verified),
		digest_hex.substr(0, 12),
		out_path,
	])
	quit(0)


func _write_receipt_json(receipt: Dictionary) -> String:
	var base_dir: String = str(_opts.get("out_dir", "user://m4_06_soak")).strip_edges()
	var abs_dir: String = (
		ProjectSettings.globalize_path(base_dir)
		if (base_dir.begins_with("res://") or base_dir.begins_with("user://"))
		else base_dir
	)
	DirAccess.make_dir_recursive_absolute(abs_dir)
	var out_file: String = abs_dir.path_join(RECEIPT_FILENAME)
	var f: FileAccess = FileAccess.open(out_file, FileAccess.WRITE)
	if f != null:
		f.store_string(JSON.stringify(receipt, "  ", true) + "\n")
		f.close()
	return out_file


func _teardown() -> void:
	if _perf_capture != null and is_instance_valid(_perf_capture):
		_perf_capture.call("cleanup")
		if _perf_capture.get_parent() != null:
			_perf_capture.get_parent().remove_child(_perf_capture)
		_perf_capture.free()
	_perf_capture = null
	if _world_root != null and is_instance_valid(_world_root):
		if _world_root.get_parent() != null:
			_world_root.get_parent().remove_child(_world_root)
		_world_root.free()
	_world_root = null
	_world_scene = null
	_camera = null
	_sun_light = null
	_world_env = null
	if _governor != null:
		_governor.clear()
		_governor = null


static func _sha256_hex(text: String) -> String:
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(text.to_utf8_buffer())
	return ctx.finish().hex_encode()


## Deterministic canonical JSON matching Node.js sorted-key JSON.stringify
## so Node verifiers recompute the exact SHA-256 bit-for-bit.
static func _canonical_json(v: Variant) -> String:
	if v == null:
		return "null"
	if v is bool:
		return "true" if bool(v) else "false"
	if v is int:
		return str(int(v))
	if v is float:
		var fv: float = float(v)
		if not is_finite(fv):
			return "0"
		if is_equal_approx(fv, round(fv)) and absf(fv) < 9007199254740991.0:
			return str(int(round(fv)))
		return JSON.stringify(fv)
	if v is String or v is StringName:
		return JSON.stringify(str(v))
	if v is Array:
		var parts: PackedStringArray = PackedStringArray()
		for item: Variant in (v as Array):
			parts.append(_canonical_json(item))
		return "[" + ",".join(parts) + "]"
	if v is Dictionary:
		var d: Dictionary = v as Dictionary
		var keys: Array[String] = []
		for k_v: Variant in d.keys():
			keys.append(str(k_v))
		keys.sort()
		var pairs: PackedStringArray = PackedStringArray()
		for k: String in keys:
			pairs.append(JSON.stringify(k) + ":" + _canonical_json(d[k]))
		return "{" + ",".join(pairs) + "}"
	return JSON.stringify(str(v))
