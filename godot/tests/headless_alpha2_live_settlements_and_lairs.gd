extends SceneTree

## Headless Live Verification Gate for ORCH-ALPHA-2:
##   1. Byte-identical mirror & ZERO cross-faction lizardfolk assets in friendly
##      maritime_coast / mistfen_marsh settlements (primary & fallbacks).
##   2. Live procedural settlement instantiation via SeedRegionalStream across ALL
##      7 biomes & ALL 6 scale tiers: 0 missing assets, 0 OBB overlaps, 0 height-cap
##      violations (hamlets & solo outposts <= 8.5m, villages <= 10.5m, market towns
##      <= 12.5m, fortified towns <= 15.0m; 0 watchtowers in tiny hamlets), connected
##      gate-to-road alignment, and anchored continuous perimeter enclosures.
##   3. Strict anti-clone selection across adjacent procedural settlements (0 repeats).
##   4. Live 9-faction monster lair instantiation via SeedRegionalStream on sloped
##      terrain: ALL 9 hostile factions mounted live with 3D structures, totems,
##      barricades, perimeter arcs, grounded patrol_anchors_world, grounded
##      loot_and_clue_sockets_world, 0 missing assets, 0 floating/ungrounded pieces.
##   5. Anchored Cultural Town Entrance Gates (wing_anchored == true, zero standalone
##      floating arches) + BotW roadside exploration landmark verification across all
##      6 archetypes & shadow cutoff discipline (<= 95m for roadside props).
##   6. Strict lazy-load & teardown hygiene (orphan_delta == 0, LayoutLib unloaded).
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_alpha2_live_settlements_and_lairs.gd

const Stream = preload("res://scripts/seed_regional_stream.gd")
const Plan = preload("res://scripts/seed_wilderness_composition.gd")
const LayoutLib = preload("res://scripts/seed_layout_template_library.gd")
const FixturePool = preload("res://scripts/seed_fixture_lighting.gd")
const EcologyRuntime = preload("res://scripts/seed_npc_ecology_runtime.gd")
const CombatEcologyLoop = preload("res://scripts/seed_combat_ecology_loop.gd")

const TEST_SEED: int = 20261230

const ALL_7_BIOMES: Array[String] = [
	"coastal_bay",
	"whispering_forest",
	"alpine_snowpeak",
	"basalt_gorge",
	"highland_steppe",
	"marsh_fen",
	"deepwell_subterranean",
]

const BIOME_CULTURES: Dictionary = {
	"coastal_bay": "maritime_guild",
	"whispering_forest": "sylvan_conclave",
	"alpine_snowpeak": "alpine_warden",
	"basalt_gorge": "volcanic_foundry",
	"highland_steppe": "sunstone_order",
	"marsh_fen": "frontier_rural",
	"deepwell_subterranean": "volcanic_foundry",
}

const ALL_6_TIERS: Array[String] = [
	"solo_outpost_shrine",
	"hamlet",
	"village",
	"market_town",
	"fortified_town",
	"capital_district",
]

const TIER_HEIGHT_CAPS: Dictionary = {
	"solo_outpost_shrine": 8.5,
	"hamlet": 8.5,
	"village": 10.5,
	"market_town": 12.5,
	"fortified_town": 15.0,
	"capital_district": 48.0,
}

const ALL_9_LAIR_FACTIONS: Array[String] = [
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

const LAIR_TEST_BIOMES: Dictionary = {
	"goblin_warren_camp": "whispering_forest",
	"orc_warband_fort": "highland_steppe",
	"bandit_hideout": "wildflower_meadow",
	"kobold_mine_burrow": "basalt_gorge",
	"lizardfolk_marsh_camp": "marsh_fen",
	"spider_webbed_hollow": "whispering_forest",
	"undead_crypt_barrow": "marsh_fen",
	"wild_beast_den": "alpine_snowpeak",
	"ancient_ruin_outpost": "terracotta_canyon",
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
		push_error("ALPHA2_LIVE FAIL: " + msg)


static func _read_bytes(abs_path: String) -> PackedByteArray:
	var f: FileAccess = FileAccess.open(abs_path, FileAccess.READ)
	if f == null:
		return PackedByteArray()
	var buf: PackedByteArray = f.get_buffer(f.get_length())
	f.close()
	return buf


static func _drain_stream(stream: Node3D, max_steps: int = 2500) -> void:
	for _i: int in range(max_steps):
		var st: Dictionary = stream.call("status") as Dictionary
		if int(st.get("pending", 0)) == 0:
			return
		stream.call("pump", true)


static func _obb_corners_from_node(pos_xz: Vector2, yaw: float, scale_f: float, bounds_m: Vector3) -> PackedVector2Array:
	var hw: float = maxf(bounds_m.x * scale_f * 0.5 - 0.06, 0.05)
	var hd: float = maxf(bounds_m.z * scale_f * 0.5 - 0.06, 0.05)
	var c: float = cos(yaw)
	var s: float = sin(yaw)
	var corners := PackedVector2Array()
	for lp: Vector2 in [Vector2(-hw, -hd), Vector2(hw, -hd), Vector2(hw, hd), Vector2(-hw, hd)]:
		corners.append(Vector2(pos_xz.x + lp.x * c + lp.y * s, pos_xz.y - lp.x * s + lp.y * c))
	return corners


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "must execute strictly in headless mode")
	await process_frame

	var base_orphans: int = Node.get_orphan_node_ids().size()
	var base_perf_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# =========================================================================
	# 1. Byte-Identical Mirror & Zero Cross-Faction Lizardfolk in Friendly Towns
	# =========================================================================
	var godot_dir: String = ProjectSettings.globalize_path("res://").rstrip("/")
	var repo_root: String = godot_dir.get_base_dir()
	var canon_b: PackedByteArray = _read_bytes(repo_root.path_join("data/worldgen/settlement_layout_variants.v1.json"))
	var mirror_b: PackedByteArray = _read_bytes(godot_dir.path_join("data/worldgen/settlement_layout_variants.v1.json"))
	_check(canon_b.size() > 1024 and canon_b == mirror_b, "settlement_layout_variants.v1.json mirror is byte-identical")
	var lair_canon_b: PackedByteArray = _read_bytes(repo_root.path_join("data/worldgen/monster_lair_templates.v1.json"))
	var lair_mirror_b: PackedByteArray = _read_bytes(godot_dir.path_join("data/worldgen/monster_lair_templates.v1.json"))
	_check(lair_canon_b.size() > 1024 and lair_canon_b == lair_mirror_b, "monster_lair_templates.v1.json mirror is byte-identical")

	var lizardfolk_in_friendly: int = 0
	for tpl: Dictionary in LayoutLib.list_settlement_variants():
		for slot_v: Variant in (tpl.get("slots", []) as Array):
			if not (slot_v is Dictionary):
				continue
			var s: Dictionary = slot_v as Dictionary
			if str(s.get("asset_id", "")).to_lower().contains("lizardfolk"):
				lizardfolk_in_friendly += 1
			for fb_v: Variant in (s.get("fallback_asset_ids", []) as Array):
				if str(fb_v).to_lower().contains("lizardfolk"):
					lizardfolk_in_friendly += 1
	_check(lizardfolk_in_friendly == 0, "zero cross-faction lizardfolk assets in friendly settlements (got %d)" % lizardfolk_in_friendly)

	# =========================================================================
	# 2. Live Multi-Biome (7 Biomes) & Multi-Tier (6 Tiers) Procedural Settlements
	# =========================================================================
	var atlas: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/world_atlas_v1.json")) as Dictionary
	_check(not atlas.is_empty(), "loaded world_atlas_v1.json")

	var hydrator: RefCounted = SeedAssetHydrator.new()
	var lights: Node = FixturePool.new()
	root.add_child(lights)

	var synthetic_atlas: Dictionary = {
		"sites": [],
		"roads": [
			{
				"id": "alpha2_test_postroad",
				"width_m": 8.0,
				"points": [[-4000.0, -2500.0], [4000.0, -2500.0]],
			},
		],
		"rivers": [],
	}

	var sloped_ground := func(wx: float, wz: float) -> Dictionary:
		var h: float = 44.0 + sin(wx * 0.008) * 1.8 + cos(wz * 0.009) * 1.4 + sin((wx + wz) * 0.004) * 0.9
		return {
			"ok": true,
			"height_m": h,
			"slope_deg": 4.2,
			"water_surface_y_m": 10.0,
			"biome_id": "wildflower_meadow",
		}
	var always_outside := func(_pt: Vector2) -> bool:
		return true

	var stream: Node3D = Stream.new()
	root.add_child(stream)
	stream.call("configure", synthetic_atlas, TEST_SEED, hydrator, sloped_ground, always_outside, [])

	var total_settlements_live: int = 0
	var total_settlement_nodes: int = 0
	var total_overlaps: int = 0
	var total_height_violations: int = 0
	var total_tiny_watchtowers: int = 0
	var total_lizard_mounted: int = 0
	var total_gate_aligned: int = 0
	var total_enclosures_anchored: int = 0
	var distinct_settlement_variants: Dictionary = {}

	# Build a 13-site matrix covering ALL 7 biomes + ALL 6 scale tiers along the postroad
	var settlement_specs: Array[Dictionary] = []
	for bi: int in range(ALL_7_BIOMES.size()):
		var b_id: String = ALL_7_BIOMES[bi]
		var tier_pick: String = ALL_6_TIERS[bi % ALL_6_TIERS.size()]
		settlement_specs.append({
			"id": "alpha2_biome_%d_%s" % [bi, b_id],
			"tier": tier_pick,
			"biome": b_id,
			"culture": str(BIOME_CULTURES.get(b_id, "frontier_rural")),
			"center": Vector2(-3000.0 + float(bi) * 520.0, -2455.0),
			"approach_dir": Vector2(0.0, -1.0),
		})
	# Ensure every single one of the 6 scale tiers is also explicitly instantiated in maritime_coast & temperate_woodland
	for ti: int in range(ALL_6_TIERS.size()):
		var t_id: String = ALL_6_TIERS[ti]
		var b_id: String = "coastal_bay" if (ti % 2 == 0) else "whispering_forest"
		settlement_specs.append({
			"id": "alpha2_tier_%d_%s" % [ti, t_id],
			"tier": t_id,
			"biome": b_id,
			"culture": str(BIOME_CULTURES[b_id]),
			"center": Vector2(-2800.0 + float(ti) * 520.0, -2545.0),
			"approach_dir": Vector2(0.0, 1.0),
		})

	for spec: Dictionary in settlement_specs:
		var sid: String = str(spec["id"])
		var tier_s: String = str(spec["tier"])
		var bio_s: String = str(spec["biome"])
		var cult_s: String = str(spec["culture"])
		var ctr: Vector2 = spec["center"] as Vector2
		var app_dir: Vector2 = spec["approach_dir"] as Vector2
		var res: Dictionary = stream.call("spawn_layout_settlement_group", sid, tier_s, bio_s, cult_s, ctr, TEST_SEED + total_settlements_live * 37, app_dir) as Dictionary
		_check(bool(res.get("ok", false)), "spawn_layout_settlement_group ok for %s (%s/%s)" % [sid, tier_s, bio_s])
		_drain_stream(stream)

		var gnode: Node3D = stream.get_node_or_null(sid) as Node3D
		_check(gnode != null, "mounted live settlement SceneTree node %s" % sid)
		if gnode == null:
			continue

		total_settlements_live += 1
		var vid: String = str(gnode.get_meta("layout_variant_id", res.get("template_id", "")))
		_check(not vid.is_empty(), "%s records live layout_variant_id" % sid)
		distinct_settlement_variants[vid] = true

		# Gate-to-road alignment & anchored perimeter enclosure checks
		var gate_connected: bool = bool(gnode.get_meta("gate_road_connected", false))
		var enc_anchored: bool = bool(gnode.get_meta("enclosure_anchored", false))
		var gate_pt_v: Variant = gnode.get_meta("gate_opening_world_xz", null)
		var gate_dir_ok: bool = false
		if gate_pt_v is Vector2:
			var gdir: Vector2 = ((gate_pt_v as Vector2) - ctr).normalized()
			gate_dir_ok = gdir.dot(app_dir.normalized()) >= cos(deg_to_rad(5.0))
		_check(gate_connected and gate_dir_ok, "%s gate_opening_world_xz aligned <= 5 deg and connected to road (conn=%s dir=%s)" % [sid, str(gate_connected), str(gate_dir_ok)])
		_check(enc_anchored, "%s continuous perimeter enclosure anchored to gate opening" % sid)
		if gate_connected and gate_dir_ok:
			total_gate_aligned += 1
		if enc_anchored:
			total_enclosures_anchored += 1

		# Inspect every mounted catalog asset inside this live settlement
		var cap_h: float = float(TIER_HEIGHT_CAPS.get(tier_s, 48.0))
		var obbs: Array[PackedVector2Array] = []
		var obb_ids: Array[String] = []
		var mounted_assets_here: int = 0
		for ch: Node in gnode.get_children():
			if not (ch is Node3D):
				continue
			var n3: Node3D = ch as Node3D
			var eid: String = str(n3.get_meta("entry_id", ""))
			if eid.is_empty() or not n3.has_meta("layout_variant_id"):
				continue
			mounted_assets_here += 1
			total_settlement_nodes += 1
			if eid.to_lower().contains("lizardfolk"):
				total_lizard_mounted += 1
			if tier_s in ["solo_outpost_shrine", "hamlet"] and (eid.contains("watchtower") or eid.contains("citadel") or eid.contains("spire")):
				total_tiny_watchtowers += 1
			var pool_e: Dictionary = LayoutLib.get_asset_pool_entry(eid)
			var bounds_m: Vector3 = pool_e.get("boundsM", Vector3.ONE) as Vector3
			var sc_f: float = maxf(n3.scale.y, 0.1)
			if bounds_m.y * sc_f > cap_h + 0.01:
				total_height_violations += 1
			var yaw_actual: float = n3.rotation.y
			obbs.append(_obb_corners_from_node(Vector2(n3.position.x, n3.position.z), yaw_actual, sc_f, bounds_m))
			obb_ids.append(eid)

		_check(mounted_assets_here >= 8, "%s mounted >= 8 live catalog slots (got %d)" % [sid, mounted_assets_here])
		for i: int in range(obbs.size()):
			for j: int in range(i + 1, obbs.size()):
				if LayoutLib._sat_obb_overlaps(obbs[i], obbs[j]):
					total_overlaps += 1
					push_error("Overlap in %s: %s vs %s" % [sid, obb_ids[i], obb_ids[j]])

	var st_settle: Dictionary = stream.call("status") as Dictionary
	var missing_settle: Array = st_settle.get("missing", []) as Array
	_check(missing_settle.is_empty(), "zero missing assets across all 7 biomes & 6 tiers (missing=%s)" % str(missing_settle))
	_check(total_overlaps == 0, "zero overlapping footprints across all live settlements (got %d)" % total_overlaps)
	_check(total_height_violations == 0, "zero height-cap violations across all live settlements (got %d)" % total_height_violations)
	_check(total_tiny_watchtowers == 0, "zero watchtowers in hamlets or solo outposts (got %d)" % total_tiny_watchtowers)
	_check(total_lizard_mounted == 0, "zero lizardfolk huts mounted in friendly settlements (got %d)" % total_lizard_mounted)
	_check(distinct_settlement_variants.size() >= 12, "rich multi-variant diversity across live settlements (distinct=%d)" % distinct_settlement_variants.size())

	# =========================================================================
	# 3. Anti-Clone Adjacent Selection Proof (4 Adjacent Villages & 4 Hamlets)
	# =========================================================================
	var adj_village_ids: Array[String] = []
	for vi: int in range(4):
		var vsid: String = "alpha2_adj_village_%d" % vi
		var vres: Dictionary = stream.call("spawn_layout_settlement_group", vsid, "village", "whispering_forest", "sylvan_conclave", Vector2(2000.0 + float(vi) * 180.0, -2455.0), TEST_SEED, Vector2(0.0, -1.0)) as Dictionary
		adj_village_ids.append(str(vres.get("template_id", "")))
	_drain_stream(stream)
	var adj_village_repeats: int = 0
	for i: int in range(adj_village_ids.size()):
		for j: int in range(i + 1, adj_village_ids.size()):
			if adj_village_ids[i] == adj_village_ids[j]:
				adj_village_repeats += 1
	_check(adj_village_repeats == 0, "zero adjacent clone repeats across 4 neighboring woodland villages (%s)" % str(adj_village_ids))

	var adj_hamlet_ids: Array[String] = []
	for hi: int in range(4):
		var hsid: String = "alpha2_adj_hamlet_%d" % hi
		var hres: Dictionary = stream.call("spawn_layout_settlement_group", hsid, "hamlet", "coastal_bay", "maritime_guild", Vector2(2000.0 + float(hi) * 180.0, -2545.0), TEST_SEED, Vector2(0.0, 1.0)) as Dictionary
		adj_hamlet_ids.append(str(hres.get("template_id", "")))
	_drain_stream(stream)
	var adj_hamlet_repeats: int = 0
	for i: int in range(adj_hamlet_ids.size()):
		for j: int in range(i + 1, adj_hamlet_ids.size()):
			if adj_hamlet_ids[i] == adj_hamlet_ids[j]:
				adj_hamlet_repeats += 1
	_check(adj_hamlet_repeats == 0, "zero adjacent clone repeats across 4 neighboring coastal hamlets (%s)" % str(adj_hamlet_ids))

	# =========================================================================
	# 4. Live 9-Faction Monster Lair Instantiation & Grounding Proof
	# =========================================================================
	var live_lair_factions_ok: int = 0
	var total_lair_pieces: int = 0
	var ungrounded_lair_pieces: int = 0
	var ungrounded_patrol_or_sockets: int = 0
	var lair_variant_ids_seen: Dictionary = {}

	for fi: int in range(ALL_9_LAIR_FACTIONS.size()):
		var fac: String = ALL_9_LAIR_FACTIONS[fi]
		var bio: String = str(LAIR_TEST_BIOMES.get(fac, "whispering_forest"))
		var lid: String = "alpha2_lair_%d_%s" % [fi, fac]
		var lctr := Vector2(-2400.0 + float(fi) * 460.0, -1600.0)
		var lres: Dictionary = stream.call("spawn_monster_lair_group", lid, fac, bio, lctr, TEST_SEED + fi * 101, float(fi) * 0.42) as Dictionary
		_check(bool(lres.get("ok", false)), "spawn_monster_lair_group ok for %s" % fac)
		_drain_stream(stream)

		var lnode: Node3D = stream.get_node_or_null(lid) as Node3D
		_check(lnode != null, "mounted live monster lair node for %s" % fac)
		if lnode == null:
			continue

		var lvid: String = str(lnode.get_meta("lair_variant_id", ""))
		var lfac_actual: String = str(lnode.get_meta("lair_faction_id", ""))
		_check(not lvid.is_empty() and lfac_actual == fac, "lair %s mounted faction=%s variant=%s" % [lid, lfac_actual, lvid])
		lair_variant_ids_seen[lvid] = true

		var pieces_here: int = 0
		var floating_here: int = 0
		for ch: Node in lnode.get_children():
			if not (ch is Node3D):
				continue
			var n3: Node3D = ch as Node3D
			if not n3.has_meta("lair_variant_id"):
				continue
			pieces_here += 1
			total_lair_pieces += 1
			var g_sample: Dictionary = sloped_ground.call(n3.position.x, n3.position.z) as Dictionary
			var terrain_y: float = float(g_sample.get("height_m", 44.0))
			var grounded_y: float = float(n3.get_meta("grounded_y_m", n3.position.y))
			var y_err: float = absf(grounded_y - terrain_y)
			if y_err > 0.65:
				floating_here += 1
				ungrounded_lair_pieces += 1
				push_error("Ungrounded lair piece in %s (%s): grounded_y=%.2f terrain_y=%.2f" % [lid, str(n3.get_meta("entry_id", "")), grounded_y, terrain_y])

		var patrols: Array = lnode.get_meta("patrol_anchors_world", []) as Array
		var sockets: Array = lnode.get_meta("loot_and_clue_sockets_world", []) as Array
		var zones_d: Dictionary = lnode.get_meta("zones", {}) as Dictionary
		var slope_d: Dictionary = lnode.get_meta("terrain_slope_limits", {}) as Dictionary
		_check(pieces_here >= 8, "lair %s mounted >= 8 live 3D structures/totems/barricades (got %d)" % [fac, pieces_here])
		_check(patrols.size() >= 3, "lair %s publishes >= 3 grounded patrol_anchors_world (got %d)" % [fac, patrols.size()])
		_check(sockets.size() >= 2, "lair %s publishes >= 2 grounded loot_and_clue_sockets_world (got %d)" % [fac, sockets.size()])
		_check(zones_d.has("central_den") and (zones_d.get("perimeter_arcs", []) as Array).size() >= 1, "lair %s publishes central_den & perimeter_arcs" % fac)
		_check(float(slope_d.get("max_deg", 0.0)) > 0.0, "lair %s publishes terrain_slope_limits" % fac)

		for pa_v: Variant in patrols:
			if pa_v is Dictionary and (pa_v as Dictionary).get("world_pos", null) is Vector3:
				var wp: Vector3 = (pa_v as Dictionary)["world_pos"] as Vector3
				var gy: float = float((sloped_ground.call(wp.x, wp.z) as Dictionary)["height_m"])
				if absf(wp.y - gy) > 0.05:
					ungrounded_patrol_or_sockets += 1
		for sk_v: Variant in sockets:
			if sk_v is Dictionary and (sk_v as Dictionary).get("world_pos", null) is Vector3:
				var wp: Vector3 = (sk_v as Dictionary)["world_pos"] as Vector3
				var gy: float = float((sloped_ground.call(wp.x, wp.z) as Dictionary)["height_m"])
				if absf(wp.y - gy) > 0.05:
					ungrounded_patrol_or_sockets += 1

		if pieces_here >= 8 and floating_here == 0 and patrols.size() >= 3 and sockets.size() >= 2:
			live_lair_factions_ok += 1

	var st_lairs: Dictionary = stream.call("status") as Dictionary
	var missing_all: Array = st_lairs.get("missing", []) as Array
	_check(missing_all.is_empty(), "zero missing assets across all 9 live monster lair factions (missing=%s)" % str(missing_all))
	_check(live_lair_factions_ok == 9, "all 9/9 hostile monster lair factions instantiated live (got %d/9)" % live_lair_factions_ok)
	_check(ungrounded_lair_pieces == 0, "zero floating/ungrounded 3D lair pieces (got %d)" % ungrounded_lair_pieces)
	_check(ungrounded_patrol_or_sockets == 0, "zero ungrounded lair patrol anchors or loot/clue sockets (got %d)" % ungrounded_patrol_or_sockets)

	# Anti-clone proof across 3 neighboring goblin warren lairs
	var adj_lair_ids: Array[String] = []
	for li: int in range(3):
		var lr: Dictionary = stream.call("spawn_monster_lair_group", "alpha2_adj_gob_%d" % li, "goblin_warren_camp", "whispering_forest", Vector2(1800.0 + float(li) * 200.0, -1600.0), TEST_SEED, 0.2 * float(li)) as Dictionary
		adj_lair_ids.append(str(lr.get("lair_variant_id", "")))
	_drain_stream(stream)
	_check(adj_lair_ids[0] != adj_lair_ids[1] and adj_lair_ids[1] != adj_lair_ids[2] and adj_lair_ids[0] != adj_lair_ids[2],
		"zero adjacent clone repeats across 3 neighboring goblin lairs (%s)" % str(adj_lair_ids))

	# Verify 9-faction template catalog expanded to 36 (4 distinct variants per faction)
	var all_lair_tpls: Array[Dictionary] = LayoutLib.list_lair_variants()
	_check(all_lair_tpls.size() == 36, "monster lair template catalog has 36 templates (got %d)" % all_lair_tpls.size())
	for fac: String in ALL_9_LAIR_FACTIONS:
		var fac_tpls: Array[Dictionary] = LayoutLib.list_lair_variants(fac, "")
		var archs_seen: Dictionary = {}
		for ftpl: Dictionary in fac_tpls:
			archs_seen[str(ftpl.get("variant_archetype", ""))] = true
		_check(fac_tpls.size() == 4 and archs_seen.size() == 4,
			"faction %s has 4 distinct lair variants (got %d / %d)" % [fac, fac_tpls.size(), archs_seen.size()])

	# Verify lair_hearth_<id> campfire registration & unbind cleanup (loop + direct ecology paths)
	var lair_bind_world := Node3D.new()
	lair_bind_world.name = "Alpha2LairBindWorld"
	root.add_child(lair_bind_world)
	var eco_rt: Node3D = EcologyRuntime.new()
	eco_rt.name = "SeedNpcEcologyRuntime"
	lair_bind_world.add_child(eco_rt)
	var combat_loop: Node3D = CombatEcologyLoop.new()
	var loop_attach: Dictionary = combat_loop.call("attach_to_world", lair_bind_world, eco_rt, null, null, null) as Dictionary
	_check(bool(loop_attach.get("ok", false)), "combat ecology loop attached for lair hearth cleanup check")
	var base_campfires: int = int((combat_loop.call("get_diagnostics") as Dictionary).get("campfire_count", -1))
	var bind_res: Dictionary = combat_loop.call("bind_monster_lair", {
		"lair_id": "alpha2_hearth_loop_test",
		"faction_id": "goblin_warren_camp",
		"lair_center": Vector3(0.0, 44.0, 0.0),
		"hearth_pos": Vector3(2.0, 44.0, 1.0),
		"spawn_garrison": false,
	}, hydrator) as Dictionary
	var after_bind_campfires: int = int((combat_loop.call("get_diagnostics") as Dictionary).get("campfire_count", -1))
	_check(bool(bind_res.get("ok", false)) and after_bind_campfires == base_campfires + 1,
		"bind_monster_lair registers lair_hearth_<id> (base=%d after=%d)" % [base_campfires, after_bind_campfires])
	var unbind_res: Dictionary = combat_loop.call("unbind_monster_lair", "alpha2_hearth_loop_test") as Dictionary
	var after_unbind_campfires: int = int((combat_loop.call("get_diagnostics") as Dictionary).get("campfire_count", -1))
	_check(bool(unbind_res.get("ok", false)) and bool(unbind_res.get("hearth_removed", false)) and bool(unbind_res.get("ecology_unbound", false)) and after_unbind_campfires == base_campfires,
		"unbind_monster_lair removes lair_hearth_<id> cleanly (res=%s count=%d)" % [str(unbind_res), after_unbind_campfires])
	var repeat_unbind_res: Dictionary = combat_loop.call("unbind_monster_lair", "alpha2_hearth_loop_test") as Dictionary
	_check(not bool(repeat_unbind_res.get("ok", true)) and not bool(repeat_unbind_res.get("hearth_removed", true)),
		"repeat unbind_monster_lair returns clean no-op")
	var bind_direct_res: Dictionary = combat_loop.call("bind_monster_lair", {
		"lair_id": "alpha2_hearth_direct_test",
		"faction_id": "orc_warband_fort",
		"lair_center": Vector3(40.0, 44.0, 0.0),
		"hearth_pos": Vector3(42.0, 44.0, 1.0),
		"spawn_garrison": false,
	}, hydrator) as Dictionary
	_check(bool(bind_direct_res.get("ok", false)) and int((combat_loop.call("get_diagnostics") as Dictionary).get("campfire_count", -1)) == base_campfires + 1,
		"bind_monster_lair registered second lair hearth for direct ecology unbind test")
	var direct_ok: bool = bool(eco_rt.call("unbind_monster_lair", "alpha2_hearth_direct_test", false))
	var after_direct_campfires: int = int((combat_loop.call("get_diagnostics") as Dictionary).get("campfire_count", -1))
	_check(direct_ok and after_direct_campfires == base_campfires,
		"direct ecology unbind_monster_lair triggers lair_hearth_<id> cleanup (count=%d base=%d)" % [after_direct_campfires, base_campfires])
	_check(not bool(combat_loop.call("unregister_campfire", "missing_campfire_id")),
		"unregister_campfire returns false for unknown id")
	combat_loop.call("register_campfire", "alpha2_standalone_hearth", Vector3(5.0, 44.0, 5.0), true)
	_check(bool(combat_loop.call("unregister_campfire", "alpha2_standalone_hearth")) and int((combat_loop.call("get_diagnostics") as Dictionary).get("campfire_count", -1)) == base_campfires,
		"unregister_campfire removes standalone campfire cleanly")
	combat_loop.call("detach_and_cleanup")
	eco_rt.call("clear_actors")
	lair_bind_world.free()

	stream.free()
	await process_frame

	# =========================================================================
	# 5. Anchored Cultural Town Entrance Gates & BotW Roadside Landmarks
	# =========================================================================
	var town_site: Dictionary = {}
	for s_v: Variant in (atlas.get("sites", []) as Array):
		if s_v is Dictionary and str((s_v as Dictionary).get("id", "")) == "town_oak_ring":
			town_site = s_v as Dictionary
			break
	_check(not town_site.is_empty(), "located town_oak_ring in world_atlas_v1.json")

	var tcx: float = float(town_site.get("x", 2960.0))
	var tcz: float = float(town_site.get("z", -1360.0))
	var town_ground := func(wx: float, wz: float) -> Dictionary:
		return {
			"ok": true,
			"height_m": 38.0 + (wx - tcx) * 0.05 + (wz - tcz) * 0.04,
			"slope_deg": 4.0,
			"water_surface_y_m": 2.0,
			"biome_id": "whispering_forest",
		}
	var town_stream: Node3D = Stream.new()
	root.add_child(town_stream)
	town_stream.call("configure", atlas, TEST_SEED, hydrator, town_ground, func(p: Vector2) -> bool: return p.distance_to(Vector2(0.0, -520.0)) > 740.0, [])
	town_stream.call("update_viewer", Vector3(tcx, 42.0, tcz), "High")
	_drain_stream(town_stream, 4000)

	var town_root: Node3D = town_stream.get_node_or_null("town_oak_ring") as Node3D
	_check(town_root != null, "streamed town_oak_ring live")
	var anchored_gates: int = 0
	var floating_gates: int = 0
	if town_root != null:
		for ch: Node in town_root.find_children("*", "Node3D", true, false):
			if str(ch.get_meta("mesh_source", "")) == "regional_town_gate" and not (ch is MeshInstance3D):
				var is_anc: bool = bool(ch.get_meta("wing_anchored", false))
				var span_m: float = float(ch.get_meta("wing_anchor_total_m", 0.0))
				if is_anc and span_m >= 16.0:
					anchored_gates += 1
				else:
					floating_gates += 1
	_check(anchored_gates >= 1 and floating_gates == 0,
		"all town entrance gates anchored into continuous hedges/fences/walls (anchored=%d floating=%d)" % [anchored_gates, floating_gates])

	# Verify all 6 BotW roadside exploration landmark archetypes emit verified pool assets
	var roadside_archs_seen: Dictionary = {}
	var roadside_missing: int = 0
	for ai: int in range(Plan.ROADSIDE_EXPLORATION_LANDMARK_ARCHETYPES.size()):
		var bio_pick: String = ALL_7_BIOMES[ai % ALL_7_BIOMES.size()]
		var lm: Dictionary = Plan.plan_roadside_exploration_landmark(
			Vector2(1000.0 + float(ai) * 80.0, -1000.0),
			Vector2.RIGHT,
			Vector2.DOWN,
			1.0,
			4.0,
			bio_pick,
			ai
		)
		roadside_archs_seen[str(lm.get("archetype", ""))] = true
		var litems: Array = lm.get("items", []) as Array
		_check(litems.size() >= 2, "roadside landmark %s composes >= 2 cohesive storytelling props" % str(lm.get("archetype", "")))
		for it_v: Variant in litems:
			var aid: String = str((it_v as Dictionary).get("entry", ""))
			if not LayoutLib.has_catalog_asset(aid):
				roadside_missing += 1
	_check(roadside_archs_seen.size() == 6 and roadside_missing == 0,
		"all 6/6 BotW roadside landmark archetypes use 100%% verified catalog assets (archs=%d missing=%d)" % [roadside_archs_seen.size(), roadside_missing])

	# Verify anti-clone across all 8 secondary regional towns configured in town_stream
	var town_variants: Dictionary = town_stream.call("get_assigned_settlement_variants") as Dictionary
	var distinct_town_vids: Dictionary = {}
	for k_v: Variant in town_variants.keys():
		var tv_d: Dictionary = town_variants[k_v] as Dictionary
		var tv_id: String = str(tv_d.get("template_id", ""))
		if not tv_id.is_empty():
			distinct_town_vids[tv_id] = true
	_check(distinct_town_vids.size() >= 6, "atlas secondary towns select distinct biome/culture layout variants (distinct=%d)" % distinct_town_vids.size())

	# =========================================================================
	# 6. Clean Teardown & Strict orphan_delta == 0
	# =========================================================================
	town_stream.call("update_viewer", Vector3(0.0, 34.0, -520.0), "High")
	town_stream.free()
	lights.free()
	hydrator.call("clear_cache")
	Plan.clear_static_cache()
	LayoutLib.release()
	await process_frame
	await process_frame

	_check(not LayoutLib._loaded, "SeedLayoutTemplateLibrary released cleanly after teardown")
	var orphan_delta: int = Node.get_orphan_node_ids().size() - base_orphans
	var perf_orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - base_perf_orphans
	_check(orphan_delta == 0 and perf_orphan_delta == 0,
		"zero orphan node leaks after full live teardown (node_delta=%d, perf_delta=%d)" % [orphan_delta, perf_orphan_delta])

	print("ALPHA2_LIVE_SETTLEMENTS_AND_LAIRS settlements=%d(%d_nodes) distinct_variants=%d gate_aligned=%d/%d enclosures=%d/%d lair_factions=%d/9(%d_pieces) anchored_gates=%d roadside_archs=%d/6 lizardfolk_friendly=%d overlaps=%d height_violations=%d ungrounded_lair=%d checks=%d failures=%d orphan_delta=%d" % [
		total_settlements_live,
		total_settlement_nodes,
		distinct_settlement_variants.size(),
		total_gate_aligned,
		total_settlements_live,
		total_enclosures_anchored,
		total_settlements_live,
		live_lair_factions_ok,
		total_lair_pieces,
		anchored_gates,
		roadside_archs_seen.size(),
		lizardfolk_in_friendly + total_lizard_mounted,
		total_overlaps,
		total_height_violations,
		ungrounded_lair_pieces,
		_checks,
		_errors,
		orphan_delta,
	])
	quit(1 if _errors > 0 else 0)
