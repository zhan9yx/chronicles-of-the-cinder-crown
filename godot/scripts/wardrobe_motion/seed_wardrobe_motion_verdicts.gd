extends RefCounted

## M3-03 read-only accessors for the frozen 10-pose library and the committed
## cloth-motion verdict snapshot written by scripts/engineering/check-wardrobe-motion.mjs.
## Items stay gated as `cloth_motion_unverified` in the wardrobe runtime; these verdicts
## only tell the runtime which (item, race) pairs survived the dynamic sweep.

const POSES_PATH := "res://scripts/wardrobe_motion/wardrobe_motion_poses_v1.json"
const VERDICTS_PATH := "res://scripts/wardrobe_motion/cloth_motion_verdicts_v1.json"
const VERDICT_KINDS: Array[String] = ["motion_verified_pass", "motion_partial_pass", "motion_clip_fail", "motion_unevaluated"]
const MAX_JSON_BYTES := 4 * 1024 * 1024

static var _poses: Dictionary = {}
static var _verdicts: Dictionary = {}


static func _read_json(path: String) -> Dictionary:
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null or f.get_length() > MAX_JSON_BYTES:
		return {}
	var parsed: Variant = JSON.parse_string(f.get_as_text())
	return parsed if parsed is Dictionary else {}


static func clear_caches() -> void:
	_poses = {}
	_verdicts = {}


static func pose_library() -> Dictionary:
	if _poses.is_empty():
		_poses = _read_json(POSES_PATH)
	return _poses


static func snapshot() -> Dictionary:
	if _verdicts.is_empty():
		_verdicts = _read_json(VERDICTS_PATH)
	return _verdicts


static func pose_ids() -> Array[String]:
	var out: Array[String] = []
	for pose: Dictionary in pose_library().get("poses", []):
		out.append(str(pose.get("id", "")))
	return out


static func solver() -> Dictionary:
	return pose_library().get("solver", {})


## True when the snapshot was produced from the pose library currently on disk.
static func is_fresh() -> bool:
	var snap := snapshot()
	return not snap.is_empty() and str(snap.get("pose_library_sha256", "")) == FileAccess.get_sha256(POSES_PATH)


static func item_ids() -> Array[String]:
	var out: Array[String] = []
	for k: Variant in (snapshot().get("items", {}) as Dictionary).keys():
		out.append(str(k))
	out.sort()
	return out


static func verdict(item_id: String) -> String:
	var row: Dictionary = (snapshot().get("items", {}) as Dictionary).get(item_id, {})
	return str(row.get("verdict", "motion_unevaluated"))


static func is_motion_verified(item_id: String, race_id: String) -> bool:
	var row: Dictionary = (snapshot().get("items", {}) as Dictionary).get(item_id, {})
	return (row.get("verified_races", []) as Array).has(race_id)


## Failing poses for a race as `{pose, reason, penetration_mm}` rows (empty when it passed).
static func failures(item_id: String, race_id: String) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var row: Dictionary = (snapshot().get("items", {}) as Dictionary).get(item_id, {})
	for entry: Variant in (row.get("fail", {}) as Dictionary).get(race_id, []):
		var parts := str(entry).split("|")
		if parts.size() == 3:
			out.append({"pose": parts[0], "reason": parts[1], "penetration_mm": float(parts[2])})
	return out


static func summary() -> Dictionary:
	var counts := {}
	for k: String in VERDICT_KINDS:
		counts[k] = 0
	var pairs_passed := 0
	var pairs_failed := 0
	for item_id: String in item_ids():
		var row: Dictionary = snapshot()["items"][item_id]
		var v := str(row.get("verdict", "motion_unevaluated"))
		counts[v] = int(counts.get(v, 0)) + 1
		pairs_passed += (row.get("verified_races", []) as Array).size()
		pairs_failed += (row.get("fail", {}) as Dictionary).size()
	return {"items": item_ids().size(), "verdicts": counts, "race_pairs_passed": pairs_passed, "race_pairs_failed": pairs_failed}
