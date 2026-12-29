extends Node

## Static projections of actual masonry pieces plus conservative inset box cores
## for qualifying solid closed buildings in capitals and regional towns.
## Never generates occluders for open arcades, vaulted colonnades, bridges,
## gates, enterable open-portal shells, skyline spires, or low props (< 4.0 m).
const GroundContacts := preload("res://scripts/seed_ground_contacts.gd")

const INSET := 0.05
const BUILDING_MIN_INSET_M := 0.35
const BUILDING_INSET_M := 0.40
const BUILDING_MIN_HEIGHT_M := 4.0
const BUILDING_MIN_CORE_XZ_M := 1.6
const BUILDING_MIN_CORE_Y_M := 2.0
const BUILDING_CORNER_BAND_RATIO := 0.65
const BUILDING_GRID_BUCKET_M := 128.0
const RANGE_STEP := 4.0
const MASONRY_SHADER := "res://shaders/capital_cobble_relief.gdshader"

const BUILDING_CONTAINERS: Dictionary = {
	"DistrictBuildingsV1": true,
	"Buildings": true,
	"HeroLandmarks": true,
	"MegacityKitModules": true,
}

const SKIP_SUBTREE_NAMES: Dictionary = {
	"SeedPropDresserLiveV7": true,
	"TerracedTerrain": true,
	"Props": true,
	"InstancedProps": true,
	"BorderCorridors": true,
	"CityDresser": true,
	"FlagshipHalls": true,
	"GrandFlagshipHalls": true,
	"CapitalInteriors": true,
	"SeedInteriorShellKit": true,
	"SnapshotGlbAnchors": true,
	"VaultedBridges": true,
	"ClimbingStreets": true,
	"StreetRelief": true,
	"OverheadFestoons": true,
	"GroundSeamDecals": true,
	"RegionalAdaptivePlinth": true,
	"CitadelCrown": true,
}

const NON_BUILDING_RELIEF_CATEGORIES: Dictionary = {
	"plinth": true,
	"retaining": true,
	"terrace": true,
	"road": true,
	"street": true,
	"bridge": true,
	"arcade": true,
	"water": true,
	"prop": true,
	"foliage": true,
}

const OPEN_INTERIOR_TIERS: Dictionary = {
	"tier1_seamless": true,
	"tier3_modular_landmark": true,
	"open": true,
	"seamless": true,
	"enterable": true,
}

const OPEN_COLLISION_MODES: Dictionary = {
	"tier1_hollow_trimesh": true,
	"tier1_hollow_frame": true,
}

const BUILDING_OPEN_TOKENS: Dictionary = {
	"arcade": true,
	"arcades": true,
	"colonnade": true,
	"colonnaded": true,
	"vault": true,
	"vaulted": true,
	"bridge": true,
	"bridges": true,
	"viaduct": true,
	"aqueduct": true,
	"crossing": true,
	"gate": true,
	"gates": true,
	"gatehouse": true,
	"tollgate": true,
	"arch": true,
	"archway": true,
	"portal": true,
	"portals": true,
	"portico": true,
	"pavilion": true,
	"canopy": true,
	"gazebo": true,
	"pergola": true,
	"arbor": true,
	"cloister": true,
	"awning": true,
	"stall": true,
	"stalls": true,
	"tent": true,
	"tents": true,
	"kiosk": true,
	"stage": true,
	"bandstand": true,
	"ruin": true,
	"ruins": true,
	"pier": true,
	"jetty": true,
	"dock": true,
	"quay": true,
	"wharf": true,
	"pontoon": true,
	"shipyard": true,
	"boathouse": true,
	"scaffolding": true,
	"scaffold": true,
	"crane": true,
	"windmill": true,
	"waterwheel": true,
	"millwheel": true,
	"fountain": true,
	"well": true,
	"shrine": true,
	"wayshrine": true,
	"fence": true,
	"palisade": true,
	"barricade": true,
	"stair": true,
	"stairs": true,
	"staircase": true,
	"ramp": true,
	"courtyard": true,
	"plaza": true,
	"flagship": true,
	"belfry": true,
	"belltower": true,
	"lantern": true,
	"lamp": true,
	"banner": true,
	"sign": true,
	"tree": true,
	"foliage": true,
	"bush": true,
	"rock": true,
	"boulder": true,
	"prop": true,
	"enterable": true,
	"open": true,
	"hollow": true,
	"spire": true,
	"spires": true,
}

var _player: PhysicsBody3D
var _world: Node3D
var _viewport: Viewport
var _enabled_by_us := false
var _occluders: Array[OccluderInstance3D] = []
var _building_occluders: Array[Dictionary] = []
var _building_occluder_ids: Dictionary = {}
var _areas: Array[Area3D] = []
var _interior_world_aabbs: Array[AABB] = []
var _occupied: Dictionary = {}
var _last_camera_pos := Vector3.INF
var _solid_count := 0
var _building_core_count := 0
var _building_skipped_count := 0
var _mesh_core_cache: Dictionary = {}


func bind(world_stream_root: Node3D, player: Node3D) -> Dictionary:
	clear()
	if not is_instance_valid(world_stream_root) or not world_stream_root.is_inside_tree():
		return stats()
	_player = player as PhysicsBody3D
	_world = world_stream_root
	_world.tree_exiting.connect(clear)
	_viewport = world_stream_root.get_viewport()
	# Static producers are complete at bind. Streaming and HLOD can still hide
	# or unload the owning mesh and its attached occluder together.
	for body: Node in world_stream_root.find_children("*", "StaticBody3D", true, false):
		match body.name:
			&"CapitalTerraceBody":
				if body.get_parent().name == &"TerracedTerrain" and body.get_parent().get_parent() is SeedWorldStream:
					_bind_solids(body, "CapitalTerraceMesh", "terrace")
			&"RetainingWallCollisionBody":
				_bind_solids(body, "RetainingWallAshlarMesh", "retaining")
			&"PlinthCollisionBody":
				_bind_solids(body, "PlinthCoursedAshlarMesh", "plinth")
	var dresser := world_stream_root.get_node_or_null("SeedPropDresserLiveV7") as SeedPropDresser
	if dresser != null:
		for room in dresser.get_interior_volumes():
			var xf: Transform3D = room.world_transform
			var extents: Vector3 = room.half_extents
			var bottom := float(room.floor_y)
			var top := float(room.ceiling_y)
			xf = xf.translated_local(Vector3.UP * (bottom + top) * 0.5)
			var size := Vector3(extents.x * 2.0 - 0.8, top - bottom - 0.2, extents.z * 2.0 - 0.8)
			_add_interior(dresser, dresser.global_transform.affine_inverse() * xf, size)
			var room_aabb := _world_aabb_of_local_box(xf, Vector3(extents.x * 2.0, maxf(top - bottom, 0.5), extents.z * 2.0))
			if room_aabb.size.length_squared() > 0.0:
				_interior_world_aabbs.append(room_aabb.grow(0.5))
	_bind_building_occluders(world_stream_root)
	if not _occluders.is_empty():
		_enabled_by_us = not _viewport.use_occlusion_culling
		_viewport.use_occlusion_culling = true
		_sync_ranges()
		set_process(true)
	return stats()


## Incrementally builds batched inset building occlusion cores for a streamed
## regional town or capital district root without tearing down existing bindings.
func bind_building_root(building_root: Node3D, bucket_override: String = "", inset_m: float = BUILDING_INSET_M) -> Dictionary:
	if not is_instance_valid(building_root) or not building_root.is_inside_tree():
		return {"occluders": 0, "building_cores": 0, "skipped": 0}
	unbind_building_host(building_root)
	var before_occ: int = _building_occluders.size()
	var before_cores: int = _building_core_count
	var before_skip: int = _building_skipped_count
	_bind_building_occluders(building_root, bucket_override, maxf(inset_m, BUILDING_MIN_INSET_M))
	if not _occluders.is_empty():
		if not is_instance_valid(_viewport):
			_viewport = building_root.get_viewport()
		if is_instance_valid(_viewport) and not _viewport.use_occlusion_culling:
			_enabled_by_us = true
			_viewport.use_occlusion_culling = true
		_last_camera_pos = Vector3.INF
		_sync_ranges()
		set_process(true)
	return {
		"occluders": _building_occluders.size() - before_occ,
		"building_cores": _building_core_count - before_cores,
		"skipped": _building_skipped_count - before_skip,
	}


## Cleanly frees any batched building occluders attached to `host` (or descendants).
func unbind_building_host(host: Node3D) -> void:
	if not is_instance_valid(host):
		return
	var kept: Array[Dictionary] = []
	for rec: Dictionary in _building_occluders:
		var inst: OccluderInstance3D = rec.get("instance", null) as OccluderInstance3D
		var rhost: Node3D = rec.get("host", null) as Node3D
		var matches: bool = (rhost == host) or (is_instance_valid(rhost) and host.is_ancestor_of(rhost))
		if matches:
			var cores: int = int(rec.get("building_count", 0))
			_building_core_count = maxi(0, _building_core_count - cores)
			if is_instance_valid(inst):
				_building_occluder_ids.erase(inst.get_instance_id())
				_occluders.erase(inst)
				inst.free()
		else:
			kept.append(rec)
	_building_occluders = kept


func _bind_solids(body: StaticBody3D, mesh_name: String, kind: String) -> void:
	var host := body.get_parent()
	var mesh := host.get_node_or_null(mesh_name) as MeshInstance3D
	if not is_instance_valid(mesh) or not mesh.mesh is ArrayMesh or mesh.mesh.get_surface_count() != 1:
		return
	if kind != "terrace":
		if body.get_meta("relief_category", "") != kind or host.get_meta("relief_category", "") != kind:
			return
		if not host.has_meta("stats") or (host.get_meta("stats") as Dictionary).get("delegated_arcade_understructure", false):
			return
		if kind == "plinth" and host.get_meta("plinth_kind", "") == "vaulted_piers":
			return
	var material := mesh.get_active_material(0)
	if material is ShaderMaterial:
		if material.shader == null or material.shader.resource_path != MASONRY_SHADER:
			return
	elif not material is StandardMaterial3D or material.transparency != BaseMaterial3D.TRANSPARENCY_DISABLED:
		return
	if mesh.transparency > 0.0 or mesh.visibility_range_begin > 0.0:
		return

	# One native occluder per visual mesh, with disjoint boxes. Godot supplies
	# the winding and indices. No triangle reads from the high-detail city mesh.
	var vertices := PackedVector3Array()
	var indices := PackedInt32Array()
	var box := BoxOccluder3D.new()
	var body_to_mesh := mesh.global_transform.affine_inverse() * body.global_transform
	for child: Node in body.get_children():
		var col := child as CollisionShape3D
		if col == null or col.disabled or not col.shape is BoxShape3D:
			continue
		var size := (col.shape as BoxShape3D).size
		var xf := col.transform
		if kind == "terrace":
			# _build_terraced_terrain emits this pair per clipped solid, never
			# for connectors, water channels, buttresses or terrain holes.
			if not col.name.begins_with("TerraceCol_"):
				continue
		elif col.name.begins_with("WallSegCol_"):
			# SeedPlinthBuilder cuts doors/windows before emitting WallSegCol.
			# Skip lintels, apertures, buttresses and separate arcade colliders.
			if size.z < 1.5 or size.y < 1.5:
				continue
			if kind == "retaining":
				# Only the narrow center is solid through the battered courses
				# and parapet (minimum thickness 0.35 m).
				size.x = minf(size.x, 0.35)
			else:
				# The ashlar producer stops at 32 courses and emits the cap on
				# another mesh. Limit coverage to those stone courses.
				var height := minf(size.y - SeedPlinthBuilder.CAP_MOLDING_H_M,
					32.0 * SeedPlinthBuilder.MASONRY_COURSE_H_M)
				xf.origin -= xf.basis.y * (size.y - height) * 0.5
				size.y = height
		elif kind != "plinth" or col.name != &"PlinthMainFloorSlab":
			continue
		if not size.is_finite() or not xf.is_finite() or size[size.min_axis_index()] <= INSET * 2.0:
			continue
		box.size = size - Vector3.ONE * INSET * 2.0
		var offset := vertices.size()
		# Some wall frames mirror X. A box is symmetric on X, so restore
		# right-handed winding before transforming the native triangles.
		if xf.basis.determinant() < 0.0:
			xf.basis.x = -xf.basis.x
		vertices.append_array((body_to_mesh * xf) * box.get_vertices())
		for index: int in box.get_indices():
			indices.append(offset + index)
		_solid_count += 1
	if vertices.is_empty():
		return
	var combined := ArrayOccluder3D.new()
	combined.set_arrays(vertices, indices)
	var instance := OccluderInstance3D.new()
	instance.name = "SeedMasonryOccluder"
	instance.occluder = combined
	mesh.add_child(instance)
	_occluders.append(instance)
	if kind == "plinth" and host.get_meta("plinth_kind", "") == "semi_basement":
		_bind_basement(body)


func _bind_basement(body: StaticBody3D) -> void:
	var floor_col := body.get_node_or_null("SemiBasementInteriorFloorCol") as CollisionShape3D
	var roof := body.get_node_or_null("PlinthMainFloorSlab") as CollisionShape3D
	if floor_col == null or roof == null or floor_col.disabled or roof.disabled:
		return
	if not floor_col.shape is BoxShape3D or not roof.shape is BoxShape3D:
		return
	var floor_size := (floor_col.shape as BoxShape3D).size
	var roof_size := (roof.shape as BoxShape3D).size
	var bottom := floor_col.position.y + floor_size.y * 0.5
	var top := roof.position.y - roof_size.y * 0.5
	# Remove the extra floor edging and keep the sensor inside the walls.
	var size := Vector3(floor_size.x - 1.2, top - bottom - 0.2, floor_size.z - 1.2)
	var xf := floor_col.transform
	xf.origin.y = (bottom + top) * 0.5
	var local_box := AABB(-size * 0.5, size)
	var roof_inverse := roof.transform.affine_inverse()
	for i in 8:
		var p := roof_inverse * (xf * local_box.get_endpoint(i))
		if absf(p.x) > roof_size.x * 0.5 or absf(p.z) > roof_size.z * 0.5:
			return
	_add_interior(body, xf, size)


func _add_interior(host: Node3D, xf: Transform3D, size: Vector3) -> void:
	if not is_instance_valid(_player) or not _player.collision_layer or not xf.is_finite() or not size.is_finite():
		return
	if size.x < 1.0 or size.z < 1.0 or size.y < 1.5:
		return
	var area := Area3D.new()
	area.name = "SeedInterior"
	area.transform = xf
	area.collision_layer = 0
	area.collision_mask = _player.collision_layer
	area.monitorable = false
	var col := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = size
	col.shape = shape
	area.add_child(col)
	var id := area.get_instance_id()
	area.body_entered.connect(_on_body_changed.bind(id, true))
	area.body_exited.connect(_on_body_changed.bind(id, false))
	area.tree_exiting.connect(func() -> void: _occupied.erase(id))
	host.add_child(area)
	_areas.append(area)


func _bind_building_occluders(
	scan_root: Node3D,
	bucket_override: String = "",
	inset_m: float = BUILDING_INSET_M
) -> void:
	if not is_instance_valid(scan_root) or not scan_root.is_inside_tree():
		return
	var eff_inset: float = maxf(inset_m, BUILDING_MIN_INSET_M)
	var buckets: Dictionary = {} # bucket_key -> Dictionary
	var box_occ := BoxOccluder3D.new()

	var stack: Array[Node] = [scan_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if not is_instance_valid(cur):
			continue
		if cur != scan_root and SKIP_SUBTREE_NAMES.has(String(cur.name)):
			continue
		if cur is Node3D and not (cur as Node3D).visible:
			continue
		if cur is OccluderInstance3D:
			continue

		if cur is MultiMeshInstance3D:
			var mmi: MultiMeshInstance3D = cur as MultiMeshInstance3D
			if _is_qualifying_building_multimesh(mmi):
				_collect_multimesh_building_cores(mmi, scan_root, bucket_override, eff_inset, box_occ, buckets)
			continue

		if cur is Node3D and cur != scan_root and _is_candidate_building_node(cur as Node3D):
			var bnode: Node3D = cur as Node3D
			if _is_excluded_building_node(bnode):
				_building_skipped_count += 1
				continue
			_collect_node_building_core(bnode, scan_root, bucket_override, eff_inset, box_occ, buckets)
			continue

		var children: Array[Node] = cur.get_children()
		for i: int in range(children.size() - 1, -1, -1):
			stack.append(children[i])

	var sorted_keys: Array = buckets.keys()
	sorted_keys.sort()
	for map_key_v: Variant in sorted_keys:
		var map_key: String = str(map_key_v)
		var bdata: Dictionary = buckets[map_key] as Dictionary
		var bkey: String = str(bdata.get("bucket_key", map_key))
		var verts: PackedVector3Array = bdata["vertices"] as PackedVector3Array
		var idxs: PackedInt32Array = bdata["indices"] as PackedInt32Array
		if verts.is_empty() or idxs.is_empty():
			continue
		var host: Node3D = bdata["host"] as Node3D
		if not is_instance_valid(host) or not host.is_inside_tree():
			continue
		var combined := ArrayOccluder3D.new()
		combined.set_arrays(verts, idxs)
		var instance := OccluderInstance3D.new()
		instance.name = _sanitize_occluder_name("SeedBuildingOccluder_" + bkey)
		instance.occluder = combined
		var core_count: int = int(bdata["count"])
		var vis_end_m: float = float(bdata["vis_end_m"])
		var world_aabb: AABB = bdata["world_aabb"] as AABB
		instance.set_meta(&"building_occluder", true)
		instance.set_meta(&"building_bucket", bkey)
		instance.set_meta(&"building_core_count", core_count)
		instance.set_meta(&"building_inset_m", eff_inset)
		host.add_child(instance)
		_occluders.append(instance)
		_building_occluder_ids[instance.get_instance_id()] = true
		_building_occluders.append({
			"instance": instance,
			"host": host,
			"bucket": bkey,
			"building_count": core_count,
			"world_aabb": world_aabb,
			"vis_end_m": vis_end_m,
		})
		_building_core_count += core_count


static func _sanitize_occluder_name(raw: String) -> String:
	var out: String = raw
	for bad: String in ["/", ":", ".", "@", "\"", " ", "%"]:
		out = out.replace(bad, "_")
	return out if not out.is_empty() else "SeedBuildingOccluder"


static func _has_open_structure_token(text: String) -> bool:
	if text.is_empty():
		return false
	var lower: String = text.to_lower()
	var buf: String = ""
	for i: int in range(lower.length()):
		var ch: String = lower.substr(i, 1)
		var code: int = lower.unicode_at(i)
		var is_alnum: bool = (code >= 97 and code <= 122) or (code >= 48 and code <= 57)
		if is_alnum:
			buf += ch
		else:
			if not buf.is_empty() and BUILDING_OPEN_TOKENS.has(buf):
				return true
			buf = ""
	if not buf.is_empty() and BUILDING_OPEN_TOKENS.has(buf):
		return true
	return false


static func _is_candidate_building_node(node: Node3D) -> bool:
	if bool(node.get_meta("occluder_building", false)):
		return true
	if bool(node.get_meta("regional_building", false)):
		if str(node.get_meta("regional_role", "")) == "capital_masterplan":
			return false
		return true
	var itier: String = str(node.get_meta("interior_tier", "")).strip_edges().to_lower()
	if itier == "tier2_instanced_cell" or OPEN_INTERIOR_TIERS.has(itier):
		return true
	var parent: Node = node.get_parent()
	if parent != null and BUILDING_CONTAINERS.has(String(parent.name)):
		return true
	return false


static func _is_excluded_building_node(node: Node) -> bool:
	if node == null or not is_instance_valid(node):
		return true
	if bool(node.get_meta("skip_building_occluder", false)) or bool(node.get_meta("no_occluder", false)):
		return true
	if bool(node.get_meta("is_vaulted_arcade", false)) or bool(node.get_meta("arcade_articulated", false)):
		return true
	if bool(node.get_meta("delegated_arcade_understructure", false)):
		return true
	if bool(node.get_meta("is_citadel", false)) or bool(node.get_meta("citadel_spire_protected", false)):
		return true
	if MegacityHlod.is_skyline_protected_landmark(node):
		return true
	if bool(node.get_meta("enterable", false)) or bool(node.get_meta("open_portal", false)):
		return true
	if bool(node.get_meta("open_portal_shell", false)) or bool(node.get_meta("walkable_open_structure", false)):
		return true
	if bool(node.get_meta("is_enterable_shell", false)) or node.has_meta("hollow_apertures"):
		return true
	if str(node.get_meta("plinth_kind", "")) == "vaulted_piers":
		return true
	var rel_cat: String = str(node.get_meta("relief_category", "")).strip_edges().to_lower()
	if NON_BUILDING_RELIEF_CATEGORIES.has(rel_cat):
		return true
	var itier: String = str(node.get_meta("interior_tier", "")).strip_edges().to_lower()
	if OPEN_INTERIOR_TIERS.has(itier):
		return true
	var cmode: String = str(node.get_meta("collision_mode", "")).strip_edges().to_lower()
	if OPEN_COLLISION_MODES.has(cmode):
		return true
	if node.has_meta("stats"):
		var st_v: Variant = node.get_meta("stats")
		if st_v is Dictionary and bool((st_v as Dictionary).get("delegated_arcade_understructure", false)):
			return true
	for key: String in ["entry_id", "regional_role", "archetype", "building_kind", "kind", "gate_style", "interior_room_archetype"]:
		if node.has_meta(key):
			var sval: String = str(node.get_meta(key, ""))
			if key == "interior_room_archetype":
				# Only exclude when interior_tier is open/seamless; tier2_instanced_cell has an
				# exterior closed shell and teleports into an instanced room cell.
				continue
			if _has_open_structure_token(sval):
				return true
	if _has_open_structure_token(String(node.name)):
		return true
	# Check immediate children for open interior shells or hollow colliders
	for ch: Node in node.get_children():
		var cname: String = String(ch.name)
		if cname.contains("InteriorShell") or cname.contains("OpenPortal") or cname.contains("FlagshipHall"):
			return true
		if ch is StaticBody3D:
			var c_mode: String = str(ch.get_meta("collision_mode", "")).strip_edges().to_lower()
			if OPEN_COLLISION_MODES.has(c_mode):
				return true
	return false


func _is_qualifying_building_multimesh(mmi: MultiMeshInstance3D) -> bool:
	if mmi == null or not mmi.visible or mmi.multimesh == null:
		return false
	if mmi.multimesh.mesh == null or mmi.multimesh.instance_count <= 0:
		return false
	if mmi.transparency > 0.0 or mmi.visibility_range_begin > 0.0:
		return false
	if str(mmi.get_meta("relief_category", "")) != "building":
		return false
	if bool(mmi.get_meta("hlod_is_minor_subpart", false)):
		return false
	if int(mmi.get_meta("hlod_part_index", 0)) != 0:
		return false
	if _is_excluded_building_node(mmi):
		_building_skipped_count += mmi.multimesh.instance_count
		return false
	var parent: Node = mmi.get_parent()
	if parent != null and _is_excluded_building_node(parent):
		_building_skipped_count += mmi.multimesh.instance_count
		return false
	return true


func _resolve_bucket_for_node(node: Node3D, scan_root: Node3D, bucket_override: String) -> Dictionary:
	if not bucket_override.is_empty():
		return {"key": bucket_override, "host": scan_root}
	# Walk ancestors up to scan_root looking for a regional town/site root or district/block owner.
	var cur: Node = node.get_parent()
	var district_tag: String = str(node.get_meta("district_id", node.get_meta("district_zone", ""))).strip_edges()
	var town_host: Node3D = null
	var town_key: String = ""
	var container_host: Node3D = null
	while cur != null:
		if cur is Node3D:
			var n3: Node3D = cur as Node3D
			var rkind: String = str(n3.get_meta("regional_kind", "")).strip_edges()
			if not rkind.is_empty():
				town_host = n3
				town_key = "regional_%s_%s" % [rkind, String(n3.name)]
				break
			var nname: String = String(n3.name)
			if nname.begins_with("town_") or nname.begins_with("village_") or nname.begins_with("hamlet_") or nname.begins_with("capital_"):
				town_host = n3
				town_key = "town_%s" % nname
				break
			if district_tag.is_empty():
				var p_dist: String = str(n3.get_meta("district_id", n3.get_meta("district_zone", ""))).strip_edges()
				if not p_dist.is_empty():
					district_tag = p_dist
			if container_host == null and (BUILDING_CONTAINERS.has(nname) or nname == "UrbanBlocks"):
				container_host = n3
		if cur == scan_root:
			break
		cur = cur.get_parent()

	if town_host != null:
		return {"key": town_key, "host": town_host}
	var chosen_host: Node3D = container_host if container_host != null else scan_root
	if not district_tag.is_empty():
		return {"key": "district_%s" % district_tag, "host": chosen_host}
	var wp: Vector3 = node.global_position
	var gx: int = int(floor(wp.x / BUILDING_GRID_BUCKET_M))
	var gz: int = int(floor(wp.z / BUILDING_GRID_BUCKET_M))
	return {"key": "sector_%d_%d" % [gx, gz], "host": chosen_host}


func _append_box_to_bucket(
	buckets: Dictionary,
	bucket_key: String,
	host: Node3D,
	box_world_xf: Transform3D,
	local_box_size: Vector3,
	vis_end_m: float,
	box_occ: BoxOccluder3D
) -> bool:
	if not is_instance_valid(host) or not host.is_inside_tree():
		return false
	if not box_world_xf.is_finite() or not local_box_size.is_finite():
		return false
	var world_aabb: AABB = _world_aabb_of_local_box(box_world_xf, local_box_size)
	for room_aabb: AABB in _interior_world_aabbs:
		if world_aabb.intersects(room_aabb):
			return false
	var host_to_box: Transform3D = host.global_transform.affine_inverse() * box_world_xf
	if not host_to_box.is_finite():
		return false
	if host_to_box.basis.determinant() < 0.0:
		host_to_box.basis.x = -host_to_box.basis.x
	box_occ.size = local_box_size
	var map_key: String = "%d|%s" % [host.get_instance_id(), bucket_key]
	if not buckets.has(map_key):
		buckets[map_key] = {
			"bucket_key": bucket_key,
			"host": host,
			"vertices": PackedVector3Array(),
			"indices": PackedInt32Array(),
			"count": 0,
			"world_aabb": world_aabb,
			"vis_end_m": vis_end_m,
		}
	var bdata: Dictionary = buckets[map_key] as Dictionary
	var verts: PackedVector3Array = bdata["vertices"] as PackedVector3Array
	var idxs: PackedInt32Array = bdata["indices"] as PackedInt32Array
	var offset: int = verts.size()
	verts.append_array(host_to_box * box_occ.get_vertices())
	for idx: int in box_occ.get_indices():
		idxs.append(offset + idx)
	bdata["vertices"] = verts
	bdata["indices"] = idxs
	bdata["count"] = int(bdata["count"]) + 1
	bdata["world_aabb"] = (bdata["world_aabb"] as AABB).merge(world_aabb)
	var cur_vis: float = float(bdata["vis_end_m"])
	if vis_end_m > 0.0:
		bdata["vis_end_m"] = vis_end_m if cur_vis <= 0.0 else minf(cur_vis, vis_end_m)
	return true


func _collect_multimesh_building_cores(
	mmi: MultiMeshInstance3D,
	scan_root: Node3D,
	bucket_override: String,
	eff_inset: float,
	box_occ: BoxOccluder3D,
	buckets: Dictionary
) -> void:
	var mm: MultiMesh = mmi.multimesh
	var mesh: Mesh = mm.mesh
	var solid_local: AABB = _get_cached_mesh_solid_core(mesh)
	if solid_local.size.length_squared() < 1e-4:
		_building_skipped_count += mm.instance_count
		return
	var binfo: Dictionary = _resolve_bucket_for_node(mmi, scan_root, bucket_override)
	var bkey: String = str(binfo["key"])
	var host: Node3D = binfo["host"] as Node3D
	var vis_end: float = mmi.visibility_range_end
	var mmi_xf: Transform3D = mmi.global_transform
	for ii: int in range(mm.instance_count):
		var inst_xf: Transform3D = mmi_xf * mm.get_instance_transform(ii)
		var inset_box: Dictionary = _inset_solid_core_in_world(solid_local, inst_xf, eff_inset)
		if inset_box.is_empty():
			_building_skipped_count += 1
			continue
		var added: bool = _append_box_to_bucket(
			buckets,
			bkey,
			host,
			inset_box["world_xf"] as Transform3D,
			inset_box["local_size"] as Vector3,
			vis_end,
			box_occ
		)
		if not added:
			_building_skipped_count += 1


func _collect_node_building_core(
	bnode: Node3D,
	scan_root: Node3D,
	bucket_override: String,
	eff_inset: float,
	box_occ: BoxOccluder3D,
	buckets: Dictionary
) -> void:
	var meshes: Array[MeshInstance3D] = []
	var stack: Array[Node] = [bnode]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur != bnode and SKIP_SUBTREE_NAMES.has(String(cur.name)):
			continue
		if cur is Node3D and not (cur as Node3D).visible:
			continue
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if _is_solid_opaque_mesh_instance(mi):
				meshes.append(mi)
		for ch: Node in cur.get_children():
			stack.append(ch)

	if meshes.is_empty():
		_building_skipped_count += 1
		return

	var b_world_xf: Transform3D = bnode.global_transform
	var b_inv: Transform3D = b_world_xf.affine_inverse()
	var solid_local: AABB = AABB()
	var min_vis_end: float = 0.0

	if meshes.size() == 1:
		var primary: MeshInstance3D = meshes[0]
		var rel_xf: Transform3D = b_inv * primary.global_transform
		var mesh_core: AABB = _get_cached_mesh_solid_core(primary.mesh)
		if mesh_core.size.length_squared() < 1e-4:
			_building_skipped_count += 1
			return
		var primary_world_xf: Transform3D = b_world_xf * rel_xf
		var inset_box: Dictionary = _inset_solid_core_in_world(mesh_core, primary_world_xf, eff_inset)
		if inset_box.is_empty():
			_building_skipped_count += 1
			return
		var binfo: Dictionary = _resolve_bucket_for_node(bnode, scan_root, bucket_override)
		var added: bool = _append_box_to_bucket(
			buckets,
			str(binfo["key"]),
			binfo["host"] as Node3D,
			inset_box["world_xf"] as Transform3D,
			inset_box["local_size"] as Vector3,
			primary.visibility_range_end,
			box_occ
		)
		if not added:
			_building_skipped_count += 1
		return

	var combined_verts := PackedVector3Array()
	for mi: MeshInstance3D in meshes:
		if mi.visibility_range_end > 0.0:
			min_vis_end = mi.visibility_range_end if min_vis_end <= 0.0 else minf(min_vis_end, mi.visibility_range_end)
		var rel_xf: Transform3D = b_inv * mi.global_transform
		var m_verts: PackedVector3Array = _extract_opaque_mesh_vertices(mi.mesh, mi)
		if not m_verts.is_empty():
			combined_verts.append_array(rel_xf * m_verts)

	solid_local = _compute_solid_core_from_vertices(combined_verts)
	if solid_local.size.length_squared() < 1e-4:
		_building_skipped_count += 1
		return
	var inset_box_multi: Dictionary = _inset_solid_core_in_world(solid_local, b_world_xf, eff_inset)
	if inset_box_multi.is_empty():
		_building_skipped_count += 1
		return
	var binfo_multi: Dictionary = _resolve_bucket_for_node(bnode, scan_root, bucket_override)
	var added_multi: bool = _append_box_to_bucket(
		buckets,
		str(binfo_multi["key"]),
		binfo_multi["host"] as Node3D,
		inset_box_multi["world_xf"] as Transform3D,
		inset_box_multi["local_size"] as Vector3,
		min_vis_end,
		box_occ
	)
	if not added_multi:
		_building_skipped_count += 1


static func _is_solid_opaque_mesh_instance(mi: MeshInstance3D) -> bool:
	if mi == null or mi.mesh == null or mi.mesh.get_surface_count() <= 0:
		return false
	if mi.transparency > 0.0 or mi.visibility_range_begin > 0.0:
		return false
	var mname: String = String(mi.name)
	if mname.contains("Sconce") or mname.contains("Lantern") or mname.contains("Banner") or mname.contains("Sign"):
		return false
	if mi.material_override != null and not _is_opaque_material(mi.material_override):
		return false
	return true


static func _is_opaque_material(mat: Material) -> bool:
	if mat == null:
		return true
	if mat is BaseMaterial3D:
		return (mat as BaseMaterial3D).transparency == BaseMaterial3D.TRANSPARENCY_DISABLED
	if mat is ShaderMaterial:
		var rpass: String = str(mat.get_meta("render_pass", "opaque")).strip_edges().to_lower()
		if rpass == "translucent" or rpass == "transparent" or rpass == "cutout":
			return false
	return true


static func _extract_opaque_mesh_vertices(mesh: Mesh, mi: MeshInstance3D = null) -> PackedVector3Array:
	var out := PackedVector3Array()
	if mesh == null:
		return out
	var sc: int = mesh.get_surface_count()
	for s_idx: int in range(sc):
		var mat: Material = mi.get_active_material(s_idx) if mi != null else mesh.surface_get_material(s_idx)
		if not _is_opaque_material(mat):
			continue
		var arrs: Array = mesh.surface_get_arrays(s_idx)
		if arrs.size() > Mesh.ARRAY_VERTEX and arrs[Mesh.ARRAY_VERTEX] is PackedVector3Array:
			out.append_array(arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array)
	return out


func _get_cached_mesh_solid_core(mesh: Mesh) -> AABB:
	if mesh == null or mesh.get_surface_count() <= 0:
		return AABB()
	var mid: int = mesh.get_instance_id()
	if _mesh_core_cache.has(mid):
		return _mesh_core_cache[mid] as AABB
	var verts: PackedVector3Array = _extract_opaque_mesh_vertices(mesh)
	var core: AABB = _compute_solid_core_from_vertices(verts)
	_mesh_core_cache[mid] = core
	return core


## Computes a conservative un-inset solid rectangular core inscribed inside
## a mesh's four outer corner columns. Pitched roofs naturally clamp to eave
## height, and L-shaped / courtyard / hollow-corner shells return empty AABB.
static func _compute_solid_core_from_vertices(verts: PackedVector3Array) -> AABB:
	if verts.size() < 4:
		return AABB()
	var min_v := Vector3(INF, INF, INF)
	var max_v := Vector3(-INF, -INF, -INF)
	for v: Vector3 in verts:
		if not v.is_finite():
			continue
		min_v = min_v.min(v)
		max_v = max_v.max(v)
	var sz: Vector3 = max_v - min_v
	if not sz.is_finite() or sz.x < 1.0 or sz.y < 1.0 or sz.z < 1.0:
		return AABB()
	var cx: float = (min_v.x + max_v.x) * 0.5
	var cz: float = (min_v.z + max_v.z) * 0.5
	var tx: float = sz.x * 0.5 * BUILDING_CORNER_BAND_RATIO
	var tz: float = sz.z * 0.5 * BUILDING_CORNER_BAND_RATIO

	var q_min_y: PackedFloat32Array = PackedFloat32Array([INF, INF, INF, INF])
	var q_max_y: PackedFloat32Array = PackedFloat32Array([-INF, -INF, -INF, -INF])
	var q_cnt: PackedInt32Array = PackedInt32Array([0, 0, 0, 0])

	for v: Vector3 in verts:
		var dx: float = v.x - cx
		var dz: float = v.z - cz
		if absf(dx) < tx or absf(dz) < tz:
			continue
		var q: int = (1 if dx >= 0.0 else 0) | (2 if dz >= 0.0 else 0)
		q_cnt[q] += 1
		if v.y < q_min_y[q]:
			q_min_y[q] = v.y
		if v.y > q_max_y[q]:
			q_max_y[q] = v.y

	for q: int in range(4):
		if q_cnt[q] == 0:
			return AABB()

	var core_bot: float = maxf(maxf(q_min_y[0], q_min_y[1]), maxf(q_min_y[2], q_min_y[3]))
	var core_top: float = minf(minf(q_max_y[0], q_max_y[1]), minf(q_max_y[2], q_max_y[3]))
	if core_top <= core_bot + 1.0:
		return AABB()
	return AABB(Vector3(min_v.x, core_bot, min_v.z), Vector3(sz.x, core_top - core_bot, sz.z))


## Applies strict >= 0.35 m horizontal & vertical world-space inset and verifies
## minimum building height (>= 4.0 m) and minimum residual solid core dimensions.
static func _inset_solid_core_in_world(solid_local: AABB, world_xf: Transform3D, inset_m: float) -> Dictionary:
	if not world_xf.is_finite() or not solid_local.position.is_finite() or not solid_local.size.is_finite():
		return {}
	var eff_inset: float = maxf(inset_m, BUILDING_MIN_INSET_M)
	var sx: float = world_xf.basis.x.length()
	var sy: float = world_xf.basis.y.length()
	var sz: float = world_xf.basis.z.length()
	if sx < 1e-4 or sy < 1e-4 or sz < 1e-4:
		return {}
	var world_h: float = solid_local.size.y * sy
	if world_h < BUILDING_MIN_HEIGHT_M:
		return {}
	var local_inset := Vector3(eff_inset / sx, eff_inset / sy, eff_inset / sz)
	var core_local_size: Vector3 = solid_local.size - local_inset * 2.0
	if core_local_size.x <= 0.0 or core_local_size.y <= 0.0 or core_local_size.z <= 0.0:
		return {}
	var core_world_size := Vector3(core_local_size.x * sx, core_local_size.y * sy, core_local_size.z * sz)
	if core_world_size.x < BUILDING_MIN_CORE_XZ_M or core_world_size.z < BUILDING_MIN_CORE_XZ_M or core_world_size.y < BUILDING_MIN_CORE_Y_M:
		return {}
	var box_world_xf: Transform3D = world_xf * Transform3D(Basis.IDENTITY, solid_local.get_center())
	return {
		"world_xf": box_world_xf,
		"local_size": core_local_size,
		"world_size": core_world_size,
	}


static func _world_aabb_of_local_box(world_xf: Transform3D, local_size: Vector3) -> AABB:
	var half: Vector3 = local_size * 0.5
	var local_aabb := AABB(-half, local_size)
	var out_min := Vector3(INF, INF, INF)
	var out_max := Vector3(-INF, -INF, -INF)
	for i: int in range(8):
		var wp: Vector3 = world_xf * local_aabb.get_endpoint(i)
		out_min = out_min.min(wp)
		out_max = out_max.max(wp)
	return AABB(out_min, out_max - out_min)


static func _distance_point_to_aabb(p: Vector3, aabb: AABB) -> float:
	var bmin: Vector3 = aabb.position
	var bmax: Vector3 = aabb.position + aabb.size
	var dx: float = maxf(bmin.x - p.x, maxf(0.0, p.x - bmax.x))
	var dy: float = maxf(bmin.y - p.y, maxf(0.0, p.y - bmax.y))
	var dz: float = maxf(bmin.z - p.z, maxf(0.0, p.z - bmax.z))
	return sqrt(dx * dx + dy * dy + dz * dz)


func _on_body_changed(body: Node3D, id: int, entered: bool) -> void:
	if body == _player:
		if entered:
			_occupied[id] = true
		else:
			_occupied.erase(id)


func is_indoors() -> bool:
	return is_instance_valid(_player) and _player.is_inside_tree() and not _occupied.is_empty()


func _process(_delta: float) -> void:
	_sync_ranges()


## A quality change can lower a mesh's draw distance without moving the camera.
func refresh_ranges() -> void:
	_last_camera_pos = Vector3.INF
	_sync_ranges()


func _sync_ranges() -> void:
	# HLOD's visible flag is inherited. GeometryInstance3D's separate
	# distance range is renderer-only, so keep a conservative inner margin.
	if not is_instance_valid(_viewport):
		return
	var camera := _viewport.get_camera_3d()
	if not is_instance_valid(camera):
		return
	var pos := camera.global_position
	if pos.distance_squared_to(_last_camera_pos) < RANGE_STEP * RANGE_STEP:
		return
	_last_camera_pos = pos
	for instance in _occluders:
		if not is_instance_valid(instance) or not instance.is_inside_tree():
			continue
		if _building_occluder_ids.has(instance.get_instance_id()):
			continue
		var mesh := instance.get_parent() as MeshInstance3D
		if mesh == null:
			continue
		var limit := mesh.visibility_range_end - mesh.visibility_range_end_margin - RANGE_STEP
		instance.visible = mesh.visibility_range_end == 0.0 or (
			limit > 0.0 and pos.distance_squared_to(mesh.global_transform * mesh.get_aabb().get_center()) < limit * limit)
	for rec: Dictionary in _building_occluders:
		var inst: OccluderInstance3D = rec.get("instance", null) as OccluderInstance3D
		var host: Node3D = rec.get("host", null) as Node3D
		if not is_instance_valid(inst) or not inst.is_inside_tree():
			continue
		if not is_instance_valid(host) or not host.is_visible_in_tree():
			inst.visible = false
			continue
		var vis_end: float = float(rec.get("vis_end_m", 0.0))
		if vis_end <= 0.0:
			inst.visible = true
		else:
			var limit_b: float = vis_end - RANGE_STEP
			var waabb: AABB = rec.get("world_aabb", AABB()) as AABB
			inst.visible = limit_b > 0.0 and _distance_point_to_aabb(pos, waabb) < limit_b
	if GroundContacts.has_registered_seam_decals():
		GroundContacts.update_active_decal_budget(pos, "")


func stats() -> Dictionary:
	return {
		"occluders": _occluders.size(),
		"solids": _solid_count,
		"building_occluders": _building_occluders.size(),
		"building_cores": _building_core_count,
		"building_skipped": _building_skipped_count,
		"interiors": _areas.size(),
		"indoors": is_indoors(),
		"occlusion_enabled": is_instance_valid(_viewport) and _viewport.use_occlusion_culling,
	}


func clear() -> void:
	set_process(false)
	if is_instance_valid(_world) and _world.tree_exiting.is_connected(clear):
		_world.tree_exiting.disconnect(clear)
	_world = null
	if _enabled_by_us and is_instance_valid(_viewport):
		_viewport.use_occlusion_culling = false
	_enabled_by_us = false
	_viewport = null
	_player = null
	_last_camera_pos = Vector3.INF
	_solid_count = 0
	_building_core_count = 0
	_building_skipped_count = 0
	for node in _occluders + _areas:
		if is_instance_valid(node):
			node.free()
	_occluders.clear()
	_building_occluders.clear()
	_building_occluder_ids.clear()
	_areas.clear()
	_interior_world_aabbs.clear()
	_occupied.clear()
	_mesh_core_cache.clear()


func _exit_tree() -> void:
	clear()
