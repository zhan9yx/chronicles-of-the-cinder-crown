class_name SeedTerracePlan
extends RefCounted

## Pure, deterministic terrace-band, multi-level landmark precinct compound,
## road-verge, and density-infill planner (WP-A6 single-spine owner).
##
## Driven 100% by `SeedWorldgenConfig.get_section("terraces")` + neutral semantic
## cultural archetypes (zero hardcoded city display names or magic ceilings).
##
## Hosts:
##   - `V5CapitalMasterplanHydrator` (all 5 independent capital masterplans)
##   - `WorldStreamingService` / `SeedMountainCity` (live deferred capital terraces)
##   - `SeedRegionalStream` (terraced regional settlements)

const WorldgenConfigScript = preload("res://scripts/seed_worldgen_config.gd")
const LayoutTemplateLibrary = preload("res://scripts/seed_layout_template_library.gd")
const URBAN_BLOCK_TEMPLATES_PATH: String = "res://data/worldgen/urban_block_templates.v1.json"

static var _block_templates_loaded: bool = false
static var _block_templates_cache: Dictionary = {}

const ARCHETYPE_MARITIME: StringName = &"maritime_harbor"
const ARCHETYPE_SUNSTONE: StringName = &"sunstone_arcade"
const ARCHETYPE_SYLVAN: StringName = &"sylvan_cloister"
const ARCHETYPE_VOLCANIC: StringName = &"volcanic_forge"
const ARCHETYPE_ALPINE: StringName = &"alpine_bastion"

# Asset tokens that must never be picked as dry-terrace buildings, walls, or courtyard props.
const EXCLUDED_DRY_TERRACE_TOKENS: Array[String] = [
	"galleon",
	"longship",
	"vessel",
	"boat",
	"ship_",
	"patrolcraft",
	"biplane",
	"airship",
	"stair_spine",
	"bridge_span",
	"aqueduct_span",
	"colossal",
	"sea_gate",
	"ship_lock",
	"causeway",
	"skybridge",
]

# Semantic token vocabularies per architectural role (ordered by preference).
const ROLE_TOKEN_RULES: Dictionary = {
	"enclosure_wall": [
		"retaining", "arcade", "colonnade", "seawall", "wall", "parapet",
		"balustrade", "stockade", "bastion", "hedgebox", "planter", "connector",
	],
	"flanking_wing": [
		"pavilion", "watchtower", "watchhouse", "belltower", "guardhouse", "barbican",
		"conservatory", "atelier", "shophouse", "workshop", "manor", "guild",
		"hall", "lodge", "tavern", "rowhouse", "cabin", "cottage", "house", "stable",
	],
	"threshold_beacon": [
		"brazier", "fire_bowl", "beacon", "lamppost", "streetlamp", "lamp",
		"notice_pillar", "plinth", "bollard", "gate",
	],
	"courtyard_focal": [
		"fountain", "statue", "obelisk", "sundial", "well", "basin",
		"gazebo", "planter", "bloom", "pine", "cypress", "birch", "spruce", "tree",
	],
	"secondary_civic": [
		"atelier", "workshop", "pavilion", "manor", "shophouse", "rowhouse",
		"watchtower", "lodge", "guardhouse", "cabin", "cottage", "tavern",
		"stable", "granary", "storehouse", "armory", "house", "market",
	],
	"walled_garden": [
		"planter", "hedgebox", "bloom", "treepit", "collar", "gazebo",
		"shrub", "juniper", "boulder", "moss", "cypress", "pine", "birch", "tree",
	],
	"verge_furniture": [
		"bench", "bollard", "signpost", "notice", "streetlamp", "lamppost",
		"planter", "stall", "awning", "table", "crate", "cask", "barrel", "collar",
	],
}

# Cultural preference tokens per neutral archetype (keeps every capital visually distinct).
const CULTURE_AFFINITY_TOKENS: Dictionary = {
	&"maritime_harbor": [
		"harbor", "maritime", "quay", "seaview", "seawall", "wharf", "teak",
		"granite", "customs", "navigator", "coastal", "mc_", "u_sec_", "c9_exh_",
	],
	&"sunstone_arcade": [
		"travertine", "sandstone", "compass", "sundial", "grain", "arcade",
		"colonnade", "chancery", "griffin", "parasol", "cypress", "dc_", "c9_cap_dc",
	],
	&"sylvan_cloister": [
		"birch", "limestone", "botanical", "herb", "gazebo", "conservatory",
		"bloom", "willow", "flower", "garden", "patio", "wb_", "c9_cap_wb",
	],
	&"volcanic_forge": [
		"basalt", "forge", "foundry", "anvil", "smithy", "iron", "ore",
		"brazier", "furnace", "granite", "dwarven", "iv_", "c9_cap_iv", "c4_ca_",
	],
	&"alpine_bastion": [
		"alpine", "snow", "frost", "rime", "hoarfrost", "spruce", "fir",
		"larch", "bastion", "barbican", "watch", "brazier", "timber", "fg_", "c9_cap_fg", "c3_it_",
	],
}

# Roles that are linear/road-spanning structures rather than standalone precinct landmarks.
const NON_COMPOUND_LANDMARK_ROLES: Array[String] = [
	"monument_gate",
	"bridge_span",
	"aqueduct_span",
	"seawall_bastion",
	"retaining_arcade",
	"grand_stair_module",
	"streetwall_connector",
]


static func _terrace_cfg() -> Dictionary:
	return WorldgenConfigScript.get_section("terraces")


static func _precinct_cfg() -> Dictionary:
	var tcfg: Dictionary = _terrace_cfg()
	var pc: Variant = tcfg.get("precinct_compounds", {})
	return pc as Dictionary if (pc is Dictionary) else {}


static func _verge_cfg() -> Dictionary:
	var tcfg: Dictionary = _terrace_cfg()
	var rv: Variant = tcfg.get("road_verge", {})
	return rv as Dictionary if (rv is Dictionary) else {}


## Loads and caches the unified Architectural Block-Template SSOT (`urban_block_templates.v1.json`).
static func load_block_templates() -> Dictionary:
	if _block_templates_loaded:
		return _block_templates_cache
	_block_templates_loaded = true
	_block_templates_cache = {}
	if not FileAccess.file_exists(URBAN_BLOCK_TEMPLATES_PATH):
		return _block_templates_cache
	var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(URBAN_BLOCK_TEMPLATES_PATH))
	if raw is Dictionary:
		_block_templates_cache = raw as Dictionary
	return _block_templates_cache


static func clear_static_cache() -> void:
	_block_templates_loaded = false
	_block_templates_cache = {}


static func get_block_template(template_id: String) -> Dictionary:
	var doc: Dictionary = load_block_templates()
	var tmpls: Variant = doc.get("templates", {})
	if tmpls is Dictionary and (tmpls as Dictionary).has(template_id):
		var t: Variant = (tmpls as Dictionary)[template_id]
		if t is Dictionary:
			return t as Dictionary
	return {}


static func list_block_template_ids() -> PackedStringArray:
	var out := PackedStringArray()
	var doc: Dictionary = load_block_templates()
	var tmpls: Variant = doc.get("templates", {})
	if tmpls is Dictionary:
		var keys: Array = (tmpls as Dictionary).keys()
		keys.sort()
		for k: Variant in keys:
			out.append(str(k))
	return out


static func get_culture_block_palette(culture_archetype: StringName) -> Dictionary:
	var doc: Dictionary = load_block_templates()
	var pals: Variant = doc.get("culturalPalettes", {})
	var key: String = String(culture_archetype)
	if pals is Dictionary and (pals as Dictionary).has(key):
		var p: Variant = (pals as Dictionary)[key]
		if p is Dictionary:
			return p as Dictionary
	return {}


static func _deterministic_hash(a: int, b: int, c: int = 0) -> int:
	var h: int = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791)
	h = ((h >> 16) ^ h) * 0x45d9f3b
	h = ((h >> 16) ^ h) * 0x45d9f3b
	h = (h >> 16) ^ h
	return abs(h)


static func _hash_float01(seed_val: int, idx: int, salt: int = 0) -> float:
	var h: int = _deterministic_hash(seed_val, idx, salt)
	return float(h % 100003) / 100003.0


static func _rect_to_polygon(x0: float, z0: float, x1: float, z1: float) -> PackedVector2Array:
	return PackedVector2Array([
		Vector2(x0, z0),
		Vector2(x1, z0),
		Vector2(x1, z1),
		Vector2(x0, z1),
	])


static func _polygon_bounds(poly: PackedVector2Array) -> Array[float]:
	if poly.is_empty():
		return [0.0, 0.0, 0.0, 0.0]
	var min_x: float = INF
	var min_z: float = INF
	var max_x: float = -INF
	var max_z: float = -INF
	for p: Vector2 in poly:
		min_x = minf(min_x, p.x)
		min_z = minf(min_z, p.y)
		max_x = maxf(max_x, p.x)
		max_z = maxf(max_z, p.y)
	return [min_x, min_z, max_x, max_z]


static func _polygon_area(poly: PackedVector2Array) -> float:
	var n: int = poly.size()
	if n < 3:
		return 0.0
	var s: float = 0.0
	for i: int in range(n):
		var p0: Vector2 = poly[i]
		var p1: Vector2 = poly[(i + 1) % n]
		s += p0.x * p1.y - p1.x * p0.y
	return absf(s) * 0.5


static func _point_in_polygon(pt: Vector2, poly: PackedVector2Array) -> bool:
	var n: int = poly.size()
	if n < 3:
		return false
	var inside: bool = false
	var j: int = n - 1
	for i: int in range(n):
		var pi: Vector2 = poly[i]
		var pj: Vector2 = poly[j]
		if ((pi.y > pt.y) != (pj.y > pt.y)):
			var x_int: float = (pj.x - pi.x) * (pt.y - pi.y) / ((pj.y - pi.y) + 1e-12) + pi.x
			if pt.x < x_int:
				inside = not inside
		j = i
	return inside


static func _point_dist_to_segment_sq(pt: Vector2, a: Vector2, b: Vector2) -> float:
	var ab: Vector2 = b - a
	var len_sq: float = ab.length_squared()
	if len_sq < 1e-8:
		return pt.distance_squared_to(a)
	var t: float = clampf((pt - a).dot(ab) / len_sq, 0.0, 1.0)
	return pt.distance_squared_to(a + ab * t)


static func _point_to_polygon_edge_dist(pt: Vector2, poly: PackedVector2Array) -> float:
	var n: int = poly.size()
	if n < 2:
		return 0.0
	var best_sq: float = INF
	for i: int in range(n):
		var dsq: float = _point_dist_to_segment_sq(pt, poly[i], poly[(i + 1) % n])
		if dsq < best_sq:
			best_sq = dsq
	return sqrt(best_sq)


static func _to_poly2(raw: Variant, bounds_xz: Array = []) -> PackedVector2Array:
	if raw is PackedVector2Array and not (raw as PackedVector2Array).is_empty():
		return raw as PackedVector2Array
	if raw is Array and not (raw as Array).is_empty():
		var out := PackedVector2Array()
		for item: Variant in (raw as Array):
			if item is Vector2:
				out.append(item as Vector2)
			elif item is Array and (item as Array).size() >= 2:
				var a: Array = item as Array
				out.append(Vector2(float(a[0]), float(a[1])))
			elif item is Dictionary:
				var d: Dictionary = item as Dictionary
				out.append(Vector2(float(d.get("x", 0.0)), float(d.get("z", d.get("y", 0.0)))))
		if out.size() >= 3:
			return out
	if bounds_xz.size() >= 4:
		return _rect_to_polygon(
			float(bounds_xz[0]), float(bounds_xz[1]),
			float(bounds_xz[2]), float(bounds_xz[3])
		)
	return PackedVector2Array()


## Infers a neutral semantic cultural archetype from masterplan district/biome/asset cues
## without hardcoding provisional city display names.
static func infer_culture_archetype(plan: Dictionary) -> StringName:
	if plan.is_empty():
		return ARCHETYPE_MARITIME
	var explicit: String = str(plan.get("culture_archetype", "")).strip_edges().to_lower()
	match explicit:
		"maritime_harbor", "maritime", "coastal":
			return ARCHETYPE_MARITIME
		"sunstone_arcade", "sunstone", "mediterranean", "alluvial":
			return ARCHETYPE_SUNSTONE
		"sylvan_cloister", "sylvan", "botanical", "silverwoods":
			return ARCHETYPE_SYLVAN
		"volcanic_forge", "volcanic", "foundry", "forge", "canyon":
			return ARCHETYPE_VOLCANIC
		"alpine_bastion", "alpine", "frost", "mountain":
			return ARCHETYPE_ALPINE

	var blob_parts: PackedStringArray = PackedStringArray()
	for d_raw: Variant in (plan.get("districts", []) as Array):
		if d_raw is Dictionary:
			var d: Dictionary = d_raw as Dictionary
			blob_parts.append(str(d.get("id", "")))
			blob_parts.append(str(d.get("archetype", "")))
			blob_parts.append(str(d.get("architecturalNotes", "")))
	var b_arr: Array = plan.get("buildings", []) as Array
	for bi: int in range(mini(24, b_arr.size())):
		if b_arr[bi] is Dictionary:
			blob_parts.append(str((b_arr[bi] as Dictionary).get("assetId", "")))
	var text: String = " ".join(blob_parts).to_lower()

	var scores: Dictionary = {
		ARCHETYPE_MARITIME: 0,
		ARCHETYPE_SUNSTONE: 0,
		ARCHETYPE_SYLVAN: 0,
		ARCHETYPE_VOLCANIC: 0,
		ARCHETYPE_ALPINE: 0,
	}
	var score_map: Dictionary = {
		ARCHETYPE_MARITIME: ["harbor", "quay", "seawall", "wharf", "maritime", "coastal", "sea_gate", "hydro_mill"],
		ARCHETYPE_SUNSTONE: ["travertine", "sandstone", "grain", "sunmeadow", "sanctuary", "chancery", "auction", "diplomatic"],
		ARCHETYPE_SYLVAN: ["botanical", "herbarium", "conservatory", "birch", "glade", "lyric", "canopy", "garden"],
		ARCHETYPE_VOLCANIC: ["forge", "foundry", "blast", "assay", "railworks", "basalt", "canyon", "smelt", "armory", "mint"],
		ARCHETYPE_ALPINE: ["frost", "alpine", "snow", "pass_bastion", "garrison", "beacon_ridge", "muster", "hunters_ward"],
	}
	for arch_k: StringName in score_map.keys():
		var kws: Array = score_map[arch_k] as Array
		var s: int = 0
		for kw: String in kws:
			if text.contains(kw):
				s += 1
		scores[arch_k] = s

	var best_arch: StringName = ARCHETYPE_MARITIME
	var best_score: int = -1
	for arch_k: StringName in [ARCHETYPE_MARITIME, ARCHETYPE_SUNSTONE, ARCHETYPE_SYLVAN, ARCHETYPE_VOLCANIC, ARCHETYPE_ALPINE]:
		var sc: int = int(scores[arch_k])
		if sc > best_score:
			best_score = sc
			best_arch = arch_k
	return best_arch


static func _classify_tier(district_id: String, archetype: String, elev_rank: float) -> String:
	var low: String = (district_id + " " + archetype).to_lower()
	if (
		low.contains("citadel")
		or low.contains("acropolis")
		or low.contains("sanctuary")
		or low.contains("silvermirror")
		or low.contains("beacon_ridge")
		or low.contains("clocktower")
		or elev_rank >= 0.80
	):
		return "citadel"
	if (
		low.contains("artisan")
		or low.contains("guild")
		or low.contains("rampart")
		or low.contains("conservatory")
		or low.contains("lyric")
		or low.contains("diplomatic")
		or low.contains("knights")
		or low.contains("mint")
		or low.contains("alehall")
		or low.contains("garrison")
		or low.contains("hunters")
		or elev_rank >= 0.32
	):
		return "artisan"
	if elev_rank >= 0.10 or low.contains("market") or low.contains("promenade") or low.contains("street") or low.contains("plaza"):
		return "mid"
	return "lower"


static func bands_from_settlement(terrace_json: String) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if terrace_json.strip_edges().is_empty():
		return out
	var parsed: Variant = JSON.parse_string(terrace_json)
	if not (parsed is Dictionary):
		return out
	var root: Dictionary = parsed as Dictionary
	var terracing: Variant = root.get("terracing", root)
	if terracing is Dictionary:
		var bands_v: Variant = (terracing as Dictionary).get("bands", (terracing as Dictionary).get("pads", []))
		if bands_v is Array:
			var idx: int = 0
			for item: Variant in (bands_v as Array):
				if not (item is Dictionary):
					continue
				var d: Dictionary = (item as Dictionary).duplicate(true)
				var bnds: Array = d.get("bounds_xz", d.get("boundsXZ", [])) as Array
				var poly: PackedVector2Array = _to_poly2(d.get("polygon", d.get("polygonXZ", null)), bnds)
				if poly.is_empty() and d.has("center_xz") and d.has("radius_m"):
					var c_arr: Array = d.get("center_xz", [0.0, 0.0]) as Array
					var r: float = maxf(2.0, float(d.get("radius_m", 10.0)))
					poly = _rect_to_polygon(float(c_arr[0]) - r, float(c_arr[1]) - r, float(c_arr[0]) + r, float(c_arr[1]) + r)
				d["y"] = float(d.get("y", d.get("elevation_m", 0.0)))
				d["polygon"] = poly
				d["bounds_xz"] = _polygon_bounds(poly)
				d["area_m2"] = _polygon_area(poly)
				d["riser_m"] = float(d.get("riser_m", 0.0))
				d["edge"] = str(d.get("edge", "retaining"))
				d["access"] = str(d.get("access", "stairs"))
				if not d.has("district_id"):
					d["district_id"] = str(d.get("id", "terrace_band_%d" % idx))
				if not d.has("tier_class"):
					d["tier_class"] = "mid"
				out.append(d)
				idx += 1
	return out


static func bands_from_masterplan(plan: Dictionary, district: StringName = &"") -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if plan.is_empty():
		return out
	var target_district: String = String(district).strip_edges().to_lower()
	var culture: StringName = infer_culture_archetype(plan)

	# Compute min/max elevation across districts for normalized tier classification.
	var districts_v: Variant = plan.get("districts", plan.get("terraces", []))
	var raw_districts: Array[Dictionary] = []
	var min_y: float = INF
	var max_y: float = -INF
	if districts_v is Array:
		for item: Variant in (districts_v as Array):
			if not (item is Dictionary):
				continue
			var d: Dictionary = item as Dictionary
			raw_districts.append(d)
			var ey: float = _extract_district_y(d)
			min_y = minf(min_y, ey)
			max_y = maxf(max_y, ey)
	if not is_finite(min_y):
		min_y = 0.0
		max_y = 1.0
	var y_span: float = maxf(1.0, max_y - min_y)

	# When the host passes resolved walkable terrace slabs (`plan.terrace_slabs`),
	# emit each walkable terrace slab directly (automatically excluding open harbor water
	# and steep void slopes!).
	var slabs_v: Variant = plan.get("terrace_slabs", null)
	if slabs_v is Array and not (slabs_v as Array).is_empty():
		var dist_by_id: Dictionary = {}
		for d: Dictionary in raw_districts:
			dist_by_id[str(d.get("id", d.get("district_id", ""))).to_lower()] = d
		for slab_raw: Variant in (slabs_v as Array):
			if not (slab_raw is Dictionary):
				continue
			var sl: Dictionary = slab_raw as Dictionary
			var sx0: float = float(sl.get("x0", 0.0))
			var sx1: float = float(sl.get("x1", 0.0))
			var sz0: float = float(sl.get("z0", 0.0))
			var sz1: float = float(sl.get("z1", 0.0))
			if sx1 <= sx0 + 4.0 or sz1 <= sz0 + 4.0:
				continue
			var sy: float = float(sl.get("y", 0.0))
			var sname: String = str(sl.get("name", "terrace_slab"))
			var sdist: String = str(sl.get("district_id", sl.get("district", ""))).strip_edges().to_lower()
			if sdist.is_empty():
				sdist = _infer_district_for_slab(sname, Vector2(0.5 * (sx0 + sx1), 0.5 * (sz0 + sz1)), raw_districts)
			if not target_district.is_empty() and sdist != target_district:
				continue
			var d_meta: Dictionary = dist_by_id.get(sdist, {}) as Dictionary
			var arch_s: String = str(d_meta.get("archetype", ""))
			var rank: float = clampf((sy - min_y) / y_span, 0.0, 1.0)
			var tier_cls: String = str(sl.get("tier_class", _classify_tier(sdist, arch_s, rank)))
			var poly: PackedVector2Array = _rect_to_polygon(sx0, sz0, sx1, sz1)
			out.append({
				"id": sname,
				"district_id": sdist,
				"tier_class": tier_cls,
				"y": sy,
				"y_min": sy,
				"y_max": sy,
				"polygon": poly,
				"bounds_xz": [sx0, sz0, sx1, sz1],
				"area_m2": _polygon_area(poly),
				"riser_m": maxf(0.0, sy - min_y),
				"edge": str(sl.get("edge", "retaining")),
				"access": str(sl.get("access", "stairs")),
				"culture_archetype": culture,
			})
		return out

	# Otherwise build bands from authored `districts` entries.
	var prev_y: float = min_y
	for d: Dictionary in raw_districts:
		var d_id: String = str(d.get("id", d.get("district_id", ""))).strip_edges().to_lower()
		if not target_district.is_empty() and d_id != target_district:
			continue
		var eb: Variant = d.get("elevationBandM", null)
		var y_min: float = _extract_district_y(d)
		var y_max: float = y_min
		if eb is Array and (eb as Array).size() >= 2:
			y_min = float((eb as Array)[0])
			y_max = float((eb as Array)[1])
		var y_mid: float = 0.5 * (y_min + y_max)
		var bnds: Array = d.get("boundsXZ", d.get("bounds_xz", [])) as Array
		var poly: PackedVector2Array = _to_poly2(d.get("polygon", d.get("polygonXZ", null)), bnds)
		if poly.is_empty():
			continue
		var pb: Array[float] = _polygon_bounds(poly)
		var rank: float = clampf((y_mid - min_y) / y_span, 0.0, 1.0)
		var arch_s: String = str(d.get("archetype", ""))
		var tier_cls: String = _classify_tier(d_id, arch_s, rank)
		out.append({
			"id": d_id,
			"district_id": d_id,
			"tier_class": tier_cls,
			"y": y_min,
			"y_min": y_min,
			"y_max": y_max,
			"polygon": poly,
			"bounds_xz": pb,
			"area_m2": _polygon_area(poly),
			"riser_m": maxf(0.0, y_min - prev_y),
			"edge": str(d.get("edge", "retaining")),
			"access": str(d.get("access", "stairs")),
			"culture_archetype": culture,
		})
		prev_y = y_min
	return out


static func _extract_district_y(d: Dictionary) -> float:
	var eb: Variant = d.get("elevationBandM", null)
	if eb is Array and not (eb as Array).is_empty():
		return float((eb as Array)[0])
	return float(d.get("elevation_m", d.get("y", 0.0)))


static func _infer_district_for_slab(slab_name: String, center_xz: Vector2, districts: Array[Dictionary]) -> String:
	var low_name: String = slab_name.to_lower()
	for d: Dictionary in districts:
		var did: String = str(d.get("id", d.get("district_id", ""))).to_lower()
		if not did.is_empty() and low_name.contains(did):
			return did
	# Spatial containment fallback
	for d: Dictionary in districts:
		var bnds: Array = d.get("boundsXZ", d.get("bounds_xz", [])) as Array
		if bnds.size() >= 4:
			if center_xz.x >= float(bnds[0]) and center_xz.x <= float(bnds[2]) and center_xz.y >= float(bnds[1]) and center_xz.y <= float(bnds[3]):
				return str(d.get("id", d.get("district_id", ""))).to_lower()
	if low_name.contains("guild") or low_name.contains("artisan"):
		return "artisan_guild_terrace"
	if low_name.contains("rampart"):
		return "inner_rampart_crescent"
	if low_name.contains("acropolis") or low_name.contains("keep") or low_name.contains("reservoir"):
		return "acropolis_citadel"
	return "terrace_default"


static func _is_excluded_dry_asset(asset_id: String) -> bool:
	var low: String = asset_id.to_lower()
	for tok: String in EXCLUDED_DRY_TERRACE_TOKENS:
		if low.contains(tok):
			return true
	return false


static func _score_asset_for_role(asset_id: String, role_key: String, culture: StringName, asset_roles: Dictionary = {}) -> int:
	if asset_id.is_empty() or _is_excluded_dry_asset(asset_id):
		return -1000
	var low: String = asset_id.to_lower()
	var score: int = 0
	var tokens: Array = ROLE_TOKEN_RULES.get(role_key, []) as Array
	for i: int in range(tokens.size()):
		var tok: String = str(tokens[i])
		if low.contains(tok):
			score += maxi(10, 48 - i * 3)
	var declared_role: String = str(asset_roles.get(asset_id, "")).to_lower()
	if not declared_role.is_empty():
		match role_key:
			"enclosure_wall":
				if declared_role in ["retaining_arcade", "streetwall_connector", "planter", "bollard"]:
					score += 48
				if low.contains("low_dry_stone_wall") or low.contains("balustrade") or low.contains("hedgebox") or low.contains("parapet") or low.contains("fence") or low.contains("stone_wall"):
					score += 65
				if low.contains("arcade_market") or low.contains("colonnade_link") or low.contains("shophouse") or low.contains("rowhouse") or low.contains("guardhouse") or low.contains("manor") or low.contains("tavern") or low.contains("atelier") or low.contains("villa") or low.contains("hall") or low.contains("cottage"):
					score -= 140
			"flanking_wing":
				if declared_role in ["watchtower", "guild_hall", "artisan_workshop", "noble_manor", "commercial_shophouse", "residential_rowhouse", "tavern_inn", "customs_hall", "park_gazebo"]:
					score += 42
				if low.contains("bridgehead_customs_guardhouse"):
					score -= 120
			"threshold_beacon":
				if declared_role in ["gate_brazier", "harbor_beacon", "streetlamp", "bollard", "signpost"]:
					score += 48
			"courtyard_focal":
				if declared_role in ["dry_fountain", "civic_statue", "planter", "tree_canopy", "canopy_tree", "park_gazebo"]:
					score += 46
			"secondary_civic":
				if declared_role in ["artisan_workshop", "commercial_shophouse", "residential_rowhouse", "watchtower", "guild_hall", "noble_manor", "tavern_inn"]:
					score += 42
			"walled_garden":
				if declared_role in ["planter", "tree_canopy", "canopy_tree", "tree_pit_collar", "foliage", "park_gazebo"]:
					score += 46
			"verge_furniture":
				if declared_role in ["bench", "bollard", "streetlamp", "signpost", "planter", "seating", "seating_table", "market_stall"]:
					score += 46
	if low.contains("colonnade_link"):
		score -= 220
	# Apply cultural affinity bonus so each archetype picks distinct architectural vocabulary.
	var c_toks: Array = CULTURE_AFFINITY_TOKENS.get(culture, []) as Array
	for ctok: String in c_toks:
		if low.contains(ctok):
			score += 14
	return score


## Picks up to `max_count` distinct resident GLB IDs best matching `role_key` and `culture`.
## Strictly returns ONLY IDs present in `resident_ids`.
static func pick_resident_assets_for_role(
	resident_ids: PackedStringArray,
	role_key: String,
	culture: StringName,
	max_count: int = 2,
	exclude_ids: Dictionary = {},
	asset_roles: Dictionary = {}
) -> Array[String]:
	var scored: Array[Dictionary] = []
	var seen: Dictionary = {}
	for raw_id: String in resident_ids:
		var aid: String = raw_id.strip_edges()
		if aid.is_empty() or seen.has(aid) or exclude_ids.has(aid):
			continue
		seen[aid] = true
		var sc: int = _score_asset_for_role(aid, role_key, culture, asset_roles)
		if sc > -500:
			scored.append({"id": aid, "score": sc})
	scored.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var sa: int = int(a["score"])
		var sb: int = int(b["score"])
		if sa != sb:
			return sa > sb
		return str(a["id"]) < str(b["id"])
	)
	var out: Array[String] = []
	for rec: Dictionary in scored:
		if out.size() >= max_count:
			break
		out.append(str(rec["id"]))
	# Guaranteed fallback to any non-excluded resident ID if semantic tokens were sparse.
	if out.is_empty():
		for raw_id: String in resident_ids:
			var aid: String = raw_id.strip_edges()
			if not aid.is_empty() and not exclude_ids.has(aid) and not _is_excluded_dry_asset(aid):
				out.append(aid)
				if out.size() >= max_count:
					break
	if out.is_empty() and not resident_ids.is_empty():
		out.append(str(resident_ids[0]))
	return out


# ============================================================================
# Spatial & Camera Sightline Index (Zero Blockage Guarantee)
# ============================================================================

class _SpatialGuard extends RefCounted:
	var boxes: Array[Dictionary] = []       # {x0, x1, z0, z1, y0, y1, cx, cz, r, is_anchor}
	var waters: Array[Dictionary] = []      # {x0, x1, z0, z1, y}
	var roads: Array[Dictionary] = []       # {a: Vector3, b: Vector3, half_w: float, width_m: float, road_id: String}
	var plazas: Array[Dictionary] = []      # {cx, cz, y, r}
	var doorways: Array[Dictionary] = []    # {origin: Vector3, dir_xz: Vector2, half_w: float, depth_m: float}
	var cam_rays: Array[Dictionary] = []    # {eye: Vector3, tgt: Vector3, min_clear: float}
	var anchors: Array[Dictionary] = []     # {x, z, r}
	var asset_roles: Dictionary = {}        # asset_id -> role string
	var ground_sampler: Callable = Callable()

	func ingest_occupied(occupied: Array) -> void:
		for item_v: Variant in occupied:
			if not (item_v is Dictionary):
				continue
			var it: Dictionary = item_v as Dictionary
			var kind: String = str(it.get("kind", it.get("type", "box"))).to_lower()
			match kind:
				"water", "water_rect":
					waters.append({
						"x0": float(it.get("x0", 0.0)),
						"x1": float(it.get("x1", 0.0)),
						"z0": float(it.get("z0", 0.0)),
						"z1": float(it.get("z1", 0.0)),
						"y": float(it.get("y", 0.0)),
					})
				"road", "road_segment":
					var a_v: Variant = it.get("a", Vector3.ZERO)
					var b_v: Variant = it.get("b", Vector3.ZERO)
					var av: Vector3 = _as_v3(a_v)
					var bv: Vector3 = _as_v3(b_v)
					var hw: float = float(it.get("half_width_m", float(it.get("width_m", 6.0)) * 0.5))
					roads.append({
						"a": av,
						"b": bv,
						"half_w": hw,
						"width_m": hw * 2.0,
						"road_id": str(it.get("road_id", "")),
					})
				"plaza", "plaza_ring":
					var pc: Vector3 = _as_v3(it.get("center", it.get("centerXYZ", Vector3.ZERO)))
					plazas.append({
						"cx": pc.x,
						"cz": pc.z,
						"y": pc.y,
						"r": float(it.get("radius_m", it.get("outerRadiusM", 14.0))),
					})
				"doorway", "doorway_corridor", "portal_corridor":
					var orig: Vector3 = _as_v3(it.get("origin", Vector3.ZERO))
					var outw: Vector3 = _as_v3(it.get("outward", Vector3(0.0, 0.0, 1.0)))
					var d2 := Vector2(outw.x, outw.z)
					if d2.length_squared() < 1e-6:
						d2 = Vector2(0.0, 1.0)
					else:
						d2 = d2.normalized()
					doorways.append({
						"origin": orig,
						"dir_xz": d2,
						"half_w": float(it.get("width_m", 6.0)) * 0.5,
						"depth_m": float(it.get("depth_m", 16.0)),
					})
				"camera", "camera_ray", "sightline":
					var eye: Vector3 = _as_v3(it.get("eye", it.get("eyeM", Vector3.ZERO)))
					var tgt: Vector3 = _as_v3(it.get("target", it.get("targetM", Vector3.ZERO)))
					cam_rays.append({
						"eye": eye,
						"tgt": tgt,
						"min_clear": float(it.get("min_clearance_m", 2.5)),
					})
				"asset_roles":
					var rm: Variant = it.get("roles", {})
					if rm is Dictionary:
						for k: Variant in (rm as Dictionary).keys():
							asset_roles[str(k)] = str((rm as Dictionary)[k])
				"ground_sampler":
					var cb: Variant = it.get("sampler", Callable())
					if cb is Callable and (cb as Callable).is_valid():
						ground_sampler = cb as Callable
				_:
					var b: Dictionary = _parse_box(it)
					if not b.is_empty():
						boxes.append(b)
						if bool(b.get("is_anchor", true)):
							anchors.append({"x": float(b["cx"]), "z": float(b["cz"]), "r": float(b["r"])})

	static func _as_v3(v: Variant) -> Vector3:
		if v is Vector3:
			return v as Vector3
		if v is Array and (v as Array).size() >= 3:
			var a: Array = v as Array
			return Vector3(float(a[0]), float(a[1]), float(a[2]))
		if v is Dictionary:
			var d: Dictionary = v as Dictionary
			return Vector3(float(d.get("x", 0.0)), float(d.get("y", 0.0)), float(d.get("z", 0.0)))
		return Vector3.ZERO

	static func _parse_box(it: Dictionary) -> Dictionary:
		if it.has("x0") and it.has("x1") and it.has("z0") and it.has("z1"):
			var x0: float = float(it["x0"])
			var x1: float = float(it["x1"])
			var z0: float = float(it["z0"])
			var z1: float = float(it["z1"])
			var y0: float = float(it.get("y0", it.get("y", -1000.0)))
			var y1: float = float(it.get("y1", y0 + float(it.get("h", 20.0))))
			var cx: float = 0.5 * (x0 + x1)
			var cz: float = 0.5 * (z0 + z1)
			var r: float = 0.5 * Vector2(x1 - x0, z1 - z0).length()
			return {
				"x0": x0, "x1": x1, "z0": z0, "z1": z1,
				"y0": y0, "y1": y1, "cx": cx, "cz": cz, "r": r,
				"is_anchor": bool(it.get("is_anchor", true)),
			}
		if it.has("pos") or it.has("posM") or it.has("center"):
			var p: Vector3 = _as_v3(it.get("pos", it.get("posM", it.get("center", Vector3.ZERO))))
			var rad: float = float(it.get("radius", it.get("radius_m", 0.0)))
			var fp_v: Variant = it.get("footprintM", it.get("footprint_m", null))
			var hx: float = rad
			var hz: float = rad
			var h: float = float(it.get("height_m", 8.0))
			if fp_v is Array and (fp_v as Array).size() >= 2:
				var fp: Array = fp_v as Array
				var yaw_rad: float = deg_to_rad(float(it.get("yawDeg", it.get("yaw_deg", 0.0))))
				var ca: float = absf(cos(yaw_rad))
				var sa: float = absf(sin(yaw_rad))
				hx = maxf(hx, 0.5 * (float(fp[0]) * ca + float(fp[1]) * sa))
				hz = maxf(hz, 0.5 * (float(fp[0]) * sa + float(fp[1]) * ca))
				if fp.size() >= 3:
					h = float(fp[2])
			if hx < 0.25:
				hx = 1.0
				hz = 1.0
			return {
				"x0": p.x - hx, "x1": p.x + hx, "z0": p.z - hz, "z1": p.z + hz,
				"y0": p.y, "y1": p.y + h, "cx": p.x, "cz": p.z,
				"r": maxf(rad, Vector2(hx, hz).length()),
				"is_anchor": bool(it.get("is_anchor", true)),
			}
		return {}

	func add_placed(x: float, y: float, z: float, radius_m: float, height_m: float, register_anchor: bool = true) -> void:
		var r: float = maxf(0.5, radius_m)
		boxes.append({
			"x0": x - r, "x1": x + r, "z0": z - r, "z1": z + r,
			"y0": y, "y1": y + maxf(1.0, height_m),
			"cx": x, "cz": z, "r": r, "is_anchor": register_anchor,
		})
		if register_anchor:
			anchors.append({"x": x, "z": z, "r": r})

	func sample_ground_y(x: float, z: float, fallback_y: float) -> float:
		if ground_sampler.is_valid():
			var sampled: Variant = ground_sampler.call(x, z, fallback_y)
			if sampled is float or sampled is int:
				var fy: float = float(sampled)
				if is_finite(fy):
					return fy
		return fallback_y

	func min_water_surface_y_near(x: float, z: float, pad_m: float = 2.0) -> float:
		var wy: float = -1.0e6
		for w: Dictionary in waters:
			if x >= float(w["x0"]) - pad_m and x <= float(w["x1"]) + pad_m and z >= float(w["z0"]) - pad_m and z <= float(w["z1"]) + pad_m:
				wy = maxf(wy, float(w["y"]))
		return wy

	func is_in_water(x: float, z: float, y: float, pad_m: float = 1.5) -> bool:
		for w: Dictionary in waters:
			if x >= float(w["x0"]) - pad_m and x <= float(w["x1"]) + pad_m and z >= float(w["z0"]) - pad_m and z <= float(w["z1"]) + pad_m:
				if y <= float(w["y"]) + 1.2:
					return true
		return false

	func blocks_any_camera(cand_x0: float, cand_x1: float, cand_y0: float, cand_y1: float, cand_z0: float, cand_z1: float) -> bool:
		var mins := Vector3(cand_x0, cand_y0, cand_z0)
		var maxs := Vector3(cand_x1, cand_y1, cand_z1)
		for cr: Dictionary in cam_rays:
			var eye: Vector3 = cr["eye"] as Vector3
			var tgt: Vector3 = cr["tgt"] as Vector3
			var min_c: float = float(cr["min_clear"])
			# Protect camera eye immediate clearance
			if eye.y >= cand_y0 - 2.0 and eye.y <= cand_y1 + 2.0:
				var cx: float = clampf(eye.x, cand_x0, cand_x1)
				var cz: float = clampf(eye.z, cand_z0, cand_z1)
				if Vector2(eye.x - cx, eye.z - cz).length() < min_c:
					return true
			# Ray-AABB slab test along (eye -> target)
			var dir: Vector3 = tgt - eye
			var t_min: float = 0.0
			var t_max: float = 1.0
			var hit: bool = true
			for axis: int in range(3):
				var d: float = dir[axis]
				if absf(d) < 1e-6:
					if eye[axis] < mins[axis] or eye[axis] > maxs[axis]:
						hit = false
						break
				else:
					var t1: float = (mins[axis] - eye[axis]) / d
					var t2: float = (maxs[axis] - eye[axis]) / d
					if t1 > t2:
						var tmp: float = t1
						t1 = t2
						t2 = tmp
					t_min = maxf(t_min, t1)
					t_max = minf(t_max, t2)
					if t_min > t_max:
						hit = false
						break
			if hit and t_min > 0.01 and t_min < 0.94:
				return true
			# Also match headless_spine_capitals point-sphere sightline guard (`r=0.90m` at y+1.5m)
			var ab_len2: float = dir.length_squared()
			if ab_len2 > 1e-6:
				var probe_pt := Vector3(0.5 * (cand_x0 + cand_x1), cand_y0 + 1.5, 0.5 * (cand_z0 + cand_z1))
				var t_proj: float = clampf((probe_pt - eye).dot(dir) / ab_len2, 0.0, 1.0)
				if t_proj > 0.015 and t_proj < 0.95:
					var closest_p: Vector3 = eye + dir * t_proj
					if closest_p.distance_to(probe_pt) < maxf(0.95, 0.5 * maxf(cand_x1 - cand_x0, cand_z1 - cand_z0)):
						return true
		return false

	func blocks_any_doorway(x: float, z: float, y: float, radius_m: float) -> bool:
		var pt := Vector2(x, z)
		for dw: Dictionary in doorways:
			var orig: Vector3 = dw["origin"] as Vector3
			if absf(y - orig.y) > 4.8:
				continue
			var rel := pt - Vector2(orig.x, orig.z)
			var dir2: Vector2 = dw["dir_xz"] as Vector2
			var fwd: float = rel.dot(dir2)
			var lat: float = absf(rel.x * (-dir2.y) + rel.y * dir2.x)
			if fwd >= -2.5 and fwd <= float(dw["depth_m"]) + radius_m and lat <= float(dw["half_w"]) + radius_m:
				return true
		return false

	func is_clear(
		x: float,
		y: float,
		z: float,
		radius_m: float,
		height_m: float,
		box_margin_m: float = 0.85,
		road_margin_m: float = 0.65,
		allow_plaza_rim: bool = false
	) -> bool:
		if is_in_water(x, z, y, radius_m + 1.0):
			return false
		if blocks_any_doorway(x, z, y, radius_m + 0.6):
			return false
		var x0: float = x - radius_m
		var x1: float = x + radius_m
		var z0: float = z - radius_m
		var z1: float = z + radius_m
		var y0: float = y - 0.1
		var y1: float = y + height_m
		# Check occupied boxes (buildings, flagship halls, props, previously placed items)
		for b: Dictionary in boxes:
			if y1 <= float(b["y0"]) + 0.1 or y0 >= float(b["y1"]) - 0.1:
				continue
			if x1 + box_margin_m > float(b["x0"]) and x0 - box_margin_m < float(b["x1"]) and z1 + box_margin_m > float(b["z0"]) and z0 - box_margin_m < float(b["z1"]):
				return false
		# Check roads (never intrude onto carriageways)
		var pt2 := Vector2(x, z)
		for r: Dictionary in roads:
			var av: Vector3 = r["a"] as Vector3
			var bv: Vector3 = r["b"] as Vector3
			if y1 <= minf(av.y, bv.y) - 0.5 or y0 >= maxf(av.y, bv.y) + 4.0:
				continue
			var d_req: float = float(r["half_w"]) + radius_m + road_margin_m
			if SeedTerracePlan._point_dist_to_segment_sq(pt2, Vector2(av.x, av.z), Vector2(bv.x, bv.z)) < d_req * d_req:
				return false
		# Check plazas
		for pl: Dictionary in plazas:
			if absf(y - float(pl["y"])) <= 3.5:
				var pr: float = float(pl["r"]) + radius_m + (0.0 if allow_plaza_rim else 0.75)
				var dx: float = x - float(pl["cx"])
				var dz: float = z - float(pl["cz"])
				if dx * dx + dz * dz < pr * pr:
					return false
		# Check masterplan cameras & Citadel spire sightlines
		if blocks_any_camera(x0 - 0.4, x1 + 0.4, y0, y1 + 0.6, z0 - 0.4, z1 + 0.4):
			return false
		return true


static func _make_placement(
	asset_id: String,
	pos: Vector3,
	yaw_rad: float,
	role: String,
	extra: Dictionary = {},
	scale_v: Vector3 = Vector3.ONE
) -> Dictionary:
	var b := Basis(Vector3.UP, yaw_rad).scaled(scale_v)
	var rec: Dictionary = {
		"asset_id": asset_id,
		"xform": Transform3D(b, pos),
		"role": role,
		"yaw_rad": yaw_rad,
	}
	for k: Variant in extra.keys():
		rec[k] = extra[k]
	return rec


# ============================================================================
# 1. Multi-Level Landmark Precinct Compounds (Major User Architectural Mandate)
# ============================================================================

## Designs multi-level enclosing architectural precinct compounds around major
## standalone landmarks & Grand Flagship Halls across all independent capitals.
##
## Every compound coordinates up to 4 staggered elevation tiers (from
## `worldgen_tuning.v1.json -> terraces.precinct_compounds.level_step_offsets_m`):
##   1. Lower Entry Forecourt (propylaea threshold piers + enclosing walls + welcoming focal props)
##   2. Ceremonial Grand Stair & Retaining Terrace Cheeks
##   3. Flanking Cloister / Side Pavilions (2..6 paired wings + enclosing side walls)
##   4. Main Landmark Podium + Rear Raised Garden / Bastion Court (+1.25m stone retaining podium)
##
## Uses ONLY `resident_ids`, respects `max_compound_batches_per_capital`, and
## strictly guards Flagship Hall doorways, roads, plazas, and camera/spire LOS.
static func build_precinct_compounds(
	landmarks: Array,
	terrace_bands: Array,
	occupied: Array,
	resident_ids: PackedStringArray,
	culture_archetype: StringName,
	seed: int
) -> Array[Dictionary]:
	var compounds_out: Array[Dictionary] = []
	var pcfg: Dictionary = _precinct_cfg()
	if not bool(pcfg.get("enabled", true)):
		return compounds_out
	if landmarks.is_empty() or resident_ids.is_empty():
		return compounds_out

	var min_fp: float = float(pcfg.get("min_landmark_footprint_m", 14.0))
	var fc_range: Array = pcfg.get("forecourt_depth_m", [10.0, 22.0]) as Array
	var fc_min: float = float(fc_range[0]) if fc_range.size() >= 1 else 10.0
	var fc_max: float = float(fc_range[1]) if fc_range.size() >= 2 else 22.0
	var offsets: Dictionary = pcfg.get("level_step_offsets_m", {}) as Dictionary
	var off_forecourt: float = float(offsets.get("entry_forecourt", -1.5))
	var off_flank: float = float(offsets.get("flanking_cloister", -0.75))
	var off_main: float = float(offsets.get("main_podium", 0.0))
	var off_rear: float = float(offsets.get("rear_bastion_or_garden", 1.25))
	var sanc_tmpl: Dictionary = get_block_template("sanctuary_precinct_block")
	var target_wall_cov: float = float(pcfg.get("enclosing_wall_coverage_ratio", 0.72))
	if sanc_tmpl.has("enclosingWallCoverageTarget"):
		target_wall_cov = maxf(target_wall_cov, float(sanc_tmpl["enclosingWallCoverageTarget"]))
	var min_flank: int = maxi(2, int(pcfg.get("min_flanking_structures", 2)))
	var max_flank: int = maxi(min_flank, int(pcfg.get("max_flanking_structures", 6)))
	var min_focal_props: int = maxi(4, int(pcfg.get("courtyard_focal_props_min", 4)))
	var stair_range: Array = pcfg.get("grand_stair_width_m", [4.5, 9.0]) as Array
	var stair_w: float = 0.5 * (
		(float(stair_range[0]) if stair_range.size() >= 1 else 4.5)
		+ (float(stair_range[1]) if stair_range.size() >= 2 else 9.0)
	)
	var max_batches: int = maxi(1, int(pcfg.get("max_compound_batches_per_capital", 4)))

	var guard := _SpatialGuard.new()
	guard.ingest_occupied(occupied)

	# Select strictly <= max_compound_batches_per_capital distinct resident GLB IDs
	# mapped to the 4 architectural compound roles for this cultural archetype.
	var used_batch_ids: Dictionary = {}
	var wall_picks: Array[String] = pick_resident_assets_for_role(resident_ids, "enclosure_wall", culture_archetype, 1, used_batch_ids, guard.asset_roles)
	var wall_id: String = wall_picks[0] if not wall_picks.is_empty() else str(resident_ids[0])
	used_batch_ids[wall_id] = true

	var wing_picks: Array[String] = pick_resident_assets_for_role(resident_ids, "flanking_wing", culture_archetype, 1, used_batch_ids if max_batches >= 2 else {}, guard.asset_roles)
	var wing_id: String = wing_picks[0] if not wing_picks.is_empty() else wall_id
	used_batch_ids[wing_id] = true

	var beacon_picks: Array[String] = pick_resident_assets_for_role(resident_ids, "threshold_beacon", culture_archetype, 1, used_batch_ids if max_batches >= 3 else {}, guard.asset_roles)
	var beacon_id: String = beacon_picks[0] if not beacon_picks.is_empty() else wall_id
	used_batch_ids[beacon_id] = true

	var focal_picks: Array[String] = pick_resident_assets_for_role(resident_ids, "courtyard_focal", culture_archetype, 1, used_batch_ids if max_batches >= 4 else {}, guard.asset_roles)
	var focal_id: String = focal_picks[0] if not focal_picks.is_empty() else beacon_id
	used_batch_ids[focal_id] = true

	# Normalize & filter qualifying standalone landmarks (Flagship Halls first, then largest civic monuments).
	var candidates: Array[Dictionary] = []
	for lm_raw: Variant in landmarks:
		if not (lm_raw is Dictionary):
			continue
		var lm: Dictionary = lm_raw as Dictionary
		var role_s: String = str(lm.get("role", "")).to_lower()
		if bool(lm.get("allowRoadSpan", false)) or NON_COMPOUND_LANDMARK_ROLES.has(role_s):
			continue
		var dims_v: Variant = lm.get("dimensions_m", lm.get("footprintM", lm.get("footprint_m", [0.0, 0.0, 0.0])))
		var fw: float = 0.0
		var fd: float = 0.0
		var fh: float = 12.0
		if dims_v is Array and (dims_v as Array).size() >= 2:
			var da: Array = dims_v as Array
			fw = float(da[0])
			fd = float(da[1])
			if da.size() >= 3:
				fh = float(da[2])
		elif dims_v is Vector3:
			var dv: Vector3 = dims_v as Vector3
			fw = dv.x
			fd = dv.z
			fh = dv.y
		var is_flagship: bool = bool(lm.get("is_flagship_hall", false))
		if not is_flagship and maxf(fw, fd) < min_fp:
			continue
		var pos: Vector3 = _SpatialGuard._as_v3(lm.get("pos_m", lm.get("posM", lm.get("pos", Vector3.ZERO))))
		var yaw_deg: float = float(lm.get("yaw_deg", lm.get("yawDeg", 0.0)))
		var portal_w: float = float(lm.get("portal_width_m", lm.get("portal_w_m", 4.8)))
		candidates.append({
			"id": str(lm.get("id", "lm_%d" % candidates.size())),
			"district_id": str(lm.get("district", lm.get("district_id", ""))),
			"pos": pos,
			"fw": maxf(fw, 10.0),
			"fd": maxf(fd, 10.0),
			"fh": maxf(fh, 8.0),
			"yaw_rad": deg_to_rad(yaw_deg),
			"portal_w": maxf(portal_w, 4.4),
			"is_flagship": is_flagship,
			"compiled_wings": int(lm.get("compiled_wings", 0)),
			"compiled_walls": int(lm.get("compiled_walls", 0)),
			"compiled_focals": int(lm.get("compiled_focals", 0)),
			"priority": (1000.0 if is_flagship else 0.0) + maxf(fw, fd),
		})
	candidates.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return float(a["priority"]) > float(b["priority"])
	)

	# Build multi-level enclosing precinct compounds for up to 6 major monuments per capital
	# (always includes ALL Grand Flagship Halls + top standalone citadel/civic landmarks).
	var max_compounds: int = 6
	var compound_idx: int = 0
	for lm: Dictionary in candidates:
		if compound_idx >= max_compounds and not bool(lm["is_flagship"]):
			break
		var lm_id: String = str(lm["id"])
		var lm_pos: Vector3 = lm["pos"] as Vector3
		var hw: float = float(lm["fw"]) * 0.5
		var hd: float = float(lm["fd"]) * 0.5
		var yaw_rad: float = float(lm["yaw_rad"])
		var portal_hw: float = maxf(float(lm["portal_w"]) * 0.5, 2.4)
		var lm_basis := Basis(Vector3.UP, yaw_rad)
		var lm_xform := Transform3D(lm_basis, lm_pos)

		# Always register the landmark's doorway walkthrough axis so compound elements frame it
		# without EVER obstructing pedestrian or Jolt capsule passage.
		var fwd_world: Vector3 = (lm_basis * Vector3(0.0, 0.0, 1.0)).normalized()
		var doorway_origin: Vector3 = lm_pos + fwd_world * maxf(0.0, hd - 0.5)
		guard.doorways.append({
			"origin": doorway_origin,
			"dir_xz": Vector2(fwd_world.x, fwd_world.z).normalized(),
			"half_w": portal_hw + 1.6,
			"depth_m": fc_max + 4.0,
		})

		# Resolve terrace band support for this landmark so sub-courts stay inside walkable terrain.
		var host_band: Dictionary = _find_band_for_point(Vector2(lm_pos.x, lm_pos.z), lm_pos.y, terrace_bands)
		var fc_depth: float = lerpf(fc_min, fc_max, 0.35 + 0.45 * _hash_float01(seed, compound_idx, 11))
		var wing_lat: float = hw + 5.8
		var rear_dist: float = hd + 7.2

		# Compute terrain-safe staggered elevations for the 4 architectural tiers.
		var fc_probe_w: Vector3 = lm_xform * Vector3(0.0, 0.0, hd + fc_depth * 0.65)
		var fc_ground_y: float = guard.sample_ground_y(fc_probe_w.x, fc_probe_w.z, lm_pos.y)
		var fc_water_y: float = guard.min_water_surface_y_near(fc_probe_w.x, fc_probe_w.z, 3.0)
		var y_main: float = lm_pos.y + off_main
		var y_forecourt: float = y_main + off_forecourt
		if fc_ground_y > y_forecourt + 0.35:
			# Flat terrace slab: keep forecourt flush at ground_y (zero underground burial) while
			# stepping flanking cloisters (+|off_flank|) and rear bastion (+off_rear) UP on solid stone podiums!
			y_forecourt = fc_ground_y
		y_forecourt = maxf(y_forecourt, fc_water_y + 0.65)

		var fl_probe_w: Vector3 = lm_xform * Vector3(wing_lat, 0.0, 0.0)
		var fl_ground_y: float = guard.sample_ground_y(fl_probe_w.x, fl_probe_w.z, lm_pos.y)
		var y_flank: float = y_main + off_flank
		if fl_ground_y > y_flank + 0.30:
			# Step lateral cloister terrace UP cleanly on a dressed-stone retaining podium
			y_flank = maxf(fl_ground_y, y_main) + absf(off_flank)
		y_flank = maxf(y_flank, guard.min_water_surface_y_near(fl_probe_w.x, fl_probe_w.z, 3.0) + 0.65)

		var rear_probe_w: Vector3 = lm_xform * Vector3(0.0, 0.0, -rear_dist)
		var rear_ground_y: float = guard.sample_ground_y(rear_probe_w.x, rear_probe_w.z, lm_pos.y)
		var y_rear: float = maxf(y_main, rear_ground_y) + maxf(absf(off_rear), 1.15)
		if absf(y_rear - y_flank) < 0.35:
			y_rear = y_flank + 0.75

		var compound_id: String = "precinct_%s" % lm_id
		var placements: Array[Dictionary] = []
		var retaining_plinths: Array[Dictionary] = []
		var placed_walls: int = int(lm.get("compiled_walls", 0))
		var planned_walls: int = placed_walls
		var placed_wings: int = int(lm.get("compiled_wings", 0))
		var placed_focals: int = int(lm.get("compiled_focals", 0))
		var has_threshold: bool = placed_walls >= 2
		var active_tier_ys: Dictionary = {}
		active_tier_ys["main_podium"] = snappedf(y_main, 0.05)

		var try_place_local := func(
			local_xz: Vector2,
			tier_id: String,
			tier_y: float,
			asset_id: String,
			role_tag: String,
			local_yaw: float,
			rad_m: float,
			h_m: float,
			scale_v: Vector3,
			add_plinth_if_raised: bool
		) -> bool:
			var wp: Vector3 = lm_xform * Vector3(local_xz.x, 0.0, local_xz.y)
			var local_ground: float = guard.sample_ground_y(wp.x, wp.z, lm_pos.y)
			var eff_y: float = tier_y
			if eff_y < local_ground - 0.35:
				eff_y = local_ground
			if not guard.is_clear(wp.x, eff_y, wp.z, rad_m, h_m, 0.45, 0.55, true):
				return false
			if not host_band.is_empty():
				var hb_poly: PackedVector2Array = host_band.get("polygon", PackedVector2Array()) as PackedVector2Array
				var active_poly: PackedVector2Array = hb_poly
				if hb_poly.size() >= 3 and not _point_in_polygon(Vector2(wp.x, wp.z), hb_poly):
					# Allow spillover into any valid neighboring terrace band, just never into void/water.
					var alt_band: Dictionary = _find_band_for_point(Vector2(wp.x, wp.z), eff_y, terrace_bands)
					if alt_band.is_empty():
						return false
					active_poly = alt_band.get("polygon", PackedVector2Array()) as PackedVector2Array
				# Strictly inset inside outer terrace parapet edges so ZERO wings, walls,
				# or retaining plinths ever sit on or overhang a cliff/parapet wall!
				if active_poly.size() >= 3 and _point_to_polygon_edge_dist(Vector2(wp.x, wp.z), active_poly) < rad_m + 1.8:
					return false
			var world_pos := Vector3(wp.x, eff_y, wp.z)
			placements.append(_make_placement(
				asset_id,
				world_pos,
				yaw_rad + local_yaw,
				role_tag,
				{
					"tier_id": tier_id,
					"compound_id": compound_id,
					"landmark_id": lm_id,
					"district_id": str(lm["district_id"]),
					"footprint_m": rad_m * 2.0,
					"ground_y": local_ground,
					"elevation_offset_m": snappedf(eff_y - y_main, 0.05),
				},
				scale_v
			))
			guard.add_placed(wp.x, eff_y, wp.z, rad_m, h_m, true)
			active_tier_ys[tier_id] = snappedf(eff_y, 0.05)
			if add_plinth_if_raised and eff_y > local_ground + 0.12:
				retaining_plinths.append({
					"tier_id": tier_id,
					"compound_id": compound_id,
					"center": Vector3(wp.x, eff_y, wp.z),
					"base_y": local_ground - 0.35,
					"top_y": eff_y,
					"half_w": rad_m + 1.1,
					"half_d": rad_m + 1.1,
					"yaw_rad": yaw_rad + local_yaw,
					"with_steps": (tier_id == "rear_bastion_or_garden" or tier_id == "flanking_cloister"),
					"step_width_m": clampf(stair_w * 0.55, 2.5, 4.8),
				})
			return true

		# --- TIER 1: Entry Forecourt (Propylaea Threshold Gate Piers + Enclosing Courtyard Walls + Welcoming Focal Props) ---
		var fc_front_z: float = hd + fc_depth * 0.85
		var gate_x: float = portal_hw + 2.8
		for side: float in [-1.0, 1.0]:
			var ok_gate: bool = try_place_local.call(
				Vector2(side * gate_x, fc_front_z),
				"entry_forecourt", y_forecourt, beacon_id, "precinct_gate_pier",
				0.0, 1.15, 4.2, Vector3(1.15, 1.15, 1.15), true
			)
			if not ok_gate:
				ok_gate = try_place_local.call(
					Vector2(side * (gate_x + 2.2), hd + fc_min * 0.68),
					"entry_forecourt", y_forecourt, beacon_id, "precinct_gate_pier",
					0.0, 1.0, 4.0, Vector3.ONE, true
				)
			if ok_gate:
				has_threshold = true
				placed_focals += 1

		# Forecourt enclosing perimeter wall segments (front-left, front-right, and lateral forecourt returns)
		var wall_x_outer: float = hw + 4.4
		var forecourt_wall_slots: Array[Dictionary] = [
			{"xz": Vector2(-(gate_x + 3.4), fc_front_z), "yaw": 0.0},
			{"xz": Vector2(gate_x + 3.4, fc_front_z), "yaw": 0.0},
			{"xz": Vector2(-wall_x_outer, hd + fc_depth * 0.45), "yaw": PI * 0.5},
			{"xz": Vector2(wall_x_outer, hd + fc_depth * 0.45), "yaw": -PI * 0.5},
		]
		for slot: Dictionary in forecourt_wall_slots:
			planned_walls += 1
			if try_place_local.call(
				slot["xz"] as Vector2, "entry_forecourt", y_forecourt, wall_id,
				"precinct_enclosing_wall", float(slot["yaw"]), 1.6, 3.2, Vector3(0.92, 0.90, 0.92), true
			):
				placed_walls += 1

		# Ceremonial Grand Stair / Cheek Retaining Plinths bridging forecourt to main podium (strictly flanking doorway)
		for side: float in [-1.0, 1.0]:
			var cheek_local := Vector2(side * (portal_hw + 2.25), hd + 3.4)
			var cheek_w: Vector3 = lm_xform * Vector3(cheek_local.x, 0.0, cheek_local.y)
			var cheek_gy: float = guard.sample_ground_y(cheek_w.x, cheek_w.z, lm_pos.y)
			if guard.is_clear(cheek_w.x, maxf(y_forecourt, cheek_gy), cheek_w.z, 1.1, 2.2, 0.35, 0.45, true):
				retaining_plinths.append({
					"tier_id": "ceremonial_stair_cheek",
					"compound_id": compound_id,
					"center": Vector3(cheek_w.x, maxf(y_main, cheek_gy + 0.45), cheek_w.z),
					"base_y": minf(y_forecourt, cheek_gy) - 0.35,
					"top_y": maxf(y_main, cheek_gy + 0.45),
					"half_w": 1.15,
					"half_d": 2.4,
					"yaw_rad": yaw_rad,
					"with_steps": true,
					"step_width_m": clampf(stair_w * 0.5, 2.2, 4.2),
				})
			# Welcoming paired forecourt focal props (statues/fountains/planters) flanking the approach
			if try_place_local.call(
				Vector2(side * (portal_hw + 4.4), hd + fc_depth * 0.48),
				"entry_forecourt", y_forecourt, focal_id, "precinct_courtyard_focal",
				side * -0.35, 1.35, 3.6, Vector3.ONE, true
			):
				placed_focals += 1

		# --- TIER 2: Flanking Cloister / Side Pavilions (2..6 paired wings on staggered elevation) ---
		# If compiled masterplan block templates ALREADY placed >= min_flank verified wings around
		# this landmark, do NOT jam extra raised MultiMesh buildings onto its flanks!
		var flank_z_slots: Array[float] = [hd * 0.25, -hd * 0.45, hd * 0.72]
		var desired_flanks: int = min_flank if placed_wings >= min_flank else clampi(4 if bool(lm["is_flagship"]) else 2, min_flank, max_flank)
		var safe_wing_lat: float = maxf(wing_lat, hw + 9.2)
		for fz: float in flank_z_slots:
			if placed_wings >= desired_flanks:
				break
			for side: float in [-1.0, 1.0]:
				if placed_wings >= desired_flanks:
					break
				var placed_this: bool = false
				for lat_try: float in [safe_wing_lat, safe_wing_lat + 3.6, safe_wing_lat + 7.2]:
					if try_place_local.call(
						Vector2(side * lat_try, fz),
						"flanking_cloister", y_flank, wing_id, "precinct_flanking_wing",
						side * -PI * 0.5, 4.4, 7.2, Vector3(0.88, 0.90, 0.88), true
					):
						placed_wings += 1
						placed_this = true
						break
				# Add lateral enclosing wall between flanking wings
				planned_walls += 1
				if placed_this and try_place_local.call(
					Vector2(side * (safe_wing_lat + 0.5), fz - 4.2),
					"flanking_cloister", y_flank, wall_id, "precinct_enclosing_wall",
					side * -PI * 0.5, 1.5, 3.2, Vector3(0.90, 0.88, 0.90), true
				):
					placed_walls += 1

		# Guarantee minimum flanking structures even on tight urban lots via compact lateral colonnade pavilions
		if placed_wings < min_flank:
			for side: float in [-1.0, 1.0]:
				for z_try: float in [0.0, -hd * 0.6, hd * 0.5, -hd - 4.5]:
					if placed_wings >= min_flank:
						break
					if try_place_local.call(
						Vector2(side * (hw + 7.4), z_try),
						"flanking_cloister", y_flank, wing_id, "precinct_flanking_wing",
						side * -PI * 0.5, 3.4, 6.2, Vector3(0.82, 0.84, 0.82), true
					):
						placed_wings += 1

		# --- TIER 3: Rear Raised Bastion / Terraced Sanctuary Garden (+1.25m on dressed stone podium) ---
		var rear_slots: Array[Dictionary] = [
			{"xz": Vector2(0.0, -rear_dist), "asset": focal_id, "role": "precinct_rear_focal", "rad": 1.5, "h": 4.2, "scale": Vector3(1.1, 1.1, 1.1)},
			{"xz": Vector2(-hw * 0.65, -(rear_dist + 1.2)), "asset": wall_id, "role": "precinct_enclosing_wall", "rad": 1.6, "h": 3.4, "scale": Vector3(0.92, 0.90, 0.92)},
			{"xz": Vector2(hw * 0.65, -(rear_dist + 1.2)), "asset": wall_id, "role": "precinct_enclosing_wall", "rad": 1.6, "h": 3.4, "scale": Vector3(0.92, 0.90, 0.92)},
			{"xz": Vector2(-hw * 0.95, -rear_dist + 1.5), "asset": beacon_id, "role": "precinct_rear_lantern", "rad": 1.0, "h": 3.8, "scale": Vector3.ONE},
			{"xz": Vector2(hw * 0.95, -rear_dist + 1.5), "asset": beacon_id, "role": "precinct_rear_lantern", "rad": 1.0, "h": 3.8, "scale": Vector3.ONE},
		]
		for rslot: Dictionary in rear_slots:
			var r_role: String = str(rslot["role"])
			if r_role == "precinct_enclosing_wall":
				planned_walls += 1
			var placed_rear: bool = try_place_local.call(
				rslot["xz"] as Vector2,
				"rear_bastion_or_garden", y_rear, str(rslot["asset"]), r_role,
				PI, float(rslot["rad"]), float(rslot["h"]), rslot["scale"] as Vector3, true
			)
			if not placed_rear:
				# Alternate tight offset closer to rear wall if outer rear sits near cliff/road
				var alt_xz: Vector2 = (rslot["xz"] as Vector2) * Vector2(0.72, 0.80)
				placed_rear = try_place_local.call(
					alt_xz, "rear_bastion_or_garden", y_rear, str(rslot["asset"]), r_role,
					PI, maxf(0.85, float(rslot["rad"]) * 0.8), float(rslot["h"]), (rslot["scale"] as Vector3) * 0.85, true
				)
			if placed_rear:
				if r_role == "precinct_enclosing_wall":
					placed_walls += 1
				else:
					placed_focals += 1

		# Top up courtyard focal props if tight obstructions skipped earlier slots
		if placed_focals < min_focal_props:
			var extra_ring: Array[Vector2] = [
				Vector2(-(hw + 2.4), hd + 2.2),
				Vector2(hw + 2.4, hd + 2.2),
				Vector2(-(hw + 2.4), -hd - 2.2),
				Vector2(hw + 2.4, -hd - 2.2),
				Vector2(-(hw + 2.0), hd * 0.45),
				Vector2(hw + 2.0, hd * 0.45),
				Vector2(-(hw + 2.0), -hd * 0.45),
				Vector2(hw + 2.0, -hd * 0.45),
				Vector2(-(hw * 0.55), -(hd + 3.2)),
				Vector2(hw * 0.55, -(hd + 3.2)),
				Vector2(-(portal_hw + 3.0), hd + 5.2),
				Vector2(portal_hw + 3.0, hd + 5.2),
			]
			for ex_xz: Vector2 in extra_ring:
				if placed_focals >= min_focal_props:
					break
				var is_rear: bool = ex_xz.y < 0.0
				var is_flank: bool = absf(ex_xz.y) < hd
				var ex_tier: String = "flanking_cloister" if is_flank else ("rear_bastion_or_garden" if is_rear else "entry_forecourt")
				var ex_y: float = y_flank if is_flank else (y_rear if is_rear else y_forecourt)
				if try_place_local.call(
					ex_xz,
					ex_tier,
					ex_y,
					focal_id if (placed_focals % 2 == 0) else beacon_id,
					"precinct_courtyard_focal",
					0.0, 0.85, 3.2, Vector3(0.88, 0.88, 0.88), true
				):
					placed_focals += 1
		if placed_focals < min_focal_props:
			# Radial courtyard ring search around open flanks when cliff/road borders hug a landmark.
			for ring_pad: float in [3.2, 5.8, 8.8, 12.0]:
				if placed_focals >= min_focal_props:
					break
				for ang_i: int in range(16):
					if placed_focals >= min_focal_props:
						break
					var ang: float = float(ang_i) * (TAU / 16.0) + 0.19
					var rx: float = cos(ang) * (hw + ring_pad)
					var rz: float = sin(ang) * (hd + ring_pad)
					var r_tier: String = "rear_bastion_or_garden" if rz < -hd * 0.4 else ("flanking_cloister" if absf(rz) <= hd * 0.8 else "entry_forecourt")
					var r_y: float = y_rear if r_tier == "rear_bastion_or_garden" else (y_flank if r_tier == "flanking_cloister" else y_forecourt)
					if try_place_local.call(
						Vector2(rx, rz),
						r_tier,
						r_y,
						focal_id if (placed_focals % 2 == 0) else beacon_id,
						"precinct_courtyard_focal",
						ang, 0.78, 3.0, Vector3(0.85, 0.85, 0.85), true
					):
						placed_focals += 1

		# Guarantee >= 2 distinct physical elevation tiers via compact raised stone-plinth lanterns/planters
		# (NEVER oversized building wings!) when compiled masterplan blocks already provide flanking wings.
		if active_tier_ys.size() < 3 or placements.is_empty():
			var tier_beacons: Array[Dictionary] = [
				{"xz": Vector2(-(hw + 6.6), hd * 0.35), "tier": "flanking_cloister", "y": y_flank},
				{"xz": Vector2(hw + 6.6, hd * 0.35), "tier": "flanking_cloister", "y": y_flank},
				{"xz": Vector2(-(hw + 6.6), -hd * 0.35), "tier": "flanking_cloister", "y": y_flank},
				{"xz": Vector2(hw + 6.6, -hd * 0.35), "tier": "flanking_cloister", "y": y_flank},
				{"xz": Vector2(-(hw * 0.85), -(hd + 5.2)), "tier": "rear_bastion_or_garden", "y": y_rear},
				{"xz": Vector2(hw * 0.85, -(hd + 5.2)), "tier": "rear_bastion_or_garden", "y": y_rear},
				{"xz": Vector2(-(portal_hw + 4.8), hd + 6.5), "tier": "entry_forecourt", "y": y_forecourt},
				{"xz": Vector2(portal_hw + 4.8, hd + 6.5), "tier": "entry_forecourt", "y": y_forecourt},
			]
			for tb_s: Dictionary in tier_beacons:
				if active_tier_ys.size() >= 3 and placements.size() >= 2:
					break
				var tb_tier: String = str(tb_s["tier"])
				if active_tier_ys.has(tb_tier) and placements.size() >= 2:
					continue
				if try_place_local.call(
					tb_s["xz"] as Vector2,
					tb_tier,
					float(tb_s["y"]),
					beacon_id,
					"precinct_courtyard_focal",
					0.0, 0.78, 3.0, Vector3(0.88, 0.88, 0.88), true
				):
					placed_focals += 1

		# Count distinct physical elevation levels actually realized across the compound (>= 0.35m apart).
		var realized_ys: Array[float] = []
		for yv: Variant in active_tier_ys.values():
			var fy: float = float(yv)
			var is_new: bool = true
			for existing_y: float in realized_ys:
				if absf(existing_y - fy) < 0.35:
					is_new = false
					break
			if is_new:
				realized_ys.append(fy)
		realized_ys.sort()

		var wall_cov: float = clampf(
			float(placed_walls) / float(maxi(1, planned_walls)) * target_wall_cov + (0.28 if has_threshold else 0.0),
			0.0, 1.0
		)
		var tier_records: Array[Dictionary] = [
			{"tier_id": "entry_forecourt", "y": snappedf(y_forecourt, 0.05), "offset_m": snappedf(y_forecourt - y_main, 0.05)},
			{"tier_id": "flanking_cloister", "y": snappedf(y_flank, 0.05), "offset_m": snappedf(y_flank - y_main, 0.05)},
			{"tier_id": "main_podium", "y": snappedf(y_main, 0.05), "offset_m": 0.0},
			{"tier_id": "rear_bastion_or_garden", "y": snappedf(y_rear, 0.05), "offset_m": snappedf(y_rear - y_main, 0.05)},
		]

		if not placements.is_empty():
			compounds_out.append({
				"compound_id": compound_id,
				"landmark_id": lm_id,
				"template_id": "sanctuary_precinct_block",
				"is_flagship_hall": bool(lm["is_flagship"]),
				"district_id": str(lm["district_id"]),
				"culture_archetype": String(culture_archetype),
				"center_xyz": lm_pos,
				"yaw_rad": yaw_rad,
				"elevation_tiers": tier_records,
				"distinct_elevation_levels": realized_ys,
				"distinct_elevation_count": realized_ys.size(),
				"enclosing_wall_count": placed_walls,
				"enclosing_wall_coverage": snappedf(wall_cov, 0.01),
				"flanking_structure_count": placed_wings,
				"focal_prop_count": placed_focals,
				"has_gatehouse_threshold": has_threshold,
				"retaining_plinths": retaining_plinths,
				"placements": placements,
			})
			compound_idx += 1

	return compounds_out


static func _find_band_for_point(pt_xz: Vector2, ref_y: float, bands: Array) -> Dictionary:
	var best: Dictionary = {}
	var best_dy: float = INF
	for b_raw: Variant in bands:
		if not (b_raw is Dictionary):
			continue
		var b: Dictionary = b_raw as Dictionary
		var poly: PackedVector2Array = _to_poly2(b.get("polygon", null), b.get("bounds_xz", []))
		if poly.size() >= 3 and _point_in_polygon(pt_xz, poly):
			var dy: float = absf(float(b.get("y", ref_y)) - ref_y)
			if dy < best_dy:
				best_dy = dy
				best = b
	return best


# ============================================================================
# 2. Street / Quay Verge Furnishing (Eliminates Wide Empty Gray Road Shoulders)
# ============================================================================

static func plan_road_verge(
	roads: Array,
	occupied: Array,
	resident_ids: PackedStringArray,
	culture_archetype: StringName,
	seed: int,
	allowed_assets: Array[String] = []
) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if roads.is_empty() or resident_ids.is_empty():
		return out
	var vcfg: Dictionary = _verge_cfg()
	var shoulder_arr: Array = vcfg.get("urban_shoulder_band_m", [1.2, 6.5]) as Array
	var sh_min: float = float(shoulder_arr[0]) if shoulder_arr.size() >= 1 else 1.2
	var sh_max: float = float(shoulder_arr[1]) if shoulder_arr.size() >= 2 else 6.5
	var spacing_arr: Array = vcfg.get("urban_prop_spacing_m", [5.5, 11.0]) as Array
	var sp_min: float = float(spacing_arr[0]) if spacing_arr.size() >= 1 else 5.5
	var sp_max: float = float(spacing_arr[1]) if spacing_arr.size() >= 2 else 11.0
	var hedge_ratio: float = clampf(float(vcfg.get("hedgerow_and_low_wall_ratio", 0.55)), 0.0, 1.0)
	var min_per_100m: int = maxi(4, int(vcfg.get("min_verge_clusters_per_100m", 8)))
	var eff_spacing: float = clampf(100.0 / float(min_per_100m), sp_min, sp_max)

	var guard := _SpatialGuard.new()
	guard.ingest_occupied(occupied)

	var pool: PackedStringArray = PackedStringArray(allowed_assets) if not allowed_assets.is_empty() else resident_ids
	var lantern_ids: Array[String] = pick_resident_assets_for_role(pool, "threshold_beacon", culture_archetype, 1, {}, guard.asset_roles)
	var garden_ids: Array[String] = pick_resident_assets_for_role(pool, "walled_garden", culture_archetype, 1, {}, guard.asset_roles)
	var furn_ids: Array[String] = pick_resident_assets_for_role(pool, "verge_furniture", culture_archetype, 2, {}, guard.asset_roles)
	var lantern_id: String = lantern_ids[0] if not lantern_ids.is_empty() else str(pool[0])
	var garden_id: String = garden_ids[0] if not garden_ids.is_empty() else lantern_id
	var furn_id: String = furn_ids[0] if not furn_ids.is_empty() else lantern_id

	var seg_idx: int = 0
	for r_raw: Variant in roads:
		if not (r_raw is Dictionary):
			continue
		var r: Dictionary = r_raw as Dictionary
		var av: Vector3 = _SpatialGuard._as_v3(r.get("a", Vector3.ZERO))
		var bv: Vector3 = _SpatialGuard._as_v3(r.get("b", Vector3.ZERO))
		var delta: Vector3 = bv - av
		var horiz := Vector2(delta.x, delta.z)
		var seg_len: float = horiz.length()
		if seg_len < eff_spacing * 0.9:
			continue
		var dir2: Vector2 = horiz / seg_len
		var right2 := Vector2(-dir2.y, dir2.x)
		var road_yaw: float = atan2(dir2.x, dir2.y)
		var half_w: float = float(r.get("half_width_m", float(r.get("width_m", 6.0)) * 0.5))
		var steps: int = maxi(1, int(floor(seg_len / eff_spacing)))
		var road_id: String = str(r.get("road_id", "road_%d" % seg_idx))

		for si: int in range(steps):
			var t: float = (float(si) + 0.5) / float(steps)
			var base_p: Vector3 = av.lerp(bv, t)
			var side_sign: float = 1.0 if ((si + seg_idx) % 2 == 0) else -1.0
			var lat_off: float = half_w + lerpf(sh_min + 0.5, minf(sh_max, sh_min + 2.4), _hash_float01(seed, seg_idx * 97 + si, 3))
			var wx: float = base_p.x + right2.x * side_sign * lat_off
			var wz: float = base_p.z + right2.y * side_sign * lat_off
			var wy: float = guard.sample_ground_y(wx, wz, base_p.y)
			if absf(wy - base_p.y) > 2.2:
				continue
			if not guard.is_clear(wx, wy, wz, 0.9, 3.2, 0.65, 0.25, false):
				continue
			var pick_u: float = _hash_float01(seed, seg_idx * 131 + si, 7)
			var aid: String = garden_id if pick_u < hedge_ratio * 0.65 else (lantern_id if pick_u < 0.78 else furn_id)
			var rtag: String = "road_verge_planter" if aid == garden_id else ("road_verge_lantern" if aid == lantern_id else "road_verge_furniture")
			out.append(_make_placement(
				aid,
				Vector3(wx, wy, wz),
				road_yaw + (PI * 0.5 if side_sign > 0.0 else -PI * 0.5),
				rtag,
				{
					"road_id": road_id,
					"anchor_kind": "road_verge",
					"is_primary_anchor": true,
					"footprint_m": 1.8,
				}
			))
			guard.add_placed(wx, wy, wz, 0.95, 3.2, true)
		seg_idx += 1

	return out


## Finds the closest fronting road segment to `pt_xz` (preferring same elevation)
## and returns exact tangent-aligned yaw angles so compounds and infill buildings
## align strictly orthogonally (`<= 5 deg`, exact `0 deg`) to adjacent streets.
static func nearest_road_tangent_info(
	pt_xz: Vector2,
	ref_y: float,
	roads: Array
) -> Dictionary:
	var best_found: bool = false
	var best_dist: float = INF
	var best_tan := Vector2(1.0, 0.0)
	var best_proj := Vector2.ZERO
	var best_rid: String = ""
	var best_hw: float = 4.0

	for pass_idx: int in range(2):
		for r_raw: Variant in roads:
			if not (r_raw is Dictionary):
				continue
			var r: Dictionary = r_raw as Dictionary
			var av: Vector3 = _SpatialGuard._as_v3(r.get("a", Vector3.ZERO))
			var bv: Vector3 = _SpatialGuard._as_v3(r.get("b", Vector3.ZERO))
			if pass_idx == 0 and minf(absf(av.y - ref_y), absf(bv.y - ref_y)) > 6.5:
				continue
			var a2 := Vector2(av.x, av.z)
			var b2 := Vector2(bv.x, bv.z)
			var ab: Vector2 = b2 - a2
			var l2: float = ab.length_squared()
			if l2 < 1e-4:
				continue
			var t: float = clampf((pt_xz - a2).dot(ab) / l2, 0.0, 1.0)
			var proj: Vector2 = a2 + ab * t
			var d: float = pt_xz.distance_to(proj)
			if d < best_dist:
				best_found = true
				best_dist = d
				best_tan = ab / sqrt(l2)
				best_proj = proj
				best_rid = str(r.get("road_id", ""))
				best_hw = float(r.get("half_w", r.get("half_width_m", float(r.get("width_m", 6.0)) * 0.5)))
		if best_found:
			break

	if not best_found:
		return {
			"found": false,
			"road_id": "",
			"dist_m": INF,
			"tangent_xz": Vector2(1.0, 0.0),
			"road_yaw_rad": 0.0,
			"facing_road_yaw_rad": 0.0,
			"road_half_w": 0.0,
		}

	var road_yaw: float = atan2(best_tan.x, best_tan.y)
	var perp_l := Vector2(-best_tan.y, best_tan.x)
	var to_pt: Vector2 = pt_xz - best_proj
	var side_sign: float = 1.0 if to_pt.dot(perp_l) >= 0.0 else -1.0
	var inward_to_road: Vector2 = -perp_l * side_sign
	var facing_road_yaw: float = atan2(inward_to_road.x, inward_to_road.y)
	return {
		"found": true,
		"road_id": best_rid,
		"dist_m": best_dist,
		"tangent_xz": best_tan,
		"road_yaw_rad": road_yaw,
		"facing_road_yaw_rad": facing_road_yaw,
		"road_half_w": best_hw,
	}


## Returns exact orthogonal alignment error in degrees `[0, 45]` between `yaw_rad`
## and a road segment's horizontal tangent vector (0 deg = parallel or perpendicular).
static func angular_orthogonal_error_deg(yaw_rad: float, tangent_xz: Vector2) -> float:
	if tangent_xz.length_squared() < 1e-8:
		return 0.0
	var tn: Vector2 = tangent_xz.normalized()
	var road_yaw: float = atan2(tn.x, tn.y)
	var delta: float = wrapf(yaw_rad - road_yaw, -PI * 0.25, PI * 0.25)
	return absf(rad_to_deg(delta))


# ============================================================================
# 2B. Oriented Walled Parcels / Compounds ("小区", Sanctuary & Market Blocks)
# ============================================================================

# L124 Acropolis outer-terrace micro-prop spatial safety invariants.
const _TERRACE_RIM_INSET_MIN_M: float = 0.8
const _GATE_AND_STAIR_CLEARANCE_M: float = 1.6
const _FLAGSHIP_CORRIDOR_CLEARANCE_M: float = 6.5
const _MICRO_PROP_FLATNESS_MAX_DELTA_M: float = 0.35
const _MICRO_PROP_SHADOW_CULL_M: float = 25.0
const _MICRO_PROP_VIS_RANGE_M: float = 150.0
const _MICRO_PROP_MIN_RADIUS_M: float = 0.38
const _MICRO_PROP_MIN_HEIGHT_M: float = 0.85
const _MICRO_PROP_DEFAULT_HEIGHT_M: float = 1.8


static func _is_outer_terrace_band(tier_cls: String, dist_id: String) -> bool:
	var low_tier: String = tier_cls.to_lower()
	var low_dist: String = dist_id.to_lower()
	return (
		low_tier == "citadel"
		or low_dist.contains("acropolis")
		or low_dist.contains("citadel")
		or low_dist.contains("sanctuary")
		or low_dist.contains("rampart")
		or low_dist.contains("keep")
		or low_dist.contains("reservoir")
	)


static func _is_planter_sized_asset(asset_id: String) -> bool:
	var low: String = asset_id.to_lower()
	if low.is_empty() or _is_excluded_dry_asset(asset_id):
		return false
	for block_tok: String in ["balustrade", "arcade", "colonnade", "seawall", "shophouse", "watchtower", "atelier", "manor", "rowhouse", "cabin", "cottage", "tavern", "hall"]:
		if low.contains(block_tok):
			return false
	for ok_tok: String in ["planter", "hedgebox", "bloom", "herb", "shrub", "treepit", "collar", "flower", "juniper"]:
		if low.contains(ok_tok):
			return true
	return false


static func _is_small_lantern_asset(asset_id: String) -> bool:
	var low: String = asset_id.to_lower()
	if low.is_empty() or _is_excluded_dry_asset(asset_id):
		return false
	for block_tok: String in ["arch", "colonnade", "tower", "bridge", "shophouse"]:
		if low.contains(block_tok):
			return false
	for ok_tok: String in ["bollard", "lamp", "lantern", "brazier", "fire_bowl"]:
		if low.contains(ok_tok):
			return true
	return false


static func _is_stair_segment(road_id: String) -> bool:
	var low: String = road_id.to_lower()
	return low.contains("stair") or low.contains("ascent") or low.contains("ramp") or low.contains("step")


static func _micro_prop_metrics(asset_id: String, kind: String, scale_f: float) -> Dictionary:
	var low: String = asset_id.to_lower()
	var base_r: float = 0.85
	var base_h: float = 1.65
	if kind == "lantern":
		if low.contains("bollard") or low.contains("brazier") or low.contains("fire_bowl"):
			base_r = 0.44
			base_h = 1.65
		else:
			base_r = 0.78
			base_h = 3.10
	elif kind == "bench":
		if low.contains("table"):
			base_r = 1.15
			base_h = 1.35
		elif low.contains("shaded"):
			base_r = 1.35
			base_h = 2.45
		else:
			base_r = 0.96
			base_h = 1.65
	elif kind == "planter_box":
		if low.contains("hedgebox"):
			base_r = 1.48
			base_h = 1.10
		elif low.contains("pair") or low.contains("claypot"):
			base_r = 0.62
			base_h = 0.95
		else:
			base_r = 1.10
			base_h = 1.80
	elif kind == "bloom_bed":
		if low.contains("shrub"):
			base_r = 1.18
			base_h = 1.60
		elif low.contains("collar") or low.contains("grille"):
			base_r = 1.05
			base_h = 1.40
		else:
			base_r = 1.12
			base_h = 1.85
	elif kind == "sapling_collar":
		if low.contains("collar") or low.contains("grille"):
			base_r = 1.05
			base_h = 1.60
		else:
			base_r = 1.12
			base_h = 1.85
	return {
		"r": maxf(_MICRO_PROP_MIN_RADIUS_M, base_r * scale_f),
		"h": maxf(_MICRO_PROP_MIN_HEIGHT_M, base_h * scale_f),
	}


static func _resolve_micro_dressing_palette(
	pool: PackedStringArray,
	culture_archetype: StringName,
	asset_roles: Dictionary
) -> Dictionary:
	var wall_picks: Array[String] = pick_resident_assets_for_role(pool, "enclosure_wall", culture_archetype, 1, {}, asset_roles)
	var garden_picks: Array[String] = pick_resident_assets_for_role(pool, "walled_garden", culture_archetype, 2, {}, asset_roles)
	var beacon_picks: Array[String] = pick_resident_assets_for_role(pool, "threshold_beacon", culture_archetype, 1, {}, asset_roles)
	var furn_picks: Array[String] = pick_resident_assets_for_role(pool, "verge_furniture", culture_archetype, 1, {}, asset_roles)

	var fallback_id: String = ""
	for candidate_id: String in pool:
		var clean_c: String = candidate_id.strip_edges()
		if not clean_c.is_empty():
			fallback_id = clean_c
			break

	var wall_id: String = wall_picks[0].strip_edges() if (not wall_picks.is_empty() and not wall_picks[0].strip_edges().is_empty()) else fallback_id
	var sapling_id: String = garden_picks[0].strip_edges() if (not garden_picks.is_empty() and not garden_picks[0].strip_edges().is_empty()) else ""
	if sapling_id.is_empty():
		for candidate_id: String in pool:
			if _is_planter_sized_asset(candidate_id):
				sapling_id = candidate_id
				break
	if sapling_id.is_empty():
		sapling_id = wall_id if not wall_id.is_empty() else fallback_id

	var planter_box_id: String = ""
	if _is_planter_sized_asset(wall_id):
		planter_box_id = wall_id
	elif garden_picks.size() >= 2 and _is_planter_sized_asset(garden_picks[1]):
		planter_box_id = garden_picks[1]
	else:
		for candidate_id: String in pool:
			if candidate_id != sapling_id and _is_planter_sized_asset(candidate_id):
				planter_box_id = candidate_id
				break
		if planter_box_id.is_empty():
			for candidate_id: String in pool:
				if _is_planter_sized_asset(candidate_id):
					planter_box_id = candidate_id
					break
	if planter_box_id.is_empty():
		planter_box_id = sapling_id if not sapling_id.is_empty() else fallback_id

	# Prefer a distinct flowering/herb/shrub bed over reusing planter_box_id or sapling_id.
	var bloom_id: String = ""
	for candidate_id: String in pool:
		if candidate_id == planter_box_id or candidate_id == sapling_id:
			continue
		var low_c: String = candidate_id.to_lower()
		if _is_planter_sized_asset(candidate_id) and (low_c.contains("bloom") or low_c.contains("flower") or low_c.contains("herb") or low_c.contains("shrub") or low_c.contains("juniper")):
			bloom_id = candidate_id
			break
	if bloom_id.is_empty():
		for candidate_id: String in pool:
			if candidate_id != planter_box_id and candidate_id != sapling_id and _is_planter_sized_asset(candidate_id):
				bloom_id = candidate_id
				break
	if bloom_id.is_empty():
		for candidate_id: String in garden_picks:
			if candidate_id != planter_box_id and _is_planter_sized_asset(candidate_id):
				bloom_id = candidate_id
				break
	if bloom_id.is_empty():
		bloom_id = planter_box_id if _is_planter_sized_asset(planter_box_id) else (sapling_id if not sapling_id.is_empty() else fallback_id)

	var bench_id: String = furn_picks[0].strip_edges() if (not furn_picks.is_empty() and not furn_picks[0].strip_edges().is_empty()) else (sapling_id if not sapling_id.is_empty() else fallback_id)
	var beacon_id: String = beacon_picks[0].strip_edges() if (not beacon_picks.is_empty() and not beacon_picks[0].strip_edges().is_empty()) else fallback_id
	var lantern_id: String = beacon_id if _is_small_lantern_asset(beacon_id) else ""
	if lantern_id.is_empty():
		for candidate_id: String in pool:
			if _is_small_lantern_asset(candidate_id):
				lantern_id = candidate_id
				break
	if lantern_id.is_empty():
		lantern_id = sapling_id if not sapling_id.is_empty() else (beacon_id if not beacon_id.is_empty() else fallback_id)
	return {
		"sapling_collar_id": sapling_id,
		"bloom_bed_id": bloom_id,
		"planter_box_id": planter_box_id,
		"bench_id": bench_id,
		"lantern_id": lantern_id,
	}


static func _check_micro_prop_site_safe(
	guard: _SpatialGuard,
	wx: float,
	wz: float,
	poly: PackedVector2Array,
	ref_y: float,
	rad_m: float,
	h_m: float,
	pending_boxes: Array[Dictionary],
	gate_exclusions: Array[Dictionary] = [],
	extra_clear_m: float = 0.25
) -> Dictionary:
	var pt2 := Vector2(wx, wz)
	if not _point_in_polygon(pt2, poly):
		return {"ok": false}
	if _point_to_polygon_edge_dist(pt2, poly) < _TERRACE_RIM_INSET_MIN_M + rad_m:
		return {"ok": false}
	var wy: float = guard.sample_ground_y(wx, wz, ref_y)
	if absf(wy - ref_y) > 1.2:
		return {"ok": false}
	# Ensure all 4 cardinal rim samples lie flush on the same terrace slab (no cliff overhang).
	var ring_d: float = rad_m + 0.45
	for ring_off: Vector2 in [Vector2(ring_d, 0.0), Vector2(-ring_d, 0.0), Vector2(0.0, ring_d), Vector2(0.0, -ring_d)]:
		var ry: float = guard.sample_ground_y(wx + ring_off.x, wz + ring_off.y, wy)
		if absf(ry - wy) > _MICRO_PROP_FLATNESS_MAX_DELTA_M:
			return {"ok": false}
	# Enforce >= 1.6m clearance from stair/ascent segments and their landing endpoints.
	for r: Dictionary in guard.roads:
		if not _is_stair_segment(str(r.get("road_id", ""))):
			continue
		var av: Vector3 = r["a"] as Vector3
		var bv: Vector3 = r["b"] as Vector3
		var hw: float = float(r.get("half_w", 0.0))
		if absf(wy - av.y) <= 4.5 or absf(wy - bv.y) <= 4.5:
			var req_stair: float = hw + _GATE_AND_STAIR_CLEARANCE_M + rad_m
			if _point_dist_to_segment_sq(pt2, Vector2(av.x, av.z), Vector2(bv.x, bv.z)) < req_stair * req_stair:
				return {"ok": false}
		if absf(wy - av.y) <= 4.5 and pt2.distance_to(Vector2(av.x, av.z)) < hw + _GATE_AND_STAIR_CLEARANCE_M + rad_m:
			return {"ok": false}
		if absf(wy - bv.y) <= 4.5 and pt2.distance_to(Vector2(bv.x, bv.z)) < hw + _GATE_AND_STAIR_CLEARANCE_M + rad_m:
			return {"ok": false}
	# Enforce >= 6.5m clearance capsule around Grand Flagship Hall portal corridors.
	for dw: Dictionary in guard.doorways:
		var orig: Vector3 = dw["origin"] as Vector3
		if absf(wy - orig.y) > 4.8:
			continue
		var dir2: Vector2 = dw["dir_xz"] as Vector2
		var depth_m: float = float(dw["depth_m"])
		var req_portal: float = maxf(float(dw["half_w"]) + 0.6, _FLAGSHIP_CORRIDOR_CLEARANCE_M) + rad_m
		var orig2 := Vector2(orig.x, orig.z)
		var end2: Vector2 = orig2 + dir2 * depth_m
		if _point_dist_to_segment_sq(pt2, orig2, end2) < req_portal * req_portal:
			return {"ok": false}
	# Enforce >= 1.6m clearance from known compound entrance gateways.
	for gex: Dictionary in gate_exclusions:
		var gy_ex: float = float(gex.get("y", wy))
		if absf(wy - gy_ex) > 4.0:
			continue
		var ga := Vector2(float(gex["ax"]), float(gex["az"]))
		var gb := Vector2(float(gex["bx"]), float(gex["bz"]))
		var req_gate: float = float(gex.get("clear_m", _GATE_AND_STAIR_CLEARANCE_M)) + rad_m
		if _point_dist_to_segment_sq(pt2, ga, gb) < req_gate * req_gate:
			return {"ok": false}
	if not guard.is_clear(wx, wy, wz, rad_m, h_m, 0.55, 1.0, false):
		return {"ok": false}
	for pb_box: Dictionary in pending_boxes:
		var d_self: float = Vector2(wx - float(pb_box["x"]), wz - float(pb_box["z"])).length()
		if d_self < rad_m + float(pb_box["r"]) + extra_clear_m:
			return {"ok": false}
	return {"ok": true, "y": wy}


static func _make_micro_dressing_placement(
	asset_id: String,
	pos: Vector3,
	yaw_rad: float,
	role: String,
	scale_f: float,
	rad_m: float,
	extra: Dictionary,
	height_m: float = _MICRO_PROP_DEFAULT_HEIGHT_M
) -> Dictionary:
	var meta: Dictionary = extra.duplicate(false)
	meta["is_primary_anchor"] = false
	meta["is_micro_prop"] = true
	meta["terrace_fine_dressing"] = true
	meta["cast_shadow"] = false
	meta["shadow_cull_distance_m"] = _MICRO_PROP_SHADOW_CULL_M
	meta["visibility_range_end_m"] = _MICRO_PROP_VIS_RANGE_M
	meta["footprint_m"] = snappedf(rad_m * 2.0, 0.01)
	meta["height_m"] = snappedf(maxf(_MICRO_PROP_MIN_HEIGHT_M, height_m), 0.01)
	return _make_placement(
		asset_id,
		pos,
		yaw_rad,
		role,
		meta,
		Vector3(scale_f, scale_f, scale_f)
	)


static func _build_compound_micro_dressing(
	guard: _SpatialGuard,
	comp_xform: Transform3D,
	cy: float,
	yaw_rad: float,
	hw: float,
	hd: float,
	poly: PackedVector2Array,
	comp_id: String,
	comp_type: String,
	dist_id: String,
	tier_cls: String,
	road_id: String,
	road_tan: Vector2,
	has_road: bool,
	is_outer_terrace: bool,
	palette: Dictionary,
	seed: int,
	comp_idx: int,
	pending_boxes: Array[Dictionary]
) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var sapling_id: String = str(palette["sapling_collar_id"])
	var bloom_id: String = str(palette["bloom_bed_id"])
	var planter_id: String = str(palette["planter_box_id"])
	var bench_id: String = str(palette["bench_id"])
	var lantern_id: String = str(palette["lantern_id"])

	# Gate approach corridor segment inside compound local space -> world space.
	var gate_a3: Vector3 = comp_xform * Vector3(0.0, 0.0, hd - 2.6)
	var gate_b3: Vector3 = comp_xform * Vector3(0.0, 0.0, hd + 6.0)
	var local_gates: Array[Dictionary] = [{
		"ax": gate_a3.x, "az": gate_a3.z,
		"bx": gate_b3.x, "bz": gate_b3.z,
		"y": cy,
		"clear_m": _GATE_AND_STAIR_CLEARANCE_M,
	}]

	var slots: Array[Dictionary] = []
	# Interior courtyard garden & micro-prop rhythm (orthogonal yaws -> 0 deg road error).
	slots.append({"xz": Vector2(-(hw - 3.4), hd - 2.4), "lyaw": 0.0, "aid": planter_id, "kind": "planter_box", "role": "compound_courtyard_planter", "sc": 0.80, "prob": 1.0})
	slots.append({"xz": Vector2(hw - 3.4, hd - 2.4), "lyaw": 0.0, "aid": planter_id, "kind": "planter_box", "role": "compound_courtyard_planter", "sc": 0.80, "prob": 1.0})
	slots.append({"xz": Vector2(-hw * 0.44, -(hd - 4.3)), "lyaw": 0.0, "aid": bloom_id, "kind": "bloom_bed", "role": "compound_courtyard_bloom_bed", "sc": 0.84, "prob": 0.92})
	slots.append({"xz": Vector2(hw * 0.44, -(hd - 4.3)), "lyaw": 0.0, "aid": bloom_id, "kind": "bloom_bed", "role": "compound_courtyard_bloom_bed", "sc": 0.84, "prob": 0.92})
	slots.append({"xz": Vector2(-3.0, -0.5), "lyaw": PI * 0.5, "aid": lantern_id, "kind": "lantern", "role": "compound_courtyard_lantern_bollard", "sc": 0.96, "prob": 0.90})
	slots.append({"xz": Vector2(3.0, -0.5), "lyaw": -PI * 0.5, "aid": lantern_id, "kind": "lantern", "role": "compound_courtyard_lantern_bollard", "sc": 0.96, "prob": 0.90})
	if comp_type == "sanctuary_precinct":
		slots.append({"xz": Vector2(-4.4, 0.9), "lyaw": PI * 0.5, "aid": bench_id, "kind": "bench", "role": "compound_courtyard_bench", "sc": 0.95, "prob": 1.0})
		slots.append({"xz": Vector2(4.4, 0.9), "lyaw": -PI * 0.5, "aid": bench_id, "kind": "bench", "role": "compound_courtyard_bench", "sc": 0.95, "prob": 1.0})
		slots.append({"xz": Vector2(0.0, -1.6), "lyaw": 0.0, "aid": sapling_id, "kind": "sapling_collar", "role": "compound_courtyard_sapling_collar", "sc": 0.90, "prob": 0.88})
	elif comp_type == "market_block":
		slots.append({"xz": Vector2(0.0, -1.8), "lyaw": 0.0, "aid": bench_id, "kind": "bench", "role": "compound_courtyard_bench", "sc": 0.95, "prob": 0.92})
		slots.append({"xz": Vector2(-2.2, 3.6), "lyaw": 0.0, "aid": bloom_id, "kind": "bloom_bed", "role": "compound_courtyard_bloom_bed", "sc": 0.78, "prob": 0.85})
		slots.append({"xz": Vector2(2.2, 3.6), "lyaw": 0.0, "aid": bloom_id, "kind": "bloom_bed", "role": "compound_courtyard_bloom_bed", "sc": 0.78, "prob": 0.85})
	else:
		slots.append({"xz": Vector2(-4.2, -1.8), "lyaw": PI * 0.5, "aid": sapling_id, "kind": "sapling_collar", "role": "compound_courtyard_sapling_collar", "sc": 0.82, "prob": 0.86})
		slots.append({"xz": Vector2(4.2, -1.8), "lyaw": -PI * 0.5, "aid": sapling_id, "kind": "sapling_collar", "role": "compound_courtyard_sapling_collar", "sc": 0.82, "prob": 0.86})

	# Exterior terrace-border micro-dressing: richest on outer Acropolis/citadel/rampart terraces.
	var outer_boost: float = 1.0 if is_outer_terrace else 0.72
	slots.append({"xz": Vector2(-4.6, hd + 2.2), "lyaw": 0.0, "aid": lantern_id, "kind": "lantern", "role": "compound_outer_lantern_bollard", "sc": 0.98, "prob": 1.0})
	slots.append({"xz": Vector2(4.6, hd + 2.2), "lyaw": 0.0, "aid": lantern_id, "kind": "lantern", "role": "compound_outer_lantern_bollard", "sc": 0.98, "prob": 1.0})
	slots.append({"xz": Vector2(-(hw + 2.25), -0.35), "lyaw": PI * 0.5, "aid": planter_id, "kind": "planter_box", "role": "compound_outer_planter", "sc": 0.90, "prob": 0.92 * outer_boost})
	slots.append({"xz": Vector2(hw + 2.25, -0.35), "lyaw": -PI * 0.5, "aid": planter_id, "kind": "planter_box", "role": "compound_outer_planter", "sc": 0.90, "prob": 0.92 * outer_boost})
	slots.append({"xz": Vector2(-hw * 0.52, -(hd + 2.15)), "lyaw": PI, "aid": bloom_id, "kind": "bloom_bed", "role": "compound_outer_bloom_bed", "sc": 0.92, "prob": 0.90 * outer_boost})
	slots.append({"xz": Vector2(hw * 0.52, -(hd + 2.15)), "lyaw": PI, "aid": bloom_id, "kind": "bloom_bed", "role": "compound_outer_bloom_bed", "sc": 0.92, "prob": 0.90 * outer_boost})
	if is_outer_terrace:
		slots.append({"xz": Vector2(-(hw + 2.05), hd - 2.3), "lyaw": -PI * 0.5, "aid": bench_id, "kind": "bench", "role": "compound_outer_bench", "sc": 0.96, "prob": 0.88})
		slots.append({"xz": Vector2(hw + 2.05, hd - 2.3), "lyaw": PI * 0.5, "aid": bench_id, "kind": "bench", "role": "compound_outer_bench", "sc": 0.96, "prob": 0.88})
		slots.append({"xz": Vector2(-hw * 0.65, hd + 2.15), "lyaw": 0.0, "aid": bloom_id, "kind": "bloom_bed", "role": "compound_outer_bloom_bed", "sc": 0.84, "prob": 0.82})
		slots.append({"xz": Vector2(hw * 0.65, hd + 2.15), "lyaw": 0.0, "aid": bloom_id, "kind": "bloom_bed", "role": "compound_outer_bloom_bed", "sc": 0.84, "prob": 0.82})
		slots.append({"xz": Vector2(0.0, -(hd + 2.25)), "lyaw": PI, "aid": sapling_id, "kind": "sapling_collar", "role": "compound_outer_sapling_collar", "sc": 0.94, "prob": 0.80})

	for si: int in range(slots.size()):
		var sl: Dictionary = slots[si]
		var prob: float = float(sl.get("prob", 1.0))
		if prob < 0.999 and _hash_float01(seed + comp_idx * 173, si, 41) > prob:
			continue
		var aid: String = str(sl["aid"])
		var sc_f: float = float(sl["sc"])
		var met: Dictionary = _micro_prop_metrics(aid, str(sl["kind"]), sc_f)
		var rad_m: float = float(met["r"])
		var h_m: float = float(met["h"])
		var lxz: Vector2 = sl["xz"] as Vector2
		var wp: Vector3 = comp_xform * Vector3(lxz.x, 0.0, lxz.y)
		var check: Dictionary = _check_micro_prop_site_safe(
			guard, wp.x, wp.z, poly, cy, rad_m, h_m, pending_boxes, local_gates, 0.25
		)
		if not bool(check.get("ok", false)):
			continue
		var wy: float = float(check["y"])
		var world_yaw: float = yaw_rad + float(sl["lyaw"])
		var ang_err: float = angular_orthogonal_error_deg(world_yaw, road_tan) if has_road else 0.0
		out.append(_make_micro_dressing_placement(
			aid,
			Vector3(wp.x, wy, wp.z),
			world_yaw,
			str(sl["role"]),
			sc_f,
			rad_m,
			{
				"district_id": dist_id,
				"tier_class": tier_cls,
				"compound_id": comp_id,
				"compound_type": comp_type,
				"aligned_road_id": road_id,
				"road_tangent_xz": [road_tan.x, road_tan.y],
				"angle_error_deg": snappedf(ang_err, 0.01),
				"anchor_kind": "oriented_compound",
			},
			h_m
		))
		pending_boxes.append({"x": wp.x, "y": wy, "z": wp.z, "r": rad_m, "h": h_m})

	return out


## Populates compact, road-orthogonal courtyard garden vignettes and micro-props
## (low stone planter boxes, flowering/herb beds, sapling collars, carved benches,
## and stone lantern bollards) around walled compounds on outer Acropolis/citadel
## and rampart terraces. Uses strictly `allowed_assets` (or `resident_ids`) so
## MultiMesh draw calls stay flat (`<= 8` batches).
static func plan_outer_terrace_fine_dressing(
	bands: Array,
	occupied: Array,
	resident_ids: PackedStringArray,
	culture_archetype: StringName,
	seed: int,
	allowed_assets: Array[String] = [],
	gate_exclusions: Array[Dictionary] = []
) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if bands.is_empty() or resident_ids.is_empty():
		return out

	var guard := _SpatialGuard.new()
	guard.ingest_occupied(occupied)
	var pool: PackedStringArray = PackedStringArray(allowed_assets) if not allowed_assets.is_empty() else resident_ids
	var palette: Dictionary = _resolve_micro_dressing_palette(pool, culture_archetype, guard.asset_roles)
	var sapling_id: String = str(palette["sapling_collar_id"])
	var bloom_id: String = str(palette["bloom_bed_id"])
	var planter_id: String = str(palette["planter_box_id"])
	var bench_id: String = str(palette["bench_id"])
	var lantern_id: String = str(palette["lantern_id"])

	var local_placed: Array[Dictionary] = []
	var total_vignettes: int = 0
	var max_total_vignettes: int = 56
	var max_per_band: int = 16
	var scan_step_m: float = 6.5

	# Prioritize Acropolis/citadel outer terraces before inner rampart shelves.
	var outer_bands: Array[Dictionary] = []
	for bi: int in range(bands.size()):
		if not (bands[bi] is Dictionary):
			continue
		var band: Dictionary = bands[bi] as Dictionary
		var dist_id: String = str(band.get("district_id", band.get("id", "band_%d" % bi)))
		var tier_cls: String = str(band.get("tier_class", "mid"))
		if not _is_outer_terrace_band(tier_cls, dist_id):
			continue
		var poly: PackedVector2Array = _to_poly2(band.get("polygon", null), band.get("bounds_xz", []))
		if poly.size() < 3 or _polygon_area(poly) < 240.0:
			continue
		var band_y: float = float(band.get("y", 0.0))
		var prio: int = 2 if (tier_cls.to_lower() == "citadel" or dist_id.to_lower().contains("acropolis") or dist_id.to_lower().contains("keep") or dist_id.to_lower().contains("reservoir")) else 1
		outer_bands.append({
			"idx": bi,
			"dist_id": dist_id,
			"tier_cls": tier_cls,
			"poly": poly,
			"pb": _polygon_bounds(poly),
			"band_y": band_y,
			"prio": prio,
		})
	outer_bands.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		if int(a["prio"]) != int(b["prio"]):
			return int(a["prio"]) > int(b["prio"])
		if not is_equal_approx(float(a["band_y"]), float(b["band_y"])):
			return float(a["band_y"]) > float(b["band_y"])
		return int(a["idx"]) < int(b["idx"])
	)

	for ob: Dictionary in outer_bands:
		if total_vignettes >= max_total_vignettes:
			break
		var bi: int = int(ob["idx"])
		var dist_id: String = str(ob["dist_id"])
		var tier_cls: String = str(ob["tier_cls"])
		var poly: PackedVector2Array = ob["poly"] as PackedVector2Array
		var pb: Array[float] = ob["pb"] as Array[float]
		var band_y: float = float(ob["band_y"])

		# Score candidate apron pockets that hug existing walled compounds without crowding roads or cliff edges.
		var cands: Array[Dictionary] = []
		var gx: float = pb[0] + 2.5
		while gx <= pb[2] - 2.5:
			var gz: float = pb[1] + 2.5
			while gz <= pb[3] - 2.5:
				var pt2 := Vector2(gx, gz)
				var edge_d: float = _point_to_polygon_edge_dist(pt2, poly)
				if _point_in_polygon(pt2, poly) and edge_d >= _TERRACE_RIM_INSET_MIN_M + 1.1:
					var gy: float = guard.sample_ground_y(gx, gz, band_y)
					if absf(gy - band_y) <= 1.2 and not guard.is_in_water(gx, gz, gy, 2.0):
						var min_anchor_d: float = 999.0
						for a_rec: Dictionary in guard.anchors:
							var ad: float = pt2.distance_to(Vector2(float(a_rec["x"]), float(a_rec["z"]))) - float(a_rec["r"])
							if ad < min_anchor_d:
								min_anchor_d = ad
						if min_anchor_d >= 2.1 and min_anchor_d <= 10.5:
							var t_info: Dictionary = nearest_road_tangent_info(pt2, gy, guard.roads)
							var has_road: bool = bool(t_info["found"])
							var rim_bonus: float = 3.0 if (edge_d >= 2.0 and edge_d <= 6.5) else 0.0
							var jitter: float = _hash_float01(seed + bi * 211, int(gx) * 37 + int(gz), 19) * 1.8
							cands.append({
								"pt": pt2,
								"y": gy,
								"t_info": t_info,
								"has_road": has_road,
								"score": (12.0 - absf(min_anchor_d - 4.2)) + rim_bonus + jitter,
							})
				gz += scan_step_m
			gx += scan_step_m

		cands.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
			return float(a["score"]) > float(b["score"])
		)

		var band_vignettes: int = 0
		var vignette_centers: Array[Vector2] = []
		for ci: int in range(cands.size()):
			if band_vignettes >= max_per_band or total_vignettes >= max_total_vignettes:
				break
			var cand: Dictionary = cands[ci]
			var c_xz: Vector2 = cand["pt"] as Vector2
			var too_close: bool = false
			for prev_c: Vector2 in vignette_centers:
				if c_xz.distance_to(prev_c) < 8.0:
					too_close = true
					break
			if too_close:
				continue

			var cy: float = float(cand["y"])
			var t_info: Dictionary = cand["t_info"] as Dictionary
			var has_road: bool = bool(cand["has_road"])
			var yaw_rad: float = float(t_info["facing_road_yaw_rad"]) if has_road else 0.0
			var road_tan: Vector2 = t_info["tangent_xz"] as Vector2
			var road_id: String = str(t_info["road_id"])
			var vxf := Transform3D(Basis(Vector3.UP, yaw_rad), Vector3(c_xz.x, cy, c_xz.y))

			# Pick one of 3 cohesive micro-vignette archetypes deterministically.
			var vtype: int = _deterministic_hash(seed + bi * 89, ci, 67) % 3
			var v_slots: Array[Dictionary] = []
			if vtype == 0:
				# Garden planter duo: low stone planter box + stepped flowering/herb bed.
				v_slots.append({"xz": Vector2(-1.55, 0.0), "lyaw": 0.0, "aid": planter_id, "kind": "planter_box", "role": "acropolis_terrace_planter_box", "sc": 0.88})
				v_slots.append({"xz": Vector2(1.55, 0.0), "lyaw": 0.0, "aid": bloom_id, "kind": "bloom_bed", "role": "acropolis_terrace_bloom_bed", "sc": 0.86})
			elif vtype == 1:
				# Terrace outlook rest nook: carved bench flanked by a stone lantern bollard.
				v_slots.append({"xz": Vector2(0.0, 0.0), "lyaw": 0.0, "aid": bench_id, "kind": "bench", "role": "acropolis_terrace_bench", "sc": 0.96})
				v_slots.append({"xz": Vector2(2.35, 0.0), "lyaw": 0.0, "aid": lantern_id, "kind": "lantern", "role": "acropolis_terrace_lantern_bollard", "sc": 0.96})
			else:
				# Courtyard sapling collar + companion lantern bollard.
				v_slots.append({"xz": Vector2(0.0, 0.0), "lyaw": 0.0, "aid": sapling_id, "kind": "sapling_collar", "role": "acropolis_terrace_sapling_collar", "sc": 0.90})
				v_slots.append({"xz": Vector2(-2.15, 0.0), "lyaw": 0.0, "aid": lantern_id, "kind": "lantern", "role": "acropolis_terrace_lantern_bollard", "sc": 0.96})

			# Commit vignette items to `guard` after validating the pair so intra-vignette
			# spacing uses `0.25m` while external structures still enforce `0.55m` clearance.
			var v_boxes: Array[Dictionary] = []
			var placed_in_v: int = 0
			for vsl: Dictionary in v_slots:
				var aid: String = str(vsl["aid"])
				var sc_f: float = float(vsl["sc"])
				var met: Dictionary = _micro_prop_metrics(aid, str(vsl["kind"]), sc_f)
				var rad_m: float = float(met["r"])
				var h_m: float = float(met["h"])
				var lxz: Vector2 = vsl["xz"] as Vector2
				var wp: Vector3 = vxf * Vector3(lxz.x, 0.0, lxz.y)
				var chk: Dictionary = _check_micro_prop_site_safe(
					guard, wp.x, wp.z, poly, cy, rad_m, h_m, local_placed, gate_exclusions, 0.25
				)
				if not bool(chk.get("ok", false)):
					continue
				var wy: float = float(chk["y"])
				var wyaw: float = yaw_rad + float(vsl["lyaw"])
				var ang_err: float = angular_orthogonal_error_deg(wyaw, road_tan) if has_road else 0.0
				out.append(_make_micro_dressing_placement(
					aid,
					Vector3(wp.x, wy, wp.z),
					wyaw,
					str(vsl["role"]),
					sc_f,
					rad_m,
					{
						"district_id": dist_id,
						"tier_class": tier_cls,
						"aligned_road_id": road_id,
						"road_tangent_xz": [road_tan.x, road_tan.y],
						"angle_error_deg": snappedf(ang_err, 0.01),
						"anchor_kind": "acropolis_terrace_micro_dressing",
					},
					h_m
				))
				var vbox: Dictionary = {"x": wp.x, "y": wy, "z": wp.z, "r": rad_m, "h": h_m}
				local_placed.append(vbox)
				v_boxes.append(vbox)
				placed_in_v += 1

			for vbox: Dictionary in v_boxes:
				guard.add_placed(float(vbox["x"]), float(vbox["y"]), float(vbox["z"]), float(vbox["r"]), float(vbox["h"]), false)

			if placed_in_v > 0:
				vignette_centers.append(c_xz)
				band_vignettes += 1
				total_vignettes += 1

	return out


## Divides open terrace space (including sparse upper/acropolis & artisan terraces)
## into distinct, road-tangent-aligned walled compound parcels:
##   - `residential_compound` ("小区"): perimeter stone enclosure walls, entrance arch
##     facing the fronting road, inward-facing rowhouse/cottage wings, and a shared
##     central garden courtyard.
##   - `sanctuary_precinct`: stepped courtyard retaining walls, paired colonnade wings,
##     central sanctuary garden focal, and threshold bollards framing grand halls.
##   - `market_block`: organized trading stalls/awnings around a central market court
##     backed by guild/shop wings.
##
## Strictly aligns every compound & building wing within `<= 5 deg` (exact `0 deg`)
## of the nearest road segment tangent, enforces zero road/plaza/doorway/LOS overlap,
## and uses ONLY `allowed_assets` (or `resident_ids`) so MultiMesh budgets stay tight.
static func plan_oriented_compounds(
	bands: Array,
	occupied: Array,
	resident_ids: PackedStringArray,
	culture_archetype: StringName,
	seed: int,
	allowed_assets: Array[String] = []
) -> Array[Dictionary]:
	var compounds_out: Array[Dictionary] = []
	if bands.is_empty() or resident_ids.is_empty():
		return compounds_out

	var guard := _SpatialGuard.new()
	guard.ingest_occupied(occupied)

	var pool: PackedStringArray = PackedStringArray(allowed_assets) if not allowed_assets.is_empty() else resident_ids
	var wall_picks: Array[String] = pick_resident_assets_for_role(pool, "enclosure_wall", culture_archetype, 1, {}, guard.asset_roles)
	var wing_picks: Array[String] = pick_resident_assets_for_role(pool, "secondary_civic", culture_archetype, 1, {}, guard.asset_roles)
	if wing_picks.is_empty():
		wing_picks = pick_resident_assets_for_role(pool, "flanking_wing", culture_archetype, 1, {}, guard.asset_roles)
	var garden_picks: Array[String] = pick_resident_assets_for_role(pool, "walled_garden", culture_archetype, 1, {}, guard.asset_roles)
	var focal_picks: Array[String] = pick_resident_assets_for_role(pool, "courtyard_focal", culture_archetype, 1, {}, guard.asset_roles)
	var beacon_picks: Array[String] = pick_resident_assets_for_role(pool, "threshold_beacon", culture_archetype, 1, {}, guard.asset_roles)
	var stall_picks: Array[String] = pick_resident_assets_for_role(pool, "verge_furniture", culture_archetype, 1, {}, guard.asset_roles)
	var micro_palette: Dictionary = _resolve_micro_dressing_palette(pool, culture_archetype, guard.asset_roles)

	var wall_id: String = wall_picks[0] if not wall_picks.is_empty() else str(pool[0])
	var wing_id: String = wing_picks[0] if not wing_picks.is_empty() else wall_id
	var garden_id: String = garden_picks[0] if not garden_picks.is_empty() else wall_id
	var focal_id: String = focal_picks[0] if not focal_picks.is_empty() else garden_id
	var beacon_id: String = beacon_picks[0] if not beacon_picks.is_empty() else wall_id
	var stall_id: String = stall_picks[0] if not stall_picks.is_empty() else garden_id

	# Prioritize sparse upper citadel/acropolis & artisan terraces first, then mid/lower.
	var ordered_bands: Array[Dictionary] = []
	for bi: int in range(bands.size()):
		if not (bands[bi] is Dictionary):
			continue
		var band: Dictionary = bands[bi] as Dictionary
		var poly: PackedVector2Array = _to_poly2(band.get("polygon", null), band.get("bounds_xz", []))
		var area_m2: float = _polygon_area(poly)
		if poly.size() < 3 or area_m2 < 420.0:
			continue
		var tier_cls: String = str(band.get("tier_class", "mid"))
		var prio: int = 3 if tier_cls == "citadel" else (2 if tier_cls == "artisan" else 1)
		ordered_bands.append({"idx": bi, "band": band, "poly": poly, "area": area_m2, "prio": prio})
	ordered_bands.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var pa: int = int(a["prio"])
		var pb: int = int(b["prio"])
		if pa != pb:
			return pa > pb
		return float(a["area"]) > float(b["area"])
	)

	var max_total_compounds: int = 9
	var placed_total: int = 0

	for entry: Dictionary in ordered_bands:
		if placed_total >= max_total_compounds:
			break
		var band: Dictionary = entry["band"] as Dictionary
		var poly: PackedVector2Array = entry["poly"] as PackedVector2Array
		var bi: int = int(entry["idx"])
		var pb: Array[float] = _polygon_bounds(poly)
		var band_y: float = float(band.get("y", 0.0))
		var dist_id: String = str(band.get("district_id", band.get("id", "band_%d" % bi)))
		var tier_cls: String = str(band.get("tier_class", "mid"))
		var max_per_band: int = 3 if (tier_cls == "citadel" or float(entry["area"]) >= 6000.0) else 2
		var band_placed: int = 0

		# Sample parcel center candidates across the open terrace slab
		var cand_list: Array[Dictionary] = []
		var step_m: float = 15.0
		var gx: float = pb[0] + 12.0
		while gx <= pb[2] - 12.0:
			var gz: float = pb[1] + 12.0
			while gz <= pb[3] - 12.0:
				var pt2 := Vector2(gx, gz)
				if _point_in_polygon(pt2, poly) and _point_to_polygon_edge_dist(pt2, poly) >= 9.0:
					var gy: float = guard.sample_ground_y(gx, gz, band_y)
					if not guard.is_in_water(gx, gz, gy, 3.0):
						var t_info: Dictionary = nearest_road_tangent_info(pt2, gy, guard.roads)
						var rd: float = float(t_info["dist_m"])
						var r_hw: float = float(t_info["road_half_w"])
						# Prefer parcels fronting a road closely (but cleanly outside carriageway+sidewalk!)
						var road_score: float = 0.0
						if bool(t_info["found"]):
							if rd < r_hw + 11.5:
								gz += step_m
								continue
							road_score = maxf(0.0, 120.0 - rd)
						# Measure open clearance from existing anchors so sparse areas get compounds first
						var min_anchor_d: float = 80.0
						for a_rec: Dictionary in guard.anchors:
							var ad: float = pt2.distance_to(Vector2(float(a_rec["x"]), float(a_rec["z"]))) - float(a_rec["r"])
							if ad < min_anchor_d:
								min_anchor_d = ad
						if min_anchor_d >= 9.5:
							cand_list.append({
								"pt": pt2,
								"y": gy,
								"t_info": t_info,
								"score": min_anchor_d * 1.4 + road_score * 0.45 + _hash_float01(seed + bi * 71, int(gx) * 31 + int(gz), 13) * 2.0,
							})
				gz += step_m
			gx += step_m

		cand_list.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
			return float(a["score"]) > float(b["score"])
		)

		for cand: Dictionary in cand_list:
			if band_placed >= max_per_band or placed_total >= max_total_compounds:
				break
			var c_xz: Vector2 = cand["pt"] as Vector2
			var cy: float = float(cand["y"])
			var t_info: Dictionary = cand["t_info"] as Dictionary
			var has_road: bool = bool(t_info["found"])
			var yaw_rad: float = float(t_info["facing_road_yaw_rad"]) if has_road else 0.0
			var road_tan: Vector2 = t_info["tangent_xz"] as Vector2
			var road_id: String = str(t_info["road_id"])

			# Choose semantic compound archetype + SSOT block template for this terrace band
			var comp_type: String = "residential_compound"
			var tmpl_id: String = "residential_courtyard_compound"
			if tier_cls == "citadel" or dist_id.contains("acropolis") or dist_id.contains("sanctuary"):
				comp_type = "sanctuary_precinct" if (band_placed % 2 == 0) else "residential_compound"
				tmpl_id = "sanctuary_precinct_block" if comp_type == "sanctuary_precinct" else "residential_courtyard_compound"
			elif tier_cls == "mid" and (dist_id.contains("market") or dist_id.contains("commercial") or dist_id.contains("quay")):
				comp_type = "market_block" if (band_placed == 0) else "residential_compound"
				tmpl_id = "commercial_frontage_row" if comp_type == "market_block" else "residential_courtyard_compound"

			var tmpl_def: Dictionary = get_block_template(tmpl_id)
			var hw: float = 10.4 if comp_type == "sanctuary_precinct" else 9.6
			var hd: float = 8.8 if comp_type == "sanctuary_precinct" else 8.2
			if tmpl_def.has("footprintM") and tmpl_def["footprintM"] is Array and (tmpl_def["footprintM"] as Array).size() >= 2:
				var tfp: Array = tmpl_def["footprintM"] as Array
				hw = clampf(float(tfp[0]) * 0.34, 8.2, 11.2)
				hd = clampf(float(tfp[1]) * 0.34, 7.2, 9.6)
			var comp_basis := Basis(Vector3.UP, yaw_rad)
			var comp_origin := Vector3(c_xz.x, cy, c_xz.y)
			var comp_xform := Transform3D(comp_basis, comp_origin)

			# Verify all 4 parcel corners lie strictly inside host terrace polygon, dry, and clear of roads/plazas!
			# Fall back to a compact courtyard footprint (7.6x6.8m) on dense pre-compiled terraces.
			var corners_world: Array[Vector2] = []
			var parcel_ok: bool = false
			for scale_try: float in [1.0, 0.78]:
				var try_hw: float = hw * scale_try
				var try_hd: float = hd * scale_try
				var corners_local: Array[Vector2] = [
					Vector2(-try_hw, -try_hd),
					Vector2(try_hw, -try_hd),
					Vector2(try_hw, try_hd),
					Vector2(-try_hw, try_hd),
				]
				var tmp_world: Array[Vector2] = []
				var ok_try: bool = guard.is_clear(c_xz.x, cy, c_xz.y, 4.0 * scale_try, 6.0, 0.65, 1.35, false)
				if ok_try:
					for cl: Vector2 in corners_local:
						var cw: Vector3 = comp_xform * Vector3(cl.x, 0.0, cl.y)
						var cw2 := Vector2(cw.x, cw.z)
						tmp_world.append(cw2)
						if not _point_in_polygon(cw2, poly):
							ok_try = false
							break
						var cgy: float = guard.sample_ground_y(cw.x, cw.z, cy)
						if absf(cgy - cy) > 2.0 or guard.is_in_water(cw.x, cw.z, cgy, 2.0):
							ok_try = false
							break
						# Corners must never touch roads or plazas
						if not guard.is_clear(cw.x, cgy, cw.z, 1.25, 3.6, 0.40, 1.35, false):
							ok_try = false
							break
				if ok_try:
					hw = try_hw
					hd = try_hd
					corners_world = tmp_world
					parcel_ok = true
					break
			if not parcel_ok:
				continue

			# Assemble structured compound blueprint at realistic architectural scale (0.86-0.98, NO toy 0.64x boxes!)
			var comp_id: String = "%s_%s_%d" % [comp_type, dist_id, placed_total]
			var slots: Array[Dictionary] = []
			# 1. Entrance Gatehouse Arch Piers facing fronting road (+hd)
			slots.append({"xz": Vector2(-2.6, hd), "lyaw": 0.0, "aid": beacon_id, "role": "compound_entrance_pier", "rad": 0.95, "h": 3.8, "sc": Vector3(1.05, 1.05, 1.05), "cat": "gate"})
			slots.append({"xz": Vector2(2.6, hd), "lyaw": 0.0, "aid": beacon_id, "role": "compound_entrance_pier", "rad": 0.95, "h": 3.8, "sc": Vector3(1.05, 1.05, 1.05), "cat": "gate"})
			# 2. Continuous Orthogonal 4-sided Perimeter Enclosure Walls (0 / +-90 / 180 deg)
			slots.append({"xz": Vector2(-hw + 2.2, hd), "lyaw": 0.0, "aid": wall_id, "role": "compound_enclosure_wall", "rad": 1.35, "h": 3.4, "sc": Vector3(0.90, 0.88, 0.90), "cat": "wall"})
			slots.append({"xz": Vector2(hw - 2.2, hd), "lyaw": 0.0, "aid": wall_id, "role": "compound_enclosure_wall", "rad": 1.35, "h": 3.4, "sc": Vector3(0.90, 0.88, 0.90), "cat": "wall"})
			slots.append({"xz": Vector2(-hw, hd * 0.35), "lyaw": PI * 0.5, "aid": wall_id, "role": "compound_enclosure_wall", "rad": 1.35, "h": 3.4, "sc": Vector3(0.90, 0.88, 0.90), "cat": "wall"})
			slots.append({"xz": Vector2(hw, hd * 0.35), "lyaw": -PI * 0.5, "aid": wall_id, "role": "compound_enclosure_wall", "rad": 1.35, "h": 3.4, "sc": Vector3(0.90, 0.88, 0.90), "cat": "wall"})
			slots.append({"xz": Vector2(-hw, -hd * 0.42), "lyaw": PI * 0.5, "aid": wall_id, "role": "compound_enclosure_wall", "rad": 1.35, "h": 3.4, "sc": Vector3(0.90, 0.88, 0.90), "cat": "wall"})
			slots.append({"xz": Vector2(hw, -hd * 0.42), "lyaw": -PI * 0.5, "aid": wall_id, "role": "compound_enclosure_wall", "rad": 1.35, "h": 3.4, "sc": Vector3(0.90, 0.88, 0.90), "cat": "wall"})
			slots.append({"xz": Vector2(-hw * 0.48, -hd), "lyaw": PI, "aid": wall_id, "role": "compound_enclosure_wall", "rad": 1.35, "h": 3.4, "sc": Vector3(0.90, 0.88, 0.90), "cat": "wall"})
			slots.append({"xz": Vector2(hw * 0.48, -hd), "lyaw": PI, "aid": wall_id, "role": "compound_enclosure_wall", "rad": 1.35, "h": 3.4, "sc": Vector3(0.90, 0.88, 0.90), "cat": "wall"})

			# 3. Compound Interior Buildings / Wings + Courtyard Gardens/Stalls
			if comp_type == "sanctuary_precinct":
				slots.append({"xz": Vector2(-(hw - 3.0), -0.6), "lyaw": PI * 0.5, "aid": wing_id, "role": "sanctuary_colonnade_wing", "rad": 2.4, "h": 7.2, "sc": Vector3(0.92, 0.94, 0.92), "cat": "wing"})
				slots.append({"xz": Vector2(hw - 3.0, -0.6), "lyaw": -PI * 0.5, "aid": wing_id, "role": "sanctuary_colonnade_wing", "rad": 2.4, "h": 7.2, "sc": Vector3(0.92, 0.94, 0.92), "cat": "wing"})
				slots.append({"xz": Vector2(0.0, -(hd - 3.0)), "lyaw": 0.0, "aid": wing_id, "role": "sanctuary_pavilion", "rad": 2.6, "h": 7.6, "sc": Vector3(0.96, 0.96, 0.96), "cat": "wing"})
				slots.append({"xz": Vector2(0.0, 1.2), "lyaw": 0.0, "aid": focal_id, "role": "sanctuary_courtyard_focal", "rad": 1.35, "h": 3.8, "sc": Vector3.ONE, "cat": "garden"})
				slots.append({"xz": Vector2(-3.0, 2.6), "lyaw": 0.0, "aid": garden_id, "role": "sanctuary_garden_bed", "rad": 1.1, "h": 3.2, "sc": Vector3(0.96, 0.96, 0.96), "cat": "garden"})
				slots.append({"xz": Vector2(3.0, 2.6), "lyaw": 0.0, "aid": garden_id, "role": "sanctuary_garden_bed", "rad": 1.1, "h": 3.2, "sc": Vector3(0.96, 0.96, 0.96), "cat": "garden"})
			elif comp_type == "market_block":
				slots.append({"xz": Vector2(-3.5, -(hd - 3.0)), "lyaw": 0.0, "aid": wing_id, "role": "market_guild_wing", "rad": 2.4, "h": 7.0, "sc": Vector3(0.90, 0.92, 0.90), "cat": "wing"})
				slots.append({"xz": Vector2(3.5, -(hd - 3.0)), "lyaw": 0.0, "aid": wing_id, "role": "market_guild_wing", "rad": 2.4, "h": 7.0, "sc": Vector3(0.90, 0.92, 0.90), "cat": "wing"})
				slots.append({"xz": Vector2(-4.0, 2.0), "lyaw": PI * 0.5, "aid": stall_id, "role": "market_block_stall", "rad": 1.15, "h": 3.0, "sc": Vector3.ONE, "cat": "garden"})
				slots.append({"xz": Vector2(4.0, 2.0), "lyaw": -PI * 0.5, "aid": stall_id, "role": "market_block_stall", "rad": 1.15, "h": 3.0, "sc": Vector3.ONE, "cat": "garden"})
				slots.append({"xz": Vector2(-4.0, -1.5), "lyaw": PI * 0.5, "aid": stall_id, "role": "market_block_stall", "rad": 1.15, "h": 3.0, "sc": Vector3.ONE, "cat": "garden"})
				slots.append({"xz": Vector2(4.0, -1.5), "lyaw": -PI * 0.5, "aid": stall_id, "role": "market_block_stall", "rad": 1.15, "h": 3.0, "sc": Vector3.ONE, "cat": "garden"})
				slots.append({"xz": Vector2(0.0, 0.8), "lyaw": 0.0, "aid": focal_id, "role": "market_court_focal", "rad": 1.25, "h": 3.6, "sc": Vector3.ONE, "cat": "garden"})
			else:
				# `residential_compound` ("小区 / 合院"): inward-facing townhouses at real scale around shared garden!
				slots.append({"xz": Vector2(0.0, -(hd - 3.0)), "lyaw": 0.0, "aid": wing_id, "role": "compound_rowhouse_north", "rad": 2.5, "h": 7.2, "sc": Vector3(0.92, 0.94, 0.92), "cat": "wing"})
				slots.append({"xz": Vector2(-(hw - 3.0), 0.2), "lyaw": PI * 0.5, "aid": wing_id, "role": "compound_rowhouse_west", "rad": 2.3, "h": 6.8, "sc": Vector3(0.88, 0.90, 0.88), "cat": "wing"})
				slots.append({"xz": Vector2(hw - 3.0, 0.2), "lyaw": -PI * 0.5, "aid": wing_id, "role": "compound_rowhouse_east", "rad": 2.3, "h": 6.8, "sc": Vector3(0.88, 0.90, 0.88), "cat": "wing"})
				slots.append({"xz": Vector2(0.0, 1.4), "lyaw": 0.0, "aid": focal_id, "role": "compound_courtyard_garden_focal", "rad": 1.25, "h": 3.6, "sc": Vector3.ONE, "cat": "garden"})
				slots.append({"xz": Vector2(-2.8, 2.6), "lyaw": 0.0, "aid": garden_id, "role": "compound_courtyard_garden", "rad": 1.05, "h": 3.2, "sc": Vector3(0.95, 0.95, 0.95), "cat": "garden"})
				slots.append({"xz": Vector2(2.8, 2.6), "lyaw": 0.0, "aid": garden_id, "role": "compound_courtyard_garden", "rad": 1.05, "h": 3.2, "sc": Vector3(0.95, 0.95, 0.95), "cat": "garden"})
				slots.append({"xz": Vector2(0.0, -1.6), "lyaw": 0.0, "aid": stall_id, "role": "compound_courtyard_bench", "rad": 1.0, "h": 2.6, "sc": Vector3.ONE, "cat": "garden"})

			# Validate sub-placements against strict road/plaza/building/doorway/camera clearance
			var pending_recs: Array[Dictionary] = []
			var pending_boxes: Array[Dictionary] = []
			var wall_cnt: int = 0
			var gate_cnt: int = 0
			var wing_cnt: int = 0
			var garden_cnt: int = 0

			for sl: Dictionary in slots:
				var lxz: Vector2 = sl["xz"] as Vector2
				var wp: Vector3 = comp_xform * Vector3(lxz.x, 0.0, lxz.y)
				var wy: float = guard.sample_ground_y(wp.x, wp.z, cy)
				if absf(wy - cy) > 1.8:
					continue
				if not _point_in_polygon(Vector2(wp.x, wp.z), poly):
					continue
				var rad_m: float = float(sl["rad"])
				var h_m: float = float(sl["h"])
				if not guard.is_clear(wp.x, wy, wp.z, rad_m, h_m, 0.50, 0.95, false):
					continue
				# Also guard against self-overlap among slots inside this compound
				var self_hit: bool = false
				for pb_box: Dictionary in pending_boxes:
					var d_self: float = Vector2(wp.x - float(pb_box["x"]), wp.z - float(pb_box["z"])).length()
					if d_self < rad_m + float(pb_box["r"]) - 0.15:
						self_hit = true
						break
				if self_hit:
					continue

				var world_yaw: float = yaw_rad + float(sl["lyaw"])
				var ang_err: float = angular_orthogonal_error_deg(world_yaw, road_tan) if has_road else 0.0
				pending_recs.append(_make_placement(
					str(sl["aid"]),
					Vector3(wp.x, wy, wp.z),
					world_yaw,
					str(sl["role"]),
					{
						"district_id": dist_id,
						"tier_class": tier_cls,
						"compound_id": comp_id,
						"compound_type": comp_type,
						"aligned_road_id": road_id,
						"road_tangent_xz": [road_tan.x, road_tan.y],
						"angle_error_deg": snappedf(ang_err, 0.01),
						"anchor_kind": "oriented_compound",
						"is_primary_anchor": true,
						"footprint_m": rad_m * 2.0,
					},
					sl["sc"] as Vector3
				))
				pending_boxes.append({"x": wp.x, "y": wy, "z": wp.z, "r": rad_m, "h": h_m})
				match str(sl["cat"]):
					"wall":
						wall_cnt += 1
					"gate":
						gate_cnt += 1
					"wing":
						wing_cnt += 1
					"garden":
						garden_cnt += 1

			if wing_cnt < 1 or (wall_cnt + gate_cnt) < 4 or garden_cnt < 1:
				continue

			# Commit primary compound placements first so walls/gates/wings always win priority.
			for pb_box: Dictionary in pending_boxes:
				guard.add_placed(float(pb_box["x"]), float(pb_box["y"]), float(pb_box["z"]), float(pb_box["r"]), float(pb_box["h"]), true)

			# L124: Deterministic courtyard garden & outer-terrace micro-prop dressing using strictly `pool`.
			var is_outer_terrace: bool = _is_outer_terrace_band(tier_cls, dist_id)
			var dressing_recs: Array[Dictionary] = _build_compound_micro_dressing(
				guard, comp_xform, cy, yaw_rad, hw, hd, poly,
				comp_id, comp_type, dist_id, tier_cls, road_id, road_tan, has_road,
				is_outer_terrace, micro_palette, seed, placed_total, pending_boxes
			)
			for dr: Dictionary in dressing_recs:
				pending_recs.append(dr)
				var dxf: Transform3D = dr["xform"] as Transform3D
				var drad: float = maxf(_MICRO_PROP_MIN_RADIUS_M, float(dr.get("footprint_m", 1.2)) * 0.5)
				var dh_m: float = maxf(_MICRO_PROP_MIN_HEIGHT_M, float(dr.get("height_m", _MICRO_PROP_DEFAULT_HEIGHT_M)))
				guard.add_placed(dxf.origin.x, dxf.origin.y, dxf.origin.z, drad, dh_m, false)

			# Reserve compound interior clearance so subsequent compounds never interpenetrate
			guard.anchors.append({"x": c_xz.x, "z": c_xz.y, "r": maxf(hw, hd) * 0.65})

			var enc_arr: Array = []
			for cw2: Vector2 in corners_world:
				enc_arr.append([snappedf(cw2.x, 0.01), snappedf(cw2.y, 0.01)])
			var comp_ang_err: float = angular_orthogonal_error_deg(yaw_rad, road_tan) if has_road else 0.0
			compounds_out.append({
				"compound_id": comp_id,
				"compound_type": comp_type,
				"template_id": tmpl_id,
				"district_id": dist_id,
				"tier_class": tier_cls,
				"culture_archetype": String(culture_archetype),
				"center_xyz": comp_origin,
				"half_extent_m": [hw, hd],
				"yaw_rad": yaw_rad,
				"aligned_road_id": road_id,
				"road_tangent_xz": [road_tan.x, road_tan.y],
				"angle_error_deg": snappedf(comp_ang_err, 0.01),
				"enclosure_bounds_xz": enc_arr,
				"wall_count": wall_cnt,
				"gate_pier_count": gate_cnt,
				"wing_count": wing_cnt,
				"garden_count": garden_cnt,
				"dressing_count": dressing_recs.size(),
				"placements": pending_recs,
			})
			band_placed += 1
			placed_total += 1

	return compounds_out


# ============================================================================
# 3. 5-Capital Terrace Infill (Guarantees <= 14m Empty Circle + Anchor Density)
# ============================================================================

## Populates mid & upper terraces (plus wide road/quay shoulders) across all
## capitals using ONLY `resident_ids`, capped to `max_new_batches` distinct
## resident GLB archetypes so MultiMesh draw calls stay strictly within budget.
static func infill(
	bands: Array,
	occupied: Array,
	resident_ids: PackedStringArray,
	max_new_batches: int,
	seed: int
) -> Array[Dictionary]:
	var placements_out: Array[Dictionary] = []
	if bands.is_empty() or resident_ids.is_empty():
		return placements_out

	var tcfg: Dictionary = _terrace_cfg()
	var max_empty_r: float = float(tcfg.get("max_empty_circle_radius_m", 14.0))
	var artisan_area_per_anchor: float = float(tcfg.get("artisan_area_per_anchor_m2", 3000.0))
	var citadel_area_per_anchor: float = float(tcfg.get("citadel_area_per_anchor_m2", 5000.0))
	var cfg_max_batches: int = int(tcfg.get("max_new_batches", 8))
	var eff_max_batches: int = clampi(
		max_new_batches if max_new_batches > 0 else cfg_max_batches,
		1,
		maxi(1, cfg_max_batches)
	)

	var guard := _SpatialGuard.new()
	guard.ingest_occupied(occupied)

	# Determine neutral cultural archetype from the bands (defaults cleanly to maritime_harbor).
	var culture: StringName = ARCHETYPE_MARITIME
	for b_raw: Variant in bands:
		if b_raw is Dictionary and (b_raw as Dictionary).has("culture_archetype"):
			var ca_v: Variant = (b_raw as Dictionary)["culture_archetype"]
			if ca_v is StringName and not String(ca_v).is_empty():
				culture = ca_v as StringName
				break
			elif ca_v is String and not (ca_v as String).is_empty():
				culture = StringName(ca_v as String)
				break

	# Curate strictly <= eff_max_batches distinct resident GLB IDs spanning diverse architectural
	# anchor classes (secondary civic buildings, retaining garden walls, planters/trees,
	# courtyard focal statues/fountains, streetlamps/braziers, and street-verge furniture).
	var role_plan: Array[String] = [
		"walled_garden",
		"secondary_civic",
		"enclosure_wall",
		"courtyard_focal",
		"threshold_beacon",
		"verge_furniture",
		"flanking_wing",
		"walled_garden",
	]
	var selected_ids: Array[String] = []
	var selected_set: Dictionary = {}
	var role_to_asset: Dictionary = {}
	for rk: String in role_plan:
		if selected_ids.size() >= eff_max_batches:
			break
		var picks: Array[String] = pick_resident_assets_for_role(resident_ids, rk, culture, 1, selected_set, guard.asset_roles)
		if not picks.is_empty():
			var pid: String = picks[0]
			selected_ids.append(pid)
			selected_set[pid] = true
			if not role_to_asset.has(rk):
				role_to_asset[rk] = pid
	if selected_ids.is_empty():
		return placements_out

	var asset_garden: String = str(role_to_asset.get("walled_garden", selected_ids[0]))
	var asset_civic: String = str(role_to_asset.get("secondary_civic", selected_ids[0]))
	var asset_wall: String = str(role_to_asset.get("enclosure_wall", selected_ids[0]))
	var asset_focal: String = str(role_to_asset.get("courtyard_focal", selected_ids[0]))
	var asset_lantern: String = str(role_to_asset.get("threshold_beacon", selected_ids[0]))
	var asset_verge: String = str(role_to_asset.get("verge_furniture", selected_ids[0]))

	# Phase A: Street / Quay Verge Furnishing along capital roads using strictly `selected_ids`.
	if not guard.roads.is_empty():
		var verge_items: Array[Dictionary] = plan_road_verge(
			guard.roads, occupied, PackedStringArray(selected_ids), culture, seed + 409, selected_ids
		)
		for vi: Dictionary in verge_items:
			var vxf: Transform3D = vi["xform"] as Transform3D
			var vp: Vector3 = vxf.origin
			# Keep road verge strictly inside valid terrace polygons (never floating off edges).
			if not _find_band_for_point(Vector2(vp.x, vp.z), vp.y, bands).is_empty():
				placements_out.append(vi)
				guard.add_placed(vp.x, vp.y, vp.z, 1.0, 3.2, true)

	# Phase A2: Oriented Walled Parcels / Compounds ("小区", Sanctuary Precincts & Market Blocks)
	# dividing open upper/acropolis & artisan terraces into road-aligned walled blocks using
	# strictly `selected_ids` (ZERO extra MultiMesh draw-call batches!).
	var compound_occupied: Array = occupied.duplicate(false)
	for existing_p: Dictionary in placements_out:
		var exf: Transform3D = existing_p["xform"] as Transform3D
		compound_occupied.append({
			"kind": "box",
			"pos": exf.origin,
			"radius": maxf(0.85, float(existing_p.get("footprint_m", 2.0)) * 0.5),
			"height_m": 3.5,
			"is_anchor": true,
		})
	var oriented_compounds: Array[Dictionary] = plan_oriented_compounds(
		bands, compound_occupied, PackedStringArray(selected_ids), culture, seed + 1607, selected_ids
	)
	var compound_gate_exclusions: Array[Dictionary] = []
	for oc: Dictionary in oriented_compounds:
		var oc_bounds: Array = oc.get("enclosure_bounds_xz", []) as Array
		var oc_center: Vector3 = oc.get("center_xyz", Vector3.ZERO) as Vector3
		var oc_he: Array = oc.get("half_extent_m", [9.6, 8.2]) as Array
		var oc_hd: float = float(oc_he[1]) if oc_he.size() >= 2 else 8.2
		var oc_yaw: float = float(oc.get("yaw_rad", 0.0))
		var oc_xf := Transform3D(Basis(Vector3.UP, oc_yaw), oc_center)
		var ga_w: Vector3 = oc_xf * Vector3(0.0, 0.0, oc_hd - 2.6)
		var gb_w: Vector3 = oc_xf * Vector3(0.0, 0.0, oc_hd + 6.0)
		compound_gate_exclusions.append({
			"ax": ga_w.x, "az": ga_w.z, "bx": gb_w.x, "bz": gb_w.z,
			"y": oc_center.y, "clear_m": _GATE_AND_STAIR_CLEARANCE_M,
		})
		for cp_v: Variant in (oc.get("placements", []) as Array):
			if cp_v is Dictionary:
				var cp_d: Dictionary = (cp_v as Dictionary).duplicate(false)
				cp_d["enclosure_bounds_xz"] = oc_bounds
				cp_d["compound_half_extent_m"] = oc_he
				placements_out.append(cp_d)
				var cxf: Transform3D = cp_d["xform"] as Transform3D
				var is_micro: bool = bool(cp_d.get("is_micro_prop", false))
				var crad: float = maxf(_MICRO_PROP_MIN_RADIUS_M if is_micro else 0.9, float(cp_d.get("footprint_m", 2.0)) * 0.5)
				var ch_m: float = maxf(_MICRO_PROP_MIN_HEIGHT_M, float(cp_d.get("height_m", _MICRO_PROP_DEFAULT_HEIGHT_M))) if is_micro else 4.2
				guard.add_placed(cxf.origin.x, cxf.origin.y, cxf.origin.z, crad, ch_m, not is_micro)
				compound_occupied.append({
					"kind": "box",
					"pos": cxf.origin,
					"radius": crad,
					"height_m": ch_m,
					"is_anchor": not is_micro,
				})

	# Phase A3: L124 outer Acropolis/citadel/rampart terrace fine micro-prop & courtyard
	# garden vignettes hugging walled compounds using strictly `selected_ids` (0 extra draw calls!).
	var outer_dressing: Array[Dictionary] = plan_outer_terrace_fine_dressing(
		bands, compound_occupied, PackedStringArray(selected_ids), culture, seed + 2917, selected_ids, compound_gate_exclusions
	)
	for od: Dictionary in outer_dressing:
		placements_out.append(od)
		var oxf: Transform3D = od["xform"] as Transform3D
		var orad: float = maxf(_MICRO_PROP_MIN_RADIUS_M, float(od.get("footprint_m", 1.4)) * 0.5)
		var oh_m: float = maxf(_MICRO_PROP_MIN_HEIGHT_M, float(od.get("height_m", _MICRO_PROP_DEFAULT_HEIGHT_M)))
		guard.add_placed(oxf.origin.x, oxf.origin.y, oxf.origin.z, orad, oh_m, false)

	# Phase B: Iterative Largest-Empty-Circle + Anchor-Density Infill across every terrace band.
	var target_circle_r: float = maxf(6.0, max_empty_r - 2.6)
	var grid_step: float = clampf(target_circle_r * 0.42, 4.2, 5.2)

	for bi: int in range(bands.size()):
		var b_raw: Variant = bands[bi]
		if not (b_raw is Dictionary):
			continue
		var band: Dictionary = b_raw as Dictionary
		var poly: PackedVector2Array = _to_poly2(band.get("polygon", null), band.get("bounds_xz", []))
		if poly.size() < 3:
			continue
		var area_m2: float = _polygon_area(poly)
		if area_m2 < 64.0:
			continue
		var pb: Array[float] = _polygon_bounds(poly)
		var x0: float = pb[0]
		var z0: float = pb[1]
		var x1: float = pb[2]
		var z1: float = pb[3]
		var band_y: float = float(band.get("y", 0.0))
		var dist_id: String = str(band.get("district_id", band.get("id", "band_%d" % bi)))
		var tier_cls: String = str(band.get("tier_class", "mid"))

		var target_area_per_anchor: float = 4000.0
		if tier_cls == "artisan":
			target_area_per_anchor = artisan_area_per_anchor
		elif tier_cls == "citadel":
			target_area_per_anchor = citadel_area_per_anchor
		elif tier_cls == "lower":
			target_area_per_anchor = 4500.0
		var min_anchors_for_area: int = int(ceil(area_m2 / maxf(200.0, target_area_per_anchor)))

		# Collect existing anchors inside or near this band for fast O(N) clearance tracking.
		var band_anchors_x := PackedFloat32Array()
		var band_anchors_z := PackedFloat32Array()
		var band_anchors_r := PackedFloat32Array()
		var inside_anchor_count: int = 0
		var pad_query: float = max_empty_r + 12.0
		for a_rec: Dictionary in guard.anchors:
			var ax: float = float(a_rec["x"])
			var az: float = float(a_rec["z"])
			if ax >= x0 - pad_query and ax <= x1 + pad_query and az >= z0 - pad_query and az <= z1 + pad_query:
				var ar: float = float(a_rec["r"])
				band_anchors_x.append(ax)
				band_anchors_z.append(az)
				band_anchors_r.append(ar)
				if _point_in_polygon(Vector2(ax, az), poly):
					inside_anchor_count += 1

		# Build walkable dry candidate grid inside this terrace polygon (inset 2.5m from perimeter).
		var cell_x := PackedFloat32Array()
		var cell_z := PackedFloat32Array()
		var cell_y := PackedFloat32Array()
		var cell_dist := PackedFloat32Array()
		var cell_blocked := PackedByteArray()

		var gx: float = x0 + 3.0
		while gx <= x1 - 3.0:
			var gz: float = z0 + 3.0
			while gz <= z1 - 3.0:
				var pt := Vector2(gx, gz)
				if _point_in_polygon(pt, poly) and _point_to_polygon_edge_dist(pt, poly) >= 2.6:
					var gy: float = guard.sample_ground_y(gx, gz, band_y)
					if not guard.is_in_water(gx, gz, gy, 2.0):
						var best_d: float = 9999.0
						for ai: int in range(band_anchors_x.size()):
							var dx: float = gx - band_anchors_x[ai]
							var dz: float = gz - band_anchors_z[ai]
							var d: float = sqrt(dx * dx + dz * dz) - band_anchors_r[ai]
							if d < best_d:
								best_d = d
						cell_x.append(gx)
						cell_z.append(gz)
						cell_y.append(gy)
						cell_dist.append(best_d)
						cell_blocked.append(0)
				gz += grid_step
			gx += grid_step

		var n_cells: int = cell_x.size()
		if n_cells == 0:
			continue

		var max_iters: int = maxi(min_anchors_for_area + 24, mini(420, n_cells))
		for iter: int in range(max_iters):
			# Find unblocked cell with maximum empty-circle clearance
			var best_idx: int = -1
			var best_clear: float = -1.0
			for ci: int in range(n_cells):
				if cell_blocked[ci] != 0:
					continue
				if cell_dist[ci] > best_clear:
					best_clear = cell_dist[ci]
					best_idx = ci
			if best_idx < 0:
				break
			var need_area_anchors: bool = (inside_anchor_count < min_anchors_for_area)
			if best_clear <= target_circle_r and not need_area_anchors:
				break
			if best_clear < 3.2:
				break

			var px: float = cell_x[best_idx]
			var pz: float = cell_z[best_idx]
			var py: float = cell_y[best_idx]
			var edge_d: float = _point_to_polygon_edge_dist(Vector2(px, pz), poly)

			# Choose rich architectural anchor type (walled garden, retaining terrace bay,
			# secondary civic building, courtyard fountain/statue, or lantern/verge cluster)
			# aligned strictly orthogonally to the nearest fronting road tangent!
			var h_u: float = _hash_float01(seed + bi * 193, iter, 29)
			var t_inf_infill: Dictionary = nearest_road_tangent_info(Vector2(px, pz), py, guard.roads)
			var base_road_yaw: float = float(t_inf_infill["facing_road_yaw_rad"]) if bool(t_inf_infill["found"]) else 0.0
			var yaw_q: float = base_road_yaw + float(_deterministic_hash(seed + bi * 37, iter, 53) % 4) * (PI * 0.5)
			var infill_road_tan: Vector2 = t_inf_infill["tangent_xz"] as Vector2
			var infill_ang_err: float = angular_orthogonal_error_deg(yaw_q, infill_road_tan) if bool(t_inf_infill["found"]) else 0.0
			var pick_aid: String = asset_garden
			var pick_role: String = "terrace_walled_garden"
			var pick_rad: float = 2.0
			var pick_h: float = 4.2
			var pick_scale := Vector3.ONE

			if edge_d <= 7.5 and h_u < 0.48:
				pick_aid = asset_wall
				pick_role = "terrace_retaining_bay"
				pick_rad = 1.9
				pick_h = 3.4
				pick_scale = Vector3(0.92, 0.90, 0.92)
			elif h_u < 0.68:
				# NEVER drop isolated Monopoly single houses on bare slabs — all buildings
				# live inside multi-building architectural block templates or walled compounds!
				# Remaining compact pockets receive cohesive road-aligned courtyard gardens!
				pick_aid = asset_garden
				pick_role = "terrace_walled_garden"
				pick_rad = 1.8
				pick_h = 4.5
			elif h_u < 0.84:
				pick_aid = asset_focal
				pick_role = "terrace_courtyard_focal"
				pick_rad = 1.6
				pick_h = 3.8
			elif h_u < 0.93:
				pick_aid = asset_lantern
				pick_role = "terrace_lantern_pier"
				pick_rad = 1.0
				pick_h = 4.0
			else:
				pick_aid = asset_verge
				pick_role = "terrace_verge_bench"
				pick_rad = 1.2
				pick_h = 2.4

			var ok_place: bool = guard.is_clear(px, py, pz, pick_rad, pick_h, 0.65, 0.65, false)
			if not ok_place and pick_rad > 1.3:
				# Downgrade gracefully to compact courtyard planter/lantern if building footprint hit LOS/road.
				pick_aid = asset_garden if (iter % 2 == 0) else asset_lantern
				pick_role = "terrace_planter_anchor" if (iter % 2 == 0) else "terrace_lantern_pier"
				pick_rad = 1.0
				pick_h = 3.0
				pick_scale = Vector3(0.86, 0.86, 0.86)
				ok_place = guard.is_clear(px, py, pz, pick_rad, pick_h, 0.45, 0.45, false)
			if not ok_place:
				# Side-step up to +-2.2m if a narrow camera LOS ray or road curb grazed the grid cell center.
				for jit: Vector2 in [Vector2(2.2, 0.0), Vector2(-2.2, 0.0), Vector2(0.0, 2.2), Vector2(0.0, -2.2)]:
					var jx: float = px + jit.x
					var jz: float = pz + jit.y
					if _point_in_polygon(Vector2(jx, jz), poly):
						var jy: float = guard.sample_ground_y(jx, jz, band_y)
						if guard.is_clear(jx, jy, jz, 0.85, 2.8, 0.40, 0.40, false):
							px = jx
							py = jy
							pz = jz
							pick_aid = asset_garden if (iter % 2 == 0) else asset_lantern
							pick_role = "terrace_planter_anchor" if (iter % 2 == 0) else "terrace_lantern_pier"
							pick_rad = 0.85
							pick_h = 2.8
							pick_scale = Vector3(0.84, 0.84, 0.84)
							ok_place = true
							break

			if not ok_place:
				cell_blocked[best_idx] = 1
				continue

			placements_out.append(_make_placement(
				pick_aid,
				Vector3(px, py, pz),
				yaw_q,
				pick_role,
				{
					"district_id": dist_id,
					"tier_class": tier_cls,
					"anchor_kind": pick_role,
					"aligned_road_id": str(t_inf_infill.get("road_id", "")),
					"angle_error_deg": snappedf(infill_ang_err, 0.01),
					"is_primary_anchor": true,
					"footprint_m": pick_rad * 2.0,
				},
				pick_scale
			))
			guard.add_placed(px, py, pz, pick_rad, pick_h, true)
			inside_anchor_count += 1
			cell_blocked[best_idx] = 1

			# Update grid clearances incrementally in O(n_cells).
			for ci: int in range(n_cells):
				var dx: float = cell_x[ci] - px
				var dz: float = cell_z[ci] - pz
				var d: float = sqrt(dx * dx + dz * dz) - pick_rad
				if d < cell_dist[ci]:
					cell_dist[ci] = d

			# Add a companion micro-anchor (lantern or bench/planter) beside secondary civic pavilions
			# so upper terrace anchors read as designed courtyard pockets, not lone props.
			if pick_role == "terrace_secondary_civic":
				var comp_off := Vector2(cos(yaw_q), sin(yaw_q)) * (pick_rad + 2.2)
				var cx2: float = px + comp_off.x
				var cz2: float = pz + comp_off.y
				if _point_in_polygon(Vector2(cx2, cz2), poly):
					var cy2: float = guard.sample_ground_y(cx2, cz2, py)
					if guard.is_clear(cx2, cy2, cz2, 0.95, 3.4, 0.45, 0.55, false):
						var comp_aid: String = asset_lantern if (iter % 2 == 0) else asset_verge
						placements_out.append(_make_placement(
							comp_aid,
							Vector3(cx2, cy2, cz2),
							yaw_q + PI * 0.5,
							"terrace_courtyard_companion",
							{
								"district_id": dist_id,
								"tier_class": tier_cls,
								"anchor_kind": "courtyard_companion",
								"is_primary_anchor": false,
								"footprint_m": 1.6,
							}
						))
						guard.add_placed(cx2, cy2, cz2, 0.95, 3.4, false)

	return placements_out


# ============================================================================
# 4. Terrace Empty-Circle & Anchor-Density Auditor (Used by Tests & Telemetry)
# ============================================================================

static func measure_terrace_coverage(
	bands: Array,
	occupied: Array,
	extra_placements: Array = [],
	sample_step_m: float = 5.5
) -> Dictionary:
	var guard := _SpatialGuard.new()
	guard.ingest_occupied(occupied)
	for p_raw: Variant in extra_placements:
		if not (p_raw is Dictionary):
			continue
		var p: Dictionary = p_raw as Dictionary
		if p.has("placements") and p["placements"] is Array:
			# Also accept compound dictionaries directly.
			for sub_v: Variant in (p["placements"] as Array):
				if sub_v is Dictionary:
					var sxf: Transform3D = (sub_v as Dictionary).get("xform", Transform3D.IDENTITY) as Transform3D
					var srad: float = maxf(0.8, float((sub_v as Dictionary).get("footprint_m", 2.0)) * 0.5)
					guard.add_placed(sxf.origin.x, sxf.origin.y, sxf.origin.z, srad, 4.0, true)
		elif p.has("xform"):
			var xf: Transform3D = p["xform"] as Transform3D
			var prad: float = maxf(0.8, float(p.get("footprint_m", 2.0)) * 0.5)
			guard.add_placed(xf.origin.x, xf.origin.y, xf.origin.z, prad, 4.0, true)

	var per_band: Array[Dictionary] = []
	var global_max_empty_r: float = 0.0
	var artisan_area_sum: float = 0.0
	var artisan_anchor_sum: int = 0
	var citadel_area_sum: float = 0.0
	var citadel_anchor_sum: int = 0

	for bi: int in range(bands.size()):
		var b_raw: Variant = bands[bi]
		if not (b_raw is Dictionary):
			continue
		var band: Dictionary = b_raw as Dictionary
		var poly: PackedVector2Array = _to_poly2(band.get("polygon", null), band.get("bounds_xz", []))
		if poly.size() < 3:
			continue
		var area_m2: float = _polygon_area(poly)
		var pb: Array[float] = _polygon_bounds(poly)
		var band_y: float = float(band.get("y", 0.0))
		var tier_cls: String = str(band.get("tier_class", "mid"))
		var dist_id: String = str(band.get("district_id", band.get("id", "band_%d" % bi)))

		var local_anchors: Array[Dictionary] = []
		var inside_cnt: int = 0
		for a_rec: Dictionary in guard.anchors:
			var ax: float = float(a_rec["x"])
			var az: float = float(a_rec["z"])
			if ax >= pb[0] - 24.0 and ax <= pb[2] + 24.0 and az >= pb[1] - 24.0 and az <= pb[3] + 24.0:
				local_anchors.append(a_rec)
				if _point_in_polygon(Vector2(ax, az), poly):
					inside_cnt += 1

		var max_r: float = 0.0
		var worst_xz := Vector2.ZERO
		var gx: float = pb[0] + 3.0
		while gx <= pb[2] - 3.0:
			var gz: float = pb[1] + 3.0
			while gz <= pb[3] - 3.0:
				var pt := Vector2(gx, gz)
				if _point_in_polygon(pt, poly):
					var gy: float = guard.sample_ground_y(gx, gz, band_y)
					if not guard.is_in_water(gx, gz, gy, 2.0) and not guard.blocks_any_doorway(gx, gz, gy, 1.0):
						# Skip road carriageways & plaza event rings when measuring open terrace empty circles
						var on_road_or_plaza: bool = false
						for r: Dictionary in guard.roads:
							var av: Vector3 = r["a"] as Vector3
							var bv: Vector3 = r["b"] as Vector3
							if absf(gy - 0.5 * (av.y + bv.y)) <= 3.5:
								var hw: float = float(r["half_w"]) + 1.0
								if _point_dist_to_segment_sq(pt, Vector2(av.x, av.z), Vector2(bv.x, bv.z)) < hw * hw:
									on_road_or_plaza = true
									break
						if not on_road_or_plaza:
							for pl: Dictionary in guard.plazas:
								if absf(gy - float(pl["y"])) <= 3.5:
									var pr: float = float(pl["r"]) + 0.5
									if pt.distance_squared_to(Vector2(float(pl["cx"]), float(pl["cz"]))) < pr * pr:
										on_road_or_plaza = true
										break
						if not on_road_or_plaza:
							var min_d: float = 9999.0
							for a_rec: Dictionary in local_anchors:
								var d: float = pt.distance_to(Vector2(float(a_rec["x"]), float(a_rec["z"]))) - float(a_rec["r"])
								if d < min_d:
									min_d = d
							if min_d < 9990.0 and min_d > max_r:
								max_r = min_d
								worst_xz = pt
				gz += sample_step_m
			gx += sample_step_m

		global_max_empty_r = maxf(global_max_empty_r, max_r)
		if tier_cls == "artisan":
			artisan_area_sum += area_m2
			artisan_anchor_sum += inside_cnt
		elif tier_cls == "citadel":
			citadel_area_sum += area_m2
			citadel_anchor_sum += inside_cnt

		per_band.append({
			"id": str(band.get("id", dist_id)),
			"district_id": dist_id,
			"tier_class": tier_cls,
			"area_m2": snappedf(area_m2, 1.0),
			"anchor_count": inside_cnt,
			"area_per_anchor_m2": snappedf(area_m2 / float(maxi(1, inside_cnt)), 1.0),
			"max_empty_circle_radius_m": snappedf(max_r, 0.1),
			"worst_xz": [snappedf(worst_xz.x, 0.1), snappedf(worst_xz.y, 0.1)],
		})

	return {
		"max_empty_circle_radius_m": snappedf(global_max_empty_r, 0.1),
		"artisan_area_m2": snappedf(artisan_area_sum, 1.0),
		"artisan_anchor_count": artisan_anchor_sum,
		"artisan_area_per_anchor_m2": snappedf(artisan_area_sum / float(maxi(1, artisan_anchor_sum)), 1.0) if artisan_area_sum > 0.0 else 0.0,
		"citadel_area_m2": snappedf(citadel_area_sum, 1.0),
		"citadel_anchor_count": citadel_anchor_sum,
		"citadel_area_per_anchor_m2": snappedf(citadel_area_sum / float(maxi(1, citadel_anchor_sum)), 1.0) if citadel_area_sum > 0.0 else 0.0,
		"bands": per_band,
	}


## Additive hook exposing the 144-variant settlement layout taxonomy directly on
## `SeedTerracePlan` without perturbing existing capital masterplan digests.
static func select_and_instantiate_settlement_variant(
	scale_tier: String,
	region_biome: String,
	faction_culture: String,
	seed_value: int,
	origin: Vector3,
	yaw_rad: float,
	exclude_ids: Array = [],
	ground_sampler: Callable = Callable()
) -> Dictionary:
	var variant: Dictionary = LayoutTemplateLibrary.select_settlement_variant(
		scale_tier,
		region_biome,
		faction_culture,
		seed_value,
		exclude_ids
	)
	var template_id: String = str(variant.get("template_id", ""))
	if template_id.is_empty():
		return {"ok": false, "error": "no_settlement_variant", "placements": []}
	var instantiated: Dictionary = LayoutTemplateLibrary.instantiate_layout_spec(
		template_id,
		origin,
		yaw_rad,
		ground_sampler
	)
	instantiated["variant"] = variant
	return instantiated
