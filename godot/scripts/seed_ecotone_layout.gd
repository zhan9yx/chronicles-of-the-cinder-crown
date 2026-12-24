extends RefCounted

const CELL_M := 128
const CLIMATE_STEP_M := 32.0
const BIOMES := ["coastal_bay", "whispering_forest", "highland_steppe", "alpine_snowpeak",
	"terracotta_canyon", "marsh_fen", "wildflower_meadow", "basalt_gorge"]
# Occupancy follows climate and physical height. Species availability and
# rarity are independent of this world-space density field.
const CANOPY_DENSITY := [0.20, 0.64, 0.17, 0.28, 0.06, 0.26, 0.26, 0.03]
const UNDERSTORY_DENSITY := [0.29, 0.37, 0.34, 0.18, 0.22, 0.47, 0.60, 0.12]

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
	var total := 0.0
	for i in BIOMES.size():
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


func density(point: Vector2, tall: bool, weights: PackedFloat32Array, town_distance: float) -> float:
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
	return clampf(rate, 0.0, 0.91)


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
