class_name SeedHabitatRenderer
extends Node3D

## Batched Multi-Tier Hillside Forest & Ecology Renderer (v0.5.0, WP-050-P).
##
## Consumes deterministic v0.5.0 habitat packets produced by
## `SeedMicroLandscapeNode.sample_habitat_tile_v5(...)` (`seed_core::relief::habitat`)
## and renders real baked catalog `.glb` flora & boulder meshes grouped by
## `species_id` into batched `MultiMeshInstance3D` nodes:
## - Near full-detail real catalog `.glb` batches + far lightweight stepped
##   voxel-crown proxy LOD batches so dense 55%-80% canopy mountain forests stay
##   strictly under the `<= 250k` visible vegetation triangle budget.
## - Headless-safe MultiMesh transform & authoritative ID sidecar metadata
##   (`instance_transforms`, `instance_transforms_12`, `authoritative_instance_ids`)
##   on every `MultiMeshInstance3D` for `SeedReliefProbe` & quality-tier audits.
## - Live root re-sampling (`support_fn: Callable`) keeping roots embedded
##   `[0.08..0.20 m]` below authoritative terrain support with zero floating trunks.
## - Stale revision rejection (`packet.revision < current_revision`).
## - Quality tier switching (`Low`/`Medium`/`High`/`Ultra`) strictly adjusts
##   draw distance, crown-proxy LOD threshold, shadows, and visual grass cull
##   WITHOUT EVER mutating authoritative `instance_id`s, positions, or trunk colliders.

const LAYER_CANOPY_TREE: int = 0
const LAYER_SAPLING: int = 1
const LAYER_SHRUB: int = 2
const LAYER_GRASS_CLUMP: int = 3
const LAYER_BOULDER: int = 4
const LAYER_WILDFLOWER: int = 5

const MAX_VISIBLE_FOLIAGE_TRIANGLES: int = 250000
const DEFAULT_MIN_ROOT_EMBED_M: float = 0.08
const DEFAULT_MAX_ROOT_EMBED_M: float = 0.20

const HYDRATOR_SCRIPT: Script = preload("res://scripts/seed_asset_hydrator.gd")
const FLORA_SPRIG_WIND_SHADER_PATH: String = "res://shaders/seed_flora_sprig_wind.gdshader"

const QUALITY_TIERS: Dictionary = {
	"Low": {
		"tree_near_dist_m": 28.0,
		"tree_draw_dist_m": 220.0,
		"sapling_near_dist_m": 22.0,
		"sapling_draw_dist_m": 140.0,
		"shrub_near_dist_m": 18.0,
		"shrub_draw_dist_m": 80.0,
		"boulder_near_dist_m": 32.0,
		"boulder_draw_dist_m": 160.0,
		"grass_draw_dist_m": 24.0,
		"wildflower_near_dist_m": 14.0,
		"wildflower_draw_dist_m": 36.0,
		"grass_density_ratio": 0.35,
		"wildflower_density_ratio": 0.45,
		"near_tree_shadows": false,
		"proxy_shadows": false,
		"tri_budget": 110000,
		"grass_tri_reserve": 12000,
	},
	"Medium": {
		"tree_near_dist_m": 44.0,
		"tree_draw_dist_m": 320.0,
		"sapling_near_dist_m": 32.0,
		"sapling_draw_dist_m": 200.0,
		"shrub_near_dist_m": 24.0,
		"shrub_draw_dist_m": 105.0,
		"boulder_near_dist_m": 48.0,
		"boulder_draw_dist_m": 220.0,
		"grass_draw_dist_m": 34.0,
		"wildflower_near_dist_m": 18.0,
		"wildflower_draw_dist_m": 46.0,
		"grass_density_ratio": 0.60,
		"wildflower_density_ratio": 0.70,
		"near_tree_shadows": true,
		"proxy_shadows": false,
		"tri_budget": 165000,
		"grass_tri_reserve": 24000,
	},
	"High": {
		"tree_near_dist_m": 64.0,
		"tree_draw_dist_m": 460.0,
		"sapling_near_dist_m": 42.0,
		"sapling_draw_dist_m": 260.0,
		"shrub_near_dist_m": 32.0,
		"shrub_draw_dist_m": 135.0,
		"boulder_near_dist_m": 64.0,
		"boulder_draw_dist_m": 300.0,
		"grass_draw_dist_m": 46.0,
		"wildflower_near_dist_m": 24.0,
		"wildflower_draw_dist_m": 58.0,
		"grass_density_ratio": 0.85,
		"wildflower_density_ratio": 0.90,
		"near_tree_shadows": true,
		"proxy_shadows": false,
		"tri_budget": 215000,
		"grass_tri_reserve": 38000,
	},
	"Ultra": {
		"tree_near_dist_m": 88.0,
		"tree_draw_dist_m": 680.0,
		"sapling_near_dist_m": 56.0,
		"sapling_draw_dist_m": 340.0,
		"shrub_near_dist_m": 40.0,
		"shrub_draw_dist_m": 170.0,
		"boulder_near_dist_m": 84.0,
		"boulder_draw_dist_m": 420.0,
		"grass_draw_dist_m": 60.0,
		"wildflower_near_dist_m": 30.0,
		"wildflower_draw_dist_m": 72.0,
		"grass_density_ratio": 1.0,
		"wildflower_density_ratio": 1.0,
		"near_tree_shadows": true,
		"proxy_shadows": true,
		"tri_budget": 245000,
		"grass_tri_reserve": 54000,
	},
}

var _tiles: Dictionary = {}  # tile_key -> Dictionary
var _species_cache: Dictionary = {}  # species_id -> Dictionary
var _proxy_mesh_cache: Dictionary = {}  # "species_id::layer" -> Dictionary
var _quality_tier: String = "High"
var _current_revision: int = 0
var _rejected_stale_count: int = 0
var _focus_position: Vector3 = Vector3.ZERO
var _has_explicit_focus: bool = false
var _enable_trunk_collision: bool = true

var _hydrator: Object = null
var _owned_hydrator: RefCounted = null
var _support_fn: Callable = Callable()
var _catalog_override_dir: String = ""

var _grass_blade_tex: ImageTexture = null
var _grass_wind_mat: Material = null
var _wildflower_wind_mat: Material = null
var _proxy_foliage_mat: StandardMaterial3D = null
var _proxy_rock_mat: StandardMaterial3D = null
var _grass_card_mesh: ArrayMesh = null
var _wildflower_card_mesh: ArrayMesh = null
var _grass_card_tris: int = 0
var _wildflower_card_tris: int = 0
var _wind_time_s: float = 0.0

var _cached_stats: Dictionary = {}


func _exit_tree() -> void:
	clear_all()


# ==============================================================================
# Public API (Contract for WP-050-Q & Headless Verification)
# ==============================================================================

func set_hydrator(hydrator: Object) -> void:
	_hydrator = hydrator


func set_catalog_override_dir(dir_path: String) -> void:
	_catalog_override_dir = dir_path.strip_edges().rstrip("/")
	_species_cache.clear()


func set_support_query(support_fn: Callable) -> void:
	_support_fn = support_fn


func set_enable_trunk_collision(enabled: bool) -> void:
	_enable_trunk_collision = enabled


func set_current_revision(revision: int) -> void:
	if revision > _current_revision:
		_current_revision = revision


func get_current_revision() -> int:
	return _current_revision


func get_quality_tier() -> String:
	return _quality_tier


func set_wind_time(sim_time_s: float) -> void:
	_wind_time_s = maxf(sim_time_s, 0.0)
	if _grass_wind_mat is ShaderMaterial:
		(_grass_wind_mat as ShaderMaterial).set_shader_parameter("sim_time", _wind_time_s)
	if _wildflower_wind_mat is ShaderMaterial:
		(_wildflower_wind_mat as ShaderMaterial).set_shader_parameter("sim_time", _wind_time_s)


func update_focus_position(world_pos: Vector3) -> void:
	if not world_pos.is_finite():
		return
	_focus_position = world_pos
	_has_explicit_focus = true
	_refresh_quality_and_budget()


func set_quality_tier(tier: String) -> void:
	var canonical: String = _normalize_quality_tier(tier)
	_quality_tier = canonical
	_refresh_quality_and_budget()


## Instantiate a deterministic v0.5.0 habitat tile packet into batched
## `MultiMeshInstance3D` nodes (real baked catalog `.glb` near + lightweight
## voxel-crown proxy far) with headless transform & authoritative ID sidecars.
## Rejects stale packets (`packet.revision < current_revision`) by returning `null`.
func apply_habitat_tile(
	packet: Dictionary,
	revision: int,
	hydrator: Object = null,
	support_fn: Callable = Callable()
) -> Node3D:
	if packet.is_empty():
		return null
	if packet.has("ok") and not bool(packet.get("ok", false)):
		return null

	var pkt_rev: int = int(packet.get("revision", revision))
	var effective_rev: int = mini(revision, pkt_rev) if packet.has("revision") else revision
	if effective_rev < _current_revision:
		_rejected_stale_count += 1
		if not _cached_stats.is_empty():
			_cached_stats["rejected_stale_packets"] = _rejected_stale_count
		return null
	if effective_rev > _current_revision:
		_current_revision = effective_rev

	var tile_x: int = int(packet.get("tile_x", 0))
	var tile_z: int = int(packet.get("tile_z", 0))
	var tile_size_m: float = maxf(float(packet.get("tile_size_m", 32.0)), 1.0)
	var tile_key: String = "%d_%d" % [tile_x, tile_z]

	if _tiles.has(tile_key):
		var prev_rec: Dictionary = _tiles[tile_key] as Dictionary
		if effective_rev < int(prev_rec.get("revision", 0)):
			_rejected_stale_count += 1
			if not _cached_stats.is_empty():
				_cached_stats["rejected_stale_packets"] = _rejected_stale_count
			return null
		evict_tile(tile_key)

	var active_hydrator: Object = _resolve_active_hydrator(hydrator)
	var active_support: Callable = support_fn if support_fn.is_valid() else _support_fn
	_ensure_shared_resources()

	var raw_ids: PackedInt64Array = _as_packed_i64(packet.get("instance_ids", PackedInt64Array()))
	var raw_species: PackedStringArray = _as_packed_str(packet.get("species_ids", PackedStringArray()))
	var raw_layers: PackedInt32Array = _as_packed_i32(packet.get("layers", PackedInt32Array()))
	var raw_positions: PackedVector3Array = _as_packed_vec3(packet.get("positions", PackedVector3Array()))
	var raw_yaws: PackedFloat32Array = _as_packed_f32(packet.get("rotations_y", PackedFloat32Array()))
	var raw_scales: PackedFloat32Array = _as_packed_f32(packet.get("scales", PackedFloat32Array()))
	var raw_crowns: PackedFloat32Array = _as_packed_f32(packet.get("crown_radii", PackedFloat32Array()))
	var raw_slopes: PackedFloat32Array = _as_packed_f32(packet.get("ground_slopes_rad", PackedFloat32Array()))

	var count: int = mini(
		mini(raw_ids.size(), raw_species.size()),
		mini(raw_layers.size(), raw_positions.size())
	)

	var ids: PackedInt64Array = PackedInt64Array()
	var species: PackedStringArray = PackedStringArray()
	var layers: PackedInt32Array = PackedInt32Array()
	var positions: PackedVector3Array = PackedVector3Array()
	var yaws: PackedFloat32Array = PackedFloat32Array()
	var scales: PackedFloat32Array = PackedFloat32Array()
	var crowns: PackedFloat32Array = PackedFloat32Array()
	var slopes: PackedFloat32Array = PackedFloat32Array()

	ids.resize(count)
	species.resize(count)
	layers.resize(count)
	positions.resize(count)
	yaws.resize(count)
	scales.resize(count)
	crowns.resize(count)
	slopes.resize(count)

	# Group instances by (layer, species_id) while preserving deterministic ordering.
	var group_keys: Array[String] = []
	var groups: Dictionary = {}  # gkey -> Dictionary{layer, species_id, indices}
	var layer_counts: Array[int] = [0, 0, 0, 0, 0, 0]

	for i: int in range(count):
		var iid: int = raw_ids[i]
		var sp: String = raw_species[i]
		var lyr: int = raw_layers[i]
		var pos: Vector3 = raw_positions[i]
		var yaw: float = raw_yaws[i] if i < raw_yaws.size() else 0.0
		var sc: float = maxf(raw_scales[i] if i < raw_scales.size() else 1.0, 0.1)
		var cr: float = raw_crowns[i] if i < raw_crowns.size() else (3.2 * sc)
		var sl: float = raw_slopes[i] if i < raw_slopes.size() else 0.0

		if active_support.is_valid():
			var resampled: Dictionary = _eval_support_callback(active_support, pos)
			if bool(resampled.get("ok", false)):
				var sup_y: float = float(resampled["y_m"])
				var eff_slope: float = float(resampled.get("slope_rad", sl))
				var embed_m: float = _compute_root_embedment_m(lyr, eff_slope, iid)
				pos.y = sup_y - embed_m
				sl = eff_slope

		ids[i] = iid
		species[i] = sp
		layers[i] = lyr
		positions[i] = pos
		yaws[i] = yaw
		scales[i] = sc
		crowns[i] = cr
		slopes[i] = sl

		if lyr >= 0 and lyr < 6:
			layer_counts[lyr] += 1

		var gkey: String = "%d::%s" % [lyr, sp]
		if not groups.has(gkey):
			group_keys.append(gkey)
			groups[gkey] = {
				"layer": lyr,
				"species_id": sp,
				"indices": [],
			}
		((groups[gkey] as Dictionary)["indices"] as Array).append(i)

	var tile_node: Node3D = Node3D.new()
	tile_node.name = "HabitatTile_%s" % tile_key
	tile_node.transform = Transform3D.IDENTITY
	tile_node.set_meta("relief_category", "foliage")
	tile_node.set_meta("habitat_tile_key", tile_key)
	tile_node.set_meta("tile_x", tile_x)
	tile_node.set_meta("tile_z", tile_z)
	tile_node.set_meta("tile_size_m", tile_size_m)
	tile_node.set_meta("revision", effective_rev)
	tile_node.set_meta("authoritative_instance_count", count)
	add_child(tile_node)

	var batches: Array[Dictionary] = []
	for gkey: String in group_keys:
		var g: Dictionary = groups[gkey] as Dictionary
		var lyr: int = int(g["layer"])
		var sp: String = str(g["species_id"])
		var idx_arr: Array = g["indices"] as Array
		if idx_arr.is_empty():
			continue
		var batch: Dictionary = _build_species_batch(
			tile_node,
			tile_key,
			lyr,
			sp,
			idx_arr,
			ids,
			positions,
			yaws,
			scales,
			active_hydrator
		)
		if not batch.is_empty():
			batches.append(batch)

	var trunk_body: StaticBody3D = null
	var trunk_shapes: Dictionary = {}  # instance_index -> {shape_node: CollisionShape3D, half_h: float}
	if _enable_trunk_collision and layer_counts[LAYER_CANOPY_TREE] > 0:
		trunk_body = StaticBody3D.new()
		trunk_body.name = "HabitatTrunkColliders_%s" % tile_key
		trunk_body.set_meta("relief_category", "foliage")
		trunk_body.set_meta("habitat_tile_key", tile_key)
		tile_node.add_child(trunk_body)
		for i: int in range(count):
			if layers[i] != LAYER_CANOPY_TREE:
				continue
			var sc_t: float = scales[i]
			var tr_r: float = clampf(0.26 * sc_t, 0.18, 0.52)
			var tr_h: float = clampf(3.6 * sc_t, 2.6, 5.4)
			var cs: CollisionShape3D = CollisionShape3D.new()
			cs.name = "TrunkCol_%d" % i
			var cyl: CylinderShape3D = CylinderShape3D.new()
			cyl.radius = tr_r
			cyl.height = tr_h
			cs.shape = cyl
			cs.position = positions[i] + Vector3(0.0, tr_h * 0.5, 0.0)
			cs.set_meta("authoritative_instance_id", ids[i])
			cs.set_meta("species_id", species[i])
			trunk_body.add_child(cs)
			trunk_shapes[i] = {"node": cs, "half_h": tr_h * 0.5}

	var center_xz: Vector2 = Vector2(
		(float(tile_x) + 0.5) * tile_size_m,
		(float(tile_z) + 0.5) * tile_size_m
	)
	var sum_y: float = 0.0
	for i: int in range(count):
		sum_y += positions[i].y
	var mean_y: float = (sum_y / float(count)) if count > 0 else 0.0

	_tiles[tile_key] = {
		"tile_key": tile_key,
		"tile_x": tile_x,
		"tile_z": tile_z,
		"tile_size_m": tile_size_m,
		"center_pos": Vector3(center_xz.x, mean_y, center_xz.y),
		"revision": effective_rev,
		"plan_digest": str(packet.get("plan_digest", "")),
		"canopy_coverage_pct": float(packet.get("canopy_coverage_pct", 0.0)),
		"node": tile_node,
		"authoritative_instance_ids": ids,
		"species_ids": species,
		"layers": layers,
		"positions": positions,
		"rotations_y": yaws,
		"scales": scales,
		"crown_radii": crowns,
		"ground_slopes_rad": slopes,
		"layer_counts": layer_counts,
		"batches": batches,
		"trunk_body": trunk_body,
		"trunk_shapes": trunk_shapes,
		"trunk_collider_count": trunk_shapes.size(),
	}

	if not _has_explicit_focus:
		_recompute_default_focus_position()
	_refresh_quality_and_budget()
	return tile_node


func evict_tile(tile_key: String) -> void:
	if not _tiles.has(tile_key):
		return
	var rec: Dictionary = _tiles[tile_key] as Dictionary
	var tnode: Node3D = rec.get("node", null) as Node3D
	_tiles.erase(tile_key)
	if tnode != null and is_instance_valid(tnode):
		if tnode.get_parent() == self:
			remove_child(tnode)
		tnode.free()
	if not _has_explicit_focus:
		_recompute_default_focus_position()
	_refresh_quality_and_budget()


func has_tile(tile_key: String) -> bool:
	return _tiles.has(tile_key)


func get_active_tile_keys() -> PackedStringArray:
	var keys: Array[String] = []
	for k_v: Variant in _tiles.keys():
		keys.append(str(k_v))
	keys.sort()
	return PackedStringArray(keys)


## Live root re-sampling for a loaded habitat tile when authoritative terrain
## chunks stream in or change. Embeds every instance root strictly `[0.08..0.20 m]`
## below the queried support surface and updates MultiMesh GPU buffers, headless
## metadata sidecars, and tree trunk colliders atomically.
func reground_tile(tile_key: String, support_fn: Callable = Callable()) -> Dictionary:
	if not _tiles.has(tile_key):
		return {"ok": false, "error": "tile_not_found", "tile_key": tile_key, "updated_count": 0}
	var cb: Callable = support_fn if support_fn.is_valid() else _support_fn
	if not cb.is_valid():
		return {"ok": false, "error": "invalid_support_callable", "tile_key": tile_key, "updated_count": 0}

	var rec: Dictionary = _tiles[tile_key] as Dictionary
	var ids: PackedInt64Array = rec["authoritative_instance_ids"] as PackedInt64Array
	var layers: PackedInt32Array = rec["layers"] as PackedInt32Array
	var positions: PackedVector3Array = rec["positions"] as PackedVector3Array
	var yaws: PackedFloat32Array = rec["rotations_y"] as PackedFloat32Array
	var scales: PackedFloat32Array = rec["scales"] as PackedFloat32Array
	var slopes: PackedFloat32Array = rec["ground_slopes_rad"] as PackedFloat32Array
	var trunk_shapes: Dictionary = rec["trunk_shapes"] as Dictionary

	var updated: int = 0
	var skipped: int = 0
	var min_embed: float = 999.0
	var max_embed: float = 0.0

	for i: int in range(positions.size()):
		var cur_pos: Vector3 = positions[i]
		var res: Dictionary = _eval_support_callback(cb, cur_pos)
		if not bool(res.get("ok", false)):
			skipped += 1
			continue
		var sup_y: float = float(res["y_m"])
		var sl: float = float(res.get("slope_rad", slopes[i]))
		var embed_m: float = _compute_root_embedment_m(layers[i], sl, ids[i])
		var new_y: float = sup_y - embed_m
		positions[i] = Vector3(cur_pos.x, new_y, cur_pos.z)
		slopes[i] = sl
		min_embed = minf(min_embed, embed_m)
		max_embed = maxf(max_embed, embed_m)
		updated += 1

		if trunk_shapes.has(i):
			var ts: Dictionary = trunk_shapes[i] as Dictionary
			var cs: CollisionShape3D = ts.get("node", null) as CollisionShape3D
			var half_h: float = float(ts.get("half_h", 1.8))
			if cs != null and is_instance_valid(cs):
				cs.position = Vector3(cur_pos.x, new_y + half_h, cur_pos.z)

	rec["positions"] = positions
	rec["ground_slopes_rad"] = slopes

	# Refresh every MultiMeshInstance3D & headless metadata sidecar in this tile.
	var batches: Array = rec["batches"] as Array
	for b_v: Variant in batches:
		var batch: Dictionary = b_v as Dictionary
		var idx_arr: PackedInt32Array = batch["instance_indices"] as PackedInt32Array
		var base_y_off: float = float(batch.get("base_y_offset", 0.0))
		var xforms: Array = []
		xforms.resize(idx_arr.size())
		for li: int in range(idx_arr.size()):
			var ti: int = idx_arr[li]
			var p: Vector3 = positions[ti]
			var xf: Transform3D = _make_instance_transform(
				Vector3(p.x, p.y + base_y_off, p.z),
				yaws[ti],
				scales[ti]
			)
			xforms[li] = xf
		batch["transforms"] = xforms

		var near_mmis: Array = batch.get("near_mmis", []) as Array
		var near_local_xfs: Array = batch.get("near_part_xforms", []) as Array
		for pi: int in range(near_mmis.size()):
			var mmi: MultiMeshInstance3D = near_mmis[pi] as MultiMeshInstance3D
			var part_xf: Transform3D = near_local_xfs[pi] as Transform3D if pi < near_local_xfs.size() else Transform3D.IDENTITY
			_write_multimesh_transforms_and_sidecar(mmi, xforms, part_xf)

		var proxy_mmi: MultiMeshInstance3D = batch.get("proxy_mmi", null) as MultiMeshInstance3D
		if proxy_mmi != null and is_instance_valid(proxy_mmi):
			_write_multimesh_transforms_and_sidecar(proxy_mmi, xforms, Transform3D.IDENTITY)

	return {
		"ok": true,
		"tile_key": tile_key,
		"updated_count": updated,
		"skipped_count": skipped,
		"min_embed_m": min_embed if updated > 0 else 0.0,
		"max_embed_m": max_embed if updated > 0 else 0.0,
	}


func reground_all_tiles(support_fn: Callable = Callable()) -> Dictionary:
	var total_updated: int = 0
	var total_skipped: int = 0
	var min_embed: float = 999.0
	var max_embed: float = 0.0
	for tk: String in get_active_tile_keys():
		var res: Dictionary = reground_tile(tk, support_fn)
		if bool(res.get("ok", false)):
			var u: int = int(res.get("updated_count", 0))
			total_updated += u
			total_skipped += int(res.get("skipped_count", 0))
			if u > 0:
				min_embed = minf(min_embed, float(res.get("min_embed_m", 0.08)))
				max_embed = maxf(max_embed, float(res.get("max_embed_m", 0.20)))
	return {
		"ok": true,
		"tile_count": _tiles.size(),
		"updated_count": total_updated,
		"skipped_count": total_skipped,
		"min_embed_m": min_embed if total_updated > 0 else 0.0,
		"max_embed_m": max_embed if total_updated > 0 else 0.0,
	}


func get_authoritative_instance_ids() -> PackedInt64Array:
	var all_ids: Array[int] = []
	for tk: String in get_active_tile_keys():
		var rec: Dictionary = _tiles[tk] as Dictionary
		var ids: PackedInt64Array = rec["authoritative_instance_ids"] as PackedInt64Array
		for i: int in range(ids.size()):
			all_ids.append(ids[i])
	all_ids.sort()
	return PackedInt64Array(all_ids)


func get_tile_authoritative_data(tile_key: String) -> Dictionary:
	if not _tiles.has(tile_key):
		return {}
	var rec: Dictionary = _tiles[tile_key] as Dictionary
	return {
		"tile_key": tile_key,
		"tile_x": int(rec["tile_x"]),
		"tile_z": int(rec["tile_z"]),
		"tile_size_m": float(rec["tile_size_m"]),
		"revision": int(rec["revision"]),
		"canopy_coverage_pct": float(rec["canopy_coverage_pct"]),
		"authoritative_instance_ids": rec["authoritative_instance_ids"],
		"species_ids": rec["species_ids"],
		"layers": rec["layers"],
		"positions": rec["positions"],
		"rotations_y": rec["rotations_y"],
		"scales": rec["scales"],
		"crown_radii": rec["crown_radii"],
		"trunk_collider_count": int(rec["trunk_collider_count"]),
	}


func get_active_stats() -> Dictionary:
	if _cached_stats.is_empty():
		_refresh_quality_and_budget()
	_cached_stats["rejected_stale_packets"] = _rejected_stale_count
	_cached_stats["current_revision"] = _current_revision
	return _cached_stats.duplicate(true)


func clear_all() -> void:
	var keys: Array = _tiles.keys()
	for k_v: Variant in keys:
		var rec: Dictionary = _tiles[k_v] as Dictionary
		var tnode: Node3D = rec.get("node", null) as Node3D
		if tnode != null and is_instance_valid(tnode):
			if tnode.get_parent() == self:
				remove_child(tnode)
			tnode.free()
	_tiles.clear()
	_species_cache.clear()
	_proxy_mesh_cache.clear()
	_cached_stats.clear()
	_current_revision = 0
	_rejected_stale_count = 0
	_has_explicit_focus = false
	_focus_position = Vector3.ZERO
	_grass_blade_tex = null
	_grass_wind_mat = null
	_wildflower_wind_mat = null
	_proxy_foliage_mat = null
	_proxy_rock_mat = null
	_grass_card_mesh = null
	_wildflower_card_mesh = null
	_grass_card_tris = 0
	_wildflower_card_tris = 0
	if _owned_hydrator != null:
		if _owned_hydrator.has_method("clear_cache"):
			_owned_hydrator.call("clear_cache")
		_owned_hydrator = null


# ==============================================================================
# Internal Batching, Catalog Extraction, Voxel-Crown Proxy & LOD Budget Engine
# ==============================================================================

func _resolve_active_hydrator(explicit_hydrator: Object) -> Object:
	if explicit_hydrator != null:
		return explicit_hydrator
	if _hydrator != null:
		return _hydrator
	if _owned_hydrator == null:
		_owned_hydrator = HYDRATOR_SCRIPT.new() as RefCounted
	return _owned_hydrator


func _normalize_quality_tier(tier: String) -> String:
	var clean: String = tier.strip_edges().to_lower()
	match clean:
		"low":
			return "Low"
		"medium", "med":
			return "Medium"
		"ultra":
			return "Ultra"
		_:
			return "High"


func _recompute_default_focus_position() -> void:
	if _tiles.is_empty():
		_focus_position = Vector3.ZERO
		return
	var acc: Vector3 = Vector3.ZERO
	for rec_v: Variant in _tiles.values():
		acc += (rec_v as Dictionary).get("center_pos", Vector3.ZERO) as Vector3
	_focus_position = acc / float(_tiles.size())


func _build_species_batch(
	tile_node: Node3D,
	tile_key: String,
	layer: int,
	species_id: String,
	idx_arr: Array,
	ids: PackedInt64Array,
	positions: PackedVector3Array,
	yaws: PackedFloat32Array,
	scales: PackedFloat32Array,
	hydrator: Object
) -> Dictionary:
	var proto: Dictionary = _resolve_species_prototype(species_id, hydrator)
	var batch_count: int = idx_arr.size()
	var base_y_off: float = float(proto.get("base_y_offset", 0.0))

	var batch_ids: PackedInt64Array = PackedInt64Array()
	var inst_indices: PackedInt32Array = PackedInt32Array()
	batch_ids.resize(batch_count)
	inst_indices.resize(batch_count)
	var xforms: Array = []
	xforms.resize(batch_count)

	for li: int in range(batch_count):
		var ti: int = int(idx_arr[li])
		inst_indices[li] = ti
		batch_ids[li] = ids[ti]
		var p: Vector3 = positions[ti]
		xforms[li] = _make_instance_transform(
			Vector3(p.x, p.y + base_y_off, p.z),
			yaws[ti],
			scales[ti]
		)

	var near_mmis: Array[MultiMeshInstance3D] = []
	var near_part_xforms: Array[Transform3D] = []
	var near_tris_per_inst: int = 0
	var proxy_mmi: MultiMeshInstance3D = null
	var proxy_tris_per_inst: int = 0
	var is_grass_card: bool = (layer == LAYER_GRASS_CLUMP)

	if is_grass_card:
		# High-density groundcover carpeting (1.5-4 clumps/m2) uses wind-animated botanical
		# blade cards tinted from the resolved catalog species palette so dense forests stay
		# well within the <= 250k visible foliage triangle budget.
		var tint: Color = _species_palette_color(species_id, layer)
		var gmmi: MultiMeshInstance3D = _create_multimesh_node(
			"Hab_%s_L%d_%s_Grass" % [tile_key, layer, _sanitize_name(species_id)],
			_grass_card_mesh,
			_grass_wind_mat,
			xforms,
			Transform3D.IDENTITY,
			batch_ids,
			species_id,
			str(proto.get("hydrated_from", "fallback")),
			str(proto.get("glb_path", "")),
			layer,
			tile_key,
			"grass_card",
			true,
			tint
		)
		gmmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		tile_node.add_child(gmmi)
		near_mmis.append(gmmi)
		near_part_xforms.append(Transform3D.IDENTITY)
		near_tris_per_inst = _grass_card_tris
	else:
		# Real baked catalog `.glb` meshes grouped by species into batched MultiMeshInstance3D.
		var parts: Array = proto.get("near_parts", []) as Array
		if parts.is_empty():
			var fallback_proxy: Dictionary = _get_or_build_proxy_mesh(species_id, layer, proto.get("bounds", AABB()) as AABB)
			var fb_mesh: ArrayMesh = fallback_proxy["mesh"] as ArrayMesh
			var fb_mat: Material = fallback_proxy["material"] as Material
			var fb_mmi: MultiMeshInstance3D = _create_multimesh_node(
				"Hab_%s_L%d_%s_Near" % [tile_key, layer, _sanitize_name(species_id)],
				fb_mesh,
				fb_mat,
				xforms,
				Transform3D.IDENTITY,
				batch_ids,
				species_id,
				str(proto.get("hydrated_from", "fallback")),
				str(proto.get("glb_path", "")),
				layer,
				tile_key,
				"near_sculpted",
				false,
				Color.WHITE
			)
			tile_node.add_child(fb_mmi)
			near_mmis.append(fb_mmi)
			near_part_xforms.append(Transform3D.IDENTITY)
			near_tris_per_inst = int(fallback_proxy["tris"])
		else:
			for pi: int in range(parts.size()):
				var part: Dictionary = parts[pi] as Dictionary
				var pmesh: Mesh = part["mesh"] as Mesh
				var pxf: Transform3D = part.get("local_xform", Transform3D.IDENTITY) as Transform3D
				var ptris: int = int(part.get("tris", 0))
				var suffix: String = "Near" if parts.size() == 1 else ("Near_P%d" % pi)
				var mmi: MultiMeshInstance3D = _create_multimesh_node(
					"Hab_%s_L%d_%s_%s" % [tile_key, layer, _sanitize_name(species_id), suffix],
					pmesh,
					null,
					xforms,
					pxf,
					batch_ids,
					species_id,
					str(proto.get("hydrated_from", "fallback")),
					str(proto.get("glb_path", "")),
					layer,
					tile_key,
					"near_glb",
					false,
					Color.WHITE
				)
				tile_node.add_child(mmi)
				near_mmis.append(mmi)
				near_part_xforms.append(pxf)
				near_tris_per_inst += ptris

		# Build lightweight voxel-crown / rock / wildflower proxy LOD for distant hillside views.
		if layer == LAYER_WILDFLOWER:
			var wf_tint: Color = _species_palette_color(species_id, layer)
			proxy_mmi = _create_multimesh_node(
				"Hab_%s_L%d_%s_Proxy" % [tile_key, layer, _sanitize_name(species_id)],
				_wildflower_card_mesh,
				_wildflower_wind_mat,
				xforms,
				Transform3D.IDENTITY,
				batch_ids,
				species_id,
				str(proto.get("hydrated_from", "fallback")),
				str(proto.get("glb_path", "")),
				layer,
				tile_key,
				"far_crown_proxy",
				true,
				wf_tint
			)
			proxy_mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			tile_node.add_child(proxy_mmi)
			proxy_tris_per_inst = _wildflower_card_tris
		else:
			var proxy_spec: Dictionary = _get_or_build_proxy_mesh(
				species_id,
				layer,
				proto.get("bounds", AABB()) as AABB
			)
			var proxy_mesh: ArrayMesh = proxy_spec["mesh"] as ArrayMesh
			var proxy_mat: Material = proxy_spec["material"] as Material
			proxy_mmi = _create_multimesh_node(
				"Hab_%s_L%d_%s_CrownProxy" % [tile_key, layer, _sanitize_name(species_id)],
				proxy_mesh,
				proxy_mat,
				xforms,
				Transform3D.IDENTITY,
				batch_ids,
				species_id,
				str(proto.get("hydrated_from", "fallback")),
				str(proto.get("glb_path", "")),
				layer,
				tile_key,
				"far_crown_proxy",
				false,
				Color.WHITE
			)
			tile_node.add_child(proxy_mmi)
			proxy_tris_per_inst = int(proxy_spec["tris"])

	return {
		"species_id": species_id,
		"layer": layer,
		"hydrated_from": str(proto.get("hydrated_from", "fallback")),
		"glb_path": str(proto.get("glb_path", "")),
		"base_y_offset": base_y_off,
		"authoritative_count": batch_count,
		"authoritative_ids": batch_ids,
		"instance_indices": inst_indices,
		"transforms": xforms,
		"near_mmis": near_mmis,
		"near_part_xforms": near_part_xforms,
		"near_tris_per_inst": near_tris_per_inst,
		"proxy_mmi": proxy_mmi,
		"proxy_tris_per_inst": proxy_tris_per_inst,
		"is_grass_card": is_grass_card,
	}


func _create_multimesh_node(
	node_name: String,
	mesh: Mesh,
	mat_override: Material,
	xforms: Array,
	part_local_xf: Transform3D,
	auth_ids: PackedInt64Array,
	species_id: String,
	hydrated_from: String,
	glb_path: String,
	layer: int,
	tile_key: String,
	lod_tag: String,
	use_colors: bool,
	inst_color: Color
) -> MultiMeshInstance3D:
	var count: int = xforms.size()
	var mm: MultiMesh = MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = use_colors
	mm.mesh = mesh
	mm.instance_count = count
	mm.visible_instance_count = count

	var mmi: MultiMeshInstance3D = MultiMeshInstance3D.new()
	mmi.name = node_name
	mmi.multimesh = mm
	if mat_override != null:
		mmi.material_override = mat_override
	mmi.set_meta("relief_category", "foliage")
	mmi.set_meta("entry_id", species_id)
	mmi.set_meta("species_id", species_id)
	mmi.set_meta("hydrated_from", hydrated_from)
	mmi.set_meta("glb_path", glb_path)
	mmi.set_meta("habitat_layer", layer)
	mmi.set_meta("habitat_tile_key", tile_key)
	mmi.set_meta("habitat_lod", lod_tag)
	mmi.set_meta("authoritative_instance_ids", auth_ids)

	_write_multimesh_transforms_and_sidecar(mmi, xforms, part_local_xf, use_colors, inst_color)
	return mmi


func _write_multimesh_transforms_and_sidecar(
	mmi: MultiMeshInstance3D,
	xforms: Array,
	part_local_xf: Transform3D,
	write_colors: bool = false,
	inst_color: Color = Color.WHITE
) -> void:
	if mmi == null or not is_instance_valid(mmi) or mmi.multimesh == null:
		return
	var mm: MultiMesh = mmi.multimesh
	var count: int = xforms.size()
	var is_identity_part: bool = part_local_xf.is_equal_approx(Transform3D.IDENTITY)
	var stored_xforms: Array = []
	stored_xforms.resize(count)
	var packed12: PackedFloat32Array = PackedFloat32Array()
	packed12.resize(count * 12)

	for i: int in range(count):
		var base_xf: Transform3D = xforms[i] as Transform3D
		var final_xf: Transform3D = base_xf if is_identity_part else (base_xf * part_local_xf)
		mm.set_instance_transform(i, final_xf)
		if write_colors and mm.use_colors:
			var shade: float = 0.88 + 0.22 * float((i * 73) % 17) / 16.0
			mm.set_instance_color(
				i,
				Color(
					clampf(inst_color.r * shade, 0.0, 1.0),
					clampf(inst_color.g * shade, 0.0, 1.0),
					clampf(inst_color.b * shade, 0.0, 1.0),
					1.0
				)
			)
		stored_xforms[i] = final_xf
		var b: Basis = final_xf.basis
		var o: Vector3 = final_xf.origin
		var off: int = i * 12
		packed12[off + 0] = b.x.x
		packed12[off + 1] = b.x.y
		packed12[off + 2] = b.x.z
		packed12[off + 3] = b.y.x
		packed12[off + 4] = b.y.y
		packed12[off + 5] = b.y.z
		packed12[off + 6] = b.z.x
		packed12[off + 7] = b.z.y
		packed12[off + 8] = b.z.z
		packed12[off + 9] = o.x
		packed12[off + 10] = o.y
		packed12[off + 11] = o.z

	# Store BOTH authoritative sidecar keys so SeedReliefProbe (Tier A1 & A2) and
	# headless quality-tier audits recover exact world transforms under Dummy renderer!
	mmi.set_meta("instance_transforms", stored_xforms)
	mmi.set_meta("instance_transforms_12", packed12)


func _resolve_species_prototype(species_id: String, hydrator: Object) -> Dictionary:
	if _species_cache.has(species_id):
		return _species_cache[species_id] as Dictionary

	var proto: Dictionary = {
		"species_id": species_id,
		"hydrated_from": "fallback",
		"glb_path": "",
		"bounds": AABB(Vector3(-1.5, 0.0, -1.5), Vector3(3.0, 5.0, 3.0)),
		"base_y_offset": 0.0,
		"near_parts": [],
		"near_tris": 0,
	}

	if hydrator != null and hydrator.has_method("hydrate_asset"):
		var h_opts: Dictionary = {
			"collision": false,
			"as_creature": false,
			"node_name": "HabProto_%s" % _sanitize_name(species_id),
		}
		if not _catalog_override_dir.is_empty():
			var ov_glb: String = _catalog_override_dir.path_join("%s.glb" % species_id)
			if FileAccess.file_exists(ov_glb):
				h_opts["glb_path"] = ov_glb
				var ov_meta: String = _catalog_override_dir.path_join("%s.meta.json" % species_id)
				if FileAccess.file_exists(ov_meta):
					h_opts["meta_path"] = ov_meta
		var hres_v: Variant = hydrator.call(
			"hydrate_asset",
			species_id,
			null,
			Transform3D.IDENTITY,
			h_opts
		)
		if hres_v is Dictionary:
			var hres: Dictionary = hres_v as Dictionary
			var root_node: Node3D = hres.get("node", null) as Node3D
			var hsrc: String = str(hres.get("hydrated_from", "fallback"))
			var glb_path: String = str(hres.get("glb_path", ""))
			var bounds: AABB = hres.get("bounds", AABB()) as AABB
			var lod_nodes: Dictionary = hres.get("lod_nodes", {}) as Dictionary

			proto["hydrated_from"] = hsrc
			proto["glb_path"] = glb_path
			if bounds.size.length_squared() > 1e-4:
				proto["bounds"] = bounds
				if bounds.position.y > 0.02:
					proto["base_y_offset"] = -bounds.position.y

			if root_node != null:
				if hsrc != "fallback":
					# Prefer real baked catalog LOD2 for dense multi-tree forest batching
					# (~1.3k-3.2k tris per tree with full voxel atlas shading), falling back
					# to LOD1 -> LOD0 -> all visible meshes.
					var extracted: Array[Dictionary] = _extract_preferred_lod_parts(root_node, lod_nodes)
					var total_tris: int = 0
					for p: Dictionary in extracted:
						total_tris += int(p.get("tris", 0))
					proto["near_parts"] = extracted
					proto["near_tris"] = total_tris
				root_node.free()

	_species_cache[species_id] = proto
	return proto


func _extract_preferred_lod_parts(root_node: Node3D, lod_nodes: Dictionary) -> Array[Dictionary]:
	# Search order: LOD2 (batched forest budget friendly) -> LOD1 -> LOD0 -> full tree
	for lod_idx: int in [2, 1, 0]:
		var group_v: Variant = lod_nodes.get(lod_idx, [])
		if group_v is Array and not (group_v as Array).is_empty():
			var parts: Array[Dictionary] = []
			for n_v: Variant in (group_v as Array):
				if n_v is Node:
					var rel_xf: Transform3D = _compute_relative_xform(root_node, n_v as Node)
					_collect_meshes_ignoring_visibility(n_v as Node, rel_xf, parts)
			if not parts.is_empty():
				return parts

	var all_parts: Array[Dictionary] = []
	_collect_meshes_ignoring_visibility(root_node, Transform3D.IDENTITY, all_parts)
	return all_parts


func _compute_relative_xform(ancestor: Node, target: Node) -> Transform3D:
	var chain: Array[Transform3D] = []
	var cur: Node = target.get_parent()
	while cur != null and cur != ancestor:
		if cur is Node3D:
			chain.append((cur as Node3D).transform)
		cur = cur.get_parent()
	var acc: Transform3D = Transform3D.IDENTITY
	for i: int in range(chain.size() - 1, -1, -1):
		acc = acc * chain[i]
	return acc


func _collect_meshes_ignoring_visibility(
	node: Node,
	parent_xf: Transform3D,
	out_parts: Array[Dictionary]
) -> void:
	var cur_xf: Transform3D = parent_xf
	if node is Node3D:
		cur_xf = parent_xf * (node as Node3D).transform
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var dup_mesh: Mesh = mi.mesh.duplicate(false) as Mesh
			if dup_mesh != null:
				var sc: int = dup_mesh.get_surface_count()
				for s_idx: int in range(sc):
					var active_mat: Material = mi.material_override if mi.material_override != null else mi.get_active_material(s_idx)
					if active_mat != null:
						dup_mesh.surface_set_material(s_idx, active_mat)
				var tris: int = _count_mesh_triangles(dup_mesh)
				if tris > 0:
					out_parts.append({
						"name": str(mi.name),
						"mesh": dup_mesh,
						"local_xform": cur_xf,
						"tris": tris,
					})
	for ch: Node in node.get_children():
		_collect_meshes_ignoring_visibility(ch, cur_xf, out_parts)


func _refresh_quality_and_budget() -> void:
	var cfg: Dictionary = QUALITY_TIERS.get(_quality_tier, QUALITY_TIERS["High"]) as Dictionary
	var tier_budget: int = mini(int(cfg.get("tri_budget", 215000)), MAX_VISIBLE_FOLIAGE_TRIANGLES)
	var tree_near_m: float = float(cfg.get("tree_near_dist_m", 64.0))
	var tree_draw_m: float = float(cfg.get("tree_draw_dist_m", 460.0))
	var sap_near_m: float = float(cfg.get("sapling_near_dist_m", 42.0))
	var sap_draw_m: float = float(cfg.get("sapling_draw_dist_m", 260.0))
	var shrub_near_m: float = float(cfg.get("shrub_near_dist_m", 32.0))
	var shrub_draw_m: float = float(cfg.get("shrub_draw_dist_m", 135.0))
	var bld_near_m: float = float(cfg.get("boulder_near_dist_m", 64.0))
	var bld_draw_m: float = float(cfg.get("boulder_draw_dist_m", 300.0))
	var grass_draw_m: float = float(cfg.get("grass_draw_dist_m", 46.0))
	var wf_near_m: float = float(cfg.get("wildflower_near_dist_m", 24.0))
	var wf_draw_m: float = float(cfg.get("wildflower_draw_dist_m", 58.0))
	var grass_ratio: float = clampf(float(cfg.get("grass_density_ratio", 0.85)), 0.0, 1.0)
	var wf_ratio: float = clampf(float(cfg.get("wildflower_density_ratio", 0.90)), 0.0, 1.0)
	var near_shadows: bool = bool(cfg.get("near_tree_shadows", true))
	var proxy_shadows: bool = bool(cfg.get("proxy_shadows", false))

	# Sort active tiles deterministically nearest-first from `_focus_position`.
	var ordered: Array[Dictionary] = []
	for tk_v: Variant in _tiles.keys():
		var rec: Dictionary = _tiles[tk_v] as Dictionary
		var cpos: Vector3 = rec.get("center_pos", Vector3.ZERO) as Vector3
		var d2: float = Vector2(cpos.x - _focus_position.x, cpos.z - _focus_position.z).length_squared()
		ordered.append({"key": str(tk_v), "dist": sqrt(d2), "rec": rec})
	ordered.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var da: float = float(a["dist"])
		var db: float = float(b["dist"])
		if absf(da - db) > 1e-4:
			return da < db
		return str(a["key"]) < str(b["key"])
	)

	# Pass 1: Reserve lightweight proxy triangle budget for all non-grass batches within draw distance.
	var proxy_reserved_tris: int = 0
	var batch_plans: Array[Dictionary] = []
	for entry: Dictionary in ordered:
		var rec: Dictionary = entry["rec"] as Dictionary
		var dist_m: float = float(entry["dist"])
		var half_diag: float = float(rec.get("tile_size_m", 32.0)) * 0.72
		var eff_dist: float = maxf(0.0, dist_m - half_diag)
		var batches: Array = rec["batches"] as Array
		for b_v: Variant in batches:
			var batch: Dictionary = b_v as Dictionary
			var lyr: int = int(batch["layer"])
			var cnt: int = int(batch["authoritative_count"])
			var near_d: float = tree_near_m
			var draw_d: float = tree_draw_m
			match lyr:
				LAYER_SAPLING:
					near_d = sap_near_m
					draw_d = sap_draw_m
				LAYER_SHRUB:
					near_d = shrub_near_m
					draw_d = shrub_draw_m
				LAYER_BOULDER:
					near_d = bld_near_m
					draw_d = bld_draw_m
				LAYER_GRASS_CLUMP:
					near_d = grass_draw_m
					draw_d = grass_draw_m
				LAYER_WILDFLOWER:
					near_d = wf_near_m
					draw_d = wf_draw_m

			var in_draw: bool = (eff_dist <= draw_d)
			var mode: String = "culled"
			var p_tris: int = int(batch["proxy_tris_per_inst"]) * cnt
			if in_draw and lyr != LAYER_GRASS_CLUMP and lyr != LAYER_WILDFLOWER:
				if proxy_reserved_tris + p_tris <= tier_budget:
					mode = "proxy"
					proxy_reserved_tris += p_tris
			batch_plans.append({
				"batch": batch,
				"layer": lyr,
				"count": cnt,
				"eff_dist": eff_dist,
				"near_d": near_d,
				"draw_d": draw_d,
				"in_draw": in_draw,
				"mode": mode,
				"visible_count": cnt,
			})

	var used_tris: int = proxy_reserved_tris
	# Reserve a tier-monotonic near-grass slice so groundcover scales cleanly across
	# Low -> Medium -> High -> Ultra while staying strictly within tier_budget <= 250k.
	var grass_reserve_tris: int = mini(
		int(cfg.get("grass_tri_reserve", 24000)),
		maxi(0, tier_budget - used_tris)
	)
	var non_grass_ceiling: int = maxi(used_tris, tier_budget - grass_reserve_tris)

	# Pass 2: Nearest-first upgrade eligible batches from proxy to full real catalog `.glb`.
	for plan: Dictionary in batch_plans:
		var lyr: int = int(plan["layer"])
		if lyr == LAYER_GRASS_CLUMP or lyr == LAYER_WILDFLOWER:
			continue
		if not bool(plan["in_draw"]):
			continue
		if float(plan["eff_dist"]) > float(plan["near_d"]):
			continue
		var batch: Dictionary = plan["batch"] as Dictionary
		var cnt: int = int(plan["count"])
		var near_total: int = int(batch["near_tris_per_inst"]) * cnt
		var proxy_total: int = int(batch["proxy_tris_per_inst"]) * cnt if str(plan["mode"]) == "proxy" else 0
		var delta: int = near_total - proxy_total
		if used_tris + delta <= non_grass_ceiling:
			plan["mode"] = "near"
			used_tris += delta

	# Pass 3a: Allocate GrassClump visual groundcover first using its dedicated monotonic slice.
	for plan: Dictionary in batch_plans:
		if int(plan["layer"]) != LAYER_GRASS_CLUMP or not bool(plan["in_draw"]):
			continue
		var batch: Dictionary = plan["batch"] as Dictionary
		var cnt: int = int(plan["count"])
		var desired_vis: int = clampi(int(round(float(cnt) * grass_ratio)), 0, cnt)
		if desired_vis <= 0:
			continue
		var tpi: int = maxi(1, int(batch["near_tris_per_inst"]))
		var max_fit: int = mini(desired_vis, maxi(0, (tier_budget - used_tris) / tpi))
		if max_fit > 0:
			plan["mode"] = "near"
			plan["visible_count"] = max_fit
			used_tris += tpi * max_fit

	# Pass 3b: Allocate Wildflower groundcover (near real `.glb` or sprig proxy) in remaining budget.
	for plan: Dictionary in batch_plans:
		if int(plan["layer"]) != LAYER_WILDFLOWER or not bool(plan["in_draw"]):
			continue
		var batch: Dictionary = plan["batch"] as Dictionary
		var cnt: int = int(plan["count"])
		var desired_vis: int = clampi(int(round(float(cnt) * wf_ratio)), 0, cnt)
		if desired_vis <= 0:
			continue
		if float(plan["eff_dist"]) <= float(plan["near_d"]):
			var n_tpi: int = maxi(1, int(batch["near_tris_per_inst"]))
			if used_tris + n_tpi * desired_vis <= tier_budget:
				plan["mode"] = "near"
				plan["visible_count"] = desired_vis
				used_tris += n_tpi * desired_vis
				continue
		var p_tpi: int = maxi(1, int(batch["proxy_tris_per_inst"]))
		var max_fit_p: int = mini(desired_vis, maxi(0, (tier_budget - used_tris) / p_tpi))
		if max_fit_p > 0:
			plan["mode"] = "proxy"
			plan["visible_count"] = max_fit_p
			used_tris += p_tpi * max_fit_p

	# Apply visual state to every MultiMeshInstance3D (NEVER modifying authoritative arrays or colliders!).
	var near_glb_batches: int = 0
	var near_glb_instances: int = 0
	var proxy_batches: int = 0
	var proxy_instances: int = 0
	var visible_grass_instances: int = 0
	var final_visible_tris: int = 0

	for plan: Dictionary in batch_plans:
		var batch: Dictionary = plan["batch"] as Dictionary
		var lyr: int = int(plan["layer"])
		var mode: String = str(plan["mode"])
		var vis_cnt: int = int(plan["visible_count"])
		var near_d: float = float(plan["near_d"])
		var draw_d: float = float(plan["draw_d"])

		var near_mmis: Array = batch["near_mmis"] as Array
		var proxy_mmi: MultiMeshInstance3D = batch.get("proxy_mmi", null) as MultiMeshInstance3D

		var show_near: bool = (mode == "near" and vis_cnt > 0)
		var show_proxy: bool = (mode == "proxy" and vis_cnt > 0)
		var shadow_near: GeometryInstance3D.ShadowCastingSetting = (
			GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			if (near_shadows and lyr in [LAYER_CANOPY_TREE, LAYER_SAPLING, LAYER_BOULDER])
			else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		)
		var shadow_proxy: GeometryInstance3D.ShadowCastingSetting = (
			GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			if (proxy_shadows and lyr == LAYER_CANOPY_TREE)
			else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		)

		for mmi_v: Variant in near_mmis:
			var mmi: MultiMeshInstance3D = mmi_v as MultiMeshInstance3D
			if mmi == null or not is_instance_valid(mmi):
				continue
			mmi.visible = show_near
			mmi.visibility_range_begin = 0.0
			mmi.visibility_range_end = draw_d if lyr == LAYER_GRASS_CLUMP else (near_d + 24.0)
			mmi.cast_shadow = shadow_near
			if mmi.multimesh != null:
				mmi.multimesh.visible_instance_count = vis_cnt if show_near else 0

		if proxy_mmi != null and is_instance_valid(proxy_mmi):
			proxy_mmi.visible = show_proxy
			proxy_mmi.visibility_range_begin = 0.0
			proxy_mmi.visibility_range_end = draw_d + 32.0
			proxy_mmi.cast_shadow = shadow_proxy
			if proxy_mmi.multimesh != null:
				proxy_mmi.multimesh.visible_instance_count = vis_cnt if show_proxy else 0

		if show_near:
			var nt: int = int(batch["near_tris_per_inst"]) * vis_cnt
			final_visible_tris += nt
			if lyr == LAYER_GRASS_CLUMP:
				visible_grass_instances += vis_cnt
			else:
				near_glb_batches += near_mmis.size()
				near_glb_instances += vis_cnt
		elif show_proxy:
			var pt: int = int(batch["proxy_tris_per_inst"]) * vis_cnt
			final_visible_tris += pt
			proxy_batches += 1
			proxy_instances += vis_cnt

	# Aggregate authoritative counts & species catalog resolution census.
	var total_auth: int = 0
	var layer_totals: Array[int] = [0, 0, 0, 0, 0, 0]
	var trunk_total: int = 0
	var cov_sum: float = 0.0
	for rec_v: Variant in _tiles.values():
		var rec: Dictionary = rec_v as Dictionary
		var lcs: Array = rec["layer_counts"] as Array
		for li: int in range(6):
			var c_li: int = int(lcs[li])
			layer_totals[li] += c_li
			total_auth += c_li
		trunk_total += int(rec.get("trunk_collider_count", 0))
		cov_sum += float(rec.get("canopy_coverage_pct", 0.0))

	var catalog_sp: int = 0
	var fallback_sp: int = 0
	var sp_sources: Dictionary = {}
	for sp_v: Variant in _species_cache.keys():
		var sp_id: String = str(sp_v)
		var src: String = str((_species_cache[sp_v] as Dictionary).get("hydrated_from", "fallback"))
		sp_sources[sp_id] = src
		if src == "fallback":
			fallback_sp += 1
		else:
			catalog_sp += 1

	_cached_stats = {
		"tile_count": _tiles.size(),
		"active_tile_keys": get_active_tile_keys(),
		"current_revision": _current_revision,
		"rejected_stale_packets": _rejected_stale_count,
		"quality_tier": _quality_tier,
		"focus_position": _focus_position,
		"authoritative_instance_count": total_auth,
		"canopy_count": layer_totals[LAYER_CANOPY_TREE],
		"sapling_count": layer_totals[LAYER_SAPLING],
		"shrub_count": layer_totals[LAYER_SHRUB],
		"understory_count": layer_totals[LAYER_SAPLING] + layer_totals[LAYER_SHRUB],
		"grass_count": layer_totals[LAYER_GRASS_CLUMP],
		"wildflower_count": layer_totals[LAYER_WILDFLOWER],
		"groundcover_count": layer_totals[LAYER_GRASS_CLUMP] + layer_totals[LAYER_WILDFLOWER],
		"boulder_count": layer_totals[LAYER_BOULDER],
		"collision_trunk_count": trunk_total,
		"near_glb_batch_count": near_glb_batches,
		"near_glb_instance_count": near_glb_instances,
		"crown_proxy_batch_count": proxy_batches,
		"crown_proxy_count": proxy_instances,
		"visible_grass_instance_count": visible_grass_instances,
		"estimated_visible_triangles": final_visible_tris,
		"triangle_budget": MAX_VISIBLE_FOLIAGE_TRIANGLES,
		"tier_triangle_budget": tier_budget,
		"within_triangle_budget": final_visible_tris <= MAX_VISIBLE_FOLIAGE_TRIANGLES,
		"resolved_catalog_species_count": catalog_sp,
		"fallback_species_count": fallback_sp,
		"resolved_species_sources": sp_sources,
		"mean_tile_canopy_coverage_pct": (cov_sum / float(_tiles.size())) if not _tiles.is_empty() else 0.0,
	}


# ==============================================================================
# Live Root Grounding Helpers (0.08..0.20 m Embedment)
# ==============================================================================

func _eval_support_callback(cb: Callable, pos: Vector3) -> Dictionary:
	var arg_cnt: int = cb.get_argument_count()
	var raw: Variant = null
	if arg_cnt == 2:
		raw = cb.call(pos.x, pos.z)
	else:
		raw = cb.call(pos.x, pos.y + 4.0, pos.z)

	if raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		if d.has("ok") and not bool(d.get("ok", false)):
			return {"ok": false}
		var y_val: float = NAN
		for k: String in ["y_m", "floor_y", "support_y", "height_m", "y"]:
			if d.has(k):
				y_val = float(d[k])
				break
		if is_nan(y_val) or is_inf(y_val):
			return {"ok": false}
		var out: Dictionary = {"ok": true, "y_m": y_val}
		if d.has("slope_rad"):
			out["slope_rad"] = float(d["slope_rad"])
		elif d.has("normal") and d["normal"] is Vector3:
			var n: Vector3 = (d["normal"] as Vector3).normalized()
			out["slope_rad"] = acos(clampf(n.y, -1.0, 1.0))
		return out
	elif raw is Vector3:
		var v: Vector3 = raw as Vector3
		if v.is_finite():
			return {"ok": true, "y_m": v.y}
	elif raw is float or raw is int:
		var f: float = float(raw)
		if not is_nan(f) and not is_inf(f):
			return {"ok": true, "y_m": f}
	return {"ok": false}


func _compute_root_embedment_m(layer: int, slope_rad: float, instance_id: int) -> float:
	var slope_deg: float = rad_to_deg(absf(slope_rad))
	var slope_frac: float = clampf(slope_deg / 38.0, 0.0, 1.0)
	var h: int = absi((instance_id * 1103515245 + 12345) & 0x7fffffff)
	var embed_t: float = float(h % 1000) / 999.0
	var bias: float = 0.25
	match layer:
		LAYER_CANOPY_TREE:
			bias = 0.30 + 0.45 * slope_frac + 0.25 * embed_t
		LAYER_BOULDER:
			bias = 0.35 + 0.40 * slope_frac + 0.25 * embed_t
		LAYER_SAPLING:
			bias = 0.20 + 0.40 * slope_frac + 0.25 * embed_t
		LAYER_SHRUB:
			bias = 0.15 + 0.35 * slope_frac + 0.20 * embed_t
		_:
			bias = 0.10 + 0.25 * embed_t
	bias = clampf(bias, 0.0, 1.0)
	return clampf(
		DEFAULT_MIN_ROOT_EMBED_M + (DEFAULT_MAX_ROOT_EMBED_M - DEFAULT_MIN_ROOT_EMBED_M) * bias,
		DEFAULT_MIN_ROOT_EMBED_M,
		DEFAULT_MAX_ROOT_EMBED_M
	)


# ==============================================================================
# Shared Lightweight Voxel-Crown Proxy & Botanical Grass-Card Mesh Builders
# (Pure indexed ArrayMesh — ZERO BoxMesh primitives!)
# ==============================================================================

func _ensure_shared_resources() -> void:
	if _grass_blade_tex == null:
		_grass_blade_tex = _build_grass_blade_texture()
	if _grass_wind_mat == null:
		_grass_wind_mat = _build_flora_wind_material(true, false)
	if _wildflower_wind_mat == null:
		_wildflower_wind_mat = _build_flora_wind_material(true, true)
	if _proxy_foliage_mat == null:
		_proxy_foliage_mat = StandardMaterial3D.new()
		_proxy_foliage_mat.vertex_color_use_as_albedo = true
		_proxy_foliage_mat.roughness = 0.88
		_proxy_foliage_mat.metallic = 0.0
	if _proxy_rock_mat == null:
		_proxy_rock_mat = StandardMaterial3D.new()
		_proxy_rock_mat.vertex_color_use_as_albedo = true
		_proxy_rock_mat.roughness = 0.92
		_proxy_rock_mat.metallic = 0.02
	if _grass_card_mesh == null:
		_grass_card_mesh = _build_botanical_grass_card_mesh(false)
		_grass_card_tris = _count_mesh_triangles(_grass_card_mesh)
	if _wildflower_card_mesh == null:
		_wildflower_card_mesh = _build_botanical_grass_card_mesh(true)
		_wildflower_card_tris = _count_mesh_triangles(_wildflower_card_mesh)


func _build_flora_wind_material(use_tex: bool, is_wildflower: bool) -> Material:
	if ResourceLoader.exists(FLORA_SPRIG_WIND_SHADER_PATH):
		var sh: Shader = ResourceLoader.load(FLORA_SPRIG_WIND_SHADER_PATH) as Shader
		if sh != null:
			var sm: ShaderMaterial = ShaderMaterial.new()
			sm.shader = sh
			sm.set_shader_parameter("use_albedo_texture", use_tex)
			if use_tex and _grass_blade_tex != null:
				sm.set_shader_parameter("albedo_tex", _grass_blade_tex)
			sm.set_shader_parameter("alpha_scissor", 0.42)
			sm.set_shader_parameter("dome_tilt_strength", 0.0)
			sm.set_shader_parameter("sprig_arch_droop", 0.14)
			sm.set_shader_parameter("card_density_fill", 1.12)
			sm.set_shader_parameter(
				"leaf_base_color",
				Color(0.46, 0.64, 0.38, 1.0) if not is_wildflower else Color(0.56, 0.70, 0.44, 1.0)
			)
			sm.set_shader_parameter(
				"leaf_tip_color",
				Color(0.84, 0.96, 0.68, 1.0) if not is_wildflower else Color(0.98, 0.94, 0.78, 1.0)
			)
			sm.set_shader_parameter("vein_accent_color", Color(0.66, 0.80, 0.52, 1.0))
			sm.set_shader_parameter("subsurface_color", Color(0.54, 0.80, 0.28, 1.0))
			sm.set_shader_parameter("subsurface_strength", 0.62)
			sm.set_shader_parameter("wind_gust_strength", 0.38)
			sm.set_shader_parameter("flutter_amplitude_m", 0.042)
			sm.set_shader_parameter("sim_time", _wind_time_s)
			return sm
	var fb: StandardMaterial3D = StandardMaterial3D.new()
	fb.vertex_color_use_as_albedo = true
	fb.roughness = 0.86
	fb.cull_mode = BaseMaterial3D.CULL_DISABLED
	return fb


func _build_grass_blade_texture() -> ImageTexture:
	var w: int = 32
	var h: int = 32
	var img: Image = Image.create(w, h, false, Image.FORMAT_RGBA8)
	img.fill(Color(0.0, 0.0, 0.0, 0.0))
	var blades: Array[Dictionary] = [
		{"bx": 5.0, "tx": 2.0, "top": 8, "w_base": 2.4},
		{"bx": 10.0, "tx": 8.0, "top": 3, "w_base": 2.5},
		{"bx": 16.0, "tx": 16.0, "top": 2, "w_base": 2.6},
		{"bx": 21.0, "tx": 24.0, "top": 4, "w_base": 2.5},
		{"bx": 26.0, "tx": 29.0, "top": 8, "w_base": 2.3},
	]
	for y: int in range(h):
		for x: int in range(w):
			for bl: Dictionary in blades:
				var top_y: int = int(bl["top"])
				if y < top_y:
					continue
				var t: float = float(h - 1 - y) / float(maxi(1, h - 1 - top_y))
				var cx: float = lerpf(float(bl["bx"]), float(bl["tx"]), t * t * 0.65 + t * 0.35)
				var hw: float = maxf(0.55, float(bl["w_base"]) * (1.0 - t * 0.78))
				if absf(float(x) + 0.5 - cx) <= hw:
					var sh: float = lerpf(0.64, 1.0, t)
					img.set_pixel(x, y, Color(sh * 0.88, minf(sh * 1.04, 1.0), sh * 0.78, 1.0))
					break
	return ImageTexture.create_from_image(img)


func _build_botanical_grass_card_mesh(is_wildflower: bool) -> ArrayMesh:
	# 3-plane crossed angled botanical tuft (6 quads = 12 triangles; wildflower adds 1 bloom cap = 16 tris).
	var pos: Array = []
	var nrm: Array = []
	var uv: Array = []
	var col: Array = []
	var idx: Array = []

	var card_count: int = 3
	var width_m: float = 0.56 if not is_wildflower else 0.52
	var height_m: float = 0.46 if not is_wildflower else 0.44
	var base_c: Color = Color(0.76, 0.86, 0.70, 1.0)
	var tip_c: Color = Color(0.96, 1.0, 0.90, 1.0) if not is_wildflower else Color(1.0, 0.95, 0.80, 1.0)

	for ci: int in range(card_count):
		var ang: float = (float(ci) / float(card_count)) * PI + 0.25
		var right: Vector3 = Vector3(cos(ang), 0.0, sin(ang)) * (width_m * 0.5)
		var lean: Vector3 = Vector3(-sin(ang) * 0.09, height_m, cos(ang) * 0.09)
		var n: Vector3 = Vector3(-sin(ang) * 0.30, 0.95, cos(ang) * 0.30).normalized()
		var v0: Vector3 = -right + Vector3(0.0, -0.02, 0.0)
		var v1: Vector3 = right + Vector3(0.0, -0.02, 0.0)
		var v2: Vector3 = right * 0.88 + lean
		var v3: Vector3 = -right * 0.88 + lean
		var base: int = pos.size()
		pos.append(v0)
		pos.append(v1)
		pos.append(v2)
		pos.append(v3)
		nrm.append(n)
		nrm.append(n)
		nrm.append(n)
		nrm.append(n)
		uv.append(Vector2(0.0, 1.0))
		uv.append(Vector2(1.0, 1.0))
		uv.append(Vector2(1.0, 0.0))
		uv.append(Vector2(0.0, 0.0))
		col.append(base_c)
		col.append(base_c)
		col.append(tip_c)
		col.append(tip_c)
		idx.append(base)
		idx.append(base + 1)
		idx.append(base + 2)
		idx.append(base)
		idx.append(base + 2)
		idx.append(base + 3)

	if is_wildflower:
		# Small flower-cluster rosette above the foliage cards (+4 triangles = 10 total).
		var center: Vector3 = Vector3(0.0, height_m * 0.86, 0.0)
		var r_bl: float = 0.20
		var bc: Color = Color(0.98, 0.90, 0.56, 1.0)
		var base_r: int = pos.size()
		pos.append(center + Vector3(0.0, 0.05, 0.0))
		nrm.append(Vector3.UP)
		uv.append(Vector2(0.5, 0.2))
		col.append(bc)
		for k: int in range(4):
			var a: float = float(k) * (TAU * 0.25) + 0.4
			pos.append(center + Vector3(cos(a) * r_bl, 0.0, sin(a) * r_bl))
			nrm.append(Vector3.UP)
			uv.append(Vector2(0.5, 0.25))
			col.append(bc)
		for k: int in range(4):
			idx.append(base_r)
			idx.append(base_r + 1 + k)
			idx.append(base_r + 1 + ((k + 1) % 4))

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = PackedVector3Array(pos)
	arrays[Mesh.ARRAY_NORMAL] = PackedVector3Array(nrm)
	arrays[Mesh.ARRAY_TEX_UV] = PackedVector2Array(uv)
	arrays[Mesh.ARRAY_COLOR] = PackedColorArray(col)
	arrays[Mesh.ARRAY_INDEX] = PackedInt32Array(idx)
	var mesh: ArrayMesh = ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


func _get_or_build_proxy_mesh(species_id: String, layer: int, bounds: AABB) -> Dictionary:
	var pkey: String = "%s::%d" % [species_id, layer]
	if _proxy_mesh_cache.has(pkey):
		return _proxy_mesh_cache[pkey] as Dictionary

	var mesh: ArrayMesh
	var mat: Material = _proxy_foliage_mat
	var col: Color = _species_palette_color(species_id, layer)
	var sz: Vector3 = bounds.size
	if sz.length_squared() < 0.05:
		sz = Vector3(4.2, 5.8, 4.2) if layer in [LAYER_CANOPY_TREE, LAYER_SAPLING] else Vector3(1.6, 1.4, 1.6)

	if layer == LAYER_BOULDER:
		mesh = _build_chamfered_boulder_proxy_mesh(sz, col)
		mat = _proxy_rock_mat
	elif layer == LAYER_SHRUB:
		mesh = _build_voxel_shrub_proxy_mesh(sz, col)
		mat = _proxy_foliage_mat
	else:
		var is_conifer: bool = (
			species_id.contains("pine")
			or species_id.contains("spruce")
			or species_id.contains("fir")
			or species_id.contains("larch")
			or species_id.contains("cypress")
		)
		mesh = _build_voxel_crown_tree_proxy_mesh(sz, col, is_conifer)
		mat = _proxy_foliage_mat

	var tris: int = _count_mesh_triangles(mesh)
	var rec: Dictionary = {"mesh": mesh, "material": mat, "tris": tris}
	_proxy_mesh_cache[pkey] = rec
	return rec


func _build_voxel_crown_tree_proxy_mesh(sz: Vector3, canopy_col: Color, is_conifer: bool) -> ArrayMesh:
	# Stepped organic multi-tier voxel crown + tapered 5-sided trunk (~64-78 triangles total).
	var pos: Array = []
	var nrm: Array = []
	var col: Array = []
	var idx: Array = []

	var total_h: float = clampf(sz.y, 3.8, 12.0)
	var crown_r: float = clampf(maxf(sz.x, sz.z) * 0.5, 1.4, 4.2)
	var bark_lo: Color = Color(0.28, 0.20, 0.14, 1.0)
	var bark_hi: Color = Color(0.40, 0.30, 0.21, 1.0)
	var trunk_h: float = total_h * (0.36 if is_conifer else 0.44)
	_append_frustum_prism(pos, nrm, col, idx, Vector3(0.0, -0.15, 0.0), trunk_h + 0.15, crown_r * 0.16, crown_r * 0.10, 5, bark_lo, bark_hi, false)

	var dark_c: Color = canopy_col.darkened(0.22)
	var mid_c: Color = canopy_col
	var top_c: Color = canopy_col.lightened(0.14)

	if is_conifer:
		# 3 stepped conifer whorls (5-sided tapered skirts + crisp peak cap = ~65 triangles).
		_append_frustum_prism(pos, nrm, col, idx, Vector3(0.0, total_h * 0.26, 0.0), total_h * 0.34, crown_r * 1.02, crown_r * 0.46, 5, dark_c, mid_c, true)
		_append_frustum_prism(pos, nrm, col, idx, Vector3(0.0, total_h * 0.50, 0.0), total_h * 0.30, crown_r * 0.78, crown_r * 0.30, 5, mid_c, top_c, true)
		_append_frustum_prism(pos, nrm, col, idx, Vector3(0.0, total_h * 0.74, 0.0), total_h * 0.28, crown_r * 0.46, 0.08, 5, mid_c, top_c, true)
	else:
		# Broadleaf stepped multi-lobe crown (6-sided wide lower canopy + upper offset dome = ~68 tris).
		_append_frustum_prism(pos, nrm, col, idx, Vector3(0.0, total_h * 0.38, 0.0), total_h * 0.36, crown_r * 0.88, crown_r * 1.02, 6, dark_c, mid_c, true)
		_append_frustum_prism(pos, nrm, col, idx, Vector3(crown_r * 0.10, total_h * 0.68, -crown_r * 0.08), total_h * 0.32, crown_r * 0.86, crown_r * 0.42, 6, mid_c, top_c, true)

	return _finalize_colored_array_mesh(pos, nrm, col, idx)


func _build_voxel_shrub_proxy_mesh(sz: Vector3, shrub_col: Color) -> ArrayMesh:
	var pos: Array = []
	var nrm: Array = []
	var col: Array = []
	var idx: Array = []
	var h: float = clampf(sz.y, 0.7, 2.4)
	var r: float = clampf(maxf(sz.x, sz.z) * 0.5, 0.45, 1.5)
	_append_frustum_prism(pos, nrm, col, idx, Vector3(0.0, -0.05, 0.0), h * 0.68, r * 0.86, r * 1.0, 6, shrub_col.darkened(0.20), shrub_col, true)
	_append_frustum_prism(pos, nrm, col, idx, Vector3(0.0, h * 0.56, 0.0), h * 0.44, r * 0.82, r * 0.34, 5, shrub_col, shrub_col.lightened(0.14), true)
	return _finalize_colored_array_mesh(pos, nrm, col, idx)


func _build_chamfered_boulder_proxy_mesh(sz: Vector3, rock_col: Color) -> ArrayMesh:
	var pos: Array = []
	var nrm: Array = []
	var col: Array = []
	var idx: Array = []
	var h: float = clampf(sz.y, 0.45, 3.8)
	var r: float = clampf(maxf(sz.x, sz.z) * 0.5, 0.35, 2.4)
	_append_frustum_prism(pos, nrm, col, idx, Vector3(0.0, -0.08, 0.0), h * 0.72, r * 1.0, r * 0.84, 6, rock_col.darkened(0.16), rock_col, false)
	_append_frustum_prism(pos, nrm, col, idx, Vector3(r * 0.06, h * 0.62, -r * 0.04), h * 0.38, r * 0.82, r * 0.44, 6, rock_col, rock_col.lightened(0.12), true)
	return _finalize_colored_array_mesh(pos, nrm, col, idx)


func _append_frustum_prism(
	pos: Array,
	nrm: Array,
	col: Array,
	idx: Array,
	origin: Vector3,
	height: float,
	r_bot: float,
	r_top: float,
	sides: int,
	col_bot: Color,
	col_top: Color,
	cap_top: bool
) -> void:
	var n_s: int = maxi(4, sides)
	var bot: Array[Vector3] = []
	var top: Array[Vector3] = []
	for i: int in range(n_s):
		var a: float = (float(i) / float(n_s)) * TAU
		var asym: float = 0.90 + 0.14 * sin(a * 2.0 + 0.5)
		var ca: float = cos(a) * asym
		var sa: float = sin(a) * asym
		bot.append(origin + Vector3(ca * r_bot, 0.0, sa * r_bot))
		top.append(origin + Vector3(ca * r_top, height, sa * r_top))

	for i: int in range(n_s):
		var ni: int = (i + 1) % n_s
		var p0: Vector3 = bot[i]
		var p1: Vector3 = bot[ni]
		var p2: Vector3 = top[ni]
		var p3: Vector3 = top[i]
		# Godot CW front-face winding: (p2 - p0) x (p1 - p0) points outward.
		var fn: Vector3 = (p2 - p0).cross(p1 - p0).normalized()
		if fn.length_squared() < 0.01:
			fn = Vector3.UP
		var shade: float = 0.86 + 0.14 * cos(float(i) * 1.1)
		var cb: Color = Color(col_bot.r * shade, col_bot.g * shade, col_bot.b * shade, 1.0)
		var ct: Color = Color(col_top.r * shade, col_top.g * shade, col_top.b * shade, 1.0)
		var base: int = pos.size()
		pos.append(p0)
		pos.append(p1)
		pos.append(p2)
		pos.append(p3)
		nrm.append(fn)
		nrm.append(fn)
		nrm.append(fn)
		nrm.append(fn)
		col.append(cb)
		col.append(cb)
		col.append(ct)
		col.append(ct)
		idx.append(base)
		idx.append(base + 1)
		idx.append(base + 2)
		idx.append(base)
		idx.append(base + 2)
		idx.append(base + 3)

	if cap_top and r_top > 0.02:
		var cap_c: Vector3 = origin + Vector3(0.0, height + 0.06, 0.0)
		for i: int in range(n_s):
			var ni: int = (i + 1) % n_s
			var p0: Vector3 = cap_c
			var p1: Vector3 = top[i]
			var p2: Vector3 = top[ni]
			var fn: Vector3 = (p2 - p0).cross(p1 - p0).normalized()
			if fn.y < 0.0:
				var tmp: Vector3 = p1
				p1 = p2
				p2 = tmp
				fn = -fn
			var base: int = pos.size()
			pos.append(p0)
			pos.append(p1)
			pos.append(p2)
			nrm.append(fn)
			nrm.append(fn)
			nrm.append(fn)
			col.append(col_top)
			col.append(col_top)
			col.append(col_top)
			idx.append(base)
			idx.append(base + 1)
			idx.append(base + 2)


func _finalize_colored_array_mesh(pos: Array, nrm: Array, col: Array, idx: Array) -> ArrayMesh:
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = PackedVector3Array(pos)
	arrays[Mesh.ARRAY_NORMAL] = PackedVector3Array(nrm)
	arrays[Mesh.ARRAY_COLOR] = PackedColorArray(col)
	arrays[Mesh.ARRAY_INDEX] = PackedInt32Array(idx)
	var mesh: ArrayMesh = ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


func _species_palette_color(species_id: String, layer: int) -> Color:
	var low: String = species_id.to_lower()
	if layer == LAYER_BOULDER:
		if low.contains("basalt"):
			return Color(0.28, 0.30, 0.34, 1.0)
		if low.contains("moss"):
			return Color(0.42, 0.48, 0.38, 1.0)
		return Color(0.52, 0.50, 0.46, 1.0)
	if low.contains("crimson") or low.contains("maple"):
		return Color(0.72, 0.30, 0.16, 1.0)
	if low.contains("golden") or low.contains("ginkgo") or low.contains("sugar_maple"):
		return Color(0.78, 0.62, 0.20, 1.0)
	if low.contains("cherry") or low.contains("blossom"):
		return Color(0.86, 0.62, 0.68, 1.0)
	if low.contains("snow") or low.contains("rime") or low.contains("larch") or low.contains("fir"):
		return Color(0.22, 0.38, 0.32, 1.0)
	if low.contains("pine") or low.contains("cypress"):
		return Color(0.18, 0.36, 0.24, 1.0)
	if low.contains("birch") or low.contains("beech") or low.contains("oak"):
		return Color(0.24, 0.48, 0.24, 1.0)
	if low.contains("willow") or low.contains("fern") or low.contains("reed"):
		return Color(0.28, 0.54, 0.30, 1.0)
	if low.contains("bluebell") or low.contains("hydrangea"):
		return Color(0.46, 0.56, 0.84, 1.0)
	if low.contains("rose") or low.contains("briar"):
		return Color(0.32, 0.50, 0.28, 1.0)
	return Color(0.30, 0.54, 0.26, 1.0)


# ==============================================================================
# Pure Utility Helpers
# ==============================================================================

func _make_instance_transform(pos: Vector3, yaw_rad: float, sc: float) -> Transform3D:
	return Transform3D(Basis(Vector3.UP, yaw_rad).scaled(Vector3(sc, sc, sc)), pos)


func _count_mesh_triangles(mesh: Mesh) -> int:
	if mesh == null:
		return 0
	var total: int = 0
	var sc: int = mesh.get_surface_count()
	for s: int in range(sc):
		if mesh.surface_get_primitive_type(s) != Mesh.PRIMITIVE_TRIANGLES:
			continue
		var ilen: int = mesh.surface_get_array_index_len(s)
		if ilen >= 3:
			total += ilen / 3
		else:
			total += mesh.surface_get_array_len(s) / 3
	return total


func _sanitize_name(raw: String) -> String:
	var out: String = raw.strip_edges()
	for ch: String in ["/", ":", ".", "@", "\"", " "]:
		out = out.replace(ch, "_")
	return out if not out.is_empty() else "species"


func _as_packed_i64(v: Variant) -> PackedInt64Array:
	if v is PackedInt64Array:
		return v as PackedInt64Array
	if v is Array:
		return PackedInt64Array(v as Array)
	return PackedInt64Array()


func _as_packed_i32(v: Variant) -> PackedInt32Array:
	if v is PackedInt32Array:
		return v as PackedInt32Array
	if v is Array:
		return PackedInt32Array(v as Array)
	return PackedInt32Array()


func _as_packed_f32(v: Variant) -> PackedFloat32Array:
	if v is PackedFloat32Array:
		return v as PackedFloat32Array
	if v is Array:
		return PackedFloat32Array(v as Array)
	return PackedFloat32Array()


func _as_packed_str(v: Variant) -> PackedStringArray:
	if v is PackedStringArray:
		return v as PackedStringArray
	if v is Array:
		return PackedStringArray(v as Array)
	return PackedStringArray()


func _as_packed_vec3(v: Variant) -> PackedVector3Array:
	if v is PackedVector3Array:
		return v as PackedVector3Array
	if v is Array:
		return PackedVector3Array(v as Array)
	return PackedVector3Array()
