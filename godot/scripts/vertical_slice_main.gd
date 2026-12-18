class_name VerticalSliceMain
extends Node3D

@onready var world_env: WorldEnvironment = get_node_or_null("WorldEnvironment") as WorldEnvironment
@onready var sun_light: DirectionalLight3D = get_node_or_null("DirectionalLight3D") as DirectionalLight3D
@onready var player: PlayerController = get_node_or_null("Player") as PlayerController
@onready var hud: HudController = get_node_or_null("HudController") as HudController
@onready var world_root: Node3D = get_node_or_null("WorldRoot") as Node3D
@onready var samples_root: Node3D = get_node_or_null("SamplesRoot") as Node3D
@onready var npcs_root: Node3D = get_node_or_null("NpcsRoot") as Node3D

var _chunk_builder: ChunkMeshBuilder = null
var _interaction_ray: InteractionRay = null

# Dynamically probed Rust GDExtension nodes (never statically typed to unregistered classes)
var _seed_runtime: Node = null
var _seed_combat: Node = null
var _seed_npc_agent: Node = null
var _seed_world_gen: Node = null
var _seed_voxel_chunk: Node = null
var _seed_fluid_ledger: Node = null
var _gdext_loaded_names: PackedStringArray = PackedStringArray()

# Dynamically mounted optional M1 subsystem nodes
var _mounted_subsystems: Dictionary = {}

# Playable vertical slice state
var _world_minutes: float = 9.0 * 60.0
var _weather_name: String = "晴朗"
var _quest_accepted: bool = false
var _water_sampled: bool = false
var _quest_completed: bool = false
var _copper_coins: int = 25
var _dummy_hp: float = 120.0
var _dummy_max_hp: float = 120.0
var _loaded_sample_count: int = 0
var _snapshot_dir: String = ""
var _snapshot_running: bool = false


func _ready() -> void:
	_init_chunk_builder()
	_probe_gdextension_nodes()
	_mount_optional_subsystems()
	_build_initial_world_chunks()
	_spawn_m1_sample_assets()
	_spawn_blacksmith_npc()
	_wire_player_and_hud()

	_snapshot_dir = _parse_snapshot_dir_arg()
	if not _snapshot_dir.is_empty():
		_run_snapshot_sequence()


func _exit_tree() -> void:
	_disconnect_signals()
	if _chunk_builder != null and is_instance_valid(_chunk_builder):
		_chunk_builder.clear_chunks()
	_mounted_subsystems.clear()

	var ext_nodes: Array[Node] = [
		_seed_runtime,
		_seed_combat,
		_seed_npc_agent,
		_seed_world_gen,
		_seed_voxel_chunk,
		_seed_fluid_ledger
	]
	for ext_node in ext_nodes:
		if ext_node != null and is_instance_valid(ext_node):
			ext_node.queue_free()
	_seed_runtime = null
	_seed_combat = null
	_seed_npc_agent = null
	_seed_world_gen = null
	_seed_voxel_chunk = null
	_seed_fluid_ledger = null


func _process(delta: float) -> void:
	_world_minutes = fmod(_world_minutes + delta * 1.5, 24.0 * 60.0)
	if _seed_runtime != null and _seed_runtime.has_method("step_ms"):
		_seed_runtime.call("step_ms", maxi(1, int(round(delta * 1000.0))))

	if hud != null and player != null:
		var day_num: int = 1
		var hour_val: int = int(_world_minutes / 60.0) % 24
		var min_val: int = int(_world_minutes) % 60
		var clock_str: String = "第%d日 %02d:%02d" % [day_num, hour_val, min_val]
		hud.update_world_status(clock_str, _weather_name, player.is_turn_based_mode())
		hud.update_skill_bar(player.get_skill_states())


func _init_chunk_builder() -> void:
	if world_root == null:
		world_root = Node3D.new()
		world_root.name = "WorldRoot"
		add_child(world_root)

	var existing: Node = world_root.get_node_or_null("ChunkMeshBuilder")
	if existing is ChunkMeshBuilder:
		_chunk_builder = existing as ChunkMeshBuilder
	else:
		_chunk_builder = ChunkMeshBuilder.new()
		_chunk_builder.name = "ChunkMeshBuilder"
		world_root.add_child(_chunk_builder)


func _probe_gdextension_nodes() -> void:
	var ext_holder := Node.new()
	ext_holder.name = "SeedGdextRuntime"
	add_child(ext_holder)

	_seed_runtime = _try_instantiate_gdext("SeedRuntimeNode", ext_holder)
	_seed_combat = _try_instantiate_gdext("SeedCombatNode", ext_holder)
	_seed_npc_agent = _try_instantiate_gdext("SeedNpcAgentNode", ext_holder)
	_seed_world_gen = _try_instantiate_gdext("SeedWorldGenNode", ext_holder)
	_seed_voxel_chunk = _try_instantiate_gdext("SeedVoxelChunkNode", ext_holder)
	_seed_fluid_ledger = _try_instantiate_gdext("SeedFluidLedgerNode", ext_holder)

	if _seed_runtime != null and _seed_runtime.has_method("init_seed"):
		_seed_runtime.call("init_seed", 202604)
	if _seed_combat != null and _seed_combat.has_method("start_demo_encounter"):
		_seed_combat.call("start_demo_encounter", 202604, false)
	if _seed_fluid_ledger != null and _seed_fluid_ledger.has_method("register_container"):
		_seed_fluid_ledger.call("register_container", "trough", 180.0, 12.5)

	if hud != null:
		if _gdext_loaded_names.is_empty():
			hud.set_engine_status("Rust引擎: 纯GDScript降级运行 (0/6 GDExtension)")
		else:
			hud.set_engine_status(
				"Rust引擎: 已加载 %d/6 (%s)" % [_gdext_loaded_names.size(), ", ".join(_gdext_loaded_names)]
			)


func _try_instantiate_gdext(cls_name: String, parent_node: Node) -> Node:
	if not ClassDB.class_exists(cls_name):
		return null
	var raw_obj: Variant = ClassDB.instantiate(cls_name)
	if raw_obj is Node:
		var node_inst: Node = raw_obj as Node
		node_inst.name = cls_name
		parent_node.add_child(node_inst)
		_gdext_loaded_names.append(cls_name)
		return node_inst
	return null


func _mount_optional_subsystems() -> void:
	var subsystem_specs: Array[Dictionary] = [
		{"name": "TerrainStreamer", "path": "res://scripts/terrain_streamer.gd", "parent": world_root},
		{"name": "VegetationInstancer", "path": "res://scripts/vegetation_instancer.gd", "parent": world_root},
		{"name": "AtmosphereController", "path": "res://scripts/atmosphere_controller.gd", "parent": self},
		{"name": "VfxPool", "path": "res://scripts/vfx_pool.gd", "parent": self},
		{"name": "MegacityHlod", "path": "res://scripts/megacity_hlod.gd", "parent": world_root},
		{"name": "CreatureAnimator", "path": "res://scripts/creature_animator.gd", "parent": npcs_root}
	]

	for spec in subsystem_specs:
		var script_path: String = str(spec["path"])
		var node_name: String = str(spec["name"])
		var target_parent: Node = spec["parent"] as Node
		if target_parent == null:
			target_parent = self
		if not ResourceLoader.exists(script_path):
			continue
		var loaded_script: Resource = load(script_path)
		if not (loaded_script is Script):
			continue
		var script_obj: Script = loaded_script as Script
		if not script_obj.can_instantiate():
			continue
		var instance: Variant = script_obj.new()
		if instance is Node:
			var sub_node: Node = instance as Node
			sub_node.name = node_name
			target_parent.add_child(sub_node)
			_mounted_subsystems[node_name] = sub_node


func _build_initial_world_chunks() -> void:
	if _chunk_builder == null:
		return
	if _seed_voxel_chunk != null:
		_chunk_builder.build_chunk_from_node("0_0_0", _seed_voxel_chunk, Vector3.ZERO)
	else:
		_chunk_builder.build_fallback_terrace_chunk("0_0_0", Vector3.ZERO)


func _spawn_m1_sample_assets() -> void:
	if samples_root == null:
		samples_root = Node3D.new()
		samples_root.name = "SamplesRoot"
		add_child(samples_root)

	var sample_placements: Array[Dictionary] = [
		{
			"id": "c9_blp_fountain_atrium_courtyard",
			"node_name": "FountainAtriumCourtyard",
			"pos": Vector3(0.0, 0.0, -9.5),
			"rot_y": 0.0,
			"scale": Vector3(0.75, 0.75, 0.75),
			"interact_id": "",
			"interact_kind": "",
			"interact_label": "",
			"fallback_size": Vector3(6.0, 3.2, 6.0),
			"fallback_color": Color(0.56, 0.54, 0.50, 1.0)
		},
		{
			"id": "c4_ca_furn_basalt_quenching_oil_trough",
			"node_name": "BasaltQuenchingTrough",
			"pos": Vector3(-7.4, 0.5, -1.6),
			"rot_y": 24.0,
			"scale": Vector3(1.0, 1.0, 1.0),
			"interact_id": "trough_basalt_01",
			"interact_kind": "water_trough",
			"interact_label": "玄武岩淬火石槽",
			"interact_hint": "按 E 采集淬火水样",
			"fallback_size": Vector3(1.8, 1.1, 1.1),
			"fallback_color": Color(0.24, 0.25, 0.28, 1.0)
		},
		{
			"id": "c1_furn_oak_abacus_shop_counter",
			"node_name": "OakAbacusShopCounter",
			"pos": Vector3(6.8, 0.0, 1.5),
			"rot_y": -32.0,
			"scale": Vector3(1.0, 1.0, 1.0),
			"interact_id": "shop_counter_01",
			"interact_kind": "shop_counter",
			"interact_label": "橡木算盘掌柜台",
			"interact_hint": "按 E 结算交易",
			"fallback_size": Vector3(2.0, 1.05, 0.85),
			"fallback_color": Color(0.48, 0.34, 0.20, 1.0)
		},
		{
			"id": "cfam_wolf_grey_pack",
			"node_name": "GreyWolfTarget",
			"pos": Vector3(9.2, 0.35, -3.2),
			"rot_y": -125.0,
			"scale": Vector3(1.15, 1.15, 1.15),
			"interact_id": "combat_wolf_01",
			"interact_kind": "combat_dummy",
			"interact_label": "林缘灰狼 (演武目标)",
			"interact_hint": "按 E 侦察或按 1/2/3 施放技能",
			"fallback_size": Vector3(0.9, 1.0, 1.6),
			"fallback_color": Color(0.44, 0.46, 0.48, 1.0)
		},
		{
			"id": "c1_furn_clockwork_alchemical_workbench",
			"node_name": "AlchemicalWorkbench",
			"pos": Vector3(9.6, 0.35, -7.2),
			"rot_y": -20.0,
			"scale": Vector3(1.0, 1.0, 1.0),
			"interact_id": "",
			"interact_kind": "",
			"interact_label": "",
			"fallback_size": Vector3(1.6, 1.4, 0.9),
			"fallback_color": Color(0.46, 0.38, 0.26, 1.0)
		},
		{
			"id": "c10_run_vine_broken_belfry",
			"node_name": "VineBrokenBelfry",
			"pos": Vector3(-12.0, 0.0, -11.5),
			"rot_y": 28.0,
			"scale": Vector3(0.75, 0.75, 0.75),
			"interact_id": "",
			"interact_kind": "",
			"interact_label": "",
			"fallback_size": Vector3(4.5, 6.5, 4.5),
			"fallback_color": Color(0.42, 0.45, 0.40, 1.0)
		}
	]

	for spec in sample_placements:
		var entry_id: String = str(spec["id"])
		var holder := Node3D.new()
		holder.name = str(spec["node_name"])
		holder.position = spec["pos"] as Vector3
		holder.rotation_degrees = Vector3(0.0, float(spec["rot_y"]), 0.0)
		samples_root.add_child(holder)

		var loaded_glb: Node3D = _load_sample_glb(entry_id)
		if loaded_glb != null:
			loaded_glb.scale = spec["scale"] as Vector3
			holder.add_child(loaded_glb)
			_loaded_sample_count += 1
		else:
			var fb_mesh := MeshInstance3D.new()
			fb_mesh.name = "FallbackMesh"
			var box := BoxMesh.new()
			var fb_size: Vector3 = spec["fallback_size"] as Vector3
			box.size = fb_size
			fb_mesh.mesh = box
			fb_mesh.position = Vector3(0.0, fb_size.y * 0.5, 0.0)
			var fb_mat := StandardMaterial3D.new()
			fb_mat.albedo_color = spec["fallback_color"] as Color
			fb_mat.roughness = 0.84
			fb_mesh.material_override = fb_mat
			holder.add_child(fb_mesh)

		var interact_id: String = str(spec.get("interact_id", ""))
		if not interact_id.is_empty():
			var collider_size: Vector3 = spec["fallback_size"] as Vector3
			_attach_interactable_collider(
				holder,
				interact_id,
				str(spec.get("interact_kind", "generic")),
				str(spec.get("interact_label", holder.name)),
				str(spec.get("interact_hint", "按 E 交互")),
				collider_size
			)


func _load_sample_glb(entry_id: String) -> Node3D:
	var candidate_paths: PackedStringArray = PackedStringArray([
		"res://assets/m1_samples/%s.glb" % entry_id,
		"res://assets/m1_samples/%s/model.glb" % entry_id
	])

	for res_path in candidate_paths:
		if ResourceLoader.exists(res_path):
			var res: Resource = ResourceLoader.load(res_path)
			if res is PackedScene:
				var inst: Node = (res as PackedScene).instantiate()
				if inst is Node3D:
					return inst as Node3D

		var abs_path: String = ProjectSettings.globalize_path(res_path)
		if FileAccess.file_exists(abs_path):
			var gltf_doc := GLTFDocument.new()
			var gltf_state := GLTFState.new()
			var err: Error = gltf_doc.append_from_file(abs_path, gltf_state)
			if err == OK:
				var root: Node = gltf_doc.generate_scene(gltf_state)
				if root is Node3D:
					return root as Node3D
				if root != null:
					root.queue_free()
	return null


func _spawn_blacksmith_npc() -> void:
	if npcs_root == null:
		npcs_root = Node3D.new()
		npcs_root.name = "NpcsRoot"
		add_child(npcs_root)

	var npc_root := Node3D.new()
	npc_root.name = "BlacksmithNpc"
	npc_root.position = Vector3(-5.8, 0.5, -3.6)
	npc_root.rotation_degrees = Vector3(0.0, 52.0, 0.0)
	npcs_root.add_child(npc_root)

	var torso := MeshInstance3D.new()
	torso.name = "NpcBody"
	var cap := CapsuleMesh.new()
	cap.radius = 0.36
	cap.height = 1.4
	torso.mesh = cap
	torso.position = Vector3(0.0, 0.95, 0.0)
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color(0.42, 0.26, 0.18, 1.0)
	mat.roughness = 0.78
	torso.material_override = mat
	npc_root.add_child(torso)

	var apron := MeshInstance3D.new()
	apron.name = "BlacksmithApron"
	var box := BoxMesh.new()
	box.size = Vector3(0.68, 0.72, 0.42)
	apron.mesh = box
	apron.position = Vector3(0.0, 0.84, 0.12)
	var apron_mat := StandardMaterial3D.new()
	apron_mat.albedo_color = Color(0.22, 0.19, 0.17, 1.0)
	apron_mat.roughness = 0.88
	apron.material_override = apron_mat
	npc_root.add_child(apron)

	_attach_interactable_collider(
		npc_root,
		"npc_blacksmith_bren",
		"blacksmith_npc",
		"铜砧铁匠布伦",
		"按 E 对话",
		Vector3(1.0, 1.9, 1.0)
	)


func _attach_interactable_collider(
	parent_node: Node3D,
	interact_id: String,
	interact_kind: String,
	interact_label: String,
	interact_hint: String,
	box_size: Vector3
) -> void:
	parent_node.set_meta("interactable_id", interact_id)
	parent_node.set_meta("interactable_kind", interact_kind)
	parent_node.set_meta("interactable_label", interact_label)
	parent_node.set_meta("interactable_hint", interact_hint)

	var body := StaticBody3D.new()
	body.name = "InteractCollider"
	body.set_meta("interactable_id", interact_id)
	body.set_meta("interactable_kind", interact_kind)
	body.set_meta("interactable_label", interact_label)
	body.set_meta("interactable_hint", interact_hint)

	var col := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = box_size
	col.shape = shape
	col.position = Vector3(0.0, box_size.y * 0.5, 0.0)
	body.add_child(col)
	parent_node.add_child(body)


func _wire_player_and_hud() -> void:
	if player == null:
		return

	player.combat_mode_toggled.connect(_on_combat_mode_toggled)
	player.skill_cast_requested.connect(_on_skill_cast_requested)
	player.camera_distance_changed.connect(_on_camera_distance_changed)
	player.player_status_changed.connect(_on_player_status_changed)

	_interaction_ray = player.interaction_ray
	if _interaction_ray != null:
		_interaction_ray.target_changed.connect(_on_interaction_target_changed)
		_interaction_ray.interacted.connect(_on_interacted)

	if hud != null:
		var vitals: Dictionary = player.get_vitals()
		hud.update_vitals(
			float(vitals["hp"]),
			float(vitals["max_hp"]),
			float(vitals["stamina"]),
			float(vitals["max_stamina"])
		)
		hud.push_log("已加载 M1 样板 GLB: %d 件 | 挂载子系统: %d 项。" % [_loaded_sample_count, _mounted_subsystems.size()])


func _disconnect_signals() -> void:
	if player != null and is_instance_valid(player):
		if player.combat_mode_toggled.is_connected(_on_combat_mode_toggled):
			player.combat_mode_toggled.disconnect(_on_combat_mode_toggled)
		if player.skill_cast_requested.is_connected(_on_skill_cast_requested):
			player.skill_cast_requested.disconnect(_on_skill_cast_requested)
		if player.camera_distance_changed.is_connected(_on_camera_distance_changed):
			player.camera_distance_changed.disconnect(_on_camera_distance_changed)
		if player.player_status_changed.is_connected(_on_player_status_changed):
			player.player_status_changed.disconnect(_on_player_status_changed)

	if _interaction_ray != null and is_instance_valid(_interaction_ray):
		if _interaction_ray.target_changed.is_connected(_on_interaction_target_changed):
			_interaction_ray.target_changed.disconnect(_on_interaction_target_changed)
		if _interaction_ray.interacted.is_connected(_on_interacted):
			_interaction_ray.interacted.disconnect(_on_interacted)


func _on_interaction_target_changed(label: String, meta: Dictionary) -> void:
	if hud != null:
		hud.update_interaction_prompt(label, meta)


func _on_interacted(meta: Dictionary) -> void:
	var kind: String = str(meta.get("interactable_kind", ""))
	match kind:
		"blacksmith_npc":
			_handle_blacksmith_interaction()
		"water_trough":
			_handle_trough_interaction()
		"shop_counter":
			_handle_shop_interaction()
		"combat_dummy":
			if hud != null:
				hud.push_log("侦察林缘灰狼: 剩余生命 %.0f / %.0f。按 Tab 切换模式, 1/2/3 施放技能。" % [_dummy_hp, _dummy_max_hp])
		_:
			if hud != null:
				hud.push_log("已交互: " + str(meta.get("interactable_label", kind)))


func _handle_blacksmith_interaction() -> void:
	if not _quest_accepted:
		_quest_accepted = true
		if hud != null:
			hud.push_log("铁匠布伦: 帮我从西台玄武岩淬火石槽取一瓶水样, 测测冷却油温。")
	elif _water_sampled and not _quest_completed:
		_quest_completed = true
		_copper_coins += 40
		if hud != null:
			hud.push_log("铁匠布伦: 水样清澈合用! 赏你 40 铜币 (当前 %d 铜币)。" % _copper_coins)
	elif _quest_completed:
		if hud != null:
			hud.push_log("铁匠布伦: 淬火槽一切正常, 随时可以在东侧演武区试剑。")
	else:
		if hud != null:
			hud.push_log("铁匠布伦: 玄武岩淬火石槽就在我身旁, 走近按 E 即可取样。")
	_refresh_quest_hud()


func _handle_trough_interaction() -> void:
	_water_sampled = true
	if _chunk_builder != null:
		_chunk_builder.set_wetness(0.45)
	_weather_name = "微湿"
	var volume_note: String = "12.5 L"
	if _seed_fluid_ledger != null and _seed_fluid_ledger.has_method("get_container_volume"):
		var vol: float = float(_seed_fluid_ledger.call("get_container_volume", "trough"))
		if vol >= 0.0:
			volume_note = "%.1f L" % vol
	if hud != null:
		hud.push_log("已从淬火石槽采集水样 (槽内液量约 %s), 石面略微湿润。" % volume_note)
	_refresh_quest_hud()


func _handle_shop_interaction() -> void:
	if _water_sampled and not _quest_completed:
		_quest_completed = true
		_copper_coins += 30
		if hud != null:
			hud.push_log("掌柜台: 已收购淬火水样检验单, 结算 30 铜币 (当前 %d 铜币)。" % _copper_coins)
	else:
		if hud != null:
			hud.push_log("掌柜台: 欢迎光临烬冠商行! 当前持有 %d 铜币。" % _copper_coins)
	_refresh_quest_hud()


func _refresh_quest_hud() -> void:
	if hud == null:
		return
	hud.update_quest(
		"铁匠淬火石槽水样",
		[
			"与西侧铁匠交谈并接取委托",
			"在玄武岩淬火石槽采集水样",
			"交付铁匠或前往掌柜台结算"
		],
		[_quest_accepted, _water_sampled, _quest_completed]
	)


func _on_combat_mode_toggled(is_turn_based: bool) -> void:
	if _seed_combat != null and _seed_combat.has_method("toggle_mode"):
		_seed_combat.call("toggle_mode")
	if hud != null:
		var mode_str: String = "回合制战术模式" if is_turn_based else "实时动作模式"
		hud.push_log("已切换至 %s。" % mode_str)


func _on_skill_cast_requested(slot_index: int, skill_name: String) -> void:
	if hud != null:
		hud.highlight_skill(slot_index)

	var damage: float = 0.0
	if slot_index == 1:
		damage = 28.0 if (player != null and player.is_turn_based_mode()) else 22.0
	elif slot_index == 3:
		damage = 12.0

	if _seed_combat != null and _seed_combat.has_method("execute_demo_skill"):
		var demo_skill: String = "slash" if slot_index == 1 else ("fire_bolt" if slot_index == 3 else "heavy_cleave")
		var now_tick: int = int(_seed_runtime.call("get_tick")) if (_seed_runtime != null and _seed_runtime.has_method("get_tick")) else 1
		var outcome_json: String = str(_seed_combat.call("execute_demo_skill", "hero", "cinder_raider", demo_skill, now_tick))
		var parsed: Variant = JSON.parse_string(outcome_json)
		if parsed is Dictionary and (parsed as Dictionary).has("damage"):
			damage = maxf(0.0, float((parsed as Dictionary)["damage"]))

	if damage > 0.0:
		_dummy_hp = maxf(0.0, _dummy_hp - damage)
		if _dummy_hp <= 0.0:
			_dummy_hp = _dummy_max_hp
			if hud != null:
				hud.push_log("施放 [%s] 造成 %.0f 伤害, 击破演武目标并重置生命。" % [skill_name, damage])
		elif hud != null:
			hud.push_log("施放 [%s] 命中演武目标, 造成 %.0f 伤害 (剩余 %.0f/%.0f)。" % [skill_name, damage, _dummy_hp, _dummy_max_hp])
	elif hud != null:
		hud.push_log("施放 [%s], 护盾与体力恢复生效。" % skill_name)


func _on_camera_distance_changed(preset_name: String, arm_length: float) -> void:
	if hud != null:
		hud.push_log("视角切换: %s (臂长 %.1fm)。" % [preset_name, arm_length])


func _on_player_status_changed(hp: float, max_hp: float, stamina: float, max_stamina: float) -> void:
	if hud != null:
		hud.update_vitals(hp, max_hp, stamina, max_stamina)


func _parse_snapshot_dir_arg() -> String:
	var arg_lists: Array[PackedStringArray] = [
		OS.get_cmdline_user_args(),
		OS.get_cmdline_args()
	]
	for args in arg_lists:
		for i in range(args.size()):
			var token: String = args[i]
			if token == "--snapshot-dir" and i + 1 < args.size():
				return args[i + 1].strip_edges()
			if token.begins_with("--snapshot-dir="):
				return token.substr("--snapshot-dir=".length()).strip_edges()
	return ""


func _run_snapshot_sequence() -> void:
	if _snapshot_running:
		return
	_snapshot_running = true

	var target_dir: String = _snapshot_dir
	if target_dir.begins_with("res://") or target_dir.begins_with("user://"):
		target_dir = ProjectSettings.globalize_path(target_dir)
	var mk_err: Error = DirAccess.make_dir_recursive_absolute(target_dir)
	if mk_err != OK and mk_err != ERR_ALREADY_EXISTS:
		push_error("VerticalSliceMain: Failed to create snapshot directory: " + target_dir)
		get_tree().quit(1)
		return

	for _warmup in range(12):
		await get_tree().process_frame

	var shots: Array[Dictionary] = [
		{"pos": Vector3(0.0, 1.4, 8.5), "yaw": 0.0, "pitch": -18.0, "arm": 6.5, "file": "01_courtyard_overview.png"},
		{"pos": Vector3(-3.8, 1.4, 1.2), "yaw": 48.0, "pitch": -16.0, "arm": 4.2, "file": "02_forge_trough.png"},
		{"pos": Vector3(3.4, 1.4, 4.6), "yaw": -36.0, "pitch": -14.0, "arm": 4.2, "file": "03_shop_counter.png"},
		{"pos": Vector3(5.2, 1.4, 0.2), "yaw": -46.0, "pitch": -15.0, "arm": 4.5, "file": "04_wolf_combat_view.png"}
	]

	for shot in shots:
		if player != null:
			player.position = shot["pos"] as Vector3
			player.set_camera_orbit(float(shot["yaw"]), float(shot["pitch"]), float(shot["arm"]))
		for _settle in range(4):
			await get_tree().process_frame
		await RenderingServer.frame_post_draw
		var vp: Viewport = get_viewport()
		if vp != null and vp.get_texture() != null:
			var img: Image = vp.get_texture().get_image()
			if img != null:
				var out_path: String = target_dir.path_join(str(shot["file"]))
				var save_err: Error = img.save_png(out_path)
				if save_err != OK:
					push_error("VerticalSliceMain: Failed to save snapshot: " + out_path)

	await get_tree().process_frame
	get_tree().quit(0)
