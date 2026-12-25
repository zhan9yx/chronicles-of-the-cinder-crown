class_name SeedPerfTelemetryCollector
extends RefCounted

## M4-02: Native Godot RenderingServer, Performance, Viewport, VRAM & Scene Collector.
##
## Works cleanly across:
## - Windows Desktop RTX 4060 (Vulkan / D3D12 Forward+)
## - macOS Apple Silicon (Metal Forward+)
## - Linux Desktop (Vulkan Forward+)
## - Headless CLI (`--headless`, Dummy renderer — honestly marks GPU timing unavailable)
##
## Consumes `SeedQualityProfile` for AA / scaling contract resolution.
## Pure `RefCounted`: allocates 0 Nodes and 0 RIDs.

const QualityProfileScript = preload("res://scripts/seed_quality_profile.gd")


static func collect_device_profile(overrides: Dictionary = {}) -> Dictionary:
	var os_name: String = str(overrides.get("os_name", OS.get_name()))
	var disp_name: String = DisplayServer.get_name()
	var is_headless: bool = bool(overrides.get(
		"is_headless",
		OS.has_feature("headless") or disp_name.to_lower() == "headless"
	))
	var has_rd: bool = bool(overrides.get(
		"has_rendering_device",
		RenderingServer.get_rendering_device() != null
	))

	var adapter_name: String = str(overrides.get("gpu_device", ""))
	if adapter_name.is_empty() and RenderingServer.has_method("get_video_adapter_name"):
		adapter_name = str(RenderingServer.call("get_video_adapter_name")).strip_edges()
	if adapter_name.is_empty():
		adapter_name = "Dummy/Headless" if is_headless else "Unknown GPU"

	var adapter_vendor: String = str(overrides.get("gpu_vendor", ""))
	if adapter_vendor.is_empty() and RenderingServer.has_method("get_video_adapter_vendor"):
		adapter_vendor = str(RenderingServer.call("get_video_adapter_vendor")).strip_edges()
	if adapter_vendor.is_empty():
		adapter_vendor = "None" if is_headless else "Unknown"

	var driver_name: String = str(overrides.get("graphics_api", ""))
	if driver_name.is_empty() and RenderingServer.has_method("get_current_rendering_driver_name"):
		driver_name = str(RenderingServer.call("get_current_rendering_driver_name")).strip_edges()
	if driver_name.is_empty():
		driver_name = "dummy" if is_headless else "unknown"

	var api_version: String = str(overrides.get("graphics_api_version", ""))
	if api_version.is_empty() and RenderingServer.has_method("get_video_adapter_api_version"):
		api_version = str(RenderingServer.call("get_video_adapter_api_version")).strip_edges()

	var method_name: String = str(overrides.get("rendering_method", ""))
	if method_name.is_empty() and RenderingServer.has_method("get_current_rendering_method"):
		method_name = str(RenderingServer.call("get_current_rendering_method")).strip_edges()
	if method_name.is_empty():
		method_name = str(ProjectSettings.get_setting("rendering/renderer/rendering_method", "forward_plus")).strip_edges()

	var lower_os: String = os_name.to_lower()
	var lower_drv: String = driver_name.to_lower()
	var platform_class: String = "other"
	if lower_os.contains("win"):
		platform_class = "windows_desktop"
	elif lower_os.contains("mac") or lower_os.contains("osx") or lower_drv.contains("metal"):
		platform_class = "macos_metal"
	elif lower_os.contains("linux"):
		platform_class = "linux_desktop"

	var lower_gpu: String = adapter_name.to_lower()
	var hw_gpu_capable: bool = (not is_headless) and has_rd and (not lower_gpu.contains("dummy")) and (lower_drv != "dummy")
	var rtx_4060_match: bool = lower_gpu.contains("4060") or lower_gpu.contains("rtx 40")

	return {
		"os_name": os_name,
		"platform_class": platform_class,
		"cpu_name": str(overrides.get("cpu_name", OS.get_processor_name())),
		"cpu_count": int(overrides.get("cpu_count", OS.get_processor_count())),
		"engine_version": str(Engine.get_version_info().get("string", "4.7")),
		"display_server": disp_name,
		"gpu_device": adapter_name,
		"gpu_vendor": adapter_vendor,
		"graphics_api": driver_name,
		"graphics_api_version": api_version,
		"rendering_method": method_name,
		"is_headless": is_headless,
		"has_rendering_device": has_rd,
		"hardware_gpu_timing_capable": hw_gpu_capable,
		"rtx_4060_class_match": rtx_4060_match,
	}


static func collect_resolution_and_scaling(
	raw_tier: String,
	viewport: Viewport = null,
	settings: Dictionary = {}
) -> Dictionary:
	var norm_tier: String = QualityProfileScript.normalize_quality_tier(raw_tier)
	var vp_w: int = int(settings.get("viewport_width", 1920))
	var vp_h: int = int(settings.get("viewport_height", 1080))
	var scale_3d: float = float(settings.get("scaling_3d_scale", 1.0))

	if viewport != null and is_instance_valid(viewport):
		if viewport is Window:
			var wsz: Vector2i = (viewport as Window).size
			if wsz.x > 0 and wsz.y > 0 and not settings.has("viewport_width"):
				vp_w = wsz.x
				vp_h = wsz.y
		elif viewport is SubViewport:
			var ssz: Vector2i = (viewport as SubViewport).size
			if ssz.x > 0 and ssz.y > 0 and not settings.has("viewport_width"):
				vp_w = ssz.x
				vp_h = ssz.y
		if not settings.has("scaling_3d_scale"):
			scale_3d = viewport.scaling_3d_scale

	var aa_contract: Dictionary = QualityProfileScript.resolve_aa_contract(norm_tier, scale_3d)
	var eff_scale: float = float(aa_contract["scaling_3d_scale"])
	var int_w: int = maxi(1, int(round(float(vp_w) * eff_scale)))
	var int_h: int = maxi(1, int(round(float(vp_h) * eff_scale)))
	var mode_name: String = str(settings.get("scaling_mode", aa_contract["scaling_3d_mode_name"]))

	if viewport != null and is_instance_valid(viewport) and not settings.has("scaling_mode") and not settings.has("scaling_3d_scale"):
		mode_name = QualityProfileScript.get_scaling_mode_name(int(viewport.scaling_3d_mode))

	return {
		"viewport_resolution": [vp_w, vp_h],
		"internal_resolution": [int_w, int_h],
		"scaling_3d_scale": snappedf(eff_scale, 0.001),
		"scaling_mode": mode_name,
		"is_native_resolution": bool(aa_contract["is_native_resolution"]),
		"aa_mode": str(aa_contract["aa_mode"]),
		"use_taa": bool(aa_contract["use_taa"]),
		"fsr2_enabled": bool(aa_contract["fsr2_enabled"]),
		"msaa_3d": int(aa_contract["msaa_3d"]),
		"double_temporal_aa": bool(aa_contract["double_temporal_aa"]),
	}


## Reads native RenderingServer GPU viewport render time ONLY when hardware GPU timing is active.
## Never fabricates GPU ms from 1000/FPS.
static func probe_native_gpu_frame_ms(viewport: Viewport, device_profile: Dictionary) -> Variant:
	if not bool(device_profile.get("hardware_gpu_timing_capable", false)):
		return "unknown"
	if viewport == null or not is_instance_valid(viewport):
		return "unknown"
	if not RenderingServer.has_method("viewport_get_measured_render_time_gpu"):
		return "unknown"
	var rid: RID = viewport.get_viewport_rid()
	if not rid.is_valid():
		return "unknown"
	if RenderingServer.has_method("viewport_set_measure_render_time"):
		RenderingServer.call("viewport_set_measure_render_time", rid, true)
	var gpu_ms: float = float(RenderingServer.call("viewport_get_measured_render_time_gpu", rid))
	if is_finite(gpu_ms) and gpu_ms > 0.0:
		return snappedf(gpu_ms, 0.001)
	return "unknown"


static func collect_engine_render_and_vram_stats(device_profile: Dictionary, overrides: Dictionary = {}) -> Dictionary:
	var draw_calls: int = int(overrides.get("draw_calls", int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))))
	var primitives: int = int(overrides.get("primitives", int(Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME))))
	var objects_in_frame: int = int(overrides.get("objects_in_frame", int(Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME))))
	var orphan_nodes: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var static_mem_mb: float = snappedf(float(OS.get_static_memory_usage()) / (1024.0 * 1024.0), 0.01)

	var vram_mb: float = 0.0
	var tex_mb: float = 0.0
	var buf_mb: float = 0.0
	if overrides.has("vram_used_mb"):
		vram_mb = maxf(0.0, float(overrides["vram_used_mb"]))
	elif bool(device_profile.get("hardware_gpu_timing_capable", false)):
		var vb: float = float(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED))
		var tb: float = float(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED))
		var bb: float = float(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_BUFFER_MEM_USED))
		vram_mb = snappedf(maxf(0.0, vb) / (1024.0 * 1024.0), 0.01)
		tex_mb = snappedf(maxf(0.0, tb) / (1024.0 * 1024.0), 0.01)
		buf_mb = snappedf(maxf(0.0, bb) / (1024.0 * 1024.0), 0.01)
	if overrides.has("texture_mem_mb"):
		tex_mb = maxf(0.0, float(overrides["texture_mem_mb"]))
	if overrides.has("buffer_mem_mb"):
		buf_mb = maxf(0.0, float(overrides["buffer_mem_mb"]))

	return {
		"draw_calls": maxi(0, draw_calls),
		"primitives": maxi(0, primitives),
		"objects_in_frame": maxi(0, objects_in_frame),
		"vram_used_mb": snappedf(vram_mb, 0.01),
		"texture_mem_mb": snappedf(tex_mb, 0.01),
		"buffer_mem_mb": snappedf(buf_mb, 0.01),
		"static_memory_mb": static_mem_mb,
		"orphan_nodes": orphan_nodes,
	}


## Snapshot-only scene traversal for MultiMesh & visibility_range telemetry.
## Intended for capture boundaries, NEVER inside per-frame hot loops.
static func collect_scene_multimesh_and_visibility_stats(scene_root: Node) -> Dictionary:
	var mm_nodes: int = 0
	var mm_total_instances: int = 0
	var mm_visible_instances: int = 0
	var mesh_nodes: int = 0
	var vis_range_nodes: int = 0
	var vis_fade_nodes: int = 0
	var min_vis_end: float = 0.0
	var max_vis_end: float = 0.0
	var sp_tris: int = 0
	var horizon_tris: int = 0

	if scene_root == null or not is_instance_valid(scene_root):
		return {
			"multimesh_nodes": 0,
			"multimesh_total_instances": 0,
			"multimesh_visible_instances": 0,
			"mesh_instance_nodes": 0,
			"visibility_range_configured_nodes": 0,
			"visibility_range_fade_enabled_nodes": 0,
			"min_visibility_range_end_m": 0.0,
			"max_visibility_range_end_m": 0.0,
			"surface_patch_triangles": 0,
			"horizon_triangles": 0,
		}

	var stack: Array[Node] = [scene_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur == null or not is_instance_valid(cur):
			continue
		if cur.name == "SeedSurfacePatchStreamer" and cur.has_method("get_stats"):
			var st_v: Variant = cur.call("get_stats")
			if st_v is Dictionary:
				sp_tris += int((st_v as Dictionary).get("mesh_triangles", 0))
		if cur is MultiMeshInstance3D:
			var mmi: MultiMeshInstance3D = cur as MultiMeshInstance3D
			mm_nodes += 1
			if mmi.multimesh != null:
				var ic: int = maxi(0, mmi.multimesh.instance_count)
				var vc: int = mmi.multimesh.visible_instance_count if mmi.multimesh.visible_instance_count >= 0 else ic
				mm_total_instances += ic
				mm_visible_instances += maxi(0, vc)
		elif cur is MeshInstance3D:
			mesh_nodes += 1
			var mi: MeshInstance3D = cur as MeshInstance3D
			if _is_horizon_node(mi) and mi.mesh != null:
				horizon_tris += _mesh_triangles(mi.mesh)
		if cur is GeometryInstance3D:
			var gi: GeometryInstance3D = cur as GeometryInstance3D
			if gi.visibility_range_end > 0.0:
				vis_range_nodes += 1
				if min_vis_end <= 0.0 or gi.visibility_range_end < min_vis_end:
					min_vis_end = gi.visibility_range_end
				if gi.visibility_range_end > max_vis_end:
					max_vis_end = gi.visibility_range_end
				if gi.visibility_range_fade_mode != GeometryInstance3D.VISIBILITY_RANGE_FADE_DISABLED:
					vis_fade_nodes += 1
		for child: Node in cur.get_children():
			stack.append(child)

	return {
		"multimesh_nodes": mm_nodes,
		"multimesh_total_instances": mm_total_instances,
		"multimesh_visible_instances": mm_visible_instances,
		"mesh_instance_nodes": mesh_nodes,
		"visibility_range_configured_nodes": vis_range_nodes,
		"visibility_range_fade_enabled_nodes": vis_fade_nodes,
		"min_visibility_range_end_m": snappedf(min_vis_end, 0.01),
		"max_visibility_range_end_m": snappedf(max_vis_end, 0.01),
		"surface_patch_triangles": sp_tris,
		"horizon_triangles": horizon_tris,
	}


static func _is_horizon_node(node: Node) -> bool:
	var cur: Node = node
	while cur != null:
		if cur.has_meta("relief_category") and str(cur.get_meta("relief_category", "")) == "horizon":
			return true
		var n: String = str(cur.name)
		if n == "ContinuousHorizon4Ring" or n.begins_with("HorizonRing"):
			return true
		cur = cur.get_parent()
	return false


static func _mesh_triangles(mesh: Mesh) -> int:
	if mesh == null:
		return 0
	var total: int = 0
	for si: int in range(mesh.get_surface_count()):
		var arrs: Array = mesh.surface_get_arrays(si)
		if arrs.size() > Mesh.ARRAY_INDEX and arrs[Mesh.ARRAY_INDEX] != null and (arrs[Mesh.ARRAY_INDEX] as PackedInt32Array).size() > 0:
			total += (arrs[Mesh.ARRAY_INDEX] as PackedInt32Array).size() / 3
		elif arrs.size() > Mesh.ARRAY_VERTEX and arrs[Mesh.ARRAY_VERTEX] != null:
			total += (arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array).size() / 3
	return total
