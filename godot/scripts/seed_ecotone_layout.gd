extends RefCounted

const CELL_M := 128
const CLIMATE_STEP_M := 32.0
const BIOMES := ["coastal_bay", "whispering_forest", "highland_steppe", "alpine_snowpeak",
	"terracotta_canyon", "marsh_fen", "wildflower_meadow", "basalt_gorge"]
# Occupancy follows climate and physical height. Species availability and
# rarity are independent of this world-space density field.
const CANOPY_DENSITY := [0.20, 0.64, 0.17, 0.28, 0.06, 0.26, 0.26, 0.03]
const UNDERSTORY_DENSITY := [0.29, 0.37, 0.34, 0.18, 0.22, 0.47, 0.60, 0.12]
const WORLD_ATLAS_PATH := "res://data/world_atlas_v1.json"
const CLUSTER_SCALE_MIN := 0.62
const CLUSTER_SCALE_MAX := 1.24
const CLUSTER_SCALE_CANOPY_MAX := 1.78
const SILVERWOOD_CAPITAL_CENTER := Vector2(4360.0, -2020.0)
const SILVERWOOD_SHRINE_RADIUS_M := 360.0
const SILVERWOOD_SHRINE_GLADES: Array[Vector2] = [
	Vector2(3820.0, -1840.0),
	Vector2(5050.0, -2520.0),
]
const SHOT04_EVERGREEN_GUARD_MIN := Vector2(2050.0, -1500.0)
const SHOT04_EVERGREEN_GUARD_MAX := Vector2(3020.0, -600.0)
const TRANSITION_PAIR_IDS: Array[String] = [
	"forest_meadow",
	"foothill_alpine",
	"desert_scrub",
	"coast_wetland",
	"cinder_ash_steppe",
]
const TRANSITION_PAIRS: Dictionary = {
	"forest_meadow": {
		"pair_id": "forest_meadow",
		"biomes_a": ["whispering_forest", "forest", "emerald_forest"],
		"biomes_b": ["wildflower_meadow", "meadow", "highland_steppe"],
		"edge_scatter_kind": "moss_log_fern",
		"canopy_taper": 0.24,
		"clump_cell_m": 44.0,
	},
	"foothill_alpine": {
		"pair_id": "foothill_alpine",
		"biomes_a": ["highland_steppe", "foothill", "whispering_forest"],
		"biomes_b": ["alpine_snowpeak", "alpine", "highland_alpine"],
		"edge_scatter_kind": "alpine_scree",
		"canopy_taper": 0.32,
		"clump_cell_m": 40.0,
	},
	"desert_scrub": {
		"pair_id": "desert_scrub",
		"biomes_a": ["terracotta_canyon", "desert", "red_mesa", "arid_desert"],
		"biomes_b": ["highland_steppe", "oasis", "scrub", "wildflower_meadow", "steppe_grassland"],
		"edge_scatter_kind": "oasis_scrub_rock",
		"canopy_taper": 0.26,
		"clump_cell_m": 52.0,
	},
	"coast_wetland": {
		"pair_id": "coast_wetland",
		"biomes_a": ["coastal_bay", "coast", "coastal_harbor"],
		"biomes_b": ["marsh_fen", "wetland", "wildflower_meadow"],
		"edge_scatter_kind": "coastal_driftwood_reed",
		"canopy_taper": 0.22,
		"clump_cell_m": 38.0,
	},
	"cinder_ash_steppe": {
		"pair_id": "cinder_ash_steppe",
		"biomes_a": ["basalt_gorge", "cinder", "volcanic_ash", "obsidian"],
		"biomes_b": ["highland_steppe", "terracotta_canyon", "ash_steppe", "steppe_grassland"],
		"edge_scatter_kind": "cinder_ash_basalt",
		"canopy_taper": 0.30,
		"clump_cell_m": 46.0,
	},
}
const _ECOTONE_BIOME_ALIASES: Dictionary = {
	"coastal_bay": "coastal_bay",
	"coastal_harbor": "coastal_bay",
	"coastal_saltmarsh_harbor": "coastal_bay",
	"coast": "coastal_bay",
	"coastal": "coastal_bay",
	"harbor": "coastal_bay",
	"bay": "coastal_bay",
	"whispering_forest": "whispering_forest",
	"forest": "whispering_forest",
	"emerald_forest": "whispering_forest",
	"birch_sunlit_grove": "whispering_forest",
	"ancient_dense_pinewood": "whispering_forest",
	"woods": "whispering_forest",
	"sylvan": "whispering_forest",
	"highland_steppe": "highland_steppe",
	"foothill": "highland_steppe",
	"steppe": "highland_steppe",
	"steppe_grassland": "highland_steppe",
	"steppe_windgrass_plateau": "highland_steppe",
	"highland_windswept_larch": "highland_steppe",
	"scrub": "highland_steppe",
	"ash_steppe": "highland_steppe",
	"grassland": "highland_steppe",
	"prairie": "highland_steppe",
	"alpine_snowpeak": "alpine_snowpeak",
	"alpine": "alpine_snowpeak",
	"highland_alpine": "alpine_snowpeak",
	"alpine_frost_ridge": "alpine_snowpeak",
	"snowpeak": "alpine_snowpeak",
	"tundra": "alpine_snowpeak",
	"mountain": "alpine_snowpeak",
	"terracotta_canyon": "terracotta_canyon",
	"desert": "terracotta_canyon",
	"red_mesa": "terracotta_canyon",
	"arid_desert": "terracotta_canyon",
	"amber_canyon_badlands": "terracotta_canyon",
	"canyon": "terracotta_canyon",
	"oasis": "terracotta_canyon",
	"badlands": "terracotta_canyon",
	"marsh_fen": "marsh_fen",
	"wetland": "marsh_fen",
	"marsh": "marsh_fen",
	"fen": "marsh_fen",
	"mist_marsh": "marsh_fen",
	"mistfen_willow_mire": "marsh_fen",
	"mire": "marsh_fen",
	"wildflower_meadow": "wildflower_meadow",
	"meadow": "wildflower_meadow",
	"alluvial": "wildflower_meadow",
	"dawncrest_alluvial_farmland": "wildflower_meadow",
	"plains": "wildflower_meadow",
	"farmland": "wildflower_meadow",
	"basalt_gorge": "basalt_gorge",
	"cinder_charred_thicket": "basalt_gorge",
	"cinder": "basalt_gorge",
	"volcanic_ash": "basalt_gorge",
	"obsidian": "basalt_gorge",
	"volcanic": "basalt_gorge",
	"ash": "basalt_gorge",
	"basalt": "basalt_gorge",
	"caldera": "basalt_gorge",
}

static var _static_atlas_loaded: bool = false
static var _static_atlas: Dictionary = {}
static var _probe_points_cache: Dictionary = {}
static var _flora_policy_script: Script = null


static func _get_flora_policy() -> Script:
	if _flora_policy_script == null:
		_flora_policy_script = ResourceLoader.load("res://scripts/seed_flora_policy.gd") as Script
	return _flora_policy_script


static func _dominant_biome_from_weights(weights: PackedFloat32Array) -> StringName:
	var best_i: int = 6
	var best_w: float = -1.0
	for i: int in range(mini(weights.size(), BIOMES.size())):
		if weights[i] > best_w:
			best_w = weights[i]
			best_i = i
	return StringName(BIOMES[best_i])

var _atlas: Dictionary
var _seed_value: int
var _climate: Callable
var _knots: Dictionary = {}
var _patches := FastNoiseLite.new()


func configure(atlas: Dictionary, world_seed: int, climate: Callable) -> void:
	_atlas = atlas
	_seed_value = world_seed
	_climate = climate
	_knots.clear()
	_patches.seed = world_seed & 0x7fffffff
	_patches.frequency = 0.012
	_patches.fractal_octaves = 3


func trim(focus: Vector2, reach: float) -> void:
	for grid: Vector2i in _knots.keys():
		if focus.distance_squared_to(Vector2(grid) * CLIMATE_STEP_M) > reach * reach:
			_knots.erase(grid)


static func cell_of(point: Vector2) -> Vector2i:
	return Vector2i((point / float(CELL_M)).floor())


func unit(x: int, z: int, salt: int) -> float:
	var value := (x * 73856093) ^ (z * 19349663) ^ (_seed_value * 83492791) ^ (salt * 2654435761)
	value = ((value ^ (value >> 16)) & 0x7fffffff) * 2246822519
	value ^= value >> 13
	return float(value & 0xffffff) / 16777216.0


func point_in_cell(cell: Vector2i, step_m: int, index: int, salt: int) -> Vector2:
	@warning_ignore("integer_division")
	var dim := CELL_M / step_m
	@warning_ignore("integer_division")
	var grid := cell * dim + Vector2i(index % dim, index / dim)
	var jitter := Vector2(unit(grid.x, grid.y, salt), unit(grid.x, grid.y, salt + 1))
	return (Vector2(grid) + Vector2(0.18, 0.18) + jitter * 0.64) * step_m


func _climate_knot(grid: Vector2i) -> PackedFloat32Array:
	if _knots.has(grid):
		return _knots[grid]
	var point := Vector2(grid) * CLIMATE_STEP_M
	var sample: Dictionary = _climate.call(point.x, point.y) if _climate.is_valid() else {}
	var weights := PackedFloat32Array()
	weights.resize(BIOMES.size())
	var native: Dictionary = sample.get("biome_weights", {})
	var belt_id: String = str(sample.get("belt_id", "")).strip_edges().to_lower()
	var suppress_inland_coast: bool = (
		not belt_id.is_empty()
		and belt_id != "coastal_bay"
		and (point.y < -700.0 or absf(point.x) > 2200.0)
	)
	var total := 0.0
	for i in BIOMES.size():
		if i == 0 and suppress_inland_coast:
			continue
		var value := float(native.get(BIOMES[i], 0.0))
		if is_finite(value) and value > 0.0:
			weights[i] = value
			total += value
	if total <= 0.0001:
		var primary := BIOMES.find(str(sample.get("biome_id", "wildflower_meadow")))
		var secondary := BIOMES.find(str(sample.get("secondary_biome_id", "")))
		var secondary_weight := clampf(float(sample.get("secondary_weight", 0.0)), 0.0, 0.5)
		weights[primary if primary >= 0 else 6] = 1.0
		if primary >= 0 and secondary >= 0 and secondary != primary and is_finite(secondary_weight):
			weights[primary] -= secondary_weight
			weights[secondary] += secondary_weight
		if suppress_inland_coast:
			weights[0] = 0.0
		for belt: Dictionary in _atlas.get("belts", []):
			var idx := BIOMES.find(belt.biome_id)
			if idx < 0:
				continue
			var half_width := float(belt.width_m) * 0.5
			var distance := INF
			for i in range(1, belt.points.size()):
				var a := Vector2(belt.points[i - 1][0], belt.points[i - 1][1])
				var b := Vector2(belt.points[i][0], belt.points[i][1])
				distance = minf(distance, Geometry2D.get_closest_point_to_segment(point, a, b).distance_to(point))
			weights[idx] += 2.0 * (1.0 - smoothstep(half_width * 0.28, half_width, distance))
		for site: Dictionary in _atlas.get("sites", []):
			var idx := BIOMES.find(site.biome_id)
			if idx >= 0:
				var distance := point.distance_to(Vector2(site.x, site.z))
				weights[idx] += 1.6 * (1.0 - smoothstep(95.0, 330.0, distance))
		for w: float in weights:
			total += w
	for i in weights.size():
		weights[i] /= total
	_knots[grid] = weights
	return weights


func weights_at(point: Vector2) -> PackedFloat32Array:
	var grid := Vector2i((point / CLIMATE_STEP_M).floor())
	var uv := point / CLIMATE_STEP_M - Vector2(grid)
	var u := smoothstep(0.0, 1.0, uv.x)
	var v := smoothstep(0.0, 1.0, uv.y)
	var aa := _climate_knot(grid)
	var ba := _climate_knot(grid + Vector2i.RIGHT)
	var ab := _climate_knot(grid + Vector2i.DOWN)
	var bb := _climate_knot(grid + Vector2i.ONE)
	var weights := PackedFloat32Array()
	for i in BIOMES.size():
		weights.append(lerpf(lerpf(aa[i], ba[i], u), lerpf(ab[i], bb[i], u), v))
	return weights


func density(
	point: Vector2,
	tall: bool,
	weights: PackedFloat32Array,
	town_distance: float,
	ecological_niche: StringName = &""
) -> float:
	var rate := 0.0
	var rates: Array = CANOPY_DENSITY if tall else UNDERSTORY_DENSITY
	for i in weights.size():
		rate += rates[i] * weights[i]
	var grove := smoothstep(-0.21, 0.24, _patches.get_noise_2d(point.x, point.y))
	var town_edge := smoothstep(21.0, 60.0, town_distance) * (1.0 - smoothstep(135.0, 255.0, town_distance))
	if tall:
		rate = rate * lerpf(0.14, 1.62, grove) + 0.14 * town_edge * grove
	else:
		rate *= lerpf(0.62, 1.25, 1.0 - grove)
	if not String(ecological_niche).is_empty():
		var fp: Script = _get_flora_policy()
		if fp != null:
			var dom_bio: StringName = _dominant_biome_from_weights(weights)
			var lyr: StringName = &"canopy" if tall else &"understory"
			var mult: float = float(fp.call("botanical_density_multiplier", ecological_niche, dom_bio, lyr))
			rate *= mult
	return clampf(rate, 0.0, 0.91)


func density_for_niche(
	point: Vector2,
	layer: StringName,
	weights: PackedFloat32Array,
	town_distance: float,
	ecological_niche: StringName
) -> float:
	var lyr_s: String = String(layer).strip_edges().to_lower()
	var is_tall: bool = lyr_s in ["canopy", "tree", "urban", "habitat_canopy"]
	var base_rate: float = density(point, is_tall, weights, town_distance, &"")
	var fp: Script = _get_flora_policy()
	if fp == null:
		return base_rate
	var dom_bio: StringName = _dominant_biome_from_weights(weights)
	var mult: float = float(fp.call("botanical_density_multiplier", ecological_niche, dom_bio, layer))
	return clampf(base_rate * mult, 0.0, 0.91)


func biome_at(weights: PackedFloat32Array, roll: float) -> String:
	for i in weights.size():
		roll -= weights[i]
		if roll < 0.0:
			return BIOMES[i]
	return BIOMES.back()


static func grid_step(bounds: Vector3, min_spacing: float) -> int:
	# Quantise a physical footprint to a power-of-two stride so adjacent
	# cells sample the same grid and each cell can stream independently.
	var metres := maxf(4.0, maxf(bounds.x, bounds.z) * 1.5)
	metres = maxf(metres, min_spacing * 2.0)
	var step := 4
	while step < metres and step < CELL_M:
		step *= 2
	return step


static func clear_static_cache() -> void:
	_static_atlas_loaded = false
	_static_atlas.clear()
	_probe_points_cache.clear()


func transition_at(point: Vector2) -> Dictionary:
	return ecotone_transition_at(point, weights_at(point))


static func _mix_u32(value: int) -> int:
	var h := value & 0xffffffff
	h ^= h >> 16
	h = (h * 0x7feb352d) & 0xffffffff
	h ^= h >> 15
	h = (h * 0x5bd1e995) & 0xffffffff
	h ^= h >> 13
	return h


static func _noise_unit(ix: int, iz: int, salt: int) -> float:
	var h := _mix_u32((ix & 0xffffffff) ^ 0x9e3779b9)
	h = _mix_u32((h + (iz & 0xffffffff)) & 0xffffffff)
	h = _mix_u32(h ^ ((salt * 0x2c1b3c6d) & 0xffffffff))
	return float(h >> 8) / 16777216.0


static func _value_noise_2d(x: float, z: float, salt: int) -> float:
	var fx := floorf(x)
	var fz := floorf(z)
	var ix := int(fx)
	var iz := int(fz)
	var tx := x - fx
	var tz := z - fz
	var sx := tx * tx * (3.0 - 2.0 * tx)
	var sz := tz * tz * (3.0 - 2.0 * tz)
	var a := _noise_unit(ix, iz, salt)
	var b := _noise_unit(ix + 1, iz, salt)
	var c := _noise_unit(ix, iz + 1, salt)
	var d := _noise_unit(ix + 1, iz + 1, salt)
	return lerpf(lerpf(a, b, sx), lerpf(c, d, sx), sz)


static func _fbm_2d(point: Vector2, scale_m: float, octaves: int, salt: int) -> float:
	var safe_scale := maxf(scale_m, 1.0)
	var amp := 0.5
	var freq := 1.0 / safe_scale
	var sum := 0.0
	var norm := 0.0
	for oct in clampi(octaves, 1, 5):
		sum += amp * _value_noise_2d(point.x * freq, point.y * freq, salt + oct * 37)
		norm += amp
		amp *= 0.5
		freq *= 2.03
	return sum / maxf(norm, 0.0001)


static func _clump_field(point: Vector2, cell_m: float, salt: int) -> float:
	var pitch := maxf(cell_m, 16.0)
	var macro := _value_noise_2d(point.x / pitch, point.y / pitch, salt)
	var meso := _value_noise_2d(point.x / (pitch * 0.46), point.y / (pitch * 0.46), salt + 19)
	var micro := _value_noise_2d(point.x / (pitch * 0.21), point.y / (pitch * 0.21), salt + 43)
	return clampf(macro * 0.54 + meso * 0.30 + micro * 0.16, 0.0, 1.0)


static func _ensure_static_atlas() -> Dictionary:
	if _static_atlas_loaded:
		return _static_atlas
	_static_atlas_loaded = true
	if FileAccess.file_exists(WORLD_ATLAS_PATH):
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(WORLD_ATLAS_PATH))
		if parsed is Dictionary:
			_static_atlas = parsed as Dictionary
	return _static_atlas


static func _static_weights_at(point: Vector2) -> PackedFloat32Array:
	var weights := PackedFloat32Array()
	weights.resize(BIOMES.size())
	var atlas := _ensure_static_atlas()
	# Gentle baseline meadow presence so every point has valid normalized weights.
	weights[6] = 0.08
	for belt_v: Variant in (atlas.get("belts", []) as Array):
		if not (belt_v is Dictionary):
			continue
		var belt: Dictionary = belt_v as Dictionary
		var idx := BIOMES.find(str(belt.get("biome_id", "")))
		if idx < 0:
			continue
		var pts: Array = belt.get("points", []) as Array
		if pts.size() < 2:
			continue
		var half_width := maxf(float(belt.get("width_m", 800.0)) * 0.5, 64.0)
		var distance := INF
		for i in range(1, pts.size()):
			var pa: Array = pts[i - 1] as Array
			var pb: Array = pts[i] as Array
			var a := Vector2(float(pa[0]), float(pa[1]))
			var b := Vector2(float(pb[0]), float(pb[1]))
			distance = minf(distance, Geometry2D.get_closest_point_to_segment(point, a, b).distance_to(point))
		weights[idx] += 2.0 * (1.0 - smoothstep(half_width * 0.28, half_width * 1.18, distance))
	for site_v: Variant in (atlas.get("sites", []) as Array):
		if not (site_v is Dictionary):
			continue
		var site: Dictionary = site_v as Dictionary
		var idx := BIOMES.find(str(site.get("biome_id", "")))
		if idx < 0:
			continue
		var center := Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0)))
		var distance := point.distance_to(center)
		if idx == 0:
			# Coastal bay shelf around Freeport extends smoothly toward mist_marsh.
			weights[idx] += 2.0 * (1.0 - smoothstep(420.0, 1520.0, distance))
		else:
			weights[idx] += 1.6 * (1.0 - smoothstep(95.0, 330.0, distance))
	# Southern coastline shelf (coastal_bay) and far-west volcanic basalt ridge (basalt_gorge).
	var south_coast := smoothstep(1050.0, 1950.0, point.y)
	weights[0] += 1.2 * south_coast
	var d_volc_a := point.distance_to(Vector2(-6450.0, -1950.0))
	var d_volc_b := point.distance_to(Vector2(-8650.0, -2850.0))
	var volc_field := maxf(1.0 - smoothstep(300.0, 1280.0, d_volc_a), 1.0 - smoothstep(320.0, 1320.0, d_volc_b))
	weights[7] += 2.2 * volc_field
	var total := 0.0
	for i in weights.size():
		weights[i] = maxf(weights[i], 0.0)
		total += weights[i]
	if total <= 0.0001:
		weights[6] = 1.0
		return weights
	for i in weights.size():
		weights[i] /= total
	return weights


static func _normalize_ecotone_biome(biome_name: String) -> String:
	var key := biome_name.strip_edges().to_lower()
	return str(_ECOTONE_BIOME_ALIASES.get(key, key))


static func classify_transition_pair(primary_biome: String, secondary_biome: String) -> String:
	var a := _normalize_ecotone_biome(primary_biome)
	var b := _normalize_ecotone_biome(secondary_biome)
	if a == "basalt_gorge" or b == "basalt_gorge":
		return "cinder_ash_steppe"
	if a == "alpine_snowpeak" or b == "alpine_snowpeak":
		return "foothill_alpine"
	if a == "terracotta_canyon" or b == "terracotta_canyon":
		return "desert_scrub"
	if a == "coastal_bay" or b == "coastal_bay" or a == "marsh_fen" or b == "marsh_fen":
		return "coast_wetland"
	return "forest_meadow"


static func ecotone_transition_at(point: Vector2, weights: PackedFloat32Array = PackedFloat32Array()) -> Dictionary:
	var w := PackedFloat32Array()
	if weights.size() == BIOMES.size():
		w.resize(BIOMES.size())
		var total := 0.0
		for i in BIOMES.size():
			var v := maxf(float(weights[i]), 0.0) if is_finite(float(weights[i])) else 0.0
			w[i] = v
			total += v
		if total > 0.0001:
			for i in BIOMES.size():
				w[i] /= total
		else:
			w = _static_weights_at(point)
	else:
		w = _static_weights_at(point)

	var i0 := 0
	var i1 := 1
	var w0 := -1.0
	var w1 := -1.0
	for i in BIOMES.size():
		var wi := w[i]
		if wi > w0:
			i1 = i0
			w1 = w0
			i0 = i
			w0 = wi
		elif wi > w1:
			i1 = i
			w1 = wi
	w0 = maxf(w0, 0.0)
	w1 = maxf(w1, 0.0)

	var primary_biome: String = BIOMES[i0]
	var secondary_biome: String = BIOMES[i1] if w1 > 0.0001 else primary_biome
	var pair_sum := maxf(w0 + w1, 0.0001)
	var raw_secondary_share := clampf(w1 / pair_sum, 0.0, 0.5)
	var raw_strength := clampf(raw_secondary_share * 2.0, 0.0, 1.0)

	# Deterministic FBM boundary feathering so biome borders weave organically
	# without inventing transitions deep inside mono-biome cores.
	var fbm_macro := _fbm_2d(point, 96.0, 3, 4109)
	var fbm_detail := _fbm_2d(point, 28.0, 2, 4127)
	var feather_signed := (fbm_macro * 0.68 + fbm_detail * 0.32) * 2.0 - 1.0
	var feather_env := smoothstep(0.04, 0.28, raw_strength) * (1.0 - 0.35 * raw_strength)
	var transition_strength := clampf(raw_strength + 0.24 * feather_signed * feather_env, 0.0, 1.0)
	var blend_ratio := 0.0
	if transition_strength > 0.02 and secondary_biome != primary_biome:
		var weave := 0.18 * feather_signed * smoothstep(0.08, 0.32, transition_strength)
		blend_ratio = clampf(raw_secondary_share + weave, 0.0, 1.0)

	var pair_id := classify_transition_pair(primary_biome, secondary_biome)
	var pair_spec: Dictionary = TRANSITION_PAIRS.get(pair_id, TRANSITION_PAIRS["forest_meadow"]) as Dictionary
	var clump_cell_m := float(pair_spec.get("clump_cell_m", 44.0))
	var clump_factor := _clump_field(point, clump_cell_m, 4219)

	return {
		"pair_id": pair_id,
		"primary_biome": primary_biome,
		"secondary_biome": secondary_biome,
		"primary_weight": w0,
		"secondary_weight": w1,
		"transition_strength": transition_strength,
		"blend_ratio": blend_ratio,
		"edge_scatter_kind": str(pair_spec.get("edge_scatter_kind", "moss_log_fern")),
		"clump_factor": clump_factor,
		"feather_noise": feather_signed,
	}


## Ecologically coherent forest palette zoning: prevents random pink cherry
## blossoms or yellow/crimson autumn confetti from scattering across emerald
## temperate woods or alpine conifer slopes.
static func forest_palette_zone_at(point: Vector2, biome_id: String, elevation_m: float = 40.0) -> String:
	var norm := _normalize_ecotone_biome(biome_id)
	if norm == "alpine_snowpeak" or elevation_m >= 135.0:
		return "alpine_conifer"
	if point.distance_squared_to(SILVERWOOD_CAPITAL_CENTER) <= SILVERWOOD_SHRINE_RADIUS_M * SILVERWOOD_SHRINE_RADIUS_M:
		return "silverwood_shrine"
	for glade: Vector2 in SILVERWOOD_SHRINE_GLADES:
		if point.distance_squared_to(glade) <= 115.0 * 115.0:
			return "silverwood_shrine"
	var in_evergreen_vista := (
		point.x >= SHOT04_EVERGREEN_GUARD_MIN.x and point.x <= SHOT04_EVERGREEN_GUARD_MAX.x
		and point.y >= SHOT04_EVERGREEN_GUARD_MIN.y and point.y <= SHOT04_EVERGREEN_GUARD_MAX.y
	)
	if not in_evergreen_vista and norm in ["whispering_forest", "wildflower_meadow", "highland_steppe"]:
		var autumn_macro := _value_noise_2d(point.x / 480.0, point.y / 480.0, 7411)
		if autumn_macro > 0.78:
			return "autumn_grove"
	return "evergreen_temperate"


static func ecotone_cluster_scale(point: Vector2, transition: Dictionary, layer_idx: int, band_id: int = -1) -> float:
	var pair_id := str(transition.get("pair_id", "forest_meadow"))
	var pair_spec: Dictionary = TRANSITION_PAIRS.get(pair_id, TRANSITION_PAIRS["forest_meadow"]) as Dictionary
	var clump := clampf(float(transition.get("clump_factor", _clump_field(point, float(pair_spec.get("clump_cell_m", 44.0)), 4219))), 0.0, 1.0)
	var strength := clampf(float(transition.get("transition_strength", 0.0)), 0.0, 1.0)
	var blend := clampf(float(transition.get("blend_ratio", 0.0)), 0.0, 1.0)
	var micro := _value_noise_2d(point.x / 14.0, point.y / 14.0, 4337 + layer_idx * 17)
	var core := clampf(clump * 0.72 + micro * 0.28, 0.0, 1.0)
	var scale := 1.0
	match layer_idx:
		0:
			# CANOPY: when band_id is provided by live placement, veteran cluster-core
			# trees in forest_interior (6) / woodland_edge (7) tower to 1.35x-1.75x
			# while mid-story companions and fringe saplings layer at 0.85x-1.18x.
			# Legacy 3-argument callers (band_id < 0) stay strictly within [0.62, 1.24].
			var primary_biome := str(transition.get("primary_biome", ""))
			var taper := float(pair_spec.get("canopy_taper", 0.24))
			if primary_biome == "alpine_snowpeak":
				taper = maxf(taper, 0.34)
			if band_id >= 0:
				var tier_noise := _value_noise_2d(point.x / 18.0, point.y / 18.0, 4451)
				if (band_id == 6 or band_id == 7) and clump >= 0.58:
					var vet_t := clampf((clump - 0.58) / 0.42, 0.0, 1.0)
					var vet_mix := clampf(vet_t * 0.65 + tier_noise * 0.35, 0.0, 1.0)
					var vet_scale := lerpf(1.35, 1.75, vet_mix)
					if primary_biome == "alpine_snowpeak":
						vet_scale *= lerpf(1.0, 0.84, strength)
					else:
						vet_scale *= 1.0 - strength * 0.12 * (1.0 - vet_t)
					return clampf(vet_scale, 1.32, CLUSTER_SCALE_CANOPY_MAX)
				elif band_id == 9 and clump >= 0.60:
					var rip_t := clampf((clump - 0.60) / 0.40, 0.0, 1.0)
					return clampf(lerpf(1.18, 1.48, clampf(rip_t * 0.65 + tier_noise * 0.35, 0.0, 1.0)), CLUSTER_SCALE_MIN, CLUSTER_SCALE_CANOPY_MAX)
				else:
					var mid_base := lerpf(0.85, 1.18, core)
					var edge_taper_mid := 1.0 - strength * taper * (0.35 + 0.65 * (1.0 - core))
					return clampf(mid_base * edge_taper_mid, CLUSTER_SCALE_MIN, 1.20)
			var base_canopy := lerpf(0.84, 1.20, core)
			var edge_taper := 1.0 - strength * taper * (0.42 + 0.58 * (1.0 - core))
			scale = base_canopy * edge_taper
		1:
			# UNDERSTORY: sunlit forest margins invigorate shrubs while alpine edges stay compact.
			var base_under := lerpf(0.82, 1.16, core)
			var alpine_dwarf := 0.14 * strength if pair_id == "foothill_alpine" else 0.0
			var edge_vigor := 1.0 + strength * 0.07 * (1.0 - 0.5 * blend) - alpine_dwarf
			scale = base_under * edge_vigor
		2:
			# GROUNDCOVER: organic tussock and fern cluster undulation.
			scale = lerpf(0.84, 1.16, core)
		3, 5:
			# LITHIC / LOCAL_DETAIL: gentle anchor-to-skirt sizing that keeps rock footing seated.
			scale = lerpf(0.84, 1.15, core)
		4:
			# AGRARIAN: preserve tidy cultivated row heights.
			scale = lerpf(0.93, 1.07, core)
		_:
			scale = lerpf(0.86, 1.14, core)
	return clampf(scale, CLUSTER_SCALE_MIN, CLUSTER_SCALE_MAX)


static func sample_transition_probe_points() -> Dictionary:
	if not _probe_points_cache.is_empty():
		return _probe_points_cache.duplicate()
	var transects: Dictionary = {
		"forest_meadow": [Vector2(5830.0, -3070.0), Vector2(6440.0, -1650.0)],
		"foothill_alpine": [Vector2(-2860.0, -7060.0), Vector2(-990.0, -7020.0)],
		"desert_scrub": [Vector2(-4300.0, -1700.0), Vector2(-3760.0, -2850.0)],
		"coast_wetland": [Vector2(450.0, -500.0), Vector2(1580.0, -470.0)],
		"cinder_ash_steppe": [Vector2(-6450.0, -1950.0), Vector2(-6450.0, -3150.0)],
	}
	var out: Dictionary = {}
	for pair_id: String in TRANSITION_PAIR_IDS:
		var seg: Array = transects[pair_id] as Array
		var a: Vector2 = seg[0] as Vector2
		var b: Vector2 = seg[1] as Vector2
		var best_pt := a.lerp(b, 0.5)
		var best_strength := -1.0
		for step_i in 65:
			var t := float(step_i) / 64.0
			var candidate := a.lerp(b, t)
			var info := ecotone_transition_at(candidate)
			var strength := float(info.get("transition_strength", 0.0))
			if str(info.get("pair_id", "")) == pair_id and strength > best_strength:
				best_strength = strength
				best_pt = candidate
		out[pair_id] = best_pt
	_probe_points_cache = out.duplicate()
	return out
