extends SceneTree
## The headless backend has no readable GPU framebuffer. Export the native
## Control tree, TextServer glyphs, camera, lights and bone-attached geometry.
## scripts/engineering/render-r6-studio.mjs replays the meshes offline.

const SIZE := Vector2i(1600, 900)
const Layout = preload("res://tests/headless_export_r6_studio_layout.gd")
var _out: String
var _file: FileAccess
var _stage: SubViewportContainer
var _ui: Control


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var args := OS.get_cmdline_user_args()
	if DisplayServer.get_name() != "headless" or args.size() != 1 or not args[0].is_absolute_path():
		printerr("Requires godot --headless and -- <absolute export directory>")
		quit(1)
		return
	_out = args[0]
	DirAccess.make_dir_recursive_absolute(_out)
	var vp := SubViewport.new()
	vp.size = SIZE
	root.add_child(vp)
	_ui = load("res://scenes/character_customizer.tscn").instantiate()
	vp.add_child(_ui)
	_ui.call("set_viewport_bounds", Vector2(SIZE))
	var opened: Dictionary = _ui.call("open_customizer")
	if not opened.get("ok", false):
		printerr("Creation failed ", opened)
		quit(1)
		return
	_stage = _ui.call("get_studio_stage")
	var ok := true
	for shot: String in ["race", "wardrobe", "mirror"]:
		if shot == "mirror":
			var recipe: Dictionary = _ui.get("draft").get_committed_recipe()
			_ui.call("close_customizer")
			opened = _ui.call("open_customizer", null, "player_hero", null, recipe, "mirror")
			if not opened.get("ok", false):
				printerr("Mirror failed ", opened)
				ok = false
				break
			_ui.call("select_face_tab", "eyes")
		else:
			_ui.call("select_tab", shot)
		if shot == "wardrobe":
			for control_name: String in ["Piece_c11_wda_hum_newsboy_soft_cap", "Swatch_primary_steppe_crimson",
					"Swatch_secondary_steppe_blue", "Zoom_half"]:
				var button := _ui.find_child(control_name, true, false) as Button
				if not button or button.disabled:
					printerr("Missing usable wardrobe control ", control_name)
					ok = false
					break
				button.pressed.emit()
			await process_frame
			var choices := _ui.find_child("Choices", true, false) as ScrollContainer
			choices.scroll_vertical = int(choices.get_v_scroll_bar().max_value)
		_ui.call("set_preview_lighting", "candle" if shot == "wardrobe" else "daylight")
		# The host sets --fixed-fps 60. Let native camera easing, attachments,
		# containers and scrollbar visibility converge before reading them.
		for i in 48:
			await process_frame
		if not _export(shot):
			ok = false
	_ui.call("close_customizer")
	vp.queue_free()
	await process_frame
	await process_frame
	quit(0 if ok else 1)


static func _v(p: Vector3) -> Array:
	return [p.x, p.y, p.z]


static func _rgb(c: Color) -> Array:
	return [c.r, c.g, c.b]


static func _transform(t: Transform3D) -> Array:
	return _v(t.basis.x) + _v(t.basis.y) + _v(t.basis.z) + _v(t.origin)


static func _camera_matrix(t: Transform3D) -> Array:
	return _v(t.basis.x) + [0.0] + _v(t.basis.y) + [0.0] + _v(t.basis.z) + [0.0] + _v(t.origin) + [1.0]


func _buffer(bytes: PackedByteArray) -> Dictionary:
	var offset := _file.get_position()
	_file.store_buffer(bytes)
	return {"off": offset, "count": bytes.size() >> 2}


func _surfaces(mesh: Mesh, owner_node: GeometryInstance3D) -> Array:
	var rows := []
	for i in mesh.get_surface_count():
		var material: Material = owner_node.material_override
		if owner_node is MeshInstance3D:
			material = owner_node.get_active_material(i)
		if material == null:
			material = mesh.surface_get_material(i)
		var channels := mesh.surface_get_arrays(i)
		var mat := {"color": [1, 1, 1], "use_vcol": channels[Mesh.ARRAY_COLOR] != null}
		if material is BaseMaterial3D:
			mat.color = _rgb(material.albedo_color)
			mat.use_vcol = material.vertex_color_use_as_albedo
			if material.emission_enabled:
				mat.emission = _rgb(material.emission * material.emission_energy_multiplier)
		var surface := {"mat": mat, "pos": _buffer(channels[Mesh.ARRAY_VERTEX].to_byte_array())}
		if channels[Mesh.ARRAY_NORMAL] != null:
			surface.nrm = _buffer(channels[Mesh.ARRAY_NORMAL].to_byte_array())
		if channels[Mesh.ARRAY_INDEX] != null:
			surface.idx = _buffer(channels[Mesh.ARRAY_INDEX].to_byte_array())
		if channels[Mesh.ARRAY_COLOR] != null and mat.use_vcol:
			var colors: PackedColorArray = channels[Mesh.ARRAY_COLOR]
			if material is BaseMaterial3D and not material.vertex_color_is_srgb:
				for j in colors.size():
					colors[j] = colors[j].linear_to_srgb()
			surface.col = _buffer(colors.to_byte_array())
		rows.append(surface)
	return rows


func _export(shot: String) -> bool:
	var viewport: SubViewport = _stage.get("viewport_3d")
	var camera: Camera3D = viewport.get_camera_3d()
	var stage_state: Dictionary = _stage.call("snapshot")
	if camera == null or stage_state.get("race_id", "").is_empty() or not stage_state.pose_ok:
		printerr("No active preview ", shot, " ", stage_state)
		return false
	var filename := _out.path_join(shot)
	_file = FileAccess.open(filename + ".bin", FileAccess.WRITE)
	if not _file:
		return false
	var dump := {"array_meshes": [], "multimeshes": []}
	for part: MeshInstance3D in viewport.find_children("*", "MeshInstance3D", true, false):
		if part.is_visible_in_tree() and part.mesh != null:
			dump.array_meshes.append({"node_path": str(viewport.get_path_to(part)),
				"xform": _transform(part.global_transform), "surfaces": _surfaces(part.mesh, part)})
	for batch: MultiMeshInstance3D in viewport.find_children("*", "MultiMeshInstance3D", true, false):
		if not batch.is_visible_in_tree() or batch.multimesh == null:
			continue
		var mm := batch.multimesh
		var transforms := PackedFloat32Array()
		# The dummy RenderingServer cannot read MultiMesh transforms back. Use the
		# exact unmodified matrices supplied to it by the studio set.
		var matrices: Array = batch.get_meta("studio_instances", [])
		if matrices.size() != mm.instance_count:
			printerr("Missing headless instance data ", batch.get_path())
			return false
		for xf: Transform3D in matrices:
			transforms.append_array(PackedFloat32Array(_transform(batch.global_transform * xf)))
		dump.multimeshes.append({"node_path": str(viewport.get_path_to(batch)),
			"xforms": _buffer(transforms.to_byte_array()), "count": mm.instance_count,
			"surfaces": _surfaces(mm.mesh, batch)})
	_file.close()
	var env: WorldEnvironment = viewport.find_children("*", "WorldEnvironment", true, false).front()
	var lights := []
	for light: Light3D in viewport.find_children("*", "Light3D", true, false):
		if not light.is_visible_in_tree():
			continue
		var row := {"name": str(light.name), "color": _rgb(light.light_color), "energy": light.light_energy}
		if light is DirectionalLight3D:
			row.direction = _v(light.global_basis.z.normalized())
			row.angular_size = light.light_angular_distance
			row.shadow = light.shadow_enabled
		elif light is OmniLight3D:
			row.pos = _v(light.global_position)
			row.range = light.omni_range
		lights.append(row)
	var layout := Layout.new()
	var ui_state: Dictionary = _ui.call("get_studio_state")
	var record := {
		"schema": "seed_r6_live_studio_v1", "shot": shot,
		"size": [SIZE.x, SIZE.y], "stage": Layout.bounds(_stage),
		"mode": "mirror" if ui_state.mirror else "creation",
		"tab": ui_state.tab, "framing": stage_state.framing, "lighting": stage_state.lighting,
		"race": stage_state.race_id, "pose": stage_state.pose, "meshes": dump,
		"wardrobe": ui_state.wardrobe, "body": stage_state.body,
		"camera": {"matrix": _camera_matrix(camera.global_transform),
			"eye": _v(camera.global_position), "forward": _v(-camera.global_basis.z),
			"up": _v(camera.global_basis.y), "near": camera.near, "far": camera.far, "fov": camera.fov},
		"lights": lights, "background": _rgb(env.environment.background_color),
		"ambient": _rgb(env.environment.ambient_light_color), "ambient_energy": env.environment.ambient_light_energy,
		"exposure": env.environment.tonemap_exposure,
		"controls": layout.capture(_ui, SIZE, _stage),
	}
	var pixels := FileAccess.open(filename + ".rgba", FileAccess.WRITE)
	pixels.store_buffer(layout.layer.get_data())
	pixels.close()
	var handle := FileAccess.open(filename + ".json", FileAccess.WRITE)
	handle.store_string(JSON.stringify(record))
	handle.close()
	print("R6_STUDIO_CAPTURE ", shot, " stage=", record.stage,
		" meshes=", dump.array_meshes.size(), " controls=", record.controls.size())
	return not dump.array_meshes.is_empty() and not dump.multimeshes.is_empty() and not record.controls.is_empty()
