class_name SeedDungeonDelveRuntime
extends Node3D

## Deepwell Dungeons, Quest-Graph, Campaign, Companion & Warfront Runtime (Track B7).
##
## Features:
## - Places a dramatic glowing runic Deepwell Entrance Portal cleanly at Frontier Ruins
##   (Zone W, w_frontier_ruins_ridge, y = 36.0m) with zero overlap against landmarks/NPCs.
## - Bridges the Rust GDExtension `SeedWorldDirectorNode` (strictly untyped via ClassDB,
##   with deterministic GDScript fallback if GDExt is absent).
## - Constructs walkable, Jolt-collided 3D stepped-voxel dungeon floors underground at
##   y = -180.0m (vaulted stone corridors, torchlit chambers, hazard tiles, interactive
##   treasure chests, Option B monsters + milestone floor boss with CreatureAnimator,
##   descending stairs to floor + 1, and glowing Return Portal back to the surface).
## - Exposes campaign/quest-graph/warfront advancement, companion party & tactical
##   formation control, F5/F9 director snapshots, macro-world Journal summary, and
##   strict 0-orphan / 0-RID leak teardown.

const FRONTIER_RUINS_PORTAL_POS: Vector3 = Vector3(-792.0, 36.0, -832.0)
const FRONTIER_RUINS_RETURN_OFFSET: Vector3 = Vector3(0.0, 0.2, 4.5)
const DUNGEON_BASE_Y: float = -180.0
const DEFAULT_WORLD_SEED: int = 202604

var _world_seed: int = DEFAULT_WORLD_SEED
var _director_node: Node = null
var _owns_director_node: bool = false
var _backend_name: String = "gdscript_fallback"

var _portal_root: Node3D = null
var _overworld_portal_pos: Vector3 = FRONTIER_RUINS_PORTAL_POS
var _saved_overworld_pos: Vector3 = FRONTIER_RUINS_PORTAL_POS + FRONTIER_RUINS_RETURN_OFFSET

var _floor_root: Node3D = null
var _floor_geo_root: Node3D = null
var _floor_lights_root: Node3D = null
var _floor_chests_root: Node3D = null
var _floor_monsters_root: Node3D = null
var _floor_portals_root: Node3D = null

var _in_dungeon: bool = false
var _current_floor: int = 0
var _highest_reached_floor: int = 0
var _current_encounter_id: String = ""
var _current_layout: Dictionary = {}
var _current_spawn_pos: Vector3 = Vector3(0.0, DUNGEON_BASE_Y, 2.5)
var _current_return_portal_pos: Vector3 = Vector3(0.0, DUNGEON_BASE_Y, 5.2)
var _current_next_floor_pos: Vector3 = Vector3(0.0, DUNGEON_BASE_Y, -54.0)
var _current_boss_id: String = ""
var _current_boss_pos: Vector3 = Vector3.ZERO

var _active_monsters: Array[Dictionary] = []
var _active_chests: Array[Dictionary] = []
var _active_hazards: Array[Dictionary] = []
var _torch_lights: Array[OmniLight3D] = []
var _overworld_portal_mats: Array[StandardMaterial3D] = []
var _floor_glow_mats: Array[StandardMaterial3D] = []
var _delve_clock: float = 0.0

# Deterministic GDScript fallback state (used only if SeedWorldDirectorNode is absent)
var _fb_day: int = 0
var _fb_formation: String = "vanguard"
var _fb_tactic_order: String = "follow"
var _fb_companions: Array[String] = []
var _fb_opened_chests: Dictionary = {}
var _fb_cleared_floors: Array[int] = []
var _fb_frontier_pressure_pm: int = 600
var _fb_quest_stage: String = "stg_locate_portal"


func _ready() -> void:
	_ensure_director_node()
	if _portal_root == null:
		setup_overworld_portal(_overworld_portal_pos)


func _exit_tree() -> void:
	clear_delve()


func initialize_director(world_seed: int = DEFAULT_WORLD_SEED, world_layout: Dictionary = {}) -> bool:
	_world_seed = world_seed
	_ensure_director_node()

	var ok: bool = true
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("init_director"):
		ok = bool(_director_node.call("init_director", _world_seed))
		_backend_name = "rust_gdext"
	else:
		_backend_name = "gdscript_fallback"
		_fb_day = 0
		_fb_formation = "vanguard"
		_fb_tactic_order = "follow"
		_fb_companions.clear()
		_fb_opened_chests.clear()
		_fb_cleared_floors.clear()
		_fb_frontier_pressure_pm = 600
		_fb_quest_stage = "stg_locate_portal"

	var anchor_pos: Vector3 = _resolve_frontier_portal_anchor(world_layout)
	setup_overworld_portal(anchor_pos)
	return ok


func get_director_node() -> Node:
	_ensure_director_node()
	return _director_node


func get_backend_name() -> String:
	_ensure_director_node()
	return _backend_name


func is_in_dungeon() -> bool:
	return _in_dungeon


func get_current_floor() -> int:
	return _current_floor


func get_overworld_portal_position() -> Vector3:
	return _overworld_portal_pos


func get_overworld_portal_node() -> Node3D:
	return _portal_root


func set_overworld_return_pos(pos: Vector3) -> void:
	_saved_overworld_pos = pos


func get_active_monsters() -> Array[Dictionary]:
	return _active_monsters


func get_active_chests() -> Array[Dictionary]:
	return _active_chests


func setup_overworld_portal(anchor_pos: Vector3 = FRONTIER_RUINS_PORTAL_POS) -> Node3D:
	_clear_overworld_portal()
	_overworld_portal_pos = anchor_pos
	_saved_overworld_pos = anchor_pos + FRONTIER_RUINS_RETURN_OFFSET

	_portal_root = Node3D.new()
	_portal_root.name = "DeepwellEntrancePortal"
	_portal_root.position = anchor_pos
	_portal_root.set_meta("interactable_id", "deepwell_entrance_portal")
	_portal_root.set_meta("interactable_kind", "door")
	_portal_root.set_meta("interactable_label", "深井地下城入口 (第 1 层)")
	_portal_root.set_meta("interactable_hint", "[E] 进入深井地下城 (第 1 层)")
	_portal_root.set_meta("interactable_priority", 95)
	_portal_root.set_meta("portal_action", "enter_deepwell")
	_portal_root.set_meta("target_floor", 1)
	_portal_root.set_meta("zone_id", "Zone W")
	add_child(_portal_root)

	# Build stepped-voxel runic stone arch and basalt plinth
	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var stone_dark: Color = Color(0.24, 0.25, 0.29, 1.0)
	var stone_mid: Color = Color(0.35, 0.36, 0.40, 1.0)
	var rune_trim: Color = Color(0.74, 0.56, 0.28, 1.0)

	# 3-tier stepped basalt plinth
	_append_box_to_surface(st, Vector3(0.0, 0.18, 0.0), Vector3(7.6, 0.36, 5.4), stone_dark)
	_append_box_to_surface(st, Vector3(0.0, 0.48, -0.1), Vector3(6.2, 0.28, 4.2), stone_mid)
	_append_box_to_surface(st, Vector3(0.0, 0.72, -0.2), Vector3(5.0, 0.20, 3.0), stone_dark)

	# Twin stepped runic pillars
	for side: float in [-2.1, 2.1]:
		_append_box_to_surface(st, Vector3(side, 1.15, -0.2), Vector3(1.15, 0.70, 1.15), stone_mid)
		_append_box_to_surface(st, Vector3(side, 2.85, -0.2), Vector3(0.92, 2.75, 0.92), stone_dark)
		_append_box_to_surface(st, Vector3(side, 4.45, -0.2), Vector3(1.22, 0.48, 1.22), stone_mid)
		_append_box_to_surface(st, Vector3(side * 0.88, 2.85, 0.28), Vector3(0.22, 2.2, 0.16), rune_trim)

	# Stepped lintel & keystone crown
	_append_box_to_surface(st, Vector3(0.0, 4.95, -0.2), Vector3(5.6, 0.62, 1.18), stone_mid)
	_append_box_to_surface(st, Vector3(0.0, 5.52, -0.2), Vector3(3.8, 0.54, 1.02), stone_dark)
	_append_box_to_surface(st, Vector3(0.0, 6.02, -0.2), Vector3(1.5, 0.52, 1.16), rune_trim)

	st.generate_normals()
	var arch_mesh: ArrayMesh = st.commit()
	var arch_mi: MeshInstance3D = MeshInstance3D.new()
	arch_mi.name = "RunicArchMesh"
	arch_mi.mesh = arch_mesh
	var arch_mat: StandardMaterial3D = StandardMaterial3D.new()
	arch_mat.vertex_color_use_as_albedo = true
	arch_mat.roughness = 0.86
	arch_mi.material_override = arch_mat
	_portal_root.add_child(arch_mi)

	# Glowing runic portal membrane
	var vortex_mi: MeshInstance3D = MeshInstance3D.new()
	vortex_mi.name = "RunicPortalGlow"
	var vortex_box: BoxMesh = BoxMesh.new()
	vortex_box.size = Vector3(3.15, 3.75, 0.18)
	vortex_mi.mesh = vortex_box
	vortex_mi.position = Vector3(0.0, 2.68, -0.2)
	var glow_mat: StandardMaterial3D = StandardMaterial3D.new()
	glow_mat.albedo_color = Color(0.16, 0.72, 0.92, 0.82)
	glow_mat.emission_enabled = true
	glow_mat.emission = Color(0.24, 0.82, 1.0, 1.0)
	glow_mat.emission_energy_multiplier = 2.4
	glow_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	glow_mat.roughness = 0.2
	vortex_mi.material_override = glow_mat
	_overworld_portal_mats.append(glow_mat)
	_portal_root.add_child(vortex_mi)

	# Portal runic OmniLight3D
	var light: OmniLight3D = OmniLight3D.new()
	light.name = "PortalBeaconLight"
	light.position = Vector3(0.0, 3.0, 0.6)
	light.light_color = Color(0.32, 0.84, 1.0, 1.0)
	light.light_energy = 2.6
	light.omni_range = 14.0
	_portal_root.add_child(light)

	# Floating interactable label
	var lbl: Label3D = Label3D.new()
	lbl.name = "PortalInteractLabel"
	lbl.text = "[E] 进入深井地下城 (第 1 层)"
	lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	lbl.font_size = 32
	lbl.pixel_size = 0.011
	lbl.position = Vector3(0.0, 6.75, 0.0)
	lbl.modulate = Color(0.76, 0.95, 1.0, 1.0)
	_portal_root.add_child(lbl)

	# Jolt StaticBody3D collision + InteractionRay target
	var body: StaticBody3D = StaticBody3D.new()
	body.name = "PortalCollisionBody"
	body.set_meta("interactable_id", "deepwell_entrance_portal")
	body.set_meta("interactable_kind", "door")
	body.set_meta("interactable_label", "深井地下城入口 (第 1 层)")
	body.set_meta("interactable_hint", "[E] 进入深井地下城 (第 1 层)")
	body.set_meta("interactable_priority", 95)
	body.set_meta("portal_action", "enter_deepwell")
	body.set_meta("target_floor", 1)
	_portal_root.add_child(body)

	var col_base: CollisionShape3D = CollisionShape3D.new()
	col_base.name = "PlinthCollider"
	var b_base: BoxShape3D = BoxShape3D.new()
	b_base.size = Vector3(7.6, 0.72, 5.4)
	col_base.shape = b_base
	col_base.position = Vector3(0.0, 0.36, 0.0)
	body.add_child(col_base)

	var col_gate: CollisionShape3D = CollisionShape3D.new()
	col_gate.name = "PortalGateCollider"
	var b_gate: BoxShape3D = BoxShape3D.new()
	b_gate.size = Vector3(5.2, 4.6, 1.2)
	col_gate.shape = b_gate
	col_gate.position = Vector3(0.0, 2.9, -0.2)
	body.add_child(col_gate)

	return _portal_root


func enter_deepwell_floor(floor_index: int, hydrator: Object) -> Dictionary:
	if floor_index < 1 or floor_index > 100:
		return {
			"ok": false,
			"error": "floor_index must be in 1..100",
			"floor_index": floor_index,
		}

	_ensure_director_node()
	var layout: Dictionary = _generate_floor_layout(floor_index)
	if not bool(layout.get("ok", false)):
		return {
			"ok": false,
			"error": str(layout.get("error", "layout_generation_failed")),
			"floor_index": floor_index,
		}

	# Cleanly free any previous underground dungeon floor first (0 leaks)
	_clear_active_floor_nodes()

	_floor_root = Node3D.new()
	_floor_root.name = "DeepwellFloor_%02d" % floor_index
	_floor_root.position = Vector3(0.0, DUNGEON_BASE_Y, 0.0)
	add_child(_floor_root)

	_floor_geo_root = Node3D.new()
	_floor_geo_root.name = "VaultedStoneArchitecture"
	_floor_root.add_child(_floor_geo_root)

	_floor_lights_root = Node3D.new()
	_floor_lights_root.name = "TorchlightChambers"
	_floor_root.add_child(_floor_lights_root)

	_floor_chests_root = Node3D.new()
	_floor_chests_root.name = "TreasureChests"
	_floor_root.add_child(_floor_chests_root)

	_floor_monsters_root = Node3D.new()
	_floor_monsters_root.name = "DungeonMonsters"
	_floor_root.add_child(_floor_monsters_root)

	_floor_portals_root = Node3D.new()
	_floor_portals_root.name = "DungeonPortalsAndStairs"
	_floor_root.add_child(_floor_portals_root)

	var rooms: Array = layout.get("rooms", []) as Array
	var corridors: Array = layout.get("corridors", []) as Array
	var hazards: Array = layout.get("hazard_tiles", []) as Array
	var monster_spawns: Array = layout.get("monster_spawns", []) as Array
	var chests: Array = layout.get("treasure_chests", []) as Array

	# 1. Construct walkable Jolt-collided 3D stepped-voxel dungeon architecture
	_build_dungeon_architecture(floor_index, rooms, corridors)

	# 2. Construct hazard tiles
	_build_hazard_tiles(hazards)

	# 3. Construct Return Portal (Room 0) and Descending Stairs (Final Room)
	var ret_spec: Dictionary = layout.get("return_portal", {}) as Dictionary
	var ret_local: Vector3 = _vec3_from_variant(ret_spec.get("pos", [0.0, 0.0, 5.2]))
	_build_return_portal(ret_spec, ret_local)

	var next_spec: Dictionary = layout.get("next_floor_stairs", {}) as Dictionary
	var next_local: Vector3 = _vec3_from_variant(next_spec.get("pos", [0.0, 0.0, -54.0]))
	_build_descending_stairs(next_spec, next_local, floor_index)

	# 4. Hydrate interactive Treasure Chests
	_spawn_dungeon_chests(chests, hydrator)

	# 5. Hydrate hostile Option B Monsters & Milestone Floor Boss
	_spawn_dungeon_monsters(monster_spawns, hydrator)

	var spawn_local: Vector3 = _vec3_from_variant(layout.get("spawn_pos", [0.0, 0.0, 2.5]))
	_current_spawn_pos = Vector3(spawn_local.x, DUNGEON_BASE_Y + spawn_local.y + 0.05, spawn_local.z)
	_current_return_portal_pos = Vector3(ret_local.x, DUNGEON_BASE_Y + ret_local.y, ret_local.z)
	_current_next_floor_pos = Vector3(next_local.x, DUNGEON_BASE_Y + next_local.y, next_local.z)

	_in_dungeon = true
	_current_floor = floor_index
	if floor_index > _highest_reached_floor:
		_highest_reached_floor = floor_index
	_current_encounter_id = str(layout.get("encounter_id", "enc_dw_f%03d" % floor_index))
	_current_layout = layout.duplicate(true)
	_current_boss_id = str(layout.get("boss_id", ""))
	_current_boss_pos = Vector3.ZERO
	for m: Dictionary in _active_monsters:
		if bool(m.get("is_boss", false)):
			var mn: Node3D = m.get("node", null) as Node3D
			if mn != null:
				_current_boss_pos = mn.global_position
			break

	return {
		"ok": true,
		"floor_index": floor_index,
		"stratum": str(layout.get("stratum", "F01-10")),
		"encounter_id": _current_encounter_id,
		"backend": _backend_name,
		"spawn_pos": _current_spawn_pos,
		"return_portal_pos": _current_return_portal_pos,
		"next_floor_pos": _current_next_floor_pos,
		"room_count": rooms.size(),
		"corridor_count": corridors.size(),
		"monster_count": _active_monsters.size(),
		"chest_count": _active_chests.size(),
		"hazard_count": _active_hazards.size(),
		"boss_id": _current_boss_id,
		"boss_pos": _current_boss_pos,
		"layout": _current_layout,
	}


func exit_to_overworld() -> Dictionary:
	var prev_floor: int = _current_floor
	var retreat_receipt: Dictionary = {}
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("retreat_deepwell_to_surface"):
		var raw_ret: String = str(_director_node.call("retreat_deepwell_to_surface"))
		var parsed: Variant = JSON.parse_string(raw_ret)
		if parsed is Dictionary:
			retreat_receipt = parsed as Dictionary

	_clear_active_floor_nodes()
	return {
		"ok": true,
		"returned_from_floor": prev_floor,
		"overworld_pos": _saved_overworld_pos,
		"portal_pos": _overworld_portal_pos,
		"retreat_receipt": retreat_receipt,
	}


func open_dungeon_chest(chest_id: String, slot_index: int = 0) -> Dictionary:
	var cid: String = chest_id.strip_edges()
	if cid.is_empty():
		return {"ok": false, "error": "empty_chest_id"}

	var result: Dictionary = {}
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("open_deepwell_chest"):
		var raw: String = str(_director_node.call("open_deepwell_chest", cid, slot_index))
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			result = parsed as Dictionary
	else:
		var key: String = "%s::%s" % [_current_encounter_id, cid]
		if _fb_opened_chests.has(key):
			result = {"ok": false, "code": "chest_open_rejected", "error": "chest already opened"}
		else:
			_fb_opened_chests[key] = true
			result = {
				"ok": true,
				"chest_id": cid,
				"encounter_id": _current_encounter_id,
				"slot_index": slot_index,
				"reward_id": "dw_t1_warden_lantern",
				"reward_name_zh": "深井守望提灯",
				"instance_id": "inst_fb_%s" % cid,
			}

	if bool(result.get("ok", false)):
		for ch: Dictionary in _active_chests:
			if str(ch.get("chest_id", "")) == cid:
				ch["opened"] = true
				var lbl: Label3D = ch.get("label_node", null) as Label3D
				if lbl != null and is_instance_valid(lbl):
					lbl.text = "%s [已开启]" % str(ch.get("label_zh", "深井宝箱"))
					lbl.modulate = Color(0.62, 0.64, 0.66, 1.0)
				break
	return result


func defeat_dungeon_monster(monster_id: String) -> Dictionary:
	for m: Dictionary in _active_monsters:
		if str(m.get("id", "")) == monster_id:
			m["alive"] = false
			m["hp"] = 0.0
			var lbl: Label3D = m.get("hp_label", null) as Label3D
			if lbl != null and is_instance_valid(lbl):
				lbl.text = "%s [已击倒]" % str(m.get("name_zh", monster_id))
				lbl.modulate = Color(0.95, 0.84, 0.42, 1.0)
			var remaining: int = 0
			for other: Dictionary in _active_monsters:
				if bool(other.get("alive", true)):
					remaining += 1
			var settlement: Dictionary = {}
			if remaining == 0:
				settlement = _settle_active_floor_clear()
			return {
				"ok": true,
				"monster_id": monster_id,
				"was_boss": bool(m.get("is_boss", false)),
				"remaining_monsters": remaining,
				"floor_cleared": remaining == 0,
				"settlement": settlement,
			}
	return {"ok": false, "error": "monster_not_found"}


func advance_campaign_and_warfront(day: int, action: Dictionary = {}) -> Dictionary:
	_ensure_director_node()
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("advance_campaign_and_warfront"):
		var raw: String = str(_director_node.call("advance_campaign_and_warfront", day, JSON.stringify(action)))
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			return parsed as Dictionary

	# Deterministic GDScript fallback
	_fb_day = maxi(_fb_day, day)
	var act: String = str(action.get("action", "advance_day"))
	if act == "reinforce_front":
		_fb_frontier_pressure_pm = maxi(100, _fb_frontier_pressure_pm - 60)
	elif act == "advance_quest_stage":
		_fb_quest_stage = str(action.get("next_stage_id", "end_vanguard_push"))
	return get_macro_world_summary()


func manage_companion_party(cmd: Dictionary = {}) -> Dictionary:
	_ensure_director_node()
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("manage_companion_party"):
		var raw: String = str(_director_node.call("manage_companion_party", JSON.stringify(cmd)))
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			return parsed as Dictionary

	# Deterministic GDScript fallback
	var c: String = str(cmd.get("cmd", cmd.get("action", "status"))).to_lower()
	match c:
		"recruit":
			var rid: String = str(cmd.get("resident_id", "res_comp_kael"))
			if not _fb_companions.has(rid):
				_fb_companions.append(rid)
		"dismiss":
			var did: String = str(cmd.get("resident_id", ""))
			if did.is_empty() and not _fb_companions.is_empty():
				_fb_companions.pop_back()
			else:
				_fb_companions.erase(did)
		"set_formation", "switch_formation", "formation":
			_fb_formation = str(cmd.get("formation", "vanguard"))
		"issue_order", "order":
			_fb_tactic_order = str(cmd.get("order", "follow"))

	return {
		"ok": true,
		"formation": _fb_formation,
		"formation_kind": _fb_formation,
		"tactic_order": _fb_tactic_order,
		"party_size": 1 + _fb_companions.size(),
		"members": _fb_companions.duplicate(),
		"identity_audit": {"duplicate_clone_count": 0},
	}


func snapshot_director_json() -> String:
	_ensure_director_node()
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("snapshot_director_json"):
		return str(_director_node.call("snapshot_director_json"))
	return JSON.stringify({
		"schema_version": 1,
		"fallback": true,
		"world_seed": _world_seed,
		"day": _fb_day,
		"formation": _fb_formation,
		"tactic_order": _fb_tactic_order,
		"companions": _fb_companions,
		"opened_chests": _fb_opened_chests,
		"highest_reached_floor": _highest_reached_floor,
		"frontier_pressure_pm": _fb_frontier_pressure_pm,
		"quest_stage": _fb_quest_stage,
	})


func restore_director_json(json_str: String) -> bool:
	_ensure_director_node()
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("restore_director_json"):
		return bool(_director_node.call("restore_director_json", json_str))

	var parsed: Variant = JSON.parse_string(json_str)
	if not (parsed is Dictionary):
		return false
	var d: Dictionary = parsed as Dictionary
	if int(d.get("schema_version", 0)) != 1:
		return false
	_world_seed = int(d.get("world_seed", _world_seed))
	_fb_day = int(d.get("day", 0))
	_fb_formation = str(d.get("formation", "vanguard"))
	_fb_tactic_order = str(d.get("tactic_order", "follow"))
	_fb_companions.clear()
	for c: Variant in (d.get("companions", []) as Array):
		_fb_companions.append(str(c))
	_fb_opened_chests = (d.get("opened_chests", {}) as Dictionary).duplicate(true)
	_highest_reached_floor = int(d.get("highest_reached_floor", 0))
	_fb_frontier_pressure_pm = int(d.get("frontier_pressure_pm", 600))
	_fb_quest_stage = str(d.get("quest_stage", "stg_locate_portal"))
	return true


func get_macro_world_summary() -> Dictionary:
	_ensure_director_node()
	var base_summary: Dictionary = {}
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("get_macro_world_summary_json"):
		var raw: String = str(_director_node.call("get_macro_world_summary_json"))
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			base_summary = parsed as Dictionary

	if base_summary.is_empty():
		base_summary = {
			"ok": true,
			"world_seed": _world_seed,
			"day": _fb_day,
			"chapter_index": 1,
			"chapter_title_zh": "第一章: 深井井口与荒野遗迹",
			"unlocked_chapters": ["chapter_1_deepwell_collar"],
			"active_quests": [{
				"quest_id": "q_ch1_deepwell_threshold",
				"title_zh": "踏入深井第一层",
				"status": "active",
				"current_stage": _fb_quest_stage,
			}],
			"ready_quests": [],
			"completed_quests": [],
			"quest_dag_branches": [],
			"warfront_status": {
				"stance": "hostile",
				"frontier_pressure_pm": _fb_frontier_pressure_pm,
				"supply_stock": 220,
			},
			"regional_events": [],
			"companion_party": {
				"formation": _fb_formation,
				"formation_kind": _fb_formation,
				"tactic_order": _fb_tactic_order,
				"party_size": 1 + _fb_companions.size(),
				"members": _fb_companions.duplicate(),
			},
			"deepwell_status": {
				"current_floor": _current_floor,
				"highest_reached_floor": _highest_reached_floor,
				"cleared_floors": _fb_cleared_floors.duplicate(),
			},
		}

	# Enrich with live runtime delve info + SeedHud Journal J-tab arrays
	var dw_status: Dictionary = (base_summary.get("deepwell_status", {}) as Dictionary).duplicate(true)
	dw_status["in_dungeon"] = _in_dungeon
	dw_status["active_floor_index"] = _current_floor
	dw_status["portal_pos"] = _overworld_portal_pos
	dw_status["backend"] = _backend_name
	base_summary["deepwell_status"] = dw_status

	var journal_entries: Array[Dictionary] = []
	for q_raw: Variant in (base_summary.get("active_quests", []) as Array):
		if q_raw is Dictionary:
			var q: Dictionary = q_raw as Dictionary
			journal_entries.append({
				"id": str(q.get("quest_id", "")),
				"title": str(q.get("title_zh", "战役任务")),
				"detail": "阶段: %s | 状态: %s" % [str(q.get("current_stage", "")), str(q.get("status", "active"))],
				"completed": false,
			})
	for q_raw: Variant in (base_summary.get("completed_quests", []) as Array):
		if q_raw is Dictionary:
			var q: Dictionary = q_raw as Dictionary
			journal_entries.append({
				"id": str(q.get("quest_id", "")),
				"title": str(q.get("title_zh", "已完成任务")),
				"detail": "结局: %s" % str(q.get("completed_ending", "completed")),
				"completed": true,
			})

	var wf: Dictionary = base_summary.get("warfront_status", {}) as Dictionary
	var cp: Dictionary = base_summary.get("companion_party", {}) as Dictionary
	var explain_lines: Array[String] = [
		"战役章节: %s (第 %d 日)" % [str(base_summary.get("chapter_title_zh", "")), int(base_summary.get("day", 0))],
		"前线态势: %s | 边境压力 %d permille | 补给 %d" % [
			str(wf.get("stance", "hostile")),
			int(wf.get("frontier_pressure_pm", 0)),
			int(wf.get("supply_stock", 0)),
		],
		"同伴编队: %d 人 | 阵型 %s (%s) | 战术 %s" % [
			int(cp.get("party_size", 1)),
			str(cp.get("formation", "vanguard")),
			str(cp.get("formation_kind", "wedge")),
			str(cp.get("tactic_order", "follow")),
		],
		"深井进度: 当前第 %d 层 | 最高抵达第 %d 层 | 入口坐标 Zone W (%.0f, %.0f, %.0f)" % [
			_current_floor,
			int(dw_status.get("highest_reached_floor", _highest_reached_floor)),
			_overworld_portal_pos.x,
			_overworld_portal_pos.y,
			_overworld_portal_pos.z,
		],
	]

	base_summary["journal_entries"] = journal_entries
	base_summary["explain_lines"] = explain_lines
	return base_summary


func step_delve(delta: float, player_pos: Vector3) -> Dictionary:
	var dt: float = clampf(delta, 0.0, 0.1)
	_delve_clock += dt

	# Animate overworld runic arch pulse
	var pulse: float = 2.1 + 0.55 * sin(_delve_clock * 2.8)
	for mat: StandardMaterial3D in _overworld_portal_mats:
		if is_instance_valid(mat):
			mat.emission_energy_multiplier = pulse

	if not _in_dungeon:
		var dist_portal: float = player_pos.distance_to(_overworld_portal_pos)
		var near_overworld: Dictionary = {}
		if dist_portal <= 4.5:
			near_overworld = {
				"interactable_id": "deepwell_entrance_portal",
				"interactable_kind": "door",
				"interactable_label": "深井地下城入口 (第 1 层)",
				"interactable_hint": "[E] 进入深井地下城 (第 1 层)",
				"portal_action": "enter_deepwell",
				"target_floor": 1,
				"distance": dist_portal,
			}
		return {
			"in_dungeon": false,
			"floor_index": 0,
			"active_monsters": 0,
			"unopened_chests": 0,
			"hazard_damage": 0.0,
			"active_hazards_hit": [],
			"near_interactable": near_overworld,
		}

	# Flicker dungeon torches & pulse underground portal runes
	for idx: int in range(_torch_lights.size()):
		var tl: OmniLight3D = _torch_lights[idx]
		if is_instance_valid(tl):
			tl.light_energy = 2.0 + 0.28 * sin(_delve_clock * 5.2 + float(idx) * 1.7)
	for gmat: StandardMaterial3D in _floor_glow_mats:
		if is_instance_valid(gmat):
			gmat.emission_energy_multiplier = 2.0 + 0.45 * sin(_delve_clock * 3.1)

	# Step Option B dungeon monsters + CreatureAnimator + nocturnal dungeon eye glow
	var living_monsters: int = 0
	var dungeon_ambient: float = 0.12
	for m: Dictionary in _active_monsters:
		var mnode: Node3D = m.get("node", null) as Node3D
		if mnode == null or not is_instance_valid(mnode):
			continue
		var anim: CreatureAnimator = m.get("animator", null) as CreatureAnimator
		var alive: bool = bool(m.get("alive", true))
		if not alive:
			if anim != null and is_instance_valid(anim):
				anim.step_animation(dt)
				_sync_monster_eyes(m, {"blink_closed": 1.0, "night_glow": 0.0, "pupil_dilation": 0.25}, dungeon_ambient, false)
			continue

		living_monsters += 1
		var home_pos: Vector3 = m.get("home_pos", mnode.global_position) as Vector3
		var to_player: Vector3 = player_pos - mnode.global_position
		var horiz: Vector3 = Vector3(to_player.x, 0.0, to_player.z)
		var dist_p: float = horiz.length()
		var aggro_r: float = float(m.get("aggro_radius", 12.0))
		var is_boss: bool = bool(m.get("is_boss", false))
		var prim: String = "idle"
		var alertness: float = 0.35

		if dist_p <= aggro_r and dist_p > 0.2:
			alertness = 0.94
			var dir: Vector3 = horiz.normalized()
			mnode.rotation.y = lerp_angle(mnode.rotation.y, atan2(dir.x, dir.z), clampf(dt * 6.0, 0.0, 1.0))
			if dist_p <= (3.2 if is_boss else 2.2):
				prim = "attack"
			else:
				prim = "run" if dist_p > 5.0 else "prowl"
				var step_spd: float = 2.4 if is_boss else 2.8
				var candidate: Vector3 = mnode.position + Vector3(dir.x, 0.0, dir.z) * step_spd * dt
				var local_home: Vector3 = m.get("local_home_pos", mnode.position) as Vector3
				var leash: float = 7.5 if is_boss else 4.5
				if Vector2(candidate.x - local_home.x, candidate.z - local_home.z).length() <= leash:
					mnode.position = candidate
		else:
			var angle: float = _delve_clock * 0.55 + float(m.get("seed", 1))
			var orbit: Vector3 = Vector3(cos(angle) * 1.1, 0.0, sin(angle) * 1.1)
			var local_home: Vector3 = m.get("local_home_pos", mnode.position) as Vector3
			var target_local: Vector3 = local_home + orbit
			var delta_patrol: Vector3 = target_local - mnode.position
			if delta_patrol.length() > 0.25:
				var pdir: Vector3 = delta_patrol.normalized()
				mnode.position += Vector3(pdir.x, 0.0, pdir.z) * 1.1 * dt
				mnode.rotation.y = lerp_angle(mnode.rotation.y, atan2(pdir.x, pdir.z), clampf(dt * 3.5, 0.0, 1.0))
				prim = "walk"

		if anim != null and is_instance_valid(anim):
			anim.set_creature_context(str(m.get("family_id", "goblin")), dungeon_ambient, alertness)
			if anim.has_method("set_primitive"):
				anim.call("set_primitive", prim)
			anim.step_animation(dt)
			_sync_monster_eyes(m, anim.get_eye_state(), dungeon_ambient, dist_p <= aggro_r or is_boss)
		m["home_pos"] = home_pos

	# Check hazard tiles proximity
	var hazard_damage: float = 0.0
	var hit_hazards: Array[String] = []
	for h: Dictionary in _active_hazards:
		var hpos: Vector3 = h.get("world_pos", Vector3.ZERO) as Vector3
		var rad: float = float(h.get("radius_m", 1.6))
		if Vector2(player_pos.x - hpos.x, player_pos.z - hpos.z).length() <= rad and absf(player_pos.y - hpos.y) <= 2.2:
			hazard_damage += float(h.get("damage_per_sec", 6.0)) * dt
			hit_hazards.append(str(h.get("id", "")))

	# Count unopened chests and find nearest dungeon interactable
	var unopened: int = 0
	var nearest: Dictionary = {}
	var best_dist: float = 4.2

	var d_ret: float = player_pos.distance_to(_current_return_portal_pos)
	if d_ret <= best_dist:
		best_dist = d_ret
		nearest = {
			"interactable_id": "dw_f%02d_return_portal" % _current_floor,
			"interactable_kind": "door",
			"interactable_label": "深井返回传送门",
			"interactable_hint": "[E] 返回地表 (边境遗迹)",
			"portal_action": "return_to_overworld",
			"distance": d_ret,
		}

	var d_next: float = player_pos.distance_to(_current_next_floor_pos)
	if d_next <= best_dist and _current_floor < 100:
		best_dist = d_next
		nearest = {
			"interactable_id": "dw_f%02d_next_stairs" % _current_floor,
			"interactable_kind": "door",
			"interactable_label": "下行石阶 (前往第 %d 层)" % (_current_floor + 1),
			"interactable_hint": "[E] 前往第 %d 层" % (_current_floor + 1),
			"portal_action": "descend_next_floor",
			"target_floor": _current_floor + 1,
			"distance": d_next,
		}

	for ch: Dictionary in _active_chests:
		if not bool(ch.get("opened", false)):
			unopened += 1
			var cpos: Vector3 = ch.get("world_pos", Vector3.ZERO) as Vector3
			var dc: float = player_pos.distance_to(cpos)
			if dc <= best_dist:
				best_dist = dc
				nearest = {
					"interactable_id": str(ch.get("chest_id", "")),
					"interactable_kind": "chest",
					"interactable_label": str(ch.get("label_zh", "深井宝箱")),
					"interactable_hint": "[E] 开启深井宝箱",
					"chest_id": str(ch.get("chest_id", "")),
					"distance": dc,
				}

	return {
		"in_dungeon": true,
		"floor_index": _current_floor,
		"active_monsters": living_monsters,
		"unopened_chests": unopened,
		"hazard_damage": hazard_damage,
		"active_hazards_hit": hit_hazards,
		"near_interactable": nearest,
	}


func clear_delve() -> void:
	_clear_active_floor_nodes()
	_clear_overworld_portal()
	if _director_node != null and is_instance_valid(_director_node):
		if _owns_director_node:
			if _director_node.get_parent() == self:
				remove_child(_director_node)
			_director_node.free()
	_director_node = null
	_owns_director_node = false
	_current_layout.clear()


func _clear_overworld_portal() -> void:
	_overworld_portal_mats.clear()
	if _portal_root != null and is_instance_valid(_portal_root):
		if _portal_root.get_parent() == self:
			remove_child(_portal_root)
		_portal_root.free()
	_portal_root = null


func _clear_active_floor_nodes() -> void:
	_active_monsters.clear()
	_active_chests.clear()
	_active_hazards.clear()
	_torch_lights.clear()
	_floor_glow_mats.clear()

	if _floor_root != null and is_instance_valid(_floor_root):
		if _floor_root.get_parent() == self:
			remove_child(_floor_root)
		_floor_root.free()

	_floor_root = null
	_floor_geo_root = null
	_floor_lights_root = null
	_floor_chests_root = null
	_floor_monsters_root = null
	_floor_portals_root = null
	_in_dungeon = false
	_current_floor = 0
	_current_encounter_id = ""
	_current_boss_id = ""
	_current_boss_pos = Vector3.ZERO


func _ensure_director_node() -> void:
	if _director_node != null and is_instance_valid(_director_node):
		return
	if ClassDB.class_exists("SeedWorldDirectorNode"):
		var inst: Variant = ClassDB.instantiate("SeedWorldDirectorNode")
		if inst is Node:
			_director_node = inst as Node
			_director_node.name = "SeedWorldDirectorNode"
			add_child(_director_node)
			_owns_director_node = true
			if _director_node.has_method("init_director"):
				_director_node.call("init_director", _world_seed)
			_backend_name = "rust_gdext"
			return
	_backend_name = "gdscript_fallback"


func _resolve_frontier_portal_anchor(world_layout: Dictionary) -> Vector3:
	if world_layout.has("deepwell_portal_pos"):
		return _vec3_from_variant(world_layout["deepwell_portal_pos"])
	return FRONTIER_RUINS_PORTAL_POS


func _generate_floor_layout(floor_index: int) -> Dictionary:
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("generate_deepwell_floor"):
		var raw: String = str(_director_node.call("generate_deepwell_floor", floor_index))
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			return parsed as Dictionary

	# Complete deterministic GDScript fallback matching Rust schema
	var is_boss: bool = (floor_index % 3 == 0) or (floor_index % 10 == 0)
	var final_z: float = -52.0 if is_boss else -49.0
	var final_sz: Array = [22.0, 9.2, 22.0] if is_boss else [16.0, 7.2, 16.0]
	var boss_id: String = "dw_f%02d_boss_ogre" % floor_index if is_boss else ""
	var monsters: Array = [
		{
			"id": "dw_f%02d_mob_01" % floor_index,
			"entry_id": "cfam_goblin_camp_scavenger",
			"name_zh": "深井哥布林拾荒兵",
			"family_id": "goblin",
			"archetype": "biped",
			"attack_style": "nimble_stab",
			"room_index": 1,
			"pos": [-2.8, 0.0, -21.5],
			"rank": "minion",
			"role": "none",
			"max_hp": 55 + floor_index * 10,
			"is_boss": false,
		},
		{
			"id": "dw_f%02d_mob_02" % floor_index,
			"entry_id": "cfam_wolf_grey_pack",
			"name_zh": "幽穴灰狼猎手",
			"family_id": "wolf",
			"archetype": "quadruped",
			"attack_style": "canid_lunge_bite",
			"room_index": 1,
			"pos": [3.2, 0.0, -26.5],
			"rank": "common",
			"role": "assassin",
			"max_hp": 75 + floor_index * 12,
			"is_boss": false,
		},
	]
	if is_boss:
		monsters.append({
			"id": boss_id,
			"entry_id": "c4_ca_mon_steam_slag_furnace_golem",
			"name_zh": "深井熔渣蒸汽魔像王",
			"family_id": "ogre",
			"archetype": "biped",
			"attack_style": "club_overhead",
			"room_index": 4,
			"pos": [0.0, 0.0, final_z + 1.5],
			"rank": "boss",
			"role": "tank",
			"max_hp": 280 + floor_index * 45,
			"is_boss": true,
		})

	return {
		"ok": true,
		"floor_index": floor_index,
		"stratum": "F01-10",
		"encounter_id": "enc_dw_fb_f%03d" % floor_index,
		"is_boss_floor": is_boss,
		"boss_id": boss_id,
		"spawn_pos": [0.0, 0.0, 2.5],
		"return_portal": {
			"id": "dw_f%02d_return_portal" % floor_index,
			"label_zh": "深井返回传送门",
			"hint_zh": "[E] 返回地表 (边境遗迹)",
			"pos": [0.0, 0.0, 5.2],
		},
		"next_floor_stairs": {
			"id": "dw_f%02d_next_stairs" % floor_index,
			"target_floor": mini(floor_index + 1, 100),
			"available": floor_index < 100,
			"label_zh": "下行石阶 (前往第 %d 层)" % mini(floor_index + 1, 100),
			"pos": [0.0, 0.0, final_z - (float(final_sz[2]) * 0.5) + 2.2],
		},
		"rooms": [
			{"index": 0, "id": "r0_entry", "kind": "entry_antechamber", "center": [0.0, 0.0, 0.0], "size": [14.0, 6.2, 14.0], "elevation_y": 0.0},
			{"index": 1, "id": "r1_guard", "kind": "guard_hall", "center": [0.0, 0.0, -24.0], "size": [16.0, 6.8, 16.0], "elevation_y": 0.0},
			{"index": 2, "id": "r2_reliquary", "kind": "reliquary_vault", "center": [-20.0, 0.0, -24.0], "size": [12.0, 5.8, 12.0], "elevation_y": 0.0},
			{"index": 3, "id": "r3_crypt", "kind": "hazard_crypt", "center": [20.0, 0.0, -24.0], "size": [12.0, 5.8, 12.0], "elevation_y": 0.0},
			{"index": 4, "id": "r4_final", "kind": "boss_sanctum" if is_boss else "descent_chamber", "center": [0.0, 0.0, final_z], "size": final_sz, "elevation_y": 0.0},
		],
		"corridors": [
			{"id": "c0_1", "from_room": 0, "to_room": 1, "start": [0.0, 0.0, -7.0], "end": [0.0, 0.0, -16.0], "width_m": 5.2, "height_m": 4.8, "elevation_y": 0.0},
			{"id": "c1_2", "from_room": 1, "to_room": 2, "start": [-8.0, 0.0, -24.0], "end": [-14.0, 0.0, -24.0], "width_m": 4.6, "height_m": 4.5, "elevation_y": 0.0},
			{"id": "c1_3", "from_room": 1, "to_room": 3, "start": [8.0, 0.0, -24.0], "end": [14.0, 0.0, -24.0], "width_m": 4.6, "height_m": 4.5, "elevation_y": 0.0},
			{"id": "c1_4", "from_room": 1, "to_room": 4, "start": [0.0, 0.0, -32.0], "end": [0.0, 0.0, final_z + float(final_sz[2]) * 0.5], "width_m": 5.6, "height_m": 5.2, "elevation_y": 0.0},
		],
		"hazard_tiles": [
			{"id": "haz_f%02d_01" % floor_index, "room_index": 1, "element": "ember_grate", "pos": [-3.2, 0.0, -24.0], "size": [2.6, 0.18, 2.6], "radius_m": 1.6, "damage_per_sec": 7.5},
		],
		"monster_spawns": monsters,
		"treasure_chests": [
			{"chest_id": "chest_f%02d_reliquary" % floor_index, "label_zh": "藏宝壁龛铁箱", "room_index": 2, "pos": [-22.5, 0.0, -24.0], "tier": 1, "reward_id": "dw_t1_warden_lantern", "opened": false},
		],
	}


func _build_dungeon_architecture(floor_index: int, rooms: Array, corridors: Array) -> void:
	var static_body: StaticBody3D = StaticBody3D.new()
	static_body.name = "DungeonJoltBody"
	_floor_geo_root.add_child(static_body)

	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	# Stratum color palette
	var tint_shift: float = float((floor_index - 1) % 5) * 0.025
	var floor_col: Color = Color(0.28 + tint_shift * 0.4, 0.27, 0.30 - tint_shift * 0.3, 1.0)
	var wall_col: Color = Color(0.22 + tint_shift * 0.3, 0.22, 0.25, 1.0)
	var rib_col: Color = Color(0.36, 0.34, 0.32, 1.0)
	var ceil_col: Color = Color(0.15, 0.15, 0.18, 1.0)
	var floor_thick: float = 1.2
	var wall_thick: float = 0.85

	# Precompute corridor doorway openings per room so walls never block passages
	var room_openings: Dictionary = {}
	for c_raw: Variant in corridors:
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var s: Vector3 = _vec3_from_variant(c.get("start", [0.0, 0.0, 0.0]))
		var e: Vector3 = _vec3_from_variant(c.get("end", [0.0, 0.0, 0.0]))
		var r_from: int = int(c.get("from_room", -1))
		var r_to: int = int(c.get("to_room", -1))
		var w: float = float(c.get("width_m", 4.8))
		if not room_openings.has(r_from):
			room_openings[r_from] = []
		if not room_openings.has(r_to):
			room_openings[r_to] = []
		(room_openings[r_from] as Array).append({"point": s, "width": w})
		(room_openings[r_to] as Array).append({"point": e, "width": w})

	# Build rooms: floor slab + ceiling slab + stepped corner pillars + walls with doorway gaps
	for r_raw: Variant in rooms:
		if not (r_raw is Dictionary):
			continue
		var r: Dictionary = r_raw as Dictionary
		var r_idx: int = int(r.get("index", 0))
		var center: Vector3 = _vec3_from_variant(r.get("center", [0.0, 0.0, 0.0]))
		var sz: Vector3 = _vec3_from_variant(r.get("size", [14.0, 6.2, 14.0]))
		var elev: float = float(r.get("elevation_y", 0.0))
		var floor_y: float = elev
		var hw: float = sz.x * 0.5
		var hd: float = sz.z * 0.5

		# Walkable Jolt floor slab (top surface strictly at y = floor_y)
		var f_center: Vector3 = Vector3(center.x, floor_y - floor_thick * 0.5, center.z)
		var f_size: Vector3 = Vector3(sz.x + wall_thick * 2.0, floor_thick, sz.z + wall_thick * 2.0)
		_add_box_collider(static_body, "RoomFloorCol_%d" % r_idx, f_center, f_size)
		_append_box_to_surface(st, f_center, f_size, floor_col)

		# Subtle stepped voxel stone border trim
		_append_box_to_surface(st, Vector3(center.x, floor_y + 0.08, center.z - hd + 0.45), Vector3(sz.x - 1.0, 0.16, 0.7), rib_col)
		_append_box_to_surface(st, Vector3(center.x, floor_y + 0.08, center.z + hd - 0.45), Vector3(sz.x - 1.0, 0.16, 0.7), rib_col)

		# Ceiling slab (seals underground chamber from overworld sky)
		var c_center: Vector3 = Vector3(center.x, floor_y + sz.y + 0.45, center.z)
		var c_size: Vector3 = Vector3(sz.x + wall_thick * 2.0, 0.9, sz.z + wall_thick * 2.0)
		_add_box_collider(static_body, "RoomCeilCol_%d" % r_idx, c_center, c_size)
		_append_box_to_surface(st, c_center, c_size, ceil_col)

		# Stepped corner buttress pillars + wall torches
		for sx: float in [-1.0, 1.0]:
			for sz_sign: float in [-1.0, 1.0]:
				var px: float = center.x + sx * (hw - 0.65)
				var pz: float = center.z + sz_sign * (hd - 0.65)
				_append_box_to_surface(st, Vector3(px, floor_y + sz.y * 0.5, pz), Vector3(1.15, sz.y, 1.15), rib_col)
				_append_box_to_surface(st, Vector3(px, floor_y + 0.35, pz), Vector3(1.45, 0.70, 1.45), wall_col)
				_append_box_to_surface(st, Vector3(px, floor_y + sz.y - 0.38, pz), Vector3(1.45, 0.76, 1.45), wall_col)

		# Place 2 warm wall sconces per chamber
		var torch_positions: Array[Vector3] = [
			Vector3(center.x - hw + 1.1, floor_y + 2.8, center.z),
			Vector3(center.x + hw - 1.1, floor_y + 2.8, center.z),
		]
		for t_idx: int in range(torch_positions.size()):
			_spawn_wall_torch(st, torch_positions[t_idx], "Torch_R%d_%d" % [r_idx, t_idx], str(r.get("kind", "")) == "boss_sanctum")

		# Perimeter walls (North -Z, South +Z, West -X, East +X) skipping doorway gaps
		var openings: Array = room_openings.get(r_idx, []) as Array
		_build_room_wall_z(st, static_body, "R%d_N" % r_idx, center.x, sz.x, center.z - hd, floor_y, sz.y, wall_thick, wall_col, openings)
		_build_room_wall_z(st, static_body, "R%d_S" % r_idx, center.x, sz.x, center.z + hd, floor_y, sz.y, wall_thick, wall_col, openings)
		_build_room_wall_x(st, static_body, "R%d_W" % r_idx, center.z, sz.z, center.x - hw, floor_y, sz.y, wall_thick, wall_col, openings)
		_build_room_wall_x(st, static_body, "R%d_E" % r_idx, center.z, sz.z, center.x + hw, floor_y, sz.y, wall_thick, wall_col, openings)

	# Build vaulted stone corridors connecting rooms
	for c_idx: int in range(corridors.size()):
		var c_raw: Variant = corridors[c_idx]
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var s: Vector3 = _vec3_from_variant(c.get("start", [0.0, 0.0, 0.0]))
		var e: Vector3 = _vec3_from_variant(c.get("end", [0.0, 0.0, -10.0]))
		var cw: float = maxf(float(c.get("width_m", 4.8)), 3.2)
		var ch: float = maxf(float(c.get("height_m", 4.6)), 3.5)
		var elev: float = float(c.get("elevation_y", 0.0))
		var mid: Vector3 = (s + e) * 0.5
		var span: Vector3 = e - s
		var along_z: bool = absf(span.z) >= absf(span.x)
		var seg_len: float = maxf(span.length(), 1.0) + 1.6

		var cf_size: Vector3 = Vector3(cw + wall_thick * 2.0, floor_thick, seg_len) if along_z else Vector3(seg_len, floor_thick, cw + wall_thick * 2.0)
		var cf_center: Vector3 = Vector3(mid.x, elev - floor_thick * 0.5, mid.z)
		_add_box_collider(static_body, "CorridorFloorCol_%d" % c_idx, cf_center, cf_size)
		_append_box_to_surface(st, cf_center, cf_size, floor_col.lightened(0.04))

		# Corridor vaulted ceiling
		var cc_size: Vector3 = Vector3(cw + wall_thick * 2.0, 0.8, seg_len) if along_z else Vector3(seg_len, 0.8, cw + wall_thick * 2.0)
		var cc_center: Vector3 = Vector3(mid.x, elev + ch + 0.4, mid.z)
		_add_box_collider(static_body, "CorridorCeilCol_%d" % c_idx, cc_center, cc_size)
		_append_box_to_surface(st, cc_center, cc_size, ceil_col)

		# Corridor side walls + central vaulted arch rib
		if along_z:
			for sx: float in [-1.0, 1.0]:
				var wc: Vector3 = Vector3(mid.x + sx * (cw * 0.5 + wall_thick * 0.5), elev + ch * 0.5, mid.z)
				var ws: Vector3 = Vector3(wall_thick, ch, seg_len)
				_add_box_collider(static_body, "CorridorWallCol_%d_%s" % [c_idx, "W" if sx < 0.0 else "E"], wc, ws)
				_append_box_to_surface(st, wc, ws, wall_col)
			_append_box_to_surface(st, Vector3(mid.x, elev + ch - 0.35, mid.z), Vector3(cw + 0.4, 0.65, 0.85), rib_col)
		else:
			for sz_s: float in [-1.0, 1.0]:
				var wc: Vector3 = Vector3(mid.x, elev + ch * 0.5, mid.z + sz_s * (cw * 0.5 + wall_thick * 0.5))
				var ws: Vector3 = Vector3(seg_len, ch, wall_thick)
				_add_box_collider(static_body, "CorridorWallCol_%d_%s" % [c_idx, "N" if sz_s < 0.0 else "S"], wc, ws)
				_append_box_to_surface(st, wc, ws, wall_col)
			_append_box_to_surface(st, Vector3(mid.x, elev + ch - 0.35, mid.z), Vector3(0.85, 0.65, cw + 0.4), rib_col)

	st.generate_normals()
	var dungeon_mesh: ArrayMesh = st.commit()
	var dungeon_mi: MeshInstance3D = MeshInstance3D.new()
	dungeon_mi.name = "VaultedDungeonMesh"
	dungeon_mi.mesh = dungeon_mesh
	var dungeon_mat: StandardMaterial3D = StandardMaterial3D.new()
	dungeon_mat.vertex_color_use_as_albedo = true
	dungeon_mat.roughness = 0.89
	dungeon_mi.material_override = dungeon_mat
	_floor_geo_root.add_child(dungeon_mi)


func _build_room_wall_z(
	st: SurfaceTool,
	body: StaticBody3D,
	tag: String,
	center_x: float,
	span_x: float,
	wall_z: float,
	floor_y: float,
	height: float,
	thick: float,
	col: Color,
	openings: Array
) -> void:
	var gap_found: Dictionary = {}
	for op_raw: Variant in openings:
		var op: Dictionary = op_raw as Dictionary
		var pt: Vector3 = op["point"] as Vector3
		if absf(pt.z - wall_z) <= 1.25 and absf(pt.x - center_x) <= span_x * 0.5:
			gap_found = op
			break

	if gap_found.is_empty():
		var wc: Vector3 = Vector3(center_x, floor_y + height * 0.5, wall_z)
		var ws: Vector3 = Vector3(span_x + thick, height, thick)
		_add_box_collider(body, "WallCol_%s" % tag, wc, ws)
		_append_box_to_surface(st, wc, ws, col)
		return

	var gap_pt: Vector3 = gap_found["point"] as Vector3
	var gap_w: float = float(gap_found["width"])
	var left_edge: float = center_x - span_x * 0.5
	var right_edge: float = center_x + span_x * 0.5
	var gap_min: float = gap_pt.x - gap_w * 0.5
	var gap_max: float = gap_pt.x + gap_w * 0.5

	if gap_min - left_edge > 0.4:
		var lw: float = gap_min - left_edge
		var lc: Vector3 = Vector3(left_edge + lw * 0.5, floor_y + height * 0.5, wall_z)
		_add_box_collider(body, "WallCol_%s_L" % tag, lc, Vector3(lw, height, thick))
		_append_box_to_surface(st, lc, Vector3(lw, height, thick), col)
	if right_edge - gap_max > 0.4:
		var rw: float = right_edge - gap_max
		var rc: Vector3 = Vector3(gap_max + rw * 0.5, floor_y + height * 0.5, wall_z)
		_add_box_collider(body, "WallCol_%s_R" % tag, rc, Vector3(rw, height, thick))
		_append_box_to_surface(st, rc, Vector3(rw, height, thick), col)

	# Upper arch lintel above doorway opening
	var lintel_h: float = maxf(height - 4.4, 0.7)
	var lintel_c: Vector3 = Vector3(gap_pt.x, floor_y + height - lintel_h * 0.5, wall_z)
	_append_box_to_surface(st, lintel_c, Vector3(gap_w + 0.6, lintel_h, thick), col.lightened(0.08))


func _build_room_wall_x(
	st: SurfaceTool,
	body: StaticBody3D,
	tag: String,
	center_z: float,
	span_z: float,
	wall_x: float,
	floor_y: float,
	height: float,
	thick: float,
	col: Color,
	openings: Array
) -> void:
	var gap_found: Dictionary = {}
	for op_raw: Variant in openings:
		var op: Dictionary = op_raw as Dictionary
		var pt: Vector3 = op["point"] as Vector3
		if absf(pt.x - wall_x) <= 1.25 and absf(pt.z - center_z) <= span_z * 0.5:
			gap_found = op
			break

	if gap_found.is_empty():
		var wc: Vector3 = Vector3(wall_x, floor_y + height * 0.5, center_z)
		var ws: Vector3 = Vector3(thick, height, span_z + thick)
		_add_box_collider(body, "WallCol_%s" % tag, wc, ws)
		_append_box_to_surface(st, wc, ws, col)
		return

	var gap_pt: Vector3 = gap_found["point"] as Vector3
	var gap_w: float = float(gap_found["width"])
	var near_edge: float = center_z - span_z * 0.5
	var far_edge: float = center_z + span_z * 0.5
	var gap_min: float = gap_pt.z - gap_w * 0.5
	var gap_max: float = gap_pt.z + gap_w * 0.5

	if gap_min - near_edge > 0.4:
		var nw: float = gap_min - near_edge
		var nc: Vector3 = Vector3(wall_x, floor_y + height * 0.5, near_edge + nw * 0.5)
		_add_box_collider(body, "WallCol_%s_N" % tag, nc, Vector3(thick, height, nw))
		_append_box_to_surface(st, nc, Vector3(thick, height, nw), col)
	if far_edge - gap_max > 0.4:
		var fw: float = far_edge - gap_max
		var fc: Vector3 = Vector3(wall_x, floor_y + height * 0.5, gap_max + fw * 0.5)
		_add_box_collider(body, "WallCol_%s_S" % tag, fc, Vector3(thick, height, fw))
		_append_box_to_surface(st, fc, Vector3(thick, height, fw), col)

	var lintel_h: float = maxf(height - 4.4, 0.7)
	var lintel_c: Vector3 = Vector3(wall_x, floor_y + height - lintel_h * 0.5, gap_pt.z)
	_append_box_to_surface(st, lintel_c, Vector3(thick, lintel_h, gap_w + 0.6), col.lightened(0.08))


func _spawn_wall_torch(st: SurfaceTool, local_pos: Vector3, light_name: String, is_boss_room: bool) -> void:
	_append_box_to_surface(st, local_pos + Vector3(0.0, -0.25, 0.0), Vector3(0.24, 0.52, 0.24), Color(0.24, 0.22, 0.20, 1.0))
	_append_box_to_surface(st, local_pos + Vector3(0.0, 0.14, 0.0), Vector3(0.32, 0.28, 0.32), Color(0.95, 0.62, 0.22, 1.0))

	var light: OmniLight3D = OmniLight3D.new()
	light.name = light_name
	light.position = local_pos + Vector3(0.0, 0.25, 0.0)
	light.light_color = Color(1.0, 0.56, 0.28, 1.0) if is_boss_room else Color(1.0, 0.76, 0.44, 1.0)
	light.light_energy = 2.6 if is_boss_room else 2.0
	light.omni_range = 16.0 if is_boss_room else 12.5
	_floor_lights_root.add_child(light)
	_torch_lights.append(light)


func _build_hazard_tiles(hazards: Array) -> void:
	for h_raw: Variant in hazards:
		if not (h_raw is Dictionary):
			continue
		var h: Dictionary = h_raw as Dictionary
		var hid: String = str(h.get("id", "hazard"))
		var elem: String = str(h.get("element", "ember_grate"))
		var pos: Vector3 = _vec3_from_variant(h.get("pos", [0.0, 0.0, -24.0]))
		var sz: Vector3 = _vec3_from_variant(h.get("size", [2.6, 0.18, 2.6]))

		var mi: MeshInstance3D = MeshInstance3D.new()
		mi.name = hid
		var bm: BoxMesh = BoxMesh.new()
		bm.size = sz
		mi.mesh = bm
		mi.position = pos + Vector3(0.0, sz.y * 0.5, 0.0)

		var mat: StandardMaterial3D = StandardMaterial3D.new()
		mat.emission_enabled = true
		match elem:
			"poison_vent":
				mat.albedo_color = Color(0.18, 0.54, 0.28, 1.0)
				mat.emission = Color(0.24, 0.85, 0.36, 1.0)
			"frost_rune":
				mat.albedo_color = Color(0.28, 0.62, 0.88, 1.0)
				mat.emission = Color(0.38, 0.78, 1.0, 1.0)
			_:
				mat.albedo_color = Color(0.68, 0.22, 0.12, 1.0)
				mat.emission = Color(1.0, 0.38, 0.12, 1.0)
		mat.emission_energy_multiplier = 1.8
		mat.roughness = 0.45
		mi.material_override = mat
		_floor_glow_mats.append(mat)
		_floor_geo_root.add_child(mi)

		_active_hazards.append({
			"id": hid,
			"element": elem,
			"local_pos": pos,
			"world_pos": Vector3(pos.x, DUNGEON_BASE_Y + pos.y, pos.z),
			"radius_m": float(h.get("radius_m", 1.6)),
			"damage_per_sec": float(h.get("damage_per_sec", 6.0)),
			"node": mi,
		})


func _build_return_portal(spec: Dictionary, local_pos: Vector3) -> void:
	var pid: String = str(spec.get("id", "dw_return_portal"))
	var root_n: Node3D = Node3D.new()
	root_n.name = pid
	root_n.position = local_pos
	root_n.set_meta("interactable_id", pid)
	root_n.set_meta("interactable_kind", "door")
	root_n.set_meta("interactable_label", str(spec.get("label_zh", "深井返回传送门")))
	root_n.set_meta("interactable_hint", str(spec.get("hint_zh", "[E] 返回地表 (边境遗迹)")))
	root_n.set_meta("portal_action", "return_to_overworld")
	_floor_portals_root.add_child(root_n)

	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var frame_col: Color = Color(0.30, 0.34, 0.38, 1.0)
	_append_box_to_surface(st, Vector3(0.0, 0.15, 0.0), Vector3(3.8, 0.30, 1.8), frame_col)
	_append_box_to_surface(st, Vector3(-1.45, 1.9, 0.0), Vector3(0.65, 3.2, 0.65), frame_col)
	_append_box_to_surface(st, Vector3(1.45, 1.9, 0.0), Vector3(0.65, 3.2, 0.65), frame_col)
	_append_box_to_surface(st, Vector3(0.0, 3.65, 0.0), Vector3(3.8, 0.55, 0.8), frame_col.lightened(0.1))
	st.generate_normals()
	var frame_mi: MeshInstance3D = MeshInstance3D.new()
	frame_mi.mesh = st.commit()
	var fmat: StandardMaterial3D = StandardMaterial3D.new()
	fmat.vertex_color_use_as_albedo = true
	fmat.roughness = 0.85
	frame_mi.material_override = fmat
	root_n.add_child(frame_mi)

	var plane_mi: MeshInstance3D = MeshInstance3D.new()
	var pbox: BoxMesh = BoxMesh.new()
	pbox.size = Vector3(2.2, 3.0, 0.14)
	plane_mi.mesh = pbox
	plane_mi.position = Vector3(0.0, 1.85, 0.0)
	var gmat: StandardMaterial3D = StandardMaterial3D.new()
	gmat.albedo_color = Color(0.18, 0.90, 0.72, 0.82)
	gmat.emission_enabled = true
	gmat.emission = Color(0.24, 0.98, 0.78, 1.0)
	gmat.emission_energy_multiplier = 2.4
	gmat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	plane_mi.material_override = gmat
	_floor_glow_mats.append(gmat)
	root_n.add_child(plane_mi)

	var light: OmniLight3D = OmniLight3D.new()
	light.position = Vector3(0.0, 2.2, -0.5)
	light.light_color = Color(0.32, 0.96, 0.80, 1.0)
	light.light_energy = 2.4
	light.omni_range = 10.0
	root_n.add_child(light)

	var lbl: Label3D = Label3D.new()
	lbl.text = str(spec.get("hint_zh", "[E] 返回地表 (边境遗迹)"))
	lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	lbl.font_size = 28
	lbl.pixel_size = 0.009
	lbl.position = Vector3(0.0, 4.35, 0.0)
	lbl.modulate = Color(0.72, 1.0, 0.90, 1.0)
	root_n.add_child(lbl)

	var body: StaticBody3D = StaticBody3D.new()
	body.set_meta("interactable_id", pid)
	body.set_meta("interactable_kind", "door")
	body.set_meta("interactable_label", str(spec.get("label_zh", "深井返回传送门")))
	body.set_meta("interactable_hint", str(spec.get("hint_zh", "[E] 返回地表 (边境遗迹)")))
	body.set_meta("portal_action", "return_to_overworld")
	_add_box_collider(body, "ReturnPortalCollider", Vector3(0.0, 1.9, 0.0), Vector3(3.6, 3.8, 0.9))
	root_n.add_child(body)


func _build_descending_stairs(spec: Dictionary, local_pos: Vector3, floor_index: int) -> void:
	var sid: String = str(spec.get("id", "dw_next_stairs"))
	var target_floor: int = int(spec.get("target_floor", mini(floor_index + 1, 100)))
	var root_n: Node3D = Node3D.new()
	root_n.name = sid
	root_n.position = local_pos
	root_n.set_meta("interactable_id", sid)
	root_n.set_meta("interactable_kind", "door")
	root_n.set_meta("interactable_label", "下行石阶 (第 %d 层)" % target_floor)
	root_n.set_meta("interactable_hint", "[E] 前往第 %d 层" % target_floor)
	root_n.set_meta("portal_action", "descend_next_floor")
	root_n.set_meta("target_floor", target_floor)
	_floor_portals_root.add_child(root_n)

	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var step_col: Color = Color(0.34, 0.31, 0.30, 1.0)
	var body: StaticBody3D = StaticBody3D.new()
	body.set_meta("interactable_id", sid)
	body.set_meta("interactable_kind", "door")
	body.set_meta("interactable_label", "下行石阶 (第 %d 层)" % target_floor)
	body.set_meta("interactable_hint", "[E] 前往第 %d 层" % target_floor)
	body.set_meta("portal_action", "descend_next_floor")
	body.set_meta("target_floor", target_floor)

	# 5 physical stepped voxel stairs + side stone balustrades
	for step_i: int in range(5):
		var y_step: float = -float(step_i) * 0.22 + 0.12
		var z_step: float = float(step_i) * -0.58 + 1.15
		_append_box_to_surface(st, Vector3(0.0, y_step, z_step), Vector3(3.4, 0.24, 0.62), step_col.darkened(float(step_i) * 0.05))
		_add_box_collider(body, "StairStepCol_%d" % step_i, Vector3(0.0, y_step, z_step), Vector3(3.4, 0.24, 0.62))

	_append_box_to_surface(st, Vector3(-1.85, 1.6, -0.8), Vector3(0.55, 3.2, 0.7), step_col)
	_append_box_to_surface(st, Vector3(1.85, 1.6, -0.8), Vector3(0.55, 3.2, 0.7), step_col)
	_append_box_to_surface(st, Vector3(0.0, 3.35, -0.8), Vector3(4.2, 0.52, 0.8), Color(0.68, 0.44, 0.22, 1.0))

	st.generate_normals()
	var stair_mi: MeshInstance3D = MeshInstance3D.new()
	stair_mi.mesh = st.commit()
	var smat: StandardMaterial3D = StandardMaterial3D.new()
	smat.vertex_color_use_as_albedo = true
	smat.roughness = 0.86
	stair_mi.material_override = smat
	root_n.add_child(stair_mi)
	root_n.add_child(body)

	var glow_mi: MeshInstance3D = MeshInstance3D.new()
	var gbox: BoxMesh = BoxMesh.new()
	gbox.size = Vector3(2.8, 2.7, 0.14)
	glow_mi.mesh = gbox
	glow_mi.position = Vector3(0.0, 1.55, -0.8)
	var gmat: StandardMaterial3D = StandardMaterial3D.new()
	gmat.albedo_color = Color(0.95, 0.56, 0.20, 0.78)
	gmat.emission_enabled = true
	gmat.emission = Color(1.0, 0.62, 0.22, 1.0)
	gmat.emission_energy_multiplier = 2.2
	gmat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	glow_mi.material_override = gmat
	_floor_glow_mats.append(gmat)
	root_n.add_child(glow_mi)

	var lbl: Label3D = Label3D.new()
	lbl.text = "[E] 前往第 %d 层" % target_floor
	lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	lbl.font_size = 28
	lbl.pixel_size = 0.009
	lbl.position = Vector3(0.0, 4.05, -0.8)
	lbl.modulate = Color(1.0, 0.86, 0.56, 1.0)
	root_n.add_child(lbl)


func _spawn_dungeon_chests(chests: Array, hydrator: Object) -> void:
	for ch_raw: Variant in chests:
		if not (ch_raw is Dictionary):
			continue
		var ch: Dictionary = ch_raw as Dictionary
		var cid: String = str(ch.get("chest_id", "chest_0"))
		var label_zh: String = str(ch.get("label_zh", "深井宝箱"))
		var pos: Vector3 = _vec3_from_variant(ch.get("pos", [-22.5, 0.0, -24.0]))
		var opened: bool = bool(ch.get("opened", false))
		var xform: Transform3D = Transform3D(Basis.IDENTITY, pos)

		var chest_node: Node3D = null
		if hydrator != null and hydrator.has_method("hydrate_asset"):
			var hres: Dictionary = hydrator.call(
				"hydrate_asset",
				"c1_furn_mithril_clasped_camphor_chest",
				_floor_chests_root,
				xform,
				{
					"node_name": cid,
					"fallback_size": Vector3(1.25, 0.88, 0.82),
					"collision": true,
					"interactable_id": cid,
					"interactable_kind": "chest",
					"interactable_label": label_zh,
					"interactable_hint": "[E] 开启深井宝箱",
				}
			) as Dictionary
			chest_node = hres.get("node", null) as Node3D

		if chest_node == null:
			chest_node = _build_fallback_voxel_chest(cid, label_zh, pos)
			_floor_chests_root.add_child(chest_node)

		chest_node.set_meta("interactable_id", cid)
		chest_node.set_meta("interactable_kind", "chest")
		chest_node.set_meta("interactable_label", label_zh)
		chest_node.set_meta("interactable_hint", "[E] 开启深井宝箱")

		var lbl: Label3D = Label3D.new()
		lbl.name = "ChestLabel"
		lbl.text = "%s [已开启]" % label_zh if opened else "[E] %s" % label_zh
		lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		lbl.font_size = 24
		lbl.pixel_size = 0.008
		lbl.position = Vector3(0.0, 1.35, 0.0)
		lbl.modulate = Color(0.62, 0.64, 0.66, 1.0) if opened else Color(1.0, 0.88, 0.42, 1.0)
		chest_node.add_child(lbl)

		_active_chests.append({
			"chest_id": cid,
			"label_zh": label_zh,
			"tier": int(ch.get("tier", 1)),
			"reward_id": str(ch.get("reward_id", "")),
			"opened": opened,
			"local_pos": pos,
			"world_pos": Vector3(pos.x, DUNGEON_BASE_Y + pos.y, pos.z),
			"node": chest_node,
			"label_node": lbl,
		})


func _build_fallback_voxel_chest(cid: String, label_zh: String, pos: Vector3) -> Node3D:
	var n: Node3D = Node3D.new()
	n.name = cid
	n.position = pos
	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	_append_box_to_surface(st, Vector3(0.0, 0.34, 0.0), Vector3(1.2, 0.68, 0.78), Color(0.42, 0.28, 0.16, 1.0))
	_append_box_to_surface(st, Vector3(0.0, 0.74, 0.0), Vector3(1.24, 0.22, 0.82), Color(0.56, 0.44, 0.22, 1.0))
	_append_box_to_surface(st, Vector3(0.0, 0.62, 0.41), Vector3(0.22, 0.24, 0.08), Color(0.88, 0.76, 0.32, 1.0))
	st.generate_normals()
	var mi: MeshInstance3D = MeshInstance3D.new()
	mi.mesh = st.commit()
	var mat: StandardMaterial3D = StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.75
	mi.material_override = mat
	n.add_child(mi)

	var body: StaticBody3D = StaticBody3D.new()
	body.set_meta("interactable_id", cid)
	body.set_meta("interactable_kind", "chest")
	body.set_meta("interactable_label", label_zh)
	body.set_meta("interactable_hint", "[E] 开启深井宝箱")
	_add_box_collider(body, "ChestCollider", Vector3(0.0, 0.44, 0.0), Vector3(1.24, 0.88, 0.82))
	n.add_child(body)
	return n


func _spawn_dungeon_monsters(monster_spawns: Array, hydrator: Object) -> void:
	var effective_hydrator: Object = hydrator
	if effective_hydrator == null:
		effective_hydrator = SeedAssetHydrator.new()

	for m_raw: Variant in monster_spawns:
		if not (m_raw is Dictionary):
			continue
		var spec: Dictionary = m_raw as Dictionary
		var mid: String = str(spec.get("id", "dw_mob"))
		var entry_id: String = str(spec.get("entry_id", "cfam_goblin_camp_scavenger"))
		var name_zh: String = str(spec.get("name_zh", mid))
		var rank_str: String = str(spec.get("rank", "common"))
		var role_str: String = str(spec.get("role", "warrior"))
		var is_boss: bool = bool(spec.get("is_boss", false))
		var pos: Vector3 = _vec3_from_variant(spec.get("pos", [0.0, 0.0, -24.0]))
		var xform: Transform3D = Transform3D(Basis.IDENTITY, pos)

		var scale_f: float = 1.35 if is_boss else 1.0
		var fb_size: Vector3 = Vector3(1.75, 2.75, 1.65) if is_boss else Vector3(0.75, 1.15, 0.75)

		var hres: Dictionary = {}
		if effective_hydrator != null and effective_hydrator.has_method("hydrate_asset"):
			hres = effective_hydrator.call(
				"hydrate_asset",
				entry_id,
				_floor_monsters_root,
				xform,
				{
					"node_name": mid,
					"as_creature": true,
					"family_id": str(spec.get("family_id", "goblin")),
					"archetype": str(spec.get("archetype", "biped")),
					"attack_style": str(spec.get("attack_style", "nimble_stab")),
					"fallback_size": fb_size,
					"visual_scale": Vector3(scale_f, scale_f, scale_f),
					"collision": false,
					"initial_primitive": "prowl" if is_boss else "idle",
				}
			) as Dictionary

		var mnode: Node3D = hres.get("node", null) as Node3D
		if mnode == null:
			continue

		var max_hp: float = float(spec.get("max_hp", 80.0))
		var bounds: AABB = hres.get("bounds", AABB(Vector3(-0.5, 0.0, -0.5), fb_size)) as AABB
		var hp_label: Label3D = Label3D.new()
		hp_label.name = "MonsterHpLabel"
		var badge: String = "[BOSS %s/%s]" % [rank_str.to_upper(), role_str.to_upper()] if is_boss else "[%s/%s]" % [rank_str, role_str]
		hp_label.text = "%s %s %.0f/%.0f" % [name_zh, badge, max_hp, max_hp]
		hp_label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		hp_label.font_size = 30 if is_boss else 22
		hp_label.pixel_size = 0.009 if is_boss else 0.008
		hp_label.position = Vector3(0.0, maxf(bounds.position.y + bounds.size.y, 1.2) * scale_f + 0.45, 0.0)
		hp_label.modulate = Color(1.0, 0.78, 0.30, 1.0) if is_boss else Color(1.0, 0.86, 0.78, 1.0)
		mnode.add_child(hp_label)

		if is_boss:
			var boss_light: OmniLight3D = OmniLight3D.new()
			boss_light.name = "BossSanctumAura"
			boss_light.position = Vector3(0.0, 1.8, 0.0)
			boss_light.light_color = Color(1.0, 0.42, 0.18, 1.0)
			boss_light.light_energy = 2.8
			boss_light.omni_range = 12.0
			mnode.add_child(boss_light)

		_active_monsters.append({
			"id": mid,
			"entry_id": entry_id,
			"name_zh": name_zh,
			"family_id": str(spec.get("family_id", "goblin")),
			"rank": rank_str,
			"role": role_str,
			"is_boss": is_boss,
			"apex_encounter_id": str(spec.get("apex_encounter_id", "")),
			"hydrated_from": str(hres.get("hydrated_from", "fallback")),
			"node": mnode,
			"animator": hres.get("animator", null),
			"eye_materials": hres.get("eye_materials", []),
			"hp_label": hp_label,
			"local_home_pos": pos,
			"home_pos": Vector3(pos.x, DUNGEON_BASE_Y + pos.y, pos.z),
			"hp": max_hp,
			"max_hp": max_hp,
			"alive": true,
			"aggro_radius": 16.0 if is_boss else 11.0,
			"seed": abs(mid.hash()) % 97,
		})


func _sync_monster_eyes(monster: Dictionary, eye_state: Dictionary, ambient_light: float, hostile_glow: bool) -> void:
	var mats_raw: Variant = monster.get("eye_materials", [])
	if not (mats_raw is Array):
		return
	var blink: float = float(eye_state.get("blink_closed", 0.0))
	var dilation: float = float(eye_state.get("pupil_dilation", 0.6))
	var darkness: float = 1.0 - clampf(ambient_light, 0.0, 1.0)
	var glow: float = maxf(float(eye_state.get("night_glow", 0.0)), 0.62 * darkness * (1.0 - blink))
	var tint: Color = Color(1.0, 0.34, 0.16, 1.0) if (hostile_glow or bool(monster.get("is_boss", false))) else Color(0.95, 0.78, 0.26, 1.0)
	var shutter_step: int = int(round(clampf(blink, 0.0, 1.0) * 4.0))

	for m_raw: Variant in (mats_raw as Array):
		if m_raw is ShaderMaterial and is_instance_valid(m_raw):
			var sm: ShaderMaterial = m_raw as ShaderMaterial
			sm.set_shader_parameter("eye_blink_closed", blink)
			sm.set_shader_parameter("eye_shutter_step", shutter_step)
			sm.set_shader_parameter("eye_pupil_dilation", dilation)
			sm.set_shader_parameter("eye_tint_color", tint)
			sm.set_shader_parameter("eye_night_glow", glow)


func _settle_active_floor_clear() -> Dictionary:
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("settle_floor_encounter"):
		var raw: String = str(_director_node.call("settle_floor_encounter", _current_floor, true))
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			return parsed as Dictionary
	if not _fb_cleared_floors.has(_current_floor):
		_fb_cleared_floors.append(_current_floor)
	return {"ok": true, "floor_index": _current_floor, "cleared": true}


func _add_box_collider(body: StaticBody3D, col_name: String, center: Vector3, size: Vector3) -> void:
	var col: CollisionShape3D = CollisionShape3D.new()
	col.name = col_name
	var box: BoxShape3D = BoxShape3D.new()
	box.size = Vector3(maxf(size.x, 0.1), maxf(size.y, 0.1), maxf(size.z, 0.1))
	col.shape = box
	col.position = center
	body.add_child(col)


func _append_box_to_surface(st: SurfaceTool, center: Vector3, size: Vector3, top_col: Color) -> void:
	var h: Vector3 = size * 0.5
	var p000: Vector3 = center + Vector3(-h.x, -h.y, -h.z)
	var p001: Vector3 = center + Vector3(-h.x, -h.y, h.z)
	var p010: Vector3 = center + Vector3(-h.x, h.y, -h.z)
	var p011: Vector3 = center + Vector3(-h.x, h.y, h.z)
	var p100: Vector3 = center + Vector3(h.x, -h.y, -h.z)
	var p101: Vector3 = center + Vector3(h.x, -h.y, h.z)
	var p110: Vector3 = center + Vector3(h.x, h.y, -h.z)
	var p111: Vector3 = center + Vector3(h.x, h.y, h.z)

	var side_col: Color = top_col.darkened(0.18)
	var dark_col: Color = top_col.darkened(0.28)

	_emit_quad(st, p011, p111, p110, p010, top_col)
	_emit_quad(st, p000, p100, p101, p001, dark_col)
	_emit_quad(st, p001, p101, p111, p011, side_col)
	_emit_quad(st, p100, p000, p010, p110, dark_col)
	_emit_quad(st, p101, p100, p110, p111, side_col.darkened(0.05))
	_emit_quad(st, p000, p001, p011, p010, dark_col)


func _emit_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
	st.set_color(col)
	st.add_vertex(a)
	st.set_color(col)
	st.add_vertex(b)
	st.set_color(col)
	st.add_vertex(c)
	st.set_color(col)
	st.add_vertex(a)
	st.set_color(col)
	st.add_vertex(c)
	st.set_color(col)
	st.add_vertex(d)


func _vec3_from_variant(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	elif raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		return Vector3(float(d.get("x", 0.0)), float(d.get("y", 0.0)), float(d.get("z", 0.0)))
	return Vector3.ZERO
