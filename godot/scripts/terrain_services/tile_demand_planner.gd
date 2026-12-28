class_name TileDemandPlanner
extends "res://scripts/terrain_services/terrain_service_base.gd"

## Terrain Service 1/8: Pure deterministic tile demand, LOD ring assignment,
## and eviction hysteresis planner (zero Godot scene mutation).
##
## Migrated from seed_terrain_streamer.gd (static, consumed by SeedTerrainStreamer):
## - V5_QUALITY_CONFIGS / QUALITY_*_RADII / V6_NEAR_FIELD_RADIUS_TILES, legacy Ring 0
##   ordering, relief quality resolution, immediate offsets, hero / multi-span / v7
##   feature envelope extraction (plan + city solution + v6 composition packet).

const FALLBACK = preload("res://scripts/terrain_services/terrain_procedural_fallback.gd")

# Keep one 49-tile local habitat window at every quality tier for full GLB
# foliage (0..128 m), paired with a decoupled mid-field canopy-proxy annulus
# (128..352 m) that permanently closes the 128-320 m bald donut before
# Horizon Ring 1 takes over.
const V5_HABITAT_RADIUS_TILES: int = 4
const V5_MIDFIELD_CANOPY_INNER_TILES: int = V5_HABITAT_RADIUS_TILES
const V5_MIDFIELD_CANOPY_INNER_M: float = 128.0
const V5_MIDFIELD_CANOPY_OUTER_M: float = 352.0
const V5_MIDFIELD_CANOPY_RADII: Dictionary = {
	"Low": 6,
	"Medium": 8,
	"High": 11,
	"Ultra": 12,
}

# Reserve the inner two rings for canonical collisions and hero refinement.
# The 96 m mid ring keeps headroom for the 320 m High disk at cliff sites.
const V5_QUALITY_CONFIGS: Dictionary = {
	"Low": {
		"lod0_hero_radius": 2,
		"lod1_radius": 2,
		"lod2_radius": 3,
		"lod3_radius": 5,
		"evict_pad": 2,
		"max_resident_tiles": 120,
	},
	"Medium": {
		"lod0_hero_radius": 2,
		"lod1_radius": 2,
		"lod2_radius": 3,
		"lod3_radius": 7,
		"evict_pad": 2,
		"max_resident_tiles": 190,
	},
	"High": {
		"lod0_hero_radius": 2,
		"lod1_radius": 2,
		"lod2_radius": 3,
		"lod3_radius": 10,
		"evict_pad": 2,
		"max_resident_tiles": 380,
	},
	"Ultra": {
		"lod0_hero_radius": 2,
		"lod1_radius": 2,
		"lod2_radius": 4,
		"lod3_radius": 12,
		"evict_pad": 2,
		"max_resident_tiles": 520,
	},
}

const QUALITY_STREAM_RADII: Dictionary = {
	"Low": 4,
	"Medium": 6,
	"High": 8,
	"Ultra": 10,
}

const QUALITY_PHYSICS_RADII: Dictionary = {
	"Low": 3,
	"Medium": 4,
	"High": 4,
	"Ultra": 5,
}

const QUALITY_MAX_RESIDENT: Dictionary = {
	"Low": 120,
	"Medium": 220,
	"High": 320,
	"Ultra": 460,
}

const V6_NEAR_FIELD_RADIUS_TILES: Dictionary = {
	"Low": 2,
	"Medium": 2,
	"High": 3,
	"Ultra": 4,
}

const QUALITY_PROFILES: Dictionary = {
	"Low": {"lod0_r": 1, "lod1_r": 2, "lod2_r": 2, "evict_pad": 1, "max_resident": 120},
	"Medium": {"lod0_r": 1, "lod1_r": 2, "lod2_r": 3, "evict_pad": 2, "max_resident": 190},
	"High": {"lod0_r": 1, "lod1_r": 2, "lod2_r": 3, "evict_pad": 2, "max_resident": 380},
	"Ultra": {"lod0_r": 2, "lod1_r": 2, "lod2_r": 4, "evict_pad": 2, "max_resident": 520},
}

var _focus_tile: Vector2i = Vector2i.ZERO
var _quality_tier: String = "High"
var _edit_revision: int = 0
var _desired_tiles: Array[Dictionary] = []
var _evict_radius_tiles: int = 5
var _ring_cache: Dictionary = {}


func get_service_id() -> StringName:
	return &"tile_demand_planner"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.demand.focus_tile",
		"terrain.demand.quality_tier",
		"terrain.demand.edit_revision",
		"terrain.demand.desired_tiles",
	])


func get_quality_profile(tier: String) -> Dictionary:
	return (QUALITY_PROFILES.get(tier, QUALITY_PROFILES["High"]) as Dictionary).duplicate(true)


func compute_ring_offsets(radius: int) -> Array[Vector3i]:
	var r: int = maxi(0, radius)
	if not _ring_cache.has(r):
		var offsets: Array[Vector3i] = []
		var r_sq: int = r * r
		for dz: int in range(-r, r + 1):
			for dx: int in range(-r, r + 1):
				var d2: int = dx * dx + dz * dz
				if d2 <= r_sq:
					offsets.append(Vector3i(dx, dz, d2))
		offsets.sort_custom(func(a: Vector3i, b: Vector3i) -> bool:
			if a.z != b.z:
				return a.z < b.z
			if a.x != b.x:
				return a.x < b.x
			return a.y < b.y
		)
		_ring_cache[r] = offsets
	return _ring_cache[r]


func plan_demand(focus_pos: Vector3, quality_tier: String, edit_revision: int) -> Dictionary:
	var tier: String = quality_tier if QUALITY_PROFILES.has(quality_tier) else "High"
	var profile: Dictionary = QUALITY_PROFILES[tier] as Dictionary
	var focus_tile: Vector2i = _context.world_to_tile(focus_pos) if _context != null else Vector2i(floori(focus_pos.x / 32.0), floori(focus_pos.z / 32.0))
	var lod0_r: int = int(profile["lod0_r"])
	var lod1_r: int = int(profile["lod1_r"])
	var outer_r: int = int(profile["lod2_r"])
	var evict_pad: int = int(profile["evict_pad"])

	_focus_tile = focus_tile
	_quality_tier = tier
	_edit_revision = edit_revision
	_evict_radius_tiles = outer_r + evict_pad
	_desired_tiles.clear()

	var lod0_sq: int = lod0_r * lod0_r
	var lod1_sq: int = lod1_r * lod1_r
	var offsets: Array[Vector3i] = compute_ring_offsets(outer_r)
	for off: Vector3i in offsets:
		var tx: int = focus_tile.x + off.x
		var tz: int = focus_tile.y + off.y
		var d2: int = off.z
		var lod: int = 0 if d2 <= lod0_sq else (1 if d2 <= lod1_sq else 2)
		var needs_collision: bool = d2 <= lod1_sq
		_desired_tiles.append({
			"key": "%d,%d" % [tx, tz],
			"tx": tx,
			"tz": tz,
			"lod": lod,
			"dist_sq": d2,
			"needs_collision": needs_collision,
			"edit_revision": edit_revision,
		})

	var midfield_band: Vector2 = get_midfield_canopy_band_m(_quality_tier)
	var midfield_coords: Array[Vector3i] = plan_midfield_canopy_tiles(_focus_tile, _quality_tier)
	var midfield_tiles: Array[Dictionary] = []
	for mc: Vector3i in midfield_coords:
		midfield_tiles.append({
			"key": "%d,%d" % [mc.x, mc.y],
			"tx": mc.x,
			"tz": mc.y,
			"dist_sq": mc.z,
			"dist_m": sqrt(float(mc.z)) * FALLBACK.CHUNK_SIZE_M,
		})

	return {
		"focus_tile": _focus_tile,
		"quality_tier": _quality_tier,
		"edit_revision": _edit_revision,
		"evict_radius_tiles": _evict_radius_tiles,
		"max_resident_tiles": int(profile["max_resident"]),
		"desired_tiles": _desired_tiles.duplicate(true),
		"midfield_canopy_band_m": [midfield_band.x, midfield_band.y],
		"midfield_canopy_tiles": midfield_tiles,
	}


func get_focus_tile() -> Vector2i:
	return _focus_tile


func get_desired_tiles() -> Array[Dictionary]:
	return _desired_tiles.duplicate(true)


func get_evict_radius_tiles() -> int:
	return _evict_radius_tiles


func _on_configure(context: TerrainServiceContext) -> Error:
	_focus_tile = Vector2i.ZERO
	_quality_tier = context.quality_tier if QUALITY_PROFILES.has(context.quality_tier) else "High"
	_edit_revision = 0
	_desired_tiles.clear()
	_evict_radius_tiles = int((QUALITY_PROFILES[_quality_tier] as Dictionary)["lod2_r"]) + int((QUALITY_PROFILES[_quality_tier] as Dictionary)["evict_pad"])
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"focus_tile": [_focus_tile.x, _focus_tile.y],
		"quality_tier": _quality_tier,
		"edit_revision": _edit_revision,
		"evict_radius_tiles": _evict_radius_tiles,
		"desired_tiles": _desired_tiles.duplicate(true),
	}


func _on_restore_state(data: Dictionary) -> Error:
	var ft: Array = data.get("focus_tile", [0, 0]) as Array
	if ft.size() != 2:
		return ERR_INVALID_DATA
	_focus_tile = Vector2i(int(ft[0]), int(ft[1]))
	_quality_tier = str(data.get("quality_tier", "High"))
	_edit_revision = int(data.get("edit_revision", 0))
	_evict_radius_tiles = maxi(1, int(data.get("evict_radius_tiles", 5)))
	_desired_tiles.clear()
	for entry_v: Variant in (data.get("desired_tiles", []) as Array):
		if entry_v is Dictionary:
			_desired_tiles.append((entry_v as Dictionary).duplicate(true))
	return OK


func _on_shutdown() -> void:
	_desired_tiles.clear()
	_ring_cache.clear()


# ------------------------------------------------------------------------------
# SeedTerrainStreamer demand slice (static, state-free)
# ------------------------------------------------------------------------------

## Normalizes a quality tier name onto the four supported legacy/relief tiers.
static func normalize_quality(tier: String) -> String:
	var clean: String = tier.strip_edges()
	if QUALITY_STREAM_RADII.has(clean):
		return clean
	return "High"


## Contiguous legacy Ring 0 disk around `center`, ordered nearest-first (x, z, d2).
static func legacy_ring_coords(center: Vector2i, stream_r: int) -> Array[Vector3i]:
	var stream_r_sq: int = stream_r * stream_r
	var coords: Array[Vector3i] = []
	for dz: int in range(-stream_r, stream_r + 1):
		for dx: int in range(-stream_r, stream_r + 1):
			var d2: int = dx * dx + dz * dz
			if d2 <= stream_r_sq:
				coords.append(Vector3i(center.x + dx, center.y + dz, d2))
	coords.sort_custom(func(a: Vector3i, b: Vector3i) -> bool: return a.z < b.z)
	return coords


## Relief (v5) quality ring configuration with per-caller overrides applied.
static func resolve_relief_quality_config(tier: String, overrides: Dictionary) -> Dictionary:
	var norm_tier: String = normalize_quality(tier)
	var base: Dictionary = (V5_QUALITY_CONFIGS.get(norm_tier, V5_QUALITY_CONFIGS["High"]) as Dictionary).duplicate()
	for k: String in overrides:
		if base.has(k):
			base[k] = overrides[k]
	base["lod3_radius"] = clampi(int(base["lod3_radius"]), 1, 12)
	base["habitat_radius"] = clampi(int(overrides.get("habitat_radius", V5_HABITAT_RADIUS_TILES)), 0, int(base["lod3_radius"]))
	var default_midfield_outer: int = maxi(
		int(V5_MIDFIELD_CANOPY_RADII.get(norm_tier, V5_MIDFIELD_CANOPY_RADII["High"])),
		int(base["lod3_radius"])
	)
	var midfield_inner: int = int(base["habitat_radius"])
	var midfield_outer: int = clampi(
		int(overrides.get("midfield_canopy_outer_radius", default_midfield_outer)),
		midfield_inner,
		12
	)
	base["midfield_canopy_inner_radius"] = midfield_inner
	base["midfield_canopy_outer_radius"] = midfield_outer
	base["midfield_canopy_inner_m"] = float(midfield_inner) * FALLBACK.CHUNK_SIZE_M
	base["midfield_canopy_outer_m"] = float(midfield_outer) * FALLBACK.CHUNK_SIZE_M
	return base


## Returns the `[inner_m, outer_m]` world-space distance band for the decoupled
## mid-field canopy-proxy annulus (`128..352 m` on High, closing the bald donut).
static func get_midfield_canopy_band_m(tier: String = "High", overrides: Dictionary = {}) -> Vector2:
	var cfg: Dictionary = resolve_relief_quality_config(tier, overrides)
	return Vector2(float(cfg["midfield_canopy_inner_m"]), float(cfg["midfield_canopy_outer_m"]))


## Deterministic annulus of tile coordinates `(tx, tz, d2)` covering the decoupled
## mid-field canopy-proxy band (`inner_r < dist <= outer_r`), sorted nearest-first.
static func plan_midfield_canopy_tiles(
	focus_tile: Vector2i,
	quality_tier: String = "High",
	overrides: Dictionary = {}
) -> Array[Vector3i]:
	var cfg: Dictionary = resolve_relief_quality_config(quality_tier, overrides)
	var inner_r: int = int(cfg["midfield_canopy_inner_radius"])
	var outer_r: int = int(cfg["midfield_canopy_outer_radius"])
	if outer_r <= inner_r:
		return []
	var inner_sq: int = inner_r * inner_r
	var outer_sq: int = outer_r * outer_r
	var tiles: Array[Vector3i] = []
	for dz: int in range(-outer_r, outer_r + 1):
		for dx: int in range(-outer_r, outer_r + 1):
			var d2: int = dx * dx + dz * dz
			if d2 > inner_sq and d2 <= outer_sq:
				tiles.append(Vector3i(focus_tile.x + dx, focus_tile.y + dz, d2))
	tiles.sort_custom(func(a: Vector3i, b: Vector3i) -> bool:
		if a.z != b.z:
			return a.z < b.z
		if a.x != b.x:
			return a.x < b.x
		return a.y < b.y
	)
	return tiles


## Full square immediate ring (x, z, d2) sorted by distance; used for synchronous support.
static func build_immediate_offsets(radius: int) -> Array[Vector3i]:
	var offsets: Array[Vector3i] = []
	for dz: int in range(-radius, radius + 1):
		for dx: int in range(-radius, radius + 1):
			offsets.append(Vector3i(dx, dz, dx * dx + dz * dz))
	offsets.sort_custom(func(a: Vector3i, b: Vector3i) -> bool: return a.z < b.z)
	return offsets


static func tile_overlaps_any(aabbs: Array[Array], tx: int, tz: int) -> bool:
	for aabb: Array in aabbs:
		if tile_overlaps_aabb(tx, tz, aabb):
			return true
	return false


static func tile_overlaps_aabb(tx: int, tz: int, aabb: Array) -> bool:
	var x0: float = float(tx) * FALLBACK.CHUNK_SIZE_M
	var z0: float = float(tz) * FALLBACK.CHUNK_SIZE_M
	var x1: float = x0 + FALLBACK.CHUNK_SIZE_M
	var z1: float = z0 + FALLBACK.CHUNK_SIZE_M
	return x1 >= float(aabb[0]) and x0 <= float(aabb[2]) and z1 >= float(aabb[1]) and z0 <= float(aabb[3])


static func polygon_or_polyline_to_aabb_xz(raw_pts: Variant, pad_m: float = 0.0) -> Array:
	if not (raw_pts is Array):
		return []
	var pts: Array = raw_pts as Array
	if pts.is_empty():
		return []
	var min_x: float = INF
	var min_z: float = INF
	var max_x: float = -INF
	var max_z: float = -INF
	var found: bool = false
	for p_v: Variant in pts:
		var px: float = 0.0
		var pz: float = 0.0
		if p_v is Array and (p_v as Array).size() >= 2:
			var pa: Array = p_v as Array
			px = float(pa[0])
			pz = float(pa[2]) if pa.size() >= 3 else float(pa[1])
		elif p_v is Vector3:
			px = (p_v as Vector3).x
			pz = (p_v as Vector3).z
		elif p_v is Vector2:
			px = (p_v as Vector2).x
			pz = (p_v as Vector2).y
		else:
			continue
		if is_nan(px) or is_inf(px) or is_nan(pz) or is_inf(pz):
			continue
		min_x = minf(min_x, px)
		max_x = maxf(max_x, px)
		min_z = minf(min_z, pz)
		max_z = maxf(max_z, pz)
		found = true
	if not found:
		return []
	return [min_x - pad_m, min_z - pad_m, max_x + pad_m, max_z + pad_m]


static func append_polyline_segment_aabbs(raw_pts: Variant, pad_m: float, out_list: Array[Array]) -> void:
	if not (raw_pts is Array):
		return
	var pts: Array = raw_pts as Array
	if pts.is_empty():
		return
	var parsed: Array[Vector2] = []
	for p_v: Variant in pts:
		var px: float = 0.0
		var pz: float = 0.0
		if p_v is Array and (p_v as Array).size() >= 2:
			var pa: Array = p_v as Array
			px = float(pa[0])
			pz = float(pa[2]) if pa.size() >= 3 else float(pa[1])
		elif p_v is Vector3:
			px = (p_v as Vector3).x
			pz = (p_v as Vector3).z
		elif p_v is Vector2:
			px = (p_v as Vector2).x
			pz = (p_v as Vector2).y
		else:
			continue
		if is_nan(px) or is_inf(px) or is_nan(pz) or is_inf(pz):
			continue
		parsed.append(Vector2(px, pz))
	if parsed.size() == 1:
		var p0: Vector2 = parsed[0]
		out_list.append([p0.x - pad_m, p0.y - pad_m, p0.x + pad_m, p0.y + pad_m])
		return
	for i: int in range(parsed.size() - 1):
		var a: Vector2 = parsed[i]
		var b: Vector2 = parsed[i + 1]
		out_list.append([
			minf(a.x, b.x) - pad_m,
			minf(a.y, b.y) - pad_m,
			maxf(a.x, b.x) + pad_m,
			maxf(a.y, b.y) + pad_m,
		])


## Extracts the LOD 0 (0.5 m) hero / multi-span envelopes and the v7 refinement feature
## AABBs (C_edge, C_contact, C_road, C_shore) from the relief site plan and the solved
## Rust city (arches & sea caves). Pure function of its inputs.
static func extract_relief_envelopes(plan_dict: Dictionary, city_solution: Variant) -> Dictionary:
	var hero: Array[Array] = []
	var multispan: Array[Array] = []
	var edge: Array[Array] = []
	var seating: Array[Array] = []
	var road: Array[Array] = []
	var shore: Array[Array] = []
	var pilot_bounds: Array[float] = [-460.0, -610.0, -140.0, -310.0]

	var b_v: Variant = plan_dict.get("boundsXZ", null)
	if b_v is Array and (b_v as Array).size() >= 4:
		var ba: Array = b_v as Array
		pilot_bounds = [float(ba[0]), float(ba[1]), float(ba[2]), float(ba[3])]

	# Focal South Bluff cliff & sea-gate arch corridor for LOD 0 (0.5 m) hero detail
	hero.append([-350.0, -440.0, -290.0, -360.0])
	edge.append([-350.0, -440.0, -290.0, -360.0])

	# Include solved arches & sea caves from Rust city solution
	if city_solution is Dictionary and bool((city_solution as Dictionary).get("ok", false)):
		var city: Dictionary = city_solution as Dictionary
		for list_key: String in ["arches", "sea_caves"]:
			var arr_v: Variant = city.get(list_key, [])
			if arr_v is Array:
				for feat_v: Variant in (arr_v as Array):
					if feat_v is Dictionary:
						var fb_v: Variant = (feat_v as Dictionary).get("bounds_xz", null)
						if fb_v is Array and (fb_v as Array).size() >= 4:
							var fb: Array = fb_v as Array
							var box: Array = [
								float(fb[0]) - 2.0,
								float(fb[1]) - 2.0,
								float(fb[2]) + 2.0,
								float(fb[3]) + 2.0,
							]
							hero.append(box)
							edge.append(box)
							multispan.append([
								float(fb[0]) - 0.5,
								float(fb[1]) - 0.5,
								float(fb[2]) + 0.5,
								float(fb[3]) + 0.5,
							])

	# Include explicit cliffEdge polylines (for C_edge priority ONLY, not base LOD 0 inflation)
	# and passageways (for base LOD 0 multi-span support).
	var edges_v: Variant = plan_dict.get("cliffEdges", [])
	if edges_v is Array:
		for ce_v: Variant in (edges_v as Array):
			if not (ce_v is Dictionary):
				continue
			var ce: Dictionary = ce_v as Dictionary
			append_polyline_segment_aabbs(ce.get("polylineXZ", null), 4.0, edge)
			var pass_v: Variant = ce.get("passageways", [])
			if pass_v is Array:
				for p_v: Variant in (pass_v as Array):
					if not (p_v is Dictionary):
						continue
					var pd: Dictionary = p_v as Dictionary
					var c_v: Variant = pd.get("centerXYZ", null)
					if c_v is Array and (c_v as Array).size() >= 3:
						var cx: float = float((c_v as Array)[0])
						var cz: float = float((c_v as Array)[2])
						var rad: float = maxf(float(pd.get("widthM", 8.0)), float(pd.get("lengthM", 16.0))) * 0.5 + 2.0
						var pbox: Array = [cx - rad, cz - rad, cx + rad, cz + rad]
						hero.append(pbox)
						edge.append(pbox)
						multispan.append(pbox)

	# Key building seating parcels (C_contact)
	var parcels_v: Variant = plan_dict.get("parcels", [])
	if parcels_v is Array:
		for pv: Variant in (parcels_v as Array):
			if pv is Dictionary:
				var pbox: Array = polygon_or_polyline_to_aabb_xz((pv as Dictionary).get("polygonXZ", null), 2.0)
				if pbox.size() == 4:
					seating.append(pbox)

	# Road graph nodes (C_road)
	var rg_v: Variant = plan_dict.get("roadGraph", null)
	if rg_v is Dictionary:
		var nodes_v: Variant = (rg_v as Dictionary).get("nodes", [])
		if nodes_v is Array:
			for nv: Variant in (nodes_v as Array):
				if nv is Dictionary:
					var nd: Dictionary = nv as Dictionary
					var pos_v: Variant = nd.get("posXYZ", nd.get("posXZ", null))
					if pos_v is Array and (pos_v as Array).size() >= 2:
						var pa: Array = pos_v as Array
						var rx: float = float(pa[0])
						var rz: float = float(pa[2]) if pa.size() >= 3 else float(pa[1])
						road.append([rx - 6.0, rz - 6.0, rx + 6.0, rz + 6.0])

	# Watershed outlets / channels (C_shore)
	var ws_v: Variant = plan_dict.get("watershedOutlets", [])
	if ws_v is Array:
		for wv: Variant in (ws_v as Array):
			if wv is Dictionary:
				var wd: Dictionary = wv as Dictionary
				append_polyline_segment_aabbs(wd.get("centerlineXYZ", null), maxf(4.0, float(wd.get("channelWidthM", 6.0)) * 0.5), shore)
	return {
		"pilot_bounds": pilot_bounds,
		"hero": hero,
		"multispan": multispan,
		"edge": edge,
		"seating": seating,
		"road": road,
		"shore": shore,
	}


## Near-field refinement envelopes from a solved v6 composition packet (rock formations,
## urban blocks, streets, waterfront, arcades); callers append them to the relief sets.
static func extract_near_field_envelopes(comp_pkt: Dictionary) -> Dictionary:
	var hero: Array[Array] = []
	var edge: Array[Array] = []
	var seating: Array[Array] = []
	var road: Array[Array] = []
	var shore: Array[Array] = []
	var rf_v: Variant = comp_pkt.get("rock_formations", null)
	if rf_v is Dictionary:
		var forms_v: Variant = (rf_v as Dictionary).get("formations", [])
		if forms_v is Array:
			for f_raw: Variant in (forms_v as Array):
				if f_raw is Dictionary:
					var b_v: Variant = (f_raw as Dictionary).get("bounds_xz", null)
					if b_v is Array and (b_v as Array).size() >= 4:
						var ba: Array = b_v as Array
						var rbox: Array = [float(ba[0]), float(ba[1]), float(ba[2]), float(ba[3])]
						hero.append(rbox)
						edge.append(rbox)

	# Solved urban blocks -> key seating areas (C_contact)
	var blks_v: Variant = comp_pkt.get("blocks", [])
	if blks_v is Array:
		for blk_raw: Variant in (blks_v as Array):
			if blk_raw is Dictionary:
				var bbox: Array = polygon_or_polyline_to_aabb_xz((blk_raw as Dictionary).get("polygon_xz", null), 2.0)
				if bbox.size() == 4:
					seating.append(bbox)

	# Solved streets -> C_road (tight per-segment AABBs)
	var st_v: Variant = comp_pkt.get("streets", null)
	if st_v is Dictionary:
		var se_v: Variant = (st_v as Dictionary).get("edges", [])
		if se_v is Array:
			for e_raw: Variant in (se_v as Array):
				if e_raw is Dictionary:
					var ed: Dictionary = e_raw as Dictionary
					append_polyline_segment_aabbs(ed.get("polyline_xz", ed.get("points_xz", null)), 4.0, road)

	# Solved waterfront quays & bridges -> C_shore
	var wf_v: Variant = comp_pkt.get("waterfront", null)
	if wf_v is Dictionary:
		var wfd: Dictionary = wf_v as Dictionary
		for wk: String in ["quays", "stone_piers", "bridges", "boat_launch_steps"]:
			var warr_v: Variant = wfd.get(wk, [])
			if warr_v is Array:
				for wi_raw: Variant in (warr_v as Array):
					if wi_raw is Dictionary:
						var wid: Dictionary = wi_raw as Dictionary
						var wbox: Array = polygon_or_polyline_to_aabb_xz(wid.get("polygon_xz", wid.get("polyline_xz", null)), 4.0)
						if wbox.size() == 4:
							shore.append(wbox)
						else:
							var b_v2: Variant = wid.get("bounds_xz", null)
							if b_v2 is Array and (b_v2 as Array).size() >= 4:
								var ba2: Array = b_v2 as Array
								shore.append([float(ba2[0]) - 4.0, float(ba2[1]) - 4.0, float(ba2[2]) + 4.0, float(ba2[3]) + 4.0])

	# Solved arcades -> C_edge priority ONLY (never inflate base LOD 0 tile count!)
	var arc_v: Variant = comp_pkt.get("arcades", [])
	if arc_v is Array:
		for ar_raw: Variant in (arc_v as Array):
			if ar_raw is Dictionary:
				var ard: Dictionary = ar_raw as Dictionary
				append_polyline_segment_aabbs(ard.get("polyline_xz", null), 4.0, edge)
	return {"hero": hero, "edge": edge, "seating": seating, "road": road, "shore": shore}
