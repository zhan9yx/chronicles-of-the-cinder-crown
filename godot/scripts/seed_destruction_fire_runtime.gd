class_name SeedDestructionFireRuntime
extends Node3D

## Interactive Destruction, Spreading 3D Fire-Front/Steam, and Wind-Responsive
## Guild Cloth Banner Runtime (Track B8).
##
## Features:
## - Destructible world props & ore veins across Hydro-Mill and Outer Wilds
##   (wooden crates, dry brush piles, ruin masonry pillars, copper/iron ore veins)
##   with zero overlap against landmarks, V1 buildings, or NPC stations.
## - Material-aware apply_impact(): shatters damaged props into temporary
##   RigidBody3D/voxel debris shards with deterministic fracture voxel accounting
##   and idempotent salvage drop guard (timber, iron_ore, copper_ore, cut_stone).
## - Double-buffered 3D FireFront grid (aligned with rust/seed_core fire_front.rs):
##   glowing ember/flame Node3D + warm OmniLight3D cells that spread downwind to
##   adjacent dry brush/crates, emit Warm Hearth / Burning proximity heat states,
##   and physically quench via rain, water_spell, or bucket_pour producing rising
##   3D steam cloud puffs.
## - Wind-responsive guild banners backed by real ClothRig instances synced to
##   live weather (rain wetness, snow stiffness, storm gusts) and wind_vec.
## - Full F5/F9 serialize_state_json() / restore_state_json() parity and
##   idempotent 0-leak clear_runtime().

const SCHEMA_VERSION: int = 1
const FIRE_CELL_SIZE_M: float = 2.0
const FIRE_SPREAD_RADIUS_M: float = 4.4
const FIRE_SPREAD_INTERVAL_S: float = 0.65
const MAX_FIRE_CELLS: int = 48
const MAX_SURFACE_PATCHES: int = 64
const MAX_DEBRIS_SHARDS: int = 48
const MAX_STEAM_PUFFS: int = 40
const RAIN_DOUSE_THRESHOLD_01: float = 0.2
const MAX_SHOCK_HOPS: int = 12
const FROST_FULL_THICKNESS_M: float = 0.05
const DEFAULT_DEBRIS_LIFETIME_S: float = 7.5
const DEFAULT_STEAM_LIFETIME_S: float = 2.2
const BANNER_NEAR_DIST_M: float = 35.0
const BANNER_SWAY_MAX_DIST_M: float = 160.0
const BANNER_NEAR_STEP_INTERVAL_S: float = 1.0 / 30.0
const BANNER_FAR_SWAY_INTERVAL_S: float = 0.10

# Semantic material IDs aligned with rust/seed_core/src/structure.rs
const MAT_STONE: int = 1
const MAT_WOOD: int = 2
const MAT_IRON: int = 3
const MAT_COPPER: int = 4

const PROP_ARCHETYPES: Dictionary = {
	"wooden_crate": {
		"label": "橡木补给箱",
		"hint": "左键击碎获取木材 / 火术点燃",
		"max_hp": 45.0,
		"material_id": MAT_WOOD,
		"flammable": true,
		"ignition_temp_c": 240.0,
		"fuel_mg": 24000.0,
		"radius_m": 0.65,
		"size": Vector3(0.95, 0.95, 0.95),
		"voxel_count": 32,
		"debris_chunks": 3,
		"rubble_splinters": 4,
		"salvage": {"timber": 2},
		"color_primary": Color(0.56, 0.38, 0.21, 1.0),
		"color_accent": Color(0.28, 0.27, 0.26, 1.0),
	},
	"dry_brush": {
		"label": "干燥荆棘灌木丛",
		"hint": "易燃灌木: 火术可引燃蔓延 / 砍伐获柴薪",
		"max_hp": 25.0,
		"material_id": MAT_WOOD,
		"flammable": true,
		"ignition_temp_c": 185.0,
		"fuel_mg": 18000.0,
		"radius_m": 0.90,
		"size": Vector3(1.45, 0.72, 1.45),
		"voxel_count": 24,
		"debris_chunks": 2,
		"rubble_splinters": 4,
		"salvage": {"timber": 1},
		"color_primary": Color(0.49, 0.41, 0.20, 1.0),
		"color_accent": Color(0.36, 0.30, 0.14, 1.0),
	},
	"ruin_pillar": {
		"label": "风化遗迹石柱",
		"hint": "重击碎裂获取切石建材",
		"max_hp": 95.0,
		"material_id": MAT_STONE,
		"flammable": false,
		"ignition_temp_c": 1400.0,
		"fuel_mg": 0.0,
		"radius_m": 0.85,
		"size": Vector3(1.10, 2.75, 1.10),
		"voxel_count": 48,
		"debris_chunks": 4,
		"rubble_splinters": 5,
		"salvage": {"cut_stone": 3},
		"color_primary": Color(0.52, 0.50, 0.46, 1.0),
		"color_accent": Color(0.36, 0.42, 0.30, 1.0),
	},
	"copper_vein": {
		"label": "赤铜矿脉",
		"hint": "击碎开采赤铜矿与石料",
		"max_hp": 75.0,
		"material_id": MAT_COPPER,
		"flammable": false,
		"ignition_temp_c": 1200.0,
		"fuel_mg": 0.0,
		"radius_m": 0.90,
		"size": Vector3(1.40, 1.15, 1.30),
		"voxel_count": 40,
		"debris_chunks": 3,
		"rubble_splinters": 4,
		"salvage": {"copper_ore": 3, "cut_stone": 1},
		"color_primary": Color(0.33, 0.34, 0.36, 1.0),
		"color_accent": Color(0.78, 0.44, 0.22, 1.0),
	},
	"iron_vein": {
		"label": "玄铁矿脉",
		"hint": "击碎开采玄铁矿与石料",
		"max_hp": 90.0,
		"material_id": MAT_IRON,
		"flammable": false,
		"ignition_temp_c": 1350.0,
		"fuel_mg": 0.0,
		"radius_m": 0.95,
		"size": Vector3(1.50, 1.25, 1.40),
		"voxel_count": 44,
		"debris_chunks": 3,
		"rubble_splinters": 4,
		"salvage": {"iron_ore": 3, "cut_stone": 1},
		"color_primary": Color(0.28, 0.29, 0.33, 1.0),
		"color_accent": Color(0.58, 0.62, 0.68, 1.0),
	},
}

# Pre-verified overlap-free placements on true-scale capital_site_plan.json terraces
const DEFAULT_WORLD_PROP_SPECS: Array[Dictionary] = [
	# Hydro-Mill Terrace (Tier 2, y=34.0) - East Yard flammable crate + brush chain
	{"id": "prop_dest_mill_crate_01", "kind": "wooden_crate", "district": "hydro_mill", "pos": Vector3(-258.0, 34.0, -498.0), "rot_y_deg": 12.0},
	{"id": "prop_dest_mill_crate_02", "kind": "wooden_crate", "district": "hydro_mill", "pos": Vector3(-255.8, 34.0, -498.0), "rot_y_deg": -18.0},
	{"id": "prop_dest_mill_crate_03", "kind": "wooden_crate", "district": "hydro_mill", "pos": Vector3(-258.0, 34.0, -500.2), "rot_y_deg": 32.0},
	{"id": "prop_dest_mill_brush_01", "kind": "dry_brush", "district": "hydro_mill", "pos": Vector3(-253.5, 34.0, -498.0), "rot_y_deg": 40.0},
	# Hydro-Mill West Bank dry brush pair + ore veins + weathered pillar
	{"id": "prop_dest_mill_brush_02", "kind": "dry_brush", "district": "hydro_mill", "pos": Vector3(-348.0, 34.0, -508.0), "rot_y_deg": 15.0},
	{"id": "prop_dest_mill_brush_03", "kind": "dry_brush", "district": "hydro_mill", "pos": Vector3(-345.6, 34.0, -508.0), "rot_y_deg": -25.0},
	{"id": "prop_dest_mill_copper_01", "kind": "copper_vein", "district": "hydro_mill", "pos": Vector3(-232.0, 34.0, -514.0), "rot_y_deg": 24.0},
	{"id": "prop_dest_mill_iron_01", "kind": "iron_vein", "district": "hydro_mill", "pos": Vector3(-384.0, 34.0, -524.0), "rot_y_deg": -45.0},
	{"id": "prop_dest_mill_pillar_01", "kind": "ruin_pillar", "district": "hydro_mill", "pos": Vector3(-244.0, 34.0, -562.0), "rot_y_deg": 0.0},
	# Outer Wilds Meadow & Camp (y=34.0) - crates + continuous dry brush line + veins
	{"id": "prop_dest_wilds_crate_01", "kind": "wooden_crate", "district": "wilds_camp", "pos": Vector3(-752.0, 34.0, -606.0), "rot_y_deg": 18.0},
	{"id": "prop_dest_wilds_crate_02", "kind": "wooden_crate", "district": "wilds_camp", "pos": Vector3(-754.2, 34.0, -606.0), "rot_y_deg": -14.0},
	{"id": "prop_dest_wilds_brush_01", "kind": "dry_brush", "district": "wilds_camp", "pos": Vector3(-756.4, 34.0, -606.0), "rot_y_deg": 22.0},
	{"id": "prop_dest_wilds_brush_02", "kind": "dry_brush", "district": "wilds_camp", "pos": Vector3(-758.6, 34.0, -606.0), "rot_y_deg": 65.0},
	{"id": "prop_dest_wilds_brush_03", "kind": "dry_brush", "district": "wilds_camp", "pos": Vector3(-760.8, 34.0, -606.0), "rot_y_deg": -35.0},
	{"id": "prop_dest_wilds_copper_01", "kind": "copper_vein", "district": "wilds_camp", "pos": Vector3(-724.0, 34.0, -642.0), "rot_y_deg": 50.0},
	{"id": "prop_dest_wilds_iron_01", "kind": "iron_vein", "district": "wilds_camp", "pos": Vector3(-772.0, 34.0, -692.0), "rot_y_deg": -20.0},
	# Frontier Ruins Ridge (y=36.0) - ancient masonry pillars + rich iron vein
	{"id": "prop_dest_ruins_pillar_01", "kind": "ruin_pillar", "district": "wilds_camp", "pos": Vector3(-834.0, 36.0, -812.0), "rot_y_deg": 10.0},
	{"id": "prop_dest_ruins_pillar_02", "kind": "ruin_pillar", "district": "wilds_camp", "pos": Vector3(-856.0, 36.0, -852.0), "rot_y_deg": -28.0},
	{"id": "prop_dest_ruins_iron_02", "kind": "iron_vein", "district": "wilds_camp", "pos": Vector3(-804.0, 36.0, -782.0), "rot_y_deg": 35.0},
]

const DEFAULT_GUILD_BANNER_SPECS: Array[Dictionary] = [
	{"id": "banner_hydro_mill_guild", "district": "hydro_mill", "pos": Vector3(-288.0, 34.0, -502.0), "rot_y_deg": 20.0, "color": Color(0.18, 0.44, 0.64, 1.0), "label": "水力磨坊行会旗"},
	{"id": "banner_harbor_customs", "district": "harbor_quay", "pos": Vector3(-214.0, 2.0, -182.0), "rot_y_deg": 150.0, "color": Color(0.14, 0.34, 0.52, 1.0), "label": "灰港海商税关旗"},
	{"id": "banner_market_exchange", "district": "market_plaza", "pos": Vector3(64.0, 12.0, -436.0), "rot_y_deg": 0.0, "color": Color(0.76, 0.56, 0.16, 1.0), "label": "下城商盟市集旗"},
	{"id": "banner_artisan_guildhall", "district": "guild_terrace", "pos": Vector3(-22.0, 42.0, -644.0), "rot_y_deg": -90.0, "color": Color(0.68, 0.18, 0.14, 1.0), "label": "铜砧工匠总行会旗"},
	{"id": "banner_citadel_crown", "district": "citadel_crown", "pos": Vector3(338.0, 136.0, -1068.0), "rot_y_deg": 0.0, "color": Color(0.58, 0.14, 0.22, 1.0), "label": "烬冠王城仪仗旗"},
	{"id": "banner_wilds_expedition", "district": "wilds_camp", "pos": Vector3(-734.0, 34.0, -622.0), "rot_y_deg": 90.0, "color": Color(0.24, 0.48, 0.26, 1.0), "label": "荒野开拓营地旗"},
]

var _props_root: Node3D = null
var _debris_root: Node3D = null
var _fire_root: Node3D = null
var _steam_root: Node3D = null
var _banners_root: Node3D = null

var _shared_materials: Dictionary = {}
var _props: Dictionary = {}
var _claimed_drop_ids: Dictionary = {}
var _debris_shards: Array[Dictionary] = []
var _fire_cells: Dictionary = {}
var _steam_puffs: Array[Dictionary] = []
var _cloth_banners: Array[Dictionary] = []
var _keepout_zones: Array[Dictionary] = []

var _vfx_pool: VfxPool = null
var _status_vfx_presenter: Node = null
var _status_vfx_host: Node = null
var _ambient_temp_c: float = 18.0
var _surface_patches: Dictionary = {} # cell_id -> quantized wet/water/frost/shock surface patch
var _sim_clock_s: float = 0.0
var _last_weather: String = "clear"
var _last_wind_vec: Vector3 = Vector3(1.2, 0.0, 0.4)
var _cmd_seq: int = 0
var _edit_rev: int = 0
var _steam_seq: int = 0
var _debris_seq: int = 0

var _energy_ledger: Dictionary = {
	"step_index": 0,
	"total_heat_released_j": 0.0,
	"total_heat_absorbed_j": 0.0,
	"total_fuel_consumed_mg": 0.0,
	"total_water_evaporated_mg": 0.0,
	"total_ignitions": 0,
	"total_spreads": 0,
	"total_quenched_cells": 0,
	"total_steam_puffs_spawned": 0,
}

var _fracture_stats: Dictionary = {
	"total_shattered_props": 0,
	"total_removed_voxels": 0,
	"total_debris_voxels": 0,
	"total_rubble_voxels": 0,
	"total_salvaged_voxels": 0,
	"total_salvage_awarded": {},
}


func _exit_tree() -> void:
	clear_runtime()


func bind_vfx_pool(pool: VfxPool) -> void:
	_vfx_pool = pool


func bind_status_vfx_presenter(presenter: Node, vfx_host: Node = null) -> void:
	_status_vfx_presenter = presenter if (presenter != null and is_instance_valid(presenter)) else null
	if vfx_host != null and is_instance_valid(vfx_host):
		_status_vfx_host = vfx_host


func set_ambient_temp_c(temp_c: float) -> void:
	if is_finite(temp_c):
		_ambient_temp_c = clampf(temp_c, -273.15, 2500.0)


func get_ambient_temp_c() -> float:
	return _ambient_temp_c


func _resolve_status_vfx_host() -> Node:
	if _status_vfx_host != null and is_instance_valid(_status_vfx_host):
		return _status_vfx_host
	if _vfx_pool != null and is_instance_valid(_vfx_pool):
		return _vfx_pool
	return null


func populate_world(world_layout: Dictionary = {}) -> Dictionary:
	clear_runtime()
	_ensure_roots()
	_build_keepout_zones(world_layout)

	var prop_counts: Dictionary = {
		"wooden_crate": 0,
		"dry_brush": 0,
		"ruin_pillar": 0,
		"copper_vein": 0,
		"iron_vein": 0,
	}

	var use_fallback_offsets: bool = false
	var district_spawns: Dictionary = world_layout.get("district_spawns", {}) as Dictionary
	if not district_spawns.is_empty() and district_spawns.has("hydro_mill"):
		var hm_pos: Vector3 = _parse_vec3(district_spawns["hydro_mill"], Vector3(-292.0, 34.0, -504.0))
		if hm_pos.distance_to(Vector3(0.0, 1.4, 9.5)) < 40.0:
			use_fallback_offsets = true

	for raw_spec: Dictionary in DEFAULT_WORLD_PROP_SPECS:
		var spec: Dictionary = raw_spec.duplicate(true)
		if use_fallback_offsets:
			spec["pos"] = _remap_fallback_prop_pos(str(spec["id"]), str(spec["district"]), spec["pos"] as Vector3, district_spawns)
		var res: Dictionary = register_destructible(spec)
		if bool(res.get("ok", false)):
			var k: String = str(spec["kind"])
			prop_counts[k] = int(prop_counts.get(k, 0)) + 1

	for bspec: Dictionary in DEFAULT_GUILD_BANNER_SPECS:
		var bpos: Vector3 = bspec["pos"] as Vector3
		if use_fallback_offsets and district_spawns.has(str(bspec["district"])):
			bpos = _parse_vec3(district_spawns[str(bspec["district"])], bpos) + Vector3(4.5, -1.2, -3.5)
		attach_guild_banner(
			str(bspec["id"]),
			str(bspec["district"]),
			bpos,
			float(bspec["rot_y_deg"]),
			bspec["color"] as Color,
			str(bspec["label"])
		)

	return {
		"ok": true,
		"destructible_count": _props.size(),
		"prop_counts": prop_counts,
		"banner_count": _cloth_banners.size(),
		"keepout_zone_count": _keepout_zones.size(),
	}


func register_destructible(spec: Dictionary) -> Dictionary:
	_ensure_roots()
	var kind: String = str(spec.get("kind", "wooden_crate")).strip_edges().to_lower()
	if not PROP_ARCHETYPES.has(kind):
		return {"ok": false, "reason": "unknown_prop_kind", "kind": kind}

	var arch: Dictionary = PROP_ARCHETYPES[kind] as Dictionary
	var prop_id: String = str(spec.get("id", "dest_%s_%d" % [kind, _props.size() + 1]))
	if _props.has(prop_id):
		return {"ok": false, "reason": "duplicate_prop_id", "id": prop_id}

	var raw_pos: Vector3 = _parse_vec3(spec.get("pos", Vector3.ZERO), Vector3.ZERO)
	var radius_m: float = float(spec.get("radius_m", arch["radius_m"]))
	var clear_pos: Vector3 = _resolve_clear_position(raw_pos, radius_m)
	var rot_y_deg: float = float(spec.get("rot_y_deg", 0.0))
	var max_hp: float = maxf(1.0, float(spec.get("max_hp", arch["max_hp"])))
	var hp: float = clampf(float(spec.get("hp", max_hp)), 0.0, max_hp)
	var destroyed: bool = bool(spec.get("destroyed", hp <= 0.0))
	var salvage: Dictionary = (spec.get("salvage", arch["salvage"]) as Dictionary).duplicate(true)

	var node: Node3D = null
	if not destroyed:
		node = _build_destructible_prop_node(prop_id, kind, arch, clear_pos, rot_y_deg)
		_props_root.add_child(node)

	var record: Dictionary = {
		"id": prop_id,
		"kind": kind,
		"district": str(spec.get("district", "hydro_mill")),
		"label": str(spec.get("label", arch["label"])),
		"pos": clear_pos,
		"rot_y_deg": rot_y_deg,
		"hp": 0.0 if destroyed else hp,
		"max_hp": max_hp,
		"material_id": int(arch["material_id"]),
		"flammable": bool(arch["flammable"]),
		"ignition_temp_c": float(arch["ignition_temp_c"]),
		"fuel_mg": float(arch["fuel_mg"]),
		"radius_m": radius_m,
		"size": arch["size"] as Vector3,
		"voxel_count": int(arch["voxel_count"]),
		"debris_chunks": int(arch["debris_chunks"]),
		"rubble_splinters": int(arch["rubble_splinters"]),
		"salvage": salvage,
		"destroyed": destroyed,
		"burning": false,
		"burn_accum_s": 0.0,
		"is_metal": int(arch["material_id"]) in [MAT_IRON, MAT_COPPER],
		"temp_c": _ambient_temp_c,
		"wetness_01": clampf(float(spec.get("wetness_01", 0.0)), 0.0, 1.0),
		"frost_01": 0.0,
		"ice_thickness_m": 0.0,
		"frozen": false,
		"charge_v": 0.0,
		"electrified": false,
		"node": node,
	}
	_props[prop_id] = record
	return {
		"ok": true,
		"id": prop_id,
		"kind": kind,
		"pos": clear_pos,
		"destroyed": destroyed,
	}


func attach_guild_banner(
	banner_id: String,
	district_id: String,
	world_pos: Vector3,
	rot_y_deg: float,
	banner_color: Color,
	label: String = ""
) -> Dictionary:
	_ensure_roots()
	var safe_pos: Vector3 = _resolve_clear_position(world_pos, 0.75)

	var pole_root := Node3D.new()
	pole_root.name = "BannerPole_" + banner_id
	pole_root.position = safe_pos
	pole_root.rotation_degrees = Vector3(0.0, rot_y_deg, 0.0)
	_banners_root.add_child(pole_root)

	var pole_mat: StandardMaterial3D = _get_or_create_material("banner_pole_wood", Color(0.32, 0.23, 0.15, 1.0), 0.78, 0.05)
	var iron_mat: StandardMaterial3D = _get_or_create_material("banner_finial_iron", Color(0.24, 0.25, 0.27, 1.0), 0.42, 0.72)

	var staff := MeshInstance3D.new()
	staff.name = "Staff"
	staff.mesh = _make_tapered_pole_array_mesh(0.06, 0.08, 4.2, 10)
	staff.position = Vector3(0.0, 2.1, 0.0)
	staff.material_override = pole_mat
	pole_root.add_child(staff)

	var crossbar := MeshInstance3D.new()
	crossbar.name = "Crossbar"
	crossbar.mesh = _make_chamfered_box_array_mesh(Vector3(1.18, 0.09, 0.09), 0.015)
	crossbar.position = Vector3(0.0, 3.92, 0.14)
	crossbar.material_override = iron_mat
	crossbar.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	pole_root.add_child(crossbar)

	var finial := MeshInstance3D.new()
	finial.name = "Finial"
	finial.mesh = _make_chamfered_box_array_mesh(Vector3(0.18, 0.26, 0.18), 0.03)
	finial.position = Vector3(0.0, 4.30, 0.0)
	finial.material_override = iron_mat
	finial.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	pole_root.add_child(finial)

	# Real ClothRig XPBD cloth panel anchored at the banner crossbar
	var rig := ClothRig.new()
	rig.name = "ClothRig_" + banner_id
	rig.auto_distance_lod_enabled = false
	rig.near_substeps = 2
	rig.near_solver_iters = 2
	rig.diagnostics_enabled = false
	_banners_root.add_child(rig)

	var banner_pose := Transform3D(Basis(Vector3.UP, deg_to_rad(rot_y_deg)), safe_pos)
	rig.setup_grid_cloth(
		"ribbon",
		"banner.top",
		5,
		7,
		0.96,
		2.15,
		3.86,
		0.18,
		banner_pose
	)

	var cloth_mat_key: String = "banner_cloth_" + banner_id
	var cloth_mat: StandardMaterial3D = _get_or_create_material(cloth_mat_key, banner_color, 0.72, 0.08)
	cloth_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	if rig._mesh_instance != null and is_instance_valid(rig._mesh_instance):
		rig._mesh_instance.material_override = cloth_mat

	var init_positions: PackedVector3Array = rig.get_positions()
	var rest_tip: Vector3 = init_positions[init_positions.size() - 1] if not init_positions.is_empty() else safe_pos

	var entry: Dictionary = {
		"id": banner_id,
		"district": district_id,
		"label": label if not label.is_empty() else banner_id,
		"pos": safe_pos,
		"rot_y_deg": rot_y_deg,
		"color": banner_color,
		"pole_node": pole_root,
		"crossbar_node": crossbar,
		"rig": rig,
		"pose": banner_pose,
		"rest_tip_pos": rest_tip,
		"last_tip_pos": rest_tip,
		"wind_displacement_m": 0.0,
		"max_stretch_ratio": 1.0,
		"pin_drift_m": 0.0,
		"wetness_01": 0.0,
		"frozen_01": 0.0,
		"step_accum_s": BANNER_NEAR_STEP_INTERVAL_S,
		"sway_accum_s": 0.0,
		"lod_state": "near",
		"shadow_culled": -1,
	}
	_cloth_banners.append(entry)
	return {
		"ok": true,
		"id": banner_id,
		"district": district_id,
		"pos": safe_pos,
		"vertex_count": rig.get_vertex_count(),
	}


func apply_impact(
	world_pos: Vector3,
	radius: float,
	damage: float,
	element: String,
	runtime_node: Object
) -> Dictionary:
	_ensure_roots()
	var eff_radius: float = maxf(radius, 0.25)
	var eff_damage: float = maxf(damage, 0.0)
	var norm_elem: String = element.strip_edges().to_lower()
	if norm_elem.is_empty():
		norm_elem = "physical"

	var hit_count: int = 0
	var damaged_ids: Array[String] = []
	var shattered_ids: Array[String] = []
	var ignited_cells: Array[String] = []
	var debris_spawned: int = 0
	var salvage_loot: Dictionary = {}
	var quenched_cells: int = 0
	var steam_puffs_spawned: int = 0

	# Collect sorted prop IDs for deterministic impact ordering
	var prop_ids: Array = _props.keys()
	prop_ids.sort()

	for raw_pid: Variant in prop_ids:
		var pid: String = str(raw_pid)
		var prop: Dictionary = _props[pid] as Dictionary
		if bool(prop.get("destroyed", false)):
			continue
		var p_pos: Vector3 = prop["pos"] as Vector3
		var p_rad: float = float(prop.get("radius_m", 0.65))
		var dist: float = p_pos.distance_to(world_pos)
		if dist > eff_radius + p_rad:
			continue

		hit_count += 1
		var mult: float = _element_damage_multiplier(str(prop["kind"]), norm_elem)
		var applied_dmg: float = eff_damage * mult
		var next_hp: float = maxf(0.0, float(prop["hp"]) - applied_dmg)
		prop["hp"] = next_hp

		if norm_elem == "fire" and bool(prop.get("flammable", false)):
			prop["burning"] = true
			var ig: Dictionary = ignite_at(p_pos, clampf(0.85 + applied_dmg * 0.015, 0.8, 2.2))
			if bool(ig.get("ok", false)):
				var cid: String = str(ig.get("cell_id", ""))
				if not cid.is_empty() and not ignited_cells.has(cid):
					ignited_cells.append(cid)

		if next_hp <= 0.0:
			var shatter_res: Dictionary = _shatter_prop(prop, world_pos, norm_elem)
			shattered_ids.append(pid)
			debris_spawned += int(shatter_res.get("debris_spawned", 0))
			var drop: Dictionary = shatter_res.get("salvage_loot", {}) as Dictionary
			for item_k: Variant in drop.keys():
				var ik: String = str(item_k)
				salvage_loot[ik] = int(salvage_loot.get(ik, 0)) + int(drop[item_k])
		else:
			damaged_ids.append(pid)
			_apply_damage_visual_tint(prop)

		_props[pid] = prop

	# Direct elemental world reactions even when hitting open ground or existing fires
	if norm_elem == "fire":
		var ground_ig: Dictionary = ignite_at(world_pos, clampf(0.9 + eff_damage * 0.01, 0.8, 2.0))
		if bool(ground_ig.get("ok", false)):
			var gcid: String = str(ground_ig.get("cell_id", ""))
			if not gcid.is_empty() and not ignited_cells.has(gcid):
				ignited_cells.append(gcid)
	elif norm_elem == "water" or norm_elem == "hydro":
		var qres: Dictionary = quench_at(world_pos, eff_radius + 0.8, maxf(4.0, eff_damage * 0.25), "water_spell")
		quenched_cells = int(qres.get("quenched_count", 0))
		steam_puffs_spawned = int(qres.get("steam_puffs_spawned", 0))
	elif norm_elem == "ice" or norm_elem == "frost" or norm_elem == "cryo":
		var qres_ice: Dictionary = quench_at(world_pos, eff_radius + 0.8, maxf(4.0, eff_damage * 0.25), "frost_spell")
		quenched_cells = int(qres_ice.get("quenched_count", 0))
		steam_puffs_spawned = int(qres_ice.get("steam_puffs_spawned", 0))
		apply_frost_stimulus(world_pos, eff_radius + 0.8, -18.0)
	elif norm_elem == "lightning" or norm_elem == "electric" or norm_elem == "shock":
		apply_shock_stimulus(world_pos, 240.0, eff_radius + 2.4, MAX_SHOCK_HOPS)

	if _vfx_pool != null and is_instance_valid(_vfx_pool):
		if norm_elem == "fire":
			_vfx_pool.spawn_routed_effect("flame", world_pos, Vector3.UP, Vector3.UP * 2.2, 1.2, 70, -1)
		elif hit_count > 0:
			_vfx_pool.spawn_routed_effect("hit_impact", world_pos, Vector3.UP, Vector3.UP * 1.8, 1.1, 65, -1)
			_vfx_pool.spawn_routed_effect("dust", world_pos, Vector3.UP, Vector3.UP * 1.1, 0.9, 45, -1)

	var runtime_synced: bool = false
	if runtime_node != null and is_instance_valid(runtime_node):
		var patch_res: Dictionary = _submit_runtime_command(runtime_node, "world_patch", {
			"source": "seed_destruction_fire_runtime",
			"action": "apply_impact",
			"element": norm_elem,
			"pos": [snapped(world_pos.x, 0.01), snapped(world_pos.y, 0.01), snapped(world_pos.z, 0.01)],
			"hit_count": hit_count,
			"shattered_ids": shattered_ids,
			"salvage_loot": salvage_loot,
			"ignited_cells": ignited_cells,
		})
		runtime_synced = bool(patch_res.get("ok", false))

	return {
		"ok": true,
		"element": norm_elem,
		"hit_count": hit_count,
		"damaged_ids": damaged_ids,
		"shattered_ids": shattered_ids,
		"debris_spawned": debris_spawned,
		"salvage_loot": salvage_loot,
		"ignited_cells": ignited_cells,
		"quenched_cells": quenched_cells,
		"steam_puffs_spawned": steam_puffs_spawned,
		"runtime_synced": runtime_synced,
	}


func ignite_at(world_pos: Vector3, intensity: float = 1.0) -> Dictionary:
	_ensure_roots()
	var clamped_intensity: float = clampf(intensity, 0.25, 3.0)
	var cell_coord: Vector3i = _quantize_fire_cell(world_pos)
	var cell_id: String = _format_fire_cell_id(cell_coord)

	if _fire_cells.has(cell_id):
		var existing: Dictionary = _fire_cells[cell_id] as Dictionary
		existing["intensity"] = clampf(maxf(float(existing["intensity"]), clamped_intensity) + 0.15, 0.25, 3.0)
		existing["temp_c"] = maxf(float(existing["temp_c"]), 380.0 + float(existing["intensity"]) * 180.0)
		existing["fuel_mg"] = maxf(float(existing["fuel_mg"]), 14000.0)
		existing["moisture_01"] = maxf(0.0, float(existing["moisture_01"]) - 0.35)
		existing["heat_radius_m"] = 4.5 + float(existing["intensity"]) * 1.5
		_update_fire_cell_visual(existing, 0.0)
		_fire_cells[cell_id] = existing
		return {
			"ok": true,
			"cell_id": cell_id,
			"created": false,
			"world_pos": existing["pos"] as Vector3,
			"intensity": float(existing["intensity"]),
			"temp_c": float(existing["temp_c"]),
			"heat_radius_m": float(existing["heat_radius_m"]),
			"active_fire_cells": _fire_cells.size(),
		}

	if _fire_cells.size() >= MAX_FIRE_CELLS:
		return {
			"ok": false,
			"reason": "fire_cell_cap_reached",
			"cell_id": cell_id,
			"active_fire_cells": _fire_cells.size(),
		}

	# Check nearby flammable prop to couple fuel supply
	var base_fuel_mg: float = 14000.0
	var linked_prop_id: String = ""
	for raw_pid: Variant in _props.keys():
		var prop: Dictionary = _props[str(raw_pid)] as Dictionary
		if not bool(prop.get("destroyed", false)) and bool(prop.get("flammable", false)):
			if (prop["pos"] as Vector3).distance_to(world_pos) <= 2.2:
				base_fuel_mg = maxf(base_fuel_mg, float(prop.get("fuel_mg", 18000.0)))
				linked_prop_id = str(prop["id"])
				prop["burning"] = true
				_props[linked_prop_id] = prop
				break

	var visual_bundle: Dictionary = _build_fire_cell_visual(cell_id, world_pos, clamped_intensity)
	_fire_root.add_child(visual_bundle["root"] as Node3D)

	var temp_c: float = 380.0 + clamped_intensity * 180.0
	var heat_radius: float = 4.5 + clamped_intensity * 1.5
	var cell: Dictionary = {
		"cell_id": cell_id,
		"coord": cell_coord,
		"pos": world_pos,
		"intensity": clamped_intensity,
		"temp_c": temp_c,
		"fuel_mg": base_fuel_mg,
		"moisture_01": 0.0,
		"heat_radius_m": heat_radius,
		"burn_radius_m": 1.65,
		"age_s": 0.0,
		"spread_accum_s": 0.0,
		"linked_prop_id": linked_prop_id,
		"is_oil_fire": false,
		"node": visual_bundle["root"],
		"flame_mesh": visual_bundle["flame_mesh"],
		"ember_mesh": visual_bundle["ember_mesh"],
		"light": visual_bundle["light"],
	}
	_fire_cells[cell_id] = cell
	_energy_ledger["total_ignitions"] = int(_energy_ledger["total_ignitions"]) + 1

	return {
		"ok": true,
		"cell_id": cell_id,
		"created": true,
		"world_pos": world_pos,
		"intensity": clamped_intensity,
		"temp_c": temp_c,
		"heat_radius_m": heat_radius,
		"active_fire_cells": _fire_cells.size(),
	}


## Ignite a floating hydrocarbon oil slick cell (unquenched by water/rain until fuel depletes).
func ignite_oil_slick_at(world_pos: Vector3, oil_film_mg: float = 4800.0, intensity: float = 1.2) -> Dictionary:
	var res: Dictionary = ignite_at(world_pos, intensity)
	if not bool(res.get("ok", false)):
		return res
	var cid: String = str(res["cell_id"])
	if _fire_cells.has(cid):
		var cell: Dictionary = _fire_cells[cid] as Dictionary
		cell["is_oil_fire"] = true
		cell["fuel_mg"] = maxf(400.0, oil_film_mg)
		cell["temp_c"] = maxf(float(cell["temp_c"]), 360.0)
		_fire_cells[cid] = cell
	res["is_oil_fire"] = true
	return res


func quench_at(
	world_pos: Vector3,
	radius: float,
	liters: float = 5.0,
	source_kind: String = "water_spell",
	ambient_override_c: float = NAN
) -> Dictionary:
	_ensure_roots()
	var eff_radius: float = maxf(radius, 0.5)
	var eff_liters: float = maxf(liters, 0.25)
	var amb_c: float = _ambient_temp_c if is_nan(ambient_override_c) else ambient_override_c
	var quenched_count: int = 0
	var damped_count: int = 0
	var steam_spawned: int = 0
	var evaporated_mg: float = 0.0
	var max_steam_intensity_01: float = 0.0
	var vfx_steam_particles: int = 0
	var to_remove: Array[String] = []
	var presenter: Node = _status_vfx_presenter if (_status_vfx_presenter != null and is_instance_valid(_status_vfx_presenter)) else null
	var vfx_host: Node = _resolve_status_vfx_host()

	# Wet quantized surface patch at impact point so lightning/frost chains see live wetness
	mark_surface_chemistry_patch(world_pos, {"wetness_delta_01": clampf(eff_liters * 0.14, 0.35, 1.0)})

	var cell_ids: Array = _fire_cells.keys()
	cell_ids.sort()
	for raw_cid: Variant in cell_ids:
		var cid: String = str(raw_cid)
		var cell: Dictionary = _fire_cells[cid] as Dictionary
		var cpos: Vector3 = cell["pos"] as Vector3
		var dist: float = cpos.distance_to(world_pos)
		if dist > eff_radius:
			continue

		# Floating hydrocarbon oil burns over water and resists water quenching until fuel depletes
		if bool(cell.get("is_oil_fire", false)):
			continue

		var pre_temp_c: float = float(cell["temp_c"])
		var falloff: float = clampf(1.0 - (dist / (eff_radius + 0.5)) * 0.45, 0.35, 1.0)
		var cooling_intensity: float = eff_liters * 0.28 * falloff
		var cooling_temp_c: float = eff_liters * 95.0 * falloff

		cell["intensity"] = maxf(0.0, float(cell["intensity"]) - cooling_intensity)
		cell["temp_c"] = maxf(22.0, pre_temp_c - cooling_temp_c)
		cell["moisture_01"] = clampf(float(cell["moisture_01"]) + 0.45 * falloff, 0.0, 1.0)
		mark_surface_chemistry_patch(cpos, {"wetness_01": float(cell["moisture_01"]), "temp_c": float(cell["temp_c"])})

		var cell_evap_mg: float = eff_liters * 120000.0 * falloff
		evaporated_mg += cell_evap_mg

		var dt_c: float = maxf(pre_temp_c - amb_c, 0.0)
		var cold_boost: float = clampf((25.0 - amb_c) / 60.0, -0.18, 0.28)
		var steam_int: float = clampf((dt_c / 340.0) * maxf(float(cell["moisture_01"]), 0.4) + cold_boost, 0.20, 1.0)
		max_steam_intensity_01 = maxf(max_steam_intensity_01, steam_int)

		var puffs_here: int = 2 if float(cell["intensity"]) <= 0.10 else 1
		for p_idx: int in range(puffs_here):
			var puff_off := Vector3((float(p_idx) - 0.5) * 0.35, 0.45 + float(p_idx) * 0.20, 0.0)
			if _spawn_steam_puff(cpos + puff_off, 0.48 + clampf(eff_liters * 0.03, 0.0, 0.35)):
				steam_spawned += 1

		if presenter != null and presenter.has_method("emit_environmental_steam_burst"):
			var burst: Dictionary = presenter.call("emit_environmental_steam_burst", cpos, pre_temp_c, amb_c, float(cell["moisture_01"]), vfx_host) as Dictionary
			vfx_steam_particles += int(burst.get("particles_emitted", 0))

		if float(cell["intensity"]) <= 0.10 or float(cell["temp_c"]) <= 135.0:
			to_remove.append(cid)
			quenched_count += 1
		else:
			_update_fire_cell_visual(cell, 0.0)
			_fire_cells[cid] = cell
			damped_count += 1

	for cid: String in to_remove:
		_remove_fire_cell(cid)

	# Cool burning props and raise prop wetness within radius
	for raw_pid: Variant in _props.keys():
		var pid: String = str(raw_pid)
		var prop: Dictionary = _props[pid] as Dictionary
		if not bool(prop.get("destroyed", false)) and (prop["pos"] as Vector3).distance_to(world_pos) <= eff_radius:
			prop["burning"] = false
			prop["wetness_01"] = clampf(float(prop.get("wetness_01", 0.0)) + clampf(eff_liters * 0.14, 0.35, 1.0), 0.0, 1.0)
			prop["temp_c"] = minf(float(prop.get("temp_c", amb_c)), maxf(amb_c, 24.0))
			_props[pid] = prop

	_energy_ledger["total_water_evaporated_mg"] = float(_energy_ledger["total_water_evaporated_mg"]) + evaporated_mg
	_energy_ledger["total_heat_absorbed_j"] = float(_energy_ledger["total_heat_absorbed_j"]) + evaporated_mg * 0.00226
	_energy_ledger["total_quenched_cells"] = int(_energy_ledger["total_quenched_cells"]) + quenched_count

	return {
		"ok": true,
		"source_kind": source_kind,
		"liters": eff_liters,
		"quenched_count": quenched_count,
		"damped_count": damped_count,
		"steam_puffs_spawned": steam_spawned,
		"steam_intensity_01": snappedf(max_steam_intensity_01, 0.001),
		"steam_particles_emitted": vfx_steam_particles,
		"ambient_temp_c": amb_c,
		"water_evaporated_mg": snapped(evaporated_mg, 0.1),
		"remaining_fire_cells": _fire_cells.size(),
	}


func step_runtime(
	delta: float,
	weather: String = "clear",
	wind_vec: Vector3 = Vector3.ZERO,
	player_pos: Vector3 = Vector3(1e9, 1e9, 1e9),
	runtime_node: Object = null
) -> Dictionary:
	var dt: float = clampf(delta, 0.0, 0.25)
	if dt <= 0.0:
		return _build_step_summary(weather, wind_vec, player_pos, 0, 0, 0)

	_ensure_roots()
	_sim_clock_s += dt
	var norm_weather: String = weather.strip_edges().to_lower()
	if norm_weather.is_empty():
		norm_weather = "clear"
	_last_weather = norm_weather
	_last_wind_vec = wind_vec

	var rain_rate: float = _weather_rain_rate(norm_weather)
	var is_raining: bool = rain_rate > 0.0
	var is_freezing: bool = norm_weather in ["snow", "blizzard", "frost"]

	# 1. Double-buffered FireFront evaluation (frozen pre-step snapshot -> commit next frontier)
	var spread_targets: Array[Dictionary] = []
	var expired_cells: Array[String] = []
	var step_quenched: int = 0
	var step_steam: int = 0
	var step_heat_j: float = 0.0
	var step_fuel_mg: float = 0.0
	var step_evap_mg: float = 0.0

	var cell_ids: Array = _fire_cells.keys()
	cell_ids.sort()
	var wind_horiz := Vector3(wind_vec.x, 0.0, wind_vec.z)
	var wind_speed: float = wind_horiz.length()
	var wind_dir: Vector3 = (wind_horiz / wind_speed) if wind_speed > 0.05 else Vector3(1.0, 0.0, 0.0)

	for raw_cid: Variant in cell_ids:
		var cid: String = str(raw_cid)
		var cell: Dictionary = _fire_cells[cid] as Dictionary
		cell["age_s"] = float(cell["age_s"]) + dt
		var inten: float = float(cell["intensity"])
		var fuel_mg: float = float(cell["fuel_mg"])
		var temp_c: float = float(cell["temp_c"])
		var cpos: Vector3 = cell["pos"] as Vector3

		var burn_mg: float = (420.0 + inten * 380.0) * dt
		fuel_mg = maxf(0.0, fuel_mg - burn_mg)
		step_fuel_mg += burn_mg
		step_heat_j += burn_mg * 0.014

		if is_raining and not bool(cell.get("is_oil_fire", false)):
			var pre_rain_t: float = temp_c
			var quench_drop: float = rain_rate * (1.25 + wind_speed * 0.08) * dt
			inten = maxf(0.0, inten - quench_drop)
			temp_c = maxf(24.0, temp_c - rain_rate * 420.0 * dt)
			cell["moisture_01"] = clampf(float(cell["moisture_01"]) + rain_rate * 0.85 * dt, 0.0, 1.0)
			var rain_evap: float = rain_rate * 65000.0 * dt
			step_evap_mg += rain_evap
			if fmod(float(cell["age_s"]), 0.25) < dt or inten <= 0.10:
				if _spawn_steam_puff(cpos + Vector3(0.0, 0.55, 0.0), 0.45):
					step_steam += 1
				if _status_vfx_presenter != null and is_instance_valid(_status_vfx_presenter) and _status_vfx_presenter.has_method("emit_environmental_steam_burst"):
					_status_vfx_presenter.call("emit_environmental_steam_burst", cpos, pre_rain_t, _ambient_temp_c, float(cell["moisture_01"]), _resolve_status_vfx_host())
		else:
			# Wind fans open flames slightly when dry
			var fan_boost: float = clampf(wind_speed * 0.025, 0.0, 0.18) * dt
			inten = clampf(inten + fan_boost, 0.12, 2.6)
			temp_c = clampf(360.0 + inten * 185.0, 260.0, 920.0)
			cell["spread_accum_s"] = float(cell["spread_accum_s"]) + dt * (1.0 + clampf(wind_speed * 0.28, 0.0, 2.2))

			# Check propagation to adjacent flammable destructibles or downwind dry grass
			if inten >= 0.35 and float(cell["spread_accum_s"]) >= FIRE_SPREAD_INTERVAL_S:
				cell["spread_accum_s"] = 0.0
				var target_prop: Dictionary = _find_spread_prop_target(cpos, wind_dir, wind_speed)
				if not target_prop.is_empty():
					spread_targets.append({
						"pos": target_prop["pos"] as Vector3,
						"intensity": clampf(inten * 0.88, 0.55, 1.8),
						"prop_id": str(target_prop["id"]),
					})
				elif _fire_cells.size() + spread_targets.size() < MAX_FIRE_CELLS and fuel_mg > 4500.0:
					var hop_pos: Vector3 = cpos + wind_dir * FIRE_CELL_SIZE_M
					var hop_id: String = _format_fire_cell_id(_quantize_fire_cell(hop_pos))
					if not _fire_cells.has(hop_id) and float(cell["age_s"]) <= 4.0:
						spread_targets.append({
							"pos": hop_pos,
							"intensity": clampf(inten * 0.72, 0.45, 1.4),
							"prop_id": "",
						})

		# Damage linked or adjacent burning flammable props over time
		var lpid: String = str(cell.get("linked_prop_id", ""))
		if not lpid.is_empty() and _props.has(lpid):
			var lprop: Dictionary = _props[lpid] as Dictionary
			if not bool(lprop.get("destroyed", false)) and bool(lprop.get("flammable", false)):
				lprop["hp"] = maxf(0.0, float(lprop["hp"]) - (6.0 * inten * dt))
				if float(lprop["hp"]) <= 0.0:
					_shatter_prop(lprop, cpos, "fire")
				_props[lpid] = lprop

		cell["intensity"] = inten
		cell["fuel_mg"] = fuel_mg
		cell["temp_c"] = temp_c
		cell["heat_radius_m"] = 4.5 + inten * 1.5

		if inten <= 0.08 or temp_c < 140.0 or fuel_mg <= 0.0:
			expired_cells.append(cid)
			if is_raining:
				step_quenched += 1
		else:
			_update_fire_cell_visual(cell, _sim_clock_s)
			_fire_cells[cid] = cell

	for cid: String in expired_cells:
		_remove_fire_cell(cid)

	# Commit double-buffered fire spread wave
	var step_spreads: int = 0
	for st: Dictionary in spread_targets:
		var ig_res: Dictionary = ignite_at(st["pos"] as Vector3, float(st["intensity"]))
		if bool(ig_res.get("ok", false)) and bool(ig_res.get("created", false)):
			step_spreads += 1
			var spid: String = str(st.get("prop_id", ""))
			if not spid.is_empty() and _props.has(spid):
				var sp: Dictionary = _props[spid] as Dictionary
				sp["burning"] = true
				_props[spid] = sp

	_energy_ledger["step_index"] = int(_energy_ledger["step_index"]) + 1
	_energy_ledger["total_heat_released_j"] = float(_energy_ledger["total_heat_released_j"]) + step_heat_j
	_energy_ledger["total_heat_absorbed_j"] = float(_energy_ledger["total_heat_absorbed_j"]) + step_evap_mg * 0.00226
	_energy_ledger["total_fuel_consumed_mg"] = float(_energy_ledger["total_fuel_consumed_mg"]) + step_fuel_mg
	_energy_ledger["total_water_evaporated_mg"] = float(_energy_ledger["total_water_evaporated_mg"]) + step_evap_mg
	_energy_ledger["total_spreads"] = int(_energy_ledger["total_spreads"]) + step_spreads
	_energy_ledger["total_quenched_cells"] = int(_energy_ledger["total_quenched_cells"]) + step_quenched

	# 2. Step rising steam cloud puffs and free expired nodes
	_step_steam_puffs(dt, wind_vec)

	# 3. Step temporary debris shards and free expired nodes
	_step_debris_shards(dt)

	# 4. Step wind-responsive guild ClothRig banners synced to live weather, wind_vec & camera distance
	_step_cloth_banners(dt, norm_weather, wind_vec, is_raining, is_freezing, player_pos)

	# 4b. Step live surface chemistry decay & rain wetting (zero-alloc when idle)
	if is_raining or not _surface_patches.is_empty():
		_step_surface_chemistry(dt, rain_rate, is_raining)

	# 5. Evaluate optional player proximity heat state and sync Burning status to runtime_node
	var summary: Dictionary = _build_step_summary(norm_weather, wind_vec, player_pos, step_spreads, step_quenched, step_steam)
	if runtime_node != null and is_instance_valid(runtime_node):
		var heat_info: Dictionary = summary.get("heat_state", {}) as Dictionary
		var st_id: String = str(heat_info.get("status_id", ""))
		if st_id == "burning":
			_submit_runtime_command(runtime_node, "apply_status", {
				"entity_id": 1,
				"status_id": "burning",
				"duration_ticks": 60,
				"potency": 1.0,
				"source_key": "fire_front_proximity",
			})

	return summary


func query_heat_state(world_pos: Vector3) -> Dictionary:
	var best_dist: float = INF
	var nearest_id: String = ""
	var state_label: String = "Neutral"
	var temp_delta_c: float = 0.0
	var status_id: String = ""

	for raw_cid: Variant in _fire_cells.keys():
		var cell: Dictionary = _fire_cells[str(raw_cid)] as Dictionary
		var d: float = (cell["pos"] as Vector3).distance_to(world_pos)
		if d < best_dist:
			best_dist = d
			nearest_id = str(cell["cell_id"])
			var burn_r: float = float(cell.get("burn_radius_m", 1.65))
			var heat_r: float = float(cell.get("heat_radius_m", 6.0))
			if d <= burn_r:
				state_label = "Burning"
				temp_delta_c = 45.0
				status_id = "burning"
			elif d <= heat_r and state_label != "Burning":
				state_label = "Warm Hearth"
				temp_delta_c = 15.0
				status_id = "warm_meal"

	return {
		"state": state_label,
		"nearest_fire_id": nearest_id,
		"nearest_fire_dist_m": best_dist if best_dist < 1e8 else -1.0,
		"ambient_temp_delta_c": temp_delta_c,
		"status_id": status_id,
		"active_fire_cells": _fire_cells.size(),
	}


func get_destructible_props() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var ids: Array = _props.keys()
	ids.sort()
	for raw_id: Variant in ids:
		var p: Dictionary = _props[str(raw_id)] as Dictionary
		out.append({
			"id": str(p["id"]),
			"kind": str(p["kind"]),
			"district": str(p["district"]),
			"pos": p["pos"] as Vector3,
			"hp": float(p["hp"]),
			"max_hp": float(p["max_hp"]),
			"destroyed": bool(p["destroyed"]),
			"burning": bool(p["burning"]),
			"flammable": bool(p["flammable"]),
			"salvage": (p["salvage"] as Dictionary).duplicate(true),
		})
	return out


func get_active_fire_cells() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var ids: Array = _fire_cells.keys()
	ids.sort()
	for raw_id: Variant in ids:
		var c: Dictionary = _fire_cells[str(raw_id)] as Dictionary
		out.append({
			"cell_id": str(c["cell_id"]),
			"pos": c["pos"] as Vector3,
			"intensity": float(c["intensity"]),
			"temp_c": float(c["temp_c"]),
			"fuel_mg": float(c["fuel_mg"]),
			"moisture_01": float(c["moisture_01"]),
			"heat_radius_m": float(c["heat_radius_m"]),
			"age_s": float(c["age_s"]),
		})
	return out


func get_banner_states() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for b: Dictionary in _cloth_banners:
		out.append({
			"id": str(b["id"]),
			"district": str(b["district"]),
			"label": str(b["label"]),
			"pos": b["pos"] as Vector3,
			"wind_displacement_m": float(b.get("wind_displacement_m", 0.0)),
			"max_stretch_ratio": float(b.get("max_stretch_ratio", 1.0)),
			"pin_drift_m": float(b.get("pin_drift_m", 0.0)),
			"wetness_01": float(b.get("wetness_01", 0.0)),
			"frozen_01": float(b.get("frozen_01", 0.0)),
		})
	return out


func get_runtime_stats() -> Dictionary:
	var intact_props: int = 0
	var destroyed_props: int = 0
	for raw_id: Variant in _props.keys():
		if bool((_props[str(raw_id)] as Dictionary).get("destroyed", false)):
			destroyed_props += 1
		else:
			intact_props += 1
	return {
		"prop_total": _props.size(),
		"prop_intact": intact_props,
		"prop_destroyed": destroyed_props,
		"active_debris_shards": _debris_shards.size(),
		"active_fire_cells": _fire_cells.size(),
		"active_steam_puffs": _steam_puffs.size(),
		"cloth_banner_count": _cloth_banners.size(),
		"claimed_drop_count": _claimed_drop_ids.size(),
		"energy_ledger": _energy_ledger.duplicate(true),
		"fracture_stats": _fracture_stats.duplicate(true),
		"last_weather": _last_weather,
		"sim_clock_s": _sim_clock_s,
	}


func serialize_state_json() -> String:
	var props_arr: Array[Dictionary] = []
	var ids: Array = _props.keys()
	ids.sort()
	for raw_id: Variant in ids:
		var p: Dictionary = _props[str(raw_id)] as Dictionary
		var pv: Vector3 = p["pos"] as Vector3
		props_arr.append({
			"id": str(p["id"]),
			"kind": str(p["kind"]),
			"district": str(p["district"]),
			"pos": [pv.x, pv.y, pv.z],
			"rot_y_deg": float(p["rot_y_deg"]),
			"hp": float(p["hp"]),
			"max_hp": float(p["max_hp"]),
			"destroyed": bool(p["destroyed"]),
			"burning": bool(p["burning"]),
			"salvage": (p["salvage"] as Dictionary).duplicate(true),
		})

	var fires_arr: Array[Dictionary] = []
	var fids: Array = _fire_cells.keys()
	fids.sort()
	for raw_fid: Variant in fids:
		var c: Dictionary = _fire_cells[str(raw_fid)] as Dictionary
		var cv: Vector3 = c["pos"] as Vector3
		fires_arr.append({
			"cell_id": str(c["cell_id"]),
			"pos": [cv.x, cv.y, cv.z],
			"intensity": float(c["intensity"]),
			"temp_c": float(c["temp_c"]),
			"fuel_mg": float(c["fuel_mg"]),
			"moisture_01": float(c["moisture_01"]),
			"age_s": float(c["age_s"]),
			"spread_accum_s": float(c["spread_accum_s"]),
			"linked_prop_id": str(c.get("linked_prop_id", "")),
		})

	var banners_arr: Array[Dictionary] = []
	for b: Dictionary in _cloth_banners:
		var bv: Vector3 = b["pos"] as Vector3
		var bc: Color = b["color"] as Color
		banners_arr.append({
			"id": str(b["id"]),
			"district": str(b["district"]),
			"label": str(b["label"]),
			"pos": [bv.x, bv.y, bv.z],
			"rot_y_deg": float(b["rot_y_deg"]),
			"color": [bc.r, bc.g, bc.b, bc.a],
		})

	var claimed_arr: Array[String] = []
	for ck: Variant in _claimed_drop_ids.keys():
		claimed_arr.append(str(ck))
	claimed_arr.sort()

	var payload: Dictionary = {
		"schema_version": SCHEMA_VERSION,
		"sim_clock_s": _sim_clock_s,
		"edit_rev": _edit_rev,
		"cmd_seq": _cmd_seq,
		"last_weather": _last_weather,
		"last_wind_vec": [_last_wind_vec.x, _last_wind_vec.y, _last_wind_vec.z],
		"props": props_arr,
		"claimed_drop_ids": claimed_arr,
		"fire_cells": fires_arr,
		"banners": banners_arr,
		"energy_ledger": _energy_ledger.duplicate(true),
		"fracture_stats": _fracture_stats.duplicate(true),
	}
	return JSON.stringify(payload)


func restore_state_json(json: String) -> bool:
	if json.strip_edges().is_empty():
		return false
	var parser := JSON.new()
	if parser.parse(json) != OK:
		return false
	var parsed: Variant = parser.data
	if not (parsed is Dictionary):
		return false
	var data: Dictionary = parsed as Dictionary
	if int(data.get("schema_version", -1)) != SCHEMA_VERSION:
		return false
	if not (data.get("props", null) is Array) or not (data.get("fire_cells", null) is Array):
		return false

	clear_runtime()
	_ensure_roots()

	_sim_clock_s = float(data.get("sim_clock_s", 0.0))
	_edit_rev = int(data.get("edit_rev", 0))
	_cmd_seq = int(data.get("cmd_seq", 0))
	_last_weather = str(data.get("last_weather", "clear"))
	_last_wind_vec = _parse_vec3(data.get("last_wind_vec", [1.2, 0.0, 0.4]), Vector3(1.2, 0.0, 0.4))

	if data.get("energy_ledger", null) is Dictionary:
		var el: Dictionary = data["energy_ledger"] as Dictionary
		for k: Variant in _energy_ledger.keys():
			if el.has(k):
				_energy_ledger[k] = el[k]
	if data.get("fracture_stats", null) is Dictionary:
		var fs: Dictionary = data["fracture_stats"] as Dictionary
		for k: Variant in _fracture_stats.keys():
			if fs.has(k):
				_fracture_stats[k] = fs[k]

	var claimed_raw: Array = data.get("claimed_drop_ids", []) as Array
	for cid: Variant in claimed_raw:
		_claimed_drop_ids[str(cid)] = true

	var props_arr: Array = data["props"] as Array
	for item: Variant in props_arr:
		if not (item is Dictionary):
			continue
		var pd: Dictionary = item as Dictionary
		var reg: Dictionary = register_destructible({
			"id": str(pd.get("id", "")),
			"kind": str(pd.get("kind", "wooden_crate")),
			"district": str(pd.get("district", "hydro_mill")),
			"pos": _parse_vec3(pd.get("pos", [0.0, 0.0, 0.0]), Vector3.ZERO),
			"rot_y_deg": float(pd.get("rot_y_deg", 0.0)),
			"hp": float(pd.get("hp", 1.0)),
			"max_hp": float(pd.get("max_hp", 45.0)),
			"destroyed": bool(pd.get("destroyed", false)),
			"salvage": pd.get("salvage", {}) as Dictionary,
		})
		if bool(reg.get("ok", false)) and _props.has(str(pd.get("id", ""))):
			var p_rec: Dictionary = _props[str(pd.get("id", ""))] as Dictionary
			p_rec["burning"] = bool(pd.get("burning", false))
			if not bool(p_rec["destroyed"]) and float(p_rec["hp"]) < float(p_rec["max_hp"]):
				_apply_damage_visual_tint(p_rec)
			_props[str(p_rec["id"])] = p_rec

	var prev_ignitions: int = int(_energy_ledger["total_ignitions"])
	var fires_arr: Array = data["fire_cells"] as Array
	for fitem: Variant in fires_arr:
		if not (fitem is Dictionary):
			continue
		var fd: Dictionary = fitem as Dictionary
		var fpos: Vector3 = _parse_vec3(fd.get("pos", [0.0, 0.0, 0.0]), Vector3.ZERO)
		var finten: float = float(fd.get("intensity", 1.0))
		var ig: Dictionary = ignite_at(fpos, finten)
		if bool(ig.get("ok", false)):
			var fcid: String = str(ig["cell_id"])
			if _fire_cells.has(fcid):
				var cell: Dictionary = _fire_cells[fcid] as Dictionary
				cell["intensity"] = finten
				cell["temp_c"] = float(fd.get("temp_c", cell["temp_c"]))
				cell["fuel_mg"] = float(fd.get("fuel_mg", cell["fuel_mg"]))
				cell["moisture_01"] = float(fd.get("moisture_01", 0.0))
				cell["age_s"] = float(fd.get("age_s", 0.0))
				cell["spread_accum_s"] = float(fd.get("spread_accum_s", 0.0))
				cell["linked_prop_id"] = str(fd.get("linked_prop_id", ""))
				_update_fire_cell_visual(cell, _sim_clock_s)
				_fire_cells[fcid] = cell
	_energy_ledger["total_ignitions"] = prev_ignitions

	var banners_arr: Array = data.get("banners", []) as Array
	for bitem: Variant in banners_arr:
		if not (bitem is Dictionary):
			continue
		var bd: Dictionary = bitem as Dictionary
		var col_arr: Array = bd.get("color", [0.6, 0.2, 0.2, 1.0]) as Array
		var col := Color(
			float(col_arr[0]) if col_arr.size() > 0 else 0.6,
			float(col_arr[1]) if col_arr.size() > 1 else 0.2,
			float(col_arr[2]) if col_arr.size() > 2 else 0.2,
			float(col_arr[3]) if col_arr.size() > 3 else 1.0
		)
		attach_guild_banner(
			str(bd.get("id", "banner_restored")),
			str(bd.get("district", "hydro_mill")),
			_parse_vec3(bd.get("pos", [0.0, 0.0, 0.0]), Vector3.ZERO),
			float(bd.get("rot_y_deg", 0.0)),
			col,
			str(bd.get("label", ""))
		)

	return true


func clear_runtime() -> void:
	# 1. Release all ClothRig guild banners (0 RID / 0 orphan mesh leaks)
	for b: Dictionary in _cloth_banners:
		var rig: ClothRig = b.get("rig", null) as ClothRig
		if rig != null and is_instance_valid(rig):
			if rig._mesh_instance != null and is_instance_valid(rig._mesh_instance):
				rig._mesh_instance.material_override = null
			rig.unequip_and_release(null, null)
			if rig.get_parent() != null:
				rig.get_parent().remove_child(rig)
			rig.free()
		var pole: Node3D = b.get("pole_node", null) as Node3D
		if pole != null and is_instance_valid(pole):
			if pole.get_parent() != null:
				pole.get_parent().remove_child(pole)
			pole.free()
	_cloth_banners.clear()

	# 2. Free all active fire cells
	for raw_cid: Variant in _fire_cells.keys():
		var cell: Dictionary = _fire_cells[str(raw_cid)] as Dictionary
		var fnode: Node3D = cell.get("node", null) as Node3D
		if fnode != null and is_instance_valid(fnode):
			if fnode.get_parent() != null:
				fnode.get_parent().remove_child(fnode)
			fnode.free()
	_fire_cells.clear()

	# 3. Free all steam puffs
	for puff: Dictionary in _steam_puffs:
		var snode: MeshInstance3D = puff.get("node", null) as MeshInstance3D
		if snode != null and is_instance_valid(snode):
			snode.material_override = null
			if snode.get_parent() != null:
				snode.get_parent().remove_child(snode)
			snode.free()
	_steam_puffs.clear()

	# 4. Free all temporary debris shards
	for shard: Dictionary in _debris_shards:
		var dnode: Node3D = shard.get("node", null) as Node3D
		if dnode != null and is_instance_valid(dnode):
			if dnode.get_parent() != null:
				dnode.get_parent().remove_child(dnode)
			dnode.free()
	_debris_shards.clear()

	# 5. Free all destructible props
	for raw_pid: Variant in _props.keys():
		var prop: Dictionary = _props[str(raw_pid)] as Dictionary
		var pnode: Node3D = prop.get("node", null) as Node3D
		if pnode != null and is_instance_valid(pnode):
			if pnode.get_parent() != null:
				pnode.get_parent().remove_child(pnode)
			pnode.free()
	_props.clear()
	_claimed_drop_ids.clear()
	_keepout_zones.clear()
	_surface_patches.clear()
	_status_vfx_presenter = null
	_status_vfx_host = null

	# 6. Free root containers
	var roots: Array[Node3D] = [_banners_root, _steam_root, _fire_root, _debris_root, _props_root]
	for r: Node3D in roots:
		if r != null and is_instance_valid(r):
			if r.get_parent() == self:
				remove_child(r)
			r.free()
	_props_root = null
	_debris_root = null
	_fire_root = null
	_steam_root = null
	_banners_root = null

	_shared_materials.clear()
	_vfx_pool = null
	_sim_clock_s = 0.0
	_edit_rev = 0
	_cmd_seq = 0
	_steam_seq = 0
	_debris_seq = 0
	_energy_ledger = {
		"step_index": 0,
		"total_heat_released_j": 0.0,
		"total_heat_absorbed_j": 0.0,
		"total_fuel_consumed_mg": 0.0,
		"total_water_evaporated_mg": 0.0,
		"total_ignitions": 0,
		"total_spreads": 0,
		"total_quenched_cells": 0,
		"total_steam_puffs_spawned": 0,
	}
	_fracture_stats = {
		"total_shattered_props": 0,
		"total_removed_voxels": 0,
		"total_debris_voxels": 0,
		"total_rubble_voxels": 0,
		"total_salvaged_voxels": 0,
		"total_salvage_awarded": {},
	}


func get_resource_audit() -> Dictionary:
	return {
		"prop_nodes": _props_root.get_child_count() if (_props_root != null and is_instance_valid(_props_root)) else 0,
		"debris_nodes": _debris_root.get_child_count() if (_debris_root != null and is_instance_valid(_debris_root)) else 0,
		"fire_nodes": _fire_root.get_child_count() if (_fire_root != null and is_instance_valid(_fire_root)) else 0,
		"steam_nodes": _steam_root.get_child_count() if (_steam_root != null and is_instance_valid(_steam_root)) else 0,
		"banner_nodes": _banners_root.get_child_count() if (_banners_root != null and is_instance_valid(_banners_root)) else 0,
		"shared_materials": _shared_materials.size(),
		"tracked_banners": _cloth_banners.size(),
		"tracked_fires": _fire_cells.size(),
	}


func _ensure_roots() -> void:
	if _props_root == null or not is_instance_valid(_props_root):
		_props_root = Node3D.new()
		_props_root.name = "DestructibleWorldProps"
		add_child(_props_root)
	if _debris_root == null or not is_instance_valid(_debris_root):
		_debris_root = Node3D.new()
		_debris_root.name = "ShatterDebrisShards"
		add_child(_debris_root)
	if _fire_root == null or not is_instance_valid(_fire_root):
		_fire_root = Node3D.new()
		_fire_root.name = "LiveFireFrontCells"
		add_child(_fire_root)
	if _steam_root == null or not is_instance_valid(_steam_root):
		_steam_root = Node3D.new()
		_steam_root.name = "SteamCloudPuffs"
		add_child(_steam_root)
	if _banners_root == null or not is_instance_valid(_banners_root):
		_banners_root = Node3D.new()
		_banners_root.name = "GuildClothBanners"
		add_child(_banners_root)


func _build_keepout_zones(world_layout: Dictionary) -> void:
	_keepout_zones.clear()
	if world_layout.is_empty():
		return

	var landmarks_val: Variant = world_layout.get("landmarks", {})
	if landmarks_val is Dictionary:
		for lid: Variant in (landmarks_val as Dictionary).keys():
			var lm: Variant = (landmarks_val as Dictionary)[lid]
			if lm is Dictionary:
				var lpos: Vector3 = _parse_vec3((lm as Dictionary).get("pos", (lm as Dictionary).get("godot_pos", Vector3.ZERO)), Vector3.ZERO)
				var env: Vector3 = _parse_vec3((lm as Dictionary).get("envelope_m", Vector3(20.0, 12.0, 20.0)), Vector3(20.0, 12.0, 20.0))
				_keepout_zones.append({
					"kind": "box",
					"pos": lpos,
					"half_x": env.x * 0.5 + 1.0,
					"half_z": env.z * 0.5 + 1.0,
				})
	elif landmarks_val is Array:
		for lm_raw: Variant in (landmarks_val as Array):
			if lm_raw is Dictionary:
				var lm: Dictionary = lm_raw as Dictionary
				var lpos: Vector3 = _parse_vec3(lm.get("godot_pos", lm.get("pos", Vector3.ZERO)), Vector3.ZERO)
				var env: Vector3 = _parse_vec3(lm.get("envelope_m", Vector3(20.0, 12.0, 20.0)), Vector3(20.0, 12.0, 20.0))
				_keepout_zones.append({
					"kind": "box",
					"pos": lpos,
					"half_x": env.x * 0.5 + 1.0,
					"half_z": env.z * 0.5 + 1.0,
				})

	var npc_stations: Variant = world_layout.get("npc_stations", [])
	if npc_stations is Array:
		for n_raw: Variant in (npc_stations as Array):
			if n_raw is Dictionary:
				var npos: Vector3 = _parse_vec3((n_raw as Dictionary).get("pos", Vector3.ZERO), Vector3.ZERO)
				_keepout_zones.append({"kind": "circle", "pos": npos, "radius": 2.4})

	var spawns: Variant = world_layout.get("district_spawns", {})
	if spawns is Dictionary:
		for sk: Variant in (spawns as Dictionary).keys():
			var sv: Variant = (spawns as Dictionary)[sk]
			var spos: Vector3 = _parse_vec3(sv.get("pos", Vector3.ZERO) if sv is Dictionary else sv, Vector3.ZERO)
			_keepout_zones.append({"kind": "circle", "pos": spos, "radius": 2.4})


func _resolve_clear_position(candidate: Vector3, prop_radius: float) -> Vector3:
	if _keepout_zones.is_empty():
		return candidate
	var pos: Vector3 = candidate
	for _attempt: int in range(6):
		var blocked: bool = false
		for kz: Dictionary in _keepout_zones:
			var kpos: Vector3 = kz["pos"] as Vector3
			if absf(kpos.y - pos.y) > 8.0:
				continue
			if str(kz["kind"]) == "box":
				var hx: float = float(kz["half_x"]) + prop_radius
				var hz: float = float(kz["half_z"]) + prop_radius
				var dx: float = pos.x - kpos.x
				var dz: float = pos.z - kpos.z
				if absf(dx) < hx and absf(dz) < hz:
					blocked = true
					if (hx - absf(dx)) <= (hz - absf(dz)):
						pos.x = kpos.x + (hx + 0.5 if dx >= 0.0 else -(hx + 0.5))
					else:
						pos.z = kpos.z + (hz + 0.5 if dz >= 0.0 else -(hz + 0.5))
			else:
				var min_r: float = float(kz["radius"]) + prop_radius
				var d2 := Vector2(pos.x - kpos.x, pos.z - kpos.z)
				if d2.length() < min_r:
					blocked = true
					var push_dir: Vector2 = d2.normalized() if d2.length_squared() > 1e-4 else Vector2(1.0, 0.0)
					pos.x = kpos.x + push_dir.x * (min_r + 0.5)
					pos.z = kpos.z + push_dir.y * (min_r + 0.5)
		if not blocked:
			break
	return pos


func _remap_fallback_prop_pos(prop_id: String, district: String, default_pos: Vector3, spawns: Dictionary) -> Vector3:
	var base: Vector3 = _parse_vec3(spawns.get(district, Vector3.ZERO), Vector3.ZERO)
	var h: int = absi(prop_id.hash())
	var ox: float = 5.0 + float(h % 7) * 2.2
	var oz: float = -4.0 - float((h / 7) % 5) * 2.2
	return Vector3(base.x + ox, maxf(0.0, base.y - 1.4), base.z + oz) if base != Vector3.ZERO else default_pos


func _build_destructible_prop_node(
	prop_id: String,
	kind: String,
	arch: Dictionary,
	world_pos: Vector3,
	rot_y_deg: float
) -> Node3D:
	var root_n := Node3D.new()
	root_n.name = "Prop_" + prop_id
	root_n.position = world_pos
	root_n.rotation_degrees = Vector3(0.0, rot_y_deg, 0.0)

	var pri_mat: StandardMaterial3D = _get_or_create_material("prop_pri_" + kind, arch["color_primary"] as Color, 0.84, 0.05)
	var acc_mat: StandardMaterial3D = _get_or_create_material(
		"prop_acc_" + kind,
		arch["color_accent"] as Color,
		0.45 if kind in ["copper_vein", "iron_vein", "wooden_crate"] else 0.88,
		0.72 if kind in ["copper_vein", "iron_vein"] else 0.12
	)
	var sz: Vector3 = arch["size"] as Vector3

	match kind:
		"wooden_crate":
			_add_box_part(root_n, "CrateBody", Vector3(0.0, sz.y * 0.5, 0.0), sz * 0.92, pri_mat)
			_add_box_part(root_n, "TopBand", Vector3(0.0, sz.y * 0.86, 0.0), Vector3(sz.x, 0.10, sz.z), acc_mat)
			_add_box_part(root_n, "BaseBand", Vector3(0.0, sz.y * 0.14, 0.0), Vector3(sz.x, 0.10, sz.z), acc_mat)
		"dry_brush":
			_add_box_part(root_n, "BrushBase", Vector3(0.0, 0.24, 0.0), Vector3(1.25, 0.42, 1.15), pri_mat)
			var twig_a: MeshInstance3D = _add_box_part(root_n, "TwigBundleA", Vector3(0.18, 0.44, 0.10), Vector3(1.10, 0.34, 0.48), acc_mat)
			twig_a.rotation_degrees = Vector3(12.0, 32.0, -8.0)
			var twig_b: MeshInstance3D = _add_box_part(root_n, "TwigBundleB", Vector3(-0.20, 0.48, -0.14), Vector3(0.95, 0.32, 0.44), pri_mat)
			twig_b.rotation_degrees = Vector3(-10.0, -40.0, 14.0)
		"ruin_pillar":
			_add_box_part(root_n, "Plinth", Vector3(0.0, 0.20, 0.0), Vector3(1.18, 0.40, 1.18), pri_mat)
			_add_box_part(root_n, "Shaft", Vector3(0.0, 1.38, 0.0), Vector3(0.78, 1.98, 0.78), pri_mat)
			_add_box_part(root_n, "Capital", Vector3(0.0, 2.52, 0.0), Vector3(1.06, 0.32, 1.06), acc_mat)
		"copper_vein", "iron_vein":
			_add_box_part(root_n, "RockMatrix", Vector3(0.0, 0.46, 0.0), Vector3(sz.x * 0.92, 0.90, sz.z * 0.88), pri_mat)
			var seam_a: MeshInstance3D = _add_box_part(root_n, "OreSeamA", Vector3(0.28, 0.84, 0.18), Vector3(0.44, 0.48, 0.40), acc_mat)
			seam_a.rotation_degrees = Vector3(18.0, 28.0, -14.0)
			var seam_b: MeshInstance3D = _add_box_part(root_n, "OreSeamB", Vector3(-0.30, 0.72, -0.22), Vector3(0.38, 0.52, 0.36), acc_mat)
			seam_b.rotation_degrees = Vector3(-15.0, -34.0, 20.0)

	# Interactable metadata + StaticBody3D collider for InteractionRay & Jolt collision
	var label: String = str(arch["label"])
	var hint: String = str(arch["hint"])
	root_n.set_meta("interactable_id", prop_id)
	root_n.set_meta("interactable_kind", "destructible_" + kind)
	root_n.set_meta("interactable_label", label)
	root_n.set_meta("interactable_hint", hint)

	var body := StaticBody3D.new()
	body.name = "PropCollider"
	body.set_meta("interactable_id", prop_id)
	body.set_meta("interactable_kind", "destructible_" + kind)
	body.set_meta("interactable_label", label)
	body.set_meta("interactable_hint", hint)
	var col := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = sz
	col.shape = shape
	col.position = Vector3(0.0, sz.y * 0.5, 0.0)
	body.add_child(col)
	root_n.add_child(body)

	return root_n


func _make_chamfered_box_array_mesh(size: Vector3, bevel: float = 0.025) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var hx: float = size.x * 0.5
	var hy: float = size.y * 0.5
	var hz: float = size.z * 0.5
	var b: float = clampf(bevel, 0.0, minf(hx, minf(hy, hz)) * 0.25)
	var tx: float = maxf(0.005, hx - b)
	var tz: float = maxf(0.005, hz - b)
	var c0 := Vector3(-hx, -hy, -hz)
	var c1 := Vector3(hx, -hy, -hz)
	var c2 := Vector3(hx, -hy, hz)
	var c3 := Vector3(-hx, -hy, hz)
	var t0 := Vector3(-tx, hy, -tz)
	var t1 := Vector3(tx, hy, -tz)
	var t2 := Vector3(tx, hy, tz)
	var t3 := Vector3(-tx, hy, tz)
	var q := func(a: Vector3, bp: Vector3, c: Vector3, d: Vector3) -> void:
		st.set_uv(Vector2(0.0, 0.0)); st.add_vertex(a)
		st.set_uv(Vector2(1.0, 0.0)); st.add_vertex(bp)
		st.set_uv(Vector2(1.0, 1.0)); st.add_vertex(c)
		st.set_uv(Vector2(0.0, 0.0)); st.add_vertex(a)
		st.set_uv(Vector2(1.0, 1.0)); st.add_vertex(c)
		st.set_uv(Vector2(0.0, 1.0)); st.add_vertex(d)
	q.call(t0, t1, t2, t3)
	q.call(c3, c2, c1, c0)
	q.call(c0, c1, t1, t0)
	q.call(c2, c3, t3, t2)
	q.call(c3, c0, t0, t3)
	q.call(c1, c2, t2, t1)
	st.generate_normals()
	return st.commit()


func _make_tapered_pole_array_mesh(top_r: float, bot_r: float, height: float, segs: int = 10) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var n: int = maxi(6, segs)
	var hy: float = height * 0.5
	for i: int in range(n):
		var a0: float = TAU * float(i) / float(n)
		var a1: float = TAU * float(i + 1) / float(n)
		var b0 := Vector3(cos(a0) * bot_r, -hy, sin(a0) * bot_r)
		var b1 := Vector3(cos(a1) * bot_r, -hy, sin(a1) * bot_r)
		var t0 := Vector3(cos(a0) * top_r, hy, sin(a0) * top_r)
		var t1 := Vector3(cos(a1) * top_r, hy, sin(a1) * top_r)
		st.add_vertex(b0); st.add_vertex(b1); st.add_vertex(t1)
		st.add_vertex(b0); st.add_vertex(t1); st.add_vertex(t0)
		st.add_vertex(Vector3(0.0, hy, 0.0)); st.add_vertex(t0); st.add_vertex(t1)
		st.add_vertex(Vector3(0.0, -hy, 0.0)); st.add_vertex(b1); st.add_vertex(b0)
	st.generate_normals()
	return st.commit()


func _make_soft_puff_array_mesh(rx: float, ry: float, rz: float, rings: int = 5, segs: int = 10) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for r: int in range(rings):
		var p0: float = -PI * 0.5 + PI * float(r) / float(rings)
		var p1: float = -PI * 0.5 + PI * float(r + 1) / float(rings)
		for s: int in range(segs):
			var t0: float = TAU * float(s) / float(segs)
			var t1: float = TAU * float(s + 1) / float(segs)
			var v00 := Vector3(cos(p0) * cos(t0) * rx, sin(p0) * ry, cos(p0) * sin(t0) * rz)
			var v10 := Vector3(cos(p0) * cos(t1) * rx, sin(p0) * ry, cos(p0) * sin(t1) * rz)
			var v01 := Vector3(cos(p1) * cos(t0) * rx, sin(p1) * ry, cos(p1) * sin(t0) * rz)
			var v11 := Vector3(cos(p1) * cos(t1) * rx, sin(p1) * ry, cos(p1) * sin(t1) * rz)
			if r > 0:
				st.add_vertex(v00); st.add_vertex(v10); st.add_vertex(v11)
			if r < rings - 1:
				st.add_vertex(v00); st.add_vertex(v11); st.add_vertex(v01)
	st.generate_normals()
	return st.commit()


func _add_box_part(parent_node: Node3D, part_name: String, pos: Vector3, size: Vector3, mat: StandardMaterial3D) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.name = part_name
	mi.mesh = _make_chamfered_box_array_mesh(size, 0.025)
	mi.position = pos
	mi.material_override = mat
	parent_node.add_child(mi)
	return mi


func _apply_damage_visual_tint(prop: Dictionary) -> void:
	var pnode: Node3D = prop.get("node", null) as Node3D
	if pnode == null or not is_instance_valid(pnode):
		return
	var hp_ratio: float = clampf(float(prop["hp"]) / maxf(float(prop["max_hp"]), 1.0), 0.15, 1.0)
	pnode.scale = Vector3(1.0, 0.85 + 0.15 * hp_ratio, 1.0)


func _shatter_prop(prop: Dictionary, impact_origin: Vector3, element: String) -> Dictionary:
	var pid: String = str(prop["id"])
	if bool(prop.get("destroyed", false)):
		return {"debris_spawned": 0, "salvage_loot": {}}

	prop["destroyed"] = true
	prop["hp"] = 0.0
	_edit_rev += 1

	# Free intact visual & collider cleanly so 0 orphans remain
	var pnode: Node3D = prop.get("node", null) as Node3D
	if pnode != null and is_instance_valid(pnode):
		if pnode.get_parent() != null:
			pnode.get_parent().remove_child(pnode)
		pnode.free()
	prop["node"] = null

	var ppos: Vector3 = prop["pos"] as Vector3
	var kind: String = str(prop["kind"])
	var arch: Dictionary = PROP_ARCHETYPES[kind] as Dictionary
	var mat_id: int = int(prop["material_id"])
	var total_voxels: int = int(prop.get("voxel_count", 32))
	var chunk_count: int = int(prop.get("debris_chunks", 3))
	var splinter_count: int = int(prop.get("rubble_splinters", 4))

	# Exact voxel conservation partition (aligned with rust/seed_core/src/fracture.rs)
	var salvaged_voxels: int = maxi(4, int(round(float(total_voxels) * 0.35)))
	var debris_voxels: int = maxi(chunk_count * 4, int(round(float(total_voxels) * 0.45)))
	var rubble_voxels: int = maxi(0, total_voxels - salvaged_voxels - debris_voxels)
	if salvaged_voxels + debris_voxels + rubble_voxels != total_voxels:
		salvaged_voxels = total_voxels - debris_voxels - rubble_voxels

	var spawned: int = 0
	var out_dir: Vector3 = (ppos - impact_origin)
	out_dir.y = 0.0
	if out_dir.length_squared() < 1e-4:
		out_dir = Vector3(1.0, 0.0, 0.0)
	else:
		out_dir = out_dir.normalized()

	var shard_mat: StandardMaterial3D = _get_or_create_material("prop_pri_" + kind, arch["color_primary"] as Color, 0.85, 0.08)
	var accent_mat: StandardMaterial3D = _get_or_create_material("prop_acc_" + kind, arch["color_accent"] as Color, 0.55, 0.45)

	# Spawn rigid Jolt physics debris chunks
	for idx: int in range(chunk_count):
		var angle: float = (TAU * float(idx)) / float(maxi(chunk_count, 1))
		var radial := Vector3(cos(angle), 0.0, sin(angle))
		var spawn_p: Vector3 = ppos + Vector3(radial.x * 0.32, 0.48 + float(idx) * 0.14, radial.z * 0.32)
		var vel: Vector3 = (radial * 2.4 + out_dir * 1.4 + Vector3(0.0, 2.8 + float(idx) * 0.35, 0.0))
		if _spawn_debris_shard(spawn_p, Vector3(0.32, 0.28, 0.32), vel, shard_mat, mat_id, true, maxi(1, debris_voxels / maxi(chunk_count, 1))):
			spawned += 1

	# Spawn lightweight cosmetic voxel splinters (zero Jolt body overhead)
	for sidx: int in range(splinter_count):
		var angle_s: float = (TAU * (float(sidx) + 0.5)) / float(maxi(splinter_count, 1))
		var radial_s := Vector3(cos(angle_s), 0.0, sin(angle_s))
		var spawn_s: Vector3 = ppos + Vector3(radial_s.x * 0.25, 0.35, radial_s.z * 0.25)
		var vel_s: Vector3 = radial_s * 3.1 + Vector3(0.0, 3.4, 0.0)
		var use_mat: StandardMaterial3D = accent_mat if (sidx % 2 == 0) else shard_mat
		if _spawn_debris_shard(spawn_s, Vector3(0.14, 0.14, 0.14), vel_s, use_mat, mat_id, false, maxi(1, rubble_voxels / maxi(splinter_count, 1))):
			spawned += 1

	# Idempotent drop guard (aligned with FractureDropGuard in rust/seed_core/src/fracture.rs)
	var awarded: Dictionary = {}
	if not _claimed_drop_ids.has(pid):
		_claimed_drop_ids[pid] = true
		var salvage_tbl: Dictionary = prop.get("salvage", {}) as Dictionary
		var awarded_totals: Dictionary = _fracture_stats["total_salvage_awarded"] as Dictionary
		for item_k: Variant in salvage_tbl.keys():
			var ik: String = str(item_k)
			var qty: int = int(salvage_tbl[item_k])
			if element == "fire" and ik == "timber" and qty > 1:
				# Fire chars 1 piece when wood burns to ash, preserving >= 1 timber salvage
				qty = maxi(1, qty - 1)
			awarded[ik] = qty
			awarded_totals[ik] = int(awarded_totals.get(ik, 0)) + qty
		_fracture_stats["total_salvage_awarded"] = awarded_totals
		_fracture_stats["total_shattered_props"] = int(_fracture_stats["total_shattered_props"]) + 1
		_fracture_stats["total_removed_voxels"] = int(_fracture_stats["total_removed_voxels"]) + total_voxels
		_fracture_stats["total_debris_voxels"] = int(_fracture_stats["total_debris_voxels"]) + debris_voxels
		_fracture_stats["total_rubble_voxels"] = int(_fracture_stats["total_rubble_voxels"]) + rubble_voxels
		_fracture_stats["total_salvaged_voxels"] = int(_fracture_stats["total_salvaged_voxels"]) + salvaged_voxels

	return {
		"debris_spawned": spawned,
		"salvage_loot": awarded,
		"removed_voxels": total_voxels,
		"conserved": (debris_voxels + rubble_voxels + salvaged_voxels == total_voxels),
	}


func _spawn_debris_shard(
	world_pos: Vector3,
	size: Vector3,
	initial_vel: Vector3,
	mat: StandardMaterial3D,
	material_id: int,
	as_rigid: bool,
	voxel_share: int
) -> bool:
	_ensure_roots()
	while _debris_shards.size() >= MAX_DEBRIS_SHARDS:
		var oldest: Dictionary = _debris_shards.pop_front() as Dictionary
		var onode: Node3D = oldest.get("node", null) as Node3D
		if onode != null and is_instance_valid(onode):
			if onode.get_parent() != null:
				onode.get_parent().remove_child(onode)
			onode.free()

	_debris_seq += 1
	var shard_node: Node3D = null
	if as_rigid:
		var rb := RigidBody3D.new()
		rb.name = "DebrisRigid_%d" % _debris_seq
		rb.mass = 2.4 if material_id == MAT_WOOD else 8.5
		rb.can_sleep = true
		rb.position = world_pos
		rb.linear_velocity = initial_vel
		var col := CollisionShape3D.new()
		var box_s := BoxShape3D.new()
		box_s.size = size
		col.shape = box_s
		rb.add_child(col)
		var mi := MeshInstance3D.new()
		mi.mesh = _make_chamfered_box_array_mesh(size, 0.018)
		mi.material_override = mat
		rb.add_child(mi)
		_debris_root.add_child(rb)
		shard_node = rb
	else:
		var mi := MeshInstance3D.new()
		mi.name = "DebrisSplinter_%d" % _debris_seq
		mi.mesh = _make_chamfered_box_array_mesh(size, 0.012)
		mi.position = world_pos
		mi.material_override = mat
		_debris_root.add_child(mi)
		shard_node = mi

	_debris_shards.append({
		"node": shard_node,
		"is_rigid": as_rigid,
		"velocity": initial_vel,
		"floor_y": world_pos.y - 0.35,
		"age_s": 0.0,
		"lifetime_s": DEFAULT_DEBRIS_LIFETIME_S if as_rigid else DEFAULT_DEBRIS_LIFETIME_S * 0.65,
		"material_id": material_id,
		"voxels": voxel_share,
	})
	return true


func _step_debris_shards(dt: float) -> void:
	var alive: Array[Dictionary] = []
	for shard: Dictionary in _debris_shards:
		var dnode: Node3D = shard.get("node", null) as Node3D
		if dnode == null or not is_instance_valid(dnode):
			continue
		var age: float = float(shard["age_s"]) + dt
		shard["age_s"] = age
		if age >= float(shard["lifetime_s"]):
			if dnode.get_parent() != null:
				dnode.get_parent().remove_child(dnode)
			dnode.free()
			continue
		if not bool(shard["is_rigid"]):
			var vel: Vector3 = shard["velocity"] as Vector3
			vel.y -= 9.81 * dt
			var next_p: Vector3 = dnode.position + vel * dt
			var floor_y: float = float(shard["floor_y"])
			if next_p.y < floor_y:
				next_p.y = floor_y
				vel.y = absf(vel.y) * 0.25
				vel.x *= 0.65
				vel.z *= 0.65
			dnode.position = next_p
			dnode.rotation += Vector3(2.4, 3.1, 1.8) * dt
			shard["velocity"] = vel
		alive.append(shard)
	_debris_shards = alive


func _build_fire_cell_visual(cell_id: String, world_pos: Vector3, intensity: float) -> Dictionary:
	var root_n := Node3D.new()
	root_n.name = "FireCell_" + cell_id
	root_n.position = world_pos

	var ember_mat: StandardMaterial3D = _get_or_create_emissive_material(
		"fire_ember_bed",
		Color(0.86, 0.22, 0.05, 1.0),
		Color(1.0, 0.34, 0.06, 1.0),
		2.2
	)
	var flame_mat: StandardMaterial3D = _get_or_create_emissive_material(
		"fire_flame_core",
		Color(1.0, 0.62, 0.14, 0.92),
		Color(1.0, 0.56, 0.10, 1.0),
		3.4
	)

	var ember := MeshInstance3D.new()
	ember.name = "EmberBed"
	ember.mesh = _make_chamfered_box_array_mesh(Vector3(0.88, 0.14, 0.88), 0.02)
	ember.position = Vector3(0.0, 0.07, 0.0)
	ember.material_override = ember_mat
	root_n.add_child(ember)

	var flame := MeshInstance3D.new()
	flame.name = "FlameTongue"
	flame.mesh = _make_tapered_pole_array_mesh(0.06, 0.36, 0.92, 10)
	flame.position = Vector3(0.0, 0.52, 0.0)
	flame.scale = Vector3.ONE * clampf(0.65 + intensity * 0.40, 0.5, 1.9)
	flame.material_override = flame_mat
	root_n.add_child(flame)

	var light := OmniLight3D.new()
	light.name = "FireHeatLight"
	light.position = Vector3(0.0, 1.05, 0.0)
	light.light_color = Color(1.0, 0.54, 0.18, 1.0)
	light.omni_range = 4.5 + intensity * 1.5
	light.light_energy = 1.2 + intensity * 1.4
	root_n.add_child(light)

	return {
		"root": root_n,
		"ember_mesh": ember,
		"flame_mesh": flame,
		"light": light,
	}


func _update_fire_cell_visual(cell: Dictionary, clock_s: float) -> void:
	var inten: float = float(cell.get("intensity", 1.0))
	var phase: float = clock_s * 9.5 + float(str(cell["cell_id"]).hash() % 17)
	var flicker: float = 0.88 + 0.16 * sin(phase)
	var fl: MeshInstance3D = cell.get("flame_mesh", null) as MeshInstance3D
	if fl != null and is_instance_valid(fl):
		var sx: float = clampf(0.55 + inten * 0.35, 0.35, 1.8)
		var sy: float = clampf((0.60 + inten * 0.45) * flicker, 0.35, 2.2)
		fl.scale = Vector3(sx, sy, sx)
	var lg: OmniLight3D = cell.get("light", null) as OmniLight3D
	if lg != null and is_instance_valid(lg):
		lg.light_energy = maxf(0.2, (1.1 + inten * 1.45) * flicker)
		lg.omni_range = float(cell.get("heat_radius_m", 6.0))


func _remove_fire_cell(cell_id: String) -> void:
	if not _fire_cells.has(cell_id):
		return
	var cell: Dictionary = _fire_cells[cell_id] as Dictionary
	var fnode: Node3D = cell.get("node", null) as Node3D
	if fnode != null and is_instance_valid(fnode):
		if fnode.get_parent() != null:
			fnode.get_parent().remove_child(fnode)
		fnode.free()
	_fire_cells.erase(cell_id)


func _spawn_steam_puff(world_pos: Vector3, base_scale: float = 0.48) -> bool:
	_ensure_roots()
	while _steam_puffs.size() >= MAX_STEAM_PUFFS:
		var old_p: Dictionary = _steam_puffs.pop_front() as Dictionary
		var old_n: MeshInstance3D = old_p.get("node", null) as MeshInstance3D
		if old_n != null and is_instance_valid(old_n):
			old_n.material_override = null
			if old_n.get_parent() != null:
				old_n.get_parent().remove_child(old_n)
			old_n.free()

	_steam_seq += 1
	var puff_node := MeshInstance3D.new()
	puff_node.name = "SteamPuff_%d" % _steam_seq
	puff_node.mesh = _make_soft_puff_array_mesh(0.38, 0.36, 0.38, 5, 10)
	puff_node.position = world_pos
	puff_node.scale = Vector3.ONE * clampf(base_scale, 0.25, 1.4)

	var smat := StandardMaterial3D.new()
	smat.albedo_color = Color(0.92, 0.95, 0.98, 0.62)
	smat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	smat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	puff_node.material_override = smat
	_steam_root.add_child(puff_node)

	if _vfx_pool != null and is_instance_valid(_vfx_pool):
		_vfx_pool.spawn_routed_effect("steam", world_pos, Vector3.UP, Vector3.UP * 1.6, 1.0, 60, -1)

	_steam_puffs.append({
		"node": puff_node,
		"mat": smat,
		"velocity": Vector3(0.0, 1.65, 0.0),
		"age_s": 0.0,
		"lifetime_s": DEFAULT_STEAM_LIFETIME_S,
		"base_scale": base_scale,
	})
	_energy_ledger["total_steam_puffs_spawned"] = int(_energy_ledger["total_steam_puffs_spawned"]) + 1
	return true


func _step_steam_puffs(dt: float, wind_vec: Vector3) -> void:
	var alive: Array[Dictionary] = []
	for puff: Dictionary in _steam_puffs:
		var snode: MeshInstance3D = puff.get("node", null) as MeshInstance3D
		if snode == null or not is_instance_valid(snode):
			continue
		var age: float = float(puff["age_s"]) + dt
		var life: float = float(puff["lifetime_s"])
		puff["age_s"] = age
		if age >= life:
			snode.material_override = null
			if snode.get_parent() != null:
				snode.get_parent().remove_child(snode)
			snode.free()
			continue
		var t: float = clampf(age / maxf(life, 0.01), 0.0, 1.0)
		var drift: Vector3 = (puff["velocity"] as Vector3) + Vector3(wind_vec.x * 0.22, 0.0, wind_vec.z * 0.22)
		snode.position += drift * dt
		var grow: float = float(puff["base_scale"]) * (1.0 + t * 1.45)
		snode.scale = Vector3(grow, grow * 0.92, grow)
		var smat: StandardMaterial3D = puff.get("mat", null) as StandardMaterial3D
		if smat != null:
			smat.albedo_color = Color(0.92, 0.95, 0.98, 0.62 * (1.0 - t))
		alive.append(puff)
	_steam_puffs = alive


func _step_cloth_banners(
	dt: float,
	norm_weather: String,
	wind_vec: Vector3,
	is_raining: bool,
	is_freezing: bool,
	player_pos: Vector3 = Vector3(1e9, 1e9, 1e9)
) -> void:
	var wet_01: float = 0.78 if is_raining else 0.0
	var frz_01: float = 0.72 if is_freezing else 0.0
	var gust_mul: float = 1.65 if norm_weather in ["storm", "ash_storm", "blizzard"] else 1.0
	var gust_wave := Vector3(
		sin(_sim_clock_s * 2.4) * 1.35,
		cos(_sim_clock_s * 1.7) * 0.25,
		cos(_sim_clock_s * 2.1) * 1.15
	) * gust_mul
	var eff_wind: Vector3 = wind_vec * gust_mul + gust_wave

	var has_ref_pos: bool = player_pos.length_squared() < 1e14
	var ref_pos: Vector3 = player_pos
	if not has_ref_pos and is_inside_tree():
		var vp: Viewport = get_viewport()
		if vp != null:
			var cam: Camera3D = vp.get_camera_3d()
			if cam != null and is_instance_valid(cam):
				has_ref_pos = true
				ref_pos = cam.global_position

	for i: int in range(_cloth_banners.size()):
		var b: Dictionary = _cloth_banners[i]
		var rig: ClothRig = b.get("rig", null) as ClothRig
		if rig == null or not is_instance_valid(rig):
			continue
		b["wetness_01"] = wet_01
		b["frozen_01"] = frz_01

		var bpos: Vector3 = b["pos"] as Vector3
		var dist: float = bpos.distance_to(ref_pos) if has_ref_pos else 0.0
		var is_far: bool = has_ref_pos and dist > BANNER_NEAR_DIST_M

		# Disable shadow casting on distant banner cloth (> 35m)
		var want_shadow_off: int = 1 if is_far else 0
		if int(b.get("shadow_culled", -1)) != want_shadow_off:
			var cmi: MeshInstance3D = rig.get_cloth_mesh_instance()
			if cmi != null and is_instance_valid(cmi):
				cmi.cast_shadow = (
					GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
					if want_shadow_off == 1
					else GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				)
			b["shadow_culled"] = want_shadow_off

		if is_far:
			# Distant banner (> 35m): put ClothRig XPBD to sleep (0.0 ms) and apply 10Hz crossbar pivot wind sway
			if str(b.get("lod_state", "near")) == "near":
				rig.set_wetness_frozen(wet_01, frz_01)
				rig.set_lod_mode(ClothRig.LOD_SLEEP, b["pose"] as Transform3D)
			if dist <= BANNER_SWAY_MAX_DIST_M:
				var sway_accum: float = float(b.get("sway_accum_s", 0.0)) + dt
				if sway_accum >= BANNER_FAR_SWAY_INTERVAL_S:
					b["sway_accum_s"] = 0.0
					var crossbar_far: MeshInstance3D = b.get("crossbar_node", null) as MeshInstance3D
					if crossbar_far != null and is_instance_valid(crossbar_far):
						var sway_rad_far: float = clampf(eff_wind.length() * 0.014, 0.0, 0.16) * sin(_sim_clock_s * 3.1 + float(i))
						crossbar_far.rotation.x = sway_rad_far
				else:
					b["sway_accum_s"] = sway_accum
				b["lod_state"] = "far_sway"
			else:
				b["lod_state"] = "sleep"
			_cloth_banners[i] = b
			continue

		# Near banner (<= 35m or unit test without camera/player_pos): throttle to <= 30Hz max
		var pose: Transform3D = b["pose"] as Transform3D
		if str(b.get("lod_state", "near")) != "near":
			rig.set_lod_mode(ClothRig.LOD_NEAR_XPBD, pose)
			b["lod_state"] = "near"
			b["step_accum_s"] = BANNER_NEAR_STEP_INTERVAL_S

		var step_accum: float = float(b.get("step_accum_s", 0.0)) + dt
		if step_accum < BANNER_NEAR_STEP_INTERVAL_S:
			b["step_accum_s"] = step_accum
			_cloth_banners[i] = b
			continue
		b["step_accum_s"] = 0.0

		rig.set_wetness_frozen(wet_01, frz_01)
		var diag: Dictionary = rig.advance(pose, eff_wind, [], step_accum)

		var positions: PackedVector3Array = rig.get_positions()
		var tip_pos: Vector3 = positions[positions.size() - 1] if not positions.is_empty() else (b["rest_tip_pos"] as Vector3)
		var rest_tip: Vector3 = b["rest_tip_pos"] as Vector3
		b["last_tip_pos"] = tip_pos
		b["wind_displacement_m"] = tip_pos.distance_to(rest_tip)
		b["max_stretch_ratio"] = float(diag.get("max_stretch_ratio", 1.0))
		b["pin_drift_m"] = float(diag.get("pin_drift_m", 0.0))

		# Subtle physical wind sway on banner crossbar
		var crossbar: MeshInstance3D = b.get("crossbar_node", null) as MeshInstance3D
		if crossbar != null and is_instance_valid(crossbar):
			var sway_rad: float = clampf(eff_wind.length() * 0.014, 0.0, 0.16) * sin(_sim_clock_s * 3.1 + float(i))
			crossbar.rotation.x = sway_rad

		_cloth_banners[i] = b


func _find_spread_prop_target(from_pos: Vector3, wind_dir: Vector3, wind_speed: float) -> Dictionary:
	var best_prop: Dictionary = {}
	var best_score: float = INF
	var prop_ids: Array = _props.keys()
	prop_ids.sort()
	for raw_pid: Variant in prop_ids:
		var prop: Dictionary = _props[str(raw_pid)] as Dictionary
		if bool(prop.get("destroyed", false)) or not bool(prop.get("flammable", false)):
			continue
		var ppos: Vector3 = prop["pos"] as Vector3
		var delta_v: Vector3 = ppos - from_pos
		var dist: float = delta_v.length()
		if dist < 0.2 or dist > FIRE_SPREAD_RADIUS_M:
			continue
		var cid: String = _format_fire_cell_id(_quantize_fire_cell(ppos))
		if _fire_cells.has(cid):
			continue
		var dir_align: float = 0.0
		if wind_speed > 0.1:
			var flat := Vector3(delta_v.x, 0.0, delta_v.z)
			if flat.length_squared() > 1e-4:
				dir_align = flat.normalized().dot(wind_dir)
		# Downwind targets get lower (better) score
		var score: float = dist - dir_align * 1.4
		if score < best_score:
			best_score = score
			best_prop = prop
	return best_prop


func _element_damage_multiplier(kind: String, element: String) -> float:
	match element:
		"fire":
			if kind in ["wooden_crate", "dry_brush"]:
				return 1.50
			return 0.50
		"water", "hydro", "ice":
			if kind in ["copper_vein", "iron_vein", "ruin_pillar"]:
				return 0.40
			return 0.65
		"pickaxe", "blunt", "heavy":
			if kind in ["copper_vein", "iron_vein", "ruin_pillar"]:
				return 1.35
			return 1.0
		_:
			return 1.0


func _weather_rain_rate(norm_weather: String) -> float:
	match norm_weather:
		"rain", "drizzle":
			return 0.85
		"storm", "heavy_rain", "downpour":
			return 1.55
		"ash_storm":
			return 0.12
		_:
			return 0.0


func _quantize_fire_cell(world_pos: Vector3) -> Vector3i:
	return Vector3i(
		int(floor(world_pos.x / FIRE_CELL_SIZE_M)),
		int(floor(world_pos.y / FIRE_CELL_SIZE_M)),
		int(floor(world_pos.z / FIRE_CELL_SIZE_M))
	)


func _format_fire_cell_id(coord: Vector3i) -> String:
	return "fc_%d_%d_%d" % [coord.x, coord.y, coord.z]


func _get_or_create_material(key: String, color: Color, roughness: float, metallic: float) -> StandardMaterial3D:
	if _shared_materials.has(key):
		return _shared_materials[key] as StandardMaterial3D
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.roughness = roughness
	mat.metallic = metallic
	_shared_materials[key] = mat
	return mat


func _get_or_create_emissive_material(key: String, albedo: Color, emission_col: Color, energy: float) -> StandardMaterial3D:
	if _shared_materials.has(key):
		return _shared_materials[key] as StandardMaterial3D
	var mat := StandardMaterial3D.new()
	mat.albedo_color = albedo
	mat.emission_enabled = true
	mat.emission = emission_col
	mat.emission_energy_multiplier = energy
	mat.roughness = 0.55
	_shared_materials[key] = mat
	return mat


func _build_step_summary(
	weather: String,
	wind_vec: Vector3,
	player_pos: Vector3,
	step_spreads: int,
	step_quenched: int,
	step_steam: int
) -> Dictionary:
	var max_banner_disp: float = 0.0
	for b: Dictionary in _cloth_banners:
		max_banner_disp = maxf(max_banner_disp, float(b.get("wind_displacement_m", 0.0)))
	var heat_state: Dictionary = query_heat_state(player_pos) if player_pos.length_squared() < 1e14 else {"state": "Neutral", "status_id": "", "active_fire_cells": _fire_cells.size()}
	return {
		"ok": true,
		"weather": weather,
		"wind_speed": wind_vec.length(),
		"active_fire_cells": _fire_cells.size(),
		"step_spreads": step_spreads,
		"step_quenched": step_quenched,
		"step_steam_puffs": step_steam,
		"active_steam_puffs": _steam_puffs.size(),
		"active_debris_shards": _debris_shards.size(),
		"cloth_banners_stepped": _cloth_banners.size(),
		"max_banner_wind_displacement_m": max_banner_disp,
		"heat_state": heat_state,
	}


func _submit_runtime_command(runtime_node: Object, kind: String, body: Dictionary) -> Dictionary:
	if runtime_node == null or not is_instance_valid(runtime_node):
		return {"ok": false, "reason": "no_runtime"}
	_cmd_seq += 1
	var cmd_id: String = "b8_dest_%06d_%s" % [_cmd_seq, kind]
	var payload_str: String = JSON.stringify({"kind": kind, "body": body})
	if runtime_node.has_method("submit_command_with_id"):
		var raw: Variant = runtime_node.call("submit_command_with_id", cmd_id, payload_str)
		if raw is Dictionary:
			return raw as Dictionary
		if raw is String:
			var p: Variant = JSON.parse_string(raw as String)
			if p is Dictionary:
				return p as Dictionary
	elif runtime_node.has_method("dispatch_command_json"):
		var raw_j: Variant = runtime_node.call("dispatch_command_json", payload_str)
		if raw_j is String:
			var pj: Variant = JSON.parse_string(raw_j as String)
			if pj is Dictionary:
				return pj as Dictionary
	return {"ok": false, "reason": "unsupported_runtime_bridge"}


func _parse_vec3(raw: Variant, fallback: Vector3) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	elif raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		return Vector3(float(d.get("x", fallback.x)), float(d.get("y", fallback.y)), float(d.get("z", fallback.z)))
	return fallback


# ==============================================================================
# BotW Environmental Chemistry Extensions (Rain Douse, Shock Chain, Frost Freeze)
# ==============================================================================

func mark_surface_chemistry_patch(world_pos: Vector3, options: Dictionary = {}) -> Dictionary:
	var coord: Vector3i = _quantize_fire_cell(world_pos)
	var cid: String = _format_fire_cell_id(coord)
	if not _surface_patches.has(cid) and _surface_patches.size() >= MAX_SURFACE_PATCHES:
		# Deterministic eviction of lowest-ID patch to preserve strict cap
		var keys: Array = _surface_patches.keys()
		keys.sort()
		if not keys.is_empty():
			_surface_patches.erase(keys[0])
	var rec: Dictionary = _surface_patches.get(cid, {
		"cell_id": cid,
		"coord": coord,
		"pos": world_pos,
		"material": str(options.get("material", "ground")),
		"is_shallow_water": bool(options.get("is_shallow_water", false)),
		"is_metal": bool(options.get("is_metal", false)),
		"temp_c": float(options.get("temp_c", _ambient_temp_c)),
		"wetness_01": 1.0 if bool(options.get("is_shallow_water", false)) else 0.0,
		"frost_01": 0.0,
		"ice_thickness_m": 0.0,
		"frozen": false,
		"charge_v": 0.0,
		"electrified": false,
		"host_node": null,
		"entity_id": "",
	}) as Dictionary
	if options.has("material"):
		rec["material"] = str(options["material"])
	if options.has("is_shallow_water"):
		rec["is_shallow_water"] = bool(options["is_shallow_water"])
		if bool(rec["is_shallow_water"]):
			rec["wetness_01"] = 1.0
	if options.has("is_metal"):
		rec["is_metal"] = bool(options["is_metal"])
	if options.has("temp_c") and is_finite(float(options["temp_c"])):
		rec["temp_c"] = clampf(float(options["temp_c"]), -273.15, 2500.0)
	if options.has("wetness_01") and is_finite(float(options["wetness_01"])):
		rec["wetness_01"] = clampf(float(options["wetness_01"]), 0.0, 1.0)
	if options.has("wetness_delta_01") and is_finite(float(options["wetness_delta_01"])):
		rec["wetness_01"] = clampf(float(rec["wetness_01"]) + float(options["wetness_delta_01"]), 0.0, 1.0)
	if options.get("host_node", null) is Node3D and is_instance_valid(options["host_node"]):
		rec["host_node"] = options["host_node"]
	if options.has("entity_id"):
		rec["entity_id"] = str(options["entity_id"]).strip_edges()
	_surface_patches[cid] = rec
	var out: Dictionary = rec.duplicate(true)
	out.erase("host_node")
	return out


func get_surface_chemistry_patch(world_pos: Vector3) -> Dictionary:
	var cid: String = _format_fire_cell_id(_quantize_fire_cell(world_pos))
	if not _surface_patches.has(cid):
		return {}
	var out: Dictionary = (_surface_patches[cid] as Dictionary).duplicate(true)
	out.erase("host_node")
	return out


## Rain dousing chain (`rain_intensity_01 > 0.2`) across live fire cells, props, and surface patches.
func apply_rain_douse(
	rain_intensity_01: float,
	dt_s: float = 1.0,
	ambient_override_c: float = NAN
) -> Dictionary:
	if not is_finite(rain_intensity_01) or rain_intensity_01 <= RAIN_DOUSE_THRESHOLD_01 or dt_s <= 0.0:
		return {"ok": true, "doused": false, "quenched_cells": [], "remaining_fire_cells": _fire_cells.size()}
	var rain_01: float = clampf(rain_intensity_01, 0.0, 1.0)
	var amb_c: float = _ambient_temp_c if is_nan(ambient_override_c) else ambient_override_c
	var wet_add: float = clampf(rain_01 * 0.72 * dt_s, 0.0, 1.0)
	var quenched_ids: Array[String] = []
	var steam_particles: int = 0
	var presenter: Node = _status_vfx_presenter if (_status_vfx_presenter != null and is_instance_valid(_status_vfx_presenter)) else null
	var vfx_host: Node = _resolve_status_vfx_host()

	var fids: Array = _fire_cells.keys()
	fids.sort()
	for fid_v: Variant in fids:
		var fid: String = str(fid_v)
		var cell: Dictionary = _fire_cells[fid] as Dictionary
		if bool(cell.get("is_oil_fire", false)):
			continue
		var pre_t: float = float(cell["temp_c"])
		var cpos: Vector3 = cell["pos"] as Vector3
		cell["moisture_01"] = clampf(float(cell["moisture_01"]) + wet_add, 0.0, 1.0)
		cell["intensity"] = maxf(0.0, float(cell["intensity"]) - rain_01 * 1.45 * dt_s)
		cell["temp_c"] = maxf(24.0, pre_t - rain_01 * 380.0 * dt_s)
		mark_surface_chemistry_patch(cpos, {"wetness_01": float(cell["moisture_01"]), "temp_c": float(cell["temp_c"])})
		_spawn_steam_puff(cpos + Vector3(0.0, 0.5, 0.0), 0.48)
		if presenter != null and presenter.has_method("emit_environmental_steam_burst"):
			var burst: Dictionary = presenter.call("emit_environmental_steam_burst", cpos, pre_t, amb_c, float(cell["moisture_01"]), vfx_host) as Dictionary
			steam_particles += int(burst.get("particles_emitted", 0))
		if float(cell["moisture_01"]) >= 0.35 or float(cell["intensity"]) <= 0.10 or float(cell["temp_c"]) <= 135.0:
			quenched_ids.append(fid)
		else:
			_fire_cells[fid] = cell

	for qid: String in quenched_ids:
		_remove_fire_cell(qid)

	for pid_v: Variant in _props.keys():
		var pid: String = str(pid_v)
		var prop: Dictionary = _props[pid] as Dictionary
		if not bool(prop.get("destroyed", false)):
			prop["wetness_01"] = clampf(float(prop.get("wetness_01", 0.0)) + wet_add, 0.0, 1.0)
			if float(prop["wetness_01"]) >= 0.35:
				prop["burning"] = false
			_props[pid] = prop

	for sp_k: Variant in _surface_patches.keys():
		var patch: Dictionary = _surface_patches[sp_k] as Dictionary
		if not bool(patch.get("frozen", false)):
			patch["wetness_01"] = clampf(float(patch.get("wetness_01", 0.0)) + wet_add, 0.0, 1.0)
			_surface_patches[sp_k] = patch

	_energy_ledger["total_quenched_cells"] = int(_energy_ledger["total_quenched_cells"]) + quenched_ids.size()
	return {
		"ok": true,
		"doused": not quenched_ids.is_empty(),
		"rain_intensity_01": rain_01,
		"quenched_cells": quenched_ids,
		"steam_particles_emitted": steam_particles,
		"remaining_fire_cells": _fire_cells.size(),
	}


## BotW Chain 3: Bounded deterministic conductive lightning/shock chain across live
## metal props (`iron_vein`, `copper_vein`), wet/rain-soaked props, wet ground, and shallow water.
func apply_shock_stimulus(
	world_pos: Vector3,
	voltage_v: float = 240.0,
	chain_radius_m: float = 3.2,
	max_hops: int = MAX_SHOCK_HOPS,
	combat_svc: Object = null
) -> Dictionary:
	if not is_finite(voltage_v):
		voltage_v = 0.0
	var safe_v: float = clampf(voltage_v, 0.0, 100000.0)
	if safe_v <= 1.0:
		return {"ok": false, "reason": "voltage_below_threshold", "shocked_nodes": []}

	var safe_hops: int = clampi(max_hops, 0, MAX_SHOCK_HOPS)
	var hop_r: float = maxf(chain_radius_m, 0.5)
	var hop_r_sq: float = hop_r * hop_r

	# Assemble unified conductive node graph from live destructible props + live surface patches
	var nodes: Dictionary = {} # node_key -> {key, kind, pos, cond, ref_id, host_node, entity_id}
	var prop_ids: Array = _props.keys()
	prop_ids.sort()
	for pid_v: Variant in prop_ids:
		var pid: String = str(pid_v)
		var p: Dictionary = _props[pid] as Dictionary
		if bool(p.get("destroyed", false)):
			continue
		var is_m: bool = bool(p.get("is_metal", false))
		var wet_p: float = float(p.get("wetness_01", 0.0))
		var p_cond: float = 0.92 if is_m else (0.82 if wet_p >= 0.25 else 0.05)
		if bool(p.get("frozen", false)) and wet_p < 0.25 and not is_m:
			p_cond = 0.05
		nodes["prop:" + pid] = {
			"key": "prop:" + pid,
			"kind": "prop",
			"ref_id": pid,
			"pos": p["pos"] as Vector3,
			"cond": p_cond,
			"host_node": p.get("node", null),
			"entity_id": pid,
		}

	var patch_ids: Array = _surface_patches.keys()
	patch_ids.sort()
	for cid_v: Variant in patch_ids:
		var cid: String = str(cid_v)
		var sp: Dictionary = _surface_patches[cid] as Dictionary
		var is_m2: bool = bool(sp.get("is_metal", false))
		var is_w2: bool = bool(sp.get("is_shallow_water", false))
		var wet2: float = float(sp.get("wetness_01", 0.0))
		var s_cond: float = 0.92 if is_m2 else (0.82 if (is_w2 or wet2 >= 0.25) else 0.05)
		if bool(sp.get("frozen", false)) and wet2 < 0.25 and not is_m2:
			s_cond = 0.05
		nodes["patch:" + cid] = {
			"key": "patch:" + cid,
			"kind": "patch",
			"ref_id": cid,
			"pos": sp["pos"] as Vector3,
			"cond": s_cond,
			"host_node": sp.get("host_node", null),
			"entity_id": str(sp.get("entity_id", "")),
		}

	var sorted_keys: Array = nodes.keys()
	sorted_keys.sort()
	var visited: Dictionary = {}
	var queue: Array[Dictionary] = []
	for k_v: Variant in sorted_keys:
		var k: String = str(k_v)
		var nd: Dictionary = nodes[k] as Dictionary
		if float(nd["cond"]) >= 0.35 and (nd["pos"] as Vector3).distance_squared_to(world_pos) <= hop_r_sq:
			visited[k] = true
			queue.append({"key": k, "v": safe_v, "hop": 0})

	var shocked_nodes: Array[String] = []
	var shocked_props: Array[String] = []
	var shocked_patches: Array[String] = []
	var shocked_entities: Array[String] = []
	var chain_positions: Array[Vector3] = []
	var q_idx: int = 0

	while q_idx < queue.size() and shocked_nodes.size() < MAX_SURFACE_PATCHES:
		var cur: Dictionary = queue[q_idx] as Dictionary
		q_idx += 1
		var ck: String = str(cur["key"])
		var cv: float = float(cur["v"])
		var chop: int = int(cur["hop"])
		var nd: Dictionary = nodes[ck] as Dictionary
		shocked_nodes.append(ck)
		chain_positions.append(nd["pos"] as Vector3)

		var ref_id: String = str(nd["ref_id"])
		if str(nd["kind"]) == "prop" and _props.has(ref_id):
			var pr: Dictionary = _props[ref_id] as Dictionary
			pr["charge_v"] = maxf(float(pr.get("charge_v", 0.0)), cv)
			pr["electrified"] = true
			_props[ref_id] = pr
			shocked_props.append(ref_id)
		elif str(nd["kind"]) == "patch" and _surface_patches.has(ref_id):
			var sp2: Dictionary = _surface_patches[ref_id] as Dictionary
			sp2["charge_v"] = maxf(float(sp2.get("charge_v", 0.0)), cv)
			sp2["electrified"] = true
			_surface_patches[ref_id] = sp2
			shocked_patches.append(ref_id)

		var eid: String = str(nd.get("entity_id", ""))
		if not eid.is_empty() and not shocked_entities.has(eid):
			shocked_entities.append(eid)

		if chop >= safe_hops:
			continue
		var cpos: Vector3 = nd["pos"] as Vector3
		var ccond: float = float(nd["cond"])
		for nk_v: Variant in sorted_keys:
			var nk: String = str(nk_v)
			if visited.has(nk):
				continue
			var nnd: Dictionary = nodes[nk] as Dictionary
			var ncond: float = float(nnd["cond"])
			if ncond < 0.35:
				continue
			if cpos.distance_squared_to(nnd["pos"] as Vector3) <= hop_r_sq:
				var next_v: float = cv * clampf(minf(ccond, ncond) * 0.92, 0.1, 0.95)
				if next_v > 1.0:
					visited[nk] = true
					queue.append({"key": nk, "v": next_v, "hop": chop + 1})

	var vfx_receipt: Dictionary = {}
	if not chain_positions.is_empty() and _status_vfx_presenter != null and is_instance_valid(_status_vfx_presenter) and _status_vfx_presenter.has_method("emit_conductive_shock_chain_vfx"):
		vfx_receipt = _status_vfx_presenter.call("emit_conductive_shock_chain_vfx", chain_positions, _resolve_status_vfx_host(), safe_v) as Dictionary

	if combat_svc != null and is_instance_valid(combat_svc) and combat_svc.has_method("apply_status"):
		var actor_wet: bool = combat_svc.has_method("has_status") and (bool(combat_svc.call("has_status", "wet")) or bool(combat_svc.call("has_status", "soaked")))
		if actor_wet or _weather_rain_rate(_last_weather) > 0.0:
			combat_svc.call("apply_status", "shocked", 5.0, 1.0, "env:shock_chain")

	return {
		"ok": not shocked_nodes.is_empty(),
		"shocked_nodes": shocked_nodes,
		"shocked_props": shocked_props,
		"shocked_patches": shocked_patches,
		"shocked_entities": shocked_entities,
		"chain_length": shocked_nodes.size(),
		"vfx": vfx_receipt,
	}


## BotW Chain 4: Frost/cryo freezes wet surfaces, shallow water, and wet props into
## deterministic ice patches (`frost_01`), applying `frozen` to wet targets and `chilled` to dry targets.
func apply_frost_stimulus(
	world_pos: Vector3,
	radius_m: float = 3.2,
	target_temp_c: float = -18.0,
	ambient_override_c: float = NAN,
	combat_svc: Object = null
) -> Dictionary:
	var safe_r: float = maxf(radius_m, 0.5)
	var safe_r_sq: float = safe_r * safe_r
	var safe_t: float = clampf(target_temp_c, -273.15, 0.0) if is_finite(target_temp_c) else -18.0
	var amb_c: float = _ambient_temp_c if is_nan(ambient_override_c) else ambient_override_c

	var frozen_props: Array[String] = []
	var chilled_props: Array[String] = []
	var frozen_patches: Array[String] = []
	var chilled_patches: Array[String] = []
	var target_statuses: Dictionary = {}
	var total_particles: int = 0
	var presenter: Node = _status_vfx_presenter if (_status_vfx_presenter != null and is_instance_valid(_status_vfx_presenter)) else null
	var vfx_host: Node = _resolve_status_vfx_host()
	var vfx_budget: int = 24

	# Freeze/chill live destructible props within radius
	var prop_ids: Array = _props.keys()
	prop_ids.sort()
	for pid_v: Variant in prop_ids:
		var pid: String = str(pid_v)
		var p: Dictionary = _props[pid] as Dictionary
		if bool(p.get("destroyed", false)):
			continue
		var ppos: Vector3 = p["pos"] as Vector3
		if ppos.distance_squared_to(world_pos) > safe_r_sq:
			continue
		p["temp_c"] = minf(float(p.get("temp_c", amb_c)), safe_t)
		p["burning"] = false
		var wet_p: float = float(p.get("wetness_01", 0.0))
		if wet_p > 0.05 and float(p["temp_c"]) <= 0.0:
			var add_ice: float = clampf(0.03 + absf(float(p["temp_c"])) * 0.0018, 0.03, 0.12)
			p["ice_thickness_m"] = minf(10.0, float(p.get("ice_thickness_m", 0.0)) + add_ice)
			p["frost_01"] = clampf(float(p["ice_thickness_m"]) / FROST_FULL_THICKNESS_M, 0.55, 1.0)
			p["frozen"] = true
			p["wetness_01"] = maxf(0.0, wet_p - add_ice * 1.5)
			frozen_props.append(pid)
			target_statuses[pid] = "frozen"
			if vfx_budget > 0 and presenter != null and presenter.has_method("emit_frost_surface_vfx"):
				var hnd: Node3D = p.get("node", null) as Node3D if (p.get("node", null) is Node3D and is_instance_valid(p.get("node", null))) else null
				var fres: Dictionary = presenter.call("emit_frost_surface_vfx", ppos, float(p["temp_c"]), amb_c, float(p["frost_01"]), vfx_host, hnd) as Dictionary
				total_particles += int(fres.get("particles_emitted", 0))
				vfx_budget -= 1
		else:
			chilled_props.append(pid)
			target_statuses[pid] = "chilled"
		_props[pid] = p

	# Freeze/chill live surface chemistry patches within radius
	var patch_ids: Array = _surface_patches.keys()
	patch_ids.sort()
	for cid_v: Variant in patch_ids:
		var cid: String = str(cid_v)
		var sp: Dictionary = _surface_patches[cid] as Dictionary
		var spos: Vector3 = sp["pos"] as Vector3
		if spos.distance_squared_to(world_pos) > safe_r_sq:
			continue
		sp["temp_c"] = minf(float(sp.get("temp_c", amb_c)), safe_t)
		var is_wet_or_water: bool = float(sp.get("wetness_01", 0.0)) > 0.05 or bool(sp.get("is_shallow_water", false))
		var eid: String = str(sp.get("entity_id", ""))
		if is_wet_or_water and float(sp["temp_c"]) <= 0.0:
			var add_ice2: float = clampf(0.03 + absf(float(sp["temp_c"])) * 0.0018, 0.03, 0.12)
			sp["ice_thickness_m"] = minf(10.0, float(sp.get("ice_thickness_m", 0.0)) + add_ice2)
			sp["frost_01"] = clampf(float(sp["ice_thickness_m"]) / FROST_FULL_THICKNESS_M, 0.55, 1.0)
			sp["frozen"] = true
			sp["wetness_01"] = maxf(0.0, float(sp.get("wetness_01", 0.0)) - add_ice2 * 1.5)
			frozen_patches.append(cid)
			if not eid.is_empty():
				target_statuses[eid] = "frozen"
			if vfx_budget > 0 and presenter != null and presenter.has_method("emit_frost_surface_vfx"):
				var hnd2: Node3D = sp.get("host_node", null) as Node3D if (sp.get("host_node", null) is Node3D and is_instance_valid(sp.get("host_node", null))) else null
				var fres2: Dictionary = presenter.call("emit_frost_surface_vfx", spos, float(sp["temp_c"]), amb_c, float(sp["frost_01"]), vfx_host, hnd2) as Dictionary
				total_particles += int(fres2.get("particles_emitted", 0))
				vfx_budget -= 1
		else:
			chilled_patches.append(cid)
			if not eid.is_empty():
				target_statuses[eid] = "chilled"
		_surface_patches[cid] = sp

	var applied_actor_status: String = ""
	if combat_svc != null and is_instance_valid(combat_svc) and combat_svc.has_method("apply_status"):
		var actor_wet: bool = combat_svc.has_method("has_status") and (bool(combat_svc.call("has_status", "wet")) or bool(combat_svc.call("has_status", "soaked")))
		if actor_wet:
			combat_svc.call("apply_status", "frozen", 5.0, 1.0, "env:frost_freeze")
			applied_actor_status = "frozen"
		else:
			combat_svc.call("apply_status", "chilled", 6.0, 1.0, "env:frost_chill")
			applied_actor_status = "chilled"

	return {
		"ok": not frozen_props.is_empty() or not chilled_props.is_empty() or not frozen_patches.is_empty() or not chilled_patches.is_empty(),
		"frozen_props": frozen_props,
		"chilled_props": chilled_props,
		"frozen_patches": frozen_patches,
		"chilled_patches": chilled_patches,
		"target_statuses": target_statuses,
		"applied_actor_status": applied_actor_status,
		"particles_emitted": total_particles,
	}


## Direct bridge from `SeedRpgProgressionV2` skill `chemistry_stimulus` hooks into the live fire/chemistry spine.
func apply_skill_chemistry_stimulus(
	skill_stimulus: Dictionary,
	world_pos: Vector3,
	combat_svc: Object = null
) -> Dictionary:
	var elem: String = str(skill_stimulus.get("element", "")).strip_edges().to_lower()
	var radius_m: float = float(skill_stimulus.get("radius_m", 3.0))
	match elem:
		"fire":
			return ignite_at(world_pos, clampf(float(skill_stimulus.get("intensity_01", 1.2)), 0.5, 2.5))
		"water":
			return quench_at(world_pos, radius_m, float(skill_stimulus.get("liters", 6.0)), "skill_water")
		"ice":
			return apply_frost_stimulus(world_pos, radius_m, float(skill_stimulus.get("target_temp_c", -18.0)), NAN, combat_svc)
		"lightning":
			return apply_shock_stimulus(world_pos, float(skill_stimulus.get("voltage_v", 240.0)), radius_m, int(skill_stimulus.get("max_hops", MAX_SHOCK_HOPS)), combat_svc)
		_:
			return {"ok": true, "element": elem, "environmental_reaction": false}


func _step_surface_chemistry(dt: float, rain_rate: float, is_raining: bool) -> void:
	if is_raining:
		var wet_gain: float = clampf(rain_rate * 0.55 * dt, 0.0, 1.0)
		for pid_v: Variant in _props.keys():
			var p: Dictionary = _props[pid_v] as Dictionary
			if not bool(p.get("destroyed", false)) and not bool(p.get("frozen", false)):
				p["wetness_01"] = clampf(float(p.get("wetness_01", 0.0)) + wet_gain, 0.0, 1.0)
				_props[pid_v] = p

	for cid_v: Variant in _surface_patches.keys():
		var sp: Dictionary = _surface_patches[cid_v] as Dictionary
		if is_raining and not bool(sp.get("frozen", false)):
			sp["wetness_01"] = clampf(float(sp.get("wetness_01", 0.0)) + rain_rate * 0.55 * dt, 0.0, 1.0)
		if float(sp.get("charge_v", 0.0)) > 0.0:
			sp["charge_v"] = maxf(0.0, float(sp["charge_v"]) * (1.0 - minf(0.45 * dt, 0.92)))
			if float(sp["charge_v"]) <= 1.0:
				sp["charge_v"] = 0.0
		sp["electrified"] = float(sp.get("charge_v", 0.0)) > 1.0
		_surface_patches[cid_v] = sp
