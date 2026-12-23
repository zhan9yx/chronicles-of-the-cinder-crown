extends RefCounted

const CELL_M := 128
const CLIMATE_STEP_M := 32.0
const BIOMES := ["coastal_bay", "whispering_forest", "highland_steppe", "alpine_snowpeak",
	"terracotta_canyon", "marsh_fen", "wildflower_meadow", "basalt_gorge"]
# Densities per candidate, ordered as in BIOMES. A second, world-space field
# clusters plants into groves, glades, banks and exposed slopes within each belt.
const DENSITY := {
	"tree": [0.20, 0.64, 0.17, 0.28, 0.06, 0.26, 0.26, 0.03],
	"shrub": [0.28, 0.52, 0.32, 0.19, 0.22, 0.44, 0.48, 0.14],
	"flower": [0.29, 0.28, 0.28, 0.12, 0.12, 0.27, 0.68, 0.08],
	"ground": [0.41, 0.46, 0.42, 0.15, 0.24, 0.61, 0.58, 0.12],
	"rock": [0.12, 0.13, 0.23, 0.39, 0.45, 0.13, 0.16, 0.43],
}
const SPACING := {"tree": 8, "shrub": 8, "flower": 4, "ground": 4, "rock": 16}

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


func density(point: Vector2, role: String, weights: PackedFloat32Array, town_distance: float) -> float:
	var rate := 0.0
	var rates: Array = DENSITY[role]
	for i in weights.size():
		rate += rates[i] * weights[i]
	var grove := smoothstep(-0.21, 0.24, _patches.get_noise_2d(point.x, point.y))
	var town_edge := smoothstep(21.0, 60.0, town_distance) * (1.0 - smoothstep(135.0, 255.0, town_distance))
	if role == "tree":
		rate = rate * lerpf(0.14, 1.62, grove) + 0.14 * town_edge * grove
	elif role == "flower":
		rate *= lerpf(0.34, 1.48, 1.0 - grove)
	elif role == "shrub":
		rate = rate * lerpf(0.30, 1.22, grove) + 0.10 * town_edge
	return clampf(rate, 0.0, 0.91)


func pick(entries: Array, weights: PackedFloat32Array, roll: float) -> Dictionary:
	var total := 0.0
	var accumulated := PackedFloat32Array()
	for entry: Dictionary in entries:
		var affinity := 0.0
		for code: int in entry.codes:
			affinity += weights[code]
		total += affinity
		accumulated.append(total)
	if total <= 0.0001:
		return {}
	for i in accumulated.size():
		if roll * total < accumulated[i]:
			return entries[i]
	return entries.back()


## A small climate-weighted species list per cell controls draw groups. Each
## candidate still samples local climate, so the palette fades across ecotones.
func cell_palette(entries: Array, cell: Vector2i, salt: int, limit: int) -> Array:
	if entries.size() <= limit:
		return entries
	var center := (Vector2(cell) + Vector2.ONE * 0.5) * CELL_M
	var weights := weights_at(center)
	var remaining := entries.duplicate()
	var result: Array[Dictionary] = []
	for i in limit:
		var options := remaining
		if i == 0:
			options = remaining.filter(func(entry: Dictionary) -> bool: return entry.round5)
		var roll := unit(cell.x, cell.y, salt + i)
		var selected := pick(options, weights, roll)
		if selected.is_empty():
			selected = pick(remaining, weights, roll)
		if selected.is_empty():
			break
		result.append(selected)
		remaining.erase(selected)
	return result
