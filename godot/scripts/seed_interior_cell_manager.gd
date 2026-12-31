class_name SeedInteriorCellManager
extends Node3D

## Tier-2 Instanced Interior Cell ("Box-Garden") Engine (WP-BLD-3 + WP-INT-2).
##
## Combines:
##   - Deterministic underground offset-cell teleport routing (y = -100.0m, 80m grid spacing)
##   - Nested `cell_stack` `InteriorSubPortal` transitions (1F <-> Deep Cellar / Crypt / Spire)
##     with exact multi-level `F5/F9` save/restore
##   - WP-INT-1 multi-topology 24-layer micro-voxel PBR `SeedInteriorShellKit` +
##     `SeedInteriorMaterialBinding`
##   - WP-INT-2 high-density (0.7-1.2 props/m2) Rust 4-layer `SeedPropDresser` dressing with
##     MultiMeshInstance3D batching & `instance_transforms` CPU PBR replay metadata
##   - Live `< 0.1 ms` `RoomCustomizer` surface hot-swap (`wallpaper`, `flooring`, `wainscot`,
##     `ceiling`) persisted across exit/re-enter and `F5/F9`
##   - `RoomStream`, `AcousticPortals`, and `CityLighting` coupling
##   - Zero orphan nodes & zero RID leaks across repeated cycles and `cleanup()`

signal door_portal_registered(building_id: String, cell_id: String)
signal building_prewarmed(building_id: String, cell_id: String, elapsed_ms: float)
signal building_entered(building_id: String, cell_id: String, enter_ms: float)
signal building_exited(building_id: String, cell_id: String, exit_ms: float)
signal sub_cell_entered(building_id: String, sub_zone_id: String, cell_id: String, stack_depth: int, enter_ms: float)
signal sub_cell_exited(building_id: String, exited_sub_zone_id: String, restored_cell_id: String, stack_depth: int, elapsed_ms: float)

const INTERIOR_CELL_BASE_Y: float = -100.0
const SUB_CELL_DEPTH_STEP_M: float = 40.0
const CELL_SLOT_SPACING_M: float = 80.0
const CELL_SLOT_GRID_COLS: int = 32
const DOOR_INTERACT_RADIUS_M: float = 2.4
const PREWARM_TRIGGER_RADIUS_M: float = 16.0
const DEFAULT_RETURN_OFFSET_M: float = 1.45

const ShellKitScript = preload("res://scripts/seed_interior_shell_kit.gd")
const MaterialBindingScript = preload("res://scripts/seed_interior_material_binding.gd")
const CapitalInteriorScript = preload("res://scripts/seed_capital_interior_and_patrol.gd")
const PropDresserScript = preload("res://scripts/seed_prop_dresser.gd")
const RoomCustomizerScript = preload("res://scripts/room_customizer.gd")
const RoomStreamScript = preload("res://scripts/room_stream.gd")
const AcousticPortalsScript = preload("res://scripts/acoustic_portals.gd")
const CityLightingScript = preload("res://scripts/city_lighting.gd")
const INTERIOR_LIGHTING_PROFILE_OWNER: StringName = &"interior_cell"

const SUB_ZONE_ARCHETYPE_MAP: Dictionary = {
	"wine_cellar": "warehouse_cellar",
	"root_cellar": "warehouse_cellar",
	"smelt_cellar": "warehouse_cellar",
	"cold_larder": "warehouse_cellar",
	"storeroom": "warehouse_cellar",
	"bonded_store": "warehouse_cellar",
	"smuggler_tunnel": "warehouse_cellar",
	"boiler_room": "blacksmith_forge",
	"alchemy_vault": "alchemist_apothecary",
	"restricted_archive": "library_study",
	"guild_vault": "warehouse_cellar",
	"east_wing": "noble_hall",
	"reliquary_crypt": "temple_shrine",
	"holding_cells": "guardhouse_barracks",
	"spire_top": "library_study",
}

var _hydrator: SeedAssetHydrator = null
var _owns_hydrator: bool = false
var _shell_kit: ShellKitScript = null
var _prop_dresser: SeedPropDresser = null
var _owns_prop_dresser: bool = false
var _room_customizer: RoomCustomizer = null
var _owns_room_customizer: bool = false
var _room_stream: RoomStream = null
var _owns_room_stream: bool = false
var _acoustics: AcousticPortals = null
var _city_lighting: CityLighting = null
var _lighting_frame: SeedLightingFrame = null
var _lighting_profile_active: bool = false

var _portals_root: Node3D = null
var _cells_root: Node3D = null

var _registered_portals: Dictionary = {} # building_id -> portal record Dictionary
var _portal_areas: Dictionary = {}       # building_id -> Node3D (exterior Area3D trigger group)
var _prewarmed_buildings: Dictionary = {} # building_id -> prewarm metadata Dictionary
var _active_cell: Dictionary = {}         # active interior cell runtime record
var _cell_stack: Array[Dictionary] = []   # nested parent cell stack for 1F <-> cellar/crypt/spire
var _cell_visit_counts: Dictionary = {}   # cell_key -> int
var _saved_return_transform: Transform3D = Transform3D.IDENTITY
var _has_saved_return: bool = false
var _last_acoustic_result: Dictionary = {}
var _last_lighting_profile: Dictionary = {}
var _active_time_of_day_h: float = 14.5


func _ready() -> void:
	_ensure_subsystems()


func _exit_tree() -> void:
	cleanup()


## Configure external shared hydrator, RoomStream, PropDresser, or RoomCustomizer (or create lazily).
func configure(
	hydrator: SeedAssetHydrator = null,
	room_stream: RoomStream = null,
	prop_dresser: SeedPropDresser = null,
	room_customizer: RoomCustomizer = null,
	lighting_frame: SeedLightingFrame = null
) -> void:
	if lighting_frame != null:
		_lighting_frame = lighting_frame
	if hydrator != null:
		if _owns_hydrator and _hydrator != null and _hydrator != hydrator:
			_hydrator.clear_cache()
		_hydrator = hydrator
		_owns_hydrator = false
	if room_stream != null:
		if _owns_room_stream and _room_stream != null and _room_stream != room_stream:
			_free_node_clean(_room_stream)
		_room_stream = room_stream
		_owns_room_stream = false
	if prop_dresser != null:
		if _owns_prop_dresser and _prop_dresser != null and _prop_dresser != prop_dresser:
			_prop_dresser.cleanup()
			_free_node_clean(_prop_dresser)
		_prop_dresser = prop_dresser
		_owns_prop_dresser = false
	if room_customizer != null:
		if _owns_room_customizer and _room_customizer != null and _room_customizer != room_customizer:
			_free_node_clean(_room_customizer)
		_room_customizer = room_customizer
		_owns_room_customizer = false
	_ensure_subsystems()


func _ensure_subsystems() -> void:
	if _hydrator == null:
		_hydrator = SeedAssetHydrator.new()
		_owns_hydrator = true
	if _shell_kit == null:
		_shell_kit = ShellKitScript.new()
	if _acoustics == null:
		_acoustics = AcousticPortalsScript.new()
	if _city_lighting == null or not is_instance_valid(_city_lighting):
		_city_lighting = CityLightingScript.new()
		_city_lighting.name = "InteriorCellCityLighting"
		add_child(_city_lighting)
	if _lighting_frame == null:
		_lighting_frame = SeedLightingFrame.new()
	if _room_stream == null or not is_instance_valid(_room_stream):
		_room_stream = RoomStreamScript.new()
		_room_stream.name = "InteriorCellRoomStream"
		_owns_room_stream = true
		add_child(_room_stream)
	if _room_customizer == null or not is_instance_valid(_room_customizer):
		_room_customizer = RoomCustomizerScript.new()
		_room_customizer.name = "InteriorCellRoomCustomizer"
		_owns_room_customizer = true
		add_child(_room_customizer)
	if _prop_dresser == null or not is_instance_valid(_prop_dresser):
		_prop_dresser = PropDresserScript.new()
		_prop_dresser.name = "InteriorCellPropDresser"
		_owns_prop_dresser = true
		add_child(_prop_dresser)
		_prop_dresser.configure(_hydrator, null, "High")
		_prop_dresser.bind_room_stream(_room_stream)
	else:
		_prop_dresser.set_hydrator(_hydrator)
		_prop_dresser.bind_room_stream(_room_stream)
	if _portals_root == null or not is_instance_valid(_portals_root):
		_portals_root = Node3D.new()
		_portals_root.name = "ExteriorDoorPortals"
		add_child(_portals_root)
	if _cells_root == null or not is_instance_valid(_cells_root):
		_cells_root = Node3D.new()
		_cells_root.name = "ActiveInteriorCells"
		add_child(_cells_root)


## Deterministic FNV-1a 32-bit hash for multiplayer & save-safe cell routing.
static func _fnv1a_32(text: String) -> int:
	var h: int = 2166136261
	var bytes: PackedByteArray = text.to_utf8_buffer()
	for b: int in bytes:
		h = int((h ^ int(b)) & 0xffffffff)
		h = int((h * 16777619) & 0xffffffff)
	return h


## Deterministic cell ID from (region_id, building_id, sub_zone_id).
## Keeps exact backward compatibility when sub_zone_id == "main".
static func compute_cell_id(building_id: String, region_id: String = "overworld", sub_zone_id: String = "main") -> String:
	var clean_r: String = region_id.strip_edges().to_lower()
	if clean_r.is_empty():
		clean_r = "overworld"
	var clean_b: String = building_id.strip_edges().to_lower()
	var clean_sub: String = sub_zone_id.strip_edges().to_lower()
	if clean_sub.is_empty() or clean_sub == "main":
		var h: int = _fnv1a_32("%s::%s" % [clean_r, clean_b])
		return "cell_%s_%08x" % [clean_b.validate_node_name(), h]
	var h_sub: int = _fnv1a_32("%s::%s::%s" % [clean_r, clean_b, clean_sub])
	return "cell_%s_%s_%08x" % [clean_b.validate_node_name(), clean_sub.validate_node_name(), h_sub]


## Deterministic underground offset origin at y = -100.0m (nested sub-cells drop by 40m per stack level).
static func compute_cell_origin(
	building_id: String,
	region_id: String = "overworld",
	sub_zone_id: String = "main",
	stack_depth: int = 0
) -> Vector3:
	var clean_r: String = region_id.strip_edges().to_lower()
	if clean_r.is_empty():
		clean_r = "overworld"
	var clean_b: String = building_id.strip_edges().to_lower()
	var clean_sub: String = sub_zone_id.strip_edges().to_lower()
	var hash_key: String = "%s::%s" % [clean_r, clean_b] if (clean_sub.is_empty() or clean_sub == "main") else "%s::%s::%s" % [clean_r, clean_b, clean_sub]
	var h: int = _fnv1a_32(hash_key)
	var slot_idx: int = h % (CELL_SLOT_GRID_COLS * CELL_SLOT_GRID_COLS)
	var col: int = slot_idx % CELL_SLOT_GRID_COLS
	var row: int = slot_idx / CELL_SLOT_GRID_COLS
	var depth_offset_y: float = float(maxi(0, stack_depth)) * SUB_CELL_DEPTH_STEP_M
	return Vector3(
		float(col) * CELL_SLOT_SPACING_M,
		INTERIOR_CELL_BASE_Y - depth_offset_y,
		float(row) * CELL_SLOT_SPACING_M
	)


func get_hydrator() -> SeedAssetHydrator:
	_ensure_subsystems()
	return _hydrator


func get_room_stream() -> RoomStream:
	_ensure_subsystems()
	return _room_stream


func get_prop_dresser() -> SeedPropDresser:
	_ensure_subsystems()
	return _prop_dresser


func get_room_customizer() -> RoomCustomizer:
	_ensure_subsystems()
	return _room_customizer


func get_shell_kit() -> ShellKitScript:
	_ensure_subsystems()
	return _shell_kit


func set_lighting_frame(lighting_frame: SeedLightingFrame) -> void:
	if _lighting_profile_active and _lighting_frame != null and _lighting_frame != lighting_frame:
		_lighting_frame.withdraw_profile(INTERIOR_LIGHTING_PROFILE_OWNER)
		_lighting_profile_active = false
	_lighting_frame = lighting_frame


func get_lighting_frame() -> SeedLightingFrame:
	_ensure_subsystems()
	return _lighting_frame


func get_material_binding():
	_ensure_subsystems()
	_shell_kit.ensure_dependencies()
	return _shell_kit.get_material_binding()


func is_inside_building() -> bool:
	return not _active_cell.is_empty()


func get_active_building_id() -> String:
	return str(_active_cell.get("building_id", ""))


func get_active_sub_zone_id() -> String:
	return str(_active_cell.get("sub_zone_id", ""))


func get_cell_stack_depth() -> int:
	return _cell_stack.size()


func get_cell_stack_ids() -> Array[String]:
	var out: Array[String] = []
	for fr: Dictionary in _cell_stack:
		out.append(str(fr.get("cell_id", "")))
	return out


func get_active_sub_portals() -> Array[Dictionary]:
	if _active_cell.is_empty():
		return []
	var out: Array[Dictionary] = []
	for sp_v: Variant in (_active_cell.get("sub_portals", []) as Array):
		if sp_v is Dictionary:
			out.append((sp_v as Dictionary).duplicate(true))
	return out


func get_active_cell_info() -> Dictionary:
	if _active_cell.is_empty():
		return {}
	return {
		"building_id": str(_active_cell.get("building_id", "")),
		"sub_zone_id": str(_active_cell.get("sub_zone_id", "main")),
		"cell_id": str(_active_cell.get("cell_id", "")),
		"stack_depth": _cell_stack.size(),
		"room_archetype": str(_active_cell.get("room_archetype", "")),
		"culture": str(_active_cell.get("culture", "morningstar")),
		"cell_origin": _active_cell.get("cell_origin", Vector3.ZERO),
		"interior_spawn_transform": _active_cell.get("interior_spawn_transform", Transform3D.IDENTITY),
		"exit_portal_pos": _active_cell.get("exit_portal_pos", Vector3.ZERO),
		"gross_floor_m2": float(_active_cell.get("gross_floor_m2", 0.0)),
		"walkable_area_m2": float(_active_cell.get("walkable_area_m2", 0.0)),
		"furnished_count": int(_active_cell.get("furnished_count", 0)),
		"density_props_per_m2": float(_active_cell.get("density_props_per_m2", 0.0)),
		"real_glb_count": int(_active_cell.get("real_glb_count", 0)),
		"missing_glb_count": int(_active_cell.get("missing_glb_count", 0)),
		"npc_anchor_count": int(_active_cell.get("npc_anchor_count", 0)),
		"draw_calls": int(_active_cell.get("draw_calls", 0)),
		"multimesh_batch_count": int(_active_cell.get("multimesh_batch_count", 0)),
		"sunken_pit_prop_count": int(_active_cell.get("sunken_pit_prop_count", 0)),
		"loft_prop_count": int(_active_cell.get("loft_prop_count", 0)),
		"total_shadow_lights": int(_active_cell.get("total_shadow_lights", 0)),
		"practical_sconce_count": int(_active_cell.get("practical_sconce_count", 0)),
		"time_of_day_h": float(_active_cell.get("time_of_day_h", _active_time_of_day_h)),
		"sub_portals": get_active_sub_portals(),
		"shell_rug_bounds": (_active_cell.get("shell_rug_bounds", []) as Array).duplicate(true),
		"shell_sconces": (_active_cell.get("shell_sconces", []) as Array).duplicate(true),
		"shell_material": _active_cell.get("shell_material", null),
		"root": _active_cell.get("root", null),
	}


func get_registered_portal(building_id: String) -> Dictionary:
	var bid: String = building_id.strip_edges()
	if not _registered_portals.has(bid):
		return {}
	return (_registered_portals[bid] as Dictionary).duplicate(true)


func get_registered_building_ids() -> Array[String]:
	var ids: Array[String] = []
	for k: Variant in _registered_portals.keys():
		ids.append(str(k))
	ids.sort()
	return ids


## Register an enclosed exterior building's DoorPortal Area3D and deterministic interior cell mapping.
func register_door_portal(spec: Dictionary) -> Dictionary:
	_ensure_subsystems()
	var bid: String = str(spec.get("building_id", spec.get("id", ""))).strip_edges()
	if bid.is_empty():
		return {"ok": false, "error": "empty_building_id"}

	var region_id: String = str(spec.get("region_id", spec.get("capital_id", "overworld"))).strip_edges()
	if region_id.is_empty():
		region_id = "overworld"
	var raw_arch: String = str(spec.get("room_archetype", spec.get("archetype", spec.get("role", "shop_market_interior"))))
	var room_arch: String = CapitalInteriorScript.resolve_room_archetype(raw_arch, region_id)
	var raw_culture: String = str(spec.get("culture", "")).strip_edges().to_lower()
	if raw_culture.is_empty():
		raw_culture = CapitalInteriorScript.resolve_culture_for_capital(str(spec.get("capital_id", region_id)))
	var culture: String = MaterialBindingScript.resolve_culture_id(raw_culture)
	var label_zh: String = str(spec.get("label_zh", bid))
	var door_xf_raw: Variant = spec.get("exterior_door_transform", Transform3D.IDENTITY)
	var door_xf: Transform3D = door_xf_raw as Transform3D if (door_xf_raw is Transform3D) else Transform3D.IDENTITY
	var out_norm_raw: Variant = spec.get("outward_normal", door_xf.basis.z)
	var out_norm: Vector3 = (out_norm_raw as Vector3).normalized() if (out_norm_raw is Vector3) else Vector3(0.0, 0.0, 1.0)
	if out_norm.length_squared() < 1e-4:
		out_norm = Vector3(0.0, 0.0, 1.0)

	var cell_id: String = compute_cell_id(bid, region_id, "main")
	var cell_origin: Vector3 = compute_cell_origin(bid, region_id, "main", 0)
	var seed_val: int = int(spec.get("seed", _fnv1a_32(cell_id)))
	var custom_sub_portals: Array = (spec.get("sub_portals", []) as Array).duplicate(true) if (spec.get("sub_portals", null) is Array) else []

	# Replace previous Area3D group if re-registering the same building_id
	if _portal_areas.has(bid):
		_free_node_clean(_portal_areas[bid] as Node)
		_portal_areas.erase(bid)

	var portal_group := Node3D.new()
	portal_group.name = "DoorPortal_%s" % bid.validate_node_name()
	portal_group.transform = door_xf

	# Interactive DoorPortal Area3D (2.4m doorway trigger)
	var interact_area := Area3D.new()
	interact_area.name = "DoorInteractArea"
	interact_area.monitoring = true
	interact_area.monitorable = true
	interact_area.set_meta("interactable_id", "door_portal::%s" % bid)
	interact_area.set_meta("interactable_kind", "door_portal")
	interact_area.set_meta("interactable_label", label_zh)
	interact_area.set_meta("interactable_hint", "[E] 进入 %s" % label_zh)
	interact_area.set_meta("portal_action", "enter_interior_cell")
	interact_area.set_meta("building_id", bid)
	interact_area.set_meta("cell_id", cell_id)
	interact_area.set_meta("room_archetype", room_arch)
	var interact_col := CollisionShape3D.new()
	interact_col.name = "DoorTriggerBox"
	var interact_box := BoxShape3D.new()
	interact_box.size = Vector3(DOOR_INTERACT_RADIUS_M, 2.6, DOOR_INTERACT_RADIUS_M)
	interact_col.shape = interact_box
	interact_col.position = Vector3(0.0, 1.3, 0.0)
	interact_area.add_child(interact_col)
	portal_group.add_child(interact_area)

	# Outer proximity pre-warm Area3D (16m radius)
	var prewarm_area := Area3D.new()
	prewarm_area.name = "DoorPrewarmArea"
	prewarm_area.monitoring = true
	prewarm_area.monitorable = false
	prewarm_area.set_meta("prewarm_building_id", bid)
	var prewarm_col := CollisionShape3D.new()
	prewarm_col.name = "PrewarmSphere"
	var prewarm_sphere := SphereShape3D.new()
	prewarm_sphere.radius = PREWARM_TRIGGER_RADIUS_M
	prewarm_col.shape = prewarm_sphere
	prewarm_area.add_child(prewarm_col)
	portal_group.add_child(prewarm_area)

	_portals_root.add_child(portal_group)
	_portal_areas[bid] = portal_group

	var record: Dictionary = {
		"ok": true,
		"building_id": bid,
		"region_id": region_id,
		"capital_id": str(spec.get("capital_id", region_id)),
		"entry_id": str(spec.get("entry_id", "")),
		"room_archetype": room_arch,
		"culture": culture,
		"label_zh": label_zh,
		"cell_id": cell_id,
		"cell_origin": cell_origin,
		"exterior_door_transform": door_xf,
		"outward_normal": out_norm,
		"seed": seed_val,
		"sub_portals": custom_sub_portals,
		"portal_node_path": str(portal_group.get_path()),
	}
	_registered_portals[bid] = record
	door_portal_registered.emit(bid, cell_id)
	return record.duplicate(true)


func unregister_door_portal(building_id: String) -> bool:
	var bid: String = building_id.strip_edges()
	if not _registered_portals.has(bid):
		return false
	if str(_active_cell.get("building_id", "")) == bid:
		exit_building(null, {"force_to_street": true})
	if _portal_areas.has(bid):
		_free_node_clean(_portal_areas[bid] as Node)
		_portal_areas.erase(bid)
	_prewarmed_buildings.erase(bid)
	_registered_portals.erase(bid)
	return true


## Pre-warm WP-INT-1 24-layer PBR shell kit, Rust SeedPropDresser rules, and catalog GLB LRU/prototypes
## when player enters outer 16m proximity zone. Keeps enter_building() strictly < 80ms!
func prewarm_building(building_id: String) -> Dictionary:
	_ensure_subsystems()
	var bid: String = building_id.strip_edges()
	if not _registered_portals.has(bid):
		return {"ok": false, "error": "unknown_building_id:" + bid}

	var t0: int = Time.get_ticks_usec()
	var rec: Dictionary = _registered_portals[bid] as Dictionary
	var room_arch: String = str(rec["room_archetype"])

	# 1. Warm WP-INT-1 SeedInteriorShellKit dependencies (24-layer PBR Texture2DArray + topology registry)
	_shell_kit.ensure_dependencies()

	# 2. Warm Rust SeedPropDresser rules & surface index
	_prop_dresser.ensure_initialized()

	# 3. Warm unique catalog GLB entries & LOD0 MultiMesh prototypes for this archetype (+ loft sub-archetype)
	var entries: Array[String] = _prop_dresser.get_prewarm_entries_for_archetype(room_arch, 44)
	var reg = _shell_kit.get_topology_registry()
	if reg != null and reg.has_archetype(room_arch):
		var a_spec: Dictionary = reg.get_archetype(room_arch)
		if str(a_spec.get("secondaryTopologyId", "")) == "LoftMezzanine" or str(a_spec.get("topologyId", "")) == "LoftMezzanine":
			for le: String in _prop_dresser.get_prewarm_entries_for_archetype("peasant_home", 16):
				if not entries.has(le):
					entries.append(le)
		if a_spec.has("subPortal") and a_spec["subPortal"] is Dictionary:
			var sub_z: String = str((a_spec["subPortal"] as Dictionary).get("subZoneId", ""))
			var sub_arch: String = _resolve_sub_zone_archetype(sub_z)
			for se: String in _prop_dresser.get_prewarm_entries_for_archetype(sub_arch, 16):
				if not entries.has(se):
					entries.append(se)

	var warmed_count: int = 0
	for eid: String in entries:
		var proto: Dictionary = _prop_dresser._get_or_extract_baked_prototype(eid, true)
		if bool(proto.get("ok", false)):
			warmed_count += 1

	var elapsed_ms: float = float(Time.get_ticks_usec() - t0) / 1000.0
	var info: Dictionary = {
		"ok": true,
		"building_id": bid,
		"cell_id": str(rec["cell_id"]),
		"room_archetype": room_arch,
		"warmed_glb_count": warmed_count,
		"elapsed_ms": snappedf(elapsed_ms, 0.01),
	}
	_prewarmed_buildings[bid] = info
	building_prewarmed.emit(bid, str(rec["cell_id"]), elapsed_ms)
	return info


## Transition player from exterior street into the registered building's main offset interior cell (< 80ms warm).
func enter_building(
	building_id: String,
	player_node: Node3D = null,
	opts: Dictionary = {}
) -> Dictionary:
	_ensure_subsystems()
	var bid: String = building_id.strip_edges()
	if not _registered_portals.has(bid):
		return {"ok": false, "error": "unknown_building_id:" + bid}

	var t0: int = Time.get_ticks_usec()
	var rec: Dictionary = _registered_portals[bid] as Dictionary
	var door_xf: Transform3D = rec["exterior_door_transform"] as Transform3D
	var out_norm: Vector3 = rec["outward_normal"] as Vector3

	# Cleanly tear down any active interior cell & clear any previous stack (0 leaks)
	_cell_stack.clear()
	if not _active_cell.is_empty():
		_teardown_active_cell("switch_building")

	# Save exact exterior street return transform (prefer live player transform if provided)
	if player_node != null and is_instance_valid(player_node):
		_saved_return_transform = player_node.global_transform
	else:
		var return_pos: Vector3 = door_xf.origin + out_norm * DEFAULT_RETURN_OFFSET_M
		var look_basis: Basis = Basis.looking_at(out_norm, Vector3.UP) if absf(out_norm.y) < 0.99 else door_xf.basis
		_saved_return_transform = Transform3D(look_basis, return_pos)
	_has_saved_return = true

	var build_res: Dictionary = _mount_cell_internal(
		bid,
		str(rec["region_id"]),
		str(rec.get("capital_id", rec["region_id"])),
		"main",
		str(rec["room_archetype"]),
		str(rec["culture"]),
		str(rec["label_zh"]),
		int(rec.get("seed", 20261221)),
		0,
		player_node,
		opts,
		rec.get("sub_portals", []) as Array,
		Transform3D.IDENTITY,
		false
	)
	if not bool(build_res.get("ok", false)):
		return build_res

	var enter_ms: float = float(Time.get_ticks_usec() - t0) / 1000.0
	build_res["enter_elapsed_ms"] = snappedf(enter_ms, 0.01)
	_active_cell["enter_elapsed_ms"] = snappedf(enter_ms, 0.01)
	building_entered.emit(bid, str(build_res["cell_id"]), enter_ms)
	return build_res


## Descend or ascend through a nested InteriorSubPortal (e.g., 1F Tavern -> Deep Wine Cellar / Crypt / High Spire).
## Pushes current cell state + exact player return pose onto `cell_stack`.
func enter_sub_cell(
	sub_zone_id: String,
	player_node: Node3D = null,
	opts: Dictionary = {}
) -> Dictionary:
	_ensure_subsystems()
	if _active_cell.is_empty():
		return {"ok": false, "error": "not_inside_building"}

	var clean_sub: String = sub_zone_id.strip_edges().to_lower()
	if clean_sub.is_empty() or clean_sub == "main":
		return {"ok": false, "error": "invalid_sub_zone_id"}

	var t0: int = Time.get_ticks_usec()

	# Locate matching sub-portal metadata (or allow explicit spec override in opts)
	var sp_spec: Dictionary = {}
	for sp_v: Variant in (_active_cell.get("sub_portals", []) as Array):
		if sp_v is Dictionary and str((sp_v as Dictionary).get("sub_zone_id", "")).to_lower() == clean_sub:
			sp_spec = (sp_v as Dictionary).duplicate(true)
			break

	var bid: String = str(_active_cell["building_id"])
	var region_id: String = str(_active_cell["region_id"])
	var capital_id: String = str(_active_cell["capital_id"])
	var culture: String = str(_active_cell["culture"])
	var parent_origin: Vector3 = _active_cell["cell_origin"] as Vector3

	# Capture exact player return transform inside parent cell before descending
	var parent_return_xf: Transform3D = _active_cell.get("interior_spawn_transform", Transform3D.IDENTITY) as Transform3D
	if player_node != null and is_instance_valid(player_node):
		parent_return_xf = player_node.global_transform
	elif sp_spec.has("return_local_pos"):
		parent_return_xf = Transform3D(Basis.IDENTITY, parent_origin + (sp_spec["return_local_pos"] as Vector3))

	# Push parent cell frame onto nested `cell_stack`
	_cell_stack.append({
		"building_id": bid,
		"region_id": region_id,
		"capital_id": capital_id,
		"sub_zone_id": str(_active_cell.get("sub_zone_id", "main")),
		"cell_id": str(_active_cell["cell_id"]),
		"room_archetype": str(_active_cell["room_archetype"]),
		"culture": culture,
		"label_zh": str(_active_cell.get("label_zh", bid)),
		"seed": int(_active_cell.get("seed", 20261221)),
		"overrides": (_active_cell.get("overrides", {}) as Dictionary).duplicate(true),
		"custom_sub_portals": (_active_cell.get("custom_sub_portals", []) as Array).duplicate(true),
		"return_transform": parent_return_xf,
	})

	# Cleanly dehydrate & free parent cell nodes (RoomStream persists all parent state + RoomCustomizer swaps!)
	_teardown_active_cell("enter_sub_cell")

	var target_arch: String = str(opts.get(
		"room_archetype",
		sp_spec.get("target_archetype", _resolve_sub_zone_archetype(clean_sub))
	))
	var target_label: String = str(opts.get("label_zh", sp_spec.get("label_zh", clean_sub)))
	var target_seed: int = int(opts.get("seed", _fnv1a_32("%s::%s::%s" % [region_id, bid, clean_sub])))
	var sub_overrides: Dictionary = (opts.get("shell_overrides", {}) as Dictionary).duplicate(true) if (opts.get("shell_overrides", null) is Dictionary) else {}
	if clean_sub == "spire_top" and not sub_overrides.has("roofProfileId"):
		sub_overrides["roofProfileId"] = "OculusSkylightDome"
	elif (clean_sub.contains("cellar") or clean_sub.contains("crypt") or clean_sub.contains("vault") or clean_sub.contains("tunnel")) and not sub_overrides.has("lightingMood"):
		sub_overrides["lightingMood"] = "cellar_lantern_dim"
	if not opts.is_empty():
		for ok_k: Variant in opts.keys():
			if str(ok_k) in ["include_architectural_props", "include_woven_rug", "quality_tier"]:
				sub_overrides[ok_k] = opts[ok_k]

	var depth: int = _cell_stack.size()
	var build_res: Dictionary = _mount_cell_internal(
		bid,
		region_id,
		capital_id,
		clean_sub,
		target_arch,
		culture,
		target_label,
		target_seed,
		depth,
		player_node,
		sub_overrides,
		[],
		Transform3D.IDENTITY,
		false
	)
	if not bool(build_res.get("ok", false)):
		return build_res

	var enter_ms: float = float(Time.get_ticks_usec() - t0) / 1000.0
	build_res["enter_elapsed_ms"] = snappedf(enter_ms, 0.01)
	build_res["stack_depth"] = depth
	_active_cell["enter_elapsed_ms"] = snappedf(enter_ms, 0.01)
	sub_cell_entered.emit(bid, clean_sub, str(build_res["cell_id"]), depth, enter_ms)
	return build_res


## Return one level up the `cell_stack` (e.g., Deep Cellar -> 1F Tavern, restoring exact 1F return pose
## and persisted RoomCustomizer surface uniforms). If stack is empty, exits cleanly to the street!
func return_to_parent_cell(player_node: Node3D = null, opts: Dictionary = {}) -> Dictionary:
	if _active_cell.is_empty():
		return {"ok": false, "error": "not_inside_building"}
	if _cell_stack.is_empty():
		return exit_building(player_node, opts)

	var t0: int = Time.get_ticks_usec()
	var exited_sub: String = str(_active_cell.get("sub_zone_id", ""))
	var bid: String = str(_active_cell.get("building_id", ""))
	var freed_nodes: int = _teardown_active_cell("return_parent_cell")

	var parent_frame: Dictionary = _cell_stack.pop_back() as Dictionary
	var depth: int = _cell_stack.size()
	var return_xf: Transform3D = parent_frame.get("return_transform", Transform3D.IDENTITY) as Transform3D

	var build_res: Dictionary = _mount_cell_internal(
		str(parent_frame["building_id"]),
		str(parent_frame["region_id"]),
		str(parent_frame["capital_id"]),
		str(parent_frame["sub_zone_id"]),
		str(parent_frame["room_archetype"]),
		str(parent_frame["culture"]),
		str(parent_frame["label_zh"]),
		int(parent_frame["seed"]),
		depth,
		player_node,
		(parent_frame.get("overrides", {}) as Dictionary).duplicate(true),
		(parent_frame.get("custom_sub_portals", []) as Array).duplicate(true),
		return_xf,
		true
	)
	if not bool(build_res.get("ok", false)):
		return build_res

	var elapsed_ms: float = float(Time.get_ticks_usec() - t0) / 1000.0
	build_res["exited_sub_zone_id"] = exited_sub
	build_res["restored_return_transform"] = return_xf
	build_res["freed_sub_nodes"] = freed_nodes
	build_res["stack_depth"] = depth
	build_res["elapsed_ms"] = snappedf(elapsed_ms, 0.01)
	sub_cell_exited.emit(bid, exited_sub, str(build_res["cell_id"]), depth, elapsed_ms)
	return build_res


## Live `< 0.1 ms` dynamic time-of-day interior lighting update (noon shafts -> golden dusk -> cozy night hearth).
func apply_time_of_day(hour_f: float) -> Dictionary:
	_active_time_of_day_h = fposmod(hour_f, 24.0)
	if _active_cell.is_empty():
		return {"ok": true, "inside_building": false, "hour": _active_time_of_day_h}
	var shell_root: Node3D = _active_cell.get("shell_root", null) as Node3D
	var res: Dictionary = ShellKitScript.apply_time_of_day_to_shell(shell_root, _active_time_of_day_h)
	_active_cell["time_of_day_h"] = _active_time_of_day_h
	if _lighting_frame != null and _lighting_profile_active:
		var peeper_cfg: Dictionary = SeedWorldgenConfig.get_section("lighting_peeper")
		var amb_scale: float = float(res.get("ambient_scale_mul", 1.0))
		var fog_scale: float = float(res.get("fog_density_mul", 1.0))
		var indoor_amb_mul: float = clampf(float(peeper_cfg.get("indoor_ambient_scale", 0.18)) * amb_scale, 0.10, 0.24)
		var cell_origin: Vector3 = _active_cell.get("cell_origin", Vector3.ZERO) as Vector3
		_lighting_frame.request_profile(INTERIOR_LIGHTING_PROFILE_OWNER, {
			"fog_density_mul": 0.35 * fog_scale,
			"fog_height_offset_m": cell_origin.y,
			"ambient_mul": indoor_amb_mul,
			"exposure_bias": 0.04,
			"is_indoors": true,
			"enclosure_01": 1.0,
		})
	res["inside_building"] = true
	return res


## Audits the active interior cell for passage clearance (>= 1.1m entrance lane),
## 0 floating props, 0 overlaps, 0 door obstructions, and <= 2 active shadow-casting lights.
func audit_active_cell_craft() -> Dictionary:
	if _active_cell.is_empty():
		return {"ok": false, "reason": "not_inside_building"}
	var shell_info: Dictionary = _active_cell.get("shell_info", {}) as Dictionary
	var dress_info: Dictionary = _active_cell.get("dress_info", {}) as Dictionary
	var shell_root: Node3D = _active_cell.get("shell_root", null) as Node3D
	var active_shadows: int = 0
	var practical_warm_lights: int = 0
	if shell_root != null and is_instance_valid(shell_root):
		for ch: Node in shell_root.get_children():
			if ch is Light3D:
				var l: Light3D = ch as Light3D
				if l.shadow_enabled:
					active_shadows += 1
				var lrole: String = str(l.get_meta("light_role", ""))
				if lrole in ["hearth_fire", "practical_sconce", "chandelier"]:
					practical_warm_lights += 1
	var passage: Dictionary = CapitalInteriorScript.audit_interior_passage_clearance(dress_info, shell_info)
	var missing_n: int = int(_active_cell.get("missing_glb_count", 0))
	var obb_n: int = int(_active_cell.get("obb_overlap_count", 0))
	var door_n: int = int(_active_cell.get("door_obstructed_count", 0))
	var float_n: int = int(passage.get("floating_prop_count", 0))
	var lane_ok: bool = bool(passage.get("entrance_lane_ok", false))
	var perf_cfg: Dictionary = SeedWorldgenConfig.get_section("perf_guardrails")
	var max_shadow_cap: int = mini(2, maxi(0, int(perf_cfg.get("indoor_max_shadow_hearths", 2))))
	var ok_all: bool = (
		active_shadows <= max_shadow_cap
		and practical_warm_lights >= 2
		and missing_n == 0
		and obb_n == 0
		and door_n == 0
		and float_n == 0
		and lane_ok
	)
	return {
		"ok": ok_all,
		"building_id": str(_active_cell.get("building_id", "")),
		"room_archetype": str(_active_cell.get("room_archetype", "")),
		"culture": str(_active_cell.get("culture", "")),
		"active_shadow_lights": active_shadows,
		"practical_warm_lights": practical_warm_lights,
		"missing_glb_count": missing_n,
		"obb_overlap_count": obb_n,
		"door_obstructed_count": door_n,
		"floating_prop_count": float_n,
		"entrance_clear_width_m": float(passage.get("entrance_clear_width_m", 0.0)),
		"entrance_lane_ok": lane_ok,
		"density_props_per_m2": float(_active_cell.get("density_props_per_m2", 0.0)),
		"furnished_count": int(_active_cell.get("furnished_count", 0)),
		"layer_counts": (_active_cell.get("layer_counts", {}) as Dictionary).duplicate(true),
	}


## Live `< 0.1 ms` RoomCustomizer surface swap (`wallpaper`, `flooring`, `wainscot`, `ceiling`)
## on the currently active instanced interior cell, persisted immediately in RoomStream!
func swap_active_surface(
	part_kind: String,
	new_asset_id: String,
	extra_opts: Dictionary = {}
) -> Dictionary:
	_ensure_subsystems()
	if _active_cell.is_empty():
		return {"ok": false, "reason": "not_inside_building"}
	var cell_id: String = str(_active_cell["cell_id"])
	var room_dict: Dictionary = _room_stream.get_room(cell_id)
	if room_dict.is_empty():
		return {"ok": false, "reason": "active_room_not_hydrated"}
	var kind_low: String = part_kind.strip_edges().to_lower()
	var part_id: String = "surface_%s" % kind_low
	var opts_copy: Dictionary = extra_opts.duplicate(true)
	opts_copy["kind"] = kind_low
	return _room_customizer.swap_surface_live(room_dict, part_id, new_asset_id, _room_stream, opts_copy)


## Read live shader uniform layer index for a surface slot on the active cell's ShaderMaterial.
func get_active_surface_override_layer(part_kind: String) -> int:
	if _active_cell.is_empty():
		return -1
	var mat: ShaderMaterial = _active_cell.get("shell_material", null) as ShaderMaterial
	if mat == null:
		return -1
	match part_kind.strip_edges().to_lower():
		"flooring":
			return int(mat.get_shader_parameter("override_floor_layer"))
		"wallpaper":
			return int(mat.get_shader_parameter("override_wall_layer"))
		"wainscot":
			return int(mat.get_shader_parameter("override_wainscot_layer"))
		"ceiling":
			return int(mat.get_shader_parameter("override_ceiling_layer"))
		_:
			return -1


static func _resolve_sub_zone_archetype(sub_zone_id: String) -> String:
	var key: String = sub_zone_id.strip_edges().to_lower()
	if SUB_ZONE_ARCHETYPE_MAP.has(key):
		return str(SUB_ZONE_ARCHETYPE_MAP[key])
	if key.contains("crypt") or key.contains("shrine"):
		return "temple_shrine"
	if key.contains("spire") or key.contains("archive") or key.contains("study"):
		return "library_study"
	if key.contains("alchemy") or key.contains("lab"):
		return "alchemist_apothecary"
	if key.contains("wing") or key.contains("manor"):
		return "noble_hall"
	return "warehouse_cellar"


func _mount_cell_internal(
	bid: String,
	region_id: String,
	capital_id: String,
	sub_zone_id: String,
	room_arch: String,
	culture: String,
	label_zh: String,
	seed_val: int,
	stack_depth: int,
	player_node: Node3D,
	opts: Dictionary,
	custom_sub_portals: Array,
	override_player_xf: Transform3D,
	use_override_player_xf: bool
) -> Dictionary:
	var cell_id: String = compute_cell_id(bid, region_id, sub_zone_id)
	var cell_origin: Vector3 = compute_cell_origin(bid, region_id, sub_zone_id, stack_depth)

	# 1. Construct offset cell root at deterministic y = -100m (-40m per nested level)
	var cell_root := Node3D.new()
	cell_root.name = "InteriorCell_%s_%s" % [bid.validate_node_name(), sub_zone_id.validate_node_name()]
	cell_root.position = cell_origin
	cell_root.set_meta("building_id", bid)
	cell_root.set_meta("sub_zone_id", sub_zone_id)
	cell_root.set_meta("cell_id", cell_id)
	cell_root.set_meta("room_archetype", room_arch)
	cell_root.set_meta("culture", culture)
	_cells_root.add_child(cell_root)

	# 2. Build WP-INT-1 extensible multi-topology 24-layer PBR shell + Jolt colliders + lights + PartGraph
	var shell_opts: Dictionary = opts.duplicate(true)
	if not shell_opts.has("include_architectural_props"):
		shell_opts["include_architectural_props"] = false
	if not shell_opts.has("quality_tier"):
		shell_opts["quality_tier"] = "High"
	var resolved_culture: String = MaterialBindingScript.resolve_culture_id(str(shell_opts.get("culture", culture)))
	shell_opts["culture"] = resolved_culture
	var active_hour_h: float = float(shell_opts.get("time_of_day_h", _active_time_of_day_h))
	shell_opts["time_of_day_h"] = active_hour_h
	_active_time_of_day_h = fposmod(active_hour_h, 24.0)
	shell_opts["is_indoors"] = true
	var shell_info: Dictionary = _shell_kit.build_interior_shell(room_arch, shell_opts)
	if not bool(shell_info.get("ok", false)):
		_free_node_clean(cell_root)
		return shell_info
	var shell_root: Node3D = shell_info.get("shell_root", shell_info.get("root", null)) as Node3D
	if shell_root != null:
		cell_root.add_child(shell_root)
	var shell_mat: ShaderMaterial = shell_info.get("material", null) as ShaderMaterial
	var dims: Vector3 = shell_info.get("dimensions_m", Vector3(10.0, 4.0, 8.0)) as Vector3
	var collider_stats: Dictionary = shell_info.get("collider_stats", {}) as Dictionary

	# 3. Dress interior via Rust 4-layer SeedPropDresser (0.7-1.2 props/m2, MultiMesh batched!)
	var shell_rug_bounds_raw: Variant = shell_info.get("shell_rug_bounds", [])
	var shell_sconces_raw: Variant = shell_info.get("shell_sconces", [])
	var shell_rug_bounds: Array = (shell_rug_bounds_raw as Array).duplicate(true) if (shell_rug_bounds_raw is Array) else []
	var shell_sconces: Array = (shell_sconces_raw as Array).duplicate(true) if (shell_sconces_raw is Array) else []
	var dress_opts: Dictionary = {
		"shell_rug_bounds": shell_rug_bounds,
		"shell_sconces": shell_sconces,
	}
	var dress_info: Dictionary = CapitalInteriorScript.dress_capital_building_interior(
		{
			"id": "%s_%s" % [bid, sub_zone_id] if sub_zone_id != "main" else bid,
			"role": room_arch,
			"pos": Vector3.ZERO,
		},
		capital_id,
		cell_root,
		_hydrator,
		seed_val,
		shell_info,
		_prop_dresser,
		dress_opts
	)
	_prepare_static_gi_and_bake(cell_root, shell_info)

	# 4. Mount interior Exit / Return-to-Parent Door Portal Area3D at South doorway
	var exit_local: Vector3 = shell_info.get("exit_door_local", Vector3(0.0, 0.0, dims.z * 0.5 - 0.5)) as Vector3
	var is_nested: bool = stack_depth > 0
	var parent_label: String = str((_cell_stack[_cell_stack.size() - 1] as Dictionary).get("label_zh", "上一层")) if is_nested else "室外"
	var exit_area := Area3D.new()
	exit_area.name = "InteriorExitDoorPortal"
	exit_area.position = exit_local
	exit_area.monitoring = true
	exit_area.monitorable = true
	exit_area.set_meta("interactable_id", "exit_door::%s::%s" % [bid, sub_zone_id])
	exit_area.set_meta("interactable_kind", "door_portal")
	exit_area.set_meta("interactable_label", "离开 %s" % label_zh)
	exit_area.set_meta("interactable_hint", "[E] 返回 %s" % parent_label)
	exit_area.set_meta("portal_action", "return_parent_cell" if is_nested else "exit_interior_cell")
	exit_area.set_meta("building_id", bid)
	exit_area.set_meta("sub_zone_id", sub_zone_id)
	exit_area.set_meta("cell_id", cell_id)
	var exit_col := CollisionShape3D.new()
	exit_col.name = "ExitDoorTriggerBox"
	var exit_box := BoxShape3D.new()
	exit_box.size = Vector3(1.85, 2.5, 1.2)
	exit_col.shape = exit_box
	exit_col.position = Vector3(0.0, 1.25, 0.0)
	exit_area.add_child(exit_col)
	cell_root.add_child(exit_area)

	# 5. Mount nested InteriorSubPortal Area3Ds (cellar trapdoor / crypt stair / high spire / side wing)
	var mounted_sub_portals: Array[Dictionary] = _mount_sub_portals_for_cell(
		cell_root, bid, cell_id, room_arch, sub_zone_id, stack_depth, dims, custom_sub_portals
	)

	# 6. Build RoomStream parts dictionary (4 surface slots + shell openings) & hydrate persistent state
	var prev_rev: int = _room_stream.get_revision(cell_id)
	var next_rev: int = maxi(1, prev_rev)
	var furniture_list: Array = []
	for p_rec: Variant in (dress_info.get("placements", []) as Array):
		if p_rec is Dictionary:
			var pd: Dictionary = p_rec as Dictionary
			furniture_list.append({
				"id": str(pd.get("placement_id", pd.get("slot_id", ""))),
				"entry": str(pd.get("entry_id", pd.get("entry", ""))),
				"portal_id": "door_main",
			})

	var default_parts: Dictionary = _build_default_customizer_parts(shell_info)
	var stream_res: Dictionary = _room_stream.hydrate({
		"room_id": cell_id,
		"portal_id": "door_main",
		"parts": default_parts,
		"furniture": furniture_list,
		"openings": [
			{"id": "door_main", "open_ratio": 0.0, "infill": "wood"},
			{"id": "window_west", "open_ratio": 0.15, "infill": "glass"},
		],
		"prop_layout_digest_sha256": str(dress_info.get("layout_digest_sha256", "")),
	}, next_rev)

	# 7. Bind SeedInteriorMaterialBinding + RoomCustomizer directly to active cell & replay persisted surface swaps!
	var persisted_swaps_applied: int = 0
	if shell_mat != null:
		_room_customizer.bind_interior_cell(cell_id, _shell_kit.get_material_binding(), shell_mat, cell_root)
		var hydrated_room: Dictionary = _room_stream.get_room(cell_id)
		if hydrated_room.has("parts") and hydrated_room["parts"] is Dictionary:
			var replay_res: Dictionary = _room_customizer.apply_persisted_surface_parts(cell_id, hydrated_room["parts"] as Dictionary)
			persisted_swaps_applied = int(replay_res.get("applied_count", 0))

	# 8. Couple AcousticPortals (deeper subterranean reverb & muffling for nested sub-cells!)
	_acoustics.clear()
	_acoustics.add_room(0, 0, 0.08, AcousticPortalsScript.MEDIUM_AIR)
	var wet_reverb: float = float(shell_info.get("reverb_wet_01", 0.42 if is_nested else 0.28))
	_acoustics.add_room(1, 0, wet_reverb, AcousticPortalsScript.MEDIUM_AIR)
	_acoustics.add_portal(1, 0, 1, cell_origin + exit_local, 0.02 if is_nested else 0.05, 24.0 if is_nested else 18.0, 2.2)
	var ac_prop: Array = _acoustics.propagate(
		{"event_id": 1, "room_id": 0, "position": cell_origin + exit_local + Vector3(0.0, 1.5, 4.0), "level_db": 64.0},
		[{"listener_id": 1, "room_id": 1, "position": cell_origin + Vector3(0.0, 1.6, 0.0), "right": Vector3.RIGHT}]
	)
	_last_acoustic_result = (ac_prop[0] as Dictionary) if not ac_prop.is_empty() else {}

	# 9. Route indoor exposure/ambient/fog through sole Environment writer `SeedLightingFrame.request_profile`
	var peeper_cfg: Dictionary = SeedWorldgenConfig.get_section("lighting_peeper")
	var tod_env: Dictionary = MaterialBindingScript.evaluate_time_of_day_lighting(_active_time_of_day_h)
	var indoor_amb_mul: float = clampf(
		float(peeper_cfg.get("indoor_ambient_scale", 0.18)) * float(tod_env.get("ambient_scale_mul", 1.0)),
		0.10,
		0.24
	)
	if _lighting_frame != null:
		_lighting_frame.request_profile(INTERIOR_LIGHTING_PROFILE_OWNER, {
			"fog_density_mul": 0.35 * float(tod_env.get("fog_density_mul", 1.0)),
			"fog_height_offset_m": cell_origin.y,
			"ambient_mul": indoor_amb_mul,
			"exposure_bias": 0.04,
			"is_indoors": true,
			"enclosure_01": 1.0,
		})
		_lighting_profile_active = true
	_last_lighting_profile = _city_lighting.apply_light_profile("Zone B", "clear", {
		"quality_tier": str(opts.get("quality_tier", "High")),
		"interior_ratio_01": 1.0,
		"camera_altitude_m": cell_origin.y + 1.6,
	})

	# 10. Compute interior spawn transform & teleport player (or restore exact return pose on pop)
	var spawn_local: Vector3 = shell_info.get("spawn_local", Vector3(0.0, 0.05, dims.z * 0.5 - 1.35)) as Vector3
	var spawn_xf: Transform3D = override_player_xf if use_override_player_xf else Transform3D(Basis.IDENTITY, cell_origin + spawn_local)
	if player_node != null and is_instance_valid(player_node):
		player_node.global_transform = spawn_xf

	var visit_key: String = bid if sub_zone_id == "main" else "%s::%s" % [bid, sub_zone_id]
	_cell_visit_counts[visit_key] = int(_cell_visit_counts.get(visit_key, 0)) + 1

	var gross_m2: float = float(dress_info.get("gross_floor_m2", dims.x * dims.z))
	var mounted_n: int = int(dress_info.get("mounted_count", 0))
	var density_v: float = float(dress_info.get("density_props_per_m2", float(mounted_n) / maxf(gross_m2, 1.0)))

	_active_cell = {
		"building_id": bid,
		"region_id": region_id,
		"capital_id": capital_id,
		"sub_zone_id": sub_zone_id,
		"cell_id": cell_id,
		"room_archetype": room_arch,
		"culture": culture,
		"label_zh": label_zh,
		"seed": seed_val,
		"overrides": opts.duplicate(true),
		"custom_sub_portals": custom_sub_portals.duplicate(true),
		"cell_origin": cell_origin,
		"root": cell_root,
		"shell_root": shell_root,
		"shell_material": shell_mat,
		"furnishings_root": dress_info.get("root", null),
		"exit_area": exit_area,
		"sub_portals": mounted_sub_portals,
		"interior_spawn_transform": spawn_xf,
		"exit_portal_pos": cell_origin + exit_local,
		"walkable_area_m2": float(dress_info.get("walkable_area_m2", dims.x * dims.z * 0.72)),
		"gross_floor_m2": gross_m2,
		"furnished_count": mounted_n,
		"density_props_per_m2": density_v,
		"layer_counts": (dress_info.get("layer_counts", {}) as Dictionary).duplicate(true),
		"real_glb_count": int(dress_info.get("real_glb_count", mounted_n)),
		"unique_glb_count": int(dress_info.get("unique_glb_count", mounted_n)),
		"missing_glb_count": int(dress_info.get("missing_glb_count", 0)),
		"npc_anchor_count": int(dress_info.get("npc_anchor_count", 0)),
		"door_obstructed_count": int(dress_info.get("door_obstructed_count", 0)),
		"obb_overlap_count": int(dress_info.get("obb_overlap_count", 0)),
		"lane_clearance_ok": bool(dress_info.get("lane_clearance_ok", true)),
		"min_lane_m": float(dress_info.get("min_lane_m", 0.95)),
		"sunken_pit_prop_count": int(dress_info.get("sunken_pit_prop_count", 0)),
		"loft_prop_count": int(dress_info.get("loft_prop_count", 0)),
		"multimesh_batch_count": int(dress_info.get("multimesh_batch_count", 0)),
		"multimesh_instance_count": int(dress_info.get("multimesh_instance_count", 0)),
		"draw_calls": int(dress_info.get("draw_calls", 2)),
		"collider_count": int(collider_stats.get("total", shell_info.get("collider_count", 0))),
		"light_count": int(shell_info.get("light_count", 0)),
		"shadow_hearth_count": int(shell_info.get("shadow_hearth_count", 0)),
		"shadow_spot_count": int(shell_info.get("shadow_spot_count", 0)),
		"total_shadow_lights": int(shell_info.get("total_shadow_lights", 0)),
		"practical_sconce_count": int(shell_info.get("practical_sconce_count", 0)),
		"time_of_day_h": _active_time_of_day_h,
		"voxel_gi": shell_info.get("voxel_gi", null),
		"reflection_probe": shell_info.get("reflection_probe", null),
		"fog_volume": shell_info.get("fog_volume", null),
		"persisted_swaps_applied": persisted_swaps_applied,
		"shell_rug_bounds": shell_rug_bounds,
		"shell_sconces": shell_sconces,
		"shell_info": shell_info,
		"dress_info": dress_info,
		"stream_result": stream_res,
		"prewarmed": _prewarmed_buildings.has(bid),
		"enter_elapsed_ms": 0.0,
	}

	return {
		"ok": true,
		"building_id": bid,
		"sub_zone_id": sub_zone_id,
		"cell_id": cell_id,
		"stack_depth": stack_depth,
		"room_archetype": room_arch,
		"culture": resolved_culture,
		"cell_origin": cell_origin,
		"interior_spawn_transform": spawn_xf,
		"exit_portal_pos": cell_origin + exit_local,
		"gross_floor_m2": gross_m2,
		"walkable_area_m2": float(_active_cell["walkable_area_m2"]),
		"furnished_count": mounted_n,
		"density_props_per_m2": density_v,
		"layer_counts": (_active_cell["layer_counts"] as Dictionary).duplicate(true),
		"real_glb_count": int(_active_cell["real_glb_count"]),
		"unique_glb_count": int(_active_cell["unique_glb_count"]),
		"missing_glb_count": int(_active_cell["missing_glb_count"]),
		"npc_anchor_count": int(_active_cell["npc_anchor_count"]),
		"door_obstructed_count": int(_active_cell["door_obstructed_count"]),
		"obb_overlap_count": int(_active_cell["obb_overlap_count"]),
		"lane_clearance_ok": bool(_active_cell["lane_clearance_ok"]),
		"min_lane_m": float(_active_cell["min_lane_m"]),
		"sunken_pit_prop_count": int(_active_cell["sunken_pit_prop_count"]),
		"loft_prop_count": int(_active_cell["loft_prop_count"]),
		"multimesh_batch_count": int(_active_cell["multimesh_batch_count"]),
		"multimesh_instance_count": int(_active_cell["multimesh_instance_count"]),
		"draw_calls": int(_active_cell["draw_calls"]),
		"collider_count": int(_active_cell["collider_count"]),
		"light_count": int(_active_cell["light_count"]),
		"shadow_hearth_count": int(_active_cell["shadow_hearth_count"]),
		"shadow_spot_count": int(_active_cell["shadow_spot_count"]),
		"total_shadow_lights": int(_active_cell["total_shadow_lights"]),
		"practical_sconce_count": int(_active_cell["practical_sconce_count"]),
		"time_of_day_h": _active_time_of_day_h,
		"has_voxel_gi": _active_cell.get("voxel_gi", null) != null,
		"has_reflection_probe": _active_cell.get("reflection_probe", null) != null,
		"has_fog_volume": _active_cell.get("fog_volume", null) != null,
		"lighting_profile_owner": String(INTERIOR_LIGHTING_PROFILE_OWNER),
		"sub_portals": mounted_sub_portals.duplicate(true),
		"persisted_swaps_applied": persisted_swaps_applied,
		"prewarmed": bool(_active_cell["prewarmed"]),
		"visit_count": int(_cell_visit_counts[visit_key]),
		"restored_from_snapshot": bool(stream_res.get("restored_from_snapshot", false)),
		"acoustic_profile": _last_acoustic_result.duplicate(true),
		"lighting_interior_ratio_01": float(_last_lighting_profile.get("interior_ratio_01", 1.0)),
	}


func _build_default_customizer_parts(shell_info: Dictionary) -> Dictionary:
	var parts: Dictionary = {}
	var slots: Dictionary = shell_info.get("customizer_slots", {}) as Dictionary
	var binding = _shell_kit.get_material_binding()
	for sid_raw: Variant in slots.keys():
		var sid: String = str(sid_raw)
		var slot: Dictionary = slots[sid_raw] as Dictionary
		var kind_s: String = str(slot.get("kind", "")).to_lower()
		var layer_i: int = int(slot.get("layer", -1))
		var asset_s: String = str(slot.get("asset_id", ""))
		if asset_s.is_empty() and layer_i >= 0 and binding != null and layer_i < binding.KIT_NAMES.size():
			asset_s = binding.KIT_NAMES[layer_i]
		parts[sid] = {
			"kind": kind_s,
			"asset_id": asset_s if not asset_s.is_empty() else sid,
			"layer_index": layer_i,
			"customized": false,
			"width_m": float(slot.get("width_m", 1.25)),
			"height_m": float(slot.get("height_m", 2.1)),
			"floor_id": 0,
			"is_load_bearing": false,
		}
	# Ensure all 4 surface slots are always registered for RoomCustomizer hot-swaps
	var defaults: Dictionary = {
		"surface_flooring": {"kind": "flooring", "asset_id": "int_floor_oak_wide_planks", "layer_index": 0},
		"surface_wallpaper": {"kind": "wallpaper", "asset_id": "int_wall_aged_lime_plaster", "layer_index": 6},
		"surface_wainscot": {"kind": "wainscot", "asset_id": "int_wainscot_oak_paneled_dado", "layer_index": 12},
		"surface_ceiling": {"kind": "ceiling", "asset_id": "int_ceiling_dark_plank_deck", "layer_index": 16},
	}
	for dk: String in defaults.keys():
		if not parts.has(dk):
			var d: Dictionary = defaults[dk] as Dictionary
			parts[dk] = {
				"kind": str(d["kind"]),
				"asset_id": str(d["asset_id"]),
				"layer_index": int(d["layer_index"]),
				"customized": false,
				"floor_id": 0,
				"is_load_bearing": false,
			}
	return parts


func _mount_sub_portals_for_cell(
	cell_root: Node3D,
	bid: String,
	cell_id: String,
	room_arch: String,
	sub_zone_id: String,
	stack_depth: int,
	dims: Vector3,
	custom_sub_portals: Array
) -> Array[Dictionary]:
	var specs: Array[Dictionary] = []
	# Prevent infinite recursion inside cellar sub-cells unless explicitly authored
	if sub_zone_id == "main" and stack_depth == 0:
		var reg = _shell_kit.get_topology_registry()
		if reg != null and reg.has_archetype(room_arch):
			var a_spec: Dictionary = reg.get_archetype(room_arch)
			if a_spec.has("subPortal") and a_spec["subPortal"] is Dictionary:
				var sp: Dictionary = a_spec["subPortal"] as Dictionary
				var sz_id: String = str(sp.get("subZoneId", "")).strip_edges().to_lower()
				if not sz_id.is_empty():
					specs.append({
						"sub_zone_id": sz_id,
						"portal_kind": str(sp.get("portalKind", "trapdoor_cellar")),
						"label_zh": str(sp.get("labelZh", sz_id)),
						"target_archetype": str(sp.get("targetArchetype", _resolve_sub_zone_archetype(sz_id))),
					})
	for csp_v: Variant in custom_sub_portals:
		if not (csp_v is Dictionary):
			continue
		var csp: Dictionary = csp_v as Dictionary
		var csz: String = str(csp.get("sub_zone_id", csp.get("subZoneId", ""))).strip_edges().to_lower()
		if csz.is_empty() or csz == sub_zone_id:
			continue
		var dup: bool = false
		for ex: Dictionary in specs:
			if str(ex["sub_zone_id"]) == csz:
				dup = true
				break
		if not dup:
			specs.append({
				"sub_zone_id": csz,
				"portal_kind": str(csp.get("portal_kind", csp.get("portalKind", "trapdoor_cellar"))),
				"label_zh": str(csp.get("label_zh", csp.get("labelZh", csz))),
				"target_archetype": str(csp.get("target_archetype", csp.get("targetArchetype", _resolve_sub_zone_archetype(csz)))),
			})

	var mounted: Array[Dictionary] = []
	var hw: float = dims.x * 0.5
	var hd: float = dims.z * 0.5
	for si: int in range(specs.size()):
		var s: Dictionary = specs[si]
		var sz_id: String = str(s["sub_zone_id"])
		var p_kind: String = str(s["portal_kind"])
		var lbl: String = str(s["label_zh"])
		var tgt_arch: String = str(s["target_archetype"])
		var local_pos := Vector3(-hw + 1.25 + float(si) * 1.6, 0.0, hd - 1.35)
		var return_pos := Vector3(local_pos.x + 0.65, 0.05, local_pos.z)

		var sub_area := Area3D.new()
		sub_area.name = "InteriorSubPortal_%s" % sz_id.validate_node_name()
		sub_area.position = local_pos
		sub_area.monitoring = true
		sub_area.monitorable = true
		sub_area.set_meta("interactable_id", "sub_portal::%s::%s" % [bid, sz_id])
		sub_area.set_meta("interactable_kind", "door_portal")
		sub_area.set_meta("interactable_label", lbl)
		sub_area.set_meta("interactable_hint", "[E] 进入 %s" % lbl)
		sub_area.set_meta("portal_action", "enter_sub_cell")
		sub_area.set_meta("portal_kind", p_kind)
		sub_area.set_meta("building_id", bid)
		sub_area.set_meta("parent_cell_id", cell_id)
		sub_area.set_meta("sub_zone_id", sz_id)
		sub_area.set_meta("target_archetype", tgt_arch)

		var col := CollisionShape3D.new()
		col.name = "SubPortalTriggerBox"
		var box := BoxShape3D.new()
		box.size = Vector3(1.5, 2.2, 1.5)
		col.shape = box
		col.position = Vector3(0.0, 1.1, 0.0)
		sub_area.add_child(col)
		cell_root.add_child(sub_area)

		mounted.append({
			"sub_zone_id": sz_id,
			"portal_kind": p_kind,
			"label_zh": lbl,
			"target_archetype": tgt_arch,
			"local_pos": local_pos,
			"return_local_pos": return_pos,
			"interactable_id": "sub_portal::%s::%s" % [bid, sz_id],
		})
	return mounted


## Exit active interior cell to exterior street, persist RoomStream state, restore exact exterior transform,
## and free 100% of cell nodes/RIDs. Pass `{"step_out_one_level": true}` to step out one sub-cell level.
func exit_building(player_node: Node3D = null, opts: Dictionary = {}) -> Dictionary:
	if _active_cell.is_empty():
		return {"ok": false, "error": "not_inside_building"}

	if bool(opts.get("step_out_one_level", false)) and not _cell_stack.is_empty():
		return return_to_parent_cell(player_node, opts)

	var t0: int = Time.get_ticks_usec()
	var bid: String = str(_active_cell.get("building_id", ""))
	var cell_id: String = str(_active_cell.get("cell_id", ""))
	var return_xf: Transform3D = _saved_return_transform

	_cell_stack.clear()
	var freed_nodes: int = _teardown_active_cell("exit_building")

	# Withdraw indoor lighting profile from SeedLightingFrame (sole Environment writer)
	if _lighting_frame != null and _lighting_profile_active:
		_lighting_frame.withdraw_profile(INTERIOR_LIGHTING_PROFILE_OWNER)
		_lighting_profile_active = false
	# Restore exterior CityLighting profile
	if _city_lighting != null:
		_last_lighting_profile = _city_lighting.apply_light_profile("Zone B", "clear", {
			"interior_ratio_01": 0.0,
		})

	if player_node != null and is_instance_valid(player_node) and _has_saved_return:
		player_node.global_transform = return_xf

	var exit_ms: float = float(Time.get_ticks_usec() - t0) / 1000.0
	building_exited.emit(bid, cell_id, exit_ms)
	return {
		"ok": true,
		"building_id": bid,
		"cell_id": cell_id,
		"return_transform": return_xf,
		"freed_nodes": freed_nodes,
		"exit_elapsed_ms": snappedf(exit_ms, 0.01),
	}


func _teardown_active_cell(reason: String) -> int:
	if _active_cell.is_empty():
		return 0
	var cell_id: String = str(_active_cell.get("cell_id", ""))
	if _room_customizer != null and is_instance_valid(_room_customizer):
		_room_customizer.unbind_interior_cell(cell_id)
	if _room_stream != null and is_instance_valid(_room_stream) and _room_stream.is_room_hydrated(cell_id):
		_room_stream.dehydrate(cell_id, reason)

	var freed_nodes: int = 0
	var cell_root: Node = _active_cell.get("root", null) as Node
	if cell_root != null and is_instance_valid(cell_root):
		_clear_multimeshes_recursive(cell_root)
		if _hydrator != null:
			var rel: Dictionary = _hydrator.release_hydrated_hierarchy(cell_root)
			freed_nodes = int(rel.get("freed_nodes", 0))
		else:
			_free_node_clean(cell_root)
			freed_nodes = 1

	_active_cell.clear()
	return freed_nodes


static func _clear_multimeshes_recursive(node: Node) -> void:
	if node == null or not is_instance_valid(node):
		return
	if node is MultiMeshInstance3D:
		var mmi: MultiMeshInstance3D = node as MultiMeshInstance3D
		if mmi.has_meta("instance_transforms"):
			mmi.remove_meta("instance_transforms")
		if mmi.has_meta("instance_positions"):
			mmi.remove_meta("instance_positions")
		mmi.material_override = null
		mmi.multimesh = null
	for child: Node in node.get_children():
		_clear_multimeshes_recursive(child)


static func _serialize_transform(xf: Transform3D) -> Dictionary:
	var o: Vector3 = xf.origin
	var b: Basis = xf.basis
	return {
		"origin": [o.x, o.y, o.z],
		"basis": [
			b.x.x, b.x.y, b.x.z,
			b.y.x, b.y.y, b.y.z,
			b.z.x, b.z.y, b.z.z,
		],
	}


static func _deserialize_transform(raw: Variant) -> Transform3D:
	if not (raw is Dictionary):
		return Transform3D.IDENTITY
	var d: Dictionary = raw as Dictionary
	var ro_raw: Variant = d.get("origin", null)
	var rb_raw: Variant = d.get("basis", null)
	var origin := Vector3.ZERO
	if ro_raw is Array and (ro_raw as Array).size() >= 3:
		var ro: Array = ro_raw as Array
		origin = Vector3(float(ro[0]), float(ro[1]), float(ro[2]))
	var basis := Basis.IDENTITY
	if rb_raw is Array and (rb_raw as Array).size() >= 9:
		var rb: Array = rb_raw as Array
		basis = Basis(
			Vector3(float(rb[0]), float(rb[1]), float(rb[2])),
			Vector3(float(rb[3]), float(rb[4]), float(rb[5])),
			Vector3(float(rb[6]), float(rb[7]), float(rb[8]))
		)
	return Transform3D(basis, origin)


## Capture deterministic JSON-safe multi-level state snapshot for F5 quick-save & multiplayer sync.
func capture_state(player_node: Node3D = null) -> Dictionary:
	_ensure_subsystems()
	var ret_o: Vector3 = _saved_return_transform.origin
	var ret_b: Basis = _saved_return_transform.basis

	var stack_out: Array[Dictionary] = []
	for fr: Dictionary in _cell_stack:
		stack_out.append({
			"building_id": str(fr.get("building_id", "")),
			"region_id": str(fr.get("region_id", "overworld")),
			"capital_id": str(fr.get("capital_id", "overworld")),
			"sub_zone_id": str(fr.get("sub_zone_id", "main")),
			"cell_id": str(fr.get("cell_id", "")),
			"room_archetype": str(fr.get("room_archetype", "")),
			"culture": str(fr.get("culture", "morningstar")),
			"label_zh": str(fr.get("label_zh", "")),
			"seed": int(fr.get("seed", 20261221)),
			"overrides": (fr.get("overrides", {}) as Dictionary).duplicate(true),
			"custom_sub_portals": (fr.get("custom_sub_portals", []) as Array).duplicate(true),
			"return_transform": _serialize_transform(fr.get("return_transform", Transform3D.IDENTITY) as Transform3D),
		})

	var active_player_xf: Dictionary = {}
	if not _active_cell.is_empty():
		var pxf: Transform3D = player_node.global_transform if (player_node != null and is_instance_valid(player_node)) else (_active_cell.get("interior_spawn_transform", Transform3D.IDENTITY) as Transform3D)
		active_player_xf = _serialize_transform(pxf)

	return {
		"schema_version": 2,
		"active_building_id": str(_active_cell.get("building_id", "")),
		"active_region_id": str(_active_cell.get("region_id", "overworld")),
		"active_capital_id": str(_active_cell.get("capital_id", "overworld")),
		"active_sub_zone_id": str(_active_cell.get("sub_zone_id", "main")),
		"active_cell_id": str(_active_cell.get("cell_id", "")),
		"active_room_archetype": str(_active_cell.get("room_archetype", "")),
		"active_culture": str(_active_cell.get("culture", "morningstar")),
		"active_time_of_day_h": _active_time_of_day_h,
		"active_label_zh": str(_active_cell.get("label_zh", "")),
		"active_seed": int(_active_cell.get("seed", 20261221)),
		"active_overrides": (_active_cell.get("overrides", {}) as Dictionary).duplicate(true),
		"active_custom_sub_portals": (_active_cell.get("custom_sub_portals", []) as Array).duplicate(true),
		"active_player_transform": active_player_xf,
		"cell_stack": stack_out,
		"has_saved_return": _has_saved_return,
		"saved_return_origin": [ret_o.x, ret_o.y, ret_o.z],
		"saved_return_basis": [
			ret_b.x.x, ret_b.x.y, ret_b.x.z,
			ret_b.y.x, ret_b.y.y, ret_b.y.z,
			ret_b.z.x, ret_b.z.y, ret_b.z.z,
		],
		"cell_visit_counts": _cell_visit_counts.duplicate(true),
		"registered_building_ids": get_registered_building_ids(),
		"room_stream_snapshot": _room_stream.export_prop_snapshot(),
	}


## Restore F9 quick-save snapshot cleanly, including nested `cell_stack` & RoomCustomizer surface swaps.
func restore_state(snapshot: Dictionary, player_node: Node3D = null) -> Dictionary:
	_ensure_subsystems()
	_cell_stack.clear()
	if not _active_cell.is_empty():
		_teardown_active_cell("restore_state")

	if snapshot.get("room_stream_snapshot", null) is Dictionary:
		_room_stream.import_prop_snapshot(snapshot["room_stream_snapshot"] as Dictionary, false)
	if snapshot.get("cell_visit_counts", null) is Dictionary:
		_cell_visit_counts = (snapshot["cell_visit_counts"] as Dictionary).duplicate(true)

	_has_saved_return = bool(snapshot.get("has_saved_return", false))
	var ro_raw: Variant = snapshot.get("saved_return_origin", null)
	var rb_raw: Variant = snapshot.get("saved_return_basis", null)
	if ro_raw is Array and (ro_raw as Array).size() >= 3:
		var ro: Array = ro_raw as Array
		var origin := Vector3(float(ro[0]), float(ro[1]), float(ro[2]))
		var basis := Basis.IDENTITY
		if rb_raw is Array and (rb_raw as Array).size() >= 9:
			var rb: Array = rb_raw as Array
			basis = Basis(
				Vector3(float(rb[0]), float(rb[1]), float(rb[2])),
				Vector3(float(rb[3]), float(rb[4]), float(rb[5])),
				Vector3(float(rb[6]), float(rb[7]), float(rb[8]))
			)
		_saved_return_transform = Transform3D(basis, origin)

	# Restore full nested cell_stack (schema v2)
	for fr_raw: Variant in (snapshot.get("cell_stack", []) as Array):
		if not (fr_raw is Dictionary):
			continue
		var fr: Dictionary = fr_raw as Dictionary
		_cell_stack.append({
			"building_id": str(fr.get("building_id", "")),
			"region_id": str(fr.get("region_id", "overworld")),
			"capital_id": str(fr.get("capital_id", "overworld")),
			"sub_zone_id": str(fr.get("sub_zone_id", "main")),
			"cell_id": str(fr.get("cell_id", "")),
			"room_archetype": str(fr.get("room_archetype", "shop_market_interior")),
			"culture": str(fr.get("culture", "morningstar")),
			"label_zh": str(fr.get("label_zh", "")),
			"seed": int(fr.get("seed", 20261221)),
			"overrides": (fr.get("overrides", {}) as Dictionary).duplicate(true),
			"custom_sub_portals": (fr.get("custom_sub_portals", []) as Array).duplicate(true),
			"return_transform": _deserialize_transform(fr.get("return_transform", null)),
		})

	var active_bid: String = str(snapshot.get("active_building_id", "")).strip_edges()
	var active_sub: String = str(snapshot.get("active_sub_zone_id", "main")).strip_edges().to_lower()
	if active_sub.is_empty():
		active_sub = "main"

	if snapshot.has("active_time_of_day_h"):
		_active_time_of_day_h = fposmod(float(snapshot.get("active_time_of_day_h", 14.5)), 24.0)
	if not active_bid.is_empty() and _registered_portals.has(active_bid):
		var rec: Dictionary = _registered_portals[active_bid] as Dictionary
		var has_pxf: bool = (snapshot.get("active_player_transform", null) is Dictionary) and not (snapshot["active_player_transform"] as Dictionary).is_empty()
		var pxf: Transform3D = _deserialize_transform(snapshot.get("active_player_transform", null)) if has_pxf else Transform3D.IDENTITY
		var enter_res: Dictionary = _mount_cell_internal(
			active_bid,
			str(snapshot.get("active_region_id", rec["region_id"])),
			str(snapshot.get("active_capital_id", rec.get("capital_id", rec["region_id"]))),
			active_sub,
			str(snapshot.get("active_room_archetype", rec["room_archetype"])),
			str(snapshot.get("active_culture", rec["culture"])),
			str(snapshot.get("active_label_zh", rec["label_zh"])),
			int(snapshot.get("active_seed", rec.get("seed", 20261221))),
			_cell_stack.size(),
			player_node,
			(snapshot.get("active_overrides", {}) as Dictionary).duplicate(true) if (snapshot.get("active_overrides", null) is Dictionary) else {},
			(snapshot.get("active_custom_sub_portals", rec.get("sub_portals", [])) as Array).duplicate(true) if (snapshot.get("active_custom_sub_portals", null) is Array) else (rec.get("sub_portals", []) as Array).duplicate(true),
			pxf,
			has_pxf
		)
		return {
			"ok": bool(enter_res.get("ok", false)),
			"restored_inside": active_bid,
			"restored_sub_zone_id": active_sub,
			"restored_stack_depth": _cell_stack.size(),
			"enter": enter_res,
		}
	if _lighting_frame != null and _lighting_profile_active:
		_lighting_frame.withdraw_profile(INTERIOR_LIGHTING_PROFILE_OWNER)
		_lighting_profile_active = false
	return {"ok": true, "restored_inside": "", "restored_sub_zone_id": "", "restored_stack_depth": 0}


## Free 100% of owned nodes, Area3Ds, PropDresser, RoomCustomizer, and hydrator resources (0 orphan / 0 RID leaks).
func cleanup() -> void:
	_cell_stack.clear()
	if not _active_cell.is_empty():
		_teardown_active_cell("cleanup")

	for bid_raw: Variant in _portal_areas.keys():
		_free_node_clean(_portal_areas[bid_raw] as Node)
	_portal_areas.clear()
	_registered_portals.clear()
	_prewarmed_buildings.clear()
	_cell_visit_counts.clear()
	_last_acoustic_result.clear()
	_last_lighting_profile.clear()
	_has_saved_return = false
	_saved_return_transform = Transform3D.IDENTITY

	_free_node_clean(_cells_root)
	_cells_root = null
	_free_node_clean(_portals_root)
	_portals_root = null

	if _owns_prop_dresser and _prop_dresser != null and is_instance_valid(_prop_dresser):
		_prop_dresser.cleanup()
		_free_node_clean(_prop_dresser)
	_prop_dresser = null
	_owns_prop_dresser = false

	if _owns_room_customizer and _room_customizer != null and is_instance_valid(_room_customizer):
		_free_node_clean(_room_customizer)
	_room_customizer = null
	_owns_room_customizer = false

	if _owns_room_stream:
		_free_node_clean(_room_stream)
	_room_stream = null
	_owns_room_stream = false

	if _shell_kit != null:
		_shell_kit = null
	if _acoustics != null:
		_acoustics.clear()
		_acoustics = null
	if _lighting_frame != null and _lighting_profile_active:
		_lighting_frame.withdraw_profile(INTERIOR_LIGHTING_PROFILE_OWNER)
	_lighting_profile_active = false
	_lighting_frame = null
	_free_node_clean(_city_lighting)
	_city_lighting = null

	if _owns_hydrator and _hydrator != null:
		_hydrator.clear_cache()
	_hydrator = null
	_owns_hydrator = false


static func _prepare_static_gi_and_bake(cell_root: Node3D, shell_info: Dictionary) -> void:
	if cell_root == null or not is_instance_valid(cell_root):
		return
	var stack: Array[Node] = [cell_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur is GeometryInstance3D and not (cur is Decal):
			var gi: GeometryInstance3D = cur as GeometryInstance3D
			if gi.gi_mode != GeometryInstance3D.GI_MODE_STATIC:
				gi.gi_mode = GeometryInstance3D.GI_MODE_STATIC
		for ch: Node in cur.get_children():
			stack.append(ch)
	var vgi: VoxelGI = shell_info.get("voxel_gi", null) as VoxelGI
	if vgi == null or not is_instance_valid(vgi):
		return
	var is_headless: bool = OS.has_feature("headless") or DisplayServer.get_name().to_lower() == "headless"
	if not is_headless and RenderingServer.get_rendering_device() != null and cell_root.is_inside_tree():
		vgi.bake(cell_root)


static func _free_node_clean(node: Node) -> void:
	if node != null and is_instance_valid(node):
		var p: Node = node.get_parent()
		if p != null:
			p.remove_child(node)
		node.free()
