class_name SeedReliefTileQueue
extends RefCounted

## Prioritized Tile Request Queue, Deduplication, Stale-Revision Filter,
## Per-Frame Commit Budgeter, and Bounded LRU Cache for v0.5.0 Relief Streaming (WP-050-Q).
##
## Pure RefCounted controller: owns 0 scene Nodes and leaks 0 RIDs/orphans.

const DEFAULT_MAX_RESIDENT_TILES: int = 240
const DEFAULT_MAX_MEMORY_MIB: float = 512.0
const DEFAULT_MAX_INFLIGHT: int = 16
const DEFAULT_COMMIT_HISTORY_SIZE: int = 256
const DEFAULT_STALE_INFLIGHT_MS: float = 15000.0
const BYTES_PER_MIB: int = 1048576

var _max_resident_tiles: int = DEFAULT_MAX_RESIDENT_TILES
var _max_memory_bytes: int = int(DEFAULT_MAX_MEMORY_MIB * float(BYTES_PER_MIB))
var _max_inflight: int = DEFAULT_MAX_INFLIGHT

var _expected_revision: int = 0
var _dropped_stale_count: int = 0
var _lru_evictions: int = 0
var _total_dispatched: int = 0
var _total_staged: int = 0
var _pruned_inflight_unpolled: int = 0
var _empty_orphan_polls: int = 0

# Pending requests awaiting dispatch to Rust worker pool: tile_key -> Dictionary
var _pending_by_tile: Dictionary = {}

# In-flight requests currently running on Rust worker threads: tile_key -> Dictionary
var _inflight_by_tile: Dictionary = {}

# Ready MeshPackets polled from Rust awaiting budgeted main-thread commit: tile_key -> Dictionary
var _ready_by_tile: Dictionary = {}

# Active time-sliced staging jobs (incremental Jolt collider slicing): tile_key -> spec_sig
var _staging_sig_by_tile: Dictionary = {}

# Resident tile metadata tracked for deduplication, memory cap, and LRU eviction: tile_key -> Dictionary
var _resident_meta: Dictionary = {}
var _total_resident_bytes: int = 0
var _total_terrain_tris: int = 0

# Main-thread commit timing telemetry (P95 <= 2.0 ms/frame budget enforcement)
var _commit_samples_ms: Array[float] = []
var _last_commit_ms: float = 0.0
var _p95_commit_ms: float = 0.0
var _p95_commit_dirty: bool = false
var _ema_tile_commit_ms: float = 0.45
var _ema_staging_stage_ms: Dictionary = {}


func configure(options: Dictionary = {}) -> void:
	clear()
	var max_tiles: int = clampi(int(options.get("max_resident_tiles", DEFAULT_MAX_RESIDENT_TILES)), 16, 1024)
	var max_mib: float = clampf(float(options.get("max_memory_mib", DEFAULT_MAX_MEMORY_MIB)), 16.0, 2048.0)
	var max_inf: int = clampi(int(options.get("max_inflight", DEFAULT_MAX_INFLIGHT)), 2, 64)
	set_limits(max_tiles, max_mib, max_inf)
	_expected_revision = maxi(0, int(options.get("initial_revision", 0)))


func set_limits(max_resident_tiles: int, max_memory_mib: float = DEFAULT_MAX_MEMORY_MIB, max_inflight: int = DEFAULT_MAX_INFLIGHT) -> void:
	_max_resident_tiles = clampi(max_resident_tiles, 16, 1024)
	_max_memory_bytes = maxi(16 * BYTES_PER_MIB, int(clampf(max_memory_mib, 16.0, 2048.0) * float(BYTES_PER_MIB)))
	_max_inflight = clampi(max_inflight, 2, 64)


func clear() -> void:
	_pending_by_tile.clear()
	_inflight_by_tile.clear()
	_ready_by_tile.clear()
	_staging_sig_by_tile.clear()
	_resident_meta.clear()
	_commit_samples_ms.clear()
	_total_resident_bytes = 0
	_total_terrain_tris = 0
	_expected_revision = 0
	_dropped_stale_count = 0
	_lru_evictions = 0
	_total_dispatched = 0
	_total_staged = 0
	_pruned_inflight_unpolled = 0
	_empty_orphan_polls = 0
	_last_commit_ms = 0.0
	_p95_commit_ms = 0.0
	_p95_commit_dirty = false
	_ema_tile_commit_ms = 0.45
	_ema_staging_stage_ms.clear()


# ------------------------------------------------------------------------------
# Canonical Key & Memory Estimation Helpers
# ------------------------------------------------------------------------------

static func tile_key(tx: int, tz: int) -> String:
	return "%d,%d" % [tx, tz]


static func habitat_key(tx: int, tz: int) -> String:
	return "%d_%d" % [tx, tz]


static func normalize_neighbor_lods(nl_v: Variant, fallback_lod: int) -> Array[int]:
	var cl: int = clampi(fallback_lod, 0, 3)
	var out: Array[int] = [cl, cl, cl, cl]
	if nl_v is Array:
		var arr: Array = nl_v as Array
		for i: int in range(mini(4, arr.size())):
			var val: int = int(arr[i])
			out[i] = cl if val < 0 else clampi(val, 0, 3)
	elif nl_v is Dictionary:
		var d: Dictionary = nl_v as Dictionary
		var keys: Array[String] = ["west", "east", "north", "south"]
		for i: int in range(4):
			if d.has(keys[i]):
				var val: int = int(d[keys[i]])
				out[i] = cl if val < 0 else clampi(val, 0, 3)
	return out


static func effective_neighbor_lods(center_lod: int, nl: Array[int]) -> Array[int]:
	# Rust `stitch_lod_border` only modifies edges facing strictly coarser neighbors (nbr_lod > center_lod)
	var cl: int = clampi(center_lod, 0, 3)
	var out: Array[int] = [cl, cl, cl, cl]
	for i: int in range(mini(4, nl.size())):
		out[i] = maxi(cl, clampi(nl[i], 0, 3))
	return out


static func neighbor_lods_signature(nl: Array[int]) -> String:
	if nl.size() < 4:
		return "1,1,1,1"
	return "%d,%d,%d,%d" % [nl[0], nl[1], nl[2], nl[3]]


static func spec_signature(lod: int, revision: int, nl_sig: String) -> String:
	return "L%d|R%d|N%s" % [lod, revision, nl_sig]


static func estimate_packet_bytes(pkt: Dictionary) -> int:
	var vcount: int = int(pkt.get("vertex_count", 0))
	if vcount <= 0 and pkt.get("positions", null) is PackedVector3Array:
		vcount = (pkt["positions"] as PackedVector3Array).size()
	var icount: int = 0
	if pkt.get("indices", null) is PackedInt32Array:
		icount = (pkt["indices"] as PackedInt32Array).size()
	var ccount: int = 0
	if pkt.get("collider_tris", null) is PackedVector3Array:
		ccount = (pkt["collider_tris"] as PackedVector3Array).size()
	# Per vertex: pos(12) + norm(12) + uv(8) + color(16) + custom0(16) + custom1(16) = 80 bytes
	# Plus index buffer (4B each), collider vertices (12B each + BVH ~2x), and Godot node overhead (~8 KiB).
	return vcount * 80 + icount * 4 + ccount * 24 + 8192


# ------------------------------------------------------------------------------
# Revision & Stale-Packet Management
# ------------------------------------------------------------------------------

func get_expected_revision() -> int:
	return _expected_revision


func set_expected_revision(new_rev: int) -> int:
	if new_rev <= _expected_revision:
		return 0
	_expected_revision = new_rev
	var dropped: int = 0

	# Purge queued pending items tagged with stale revision
	var stale_pending: Array[String] = []
	for k_v: Variant in _pending_by_tile.keys():
		var rec: Dictionary = _pending_by_tile[k_v] as Dictionary
		if int(rec.get("revision", 0)) < _expected_revision:
			stale_pending.append(str(k_v))
	for k: String in stale_pending:
		_pending_by_tile.erase(k)
		dropped += 1

	# Purge stale in-flight tracking (Rust worker pool also drops stale jobs/results)
	var stale_inflight: Array[String] = []
	for k_v: Variant in _inflight_by_tile.keys():
		var rec: Dictionary = _inflight_by_tile[k_v] as Dictionary
		if int(rec.get("revision", 0)) < _expected_revision:
			stale_inflight.append(str(k_v))
	for k: String in stale_inflight:
		_inflight_by_tile.erase(k)
		dropped += 1

	# Purge already-polled staged packets awaiting commit that belong to older revisions
	var stale_ready: Array[String] = []
	for k_v: Variant in _ready_by_tile.keys():
		var rec: Dictionary = _ready_by_tile[k_v] as Dictionary
		if int(rec.get("revision", 0)) < _expected_revision:
			stale_ready.append(str(k_v))
	for k: String in stale_ready:
		_ready_by_tile.erase(k)
		dropped += 1

	_dropped_stale_count += dropped
	_pruned_inflight_unpolled = 0
	_empty_orphan_polls = 0
	return dropped


func add_dropped_stale(count: int) -> void:
	if count > 0:
		_dropped_stale_count += count


# ------------------------------------------------------------------------------
# Priority Queueing & Deduplicated Dispatch
# ------------------------------------------------------------------------------

func _score_priority(
	tx: int,
	tz: int,
	lod: int,
	urgent: bool,
	focus_tile: Vector2i,
	focus_dir_xz: Vector2
) -> float:
	var dx: float = float(tx - focus_tile.x)
	var dz: float = float(tz - focus_tile.y)
	var dist_sq: float = dx * dx + dz * dz
	var dist: float = sqrt(dist_sq)
	var dir_bonus: float = 0.0
	if dist > 0.25 and focus_dir_xz.length_squared() > 0.01:
		var fwd: Vector2 = focus_dir_xz.normalized()
		var to_tile: Vector2 = Vector2(dx / dist, dz / dist)
		# Gentle view-direction priority boost without starving close underfoot tiles
		dir_bonus = -fwd.dot(to_tile) * minf(dist * 0.35, 1.8)
	var urgent_bias: float = -10000.0 if urgent else 0.0
	return urgent_bias + dist_sq + dir_bonus + float(lod) * 0.05


func enqueue_requests(
	requests: Array[Dictionary],
	focus_tile: Vector2i,
	focus_dir_xz: Vector2 = Vector2.ZERO
) -> int:
	var added: int = 0
	for req: Dictionary in requests:
		var tx: int = int(req.get("tile_x", 0))
		var tz: int = int(req.get("tile_z", 0))
		var lod: int = clampi(int(req.get("lod", 1)), 0, 3)
		var urgent: bool = bool(req.get("urgent", false))
		var nl: Array[int] = normalize_neighbor_lods(req.get("neighbor_lods", null), lod)
		var eff_nl: Array[int] = effective_neighbor_lods(lod, nl)
		var nl_sig: String = neighbor_lods_signature(eff_nl)
		var sig: String = spec_signature(lod, _expected_revision, nl_sig)
		var tkey: String = tile_key(tx, tz)

		# Skip if resident already matches exact (lod, revision, neighbor_lods) unless explicitly forced
		var force_rebuild: bool = bool(req.get("force", false))
		if not force_rebuild and _resident_meta.has(tkey):
			var rmeta: Dictionary = _resident_meta[tkey] as Dictionary
			if str(rmeta.get("spec_sig", "")) == sig:
				continue

		# Skip if already actively staging on main thread with matching spec
		if _staging_sig_by_tile.has(tkey) and str(_staging_sig_by_tile[tkey]) == sig:
			continue

		# Skip if already staged for commit with matching spec
		if _ready_by_tile.has(tkey):
			var rd: Dictionary = _ready_by_tile[tkey] as Dictionary
			if str(rd.get("spec_sig", "")) == sig:
				if urgent:
					rd["urgent"] = true
				continue

		# Skip if already in-flight with matching (tile_x, tile_z, lod, revision, neighbor_lods)
		if _inflight_by_tile.has(tkey):
			var inf: Dictionary = _inflight_by_tile[tkey] as Dictionary
			if str(inf.get("spec_sig", "")) == sig:
				if urgent:
					inf["urgent"] = true
				continue

		var prio: float = _score_priority(tx, tz, lod, urgent, focus_tile, focus_dir_xz)
		if _pending_by_tile.has(tkey):
			var cur: Dictionary = _pending_by_tile[tkey] as Dictionary
			if str(cur.get("spec_sig", "")) == sig:
				cur["priority"] = minf(float(cur.get("priority", prio)), prio)
				cur["urgent"] = bool(cur.get("urgent", false)) or urgent
				continue

		_pending_by_tile[tkey] = {
			"key": tkey,
			"tile_x": tx,
			"tile_z": tz,
			"lod": lod,
			"revision": _expected_revision,
			"neighbor_lods": nl,
			"neighbor_sig": nl_sig,
			"spec_sig": sig,
			"urgent": urgent,
			"priority": prio,
		}
		added += 1
	return added


func enqueue_urgent_tile(
	tx: int,
	tz: int,
	lod: int,
	neighbor_lods: Array[int],
	focus_tile: Vector2i,
	focus_dir_xz: Vector2 = Vector2.ZERO
) -> bool:
	var reqs: Array[Dictionary] = [{
		"tile_x": tx,
		"tile_z": tz,
		"lod": lod,
		"neighbor_lods": neighbor_lods,
		"urgent": true,
	}]
	return enqueue_requests(reqs, focus_tile, focus_dir_xz) > 0


func prune_pending_outside(
	focus_tile: Vector2i,
	max_keep_radius_tiles: int,
	protected_key: String = ""
) -> int:
	var max_r_sq: int = max_keep_radius_tiles * max_keep_radius_tiles
	var drop_pending: Array[String] = []
	for k_v: Variant in _pending_by_tile.keys():
		var k: String = str(k_v)
		if not protected_key.is_empty() and k == protected_key:
			continue
		var rec: Dictionary = _pending_by_tile[k_v] as Dictionary
		var dx: int = int(rec["tile_x"]) - focus_tile.x
		var dz: int = int(rec["tile_z"]) - focus_tile.y
		if dx * dx + dz * dz > max_r_sq:
			drop_pending.append(k)
	for k: String in drop_pending:
		_pending_by_tile.erase(k)

	var drop_ready: Array[String] = []
	for k_v: Variant in _ready_by_tile.keys():
		var k: String = str(k_v)
		if not protected_key.is_empty() and k == protected_key:
			continue
		var rec: Dictionary = _ready_by_tile[k_v] as Dictionary
		var dx: int = int(rec["tile_x"]) - focus_tile.x
		var dz: int = int(rec["tile_z"]) - focus_tile.y
		if dx * dx + dz * dz > max_r_sq:
			drop_ready.append(k)
	for k: String in drop_ready:
		var old_ready: Dictionary = _ready_by_tile[k] as Dictionary
		old_ready.clear()
		_ready_by_tile.erase(k)

	var drop_inflight: Array[String] = []
	for k_v: Variant in _inflight_by_tile.keys():
		var k: String = str(k_v)
		if not protected_key.is_empty() and k == protected_key:
			continue
		var rec: Dictionary = _inflight_by_tile[k_v] as Dictionary
		var dx: int = int(rec["tile_x"]) - focus_tile.x
		var dz: int = int(rec["tile_z"]) - focus_tile.y
		if dx * dx + dz * dz > max_r_sq:
			drop_inflight.append(k)
	for k: String in drop_inflight:
		_inflight_by_tile.erase(k)
	if not drop_inflight.is_empty():
		_pruned_inflight_unpolled += drop_inflight.size()
		_empty_orphan_polls = 0

	var total_dropped: int = drop_pending.size() + drop_ready.size() + drop_inflight.size()
	return total_dropped


func has_unpolled_pruned_inflight() -> bool:
	return _pruned_inflight_unpolled > 0


func note_empty_poll() -> void:
	if _inflight_by_tile.is_empty() and _pruned_inflight_unpolled > 0:
		_empty_orphan_polls += 1
		if _empty_orphan_polls >= 30:
			_pruned_inflight_unpolled = 0
			_empty_orphan_polls = 0
	else:
		_empty_orphan_polls = 0


func sweep_stale_inflight(max_age_ms: float = DEFAULT_STALE_INFLIGHT_MS) -> int:
	if _inflight_by_tile.is_empty() or max_age_ms <= 0.0:
		return 0
	var now_usec: int = Time.get_ticks_usec()
	var max_age_usec: int = int(max_age_ms * 1000.0)
	var stale_keys: Array[String] = []
	for k_v: Variant in _inflight_by_tile.keys():
		var rec: Dictionary = _inflight_by_tile[k_v] as Dictionary
		if not rec.has("dispatched_usec"):
			continue
		var disp_usec: int = int(rec["dispatched_usec"])
		if (now_usec - disp_usec) >= max_age_usec:
			stale_keys.append(str(k_v))
	for k: String in stale_keys:
		_inflight_by_tile.erase(k)
	if not stale_keys.is_empty():
		_dropped_stale_count += stale_keys.size()
	return stale_keys.size()


func pop_dispatch_batch(
	max_batch: int,
	focus_tile: Vector2i,
	focus_dir_xz: Vector2 = Vector2.ZERO
) -> Array:
	# Strictly return untyped Array for godot-rust VarArray (Array<Variant>) parameter compatibility
	var out: Array = []
	if _pending_by_tile.is_empty() or max_batch <= 0:
		return out

	var candidates: Array[Dictionary] = []
	for k_v: Variant in _pending_by_tile.keys():
		var rec: Dictionary = _pending_by_tile[k_v] as Dictionary
		var prio: float = _score_priority(
			int(rec["tile_x"]),
			int(rec["tile_z"]),
			int(rec["lod"]),
			bool(rec.get("urgent", false)),
			focus_tile,
			focus_dir_xz
		)
		rec["priority"] = prio
		candidates.append(rec)

	candidates.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var pa: float = float(a["priority"])
		var pb: float = float(b["priority"])
		if absf(pa - pb) > 1e-5:
			return pa < pb
		return str(a["key"]) < str(b["key"])
	)

	for rec: Dictionary in candidates:
		if out.size() >= max_batch:
			break
		var urgent: bool = bool(rec.get("urgent", false))
		var inflight_cap: int = (_max_inflight + 8) if urgent else _max_inflight
		if _inflight_by_tile.size() >= inflight_cap:
			if not urgent:
				break
			continue
		var tkey: String = str(rec["key"])
		_pending_by_tile.erase(tkey)
		rec["dispatched_usec"] = Time.get_ticks_usec()
		_inflight_by_tile[tkey] = rec
		_total_dispatched += 1
		var nl_arr: Array = []
		for v: int in (rec["neighbor_lods"] as Array[int]):
			nl_arr.append(v)
		out.append({
			"tile_x": int(rec["tile_x"]),
			"tile_z": int(rec["tile_z"]),
			"lod": int(rec["lod"]),
			"neighbor_lods": nl_arr,
		})
	return out


# ------------------------------------------------------------------------------
# Polled Packet Staging, Stale Filtering & Budgeted Commit
# ------------------------------------------------------------------------------

func stage_polled_packets(
	packets: Array,
	focus_tile: Vector2i,
	max_keep_radius_tiles: int = -1,
	protected_key: String = ""
) -> Dictionary:
	var staged: int = 0
	var dropped_stale: int = 0
	var max_r_sq: int = max_keep_radius_tiles * max_keep_radius_tiles if max_keep_radius_tiles >= 0 else -1
	if not packets.is_empty():
		_empty_orphan_polls = 0
	for pkt_v: Variant in packets:
		if not (pkt_v is Dictionary):
			continue
		var pkt: Dictionary = pkt_v as Dictionary
		if not bool(pkt.get("ok", false)):
			if pkt.has("tile_x") and pkt.has("tile_z"):
				var fail_key: String = tile_key(int(pkt["tile_x"]), int(pkt["tile_z"]))
				if _inflight_by_tile.has(fail_key):
					_inflight_by_tile.erase(fail_key)
				elif _pruned_inflight_unpolled > 0:
					_pruned_inflight_unpolled -= 1
			continue
		var tx: int = int(pkt.get("tile_x", 0))
		var tz: int = int(pkt.get("tile_z", 0))
		var lod: int = clampi(int(pkt.get("lod", 1)), 0, 3)
		var rev_dict: Dictionary = pkt.get("revision", {}) as Dictionary
		var pkt_rev: int = int(rev_dict.get("terrain_edit_revision", 0))
		var tkey: String = tile_key(tx, tz)

		var was_urgent: bool = false
		var nl_sig: String = neighbor_lods_signature([lod, lod, lod, lod])
		var superseded_by_inflight_rev: bool = false
		if _inflight_by_tile.has(tkey):
			var inf: Dictionary = _inflight_by_tile[tkey] as Dictionary
			was_urgent = bool(inf.get("urgent", false))
			if int(inf.get("lod", lod)) == lod:
				nl_sig = str(inf.get("neighbor_sig", nl_sig))
			if int(inf.get("revision", pkt_rev)) > pkt_rev:
				superseded_by_inflight_rev = true
			# Always erase completed/superseded inflight entry so active_jobs can never leak permanently
			_inflight_by_tile.erase(tkey)
		elif _pruned_inflight_unpolled > 0:
			_pruned_inflight_unpolled -= 1

		if superseded_by_inflight_rev or pkt_rev < _expected_revision:
			dropped_stale += 1
			_dropped_stale_count += 1
			continue

		if max_r_sq >= 0 and (protected_key.is_empty() or tkey != protected_key):
			var dx: int = tx - focus_tile.x
			var dz: int = tz - focus_tile.y
			if dx * dx + dz * dz > max_r_sq:
				dropped_stale += 1
				_dropped_stale_count += 1
				continue

		var sig: String = spec_signature(lod, pkt_rev, nl_sig)

		# Reject if a strictly newer revision is already staged for this tile
		if _ready_by_tile.has(tkey):
			var prev_ready: Dictionary = _ready_by_tile[tkey] as Dictionary
			var prev_rev: int = int(prev_ready.get("revision", 0))
			if pkt_rev < prev_rev:
				dropped_stale += 1
				_dropped_stale_count += 1
				continue
			if pkt_rev > prev_rev:
				dropped_stale += 1
				_dropped_stale_count += 1

		var prio: float = _score_priority(tx, tz, lod, was_urgent, focus_tile, Vector2.ZERO)
		_ready_by_tile[tkey] = {
			"key": tkey,
			"tile_x": tx,
			"tile_z": tz,
			"lod": lod,
			"revision": pkt_rev,
			"neighbor_sig": nl_sig,
			"spec_sig": sig,
			"urgent": was_urgent,
			"priority": prio,
			"packet": pkt,
		}
		staged += 1
		_total_staged += 1
	return {
		"staged": staged,
		"dropped_stale": dropped_stale,
	}


func has_ready_packets() -> bool:
	return not _ready_by_tile.is_empty()


func peek_ready_count() -> int:
	return _ready_by_tile.size()


func peek_next_ready_is_urgent(focus_tile: Vector2i) -> bool:
	var best_key: String = _find_best_ready_key(focus_tile)
	if best_key.is_empty():
		return false
	return _ready_packet_is_urgent(_ready_by_tile[best_key], focus_tile)


static func _ready_packet_is_urgent(rec: Dictionary, focus_tile: Vector2i) -> bool:
	if bool(rec.get("urgent", false)):
		return true
	var dx: int = int(rec["tile_x"]) - focus_tile.x
	var dz: int = int(rec["tile_z"]) - focus_tile.y
	return absi(dx) <= 1 and absi(dz) <= 1


func pop_next_ready_packet(focus_tile: Vector2i) -> Dictionary:
	var best_key: String = _find_best_ready_key(focus_tile)
	if best_key.is_empty():
		return {}
	var rec: Dictionary = _ready_by_tile[best_key] as Dictionary
	_ready_by_tile.erase(best_key)
	return rec


func pop_next_budgeted_ready_packet(
	focus_tile: Vector2i,
	frame_start_usec: int,
	budget_ms: float,
	completed_units: int,
	slice_threshold_tris: int
) -> Dictionary:
	var best_key: String = _find_best_ready_key(focus_tile)
	if best_key.is_empty():
		return {}
	var rec: Dictionary = _ready_by_tile[best_key]
	var urgent: bool = _ready_packet_is_urgent(rec, focus_tile)
	var estimated_ms: float = _estimate_ready_packet_ms(rec, slice_threshold_tris)
	var pkt: Dictionary = rec["packet"]
	var col_v: Variant = pkt.get("collider_tris", null)
	var col_tris: int = (col_v as PackedVector3Array).size() / 3 if (col_v is PackedVector3Array) else 0
	var trust_heavy_collider: bool = col_tris > 800 and col_tris <= slice_threshold_tris
	if completed_units > 0 and not should_continue_commit(frame_start_usec, budget_ms, completed_units, urgent, estimated_ms, trust_heavy_collider):
		return {}
	_ready_by_tile.erase(best_key)
	return rec


func _find_best_ready_key(focus_tile: Vector2i) -> String:
	var best_key: String = ""
	var best_prio: float = INF
	for k: String in _ready_by_tile:
		var rec: Dictionary = _ready_by_tile[k] as Dictionary
		var p: float = _score_priority(
			int(rec["tile_x"]),
			int(rec["tile_z"]),
			int(rec["lod"]),
			bool(rec.get("urgent", false)),
			focus_tile,
			Vector2.ZERO
		)
		if p < best_prio or (absf(p - best_prio) <= 1e-5 and (best_key.is_empty() or k < best_key)):
			best_prio = p
			best_key = k
	return best_key


func mark_staging(tx: int, tz: int, lod: int, revision: int, nl_sig: String) -> void:
	var tkey: String = tile_key(tx, tz)
	_staging_sig_by_tile[tkey] = spec_signature(lod, revision, nl_sig)


func clear_staging_key(tkey: String) -> void:
	_staging_sig_by_tile.erase(tkey)


func get_staging_count() -> int:
	return _staging_sig_by_tile.size()


func peek_next_ready_estimate_ms(focus_tile: Vector2i, slice_threshold_tris: int = 1300) -> float:
	var best_key: String = _find_best_ready_key(focus_tile)
	if best_key.is_empty():
		return 0.0
	return _estimate_ready_packet_ms(_ready_by_tile[best_key], slice_threshold_tris)


static func _estimate_ready_packet_ms(rec: Dictionary, slice_threshold_tris: int) -> float:
	var pkt: Dictionary = rec["packet"]
	var indices_v: Variant = pkt.get("indices", null)
	var tri_count: int = (indices_v as PackedInt32Array).size() / 3 if (indices_v is PackedInt32Array) else 0
	var col_v: Variant = pkt.get("collider_tris", null)
	var col_tris: int = (col_v as PackedVector3Array).size() / 3 if (col_v is PackedVector3Array) else 0
	if col_tris > slice_threshold_tris:
		# Step 0 of time-sliced staging only builds ArrayMesh + dormant node
		return 0.28 + float(tri_count) * 0.00009
	return 0.22 + float(tri_count) * 0.00009 + float(col_tris) * 0.00088


func should_continue_commit(
	frame_start_usec: int,
	max_commit_ms: float,
	committed_this_frame: int,
	next_is_urgent: bool = false,
	estimated_next_ms: float = -1.0,
	trust_estimate: bool = false
) -> bool:
	if committed_this_frame <= 0:
		# Unconditional forward-progress guarantee: ALWAYS allow committing at least 1
		# highest-priority ready/staging unit per frame even when elapsed_ms >= budget_ms
		# or THROTTLE_HARD reduced budget_ms.
		return true
	var budget_ms: float = maxf(max_commit_ms, 0.25)
	var elapsed_ms: float = float(Time.get_ticks_usec() - frame_start_usec) / 1000.0
	var throttled_budget: bool = budget_ms <= 1.5
	var safety_ratio: float = (0.85 if next_is_urgent else 0.78) if throttled_budget else (0.70 if next_is_urgent else 0.62)
	var safety_budget: float = budget_ms * safety_ratio
	if elapsed_ms >= safety_budget:
		return false
	var measured_est_ms: float = maxf(_ema_tile_commit_ms * (1.10 if throttled_budget else 1.15), 0.08)
	var est_ms: float = measured_est_ms
	if estimated_next_ms >= 0.0:
		est_ms = maxf(estimated_next_ms, 0.05) if trust_estimate else minf(estimated_next_ms, measured_est_ms)
	return (elapsed_ms + est_ms) <= safety_budget


func estimate_staging_step_ms(stage_name: String, fallback_ms: float) -> float:
	if _ema_staging_stage_ms.has(stage_name):
		return maxf(float(_ema_staging_stage_ms[stage_name]) * 1.05, 0.05)
	if stage_name == "finalize":
		return 0.08
	if stage_name == "partition":
		return minf(fallback_ms, 0.42)
	return maxf(fallback_ms, 0.08)


func record_staging_step_ms(stage_name: String, step_ms: float) -> void:
	if step_ms < 0.0 or is_nan(step_ms) or is_inf(step_ms):
		return
	if _ema_staging_stage_ms.has(stage_name):
		_ema_staging_stage_ms[stage_name] = lerpf(float(_ema_staging_stage_ms[stage_name]), step_ms, 0.30)
	else:
		_ema_staging_stage_ms[stage_name] = step_ms


func record_tile_install_ms(tile_ms: float) -> void:
	if tile_ms >= 0.0 and not is_nan(tile_ms) and not is_inf(tile_ms):
		_ema_tile_commit_ms = lerpf(_ema_tile_commit_ms, tile_ms, 0.25)


func record_commit_duration_ms(commit_ms: float) -> void:
	var safe_ms: float = maxf(0.0, commit_ms)
	_last_commit_ms = safe_ms
	_commit_samples_ms.append(safe_ms)
	if _commit_samples_ms.size() > DEFAULT_COMMIT_HISTORY_SIZE:
		_commit_samples_ms.pop_front()
	_p95_commit_dirty = true


func get_last_commit_ms() -> float:
	return _last_commit_ms


func get_p95_commit_ms() -> float:
	if _p95_commit_dirty:
		var sorted: Array[float] = _commit_samples_ms.duplicate()
		sorted.sort()
		_p95_commit_ms = sorted[ceili(float(sorted.size()) * 0.95) - 1]
		_p95_commit_dirty = false
	return _p95_commit_ms


# ------------------------------------------------------------------------------
# Resident Tile Accounting & Bounded LRU Eviction
# ------------------------------------------------------------------------------

func register_resident(
	tx: int,
	tz: int,
	lod: int,
	revision: int,
	nl_sig: String,
	terrain_tris: int,
	est_bytes: int,
	tick: int
) -> void:
	var tkey: String = tile_key(tx, tz)
	if _resident_meta.has(tkey):
		var prev: Dictionary = _resident_meta[tkey] as Dictionary
		_total_resident_bytes = maxi(0, _total_resident_bytes - int(prev.get("est_bytes", 0)))
		_total_terrain_tris = maxi(0, _total_terrain_tris - int(prev.get("terrain_tris", 0)))

	var safe_bytes: int = maxi(0, est_bytes)
	var safe_tris: int = maxi(0, terrain_tris)
	var sig: String = spec_signature(lod, revision, nl_sig)
	_resident_meta[tkey] = {
		"key": tkey,
		"tile_x": tx,
		"tile_z": tz,
		"lod": lod,
		"revision": revision,
		"neighbor_sig": nl_sig,
		"spec_sig": sig,
		"terrain_tris": safe_tris,
		"est_bytes": safe_bytes,
		"last_used_tick": tick,
	}
	_total_resident_bytes += safe_bytes
	_total_terrain_tris += safe_tris

	# Clear redundant pending/inflight/ready entries matching this newly installed spec
	if _pending_by_tile.has(tkey) and str((_pending_by_tile[tkey] as Dictionary).get("spec_sig", "")) == sig:
		_pending_by_tile.erase(tkey)
	if _inflight_by_tile.has(tkey) and str((_inflight_by_tile[tkey] as Dictionary).get("spec_sig", "")) == sig:
		_inflight_by_tile.erase(tkey)
	if _ready_by_tile.has(tkey) and str((_ready_by_tile[tkey] as Dictionary).get("spec_sig", "")) == sig:
		_ready_by_tile.erase(tkey)
	if _staging_sig_by_tile.has(tkey) and str(_staging_sig_by_tile[tkey]) == sig:
		_staging_sig_by_tile.erase(tkey)


func touch_resident(tx: int, tz: int, tick: int) -> void:
	var tkey: String = tile_key(tx, tz)
	if _resident_meta.has(tkey):
		(_resident_meta[tkey] as Dictionary)["last_used_tick"] = tick


func unregister_resident(tx: int, tz: int, count_eviction: bool = false) -> void:
	var tkey: String = tile_key(tx, tz)
	unregister_resident_key(tkey, count_eviction)


func unregister_resident_key(tkey: String, count_eviction: bool = false) -> void:
	if not _resident_meta.has(tkey):
		return
	var prev: Dictionary = _resident_meta[tkey] as Dictionary
	_total_resident_bytes = maxi(0, _total_resident_bytes - int(prev.get("est_bytes", 0)))
	_total_terrain_tris = maxi(0, _total_terrain_tris - int(prev.get("terrain_tris", 0)))
	_resident_meta.erase(tkey)
	if count_eviction:
		_lru_evictions += 1


func is_resident_matching(tx: int, tz: int, lod: int, revision: int, nl_sig: String) -> bool:
	var tkey: String = tile_key(tx, tz)
	if not _resident_meta.has(tkey):
		return false
	var meta: Dictionary = _resident_meta[tkey] as Dictionary
	return str(meta.get("spec_sig", "")) == spec_signature(lod, revision, nl_sig)


func get_resident_meta(tkey: String) -> Dictionary:
	if _resident_meta.has(tkey):
		return (_resident_meta[tkey] as Dictionary).duplicate(false)
	return {}


## Returns resident tile keys safe to evict strictly OUTSIDE `keep_radius_tiles`
## (never evicts underfoot tile, its 3x3 safety ring, active keep ring, or protected keys).
func collect_eviction_keys(
	focus_tile: Vector2i,
	keep_radius_tiles: int,
	evict_radius_tiles: int,
	protected_keys: Dictionary = {}
) -> Array[String]:
	var keep_r: int = maxi(1, keep_radius_tiles)
	var keep_r_sq: int = keep_r * keep_r
	var evict_r: int = maxi(keep_r + 1, evict_radius_tiles)
	var evict_r_sq: int = evict_r * evict_r

	var evict_out: Array[String] = []
	var evict_set: Dictionary = {}
	var eligible_lru: Array[Dictionary] = []

	var projected_count: int = _resident_meta.size()
	var projected_bytes: int = _total_resident_bytes

	# Pass 1: Tiles strictly outside the hysteresis eviction ring
	for k_v: Variant in _resident_meta.keys():
		var k: String = str(k_v)
		if protected_keys.has(k):
			continue
		var meta: Dictionary = _resident_meta[k] as Dictionary
		var dx: int = int(meta["tile_x"]) - focus_tile.x
		var dz: int = int(meta["tile_z"]) - focus_tile.y
		# Hard invariant: NEVER evict underfoot tile or its 3x3 immediate neighborhood
		if absi(dx) <= 1 and absi(dz) <= 1:
			continue
		var d2: int = dx * dx + dz * dz
		if d2 <= keep_r_sq:
			continue
		if d2 > evict_r_sq:
			evict_out.append(k)
			evict_set[k] = true
			projected_count -= 1
			projected_bytes = maxi(0, projected_bytes - int(meta.get("est_bytes", 0)))
		else:
			eligible_lru.append({
				"key": k,
				"last_used_tick": int(meta.get("last_used_tick", 0)),
				"dist_sq": d2,
				"est_bytes": int(meta.get("est_bytes", 0)),
			})

	# Pass 2: Enforce max_resident_tiles AND <= 512 MiB memory cap via LRU order
	if projected_count > _max_resident_tiles or projected_bytes > _max_memory_bytes:
		eligible_lru.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
			var ta: int = int(a["last_used_tick"])
			var tb: int = int(b["last_used_tick"])
			if ta != tb:
				return ta < tb
			var da: int = int(a["dist_sq"])
			var db: int = int(b["dist_sq"])
			if da != db:
				return da > db
			return str(a["key"]) < str(b["key"])
		)
		for cand: Dictionary in eligible_lru:
			if projected_count <= _max_resident_tiles and projected_bytes <= _max_memory_bytes:
				break
			var k: String = str(cand["key"])
			if evict_set.has(k):
				continue
			evict_out.append(k)
			evict_set[k] = true
			projected_count -= 1
			projected_bytes = maxi(0, projected_bytes - int(cand["est_bytes"]))

	return evict_out


# ------------------------------------------------------------------------------
# Telemetry & Introspection
# ------------------------------------------------------------------------------

func get_pending_count() -> int:
	return _pending_by_tile.size() + _inflight_by_tile.size() + _ready_by_tile.size() + _staging_sig_by_tile.size()


func get_queued_count() -> int:
	return _pending_by_tile.size()


func get_inflight_count() -> int:
	return _inflight_by_tile.size()


func get_dropped_stale_count() -> int:
	return _dropped_stale_count


func get_lru_evictions() -> int:
	return _lru_evictions


func get_total_terrain_tris() -> int:
	return _total_terrain_tris


func get_total_resident_bytes() -> int:
	return _total_resident_bytes


func get_stats() -> Dictionary:
	return {
		"expected_revision": _expected_revision,
		"resident_tiles": _resident_meta.size(),
		"queued_tiles": _pending_by_tile.size(),
		"inflight_tiles": _inflight_by_tile.size(),
		"ready_to_commit": _ready_by_tile.size(),
		"staging_tiles": _staging_sig_by_tile.size(),
		"pending_tiles": get_pending_count(),
		"dropped_stale": _dropped_stale_count,
		"lru_evictions": _lru_evictions,
		"terrain_tris": _total_terrain_tris,
		"estimated_memory_mib": float(_total_resident_bytes) / float(BYTES_PER_MIB),
		"max_resident_tiles": _max_resident_tiles,
		"max_memory_mib": float(_max_memory_bytes) / float(BYTES_PER_MIB),
		"last_commit_ms": _last_commit_ms,
		"p95_commit_ms": get_p95_commit_ms(),
		"total_dispatched": _total_dispatched,
		"total_staged": _total_staged,
	}
