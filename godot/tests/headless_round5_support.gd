extends SceneTree

const SEED := 20261221
const TILE := Vector2i(-14, -14)
const PROBE := Vector3(-440.0, 80.0, -435.0)
const PLAN := "res://data/capital_relief_v05.json"
const COMPOSITION := "res://data/capital_composition_v06.json"

var _failures: Array[String] = []
var _request_peak_usec: int = 0

func _initialize() -> void:
	_run.call_deferred()

func _check(condition: bool, detail: String) -> void:
	if not condition:
		_failures.append(detail)
		printerr(detail)

func _prepare(wg: Node, lod: int) -> int:
	var start: int = Time.get_ticks_usec()
	var token: int = int(wg.call("prepare_habitat_support_lod", TILE.x, TILE.y, lod))
	_request_peak_usec = maxi(_request_peak_usec, Time.get_ticks_usec() - start)
	return token

func _wait_token(wg: Node, lod: int) -> int:
	for attempt: int in range(500):
		var token: int = _prepare(wg, lod)
		if token != 0:
			return token
		OS.delay_msec(1)
	return 0

func _sample(wg: Node, point: Vector3, lod: int) -> Dictionary:
	return wg.call("sample_habitat_support_lod", point.x, point.y, point.z, lod) as Dictionary

func _run() -> void:
	var async_wg := ClassDB.instantiate(&"SeedWorldGenNode") as Node
	var sync_wg := ClassDB.instantiate(&"SeedWorldGenNode") as Node
	if async_wg == null or not async_wg.has_method("prepare_habitat_support_lod"):
		printerr("Prepared resident support API unavailable")
		quit(1)
		return
	root.add_child(async_wg)
	root.add_child(sync_wg)
	var plan: String = FileAccess.get_file_as_string(PLAN)
	for wg: Node in [async_wg, sync_wg]:
		var configured: Dictionary = wg.call("configure_relief_v5", SEED, plan, {"worker_threads": 1})
		_check(bool(configured.get("ok")), "Relief pipeline initialization failed")
	var checked: int = 0
	var last_token: int = 0
	for lod: int in range(4):
		_check(_prepare(async_wg, lod) == 0, "Preparing a new LOD must defer to the worker")
		var token: int = _wait_token(async_wg, lod)
		_check(token > last_token and _prepare(async_wg, lod) == token, "Prepared token must identify the resident LOD")
		last_token = token
		for lz: int in range(32):
			for lx: int in range(32):
				var p := Vector3(TILE.x * 32 + lx + 0.25, 80.0, TILE.y * 32 + lz + 0.75)
				_check(_sample(async_wg, p, lod) == _sample(sync_wg, p, lod), "Pinned support parity failed at %s LOD %d" % [p, lod])
				checked += 1

	var token_before_edit: int = _wait_token(async_wg, 1)
	var prior: Dictionary = _sample(async_wg, PROBE, 1)
	_check(bool(prior.get("ok")), "Expected support at the unprotected edit point")
	var edit := {"kind": "carve", "shape": "sphere",
		"center_xyz": Vector3(PROBE.x, float(prior.get("y_m", 30.0)), PROBE.z), "radius_m": 3.5}
	for wg: Node in [async_wg, sync_wg]:
		var result: Dictionary = wg.call("apply_relief_edit_v5", edit)
		_check(bool(result.get("ok")), "Expected the unprotected terrain edit to succeed")
	_check(_prepare(async_wg, 1) == 0, "A terrain edit must invalidate the prepared token")
	var edited_token: int = _wait_token(async_wg, 1)
	var edited: Dictionary = _sample(async_wg, PROBE, 1)
	_check(edited_token > token_before_edit and edited == _sample(sync_wg, PROBE, 1) and edited != prior,
		"After an edit, prepared support must match the fresh synchronous result")

	var composition: String = FileAccess.get_file_as_string(COMPOSITION)
	var solved: Dictionary = async_wg.call("solve_capital_site_v7", composition, {})
	_check(bool(solved.get("ok")), "Expected the live site solution to install")
	_check(_prepare(async_wg, 1) == 0, "A newly installed site must invalidate the prepared token")
	var site_token: int = _wait_token(async_wg, 1)
	_check(site_token > edited_token and _prepare(async_wg, 1) == site_token,
		"Expected a new stable support token for the installed site")
	_check(_prepare(async_wg, -1) == -1, "Invalid LOD must not enqueue a support request")

	async_wg.free()
	sync_wg.free()
	print("PREPARED_HABITAT_SUPPORT ", JSON.stringify({
		"passed": _failures.is_empty(),
		"support_queries_compared": checked,
		"lods_checked": 4,
		"request_peak_usec": _request_peak_usec,
		"distinct_edit_and_site_tokens": site_token > edited_token and edited_token > token_before_edit,
		"failures": _failures,
	}))
	quit(0 if _failures.is_empty() else 1)
