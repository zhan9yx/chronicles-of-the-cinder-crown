extends RefCounted

const Layout = preload("res://scripts/seed_ecotone_layout.gd")
const Plan = preload("res://scripts/seed_wilderness_composition.gd")
const WorldPool = preload("res://scripts/seed_world_asset_pool.gd")
const ENTER_M := [460.0, 155.0]
const LEAVE_M := [548.0, 220.0]
const TIER_LODS := {"low": 2, "medium": 1, "high": 0, "ultra": 0}
const MAX_PROBES_PER_STEP := 48

var _host: Node3D
var _root: Node3D
var _hydrator: RefCounted
var _outside: Callable
var _blocked: Callable
var _layout := Layout.new()
var _asset_pool: WorldPool
var _world_seed: int
var _groups: Array = [[], []]
var _parts: Dictionary = {}
var _patches: Dictionary = {}
var _queue: Array[Vector3i] = []
var _towns := PackedVector2Array()
var _plantings: Dictionary = {}
var _focus: Vector2
var _tier := ""
var _revision := -1
var _missing: Dictionary = {}


func configure(host: Node3D, atlas: Dictionary, seed_value: int, hydrator: RefCounted,
		ground: Callable, outside: Callable, blocked: Callable, climate: Callable,
		plantings: Array[Dictionary], pool: WorldPool = null) -> void:
	clear()
	_host = host
	_hydrator = hydrator
	_asset_pool = pool if pool != null else WorldPool.shared()
	_world_seed = seed_value
	_outside = outside
	_blocked = blocked
	_layout.configure(atlas, seed_value, climate if climate.is_valid() else ground)
	_parts.clear()
	_groups = [[], []]
	_plantings.clear()
	_missing.clear()
	_towns.clear()
	for site: Dictionary in atlas.get("sites", []):
		if site.kind == "town":
			_towns.append(Vector2(site.x, site.z))
	for planting: Dictionary in plantings:
		var cell := Layout.cell_of(planting.point)
		var key := Vector3i(cell.x, cell.y, 0 if planting.role == "orchard" else 1)
		if not _plantings.has(key):
			_plantings[key] = []
		_plantings[key].append(planting)
	_read_world_pool()


func _read_world_pool() -> void:
	if _hydrator == null or not _hydrator.has_method("get_formal_asset_metadata"):
		return
	var groups := {}
	# These three query routes consume the current dry support and batching
	# contracts. Road, water, stamps and macro generators use other consumers.
	for route: Array in [["flora", "ecology_cluster"], ["biome_wonder", "ecology_cluster"],
			["biome_wonder", "embedded_landmark"]]:
		var query := {"category": route[0], "mode": route[1], "surface": "ground", "alignment": "upright"}
		for row: Dictionary in _asset_pool.query_candidates(query):
			var entry := _mesh_entry(row)
			if entry.is_empty():
				continue
			var tags: Dictionary = row.world
			if "wilderness" in tags.zones or "universal" in tags.zones:
				_add_group_entry(groups, query, tags, entry, "wilderness", "")
			if route[1] == "ecology_cluster" and "rural_outskirts" in tags.zones:
				match tags.role:
					"tree":
						_add_group_entry(groups, query, tags, entry, "rural_outskirts", "orchard")
					"shrub":
						_add_group_entry(groups, query, tags, entry, "rural_outskirts", "hedge")
	var keys := groups.keys()
	keys.sort()
	for key: String in keys:
		var group: Dictionary = groups[key]
		_groups[group.layer].append(group)


func _mesh_entry(row: Dictionary) -> Dictionary:
	var id: String = row.assetId
	var meta: Dictionary = _hydrator.call("get_formal_asset_metadata", id)
	var rejection := _asset_pool.bake_rejection(row, meta)
	if not rejection.is_empty():
		_missing[id] = rejection
		return {}
	# The generic exporter may keep a single mesh to meet a file size cap.
	# Its sidecar still lists all candidate LODs, not just the resident one.
	if meta.get("lodDowngradeReason"):
		_missing[id] = "incomplete_streaming_lods"
		return {}
	var min_bound: Dictionary = meta.get("bounds", {}).get("min", {})
	var max_bound: Dictionary = meta.get("bounds", {}).get("max", {})
	if not min_bound.has_all(["x", "y", "z"]) or not max_bound.has_all(["x", "z"]):
		_missing[id] = "missing_support_bounds"
		return {}
	var min_y := float(min_bound.y)
	var rect := Rect2(Vector2(float(min_bound.x), float(min_bound.z)),
		Vector2(float(max_bound.x) - float(min_bound.x), float(max_bound.z) - float(min_bound.z)))
	if (not is_finite(min_y) or not rect.position.is_finite() or not rect.size.is_finite()
			or rect.size.x <= 0.0 or rect.size.y <= 0.0):
		_missing[id] = "invalid_support_bounds"
		return {}
	var size := Vector3(row.boundsM[0], row.boundsM[1], row.boundsM[2])
	var lod_vertices := [0, 0, 0]
	for lod: Dictionary in meta.get("lods", []):
		var index := ["LOD0", "LOD1", "LOD2"].find(lod.get("name", ""))
		if index >= 0:
			lod_vertices[index] = int(lod.get("vertexCount", 0))
	return {"id": id, "category": row.category, "min_y": min_y, "size": size,
		"rect": rect, "lod_vertices": lod_vertices}


func _add_group_entry(groups: Dictionary, query: Dictionary, tags: Dictionary,
		entry: Dictionary, zone: String, cultivated: String) -> void:
	var placement: Dictionary = tags.placement
	var landmark: bool = query.mode == "embedded_landmark"
	var tall: bool = entry.size.y >= 2.5
	var layer := 0 if landmark or tall or cultivated == "orchard" else 1
	if cultivated == "hedge":
		layer = 1
	var spacing := float(placement.minSpacingM) if placement.minSpacingM != null else 0.0
	var step := Layout.grid_step(entry.size, spacing)
	var key := "%s/%s/%s/%s/%d/%d" % [query.category, query.mode, tags.role, cultivated, layer, step]
	if not groups.has(key):
		var filters := query.duplicate()
		filters.merge({"role": tags.role, "zone": zone})
		groups[key] = {"key": key, "query": filters, "layer": layer, "step": step,
			"landmark": landmark, "cultivated": cultivated, "role": tags.role,
			"salt": key.hash() & 0x7fffffff, "entries": {}, "biomes": {}}
	var group: Dictionary = groups[key]
	var candidate := entry.duplicate()
	var default_slope := 25.0 if not cultivated.is_empty() else (39.0 if layer == 0 else 35.0)
	candidate.max_slope = minf(default_slope, float(placement.slopeMaxDeg)) if placement.slopeMaxDeg != null else default_slope
	candidate.spacing = spacing
	candidate.rooted = tags.integration.baseProfile == "root"
	group.entries[entry.id] = candidate
	for biome: String in tags.biomes:
		if not group.biomes.has(biome):
			group.biomes[biome] = PackedStringArray()
		var ids: PackedStringArray = group.biomes[biome]
		ids.append(entry.id)
		group.biomes[biome] = ids


func enabled() -> bool:
	return not _groups[0].is_empty() or not _groups[1].is_empty()


func clear() -> void:
	if is_instance_valid(_root):
		_root.free()
	_root = null
	_patches.clear()
	_queue.clear()
	_revision = -1


func _patch_distance(key: Vector3i) -> float:
	var center := (Vector2(key.x, key.y) + Vector2(0.5, 0.5)) * Layout.CELL_M
	return _focus.distance_to(center)


func update(focus: Vector2, tier: String, revision: int) -> void:
	if not enabled():
		return
	if not _outside.call(focus) and not _outside.call(focus + Vector2(415.0, 0.0)) \
			and not _outside.call(focus - Vector2(415.0, 0.0)) \
			and not _outside.call(focus + Vector2(0.0, 415.0)) \
			and not _outside.call(focus - Vector2(0.0, 415.0)):
		clear()
		return
	_focus = focus
	_tier = tier.to_lower()
	if _revision != revision:
		clear()
		_revision = revision
	_layout.trim(focus, LEAVE_M[0] + Layout.CELL_M * 2.0)
	for key: Vector3i in _patches.keys():
		var patch: Dictionary = _patches[key]
		if _patch_distance(key) > LEAVE_M[key.z]:
			patch.root.free()
			_patches.erase(key)
			continue
		var distance := _patch_distance(key)
		for id: String in patch.batches:
			var batch: Dictionary = patch.batches[id]
			if _batch_lod(batch, distance) != batch.lod:
				patch.refresh[id] = true
			else:
				patch.refresh.erase(id)
				_set_visible_count(batch, distance)
		if not patch.refresh.is_empty() and not _queue.has(key):
			_queue.append(key)
	_queue = _queue.filter(func(key: Vector3i) -> bool: return _patches.has(key))
	var origin := Layout.cell_of(focus)
	var reach := ceili(ENTER_M[0] / Layout.CELL_M)
	for y in range(origin.y - reach, origin.y + reach + 1):
		for x in range(origin.x - reach, origin.x + reach + 1):
			for layer in _groups.size():
				var key := Vector3i(x, y, layer)
				if not _groups[layer].is_empty() and not _patches.has(key) and _patch_distance(key) <= ENTER_M[layer]:
					_new_patch(key)
	_queue.sort_custom(func(a: Vector3i, b: Vector3i) -> bool:
		# Frame the near settlement first, then fill sparse distant silhouettes.
		var da := _patch_distance(a) + (40.0 if a.z == 1 else 0.0)
		var db := _patch_distance(b) + (40.0 if b.z == 1 else 0.0)
		if not is_equal_approx(da, db):
			return da > db
		if a.x != b.x:
			return a.x > b.x
		if a.y != b.y:
			return a.y > b.y
		return a.z > b.z)


func _new_patch(key: Vector3i) -> void:
	if not is_instance_valid(_root):
		_root = Node3D.new()
		_root.name = "Ecotone"
		_host.add_child(_root)
	var holder := Node3D.new()
	holder.name = "Patch_%d_%d_%d" % [key.x, key.y, key.z]
	holder.position = Vector3(key.x * Layout.CELL_M, 0.0, key.y * Layout.CELL_M)
	_root.add_child(holder)
	var origin := Vector2(key.x, key.y) * Layout.CELL_M
	_patches[key] = {"root": holder, "origin": origin,
		"groups": _groups[key.z], "group_index": 0, "index": 0, "rows": {}, "build_ids": [],
		"batches": {}, "taken": {}, "max_spacing": 0.0, "palettes": {}, "refresh": {},
		"planned": false, "waiting_support": false}
	_queue.append(key)


func has_pending() -> bool:
	return not _queue.is_empty()


func step(deadline_usec: int, sample_ground: Callable, allow_blocking: bool) -> void:
	if _queue.is_empty():
		return
	var key: Vector3i = _queue.back()
	var patch: Dictionary = _patches[key]
	if not patch.planned:
		patch.waiting_support = false
		for i in MAX_PROBES_PER_STEP:
			if patch.group_index == patch.groups.size():
				patch.planned = true
				patch.build_ids = patch.rows.keys()
				patch.build_ids.sort()
				break
			_plan_next(key, patch, sample_ground)
			if patch.waiting_support or Time.get_ticks_usec() >= deadline_usec:
				return
	if not patch.build_ids.is_empty():
		var key_id: String = patch.build_ids.back()
		var batch: Dictionary = patch.rows[key_id]
		var id: String = batch.entry.id
		if not allow_blocking and not _parts.has(id) and _hydrator.has_method("prepare_visual_asset") \
				and not bool(_hydrator.call("prepare_visual_asset", id)):
			return
		patch.build_ids.pop_back()
		batch.poses.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return a.rank < b.rank)
		batch.nodes = []
		batch.lod = -1
		batch.visible_count = -1
		patch.batches[key_id] = batch
		_set_batch_view(patch, key_id, _patch_distance(key))
		return
	if not patch.refresh.is_empty():
		var id: String = patch.refresh.keys()[0]
		patch.refresh.erase(id)
		_set_batch_view(patch, id, _patch_distance(key))
		return
	if patch.planned:
		patch.rows.clear()
		patch.taken.clear()
		patch.palettes.clear()
		_queue.pop_back()


func _plan_next(key: Vector3i, patch: Dictionary, sample_ground: Callable) -> void:
	var group: Dictionary = patch.groups[patch.group_index]
	var plantings: Array = _plantings.get(key, [])
	var cell := Vector2i(key.x, key.y)
	var point := Vector2.ZERO
	var cultivated: bool = not str(group.cultivated).is_empty()
	var landmark: bool = group.landmark
	var salt: int = group.salt
	if cultivated:
		if patch.index >= plantings.size():
			_advance_group(patch)
			return
		if plantings[patch.index].role != group.cultivated:
			patch.index += 1
			return
		point = plantings[patch.index].point
	elif landmark:
		# Each two-by-two cell square has one candidate knoll. Local retries
		# find a bearing surface without creating clusters at stream boundaries.
		var district := Vector2i((Vector2(cell) / 2.0).floor())
		var winner := district * 2 + Vector2i(
			int(_layout.unit(district.x, district.y, 191) * 2.0),
			int(_layout.unit(district.x, district.y, 192) * 2.0))
		if cell != winner or patch.index >= 6:
			_advance_group(patch)
			return
		point = patch.origin + Vector2.ONE * 20.0 + Vector2(
			_layout.unit(cell.x, cell.y, salt + patch.index * 3),
			_layout.unit(cell.x, cell.y, salt + patch.index * 3 + 1)) * (Layout.CELL_M - 40.0)
	else:
		var step_m: int = group.step
		@warning_ignore("integer_division")
		var dim := Layout.CELL_M / step_m
		if patch.index >= dim * dim:
			_advance_group(patch)
			return
		point = _layout.point_in_cell(cell, step_m, patch.index, salt)
	patch.index += 1
	if not _outside.call(point):
		return
	var grid := Vector2i((point * 4.0).floor())
	var weights := _layout.weights_at(point)
	if not cultivated and not landmark:
		var town_distance := INF
		if key.z == 0:
			for town: Vector2 in _towns:
				town_distance = minf(town_distance, town.distance_to(point))
		var density := _layout.density(point, key.z == 0, weights, town_distance)
		if _layout.unit(grid.x, grid.y, salt + 2) > density:
			return
	var biome := _asset_pool.canonical_biome(_layout.biome_at(weights, _layout.unit(grid.x, grid.y, salt + 3)))
	var entry := _pick_entry(group, patch, point, biome)
	if entry.is_empty():
		return
	var rect: Rect2 = entry.rect
	var radius := rect.position.abs().max(rect.end.abs()).length()
	var yaw := TAU * _layout.unit(grid.x, grid.y, salt + 5)
	var blocked: int = _blocked.call(point, radius, cultivated, sample_ground)
	if blocked < 0:
		patch.index -= 1
		patch.waiting_support = true
		return
	if blocked > 0:
		return
	var spacing := maxf(radius * (0.85 if key.z == 0 else 0.60), entry.spacing * 0.5)
	if _too_close(patch, point, spacing):
		return
	var g: Dictionary = sample_ground.call(point.x, point.y)
	if g.get("pending", false):
		patch.index -= 1
		patch.waiting_support = true
		return
	var max_slope: float = entry.max_slope
	if not Plan.dry_site(g, max_slope, 0.06):
		return
	var height := float(g.height_m)
	if landmark:
		var lowest := height
		var highest := height
		for uv: Vector2 in [Vector2(0.22, 0.22), Vector2(0.22, 0.78), Vector2(0.78, 0.22), Vector2(0.78, 0.78)]:
			var p: Vector2 = point + (rect.position + uv * rect.size).rotated(-yaw)
			var foot: Dictionary = sample_ground.call(p.x, p.y)
			if foot.get("pending", false):
				patch.index -= 1
				patch.waiting_support = true
				return
			if not Plan.dry_site(foot, max_slope, 0.06):
				return
			lowest = minf(lowest, float(foot.height_m))
			highest = maxf(highest, float(foot.height_m))
		if highest - lowest > entry.size.y * 0.30:
			return
		height = lowest
	elif entry.rooted:
		# Sink the root flare on hills. The trunk stays vertical and the
		# root base meets the same support surface as the player.
		height -= clampf(tan(deg_to_rad(g.slope_deg)) * radius * 0.12, 0.0, 0.11)
	var xz: Vector2 = point - patch.origin
	var pose := Transform3D(Basis(Vector3.UP, yaw), Vector3(xz.x, height - entry.min_y, xz.y))
	var key_id := "%s/%s" % [entry.id, group.cultivated]
	if not patch.rows.has(key_id):
		patch.rows[key_id] = {"entry": entry, "role": group.cultivated if cultivated else group.role,
			"landmark": landmark, "cultivated": cultivated, "layer": key.z, "poses": []}
	patch.rows[key_id].poses.append({"pose": pose, "rank": _layout.unit(grid.x, grid.y, salt + 6)})
	var bin := Vector2i((point / 8.0).floor())
	if not patch.taken.has(bin):
		patch.taken[bin] = []
	patch.taken[bin].append(Vector3(point.x, point.y, spacing))
	patch.max_spacing = maxf(patch.max_spacing, spacing)
	if landmark:
		_advance_group(patch)


func _advance_group(patch: Dictionary) -> void:
	patch.index = 0
	patch.group_index += 1


func _pick_entry(group: Dictionary, patch: Dictionary, point: Vector2, biome: String) -> Dictionary:
	var local := Vector2i((point / Layout.CLIMATE_STEP_M).floor())
	var key := "%s/%d/%d/%s" % [group.key, local.x, local.y, biome]
	if not patch.palettes.has(key):
		var ids: PackedStringArray = group.biomes.get(biome, PackedStringArray())
		if biome != "universal":
			ids = ids.duplicate()
			ids.append_array(group.biomes.get("universal", PackedStringArray()))
		if ids.is_empty():
			patch.palettes[key] = {}
		else:
			var query: Dictionary = group.query.duplicate()
			query.candidate_ids = ids
			if not biome.is_empty():
				query.preferred_biome = biome
			var selected := _asset_pool.select_candidate(query, _world_seed, "ecotone/" + key)
			patch.palettes[key] = group.entries.get(selected.get("assetId", ""), {})
	return patch.palettes[key]


func _too_close(patch: Dictionary, point: Vector2, spacing: float) -> bool:
	var bin := Vector2i((point / 8.0).floor())
	var reach := ceili((spacing + patch.max_spacing) / 8.0)
	for z in range(bin.y - reach, bin.y + reach + 1):
		for x in range(bin.x - reach, bin.x + reach + 1):
			for p: Vector3 in patch.taken.get(Vector2i(x, z), []):
				if point.distance_squared_to(Vector2(p.x, p.y)) < (spacing + p.z) ** 2:
					return true
	return false


func _load_parts(id: String) -> Dictionary:
	if _parts.has(id):
		return _parts[id]
	var result: Dictionary = _hydrator.call("hydrate_asset", id, null, Transform3D.IDENTITY, {
		"collision": false, "forbid_temp_fallback": true, "allow_registry_fallback": false})
	var node := result.get("node") as Node3D
	if not result.get("ok", false) or node == null:
		if is_instance_valid(node):
			node.free()
		_missing[id] = "hydration_failed"
		_parts[id] = {}
		return {}
	var lod_roots: Dictionary = {}
	var groups: Dictionary = result.get("lod_nodes", {})
	for level: int in groups:
		for lod_root: Node3D in groups[level]:
			lod_roots[lod_root.get_instance_id()] = level
	var parts := {0: [], 1: [], 2: []}
	_collect_parts(node, Transform3D.IDENTITY, 0, lod_roots, parts)
	node.free()
	for level in 3:
		if parts[level].is_empty():
			_missing[id] = "incomplete_streaming_lods"
			_parts[id] = {}
			return {}
	var record := {"levels": parts, "source": result.hydrated_from, "path": result.glb_path}
	_parts[id] = record
	return record


func _collect_parts(node: Node, parent: Transform3D, level: int, lod_roots: Dictionary, parts: Dictionary) -> void:
	if node is Node3D:
		var id := node.get_instance_id()
		if not node.visible and not lod_roots.has(id):
			return
		level = lod_roots.get(id, level)
		parent *= node.transform
	if node is MeshInstance3D and node.mesh != null and node.mesh.get_surface_count() > 0:
		var mesh: Mesh = node.mesh
		for surface in mesh.get_surface_count():
			var active: Material = node.get_active_material(surface)
			if active != mesh.surface_get_material(surface):
				if mesh == node.mesh:
					mesh = mesh.duplicate(false)
				mesh.surface_set_material(surface, active)
		parts[level].append({"mesh": mesh, "transform": parent})
	for child: Node in node.get_children():
		_collect_parts(child, parent, level, lod_roots, parts)


func _batch_lod(batch: Dictionary, distance: float) -> int:
	var lod_floor: int = TIER_LODS.get(_tier, 1)
	var near_threshold := 80.0 if batch.lod == 0 else 70.0
	var middle_threshold := 180.0 if batch.lod < 2 else 158.0
	var wanted := maxi(lod_floor, 0 if distance < near_threshold else (1 if distance < middle_threshold else 2))
	var vertices: Array = batch.entry.lod_vertices
	if wanted == 0 and batch.poses.size() > 1 and vertices.size() >= 1 and int(vertices[0]) * batch.poses.size() > 96000:
		wanted = 1
	if wanted == 1 and vertices.size() >= 2 and int(vertices[1]) * batch.poses.size() > 210000:
		wanted = 2
	return wanted


func _visible_count(batch: Dictionary, distance: float, lod: int) -> int:
	var habitat_budget := lerpf(1.0, 0.28, smoothstep(110.0, 460.0, distance))
	if _tier == "low" and not batch.cultivated and not batch.landmark:
		habitat_budget *= 0.72
	var count := ceili(batch.poses.size() * habitat_budget)
	var vertices: Array = batch.entry.lod_vertices
	if distance > 125.0 and lod >= 0 and lod < vertices.size() and int(vertices[lod]) > 0:
		var vertex_budget := lerpf(135000.0, 36000.0, smoothstep(125.0, 450.0, distance))
		count = mini(count, floori(vertex_budget / float(vertices[lod])))
	return maxi(1, count)


func _set_visible_count(batch: Dictionary, distance: float) -> void:
	var count := _visible_count(batch, distance, batch.get("active_lod", batch.lod))
	if count != batch.visible_count:
		for node: MultiMeshInstance3D in batch.nodes:
			node.multimesh.visible_instance_count = count
		batch.visible_count = count


func _set_batch_view(patch: Dictionary, key_id: String, distance: float) -> void:
	var batch: Dictionary = patch.batches[key_id]
	var id: String = batch.entry.id
	var wanted := _batch_lod(batch, distance)
	if wanted == batch.lod:
		_set_visible_count(batch, distance)
		return
	var range_end := 495.0 if batch.layer == 0 else 170.0
	var data := _load_parts(id)
	if data.is_empty():
		batch.lod = wanted
		return
	var used := wanted
	var count := _visible_count(batch, distance, used)
	for node: MultiMeshInstance3D in batch.nodes:
		node.free()
	batch.nodes = []
	var part_idx := 0
	for part: Dictionary in data.levels[used]:
		var mesh: Mesh = part.mesh
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.mesh = mesh
		mm.instance_count = batch.poses.size()
		mm.visible_instance_count = count
		var transforms: Array[Transform3D] = []
		var boundary := AABB()
		for i in batch.poses.size():
			var pose: Transform3D = batch.poses[i].pose * part.transform
			var bounds: AABB = pose * mesh.get_aabb()
			boundary = bounds if i == 0 else boundary.merge(bounds)
			mm.set_instance_transform(i, pose)
			transforms.append(pose)
		mm.custom_aabb = boundary
		var instance := MultiMeshInstance3D.new()
		instance.name = "%s_%d" % [id, part_idx]
		instance.multimesh = mm
		instance.visibility_range_end = range_end
		instance.visibility_range_end_margin = 20.0
		instance.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF
		instance.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if used < 2 and range_end > 200.0 else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		instance.set_meta("entry_id", id)
		instance.set_meta("regional_role", batch.role)
		instance.set_meta("asset_category", batch.entry.category)
		instance.set_meta("hydrated_from", data.source)
		instance.set_meta("glb_path", data.path)
		instance.set_meta("lod_level", used)
		instance.set_meta("instance_transforms", transforms)
		patch.root.add_child(instance)
		batch.nodes.append(instance)
		part_idx += 1
	batch.lod = wanted
	batch.active_lod = used
	batch.visible_count = count


func status() -> Dictionary:
	var roles: Dictionary = {}
	var visible := 0
	var draws := 0
	for patch: Dictionary in _patches.values():
		for batch: Dictionary in patch.batches.values():
			if batch.nodes.is_empty():
				continue
			roles[batch.role] = int(roles.get(batch.role, 0)) + batch.poses.size()
			visible += batch.visible_count
			draws += batch.nodes.size()
	return {"enabled": enabled(), "patches": _patches.size(), "pending_patches": _queue.size(),
		"range_m": ENTER_M[0], "instances_by_role": roles, "selected_instances": visible, "batches": draws,
		"missing": _missing.keys(), "missing_reasons": _missing.duplicate()}
