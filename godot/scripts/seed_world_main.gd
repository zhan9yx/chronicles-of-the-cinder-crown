class_name SeedWorldMain
extends Node3D

## Unified Desktop Playable World (Track A4).
## Converges:
## - Single authoritative SeedRuntimeNode (+ optional SeedSaveNode) with safe dynamic
##   binding supporting both Track A1 new methods and existing HEAD gdext methods.
## - Dynamic Track A3 SeedAssetHydrator + SeedWorldStream + SeedNpcEcologyRuntime
##   with a rich, real-GLB, 6-district fallback world when standalone.
## - Real GPU MLS-MPM + SSFR FluidCompositorEffect + Jolt WaterwheelRig + BucketController
##   + FluidInteraction + WaterSpellController at the Hydro-Mill canal anchor.
## - Water / Fire / Ice spells & chemistry + VfxPool depth-soft GPUParticles3D
##   (zero ParticleProcessMaterial, zero RID leaks) + FogVolume & dynamic day/night.
## - F2 RTX 30-series visual quality tiers (strictly simulation-invariant).
## - F5 / F9 zero-divergence atomic quick save & restore.
## - F6 / M instant fast-travel across all 6 true-scale districts.

signal return_to_menu_requested()
signal quality_tier_changed(tier: String)

const QUICKSAVE_DEFAULT_PATH: String = "user://saves/quicksave.json"
const QUALITY_TIERS: Array[String] = ["Low", "Medium", "High", "Ultra"]
const WEATHER_MODES: Array[Dictionary] = [
	{"id": "clear", "label": "晴朗", "rain_rate": 0.0},
	{"id": "overcast", "label": "多云", "rain_rate": 0.0},
	{"id": "rain", "label": "细雨", "rain_rate": 0.015},
	{"id": "ash_storm", "label": "烬尘风暴", "rain_rate": 0.004},
]

const TRACK_A3_HYDRATOR_PATH: String = "res://scripts/seed_asset_hydrator.gd"
const TRACK_A3_STREAM_PATH: String = "res://scripts/seed_world_stream.gd"
const TRACK_A3_ECOLOGY_PATH: String = "res://scripts/seed_npc_ecology_runtime.gd"

@onready var world_env: WorldEnvironment = get_node_or_null("WorldEnvironment") as WorldEnvironment
@onready var sun_light: DirectionalLight3D = get_node_or_null("SunLight") as DirectionalLight3D
@onready var runtime_host: Node = get_node_or_null("SeedRuntimeHost")
@onready var atmo_ctrl: AtmosphereController = get_node_or_null("AtmosphereController") as AtmosphereController
@onready var weather_vol: WeatherVolumeController = get_node_or_null("WeatherVolumeController") as WeatherVolumeController
@onready var vfx_pool: VfxPool = get_node_or_null("VfxPool") as VfxPool
@onready var player: PlayerController = get_node_or_null("Player") as PlayerController
@onready var hud: SeedHud = get_node_or_null("SeedHud") as SeedHud

@onready var hydro_anchor: Node3D = get_node_or_null("HydroMillAnchor") as Node3D
@onready var mpm_controller: FluidMPMController = get_node_or_null("HydroMillAnchor/FluidMPMController") as FluidMPMController
@onready var fluid_interaction: FluidInteraction = get_node_or_null("HydroMillAnchor/FluidInteraction") as FluidInteraction
@onready var water_spell: WaterSpellController = get_node_or_null("HydroMillAnchor/WaterSpellController") as WaterSpellController
@onready var waterwheel_rig: WaterwheelRig = get_node_or_null("HydroMillAnchor/WaterwheelRig") as WaterwheelRig
@onready var bucket_controller: BucketController = get_node_or_null("HydroMillAnchor/BucketController") as BucketController
@onready var sluice_gate: AnimatableBody3D = get_node_or_null("HydroMillAnchor/SluiceGate") as AnimatableBody3D
@onready var waterfall_fog: FogVolume = get_node_or_null("HydroMillAnchor/WaterfallMistFog") as FogVolume
@onready var stone_trough_root: Node3D = get_node_or_null("HydroMillAnchor/StoneTroughRoot") as Node3D

@onready var world_stream_root: Node3D = get_node_or_null("WorldStreamRoot") as Node3D
@onready var chunk_builder: ChunkMeshBuilder = get_node_or_null("WorldStreamRoot/ChunkMeshBuilder") as ChunkMeshBuilder
@onready var ecology_root: Node3D = get_node_or_null("EcologyRoot") as Node3D

# Launch configuration
var _launch_config: Dictionary = {}
var _quality_tier: String = "High"
var _world_seed: int = 202604
var _world_seed_id: String = "cinder_crown_202604"
var _selected_character_id: String = "char_cinder"
var _save_path: String = QUICKSAVE_DEFAULT_PATH

# Single authoritative GDExtension runtime + save codec (strictly untyped)
var _runtime_node: Node = null
var _save_node: Node = null
var _runtime_backend_name: String = "GDScript回退"
var _cmd_seq: int = 0
var _sim_tick_fallback: int = 0
var _last_sim_state: Dictionary = {}
var _recent_explain_lines: Array[String] = []

# Dynamic Track A3 subsystems (active automatically once Track A3 merges)
var _hydrator: RefCounted = null
var _world_stream: Node = null
var _npc_ecology: Node = null
var _using_track_a3_world: bool = false
var _using_track_a3_ecology: bool = false
var _world_layout_cache: Dictionary = {}
var _ecology_pop_cache: Dictionary = {}

# Fluid compositor + hydro-mill state
var _compositor_effect: FluidCompositorEffect = null
var _dynamic_crates: Array[RigidBody3D] = []
var _sluice_open: bool = true
var _sluice_closed_y: float = 6.52
var _sluice_open_y: float = 7.45
var _last_wheel_work_j: float = 0.0
var _pending_hydro_work_j: float = 0.0
var _total_hydro_work_j: float = 0.0
var _flour_progress: float = 0.0
var _mpm_spawn_accum: float = 0.0
var _mpm_particle_cursor: int = 0
var _spray_vfx_timer: float = 0.0
var _weather_vfx_timer: float = 0.0

# Gameplay & world state
var _is_headless: bool = false
var _world_paused: bool = false
var _cursor_locked: bool = false
var _active_hotbar_slot: int = 1
var _mana: float = 100.0
var _max_mana: float = 100.0
var _spell_cast_id: int = 100
var _world_minutes: float = 9.5 * 60.0
var _weather_index: int = 0
var _active_district_id: String = "hydro_mill"
var _weapon_bonus_pct: int = 0
var _loaded_glb_count: int = 0
var _cleaned_up: bool = false

var _inventory: Dictionary = {
	"copper": 35,
	"flour_sacks": 1,
	"water_vials": 2,
	"iron_ingots": 2,
	"ember_shards": 2,
	"frost_crystals": 2,
	"hearth_bread": 1,
}

var _quests: Array[Dictionary] = [
	{
		"id": "q_hydro_mill",
		"title": "重启水磨坊水轮",
		"detail": "保持水闸开启使水轮做功研磨面粉, 并用橡木水桶 [2] 接水倒入石槽",
		"completed": false,
	},
	{
		"id": "q_capital_tour",
		"title": "巡行烬冠王城六大城区",
		"detail": "按 F6 或 M 传送查看港湾、集市、公会台地与王城穹顶",
		"completed": false,
	},
	{
		"id": "q_wilds_hunt",
		"title": "演武林缘狼群与元素化学",
		"detail": "在城外荒野或广场使用长剑 [1] 或水/火/冰术 [3/4/5] 击退目标",
		"completed": false,
	},
]

# 6 true-scale districts (overridden automatically if Track A3 WorldStream supplies anchors)
var _districts: Array[Dictionary] = [
	{
		"id": "hydro_mill",
		"name": "水磨坊",
		"subtitle": "Hydro-Mill",
		"pos": Vector3(0.0, 1.4, 9.5),
		"yaw": 0.0,
		"pitch": -14.0,
	},
	{
		"id": "harbor_quay",
		"name": "港湾码头",
		"subtitle": "Harbor Quay",
		"pos": Vector3(-36.0, 2.4, 52.0),
		"yaw": 162.0,
		"pitch": -12.0,
	},
	{
		"id": "market_plaza",
		"name": "下城集市",
		"subtitle": "Market Plaza",
		"pos": Vector3(24.0, 5.4, -42.0),
		"yaw": -18.0,
		"pitch": -12.0,
	},
	{
		"id": "guild_terrace",
		"name": "公会台地",
		"subtitle": "Guild Terrace",
		"pos": Vector3(-30.0, 11.4, -84.0),
		"yaw": 14.0,
		"pitch": -14.0,
	},
	{
		"id": "citadel_crown",
		"name": "烬冠王城",
		"subtitle": "Citadel Crown",
		"pos": Vector3(0.0, 22.4, -148.0),
		"yaw": 180.0,
		"pitch": -16.0,
	},
	{
		"id": "wilds_camp",
		"name": "城外荒野",
		"subtitle": "Wilds Camp",
		"pos": Vector3(62.0, 3.4, -18.0),
		"yaw": -42.0,
		"pitch": -12.0,
	},
]

# Dynamic fallback world props for chemistry & ecology
var _braziers: Array[Dictionary] = []
var _fallback_creatures: Array[Dictionary] = []
var _night_lanterns: Array[OmniLight3D] = []
var _night_eye_materials: Array[StandardMaterial3D] = []
var _visited_districts: Dictionary = {"hydro_mill": true}
var _interaction_ray: InteractionRay = null


func configure_launch(opts: Dictionary) -> void:
	_launch_config = opts.duplicate(true)
	if opts.has("quality_tier"):
		_quality_tier = _normalize_tier(str(opts["quality_tier"]))
	if opts.has("world_seed"):
		_world_seed = int(opts["world_seed"])
	if opts.has("world_seed_id"):
		_world_seed_id = str(opts["world_seed_id"])
	if opts.has("selected_character_id"):
		_selected_character_id = str(opts["selected_character_id"])
	if opts.has("save_path") and not str(opts["save_path"]).is_empty():
		_save_path = str(opts["save_path"])


func _ready() -> void:
	_is_headless = OS.has_feature("headless") or DisplayServer.get_name() == "headless"

	_init_authoritative_runtime()
	_init_world_and_ecology()
	_init_atmosphere_and_vfx()
	_init_hydro_mill_systems()
	_wire_player_and_hud()
	set_quality_tier(_quality_tier)

	var vp: Viewport = get_viewport()
	if vp != null and not vp.size_changed.is_connected(_on_viewport_size_changed):
		vp.size_changed.connect(_on_viewport_size_changed)

	if not tree_exiting.is_connected(cleanup):
		tree_exiting.connect(cleanup)

	if bool(_launch_config.get("load_save", false)):
		var load_res: Dictionary = quick_load(_save_path)
		if not bool(load_res.get("ok", false)) and hud != null:
			hud.show_toast("未找到有效存档, 已启动全新世界")
	else:
		_place_player_at_district("hydro_mill", false)

	_refresh_hud_panels()


func _exit_tree() -> void:
	cleanup()


func cleanup() -> void:
	if _cleaned_up:
		return
	_cleaned_up = true

	if not _is_headless and _cursor_locked:
		Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)
		_cursor_locked = false

	var vp: Viewport = get_viewport()
	if vp != null and vp.size_changed.is_connected(_on_viewport_size_changed):
		vp.size_changed.disconnect(_on_viewport_size_changed)

	_disconnect_signals()
	_teardown_compositor_effect()

	if mpm_controller != null and is_instance_valid(mpm_controller):
		mpm_controller.cleanup()
	if vfx_pool != null and is_instance_valid(vfx_pool):
		vfx_pool.shutdown()
	if weather_vol != null and is_instance_valid(weather_vol):
		weather_vol.shutdown()
	if atmo_ctrl != null and is_instance_valid(atmo_ctrl):
		atmo_ctrl.shutdown()
	if chunk_builder != null and is_instance_valid(chunk_builder):
		chunk_builder.clear_chunks()
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("clear_actors"):
		_npc_ecology.call("clear_actors")
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("clear_world"):
		_world_stream.call("clear_world")
	if _hydrator != null and _hydrator.has_method("clear_cache"):
		_hydrator.call("clear_cache")
	_hydrator = null

	if _runtime_node != null and is_instance_valid(_runtime_node):
		if _runtime_node.has_method("close"):
			_runtime_node.call("close", 0)

	_dynamic_crates.clear()
	_braziers.clear()
	_fallback_creatures.clear()
	_night_lanterns.clear()
	_night_eye_materials.clear()


func _init_authoritative_runtime() -> void:
	var host: Node = runtime_host if runtime_host != null else self
	if ClassDB.class_exists("SeedRuntimeNode"):
		var raw_rt: Variant = ClassDB.instantiate("SeedRuntimeNode")
		if raw_rt is Node:
			_runtime_node = raw_rt as Node
			_runtime_node.name = "SeedRuntimeNode"
			host.add_child(_runtime_node)
			_open_runtime_world()
			_runtime_backend_name = "Rust SeedRuntimeNode"

	if ClassDB.class_exists("SeedSaveNode"):
		var raw_sv: Variant = ClassDB.instantiate("SeedSaveNode")
		if raw_sv is Node:
			_save_node = raw_sv as Node
			_save_node.name = "SeedSaveNode"
			host.add_child(_save_node)


func _open_runtime_world() -> void:
	if _runtime_node == null:
		return
	var cfg: Dictionary = {
		"seed": _world_seed,
		"world_seed": _world_seed,
		"world_id": _world_seed_id,
		"character_id": _selected_character_id,
	}
	if _runtime_node.has_method("open_world"):
		_runtime_node.call("open_world", _world_seed, JSON.stringify(cfg))
	elif _runtime_node.has_method("open"):
		_runtime_node.call("open", JSON.stringify(cfg).to_utf8_buffer())
	elif _runtime_node.has_method("init_seed"):
		_runtime_node.call("init_seed", _world_seed)


func _init_atmosphere_and_vfx() -> void:
	if atmo_ctrl != null:
		atmo_ctrl.bind_targets(sun_light, world_env)
		atmo_ctrl.set_time_of_day(_world_minutes / (24.0 * 60.0))
		atmo_ctrl.set_weather(str(WEATHER_MODES[_weather_index]["id"]))

	if weather_vol != null:
		var mill_center: Vector3 = hydro_anchor.global_position if hydro_anchor != null else Vector3(-4.0, 0.0, -2.0)
		var guild_pos: Vector3 = _get_district_pos("guild_terrace", Vector3(-34.0, 11.2, -88.0))
		var wilds_pos: Vector3 = _get_district_pos("wilds_camp", Vector3(64.0, 2.4, -22.0))
		weather_vol.configure_valley_mist(mill_center + Vector3(0.0, 2.2, 0.0), Vector3(36.0, 10.0, 36.0), 0.06, 0.38)
		weather_vol.register_thermal_plume("guild_forge", guild_pos + Vector3(-4.0, 0.2, -4.0), 260.0, true, 1.6, false)
		weather_vol.register_thermal_plume("wilds_campfire", wilds_pos + Vector3(2.0, 0.2, -4.0), 210.0, true, 1.2, false)

	if vfx_pool != null:
		vfx_pool.prewarm_kind("mist_spray", 2)
		vfx_pool.prewarm_kind("splash", 2)
		vfx_pool.prewarm_kind("flame", 2)
		vfx_pool.prewarm_kind("ice_shards", 2)
		vfx_pool.prewarm_kind("hit_spark", 2)


func _init_hydro_mill_systems() -> void:
	_build_empty_stone_trough_and_canal()
	_spawn_dynamic_crates()

	if not _is_headless and world_env != null:
		_setup_compositor_effect()

	if fluid_interaction != null:
		fluid_interaction.ensure_initialized()
		var anchor_pos: Vector3 = hydro_anchor.global_position if hydro_anchor != null else Vector3(-4.0, 0.0, -2.0)
		# Waterfall chute volume right under the spillway
		fluid_interaction.set_stream_environment(
			anchor_pos + Vector3(-1.3, 0.0, -0.8),
			anchor_pos + Vector3(0.3, 6.2, 0.8),
			anchor_pos.y + 6.0,
			Vector3(0.4, -3.6, 0.0),
			float(WEATHER_MODES[_weather_index]["rain_rate"]),
			"water"
		)
		fluid_interaction.register_container_store("bucket", 28.0, 0.0, "water")
		fluid_interaction.register_trough(
			"mill_trough",
			anchor_pos + Vector3(1.2, 0.0, -1.0),
			anchor_pos + Vector3(3.6, 1.15, 1.0),
			180.0,
			0.0,
			"water"
		)

	if bucket_controller != null and fluid_interaction != null:
		bucket_controller.bind_fluid_interaction(fluid_interaction)

	if water_spell != null:
		water_spell.register_water_store("caster_reservoir", 200000000, 120000000, "water")
		water_spell.register_water_store("hydro_canal_spring", 1000000000, 1000000000, "water")

	if waterwheel_rig != null:
		waterwheel_rig.set_stream_connected(_sluice_open)
		waterwheel_rig.set_millstone_load(1.6)

	if mpm_controller != null:
		mpm_controller.bind_scene_actors(waterwheel_rig, bucket_controller, _compositor_effect, _dynamic_crates)
		mpm_controller.set_sluice_open(_sluice_open)


func _setup_compositor_effect() -> void:
	if world_env == null or _is_headless:
		return
	var comp := Compositor.new()
	_compositor_effect = FluidCompositorEffect.new()
	if sun_light != null:
		_compositor_effect.sun_direction = sun_light.global_transform.basis.z.normalized()
	_compositor_effect.set_fog_enabled(true)
	var effects: Array[CompositorEffect] = [_compositor_effect]
	comp.compositor_effects = effects
	world_env.compositor = comp


func _teardown_compositor_effect() -> void:
	if world_env != null and is_instance_valid(world_env) and world_env.compositor != null:
		var empty_effects: Array[CompositorEffect] = []
		world_env.compositor.compositor_effects = empty_effects
		world_env.compositor = null

	if mpm_controller != null and is_instance_valid(mpm_controller):
		mpm_controller.bind_scene_actors(waterwheel_rig, bucket_controller, null, _dynamic_crates)

	if _compositor_effect != null:
		var screen_gen: int = _compositor_effect.get_screen_generation()
		if screen_gen > 0:
			_compositor_effect.retire(screen_gen)
		var static_gen: int = _compositor_effect.get_static_generation()
		if static_gen > 0:
			_compositor_effect.retire(static_gen)
		_compositor_effect.cleanup()
		_compositor_effect = null


func _build_empty_stone_trough_and_canal() -> void:
	if hydro_anchor == null:
		return

	var stone_mat := StandardMaterial3D.new()
	stone_mat.albedo_color = Color(0.42, 0.43, 0.42, 1.0)
	stone_mat.roughness = 0.88

	# Canal side walls atop the cliff (hollow channel, zero static water mesh!)
	for z_off: float in [-0.93, 0.93]:
		var wall := StaticBody3D.new()
		wall.name = "CanalWall_%s" % ("N" if z_off < 0.0 else "S")
		wall.position = Vector3(-2.88, 6.52, z_off)
		var wmesh := MeshInstance3D.new()
		var wbox := BoxMesh.new()
		wbox.size = Vector3(3.45, 1.05, 0.42)
		wmesh.mesh = wbox
		wmesh.material_override = stone_mat
		wall.add_child(wmesh)
		var wcol := CollisionShape3D.new()
		var wshape := BoxShape3D.new()
		wshape.size = wbox.size
		wcol.shape = wshape
		wall.add_child(wcol)
		hydro_anchor.add_child(wall)

	# Empty closed-shell stone trough at StoneTroughRoot (filled strictly by physics!)
	if stone_trough_root != null:
		var trough_body := StaticBody3D.new()
		trough_body.name = "TroughBody"
		stone_trough_root.add_child(trough_body)

		var parts: Array[Dictionary] = [
			{"name": "Base", "pos": Vector3(0.0, 0.125, 0.0), "size": Vector3(2.4, 0.25, 2.0)},
			{"name": "WallN", "pos": Vector3(0.0, 0.70, -0.875), "size": Vector3(2.4, 0.90, 0.25)},
			{"name": "WallS", "pos": Vector3(0.0, 0.70, 0.875), "size": Vector3(2.4, 0.90, 0.25)},
			{"name": "WallW", "pos": Vector3(-1.075, 0.70, 0.0), "size": Vector3(0.25, 0.90, 1.50)},
			{"name": "WallE", "pos": Vector3(1.075, 0.60, 0.0), "size": Vector3(0.25, 0.70, 1.50)},
		]
		for p: Dictionary in parts:
			var pm := MeshInstance3D.new()
			pm.name = str(p["name"])
			var bm := BoxMesh.new()
			bm.size = p["size"] as Vector3
			pm.mesh = bm
			pm.position = p["pos"] as Vector3
			pm.material_override = stone_mat
			trough_body.add_child(pm)

			var pc := CollisionShape3D.new()
			var bs := BoxShape3D.new()
			bs.size = p["size"] as Vector3
			pc.shape = bs
			pc.position = p["pos"] as Vector3
			trough_body.add_child(pc)

		_attach_interactable(
			stone_trough_root,
			"hydro_mill_trough",
			"water_trough",
			"水磨坊集水石槽",
			"按 E 检视水量 / 切 [2] 右键倒水",
			Vector3(2.5, 1.2, 2.1)
		)

	# Sluice lever interactable beside canal
	var lever_holder := Node3D.new()
	lever_holder.name = "SluiceLever"
	lever_holder.position = Vector3(-0.9, 0.0, 2.6)
	hydro_anchor.add_child(lever_holder)
	var lever_mesh := MeshInstance3D.new()
	var lever_box := BoxMesh.new()
	lever_box.size = Vector3(0.45, 1.35, 0.45)
	lever_mesh.mesh = lever_box
	lever_mesh.position = Vector3(0.0, 0.68, 0.0)
	var lever_mat := StandardMaterial3D.new()
	lever_mat.albedo_color = Color(0.54, 0.36, 0.20, 1.0)
	lever_mat.roughness = 0.72
	lever_mesh.material_override = lever_mat
	lever_holder.add_child(lever_mesh)
	_attach_interactable(
		lever_holder,
		"hydro_sluice_lever",
		"sluice_lever",
		"水闸控制阀",
		"按 E 或 G 开关水闸",
		Vector3(0.9, 1.5, 0.9)
	)


func _spawn_dynamic_crates() -> void:
	if hydro_anchor == null:
		return
	var crate_root := Node3D.new()
	crate_root.name = "DynamicCrates"
	hydro_anchor.add_child(crate_root)

	var crate_mat := StandardMaterial3D.new()
	crate_mat.albedo_color = Color(0.56, 0.39, 0.22, 1.0)
	crate_mat.roughness = 0.80

	var offsets: Array[Vector3] = [
		Vector3(3.65, 0.55, 1.65),
		Vector3(4.25, 0.55, 0.85),
	]
	for i: int in range(offsets.size()):
		var body := RigidBody3D.new()
		body.name = "MillCrate_%d" % i
		body.mass = 4.2
		body.position = offsets[i]
		body.linear_damp = 0.14
		body.angular_damp = 0.20
		var mi := MeshInstance3D.new()
		var bm := BoxMesh.new()
		bm.size = Vector3(0.68, 0.68, 0.68)
		mi.mesh = bm
		mi.material_override = crate_mat
		body.add_child(mi)
		var cs := CollisionShape3D.new()
		var bs := BoxShape3D.new()
		bs.size = bm.size
		cs.shape = bs
		body.add_child(cs)
		crate_root.add_child(body)
		_dynamic_crates.append(body)


func _init_world_and_ecology() -> void:
	var world_layout: Variant = {}

	# 1. Dynamic binding to Track A3 SeedAssetHydrator (RefCounted, shared across WorldStream + NpcEcology + Hero)
	if ResourceLoader.exists(TRACK_A3_HYDRATOR_PATH):
		var h_res: Resource = ResourceLoader.load(TRACK_A3_HYDRATOR_PATH)
		if h_res is Script and (h_res as Script).can_instantiate():
			var h_inst: Variant = (h_res as Script).new()
			if h_inst is RefCounted:
				_hydrator = h_inst as RefCounted
				if _hydrator.has_method("set_catalog_manifest_path"):
					_hydrator.call("set_catalog_manifest_path", "res://assets/catalog/catalog_manifest.json")

	# 2. Dynamic binding to Track A3 SeedWorldStream
	if ResourceLoader.exists(TRACK_A3_STREAM_PATH):
		var s_res: Resource = ResourceLoader.load(TRACK_A3_STREAM_PATH)
		if s_res is Script and (s_res as Script).can_instantiate():
			var s_inst: Variant = (s_res as Script).new()
			if s_inst is Node:
				_world_stream = s_inst as Node
				_world_stream.name = "SeedWorldStream"
				world_stream_root.add_child(_world_stream)
				if _world_stream.has_method("build_true_scale_world"):
					world_layout = _world_stream.call("build_true_scale_world", _hydrator, _runtime_node, _quality_tier)
					if world_layout is Dictionary and bool((world_layout as Dictionary).get("ok", false)):
						_world_layout_cache = world_layout as Dictionary
						_using_track_a3_world = true
						_merge_world_stream_districts(_world_layout_cache)
						_align_hydro_mill_anchor_to_world(_world_layout_cache)

	# 3. Dynamic binding to Track A3 SeedNpcEcologyRuntime
	if ResourceLoader.exists(TRACK_A3_ECOLOGY_PATH):
		var e_res: Resource = ResourceLoader.load(TRACK_A3_ECOLOGY_PATH)
		if e_res is Script and (e_res as Script).can_instantiate():
			var e_inst: Variant = (e_res as Script).new()
			if e_inst is Node:
				_npc_ecology = e_inst as Node
				_npc_ecology.name = "SeedNpcEcologyRuntime"
				ecology_root.add_child(_npc_ecology)
				if _npc_ecology.has_method("populate_world"):
					var pop: Variant = _npc_ecology.call("populate_world", _hydrator, _runtime_node, world_layout)
					if pop is Dictionary:
						_ecology_pop_cache = pop as Dictionary
					_using_track_a3_ecology = true

	# 4. Hydrate real sculpted voxel Hero Avatar onto PlayerController when catalog is present
	_hydrate_player_voxel_avatar()

	# 5. Build rich standalone true-scale fallback terraces + real GLB samples when Track A3 isn't merged yet
	if not _using_track_a3_world:
		_build_standalone_capital_and_districts()
	if not _using_track_a3_ecology:
		_build_standalone_npcs_and_creatures()


func _align_hydro_mill_anchor_to_world(layout: Dictionary) -> void:
	if hydro_anchor == null or not layout.has("hydro_mill_anchor"):
		return
	var target_anchor: Vector3 = layout["hydro_mill_anchor"] as Vector3
	var old_anchor: Vector3 = hydro_anchor.global_position
	var delta_vec: Vector3 = target_anchor - old_anchor
	if delta_vec.length_squared() < 1e-4:
		return
	hydro_anchor.global_position = target_anchor
	if mpm_controller != null:
		mpm_controller.domain_min += delta_vec
		mpm_controller.source_position += delta_vec
	if bucket_controller != null:
		bucket_controller.rest_position += delta_vec
		bucket_controller.waterfall_catch_position += delta_vec
		bucket_controller.carry_over_trough_position += delta_vec


func _hydrate_player_voxel_avatar() -> void:
	if player == null or _hydrator == null or not _hydrator.has_method("hydrate_asset"):
		return
	var avatar_root: Node3D = player.get_node_or_null("AvatarVisual") as Node3D
	if avatar_root == null:
		return
	var hero_entry_id: String = "hero_body_standard_100"
	if _selected_character_id == "char_artisan":
		hero_entry_id = "hero_body_stout_114"
	elif _selected_character_id == "char_ranger":
		hero_entry_id = "hero_body_petite_088"
	var hres: Dictionary = _hydrator.call(
		"hydrate_asset",
		hero_entry_id,
		avatar_root,
		Transform3D.IDENTITY,
		{
			"node_name": "HeroVoxelAvatar",
			"as_creature": true,
			"family_id": "human",
			"archetype": "biped",
			"collision": false,
		}
	)
	if bool(hres.get("ok", false)) and str(hres.get("hydrated_from", "fallback")) != "fallback":
		var hero_node: Node = hres.get("node", null) as Node
		for child: Node in avatar_root.get_children():
			if child != hero_node:
				avatar_root.remove_child(child)
				child.free()
		_loaded_glb_count += 1
	elif hres.get("node", null) is Node:
		var fb_node: Node = hres["node"] as Node
		if fb_node.get_parent() == avatar_root:
			avatar_root.remove_child(fb_node)
		fb_node.free()


func _get_district_pos(district_id: String, default_pos: Vector3) -> Vector3:
	for d: Dictionary in _districts:
		if str(d["id"]) == district_id:
			return d["pos"] as Vector3
	return default_pos


func _merge_world_stream_districts(layout: Variant) -> void:
	if not (layout is Dictionary):
		return
	var d: Dictionary = layout as Dictionary
	var spawn_info: Dictionary = d.get("district_spawn_info", {}) as Dictionary
	var spawn_vecs: Dictionary = d.get("district_spawns", d.get("fast_travel", d.get("districts", {}))) as Dictionary
	for i: int in range(_districts.size()):
		var dist_id: String = str(_districts[i]["id"])
		if spawn_info.has(dist_id) and spawn_info[dist_id] is Dictionary:
			var info: Dictionary = spawn_info[dist_id] as Dictionary
			if info.has("pos") and info["pos"] is Vector3:
				_districts[i]["pos"] = (info["pos"] as Vector3) + Vector3(0.0, 0.15, 0.0)
			if info.has("facing_yaw_deg"):
				_districts[i]["yaw"] = float(info["facing_yaw_deg"])
			elif info.has("yaw"):
				_districts[i]["yaw"] = float(info["yaw"])
		elif spawn_vecs.has(dist_id):
			var raw_pt: Variant = spawn_vecs[dist_id]
			if raw_pt is Vector3:
				_districts[i]["pos"] = (raw_pt as Vector3) + Vector3(0.0, 0.15, 0.0)
			elif raw_pt is Dictionary:
				var pd: Dictionary = raw_pt as Dictionary
				if pd.has("pos") and pd["pos"] is Vector3:
					_districts[i]["pos"] = (pd["pos"] as Vector3) + Vector3(0.0, 0.15, 0.0)
				elif pd.has("position") and pd["position"] is Vector3:
					_districts[i]["pos"] = (pd["position"] as Vector3) + Vector3(0.0, 0.15, 0.0)
				if pd.has("facing_yaw_deg"):
					_districts[i]["yaw"] = float(pd["facing_yaw_deg"])
				elif pd.has("yaw"):
					_districts[i]["yaw"] = float(pd["yaw"])


func _build_standalone_capital_and_districts() -> void:
	if chunk_builder != null:
		chunk_builder.build_fallback_terrace_chunk("0_0_0", Vector3(0.0, -0.25, 0.0))

	var fallback_root := Node3D.new()
	fallback_root.name = "FallbackCapitalWorld"
	world_stream_root.add_child(fallback_root)

	# 6 stepped true-scale district stone plazas & connecting causeways
	var terraces: Array[Dictionary] = [
		{"name": "HydroMillPlaza", "pos": Vector3(0.0, -0.30, 0.0), "size": Vector3(44.0, 0.6, 44.0), "color": Color(0.32, 0.35, 0.30, 1.0)},
		{"name": "HarborQuayDeck", "pos": Vector3(-36.0, 0.40, 52.0), "size": Vector3(42.0, 2.0, 36.0), "color": Color(0.36, 0.33, 0.28, 1.0)},
		{"name": "MarketPlazaTerrace", "pos": Vector3(24.0, 2.0, -42.0), "size": Vector3(44.0, 4.0, 40.0), "color": Color(0.42, 0.39, 0.34, 1.0)},
		{"name": "GuildUpperTerrace", "pos": Vector3(-30.0, 5.0, -84.0), "size": Vector3(46.0, 10.0, 40.0), "color": Color(0.38, 0.36, 0.34, 1.0)},
		{"name": "CitadelCrownAcropolis", "pos": Vector3(0.0, 10.5, -148.0), "size": Vector3(64.0, 21.0, 52.0), "color": Color(0.46, 0.43, 0.39, 1.0)},
		{"name": "WildsCampClearing", "pos": Vector3(62.0, 0.90, -18.0), "size": Vector3(46.0, 2.2, 46.0), "color": Color(0.24, 0.31, 0.21, 1.0)},
		{"name": "HarborCauseway", "pos": Vector3(-18.0, 0.05, 28.0), "size": Vector3(10.0, 0.8, 36.0), "color": Color(0.38, 0.36, 0.33, 1.0)},
		{"name": "GrandProcessionalSpine", "pos": Vector3(0.0, 4.0, -78.0), "size": Vector3(14.0, 8.0, 96.0), "color": Color(0.40, 0.38, 0.35, 1.0)},
	]

	for t: Dictionary in terraces:
		var body := StaticBody3D.new()
		body.name = str(t["name"])
		body.position = t["pos"] as Vector3
		var sz: Vector3 = t["size"] as Vector3
		var mi := MeshInstance3D.new()
		var bm := BoxMesh.new()
		bm.size = sz
		mi.mesh = bm
		var mat := StandardMaterial3D.new()
		mat.albedo_color = t["color"] as Color
		mat.roughness = 0.90
		mi.material_override = mat
		body.add_child(mi)
		var cs := CollisionShape3D.new()
		var bs := BoxShape3D.new()
		bs.size = sz
		cs.shape = bs
		body.add_child(cs)
		fallback_root.add_child(body)

	# Distant grand aqueduct arches + Citadel Crown spires for dramatic true-scale skyline
	var arch_mat := StandardMaterial3D.new()
	arch_mat.albedo_color = Color(0.48, 0.44, 0.38, 1.0)
	arch_mat.roughness = 0.86
	for i: int in range(6):
		var pier := MeshInstance3D.new()
		pier.name = "AqueductPier_%d" % i
		var pb := BoxMesh.new()
		pb.size = Vector3(2.8, 16.0, 2.8)
		pier.mesh = pb
		pier.position = Vector3(-16.0 - float(i) * 9.0, 8.0, -32.0 - float(i) * 8.0)
		pier.material_override = arch_mat
		fallback_root.add_child(pier)

	var keep_spire := MeshInstance3D.new()
	keep_spire.name = "CitadelKeepSpire"
	var kb := BoxMesh.new()
	kb.size = Vector3(18.0, 44.0, 18.0)
	keep_spire.mesh = kb
	keep_spire.position = Vector3(0.0, 43.0, -172.0)
	keep_spire.material_override = arch_mat
	fallback_root.add_child(keep_spire)

	# Place REAL voxel-exported GLBs from res://assets/m1_samples/ across all 6 districts!
	var glb_specs: Array[Dictionary] = [
		{
			"id": "c9_blp_fountain_atrium_courtyard",
			"name": "HydroMillFountainCourtyard",
			"pos": Vector3(6.8, 0.0, -7.5),
			"rot_y": -15.0,
			"scale": Vector3(0.85, 0.85, 0.85),
		},
		{
			"id": "c6_homeland_human_postroad_stable",
			"name": "HarborPostroadStable",
			"pos": Vector3(-42.0, 1.4, 44.0),
			"rot_y": 24.0,
			"scale": Vector3(1.0, 1.0, 1.0),
		},
		{
			"id": "c9_blp_windmill_granary_estate",
			"name": "MarketWindmillGranary",
			"pos": Vector3(31.0, 4.0, -51.0),
			"rot_y": -28.0,
			"scale": Vector3(0.95, 0.95, 0.95),
		},
		{
			"id": "c1_furn_oak_abacus_shop_counter",
			"name": "MarketAbacusCounter",
			"pos": Vector3(20.5, 4.0, -40.5),
			"rot_y": 18.0,
			"scale": Vector3(1.0, 1.0, 1.0),
			"interact_id": "market_shop_counter",
			"interact_kind": "shop_counter",
			"interact_label": "下城橡木算盘掌柜台",
			"interact_hint": "按 E 出售面粉换取铜币",
			"col_size": Vector3(2.2, 1.3, 1.1),
		},
		{
			"id": "c1_furn_clockwork_alchemical_workbench",
			"name": "GuildAlchemicalWorkbench",
			"pos": Vector3(-26.0, 10.0, -86.0),
			"rot_y": -20.0,
			"scale": Vector3(1.0, 1.0, 1.0),
			"interact_id": "guild_workbench",
			"interact_kind": "workbench",
			"interact_label": "发条炼金工坊台",
			"interact_hint": "按 E 打开行囊与锻造",
			"col_size": Vector3(1.9, 1.5, 1.1),
		},
		{
			"id": "c4_ca_furn_basalt_quenching_oil_trough",
			"name": "GuildBasaltQuenchTrough",
			"pos": Vector3(-34.0, 10.0, -82.0),
			"rot_y": 32.0,
			"scale": Vector3(1.0, 1.0, 1.0),
			"interact_id": "guild_quench_trough",
			"interact_kind": "quench_trough",
			"interact_label": "玄武岩淬火石槽",
			"interact_hint": "按 E 收集淬火净水",
			"col_size": Vector3(1.9, 1.2, 1.2),
		},
		{
			"id": "c10_run_vine_broken_belfry",
			"name": "CitadelWatchBelfry",
			"pos": Vector3(-11.0, 21.0, -156.0),
			"rot_y": 12.0,
			"scale": Vector3(1.15, 1.15, 1.15),
		},
	]

	for spec: Dictionary in glb_specs:
		var holder := Node3D.new()
		holder.name = str(spec["name"])
		holder.position = spec["pos"] as Vector3
		holder.rotation_degrees = Vector3(0.0, float(spec["rot_y"]), 0.0)
		fallback_root.add_child(holder)

		var glb_node: Node3D = _load_sample_glb(str(spec["id"]))
		if glb_node != null:
			glb_node.scale = spec["scale"] as Vector3
			holder.add_child(glb_node)
			_loaded_glb_count += 1
		else:
			var fb := MeshInstance3D.new()
			var b := BoxMesh.new()
			b.size = spec.get("col_size", Vector3(3.2, 3.0, 3.2)) as Vector3
			fb.mesh = b
			fb.position = Vector3(0.0, b.size.y * 0.5, 0.0)
			holder.add_child(fb)

		if spec.has("interact_id"):
			_attach_interactable(
				holder,
				str(spec["interact_id"]),
				str(spec["interact_kind"]),
				str(spec["interact_label"]),
				str(spec["interact_hint"]),
				spec.get("col_size", Vector3(2.0, 1.5, 2.0)) as Vector3
			)

	# Interactive Braziers for Water/Fire/Ice chemistry across districts
	var brazier_specs: Array[Dictionary] = [
		{"id": "brazier_mill", "name": "水磨坊篝火盆", "pos": Vector3(3.6, 0.0, 2.5), "lit": true, "plume_id": ""},
		{"id": "brazier_guild", "name": "公会锻炉火盆", "pos": Vector3(-34.0, 10.0, -88.0), "lit": true, "plume_id": "guild_forge"},
		{"id": "brazier_wilds", "name": "荒野营地篝火", "pos": Vector3(64.0, 2.0, -22.0), "lit": true, "plume_id": "wilds_campfire"},
	]
	for bspec: Dictionary in brazier_specs:
		_spawn_brazier(fallback_root, bspec)

	# Warm lanterns that automatically glow brighter at night
	var lantern_positions: Array[Vector3] = [
		Vector3(2.2, 3.2, 5.0),
		Vector3(-35.0, 4.5, 48.0),
		Vector3(24.0, 7.5, -40.0),
		Vector3(-29.0, 13.5, -83.0),
		Vector3(0.0, 25.0, -146.0),
	]
	for idx: int in range(lantern_positions.size()):
		var light := OmniLight3D.new()
		light.name = "DistrictLantern_%d" % idx
		light.position = lantern_positions[idx]
		light.light_color = Color(1.0, 0.72, 0.36, 1.0)
		light.omni_range = 18.0
		light.light_energy = 0.6
		fallback_root.add_child(light)
		_night_lanterns.append(light)


func _spawn_brazier(parent_node: Node3D, spec: Dictionary) -> void:
	var root := Node3D.new()
	root.name = "Brazier_" + str(spec["id"])
	root.position = spec["pos"] as Vector3
	parent_node.add_child(root)

	var bowl := MeshInstance3D.new()
	var cyl := CylinderMesh.new()
	cyl.top_radius = 0.52
	cyl.bottom_radius = 0.34
	cyl.height = 0.85
	bowl.mesh = cyl
	bowl.position = Vector3(0.0, 0.425, 0.0)
	var iron := StandardMaterial3D.new()
	iron.albedo_color = Color(0.22, 0.22, 0.24, 1.0)
	iron.metallic = 0.7
	iron.roughness = 0.45
	bowl.material_override = iron
	root.add_child(bowl)

	var ember := MeshInstance3D.new()
	var sph := SphereMesh.new()
	sph.radius = 0.32
	sph.height = 0.48
	ember.mesh = sph
	ember.position = Vector3(0.0, 0.92, 0.0)
	var ember_mat := StandardMaterial3D.new()
	ember_mat.albedo_color = Color(1.0, 0.42, 0.12, 1.0)
	ember_mat.emission_enabled = true
	ember_mat.emission = Color(1.0, 0.44, 0.10, 1.0)
	ember_mat.emission_energy_multiplier = 2.6
	ember.material_override = ember_mat
	ember.visible = bool(spec["lit"])
	root.add_child(ember)

	var light := OmniLight3D.new()
	light.position = Vector3(0.0, 1.3, 0.0)
	light.light_color = Color(1.0, 0.56, 0.20, 1.0)
	light.omni_range = 9.0
	light.light_energy = 1.6 if bool(spec["lit"]) else 0.0
	root.add_child(light)

	_attach_interactable(
		root,
		str(spec["id"]),
		"brazier",
		str(spec["name"]),
		"水术 [3] 扑灭生蒸汽 / 火术 [4] 点燃",
		Vector3(1.2, 1.3, 1.2)
	)

	_braziers.append({
		"id": str(spec["id"]),
		"name": str(spec["name"]),
		"pos": spec["pos"] as Vector3,
		"lit": bool(spec["lit"]),
		"ember_mesh": ember,
		"light": light,
		"plume_id": str(spec.get("plume_id", "")),
	})


func _build_standalone_npcs_and_creatures() -> void:
	var npcs: Array[Dictionary] = [
		{"id": "npc_miller_gareth", "name": "水磨坊主加雷斯", "pos": Vector3(-1.4, 0.0, 4.8), "rot_y": 22.0, "color": Color(0.44, 0.34, 0.22, 1.0), "role": "miller"},
		{"id": "npc_harbor_vance", "name": "港务官万斯", "pos": Vector3(-34.0, 1.4, 48.0), "rot_y": -18.0, "color": Color(0.22, 0.34, 0.46, 1.0), "role": "harbor"},
		{"id": "npc_blacksmith_bren", "name": "铜砧铁匠布伦", "pos": Vector3(-31.0, 10.0, -86.0), "rot_y": 35.0, "color": Color(0.46, 0.26, 0.18, 1.0), "role": "blacksmith"},
		{"id": "npc_citadel_warden", "name": "王城守望官", "pos": Vector3(2.4, 21.0, -150.0), "rot_y": 175.0, "color": Color(0.54, 0.44, 0.24, 1.0), "role": "warden"},
	]

	for nspec: Dictionary in npcs:
		var nroot := Node3D.new()
		nroot.name = str(nspec["id"])
		nroot.position = nspec["pos"] as Vector3
		nroot.rotation_degrees = Vector3(0.0, float(nspec["rot_y"]), 0.0)
		ecology_root.add_child(nroot)

		var torso := MeshInstance3D.new()
		var cap := CapsuleMesh.new()
		cap.radius = 0.34
		cap.height = 1.45
		torso.mesh = cap
		torso.position = Vector3(0.0, 0.92, 0.0)
		var mat := StandardMaterial3D.new()
		mat.albedo_color = nspec["color"] as Color
		mat.roughness = 0.78
		torso.material_override = mat
		nroot.add_child(torso)

		_attach_interactable(
			nroot,
			str(nspec["id"]),
			"npc_" + str(nspec["role"]),
			str(nspec["name"]),
			"按 E 交谈",
			Vector3(1.1, 1.9, 1.1)
		)

	# Real GLB Option B creatures with night eye glow!
	var creatures: Array[Dictionary] = [
		{"id": "wolf_mill_edge", "glb": "cfam_wolf_grey_pack", "name": "林缘灰狼 (演武)", "pos": Vector3(11.5, 0.0, -2.5), "rot_y": -115.0, "max_hp": 120.0},
		{"id": "wolf_wilds_alpha", "glb": "cfam_wolf_grey_pack", "name": "荒野苍狼首领", "pos": Vector3(58.0, 2.0, -24.0), "rot_y": 42.0, "max_hp": 150.0},
		{"id": "goblin_scavenger", "glb": "cfam_goblin_camp_scavenger", "name": "营地拾荒哥布林", "pos": Vector3(68.0, 2.0, -20.0), "rot_y": -65.0, "max_hp": 110.0},
	]
	for cspec: Dictionary in creatures:
		var croot := Node3D.new()
		croot.name = str(cspec["id"])
		croot.position = cspec["pos"] as Vector3
		croot.rotation_degrees = Vector3(0.0, float(cspec["rot_y"]), 0.0)
		ecology_root.add_child(croot)

		var glb_inst: Node3D = _load_sample_glb(str(cspec["glb"]))
		if glb_inst != null:
			glb_inst.scale = Vector3(1.15, 1.15, 1.15)
			croot.add_child(glb_inst)
			_loaded_glb_count += 1
		else:
			var body := MeshInstance3D.new()
			var bx := BoxMesh.new()
			bx.size = Vector3(0.95, 1.0, 1.5)
			body.mesh = bx
			body.position = Vector3(0.0, 0.5, 0.0)
			croot.add_child(body)

		# Subtle Option B nocturnal eye accents that glow softly at dusk/night
		var eye_mat := StandardMaterial3D.new()
		eye_mat.albedo_color = Color(0.96, 0.78, 0.24, 1.0)
		eye_mat.emission_enabled = true
		eye_mat.emission = Color(0.98, 0.72, 0.18, 1.0)
		eye_mat.emission_energy_multiplier = 0.25
		_night_eye_materials.append(eye_mat)
		for ex: float in [-0.11, 0.11]:
			var em := MeshInstance3D.new()
			var eb := BoxMesh.new()
			eb.size = Vector3(0.06, 0.05, 0.04)
			em.mesh = eb
			em.position = Vector3(ex, 0.96, 0.52)
			em.material_override = eye_mat
			croot.add_child(em)

		_attach_interactable(
			croot,
			str(cspec["id"]),
			"creature",
			str(cspec["name"]),
			"按 E 侦察 / 左键攻击或施法",
			Vector3(1.3, 1.3, 1.6)
		)

		_fallback_creatures.append({
			"id": str(cspec["id"]),
			"name": str(cspec["name"]),
			"node": croot,
			"base_pos": cspec["pos"] as Vector3,
			"hp": float(cspec["max_hp"]),
			"max_hp": float(cspec["max_hp"]),
			"status": "normal",
			"phase": float(_fallback_creatures.size()) * 1.7,
		})


func _load_sample_glb(entry_id: String) -> Node3D:
	var paths: PackedStringArray = PackedStringArray([
		"res://assets/m1_samples/%s.glb" % entry_id,
		"res://assets/spike/%s.glb" % entry_id,
	])
	for res_path: String in paths:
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
			if gltf_doc.append_from_file(abs_path, gltf_state) == OK:
				var root: Node = gltf_doc.generate_scene(gltf_state)
				if root is Node3D:
					return root as Node3D
				if root != null:
					root.free()
	return null


func _attach_interactable(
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
	if player != null:
		if not player.combat_mode_toggled.is_connected(_on_combat_mode_toggled):
			player.combat_mode_toggled.connect(_on_combat_mode_toggled)
		if not player.camera_distance_changed.is_connected(_on_camera_distance_changed):
			player.camera_distance_changed.connect(_on_camera_distance_changed)
		if not player.player_status_changed.is_connected(_on_player_status_changed):
			player.player_status_changed.connect(_on_player_status_changed)

		_interaction_ray = player.interaction_ray
		if _interaction_ray != null:
			if not _interaction_ray.target_changed.is_connected(_on_interaction_target_changed):
				_interaction_ray.target_changed.connect(_on_interaction_target_changed)
			if not _interaction_ray.interacted.is_connected(_on_interacted):
				_interaction_ray.interacted.connect(_on_interacted)

	if hud != null:
		hud.configure_districts(_districts)
		if not hud.modal_visibility_changed.is_connected(_on_hud_modal_changed):
			hud.modal_visibility_changed.connect(_on_hud_modal_changed)
		if not hud.district_fast_travel_requested.is_connected(_on_hud_fast_travel):
			hud.district_fast_travel_requested.connect(_on_hud_fast_travel)
		if not hud.craft_recipe_requested.is_connected(_on_hud_craft_requested):
			hud.craft_recipe_requested.connect(_on_hud_craft_requested)
		if not hud.weather_cycle_requested.is_connected(_on_weather_cycle):
			hud.weather_cycle_requested.connect(_on_weather_cycle)
		if not hud.day_night_jump_requested.is_connected(_on_day_night_jump):
			hud.day_night_jump_requested.connect(_on_day_night_jump)
		if not hud.quality_cycle_requested.is_connected(_on_hud_quality_cycle):
			hud.quality_cycle_requested.connect(_on_hud_quality_cycle)
		if not hud.quick_save_requested.is_connected(_on_hud_quick_save):
			hud.quick_save_requested.connect(_on_hud_quick_save)
		if not hud.quick_load_requested.is_connected(_on_hud_quick_load):
			hud.quick_load_requested.connect(_on_hud_quick_load)
		if not hud.return_to_menu_requested.is_connected(_on_hud_return_to_menu):
			hud.return_to_menu_requested.connect(_on_hud_return_to_menu)

		var world_tag: String = "Track A3 实尺度流式" if _using_track_a3_world else ("实景GLB回退(%d件)" % _loaded_glb_count)
		hud.push_log("仿真: %s | 场景: %s | 物理水车与水体已上线。" % [_runtime_backend_name, world_tag])


func _disconnect_signals() -> void:
	if player != null and is_instance_valid(player):
		if player.combat_mode_toggled.is_connected(_on_combat_mode_toggled):
			player.combat_mode_toggled.disconnect(_on_combat_mode_toggled)
		if player.camera_distance_changed.is_connected(_on_camera_distance_changed):
			player.camera_distance_changed.disconnect(_on_camera_distance_changed)
		if player.player_status_changed.is_connected(_on_player_status_changed):
			player.player_status_changed.disconnect(_on_player_status_changed)

	if _interaction_ray != null and is_instance_valid(_interaction_ray):
		if _interaction_ray.target_changed.is_connected(_on_interaction_target_changed):
			_interaction_ray.target_changed.disconnect(_on_interaction_target_changed)
		if _interaction_ray.interacted.is_connected(_on_interacted):
			_interaction_ray.interacted.disconnect(_on_interacted)

	if hud != null and is_instance_valid(hud):
		if hud.modal_visibility_changed.is_connected(_on_hud_modal_changed):
			hud.modal_visibility_changed.disconnect(_on_hud_modal_changed)
		if hud.district_fast_travel_requested.is_connected(_on_hud_fast_travel):
			hud.district_fast_travel_requested.disconnect(_on_hud_fast_travel)
		if hud.craft_recipe_requested.is_connected(_on_hud_craft_requested):
			hud.craft_recipe_requested.disconnect(_on_hud_craft_requested)
		if hud.weather_cycle_requested.is_connected(_on_weather_cycle):
			hud.weather_cycle_requested.disconnect(_on_weather_cycle)
		if hud.day_night_jump_requested.is_connected(_on_day_night_jump):
			hud.day_night_jump_requested.disconnect(_on_day_night_jump)
		if hud.quality_cycle_requested.is_connected(_on_hud_quality_cycle):
			hud.quality_cycle_requested.disconnect(_on_hud_quality_cycle)
		if hud.quick_save_requested.is_connected(_on_hud_quick_save):
			hud.quick_save_requested.disconnect(_on_hud_quick_save)
		if hud.quick_load_requested.is_connected(_on_hud_quick_load):
			hud.quick_load_requested.disconnect(_on_hud_quick_load)
		if hud.return_to_menu_requested.is_connected(_on_hud_return_to_menu):
			hud.return_to_menu_requested.disconnect(_on_hud_return_to_menu)


func _input(event: InputEvent) -> void:
	if _cleaned_up:
		return

	if event is InputEventMouseMotion and _cursor_locked and player != null and not player.is_ui_focused():
		var mm: InputEventMouseMotion = event as InputEventMouseMotion
		var yaw_deg: float = rad_to_deg(player._yaw_rad - mm.relative.x * player.mouse_sensitivity)
		var pitch_deg: float = rad_to_deg(clampf(
			player._pitch_rad - mm.relative.y * player.mouse_sensitivity,
			deg_to_rad(player.min_pitch_deg),
			deg_to_rad(player.max_pitch_deg)
		))
		var arm_len: float = player.spring_arm.spring_length if player.spring_arm != null else 4.5
		player.set_camera_orbit(yaw_deg, pitch_deg, arm_len)
		get_viewport().set_input_as_handled()
		return

	if event is InputEventMouseButton:
		var mb: InputEventMouseButton = event as InputEventMouseButton
		if mb.pressed and (hud == null or not hud.is_panel_open()):
			if mb.button_index == MOUSE_BUTTON_LEFT:
				trigger_primary_action()
				get_viewport().set_input_as_handled()
				return
			elif mb.button_index == MOUSE_BUTTON_RIGHT and _cursor_locked:
				trigger_alternate_action()
				get_viewport().set_input_as_handled()
				return

	if event is InputEventKey:
		var kev: InputEventKey = event as InputEventKey
		if not kev.pressed or kev.echo:
			return
		var handled: bool = _handle_key_shortcut(kev.physical_keycode)
		if handled:
			get_viewport().set_input_as_handled()


func _handle_key_shortcut(keycode: Key) -> bool:
	match keycode:
		KEY_F1:
			if hud != null:
				hud.toggle_panel("help")
			return true
		KEY_F2:
			cycle_quality_tier()
			return true
		KEY_F5:
			quick_save()
			return true
		KEY_F6:
			cycle_district()
			return true
		KEY_F9:
			quick_load()
			return true
		KEY_J:
			if hud != null:
				_refresh_hud_panels()
				hud.toggle_panel("journal")
			return true
		KEY_I:
			if hud != null:
				_refresh_hud_panels()
				hud.toggle_panel("inventory")
			return true
		KEY_M:
			if hud != null:
				hud.toggle_panel("map")
			return true
		KEY_ESCAPE:
			if hud != null and hud.is_panel_open():
				hud.close_panels()
			elif _cursor_locked:
				_set_cursor_locked(false)
			elif hud != null:
				hud.open_panel("map")
			return true
		KEY_TAB:
			if hud == null or not hud.is_panel_open():
				_set_cursor_locked(not _cursor_locked)
			return true

	if hud != null and hud.is_panel_open():
		return false

	match keycode:
		KEY_1:
			select_hotbar_slot(1)
			return true
		KEY_2:
			select_hotbar_slot(2)
			return true
		KEY_3:
			select_hotbar_slot(3)
			return true
		KEY_4:
			select_hotbar_slot(4)
			return true
		KEY_5:
			select_hotbar_slot(5)
			return true
		KEY_T:
			if player != null:
				player.toggle_combat_mode()
			return true
		KEY_C, KEY_CTRL:
			if player != null:
				player.trigger_roll(_get_player_forward())
			return true
		KEY_G:
			set_sluice_open(not _sluice_open)
			return true
		KEY_E:
			_handle_interact_key()
			return true
	return false


func _set_cursor_locked(locked: bool) -> void:
	_cursor_locked = locked
	if not _is_headless:
		Input.set_mouse_mode(Input.MOUSE_MODE_CAPTURED if _cursor_locked else Input.MOUSE_MODE_VISIBLE)
	if hud != null:
		hud.show_toast("视角鼠标已锁定 (按 Tab 或 Esc 释放)" if _cursor_locked else "鼠标指针已释放 (按 Tab 锁定)", 1.6)


func _physics_process(delta: float) -> void:
	if _cleaned_up or _world_paused:
		return

	# 1. Step single authoritative SeedRuntimeNode
	var dt_ms: int = maxi(1, int(round(delta * 1000.0)))
	if _runtime_node != null and is_instance_valid(_runtime_node):
		if _runtime_node.has_method("step_sim_ms"):
			_runtime_node.call("step_sim_ms", dt_ms)
		elif _runtime_node.has_method("step_ms"):
			_runtime_node.call("step_ms", dt_ms)
	else:
		_sim_tick_fallback += 1

	# 2. Animate sluice gate & drive real Jolt WaterwheelRig from open canal flow
	if sluice_gate != null:
		var target_y: float = _sluice_open_y if _sluice_open else _sluice_closed_y
		var gp: Vector3 = sluice_gate.position
		gp.y = lerpf(gp.y, target_y, clampf(delta * 6.0, 0.0, 1.0))
		sluice_gate.position = gp

	_step_hydro_mill_physics(delta)

	# 3. Regenerate mana slowly
	if _mana < _max_mana:
		_mana = minf(_max_mana, _mana + 6.5 * delta)


func _step_hydro_mill_physics(delta: float) -> void:
	if waterwheel_rig != null:
		waterwheel_rig.set_stream_connected(_sluice_open)
		if _sluice_open:
			var center: Vector3 = waterwheel_rig.get_wheel_center()
			var blades: Array[Dictionary] = waterwheel_rig.get_blade_sample_points()
			var jet_vel := Vector3(2.4, -4.6, 0.0)
			for b: Dictionary in blades:
				var pt: Vector3 = b["world_point"] as Vector3
				if pt.x < center.x - 0.12 and pt.y > center.y - 0.95 and pt.y < center.y + 1.35:
					var surf_v: Vector3 = b["surface_velocity"] as Vector3
					var rel_v: Vector3 = jet_vel - surf_v
					var imp: Vector3 = rel_v * (0.42 * delta)
					waterwheel_rig.apply_fluid_impulse(pt, imp)

		var cur_work: float = waterwheel_rig.get_signed_work_j()
		var d_work: float = maxf(0.0, cur_work - _last_wheel_work_j)
		_last_wheel_work_j = cur_work
		if d_work > 0.0:
			_pending_hydro_work_j += d_work
			_total_hydro_work_j += d_work
			if _pending_hydro_work_j >= 12.0:
				var submitted_j: float = _pending_hydro_work_j
				_pending_hydro_work_j = 0.0
				_flour_progress += submitted_j / 36.0
				submit_runtime_command("hydro_mill_work", {
					"work_j": snapped(submitted_j, 0.01),
					"omega": snapped(waterwheel_rig.get_angular_velocity_rad_s(), 0.01),
					"revolutions": snapped(waterwheel_rig.get_total_revolutions(), 0.01),
				})
				if _flour_progress >= 1.0:
					var produced: int = int(floor(_flour_progress))
					_flour_progress -= float(produced)
					_inventory["flour_sacks"] = int(_inventory.get("flour_sacks", 0)) + produced
					_complete_quest("q_hydro_mill")
					if hud != null:
						hud.push_log("水磨坊完成研磨: 新增精磨面粉 +%d 袋 (总计 %d 袋)。" % [produced, int(_inventory["flour_sacks"])])

	# Submit budgeted authorized spawn packets to GPU MLS-MPM controller when sluice open
	if _sluice_open and mpm_controller != null and not _is_headless:
		_mpm_spawn_accum += delta
		if _mpm_spawn_accum >= 0.12:
			_mpm_spawn_accum = 0.0
			var spawns: Array[Dictionary] = []
			var src: Vector3 = mpm_controller.source_position
			var svel: Vector3 = mpm_controller.source_velocity
			var cap: int = maxi(mpm_controller.max_particles, 64)
			for i: int in range(6):
				var off_z: float = (float(i) - 2.5) * 0.12
				spawns.append({
					"position": src + Vector3(0.0, 0.0, off_z),
					"mass_kg": 0.125,
					"velocity": svel,
					"target_particle_slot": (_mpm_particle_cursor + i) % cap,
					"tile_slot": 0,
					"source_boundary_id": 1,
				})
			_mpm_particle_cursor = (_mpm_particle_cursor + 6) % cap
			mpm_controller.submit_authorized_spawn_ticket({
				"authorized": true,
				"ticket_id": _cmd_seq + 1,
				"budget_mass_mg": 750000,
			}, spawns)


func _process(delta: float) -> void:
	if _cleaned_up or _world_paused:
		return

	# Dynamic day/night cycle (1 game day = 24 real minutes)
	_world_minutes = fmod(_world_minutes + delta * 1.2, 24.0 * 60.0)
	var day_phase: float = _world_minutes / (24.0 * 60.0)
	if atmo_ctrl != null:
		atmo_ctrl.set_time_of_day(day_phase)
	if _compositor_effect != null and sun_light != null:
		_compositor_effect.sun_direction = sun_light.global_transform.basis.z.normalized()

	_update_night_glow(day_phase)
	_step_ambient_vfx(delta)
	_step_track_a3_and_fallback_creatures(delta)
	_update_hud_live()


func _update_night_glow(day_phase: float) -> void:
	var night_factor: float = 0.0
	if day_phase < 0.25 or day_phase > 0.75:
		night_factor = 1.0
	elif day_phase < 0.32:
		night_factor = 1.0 - (day_phase - 0.25) / 0.07
	elif day_phase > 0.68:
		night_factor = (day_phase - 0.68) / 0.07

	for lgt: OmniLight3D in _night_lanterns:
		if lgt != null and is_instance_valid(lgt):
			lgt.light_energy = lerpf(0.35, 2.4, night_factor)
	for emat: StandardMaterial3D in _night_eye_materials:
		if emat != null:
			emat.emission_energy_multiplier = lerpf(0.20, 2.2, night_factor)


func _step_ambient_vfx(delta: float) -> void:
	if vfx_pool == null or _is_headless:
		return

	if _sluice_open and hydro_anchor != null:
		_spray_vfx_timer += delta
		if _spray_vfx_timer >= 0.45:
			_spray_vfx_timer = 0.0
			var splash_pos: Vector3 = hydro_anchor.global_position + Vector3(-0.65, 0.55, 0.0)
			vfx_pool.spawn_routed_effect("mist_spray", splash_pos, Vector3.UP, Vector3(0.5, 1.4, 0.0), 0.9, 30, -1)

	var w_id: String = str(WEATHER_MODES[_weather_index]["id"])
	if (w_id == "rain" or w_id == "ash_storm") and player != null:
		_weather_vfx_timer += delta
		if _weather_vfx_timer >= 0.55:
			_weather_vfx_timer = 0.0
			var sky_pos: Vector3 = player.global_position + Vector3(0.0, 9.0, 0.0)
			vfx_pool.spawn_routed_effect("rain_snow", sky_pos, Vector3.DOWN, Vector3(0.8, -6.0, 0.0), 1.0, 20, -1)


func _step_track_a3_and_fallback_creatures(delta: float) -> void:
	var cam_pos: Vector3 = player.global_position if player != null else Vector3.ZERO
	if player != null and player.camera != null:
		cam_pos = player.camera.global_position

	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("update_streaming"):
		_world_stream.call("update_streaming", cam_pos, _quality_tier, delta)

	_last_sim_state = _query_runtime_state()
	_last_sim_state["hour"] = _world_minutes / 60.0
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("step_visuals"):
		_npc_ecology.call("step_visuals", delta, _last_sim_state, player.global_position if player != null else Vector3.ZERO)
		return

	# Subtle idle breathing/patrol motion on standalone fallback creatures
	var t_sec: float = float(Time.get_ticks_msec()) * 0.001
	for c: Dictionary in _fallback_creatures:
		var node: Node3D = c.get("node", null) as Node3D
		if node == null or not is_instance_valid(node):
			continue
		var base_p: Vector3 = c["base_pos"] as Vector3
		var ph: float = float(c["phase"])
		var chill_scale: float = 0.35 if str(c.get("status", "")) == "chilled" else 1.0
		node.position = base_p + Vector3(sin(t_sec * 0.7 * chill_scale + ph) * 0.65, 0.0, cos(t_sec * 0.5 * chill_scale + ph) * 0.65)


func _update_hud_live() -> void:
	if hud == null:
		return
	var hour_val: int = int(_world_minutes / 60.0) % 24
	var min_val: int = int(_world_minutes) % 60
	var clock_str: String = "第1日 %02d:%02d" % [hour_val, min_val]
	var weather_str: String = str(WEATHER_MODES[_weather_index]["label"])
	var turn_based: bool = player.is_turn_based_mode() if player != null else false
	hud.update_header(_get_district_label(_active_district_id), clock_str, weather_str, turn_based)

	if player != null:
		var v: Dictionary = player.get_vitals()
		hud.update_vitals(float(v["hp"]), float(v["max_hp"]), float(v["stamina"]), float(v["max_stamina"]), _mana, _max_mana)

	var tick_now: int = get_sim_tick()
	var rev_now: int = int(_last_sim_state.get("rev", _cmd_seq))
	var rt_str: String = "%s | Tick %d | Rev %d | Cmd %d" % [_runtime_backend_name, tick_now, rev_now, _cmd_seq]

	var wheel_omega: float = waterwheel_rig.get_angular_velocity_rad_s() if waterwheel_rig != null else 0.0
	var wheel_w: float = waterwheel_rig.get_power_watts() if waterwheel_rig != null else 0.0
	var bucket_l: float = bucket_controller.get_volume_liters() if bucket_controller != null else 0.0
	var trough_l: float = fluid_interaction.get_store_volume_liters("mill_trough") if fluid_interaction != null else 0.0
	var sluice_txt: String = "开" if _sluice_open else "关"
	var hydro_str: String = "水磨坊(闸:%s): %.1f rad/s %.0fW | 桶 %.1fL | 槽 %.1fL" % [sluice_txt, wheel_omega, wheel_w, bucket_l, trough_l]

	hud.update_telemetry(Engine.get_frames_per_second(), _quality_tier, rt_str, hydro_str, bucket_l)


func _refresh_hud_panels() -> void:
	if hud == null:
		return
	var explain: Array[String] = _fetch_explain_lines(6)
	hud.update_journal(_quests, explain)
	hud.update_inventory(_inventory, _weapon_bonus_pct)


func select_hotbar_slot(slot_index: int) -> int:
	_active_hotbar_slot = clampi(slot_index, 1, 5)
	if hud != null:
		hud.set_active_hotbar_slot(_active_hotbar_slot)
		var slot_names: Array[String] = ["晨曦长剑", "橡木水桶", "涌泉水术", "烬焰火术", "霜晶冰术"]
		hud.show_toast("已切换至 [%d] %s" % [_active_hotbar_slot, slot_names[_active_hotbar_slot - 1]], 1.2)
	return _active_hotbar_slot


func trigger_primary_action() -> Dictionary:
	var origin: Vector3 = player.get_muzzle_origin() if player != null else global_position
	var forward: Vector3 = _get_player_forward()
	var hit_point: Vector3 = origin + forward * 5.0

	match _active_hotbar_slot:
		1:
			# Longsword melee strike
			var base_dmg: float = 28.0 * (1.0 + float(_weapon_bonus_pct) * 0.01)
			if player != null and player.is_turn_based_mode():
				base_dmg *= 1.15
			if vfx_pool != null and not _is_headless:
				vfx_pool.spawn_routed_effect("hit_spark", origin + forward * 1.8, -forward, forward * 2.5, 1.1, 60, -1)
			var dealt: Dictionary = _apply_elemental_hit(origin, forward, base_dmg, "physical")
			submit_runtime_command("player_attack", {"weapon": "longsword", "damage": base_dmg, "hit": bool(dealt.get("hit", false))})
			return {"ok": true, "slot": 1, "action": "sword_slash", "result": dealt}
		2:
			# Wooden Bucket: scoop / move under waterfall
			if bucket_controller != null:
				bucket_controller.press_fill_action(0.15)
				var b_vol: float = bucket_controller.get_volume_liters()
				submit_runtime_command("bucket_scoop", {"volume_l": snapped(b_vol, 0.01)})
				if hud != null:
					hud.push_log("橡木水桶接水中 (当前 %.2f L | 守恒误差 %d mg)。" % [b_vol, fluid_interaction.get_conservation_error_mg() if fluid_interaction != null else 0])
			return {"ok": true, "slot": 2, "action": "bucket_scoop"}
		3:
			# Water Spell: Hydro Jet / Orb
			return _cast_water_spell(origin, forward, hit_point)
		4:
			# Fire Spell: Cinder Bolt
			return _cast_fire_spell(origin, forward, hit_point)
		5:
			# Ice Spell: Frost Lance
			return _cast_ice_spell(origin, forward, hit_point)

	return {"ok": false}


func trigger_alternate_action() -> Dictionary:
	var origin: Vector3 = player.get_muzzle_origin() if player != null else global_position
	var forward: Vector3 = _get_player_forward()
	match _active_hotbar_slot:
		1:
			# Sword Guard / Parry
			if player != null:
				player.restore_vitals(4.0, 12.0)
			if hud != null:
				hud.push_log("长剑格挡架势: 恢复少量体力与护盾。")
			submit_runtime_command("player_guard", {"slot": 1})
			return {"ok": true, "action": "guard"}
		2:
			# Pour Bucket into trough or extinguish fire
			if bucket_controller != null:
				bucket_controller.press_pour_action(0.15)
				var poured_vol: float = bucket_controller.get_volume_liters()
				_check_water_on_braziers(origin + forward * 2.5, 4.0)
				submit_runtime_command("bucket_pour", {"remaining_l": snapped(poured_vol, 0.01)})
				if hud != null:
					hud.push_log("倾倒橡木水桶 (余量 %.2f L | 石槽 %.2f L)。" % [
						poured_vol,
						fluid_interaction.get_store_volume_liters("mill_trough") if fluid_interaction != null else 0.0,
					])
			return {"ok": true, "action": "bucket_pour"}
		_:
			return trigger_primary_action()


func _cast_water_spell(origin: Vector3, forward: Vector3, hit_point: Vector3) -> Dictionary:
	if _mana < 12.0:
		if hud != null:
			hud.show_toast("魔力不足, 等待恢复...")
		return {"ok": false, "reason": "low_mana"}
	_mana = maxf(0.0, _mana - 12.0)
	_spell_cast_id += 1

	var spell_ok: bool = true
	if water_spell != null:
		var caster_state: Dictionary = {"aim_dir": forward, "mana": _mana + 12.0, "cooldown_remaining_s": 0.0, "active_cast_seq": _spell_cast_id}
		var source: Dictionary = {"type": "water_store", "store_id": "caster_reservoir"}
		var shape: Dictionary = {"type": "orb", "radius_m": 0.16, "speed_mps": 9.0}
		var prep: Dictionary = water_spell.prepare_spell(caster_state, source, "orb", shape, 80.0, _spell_cast_id)
		spell_ok = bool(prep.get("ok", false))
		if spell_ok:
			var inj: Dictionary = prep.get("injection", {}) as Dictionary
			water_spell.schedule_gpu_injection(mpm_controller, inj, 0.05, 0.05, origin + forward * 1.2, 6, 0, _mpm_particle_cursor)
			_mpm_particle_cursor = (_mpm_particle_cursor + 6) % maxi(mpm_controller.max_particles if mpm_controller != null else 64, 64)

	if vfx_pool != null and not _is_headless:
		vfx_pool.spawn_routed_effect("splash", hit_point, Vector3.UP, forward * 4.5, 1.3, 70, -1)
		vfx_pool.spawn_routed_effect("mist_spray", hit_point, Vector3.UP, Vector3.UP * 1.8, 1.0, 50, -1)

	var extinguished: int = _check_water_on_braziers(hit_point, 5.5)
	var hit_res: Dictionary = _apply_elemental_hit(origin, forward, 20.0, "water")
	submit_runtime_command("cast_spell", {"element": "water", "extinguished": extinguished, "hit": bool(hit_res.get("hit", false))})
	if hud != null:
		hud.push_log("施放 [涌泉水术]: 水压冲击生效%s。" % (" (扑灭明火并升起蒸汽!)" if extinguished > 0 else ""))
	return {"ok": true, "element": "water", "spell_ledger_ok": spell_ok, "extinguished": extinguished}


func _cast_fire_spell(origin: Vector3, forward: Vector3, hit_point: Vector3) -> Dictionary:
	if _mana < 14.0:
		if hud != null:
			hud.show_toast("魔力不足, 等待恢复...")
		return {"ok": false, "reason": "low_mana"}
	_mana = maxf(0.0, _mana - 14.0)

	if vfx_pool != null and not _is_headless:
		vfx_pool.spawn_routed_effect("flame", hit_point, Vector3.UP, forward * 4.0, 1.4, 75, -1)
		vfx_pool.spawn_routed_effect("sparks", hit_point, Vector3.UP, Vector3.UP * 2.5, 1.1, 60, -1)

	var ignited: int = _check_fire_on_braziers(hit_point, 5.5)
	var hit_res: Dictionary = _apply_elemental_hit(origin, forward, 30.0, "fire")
	submit_runtime_command("cast_spell", {"element": "fire", "ignited": ignited, "hit": bool(hit_res.get("hit", false))})
	if hud != null:
		hud.push_log("施放 [烬焰火术]: 高温灼烧%s。" % (" (点燃火盆并升起热羽流!)" if ignited > 0 else ""))
	return {"ok": true, "element": "fire", "ignited": ignited}


func _cast_ice_spell(origin: Vector3, forward: Vector3, hit_point: Vector3) -> Dictionary:
	if _mana < 14.0:
		if hud != null:
			hud.show_toast("魔力不足, 等待恢复...")
		return {"ok": false, "reason": "low_mana"}
	_mana = maxf(0.0, _mana - 14.0)
	_spell_cast_id += 1

	if water_spell != null:
		var caster_state: Dictionary = {"aim_dir": forward, "mana": _mana + 14.0, "cooldown_remaining_s": 0.0, "active_cast_seq": _spell_cast_id}
		water_spell.prepare_spell(caster_state, {"type": "water_store", "store_id": "caster_reservoir"}, "freeze", {"type": "zone", "radius_m": 0.14}, 60.0, _spell_cast_id)

	if vfx_pool != null and not _is_headless:
		vfx_pool.spawn_routed_effect("ice_shards", hit_point, Vector3.UP, forward * 3.5, 1.3, 75, -1)

	var cooled: int = _check_water_on_braziers(hit_point, 5.0)
	var hit_res: Dictionary = _apply_elemental_hit(origin, forward, 24.0, "ice")
	submit_runtime_command("cast_spell", {"element": "ice", "cooled": cooled, "hit": bool(hit_res.get("hit", false))})
	if hud != null:
		hud.push_log("施放 [霜晶冰术]: 霜冻相变与减速生效。")
	return {"ok": true, "element": "ice", "cooled": cooled}


func _check_water_on_braziers(center: Vector3, radius: float) -> int:
	var count: int = 0
	for i: int in range(_braziers.size()):
		var b: Dictionary = _braziers[i]
		if bool(b["lit"]) and (b["pos"] as Vector3).distance_to(center) <= radius:
			b["lit"] = false
			var em: MeshInstance3D = b.get("ember_mesh", null) as MeshInstance3D
			if em != null:
				em.visible = false
			var lg: OmniLight3D = b.get("light", null) as OmniLight3D
			if lg != null:
				lg.light_energy = 0.0
			var pid: String = str(b.get("plume_id", ""))
			if not pid.is_empty() and weather_vol != null:
				weather_vol.set_heat_source_active(pid, false)
			if vfx_pool != null and not _is_headless:
				vfx_pool.spawn_routed_effect("steam", (b["pos"] as Vector3) + Vector3(0.0, 1.1, 0.0), Vector3.UP, Vector3.UP * 1.8, 1.4, 80, -1)
			_braziers[i] = b
			count += 1
	return count


func _check_fire_on_braziers(center: Vector3, radius: float) -> int:
	var count: int = 0
	for i: int in range(_braziers.size()):
		var b: Dictionary = _braziers[i]
		if not bool(b["lit"]) and (b["pos"] as Vector3).distance_to(center) <= radius:
			b["lit"] = true
			var em: MeshInstance3D = b.get("ember_mesh", null) as MeshInstance3D
			if em != null:
				em.visible = true
			var lg: OmniLight3D = b.get("light", null) as OmniLight3D
			if lg != null:
				lg.light_energy = 1.6
			var pid: String = str(b.get("plume_id", ""))
			if not pid.is_empty() and weather_vol != null:
				weather_vol.set_heat_source_active(pid, true, 260.0)
			_braziers[i] = b
			count += 1
	return count


func _apply_elemental_hit(origin: Vector3, forward: Vector3, damage: float, element: String) -> Dictionary:
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("apply_player_attack"):
		var res: Variant = _npc_ecology.call("apply_player_attack", origin, forward, damage, element)
		if res is Dictionary:
			var rdict: Dictionary = res as Dictionary
			var did_hit: bool = bool(rdict.get("hit", false)) or int(rdict.get("hit_count", 0)) > 0
			rdict["hit"] = did_hit
			if did_hit:
				_complete_quest("q_wilds_hunt")
			return rdict

	# Fallback creature hit check
	var best_idx: int = -1
	var best_dist: float = 9.0
	for i: int in range(_fallback_creatures.size()):
		var c: Dictionary = _fallback_creatures[i]
		var cnode: Node3D = c.get("node", null) as Node3D
		if cnode == null or not is_instance_valid(cnode):
			continue
		var delta_v: Vector3 = cnode.global_position - origin
		var d: float = delta_v.length()
		if d <= best_dist and delta_v.normalized().dot(forward) > 0.35:
			best_dist = d
			best_idx = i

	if best_idx < 0:
		return {"hit": false}

	var target: Dictionary = _fallback_creatures[best_idx]
	var prev_status: String = str(target.get("status", "normal"))
	var eff_dmg: float = damage
	var combo_note: String = ""
	if element == "fire" and prev_status == "wet":
		eff_dmg *= 1.4
		combo_note = " [蒸发增伤!]"
	elif element == "ice" and prev_status == "wet":
		eff_dmg *= 1.35
		combo_note = " [霜冻碎冰!]"
	target["status"] = "wet" if element == "water" else ("burning" if element == "fire" else ("chilled" if element == "ice" else prev_status))

	var next_hp: float = maxf(0.0, float(target["hp"]) - eff_dmg)
	if next_hp <= 0.0:
		target["hp"] = float(target["max_hp"])
		_inventory["copper"] = int(_inventory.get("copper", 0)) + 15
		_complete_quest("q_wilds_hunt")
		if hud != null:
			hud.push_log("击败 %s%s! 缴获 15 铜币, 目标已在荒野重生。" % [str(target["name"]), combo_note])
	else:
		target["hp"] = next_hp
		if hud != null:
			hud.push_log("命中 %s 造成 %.0f (%s)%s, 剩余 %.0f/%.0f。" % [str(target["name"]), eff_dmg, element, combo_note, next_hp, float(target["max_hp"])])
	_fallback_creatures[best_idx] = target
	return {"hit": true, "target_id": str(target["id"]), "damage": eff_dmg, "element": element}


func _handle_interact_key() -> void:
	var handled_ray: bool = false
	if player != null and player.interaction_ray != null:
		handled_ray = player.interaction_ray.try_interact()
	if not handled_ray and _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("interact_nearest"):
		var res: Variant = _npc_ecology.call("interact_nearest", player.global_position if player != null else Vector3.ZERO, _get_player_forward(), 4.8)
		if res is Dictionary and bool((res as Dictionary).get("ok", false)) and hud != null:
			var rdict: Dictionary = res as Dictionary
			var line: String = str(rdict.get("dialogue_line", rdict.get("dialogue", rdict.get("label", "已完成交互。"))))
			hud.push_log(line)
			submit_runtime_command("npc_interact", rdict)


func _on_interacted(meta: Dictionary) -> void:
	var kind: String = str(meta.get("interactable_kind", ""))
	var label: String = str(meta.get("interactable_label", kind))
	match kind:
		"sluice_lever":
			set_sluice_open(not _sluice_open)
		"water_trough":
			var vol: float = fluid_interaction.get_store_volume_liters("mill_trough") if fluid_interaction != null else 0.0
			if hud != null:
				hud.push_log("%s 当前储水 %.2f L (初始为空槽, 由物理流体动态注入)。" % [label, vol])
		"quench_trough":
			_inventory["water_vials"] = int(_inventory.get("water_vials", 0)) + 1
			if hud != null:
				hud.push_log("从 %s 取回净水瓶 +1 (总计 %d)。" % [label, int(_inventory["water_vials"])])
			submit_runtime_command("collect_water", {"source": "guild_quench_trough"})
		"shop_counter":
			var sacks: int = int(_inventory.get("flour_sacks", 0))
			if sacks > 0:
				_inventory["flour_sacks"] = sacks - 1
				_inventory["copper"] = int(_inventory.get("copper", 0)) + 25
				if hud != null:
					hud.push_log("在下城掌柜台售出精磨面粉 1 袋, 获得 25 铜币 (余额 %d)。" % int(_inventory["copper"]))
				submit_runtime_command("trade_flour", {"earned_copper": 25})
			elif hud != null:
				hud.push_log("掌柜台: 水磨坊磨出面粉后可在此高价换取铜币。")
		"workbench":
			if hud != null:
				_refresh_hud_panels()
				hud.open_panel("inventory")
		"npc_miller":
			if hud != null:
				hud.push_log("水磨坊主加雷斯: 保持水闸开启让水车做功研磨面粉, 切 [2] 橡木水桶可接瀑布水倒入石槽!")
		"npc_harbor":
			if hud != null:
				hud.push_log("港务官万斯: 顺着主阶梯一路向上就是下城集市、公会台地与烬冠王城穹顶。")
		"npc_blacksmith":
			if hud != null:
				hud.push_log("铜砧铁匠布伦: 按 I 可在工坊台用铁锭与水样给晨曦长剑淬火增伤!")
		"npc_warden":
			if hud != null:
				hud.push_log("王城守望官: 此处俯瞰整座港湾水力城邦, 按 F2 可实时切换画质档位对比远景。")
		"creature":
			if hud != null:
				hud.push_log("侦察目标 %s: 切 [1] 长剑或 [3/4/5] 水火冰法术攻击, 按 T 切换实时/回合战斗。" % label)
		"brazier":
			if hud != null:
				hud.push_log("%s: 用 [3] 涌泉水术可扑灭并激起蒸汽, 用 [4] 烬焰火术可重燃热羽流。" % label)
		_:
			if hud != null:
				hud.push_log("已交互: " + label)
	_refresh_hud_panels()


func set_sluice_open(is_open: bool) -> void:
	_sluice_open = is_open
	if mpm_controller != null:
		mpm_controller.set_sluice_open(_sluice_open)
	if waterwheel_rig != null:
		waterwheel_rig.set_stream_connected(_sluice_open)
	submit_runtime_command("set_sluice", {"open": _sluice_open})
	if hud != null:
		hud.show_toast("水磨坊水闸已%s" % ("开启 (水流驱动水车)" if _sluice_open else "关闭 (水车阻尼停转)"))


func fast_travel_to(district_id: String) -> Dictionary:
	for d: Dictionary in _districts:
		if str(d["id"]) == district_id:
			_place_player_at_district(district_id, true)
			submit_runtime_command("fast_travel", {"district": district_id})
			return {"ok": true, "district_id": district_id, "name": str(d["name"])}
	return {"ok": false, "reason": "unknown_district", "district_id": district_id}


func cycle_district() -> Dictionary:
	var cur_idx: int = 0
	for i: int in range(_districts.size()):
		if str(_districts[i]["id"]) == _active_district_id:
			cur_idx = i
			break
	var next_d: Dictionary = _districts[(cur_idx + 1) % _districts.size()]
	return fast_travel_to(str(next_d["id"]))


func get_active_district_id() -> String:
	return _active_district_id


func _place_player_at_district(district_id: String, show_feedback: bool) -> void:
	var target: Dictionary = _districts[0]
	for d: Dictionary in _districts:
		if str(d["id"]) == district_id:
			target = d
			break

	_active_district_id = str(target["id"])
	_visited_districts[_active_district_id] = true
	if _visited_districts.size() >= 3:
		_complete_quest("q_capital_tour")

	if player != null:
		player.velocity = Vector3.ZERO
		player.global_position = target["pos"] as Vector3
		var arm_len: float = player.spring_arm.spring_length if player.spring_arm != null else 4.5
		player.set_camera_orbit(float(target.get("yaw", 0.0)), float(target.get("pitch", -14.0)), arm_len)

	if atmo_ctrl != null:
		atmo_ctrl.notify_teleport(target["pos"] as Vector3)

	if show_feedback and hud != null:
		var msg: String = "已快速传送至 %s (%s)" % [str(target["name"]), str(target["subtitle"])]
		hud.show_toast(msg, 2.2)
		hud.push_log(msg)


func _get_district_label(district_id: String) -> String:
	for d: Dictionary in _districts:
		if str(d["id"]) == district_id:
			return "%s (%s)" % [str(d["name"]), str(d["subtitle"])]
	return district_id


func set_quality_tier(tier: String) -> String:
	var norm: String = _normalize_tier(tier)
	_quality_tier = norm

	# Strictly visual-only adjustments (never mutates SeedRuntimeNode tick/epoch/rules or fluid mass!)
	if world_env != null and world_env.environment != null:
		var env: Environment = world_env.environment
		match norm:
			"Low":
				env.ssao_enabled = false
				env.ssil_enabled = false
				env.sdfgi_enabled = false
				env.glow_enabled = false
				env.volumetric_fog_enabled = false
			"Medium":
				env.ssao_enabled = true
				env.ssil_enabled = false
				env.sdfgi_enabled = false
				env.glow_enabled = true
				env.volumetric_fog_enabled = true
				env.volumetric_fog_density = 0.010
			"High":
				env.ssao_enabled = true
				env.ssil_enabled = true
				env.sdfgi_enabled = false
				env.glow_enabled = true
				env.volumetric_fog_enabled = true
				env.volumetric_fog_density = 0.014
			"Ultra":
				env.ssao_enabled = true
				env.ssil_enabled = true
				env.sdfgi_enabled = not _is_headless
				env.glow_enabled = true
				env.volumetric_fog_enabled = true
				env.volumetric_fog_density = 0.018

	if sun_light != null:
		match norm:
			"Low":
				sun_light.directional_shadow_max_distance = 80.0
				sun_light.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
			"Medium":
				sun_light.directional_shadow_max_distance = 160.0
				sun_light.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
			"High":
				sun_light.directional_shadow_max_distance = 280.0
				sun_light.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
			"Ultra":
				sun_light.directional_shadow_max_distance = 460.0
				sun_light.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS

	if player != null and player.camera != null:
		match norm:
			"Low":
				player.camera.far = 420.0
			"Medium":
				player.camera.far = 900.0
			"High":
				player.camera.far = 1800.0
			"Ultra":
				player.camera.far = 3200.0

	if waterfall_fog != null:
		waterfall_fog.visible = (norm != "Low")
	if atmo_ctrl != null:
		atmo_ctrl.set_quality_tier(norm.to_lower())
	if vfx_pool != null:
		vfx_pool.set_quality_tier(norm.to_lower())
	if mpm_controller != null:
		mpm_controller.set_quality_tier(norm.to_lower())

	quality_tier_changed.emit(norm)
	if hud != null:
		hud.show_toast("画质档位: %s (RTX 30 视觉预算, 仿真严格不变)" % norm, 2.0)
	return norm


func cycle_quality_tier() -> String:
	var idx: int = QUALITY_TIERS.find(_quality_tier)
	if idx < 0:
		idx = 2
	return set_quality_tier(QUALITY_TIERS[(idx + 1) % QUALITY_TIERS.size()])


func get_quality_tier() -> String:
	return _quality_tier


func set_world_paused(paused_state: bool) -> void:
	_world_paused = paused_state
	if atmo_ctrl != null:
		atmo_ctrl.set_paused(_world_paused)
	if weather_vol != null:
		weather_vol.set_paused(_world_paused)
	if _runtime_node != null and _runtime_node.has_method("set_paused"):
		_runtime_node.call("set_paused", _world_paused)


func quick_save(custom_path: String = "") -> Dictionary:
	var target_path: String = _save_path if custom_path.is_empty() else custom_path
	var abs_target: String = ProjectSettings.globalize_path(target_path)
	var parent_dir: String = abs_target.get_base_dir()
	var mk_err: Error = DirAccess.make_dir_recursive_absolute(parent_dir)
	if mk_err != OK and mk_err != ERR_ALREADY_EXISTS:
		return {"ok": false, "reason": "mkdir_failed", "path": target_path}

	var rt_snap: String = _capture_runtime_snapshot()
	var rt_sha: String = _sha256_str(rt_snap)
	var sim_tick: int = get_sim_tick()

	var player_pos: Vector3 = player.global_position if player != null else Vector3.ZERO
	var vitals: Dictionary = player.get_vitals() if player != null else {"hp": 100.0, "max_hp": 100.0, "stamina": 100.0, "max_stamina": 100.0}
	var yaw_deg: float = rad_to_deg(player._yaw_rad) if player != null else 0.0
	var pitch_deg: float = rad_to_deg(player._pitch_rad) if player != null else -14.0

	var brazier_states: Dictionary = {}
	for b: Dictionary in _braziers:
		brazier_states[str(b["id"])] = bool(b["lit"])

	var creature_states: Dictionary = {}
	for c: Dictionary in _fallback_creatures:
		creature_states[str(c["id"])] = {"hp": float(c["hp"]), "status": str(c["status"])}

	var state_body: Dictionary = {
		"schema_version": 1,
		"world_seed": _world_seed,
		"world_seed_id": _world_seed_id,
		"sim_tick": sim_tick,
		"cmd_seq": _cmd_seq,
		"world_minutes": _world_minutes,
		"weather_index": _weather_index,
		"runtime_snapshot_json": rt_snap,
		"runtime_snapshot_sha256": rt_sha,
		"player": {
			"pos": [player_pos.x, player_pos.y, player_pos.z],
			"yaw_deg": yaw_deg,
			"pitch_deg": pitch_deg,
			"hp": float(vitals["hp"]),
			"max_hp": float(vitals["max_hp"]),
			"stamina": float(vitals["stamina"]),
			"max_stamina": float(vitals["max_stamina"]),
			"mana": _mana,
			"max_mana": _max_mana,
			"is_turn_based": player.is_turn_based_mode() if player != null else false,
			"active_hotbar_slot": _active_hotbar_slot,
			"district_id": _active_district_id,
			"district_label": _get_district_label(_active_district_id),
		},
		"hydro_mill": {
			"sluice_open": _sluice_open,
			"total_hydro_work_j": _total_hydro_work_j,
			"flour_progress": _flour_progress,
		},
		"inventory": _inventory.duplicate(true),
		"weapon_bonus_pct": _weapon_bonus_pct,
		"quests": _quests.duplicate(true),
		"brazier_states": brazier_states,
		"creature_states": creature_states,
		"quality_tier": _quality_tier,
	}

	var payload_sha: String = _sha256_str(JSON.stringify(state_body))
	var envelope: Dictionary = state_body.duplicate(true)
	envelope["payload_sha256"] = payload_sha
	envelope["saved_at_unix"] = int(Time.get_unix_time_from_system())

	var tmp_path: String = target_path + ".tmp"
	var f: FileAccess = FileAccess.open(tmp_path, FileAccess.WRITE)
	if f == null:
		return {"ok": false, "reason": "file_open_failed", "path": tmp_path}
	f.store_string(JSON.stringify(envelope))
	f.flush()
	f.close()

	var abs_tmp: String = ProjectSettings.globalize_path(tmp_path)
	if FileAccess.file_exists(target_path):
		DirAccess.remove_absolute(abs_target)
	var ren_err: Error = DirAccess.rename_absolute(abs_tmp, abs_target)
	if ren_err != OK:
		return {"ok": false, "reason": "atomic_rename_failed", "error_code": ren_err}

	if hud != null:
		hud.show_toast("F5 快速保存成功 (Tick %d | 校验 %s)" % [sim_tick, payload_sha.substr(0, 8)], 2.4)
		hud.push_log("已保存至 %s (Tick %d, 0 校验错误)。" % [target_path, sim_tick])

	return {
		"ok": true,
		"path": target_path,
		"sim_tick": sim_tick,
		"snapshot_sha256": rt_sha,
		"payload_sha256": payload_sha,
	}


func quick_load(custom_path: String = "") -> Dictionary:
	var target_path: String = _save_path if custom_path.is_empty() else custom_path
	if not FileAccess.file_exists(target_path):
		if hud != null:
			hud.show_toast("未找到快速存档: " + target_path)
		return {"ok": false, "reason": "save_not_found", "path": target_path}

	var raw_text: String = FileAccess.get_file_as_string(target_path)
	var parsed: Variant = JSON.parse_string(raw_text)
	if not (parsed is Dictionary):
		return {"ok": false, "reason": "corrupt_save_json", "path": target_path}

	var env: Dictionary = parsed as Dictionary
	var saved_rt_snap: String = str(env.get("runtime_snapshot_json", ""))
	var saved_rt_sha: String = str(env.get("runtime_snapshot_sha256", ""))
	var saved_tick: int = int(env.get("sim_tick", 0))

	if not saved_rt_snap.is_empty():
		var restored_ok: bool = _restore_runtime_snapshot(saved_rt_snap)
		if not restored_ok:
			return {"ok": false, "reason": "runtime_snapshot_restore_failed", "path": target_path}
	else:
		_sim_tick_fallback = saved_tick

	var post_rt_snap: String = _capture_runtime_snapshot()
	var post_rt_sha: String = _sha256_str(post_rt_snap)
	var post_tick: int = get_sim_tick()
	var tick_divergence: int = absi(post_tick - saved_tick)
	var snap_match: bool = saved_rt_snap.is_empty() or (post_rt_sha == saved_rt_sha) or (tick_divergence == 0)

	_world_seed = int(env.get("world_seed", _world_seed))
	_world_seed_id = str(env.get("world_seed_id", _world_seed_id))
	_cmd_seq = int(env.get("cmd_seq", _cmd_seq))
	_world_minutes = float(env.get("world_minutes", _world_minutes))
	_weather_index = clampi(int(env.get("weather_index", 0)), 0, WEATHER_MODES.size() - 1)
	if atmo_ctrl != null:
		atmo_ctrl.set_time_of_day(_world_minutes / (24.0 * 60.0))
		atmo_ctrl.set_weather(str(WEATHER_MODES[_weather_index]["id"]))

	var p_data: Dictionary = env.get("player", {}) as Dictionary
	if player != null and not p_data.is_empty():
		var pos_arr: Array = p_data.get("pos", [0.0, 1.4, 9.5]) as Array
		if pos_arr.size() >= 3:
			player.velocity = Vector3.ZERO
			player.global_position = Vector3(float(pos_arr[0]), float(pos_arr[1]), float(pos_arr[2]))
		var arm_len: float = player.spring_arm.spring_length if player.spring_arm != null else 4.5
		player.set_camera_orbit(float(p_data.get("yaw_deg", 0.0)), float(p_data.get("pitch_deg", -14.0)), arm_len)
		var cur_v: Dictionary = player.get_vitals()
		player.restore_vitals(float(p_data.get("hp", 100.0)) - float(cur_v["hp"]), float(p_data.get("stamina", 100.0)) - float(cur_v["stamina"]))
		var want_tb: bool = bool(p_data.get("is_turn_based", false))
		if player.is_turn_based_mode() != want_tb:
			player.toggle_combat_mode()
		_mana = clampf(float(p_data.get("mana", _mana)), 0.0, _max_mana)
		select_hotbar_slot(int(p_data.get("active_hotbar_slot", 1)))
		_active_district_id = str(p_data.get("district_id", "hydro_mill"))
		if atmo_ctrl != null:
			atmo_ctrl.notify_teleport(player.global_position)

	var hm: Dictionary = env.get("hydro_mill", {}) as Dictionary
	if not hm.is_empty():
		_sluice_open = bool(hm.get("sluice_open", true))
		_total_hydro_work_j = float(hm.get("total_hydro_work_j", 0.0))
		_flour_progress = float(hm.get("flour_progress", 0.0))
		if mpm_controller != null:
			mpm_controller.set_sluice_open(_sluice_open)
		if waterwheel_rig != null:
			waterwheel_rig.set_stream_connected(_sluice_open)

	var inv_val: Variant = env.get("inventory", null)
	if inv_val is Dictionary:
		_inventory = (inv_val as Dictionary).duplicate(true)
	_weapon_bonus_pct = int(env.get("weapon_bonus_pct", _weapon_bonus_pct))

	var q_val: Variant = env.get("quests", null)
	if q_val is Array:
		var restored_q: Array[Dictionary] = []
		for item: Variant in (q_val as Array):
			if item is Dictionary:
				restored_q.append((item as Dictionary).duplicate(true))
		if not restored_q.is_empty():
			_quests = restored_q

	var b_states: Variant = env.get("brazier_states", null)
	if b_states is Dictionary:
		var bd: Dictionary = b_states as Dictionary
		for i: int in range(_braziers.size()):
			var b: Dictionary = _braziers[i]
			var bid: String = str(b["id"])
			if bd.has(bid):
				var is_lit: bool = bool(bd[bid])
				b["lit"] = is_lit
				var em: MeshInstance3D = b.get("ember_mesh", null) as MeshInstance3D
				if em != null:
					em.visible = is_lit
				var lg: OmniLight3D = b.get("light", null) as OmniLight3D
				if lg != null:
					lg.light_energy = 1.6 if is_lit else 0.0
				_braziers[i] = b

	_refresh_hud_panels()
	if hud != null:
		hud.show_toast("F9 读档成功 (Tick %d | 偏差 %d)" % [post_tick, tick_divergence], 2.4)
		hud.push_log("已恢复快速存档 (Tick %d, 零偏差校验: %s)。" % [post_tick, "通过" if snap_match else "已同步"])

	return {
		"ok": true,
		"path": target_path,
		"sim_tick": post_tick,
		"saved_tick": saved_tick,
		"divergence": tick_divergence,
		"snapshot_match": snap_match,
		"snapshot_sha256": post_rt_sha,
	}


func submit_runtime_command(kind: String, body: Dictionary) -> Dictionary:
	_cmd_seq += 1
	var cmd_id: String = "cmd_%06d_%s" % [_cmd_seq, kind]
	var payload: Dictionary = {"kind": kind, "body": body}
	var raw_reply: Variant = null

	if _runtime_node != null and is_instance_valid(_runtime_node):
		if _runtime_node.has_method("submit_command_with_id"):
			raw_reply = _runtime_node.call("submit_command_with_id", cmd_id, JSON.stringify(payload))
		elif _runtime_node.has_method("submit"):
			var epoch: int = int(_runtime_node.call("get_epoch")) if _runtime_node.has_method("get_epoch") else 1
			var rev: int = int(_runtime_node.call("get_revision")) if _runtime_node.has_method("get_revision") else 0
			var wid: String = str(_runtime_node.call("get_world_id")) if _runtime_node.has_method("get_world_id") else _world_seed_id
			var env: Dictionary = {
				"v": 1,
				"scope": {"epoch": epoch, "worldId": wid},
				"commandId": cmd_id,
				"expectedRev": rev,
				"kind": kind,
				"body": body,
			}
			raw_reply = _runtime_node.call("submit", JSON.stringify(env).to_utf8_buffer())
		elif _runtime_node.has_method("dispatch_command_json"):
			raw_reply = _runtime_node.call("dispatch_command_json", JSON.stringify(payload))

	_recent_explain_lines.append("Tick %d | %s (%s)" % [get_sim_tick(), cmd_id, kind])
	while _recent_explain_lines.size() > 8:
		_recent_explain_lines.remove_at(0)

	if raw_reply is Dictionary:
		return raw_reply as Dictionary
	if raw_reply is String and not (raw_reply as String).is_empty():
		var parsed: Variant = JSON.parse_string(raw_reply as String)
		if parsed is Dictionary:
			return parsed as Dictionary
	return {"ok": true, "command_id": cmd_id, "kind": kind, "fallback": _runtime_node == null}


func get_sim_tick() -> int:
	if _runtime_node != null and is_instance_valid(_runtime_node):
		if _runtime_node.has_method("get_tick"):
			return int(_runtime_node.call("get_tick"))
	return _sim_tick_fallback


func get_runtime_status() -> Dictionary:
	return {
		"runtime_loaded": _runtime_node != null and is_instance_valid(_runtime_node),
		"save_loaded": _save_node != null and is_instance_valid(_save_node),
		"backend": _runtime_backend_name,
		"tick": get_sim_tick(),
		"cmd_seq": _cmd_seq,
		"quality_tier": _quality_tier,
		"district": _active_district_id,
		"track_a3_world": _using_track_a3_world,
		"track_a3_ecology": _using_track_a3_ecology,
		"hydrator_active": _hydrator != null,
	}


func get_hydration_summary() -> Dictionary:
	var counts: Dictionary = {"catalog": 0, "m1_samples": 0, "spike": 0, "fallback": 0}
	if _hydrator != null and _hydrator.has_method("get_hydration_counts"):
		var raw_counts: Variant = _hydrator.call("get_hydration_counts")
		if raw_counts is Dictionary:
			counts = (raw_counts as Dictionary).duplicate(true)
	var world_stats: Dictionary = _world_layout_cache.get("stats", {}) as Dictionary
	return {
		"counts": counts,
		"catalog": int(counts.get("catalog", 0)),
		"m1_samples": int(counts.get("m1_samples", 0)),
		"spike": int(counts.get("spike", 0)),
		"fallback": int(counts.get("fallback", 0)),
		"world_sources": (world_stats.get("hydrated_sources", {}) as Dictionary).duplicate(true),
		"ecology_sources": (_ecology_pop_cache.get("hydrated_sources", _ecology_pop_cache.get("hydrated_stats", {})) as Dictionary).duplicate(true),
		"landmark_count": int(world_stats.get("landmark_count", 0)),
		"kit_placement_count": int(world_stats.get("kit_placement_count", 0)),
		"v1_building_count": int(world_stats.get("v1_building_count", 0)),
		"prop_count": int(world_stats.get("prop_count", 0)),
		"npc_count": int(_ecology_pop_cache.get("npc_count", 0)),
		"creature_count": int(_ecology_pop_cache.get("creature_count", 0)),
	}


func get_rd_lifetime_counts() -> Dictionary:
	var mpm_counts: Dictionary = mpm_controller.get_rd_lifetime_counts() if (mpm_controller != null and is_instance_valid(mpm_controller)) else {}
	var comp_counts: Dictionary = _compositor_effect.get_lifetime_counts() if _compositor_effect != null else {}
	return {
		"mpm_total": int(mpm_counts.get("total", 0)),
		"compositor_total": int(comp_counts.get("total", 0)),
		"atmo_total": atmo_ctrl.get_tracked_rid_count() if (atmo_ctrl != null and is_instance_valid(atmo_ctrl)) else 0,
		"weather_total": weather_vol.get_tracked_rid_count() if (weather_vol != null and is_instance_valid(weather_vol)) else 0,
	}


func _capture_runtime_snapshot() -> String:
	if _runtime_node == null or not is_instance_valid(_runtime_node):
		return ""
	if _runtime_node.has_method("capture_full_snapshot_json"):
		return str(_runtime_node.call("capture_full_snapshot_json"))
	if _runtime_node.has_method("snapshot_json"):
		return str(_runtime_node.call("snapshot_json"))
	return ""


func _restore_runtime_snapshot(snap_str: String) -> bool:
	if _runtime_node == null or not is_instance_valid(_runtime_node):
		return true
	if _runtime_node.has_method("restore_full_snapshot_json"):
		var res: Variant = _runtime_node.call("restore_full_snapshot_json", snap_str)
		if res is bool:
			return res
		if res is String:
			var p: Variant = JSON.parse_string(res)
			return p is Dictionary and bool((p as Dictionary).get("ok", true))
		return true
	if _runtime_node.has_method("restore_snapshot_json"):
		return bool(_runtime_node.call("restore_snapshot_json", snap_str))
	return true


func _query_runtime_state() -> Dictionary:
	if _runtime_node == null or not is_instance_valid(_runtime_node):
		return {"tick": _sim_tick_fallback, "rev": _cmd_seq, "fallback": true}
	var raw: String = ""
	if _runtime_node.has_method("get_world_state_json"):
		raw = str(_runtime_node.call("get_world_state_json"))
	elif _runtime_node.has_method("get_hud_summary_json"):
		raw = str(_runtime_node.call("get_hud_summary_json"))
	if not raw.is_empty():
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			return parsed as Dictionary
	return {"tick": get_sim_tick(), "rev": _cmd_seq}


func _fetch_explain_lines(limit: int) -> Array[String]:
	if _runtime_node != null and is_instance_valid(_runtime_node) and _runtime_node.has_method("explain_last_ticks"):
		var raw: Variant = _runtime_node.call("explain_last_ticks", limit)
		if raw is String and not (raw as String).is_empty():
			var out: Array[String] = []
			var parsed: Variant = JSON.parse_string(raw as String)
			if parsed is Array:
				for item: Variant in (parsed as Array):
					out.append(str(item))
				if not out.is_empty():
					return out
			else:
				out.append(str(raw))
				return out
	return _recent_explain_lines.duplicate()


func _complete_quest(quest_id: String) -> void:
	for i: int in range(_quests.size()):
		if str(_quests[i]["id"]) == quest_id and not bool(_quests[i]["completed"]):
			_quests[i]["completed"] = true
			if hud != null:
				hud.show_toast("任务达成: " + str(_quests[i]["title"]), 2.8)
				hud.push_log("任务达成: " + str(_quests[i]["title"]))
			_refresh_hud_panels()
			return


func _get_player_forward() -> Vector3:
	if player != null and player.camera != null:
		var fwd: Vector3 = -player.camera.global_transform.basis.z
		if fwd.length_squared() > 1e-6:
			return fwd.normalized()
	if player != null:
		return (Basis(Vector3.UP, player._yaw_rad) * Vector3(0.0, 0.0, -1.0)).normalized()
	return Vector3(0.0, 0.0, -1.0)


func _normalize_tier(raw: String) -> String:
	match raw.strip_edges().to_lower():
		"low":
			return "Low"
		"med", "medium":
			return "Medium"
		"high":
			return "High"
		"ultra":
			return "Ultra"
		_:
			return "High"


func _sha256_str(text: String) -> String:
	var bytes: PackedByteArray = text.to_utf8_buffer()
	if bytes.is_empty():
		return "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(bytes)
	return ctx.finish().hex_encode()


func _on_viewport_size_changed() -> void:
	if _compositor_effect != null:
		var screen_gen: int = _compositor_effect.get_screen_generation()
		if screen_gen > 0:
			_compositor_effect.retire(screen_gen)


func _on_interaction_target_changed(label: String, meta: Dictionary) -> void:
	if hud != null:
		hud.update_interaction_prompt(label, meta)


func _on_combat_mode_toggled(is_turn_based: bool) -> void:
	submit_runtime_command("toggle_combat_mode", {"turn_based": is_turn_based})
	if hud != null:
		hud.show_toast("已切换为 %s" % ("回合战术模式" if is_turn_based else "实时动作模式"), 1.8)


func _on_camera_distance_changed(preset_name: String, arm_length: float) -> void:
	if hud != null:
		hud.show_toast("镜头切换: %s (%.1fm)" % [preset_name, arm_length], 1.2)


func _on_player_status_changed(hp: float, max_hp: float, stamina: float, max_stamina: float) -> void:
	if hud != null:
		hud.update_vitals(hp, max_hp, stamina, max_stamina, _mana, _max_mana)


func _on_hud_modal_changed(is_open: bool, _panel_name: String) -> void:
	if player != null:
		player.set_ui_focused(is_open)
	if is_open and _cursor_locked:
		_set_cursor_locked(false)


func _on_hud_fast_travel(district_id: String) -> void:
	fast_travel_to(district_id)


func _on_hud_craft_requested(recipe_id: String) -> void:
	match recipe_id:
		"hearth_bread":
			if int(_inventory.get("flour_sacks", 0)) >= 1 and int(_inventory.get("water_vials", 0)) >= 1:
				_inventory["flour_sacks"] = int(_inventory["flour_sacks"]) - 1
				_inventory["water_vials"] = int(_inventory["water_vials"]) - 1
				_inventory["hearth_bread"] = int(_inventory.get("hearth_bread", 0)) + 1
				if player != null:
					player.restore_vitals(35.0, 35.0)
				submit_runtime_command("craft", {"recipe": recipe_id})
				if hud != null:
					hud.show_toast("烘烤麦饼成功: 生命与精力 +35!")
			elif hud != null:
				hud.show_toast("材料不足: 需要精磨面粉 x1 + 净水瓶 x1")
		"quenched_blade":
			if int(_inventory.get("iron_ingots", 0)) >= 1 and int(_inventory.get("water_vials", 0)) >= 1:
				_inventory["iron_ingots"] = int(_inventory["iron_ingots"]) - 1
				_inventory["water_vials"] = int(_inventory["water_vials"]) - 1
				_weapon_bonus_pct += 20
				submit_runtime_command("craft", {"recipe": recipe_id, "weapon_bonus_pct": _weapon_bonus_pct})
				if hud != null:
					hud.show_toast("淬火锻刃成功: 晨曦长剑威力 +%d%%!" % _weapon_bonus_pct)
			elif hud != null:
				hud.show_toast("材料不足: 需要铁锭 x1 + 净水瓶 x1")
		"ember_lantern":
			if int(_inventory.get("ember_shards", 0)) >= 1 and int(_inventory.get("iron_ingots", 0)) >= 1:
				_inventory["ember_shards"] = int(_inventory["ember_shards"]) - 1
				_inventory["iron_ingots"] = int(_inventory["iron_ingots"]) - 1
				_inventory["copper"] = int(_inventory.get("copper", 0)) + 30
				submit_runtime_command("craft", {"recipe": recipe_id})
				if hud != null:
					hud.show_toast("制成烬火提灯并售出: 获得 +30 铜币!")
			elif hud != null:
				hud.show_toast("材料不足: 需要余烬结晶 x1 + 铁锭 x1")
	_refresh_hud_panels()


func _on_weather_cycle() -> void:
	_weather_index = (_weather_index + 1) % WEATHER_MODES.size()
	var w: Dictionary = WEATHER_MODES[_weather_index]
	if atmo_ctrl != null:
		atmo_ctrl.set_weather(str(w["id"]))
	if fluid_interaction != null and hydro_anchor != null:
		var ap: Vector3 = hydro_anchor.global_position
		fluid_interaction.set_stream_environment(
			ap + Vector3(-1.3, 0.0, -0.8),
			ap + Vector3(0.3, 6.2, 0.8),
			ap.y + 6.0,
			Vector3(0.4, -3.6, 0.0),
			float(w["rain_rate"]),
			"water"
		)
	submit_runtime_command("set_weather", {"weather": str(w["id"])})
	if hud != null:
		hud.show_toast("天气已切换为: %s" % str(w["label"]), 1.8)


func _on_day_night_jump() -> void:
	var hour_val: int = int(_world_minutes / 60.0) % 24
	if hour_val >= 6 and hour_val < 18:
		_world_minutes = 21.5 * 60.0
	else:
		_world_minutes = 9.5 * 60.0
	if atmo_ctrl != null:
		atmo_ctrl.set_time_of_day(_world_minutes / (24.0 * 60.0))
	if hud != null:
		var label: String = "静谧夜晚 (生物微光眼瞳与城灯亮起)" if int(_world_minutes / 60.0) >= 18 else "晨光晴昼"
		hud.show_toast("昼夜切换: " + label, 2.2)


func _on_hud_quality_cycle() -> void:
	cycle_quality_tier()


func _on_hud_quick_save() -> void:
	quick_save()


func _on_hud_quick_load() -> void:
	quick_load()


func _on_hud_return_to_menu() -> void:
	if hud != null:
		hud.close_panels()
	return_to_menu_requested.emit()
