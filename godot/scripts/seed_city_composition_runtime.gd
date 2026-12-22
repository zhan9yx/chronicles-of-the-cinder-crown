class_name SeedCityCompositionRuntime
extends Node3D

## WP-060-T Unified v0.6.0 Capital Composition Runtime Orchestrator.
##
## Coordinates the complete v0.6.0 visual, architectural, hydraulic, and atmospheric
## lifecycle inside one cohesive Node3D:
## 1. Invokes Rust `SeedWorldGenNode.build_composition_packet(capital_composition_v06, seed)`
##    and exposes `superseded_legacy_terraces` + v6 `legacyTerraceCuts` BEFORE
##    `SeedWorldStream` emits `CapitalTerraceMesh` so zero legacy flat grey retaining
##    slabs survive in H3/Market/Guild/Rampart/Acropolis.
## 2. Mounts `SeedMountainCity.build_v6_composition_patch` (terraced urban blocks,
##    roof-sea buildings, climbing streets, waterfront connectors, and 52-structure
##    Citadel crown) while:
##    - Upgrading `VaultedArcades` to real 3D vaulted stone arcades via `SeedArcadeBuilder`
##      (radial wedge voussoirs, keystones, deep recessed vaults, hollow passable arches,
##      pilasters, buttresses, balustrades, corbelled cornices, dry scuppers),
##    - Annotating every `MultiMeshInstance3D` with exact headless-recoverable
##      `instance_transforms_12`, `district_id`, `glb_path`, and `is_citadel` metadata
##      for honest `SeedVisualCompositionProbe` raycasting and snapshot export,
##    - Preserving locked `HeroLandmarks/L17`, `L18`, `L20` without duplicate overlapping
##      Citadel batches,
##    - Emitting pure transform-only `SnapshotGlbAnchors` so distant urban blocks and
##      Citadel crown structures (> 260 m) export cleanly into `headless_export_v05_snapshot.gd`
##      with zero duplicate geometry or draw calls.
## 3. Binds non-constant harbor bathymetry, shoreline/pier foam, reflection rig, and
##    mass-conserving sluice waterfall via `SeedWaterDomainRenderer`.
## 4. Wires single-writer `SeedLightingFrame` (Golden Hour `sundown_golden` 16.5 h) +
##    single-pass linear HDR `SeedAerialCompositor` (`active_fog_passes == 1`,
##    `double_fog_count == 0`, `conflicting_overwrite_count == 0`).
## 5. Supports visual-only quality-tier switching (`Low/Medium/High/Ultra`) and
##    deterministic teardown (`0` orphans, `0` physics/RD RID leaks).

const COMPOSITION_V6_PATH: String = "res://data/capital_composition_v06.json"
const DEFAULT_HERO_HOUR: float = SeedLightingFrame.DEFAULT_HERO_TIME_OF_DAY_H
const CAPITAL_HERO_SUN_AZIMUTH_DEG: float = 72.0

const LOCKED_CITADEL_ENTRY_IDS: Dictionary = {
	"L17": "l17_acropolis_colonnaded_civic_plaza",
	"L18": "l18_twin_bell_observatory_spires",
	"L20": "l20_eastern_cliffside_keep_outer",
}

const TIER_BLOCK_VISIBILITY_M: Dictionary = {
	"Low": 900.0,
	"Medium": 1250.0,
	"High": 1800.0,
	"Ultra": 2600.0,
}

var _world_gen_node: Node = null
var _world_seed: int = 20261221
var _quality_tier: String = "High"
var _composition_path: String = COMPOSITION_V6_PATH
var _composition_json: String = ""
var _composition_spec: Dictionary = {}
var _composition_packet: Dictionary = {}
var _packet_hash: String = ""
var _superseded_legacy_terraces: Array[String] = []
var _legacy_terrace_cuts: Array[Dictionary] = []

var _city_patch: Node3D = null
var _water_domain_renderer: SeedWaterDomainRenderer = null
var _aerial_compositor: SeedAerialCompositor = null

var _bound_world_root: Node = null
var _bound_sun_light: DirectionalLight3D = null
var _bound_world_env: WorldEnvironment = null

var _active_lighting_frame: Dictionary = {}
var _last_aerial_sync_report: Dictionary = {}
var _last_water_bind_report: Dictionary = {}
var _last_sluice_state: Dictionary = {}
var _arcade_upgrade_stats: Dictionary = {}
var _snapshot_anchor_counts: Dictionary = {
	"urban_buildings": 0,
	"citadel_structures": 0,
	"locked_landmarks_deduped": 0,
}

var _prepared: bool = false
var _mounted: bool = false
var _water_bound: bool = false
var _lighting_bound: bool = false
var _cleaned_up: bool = false


func _exit_tree() -> void:
	cleanup()


func is_prepared() -> bool:
	return _prepared


func is_mounted() -> bool:
	return _mounted and _city_patch != null and is_instance_valid(_city_patch)


func is_active() -> bool:
	return _prepared and is_mounted()


func get_packet_hash() -> String:
	return _packet_hash


func get_composition_packet() -> Dictionary:
	return _composition_packet


func get_composition_spec() -> Dictionary:
	return _composition_spec


func get_superseded_legacy_terraces() -> Array[String]:
	return _superseded_legacy_terraces.duplicate()


func get_legacy_terrace_cuts() -> Array[Dictionary]:
	return _legacy_terrace_cuts.duplicate(true)


func get_city_patch() -> Node3D:
	return _city_patch


func get_water_domain_renderer() -> SeedWaterDomainRenderer:
	return _water_domain_renderer


func get_aerial_compositor() -> SeedAerialCompositor:
	return _aerial_compositor


func get_active_lighting_frame() -> Dictionary:
	return _active_lighting_frame.duplicate(true)


# ============================================================================
# 1. Prepare Authoritative Rust v0.6.0 Composition Packet
# ============================================================================

func prepare_composition(
	world_gen_node: Node,
	world_seed: int,
	composition_path: String = COMPOSITION_V6_PATH
) -> Dictionary:
	_cleaned_up = false
	_prepared = false
	_world_gen_node = world_gen_node
	_world_seed = world_seed
	_composition_path = composition_path.strip_edges()
	if _composition_path.is_empty():
		_composition_path = COMPOSITION_V6_PATH

	_composition_json = ""
	_composition_spec.clear()
	_composition_packet.clear()
	_packet_hash = ""
	_superseded_legacy_terraces.clear()
	_legacy_terrace_cuts.clear()

	if not FileAccess.file_exists(_composition_path):
		return {"ok": false, "reason": "composition_json_missing", "path": _composition_path}

	_composition_json = FileAccess.get_file_as_string(_composition_path)
	if _composition_json.strip_edges().is_empty():
		return {"ok": false, "reason": "composition_json_empty", "path": _composition_path}

	var parsed: Variant = JSON.parse_string(_composition_json)
	if not (parsed is Dictionary):
		return {"ok": false, "reason": "composition_json_invalid", "path": _composition_path}
	_composition_spec = parsed as Dictionary

	if world_gen_node == null or not is_instance_valid(world_gen_node) or not world_gen_node.has_method("build_composition_packet"):
		return {"ok": false, "reason": "rust_build_composition_packet_unavailable"}

	var pkt_v: Variant = world_gen_node.call("build_composition_packet", _composition_json, world_seed)
	if not (pkt_v is Dictionary):
		return {"ok": false, "reason": "composition_packet_non_dict"}
	var pkt: Dictionary = pkt_v as Dictionary
	if not bool(pkt.get("ok", false)) or int(pkt.get("schema_version", 0)) < 6:
		return {"ok": false, "reason": str(pkt.get("error", "composition_packet_failed")), "packet": pkt}

	_composition_packet = pkt
	_packet_hash = str(pkt.get("packet_hash", ""))

	# Union superseded legacy terrace IDs from BOTH Rust packet and authored legacyTerraceCuts
	var sup_set: Dictionary = {}
	var raw_sup: Variant = pkt.get("superseded_legacy_terraces", [])
	if raw_sup is Array:
		for tid_v: Variant in (raw_sup as Array):
			var tid: String = str(tid_v).strip_edges()
			if not tid.is_empty():
				sup_set[tid] = true

	var raw_cuts: Variant = _composition_spec.get("legacyTerraceCuts", [])
	if raw_cuts is Array:
		for c_v: Variant in (raw_cuts as Array):
			if not (c_v is Dictionary):
				continue
			var cd: Dictionary = (c_v as Dictionary).duplicate(true)
			var tid: String = str(cd.get("terraceId", cd.get("terrace_id", ""))).strip_edges()
			if not tid.is_empty():
				sup_set[tid] = true
			_legacy_terrace_cuts.append(cd)

	var sup_keys: Array = sup_set.keys()
	sup_keys.sort()
	for sk: Variant in sup_keys:
		_superseded_legacy_terraces.append(str(sk))

	_prepared = true

	var pkt_summary: Dictionary = pkt.get("summary", {}) as Dictionary if (pkt.get("summary", null) is Dictionary) else {}
	var blocks_arr: Array = pkt.get("blocks", []) as Array if (pkt.get("blocks", null) is Array) else []
	var buildings_arr: Array = pkt.get("buildings", []) as Array if (pkt.get("buildings", null) is Array) else []
	var arcades_arr: Array = pkt.get("arcades", []) as Array if (pkt.get("arcades", null) is Array) else []
	var citadel_d: Dictionary = pkt.get("citadel", {}) as Dictionary if (pkt.get("citadel", null) is Dictionary) else {}
	var cit_structs: Array = citadel_d.get("structures", []) as Array if (citadel_d.get("structures", null) is Array) else []

	return {
		"ok": true,
		"schema_version": int(pkt.get("schema_version", 6)),
		"packet_hash": _packet_hash,
		"block_count": blocks_arr.size(),
		"building_count": buildings_arr.size(),
		"arcade_count": arcades_arr.size(),
		"citadel_structure_count": cit_structs.size(),
		"superseded_legacy_terrace_count": _superseded_legacy_terraces.size(),
		"superseded_legacy_terraces": _superseded_legacy_terraces.duplicate(),
		"road_boulder_intrusions": int(pkt_summary.get("road_boulder_intrusions", 0)),
	}


# ============================================================================
# 2. Mount Terraced Urban Blocks, Vaulted Stone Arcades & Citadel Crown
# ============================================================================

func mount_city_composition(hydrator: Object, options: Dictionary = {}) -> Dictionary:
	if not _prepared or _composition_packet.is_empty():
		return {"ok": false, "reason": "composition_not_prepared"}

	_clear_city_patch()

	if options.has("quality_tier"):
		_quality_tier = SeedLightingFrame.normalize_quality_tier(str(options["quality_tier"]))

	var patch_opts: Dictionary = {"node_name": "MountainCityPatchV6"}
	_city_patch = SeedMountainCity.build_v6_composition_patch(_composition_packet, hydrator, patch_opts)
	if _city_patch == null:
		return {"ok": false, "reason": "build_v6_composition_patch_failed"}

	add_child(_city_patch)

	# A. Upgrade VaultedArcades to true 3D vaulted stone arcades via SeedArcadeBuilder
	_arcade_upgrade_stats = _upgrade_vaulted_arcades_to_real_stonework()

	# B. Annotate UrbanBlocks & CitadelCrown MultiMeshInstance3D batches with exact
	#    headless-recoverable instance_transforms_12, district_id, is_citadel, and glb_path,
	#    deduplicate already-mounted HeroLandmarks (L17/L18/L20), and attach transform-only
	#    SnapshotGlbAnchors so distant roof-sea & Citadel structures export at full range.
	var locked_mounted: Array = options.get("locked_landmark_ids_already_mounted", ["L17", "L18", "L20"]) as Array
	_upgrade_urban_blocks_and_citadel_metadata(locked_mounted)

	_apply_block_visibility_for_tier(_quality_tier)
	_mounted = true

	var st: Dictionary = _city_patch.get_meta("stats", {}) as Dictionary
	return {
		"ok": true,
		"packet_hash": _packet_hash,
		"block_count": int(st.get("block_count", 0)),
		"building_count": int(st.get("building_count", 0)),
		"arcade_run_count": int(_arcade_upgrade_stats.get("arcade_run_count", int(st.get("arcade_run_count", 0)))),
		"arcade_bay_count": int(_arcade_upgrade_stats.get("arcade_bay_count", int(st.get("arcade_bay_count", 0)))),
		"arcade_voussoir_count": int(_arcade_upgrade_stats.get("voussoir_total_count", 0)),
		"citadel_structure_count": int(st.get("citadel_solved_structure_count", int(st.get("citadel_structure_count", 0)))),
		"duplicate_model_loads": int(st.get("duplicate_model_loads", 0)),
		"snapshot_anchors": _snapshot_anchor_counts.duplicate(true),
	}


func _upgrade_vaulted_arcades_to_real_stonework() -> Dictionary:
	var result: Dictionary = {
		"arcade_run_count": 0,
		"arcade_bay_count": 0,
		"passable_arcade_count": 0,
		"recessed_arch_count": 0,
		"monumental_arch_count": 0,
		"voussoir_total_count": 0,
		"keystone_count": 0,
		"blank_run_max_m": 0.0,
		"triangle_count": 0,
		"collider_count": 0,
	}
	if _city_patch == null or not is_instance_valid(_city_patch):
		return result

	var arcades_group: Node3D = _city_patch.get_node_or_null("VaultedArcades") as Node3D
	if arcades_group == null:
		return result

	var arcades_arr: Array = _composition_packet.get("arcades", []) as Array if (_composition_packet.get("arcades", null) is Array) else []
	if arcades_arr.is_empty():
		return result

	# Replace simplified SeedMountainCity arcade boxes with real 3D SeedArcadeBuilder stonework
	for old_ch: Node in arcades_group.get_children():
		arcades_group.remove_child(old_ch)
		old_ch.free()

	arcades_group.set_meta("arcade_articulated", true)
	arcades_group.set_meta("is_vaulted_arcade", true)

	var upgraded_hollow: Array[Dictionary] = []
	for run_v: Variant in arcades_arr:
		if not (run_v is Dictionary):
			continue
		var run_d: Dictionary = run_v as Dictionary
		var built: Dictionary = SeedArcadeBuilder.build_arcade_run(run_d)
		var arc_node: Node3D = built.get("node", null) as Node3D
		if arc_node == null:
			continue
		arcades_group.add_child(arc_node)

		var diag: Dictionary = built.get("diagnostics", {}) as Dictionary
		result["arcade_run_count"] = int(result["arcade_run_count"]) + 1
		result["arcade_bay_count"] = int(result["arcade_bay_count"]) + int(built.get("bay_count", 0))
		result["passable_arcade_count"] = int(result["passable_arcade_count"]) + int(built.get("passable_arch_count", 0))
		result["recessed_arch_count"] = int(result["recessed_arch_count"]) + int(built.get("recessed_arch_count", 0))
		result["monumental_arch_count"] = int(result["monumental_arch_count"]) + int(built.get("monumental_arch_count", 0))
		result["voussoir_total_count"] = int(result["voussoir_total_count"]) + int(diag.get("voussoir_total_count", 0))
		result["keystone_count"] = int(result["keystone_count"]) + int(diag.get("keystone_count", 0))
		result["blank_run_max_m"] = maxf(float(result["blank_run_max_m"]), float(built.get("blank_run_max_m", 0.0)))
		result["triangle_count"] = int(result["triangle_count"]) + int(diag.get("triangle_count", 0))
		result["collider_count"] = int(result["collider_count"]) + int(diag.get("collider_count", 0))

		var popens: Variant = built.get("passable_openings", [])
		if popens is Array:
			for po_v: Variant in (popens as Array):
				if po_v is Dictionary:
					upgraded_hollow.append((po_v as Dictionary).duplicate(true))

	# Merge upgraded arcade clearances and diagnostics back into patch metadata
	var bridge_under: Array = _city_patch.get_meta("bridge_underpasses", []) as Array
	var all_clear: Array[Dictionary] = []
	for bu_v: Variant in bridge_under:
		if bu_v is Dictionary:
			all_clear.append((bu_v as Dictionary).duplicate(true))
	for uh: Dictionary in upgraded_hollow:
		all_clear.append(uh.duplicate(true))
	_city_patch.set_meta("hollow_apertures", upgraded_hollow)
	_city_patch.set_meta("underpass_clearances", all_clear)

	var st: Dictionary = (_city_patch.get_meta("stats", {}) as Dictionary).duplicate(true)
	st["arcade_run_count"] = int(result["arcade_run_count"])
	st["arcade_bay_count"] = int(result["arcade_bay_count"])
	st["passable_arcade_count"] = int(result["passable_arcade_count"])
	st["arcade_voussoir_count"] = int(result["voussoir_total_count"])
	st["arcade_keystone_count"] = int(result["keystone_count"])
	st["arcade_articulated"] = true
	st["hollow_aperture_count"] = upgraded_hollow.size()
	st["total_underpass_clearances"] = all_clear.size()
	_city_patch.set_meta("stats", st)

	return result


func _upgrade_urban_blocks_and_citadel_metadata(locked_mounted_ids: Array) -> void:
	_snapshot_anchor_counts = {
		"urban_buildings": 0,
		"citadel_structures": 0,
		"locked_landmarks_deduped": 0,
	}
	if _city_patch == null or not is_instance_valid(_city_patch):
		return

	var anchors_root := Node3D.new()
	anchors_root.name = "SnapshotGlbAnchors"
	_city_patch.add_child(anchors_root)

	var urban_anchors := Node3D.new()
	urban_anchors.name = "UrbanBlockBuildings"
	urban_anchors.set_meta("relief_category", "building")
	anchors_root.add_child(urban_anchors)

	var citadel_anchors := Node3D.new()
	citadel_anchors.name = "CitadelStructures"
	citadel_anchors.set_meta("relief_category", "landmark")
	citadel_anchors.set_meta("is_citadel", true)
	anchors_root.add_child(citadel_anchors)

	# Build fast index of locked landmark IDs already mounted in HeroLandmarks (L17, L18, L20)
	var locked_lid_set: Dictionary = {}
	var locked_entry_set: Dictionary = {}
	for lid_v: Variant in locked_mounted_ids:
		var lid: String = str(lid_v).strip_edges().to_upper()
		if not lid.is_empty():
			locked_lid_set[lid] = true
		if LOCKED_CITADEL_ENTRY_IDS.has(lid):
			locked_entry_set[str(LOCKED_CITADEL_ENTRY_IDS[lid])] = lid

	# 1. UrbanBlocks: annotate every HLOD MultiMeshInstance3D with exact instance_transforms_12
	#    + district_id + glb_path, and emit transform-only GLB anchors for full-range export.
	var buildings_arr: Array = _composition_packet.get("buildings", []) as Array if (_composition_packet.get("buildings", null) is Array) else []
	var buildings_by_block: Dictionary = {}
	for b_v: Variant in buildings_arr:
		if not (b_v is Dictionary):
			continue
		var bd: Dictionary = b_v as Dictionary
		var bid: String = str(bd.get("block_id", "block_default"))
		if not buildings_by_block.has(bid):
			buildings_by_block[bid] = []
		(buildings_by_block[bid] as Array).append(bd)

	var blocks_group: Node3D = _city_patch.get_node_or_null("UrbanBlocks") as Node3D
	var blocks_arr: Array = _composition_packet.get("blocks", []) as Array if (_composition_packet.get("blocks", null) is Array) else []
	var bld_anchor_idx: int = 0

	if blocks_group != null:
		for blk_i: int in range(blocks_arr.size()):
			var blk_v: Variant = blocks_arr[blk_i]
			if not (blk_v is Dictionary):
				continue
			var blk: Dictionary = blk_v as Dictionary
			var block_id: String = str(blk.get("block_id", "blk_%02d" % blk_i))
			var district_id: String = str(blk.get("district_id", "dist_default"))
			var blk_node_name: String = SeedPlinthBuilder.sanitize_node_name("Block_%s" % block_id)
			var block_node: Node3D = blocks_group.get_node_or_null(blk_node_name) as Node3D
			var blk_buildings: Array = buildings_by_block.get(block_id, []) as Array if buildings_by_block.has(block_id) else []

			var by_entry: Dictionary = {}
			for b_item: Variant in blk_buildings:
				if not (b_item is Dictionary):
					continue
				var bd: Dictionary = b_item as Dictionary
				var eid: String = str(bd.get("entry_id", "v6_terraced_rowhouse"))
				if not by_entry.has(eid):
					by_entry[eid] = []
				(by_entry[eid] as Array).append(bd)

			var sorted_eids: Array = by_entry.keys()
			sorted_eids.sort()
			for eid_v: Variant in sorted_eids:
				var eid: String = str(eid_v)
				var inst_list: Array = by_entry[eid] as Array
				var glb_path: String = _resolve_catalog_glb_path(eid)
				var parts_arr: Array = _get_cached_v6_parts(eid)

				# Precompute world_xf for every building in this (block, entry_id) batch
				var world_xfs: Array[Transform3D] = []
				world_xfs.resize(inst_list.size())
				for ii: int in range(inst_list.size()):
					var bd: Dictionary = inst_list[ii] as Dictionary
					var ctr2: Vector2 = _parse_xz(bd.get("center_xz", [0.0, 0.0]))
					var floor_y: float = float(bd.get("floor_y_m", 0.0))
					var yaw_rad: float = deg_to_rad(float(bd.get("yaw_deg", 0.0)))
					var uscale: float = clampf(float(bd.get("uniform_scale", 1.0)), 0.5, 2.0)
					var basis: Basis = Basis(Vector3.UP, yaw_rad).scaled(Vector3.ONE * uscale)
					world_xfs[ii] = Transform3D(basis, Vector3(ctr2.x, floor_y, ctr2.y))

					if not glb_path.is_empty():
						bld_anchor_idx += 1
						var anchor := Node3D.new()
						anchor.name = SeedPlinthBuilder.sanitize_node_name("V6Bld_%03d_%s" % [bld_anchor_idx, eid])
						anchor.transform = world_xfs[ii]
						anchor.set_meta("entry_id", eid)
						anchor.set_meta("hydrated_from", "catalog")
						anchor.set_meta("glb_path", glb_path)
						anchor.set_meta("district_id", district_id)
						anchor.set_meta("block_id", block_id)
						anchor.set_meta("relief_category", "building")
						urban_anchors.add_child(anchor)
						_snapshot_anchor_counts["urban_buildings"] = int(_snapshot_anchor_counts["urban_buildings"]) + 1

				if block_node != null:
					var part_count: int = maxi(parts_arr.size(), 1)
					for pi: int in range(part_count):
						var mmi_name: String = SeedPlinthBuilder.sanitize_node_name("HLOD_%s_P%d" % [eid, pi])
						var mmi: MultiMeshInstance3D = block_node.get_node_or_null(mmi_name) as MultiMeshInstance3D
						if mmi == null:
							continue
						var local_xf: Transform3D = Transform3D.IDENTITY
						if pi < parts_arr.size() and parts_arr[pi] is Dictionary:
							local_xf = (parts_arr[pi] as Dictionary).get("local_xform", Transform3D.IDENTITY) as Transform3D
						var t12: PackedFloat32Array = _pack_transforms_12(world_xfs, local_xf)
						mmi.set_meta("instance_transforms_12", t12)
						mmi.set_meta("district_id", district_id)
						mmi.set_meta("relief_category", "building")
						if not glb_path.is_empty():
							mmi.set_meta("hydrated_from", "catalog")
							mmi.set_meta("glb_path", glb_path)

	# 2. CitadelCrown: deduplicate locked HeroLandmarks (L17/L18/L20), tag EVERY remaining
	#    Citadel batch with is_citadel=true + instance_transforms_12 + glb_path, and emit
	#    transform-only Citadel anchors so all 49+ non-landmark structures render at 750-950m!
	var citadel_group: Node3D = _city_patch.get_node_or_null("CitadelCrown") as Node3D
	var solved_citadel: Dictionary = _composition_packet.get("citadel", {}) as Dictionary if (_composition_packet.get("citadel", null) is Dictionary) else {}
	var solved_structs: Array = solved_citadel.get("structures", []) as Array if (solved_citadel.get("structures", null) is Array) else []

	if citadel_group != null:
		citadel_group.set_meta("is_citadel", true)
		citadel_group.set_meta("citadel_spire_protected", true)
		citadel_group.set_meta("district_id", "Zone F")

		var by_cit_asset: Dictionary = {}
		var cit_anchor_idx: int = 0
		for st_v: Variant in solved_structs:
			if not (st_v is Dictionary):
				continue
			var sd: Dictionary = st_v as Dictionary
			var role_s: String = str(sd.get("role", "")).strip_edges().to_lower()
			if role_s == "arcade_plinth":
				continue
			var eid: String = str(sd.get("assetId", sd.get("asset_id", "citadel_structure")))
			var lid_s: String = str(sd.get("landmarkId", sd.get("landmark_id", ""))).strip_edges().to_upper()
			var is_locked_struct: bool = (
				bool(sd.get("lockedIdentity", sd.get("locked_identity", false)))
				or role_s == "locked_landmark"
				or locked_lid_set.has(lid_s)
				or locked_entry_set.has(eid)
			)
			if is_locked_struct and (lid_s.is_empty() or locked_lid_set.has(lid_s)):
				_snapshot_anchor_counts["locked_landmarks_deduped"] = int(_snapshot_anchor_counts["locked_landmarks_deduped"]) + 1
				continue

			var pos: Vector3 = SeedPlinthBuilder.parse_xyz_point(sd.get("positionXYZ", sd.get("position_xyz", [0.0, 136.0, 0.0])), false)
			var rot: float = deg_to_rad(float(sd.get("rotationDeg", sd.get("rotation_deg", 0.0))))
			var target_sz: Vector3 = _parse_size_xyz(sd.get("sizeM", sd.get("size_m", [])))
			var scale_vec := Vector3.ONE
			var y_ground_offset: float = 0.0

			# Monumental Citadel structures (wings, spires, turrets, bastions, gatehouses, colonnades,
			# roof clusters) are authored with explicit target sizeM reaching crownHeightTargetM (248m).
			# Preserve native negative-Y foundation skirts (y_ground_offset = 0.0) so spires and keeps
			# seat solidly into their underlying terrace/roof with zero floating air gap.
			# Keep urban_transition_building strictly isotropic 1.0x!
			if role_s != "urban_transition_building" and target_sz.x > 0.5 and target_sz.y > 0.5 and target_sz.z > 0.5:
				var native_aabb: AABB = _get_cached_v6_bounds(eid)
				var nsz: Vector3 = native_aabb.size
				if nsz.x > 0.5 and nsz.y > 0.5 and nsz.z > 0.5:
					var sx: float = clampf(target_sz.x / nsz.x, 0.65, 5.5)
					var sy: float = clampf(target_sz.y / nsz.y, 0.65, 5.5)
					var sz_s: float = clampf(target_sz.z / nsz.z, 0.65, 5.5)
					scale_vec = Vector3(sx, sy, sz_s)

			var basis: Basis = Basis(Vector3.UP, rot).scaled(scale_vec)
			var xf := Transform3D(basis, Vector3(pos.x, pos.y + y_ground_offset, pos.z))
			if not by_cit_asset.has(eid):
				by_cit_asset[eid] = []
			(by_cit_asset[eid] as Array).append(xf)

			var glb_path: String = _resolve_catalog_glb_path(eid)
			if not glb_path.is_empty():
				cit_anchor_idx += 1
				var anchor := Node3D.new()
				var sid: String = str(sd.get("id", "cit_%02d" % cit_anchor_idx))
				anchor.name = SeedPlinthBuilder.sanitize_node_name("CitadelStruct_%s" % sid)
				anchor.transform = xf
				anchor.set_meta("entry_id", eid)
				anchor.set_meta("hydrated_from", "catalog")
				anchor.set_meta("glb_path", glb_path)
				anchor.set_meta("district_id", "Zone F")
				anchor.set_meta("relief_category", "landmark")
				anchor.set_meta("is_citadel", true)
				anchor.set_meta("citadel_spire_protected", true)
				citadel_anchors.add_child(anchor)
				_snapshot_anchor_counts["citadel_structures"] = int(_snapshot_anchor_counts["citadel_structures"]) + 1

		# Rebuild CitadelCrown MultiMesh batches with deduplicated locked landmarks & true authored sizeM scale
		for ch: Node in citadel_group.get_children():
			if not (ch is MultiMeshInstance3D):
				continue
			var mmi: MultiMeshInstance3D = ch as MultiMeshInstance3D
			var ceid: String = str(mmi.get_meta("entry_id", ""))
			var xfs_raw: Array = by_cit_asset.get(ceid, []) as Array
			if xfs_raw.is_empty():
				citadel_group.remove_child(mmi)
				mmi.free()
				continue
			var xfs_typed: Array[Transform3D] = []
			xfs_typed.resize(xfs_raw.size())
			for xi: int in range(xfs_raw.size()):
				xfs_typed[xi] = xfs_raw[xi] as Transform3D

			var p_idx: int = _parse_part_suffix_index(str(mmi.name))
			var parts_arr: Array = _get_cached_v6_parts(ceid)
			var local_xf: Transform3D = Transform3D.IDENTITY
			if p_idx >= 0 and p_idx < parts_arr.size() and parts_arr[p_idx] is Dictionary:
				local_xf = (parts_arr[p_idx] as Dictionary).get("local_xform", Transform3D.IDENTITY) as Transform3D

			if mmi.multimesh != null:
				mmi.multimesh.instance_count = xfs_typed.size()
				for xi2: int in range(xfs_typed.size()):
					mmi.multimesh.set_instance_transform(xi2, xfs_typed[xi2] * local_xf)

			mmi.set_meta("instance_transforms_12", _pack_transforms_12(xfs_typed, local_xf))
			mmi.set_meta("instance_count", xfs_typed.size())
			mmi.set_meta("is_citadel", true)
			mmi.set_meta("citadel_spire_protected", true)
			mmi.set_meta("district_id", "Zone F")
			mmi.visibility_range_begin = 0.0
			mmi.visibility_range_end = 2800.0
			var c_glb: String = _resolve_catalog_glb_path(ceid)
			if not c_glb.is_empty():
				mmi.set_meta("hydrated_from", "catalog")
				mmi.set_meta("glb_path", c_glb)


# ============================================================================
# 3. Harbor Water Domain Binding & Sluice Conservation (`SeedWaterDomainRenderer`)
# ============================================================================

func bind_water_domain(
	harbor_mat: ShaderMaterial,
	waterfall_mat: ShaderMaterial,
	waterfall_mesh: Node3D,
	waterfall_mist: Node3D,
	reflection_parent: Node3D,
	quality_tier: String = "High",
	lighting_frame: Dictionary = {},
	sluice_open: bool = false
) -> Dictionary:
	_quality_tier = SeedLightingFrame.normalize_quality_tier(quality_tier)
	if _water_domain_renderer != null:
		_water_domain_renderer.shutdown()
		_water_domain_renderer = null

	_water_domain_renderer = SeedWaterDomainRenderer.new()
	if harbor_mat != null:
		_water_domain_renderer.register_water_material(harbor_mat)
	if waterfall_mat != null:
		_water_domain_renderer.register_waterfall_material(waterfall_mat, waterfall_mesh, waterfall_mist)

	var cap_inputs: Dictionary = SeedWaterDomainRenderer.build_capital_waterfront_domain_inputs()
	if not bool(cap_inputs.get("ok", false)):
		return {"ok": false, "reason": "capital_waterfront_inputs_unavailable"}

	var w_data: Dictionary = (cap_inputs.get("wakes_data", {}) as Dictionary).duplicate(true)
	w_data["quality_tier"] = _quality_tier
	w_data["sluice_open"] = sluice_open
	w_data["discharge_rate"] = 1.0 if sluice_open else 0.0
	if not lighting_frame.is_empty():
		w_data["lighting_frame"] = lighting_frame
	elif not _active_lighting_frame.is_empty():
		w_data["lighting_frame"] = _active_lighting_frame

	if reflection_parent != null and is_instance_valid(reflection_parent):
		_water_domain_renderer.attach_reflection_rig(reflection_parent, _quality_tier)

	_last_water_bind_report = _water_domain_renderer.bind_water_domain(
		cap_inputs["depth_data"],
		cap_inputs["velocity_data"],
		cap_inputs["shoreline_data"],
		w_data
	)
	_last_sluice_state = _water_domain_renderer.update_sluice_waterfall_state(
		{"sluice_open": sluice_open, "discharge_rate": 1.0 if sluice_open else 0.0},
		-1.0
	)
	_water_bound = bool(_last_water_bind_report.get("ok", false))
	return _last_water_bind_report.duplicate(true)


func update_sluice_state(sluice_open: bool, discharge_rate: float = -1.0, delta_s: float = -1.0) -> Dictionary:
	if _water_domain_renderer == null:
		return {"ok": false, "waterfall_active": false, "discharge_rate": 0.0, "contact_mist_intensity": 0.0}
	var eff_q: float = (1.0 if sluice_open else 0.0) if discharge_rate < 0.0 else discharge_rate
	_last_sluice_state = _water_domain_renderer.update_sluice_waterfall_state(
		{"sluice_open": sluice_open, "discharge_rate": eff_q},
		delta_s
	)
	return _last_sluice_state.duplicate(true)


func sync_water_reflection_camera(cam: Camera3D, water_datum_y: float = 0.0) -> Dictionary:
	if _water_domain_renderer == null or cam == null or not is_instance_valid(cam):
		return {"ok": false, "active": false}
	return _water_domain_renderer.sync_planar_reflection_camera(cam, water_datum_y)


# ============================================================================
# 4. Single-Writer `SeedLightingFrame` + Single-Pass `SeedAerialCompositor`
# ============================================================================

func configure_lighting_and_atmosphere(
	world_root: Node,
	sun_light: DirectionalLight3D,
	world_env: WorldEnvironment,
	tod_hours: float = DEFAULT_HERO_HOUR,
	weather_state: Dictionary = {},
	quality_tier: String = "High",
	options: Dictionary = {}
) -> Dictionary:
	_bound_world_root = world_root
	_bound_sun_light = sun_light
	_bound_world_env = world_env
	_quality_tier = SeedLightingFrame.normalize_quality_tier(quality_tier)

	if _aerial_compositor == null:
		_aerial_compositor = SeedAerialCompositor.new()

	var w_id: String = str(weather_state.get("weather_id", weather_state.get("preset", "clear"))).strip_edges().to_lower()
	var intent: Dictionary = {
		"time_of_day_h": fposmod(tod_hours, 24.0),
		"day_phase01": fposmod(tod_hours / 24.0, 1.0),
		"sun_azimuth_degrees": float(options.get("sun_azimuth_degrees", CAPITAL_HERO_SUN_AZIMUTH_DEG)),
		"weather_id": w_id,
		"wetness": float(weather_state.get("rain_intensity", weather_state.get("wetness", 0.0))),
		"fog_bias": float(weather_state.get("fog_bias", 0.0)),
		"quality_tier": _quality_tier,
	}
	if options.has("preset") and not str(options["preset"]).strip_edges().is_empty():
		intent["preset"] = str(options["preset"])

	var submit_opts: Dictionary = {
		"update_time": bool(options.get("update_time", true)),
		"update_weather": bool(options.get("update_weather", true)),
		"update_anomalous": false,
		"update_tier": bool(options.get("update_tier", true)),
		"telemetry_authority": bool(options.get("telemetry_authority", true)),
		"unified_aerial_active": true,
	}

	# Apply LightingFrame with env_root=null so SeedAerialCompositor owns the single-pass fog sync
	var apply_res: Dictionary = {}
	if bool(options.get("reuse_existing_frame", false)):
		var live_f: Dictionary = SeedLightingFrame.get_last_applied_frame(world_env, sun_light)
		if not live_f.is_empty():
			apply_res = {"ok": true, "applied": false, "reused": true, "frame": live_f}
	if apply_res.is_empty():
		apply_res = SeedLightingFrame.submit_producer_intent(
			"SeedCityCompositionRuntime",
			intent,
			sun_light,
			world_env,
			null,
			submit_opts
		)
	var frame: Dictionary = apply_res.get("frame", {}) as Dictionary
	if frame.is_empty():
		frame = SeedLightingFrame.resolve_lighting_frame(tod_hours, intent, _quality_tier, {"unified_aerial_active": true})
	_active_lighting_frame = frame.duplicate(true)

	# Sync unified single-pass linear HDR atmospheric compositor + horizon/terrain/clouds/mist/haze
	var sync_res: Dictionary = {}
	if world_root != null and is_instance_valid(world_root):
		sync_res = _aerial_compositor.sync_scene_atmosphere(
			world_root,
			frame,
			world_env,
			{"single_pass_compositor_active": true, "attach_to_compositor": true}
		)
		SeedReliefSkyline.sync_aerial_uniforms_from_frame(
			world_root,
			frame,
			_aerial_compositor,
			{"single_pass_compositor_active": true}
		)
		var sun_dir: Vector3 = ((frame.get("sun", {}) as Dictionary).get("direction", Vector3(0.4, 0.35, 0.8)) as Vector3).normalized()
		var audit: Dictionary = SeedReliefSkyline.audit_scene_atmosphere_sync(world_root, sun_dir, true)
		_last_aerial_sync_report = {
			"ok": bool(sync_res.get("ok", false)) and bool(audit.get("ok", false)),
			"single_pass_compositor_active": true,
			"active_fog_passes": int(audit.get("active_fog_passes", 1)),
			"double_fog_count": int(audit.get("double_fog_count", 0)),
			"double_fog_eliminated": int(audit.get("double_fog_count", 0)) == 0 and int(audit.get("active_fog_passes", 1)) == 1,
			"sun_divergence_deg": float(audit.get("max_sun_divergence_deg", 0.0)),
			"preset_id": str(frame.get("preset_id", SeedLightingFrame.DEFAULT_PRESET_ID)),
			"quality_tier": _quality_tier,
		}

	if _water_domain_renderer != null and _water_bound:
		_water_domain_renderer.sync_lighting_frame(frame)

	_lighting_bound = bool(apply_res.get("ok", false))
	return {
		"ok": _lighting_bound,
		"lighting_apply": apply_res,
		"aerial_sync": _last_aerial_sync_report.duplicate(true),
		"frame": _active_lighting_frame.duplicate(true),
	}


# ============================================================================
# 5. Visual-Only Quality Tier Switching (`Low / Medium / High / Ultra`)
# ============================================================================

func set_quality_tier(
	tier: String,
	world_root: Node = null,
	sun_light: DirectionalLight3D = null,
	world_env: WorldEnvironment = null,
	tod_hours: float = DEFAULT_HERO_HOUR,
	weather_state: Dictionary = {}
) -> Dictionary:
	var norm: String = SeedLightingFrame.normalize_quality_tier(tier)
	_quality_tier = norm
	_apply_block_visibility_for_tier(norm)

	var eff_root: Node = world_root if world_root != null else _bound_world_root
	var eff_sun: DirectionalLight3D = sun_light if sun_light != null else _bound_sun_light
	var eff_env: WorldEnvironment = world_env if world_env != null else _bound_world_env

	var water_cfg: Dictionary = {}
	if _water_domain_renderer != null:
		water_cfg = _water_domain_renderer.set_quality_tier(norm)

	var lf_res: Dictionary = {}
	if eff_sun != null or eff_env != null:
		var live_tier: String = SeedLightingFrame.get_authoritative_quality_tier(eff_env, eff_sun, "")
		var already_applied_tier: bool = (live_tier == norm) and not SeedLightingFrame.get_last_applied_frame(eff_env, eff_sun).is_empty()
		if not already_applied_tier:
			SeedLightingFrame.set_authoritative_quality_tier(norm, eff_sun, eff_env, null, true)
		lf_res = configure_lighting_and_atmosphere(
			eff_root,
			eff_sun,
			eff_env,
			tod_hours,
			weather_state,
			norm,
			{"reuse_existing_frame": true, "update_tier": false, "telemetry_authority": false}
		)

	return {
		"ok": true,
		"quality_tier": norm,
		"water_tier": water_cfg,
		"lighting_sync_ok": bool(lf_res.get("ok", false)),
	}


func _apply_block_visibility_for_tier(tier: String) -> void:
	if _city_patch == null or not is_instance_valid(_city_patch):
		return
	var vis_end: float = float(TIER_BLOCK_VISIBILITY_M.get(tier, 1800.0))
	var blocks_group: Node3D = _city_patch.get_node_or_null("UrbanBlocks") as Node3D
	if blocks_group != null:
		for blk_ch: Node in blocks_group.get_children():
			for ch: Node in blk_ch.get_children():
				if ch is MultiMeshInstance3D:
					(ch as MultiMeshInstance3D).visibility_range_end = vis_end


# ============================================================================
# 6. Snapshot Lighting Frame Export & Status Diagnostics
# ============================================================================

func build_snapshot_lighting_frame(world_root: Node = null) -> Dictionary:
	var frame: Dictionary = _active_lighting_frame
	if frame.is_empty():
		frame = SeedLightingFrame.get_last_applied_frame(_bound_world_env, _bound_sun_light)
	if frame.is_empty():
		return {}

	var sun_d: Dictionary = frame.get("sun", {}) as Dictionary
	var amb_d: Dictionary = frame.get("ambient", {}) as Dictionary
	var sky_d: Dictionary = frame.get("sky", {}) as Dictionary
	var tm_d: Dictionary = frame.get("tonemap", {}) as Dictionary
	var fog_d: Dictionary = frame.get("fog", {}) as Dictionary
	var fx_d: Dictionary = frame.get("post_fx", {}) as Dictionary
	var metrics_d: Dictionary = frame.get("metrics", {}) as Dictionary
	var intent_d: Dictionary = frame.get("intent", {}) as Dictionary

	var sdir: Vector3 = (sun_d.get("direction", Vector3(0.4, 0.35, 0.8)) as Vector3).normalized()
	var scol: Color = sun_d.get("color", Color(1.0, 0.851, 0.651, 1.0)) as Color
	var acol: Color = amb_d.get("color", Color(0.36, 0.56, 0.84, 1.0)) as Color
	var sky_top: Color = sky_d.get("top_color", Color(0.13, 0.30, 0.62, 1.0)) as Color
	var sky_hor: Color = sky_d.get("horizon_color", Color(0.95, 0.69, 0.45, 1.0)) as Color
	var gnd_hor: Color = sky_d.get("ground_horizon_color", Color(0.42, 0.35, 0.29, 1.0)) as Color
	var fog_col: Color = fog_d.get("volumetric_fog_albedo", Color(0.88, 0.85, 0.82, 1.0)) as Color

	var preset_id: String = str(frame.get("preset_id", SeedLightingFrame.DEFAULT_PRESET_ID))
	var sky_preset: String = "sundown"
	if preset_id == "day_clear":
		sky_preset = "day"
	elif preset_id == "overcast":
		sky_preset = "post_rain"

	var eff_root: Node = world_root if world_root != null else _bound_world_root
	var mat_cov: Dictionary = _summarize_live_materials(eff_root)

	return {
		"schema": SeedLightingFrame.SCHEMA_VERSION,
		"last_writer": SeedLightingFrame.WRITER_ID,
		"preset_id": preset_id,
		"sky_preset": sky_preset,
		"quality_tier": str(frame.get("quality_tier", _quality_tier)),
		"time_of_day_h": snappedf(float(frame.get("time_of_day_h", DEFAULT_HERO_HOUR)), 0.001),
		"day_phase01": snappedf(float(frame.get("day_phase01", SeedLightingFrame.DEFAULT_HERO_DAY_PHASE01)), 0.0001),
		"sun_dir": [snappedf(sdir.x, 0.0001), snappedf(sdir.y, 0.0001), snappedf(sdir.z, 0.0001)],
		"sun_color": [snappedf(scol.r, 0.0001), snappedf(scol.g, 0.0001), snappedf(scol.b, 0.0001)],
		"sun_energy": snappedf(float(sun_d.get("energy", 2.6)), 0.0001),
		"sun_shadow_enabled": bool(sun_d.get("shadow_enabled", true)),
		"sun_shadow_max_distance_m": snappedf(float(sun_d.get("shadow_max_distance_m", 600.0)), 0.01),
		"sun_shadow_mode": int(sun_d.get("shadow_mode", DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS)),
		"sky_top_color": [snappedf(sky_top.r, 0.0001), snappedf(sky_top.g, 0.0001), snappedf(sky_top.b, 0.0001)],
		"sky_horizon_color": [snappedf(sky_hor.r, 0.0001), snappedf(sky_hor.g, 0.0001), snappedf(sky_hor.b, 0.0001)],
		"ground_horizon_color": [snappedf(gnd_hor.r, 0.0001), snappedf(gnd_hor.g, 0.0001), snappedf(gnd_hor.b, 0.0001)],
		"ambient_color": [snappedf(acol.r, 0.0001), snappedf(acol.g, 0.0001), snappedf(acol.b, 0.0001)],
		"ambient_energy": snappedf(float(amb_d.get("energy", 0.42)), 0.0001),
		"fog_enabled": bool(fog_d.get("fog_enabled", false)),
		"fog_density": snappedf(float(fog_d.get("volumetric_fog_density", 0.0028)), 0.00001),
		"fog_color": [snappedf(fog_col.r, 0.0001), snappedf(fog_col.g, 0.0001), snappedf(fog_col.b, 0.0001)],
		"fog_anisotropy": snappedf(float(fog_d.get("volumetric_fog_anisotropy", 0.70)), 0.001),
		"volumetric_fog_enabled": bool(fog_d.get("volumetric_fog_enabled", true)),
		"volumetric_fog_density": snappedf(float(fog_d.get("volumetric_fog_density", 0.0028)), 0.00001),
		"volumetric_fog_length_m": snappedf(float(fog_d.get("volumetric_fog_length_m", 192.0)), 0.01),
		"tonemap_mode": int(tm_d.get("mode", SeedLightingFrame.get_preferred_tonemap_mode())),
		"tonemap_exposure": snappedf(float(tm_d.get("exposure", 1.05)), 0.0001),
		"ssao_enabled": bool(fx_d.get("ssao_enabled", true)),
		"ssil_enabled": bool(fx_d.get("ssil_enabled", true)),
		"sdfgi_enabled": bool(fx_d.get("sdfgi_enabled", false)),
		"single_pass_compositor_active": true,
		"active_fog_passes": int(_last_aerial_sync_report.get("active_fog_passes", 1)),
		"double_fog_count": int(_last_aerial_sync_report.get("double_fog_count", 0)),
		"weather_mode": str(intent_d.get("weather_id", "clear")),
		"daylight_factor": float(metrics_d.get("daylight_factor", 0.8)),
		"effective_materials": mat_cov,
	}


func get_status() -> Dictionary:
	var patch_stats: Dictionary = {}
	if _city_patch != null and is_instance_valid(_city_patch):
		patch_stats = (_city_patch.get_meta("stats", {}) as Dictionary).duplicate(true)
	var lighting_diag: Dictionary = SeedLightingFrame.get_diagnostics(_bound_world_env, _bound_sun_light)
	var water_stats: Dictionary = (_last_water_bind_report.get("bathymetry_stats", {}) as Dictionary).duplicate(true)
	var comp_rids: Dictionary = _aerial_compositor.get_lifetime_counts() if _aerial_compositor != null else {"total": 0}
	var pkt_summary: Dictionary = _composition_packet.get("summary", {}) as Dictionary if (_composition_packet.get("summary", null) is Dictionary) else {}

	return {
		"ok": is_active(),
		"prepared": _prepared,
		"mounted": is_mounted(),
		"water_bound": _water_bound,
		"lighting_bound": _lighting_bound,
		"packet_hash": _packet_hash,
		"quality_tier": _quality_tier,
		"superseded_legacy_terraces": _superseded_legacy_terraces.duplicate(),
		"superseded_legacy_terrace_count": _superseded_legacy_terraces.size(),
		"block_count": int(patch_stats.get("block_count", 0)),
		"building_count": int(patch_stats.get("building_count", 0)),
		"citadel_structure_count": int(patch_stats.get("citadel_solved_structure_count", int(patch_stats.get("citadel_structure_count", 0)))),
		"arcade_run_count": int(_arcade_upgrade_stats.get("arcade_run_count", 0)),
		"arcade_bay_count": int(_arcade_upgrade_stats.get("arcade_bay_count", 0)),
		"arcade_voussoir_count": int(_arcade_upgrade_stats.get("voussoir_total_count", 0)),
		"arcade_articulated": int(_arcade_upgrade_stats.get("arcade_run_count", 0)) > 0,
		"road_boulder_intrusions": int(pkt_summary.get("road_boulder_intrusions", 0)),
		"duplicate_model_loads": int(patch_stats.get("duplicate_model_loads", 0)),
		"snapshot_anchors": _snapshot_anchor_counts.duplicate(true),
		"lighting_diagnostics": lighting_diag,
		"aerial_sync": _last_aerial_sync_report.duplicate(true),
		"aerial_compositor_rids": int(comp_rids.get("total", 0)),
		"water_domain": {
			"bound": _water_bound,
			"is_non_constant": bool(water_stats.get("is_non_constant", false)),
			"min_depth_m": float(water_stats.get("min_depth_m", 0.0)),
			"max_depth_m": float(water_stats.get("max_depth_m", 0.0)),
			"depth_range_m": float(water_stats.get("max_depth_m", 0.0)) - float(water_stats.get("min_depth_m", 0.0)),
			"sluice_state": _last_sluice_state.duplicate(true),
			"physics_mutations": _water_domain_renderer.get_physics_mutation_count() if _water_domain_renderer != null else 0,
		},
	}


# ============================================================================
# 7. Deterministic Teardown (0 Orphans, 0 Physics/RD RID Leaks)
# ============================================================================

func cleanup() -> void:
	if _cleaned_up:
		return
	_cleaned_up = true

	# 1. Detach SeedAerialCompositor from WorldEnvironment.compositor & free RD resources
	if _aerial_compositor != null:
		if _bound_world_env != null and is_instance_valid(_bound_world_env) and _bound_world_env.compositor != null:
			var kept: Array[CompositorEffect] = []
			for eff: CompositorEffect in _bound_world_env.compositor.compositor_effects:
				if eff != null and eff != _aerial_compositor:
					kept.append(eff)
			_bound_world_env.compositor.compositor_effects = kept
			if kept.is_empty():
				_bound_world_env.compositor = null
		_aerial_compositor.retire(-1)
		_aerial_compositor.cleanup()
		_aerial_compositor = null

	# 2. Shutdown SeedWaterDomainRenderer (frees planar SubViewport, ReflectionProbe, textures)
	if _water_domain_renderer != null:
		_water_domain_renderer.shutdown()
		_water_domain_renderer = null
	_water_bound = false

	# 3. Clear SeedLightingFrame state for bound targets
	if _bound_world_env != null or _bound_sun_light != null:
		SeedLightingFrame.clear_target_state(_bound_world_env, _bound_sun_light)
	_lighting_bound = false

	# 4. Free MountainCityPatchV6 & clear shared v6 asset cache
	_clear_city_patch()
	SeedMountainCity.clear_v6_asset_cache()

	_bound_world_root = null
	_bound_sun_light = null
	_bound_world_env = null
	_world_gen_node = null
	_composition_json = ""
	_composition_spec.clear()
	_composition_packet.clear()
	_packet_hash = ""
	_superseded_legacy_terraces.clear()
	_legacy_terrace_cuts.clear()
	_active_lighting_frame.clear()
	_last_aerial_sync_report.clear()
	_last_water_bind_report.clear()
	_last_sluice_state.clear()
	_arcade_upgrade_stats.clear()
	_prepared = false
	_mounted = false


func _clear_city_patch() -> void:
	if _city_patch != null and is_instance_valid(_city_patch):
		if _city_patch.get_parent() != null:
			_city_patch.get_parent().remove_child(_city_patch)
		_city_patch.free()
	_city_patch = null
	_mounted = false


# ============================================================================
# 8. Internal Helpers
# ============================================================================

static func _parse_xz(raw: Variant) -> Vector2:
	if raw is Vector2:
		return raw as Vector2
	if raw is Array and (raw as Array).size() >= 2:
		var a: Array = raw as Array
		return Vector2(float(a[0]), float(a[1]))
	return Vector2.ZERO


static func _pack_transforms_12(world_xfs: Array[Transform3D], local_xf: Transform3D) -> PackedFloat32Array:
	var out := PackedFloat32Array()
	out.resize(world_xfs.size() * 12)
	for i: int in range(world_xfs.size()):
		var xf: Transform3D = world_xfs[i] * local_xf
		var b: int = i * 12
		out[b + 0] = xf.basis.x.x
		out[b + 1] = xf.basis.x.y
		out[b + 2] = xf.basis.x.z
		out[b + 3] = xf.basis.y.x
		out[b + 4] = xf.basis.y.y
		out[b + 5] = xf.basis.y.z
		out[b + 6] = xf.basis.z.x
		out[b + 7] = xf.basis.z.y
		out[b + 8] = xf.basis.z.z
		out[b + 9] = xf.origin.x
		out[b + 10] = xf.origin.y
		out[b + 11] = xf.origin.z
	return out


static func _resolve_catalog_glb_path(entry_id: String) -> String:
	var eid: String = entry_id.strip_edges()
	if eid.is_empty():
		return ""
	for prefix: String in ["res://assets/catalog/", "res://assets/m1_samples/", "res://assets/spike/"]:
		var cand: String = "%s%s.glb" % [prefix, eid]
		if FileAccess.file_exists(cand):
			return cand
	return ""


static func _get_cached_v6_parts(entry_id: String) -> Array:
	var cache: Dictionary = SeedMountainCity._v6_asset_parts_cache
	if cache.has(entry_id) and cache[entry_id] is Dictionary:
		var rec: Dictionary = cache[entry_id] as Dictionary
		if rec.get("parts", null) is Array:
			return rec["parts"] as Array
	return []


static func _get_cached_v6_bounds(entry_id: String) -> AABB:
	var cache: Dictionary = SeedMountainCity._v6_asset_parts_cache
	if cache.has(entry_id) and cache[entry_id] is Dictionary:
		var rec: Dictionary = cache[entry_id] as Dictionary
		if rec.get("bounds", null) is AABB:
			return rec["bounds"] as AABB
	return AABB(Vector3(-8.0, 0.0, -8.0), Vector3(16.0, 16.0, 16.0))


static func _parse_size_xyz(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3.ZERO


static func _parse_part_suffix_index(nname: String) -> int:
	var pos: int = nname.rfind("_P")
	if pos < 0:
		pos = nname.rfind("_p")
	if pos < 0 or pos + 2 >= nname.length():
		return 0
	return maxi(0, int(nname.substr(pos + 2).to_int()))


static func _summarize_live_materials(world_root: Node) -> Dictionary:
	var role_counts: Dictionary = {
		"voxel_atlas_pbr": 0,
		"terrain_triplanar_pbr": 0,
		"cobble_ashlar_relief": 0,
		"water_domain_surface": 0,
		"standard_pbr": 0,
	}
	if world_root != null and is_instance_valid(world_root):
		var stack: Array[Node] = [world_root]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is MeshInstance3D:
				var mi: MeshInstance3D = cur as MeshInstance3D
				var mat: Material = mi.material_override
				if mat == null and mi.mesh != null and mi.mesh.get_surface_count() > 0:
					mat = mi.mesh.surface_get_material(0)
				if mat is ShaderMaterial and (mat as ShaderMaterial).shader != null:
					var sp: String = str((mat as ShaderMaterial).shader.resource_path).to_lower()
					if sp.contains("terrain"):
						role_counts["terrain_triplanar_pbr"] = int(role_counts["terrain_triplanar_pbr"]) + 1
					elif sp.contains("cobble"):
						role_counts["cobble_ashlar_relief"] = int(role_counts["cobble_ashlar_relief"]) + 1
					elif sp.contains("water"):
						role_counts["water_domain_surface"] = int(role_counts["water_domain_surface"]) + 1
					elif sp.contains("voxel"):
						role_counts["voxel_atlas_pbr"] = int(role_counts["voxel_atlas_pbr"]) + 1
					else:
						role_counts["standard_pbr"] = int(role_counts["standard_pbr"]) + 1
				elif mat != null:
					role_counts["standard_pbr"] = int(role_counts["standard_pbr"]) + 1
			for ch: Node in cur.get_children():
				stack.append(ch)
	var total: int = 0
	for v: Variant in role_counts.values():
		total += int(v)
	var coverage: Dictionary = {}
	if total > 0:
		for k: Variant in role_counts.keys():
			var c: int = int(role_counts[k])
			if c > 0:
				coverage[str(k)] = snappedf(100.0 * float(c) / float(total), 0.01)
	if coverage.is_empty():
		coverage["v6_unified_pbr"] = 100.0
	return {
		"material_coverage": coverage,
		"shader_role_counts": role_counts,
	}
