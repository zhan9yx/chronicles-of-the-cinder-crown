extends Node3D

## Stream a small, disposable projection of the surveyed world. Generation and
## bearing probes use world coordinates, never the camera, graphics tier or LOD.
const Plan = preload("res://scripts/seed_wilderness_composition.gd")
const PILOT := "pilot_port_hydro_megacity"
const BUILDINGS := ["civic", "market", "housing", "watch", "trade", "stable", "farmhouse"]
const CELL_M := 64.0
const SITE_ENTER_M := 250.0
const SITE_LEAVE_M := 310.0
const MAX_JOBS := 2

var _atlas: Dictionary
var _seed_value: int
var _hydrator: RefCounted
var _ground: Callable
var _outside: Callable
var _clearings: Array
var _sections: Array[Dictionary]
var _routes: Dictionary = {}
var _water: Dictionary = {}
var _wave_time := 0.0
var _groups: Dictionary = {}
var _queue: Array[Dictionary] = []
var _sequence := 0
var _revision := -1
var _cell := Vector2i.MAX
var _focus := Vector2.INF
var _tier := ""
var _bounds: Dictionary = {}
var _missing: Dictionary = {}


func configure(atlas: Dictionary, world_seed: int, hydrator: RefCounted, ground: Callable,
		outside: Callable, clearings: Array) -> void:
	_atlas = atlas
	_seed_value = world_seed
	_hydrator = hydrator
	_ground = ground
	_outside = outside
	_clearings = clearings
	_sections = Plan.road_sections(_atlas)
	for section: Dictionary in _sections + Plan.road_sections(_atlas, "rivers"):
		var key := _grid((section.a + section.b) * 0.5)
		if not _routes.has(key):
			_routes[key] = []
		_routes[key].append(section)
	set_process(false)


func _grid(p: Vector2) -> Vector2i:
	return Vector2i((p / CELL_M).floor())


func _process(delta: float) -> void:
	if not _queue.is_empty():
		pump()
	if not _water.is_empty():
		_wave_time += delta
		for mat: ShaderMaterial in _water.values():
			mat.set_shader_parameter("wave_time", _wave_time)


func pump() -> void:
	# A cold GLB decode cannot be preempted. Never start a second expensive
	# operation in the same frame if the first has consumed our time slice.
	var started := Time.get_ticks_usec()
	for n in MAX_JOBS:
		if _queue.is_empty():
			break
		var job: Dictionary = _queue.pop_back()
		var group: Dictionary = _groups[job.group]
		if job.has("route") and is_instance_valid(group.surface):
			group.surface.free()
			group.surface = null
			group.paving = 0
			_water.erase(job.group)
		if job.get("river", false):
			_stream_river(job, group)
		elif job.has("route"):
			_pave(job, group)
		else:
			_mount(job, group)
		if Time.get_ticks_usec() - started >= 1500:
			break
	set_process(not _queue.is_empty() or not _water.is_empty())


func _new_group(key: String, kind: String, center: Vector2, radius: float, lots: Array) -> void:
	var holder := Node3D.new()
	holder.name = key
	holder.set_meta("regional_kind", kind)
	add_child(holder)
	_groups[key] = {"root": holder, "kind": kind, "center": center, "radius": radius,
		"footprints": [], "assets": 0, "buildings": 0, "paving": 0, "rejected": 0,
		"jobs": [], "surface": null}
	for lot: Dictionary in lots:
		var job := lot.duplicate()
		job.group = key
		job.sequence = _sequence
		job.node = null
		_sequence += 1
		_groups[key].jobs.append(job)
		_queue.append(job)


func update_viewer(viewer: Vector3, tier: String, edit_revision: int = 0) -> void:
	if not viewer.is_finite():
		return
	var p := Vector2(viewer.x, viewer.z)
	var next := _grid(p)
	var changed := _tier != tier
	var edited := _revision != edit_revision
	if next == _cell and not changed and not edited and p.distance_squared_to(_focus) < 16.0 * 16.0:
		return
	_revision = edit_revision
	if edited:
		_queue.clear()
	_tier = tier
	_focus = p
	_cell = next
	for key: String in _groups.keys():
		var rec: Dictionary = _groups[key]
		if p.distance_to(rec.center) > float(rec.radius):
			_water.erase(key)
			rec.root.free()
			_groups.erase(key)
			continue
		if edited:
			# Re-probe in the same order, keeping unaffected instances and
			# their collision bodies alive while neighboring jobs are pending.
			rec.footprints.clear()
			rec.rejected = 0
			_queue.append_array(rec.jobs)
		if changed:
			for child: Node3D in rec.root.get_children():
				_visibility(child)
	_queue = _queue.filter(func(job: Dictionary) -> bool: return _groups.has(job.group))
	for site: Dictionary in _atlas.sites:
		if site.id == PILOT or _groups.has(site.id):
			continue
		var center := Vector2(site.x, site.z)
		if p.distance_to(center) <= SITE_ENTER_M:
			_new_group(site.id, site.kind, center, SITE_LEAVE_M, Plan.settlement(site, _sections, _seed_value))
	for z in range(next.y - 2, next.y + 3):
		for x in range(next.x - 2, next.x + 3):
			var key := Vector2i(x, z)
			for section: Dictionary in _routes.get(key, []):
				var mid: Vector2 = (section.a + section.b) * 0.5
				if _groups.has(section.id) or p.distance_to(mid) > 128.0:
					continue
				if section.river:
					_new_group(section.id, "river", mid, 166.0, [section])
					continue
				var tasks := [section]
				if section.marker and not _near_site(mid, 6.0):
					var edge: Vector2 = (section.side_a + section.side_b) * 0.5
					tasks.append({"entry": "c10_rdw_carved_granite_milestone", "point": mid + edge + edge.normalized() * 1.8,
						"role": "marker", "yaw": -section.a.direction_to(section.b).angle()})
				_new_group(section.id, "road", mid, 166.0, tasks)
			_add_wild_cell(key)
	# Order is fixed inside each settlement. A late loading road or feature
	# cannot affect which lot wins a conflict after walking in from another side.
	var weights := {"road": 1, "river": 1, "capital": 2, "town": 2, "wilderness": 3}
	for item: Dictionary in _queue:
		item.priority = weights[_groups[item.group].kind]
		if item.has("route"):
			item.priority = 0 if p.distance_to(_groups[item.group].center) < 50.0 else 2
	_queue.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return a.priority > b.priority if a.priority != b.priority else a.sequence > b.sequence)
	set_process(not _queue.is_empty() or not _water.is_empty())


func _near_site(point: Vector2, margin: float) -> bool:
	for site: Dictionary in _atlas.sites:
		if point.distance_to(Vector2(site.x, site.z)) < float(site.radius_m) + margin:
			return true
	return false


func _near_road(point: Vector2, margin: float) -> bool:
	var cell := _grid(point)
	for z in range(cell.y - 1, cell.y + 2):
		for x in range(cell.x - 1, cell.x + 2):
			for section: Dictionary in _routes.get(Vector2i(x, z), []):
				if section.river:
					continue
				var nearest := Geometry2D.get_closest_point_to_segment(point, section.a, section.b)
				if nearest.distance_to(point) <= margin + maxf(section.side_a.length(), section.side_b.length()):
					return true
	return false


func _add_wild_cell(cell: Vector2i) -> void:
	if not Plan.is_cluster_cell(cell, _seed_value):
		return
	var key := "land_%d_%d" % [cell.x, cell.y]
	var center := (Vector2(cell) + Vector2(0.5, 0.5)) * CELL_M
	if _groups.has(key) or _focus.distance_to(center) > 128.0 or not _outside.call(center):
		return
	if _near_site(center, 24.0) or _near_road(center, 23.0) or not Plan.is_clear(center, 20.0, _clearings, []):
		return
	var sample: Dictionary = _ground.call(center.x, center.y)
	if not Plan.dry_site(sample, 36.0, 0.1):
		return
	var lots := Plan.wild_cluster(cell, _seed_value, sample.biome_id)
	if not lots.is_empty():
		_new_group(key, "wilderness", center, 169.0, lots)


## Reserve even unloaded lots so that changing stream order cannot put a chest,
## camp or tree in a doorway. Rectangles also feed the native placement solver.
func reservations(cell: Vector2i) -> Array:
	var center := (Vector2(cell) + Vector2(0.5, 0.5)) * CELL_M
	var result: Array = []
	for site: Dictionary in _atlas.sites:
		var pos := Vector2(site.x, site.z)
		if site.id == PILOT or pos.distance_to(center) > float(site.radius_m) + 55.0:
			continue
		result.append(_reserve(site.id, pos, Vector2.ONE * float(site.radius_m)))
	for z in range(cell.y - 1, cell.y + 2):
		for x in range(cell.x - 1, cell.x + 2):
			for section: Dictionary in _routes.get(Vector2i(x, z), []):
				var mid: Vector2 = (section.a + section.b) * 0.5
				if mid.distance_to(center) < 76.0:
					var margin := 9.0
					if section.river:
						margin = maxf(section.side_a.length(), section.side_b.length())
					result.append(_reserve(section.id, mid, (section.a - section.b).abs() * 0.5 + Vector2.ONE * margin))
	var key := "land_%d_%d" % [cell.x, cell.y]
	if Plan.is_cluster_cell(cell, _seed_value) and not _near_site(center, 24.0) and not _near_road(center, 23.0):
		result.append(_reserve(key, center, Vector2.ONE * 18.0))
	return result


func _reserve(id: String, pos: Vector2, extent: Vector2) -> Dictionary:
	return {"id": id, "kind": "diorama", "min_x": pos.x - extent.x, "max_x": pos.x + extent.x,
		"min_z": pos.y - extent.y, "max_z": pos.y + extent.y, "min_y": -100.0, "max_y": 500.0}


func _half_bounds(entry: String) -> Vector2:
	if _bounds.has(entry):
		return _bounds[entry]
	var path := "res://assets/catalog/%s.meta.json" % entry
	if not FileAccess.file_exists(path):
		return Vector2.ZERO
	var meta: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	if not meta is Dictionary or meta.get("entryId") != entry or not meta.has("bounds"):
		return Vector2.ZERO
	var lo: Dictionary = meta.bounds.min
	var hi: Dictionary = meta.bounds.max
	var half := Vector2(maxf(absf(lo.x), absf(hi.x)), maxf(absf(lo.z), absf(hi.z)))
	_bounds[entry] = half
	return half


func _bearing(job: Dictionary, half: Vector2, group: Dictionary) -> float:
	var p: Vector2 = job.point
	var radius := half.length()
	if not Plan.is_clear(p, radius, _clearings, []) or _near_road(p, radius + 0.4):
		return NAN
	var x_axis := Vector2.RIGHT.rotated(-job.yaw)
	var z_axis := Vector2.DOWN.rotated(-job.yaw)
	var box := Rect2(p, Vector2.ZERO)
	var heights := PackedFloat32Array()
	var building: bool = job.role in BUILDINGS
	for x in [-1, 0, 1]:
		for z in [-1, 0, 1]:
			var probe: Vector2 = p + x_axis * half.x * x + z_axis * half.y * z
			box = box.expand(probe)
			if not _outside.call(probe):
				return NAN
			var g: Dictionary = _ground.call(probe.x, probe.y)
			if not Plan.dry_site(g, 9.0 if building else 36.0, 0.5 if building else 0.06):
				return NAN
			heights.append(g.height_m)
	heights.sort()
	if heights[8] - heights[0] > (0.34 if building else clampf(radius * 0.4, 0.22, 1.35)):
		return NAN
	var across := x_axis * half.x
	var along := z_axis * half.y
	var footprint := PackedVector2Array([p - across - along, p + across - along,
		p + across + along, p - across + along])
	for previous: Dictionary in group.footprints:
		if previous.box.intersects(box) and not Geometry2D.intersect_polygons(previous.polygon, footprint).is_empty():
			return NAN
	group.footprints.append({"box": box, "polygon": footprint})
	return heights[4]


# A road bend or a fork may cross a plot laid out against the first tangent.
# Search the same town's side streets once, in plan order. Reserve the other
# lots (including unloaded ones) before picking a site. Never roll a new
# address in response to flooding, ground edits or changes in graphics tier.
func _resolve_town_corner(job: Dictionary, group: Dictionary, radius: float) -> void:
	if job.get("surveyed", false):
		return
	job.surveyed = true
	var point: Vector2 = job.point
	if not _near_road(point, radius + 0.4):
		return
	var clearance := PackedVector3Array()
	for other: Dictionary in group.jobs:
		if other.sequence == job.sequence:
			continue
		# Keep the cultivated strips independent of the seasonal plant variant.
		var padding := 2.0
		if other.role in BUILDINGS:
			padding = _half_bounds(other.entry).length() + 1.2
		clearance.append(Vector3(other.point.x, other.point.y, radius + padding))
	var back := Vector2.UP.rotated(-job.yaw)
	for step in range(1, 16):
		for direction: int in [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, 6]:
			var candidate := point + back.rotated(direction * PI / 6.0) * (step * 2.0)
			if _near_road(candidate, radius + 0.4):
				continue
			var clear := true
			for exclusion: Vector3 in clearance:
				if candidate.distance_squared_to(Vector2(exclusion.x, exclusion.y)) < exclusion.z * exclusion.z:
					clear = false
					break
			if clear:
				job.point = candidate
				return


func _mount(job: Dictionary, group: Dictionary) -> void:
	var half := _half_bounds(job.entry)
	if half == Vector2.ZERO or not half.is_finite() or _hydrator == null:
		_missing[job.entry] = true
		return
	if group.kind == "town":
		_resolve_town_corner(job, group, half.length())
	var y := _bearing(job, half, group)
	var building: bool = job.role in BUILDINGS
	if not is_finite(y):
		if is_instance_valid(job.node):
			job.node.free()
			job.node = null
			group.assets -= 1
			if building:
				group.buildings -= 1
		group.rejected += 1
		return
	var point := Vector3(job.point.x, y, job.point.y)
	if is_instance_valid(job.node):
		job.node.position = point
		return
	var transform_m := Transform3D(Basis(Vector3.UP, job.yaw), point)
	var creature: bool = job.role == "pasture" or job.entry in ["c4_wildlife_deer", "c2_fauna_forest_sika_deer"]
	var res: Dictionary = _hydrator.call("hydrate_asset", job.entry, group.root, transform_m, {
		"node_name": "%s_%d" % [job.role, group.assets], "collision": building or job.role == "farm",
		"as_creature": creature, "forbid_temp_fallback": true, "allow_registry_fallback": false})
	var node := res.get("node") as Node3D
	if node == null or not res.get("ok", false):
		_missing[job.entry] = true
		return
	node.set_meta("regional_role", job.role)
	node.set_meta("regional_building", building)
	job.node = node
	group.assets += 1
	if building:
		group.buildings += 1
	_visibility(node)


func _visibility(node: Node3D) -> void:
	var major: bool = node.get_meta("regional_building", false)
	var far := 265.0 if major else (135.0 if node.has_meta("route") else 100.0)
	for mesh: GeometryInstance3D in node.find_children("*", "GeometryInstance3D", true, false):
		mesh.visibility_range_end = far
		mesh.visibility_range_end_margin = 8.0
		if major or _tier.to_lower() in ["high", "ultra"]:
			mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		else:
			mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF


func _pave(section: Dictionary, group: Dictionary) -> void:
	# An indexed course of gravel, stone wheel tracks and verges graded against
	# the same support as the player. Never bridge water or an unsupported gap.
	var mesh_data := SurfaceTool.new()
	mesh_data.begin(Mesh.PRIMITIVE_TRIANGLES)
	var cuts := [-1.0, -0.84, -0.55, -0.33, 0.33, 0.55, 0.84, 1.0]
	var stones := [Color("887960"), Color("ae9670"), Color("978675"), Color("837362"),
		Color("ac9b7d"), Color("887565"), Color("a59577"), Color("776c54")]
	var rows := ceili(section.a.distance_to(section.b) / 1.5)
	var previous := PackedFloat32Array()
	var count := 0
	var triangles := 0
	for row in range(rows + 1):
		var t := float(row) / rows
		var center: Vector2 = section.a.lerp(section.b, t)
		var side: Vector2 = section.side_a.lerp(section.side_b, t)
		var support := PackedFloat32Array()
		for ratio: float in [-1.0, 0.0, 1.0]:
			var pos := center + side * ratio
			var sample: Dictionary = _ground.call(pos.x, pos.y)
			if not _outside.call(pos) or not Plan.dry_site(sample, 26.0, 0.05):
				support.clear()
				break
			support.append(sample.height_m)
		if support.size() != 3:
			previous.clear()
			continue
		var join := not previous.is_empty()
		for col in 3:
			if join and absf(support[col] - previous[col]) > 0.45:
				join = false
		var variation := float((row * 41 + _seed_value) % 13) / 110.0
		for col in cuts.size():
			var r: float = cuts[col]
			var xz := center + side * r
			var y := lerpf(support[1], support[0] if r < 0.0 else support[2], absf(r))
			mesh_data.set_color((stones[col] as Color).darkened(variation).srgb_to_linear())
			mesh_data.set_normal(Vector3.UP)
			mesh_data.add_vertex(Vector3(xz.x, y + 0.028 + (1.0 - absf(r)) * 0.024, xz.y))
			if col > 0 and join:
				var a := count - cuts.size() - 1
				for idx: int in [a, count - 1, count, a, count, a + 1]:
					mesh_data.add_index(idx)
				triangles += 2
			count += 1
		previous = support
	if triangles == 0:
		return
	var material := StandardMaterial3D.new()
	material.vertex_color_use_as_albedo = true
	material.roughness = 0.94
	mesh_data.set_material(material)
	var stone := MeshInstance3D.new()
	stone.name = "GradedRoad"
	stone.mesh = mesh_data.commit()
	stone.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	stone.visibility_range_end = 135.0
	stone.set_meta("route", section.route)
	group.root.add_child(stone)
	group.surface = stone
	group.paving = triangles


## Read-only river rendering. The channel's actual stage and bed come from
## terrain samples. Use a steady open-channel Manning estimate for optical
## advection only. This is not a solver or a source of fluid ledger credits.
func _stream_river(section: Dictionary, group: Dictionary) -> void:
	var mesh_data := SurfaceTool.new()
	mesh_data.begin(Mesh.PRIMITIVE_TRIANGLES)
	var cols := 13
	var rows := ceili(section.a.distance_to(section.b) / 4.0)
	var wet := PackedByteArray()
	var faces := 0
	var first := NAN
	var last := NAN
	var depth_sum := 0.0
	var wet_count := 0
	for row in range(rows + 1):
		var t := float(row) / rows
		var center: Vector2 = section.a.lerp(section.b, t)
		var side: Vector2 = section.side_a.lerp(section.side_b, t)
		for col in cols:
			var ratio := float(col) / (cols - 1) * 2.0 - 1.0
			var pos := center + side * ratio
			var g: Dictionary = _ground.call(pos.x, pos.y)
			var stage := float(g.get("water_surface_y_m", NAN))
			var bed := float(g.get("height_m", NAN))
			var valid: bool = g.get("ok", false) and is_finite(stage) and is_finite(bed) and stage > bed + 0.01
			var depth := stage - bed if valid else 0.0
			var shore := (1.0 - absf(ratio)) * side.length()
			if valid:
				depth_sum += depth
				wet_count += 1
				if col == 6:
					if not is_finite(first):
						first = stage
					last = stage
			var idx := wet.size()
			wet.append(1 if valid else 0)
			mesh_data.set_normal(Vector3.UP)
			mesh_data.set_uv2(Vector2(depth, shore))
			mesh_data.set_color(Color(1.0 - smoothstep(0.0, 2.5, shore), 0, 1, smoothstep(0.0, 0.4, depth)))
			mesh_data.add_vertex(Vector3(pos.x, stage if valid else 0.0, pos.y))
			if col == 0 or row == 0 or not valid:
				continue
			var a := idx - cols - 1
			if wet[a] and wet[idx - 1] and wet[a + 1]:
				for i: int in [a, idx - 1, idx, a, idx, a + 1]:
					mesh_data.add_index(i)
				faces += 2
	if faces == 0 or not is_finite(first):
		return
	var mean_depth := depth_sum / wet_count
	var slope := maxf(0.0, (first - last) / section.a.distance_to(section.b))
	var width: float = section.side_a.length() * 2.0
	var hydraulic_radius := width * mean_depth / (width + 2.0 * mean_depth)
	var speed := pow(hydraulic_radius, 2.0 / 3.0) * sqrt(slope) / 0.046
	var flow: Vector2 = section.a.direction_to(section.b) * speed
	var mat := ShaderMaterial.new()
	mat.shader = preload("res://shaders/river_surface.gdshader")
	mat.set_shader_parameter("use_vertex_shoreline_data", true)
	mat.set_shader_parameter("swe_vel_tex", _uniform_field(Color(flow.x, flow.y, 0.0, 1.0)))
	mat.set_shader_parameter("swe_height_tex", _uniform_field(Color(0.0, mean_depth, 0.0, 1.0)))
	mat.set_shader_parameter("channel_slope_gradient", section.a.direction_to(section.b) * slope)
	mat.set_shader_parameter("bank_bounds_xz", Vector4(-6000, -7000, 6000, 2500))
	mat.set_shader_parameter("wave_time", _wave_time)
	mesh_data.set_material(mat)
	var reach := MeshInstance3D.new()
	reach.name = "RiverReach"
	reach.set_meta("route", section.route)
	reach.set_meta("mean_depth_m", mean_depth)
	reach.mesh = mesh_data.commit()
	reach.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	group.root.add_child(reach)
	group.surface = reach
	_water[section.id] = mat


func _uniform_field(value: Color) -> ImageTexture:
	var field := Image.create(1, 1, false, Image.FORMAT_RGBAF)
	field.fill(value)
	return ImageTexture.create_from_image(field)


func status() -> Dictionary:
	var sites: Array[String] = []
	var assets := 0
	var buildings := 0
	var roads := 0
	var scenes := 0
	var rejected := 0
	for key: String in _groups:
		var group: Dictionary = _groups[key]
		if group.kind in ["capital", "town"] and group.buildings > 0:
			sites.append(key)
		if group.kind == "wilderness" and group.assets > 0:
			scenes += 1
		if group.paving > 0:
			roads += 1
		assets += group.assets
		buildings += group.buildings
		rejected += group.rejected
	return {"site_ids": sites, "active_buildings": buildings, "active_assets": assets,
		"road_sections": roads, "river_sections": _water.size(), "wild_scenes": scenes, "groups": _groups.size(),
		"pending": _queue.size(), "rejected": rejected, "missing": _missing.keys()}
