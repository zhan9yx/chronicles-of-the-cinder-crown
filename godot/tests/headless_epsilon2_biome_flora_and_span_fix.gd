extends SceneTree

## Headless Regression Gate for ORCH-EPSILON-2:
## 1. Verifies all 28 previously dropped biome-signature flora/rock/landmark assets
##    pass SeedWorldAssetPool.bake_rejection() with 0 rejections (zero stale_bake_bounds,
##    zero unknown_semantic_material) and 0 dropped entries in SeedEcotoneStream.
## 2. Verifies SeedModularSpanAssembler.assemble() fails soft without throwing typed-array
##    assignment crashes when bridge/pier/wing/lantern GLB extraction fails or returns
##    untyped empty Arrays, and preserves walkable collision geometry.
## 3. Verifies strict zero orphan nodes (orphan_delta == 0).
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_epsilon2_biome_flora_and_span_fix.gd

const WorldPool = preload("res://scripts/seed_world_asset_pool.gd")
const Hydrator = preload("res://scripts/seed_asset_hydrator.gd")
const Ecotone = preload("res://scripts/seed_ecotone_stream.gd")
const SpanAssembler = preload("res://scripts/seed_modular_span_assembler.gd")

const RESTORED_28_IDS: Array[String] = [
	"c10_alp_coldwind_tussock_grass",
	"c10_alp_creeping_alpine_juniper",
	"c10_alp_crevice_snow_lotus",
	"c10_alp_hardy_thorn_scrub",
	"c10_alp_highland_rhododendron",
	"c10_alp_icicle_snag_old_fir",
	"c10_alp_ridge_lightning_pine",
	"c10_bir_vine_draped_ancient_elm",
	"c10_bir_wild_briar_rose_hedge",
	"c10_cst_stepped_brine_saltpan",
	"c10_dsv_camelthorn_scrub_patch",
	"c10_dsv_desert_tamarisk_thicket",
	"c10_dsv_fire_moss_basalt_boulder",
	"c10_frm_cabbage_garden_ridge",
	"c10_frm_grape_timber_pergola",
	"c10_frm_pumpkin_vine_mound",
	"c10_run_abandoned_minecart_track",
	"c10_run_half_sunken_stone_gate",
	"c1_flora_autumn_crimson_maple_tree",
	"c1_flora_dawn_briar_rose_bush",
	"c5_flr_hollow_fallen_log_bracket_fungi",
	"c5_flr_streamside_cattail_reed_bed",
	"c5_flr_wisteria_vine_pergola_trellis",
	"c6_lab_broken_bridge_springpad",
	"c8_lnd_lightning_hollow_camphor",
	"c9_clu_century_fragrant_orchard",
	"c9_clu_overturned_gilded_coach",
	"c9_har_goldvein_cloud_tea",
]

var _checks: int = 0
var _failures: Array[String] = []


class FailingUntypedHydrator extends RefCounted:
	func has_formal_asset(_id: String) -> bool:
		return true

	func extract_multimesh_parts(_id: String) -> Dictionary:
		# Deliberately returns an untyped empty Array to trigger the line 4188 regression
		return {"ok": false, "parts": []}


class MissingAssetHydrator extends RefCounted:
	func has_formal_asset(_id: String) -> bool:
		return false

	func extract_multimesh_parts(_id: String) -> Dictionary:
		return {"ok": false, "parts": []}


class MalformedPartsHydrator extends RefCounted:
	func has_formal_asset(_id: String) -> bool:
		return true

	func extract_multimesh_parts(_id: String) -> Dictionary:
		return {"ok": true, "parts": ["not_a_dict", 42, null]}


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_epsilon2_biome_flora_and_span_fix: " + msg)


func _run() -> void:
	await process_frame
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var pool := WorldPool.shared()
	var hydrator := Hydrator.new()
	_check(pool.status().get("ok", false), "WorldPool loaded cleanly")

	# 1. Verify all 28 biome flora/rock/landmark assets pass bake_rejection() with 0 errors
	var rejected_28: Dictionary = {}
	for id: String in RESTORED_28_IDS:
		var row: Dictionary = pool.get_entry(id)
		_check(not row.is_empty(), "WorldPool contains restored asset '%s'" % id)
		_check(row.get("reviewStatus", "") == "reviewed", "Asset '%s' is reviewed" % id)
		var meta: Dictionary = hydrator.call("get_formal_asset_metadata", id)
		_check(meta is Dictionary and not meta.is_empty(), "Asset '%s' has readable .meta.json sidecar" % id)
		var reason: String = pool.bake_rejection(row, meta)
		if not reason.is_empty():
			rejected_28[id] = reason
		_check(reason.is_empty(), "Asset '%s' passes bake_rejection (got '%s')" % [id, reason])

	_check(rejected_28.is_empty(), "0 of 28 biome flora/rock assets rejected (rejected=%s)" % [JSON.stringify(rejected_28)])

	# Specifically verify cattail reed bed has zero unknown semantic materials
	var cattail_meta: Dictionary = hydrator.call("get_formal_asset_metadata", "c5_flr_streamside_cattail_reed_bed")
	var cattail_mats: Array = cattail_meta.get("semanticMaterials", []) as Array
	_check(not cattail_mats.is_empty(), "c5_flr_streamside_cattail_reed_bed has semanticMaterials")
	var cattail_unknown: int = 0
	for mat_v: Variant in cattail_mats:
		if mat_v is Dictionary:
			var m: Dictionary = mat_v as Dictionary
			if bool(m.get("unknown", true)) or str(m.get("semanticKey", "")) == "unknown_solid":
				cattail_unknown += 1
	_check(cattail_unknown == 0, "c5_flr_streamside_cattail_reed_bed has 0 unknown semantic materials")

	# 2. Verify SeedEcotoneStream drops 0 of the 28 biome flora/rock assets (and 0 total missing)
	var ecotone := Ecotone.new()
	var host := Node3D.new()
	root.add_child(host)
	var flat_ground := func(_x: float, _z: float) -> Dictionary:
		return {"ok": true, "slope_deg": 0.0, "height_m": 42.0, "water_surface_y_m": 0.0}
	var alpine_and_desert := func(_x: float, _z: float) -> Dictionary:
		return {"biome_weights": {"alpine_snowline": 0.5, "dune_redrock": 0.5}}
	var no_exclusions := func(_point: Vector2, _radius: float, _cultivated: bool, _ground: Callable) -> int:
		return 0
	ecotone.configure(host, {}, 20261221, hydrator, flat_ground, func(_p: Vector2) -> bool: return true,
		no_exclusions, alpine_and_desert, [], pool)
	_check(ecotone.enabled(), "SeedEcotoneStream enabled cleanly")
	var eco_status: Dictionary = ecotone.status()
	var eco_missing: Array = eco_status.get("missing", []) as Array
	var eco_missing_reasons: Dictionary = eco_status.get("missing_reasons", {}) as Dictionary
	var dropped_from_28: Array[String] = []
	for id: String in RESTORED_28_IDS:
		if eco_missing.has(id) or eco_missing_reasons.has(id):
			dropped_from_28.append(id)
	_check(dropped_from_28.is_empty(), "SeedEcotoneStream dropped 0 of the 28 assets (dropped=%s)" % [JSON.stringify(dropped_from_28)])
	_check(eco_missing.is_empty(), "SeedEcotoneStream total missing == 0 (got %d: %s)" % [eco_missing.size(), JSON.stringify(eco_missing_reasons)])
	ecotone.clear()
	host.queue_free()

	# 3. Verify SeedModularSpanAssembler typed-array conversion helpers and fail-soft fallback
	var untyped_dicts: Array = [{"k": 1}, "ignore_me", {"k": 2}]
	var typed_dicts: Array[Dictionary] = SpanAssembler._to_dict_array(untyped_dicts)
	_check(typed_dicts.size() == 2 and int(typed_dicts[1]["k"]) == 2, "_to_dict_array safely converts untyped Array")
	var untyped_vecs: Array = [Vector3.ZERO, "bad", Vector3.ONE]
	var typed_vecs: Array[Vector3] = SpanAssembler._to_vec3_array(untyped_vecs)
	_check(typed_vecs.size() == 2 and typed_vecs[1] == Vector3.ONE, "_to_vec3_array safely converts untyped Array")
	var untyped_xfs: Array = [Transform3D.IDENTITY, 123]
	var typed_xfs: Array[Transform3D] = SpanAssembler._to_xform_array(untyped_xfs)
	_check(typed_xfs.size() == 1, "_to_xform_array safely converts untyped Array")

	var bed_sampler := func(_x: float, _z: float) -> float: return 10.0
	var fail_cases: Array[Dictionary] = [
		{"label": "failing_untyped_hydrator", "hydrator": FailingUntypedHydrator.new()},
		{"label": "missing_asset_hydrator", "hydrator": MissingAssetHydrator.new()},
		{"label": "malformed_parts_hydrator", "hydrator": MalformedPartsHydrator.new()},
	]
	for fc: Dictionary in fail_cases:
		var lbl: String = str(fc["label"])
		var span_node: Node3D = SpanAssembler.assemble({
			"id": "TestFailSoft_" + lbl,
			"a": Vector3(0.0, 16.0, 0.0),
			"b": Vector3(24.0, 16.0, 0.0),
			"width_m": 6.0,
			"culture": "neutral",
			"cls": "road_bridge",
			"water_y": 11.0,
			"bed_sampler": bed_sampler,
			"seed": 42,
			"hydrator": fc["hydrator"],
		})
		_check(span_node != null, "%s: assemble() returned non-null Node3D without crashing" % lbl)
		if span_node != null:
			root.add_child(span_node)
			var diag: Dictionary = span_node.get_meta("diagnostics", {}) as Dictionary
			var errs: Array = diag.get("errors", []) as Array
			_check(not bool(diag.get("ok", true)), "%s: diagnostics.ok is false on failed GLB extraction" % lbl)
			_check(not errs.is_empty(), "%s: diagnostics.errors records GLB extraction failure" % lbl)
			_check(span_node.get_node_or_null("ModularSpanCollisionBody") != null, "%s: fallback still emits walkable StaticBody3D" % lbl)
			span_node.queue_free()

	# Also verify happy-path bridge assembly with real hydrator still succeeds cleanly
	var good_span: Node3D = SpanAssembler.assemble({
		"id": "TestHappyPathBridge",
		"a": Vector3(0.0, 16.0, 0.0),
		"b": Vector3(32.0, 16.0, 0.0),
		"width_m": 6.5,
		"culture": "neutral",
		"cls": "road_bridge",
		"water_y": 11.0,
		"bed_sampler": bed_sampler,
		"seed": 42,
		"hydrator": hydrator,
	})
	_check(good_span != null, "Happy-path assemble() returned Node3D")
	if good_span != null:
		root.add_child(good_span)
		var gdiag: Dictionary = good_span.get_meta("diagnostics", {}) as Dictionary
		_check(bool(gdiag.get("ok", false)), "Happy-path assemble() diagnostics.ok == true (errors=%s)" % [JSON.stringify(gdiag.get("errors", []))])
		_check(int(gdiag.get("multimesh_draw_calls", 0)) > 0, "Happy-path assemble() emitted MultiMesh batches")
		good_span.queue_free()

	hydrator.clear_cache()

	# Drain deferred frees and verify orphan_delta == 0
	await process_frame
	await process_frame
	var end_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = end_orphans - baseline_orphans
	_check(orphan_delta == 0, "orphan_delta == 0 (baseline=%d end=%d delta=%d)" % [baseline_orphans, end_orphans, orphan_delta])

	print(JSON.stringify({
		"gate": "headless_epsilon2_biome_flora_and_span_fix",
		"checks": _checks,
		"failures": _failures.size(),
		"restored_28_rejected": rejected_28.size(),
		"ecotone_missing_total": eco_missing.size(),
		"orphan_delta": orphan_delta,
		"ok": _failures.is_empty(),
	}))
	quit(0 if _failures.is_empty() else 1)
