extends RefCounted

## Deterministic GDScript multi-noise spline terrain kernel (parity with Rust `world_gen`).
##
## CPU fallback used by SeedTerrainStreamer chunk jobs when the SeedWorldGenNode
## GDExtension is unavailable, plus the shared 8-biome ids and palette consumed by
## TerrainMeshUploader and TerrainScatterLibrary. Pure static functions, no state.

const CHUNK_SIZE_M: float = 32.0
const CHUNK_CELLS: int = 16
const CELL_SIZE_M: float = 2.0
const MASK_CLEARANCE_M: float = 0.5

const BIOME_COASTAL_BAY: int = 0
const BIOME_WILDFLOWER_MEADOW: int = 1
const BIOME_WHISPERING_FOREST: int = 2
const BIOME_TERRACOTTA_CANYON: int = 3
const BIOME_HIGHLAND_STEPPE: int = 4
const BIOME_BASALT_GORGE: int = 5
const BIOME_ALPINE_SNOWPEAK: int = 6
const BIOME_MARSH_FEN: int = 7

const BIOME_DEFS: Array[Dictionary] = [
	{"code": 0, "id": "coastal_bay", "name_cn": "海湾海岸"},
	{"code": 1, "id": "wildflower_meadow", "name_cn": "野花草甸"},
	{"code": 2, "id": "whispering_forest", "name_cn": "低语密林"},
	{"code": 3, "id": "terracotta_canyon", "name_cn": "赤陶峡谷"},
	{"code": 4, "id": "highland_steppe", "name_cn": "高地草原"},
	{"code": 5, "id": "basalt_gorge", "name_cn": "玄武深谷"},
	{"code": 6, "id": "alpine_snowpeak", "name_cn": "雪峰高山"},
	{"code": 7, "id": "marsh_fen", "name_cn": "沼泽泽地"},
]

const CONTINENT_SPLINE: Array = [
	[-1.00, -26.0, 14.0],
	[-0.58, -13.0, 28.0],
	[-0.24, -2.0, 30.0],
	[-0.08, 4.5, 48.0],
	[0.06, 14.0, 82.0],
	[0.24, 36.0, 120.0],
	[0.46, 80.0, 210.0],
	[0.68, 142.0, 240.0],
	[0.88, 190.0, 190.0],
	[1.00, 214.0, 110.0],
]

const EROSION_SPLINE: Array = [
	[-1.00, 1.85, -0.45],
	[-0.48, 1.48, -0.88],
	[0.00, 1.00, -0.96],
	[0.45, 0.52, -0.78],
	[1.00, 0.24, -0.25],
]

const PV_SPLINE: Array = [
	[-1.00, -26.0, 20.0],
	[-0.76, -17.0, 54.0],
	[-0.48, -4.0, 36.0],
	[0.00, 4.0, 16.0],
	[0.52, 20.0, 46.0],
	[1.00, 44.0, 52.0],
]


static func eval_spline(nodes: Array, x: float) -> float:
	var n: int = nodes.size()
	if n == 0:
		return 0.0
	if x <= float(nodes[0][0]):
		return float(nodes[0][1])
	if x >= float(nodes[n - 1][0]):
		return float(nodes[n - 1][1])
	for i: int in range(n - 1):
		var a: Array = nodes[i] as Array
		var b: Array = nodes[i + 1] as Array
		if x <= float(b[0]):
			var dx: float = float(b[0]) - float(a[0])
			var t: float = (x - float(a[0])) / dx
			var t2: float = t * t
			var t3: float = t2 * t
			var h00: float = 2.0 * t3 - 3.0 * t2 + 1.0
			var h10: float = t3 - 2.0 * t2 + t
			var h01: float = -2.0 * t3 + 3.0 * t2
			var h11: float = t3 - t2
			return h00 * float(a[1]) + h10 * dx * float(a[2]) + h01 * float(b[1]) + h11 * dx * float(b[2])
	return float(nodes[n - 1][1])


static func hash_2d(s_lo: int, s_hi: int, gx: int, gz: int, salt: int) -> float:
	var h: int = ((gx & 0xFFFFFFFF) ^ ((s_lo + salt) & 0xFFFFFFFF)) & 0xFFFFFFFF
	h = ((h ^ (h >> 16)) * 0x27d4eb2d) & 0xFFFFFFFF
	h = (h ^ ((gz + s_hi) & 0xFFFFFFFF)) & 0xFFFFFFFF
	h = ((h ^ (h >> 15)) * 0x165667b1) & 0xFFFFFFFF
	h = (h ^ ((salt * 0x326139a5) & 0xFFFFFFFF)) & 0xFFFFFFFF
	h = ((h ^ (h >> 16)) * 0x27d4eb2d) & 0xFFFFFFFF
	h = (h ^ (h >> 13)) & 0xFFFFFFFF
	return float(h & 0x00FFFFFF) / 16777216.0


static func smootherstep(edge0: float, edge1: float, x: float) -> float:
	if absf(edge1 - edge0) <= 1e-9:
		return 1.0 if x >= edge1 else 0.0
	var t: float = clampf((x - edge0) / (edge1 - edge0), 0.0, 1.0)
	return t * t * t * (t * (t * 6.0 - 15.0) + 10.0)


static func vnoise_2d(s_lo: int, s_hi: int, wx: float, wz: float, scale: float, salt: int) -> float:
	var sx: float = wx / scale
	var sz: float = wz / scale
	var fx: float = floor(sx)
	var fz: float = floor(sz)
	var gx0: int = int(fx)
	var gz0: int = int(fz)
	var gx1: int = gx0 + 1
	var gz1: int = gz0 + 1
	var tx: float = sx - fx
	var tz: float = sz - fz
	var ux: float = tx * tx * tx * (tx * (tx * 6.0 - 15.0) + 10.0)
	var uz: float = tz * tz * tz * (tz * (tz * 6.0 - 15.0) + 10.0)
	var v00: float = hash_2d(s_lo, s_hi, gx0, gz0, salt)
	var v10: float = hash_2d(s_lo, s_hi, gx1, gz0, salt)
	var v01: float = hash_2d(s_lo, s_hi, gx0, gz1, salt)
	var v11: float = hash_2d(s_lo, s_hi, gx1, gz1, salt)
	var nx0: float = v00 + (v10 - v00) * ux
	var nx1: float = v01 + (v11 - v01) * ux
	return nx0 + (nx1 - nx0) * uz


static func fbm_2d(s_lo: int, s_hi: int, wx: float, wz: float, base_scale: float, octaves: int, salt: int) -> float:
	var total: float = 0.0
	var amp: float = 1.0
	var norm: float = 0.0
	var scale: float = base_scale
	for oct: int in range(octaves):
		total += vnoise_2d(s_lo, s_hi, wx, wz, scale, salt + oct * 17) * amp
		norm += amp
		amp *= 0.5
		scale *= 0.5
	return total / norm if norm > 0.0 else 0.5


static func evaluate(s_lo: int, s_hi: int, wx: float, wz: float) -> Dictionary:
	var warp_x: float = (fbm_2d(s_lo, s_hi, wx + 137.0, wz - 89.0, 420.0, 2, 101) - 0.5) * 140.0
	var warp_z: float = (fbm_2d(s_lo, s_hi, wx - 211.0, wz + 173.0, 420.0, 2, 113) - 0.5) * 140.0
	var qwx: float = wx + warp_x
	var qwz: float = wz + warp_z

	var c: float = clampf((fbm_2d(s_lo, s_hi, qwx, qwz, 1080.0, 4, 11) - 0.5) * 3.1, -1.0, 1.0)
	var e: float = clampf((fbm_2d(s_lo, s_hi, qwx * 0.92, qwz * 0.92, 640.0, 3, 29) - 0.5) * 3.1, -1.0, 1.0)
	var w_raw: float = clampf((fbm_2d(s_lo, s_hi, qwx, qwz, 430.0, 4, 47) - 0.5) * 3.2, -1.0, 1.0)
	var pv: float = clampf(1.0 - absf(3.0 * absf(w_raw) - 2.0), -1.0, 1.0)
	var t: float = clampf((fbm_2d(s_lo, s_hi, wx, wz, 880.0, 3, 79) - 0.5) * 3.1, -1.0, 1.0)
	var h_hum: float = clampf((fbm_2d(s_lo, s_hi, wx, wz, 790.0, 3, 97) - 0.5) * 3.1, -1.0, 1.0)
	var detail: float = (fbm_2d(s_lo, s_hi, wx, wz, 42.0, 3, 61) - 0.5) * 2.0

	var bay_x_span: float = 1100.0 + (maxf(wz, -220.0) + 220.0) * 0.95
	var bay_x_w: float = 1.0 - smootherstep(bay_x_span * 0.65, bay_x_span * 1.25, absf(wx))
	var bay_z_w: float = smootherstep(-260.0, 60.0, wz)
	var south_sea_w: float = bay_x_w * bay_z_w
	if south_sea_w > 0.001:
		var target_c: float = -0.50 - smootherstep(120.0, 1800.0, wz) * 0.28 + detail * 0.04
		c = c * (1.0 - south_sea_w * 0.90) + target_c * (south_sea_w * 0.90)
		e = e * (1.0 - south_sea_w * 0.45) + 0.35 * (south_sea_w * 0.45)
		h_hum = clampf(h_hum + south_sea_w * 0.35, -1.0, 1.0)

	var flank_west: float = (1.0 - smootherstep(110.0, 380.0, absf(wx + 940.0))) * (1.0 - smootherstep(110.0, 340.0, absf(wz + 190.0)))
	var flank_east: float = (1.0 - smootherstep(110.0, 380.0, absf(wx - 900.0))) * (1.0 - smootherstep(110.0, 340.0, absf(wz + 210.0)))
	var headland_w: float = maxf(flank_west, flank_east)
	if headland_w > 0.001:
		c = c * (1.0 - headland_w * 0.72) + 0.14 * (headland_w * 0.72)
		e = e * (1.0 - headland_w * 0.75) + (-0.62) * (headland_w * 0.75)
		pv = pv * (1.0 - headland_w * 0.55) + 0.52 * (headland_w * 0.55)

	var cap_x_env: float = 1.0 - smootherstep(620.0, 1280.0, absf(wx - 120.0))
	var cap_z_env: float = smootherstep(-1680.0, -1240.0, wz) * (1.0 - smootherstep(-260.0, -40.0, wz))
	var amphitheater_w: float = cap_x_env * cap_z_env
	if amphitheater_w > 0.001:
		var climb_t: float = clampf((-240.0 - wz) / 1080.0, 0.0, 1.0)
		var climb_smooth: float = climb_t * climb_t * (3.0 - 2.0 * climb_t)
		var target_c2: float = -0.02 + climb_smooth * 0.72
		var blend_c: float = amphitheater_w * 0.76
		c = c * (1.0 - blend_c) + target_c2 * blend_c
		e = e * (1.0 - amphitheater_w * 0.35) + 0.12 * (amphitheater_w * 0.35)

	var dx_massif: float = (wx - 340.0) / 720.0
	var dz_massif: float = (wz + 1680.0) / 380.0
	var massif_w: float = 1.0 - smootherstep(0.25, 1.35, sqrt(dx_massif * dx_massif + dz_massif * dz_massif))
	if massif_w > 0.001:
		var m_c: float = 0.86 + detail * 0.08
		c = maxf(c, c * (1.0 - massif_w * 0.88) + m_c * (massif_w * 0.88))
		e = e * (1.0 - massif_w * 0.65) + (-0.58) * (massif_w * 0.65)
		pv = pv * (1.0 - massif_w * 0.55) + (0.48 + detail * 0.25) * (massif_w * 0.55)
		t = clampf(t - massif_w * 0.55, -1.0, 1.0)

	var far_range_z: float = 1.0 - smootherstep(180.0, 1150.0, absf(wz + 2750.0 + sin(wx * 0.0011) * 340.0))
	var far_range_x: float = 1.0 - smootherstep(1900.0, 4200.0, absf(wx - 220.0))
	var far_range_w: float = far_range_z * far_range_x
	if far_range_w > 0.001:
		var ridge_c: float = 0.72 + pv * 0.22
		c = maxf(c, c * (1.0 - far_range_w * 0.65) + ridge_c * (far_range_w * 0.65))
		e = e * (1.0 - far_range_w * 0.45) + (-0.42) * (far_range_w * 0.45)

	var dw_x: float = (wx + 740.0) / 260.0
	var dw_z: float = (wz + 620.0) / 240.0
	var wilds_gate_w: float = 1.0 - smootherstep(0.32, 1.20, sqrt(dw_x * dw_x + dw_z * dw_z))
	if wilds_gate_w > 0.001:
		c = c * (1.0 - wilds_gate_w * 0.62) + 0.22 * (wilds_gate_w * 0.62)
		e = e * (1.0 - wilds_gate_w * 0.50) + 0.28 * (wilds_gate_w * 0.50)
		t = t * (1.0 - wilds_gate_w * 0.45) + 0.05 * (wilds_gate_w * 0.45)
		h_hum = h_hum * (1.0 - wilds_gate_w * 0.45) + 0.08 * (wilds_gate_w * 0.45)

	var gorge_active_z: float = (1.0 - smootherstep(-310.0, -160.0, wz)) * smootherstep(-1560.0, -1240.0, wz)
	var gorge_center_x: float = -327.0 + (wz + 520.0) * 0.35 + sin(wz * 0.0082) * 42.0
	var dist_cap_gorge: float = absf(wx - gorge_center_x)
	var cap_gorge_channel: float = (1.0 - smootherstep(18.0, 56.0, dist_cap_gorge)) * gorge_active_z
	var cap_gorge_wall: float = (smootherstep(34.0, 74.0, dist_cap_gorge) * (1.0 - smootherstep(86.0, 178.0, dist_cap_gorge))) * gorge_active_z

	if cap_gorge_channel > 0.001:
		pv = pv * (1.0 - cap_gorge_channel * 0.92) + (-0.98) * (cap_gorge_channel * 0.92)
		e = e * (1.0 - cap_gorge_channel * 0.50) + (-0.35) * (cap_gorge_channel * 0.50)
		h_hum = clampf(h_hum + cap_gorge_channel * 0.40, -1.0, 1.0)
	if cap_gorge_wall > 0.001:
		e = e * (1.0 - cap_gorge_wall * 0.65) + (-0.68) * (cap_gorge_wall * 0.65)

	var land_w: float = smootherstep(-0.24, -0.02, c)
	var base_cont_h: float = eval_spline(CONTINENT_SPLINE, c)
	var erosion_amp: float = eval_spline(EROSION_SPLINE, e)
	var pv_delta: float = eval_spline(PV_SPLINE, pv)
	var coast_band: float = smootherstep(-0.26, -0.10, c) * (1.0 - smootherstep(-0.04, 0.14, c))
	var sea_cliff_boost: float = coast_band * (1.0 - smootherstep(-0.55, 0.05, e)) * 14.0

	var height: float = base_cont_h + pv_delta * erosion_amp * (0.35 + 0.65 * land_w) + detail * (1.8 + 2.8 * erosion_amp) + sea_cliff_boost
	# Subtle deterministic multi-octave meadow & bank micro-undulation (0.12-0.24 m hummock relief)
	var hummock_a: float = vnoise_2d(s_lo, s_hi, wx + 29.0, wz - 43.0, 11.0, 151) - 0.5
	var hummock_b: float = vnoise_2d(s_lo, s_hi, wx - 61.0, wz + 17.0, 5.5, 167) - 0.5
	var micro_hummock: float = (hummock_a * 0.65 + hummock_b * 0.35) * 0.38
	var wild_river_t: float = (1.0 - smootherstep(-0.96, -0.66, pv)) * land_w
	var river_factor: float = maxf(cap_gorge_channel, wild_river_t * (1.0 - south_sea_w))
	height += micro_hummock * land_w * (1.0 - smootherstep(0.55, 0.95, river_factor) * 0.50)
	var water_surface_y: float = 0.0

	if cap_gorge_wall > 0.001:
		height += cap_gorge_wall * (14.0 + (1.0 - e) * 6.0)
	if river_factor > 0.001:
		var r_water: float = (0.5 + clampf((-220.0 - wz) / 1150.0, 0.0, 1.0) * 44.0) if cap_gorge_channel >= wild_river_t else clampf((base_cont_h - 4.0) * 0.34, 0.25, 36.0)
		water_surface_y = r_water
		var bed_target: float = r_water - (1.4 + 2.2 * river_factor)
		# Gentle asymmetric riverbank valley transition (~8-18 deg instead of steep trapezoidal ditch)
		var asym_bias: float = (vnoise_2d(s_lo, s_hi, wx * 0.5 + 19.0, wz * 0.5 - 31.0, 28.0, 193) - 0.5) * 0.16
		var carve_w: float = smootherstep(0.0, 0.94, clampf(river_factor + asym_bias * river_factor, 0.0, 1.0)) * 0.86
		height = height * (1.0 - carve_w) + bed_target * carve_w

	var t_eff: float = clampf(t - minf(maxf(height - 35.0, 0.0) * 0.0048, 1.15), -1.0, 1.0)
	var h_eff: float = clampf(h_hum + river_factor * 0.35 + (1.0 - land_w) * 0.25, -1.0, 1.0)

	var scores: PackedFloat64Array = PackedFloat64Array([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0])
	scores[0] = ((1.0 - smootherstep(-0.22, 0.04, c)) * 2.4 + (1.0 - smootherstep(-1.0, 5.5, height)) * 1.4 + south_sea_w * 2.2 + headland_w * 1.9) * (1.0 - smootherstep(120.0, 155.0, height))
	scores[1] = 0.45 + (1.0 - smootherstep(0.18, 0.62, absf(t_eff - 0.02))) * (1.0 - smootherstep(0.15, 0.58, absf(h_eff + 0.04))) * smootherstep(1.5, 8.0, height) * (1.0 - smootherstep(48.0, 78.0, height)) * 2.1
	scores[2] = smootherstep(-0.02, 0.48, h_eff) * (1.0 - smootherstep(0.28, 0.72, absf(t_eff + 0.08))) * smootherstep(3.0, 14.0, height) * (1.0 - smootherstep(82.0, 125.0, height)) * (0.45 + 0.55 * (1.0 - smootherstep(0.28, 0.62, e) * (1.0 - smootherstep(14.0, 26.0, height)))) * 2.35
	scores[3] = smootherstep(0.08, 0.48, t_eff) * (1.0 - smootherstep(-0.42, 0.08, h_eff)) * smootherstep(5.0, 18.0, height) * (1.0 - smootherstep(112.0, 148.0, height)) * 2.65
	scores[4] = smootherstep(46.0, 74.0, height) * (1.0 - smootherstep(132.0, 162.0, height)) * (0.55 + 0.45 * (1.0 - smootherstep(-0.10, 0.45, h_eff))) * 2.40
	scores[5] = (river_factor * 2.55 + cap_gorge_wall * 1.85 + (1.0 - smootherstep(-0.85, -0.45, pv)) * (1.0 - smootherstep(-0.35, 0.25, e)) * 1.45) * smootherstep(-0.16, 0.02, c)
	scores[6] = smootherstep(126.0, 158.0, height) * 3.1 + smootherstep(88.0, 132.0, height) * (1.0 - smootherstep(-0.55, -0.10, t_eff)) * 1.9
	scores[7] = smootherstep(0.18, 0.58, e) * smootherstep(0.12, 0.52, h_eff) * smootherstep(-0.5, 4.0, height) * (1.0 - smootherstep(18.0, 36.0, height)) * 2.90

	var max_s: float = -INF
	for i: int in range(8):
		max_s = maxf(max_s, scores[i])
	var exp_sum: float = 0.0
	var exps: PackedFloat64Array = PackedFloat64Array([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0])
	for i: int in range(8):
		exps[i] = exp((scores[i] - max_s) * 5.5)
		exp_sum += exps[i]
	var inv_s: float = 1.0 / exp_sum if exp_sum > 1e-12 else 1.0
	var best_i: int = 1
	var best_w: float = -1.0
	var sec_i: int = 1
	var sec_w: float = -1.0
	for i: int in range(8):
		var w: float = exps[i] * inv_s
		exps[i] = w
		if w > best_w:
			sec_w = best_w
			sec_i = best_i
			best_w = w
			best_i = i
		elif w > sec_w:
			sec_w = w
			sec_i = i

	if exps[3] > 0.01:
		height += (sin(height * 0.34) * 0.85 - cos(height * 0.17) * 0.40) * exps[3]
	if exps[7] > 0.01:
		height = height * (1.0 - exps[7] * 0.48) + (3.2 + detail * 1.4) * (exps[7] * 0.48)
	if exps[0] > 0.05 and height > -2.0 and height < 5.0 and e > -0.10 and headland_w < 0.25:
		var bw: float = exps[0] * smootherstep(-0.10, 0.35, e) * 0.38
		height = height * (1.0 - bw) + 1.4 * bw

	return {
		"height_m": height,
		"water_surface_y_m": water_surface_y,
		"river_factor": river_factor,
		"biome_code": best_i,
		"secondary_biome_code": sec_i,
		"secondary_weight": clampf(sec_w / (best_w + sec_w), 0.0, 0.5) if (best_w + sec_w) > 1e-6 else 0.0,
		"temperature_c": clampf(17.5 + t_eff * 15.0, -14.0, 38.0),
	}


static func finalize_cell_height(
	wx: float,
	wz: float,
	raw_h: float,
	slope_est: float,
	cs: float,
	masks: Array[Dictionary],
	edits: Array[Dictionary]
) -> float:
	var h: float = raw_h
	var inside_any: bool = false
	var min_inside_y: float = INF
	var apron_blend: float = 0.0

	if not masks.is_empty():
		var half_c: float = cs * 0.5
		var sum_wy: float = 0.0
		var sum_w: float = 0.0
		var complement: float = 1.0
		for m: Dictionary in masks:
			var x0: float = float(m["min_x"]) - half_c
			var x1: float = float(m["max_x"]) + half_c
			var z0: float = float(m["min_z"]) - half_c
			var z1: float = float(m["max_z"]) + half_c
			var dx: float = maxf(0.0, maxf(x0 - wx, wx - x1))
			var dz: float = maxf(0.0, maxf(z0 - wz, wz - z1))
			if dx == 0.0 and dz == 0.0:
				inside_any = true
				min_inside_y = minf(min_inside_y, float(m["y"]))
			elif not inside_any:
				var d: float = sqrt(dx * dx + dz * dz)
				var edge_y: float = float(m["y"]) - MASK_CLEARANCE_M
				var dh: float = absf(edge_y - raw_h)
				var is_basin: bool = bool(m.get("is_water_basin", false))
				var margin: float = float(m.get("blend_margin_m", 60.0 if is_basin else 48.0))
				var apron_m: float = clampf(maxf(dh * (4.4 if is_basin else 5.2), margin), 40.0, 220.0)
				if d < apron_m:
					var u: float = 1.0 - smootherstep(0.0, apron_m, d)
					var inv_w: float = (u * u) / ((d + 0.75) * (d + 0.75))
					sum_wy += inv_w * edge_y
					sum_w += inv_w
					complement *= (1.0 - u)
		if inside_any:
			h = min_inside_y - MASK_CLEARANCE_M
			apron_blend = 1.0
		elif sum_w > 1e-12:
			apron_blend = clampf(1.0 - complement, 0.0, 1.0)
			h = lerpf(raw_h, sum_wy / sum_w, apron_blend)

	if not edits.is_empty():
		for e: Dictionary in edits:
			var r: float = float(e["radius_m"])
			var dx: float = wx - float(e["x"])
			var dz: float = wz - float(e["z"])
			var d2: float = dx * dx + dz * dz
			if d2 < r * r:
				var falloff: float = 1.0 - smootherstep(0.0, r, sqrt(d2))
				h += float(e["delta_y"]) * falloff

	if inside_any:
		h = minf(h, min_inside_y - MASK_CLEARANCE_M)
		return floor(h * 2.0) * 0.5

	var q_step: float = 0.25 if apron_blend > 0.02 else 0.5
	return round(h / q_step) * q_step


static func sample_chunk_grid(s_lo: int, s_hi: int, cx: int, cz: int) -> Dictionary:
	var stride: int = CHUNK_CELLS + 2
	var padded_heights: PackedFloat32Array = PackedFloat32Array()
	var padded_biomes: PackedByteArray = PackedByteArray()
	padded_heights.resize(stride * stride)
	padded_biomes.resize(stride * stride)
	var base_x: float = float(cx) * CHUNK_SIZE_M
	var base_z: float = float(cz) * CHUNK_SIZE_M

	for pz: int in range(stride):
		var wz: float = base_z + (float(pz - 1) + 0.5) * CELL_SIZE_M
		for px: int in range(stride):
			var wx: float = base_x + (float(px - 1) + 0.5) * CELL_SIZE_M
			var pt: Dictionary = evaluate(s_lo, s_hi, wx, wz)
			var idx: int = pz * stride + px
			padded_heights[idx] = float(pt["height_m"])
			padded_biomes[idx] = int(pt["biome_code"])

	return {
		"padded_heights": padded_heights,
		"padded_biome_ids": padded_biomes,
	}


static func rock_color(biome: int) -> Color:
	match biome:
		BIOME_TERRACOTTA_CANYON:
			return Color(0.68, 0.39, 0.24, 1.0)
		BIOME_COASTAL_BAY, BIOME_BASALT_GORGE:
			return Color(0.28, 0.31, 0.35, 1.0)
		BIOME_ALPINE_SNOWPEAK:
			return Color(0.56, 0.59, 0.63, 1.0)
		BIOME_HIGHLAND_STEPPE:
			return Color(0.49, 0.49, 0.46, 1.0)
		BIOME_MARSH_FEN:
			return Color(0.33, 0.38, 0.34, 1.0)
		_:
			return Color(0.47, 0.49, 0.44, 1.0)


static func tuft_color(biome: int) -> Color:
	match biome:
		BIOME_TERRACOTTA_CANYON:
			return Color(0.65, 0.54, 0.28, 1.0)
		BIOME_COASTAL_BAY:
			return Color(0.46, 0.55, 0.35, 1.0)
		BIOME_BASALT_GORGE:
			return Color(0.24, 0.45, 0.34, 1.0)
		BIOME_WHISPERING_FOREST:
			return Color(0.20, 0.43, 0.24, 1.0)
		BIOME_HIGHLAND_STEPPE:
			return Color(0.52, 0.55, 0.30, 1.0)
		BIOME_MARSH_FEN:
			return Color(0.25, 0.47, 0.33, 1.0)
		BIOME_ALPINE_SNOWPEAK:
			return Color(0.55, 0.61, 0.58, 1.0)
		_:
			return Color(0.34, 0.62, 0.27, 1.0)


static func tree_canopy_color(biome: int, shade_var: float) -> Color:
	var v: float = 0.90 + shade_var * 0.22
	var base: Color
	match biome:
		BIOME_WHISPERING_FOREST:
			base = Color(0.20, 0.44, 0.22, 1.0)
		BIOME_COASTAL_BAY:
			base = Color(0.24, 0.48, 0.30, 1.0)
		BIOME_ALPINE_SNOWPEAK:
			base = Color(0.22, 0.38, 0.32, 1.0)
		BIOME_HIGHLAND_STEPPE:
			base = Color(0.32, 0.46, 0.25, 1.0)
		BIOME_TERRACOTTA_CANYON:
			base = Color(0.56, 0.54, 0.26, 1.0)
		BIOME_BASALT_GORGE, BIOME_MARSH_FEN:
			base = Color(0.22, 0.43, 0.30, 1.0)
		_:
			base = Color(0.30, 0.56, 0.24, 1.0)
	return Color(clampf(base.r * v, 0.0, 1.0), clampf(base.g * v, 0.0, 1.0), clampf(base.b * v, 0.0, 1.0), 1.0)
