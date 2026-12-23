extends SubViewportContainer

var _viewport: SubViewport
var _turntable: Node3D
var _model_parent: Node3D
var _asset_id := ""
var _dragging := false


func _ready() -> void:
	stretch = true
	clip_contents = true
	custom_minimum_size.y = 132.0
	_viewport = SubViewport.new()
	_viewport.own_world_3d = true
	_viewport.render_target_update_mode = SubViewport.UPDATE_DISABLED
	add_child(_viewport)
	_turntable = Node3D.new()
	_viewport.add_child(_turntable)
	var world_environment := WorldEnvironment.new()
	var environment := Environment.new()
	environment.background_mode = Environment.BG_COLOR
	environment.background_color = Color("#0b2027")
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color("#d5e9ea")
	environment.ambient_light_energy = 0.64
	world_environment.environment = environment
	_viewport.add_child(world_environment)
	var camera := Camera3D.new()
	camera.projection = Camera3D.PROJECTION_ORTHOGONAL
	camera.size = 2.25
	camera.position = Vector3(0.0, 0.45, 4.0)
	_viewport.add_child(camera)
	camera.look_at(Vector3.ZERO)
	camera.make_current()
	_add_light(Color("#ffe0aa"), 2.0, Vector3(-32.0, -36.0, 0.0))
	_add_light(Color("#a0d4ee"), 1.15, Vector3(-20.0, 132.0, 0.0))
	resized.connect(_request_frame)


func _add_light(tint: Color, energy: float, rotation: Vector3) -> void:
	var light := DirectionalLight3D.new()
	light.light_color = tint
	light.light_energy = energy
	light.rotation_degrees = rotation
	_viewport.add_child(light)


func set_asset(asset_id: String, profile: Dictionary, hydrator: Object) -> bool:
	if not asset_id.is_empty() and asset_id == _asset_id:
		return is_instance_valid(_model_parent)
	clear_asset()
	if asset_id.is_empty():
		return false
	_asset_id = asset_id
	var path := str(profile.get("glb_path", ""))
	var node: Node3D
	if is_instance_valid(hydrator) and hydrator.has_method("hydrate_asset"):
		var options := {"collision": false, "forbid_temp_fallback": true, "glb_path": path}
		if not str(profile.get("meta_path", "")).is_empty():
			options["meta_path"] = profile["meta_path"]
		var result: Dictionary = hydrator.call("hydrate_asset", asset_id, null, Transform3D.IDENTITY, options) as Dictionary
		node = result.get("node", null) as Node3D
	else:
		node = load_local_model(asset_id, path)
	if node == null:
		return false
	var bounds := mesh_bounds(node, Transform3D.IDENTITY)
	if not bounds.has_surface():
		node.free()
		return false
	var presentation := _presentation_basis(profile)
	var oriented := Transform3D(presentation, Vector3.ZERO) * bounds
	var fit := 1.82 / oriented.size.length()
	_model_parent = Node3D.new()
	_model_parent.add_child(node)
	_model_parent.transform = Transform3D(presentation.scaled(Vector3.ONE * fit), -oriented.get_center() * fit)
	_turntable.add_child(_model_parent)
	_turntable.rotation_degrees = Vector3(-6.0, -22.0, -12.0 if str(profile.get("kind", "")) not in ["shield", "crossbow"] else 0.0)
	_request_frame()
	return true


func clear_asset() -> void:
	if is_instance_valid(_model_parent):
		_turntable.remove_child(_model_parent)
		_model_parent.queue_free()
	_model_parent = null
	_asset_id = ""
	_dragging = false
	if is_instance_valid(_viewport):
		_viewport.render_target_update_mode = SubViewport.UPDATE_ONCE


static func find_local_model_path(asset_id: String, path: String) -> String:
	for candidate: String in [path, "res://assets/catalog/%s.glb" % asset_id, "res://assets/catalog/glb/%s.glb" % asset_id]:
		if not candidate.is_empty() and (FileAccess.file_exists(candidate) or ResourceLoader.exists(candidate, "PackedScene")):
			return candidate
	return ""


static func load_local_model(asset_id: String, path: String) -> Node3D:
	path = find_local_model_path(asset_id, path)
	if path.is_empty():
		return null
	if ResourceLoader.exists(path, "PackedScene"):
		var scene := load(path) as PackedScene
		if scene != null:
			return scene.instantiate() as Node3D
	if not FileAccess.file_exists(path):
		return null
	var document := GLTFDocument.new()
	var state := GLTFState.new()
	if document.append_from_file(path, state) == OK:
		return document.generate_scene(state) as Node3D
	return null


static func mesh_bounds(node: Node3D, parent_xform: Transform3D) -> AABB:
	if not node.visible:
		return AABB()
	var local := parent_xform * node.transform
	var bounds := AABB()
	if node is MeshInstance3D and (node as MeshInstance3D).mesh != null:
		bounds = local * (node as MeshInstance3D).get_aabb()
	for child: Node in node.get_children():
		if child is Node3D:
			var child_bounds := mesh_bounds(child as Node3D, local)
			if child_bounds.has_surface():
				bounds = bounds.merge(child_bounds) if bounds.has_surface() else child_bounds
	return bounds


func _presentation_basis(profile: Dictionary) -> Basis:
	var axis := _read_axis(profile.get("axis_m"))
	var face := _read_axis(profile.get("face_m"))
	if str(profile.get("kind", "")) == "crossbow":
		var original_axis := axis
		axis = face
		face = original_axis
	var side := axis.cross(face).normalized()
	if side.length_squared() < 0.5:
		return Basis.IDENTITY
	return Basis(side, axis, side.cross(axis)).transposed()


func _read_axis(raw: Variant) -> Vector3:
	if raw is Vector3:
		return (raw as Vector3).normalized()
	if raw is Array and raw.size() == 3:
		return Vector3(raw[0], raw[1], raw[2]).normalized()
	return Vector3.ZERO


func _request_frame() -> void:
	if is_instance_valid(_viewport) and is_instance_valid(_model_parent) and is_visible_in_tree():
		_viewport.render_target_update_mode = SubViewport.UPDATE_ONCE


func _gui_input(event: InputEvent) -> void:
	if not is_instance_valid(_model_parent):
		return
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:
		_dragging = event.pressed
		accept_event()
	elif event is InputEventMouseMotion and _dragging:
		_turntable.rotation.y += event.relative.x * 0.014
		_turntable.rotation.x = clampf(_turntable.rotation.x + event.relative.y * 0.012, -1.15, 1.15)
		_request_frame()
		accept_event()
