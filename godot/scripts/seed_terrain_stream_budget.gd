extends RefCounted

## Main-thread terrain streaming frame budget (M2-11).
##
## Owns the per-frame upload / mesh / collision time caps for SeedTerrainStreamer and
## TerrainStreamingCoordinator: 2.5 ms steady, 4.5 ms burst while the focus travels fast
## across regions (or the immediate ring has a backlog), priority rings
## (immediate -> view frustum -> outer), eviction hysteresis, and frame spike telemetry.
## Loading-screen requests above the interactive range pass through unchanged.

const REQUEST_BATCH: int = 24
const POLL_BATCH: int = 8
const EVICT_BATCH: int = 3

const STEADY_BUDGET_MS: float = 2.5
const BURST_BUDGET_MS: float = 4.5
const INTERACTIVE_MAX_REQUEST_MS: float = 3.0
const BURST_SPEED_MPS: float = 24.0
const BURST_HOLD_FRAMES: int = 45
const MIN_FRAME_DELTA_S: float = 1.0 / 60.0
const EVICT_HYSTERESIS_TILES: int = 2
const DEFAULT_VIEW_COS: float = 0.5
const HITCH_33_MS: float = 33.3
const HITCH_50_MS: float = 50.0
const TELEMETRY_SAMPLES: int = 256

const PRIORITY_IMMEDIATE: int = 0
const PRIORITY_FRUSTUM: int = 1
const PRIORITY_OUTER: int = 2

# Fractions of the frame budget reserved per main-thread work category.
const CATEGORY_SHARES: Dictionary = {
	&"upload": 0.40,
	&"mesh": 0.35,
	&"collision": 0.25,
}

var _rings: Dictionary = {}
var _has_focus: bool = false
var _last_focus: Vector3 = Vector3.ZERO
var _burst_hold: int = 0
var _frame_budget_ms: float = STEADY_BUDGET_MS
var _spent_ms: Dictionary = {}
var _frames: int = 0
var _burst_frames: int = 0
var _over_budget_frames: int = 0
var _hitch_33: int = 0
var _hitch_50: int = 0
var _max_ms: float = 0.0
var _last_ms: float = 0.0
var _samples: Array[float] = []


func ring_offsets(radius: int) -> Array[Vector3i]:
	if not _rings.has(radius):
		var offsets: Array[Vector3i] = []
		var radius_sq: int = radius * radius
		for z: int in range(-radius, radius + 1):
			for x: int in range(-radius, radius + 1):
				var d2: int = x * x + z * z
				if d2 <= radius_sq:
					offsets.append(Vector3i(x, z, d2))
		offsets.sort_custom(func(a: Vector3i, b: Vector3i) -> bool:
			if a.z != b.z:
				return a.z < b.z
			if a.x != b.x:
				return a.x < b.x
			return a.y < b.y
		)
		_rings[radius] = offsets
	return _rings[radius]


static func elapsed_ms(start_usec: int) -> float:
	return float(Time.get_ticks_usec() - start_usec) * 0.001


## Starts a frame at `focus` and returns its main-thread cap in milliseconds. Fast travel
## (>= 24 m/s, including teleports) or an immediate-ring backlog engages the burst cap,
## which is held for a short window and then decays back to the steady cap.
func begin_frame(focus: Vector3, delta_s: float, immediate_backlog: int = 0) -> float:
	var fast: bool = false
	if _has_focus and focus.is_finite():
		var travelled: float = Vector2(focus.x - _last_focus.x, focus.z - _last_focus.z).length()
		fast = travelled / maxf(delta_s, MIN_FRAME_DELTA_S) >= BURST_SPEED_MPS
	if focus.is_finite():
		_last_focus = focus
		_has_focus = true
	if fast or immediate_backlog > 0:
		_burst_hold = BURST_HOLD_FRAMES
	elif _burst_hold > 0:
		_burst_hold -= 1
	_frame_budget_ms = BURST_BUDGET_MS if _burst_hold > 0 else STEADY_BUDGET_MS
	_spent_ms.clear()
	return _frame_budget_ms


func is_burst() -> bool:
	return _burst_hold > 0


func get_frame_budget_ms() -> float:
	return _frame_budget_ms


## Clamps an interactive request (<= 3 ms) to the active cap; a burst frame scales it up
## to at most 4.5 ms. Larger loading-screen requests are not per-frame budgets.
func resolve_frame_budget_ms(requested_ms: float) -> float:
	if requested_ms > INTERACTIVE_MAX_REQUEST_MS:
		return requested_ms
	if is_burst():
		return minf(requested_ms * (BURST_BUDGET_MS / STEADY_BUDGET_MS), BURST_BUDGET_MS)
	return minf(requested_ms, STEADY_BUDGET_MS)


## Per-frame packet install quota scaled from the poll batch by the active cap.
func install_quota() -> int:
	return maxi(1, floori(float(POLL_BATCH) * _frame_budget_ms / STEADY_BUDGET_MS))


func category_budget_ms(category: StringName) -> float:
	return _frame_budget_ms * float(CATEGORY_SHARES.get(category, 0.0))


func can_spend(category: StringName, ms: float) -> bool:
	return float(_spent_ms.get(category, 0.0)) + ms <= category_budget_ms(category) + 1e-9


func charge(category: StringName, ms: float) -> void:
	_spent_ms[category] = float(_spent_ms.get(category, 0.0)) + maxf(ms, 0.0)


## Immediate ring (Chebyshev <= immediate_radius), then tiles inside the view cone, then
## the outer ring.
static func classify_priority(
	tile: Vector2i,
	focus_tile: Vector2i,
	view_xz: Vector2,
	view_cos: float = DEFAULT_VIEW_COS,
	immediate_radius: int = 1
) -> int:
	var d: Vector2i = tile - focus_tile
	if maxi(absi(d.x), absi(d.y)) <= immediate_radius:
		return PRIORITY_IMMEDIATE
	if view_xz.length_squared() > 1e-6 and Vector2(d).normalized().dot(view_xz.normalized()) >= view_cos:
		return PRIORITY_FRUSTUM
	return PRIORITY_OUTER


## Stable deterministic ordering of `{key, tx, tz}` items by (ring, distance, key).
static func order_by_priority(
	items: Array,
	focus_tile: Vector2i,
	view_xz: Vector2,
	view_cos: float = DEFAULT_VIEW_COS,
	immediate_radius: int = 1
) -> Array:
	var keyed: Array = []
	for item_v: Variant in items:
		var item: Dictionary = item_v as Dictionary
		var tile := Vector2i(int(item["tx"]), int(item["tz"]))
		keyed.append([
			classify_priority(tile, focus_tile, view_xz, view_cos, immediate_radius),
			tile.distance_squared_to(focus_tile),
			str(item["key"]),
			item,
		])
	keyed.sort_custom(func(a: Array, b: Array) -> bool:
		if a[0] != b[0]:
			return a[0] < b[0]
		if a[1] != b[1]:
			return a[1] < b[1]
		return a[2] < b[2]
	)
	var out: Array = []
	for k: Array in keyed:
		out.append(k[3])
	return out


## Tiles are retained until they leave the load radius by more than the hysteresis band.
static func should_evict(dist_sq: int, load_radius: int) -> bool:
	var keep_r: int = load_radius + EVICT_HYSTERESIS_TILES
	return dist_sq > keep_r * keep_r


func record_frame_ms(ms: float) -> void:
	var safe_ms: float = maxf(ms, 0.0)
	_frames += 1
	_last_ms = safe_ms
	_max_ms = maxf(_max_ms, safe_ms)
	if is_burst():
		_burst_frames += 1
	if safe_ms > _frame_budget_ms:
		_over_budget_frames += 1
	if safe_ms > HITCH_33_MS:
		_hitch_33 += 1
	if safe_ms > HITCH_50_MS:
		_hitch_50 += 1
	_samples.append(safe_ms)
	if _samples.size() > TELEMETRY_SAMPLES:
		_samples.pop_front()


func get_telemetry() -> Dictionary:
	var p95: float = 0.0
	if not _samples.is_empty():
		var sorted: Array[float] = _samples.duplicate()
		sorted.sort()
		p95 = sorted[ceili(float(sorted.size()) * 0.95) - 1]
	return {
		"frames": _frames,
		"burst": is_burst(),
		"burst_frames": _burst_frames,
		"frame_budget_ms": _frame_budget_ms,
		"steady_budget_ms": STEADY_BUDGET_MS,
		"burst_budget_ms": BURST_BUDGET_MS,
		"last_ms": _last_ms,
		"max_ms": _max_ms,
		"p95_ms": p95,
		"over_budget_frames": _over_budget_frames,
		"hitch_33ms": _hitch_33,
		"hitch_50ms": _hitch_50,
	}


func reset_telemetry() -> void:
	_frames = 0
	_burst_frames = 0
	_over_budget_frames = 0
	_hitch_33 = 0
	_hitch_50 = 0
	_max_ms = 0.0
	_last_ms = 0.0
	_samples.clear()


## Forgets the focus history so the next frame starts steady (used on clear / reconfigure).
func reset_focus() -> void:
	_has_focus = false
	_burst_hold = 0
	_frame_budget_ms = STEADY_BUDGET_MS
	_spent_ms.clear()


## Deterministic simulation state (focus history + burst hold) for replay round-trips.
func capture_state() -> Dictionary:
	return {
		"has_focus": _has_focus,
		"last_focus": [snappedf(_last_focus.x, 0.0001), snappedf(_last_focus.y, 0.0001), snappedf(_last_focus.z, 0.0001)],
		"burst_hold": _burst_hold,
	}


func restore_state(data: Dictionary) -> void:
	var lf: Array = data.get("last_focus", [0.0, 0.0, 0.0]) as Array
	_has_focus = bool(data.get("has_focus", false)) and lf.size() == 3
	_last_focus = Vector3(float(lf[0]), float(lf[1]), float(lf[2])) if lf.size() == 3 else Vector3.ZERO
	_burst_hold = clampi(int(data.get("burst_hold", 0)), 0, BURST_HOLD_FRAMES)
	_frame_budget_ms = BURST_BUDGET_MS if _burst_hold > 0 else STEADY_BUDGET_MS
	_spent_ms.clear()
