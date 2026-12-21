class_name SeedMicroLandscapeRuntime
extends Node3D

## Procedural Micro-Landscape & Causal Scenic Diorama Runtime (WP-V02-B).
##
## Bridges Rust GDExtension `SeedMicroLandscapeNode` (`seed_core::micro_landscape`)
## into live Godot 4.7 worlds:
## - Hydrates all 8 causal micro-landscape archetypes across the wilderness outside
##   Capital mask rects using real exported catalog `.glb` assets via `SeedAssetHydrator`.
## - Sculpts stratified `ArrayMesh` terrain stamps, hollowed sea arches, vaulted aqueduct
##   arches, hexagonal basalt columns, torii shrines, monolith rings, palisades, and dry
##   watertight plunge basins (zero flat `BoxMesh` cubes, zero static pre-filled water).
## - Renders Real-Catalog Biome Scatter (real `.glb` ruins/camp props + sculpted organic
##   multi-facet boulders, wildflowers, landmark trees, and hexagonal mineral veins).
## - Exposes interactive shrine/chest/ore/campfire/basin anchors and deterministic F5/F9
##   JSON state persistence (`serialize_state_json` / `restore_state_json`).

const DEFAULT_REGION_CENTER: Vector2 = Vector2(0.0, -640.0)
const DEFAULT_REGION_RADIUS_M: float = 1650.0
const DEFAULT_SCATTER_COUNT: int = 72
const HYDRATOR_SCRIPT: Script = preload("res://scripts/seed_asset_hydrator.gd")

var _world_seed: int = 20261221
var _region_center: Vector2 = DEFAULT_REGION_CENTER
var _region_radius_m: float = DEFAULT_REGION_RADIUS_M
var _capital_rects: Array = []
var _rust_node: Node = null
var _rust_active: bool = false

var _dioramas_root: Node3D = null
var _scatter_root: Node3D = null
var _dioramas: Array[Dictionary] = []
var _diorama_nodes: Dictionary = {}
var _fluid_sources: Array[Dictionary] = []
var _interactables: Array[Dictionary] = []
var _interactable_by_key: Dictionary = {}
var _ecology_spawn_zones: Array[Dictionary] = []
var _scatter_items: Array[Dictionary] = []

var _hydration_counts: Dictionary = {
	"catalog": 0,
	"m1_samples": 0,
	"spike": 0,
	"fallback": 0,
}
var _sculpted_mesh_count: int = 0
var _diorama_glb_prop_count: int = 0
var _scatter_glb_count: int = 0
var _scatter_multimesh_count: int = 0

var _shared_terrain_mat: StandardMaterial3D = null
var _shared_rock_mat: StandardMaterial3D = null
var _shared_timber_mat: StandardMaterial3D = null
var _shared_foliage_mat: StandardMaterial3D = null
var _shared_crystal_mat: StandardMaterial3D = null
var _shared_ember_mat: StandardMaterial3D = null
var _scatter_meshes: Dictionary = {}


func _exit_tree() -> void:
	clear_world()


# ==============================================================================
# Public API
# ==============================================================================

func attach_to_world(
	world_root: Node3D,
	world_seed: int,
	hydrator: RefCounted,
	capital_rects: Array,
	opts: Dictionary = {}
) -> Dictionary:
	clear_world()

	if world_root != null and is_instance_valid(world_root):
		if get_parent() != world_root:
			if get_parent() != null:
				get_parent().remove_child(self)
			world_root.add_child(self)

	_world_seed = world_seed
	_region_center = Vector2(
		float(opts.get("center_x", DEFAULT_REGION_CENTER.x)),
		float(opts.get("center_z", DEFAULT_REGION_CENTER.y))
	)
	_region_radius_m = clampf(float(opts.get("radius_m", DEFAULT_REGION_RADIUS_M)), 64.0, 6000.0)
	_capital_rects = _normalize_capital_rects(capital_rects)

	var enable_collision: bool = bool(opts.get("enable_collision", true))
	var enable_scatter: bool = bool(opts.get("enable_scatter", true))
	var scatter_count: int = clampi(int(opts.get("scatter_count", DEFAULT_SCATTER_COUNT)), 8, 512)
	var effective_hydrator: RefCounted = hydrator if hydrator != null else (HYDRATOR_SCRIPT.new() as RefCounted)

	_ensure_rust_node()
	_ensure_shared_resources()
	_create_scene_roots()

	if not _rust_active or _rust_node == null:
		return {
			"ok": false,
			"error": "seed_micro_landscape_node_unavailable",
			"rust_active": false,
			"diorama_count": 0,
		}

	var raw_dioramas_v: Variant = _rust_node.call(
		"generate_region",
		_world_seed,
		_region_center.x,
		_region_center.y,
		_region_radius_m,
		_capital_rects
	)
	var raw_dioramas: Array = raw_dioramas_v as Array if (raw_dioramas_v is Array) else []

	var raw_scatter: Array = []
	if enable_scatter:
		var raw_scatter_v: Variant = _rust_node.call(
			"generate_biome_scatter",
			_world_seed,
			_region_center.x,
			_region_center.y,
			_region_radius_m,
			_capital_rects,
			scatter_count
		)
		raw_scatter = raw_scatter_v as Array if (raw_scatter_v is Array) else []

	_hydrate_all_dioramas(raw_dioramas, effective_hydrator, enable_collision)
	if enable_scatter:
		_hydrate_biome_scatter(raw_scatter, effective_hydrator, enable_collision)

	var stats: Dictionary = get_stats()
	stats["ok"] = true
	return stats


func sample_terrain_delta(x: float, z: float) -> Dictionary:
	if _rust_active and _rust_node != null and is_instance_valid(_rust_node):
		var res: Variant = _rust_node.call("sample_terrain_delta", x, z)
		if res is Dictionary:
			return res as Dictionary
	return {
		"ok": false,
		"has_stamp": false,
		"delta_y_m": 0.0,
		"flatten_weight": 0.0,
		"flatten_target_y_m": 0.0,
		"blend_weight": 0.0,
		"semantic_material_id": 0,
		"material_key": "",
		"diorama_id": "",
		"archetype": "",
		"is_dry_basin": false,
	}


func get_diorama_catalog_ids() -> PackedStringArray:
	_ensure_rust_node()
	if _rust_active and _rust_node != null and is_instance_valid(_rust_node):
		var res: Variant = _rust_node.call("get_diorama_catalog_ids")
		if res is PackedStringArray:
			return res as PackedStringArray
	return PackedStringArray()


func get_dioramas() -> Array[Dictionary]:
	return _dioramas.duplicate(true)


func get_fluid_sources() -> Array[Dictionary]:
	return _fluid_sources.duplicate(true)


func get_interactables() -> Array[Dictionary]:
	return _interactables.duplicate(true)


func get_ecology_spawn_zones() -> Array[Dictionary]:
	return _ecology_spawn_zones.duplicate(true)


func get_state_digest() -> String:
	if _rust_active and _rust_node != null and is_instance_valid(_rust_node):
		return str(_rust_node.call("get_state_digest"))
	return ""


func serialize_state_json() -> String:
	if _rust_active and _rust_node != null and is_instance_valid(_rust_node):
		return str(_rust_node.call("serialize_state_json"))
	return "{}"


func restore_state_json(
	snapshot_json: String,
	world_root: Node3D = null,
	hydrator: RefCounted = null,
	enable_collision: bool = true
) -> Dictionary:
	var target_parent: Node3D = world_root if (world_root != null and is_instance_valid(world_root)) else (get_parent() as Node3D)
	clear_world()

	if target_parent != null and is_instance_valid(target_parent) and get_parent() != target_parent:
		if get_parent() != null:
			get_parent().remove_child(self)
		target_parent.add_child(self)

	_ensure_rust_node()
	_ensure_shared_resources()
	_create_scene_roots()

	if not _rust_active or _rust_node == null:
		return {"ok": false, "error": "seed_micro_landscape_node_unavailable"}

	var res_v: Variant = _rust_node.call("restore_state_json", snapshot_json)
	if not (res_v is Dictionary):
		return {"ok": false, "error": "restore_returned_non_dict"}
	var res: Dictionary = res_v as Dictionary
	if not bool(res.get("ok", false)):
		return res

	_world_seed = int(res.get("world_seed", _world_seed))
	var effective_hydrator: RefCounted = hydrator if hydrator != null else (HYDRATOR_SCRIPT.new() as RefCounted)

	var inst_v: Variant = _rust_node.call("get_instances")
	var raw_dioramas: Array = inst_v as Array if (inst_v is Array) else []
	var scat_v: Variant = _rust_node.call("get_scatter_items")
	var raw_scatter: Array = scat_v as Array if (scat_v is Array) else []

	_hydrate_all_dioramas(raw_dioramas, effective_hydrator, enable_collision)
	_hydrate_biome_scatter(raw_scatter, effective_hydrator, enable_collision)

	# Restore visual state for any previously interacted anchors
	for rec: Dictionary in _interactables:
		var did: String = str(rec.get("diorama_id", ""))
		var aid: String = str(rec.get("anchor_id", ""))
		var saved_state: String = str(_rust_node.call("get_interaction_state", did, aid))
		if not saved_state.is_empty():
			rec["state"] = saved_state
			_apply_interactable_visual_state(rec)

	var out: Dictionary = get_stats()
	out["ok"] = true
	out["restored_digest"] = str(res.get("state_digest", ""))
	out["restored_interactions"] = int(res.get("interaction_count", 0))
	return out


func interact_anchor(diorama_id: String, anchor_id: String) -> Dictionary:
	var key: String = "%s::%s" % [diorama_id, anchor_id]
	if not _interactable_by_key.has(key):
		return {"ok": false, "error": "anchor_not_found", "key": key}

	var rec: Dictionary = _interactable_by_key[key] as Dictionary
	var kind: String = str(rec.get("kind", ""))
	var cur_state: String = str(rec.get("state", "pristine"))
	var next_state: String = cur_state
	var reward_tag: String = ""

	match kind:
		"shrine":
			next_state = "blessed"
			reward_tag = "shrine_blessing"
		"chest":
			next_state = "opened"
			reward_tag = "diorama_relic_loot"
		"ore_vein":
			next_state = "mined"
			reward_tag = "crystal_basalt_ore"
		"campfire":
			next_state = "extinguished" if cur_state == "lit" else "lit"
			reward_tag = "campfire_rest"
		"basin":
			next_state = "drawn"
			reward_tag = "fresh_spring_water"
		_:
			next_state = "activated"
			reward_tag = "diorama_discovery"

	rec["state"] = next_state
	_apply_interactable_visual_state(rec)

	var synced: bool = false
	if _rust_active and _rust_node != null and is_instance_valid(_rust_node):
		synced = bool(_rust_node.call("record_anchor_interaction", diorama_id, anchor_id, next_state))

	return {
		"ok": true,
		"diorama_id": diorama_id,
		"anchor_id": anchor_id,
		"kind": kind,
		"previous_state": cur_state,
		"state": next_state,
		"reward_tag": reward_tag,
		"synced_to_rust": synced,
		"state_digest": get_state_digest(),
	}


func interact_nearest(world_pos: Vector3, max_dist_m: float = 4.5) -> Dictionary:
	var best_rec: Dictionary = {}
	var best_d2: float = max_dist_m * max_dist_m
	for rec: Dictionary in _interactables:
		var pos: Vector3 = rec.get("world_pos", Vector3.ZERO) as Vector3
		var d2: float = world_pos.distance_squared_to(pos)
		if d2 <= best_d2:
			best_d2 = d2
			best_rec = rec
	if best_rec.is_empty():
		return {"ok": false, "error": "no_interactable_in_range"}
	return interact_anchor(str(best_rec["diorama_id"]), str(best_rec["anchor_id"]))


func get_stats() -> Dictionary:
	var archetype_counts: Dictionary = {}
	for d: Dictionary in _dioramas:
		var arch: String = str(d.get("archetype", ""))
		archetype_counts[arch] = int(archetype_counts.get(arch, 0)) + 1

	return {
		"world_seed": _world_seed,
		"rust_active": _rust_active,
		"diorama_count": _dioramas.size(),
		"archetype_counts": archetype_counts,
		"archetype_diversity": archetype_counts.size(),
		"diorama_glb_prop_count": _diorama_glb_prop_count,
		"sculpted_mesh_count": _sculpted_mesh_count,
		"fluid_source_count": _fluid_sources.size(),
		"interactable_count": _interactables.size(),
		"ecology_zone_count": _ecology_spawn_zones.size(),
		"scatter_total_count": _scatter_items.size(),
		"scatter_glb_count": _scatter_glb_count,
		"scatter_multimesh_count": _scatter_multimesh_count,
		"hydration_counts": _hydration_counts.duplicate(true),
		"state_digest": get_state_digest(),
	}


func clear_world() -> void:
	for root_node: Node3D in [_scatter_root, _dioramas_root]:
		if root_node != null and is_instance_valid(root_node):
			if root_node.get_parent() == self:
				remove_child(root_node)
			root_node.free()
	_dioramas_root = null
	_scatter_root = null

	if _rust_node != null and is_instance_valid(_rust_node):
		if _rust_node.has_method("clear_region"):
			_rust_node.call("clear_region")
		if _rust_node.get_parent() == self:
			remove_child(_rust_node)
		_rust_node.free()
	_rust_node = null
	_rust_active = false

	_dioramas.clear()
	_diorama_nodes.clear()
	_fluid_sources.clear()
	_interactables.clear()
	_interactable_by_key.clear()
	_ecology_spawn_zones.clear()
	_scatter_items.clear()
	_scatter_meshes.clear()

	_shared_terrain_mat = null
	_shared_rock_mat = null
	_shared_timber_mat = null
	_shared_foliage_mat = null
	_shared_crystal_mat = null
	_shared_ember_mat = null

	_hydration_counts = {
		"catalog": 0,
		"m1_samples": 0,
		"spike": 0,
		"fallback": 0,
	}
	_sculpted_mesh_count = 0
	_diorama_glb_prop_count = 0
	_scatter_glb_count = 0
	_scatter_multimesh_count = 0


# ==============================================================================
# Internal Initialization & Hydration
# ==============================================================================

func _ensure_rust_node() -> void:
	if _rust_node != null and is_instance_valid(_rust_node):
		return
	if ClassDB.class_exists(&"SeedMicroLandscapeNode"):
		var inst: Variant = ClassDB.instantiate(&"SeedMicroLandscapeNode")
		if inst is Node:
			_rust_node = inst as Node
			_rust_node.name = "SeedMicroLandscapeNode"
			add_child(_rust_node)
			_rust_active = (
				_rust_node.has_method("generate_region")
				and _rust_node.has_method("sample_terrain_delta")
				and _rust_node.has_method("get_diorama_catalog_ids")
			)


func _create_scene_roots() -> void:
	_dioramas_root = Node3D.new()
	_dioramas_root.name = "ScenicMicroLandscapes"
	add_child(_dioramas_root)

	_scatter_root = Node3D.new()
	_scatter_root.name = "BiomeCatalogScatter"
	add_child(_scatter_root)


func _ensure_shared_resources() -> void:
	if _shared_terrain_mat == null:
		_shared_terrain_mat = StandardMaterial3D.new()
		_shared_terrain_mat.vertex_color_use_as_albedo = true
		_shared_terrain_mat.roughness = 0.89
		_shared_terrain_mat.metallic = 0.02

	if _shared_rock_mat == null:
		_shared_rock_mat = StandardMaterial3D.new()
		_shared_rock_mat.vertex_color_use_as_albedo = true
		_shared_rock_mat.roughness = 0.86
		_shared_rock_mat.metallic = 0.04

	if _shared_timber_mat == null:
		_shared_timber_mat = StandardMaterial3D.new()
		_shared_timber_mat.vertex_color_use_as_albedo = true
		_shared_timber_mat.roughness = 0.72
		_shared_timber_mat.metallic = 0.05

	if _shared_foliage_mat == null:
		_shared_foliage_mat = StandardMaterial3D.new()
		_shared_foliage_mat.vertex_color_use_as_albedo = true
		_shared_foliage_mat.roughness = 0.84
		_shared_foliage_mat.cull_mode = BaseMaterial3D.CULL_DISABLED

	if _shared_crystal_mat == null:
		_shared_crystal_mat = StandardMaterial3D.new()
		_shared_crystal_mat.vertex_color_use_as_albedo = true
		_shared_crystal_mat.roughness = 0.24
		_shared_crystal_mat.metallic = 0.22
		_shared_crystal_mat.emission_enabled = true
		_shared_crystal_mat.emission = Color(0.26, 0.72, 0.88, 1.0)
		_shared_crystal_mat.emission_energy_multiplier = 1.45

	if _shared_ember_mat == null:
		_shared_ember_mat = StandardMaterial3D.new()
		_shared_ember_mat.vertex_color_use_as_albedo = true
		_shared_ember_mat.roughness = 0.45
		_shared_ember_mat.emission_enabled = true
		_shared_ember_mat.emission = Color(1.0, 0.46, 0.14, 1.0)
		_shared_ember_mat.emission_energy_multiplier = 2.1

	if _scatter_meshes.is_empty():
		_scatter_meshes["boulder_cluster"] = _build_sculpted_boulder_cluster_mesh()
		_scatter_meshes["wildflower_patch"] = _build_sculpted_wildflower_patch_mesh()
		_scatter_meshes["landmark_tree"] = _build_sculpted_landmark_tree_mesh()
		_scatter_meshes["mineral_vein"] = _build_sculpted_mineral_vein_mesh()


func _normalize_capital_rects(raw_rects: Array) -> Array:
	var out: Array = []
	for idx: int in range(raw_rects.size()):
		var item: Variant = raw_rects[idx]
		if item is Dictionary:
			var d: Dictionary = item as Dictionary
			var has_min: bool = d.has("min_x") and d.has("max_x") and d.has("min_z") and d.has("max_z")
			var has_xy: bool = d.has("x_min") and d.has("x_max") and d.has("z_min") and d.has("z_max")
			if has_min or has_xy:
				var x0: float = float(d["min_x"]) if has_min else float(d["x_min"])
				var x1: float = float(d["max_x"]) if has_min else float(d["x_max"])
				var z0: float = float(d["min_z"]) if has_min else float(d["z_min"])
				var z1: float = float(d["max_z"]) if has_min else float(d["z_max"])
				out.append({
					"id": str(d.get("id", "capital_rect_%d" % idx)),
					"min_x": minf(x0, x1),
					"max_x": maxf(x0, x1),
					"min_z": minf(z0, z1),
					"max_z": maxf(z0, z1),
					"y": float(d.get("y", d.get("top_y", 0.0))),
				})
		elif item is Rect2:
			var r: Rect2 = item as Rect2
			out.append({
				"id": "capital_rect_%d" % idx,
				"min_x": r.position.x,
				"max_x": r.position.x + r.size.x,
				"min_z": r.position.y,
				"max_z": r.position.y + r.size.y,
				"y": 0.0,
			})
	return out


func _hydrate_all_dioramas(
	raw_dioramas: Array,
	hydrator: RefCounted,
	enable_collision: bool
) -> void:
	for raw_v: Variant in raw_dioramas:
		if not (raw_v is Dictionary):
			continue
		var d: Dictionary = (raw_v as Dictionary).duplicate(true)
		var did: String = str(d.get("id", ""))
		var archetype: String = str(d.get("archetype", ""))
		var world_pos: Vector3 = d.get("world_pos", Vector3.ZERO) as Vector3
		var yaw: float = float(d.get("yaw", 0.0))
		var radius_m: float = float(d.get("radius_m", 18.0))
		var stamp: Dictionary = d.get("terrain_stamp", {}) as Dictionary

		var dio_node: Node3D = Node3D.new()
		dio_node.name = "Diorama_%s" % did
		dio_node.transform = Transform3D(Basis(Vector3.UP, yaw), world_pos)
		dio_node.set_meta("diorama_id", did)
		dio_node.set_meta("archetype", archetype)
		dio_node.set_meta("biome", str(d.get("biome", "")))
		dio_node.set_meta("radius_m", radius_m)
		_dioramas_root.add_child(dio_node)
		_diorama_nodes[did] = dio_node

		# 1. Sculpted stratified terrain stamp ArrayMesh + Jolt ConcavePolygonShape3D
		_attach_terrain_stamp_mesh(dio_node, did, archetype, world_pos, yaw, stamp, enable_collision)

		# 2. Archetype-specific sculpted geological & architectural ArrayMesh centerpiece
		_attach_archetype_sculpted_geometry(dio_node, archetype, radius_m, enable_collision)

		# 3. Hydrate real catalog `.glb` prop anchors via SeedAssetHydrator
		var hydrated_props: Array = []
		var prop_anchors: Array = d.get("prop_anchors", []) as Array
		for pa_v: Variant in prop_anchors:
			if not (pa_v is Dictionary):
				continue
			var pa: Dictionary = pa_v as Dictionary
			var asset_id: String = str(pa.get("asset_id", ""))
			var anchor_id: String = str(pa.get("anchor_id", asset_id))
			var local_pos: Vector3 = pa.get("local_pos", Vector3.ZERO) as Vector3
			var local_yaw: float = float(pa.get("local_yaw", 0.0))
			var sc: float = clampf(float(pa.get("scale", 1.0)), 0.25, 2.5)
			var local_xform: Transform3D = Transform3D(Basis(Vector3.UP, local_yaw), local_pos)

			var h_opts: Dictionary = {
				"node_name": "%s_%s" % [anchor_id, asset_id],
				"collision": enable_collision,
				"visual_scale": Vector3(sc, sc, sc),
				"as_creature": bool(pa.get("as_creature", false)),
			}
			var hres: Dictionary = hydrator.call("hydrate_asset", asset_id, dio_node, local_xform, h_opts) as Dictionary
			var h_src: String = str(hres.get("hydrated_from", "fallback"))
			_hydration_counts[h_src] = int(_hydration_counts.get(h_src, 0)) + 1
			_diorama_glb_prop_count += 1

			var pnode: Node3D = hres.get("node", null) as Node3D
			var interact_kind: String = str(pa.get("interact_kind", ""))
			if pnode != null and is_instance_valid(pnode) and not interact_kind.is_empty():
				pnode.set_meta("interactable_id", "%s_%s" % [did, anchor_id])
				pnode.set_meta("interactable_kind", interact_kind)
				pnode.set_meta("interactable_label", str(pa.get("interact_label", anchor_id)))
				pnode.set_meta("interactable_hint", str(pa.get("interact_hint", "[E] 交互")))
				pnode.set_meta("diorama_id", did)
				pnode.set_meta("anchor_id", anchor_id)

			hydrated_props.append({
				"anchor_id": anchor_id,
				"asset_id": asset_id,
				"role": str(pa.get("role", "")),
				"hydrated_from": h_src,
				"ok": bool(hres.get("ok", false)),
			})

		# 4. Register dynamic runtime fluid sources (dry carved basins -> zero static water!)
		var raw_fluids: Array = d.get("fluid_sources", []) as Array
		for fs_v: Variant in raw_fluids:
			if not (fs_v is Dictionary):
				continue
			var fs: Dictionary = fs_v as Dictionary
			var local_fpos: Vector3 = fs.get("local_pos", Vector3.ZERO) as Vector3
			var local_fdir: Vector3 = fs.get("flow_dir", Vector3.DOWN) as Vector3
			var world_fpos: Vector3 = dio_node.transform * local_fpos
			var world_fdir: Vector3 = (dio_node.transform.basis * local_fdir).normalized()

			var emitter_marker: Node3D = Node3D.new()
			emitter_marker.name = "FluidSource_%s" % str(fs.get("source_id", "lip"))
			emitter_marker.position = local_fpos
			emitter_marker.set_meta("fluid_source_id", str(fs.get("source_id", "")))
			emitter_marker.set_meta("fluid_kind", str(fs.get("fluid_kind", "water")))
			emitter_marker.set_meta("flow_rate_lps", float(fs.get("flow_rate_lps", 10.0)))
			emitter_marker.set_meta("basin_capacity_l", float(fs.get("basin_capacity_l", 1000.0)))
			emitter_marker.set_meta("world_flow_dir", world_fdir)
			dio_node.add_child(emitter_marker)

			_fluid_sources.append({
				"diorama_id": did,
				"archetype": archetype,
				"source_id": str(fs.get("source_id", "")),
				"fluid_kind": str(fs.get("fluid_kind", "water")),
				"world_pos": world_fpos,
				"flow_dir": world_fdir,
				"flow_rate_lps": float(fs.get("flow_rate_lps", 10.0)),
				"basin_capacity_l": float(fs.get("basin_capacity_l", 1000.0)),
			})

		# 5. Build interactive anchors (shrine, chest, ore_vein, campfire, basin)
		var raw_inter: Array = d.get("interactables", []) as Array
		for ia_v: Variant in raw_inter:
			if not (ia_v is Dictionary):
				continue
			var ia: Dictionary = ia_v as Dictionary
			_attach_interactable_fixture(dio_node, did, archetype, ia, enable_collision)

		# 6. Register ecology spawn tags for living-world ecosystem integration
		var eco_tags: PackedStringArray = d.get("ecology_spawn_tags", PackedStringArray()) as PackedStringArray
		_ecology_spawn_zones.append({
			"diorama_id": did,
			"archetype": archetype,
			"biome": str(d.get("biome", "")),
			"world_pos": world_pos,
			"radius_m": radius_m,
			"tags": eco_tags,
		})

		d["hydrated_props"] = hydrated_props
		_dioramas.append(d)


func _hydrate_biome_scatter(
	raw_scatter: Array,
	hydrator: RefCounted,
	enable_collision: bool
) -> void:
	var grouped_multi: Dictionary = {
		"boulder_cluster": [],
		"wildflower_patch": [],
		"landmark_tree": [],
		"mineral_vein": [],
	}

	for item_v: Variant in raw_scatter:
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = (item_v as Dictionary).duplicate(true)
		var sid: String = str(item.get("id", ""))
		var kind: String = str(item.get("kind", "boulder_cluster"))
		var asset_id: String = str(item.get("asset_id", ""))
		var has_real_glb: bool = bool(item.get("has_real_glb", false))
		var wpos: Vector3 = item.get("world_pos", Vector3.ZERO) as Vector3
		var yaw: float = float(item.get("yaw", 0.0))
		var sc: float = clampf(float(item.get("scale", 1.0)), 0.25, 2.5)
		var tint: Color = item.get("tint", Color(0.6, 0.6, 0.55, 1.0)) as Color

		if has_real_glb and not asset_id.is_empty():
			var xform: Transform3D = Transform3D(Basis(Vector3.UP, yaw), wpos)
			var hres: Dictionary = hydrator.call("hydrate_asset", asset_id, _scatter_root, xform, {
				"node_name": sid,
				"collision": enable_collision,
				"visual_scale": Vector3(sc, sc, sc),
			}) as Dictionary
			var h_src: String = str(hres.get("hydrated_from", "fallback"))
			_hydration_counts[h_src] = int(_hydration_counts.get(h_src, 0)) + 1
			_scatter_glb_count += 1
			item["hydrated_from"] = h_src
		elif grouped_multi.has(kind):
			var xf: Transform3D = Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3(sc, sc, sc)), wpos)
			(grouped_multi[kind] as Array).append({"xform": xf, "color": tint})
			item["hydrated_from"] = "sculpted_multimesh"
		_scatter_items.append(item)

	for mkey_v: Variant in grouped_multi.keys():
		var mkey: String = str(mkey_v)
		var entries: Array = grouped_multi[mkey] as Array
		if entries.is_empty() or not _scatter_meshes.has(mkey):
			continue
		var mm: MultiMesh = MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.use_colors = true
		mm.mesh = _scatter_meshes[mkey] as Mesh
		mm.instance_count = entries.size()
		for i: int in range(entries.size()):
			var e: Dictionary = entries[i] as Dictionary
			mm.set_instance_transform(i, e["xform"] as Transform3D)
			mm.set_instance_color(i, e["color"] as Color)

		var mmi: MultiMeshInstance3D = MultiMeshInstance3D.new()
		mmi.name = "Scatter_%s" % mkey
		mmi.multimesh = mm
		if mkey == "wildflower_patch" or mkey == "landmark_tree":
			mmi.material_override = _shared_foliage_mat
		elif mkey == "mineral_vein":
			mmi.material_override = _shared_crystal_mat
		else:
			mmi.material_override = _shared_rock_mat
		mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF if mkey == "wildflower_patch" else GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		_scatter_root.add_child(mmi)
		_scatter_multimesh_count += entries.size()


# ==============================================================================
# Sculpted Stratified Terrain Stamp ArrayMesh & Archetype Landform Geometry
# (Strictly ArrayMesh - ZERO BoxMesh / flat colored cubes)
# ==============================================================================

func _attach_terrain_stamp_mesh(
	parent: Node3D,
	diorama_id: String,
	archetype: String,
	world_pos: Vector3,
	yaw: float,
	stamp: Dictionary,
	enable_collision: bool
) -> void:
	var outer_r: float = clampf(float(stamp.get("outer_radius_m", 22.0)), 10.0, 36.0)
	var grid_n: int = 18
	var step_m: float = (outer_r * 2.0) / float(grid_n)
	var stride: int = grid_n + 1

	var heights: PackedFloat32Array = PackedFloat32Array()
	heights.resize(stride * stride)
	var mat_keys: Array[String] = []
	mat_keys.resize(stride * stride)
	var dry_flags: PackedByteArray = PackedByteArray()
	dry_flags.resize(stride * stride)

	var cos_y: float = cos(yaw)
	var sin_y: float = sin(yaw)

	for iz: int in range(stride):
		var lz: float = -outer_r + float(iz) * step_m
		for ix: int in range(stride):
			var lx: float = -outer_r + float(ix) * step_m
			var idx: int = iz * stride + ix
			# Convert diorama-local (lx, lz) into world XZ for exact stamp sampling
			var wx: float = world_pos.x + lx * cos_y - lz * sin_y
			var wz: float = world_pos.z + lx * sin_y + lz * cos_y
			var s: Dictionary = sample_terrain_delta(wx, wz)
			var dy: float = float(s.get("delta_y_m", 0.0))
			var fw: float = float(s.get("flatten_weight", 0.0))
			var ft: float = float(s.get("flatten_target_y_m", world_pos.y)) - world_pos.y
			var local_y: float = lerpf(0.0, ft, fw) + dy
			# Taper outer perimeter gently below ground so skirts seat with zero gaps
			var r_norm: float = sqrt(lx * lx + lz * lz) / outer_r
			if r_norm > 0.85:
				local_y -= clampf((r_norm - 0.85) / 0.15, 0.0, 1.0) * 0.45
			heights[idx] = local_y
			mat_keys[idx] = str(s.get("material_key", ""))
			dry_flags[idx] = 1 if bool(s.get("is_dry_basin", false)) else 0

	var pos: PackedVector3Array = PackedVector3Array()
	var nrm: PackedVector3Array = PackedVector3Array()
	var col: PackedColorArray = PackedColorArray()
	var indices: PackedInt32Array = PackedInt32Array()
	var col_faces: PackedVector3Array = PackedVector3Array()

	for iz: int in range(stride):
		var lz: float = -outer_r + float(iz) * step_m
		for ix: int in range(stride):
			var lx: float = -outer_r + float(ix) * step_m
			var idx: int = iz * stride + ix
			var y: float = heights[idx]
			pos.append(Vector3(lx, y, lz))

			var h_l: float = heights[iz * stride + maxi(0, ix - 1)]
			var h_r: float = heights[iz * stride + mini(grid_n, ix + 1)]
			var h_d: float = heights[maxi(0, iz - 1) * stride + ix]
			var h_u: float = heights[mini(grid_n, iz + 1) * stride + ix]
			var normal: Vector3 = Vector3(h_l - h_r, 2.0 * step_m, h_d - h_u).normalized()
			nrm.append(normal)

			var slope_steep: float = clampf(1.0 - normal.y, 0.0, 1.0)
			var base_col: Color = _stamp_strata_color(archetype, mat_keys[idx], y, slope_steep, dry_flags[idx] == 1)
			var ao: float = clampf(0.84 + 0.16 * normal.y - (0.08 if y < -0.5 else 0.0), 0.68, 1.05)
			col.append(Color(
				clampf(base_col.r * ao, 0.0, 1.0),
				clampf(base_col.g * ao, 0.0, 1.0),
				clampf(base_col.b * ao, 0.0, 1.0),
				1.0
			))

	for iz: int in range(grid_n):
		for ix: int in range(grid_n):
			var i0: int = iz * stride + ix
			var i1: int = i0 + 1
			var i2: int = (iz + 1) * stride + ix
			var i3: int = i2 + 1
			var cx: float = -outer_r + (float(ix) + 0.5) * step_m
			var cz: float = -outer_r + (float(iz) + 0.5) * step_m
			if cx * cx + cz * cz > (outer_r * outer_r * 1.04):
				continue
			indices.append(i0)
			indices.append(i1)
			indices.append(i3)
			indices.append(i0)
			indices.append(i3)
			indices.append(i2)
			if enable_collision:
				col_faces.append(pos[i0])
				col_faces.append(pos[i1])
				col_faces.append(pos[i3])
				col_faces.append(pos[i0])
				col_faces.append(pos[i3])
				col_faces.append(pos[i2])

	if indices.is_empty():
		return

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = pos
	arrays[Mesh.ARRAY_NORMAL] = nrm
	arrays[Mesh.ARRAY_COLOR] = col
	arrays[Mesh.ARRAY_INDEX] = indices

	var mesh: ArrayMesh = ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	mesh.surface_set_material(0, _shared_terrain_mat)

	var mi: MeshInstance3D = MeshInstance3D.new()
	mi.name = "TerrainStampMesh_%s" % diorama_id
	mi.mesh = mesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	parent.add_child(mi)
	_sculpted_mesh_count += 1

	if enable_collision and not col_faces.is_empty():
		var body: StaticBody3D = StaticBody3D.new()
		body.name = "TerrainStampCollider"
		var cshape: CollisionShape3D = CollisionShape3D.new()
		var concave: ConcavePolygonShape3D = ConcavePolygonShape3D.new()
		concave.backface_collision = true
		concave.set_faces(col_faces)
		cshape.shape = concave
		body.add_child(cshape)
		parent.add_child(body)


func _stamp_strata_color(
	archetype: String,
	mat_key: String,
	local_y: float,
	slope_steep: float,
	is_dry_basin: bool
) -> Color:
	var strata_band: float = sin(local_y * 2.6) * 0.055
	var base: Color
	if is_dry_basin or mat_key == "river_gravel":
		base = Color(0.36, 0.39, 0.38, 1.0)
	elif mat_key == "sand":
		base = Color(0.76, 0.68, 0.50, 1.0)
	elif mat_key == "basalt":
		base = Color(0.24, 0.26, 0.30, 1.0)
	elif mat_key == "crystal_vein":
		base = Color(0.28, 0.34, 0.40, 1.0)
	elif mat_key == "limestone":
		base = Color(0.70, 0.65, 0.54, 1.0)
	elif mat_key == "ashlar" or mat_key == "moss_ashlar" or mat_key == "flagstone":
		base = Color(0.54, 0.55, 0.50, 1.0)
	elif mat_key == "meadow_soil" or mat_key == "meadow_terrace":
		base = Color(0.35, 0.52, 0.28, 1.0)
	elif archetype == "bandit_watch_crag":
		base = Color(0.56, 0.43, 0.31, 1.0)
	else:
		base = Color(0.46, 0.49, 0.42, 1.0)

	if slope_steep > 0.28:
		var rock_strata: Color = Color(0.38 + strata_band, 0.36 + strata_band, 0.34 + strata_band, 1.0)
		base = base.lerp(rock_strata, clampf(slope_steep * 1.4, 0.0, 0.85))
	else:
		base = Color(
			clampf(base.r + strata_band * 0.5, 0.0, 1.0),
			clampf(base.g + strata_band * 0.5, 0.0, 1.0),
			clampf(base.b + strata_band * 0.5, 0.0, 1.0),
			1.0
		)
	return base


func _attach_archetype_sculpted_geometry(
	parent: Node3D,
	archetype: String,
	radius_m: float,
	enable_collision: bool
) -> void:
	var geo_root: Node3D = Node3D.new()
	geo_root.name = "ArchetypeSculptedFeatures"
	parent.add_child(geo_root)

	match archetype:
		"waterfall_plunge_gorge":
			var cliff_mesh: ArrayMesh = _build_waterfall_amphitheater_lip_mesh()
			_spawn_sculpted_mesh(geo_root, "WaterfallCliffLip", cliff_mesh, _shared_rock_mat, Transform3D.IDENTITY, enable_collision)
		"ancient_aqueduct_ruin_crossing":
			var aq_mesh: ArrayMesh = _build_aqueduct_ruin_arches_mesh()
			_spawn_sculpted_mesh(geo_root, "AqueductBrokenArches", aq_mesh, _shared_rock_mat, Transform3D.IDENTITY, enable_collision)
		"wayside_shrine_grove":
			var torii_mesh: ArrayMesh = _build_shrine_torii_and_steps_mesh()
			_spawn_sculpted_mesh(geo_root, "ShrineToriiAndSteps", torii_mesh, _shared_rock_mat, Transform3D.IDENTITY, enable_collision)
			var tree_mesh: ArrayMesh = _build_sculpted_landmark_tree_mesh()
			var tree_xf: Transform3D = Transform3D(Basis.IDENTITY.scaled(Vector3(1.85, 2.05, 1.85)), Vector3(-6.4, 0.4, -3.5))
			_spawn_sculpted_mesh(geo_root, "AncientSacredTree", tree_mesh, _shared_foliage_mat, tree_xf, enable_collision)
		"crystal_basalt_outcrop":
			var hex_mesh: ArrayMesh = _build_hexagonal_basalt_columns_mesh()
			_spawn_sculpted_mesh(geo_root, "HexBasaltColumns", hex_mesh, _shared_rock_mat, Transform3D.IDENTITY, enable_collision)
			var cry_mesh: ArrayMesh = _build_crystal_cluster_spires_mesh()
			_spawn_sculpted_mesh(geo_root, "GlowingCrystalClusters", cry_mesh, _shared_crystal_mat, Transform3D.IDENTITY, false)
		"coastal_sea_arch_cove":
			var arch_mesh: ArrayMesh = _build_coastal_sea_arch_mesh()
			_spawn_sculpted_mesh(geo_root, "CoastalSeaArch", arch_mesh, _shared_rock_mat, Transform3D.IDENTITY, enable_collision)
			var pier_mesh: ArrayMesh = _build_coastal_pier_ruins_mesh()
			_spawn_sculpted_mesh(geo_root, "CoastalPierPilings", pier_mesh, _shared_timber_mat, Transform3D.IDENTITY, enable_collision)
		"shepherd_terraced_hollow":
			var wall_mesh: ArrayMesh = _build_shepherd_drystone_walls_mesh(radius_m)
			_spawn_sculpted_mesh(geo_root, "DryStoneMeadowWalls", wall_mesh, _shared_rock_mat, Transform3D.IDENTITY, enable_collision)
			var well_mesh: ArrayMesh = _build_circular_stone_well_mesh()
			_spawn_sculpted_mesh(geo_root, "StonePastureWell", well_mesh, _shared_rock_mat, Transform3D(Basis.IDENTITY, Vector3(1.5, 0.0, 6.2)), enable_collision)
		"sunken_waystone_ring":
			var ring_mesh: ArrayMesh = _build_waystone_monolith_ring_mesh()
			_spawn_sculpted_mesh(geo_root, "MossyMonolithRing", ring_mesh, _shared_rock_mat, Transform3D.IDENTITY, enable_collision)
			var rune_mesh: ArrayMesh = _build_waystone_glyph_bands_mesh()
			_spawn_sculpted_mesh(geo_root, "WaystoneGlyphGlow", rune_mesh, _shared_crystal_mat, Transform3D.IDENTITY, false)
		"bandit_watch_crag":
			var palisade_mesh: ArrayMesh = _build_bandit_palisade_overlook_mesh()
			_spawn_sculpted_mesh(geo_root, "BanditPalisadeOverlook", palisade_mesh, _shared_timber_mat, Transform3D.IDENTITY, enable_collision)
			var barrels_mesh: ArrayMesh = _build_banded_supply_barrels_mesh()
			_spawn_sculpted_mesh(geo_root, "BanditSupplyBarrels", barrels_mesh, _shared_timber_mat, Transform3D(Basis.IDENTITY, Vector3(3.2, 4.1, 0.8)), enable_collision)


func _spawn_sculpted_mesh(
	parent: Node3D,
	node_name: String,
	mesh: ArrayMesh,
	mat: Material,
	xform: Transform3D,
	enable_collision: bool
) -> MeshInstance3D:
	if mesh == null or mesh.get_surface_count() == 0:
		return null
	mesh.surface_set_material(0, mat)
	var mi: MeshInstance3D = MeshInstance3D.new()
	mi.name = node_name
	mi.mesh = mesh
	mi.transform = xform
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	parent.add_child(mi)
	_sculpted_mesh_count += 1

	if enable_collision:
		var arrays: Array = mesh.surface_get_arrays(0)
		var verts: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array
		var idx: PackedInt32Array = arrays[Mesh.ARRAY_INDEX] as PackedInt32Array
		if not verts.is_empty() and idx.size() >= 3:
			var faces: PackedVector3Array = PackedVector3Array()
			faces.resize(idx.size())
			for i: int in range(idx.size()):
				faces[i] = verts[idx[i]]
			var body: StaticBody3D = StaticBody3D.new()
			body.name = "%sCollider" % node_name
			var cshape: CollisionShape3D = CollisionShape3D.new()
			var concave: ConcavePolygonShape3D = ConcavePolygonShape3D.new()
			concave.set_faces(faces)
			cshape.shape = concave
			body.add_child(cshape)
			mi.add_child(body)
	return mi


func _attach_interactable_fixture(
	dio_node: Node3D,
	diorama_id: String,
	archetype: String,
	ia: Dictionary,
	enable_collision: bool
) -> void:
	var aid: String = str(ia.get("anchor_id", "anchor"))
	var kind: String = str(ia.get("kind", "shrine"))
	var label_zh: String = str(ia.get("label_zh", aid))
	var hint_zh: String = str(ia.get("hint_zh", "[E] 交互"))
	var local_pos: Vector3 = ia.get("local_pos", Vector3.ZERO) as Vector3
	var radius_m: float = float(ia.get("radius_m", 2.5))
	var def_state: String = str(ia.get("default_state", "pristine"))

	var node: Node3D = Node3D.new()
	node.name = "Interact_%s" % aid
	node.position = local_pos
	node.set_meta("interactable_id", "%s_%s" % [diorama_id, aid])
	node.set_meta("interactable_kind", kind)
	node.set_meta("interactable_label", label_zh)
	node.set_meta("interactable_hint", hint_zh)
	node.set_meta("interactable_priority", 85)
	node.set_meta("diorama_id", diorama_id)
	node.set_meta("anchor_id", aid)
	node.set_meta("anchor_state", def_state)
	dio_node.add_child(node)

	var fixture_mesh: ArrayMesh
	var fixture_mat: Material = _shared_rock_mat
	var glow_light: OmniLight3D = null

	match kind:
		"campfire":
			fixture_mesh = _build_campfire_pit_mesh()
			fixture_mat = _shared_ember_mat
			glow_light = OmniLight3D.new()
			glow_light.name = "CampfireLight"
			glow_light.position = Vector3(0.0, 0.75, 0.0)
			glow_light.light_color = Color(1.0, 0.60, 0.24, 1.0)
			glow_light.light_energy = 1.8 if def_state == "lit" else 0.0
			glow_light.omni_range = 10.0
			node.add_child(glow_light)
		"ore_vein":
			fixture_mesh = _build_sculpted_mineral_vein_mesh()
			fixture_mat = _shared_crystal_mat
		"chest":
			fixture_mesh = _build_sculpted_relic_chest_mesh()
			fixture_mat = _shared_timber_mat
		"shrine":
			fixture_mesh = _build_sculpted_shrine_stele_mesh()
			fixture_mat = _shared_rock_mat
			glow_light = OmniLight3D.new()
			glow_light.name = "ShrineLanternLight"
			glow_light.position = Vector3(0.0, 1.55, 0.0)
			glow_light.light_color = Color(0.95, 0.82, 0.45, 1.0)
			glow_light.light_energy = 1.1
			glow_light.omni_range = 7.5
			node.add_child(glow_light)
		_:
			fixture_mesh = _build_circular_stone_well_mesh()
			fixture_mat = _shared_rock_mat

	var mesh_inst: MeshInstance3D = _spawn_sculpted_mesh(
		node,
		"FixtureMesh",
		fixture_mesh,
		fixture_mat,
		Transform3D.IDENTITY,
		enable_collision
	)

	var world_p: Vector3 = dio_node.transform * local_pos
	var rec: Dictionary = {
		"key": "%s::%s" % [diorama_id, aid],
		"diorama_id": diorama_id,
		"archetype": archetype,
		"anchor_id": aid,
		"kind": kind,
		"label_zh": label_zh,
		"hint_zh": hint_zh,
		"world_pos": world_p,
		"radius_m": radius_m,
		"state": def_state,
		"node": node,
		"mesh_inst": mesh_inst,
		"light": glow_light,
	}
	_interactables.append(rec)
	_interactable_by_key[str(rec["key"])] = rec


func _apply_interactable_visual_state(rec: Dictionary) -> void:
	var state: String = str(rec.get("state", ""))
	var node: Node3D = rec.get("node", null) as Node3D
	if node != null and is_instance_valid(node):
		node.set_meta("anchor_state", state)
	var light: OmniLight3D = rec.get("light", null) as OmniLight3D
	var mi: MeshInstance3D = rec.get("mesh_inst", null) as MeshInstance3D
	match str(rec.get("kind", "")):
		"campfire":
			if light != null and is_instance_valid(light):
				light.light_energy = 1.8 if state == "lit" else 0.0
		"shrine":
			if light != null and is_instance_valid(light):
				light.light_energy = 2.4 if state == "blessed" else 1.1
		"ore_vein":
			if mi != null and is_instance_valid(mi):
				mi.scale = Vector3(0.45, 0.35, 0.45) if state == "mined" else Vector3.ONE
		"chest":
			if mi != null and is_instance_valid(mi):
				mi.scale = Vector3(1.04, 0.86, 1.04) if state == "opened" else Vector3.ONE


# ==============================================================================
# Procedural Multi-Facet ArrayMesh Primitives (Cylinders, Prisms, Arches, Canopies)
# ZERO BoxMesh / CubeMesh anywhere in this file!
# ==============================================================================

func _make_mesh_builder() -> Dictionary:
	# Use regular GDScript Arrays (reference semantics) during triangle accumulation,
	# because Packed*Arrays are copy-on-write value types in Godot 4 and mutating a
	# local alias extracted from a Dictionary would discard all appended geometry.
	return {
		"pos": [],
		"nrm": [],
		"col": [],
		"idx": [],
	}


func _finalize_mesh_builder(b: Dictionary) -> ArrayMesh:
	var pos_arr: Array = b["pos"] as Array
	if pos_arr.is_empty():
		return ArrayMesh.new()
	var pos: PackedVector3Array = PackedVector3Array(pos_arr)
	var nrm: PackedVector3Array = PackedVector3Array(b["nrm"] as Array)
	var col: PackedColorArray = PackedColorArray(b["col"] as Array)
	var idx: PackedInt32Array = PackedInt32Array(b["idx"] as Array)
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = pos
	arrays[Mesh.ARRAY_NORMAL] = nrm
	arrays[Mesh.ARRAY_COLOR] = col
	arrays[Mesh.ARRAY_INDEX] = idx
	var mesh: ArrayMesh = ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


func _push_tri(b: Dictionary, a: Vector3, c: Vector3, d: Vector3, color: Color) -> void:
	# Godot front faces use clockwise winding; outward normal is (d - a) x (c - a).
	var n: Vector3 = (d - a).cross(c - a)
	if n.length_squared() < 1e-10:
		return
	n = n.normalized()
	var pos: Array = b["pos"] as Array
	var nrm: Array = b["nrm"] as Array
	var col: Array = b["col"] as Array
	var idx: Array = b["idx"] as Array
	var base: int = pos.size()
	pos.append(a)
	pos.append(c)
	pos.append(d)
	nrm.append(n)
	nrm.append(n)
	nrm.append(n)
	col.append(color)
	col.append(color)
	col.append(color)
	idx.append(base)
	idx.append(base + 1)
	idx.append(base + 2)


func _push_quad(b: Dictionary, v0: Vector3, v1: Vector3, v2: Vector3, v3: Vector3, color: Color) -> void:
	_push_tri(b, v0, v1, v2, color)
	_push_tri(b, v0, v2, v3, color)


func _push_prism_column(
	b: Dictionary,
	base_center: Vector3,
	r_bottom: float,
	r_top: float,
	height: float,
	sides: int,
	yaw: float,
	col_bottom: Color,
	col_top: Color
) -> void:
	var n_sides: int = maxi(3, sides)
	var bot_pts: Array[Vector3] = []
	var top_pts: Array[Vector3] = []
	for i: int in range(n_sides):
		var ang: float = yaw + (float(i) / float(n_sides)) * TAU
		var ca: float = cos(ang)
		var sa: float = sin(ang)
		bot_pts.append(base_center + Vector3(ca * r_bottom, 0.0, sa * r_bottom))
		top_pts.append(base_center + Vector3(ca * r_top, height, sa * r_top))

	var top_center: Vector3 = base_center + Vector3(0.0, height, 0.0)
	for i: int in range(n_sides):
		var ni: int = (i + 1) % n_sides
		var side_shade: float = 0.88 + 0.12 * cos(float(i) * 1.1)
		var side_col: Color = col_bottom.lerp(col_top, 0.5) * Color(side_shade, side_shade, side_shade, 1.0)
		_push_quad(b, bot_pts[i], bot_pts[ni], top_pts[ni], top_pts[i], side_col)
		if r_top > 0.01:
			_push_tri(b, top_center, top_pts[i], top_pts[ni], col_top)


func _push_tapered_arch_ring(
	b: Dictionary,
	center: Vector3,
	span_half: float,
	rise: float,
	depth_half: float,
	ring_thick: float,
	segments: int,
	col_outer: Color,
	col_soffit: Color
) -> void:
	var segs: int = maxi(6, segments)
	for i: int in range(segs):
		var t0: float = (float(i) / float(segs)) * PI
		var t1: float = (float(i + 1) / float(segs)) * PI
		var in0: Vector3 = Vector3(-cos(t0) * span_half, sin(t0) * rise, 0.0)
		var in1: Vector3 = Vector3(-cos(t1) * span_half, sin(t1) * rise, 0.0)
		var out0: Vector3 = Vector3(-cos(t0) * (span_half + ring_thick), sin(t0) * (rise + ring_thick), 0.0)
		var out1: Vector3 = Vector3(-cos(t1) * (span_half + ring_thick), sin(t1) * (rise + ring_thick), 0.0)
		var dz_f: Vector3 = Vector3(0.0, 0.0, depth_half)
		var dz_b: Vector3 = Vector3(0.0, 0.0, -depth_half)
		var shade: float = 0.90 + 0.10 * sin(t0)
		var c_face: Color = col_outer * Color(shade, shade, shade, 1.0)
		# Front & back voussoir faces
		_push_quad(b, center + in0 + dz_f, center + out0 + dz_f, center + out1 + dz_f, center + in1 + dz_f, c_face)
		_push_quad(b, center + in1 + dz_b, center + out1 + dz_b, center + out0 + dz_b, center + in0 + dz_b, c_face * Color(0.92, 0.92, 0.92, 1.0))
		# Intrados (soffit underside with dark contact AO) and extrados crest
		_push_quad(b, center + in0 + dz_b, center + in1 + dz_b, center + in1 + dz_f, center + in0 + dz_f, col_soffit)
		_push_quad(b, center + out0 + dz_f, center + out1 + dz_f, center + out1 + dz_b, center + out0 + dz_b, col_outer.lightened(0.08))


func _push_beveled_slab(
	b: Dictionary,
	center: Vector3,
	half_size: Vector3,
	top_inset: float,
	col_side: Color,
	col_top: Color
) -> void:
	var hx: float = half_size.x
	var hy: float = half_size.y
	var hz: float = half_size.z
	var tx: float = maxf(0.05, hx - top_inset)
	var tz: float = maxf(0.05, hz - top_inset)
	var b0: Vector3 = center + Vector3(-hx, -hy, -hz)
	var b1: Vector3 = center + Vector3(hx, -hy, -hz)
	var b2: Vector3 = center + Vector3(hx, -hy, hz)
	var b3: Vector3 = center + Vector3(-hx, -hy, hz)
	var t0: Vector3 = center + Vector3(-tx, hy, -tz)
	var t1: Vector3 = center + Vector3(tx, hy, -tz)
	var t2: Vector3 = center + Vector3(tx, hy, tz)
	var t3: Vector3 = center + Vector3(-tx, hy, tz)
	_push_quad(b, t0, t1, t2, t3, col_top)
	_push_quad(b, b0, b1, t1, t0, col_side)
	_push_quad(b, b1, b2, t2, t1, col_side * Color(0.92, 0.92, 0.92, 1.0))
	_push_quad(b, b2, b3, t3, t2, col_side * Color(0.86, 0.86, 0.86, 1.0))
	_push_quad(b, b3, b0, t0, t3, col_side * Color(0.95, 0.95, 0.95, 1.0))


func _build_waterfall_amphitheater_lip_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	# Sculpted overhanging stratified rock buttresses flanking the dry plunge lip
	var rock_dark: Color = Color(0.32, 0.35, 0.38, 1.0)
	var rock_moss: Color = Color(0.34, 0.44, 0.34, 1.0)
	var buttresses: Array[Dictionary] = [
		{"pos": Vector3(-5.8, 0.0, -5.0), "rb": 3.4, "rt": 2.2, "h": 7.6, "s": 7},
		{"pos": Vector3(5.8, 0.0, -5.0), "rb": 3.5, "rt": 2.1, "h": 7.9, "s": 7},
		{"pos": Vector3(-2.6, 1.2, -6.4), "rb": 2.8, "rt": 2.1, "h": 6.2, "s": 6},
		{"pos": Vector3(2.6, 1.2, -6.4), "rb": 2.8, "rt": 2.0, "h": 6.4, "s": 6},
		{"pos": Vector3(0.0, 5.2, -5.8), "rb": 2.8, "rt": 2.4, "h": 1.6, "s": 8},
	]
	for item: Dictionary in buttresses:
		_push_prism_column(
			b,
			item["pos"] as Vector3,
			float(item["rb"]),
			float(item["rt"]),
			float(item["h"]),
			int(item["s"]),
			0.35,
			rock_dark,
			rock_moss
		)
	# Dry rocky lip boulders ringing the plunge pool rim
	for i: int in range(8):
		var ang: float = -0.35 + float(i) * 0.48
		var rx: float = cos(ang) * 7.6
		var rz: float = 2.0 + sin(ang) * 6.4
		_push_prism_column(b, Vector3(rx, -0.6, rz), 1.4, 0.8, 1.5 + fmod(float(i) * 0.43, 0.9), 6, ang, rock_dark, rock_moss)
	return _finalize_mesh_builder(b)


func _build_aqueduct_ruin_arches_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var stone: Color = Color(0.60, 0.58, 0.52, 1.0)
	var mossy: Color = Color(0.42, 0.50, 0.36, 1.0)
	var soffit: Color = Color(0.35, 0.34, 0.31, 1.0)
	# Four tapered stone piers spanning X = -10.5 .. +10.5
	var pier_xs: Array[float] = [-9.6, -3.2, 3.2, 9.6]
	for idx_p: int in range(pier_xs.size()):
		var px: float = pier_xs[idx_p]
		var h: float = 5.4 if idx_p != 2 else 4.2
		_push_prism_column(b, Vector3(px, -1.2, 0.0), 1.55, 1.15, h, 8, 0.39, stone, mossy)
	# Intact west arch + half-collapsed central arch over the carved dry stream bed
	_push_tapered_arch_ring(b, Vector3(-6.4, 3.6, 0.0), 2.4, 2.2, 1.05, 0.85, 10, stone, soffit)
	_push_tapered_arch_ring(b, Vector3(6.4, 3.4, 0.0), 2.4, 2.0, 1.05, 0.82, 8, stone, soffit)
	# Mossy fallen scree talus boulders beneath the broken central span
	for i: int in range(6):
		var sx: float = -2.2 + float(i) * 0.95
		var sz: float = sin(float(i) * 1.9) * 1.8
		_push_prism_column(b, Vector3(sx, -1.6, sz), 1.05, 0.45, 0.95 + fmod(float(i) * 0.31, 0.6), 5, float(i), stone, mossy)
	return _finalize_mesh_builder(b)


func _build_shrine_torii_and_steps_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var granite: Color = Color(0.58, 0.59, 0.56, 1.0)
	var cap_moss: Color = Color(0.42, 0.50, 0.38, 1.0)
	var warm_stone: Color = Color(0.68, 0.64, 0.56, 1.0)
	# Tapered stone torii archway at approach z = +6.5
	_push_prism_column(b, Vector3(-2.3, 0.3, 6.5), 0.42, 0.30, 4.4, 8, 0.0, granite, cap_moss)
	_push_prism_column(b, Vector3(2.3, 0.3, 6.5), 0.42, 0.30, 4.4, 8, 0.0, granite, cap_moss)
	_push_beveled_slab(b, Vector3(0.0, 4.75, 6.5), Vector3(3.5, 0.26, 0.48), 0.14, granite, cap_moss)
	_push_beveled_slab(b, Vector3(0.0, 3.85, 6.5), Vector3(2.8, 0.16, 0.28), 0.06, granite, granite)
	# Carved 5-tread stone approach staircase rising toward the sanctuary terrace
	for s: int in range(5):
		var sy: float = 0.45 + float(s) * 0.22
		var sz: float = -1.6 - float(s) * 0.65
		_push_beveled_slab(b, Vector3(0.0, sy, sz), Vector3(2.4, 0.12, 0.38), 0.04, granite, warm_stone)
	# Twin carved stone lanterns flanking the steps
	for side: float in [-3.1, 3.1]:
		_push_prism_column(b, Vector3(side, 0.35, 3.2), 0.48, 0.32, 0.45, 6, 0.0, granite, granite)
		_push_prism_column(b, Vector3(side, 0.80, 3.2), 0.24, 0.20, 1.05, 6, 0.0, granite, warm_stone)
		_push_prism_column(b, Vector3(side, 1.85, 3.2), 0.56, 0.12, 0.45, 6, 0.0, cap_moss, cap_moss)
	return _finalize_mesh_builder(b)


func _build_hexagonal_basalt_columns_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var basalt_dark: Color = Color(0.22, 0.24, 0.28, 1.0)
	var basalt_top: Color = Color(0.32, 0.35, 0.40, 1.0)
	var cols: Array[Dictionary] = [
		{"x": 0.0, "z": -1.5, "r": 1.35, "h": 5.6},
		{"x": 2.2, "z": -2.4, "r": 1.25, "h": 4.9},
		{"x": -2.2, "z": -2.2, "r": 1.30, "h": 5.1},
		{"x": 1.2, "z": -4.2, "r": 1.40, "h": 6.4},
		{"x": -1.4, "z": -4.4, "r": 1.35, "h": 6.0},
		{"x": 4.2, "z": -1.2, "r": 1.15, "h": 3.8},
		{"x": -4.3, "z": -1.0, "r": 1.20, "h": 4.1},
		{"x": 3.4, "z": 1.1, "r": 1.10, "h": 2.9},
		{"x": -3.5, "z": 1.4, "r": 1.15, "h": 3.2},
		{"x": 0.0, "z": 1.2, "r": 1.25, "h": 2.4},
		{"x": 5.6, "z": -3.4, "r": 1.20, "h": 4.6},
		{"x": -5.5, "z": -3.6, "r": 1.25, "h": 4.8},
		{"x": 2.6, "z": -6.2, "r": 1.35, "h": 7.1},
		{"x": -2.5, "z": -6.0, "r": 1.30, "h": 6.7},
	]
	for c: Dictionary in cols:
		var r: float = float(c["r"])
		_push_prism_column(
			b,
			Vector3(float(c["x"]), -0.4, float(c["z"])),
			r,
			r * 0.94,
			float(c["h"]),
			6,
			0.5236,
			basalt_dark,
			basalt_top
		)
	return _finalize_mesh_builder(b)


func _build_crystal_cluster_spires_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var c_base: Color = Color(0.24, 0.58, 0.78, 1.0)
	var c_tip: Color = Color(0.58, 0.92, 1.0, 1.0)
	var clusters: Array[Vector3] = [
		Vector3(0.0, 1.8, 1.4),
		Vector3(3.4, 2.5, 1.0),
		Vector3(-3.6, 2.8, 1.2),
		Vector3(1.3, 5.4, -4.1),
		Vector3(-2.3, 4.4, -2.2),
	]
	for cl: Vector3 in clusters:
		_push_prism_column(b, cl, 0.42, 0.04, 2.1, 6, 0.2, c_base, c_tip)
		_push_prism_column(b, cl + Vector3(0.45, -0.2, 0.25), 0.30, 0.03, 1.45, 6, 0.9, c_base, c_tip)
		_push_prism_column(b, cl + Vector3(-0.38, -0.25, -0.22), 0.28, 0.03, 1.30, 6, 1.7, c_base, c_tip)
	return _finalize_mesh_builder(b)


func _build_coastal_sea_arch_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var limestone: Color = Color(0.72, 0.67, 0.56, 1.0)
	var tide_stone: Color = Color(0.42, 0.44, 0.38, 1.0)
	var soffit: Color = Color(0.36, 0.35, 0.32, 1.0)
	# Twin tide-eroded sea arch piers + vaulted natural limestone bridge spanning the cove entrance
	_push_prism_column(b, Vector3(-7.4, -1.8, -1.5), 3.4, 2.2, 6.2, 8, 0.3, tide_stone, limestone)
	_push_prism_column(b, Vector3(7.4, -1.8, -1.5), 3.4, 2.2, 6.2, 8, 0.7, tide_stone, limestone)
	_push_tapered_arch_ring(b, Vector3(0.0, 1.6, -1.5), 5.6, 5.2, 2.2, 2.1, 14, limestone, soffit)
	return _finalize_mesh_builder(b)


func _build_coastal_pier_ruins_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var timber: Color = Color(0.44, 0.34, 0.24, 1.0)
	var weathered: Color = Color(0.54, 0.46, 0.36, 1.0)
	# Weathered octagonal timber pilings extending from sandbar into the tidal cove
	for i: int in range(5):
		var pz: float = 4.2 + float(i) * 1.9
		for px: float in [2.6, 5.2]:
			_push_prism_column(b, Vector3(px, -1.4, pz), 0.22, 0.17, 2.6 + fmod(float(i) * 0.27, 0.4), 8, 0.0, timber, weathered)
		if i < 4:
			_push_beveled_slab(b, Vector3(3.9, 0.95, pz + 0.9), Vector3(1.55, 0.09, 0.72), 0.04, timber, weathered)
	return _finalize_mesh_builder(b)


func _build_shepherd_drystone_walls_mesh(radius_m: float) -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var stone: Color = Color(0.55, 0.54, 0.49, 1.0)
	var moss_cap: Color = Color(0.44, 0.52, 0.36, 1.0)
	var r: float = minf(12.2, radius_m * 0.62)
	var segs: int = 12
	for i: int in range(segs):
		# Leave a wide pasture entry gate on the south (+Z) side
		var ang: float = -PI * 0.82 + (float(i) / float(segs - 1)) * (PI * 1.64)
		var cx: float = sin(ang) * r
		var cz: float = -cos(ang) * r
		_push_prism_column(b, Vector3(cx, -0.2, cz), 1.35, 0.95, 1.35, 6, ang, stone, moss_cap)
	return _finalize_mesh_builder(b)


func _build_circular_stone_well_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var stone: Color = Color(0.56, 0.56, 0.52, 1.0)
	var rim: Color = Color(0.66, 0.65, 0.60, 1.0)
	# Hollow 8-pillar dry stone coping ring (zero static water fill!)
	for i: int in range(8):
		var ang: float = (float(i) / 8.0) * TAU
		var pt: Vector3 = Vector3(cos(ang) * 0.95, 0.0, sin(ang) * 0.95)
		_push_prism_column(b, pt, 0.42, 0.36, 0.95, 6, ang, stone, rim)
	return _finalize_mesh_builder(b)


func _build_waystone_monolith_ring_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var monolith: Color = Color(0.44, 0.47, 0.45, 1.0)
	var moss_top: Color = Color(0.36, 0.50, 0.35, 1.0)
	# 7 tapered beveled mossy standing monoliths surrounding the sunken flagstone depression
	for i: int in range(7):
		var ang: float = (float(i) / 7.0) * TAU
		var pt: Vector3 = Vector3(cos(ang) * 8.4, -0.5, sin(ang) * 8.4)
		var h: float = 3.8 + fmod(float(i) * 0.73, 1.6)
		_push_prism_column(b, pt, 0.95, 0.52, h, 5, ang, monolith, moss_top)
	# Central octagonal sunken flagstone altar plinth
	_push_prism_column(b, Vector3(0.0, -1.5, 0.0), 2.2, 1.85, 0.55, 8, 0.0, monolith, moss_top)
	return _finalize_mesh_builder(b)


func _build_waystone_glyph_bands_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var rune_c: Color = Color(0.34, 0.86, 0.96, 1.0)
	for i: int in range(7):
		var ang: float = (float(i) / 7.0) * TAU
		var pt: Vector3 = Vector3(cos(ang) * 7.8, 1.2, sin(ang) * 7.8)
		_push_prism_column(b, pt, 0.24, 0.14, 0.65, 4, ang, rune_c, rune_c.lightened(0.2))
	return _finalize_mesh_builder(b)


func _build_bandit_palisade_overlook_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var log_dark: Color = Color(0.38, 0.27, 0.18, 1.0)
	var stake_tip: Color = Color(0.58, 0.46, 0.32, 1.0)
	# Curved palisade wall of 15 sharpened timber logs overlooking the forward cliff drop (+Z)
	for i: int in range(15):
		var t: float = -1.0 + (float(i) / 14.0) * 2.0
		var lx: float = t * 6.8
		var lz: float = 5.4 - t * t * 1.8
		var h: float = 2.4 + fmod(float(i) * 0.37, 0.65)
		_push_prism_column(b, Vector3(lx, 3.8, lz), 0.26, 0.04, h, 6, float(i), log_dark, stake_tip)
	return _finalize_mesh_builder(b)


func _build_banded_supply_barrels_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var oak: Color = Color(0.50, 0.35, 0.21, 1.0)
	var lid: Color = Color(0.60, 0.45, 0.28, 1.0)
	_push_prism_column(b, Vector3(0.0, 0.0, 0.0), 0.42, 0.44, 0.98, 8, 0.0, oak, lid)
	_push_prism_column(b, Vector3(0.95, 0.0, 0.28), 0.38, 0.40, 0.88, 8, 0.4, oak, lid)
	_push_prism_column(b, Vector3(0.45, 0.0, -0.78), 0.40, 0.42, 0.92, 8, 0.8, oak, lid)
	return _finalize_mesh_builder(b)


func _build_campfire_pit_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var stone: Color = Color(0.36, 0.36, 0.35, 1.0)
	var ember: Color = Color(1.0, 0.48, 0.14, 1.0)
	for i: int in range(8):
		var ang: float = (float(i) / 8.0) * TAU
		_push_prism_column(b, Vector3(cos(ang) * 0.78, 0.0, sin(ang) * 0.78), 0.24, 0.16, 0.28, 5, ang, stone, stone)
	_push_prism_column(b, Vector3(0.0, 0.05, 0.0), 0.46, 0.08, 0.56, 6, 0.3, ember, Color(1.0, 0.84, 0.32, 1.0))
	return _finalize_mesh_builder(b)


func _build_sculpted_relic_chest_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var oak: Color = Color(0.44, 0.30, 0.18, 1.0)
	var brass: Color = Color(0.76, 0.62, 0.28, 1.0)
	_push_beveled_slab(b, Vector3(0.0, 0.26, 0.0), Vector3(0.56, 0.26, 0.36), 0.04, oak, oak.lightened(0.1))
	_push_beveled_slab(b, Vector3(0.0, 0.58, 0.0), Vector3(0.54, 0.14, 0.34), 0.12, brass, brass)
	return _finalize_mesh_builder(b)


func _build_sculpted_shrine_stele_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var stone: Color = Color(0.56, 0.58, 0.55, 1.0)
	var cap: Color = Color(0.44, 0.54, 0.42, 1.0)
	_push_prism_column(b, Vector3(0.0, 0.0, 0.0), 0.72, 0.58, 0.42, 6, 0.0, stone, stone)
	_push_prism_column(b, Vector3(0.0, 0.42, 0.0), 0.42, 0.28, 1.55, 6, 0.0, stone, cap)
	_push_prism_column(b, Vector3(0.0, 1.97, 0.0), 0.68, 0.10, 0.48, 6, 0.0, cap, cap.lightened(0.1))
	return _finalize_mesh_builder(b)


# ==============================================================================
# Real-Catalog Biome Scatter Sculpted Multi-Facet Meshes (Zero 2-4-Box Cubes)
# ==============================================================================

func _build_sculpted_boulder_cluster_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var base: Color = Color(0.84, 0.84, 0.82, 1.0)
	var top: Color = Color(0.98, 0.98, 0.96, 1.0)
	_push_prism_column(b, Vector3(0.0, -0.08, 0.0), 0.92, 0.62, 0.68, 7, 0.2, base, top)
	_push_prism_column(b, Vector3(0.18, 0.42, -0.10), 0.58, 0.24, 0.46, 7, 0.7, base, top)
	_push_prism_column(b, Vector3(-0.62, -0.05, 0.34), 0.50, 0.26, 0.44, 6, 1.2, base * Color(0.90, 0.90, 0.90, 1.0), top)
	return _finalize_mesh_builder(b)


func _build_sculpted_wildflower_patch_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var stem: Color = Color(0.40, 0.66, 0.34, 1.0)
	var petal: Color = Color(1.0, 0.98, 0.92, 1.0)
	var offsets: Array[Vector2] = [
		Vector2(0.0, 0.0),
		Vector2(0.32, 0.18),
		Vector2(-0.28, 0.22),
		Vector2(0.16, -0.30),
		Vector2(-0.24, -0.20),
	]
	for i: int in range(offsets.size()):
		var o: Vector2 = offsets[i]
		var h: float = 0.32 + fmod(float(i) * 0.11, 0.18)
		_push_prism_column(b, Vector3(o.x, 0.0, o.y), 0.04, 0.025, h, 4, float(i), stem, stem)
		_push_prism_column(b, Vector3(o.x, h, o.y), 0.06, 0.15, 0.10, 5, float(i) * 0.8, petal, petal)
	return _finalize_mesh_builder(b)


func _build_sculpted_landmark_tree_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var bark: Color = Color(0.44, 0.32, 0.22, 1.0)
	var foliage_low: Color = Color(0.76, 0.84, 0.74, 1.0)
	var foliage_hi: Color = Color(0.98, 1.0, 0.96, 1.0)
	# Root flare + tapered trunk
	_push_prism_column(b, Vector3(0.0, -0.15, 0.0), 0.56, 0.30, 0.95, 7, 0.0, bark, bark)
	_push_prism_column(b, Vector3(0.0, 0.80, 0.0), 0.30, 0.18, 2.45, 7, 0.3, bark, bark)
	# Three layered organic multi-facet canopy tiers
	_push_prism_column(b, Vector3(0.0, 2.45, 0.0), 1.85, 0.95, 1.35, 8, 0.0, foliage_low, foliage_hi)
	_push_prism_column(b, Vector3(0.12, 3.55, -0.08), 1.42, 0.62, 1.25, 8, 0.4, foliage_low, foliage_hi)
	_push_prism_column(b, Vector3(-0.06, 4.55, 0.05), 0.92, 0.12, 1.05, 7, 0.8, foliage_low, foliage_hi)
	return _finalize_mesh_builder(b)


func _build_sculpted_mineral_vein_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var host: Color = Color(0.46, 0.48, 0.52, 1.0)
	var crystal: Color = Color(0.95, 0.98, 1.0, 1.0)
	_push_prism_column(b, Vector3(0.0, -0.05, 0.0), 0.68, 0.44, 0.42, 6, 0.0, host, host)
	_push_prism_column(b, Vector3(0.04, 0.30, 0.02), 0.22, 0.03, 0.88, 6, 0.2, crystal, crystal)
	_push_prism_column(b, Vector3(-0.26, 0.24, -0.14), 0.17, 0.02, 0.64, 6, 1.1, crystal, crystal)
	_push_prism_column(b, Vector3(0.24, 0.22, -0.18), 0.15, 0.02, 0.56, 6, 2.0, crystal, crystal)
	return _finalize_mesh_builder(b)
