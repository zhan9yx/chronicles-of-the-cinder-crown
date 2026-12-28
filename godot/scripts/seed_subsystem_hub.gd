class_name SeedSubsystemHub
extends Node

## Unified Non-Core Subsystem Hub Loader (WP-V02-G).
##
## Exposes `attach_to_world(world_root, seed_runtime, hydrator)` which:
## 1. Guarantees singleton attachment per `world_root` (zero duplicate nodes).
## 2. Dynamically probes and attaches Rust `SeedSubsystemHubNode` (zero static
##    Seed*Node type annotations) bridging 39 previously unwired Rust modules.
## 3. Attaches `SeedLivingSocietyV2` (26 living NPCs across all 6 districts) and
##    `SeedRpgProgressionV2` (Main Class + 7 Sub-Professions + Elemental Synergies
##    + Rank x Role + Naming-Gated Evolution).
## 4. Cleanly activates 30 previously unwired Godot runtime subsystems alongside
##    the living society & RPG progression directors with deterministic stepping,
##    lossless F5/F9 save/restore, and zero orphan/RID leaks on teardown.

const HUB_NODE_NAME: String = "SeedSubsystemHub"
const LIVING_SOCIETY_SCRIPT_PATH: String = "res://scripts/seed_living_society_v2.gd"
const RPG_PROGRESSION_SCRIPT_PATH: String = "res://scripts/seed_rpg_progression_v2.gd"

const NODE_SUBSYSTEM_MANIFEST: Array[Dictionary] = [
	{"key": "access_options", "script": "res://scripts/access_options.gd", "name": "AccessOptions", "hide_ui": false},
	{"key": "asset_residency", "script": "res://scripts/asset_residency.gd", "name": "AssetResidency", "hide_ui": false},
	{"key": "avatar_rig", "script": "res://scripts/avatar_rig.gd", "name": "AvatarRig", "hide_ui": false},
	{"key": "buoyant_body", "script": "res://scripts/buoyant_body.gd", "name": "BuoyantBody", "hide_ui": false},
	{"key": "catalog_loader", "script": "res://scripts/catalog_loader.gd", "name": "CatalogLoader", "hide_ui": false},
	{"key": "complex_assembler", "script": "res://scripts/complex_assembler.gd", "name": "ComplexAssembler", "hide_ui": false},
	{"key": "content_diagnostics", "script": "res://scripts/content_diagnostics.gd", "name": "ContentDiagnostics", "hide_ui": false},
	{"key": "content_resolver", "script": "res://scripts/content_resolver.gd", "name": "ContentResolver", "hide_ui": false},
	{"key": "destruction_scene", "script": "res://scripts/destruction_scene.gd", "name": "DestructionScene", "hide_ui": false},
	{"key": "dialogue_view", "script": "res://scripts/dialogue_view.gd", "name": "DialogueView", "hide_ui": true},
	{"key": "effect_routes", "script": "res://scripts/effect_routes.gd", "name": "EffectRoutes", "hide_ui": false},
	{"key": "fixture_controller", "script": "res://scripts/fixture_controller.gd", "name": "FixtureController", "hide_ui": false},
	{"key": "horizon", "script": "res://scripts/horizon.gd", "name": "Horizon", "hide_ui": false},
	{"key": "journal", "script": "res://scripts/journal.gd", "name": "JournalController", "hide_ui": true},
	{"key": "life_panels", "script": "res://scripts/life_panels.gd", "name": "LifePanels", "hide_ui": true},
	{"key": "net_session", "script": "res://scripts/net_session.gd", "name": "NetSession", "hide_ui": false},
	{"key": "outfit_probe", "script": "res://scripts/outfit_probe.gd", "name": "OutfitProbe", "hide_ui": false},
	{"key": "perf_capture", "script": "res://scripts/perf_capture.gd", "name": "PerfCapture", "hide_ui": false},
	{"key": "physics_hud", "script": "res://scripts/physics_hud.gd", "name": "PhysicsHud", "hide_ui": true},
	{"key": "platform_overlay", "script": "res://scripts/platform_overlay.gd", "name": "PlatformOverlay", "hide_ui": false},
	{"key": "room_customizer", "script": "res://scripts/room_customizer.gd", "name": "RoomCustomizer", "hide_ui": false},
	{"key": "room_stream", "script": "res://scripts/room_stream.gd", "name": "RoomStream", "hide_ui": false},
	{"key": "runtime_access", "script": "res://scripts/runtime_access.gd", "name": "RuntimeAccess", "hide_ui": false},
	{"key": "visibility_stream", "script": "res://scripts/visibility_stream.gd", "name": "VisibilityStream", "hide_ui": false},
	{"key": "world_coordinates", "script": "res://scripts/world_coordinates.gd", "name": "WorldCoordinates", "hide_ui": false},
]

const REF_SUBSYSTEM_MANIFEST: Array[Dictionary] = [
	{"key": "collision_swap", "script": "res://scripts/collision_swap.gd"},
	{"key": "kinetic_binding", "script": "res://scripts/kinetic_binding.gd"},
	{"key": "surface_library", "script": "res://scripts/surface_library.gd"},
	{"key": "water_lighting", "script": "res://scripts/water_lighting.gd"},
	{"key": "water_optics", "script": "res://scripts/water_optics.gd"},
]

var _seed_runtime: Node = null
var _hydrator: RefCounted = null
var _rust_hub_node: Node = null
var _character_motion_node: Node = null
var _living_society: Node = null
var _owns_living_society: bool = false
var _rpg_progression: Node = null
var _node_subsystems: Dictionary = {} # key -> Node
var _ref_subsystems: Dictionary = {} # key -> RefCounted
var _activated_godot_scripts: Array[String] = []
var _is_attached: bool = false
var _is_cleaned_up: bool = false


static func attach_to_world(
	world_root: Node,
	seed_runtime: Node = null,
	hydrator: RefCounted = null
) -> Node:
	if world_root == null or not is_instance_valid(world_root):
		return null
	var existing: Node = world_root.get_node_or_null(HUB_NODE_NAME)
	if existing != null and is_instance_valid(existing) and existing.has_method("rebind_context"):
		existing.call("rebind_context", seed_runtime, hydrator)
		return existing

	var hub_script: Script = load("res://scripts/seed_subsystem_hub.gd") as Script
	var hub: Node = hub_script.new() as Node
	hub.name = HUB_NODE_NAME
	world_root.add_child(hub)
	hub.call("_initialize_subsystems", seed_runtime, hydrator)
	return hub


func _exit_tree() -> void:
	cleanup()


func rebind_context(seed_runtime: Node, hydrator: RefCounted) -> void:
	_seed_runtime = seed_runtime
	_hydrator = hydrator
	var external_society: Node = _resolve_external_living_society()
	if external_society != null and external_society != _living_society:
		bind_living_society(external_society)
	if _living_society != null and is_instance_valid(_living_society):
		_living_society.call("bind_subsystem_hub", _rust_hub_node)
	if _rpg_progression != null and is_instance_valid(_rpg_progression):
		_rpg_progression.call("bind_subsystem_hub", _rust_hub_node)
	if _node_subsystems.has("net_session") and _seed_runtime != null:
		var ns: Node = _node_subsystems["net_session"]
		if is_instance_valid(ns) and ns.has_method("bind_runtime_node"):
			ns.call("bind_runtime_node", _seed_runtime)


func _resolve_external_living_society() -> Node:
	var host: Node = get_parent()
	if host == null or not is_instance_valid(host):
		return null
	if host.has_method("get_society_service"):
		var soc_svc: Variant = host.call("get_society_service")
		if soc_svc != null and soc_svc.has_method("get_living_society_v2"):
			var candidate: Variant = soc_svc.call("get_living_society_v2")
			if candidate is Node and is_instance_valid(candidate):
				return candidate as Node
	return null


func bind_living_society(external_society: Node) -> bool:
	if external_society == null or not is_instance_valid(external_society):
		return false
	if _living_society == external_society:
		_owns_living_society = false
		if _rust_hub_node != null and is_instance_valid(_rust_hub_node) and _living_society.has_method("bind_subsystem_hub"):
			_living_society.call("bind_subsystem_hub", _rust_hub_node)
		return true
	if _owns_living_society and _living_society != null and is_instance_valid(_living_society):
		if _living_society.has_method("cleanup"):
			_living_society.call("cleanup")
		if _living_society.get_parent() == self:
			remove_child(_living_society)
		_living_society.free()
	_living_society = external_society
	_owns_living_society = false
	if _rust_hub_node != null and is_instance_valid(_rust_hub_node) and _living_society.has_method("bind_subsystem_hub"):
		_living_society.call("bind_subsystem_hub", _rust_hub_node)
	return true


func owns_living_society() -> bool:
	return _owns_living_society


func is_living_society_shared() -> bool:
	return _living_society != null and is_instance_valid(_living_society) and not _owns_living_society


func _initialize_subsystems(seed_runtime: Node, hydrator: RefCounted) -> void:
	if _is_attached:
		rebind_context(seed_runtime, hydrator)
		return
	_is_attached = true
	_is_cleaned_up = false
	_seed_runtime = seed_runtime
	_hydrator = hydrator
	_activated_godot_scripts.clear()

	# 1. Dynamically instantiate Rust SeedSubsystemHubNode (zero static GDExtension type)
	if ClassDB.class_exists(&"SeedSubsystemHubNode"):
		var inst: Variant = ClassDB.instantiate(&"SeedSubsystemHubNode")
		if inst is Node:
			_rust_hub_node = inst as Node
			_rust_hub_node.name = "SeedSubsystemHubNode"
			add_child(_rust_hub_node)
			if _rust_hub_node.has_method("open_hub"):
				_rust_hub_node.call("open_hub", 20261221)

	# 1b. Dynamically instantiate Rust SeedCharacterMotionNode and bind to the single authoritative hub
	if ClassDB.class_exists(&"SeedCharacterMotionNode"):
		var cm_inst: Variant = ClassDB.instantiate(&"SeedCharacterMotionNode")
		if cm_inst is Node:
			_character_motion_node = cm_inst as Node
			_character_motion_node.name = "SeedCharacterMotionNode"
			add_child(_character_motion_node)
			if _rust_hub_node != null and is_instance_valid(_rust_hub_node) and _character_motion_node.has_method("bind_subsystem_hub"):
				_character_motion_node.call("bind_subsystem_hub", _rust_hub_node)

	# 2. Bind single authoritative Living Society v2 from WorldSocietyService when present;
	#    otherwise create an owned instance for standalone SeedSubsystemHub usage.
	var shared_society: Node = _resolve_external_living_society()
	if shared_society != null:
		_living_society = shared_society
		_owns_living_society = false
		if _rust_hub_node != null and is_instance_valid(_rust_hub_node) and _living_society.has_method("bind_subsystem_hub"):
			_living_society.call("bind_subsystem_hub", _rust_hub_node)
	else:
		var soc_script: Script = load(LIVING_SOCIETY_SCRIPT_PATH) as Script
		if soc_script != null:
			var soc_obj: Variant = soc_script.new()
			if soc_obj is Node:
				_living_society = soc_obj as Node
				_living_society.name = "SeedLivingSocietyV2"
				_owns_living_society = true
				add_child(_living_society)
				_living_society.call("initialize", _rust_hub_node, _hydrator)

	# 3. Attach Deepened RPG Progression v2
	var rpg_script: Script = load(RPG_PROGRESSION_SCRIPT_PATH) as Script
	if rpg_script != null:
		var rpg_obj: Variant = rpg_script.new()
		if rpg_obj is Node:
			_rpg_progression = rpg_obj as Node
			_rpg_progression.name = "SeedRpgProgressionV2"
			add_child(_rpg_progression)
			_rpg_progression.call("initialize", _rust_hub_node)

	# 4. Activate previously unwired RefCounted Godot runtime subsystems first
	for ref_spec in REF_SUBSYSTEM_MANIFEST:
		var rkey: String = str(ref_spec["key"])
		var rpath: String = str(ref_spec["script"])
		if not ResourceLoader.exists(rpath):
			continue
		var rscript: Script = load(rpath) as Script
		if rscript == null or not rscript.can_instantiate():
			continue
		var robj: Variant = rscript.new()
		if robj is RefCounted:
			_ref_subsystems[rkey] = robj
			_activated_godot_scripts.append(rpath.get_file())

	# 5. Activate previously unwired Node-based Godot runtime subsystems
	for spec in NODE_SUBSYSTEM_MANIFEST:
		var key: String = str(spec["key"])
		var path: String = str(spec["script"])
		var node_name: String = str(spec["name"])
		if get_node_or_null(node_name) != null:
			continue
		if not ResourceLoader.exists(path):
			continue
		var script_res: Script = load(path) as Script
		if script_res == null or not script_res.can_instantiate():
			continue
		var obj: Variant = script_res.new()
		if not (obj is Node):
			continue
		var sub_node: Node = obj as Node
		sub_node.name = node_name
		if bool(spec.get("hide_ui", false)):
			if sub_node is CanvasItem:
				(sub_node as CanvasItem).visible = false
			elif sub_node is CanvasLayer:
				(sub_node as CanvasLayer).visible = false
		if key == "buoyant_body" and sub_node is RigidBody3D:
			(sub_node as RigidBody3D).freeze = true
		if key == "net_session" and _seed_runtime != null and sub_node.has_method("bind_runtime_node"):
			sub_node.call("bind_runtime_node", _seed_runtime)
		if key == "runtime_access" and _seed_runtime != null:
			sub_node.set("_runtime_node", _seed_runtime)
		add_child(sub_node)
		_node_subsystems[key] = sub_node
		_activated_godot_scripts.append(path.get_file())

	# Wire cross-subsystem dependencies cleanly
	if _node_subsystems.has("catalog_loader"):
		var loader: Node = _node_subsystems["catalog_loader"]
		var residency: Node = _node_subsystems.get("asset_residency", null)
		var diagnostics: Node = _node_subsystems.get("content_diagnostics", null)
		if loader.has_method("bind_services"):
			loader.call("bind_services", residency, diagnostics)


func step_all(dt_s: float, time_of_day_hours: float = -1.0, weather_id: String = "", include_stats: bool = true) -> Dictionary:
	var out: Dictionary = {"ok": true}
	if _rust_hub_node != null and is_instance_valid(_rust_hub_node):
		var dt_subticks: int = maxi(0, int(round(dt_s * 720000000.0)))
		if not include_stats and _rust_hub_node.has_method("step_subsystems_fast"):
			out["rust_step"] = _rust_hub_node.call("step_subsystems_fast", dt_subticks)
		elif _rust_hub_node.has_method("step_subsystems"):
			out["rust_step"] = _rust_hub_node.call("step_subsystems", dt_subticks)
	if _living_society != null and is_instance_valid(_living_society) and _owns_living_society:
		out["society_step"] = _living_society.call("step_society", dt_s, time_of_day_hours, weather_id)
	if _rpg_progression != null and is_instance_valid(_rpg_progression):
		_rpg_progression.call("step_rpg", dt_s)
		if include_stats:
			out["rpg_stats"] = _rpg_progression.call("compute_hero_stats")
	return out


func save_full_hub_state() -> Dictionary:
	var payload: Dictionary = {
		"schema_version": 1,
		"rust_hub_json": "",
		"living_society": {},
		"rpg_progression": {},
	}
	if _rust_hub_node != null and is_instance_valid(_rust_hub_node) and _rust_hub_node.has_method("save_state"):
		payload["rust_hub_json"] = str(_rust_hub_node.call("save_state"))
	if _living_society != null and is_instance_valid(_living_society):
		payload["living_society"] = _living_society.call("export_state")
	if _rpg_progression != null and is_instance_valid(_rpg_progression):
		payload["rpg_progression"] = _rpg_progression.call("export_state")
	return payload


func load_full_hub_state(payload: Dictionary) -> bool:
	var ok: bool = true
	var rust_json: String = str(payload.get("rust_hub_json", ""))
	if not rust_json.is_empty() and _rust_hub_node != null and is_instance_valid(_rust_hub_node) and _rust_hub_node.has_method("load_state"):
		ok = bool(_rust_hub_node.call("load_state", rust_json)) and ok
	if payload.has("living_society") and payload["living_society"] is Dictionary and _living_society != null and is_instance_valid(_living_society):
		ok = bool(_living_society.call("import_state", payload["living_society"] as Dictionary)) and ok
	if payload.has("rpg_progression") and payload["rpg_progression"] is Dictionary and _rpg_progression != null and is_instance_valid(_rpg_progression):
		ok = bool(_rpg_progression.call("import_state", payload["rpg_progression"] as Dictionary)) and ok
	return ok


func get_rust_hub_node() -> Node:
	return _rust_hub_node


func get_character_motion_node() -> Node:
	return _character_motion_node


func _v2_bridge_node() -> Node:
	if _character_motion_node != null and is_instance_valid(_character_motion_node):
		return _character_motion_node
	if _rust_hub_node != null and is_instance_valid(_rust_hub_node):
		return _rust_hub_node
	return null


func _bridge_unavailable_error(method_name: String) -> Dictionary:
	return {
		"ok": false,
		"code": "bridge_unavailable",
		"error": "Authoritative Rust character/motion v2 bridge unavailable for %s" % method_name,
	}


func resolve_motion_v2(request: Dictionary) -> Dictionary:
	var bridge: Node = _v2_bridge_node()
	if bridge == null or not bridge.has_method("resolve_motion_v2"):
		return _bridge_unavailable_error("resolve_motion_v2")
	var out: Variant = bridge.call("resolve_motion_v2", request)
	return out if out is Dictionary else _bridge_unavailable_error("resolve_motion_v2")


func sample_motion_v2(request: Dictionary) -> Dictionary:
	var bridge: Node = _v2_bridge_node()
	if bridge == null or not bridge.has_method("sample_motion_v2"):
		return _bridge_unavailable_error("sample_motion_v2")
	var out: Variant = bridge.call("sample_motion_v2", request)
	return out if out is Dictionary else _bridge_unavailable_error("sample_motion_v2")


func sample_motion_v2_packed(request: Dictionary) -> PackedFloat32Array:
	var bridge: Node = _v2_bridge_node()
	if bridge == null or not bridge.has_method("sample_motion_v2_packed"):
		return PackedFloat32Array()
	var out: Variant = bridge.call("sample_motion_v2_packed", request)
	return out if out is PackedFloat32Array else PackedFloat32Array()


func get_last_packed_bone_names() -> PackedStringArray:
	var bridge: Node = _v2_bridge_node()
	if bridge == null or not bridge.has_method("get_last_packed_bone_names"):
		return PackedStringArray()
	var out: Variant = bridge.call("get_last_packed_bone_names")
	return out if out is PackedStringArray else PackedStringArray()


func get_last_packed_error() -> String:
	var bridge: Node = _v2_bridge_node()
	if bridge == null or not bridge.has_method("get_last_packed_error"):
		return "bridge_unavailable"
	return str(bridge.call("get_last_packed_error"))


func prepare_equipment_v2(
	cmd_id: String,
	actor_id: String,
	expected_revision: int,
	op: Dictionary
) -> Dictionary:
	var bridge: Node = _v2_bridge_node()
	if bridge == null or not bridge.has_method("prepare_equipment_v2"):
		return _bridge_unavailable_error("prepare_equipment_v2")
	var out: Variant = bridge.call("prepare_equipment_v2", cmd_id, actor_id, expected_revision, op)
	return out if out is Dictionary else _bridge_unavailable_error("prepare_equipment_v2")


func commit_equipment_v2(tx_id: String, actor_id: String) -> Dictionary:
	var bridge: Node = _v2_bridge_node()
	if bridge == null or not bridge.has_method("commit_equipment_v2"):
		return _bridge_unavailable_error("commit_equipment_v2")
	var out: Variant = bridge.call("commit_equipment_v2", tx_id, actor_id)
	return out if out is Dictionary else _bridge_unavailable_error("commit_equipment_v2")


func abort_equipment_v2(tx_id: String, actor_id: String) -> Dictionary:
	var bridge: Node = _v2_bridge_node()
	if bridge == null or not bridge.has_method("abort_equipment_v2"):
		return _bridge_unavailable_error("abort_equipment_v2")
	var out: Variant = bridge.call("abort_equipment_v2", tx_id, actor_id)
	return out if out is Dictionary else _bridge_unavailable_error("abort_equipment_v2")


func get_character_appearance(actor_id: String) -> Dictionary:
	var bridge: Node = _v2_bridge_node()
	if bridge == null or not bridge.has_method("get_character_appearance"):
		return _bridge_unavailable_error("get_character_appearance")
	var out: Variant = bridge.call("get_character_appearance", actor_id)
	return out if out is Dictionary else _bridge_unavailable_error("get_character_appearance")


func update_character_appearance(
	cmd_id: String,
	actor_id: String,
	edit: Dictionary
) -> Dictionary:
	var bridge: Node = _v2_bridge_node()
	if bridge == null or not bridge.has_method("update_character_appearance"):
		return _bridge_unavailable_error("update_character_appearance")
	var out: Variant = bridge.call("update_character_appearance", cmd_id, actor_id, edit)
	return out if out is Dictionary else _bridge_unavailable_error("update_character_appearance")


func equip_item(slot: String, item_id: String) -> Dictionary:
	if _rust_hub_node == null or not is_instance_valid(_rust_hub_node) or not _rust_hub_node.has_method("equip_item"):
		return _bridge_unavailable_error("equip_item")
	var out: Variant = _rust_hub_node.call("equip_item", slot, item_id)
	return out if out is Dictionary else _bridge_unavailable_error("equip_item")


func register_character_v2(recipe: Dictionary) -> Dictionary:
	var bridge: Node = _v2_bridge_node()
	if bridge == null or not bridge.has_method("register_character_v2"):
		return _bridge_unavailable_error("register_character_v2")
	var out: Variant = bridge.call("register_character_v2", recipe)
	return out if out is Dictionary else _bridge_unavailable_error("register_character_v2")


func grant_inventory_item_v2(actor_id: String, item: Dictionary) -> Dictionary:
	var bridge: Node = _v2_bridge_node()
	if bridge == null or not bridge.has_method("grant_inventory_item_v2"):
		return _bridge_unavailable_error("grant_inventory_item_v2")
	var out: Variant = bridge.call("grant_inventory_item_v2", actor_id, item)
	return out if out is Dictionary else _bridge_unavailable_error("grant_inventory_item_v2")


func get_inventory_item_quantity_v2(actor_id: String, item_instance_id: String) -> int:
	var bridge: Node = _v2_bridge_node()
	if bridge == null or not bridge.has_method("get_inventory_item_quantity_v2"):
		return -1
	return int(bridge.call("get_inventory_item_quantity_v2", actor_id, item_instance_id))


func register_garment_v2(descriptor: Dictionary) -> Dictionary:
	var bridge: Node = _v2_bridge_node()
	if bridge == null or not bridge.has_method("register_garment_v2"):
		return _bridge_unavailable_error("register_garment_v2")
	var out: Variant = bridge.call("register_garment_v2", descriptor)
	return out if out is Dictionary else _bridge_unavailable_error("register_garment_v2")


func register_garment_unchecked_for_audit_v2(descriptor: Dictionary) -> Dictionary:
	var bridge: Node = _v2_bridge_node()
	if bridge == null or not bridge.has_method("register_garment_unchecked_for_audit_v2"):
		return _bridge_unavailable_error("register_garment_unchecked_for_audit_v2")
	var out: Variant = bridge.call("register_garment_unchecked_for_audit_v2", descriptor)
	return out if out is Dictionary else _bridge_unavailable_error("register_garment_unchecked_for_audit_v2")


func get_living_society() -> Node:
	return _living_society


func get_rpg_progression() -> Node:
	return _rpg_progression


func get_subsystem(key: String) -> Variant:
	if _node_subsystems.has(key):
		return _node_subsystems[key]
	if _ref_subsystems.has(key):
		return _ref_subsystems[key]
	return null


func get_activated_godot_scripts() -> Array[String]:
	return _activated_godot_scripts.duplicate()


func get_activated_godot_script_count() -> int:
	return _activated_godot_scripts.size()


func get_activated_rust_module_count() -> int:
	if _rust_hub_node != null and is_instance_valid(_rust_hub_node) and _rust_hub_node.has_method("get_activated_module_count"):
		return int(_rust_hub_node.call("get_activated_module_count"))
	return 0


func get_diagnostics() -> Dictionary:
	var has_soc: bool = _living_society != null and is_instance_valid(_living_society)
	return {
		"attached": _is_attached,
		"rust_hub_loaded": _rust_hub_node != null and is_instance_valid(_rust_hub_node),
		"character_motion_loaded": _character_motion_node != null and is_instance_valid(_character_motion_node),
		"activated_rust_module_count": get_activated_rust_module_count(),
		"activated_godot_script_count": _activated_godot_scripts.size(),
		"activated_godot_scripts": _activated_godot_scripts.duplicate(),
		"living_npc_count": int(_living_society.call("get_npc_count")) if has_soc else 0,
		"living_regional_npc_count": int(_living_society.call("get_regional_resident_count")) if (has_soc and _living_society.has_method("get_regional_resident_count")) else 0,
		"living_society_shared": has_soc and not _owns_living_society,
		"living_society_instance_id": _living_society.get_instance_id() if has_soc else 0,
		"node_subsystem_count": _node_subsystems.size(),
		"ref_subsystem_count": _ref_subsystems.size(),
	}


func cleanup() -> void:
	if _is_cleaned_up:
		return
	_is_cleaned_up = true
	_is_attached = false

	# Unbind externally owned runtime before freeing RuntimeAccess or NetSession
	if _node_subsystems.has("runtime_access"):
		var ra: Variant = _node_subsystems["runtime_access"]
		if ra is Node and is_instance_valid(ra):
			if _seed_runtime != null and ra.get("_runtime_node") == _seed_runtime:
				ra.set("_runtime_node", null)
			if ra.has_method("disconnect_all_safe"):
				ra.call("disconnect_all_safe")

	if _node_subsystems.has("net_session"):
		var ns: Variant = _node_subsystems["net_session"]
		if ns is Node and is_instance_valid(ns) and ns.has_method("leave_session"):
			ns.call("leave_session")

	if _owns_living_society and _living_society != null and is_instance_valid(_living_society):
		_living_society.call("cleanup")

	for key in _node_subsystems.keys():
		var n: Variant = _node_subsystems[key]
		if n is Node and is_instance_valid(n):
			var node_ref: Node = n as Node
			if node_ref.has_method("shutdown"):
				node_ref.call("shutdown")
			elif node_ref.has_method("cleanup"):
				node_ref.call("cleanup")

	# Synchronously free all child nodes to ensure 0 orphan nodes on headless exit
	var children: Array[Node] = get_children()
	for child in children:
		if is_instance_valid(child):
			remove_child(child)
			child.free()

	_node_subsystems.clear()
	_ref_subsystems.clear()
	_rust_hub_node = null
	_character_motion_node = null
	_living_society = null
	_owns_living_society = false
	_rpg_progression = null
	_seed_runtime = null
	_hydrator = null
