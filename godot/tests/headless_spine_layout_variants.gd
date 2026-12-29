extends SceneTree

## Headless Verification Gate for Multi-Dimensional Settlement & Monster Lair
## Layout Taxonomy (ORCH-LAYOUT-TAXONOMY-EXPANSION):
##   1. Canonical vs Godot mirror byte-parity & SHA-256 verification.
##   2. >= 48 settlement variants across 6 scale tiers x 7 regional biomes x 6 cultures
##      (>= 3 distinct non-clone variants per cell) + >= 24 monster lair variants across
##      all 9 hostile factions.
##   3. 100% verified real asset IDs in world_asset_pool_v1.json (0 missing, 0 previewOnlyMesh).
##   4. Zero intra-template 2D SAT rotated-box overlaps.
##   5. Zero scale-height or storyBand ceiling violations (hamlet & solo_outpost_shrine <= 8.5m).
##   6. Deterministic anti-clone adjacent selection & sloped-ground world instantiation.
##   7. Strict teardown hygiene (orphan_delta == 0).
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_spine_layout_variants.gd

const LayoutLib = preload("res://scripts/seed_layout_template_library.gd")

const EXPECTED_SCALE_TIERS: Array[String] = [
	"solo_outpost_shrine",
	"hamlet",
	"village",
	"market_town",
	"fortified_town",
	"capital_district",
]

const EXPECTED_BIOMES: Array[String] = [
	"maritime_coast",
	"temperate_woodland",
	"alpine_highland",
	"volcanic_forge",
	"sunstone_steppe",
	"mistfen_marsh",
	"subterranean_delve",
]

const EXPECTED_CULTURES: Array[String] = [
	"maritime_guild",
	"sunstone_order",
	"sylvan_conclave",
	"volcanic_foundry",
	"alpine_warden",
	"frontier_rural",
]

const EXPECTED_LAIR_FACTIONS: Array[String] = [
	"goblin_warren_camp",
	"orc_warband_fort",
	"bandit_hideout",
	"kobold_mine_burrow",
	"lizardfolk_marsh_camp",
	"spider_webbed_hollow",
	"undead_crypt_barrow",
	"wild_beast_den",
	"ancient_ruin_outpost",
]

const TIER_MAX_HEIGHTS: Dictionary = {
	"solo_outpost_shrine": 8.5,
	"hamlet": 8.5,
	"village": 10.5,
	"market_town": 12.5,
	"fortified_town": 15.0,
	"capital_district": 48.0,
}

var _checks: int = 0
var _errors: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, msg: String) -> void:
	_checks += 1
	if not ok:
		_errors += 1
		_failures.append(msg)
		push_error("LAYOUT_VARIANTS FAIL: " + msg)


static func _sha256_bytes(bytes: PackedByteArray) -> String:
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(bytes)
	return ctx.finish().hex_encode()


static func _read_abs_bytes(abs_path: String) -> PackedByteArray:
	var f: FileAccess = FileAccess.open(abs_path, FileAccess.READ)
	if f == null:
		return PackedByteArray()
	var buf: PackedByteArray = f.get_buffer(f.get_length())
	f.close()
	return buf


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "must execute in headless mode only")
	await process_frame

	var base_orphans: int = Node.get_orphan_node_ids().size()
	var base_perf_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# =========================================================================
	# 1. Byte-Parity & SHA-256 Mirror Verification + Copy Hygiene
	# =========================================================================
	var godot_dir: String = ProjectSettings.globalize_path("res://").rstrip("/")
	var repo_root: String = godot_dir.get_base_dir()
	var mirror_pairs: Array[Array] = [
		[
			repo_root.path_join("data/worldgen/settlement_layout_variants.v1.json"),
			godot_dir.path_join("data/worldgen/settlement_layout_variants.v1.json"),
			"settlement_layout_variants.v1.json",
		],
		[
			repo_root.path_join("data/worldgen/monster_lair_templates.v1.json"),
			godot_dir.path_join("data/worldgen/monster_lair_templates.v1.json"),
			"monster_lair_templates.v1.json",
		],
	]
	for pair: Array in mirror_pairs:
		var canon_bytes: PackedByteArray = _read_abs_bytes(str(pair[0]))
		var mirror_bytes: PackedByteArray = _read_abs_bytes(str(pair[1]))
		var label: String = str(pair[2])
		_check(canon_bytes.size() > 1024, "%s canonical file exists and is non-empty (%d bytes)" % [label, canon_bytes.size()])
		_check(mirror_bytes.size() == canon_bytes.size(), "%s mirror byte length matches canonical (%d vs %d)" % [label, mirror_bytes.size(), canon_bytes.size()])
		var canon_sha: String = _sha256_bytes(canon_bytes)
		var mirror_sha: String = _sha256_bytes(mirror_bytes)
		_check(canon_sha == mirror_sha and canon_bytes == mirror_bytes,
			"%s mirror is byte-identical with matching SHA-256 (%s)" % [label, canon_sha.substr(0, 12)])
		var txt: String = canon_bytes.get_string_from_utf8()
		_check(not txt.contains(" \u00b7 "), "%s contains zero spaced middots" % label)

	# =========================================================================
	# 2. Multi-Dimensional Coverage & Anti-Clone Variety Audit
	# =========================================================================
	_check(LayoutLib.is_loaded(), "SeedLayoutTemplateLibrary loaded both SSOT files")
	var all_settlements: Array[Dictionary] = LayoutLib.list_settlement_variants()
	var all_lairs: Array[Dictionary] = LayoutLib.list_lair_variants()
	_check(all_settlements.size() >= 48, "settlement layout variants >= 48 (got %d)" % all_settlements.size())
	_check(all_lairs.size() >= 24, "monster lair layout variants >= 24 (got %d)" % all_lairs.size())

	# Every (scale_tier x region_biome) and (scale_tier x faction_culture) cell must have >= 3 distinct variants
	var tier_biome_cells_ok: int = 0
	for tier: String in EXPECTED_SCALE_TIERS:
		for biome: String in EXPECTED_BIOMES:
			var matches: Array[Dictionary] = LayoutLib.list_settlement_variants(tier, biome, "")
			var archs: Dictionary = {}
			for m: Dictionary in matches:
				archs[str(m.get("layout_archetype", ""))] = true
			var ok: bool = matches.size() >= 3 and archs.size() >= 3
			if ok:
				tier_biome_cells_ok += 1
			_check(ok, "cell (%s x %s) has >= 3 distinct variants & archetypes (got %d / %d)" % [tier, biome, matches.size(), archs.size()])

	var tier_culture_cells_ok: int = 0
	for tier: String in EXPECTED_SCALE_TIERS:
		for culture: String in EXPECTED_CULTURES:
			var matches: Array[Dictionary] = LayoutLib.list_settlement_variants(tier, "", culture)
			var archs: Dictionary = {}
			for m: Dictionary in matches:
				archs[str(m.get("layout_archetype", ""))] = true
			var ok: bool = matches.size() >= 3 and archs.size() >= 3
			if ok:
				tier_culture_cells_ok += 1
			_check(ok, "cell (%s x %s) has >= 3 distinct variants & archetypes (got %d / %d)" % [tier, culture, matches.size(), archs.size()])

	# Verify every settlement template enforces adjacent_no_repeat and exact tier max_height_m
	var max_hamlet_height: float = 0.0
	var max_solo_height: float = 0.0
	var max_village_height: float = 0.0
	for tpl: Dictionary in all_settlements:
		var tid: String = str(tpl.get("template_id", ""))
		var tier: String = str(tpl.get("scale_tier", ""))
		var tier_cap: float = float(TIER_MAX_HEIGHTS.get(tier, 48.0))
		_check(bool(tpl.get("adjacent_no_repeat", false)), "%s declares adjacent_no_repeat=true" % tid)
		_check(float(tpl.get("max_height_m", 999.0)) <= tier_cap + 0.001,
			"%s max_height_m %.2fm <= tier cap %.2fm" % [tid, float(tpl.get("max_height_m", 999.0)), tier_cap])
		for slot_v: Variant in (tpl.get("slots", []) as Array):
			var s: Dictionary = slot_v as Dictionary
			var srole: String = str(s.get("slot_role", ""))
			var aid: String = str(s.get("asset_id", ""))
			var pool_e: Dictionary = LayoutLib.get_asset_pool_entry(aid)
			if srole in ["anchor", "wing", "market_stall"]:
				var cat: String = str(pool_e.get("category", ""))
				_check(cat in ["building", "complex"],
					"%s %s (%s) must be building/complex (got %s)" % [tid, srole, aid, cat])
			var bh: float = (pool_e.get("boundsM", Vector3.ZERO) as Vector3).y
			if tier == "hamlet":
				max_hamlet_height = maxf(max_hamlet_height, bh)
			elif tier == "solo_outpost_shrine":
				max_solo_height = maxf(max_solo_height, bh)
			elif tier == "village":
				max_village_height = maxf(max_village_height, bh)

	_check(max_hamlet_height > 0.0 and max_hamlet_height <= 8.5,
		"all hamlet variants strictly <= 8.5m (max=%.2fm)" % max_hamlet_height)
	_check(max_solo_height > 0.0 and max_solo_height <= 8.5,
		"all solo_outpost_shrine variants strictly <= 8.5m (max=%.2fm)" % max_solo_height)
	_check(max_village_height > 0.0 and max_village_height <= 10.5,
		"all village variants strictly <= 10.5m (max=%.2fm)" % max_village_height)

	# Verify all 9 hostile monster factions with >= 2-3 distinct multi-zone layouts each
	var lair_factions_covered: int = 0
	for fac: String in EXPECTED_LAIR_FACTIONS:
		var flist: Array[Dictionary] = LayoutLib.list_lair_variants(fac, "")
		var vtypes: Dictionary = {}
		for l: Dictionary in flist:
			var ltid: String = str(l.get("template_id", ""))
			vtypes[str(l.get("variant_archetype", ""))] = true
			var zones: Dictionary = l.get("zones", {}) as Dictionary
			_check(zones.has("central_den") and (zones.get("perimeter_arcs", []) as Array).size() >= 1,
				"%s defines central_den and perimeter_arcs" % ltid)
			_check((l.get("patrol_anchors", []) as Array).size() >= 3,
				"%s defines >= 3 patrol_anchors" % ltid)
			_check((l.get("loot_and_clue_sockets", []) as Array).size() >= 2,
				"%s defines >= 2 loot_and_clue_sockets" % ltid)
			var slope_lim: Dictionary = l.get("terrain_slope_limits", {}) as Dictionary
			_check(float(slope_lim.get("max_deg", 0.0)) > 0.0, "%s defines terrain_slope_limits" % ltid)
		var fac_ok: bool = flist.size() >= 3 and vtypes.size() >= 3
		if fac_ok:
			lair_factions_covered += 1
		_check(fac_ok, "hostile faction %s has >= 3 distinct multi-zone variants (got %d)" % [fac, flist.size()])

	# =========================================================================
	# 3. Full Catalog Asset Verification, Zero Overlaps & Zero Height Violations
	# =========================================================================
	var audit: Dictionary = LayoutLib.audit_all_templates()
	_check(bool(audit.get("ok", false)), "audit_all_templates passed (failing=%s)" % str(audit.get("failing_templates", [])))
	_check(int(audit.get("missing_asset_count", -1)) == 0,
		"100%% of referenced asset IDs exist in world_asset_pool_v1.json (missing=%d)" % int(audit.get("missing_asset_count", -1)))
	_check(int(audit.get("preview_only_count", -1)) == 0,
		"zero previewOnlyMesh assets referenced (got %d)" % int(audit.get("preview_only_count", -1)))
	_check(int(audit.get("overlap_count", -1)) == 0,
		"zero intra-template slot OBB/AABB overlaps across all templates (got %d)" % int(audit.get("overlap_count", -1)))
	_check(int(audit.get("height_violation_count", -1)) == 0,
		"zero scale-height violations across all templates (got %d)" % int(audit.get("height_violation_count", -1)))
	_check(int(audit.get("story_violation_count", -1)) == 0,
		"zero storyBand violations across all templates (got %d)" % int(audit.get("story_violation_count", -1)))

	# =========================================================================
	# 4. Deterministic Anti-Clone Adjacent Selection Proof
	# =========================================================================
	var adjacent_tests: int = 0
	for tier: String in EXPECTED_SCALE_TIERS:
		for biome: String in EXPECTED_BIOMES:
			var first: Dictionary = LayoutLib.select_settlement_variant(tier, biome, "", 20261229, [])
			var first_repeat: Dictionary = LayoutLib.select_settlement_variant(tier, biome, "", 20261229, [])
			var id1: String = str(first.get("template_id", ""))
			_check(not id1.is_empty() and id1 == str(first_repeat.get("template_id", "")),
				"deterministic settlement selection for (%s x %s)" % [tier, biome])
			var second: Dictionary = LayoutLib.select_settlement_variant(tier, biome, "", 20261229, [id1])
			var id2: String = str(second.get("template_id", ""))
			var third: Dictionary = LayoutLib.select_settlement_variant(tier, biome, "", 20261229, [id1, id2])
			var id3: String = str(third.get("template_id", ""))
			_check(id1 != id2 and id2 != id3 and id1 != id3,
				"anti-clone 3-block sequence distinct for (%s x %s): %s, %s, %s" % [tier, biome, id1, id2, id3])
			adjacent_tests += 1

	# Alias normalization check
	var alias_pick: Dictionary = LayoutLib.select_settlement_variant("village", "coastal_bay", "kingdom_greyharbor_south", 42, [])
	_check(str(alias_pick.get("primary_biome", "")) == "maritime_coast" and str(alias_pick.get("faction_culture", "")) == "maritime_guild",
		"biome and culture aliases resolve coastal_bay + kingdom_greyharbor_south -> maritime_coast + maritime_guild")

	for fac: String in EXPECTED_LAIR_FACTIONS:
		var l1: Dictionary = LayoutLib.select_lair_variant(fac, "", 777, [])
		var l1_rep: Dictionary = LayoutLib.select_lair_variant(fac, "", 777, [])
		var lid1: String = str(l1.get("template_id", ""))
		_check(not lid1.is_empty() and lid1 == str(l1_rep.get("template_id", "")),
			"deterministic lair selection for %s" % fac)
		var l2: Dictionary = LayoutLib.select_lair_variant(fac, "", 777, [lid1])
		var lid2: String = str(l2.get("template_id", ""))
		var l3: Dictionary = LayoutLib.select_lair_variant(fac, "", 777, [lid1, lid2])
		var lid3: String = str(l3.get("template_id", ""))
		_check(lid1 != lid2 and lid2 != lid3 and lid1 != lid3,
			"anti-clone 3-camp sequence distinct for %s" % fac)

	# =========================================================================
	# 5. World-Space Instantiation & Sloped Ground Sampler Proof
	# =========================================================================
	var sloped_ground := func(wx: float, wz: float) -> float:
		return 42.0 + 0.06 * (wx - 320.0) - 0.04 * (wz + 480.0)

	var sample_origin := Vector3(320.0, 42.0, -480.0)
	var oblique_yaw: float = deg_to_rad(-32.0)

	for tier: String in EXPECTED_SCALE_TIERS:
		var chosen: Dictionary = LayoutLib.select_settlement_variant(tier, "temperate_woodland", "frontier_rural", 1337, [])
		var inst: Dictionary = LayoutLib.instantiate_layout_spec(str(chosen["template_id"]), sample_origin, oblique_yaw, sloped_ground)
		_check(bool(inst.get("ok", false)), "instantiate_layout_spec ok for %s" % str(chosen["template_id"]))
		var placements: Array = inst.get("placements", []) as Array
		_check(placements.size() >= 10, "instantiated settlement %s emits >= 10 slots (got %d)" % [tier, placements.size()])
		_check((inst.get("enclosure_world_xz", []) as Array).size() >= 4, "instantiated settlement %s emits transformed enclosure" % tier)
		var gate_world: Variant = inst.get("gate_opening_world_xz", null)
		var gate_w: float = float(inst.get("gate_width_m", 0.0))
		var enc_src: Dictionary = chosen.get("enclosure", {}) as Dictionary
		var gl_arr: Array = enc_src.get("gate_opening_local_xz", [0.0, 0.0]) as Array
		var exp_g3: Vector3 = Basis(Vector3.UP, oblique_yaw) * Vector3(float(gl_arr[0]), 0.0, float(gl_arr[1]))
		var exp_g2 := Vector2(sample_origin.x + exp_g3.x, sample_origin.z + exp_g3.z)
		_check(gate_world is Vector2 and (gate_world as Vector2).distance_to(exp_g2) < 0.01 and gate_w > 0.0,
			"instantiated settlement %s emits transformed gate_opening_world_xz and gate_width_m=%.2fm" % [tier, gate_w])
		var y_min: float = INF
		var y_max: float = -INF
		for pl_v: Variant in placements:
			var pl: Dictionary = pl_v as Dictionary
			var wp: Vector3 = pl["world_pos"] as Vector3
			var expected_y: float = float(sloped_ground.call(wp.x, wp.z))
			_check(absf(wp.y - expected_y) < 0.01, "slot %s snapped to sloped terrain Y" % str(pl["slot_id"]))
			_check(bool(pl.get("asset_verified", false)) and bool(pl.get("height_ok", false)),
				"slot %s verified and height compliant" % str(pl["slot_id"]))
			y_min = minf(y_min, wp.y)
			y_max = maxf(y_max, wp.y)
		_check(y_max - y_min >= 0.8, "sloped settlement %s preserves natural elevation spread (%.2fm)" % [tier, y_max - y_min])

	for fac: String in EXPECTED_LAIR_FACTIONS:
		var chosen_l: Dictionary = LayoutLib.select_lair_variant(fac, "", 2026, [])
		var inst_l: Dictionary = LayoutLib.instantiate_layout_spec(str(chosen_l["template_id"]), Vector3(-180.0, 24.0, 610.0), deg_to_rad(117.0), sloped_ground)
		_check(bool(inst_l.get("ok", false)), "instantiate_layout_spec ok for lair %s" % str(chosen_l["template_id"]))
		_check((inst_l.get("patrol_anchors_world", []) as Array).size() >= 3, "lair %s emits >= 3 world patrol anchors" % fac)
		_check((inst_l.get("loot_and_clue_sockets_world", []) as Array).size() >= 2, "lair %s emits >= 2 world loot/clue sockets" % fac)

	# =========================================================================
	# 6. Clean Teardown & Strict orphan_delta == 0
	# =========================================================================
	LayoutLib.release()
	_check(not LayoutLib._loaded and LayoutLib._settlement_list.is_empty() and LayoutLib._lair_list.is_empty() and LayoutLib._asset_pool_by_id.is_empty(),
		"release() empties all static caches cleanly")
	_check(LayoutLib.is_loaded() and LayoutLib.list_settlement_variants().size() == all_settlements.size(),
		"re-loading after release() restores identical template catalog")
	LayoutLib.release()
	await process_frame
	await process_frame

	var orphan_delta: int = Node.get_orphan_node_ids().size() - base_orphans
	var perf_orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - base_perf_orphans
	_check(orphan_delta == 0 and perf_orphan_delta == 0,
		"zero orphan node leaks after teardown (node_delta=%d, perf_delta=%d)" % [orphan_delta, perf_orphan_delta])

	print("SPINE_LAYOUT_VARIANTS settlements=%d lairs=%d tier_biome_cells=%d/42 tier_culture_cells=%d/36 lair_factions=%d/9 missing_assets=%d overlaps=%d height_violations=%d hamlet_max_h=%.2fm adjacent_checks=%d checks=%d failures=%d orphan_delta=%d" % [
		all_settlements.size(),
		all_lairs.size(),
		tier_biome_cells_ok,
		tier_culture_cells_ok,
		lair_factions_covered,
		int(audit.get("missing_asset_count", -1)),
		int(audit.get("overlap_count", -1)),
		int(audit.get("height_violation_count", -1)),
		max_hamlet_height,
		adjacent_tests,
		_checks,
		_errors,
		orphan_delta,
	])
	quit(1 if _errors > 0 else 0)
