class_name SpikeMain
extends Node3D

@onready var world_env: WorldEnvironment = $WorldEnvironment
@onready var sun_light: DirectionalLight3D = $SunLight
@onready var camera: SpikeCamera = $SpikeCamera
@onready var mpm_controller: FluidMPMController = $FluidMPMController
@onready var waterwheel_rig: WaterwheelRig = $WaterwheelRig
@onready var bucket_controller: BucketController = $BucketController
@onready var sluice_gate_body: AnimatableBody3D = $Environment/SluiceGate
@onready var waterfall_fog_volume: FogVolume = $WaterfallMistFog
@onready var splash_particles: GPUParticles3D = $WaterfallSplashParticles
@onready var hud_label: Label = $HudLayer/HudPanel/HudLabel
@onready var stone_trough_root: Node3D = $Environment/StoneTrough

var _compositor_effect: FluidCompositorEffect = null
var _fluid_effect_enabled: bool = true
var _compositor_epoch: int = 0
var _last_viewport_size: Vector2i = Vector2i.ZERO
var _crates: Array[RigidBody3D] = []
var _sluice_open: bool = true
var _fog_enabled: bool = true
var _sluice_closed_y: float = 6.52
var _sluice_open_y: float = 7.45
var _loaded_glb_names: PackedStringArray = PackedStringArray()
var _asset_status_text: String = "程序化回退网格"
var _snapshot_dir: String = ""
var _snapshot_running: bool = false


func _ready() -> void:
	_setup_compositor_effect()
	_setup_splash_particles()
	_spawn_dynamic_crates()
	_load_spike_glb_assets()

	if mpm_controller != null:
		mpm_controller.bind_scene_actors(waterwheel_rig, bucket_controller, _compositor_effect, _crates)
		mpm_controller.set_sluice_open(_sluice_open)

	if camera != null:
		camera.water_ball_requested.connect(_on_water_ball_requested)
		camera.sluice_toggle_requested.connect(_on_sluice_toggle_requested)
		camera.fog_toggle_requested.connect(_on_fog_toggle_requested)

	var vp: Viewport = get_viewport()
	if vp != null:
		_last_viewport_size = Vector2i(vp.get_visible_rect().size)
		if not vp.size_changed.is_connected(_on_viewport_size_changed):
			vp.size_changed.connect(_on_viewport_size_changed)

	if not tree_exiting.is_connected(_teardown_compositor_effect):
		tree_exiting.connect(_teardown_compositor_effect)

	_snapshot_dir = _parse_snapshot_dir_arg()
	if not _snapshot_dir.is_empty():
		_run_snapshot_sequence()


func _exit_tree() -> void:
	var vp: Viewport = get_viewport()
	if vp != null and vp.size_changed.is_connected(_on_viewport_size_changed):
		vp.size_changed.disconnect(_on_viewport_size_changed)
	_teardown_compositor_effect()
	if mpm_controller != null:
		mpm_controller.cleanup()


func toggle_fluid_effect(enabled: bool) -> void:
	if enabled == _fluid_effect_enabled and ((enabled and _compositor_effect != null) or (not enabled and _compositor_effect == null)):
		return
	if not enabled:
		_teardown_compositor_effect()
		_fluid_effect_enabled = false
		return

	_fluid_effect_enabled = true
	if _compositor_effect == null:
		_setup_compositor_effect()
		if mpm_controller != null:
			mpm_controller.bind_scene_actors(waterwheel_rig, bucket_controller, _compositor_effect, _crates)


func notify_resolution_changed(new_size: Vector2i) -> void:
	if new_size.x <= 0 or new_size.y <= 0:
		return
	if new_size == _last_viewport_size:
		return
	_last_viewport_size = new_size
	if _compositor_effect != null:
		var screen_gen: int = _compositor_effect.get_screen_generation()
		if screen_gen > 0:
			_compositor_effect.retire(screen_gen)


func get_rd_lifetime_counts() -> Dictionary:
	if _compositor_effect != null:
		return _compositor_effect.get_lifetime_counts()
	return {
		"pipeline": 0,
		"uniform_set": 0,
		"shader": 0,
		"sampler": 0,
		"texture": 0,
		"buffer": 0,
		"total": 0,
		"generations": 0,
		"allocated_total": 0,
		"freed_total": 0,
		"borrowed_tracked": 0,
	}


func get_compositor_effect() -> FluidCompositorEffect:
	return _compositor_effect


func is_fluid_effect_enabled() -> bool:
	return _fluid_effect_enabled and _compositor_effect != null


func _on_viewport_size_changed() -> void:
	var vp: Viewport = get_viewport()
	if vp == null:
		return
	var next_size: Vector2i = Vector2i(vp.get_visible_rect().size)
	notify_resolution_changed(next_size)


func _teardown_compositor_effect() -> void:
	# 1. Explicitly unbind CompositorEffect from WorldEnvironment before retiring RIDs
	if world_env != null and world_env.compositor != null:
		var empty_effects: Array[CompositorEffect] = []
		world_env.compositor.compositor_effects = empty_effects
		world_env.compositor = null

	# 2. Detach from MPM controller so no new particle buffer updates target the retired effect
	if mpm_controller != null:
		mpm_controller.bind_scene_actors(waterwheel_rig, bucket_controller, null, _crates)

	# 3. Retire by generation and run cleanup in dependency-reverse order
	if _compositor_effect != null:
		var screen_gen: int = _compositor_effect.get_screen_generation()
		if screen_gen > 0:
			_compositor_effect.retire(screen_gen)
		var static_gen: int = _compositor_effect.get_static_generation()
		if static_gen > 0:
			_compositor_effect.retire(static_gen)
		_compositor_effect.cleanup()
		_compositor_effect = null


func _parse_snapshot_dir_arg() -> String:
	var arg_lists: Array[PackedStringArray] = [
		OS.get_cmdline_user_args(),
		OS.get_cmdline_args()
	]
	for args: PackedStringArray in arg_lists:
		for i: int in range(args.size()):
			var token: String = args[i]
			if token == "--snapshot-dir" and i + 1 < args.size():
				return args[i + 1].strip_edges()
			if token.begins_with("--snapshot-dir="):
				return token.substr("--snapshot-dir=".length()).strip_edges()
	return ""


func _run_snapshot_sequence() -> void:
	if _snapshot_running:
		return
	_snapshot_running = true

	var target_dir: String = _snapshot_dir
	if target_dir.begins_with("res://") or target_dir.begins_with("user://"):
		target_dir = ProjectSettings.globalize_path(target_dir)
	var mk_err: Error = DirAccess.make_dir_recursive_absolute(target_dir)
	if mk_err != OK and mk_err != ERR_ALREADY_EXISTS:
		push_error("SpikeMain: Failed to create snapshot directory: " + target_dir)
		get_tree().quit(1)
		return

	# Warm up waterfall, waterwheel rotation, and trough inflow
	for _frame: int in range(90):
		await get_tree().process_frame

	var shots: Array[Dictionary] = [
		{"preset": 1, "file": "01_overview.png"},
		{"preset": 2, "file": "02_waterfall_side.png"},
		{"preset": 3, "file": "03_waterwheel.png"},
		{"preset": 4, "file": "04_trough_bucket.png"}
	]

	for shot: Dictionary in shots:
		if camera != null:
			camera.apply_preset(int(shot["preset"]))
		for _settle: int in range(4):
			await get_tree().process_frame
		await RenderingServer.frame_post_draw
		var vp: Viewport = get_viewport()
		if vp != null and vp.get_texture() != null:
			var img: Image = vp.get_texture().get_image()
			if img != null:
				var out_path: String = target_dir.path_join(str(shot["file"]))
				var save_err: Error = img.save_png(out_path)
				if save_err != OK:
					push_error("SpikeMain: Failed to save snapshot: " + out_path)

	await get_tree().process_frame
	get_tree().quit(0)


func _setup_compositor_effect() -> void:
	if world_env == null:
		return
	_compositor_epoch += 1
	var comp: Compositor = Compositor.new()
	_compositor_effect = FluidCompositorEffect.new()
	if sun_light != null:
		_compositor_effect.sun_direction = sun_light.global_transform.basis.z.normalized()
	_compositor_effect.set_fog_enabled(_fog_enabled)
	var effects: Array[CompositorEffect] = [_compositor_effect]
	comp.compositor_effects = effects
	world_env.compositor = comp
	_fluid_effect_enabled = true


func _setup_splash_particles() -> void:
	if splash_particles == null:
		return
	var proc: ShaderMaterial = ShaderMaterial.new()
	proc.shader = load("res://shaders/seed_particles.gdshader") as Shader
	proc.set_shader_parameter("emit_direction", Vector3(0.45, 1.0, 0.0).normalized())
	proc.set_shader_parameter("spread_rad", deg_to_rad(48.0))
	proc.set_shader_parameter("initial_velocity_min", 1.4)
	proc.set_shader_parameter("initial_velocity_max", 3.8)
	proc.set_shader_parameter("gravity", Vector3(0.0, -7.2, 0.0))
	proc.set_shader_parameter("scale_min", 0.04)
	proc.set_shader_parameter("scale_max", 0.14)
	proc.set_shader_parameter("spawn_radius", 0.55)
	proc.set_shader_parameter("collision_bounce", 0.35)
	proc.set_shader_parameter("collision_friction", 0.25)
	proc.set_shader_parameter("base_color", Color(0.86, 0.94, 0.99, 0.58))
	splash_particles.process_material = proc

	var quad: QuadMesh = QuadMesh.new()
	quad.size = Vector2(0.18, 0.18)
	var mat: StandardMaterial3D = StandardMaterial3D.new()
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
	mat.albedo_color = Color(0.88, 0.96, 1.0, 0.45)
	quad.material = mat
	splash_particles.draw_pass_1 = quad
	splash_particles.amount = 220
	splash_particles.lifetime = 1.35
	splash_particles.emitting = _sluice_open


func _spawn_dynamic_crates() -> void:
	var crate_positions: Array[Vector3] = [
		Vector3(3.65, 0.52, 1.65),
		Vector3(4.15, 0.52, 0.85),
		Vector3(3.65, 1.24, 1.65),
		Vector3(4.05, 0.52, -1.25)
	]

	var crate_mat: StandardMaterial3D = StandardMaterial3D.new()
	crate_mat.albedo_color = Color(0.58, 0.40, 0.22)
	crate_mat.roughness = 0.80

	var crate_root: Node3D = Node3D.new()
	crate_root.name = "DynamicCrates"
	add_child(crate_root)

	for i: int in range(crate_positions.size()):
		var body: RigidBody3D = RigidBody3D.new()
		body.name = "WoodenCrate_%d" % i
		body.mass = 4.2
		body.position = crate_positions[i]
		body.linear_damp = 0.12
		body.angular_damp = 0.18

		var mesh_inst: MeshInstance3D = MeshInstance3D.new()
		var box: BoxMesh = BoxMesh.new()
		box.size = Vector3(0.68, 0.68, 0.68)
		mesh_inst.mesh = box
		mesh_inst.material_override = crate_mat
		body.add_child(mesh_inst)

		var col: CollisionShape3D = CollisionShape3D.new()
		var col_box: BoxShape3D = BoxShape3D.new()
		col_box.size = box.size
		col.shape = col_box
		body.add_child(col)

		crate_root.add_child(body)
		_crates.append(body)


func _load_spike_glb_assets() -> void:
	var dir_path: String = "res://assets/spike"
	if not DirAccess.dir_exists_absolute(dir_path):
		_asset_status_text = "未检测到 assets/spike/*.glb (已启用程序化回退)"
		return

	var dir: DirAccess = DirAccess.open(dir_path)
	if dir == null:
		_asset_status_text = "资产目录不可读 (已启用程序化回退)"
		return

	var glb_files: Array[String] = []
	dir.list_dir_begin()
	var fname: String = dir.get_next()
	while not fname.is_empty():
		if not dir.current_is_dir() and fname.to_lower().ends_with(".glb"):
			glb_files.append(fname)
		fname = dir.get_next()
	dir.list_dir_end()
	glb_files.sort()

	if glb_files.is_empty():
		_asset_status_text = "assets/spike 暂无 .glb 文件 (已启用程序化回退)"
		return

	var loaded_count: int = 0
	for file_name: String in glb_files:
		var full_path: String = dir_path.path_join(file_name)
		var scene_node: Node3D = _load_glb_node(full_path)
		if scene_node == null:
			continue
		var lower: String = file_name.to_lower()
		if lower.contains("wheel"):
			waterwheel_rig.attach_external_mesh(scene_node)
		elif lower.contains("bucket"):
			bucket_controller.attach_external_mesh(scene_node)
		elif lower.contains("trough"):
			_attach_trough_mesh(scene_node)
		elif lower.contains("fountain") or lower.contains("courtyard"):
			scene_node.position = Vector3(-3.1, 6.02, -2.1)
			scene_node.scale = Vector3(0.42, 0.42, 0.42)
			add_child(scene_node)
		elif lower.contains("wolf") or lower.contains("fam"):
			scene_node.position = Vector3(2.8, 0.22, -2.35)
			scene_node.rotation_degrees = Vector3(0.0, -35.0, 0.0)
			add_child(scene_node)
		else:
			scene_node.position = Vector3(-2.6, 6.0, 2.2)
			add_child(scene_node)
		_loaded_glb_names.append(file_name)
		loaded_count += 1

	if loaded_count > 0:
		_asset_status_text = "已加载 %d 个 GLB: %s" % [loaded_count, ", ".join(_loaded_glb_names)]
	else:
		_asset_status_text = "GLB 加载失败 (已启用程序化回退)"


func _load_glb_node(res_path: String) -> Node3D:
	if ResourceLoader.exists(res_path):
		var res: Resource = ResourceLoader.load(res_path)
		if res is PackedScene:
			var inst: Node = (res as PackedScene).instantiate()
			if inst is Node3D:
				return inst as Node3D

	var abs_path: String = ProjectSettings.globalize_path(res_path)
	if not FileAccess.file_exists(abs_path):
		return null

	var gltf_doc: GLTFDocument = GLTFDocument.new()
	var gltf_state: GLTFState = GLTFState.new()
	var err: Error = gltf_doc.append_from_file(abs_path, gltf_state)
	if err != OK:
		return null
	var root_node: Node = gltf_doc.generate_scene(gltf_state)
	if root_node is Node3D:
		return root_node as Node3D
	if root_node != null:
		root_node.queue_free()
	return null


func _attach_trough_mesh(mesh_root: Node3D) -> void:
	if stone_trough_root == null or mesh_root == null:
		return
	var proc_node: Node = stone_trough_root.get_node_or_null("ProceduralTrough")
	if proc_node is Node3D:
		(proc_node as Node3D).visible = false
	stone_trough_root.add_child(mesh_root)


func _on_water_ball_requested(origin: Vector3, direction: Vector3) -> void:
	mpm_controller.spawn_water_ball(origin, direction)


func _on_sluice_toggle_requested() -> void:
	_sluice_open = not _sluice_open
	mpm_controller.set_sluice_open(_sluice_open)
	if splash_particles != null:
		splash_particles.emitting = _sluice_open


func _on_fog_toggle_requested() -> void:
	_fog_enabled = not _fog_enabled
	if world_env != null and world_env.environment != null:
		world_env.environment.volumetric_fog_enabled = _fog_enabled
	if waterfall_fog_volume != null:
		waterfall_fog_volume.visible = _fog_enabled
	if _compositor_effect != null:
		_compositor_effect.set_fog_enabled(_fog_enabled)


func _physics_process(delta: float) -> void:
	if sluice_gate_body != null:
		var target_y: float = _sluice_open_y if _sluice_open else _sluice_closed_y
		var pos: Vector3 = sluice_gate_body.position
		pos.y = lerpf(pos.y, target_y, clampf(delta * 6.0, 0.0, 1.0))
		sluice_gate_body.position = pos


func _process(_delta: float) -> void:
	if hud_label == null or mpm_controller == null:
		return
	var t: Dictionary = mpm_controller.get_telemetry()
	var fps: int = Engine.get_frames_per_second()
	var sluice_str: String = "开启" if bool(t["sluice_open"]) else "关闭"
	var fog_str: String = "开启" if _fog_enabled else "关闭"
	var bucket_str: String = bucket_controller.get_state_label() if bucket_controller != null else ""
	var cam_str: String = camera.get_preset_label() if camera != null else ""

	hud_label.text = (
		"Godot 4.7 真物理流体 Vertical Slice Spike (MLS-MPM + SSFR + Jolt)\n" +
		"FPS: %d | 活跃粒子: %d / %d | 镜头: %s\n" % [fps, int(t["active_particles"]), int(t["max_particles"]), cam_str] +
		"水车转矩: %.2f N*m | 角速度: %.2f rad/s | 累计圈数: %.2f | 功率: %.1f W\n" % [
			float(t["wheel_torque_nm"]),
			float(t["wheel_omega_rad_s"]),
			float(t["wheel_revolutions"]),
			float(t["wheel_power_w"])
		] +
		"木桶水量: %.2f L | 石槽水量: %.2f L | 溢流累计: %.2f L | 木桶状态: %s\n" % [
			float(t["bucket_volume_l"]),
			float(t["trough_volume_l"]),
			float(t["overflow_volume_l"]),
			bucket_str
		] +
		"水闸(G): %s | 体积雾(V): %s | 资产: %s\n" % [sluice_str, fog_str, _asset_status_text] +
		"账本后端: %s\n" % [str(t["ledger_status"])] +
		"操作: WASD移动 / 右键旋转 / 滚轮缩放 | 1-4预设机位 | Q接水 E提桶 R倒水 | F发射水球 G水闸 V雾效"
	)
