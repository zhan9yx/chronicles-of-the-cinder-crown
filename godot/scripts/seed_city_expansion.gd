extends RefCounted

## Stable ground sockets on the surveyed street network. GridMap would quantize
## the rotated frontages. Scatter plugins cannot own the streamed lot reservations
## or replay the Rust survey. Keep Geometry2D, Jolt and the existing GLB batches.
const WorldPool = preload("res://scripts/seed_world_asset_pool.gd")
const BUDGETS := {"market_plaza": 16, "harbor_quay": 14, "sea_gate": 8,
	"inner_gate": 6, "west_gate": 8, "town_caravan_crossing": 12}
# Reserve a prototype for every zone/role before sampling its individual bays.
# With the shared harbor role this bounds the capital at 12 and a town at 4.
const VARIED_ROLES := ["display", "roadside_landmark"]
const MAX_GAP_M := 0.01
const GATES := {"kit_mc01_sea_gate_arch": "sea_gate", "kit_mc14_inner_rampart_gate": "inner_gate",
	"kit_mc20_west_gate_ridge_wall": "west_gate"}
const PROFILES := {
	"market_plaza": ["market", "furnishing/display", "furnishing/seat", "furnishing/display"],
	"harbor_quay": ["harbor", "furnishing/storage", "furnishing/decoration", "furnishing/storage"],
	"sea_gate": ["harbor", "furnishing/decoration", "prop/lighting"],
	"inner_gate": ["inner_city", "prop/lighting", "furnishing/decoration"],
	"west_gate": ["rural_outskirts", "prop/roadside_landmark", "prop/decoration", "prop/sign", "prop/roadside_landmark"],
	"town_caravan_crossing": ["trade_route", "prop/roadside_landmark", "prop/decoration", "prop/sign", "prop/roadside_landmark"],
}

var _measured := {}
var _eligible := {}
var _pool: WorldPool
var _hydrator: RefCounted


func _init(hydrator: RefCounted, pool: WorldPool = null) -> void:
	_hydrator = hydrator
	_pool = pool if pool != null else WorldPool.shared()


func select(district: String, slot: String, kind_index: int, seed_value: int) -> Dictionary:
	if _hydrator == null or not _hydrator.has_method("get_formal_asset_metadata"):
		return {}
	var profile: Array = PROFILES[district]
	var kind: String = profile[1 + posmod(kind_index, profile.size() - 1)]
	var query := {"category": kind.get_slice("/", 0), "role": kind.get_slice("/", 1),
		"zone": profile[0], "mode": "socket", "surface": "ground", "alignment": "upright",
		"base_profile": "supports", "max_bounds_m": Vector3(3.0, 3.0, 3.0)}
	var key := "%d/%s/%s" % [seed_value, profile[0], kind]
	if not _eligible.has(key):
		var ids := PackedStringArray()
		for candidate: Dictionary in _pool.query_candidates(query):
			if candidate.get("reviewStatus") != "reviewed" or candidate.get("previewOnlyMesh", true) \
					or candidate.world.rarity == "unique" or _pool.world_mesh_route(candidate.assetId) != WorldPool.WORLD_MESH:
				continue
			var id: String = candidate.assetId
			if not _measured.has(id):
				_measured[id] = _measure(candidate)
			if not _measured[id].is_empty():
				ids.append(id)
		var limit := 2 if query.role in VARIED_ROLES else 1
		if ids.size() > limit:
			var palette := PackedStringArray()
			for i in limit:
				query.candidate_ids = ids
				var pick: Dictionary = _pool.select_candidate(query, seed_value, "%s/%d" % [key, i])
				if pick.is_empty() or pick.assetId not in ids:
					return {}
				palette.append(pick.assetId)
				ids.remove_at(ids.find(pick.assetId))
			ids = palette
		_eligible[key] = ids
	if _eligible[key].is_empty():
		return {}
	query.candidate_ids = _eligible[key]
	var row: Dictionary = _pool.select_candidate(query, seed_value, slot)
	if row.is_empty() or row.assetId not in query.candidate_ids:
		return {}
	return _measured[row.assetId]


func _measure(row: Dictionary) -> Dictionary:
	var meta: Dictionary = _hydrator.call("get_formal_asset_metadata", row.assetId)
	if meta.get("entryId") != row.assetId or meta.get("category") != row.category \
			or meta.get("colliders", []).is_empty():
		return {}
	# Static batches cannot satisfy a fill port, animate a mechanism or simulate cloth.
	for key: String in ["fluidContainers", "fluidSources", "hydroRotors", "clothParts", "kineticParts"]:
		if not meta.get(key, []).is_empty():
			return {}
	var lo: Dictionary = meta.get("bounds", {}).get("min", {})
	var hi: Dictionary = meta.get("bounds", {}).get("max", {})
	var bottom := Vector3(lo.get("x", NAN), lo.get("y", NAN), lo.get("z", NAN))
	var top := Vector3(hi.get("x", NAN), hi.get("y", NAN), hi.get("z", NAN))
	var size := top - bottom
	if not bottom.is_finite() or not top.is_finite() or size[size.min_axis_index()] <= 0.0 \
			or size[size.max_axis_index()] > 3.0:
		return {}
	var reach := bottom.abs().max(top.abs())
	# Null means use the local slope/spacing policy. Native explicit threshold
	# queries require measured values and would exclude these default-policy rows.
	var slope: Variant = row.world.placement.slopeMaxDeg
	var spacing: Variant = row.world.placement.minSpacingM
	if spacing != null and spacing > 3.0:
		return {}
	return {"entry": row.assetId, "role": row.world.role, "min_y": bottom.y,
		"radius": maxf(Vector2(reach.x, reach.z).length(), 0.0 if spacing == null else spacing * 0.5),
		"max_slope": 6.0 if slope == null else minf(6.0, slope)}


static func anchors(plan: Dictionary) -> Dictionary:
	var result := {}
	for key: String in ["market_plaza", "harbor_quay"]:
		if plan.get("district_spawns", {}).has(key):
			result[key] = plan.district_spawns[key].pos
	for kit: Dictionary in plan.get("kit_placements", []):
		if GATES.has(kit.id):
			result[GATES[kit.id]] = kit.pos
	return result


## Alternate frontages so early rejections do not renumber the other side.
## Gates face outward. Leave the central lane and the two cross streets open.
static func frontage(district: String) -> Array[Dictionary]:
	var slots: Array[Dictionary] = []
	for row in 3:
		for bay in 12:
			for sign_x: int in [-1, 1]:
				var p: Vector2
				var yaw := 0.0
				match district:
					"market_plaza":
						p = Vector2(sign_x * (5.0 + bay * 3.35), -12.0 - row * 7.0)
					"harbor_quay":
						p = Vector2(9.0 + row * 8.0, sign_x * (6.0 + bay * 3.65))
						yaw = -PI * 0.5
					"west_gate":
						p = Vector2(-21.0 - bay * 3.5, sign_x * (12.0 + row * 6.0))
						yaw = PI * 0.5
					"town_caravan_crossing":
						p = Vector2((bay - 5.5) * 2.8 + row * 0.65, sign_x * (7.25 + row * 1.9))
						yaw = PI if sign_x > 0 else 0.0
					_:
						p = Vector2(sign_x * (21.0 + bay * 3.4), 12.0 + row * 6.0)
						yaw = -sign_x * PI * 0.5
				slots.append({"id": "r6_%s_%d_%d_%d" % [district, row, bay, sign_x],
					"offset": p, "yaw": yaw, "kind_index": bay + row})
	return slots


static func clears_doors(point: Vector3, radius: float, buildings: Array) -> bool:
	for rect: Dictionary in buildings:
		if absf(point.y - float(rect.y)) > 4.0:
			continue
		# Keep an approach strip on all four sides, including offset doors
		# on a facade without a surveyed entrance socket.
		var x := clampf(point.x, rect.x0, rect.x1)
		var z := clampf(point.z, rect.z0, rect.z1)
		if Vector2(point.x - x, point.z - z).length() < radius + 1.6:
			return false
	return true
