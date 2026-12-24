extends SceneTree

## M2-09 wilderness ecotone: band classifier, Rust parity, resumable chunk
## planning, seams across a 315 km2 region, and the batched band stream with
## grounding, exclusion, macro-diorama and unload lifecycle evidence.

const Plan = preload("res://scripts/seed_wilderness_composition.gd")
const Ecotone = preload("res://scripts/seed_ecotone_stream.gd")
const POOL_PATH := "res://data/world_asset_pool_v1.json"
const PROTOTYPE := "c8_lnd_twin_falls_echo_pool"
const MACRO_ID := "lf_det_volcanic_m2_09_macro_diorama_probe"
const SEED := 20261224
const TOWN := Vector2(0.0, 0.0)
const TOWN_RADIUS := 50.0
const ROAD_HALF := 4.0
const ROAD_REACH := 700.0
const LAKE := Vector2(-300.0, 250.0)
const LAKE_RADIUS := 90.0
const LAKE_SURFACE := 18.0
# 315 km2 is a square of about 17.75 km, or 277 chunks of 64 m per edge.
const REGION_CHUNKS := 138
const PAVED_LAYERS := ["canopy", "understory", "groundcover", "agrarian"]

var _checks := 0
var _failures := 0


class TestPool extends SeedWorldAssetPool:
	## Mirrors the native reviewed-tag filter over the packaged pool and leaks
	## a landform prototype plus a macro diorama into two band routes.
	var rows: Dictionary = {}
	var leaked := 0

	func setup(document: Dictionary, prototype_id: String, macro_id: String) -> void:
		for row: Dictionary in document.entries:
			rows[row.assetId] = row
		var macro: Dictionary = rows["lf_det_volcanic_basalt_column_stack"].duplicate(true) \
			if rows.has("lf_det_volcanic_basalt_column_stack") else {}
		if macro.is_empty():
			for id: String in rows:
				if id.begins_with("lf_det_volcanic_"):
					macro = rows[id].duplicate(true)
					break
		macro.assetId = macro_id
		macro.scaleSemantic = "macro_diorama"
		rows[macro_id] = macro
		rows[prototype_id].world.zones = ["wilderness"]
		_entries = rows

	func query_candidates(query: Dictionary) -> Array[Dictionary]:
		var result: Array[Dictionary] = []
		var ids := rows.keys()
		ids.sort()
		for id: String in ids:
			var row: Dictionary = rows[id]
			var world: Dictionary = row.get("world", {})
			var placement: Dictionary = world.get("placement", {})
			var leak: bool = (id == PROTOTYPE and query.category == "biome_wonder" and query.mode == "ecology_cluster") \
				or (id == MACRO_ID and query.category == "prop" and query.mode == "socket")
			if not leak:
				if row.get("reviewStatus") != "reviewed" or row.get("category") != query.category \
						or world.get("integration", {}).get("mode") != query.mode:
					continue
				if query.has("role") and world.get("role") != query.role:
					continue
				if query.has("zone") and not (query.zone in world.get("zones", []) or "universal" in world.get("zones", [])):
					continue
				if query.has("surface") and placement.get("surface") != query.surface:
					continue
				if query.has("alignment") and placement.get("alignment") != query.alignment:
					continue
			else:
				leaked += 1
			if query.has("candidate_ids") and not id in query.candidate_ids:
				continue
			result.append(row.duplicate(true))
		return result

	func select_candidate(query: Dictionary, world_seed: int, stable_slot_id: String) -> Dictionary:
		var best := {}
		var best_rank := INF
		for row: Dictionary in query_candidates(query):
			var rank := float(("%d/%s/%s" % [world_seed, stable_slot_id, row.assetId]).hash() & 0xffffff)
			if rank < best_rank:
				best_rank = rank
				best = row
		return best

	func get_entry(id: String) -> Dictionary:
		return rows.get(id, {}).duplicate(true)

	func canonical_biome(id: String) -> String:
		return {"coastal_bay": "coastal_harbor", "whispering_forest": "emerald_forest", "highland_steppe": "steppe_grassland",
			"alpine_snowpeak": "highland_alpine", "terracotta_canyon": "arid_desert", "marsh_fen": "emerald_forest",
			"wildflower_meadow": "emerald_forest", "basalt_gorge": "volcanic_ash"}.get(id, "")


class FakeHydrator extends RefCounted:
	## Baked sidecars and three-level box LODs whose base sits at y = 0.
	var pool: TestPool
	var hydrated := 0

	func get_formal_asset_metadata(id: String) -> Dictionary:
		var row: Dictionary = pool.rows.get(id, {})
		var b: Array = row.get("boundsM", [1.0, 1.0, 1.0])
		return {"entryId": id, "voxelSizeMeters": 0.0625,
			"bounds": {"min": {"x": -0.5 * b[0], "y": 0.0, "z": -0.5 * b[2]}, "max": {"x": 0.5 * b[0], "y": b[1], "z": 0.5 * b[2]},
				"size": {"x": b[0], "y": b[1], "z": b[2]}},
			"semanticMaterials": [{"unknown": false, "semanticKey": "foliage"}],
			"lods": [{"name": "LOD0", "vertexCount": 240}, {"name": "LOD1", "vertexCount": 96}, {"name": "LOD2", "vertexCount": 24}]}

	func prepare_visual_asset(_id: String) -> bool:
		return true

	func hydrate_asset(id: String, _parent: Variant, _transform: Transform3D, _options: Dictionary) -> Dictionary:
		hydrated += 1
		var b: Array = pool.rows.get(id, {}).get("boundsM", [1.0, 1.0, 1.0])
		var root := Node3D.new()
		var lods := {}
		for level in 3:
			var part := MeshInstance3D.new()
			var box := BoxMesh.new()
			box.size = Vector3(b[0], b[1], b[2]) * (1.0 - 0.1 * level)
			part.mesh = box
			part.position.y = 0.5 * box.size.y
			root.add_child(part)
			lods[level] = [part]
		return {"ok": true, "node": root, "lod_nodes": lods, "hydrated_from": "catalog",
			"glb_path": "res://assets/catalog/%s.glb" % id}


class SlowSource extends RefCounted:
	## Synthetic reference terrain whose first request at each point is pending.
	var streamed: Dictionary = {}

	func terrain(seed_value: int, x: float, z: float) -> Dictionary:
		var key := Vector2(x, z)
		if not streamed.has(key):
			streamed[key] = true
			return {"pending": true}
		return Plan.synthetic_terrain(seed_value, x, z)

	func context(seed_value: int, x: float, z: float) -> Dictionary:
		return Plan.synthetic_context(seed_value, x, z)


func _initialize() -> void:
	_run.call_deferred()


func _check(condition: bool, label: String) -> void:
	_checks += 1
	if not condition:
		_failures += 1
		push_error(label)


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "headless display server required")
	_test_classifier()
	_test_parity_and_resume()
	_test_region_seams()
	_test_admission()
	_test_stream()
	print("M2-09 wilderness ecotone: %d checks, %d failures" % [_checks, _failures])
	quit(1 if _failures > 0 else 0)


# --- Band classifier -------------------------------------------------------

func _site(overrides: Dictionary) -> Dictionary:
	var terrain := {"height": 40.0, "water_surface": 0.0, "moisture": 0.55, "temperature": 12.0,
		"lithology": Plan.LITH_ALLUVIUM, "mask": 0, "biome": Plan.B_FOREST, "secondary": Plan.B_FOREST,
		"secondary_weight": 0.0}
	var context := Plan.eco_remote_context()
	var site := Plan.eco_site(1000.0, 2000.0, terrain, context, 4.0, 4.0)
	site.merge(overrides, true)
	return site


func _test_classifier() -> void:
	var paved := Plan.eco_classify_bands(_site({"paved": true}), SEED)
	_check(paved.band == Plan.Band.PAVED_CLEAR and paved.canopy == Plan.Canopy.EXCLUDED
		and paved.ground == Plan.Ground.PAVED_CLEAR, "paved plaza clears every layer")
	var road := Plan.eco_classify_bands(_site({"road": 1.0}), SEED)
	_check(road.band == Plan.Band.PAVED_CLEAR and road.exclusion == Plan.Exclusion.ROAD_CORRIDOR, "road corridor is paved clear")
	for layer in Plan.LAYER_NAMES.size():
		_check(Plan.eco_layer_demand(layer, paved, _site({"paved": true}), 0.5).is_empty(),
			"no %s demand on paving" % Plan.LAYER_NAMES[layer])
	var cliff_site := _site({"slope": 41.0, "cliff": 41.0})
	var cliff := Plan.eco_classify_bands(cliff_site, SEED)
	_check(cliff.band == Plan.Band.CLIFF_FACE and cliff.canopy == Plan.Canopy.EXCLUDED and cliff.ground == Plan.Ground.BARE,
		"steep rock is a bare cliff face")
	for layer: int in [Plan.Layer.CANOPY, Plan.Layer.UNDERSTORY, Plan.Layer.GROUNDCOVER, Plan.Layer.AGRARIAN]:
		_check(Plan.eco_layer_demand(layer, cliff, cliff_site, 0.5).is_empty(),
			"no %s on cliff faces" % Plan.LAYER_NAMES[layer])
	_check(Plan.eco_layer_demand(Plan.Layer.LITHIC, cliff, cliff_site, 0.5).role == "natural_landmark",
		"cliff faces take embedded outcrops")
	var talus_site := _site({"slope": 28.0, "cliff": 40.0})
	var talus := Plan.eco_classify_bands(talus_site, SEED)
	_check(talus.band == Plan.Band.SCREE and talus.canopy == Plan.Canopy.EXCLUDED
		and Plan.eco_layer_demand(Plan.Layer.LITHIC, talus, talus_site, 0.5).habitat == "talus_boulder",
		"talus below a cliff becomes treeless scree with boulders")
	var forest := Plan.eco_classify_bands(_site({}), SEED)
	_check(forest.canopy in [Plan.Canopy.FOREST_INTERIOR, Plan.Canopy.WOODLAND_EDGE] and forest.ground == Plan.Ground.SHADED_FERN_SHRUB,
		"temperate forest grows canopy over shaded understory")
	var alpine := Plan.eco_classify_bands(_site({"temperature": -8.0, "biome": Plan.B_ALPINE, "secondary": Plan.B_ALPINE}), SEED)
	_check(alpine.band == Plan.Band.ALPINE and alpine.canopy == Plan.Canopy.OPEN, "above the treeline only cushion flora grows")
	var taper := Plan.eco_classify_bands(_site({"temperature": 0.0}), SEED)
	_check(taper.canopy == Plan.Canopy.TREELINE_TAPER and taper.canopy_density < 0.30, "trees thin out toward the treeline")
	var farm_context := {"settlement": 80.0, "settlement_kind": Plan.Settlement.TOWN, "sx": 900.0, "sz": 2000.0,
		"settlement_key": 7, "road": 30.0, "biome": Plan.B_MEADOW, "secondary": Plan.B_MEADOW, "slope": 3.0, "cliff": 3.0}
	var farm := Plan.eco_classify_bands(_site(farm_context), SEED)
	_check(farm.band == Plan.Band.FARMLAND and farm.canopy == Plan.Canopy.OPEN, "flat town outskirts are farmland parcels")
	var near_road := farm_context.duplicate()
	near_road.road = 3.0
	_check(Plan.eco_classify_bands(_site(near_road), SEED).agrarian == Plan.Agrarian.NONE, "parcels keep a road clearance")
	var steep := farm_context.duplicate()
	steep.slope = 15.0
	_check(Plan.eco_classify_bands(_site(steep), SEED).agrarian == Plan.Agrarian.NONE, "parcels stay off slopes above 12 degrees")
	var wet := Plan.eco_classify_bands(_site({"height": 0.5, "water": 3.0}), SEED)
	_check(wet.band in [Plan.Band.RIPARIAN, Plan.Band.WATERBED], "shorelines are riparian or waterbed")
	# Ecotone blend: the secondary biome takes over smoothly as its weight rises.
	var previous := -1.0
	var monotone := true
	var blended := 0
	for step in 11:
		var weight := 0.05 * step
		var cls := Plan.eco_classify_site(_site({"biome": Plan.B_FOREST, "secondary": Plan.B_CANYON,
			"secondary_weight": weight, "moisture": 0.25, "lithology": Plan.LITH_SANDSTONE}), SEED)
		if cls.alpha > 0.0 and cls.alpha < 1.0 and cls.secondary_band != cls.primary_band:
			blended += 1
		if cls.driver_alpha < previous:
			monotone = false
		previous = cls.driver_alpha
	_check(blended >= 5 and monotone, "biome ecotone alpha ramps smoothly with the secondary weight")
	var skirt := Plan.eco_classify_site(_site({"settlement": 10.0, "settlement_kind": Plan.Settlement.TOWN}), SEED)
	_check(skirt.driver_alpha > 0.0 and skirt.secondary_band == Plan.Band.PAVED_CLEAR, "settlement skirts blend toward paving")
	var support := Plan.eco_support(10.0, 10.2, 9.8, 10.1, 9.9, 1.0, Plan.Grounding.ROOTED_UPRIGHT, 0.0)
	_check(support.ok and float(support.support_min) - float(support.embed) < 9.8, "support sinks below the lowest probe")
	_check(Plan.eco_support(10.0, 13.0, 9.0, 10.0, 10.0, 1.0, Plan.Grounding.CONFORM_FLAT, 0.0).reason == "floating",
		"relief beyond the grounding limit is rejected as floating")
	_check(Plan.eco_support(0.02, 0.2, 0.2, 0.2, 0.2, 1.0, Plan.Grounding.SLOPE_ALIGNED, 0.0).reason == "wet",
		"wet footprints are rejected")


# --- Parity and resumable planning -----------------------------------------

func _test_parity_and_resume() -> void:
	var layers_seen := [0, 0, 0, 0, 0, 0]
	var alpha_blend := 0
	for i in Plan.ECO_PARITY_CHUNKS.size():
		var chunk: Vector2i = Plan.ECO_PARITY_CHUNKS[i]
		var plan := Plan.eco_plan_chunk(null, Plan.ECO_PARITY_SEED, chunk.x, chunk.y)
		_check(Plan.eco_plan_digest(plan) == Plan.ECO_PARITY_DIGESTS[i], "GDScript plan %s matches the Rust SHA-256" % chunk)
		var counts := Plan.eco_layer_counts(plan)
		for layer in counts.size():
			layers_seen[layer] += counts[layer]
		for node: Dictionary in plan.lattice:
			if node.alpha > 0.0 and node.alpha < 1.0:
				alpha_blend += 1
	for layer in layers_seen.size():
		_check(layers_seen[layer] > 0, "parity chunks plan the %s layer" % Plan.LAYER_NAMES[layer])
	_check(alpha_blend > 0, "parity lattices carry ecotone blend weights")
	# Frame-sliced planning with pending terrain support reproduces the digest.
	var chunk: Vector2i = Plan.ECO_PARITY_CHUNKS[3]
	var state := Plan.eco_chunk_begin(Plan.ECO_PARITY_SEED, chunk.x, chunk.y)
	var slow := SlowSource.new()
	var calls := 0
	var pendings := 0
	while not Plan.eco_chunk_advance(state, slow, Time.get_ticks_usec()) and calls < 200000:
		calls += 1
		pendings += 1 if state.pending else 0
	_check(Plan.eco_chunk_done(state) and pendings > 100, "resumable plan survives pending support")
	_check(Plan.eco_plan_digest(state.plan) == Plan.ECO_PARITY_DIGESTS[3], "sliced plan equals the one-shot digest")
	# Layer subsets reuse a finished lattice and keep identical slots.
	var full := Plan.eco_plan_chunk(null, Plan.ECO_PARITY_SEED, chunk.x, chunk.y)
	var far := Plan.eco_chunk_begin(Plan.ECO_PARITY_SEED, chunk.x, chunk.y, [Plan.Layer.CANOPY, Plan.Layer.LITHIC])
	Plan.eco_chunk_advance(far, null, -1)
	var near := Plan.eco_chunk_begin(Plan.ECO_PARITY_SEED, chunk.x, chunk.y,
		[Plan.Layer.UNDERSTORY, Plan.Layer.GROUNDCOVER, Plan.Layer.AGRARIAN, Plan.Layer.LOCAL_DETAIL], far)
	_check(int(near.phase) == 2, "subset plans reuse the sampled lattice")
	Plan.eco_chunk_advance(near, null, -1)
	var merged := {"seed": full.seed, "chunk": full.chunk, "lattice": full.lattice, "slots": []}
	for layer in Plan.LAYER_NAMES.size():
		for source: Dictionary in [far.plan, near.plan]:
			for slot: Dictionary in source.slots:
				if slot.layer == layer:
					merged.slots.append(slot)
	_check(Plan.eco_plan_text(merged) == Plan.eco_plan_text(full), "layer subsets partition the full plan exactly")


func _test_region_seams() -> void:
	# Spread probes over a 315 km2 region; shared edges must agree exactly and
	# plans must not depend on the order chunks are visited in.
	var probes: Array[Vector2i] = []
	for k in 6:
		probes.append(Vector2i(-REGION_CHUNKS + k * 53, REGION_CHUNKS - k * 47))
	var seams := 0
	var digests := {}
	for chunk: Vector2i in probes:
		var plan := Plan.eco_plan_chunk(null, SEED, chunk.x, chunk.y)
		var east := Plan.eco_plan_chunk(null, SEED, chunk.x + 1, chunk.y)
		var south := Plan.eco_plan_chunk(null, SEED, chunk.x, chunk.y + 1)
		if Plan.eco_edge_signature(plan, 1) == Plan.eco_edge_signature(east, 0) \
				and Plan.eco_edge_signature(plan, 3) == Plan.eco_edge_signature(south, 2):
			seams += 1
		digests[chunk] = Plan.eco_plan_digest(plan)
	_check(seams == probes.size(), "chunk seams agree across the 315 km2 region (%d/%d)" % [seams, probes.size()])
	var reversed := probes.duplicate()
	reversed.reverse()
	var stable := true
	for chunk: Vector2i in reversed:
		stable = stable and Plan.eco_plan_digest(Plan.eco_plan_chunk(null, SEED, chunk.x, chunk.y)) == digests[chunk]
	_check(stable, "chunk digests are independent of visit order")


# --- Catalog admission -----------------------------------------------------

func _test_admission() -> void:
	var document: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(POOL_PATH))
	var rows := {}
	for row: Dictionary in document.entries:
		rows[row.assetId] = row
	var prototype: Dictionary = rows[PROTOTYPE]
	_check(Plan.eco_catalog_class(prototype) == "macro_diorama", "landform prototypes classify as macro dioramas")
	var slot := {"layer": Plan.Layer.LOCAL_DETAIL, "role": "natural_landmark", "catalog_biome": "volcanic_ash",
		"size": Plan.Size.LARGE, "slope": 5.0, "detail_family": "volcanic"}
	_check(Plan.eco_admit_row(slot, prototype) == "macro_diorama_forbidden", "macro dioramas are never admitted")
	var stamp := prototype.duplicate(true)
	stamp.scaleSemantic = "world_scale"
	stamp.worldBakeRoute = "landform_recipe"
	_check(Plan.eco_catalog_class(stamp) == "macro_diorama", "landform_recipe routes classify as macro dioramas")
	var details := 0
	var flora := 0
	for id: String in rows:
		var row: Dictionary = rows[id]
		if id.begins_with("lf_det_"):
			details += 1
			_check(Plan.eco_catalog_class(row) == "local_detail" and Plan.eco_layer_for_row(row) == Plan.Layer.LITHIC,
				"%s feeds the lithic layer" % id)
		elif row.category == "flora" and Plan.eco_layer_for_row(row) >= 0:
			flora += 1
	_check(details >= 30 and flora >= 100, "catalog flora and local landform details are consumable")


# --- Streaming -------------------------------------------------------------

func _road_clearance(p: Vector2) -> float:
	if absf(p.x - TOWN.x) > ROAD_REACH:
		return INF
	return absf(p.y - TOWN.y) - ROAD_HALF


func _height(x: float, z: float) -> float:
	var p := Vector2(x, z)
	var h := 20.0 + 6.0 * sin(x / 37.0) * cos(z / 41.0) * smoothstep(240.0, 360.0, p.distance_to(TOWN))
	# East: a 45 degree scarp, a talus apron and an alpine ridge.
	h += clampf(x - 250.0, 0.0, 20.0) + 0.53 * clampf(x - 270.0, 0.0, 60.0) + 0.35 * clampf(x - 330.0, 0.0, 400.0)
	# Southwest: a lake bowl below the water surface.
	h -= 8.0 * (1.0 - smoothstep(LAKE_RADIUS * 0.6, LAKE_RADIUS * 1.4, p.distance_to(LAKE)))
	return h


func _ground(x: float, z: float) -> Dictionary:
	var h := _height(x, z)
	var dx := (_height(x + 0.5, z) - _height(x - 0.5, z))
	var dz := (_height(x, z + 0.5) - _height(x, z - 0.5))
	var slope := rad_to_deg(atan(sqrt(dx * dx + dz * dz)))
	var lake := Vector2(x, z).distance_to(LAKE) < LAKE_RADIUS * 1.6
	return {"ok": true, "height_m": h, "slope_deg": slope, "water_surface_y_m": LAKE_SURFACE if lake else -1000.0,
		"temperature_c": 12.0 - 0.1 * h, "in_capital_bounds": false, "biome_id": "wildflower_meadow"}


func _climate(x: float, z: float) -> Dictionary:
	var p := Vector2(x, z)
	var forest := 1.0 - smoothstep(-260.0, -60.0, z)
	var alpine := smoothstep(300.0, 420.0, x)
	var marsh := 1.0 - smoothstep(LAKE_RADIUS, LAKE_RADIUS * 2.2, p.distance_to(LAKE))
	var steppe := smoothstep(120.0, 360.0, z) * (1.0 - marsh)
	var meadow := maxf(0.05, 1.0 - forest - alpine - marsh - steppe)
	return {"biome_weights": {"whispering_forest": forest, "alpine_snowpeak": alpine, "marsh_fen": marsh,
		"highland_steppe": steppe, "wildflower_meadow": meadow}}


func _outside(p: Vector2) -> bool:
	return p.distance_to(TOWN) > TOWN_RADIUS


func _blocked(p: Vector2, margin: float, _cultivated: bool, _sample: Callable) -> int:
	return 1 if p.distance_to(TOWN) < TOWN_RADIUS + margin or _road_clearance(p) < margin else 0


func _atlas() -> Dictionary:
	return {"sites": [{"id": "town_m2_09", "kind": "town", "x": TOWN.x, "z": TOWN.y, "radius_m": TOWN_RADIUS,
			"biome_id": "wildflower_meadow"}],
		"roads": [{"id": "road_m2_09", "width_m": ROAD_HALF * 2.0,
			"points": [[TOWN.x - ROAD_REACH, TOWN.y], [TOWN.x + ROAD_REACH, TOWN.y]]}],
		"rivers": [], "belts": []}


func _new_stream(host: Node3D, pool: TestPool, hydrator: FakeHydrator) -> Ecotone:
	var stream := Ecotone.new()
	var plantings: Array[Dictionary] = []
	stream.configure(host, _atlas(), SEED, hydrator, _ground, _outside, _blocked, _climate, plantings, pool)
	return stream


func _pump(stream: Ecotone, budget_usec: int, limit: int) -> int:
	var steps := 0
	while stream.has_pending() and steps < limit:
		stream.step(Time.get_ticks_usec() + budget_usec, _ground, true)
		steps += 1
	return steps


## Base centre of a drawn instance. Box LOD parts are lifted by half their
## height, so this point is the same for every LOD of a placement.
func _base(node: MultiMeshInstance3D, pose: Transform3D) -> Vector3:
	var origin: Vector3 = node.get_parent().position
	return origin + pose * Vector3(0.0, node.multimesh.mesh.get_aabb().position.y, 0.0)


## Pose digest of the patches that the direct approach to `focus` streams.
func _signature(host: Node3D, focus: Vector2) -> Dictionary:
	var lines := PackedStringArray()
	var root := host.get_node_or_null("Ecotone")
	if root == null:
		return {"digest": "", "lines": 0}
	for node: MultiMeshInstance3D in root.find_children("*", "MultiMeshInstance3D", true, false):
		if not str(node.name).ends_with("_0"):
			continue
		var holder := node.get_parent() as Node3D
		var layer := int(str(holder.name).get_slice("_", 3))
		var center := Vector2(holder.position.x, holder.position.z) + Vector2.ONE * 64.0
		if center.distance_to(focus) > float(Ecotone.ENTER_M[layer]):
			continue
		for pose: Transform3D in node.get_meta("instance_transforms", []):
			var p := _base(node, pose)
			lines.append("%s|%s|%d|%d|%d|%d" % [node.get_meta("entry_id"), node.get_meta("ecology_layer"),
				roundi(p.x * 100.0), roundi(p.y * 100.0), roundi(p.z * 100.0), roundi(pose.basis.get_euler().y * 1000.0)])
	lines.sort()
	var hashing := HashingContext.new()
	hashing.start(HashingContext.HASH_SHA256)
	hashing.update("\n".join(lines).to_utf8_buffer())
	return {"digest": hashing.finish().hex_encode(), "lines": lines.size()}


func _test_stream() -> void:
	var document: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(POOL_PATH))
	var pool := TestPool.new()
	pool.setup(document, PROTOTYPE, MACRO_ID)
	var hydrator := FakeHydrator.new()
	hydrator.pool = pool
	var host := Node3D.new()
	host.name = "M209Host"
	root.add_child(host)
	var orphans_before := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var focus := Vector2(60.0, -40.0)
	var stream := _new_stream(host, pool, hydrator)
	_check(stream.enabled(), "band catalog enables the ecotone stream")
	var telemetry := stream.get_ecotone_telemetry()
	for layer: String in Plan.LAYER_NAMES:
		_check(telemetry.catalog.has(layer), "catalog feeds the %s layer" % layer)
	_check(pool.leaked >= 2 and int(telemetry.macro_rows_rejected) >= 2, "leaked macro rows are rejected at intake")
	var started := Time.get_ticks_msec()
	stream.update(focus, "high", 1)
	var steps := _pump(stream, 4000, 400000)
	var elapsed := Time.get_ticks_msec() - started
	telemetry = stream.get_ecotone_telemetry()
	var status := stream.status()
	_check(not stream.has_pending() and status.pending_patches == 0, "stream settles (%d steps, %d ms)" % [steps, elapsed])
	for layer: String in Plan.LAYER_NAMES:
		_check(int(telemetry.placed_by_layer[layer]) > 0 and int(status.instances_by_layer.get(layer, 0)) > 0,
			"%s layer is placed and drawn" % layer)
	var bands: Dictionary = status.bands
	for group: Array in [["forest_interior", "woodland_edge"], ["scree", "cliff_face"], ["farmland"],
			["treeline", "alpine"], ["riparian"], ["open_meadow"]]:
		var found := false
		for band: String in group:
			found = found or int(bands.get(band, 0)) > 0
		_check(found, "band %s is populated" % "/".join(group))
	_check(int(status.macro_diorama_instantiations) == 0 and int(telemetry.macro_diorama_blocked) == 0,
		"zero macro diorama or landform recipe instantiations")
	_check(float(telemetry.max_base_gap_m) <= 0.0, "no base sits above its lowest support probe")
	_check(status.missing.is_empty() and telemetry.band_missing.is_empty(), "every consumed row hydrates")
	# Inspect every drawn pose against the analytic world.
	var root_node := host.get_node_or_null("Ecotone")
	var mmis := root_node.find_children("*", "MultiMeshInstance3D", true, false)
	var meshes := root_node.find_children("*", "MeshInstance3D", true, false)
	var instances := 0
	var paved := 0
	var steep := 0
	var floating := 0
	var buried := 0
	var farm_bad := 0
	var macro := 0
	var unbatched := 0
	var seen_batches := {}
	for node: MultiMeshInstance3D in mmis:
		var id := str(node.get_meta("entry_id"))
		var layer := str(node.get_meta("ecology_layer"))
		if Plan.eco_catalog_class(pool.get_entry(id)) == "macro_diorama":
			macro += 1
		var key := "%s/%s/%s" % [node.get_parent().name, id, layer]
		if seen_batches.has(key):
			unbatched += 1
		seen_batches[key] = true
		instances += node.multimesh.instance_count
		for pose: Transform3D in node.get_meta("instance_transforms", []):
			var p := _base(node, pose)
			var xz := Vector2(p.x, p.z)
			var g := _ground(p.x, p.z)
			if layer in PAVED_LAYERS and (xz.distance_to(TOWN) <= TOWN_RADIUS or _road_clearance(xz) <= 0.0):
				paved += 1
			if layer in ["canopy", "understory", "groundcover"] and float(g.slope_deg) > Plan.ECO_CLIFF_SLOPE_DEG:
				steep += 1
			if layer == "agrarian" and (float(g.slope_deg) > Plan.ECO_FARM_MAX_SLOPE_DEG + 1.0 or _road_clearance(xz) < 0.5):
				farm_bad += 1
			if layer.is_empty():
				continue
			if p.y > float(g.height_m) + 0.02:
				floating += 1
			# At most half of an asset may sink below the ground at its centre.
			var height := float(pool.rows[id].boundsM[1]) * pose.basis.get_scale().y
			if p.y < float(g.height_m) - maxf(0.5 * height, 0.2):
				buried += 1
	_check(meshes.is_empty(), "the stream draws only MultiMeshInstance3D batches")
	_check(unbatched == 0 and mmis.size() > 0 and float(instances) / mmis.size() > 4.0,
		"one MultiMesh per asset and patch layer (%d instances in %d batches)" % [instances, mmis.size()])
	_check(macro == 0, "no drawn batch references a macro diorama")
	_check(paved == 0, "zero vegetation on paved plazas and roads (%d)" % paved)
	_check(steep == 0, "zero trees, shrubs or grass on steep rock (%d)" % steep)
	_check(farm_bad == 0, "farmland keeps road and slope clearance (%d)" % farm_bad)
	_check(floating == 0 and buried == 0, "zero floating or deeply buried placements (%d/%d)" % [floating, buried])
	print("ecology telemetry: ", JSON.stringify({"placed": telemetry.placed_by_layer, "bands": bands,
		"rejected": telemetry.rejected, "unadmitted": telemetry.unadmitted, "batches": status.batches, "instances": instances, "ms": elapsed}))
	# Determinism: a fresh stream with tiny frame slices yields identical poses.
	var first := _signature(host, focus)
	var weak: Array = []
	for node: MultiMeshInstance3D in mmis:
		weak.append(weakref(node.multimesh))
	stream.clear()
	_check(host.get_node_or_null("Ecotone") == null and int(stream.status().multimesh_live) == 0,
		"clear releases every batch")
	var replay_host := Node3D.new()
	root.add_child(replay_host)
	var replay := _new_stream(replay_host, pool, hydrator)
	replay.update(focus, "high", 1)
	_pump(replay, 300, 2000000)
	var second := _signature(replay_host, focus)
	_check(first.lines > 1000 and first.digest == second.digest,
		"cross-chunk stream SHA-256 is deterministic under frame slicing (%d poses)" % first.lines)
	# Approach from another direction: shared patches keep identical content.
	var detour_host := Node3D.new()
	root.add_child(detour_host)
	var detour := _new_stream(detour_host, pool, hydrator)
	detour.update(focus + Vector2(-260.0, 220.0), "high", 1)
	_pump(detour, 2000, 400000)
	detour.update(focus, "high", 1)
	_pump(detour, 2000, 400000)
	_check(_signature(detour_host, focus).digest == second.digest, "patch content is independent of the approach path")
	detour.clear()
	detour_host.free()
	# Unload: leave the region, every batch is freed and no RID survives.
	replay.update(focus + Vector2(6000.0, 0.0), "high", 1)
	var after := replay.get_ecotone_telemetry()
	_check(int(after.multimesh_nodes) == 0 and int(after.multimesh_live) == 0
		and int(after.multimesh_created) == int(after.multimesh_freed) and int(after.patches_unloaded) > 0,
		"leaving the region unloads every MultiMesh batch (%d created, %d freed)" % [after.multimesh_created, after.multimesh_freed])
	replay.clear()
	replay_host.free()
	host.free()
	stream = null
	replay = null
	var leaked := 0
	for ref: WeakRef in weak:
		if ref.get_ref() != null:
			leaked += 1
	_check(leaked == 0, "every MultiMesh resource and its RID is released (%d leaked)" % leaked)
	var orphans_after := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(orphans_after == orphans_before, "zero orphan nodes (%d before, %d after)" % [orphans_before, orphans_after])
