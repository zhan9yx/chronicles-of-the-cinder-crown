class_name SeedWorldMain
extends Node3D

## Unified Desktop Playable World (Track A4 + Track B3).
## Converges:
## - Single authoritative SeedRuntimeNode (+ optional SeedSaveNode) with 100%
##   canonical Rust command schemas (zero silently rejected commands).
## - Dynamic Track A3 SeedAssetHydrator + SeedWorldStream + SeedNpcEcologyRuntime
##   plus dynamic Track B4 SeedTerrainStreamer hook driven by World Seed.
## - Aligned Hydro-Mill physics rig (SluiceGate, BucketController, WaterwheelRig,
##   FluidMPMController, FluidInteraction, WaterSpellController) synced cleanly to
##   HydroMillAnchor with zero pre-_ready Jolt desync.
## - Clothed 6-Race Playable Hero Avatar via WearableFitter (zero naked mannequin!)
##   switchable both from LaunchMenu and live in-game via M menu / F7.
## - Instant-Feel Combat & UX: <1-frame swing arc & spell flash meshes, 0.045s hitstop,
##   camera micro-shake & FOV kick, soft combat lock-on, world-to-screen popups,
##   3.8m proximity magnet interaction cone with 3D focus highlight ring, animated doors
##   & chests, fast NPC dialogue choice bar (1/2/3/4 & Esc), and Buff/Environment bar.

signal return_to_menu_requested()
signal quality_tier_changed(tier: String)
signal playable_race_changed(race_id: String, race_info: Dictionary)
signal visual_style_preset_changed(preset_code: String, style_info: Dictionary)
signal character_appearance_committed(actor_id: String, recipe: Dictionary)
signal character_equipment_tx_committed(actor_id: String, receipt: Dictionary)
signal character_zone_lifecycle_changed(zone_id: String, loaded: bool, report: Dictionary)
signal boot_converged(report: Dictionary)

const QUICKSAVE_DEFAULT_PATH: String = "user://saves/quicksave.json"
const DEFAULT_WORLD_SEED: int = 20261221
const QUALITY_TIERS: Array[String] = ["Low", "Medium", "High", "Ultra"]
const WEATHER_MODES: Array[Dictionary] = [
	{"id": "clear", "label": "晴朗", "rain_rate": 0.0, "temp_offset_c": 2.0},
	{"id": "overcast", "label": "多云", "rain_rate": 0.0, "temp_offset_c": -1.5},
	{"id": "rain", "label": "细雨", "rain_rate": 0.015, "temp_offset_c": -4.0},
	{"id": "ash_storm", "label": "烬尘风暴", "rain_rate": 0.004, "temp_offset_c": 4.5},
]

const TRACK_A3_HYDRATOR_PATH: String = "res://scripts/seed_asset_hydrator.gd"
const CATALOG_SPAWNER_REGISTRY_PATH: String = "res://scripts/seed_catalog_spawner_registry.gd"
const TRACK_A3_STREAM_PATH: String = "res://scripts/seed_world_stream.gd"
const TRACK_A3_ECOLOGY_PATH: String = "res://scripts/seed_npc_ecology_runtime.gd"
const TRACK_B4_TERRAIN_STREAMER_PATH: String = "res://scripts/seed_terrain_streamer.gd"
const TRACK_B6_AUDIO_DIRECTOR_PATH: String = "res://scripts/seed_audio_director.gd"
const TRACK_B7_DUNGEON_DELVE_PATH: String = "res://scripts/seed_dungeon_delve_runtime.gd"
const TRACK_B8_DESTRUCTION_FIRE_PATH: String = "res://scripts/seed_destruction_fire_runtime.gd"
const TRACK_B8_STATION_ECONOMY_PATH: String = "res://scripts/seed_station_craft_economy.gd"
const TRACK_B9_SOCIETY_DIRECTOR_PATH: String = "res://scripts/seed_society_dialogue_director.gd"
const V02_MICRO_LANDSCAPE_PATH: String = "res://scripts/seed_micro_landscape_runtime.gd"
const V02_ATMOSPHERE_V2_PATH: String = "res://scripts/seed_atmosphere_weather_v2.gd"
const V02_VESSEL_WIND_RIG_PATH: String = "res://scripts/seed_vessel_wind_rig.gd"
const V02_SUBSYSTEM_HUB_PATH: String = "res://scripts/seed_subsystem_hub.gd"
const V02_WORLD_PACK_SDK_PATH: String = "res://scripts/seed_world_pack_sdk.gd"
const V02_XPBD_CLOTH_PATH: String = "res://scripts/xpbd_cloth_collider.gd"
const V04_VESSEL_HELM_PATH: String = "res://scripts/seed_vessel_helm_controller.gd"
const V04_WARDROBE_SYNC_PATH: String = "res://scripts/seed_wardrobe_1p_sync.gd"
const V04_COMBAT_ECOLOGY_PATH: String = "res://scripts/seed_combat_ecology_loop.gd"
const V04_PERF_TELEMETRY_PATH: String = "res://scripts/seed_perf_telemetry_v2.gd"
const V06_CITY_COMPOSITION_RUNTIME_PATH: String = "res://scripts/seed_city_composition_runtime.gd"
const V06_COMPOSITION_PLAN_PATH: String = "res://data/capital_composition_v06.json"
const V07_VISUAL_TOUR_CONFIG_PATH: String = "res://data/visual_tour_v07.json"
const PROP_DRESSER_PATH: String = "res://scripts/seed_prop_dresser.gd"
const WildernessComposition = preload("res://scripts/seed_wilderness_composition.gd")
const FieldLoadout = preload("res://scripts/seed_field_loadout.gd")
const ConversationCamera = preload("res://scripts/seed_conversation_camera.gd")
const FixtureLighting = preload("res://scripts/seed_fixture_lighting.gd")
const NativeVisibility = preload("res://scripts/seed_native_visibility.gd")
const GroundContacts = preload("res://scripts/seed_ground_contacts.gd")
const LocalGeometry = preload("res://scripts/seed_local_geometry.gd")
const WildernessRegionalStream = preload("res://scripts/seed_regional_stream.gd")
const GroundMaterialScript = preload("res://scripts/seed_ground_material.gd")
const SurfaceArrayLoaderScript = preload("res://scripts/seed_surface_array_loader.gd")
const VesselFillSpineScript = preload("res://scripts/seed_vessel_fill_spine.gd")
const CityDresserScript = preload("res://scripts/seed_city_dresser.gd")
const MicroLandscapeRuntimeScript = preload("res://scripts/seed_micro_landscape_runtime.gd")
const ReliefSkylineScript = preload("res://scripts/seed_relief_skyline.gd")
const CreatureAnimatorScript = preload("res://scripts/creature_animator.gd")
const HabitatRenderer = preload("res://scripts/seed_habitat_renderer.gd")
const PropDresserScript = preload("res://scripts/seed_prop_dresser.gd")
const CapitalMasterplanLoaderScript = preload("res://scripts/v5_capital_masterplan_loader.gd")
const NpcEcologyRuntimeScript = preload("res://scripts/seed_npc_ecology_runtime.gd")
const EcotoneLayoutScript = preload("res://scripts/seed_ecotone_layout.gd")
const SurfacePatchStreamerScript = preload("res://scripts/seed_surface_patch_streamer.gd")
const FreeportPlayerThemeScript = preload("res://scripts/player_ui/freeport_player_theme.gd")
const LocalDetailScript = preload("res://scripts/seed_local_detail.gd")
const SeedNpcOutfitScript = preload("res://scripts/seed_npc_outfit.gd")
const StudioStageCosmeticsScript = preload("res://scripts/studio_stage_cosmetics.gd")
const ROOM_STREAM_PATH: String = "res://scripts/room_stream.gd"
const PROP_VIEWER_THROTTLE_S: float = 0.25
const PROP_VIEWER_MOVE_M: float = 2.0
const WILDERNESS_CHUNK_SIZE_M: float = 64.0
const WILDERNESS_HYDRATE_RADIUS_CHUNKS: int = 1
const WILDERNESS_DEHYDRATE_RADIUS_CHUNKS: int = 2
const WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M: float = 20.0
const WILDERNESS_CAPITAL_CENTER_XZ: Vector2 = Vector2(40.0, -640.0)
const WILDERNESS_CAPITAL_INNER_RADIUS_M: float = 620.0
const WILDERNESS_SHADOW_CUTOFF_M: float = 25.0
const SURFACE_LOOT_CHEST_ENTRY_ID: String = "c1_furn_mithril_clasped_camphor_chest"
const V07_DEFAULT_STYLE_PRESET: String = "B"
const V07_STYLE_PRESET_ORDER: Array[String] = ["A", "B", "C"]
const RELIEF_V5_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const LEGACY_SITE_PLAN_PATH: String = "res://data/capital_site_plan.json"
const CITY_NAVIGATION_PATH: String = "res://scripts/city_navigation.gd"
const HORIZON_SCRIPT_PATH: String = "res://scripts/horizon.gd"
const DEFAULT_GENERATOR_VERSION: int = 5
const LEGACY_GENERATOR_VERSION: int = 4
const RELIEF_V5_SITE_PLAN_VERSION: int = 2
const LEGACY_SITE_PLAN_VERSION: int = 1
const V5_SAVE_DIGEST_VERSION: int = 2

const SLUICE_LOCAL_X: float = -1.33
const SLUICE_LOCAL_Z: float = 0.0
const BUCKET_BENCH_LOCAL_POS: Vector3 = Vector3(2.40, 0.0, 1.56)
const BUCKET_BENCH_HEIGHT_M: float = 0.56
const BUCKET_BENCH_SIZE: Vector3 = Vector3(1.24, 0.56, 0.84)
const BUCKET_WATERFALL_LOCAL_POS: Vector3 = Vector3(-0.42, 0.92, 0.0)
const BUCKET_CARRY_LOCAL_POS: Vector3 = Vector3(2.35, 1.72, 0.98)


const DISTRICT_BIOMES: Dictionary = {
	"hydro_mill": {"name": "水磨坊峡谷", "base_temp_c": 16.5},
	"harbor_quay": {"name": "灰港海湾", "base_temp_c": 18.0},
	"market_plaza": {"name": "下城石砌市集", "base_temp_c": 19.5},
	"guild_terrace": {"name": "工匠锻炉台地", "base_temp_c": 22.0},
	"citadel_crown": {"name": "高城风冠台地", "base_temp_c": 11.5},
	"wilds_camp": {"name": "城外冷杉荒野", "base_temp_c": 14.0},
}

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


const StudioSites := preload("res://scripts/seed_studio_sites.gd")
const StudioFlow := preload("res://scripts/seed_studio_flow.gd")
const PatchStream := preload("res://scripts/seed_surface_patch_streamer.gd")
const PlayerWardrobe := preload("res://scripts/seed_player_wardrobe.gd")
const StudioActor := preload("res://scripts/studio_stage_avatar.gd")
const HuntRuntime = preload("res://scripts/seed_hunt_runtime.gd")
const BootLoadingOverlayScript = preload("res://scripts/player_ui/boot_loading_overlay.gd")

# ==============================================================================
# M4-01 World Service Registry Composition (11 Single-Owner Stateful Services)
# ==============================================================================

const WorldContextScript = preload("res://scripts/world_services/world_context.gd")
const WorldServiceBaseScript = preload("res://scripts/world_services/world_service_base.gd")
const WorldServiceRegistryScript = preload("res://scripts/world_services/world_service_registry.gd")
const WorldBootstrapScript = preload("res://scripts/world_services/world_bootstrap.gd")
const WorldClockServiceScript = preload("res://scripts/world_services/world_clock_service.gd")
const WorldStreamingServiceScript = preload("res://scripts/world_services/world_streaming_service.gd")
const WorldCharacterServiceScript = preload("res://scripts/world_services/world_character_service.gd")
const WorldSocietyServiceScript = preload("res://scripts/world_services/world_society_service.gd")
const WorldQuestServiceScript = preload("res://scripts/world_services/world_quest_service.gd")
const WorldCombatServiceScript = preload("res://scripts/world_services/world_combat_service.gd")
const WorldInteractionServiceScript = preload("res://scripts/world_services/world_interaction_service.gd")
const WorldSaveServiceScript = preload("res://scripts/world_services/world_save_service.gd")
const WorldPresentationServiceScript = preload("res://scripts/world_services/world_presentation_service.gd")
const WorldDiagnosticsScript = preload("res://scripts/world_services/world_diagnostics.gd")

const PLAYABLE_RACES: Array[Dictionary] = WorldCharacterServiceScript.PLAYABLE_RACES
const LEGACY_CHARACTER_RACE_MAP: Dictionary = WorldCharacterServiceScript.LEGACY_CHARACTER_RACE_MAP

var _world_service_registry: WorldServiceRegistry = null
var _world_context: WorldContext = null
var _services_root: Node3D = null

var _svc_bootstrap: WorldBootstrap = null
var _svc_clock: WorldClockService = null
var _svc_streaming: WorldStreamingService = null
var _svc_character: WorldCharacterService = null
var _svc_society: WorldSocietyService = null
var _svc_quest: WorldQuestService = null
var _svc_combat: WorldCombatService = null
var _svc_interaction: WorldInteractionService = null
var _svc_save: WorldSaveService = null
var _svc_presentation: WorldPresentationService = null
var _svc_diagnostics: WorldDiagnostics = null

var _cleaned_up: bool = false
var _last_service_tick: int = 0
var _mounted_wilderness_stamp_chunks: Dictionary = {}
var _last_wilderness_stamp_sync_sig: int = -1
var _boot_loading_overlay: CanvasLayer = null
var _last_atmo_checked_day_phase: float = -1.0


func _init() -> void:
	_world_service_registry = WorldServiceRegistryScript.new()
	_svc_bootstrap = WorldBootstrapScript.new()
	_svc_clock = WorldClockServiceScript.new()
	_svc_streaming = WorldStreamingServiceScript.new()
	_svc_character = WorldCharacterServiceScript.new()
	_svc_society = WorldSocietyServiceScript.new()
	_svc_quest = WorldQuestServiceScript.new()
	_svc_combat = WorldCombatServiceScript.new()
	_svc_interaction = WorldInteractionServiceScript.new()
	_svc_save = WorldSaveServiceScript.new()
	_svc_presentation = WorldPresentationServiceScript.new()
	_svc_diagnostics = WorldDiagnosticsScript.new()

	var all_services: Array[WorldServiceBase] = [
		_svc_bootstrap,
		_svc_clock,
		_svc_streaming,
		_svc_character,
		_svc_society,
		_svc_quest,
		_svc_combat,
		_svc_interaction,
		_svc_save,
		_svc_presentation,
		_svc_diagnostics,
	]
	for svc: WorldServiceBase in all_services:
		svc.bind_host(self)
		_world_service_registry.register_service(svc)


func get_world_service_registry() -> WorldServiceRegistry:
	return _world_service_registry


func get_world_context() -> WorldContext:
	return _world_context


func get_world_service(service_id: StringName) -> WorldServiceBase:
	if _world_service_registry == null:
		return null
	return _world_service_registry.get_service(service_id)


func get_bootstrap_service() -> WorldBootstrap:
	return _svc_bootstrap


func get_clock_service() -> WorldClockService:
	return _svc_clock


func get_streaming_service() -> WorldStreamingService:
	return _svc_streaming


func get_character_service() -> WorldCharacterService:
	return _svc_character


func get_society_service() -> WorldSocietyService:
	return _svc_society


func get_quest_service() -> WorldQuestService:
	return _svc_quest


func get_combat_service() -> WorldCombatService:
	return _svc_combat


func get_interaction_service() -> WorldInteractionService:
	return _svc_interaction


func get_save_service() -> WorldSaveService:
	return _svc_save


func get_presentation_service() -> WorldPresentationService:
	return _svc_presentation


func get_diagnostics_service() -> WorldDiagnostics:
	return _svc_diagnostics


# ==============================================================================
# Zero-Storage Single-Owner State Forwarding Properties (254 Moved Fields)
# ==============================================================================


# --- Owned by world_bootstrap.gd ---

var _studio_embarked: bool:
	get: return _svc_bootstrap._studio_embarked
	set(v): _svc_bootstrap._studio_embarked = v
var _landforms_r6: bool:
	get: return _svc_bootstrap._landforms_r6
	set(v): _svc_bootstrap._landforms_r6 = v
var _launch_config: Dictionary:
	get: return _svc_bootstrap._launch_config
	set(v): _svc_bootstrap._launch_config = v
var _world_seed: int:
	get: return _svc_bootstrap._world_seed
	set(v): _svc_bootstrap._world_seed = v
var _world_seed_id: String:
	get: return _svc_bootstrap._world_seed_id
	set(v): _svc_bootstrap._world_seed_id = v
var _generator_version: int:
	get: return _svc_bootstrap._generator_version
	set(v): _svc_bootstrap._generator_version = v
var _site_plan_version: int:
	get: return _svc_bootstrap._site_plan_version
	set(v): _svc_bootstrap._site_plan_version = v
var _terrain_plan_digest: String:
	get: return _svc_bootstrap._terrain_plan_digest
	set(v): _svc_bootstrap._terrain_plan_digest = v
var _terrain_edit_revision: int:
	get: return _svc_bootstrap._terrain_edit_revision
	set(v): _svc_bootstrap._terrain_edit_revision = v
var _city_layout_revision: int:
	get: return _svc_bootstrap._city_layout_revision
	set(v): _svc_bootstrap._city_layout_revision = v
var _v5_relief_active: bool:
	get: return _svc_bootstrap._v5_relief_active
	set(v): _svc_bootstrap._v5_relief_active = v
var _v5_plan_json: String:
	get: return _svc_bootstrap._v5_plan_json
	set(v): _svc_bootstrap._v5_plan_json = v
var _v5_plan_dict: Dictionary:
	get: return _svc_bootstrap._v5_plan_dict
	set(v): _svc_bootstrap._v5_plan_dict = v
var _v5_city_solution: Dictionary:
	get: return _svc_bootstrap._v5_city_solution
	set(v): _svc_bootstrap._v5_city_solution = v
var _v5_protected_volumes: Array:
	get: return _svc_bootstrap._v5_protected_volumes
	set(v): _svc_bootstrap._v5_protected_volumes = v
var _v5_relief_edits: Array[Dictionary]:
	get: return _svc_bootstrap._v5_relief_edits
	set(v): _svc_bootstrap._v5_relief_edits = v
var _world_gen_node: Node:
	get: return _svc_bootstrap._world_gen_node
	set(v): _svc_bootstrap._world_gen_node = v
var _player_input_enabled: bool:
	get: return _svc_bootstrap._player_input_enabled
	set(v): _svc_bootstrap._player_input_enabled = v
var _v5_init_order_trace: Array[String]:
	get: return _svc_bootstrap._v5_init_order_trace
	set(v): _svc_bootstrap._v5_init_order_trace = v
var _runtime_node: Node:
	get: return _svc_bootstrap._runtime_node
	set(v): _svc_bootstrap._runtime_node = v
var _runtime_backend_name: String:
	get: return _svc_bootstrap._runtime_backend_name
	set(v): _svc_bootstrap._runtime_backend_name = v
var _cmd_seq: int:
	get: return _svc_bootstrap._cmd_seq
	set(v): _svc_bootstrap._cmd_seq = v
var _submitted_cmd_count: int:
	get: return _svc_bootstrap._submitted_cmd_count
	set(v): _svc_bootstrap._submitted_cmd_count = v
var _accepted_cmd_count: int:
	get: return _svc_bootstrap._accepted_cmd_count
	set(v): _svc_bootstrap._accepted_cmd_count = v
var _rejected_cmd_count: int:
	get: return _svc_bootstrap._rejected_cmd_count
	set(v): _svc_bootstrap._rejected_cmd_count = v
var _rejected_cmd_log: Array[Dictionary]:
	get: return _svc_bootstrap._rejected_cmd_log
	set(v): _svc_bootstrap._rejected_cmd_log = v
var _last_sim_state: Dictionary:
	get: return _svc_bootstrap._last_sim_state
	set(v): _svc_bootstrap._last_sim_state = v
var _recent_explain_lines: Array[String]:
	get: return _svc_bootstrap._recent_explain_lines
	set(v): _svc_bootstrap._recent_explain_lines = v
var _subsystem_hub: Node:
	get: return _svc_bootstrap._subsystem_hub
	set(v): _svc_bootstrap._subsystem_hub = v
var _world_pack_sdk: Node:
	get: return _svc_bootstrap._world_pack_sdk
	set(v): _svc_bootstrap._world_pack_sdk = v
var _using_v02_subsystem_hub: bool:
	get: return _svc_bootstrap._using_v02_subsystem_hub
	set(v): _svc_bootstrap._using_v02_subsystem_hub = v
var _using_v02_world_pack_sdk: bool:
	get: return _svc_bootstrap._using_v02_world_pack_sdk
	set(v): _svc_bootstrap._using_v02_world_pack_sdk = v
var _is_headless: bool:
	get: return _svc_bootstrap._is_headless
	set(v): _svc_bootstrap._is_headless = v

# --- Owned by world_clock_service.gd ---

var _ready_process_frame: int:
	get: return _svc_clock._ready_process_frame
	set(v): _svc_clock._ready_process_frame = v
var _sim_tick_fallback: int:
	get: return _svc_clock._sim_tick_fallback
	set(v): _svc_clock._sim_tick_fallback = v
var _world_day: int:
	get: return _svc_clock._world_day
	set(v): _svc_clock._world_day = v
var _world_paused: bool:
	get: return _svc_clock._paused
	set(v): _svc_clock._paused = v
var _world_minutes: float:
	get: return _svc_clock._world_minutes
	set(v): _svc_clock._world_minutes = v

# --- Owned by world_streaming_service.gd ---

var _studio_sites:
	get: return _svc_streaming._studio_sites
	set(v): _svc_streaming._studio_sites = v
var _studio_flow:
	get: return _svc_streaming._studio_flow
	set(v): _svc_streaming._studio_flow = v
var _surface_patches: Node3D:
	get: return _svc_streaming._surface_patches
	set(v): _svc_streaming._surface_patches = v
var _quality_tier: String:
	get: return _svc_streaming._quality_tier
	set(v): _svc_streaming._quality_tier = v
var _v5_horizon: Horizon:
	get: return _svc_streaming._v5_horizon
	set(v): _svc_streaming._v5_horizon = v
var _owns_v5_horizon: bool:
	get: return _svc_streaming._owns_v5_horizon
	set(v): _svc_streaming._owns_v5_horizon = v
var _city_navigation: Node:
	get: return _svc_streaming._city_navigation
	set(v): _svc_streaming._city_navigation = v
var _owns_city_navigation: bool:
	get: return _svc_streaming._owns_city_navigation
	set(v): _svc_streaming._owns_city_navigation = v
var _city_composition_runtime: SeedCityCompositionRuntime:
	get: return _svc_streaming._city_composition_runtime
	set(v): _svc_streaming._city_composition_runtime = v
var _v6_composition_active: bool:
	get: return _svc_streaming._v6_composition_active
	set(v): _svc_streaming._v6_composition_active = v
var _v6_refined_streaming_active: bool:
	get: return _svc_streaming._v6_refined_streaming_active
	set(v): _svc_streaming._v6_refined_streaming_active = v
var _v7_visual_site_active: bool:
	get: return _svc_streaming._v7_visual_site_active
	set(v): _svc_streaming._v7_visual_site_active = v
var _v7_site_revision_id: int:
	get: return _svc_streaming._v7_site_revision_id
	set(v): _svc_streaming._v7_site_revision_id = v
var _v7_site_revision_dict: Dictionary:
	get: return _svc_streaming._v7_site_revision_dict
	set(v): _svc_streaming._v7_site_revision_dict = v
var _v7_unified_revisions: Dictionary:
	get: return _svc_streaming._v7_unified_revisions
	set(v): _svc_streaming._v7_unified_revisions = v
var _v7_site_solution: Dictionary:
	get: return _svc_streaming._v7_site_solution
	set(v): _svc_streaming._v7_site_solution = v
var _v7_water_domain: Dictionary:
	get: return _svc_streaming._v7_water_domain
	set(v): _svc_streaming._v7_water_domain = v
var _v7_prepared_site: Dictionary:
	get: return _svc_streaming._v7_prepared_site
	set(v): _svc_streaming._v7_prepared_site = v
var _v7_mount_report: Dictionary:
	get: return _svc_streaming._v7_mount_report
	set(v): _svc_streaming._v7_mount_report = v
var _v7_bearing_audit: Dictionary:
	get: return _svc_streaming._v7_bearing_audit
	set(v): _svc_streaming._v7_bearing_audit = v
var _v7_shoreline_active: bool:
	get: return _svc_streaming._v7_shoreline_active
	set(v): _svc_streaming._v7_shoreline_active = v
var _v7_last_focus_xform: Transform3D:
	get: return _svc_streaming._v7_last_focus_xform
	set(v): _svc_streaming._v7_last_focus_xform = v
var _v7_last_focus_fov_deg: float:
	get: return _svc_streaming._v7_last_focus_fov_deg
	set(v): _svc_streaming._v7_last_focus_fov_deg = v
var _v7_last_focus_vp_size: Vector2i:
	get: return _svc_streaming._v7_last_focus_vp_size
	set(v): _svc_streaming._v7_last_focus_vp_size = v
var _v7_focus_initialized: bool:
	get: return _svc_streaming._v7_focus_initialized
	set(v): _svc_streaming._v7_focus_initialized = v
var _prop_dresser: SeedPropDresser:
	get: return _svc_streaming._prop_dresser
	set(v): _svc_streaming._prop_dresser = v
var _room_stream: RoomStream:
	get: return _svc_streaming._room_stream
	set(v): _svc_streaming._room_stream = v
var _prop_dresser_v7_active: bool:
	get: return _svc_streaming._prop_dresser_v7_active
	set(v): _svc_streaming._prop_dresser_v7_active = v
var _prop_dresser_capital_summary: Dictionary:
	get: return _svc_streaming._prop_dresser_capital_summary
	set(v): _svc_streaming._prop_dresser_capital_summary = v
var _prop_viewer_accum_s: float:
	get: return _svc_streaming._prop_viewer_accum_s
	set(v): _svc_streaming._prop_viewer_accum_s = v
var _wilderness_retry_s: float:
	get: return _svc_streaming._wilderness_retry_s
	set(v): _svc_streaming._wilderness_retry_s = v
var _pending_accent_key: Array:
	get: return _svc_streaming._pending_accent_key
	set(v): _svc_streaming._pending_accent_key = v
var _pending_accents: Array[Dictionary]:
	get: return _svc_streaming._pending_accents
	set(v): _svc_streaming._pending_accents = v
var _prop_viewer_last_pos: Vector3:
	get: return _svc_streaming._prop_viewer_last_pos
	set(v): _svc_streaming._prop_viewer_last_pos = v
var _surface_loot_chests_root: Node3D:
	get: return _svc_streaming._surface_loot_chests_root
	set(v): _svc_streaming._surface_loot_chests_root = v
var _surface_loot_chest_records: Array[Dictionary]:
	get: return _svc_streaming._surface_loot_chest_records
	set(v): _svc_streaming._surface_loot_chest_records = v
var _wilderness_chunk_root: Node3D:
	get: return _svc_streaming._wilderness_chunk_root
	set(v): _svc_streaming._wilderness_chunk_root = v
var _wilderness_dressed_chunks: Dictionary:
	get: return _svc_streaming._wilderness_dressed_chunks
	set(v): _svc_streaming._wilderness_dressed_chunks = v
var _wilderness_last_center_chunk: Vector2i:
	get: return _svc_streaming._wilderness_last_center_chunk
	set(v): _svc_streaming._wilderness_last_center_chunk = v
var _wilderness_chunks_hydrated_total: int:
	get: return _svc_streaming._wilderness_chunks_hydrated_total
	set(v): _svc_streaming._wilderness_chunks_hydrated_total = v
var _wilderness_chunks_dehydrated_total: int:
	get: return _svc_streaming._wilderness_chunks_dehydrated_total
	set(v): _svc_streaming._wilderness_chunks_dehydrated_total = v
var _wilderness_registry_picks_total: int:
	get: return _svc_streaming._wilderness_registry_picks_total
	set(v): _svc_streaming._wilderness_registry_picks_total = v
var _wilderness_bearing_adapter: RefCounted:
	get: return _svc_streaming._wilderness_bearing_adapter
	set(v): _svc_streaming._wilderness_bearing_adapter = v
var _wilderness_regions: WildernessRegionalStream:
	get: return _svc_streaming._wilderness_regions
	set(v): _svc_streaming._wilderness_regions = v
var _wilderness_atlas: Dictionary:
	get: return _svc_streaming._wilderness_atlas
	set(v): _svc_streaming._wilderness_atlas = v
var _wilderness_capital_masks: Array:
	get: return _svc_streaming._wilderness_capital_masks
	set(v): _svc_streaming._wilderness_capital_masks = v
var _micro_landscape_dioramas_attached_v5: bool:
	get: return _svc_streaming._micro_landscape_dioramas_attached_v5
	set(v): _svc_streaming._micro_landscape_dioramas_attached_v5 = v
var _hydrator: RefCounted:
	get: return _svc_streaming._hydrator
	set(v): _svc_streaming._hydrator = v
var _catalog_spawner_registry: RefCounted:
	get: return _svc_streaming._catalog_spawner_registry
	set(v): _svc_streaming._catalog_spawner_registry = v
var _catalog_spawner_summary: Dictionary:
	get: return _svc_streaming._catalog_spawner_summary
	set(v): _svc_streaming._catalog_spawner_summary = v
var _world_stream: Node:
	get: return _svc_streaming._world_stream
	set(v): _svc_streaming._world_stream = v
var _terrain_streamer: Node:
	get: return _svc_streaming._terrain_streamer
	set(v): _svc_streaming._terrain_streamer = v
var _using_track_a3_world: bool:
	get: return _svc_streaming._using_track_a3_world
	set(v): _svc_streaming._using_track_a3_world = v
var _using_track_b4_terrain: bool:
	get: return _svc_streaming._using_track_b4_terrain
	set(v): _svc_streaming._using_track_b4_terrain = v
var _micro_landscape: Node3D:
	get: return _svc_streaming._micro_landscape
	set(v): _svc_streaming._micro_landscape = v
var _using_v02_micro_landscape: bool:
	get: return _svc_streaming._using_v02_micro_landscape
	set(v): _svc_streaming._using_v02_micro_landscape = v
var _world_layout_cache: Dictionary:
	get: return _svc_streaming._world_layout_cache
	set(v): _svc_streaming._world_layout_cache = v
var _last_terrain_stream_pos: Vector3:
	get: return _svc_streaming._last_terrain_stream_pos
	set(v): _svc_streaming._last_terrain_stream_pos = v
var _last_terrain_tier: String:
	get: return _svc_streaming._last_terrain_tier
	set(v): _svc_streaming._last_terrain_tier = v
var _active_district_id: String:
	get: return _svc_streaming._active_district_id
	set(v): _svc_streaming._active_district_id = v
var _loaded_glb_count: int:
	get: return _svc_streaming._loaded_glb_count
	set(v): _svc_streaming._loaded_glb_count = v
var _districts: Array[Dictionary]:
	get: return _svc_streaming._districts
	set(v): _svc_streaming._districts = v
var _native_visibility: NativeVisibility:
	get: return _svc_streaming._native_visibility
	set(v): _svc_streaming._native_visibility = v
var _visited_districts: Dictionary:
	get: return _svc_streaming._visited_districts
	set(v): _svc_streaming._visited_districts = v

# --- Owned by world_character_service.gd ---

var _studio_actor: RefCounted:
	get: return _svc_character._studio_actor
	set(v): _svc_character._studio_actor = v
var _selected_character_id: String:
	get: return _svc_character._active_race_id
	set(v): _svc_character._active_race_id = v
var _hero_xpbd_collider_script: Script:
	get: return _svc_character._hero_xpbd_collider_script
	set(v): _svc_character._hero_xpbd_collider_script = v
var _hero_cape_sheet: Dictionary:
	get: return _svc_character._hero_cape_sheet
	set(v): _svc_character._hero_cape_sheet = v
var _hero_xpbd_last_audit: Dictionary:
	get: return _svc_character._hero_xpbd_last_audit
	set(v): _svc_character._hero_xpbd_last_audit = v
var _using_v02_xpbd_cloth: bool:
	get: return _svc_character._using_v02_xpbd_cloth
	set(v): _svc_character._using_v02_xpbd_cloth = v
var _wardrobe_1p_sync: Node:
	get: return _svc_character._wardrobe_1p_sync
	set(v): _svc_character._wardrobe_1p_sync = v
var _using_v04_wardrobe_sync: bool:
	get: return _svc_character._using_v04_wardrobe_sync
	set(v): _svc_character._using_v04_wardrobe_sync = v
var _hero_avatar_node: Node3D:
	get: return _svc_character._hero_avatar_node
	set(v): _svc_character._hero_avatar_node = v
var _hero_animator: CreatureAnimator:
	get: return _svc_character._hero_animator
	set(v): _svc_character._hero_animator = v
var _hero_wearable_fitter: WearableFitter:
	get: return _svc_character._hero_wearable_fitter
	set(v): _svc_character._hero_wearable_fitter = v
var _hero_wearable_count: int:
	get: return _svc_character._hero_wearable_count
	set(v): _svc_character._hero_wearable_count = v
var _hero_garment_ids: Array[String]:
	get: return _svc_character._hero_garment_ids
	set(v): _svc_character._hero_garment_ids = v
var _hero_hydrated_from: String:
	get: return _svc_character._hero_hydrated_from
	set(v): _svc_character._hero_hydrated_from = v
var _hero_anim_primitive: String:
	get: return _svc_character._hero_anim_primitive
	set(v): _svc_character._hero_anim_primitive = v
var _hero_avatar_rig_v2: AvatarRig:
	get: return _svc_character._hero_avatar_rig_v2
	set(v): _svc_character._hero_avatar_rig_v2 = v
var _hero_assembler_v2: CharacterAssembler:
	get: return _svc_character._hero_assembler_v2
	set(v): _svc_character._hero_assembler_v2 = v
var _hero_facial_channels: FacialChannels:
	get: return _svc_character._hero_facial_channels
	set(v): _svc_character._hero_facial_channels = v
var _hero_eye_materials_v2: Array[ShaderMaterial]:
	get: return _svc_character._hero_eye_materials_v2
	set(v): _svc_character._hero_eye_materials_v2 = v
var _hero_appearance_recipe_v2: Dictionary:
	get: return _svc_character._hero_appearance_recipe_v2
	set(v): _svc_character._hero_appearance_recipe_v2 = v
var _hero_mounted_v2_plans: Dictionary:
	get: return _svc_character._hero_mounted_v2_plans
	set(v): _svc_character._hero_mounted_v2_plans = v
var _hero_expression_state: Dictionary:
	get: return _svc_character._hero_expression_state
	set(v): _svc_character._hero_expression_state = v
var _character_save_adapter: CharacterSaveAdapter:
	get: return _svc_character._character_save_adapter
	set(v): _svc_character._character_save_adapter = v
var _character_replicator: CharacterReplicationController:
	get: return _svc_character._character_replicator
	set(v): _svc_character._character_replicator = v
var _local_character_hub_shim: Node:
	get: return _svc_character._local_character_hub_shim
	set(v): _svc_character._local_character_hub_shim = v
var _applying_customizer_receipt: bool:
	get: return _svc_character._applying_customizer_receipt
	set(v): _svc_character._applying_customizer_receipt = v
var _preserving_custom_recipe_on_rehydrate: bool:
	get: return _svc_character._preserving_custom_recipe_on_rehydrate
	set(v): _svc_character._preserving_custom_recipe_on_rehydrate = v
var _character_v2_cmd_seq: int:
	get: return _svc_character._character_v2_cmd_seq
	set(v): _svc_character._character_v2_cmd_seq = v
var _character_v2_rebind_rev: int:
	get: return _svc_character._character_v2_rebind_rev
	set(v): _svc_character._character_v2_rebind_rev = v
var _loaded_character_zones: Dictionary:
	get: return _svc_character._loaded_character_zones
	set(v): _svc_character._loaded_character_zones = v
var _zone_character_specs_cache: Dictionary:
	get: return _svc_character._zone_character_specs_cache
	set(v): _svc_character._zone_character_specs_cache = v
var _zone_character_signatures_cache: Dictionary:
	get: return _svc_character._zone_character_signatures_cache
	set(v): _svc_character._zone_character_signatures_cache = v

# --- Owned by world_society_service.gd ---

var _rust_milled_flour_qty: int:
	get: return _svc_society._rust_milled_flour_qty
	set(v): _svc_society._rust_milled_flour_qty = v
var _npc_ecology: Node:
	get: return _svc_society._npc_ecology
	set(v): _svc_society._npc_ecology = v
var _station_economy: Node:
	get: return _svc_society._station_economy
	set(v): _svc_society._station_economy = v
var _society_director: Node:
	get: return _svc_society._society_director
	set(v): _svc_society._society_director = v
var _using_track_a3_ecology: bool:
	get: return _svc_society._using_track_a3_ecology
	set(v): _svc_society._using_track_a3_ecology = v
var _using_track_b8_economy: bool:
	get: return _svc_society._using_track_b8_economy
	set(v): _svc_society._using_track_b8_economy = v
var _using_track_b9_society: bool:
	get: return _svc_society._using_track_b9_society
	set(v): _svc_society._using_track_b9_society = v
var _ecology_pop_cache: Dictionary:
	get: return _svc_society._ecology_pop_cache
	set(v): _svc_society._ecology_pop_cache = v
var _npc_schedule_accum: float:
	get: return _svc_society._npc_schedule_accum
	set(v): _svc_society._npc_schedule_accum = v
var _npc_station_anchors: Dictionary:
	get: return _svc_society._npc_station_anchors
	set(v): _svc_society._npc_station_anchors = v
var _npc_schedule_targets: Dictionary:
	get: return _svc_society._npc_schedule_targets
	set(v): _svc_society._npc_schedule_targets = v
var _evening_rumors_day: int:
	get: return _svc_society._evening_rumors_day
	set(v): _svc_society._evening_rumors_day = v
var _active_station_type: String:
	get: return _svc_society._active_station_type
	set(v): _svc_society._active_station_type = v
var _last_station_payload: Dictionary:
	get: return _svc_society._last_station_payload
	set(v): _svc_society._last_station_payload = v
var _last_society_factions: Dictionary:
	get: return _svc_society._last_society_factions
	set(v): _svc_society._last_society_factions = v
var _last_society_rumors: Array:
	get: return _svc_society._last_society_rumors
	set(v): _svc_society._last_society_rumors = v
var _active_dialogue_npc: Dictionary:
	get: return _svc_society._active_dialogue_npc
	set(v): _svc_society._active_dialogue_npc = v
var _inventory: Dictionary:
	get: return _svc_society._inventory
	set(v): _svc_society._inventory = v

# --- Owned by world_quest_service.gd ---

var _mill_contract_settled: bool:
	get: return _svc_quest._mill_contract_settled
	set(v): _svc_quest._mill_contract_settled = v
var _quests: Array[Dictionary]:
	get: return _svc_quest._quests
	set(v): _svc_quest._quests = v

# --- Owned by world_combat_service.gd ---

var _rust_skirmish_hits: int:
	get: return _svc_combat._rust_skirmish_hits
	set(v): _svc_combat._rust_skirmish_hits = v
var _destruction_fire: Node:
	get: return _svc_combat._destruction_fire
	set(v): _svc_combat._destruction_fire = v
var _using_track_b8_destruction: bool:
	get: return _svc_combat._using_track_b8_destruction
	set(v): _svc_combat._using_track_b8_destruction = v
var _combat_ecology_loop: Node3D:
	get: return _svc_combat._combat_ecology_loop
	set(v): _svc_combat._combat_ecology_loop = v
var _using_v04_combat_ecology: bool:
	get: return _svc_combat._using_v04_combat_ecology
	set(v): _svc_combat._using_v04_combat_ecology = v
var _action_fx_root: Node3D:
	get: return _svc_combat._action_fx_root
	set(v): _svc_combat._action_fx_root = v
var _swing_arc_mesh: MeshInstance3D:
	get: return _svc_combat._swing_arc_mesh
	set(v): _svc_combat._swing_arc_mesh = v
var _swing_arc_mat: StandardMaterial3D:
	get: return _svc_combat._swing_arc_mat
	set(v): _svc_combat._swing_arc_mat = v
var _swing_arc_timer: float:
	get: return _svc_combat._swing_arc_timer
	set(v): _svc_combat._swing_arc_timer = v
var _swing_arc_duration: float:
	get: return _svc_combat._swing_arc_duration
	set(v): _svc_combat._swing_arc_duration = v
var _spell_flash_mesh: MeshInstance3D:
	get: return _svc_combat._spell_flash_mesh
	set(v): _svc_combat._spell_flash_mesh = v
var _spell_flash_mat: StandardMaterial3D:
	get: return _svc_combat._spell_flash_mat
	set(v): _svc_combat._spell_flash_mat = v
var _spell_flash_timer: float:
	get: return _svc_combat._spell_flash_timer
	set(v): _svc_combat._spell_flash_timer = v
var _spell_flash_duration: float:
	get: return _svc_combat._spell_flash_duration
	set(v): _svc_combat._spell_flash_duration = v
var _combat_fx_count: int:
	get: return _svc_combat._combat_fx_count
	set(v): _svc_combat._combat_fx_count = v
var _focus_highlight_ring: Node3D:
	get: return _svc_combat._focus_highlight_ring
	set(v): _svc_combat._focus_highlight_ring = v
var _focus_ring_mesh: MeshInstance3D:
	get: return _svc_combat._focus_ring_mesh
	set(v): _svc_combat._focus_ring_mesh = v
var _focus_ring_mat: StandardMaterial3D:
	get: return _svc_combat._focus_ring_mat
	set(v): _svc_combat._focus_ring_mat = v
var _focus_ring_visible: bool:
	get: return _svc_combat._focus_ring_visible
	set(v): _svc_combat._focus_ring_visible = v
var _focus_target_pos: Vector3:
	get: return _svc_combat._focus_target_pos
	set(v): _svc_combat._focus_target_pos = v
var _locked_creature_ref: Dictionary:
	get: return _svc_combat._locked_creature_ref
	set(v): _svc_combat._locked_creature_ref = v
var _active_buffs: Dictionary:
	get: return _svc_combat._hud_buffs
	set(v): _svc_combat._hud_buffs = v
var _env_refresh_accum: float:
	get: return _svc_combat._env_refresh_accum
	set(v): _svc_combat._env_refresh_accum = v
var _active_hotbar_slot: int:
	get: return _svc_combat._active_hotbar_slot
	set(v): _svc_combat._active_hotbar_slot = v
var _hunt: HuntRuntime:
	get: return _svc_combat._hunt as HuntRuntime
	set(v): _svc_combat._hunt = v
var _mana: float:
	get: return _svc_combat._mana
	set(v): _svc_combat._mana = v
var _max_mana: float:
	get: return _svc_combat._max_mana
	set(v): _svc_combat._max_mana = v
var _spell_cast_id: int:
	get: return _svc_combat._spell_cast_id
	set(v): _svc_combat._spell_cast_id = v
var _weapon_bonus_pct: int:
	get: return _svc_combat._weapon_bonus_pct
	set(v): _svc_combat._weapon_bonus_pct = v
var _braziers: Array[Dictionary]:
	get: return _svc_combat._braziers
	set(v): _svc_combat._braziers = v
var _fallback_creatures: Array[Dictionary]:
	get: return _svc_combat._fallback_creatures
	set(v): _svc_combat._fallback_creatures = v
var _night_eye_materials: Array[StandardMaterial3D]:
	get: return _svc_combat._night_eye_materials
	set(v): _svc_combat._night_eye_materials = v

# --- Owned by world_interaction_service.gd ---

var _dungeon_delve: Node:
	get: return _svc_interaction._dungeon_delve
	set(v): _svc_interaction._dungeon_delve = v
var _using_track_b7_dungeon: bool:
	get: return _svc_interaction._using_track_b7_dungeon
	set(v): _svc_interaction._using_track_b7_dungeon = v
var _last_macro_summary: Dictionary:
	get: return _svc_interaction._last_macro_summary
	set(v): _svc_interaction._last_macro_summary = v
var _dynamic_crates: Array[RigidBody3D]:
	get: return _svc_interaction._dynamic_crates
	set(v): _svc_interaction._dynamic_crates = v
var _sluice_open: bool:
	get: return _svc_interaction._sluice_open
	set(v): _svc_interaction._sluice_open = v
var _sluice_closed_y: float:
	get: return _svc_interaction._sluice_closed_y
	set(v): _svc_interaction._sluice_closed_y = v
var _sluice_open_y: float:
	get: return _svc_interaction._sluice_open_y
	set(v): _svc_interaction._sluice_open_y = v
var _last_wheel_work_j: float:
	get: return _svc_interaction._last_wheel_work_j
	set(v): _svc_interaction._last_wheel_work_j = v
var _pending_hydro_work_j: float:
	get: return _svc_interaction._pending_hydro_work_j
	set(v): _svc_interaction._pending_hydro_work_j = v
var _total_hydro_work_j: float:
	get: return _svc_interaction._total_hydro_work_j
	set(v): _svc_interaction._total_hydro_work_j = v
var _flour_progress: float:
	get: return _svc_interaction._flour_progress
	set(v): _svc_interaction._flour_progress = v
var _trough_water_mesh: MeshInstance3D:
	get: return _svc_interaction._trough_water_mesh
	set(v): _svc_interaction._trough_water_mesh = v
var _trough_water_mat: ShaderMaterial:
	get: return _svc_interaction._trough_water_mat
	set(v): _svc_interaction._trough_water_mat = v
var _last_rust_mill_state: Dictionary:
	get: return _svc_interaction._last_rust_mill_state
	set(v): _svc_interaction._last_rust_mill_state = v
var _last_rust_mill_total_flour: int:
	get: return _svc_interaction._last_rust_mill_total_flour
	set(v): _svc_interaction._last_rust_mill_total_flour = v
var _mpm_spawn_accum: float:
	get: return _svc_interaction._mpm_spawn_accum
	set(v): _svc_interaction._mpm_spawn_accum = v
var _mpm_particle_cursor: int:
	get: return _svc_interaction._mpm_particle_cursor
	set(v): _svc_interaction._mpm_particle_cursor = v
var _spray_vfx_timer: float:
	get: return _svc_interaction._spray_vfx_timer
	set(v): _svc_interaction._spray_vfx_timer = v
var _weather_vfx_timer: float:
	get: return _svc_interaction._weather_vfx_timer
	set(v): _svc_interaction._weather_vfx_timer = v
var _interactive_doors: Dictionary:
	get: return _svc_interaction._interactive_doors
	set(v): _svc_interaction._interactive_doors = v
var _interactive_chests: Dictionary:
	get: return _svc_interaction._interactive_chests
	set(v): _svc_interaction._interactive_chests = v
var _interaction_ray: InteractionRay:
	get: return _svc_interaction._interaction_ray
	set(v): _svc_interaction._interaction_ray = v

# --- Owned by world_save_service.gd ---

var _save_path: String:
	get: return _svc_save._save_path
	set(v): _svc_save._save_path = v
var _save_node: Node:
	get: return _svc_save._save_node
	set(v): _svc_save._save_node = v

# --- Owned by world_presentation_service.gd ---

var _v5_aerial_sync_report: Dictionary:
	get: return _svc_presentation._v5_aerial_sync_report
	set(v): _svc_presentation._v5_aerial_sync_report = v
var _v5_aerial_last_synced_signature: String:
	get: return _svc_presentation._v5_aerial_last_synced_signature
	set(v): _svc_presentation._v5_aerial_last_synced_signature = v
var _v5_aerial_cache_dirty: bool:
	get: return _svc_presentation._v5_aerial_cache_dirty
	set(v): _svc_presentation._v5_aerial_cache_dirty = v
var _v5_water_last_synced_tier: String:
	get: return _svc_presentation._v5_water_last_synced_tier
	set(v): _svc_presentation._v5_water_last_synced_tier = v
var _last_atmo_sun_elev_deg: float:
	get: return _svc_presentation._last_atmo_sun_elev_deg
	set(v): _svc_presentation._last_atmo_sun_elev_deg = v
var _last_atmo_preset_id: String:
	get: return _svc_presentation._last_atmo_preset_id
	set(v): _svc_presentation._last_atmo_preset_id = v
var _last_atmo_weather_index: int:
	get: return _svc_presentation._last_atmo_weather_index
	set(v): _svc_presentation._last_atmo_weather_index = v
var _last_atmo_quality_tier: String:
	get: return _svc_presentation._last_atmo_quality_tier
	set(v): _svc_presentation._last_atmo_quality_tier = v
var _sky_biome_cell: Vector2i:
	get: return _svc_presentation._sky_biome_cell
	set(v): _svc_presentation._sky_biome_cell = v
var _sky_biome_alpine: bool:
	get: return _svc_presentation._sky_biome_alpine
	set(v): _svc_presentation._sky_biome_alpine = v
var _v7_style_preset_code: String:
	get: return _svc_presentation._style_preset
	set(v): _svc_presentation._style_preset = v
var _v7_style_override_active: bool:
	get: return _svc_presentation._v7_style_override_active
	set(v): _svc_presentation._v7_style_override_active = v
var _v7_active_ablation_id: String:
	get: return _svc_presentation._v7_active_ablation_id
	set(v): _svc_presentation._v7_active_ablation_id = v
var _v7_lighting_controller: SeedLightingFrame:
	get: return _svc_presentation._v7_lighting_controller
	set(v): _svc_presentation._v7_lighting_controller = v
var _v7_ground_material_binding: SeedGroundMaterialBinding:
	get: return _svc_presentation._v7_ground_material_binding
	set(v): _svc_presentation._v7_ground_material_binding = v
var _v7_last_ground_bind_report: Dictionary:
	get: return _svc_presentation._v7_last_ground_bind_report
	set(v): _svc_presentation._v7_last_ground_bind_report = v
var _v7_native_capture: SeedNativeVisualCapture:
	get: return _svc_presentation._v7_native_capture
	set(v): _svc_presentation._v7_native_capture = v
var _v7_visual_tour_active: bool:
	get: return _svc_presentation._v7_visual_tour_active
	set(v): _svc_presentation._v7_visual_tour_active = v
var _v7_visual_tour_external_poll: bool:
	get: return _svc_presentation._v7_visual_tour_external_poll
	set(v): _svc_presentation._v7_visual_tour_external_poll = v
var _v7_visual_tour_quit_on_done: bool:
	get: return _svc_presentation._v7_visual_tour_quit_on_done
	set(v): _svc_presentation._v7_visual_tour_quit_on_done = v
var _v7_last_tour_receipt: Dictionary:
	get: return _svc_presentation._v7_last_tour_receipt
	set(v): _svc_presentation._v7_last_tour_receipt = v
var _v7_cli_tour_config: Dictionary:
	get: return _svc_presentation._v7_cli_tour_config
	set(v): _svc_presentation._v7_cli_tour_config = v
var _audio_director: Node:
	get: return _svc_presentation._audio_director
	set(v): _svc_presentation._audio_director = v
var _using_track_b6_audio: bool:
	get: return _svc_presentation._using_track_b6_audio
	set(v): _svc_presentation._using_track_b6_audio = v
var _atmosphere_v2: Node3D:
	get: return _svc_presentation._atmosphere_v2
	set(v): _svc_presentation._atmosphere_v2 = v
var _vessel_wind_rig: Node3D:
	get: return _svc_presentation._vessel_wind_rig
	set(v): _svc_presentation._vessel_wind_rig = v
var _harbor_water_root: Node3D:
	get: return _svc_presentation._harbor_water_root
	set(v): _svc_presentation._harbor_water_root = v
var _harbor_water_mat: ShaderMaterial:
	get: return _svc_presentation._harbor_water_mat
	set(v): _svc_presentation._harbor_water_mat = v
var _waterfall_volume_mesh: MeshInstance3D:
	get: return _svc_presentation._waterfall_volume_mesh
	set(v): _svc_presentation._waterfall_volume_mesh = v
var _waterfall_volume_mat: ShaderMaterial:
	get: return _svc_presentation._waterfall_volume_mat
	set(v): _svc_presentation._waterfall_volume_mat = v
var _using_v02_atmosphere: bool:
	get: return _svc_presentation._using_v02_atmosphere
	set(v): _svc_presentation._using_v02_atmosphere = v
var _using_v02_vessel: bool:
	get: return _svc_presentation._using_v02_vessel
	set(v): _svc_presentation._using_v02_vessel = v
var _vessel_helm_ctrl: Node3D:
	get: return _svc_presentation._vessel_helm_ctrl
	set(v): _svc_presentation._vessel_helm_ctrl = v
var _using_v04_vessel_helm: bool:
	get: return _svc_presentation._using_v04_vessel_helm
	set(v): _svc_presentation._using_v04_vessel_helm = v
var _anomalous_weather_cycle_idx: int:
	get: return _svc_presentation._anomalous_weather_cycle_idx
	set(v): _svc_presentation._anomalous_weather_cycle_idx = v
var _footstep_accum: float:
	get: return _svc_presentation._footstep_accum
	set(v): _svc_presentation._footstep_accum = v
var _compositor_effect: FluidCompositorEffect:
	get: return _svc_presentation._compositor_effect
	set(v): _svc_presentation._compositor_effect = v
var _conversation_camera: ConversationCamera:
	get: return _svc_presentation._conversation_camera
	set(v): _svc_presentation._conversation_camera = v
var _cursor_locked: bool:
	get: return _svc_presentation._cursor_locked
	set(v): _svc_presentation._cursor_locked = v
var _weather_index: int:
	get: return _svc_presentation._weather_index
	set(v): _svc_presentation._weather_index = v
var _fixture_lighting: FixtureLighting:
	get: return _svc_presentation._fixture_lighting
	set(v): _svc_presentation._fixture_lighting = v
var _fixture_solar_deg: float:
	get: return _svc_presentation._fixture_solar_deg
	set(v): _svc_presentation._fixture_solar_deg = v

# --- Owned by world_diagnostics.gd ---

var _perf_telemetry_v2: Node:
	get: return _svc_diagnostics._perf_telemetry_v2
	set(v): _svc_diagnostics._perf_telemetry_v2 = v
var _using_v04_perf_telemetry: bool:
	get: return _svc_diagnostics._using_v04_perf_telemetry
	set(v): _svc_diagnostics._using_v04_perf_telemetry = v

# ==============================================================================
# Core Scene Lifecycle & Service Orchestration
# ==============================================================================

func _ready() -> void:
	_svc_bootstrap.begin_boot_profiling()
	var m_svc: Dictionary = _svc_bootstrap.start_boot_phase()
	_is_headless = OS.has_feature("headless") or DisplayServer.get_name() == "headless"
	_player_input_enabled = false
	_v5_init_order_trace.clear()

	# Step 1 (Frozen Order): Resolve world generator version BEFORE building terrain or city.
	if bool(_launch_config.get("load_save", false)) and FileAccess.file_exists(_save_path):
		var peeked: Dictionary = _peek_save_header(_save_path)
		if bool(peeked.get("ok", false)):
			_landforms_r6 = bool(peeked.get("landforms_r6", _landforms_r6))
			_studio_embarked = bool(peeked.get("studio_embark", _studio_embarked))
			var peek_gv: int = int(peeked.get("generatorVersion", LEGACY_GENERATOR_VERSION))
			if peek_gv == LEGACY_GENERATOR_VERSION or peek_gv == DEFAULT_GENERATOR_VERSION:
				_generator_version = peek_gv
			var peek_seed: int = int(peeked.get("world_seed", 0))
			if peek_seed > 0:
				_world_seed = peek_seed
				_world_seed_id = str(peeked.get("world_seed_id", "cinder_crown_%d" % _world_seed))

	# Step 2: Configure & activate all 11 single-owner WorldServices under a dedicated root.
	_services_root = Node3D.new()
	_services_root.name = "WorldServicesRoot"
	add_child(_services_root)

	_world_context = WorldContextScript.new()
	_world_context.world_host = self
	_world_context.world_root = _services_root
	_world_context.world_seed = _world_seed
	_world_context.world_seed_id = _world_seed_id
	_world_context.generator_version = _generator_version
	_world_context.quality_tier = _quality_tier
	_world_context.is_headless = _is_headless
	var merged_launch: Dictionary = _launch_config.duplicate(true)
	merged_launch["selected_character_id"] = _selected_character_id
	merged_launch["save_path"] = _save_path
	merged_launch["visual_style_preset"] = _v7_style_preset_code
	_world_context.launch_config = merged_launch
	_world_service_registry.configure_all(_world_context)
	_world_service_registry.activate_all()

	_v5_init_order_trace.append("generator_version_resolved:%d" % _generator_version)
	_svc_bootstrap.end_boot_phase("0a_services_configure_activate", m_svc)
	_mount_boot_loading_overlay()

	var m_rt: Dictionary = _svc_bootstrap.start_boot_phase()
	_init_authoritative_runtime()
	_fixture_lighting = FixtureLighting.new()
	_fixture_lighting.name = "SeedFixtureLighting"
	add_child(_fixture_lighting)
	_native_visibility = NativeVisibility.new()
	_native_visibility.name = "SeedNativeVisibility"
	add_child(_native_visibility)
	_svc_bootstrap.end_boot_phase("0b_authoritative_runtime", m_rt)
	_set_boot_overlay_progress(0.14)
	_init_world_and_ecology()
	_set_boot_overlay_progress(0.84)
	var m_atmo: Dictionary = _svc_bootstrap.start_boot_phase()
	_init_atmosphere_and_vfx()
	_svc_bootstrap.end_boot_phase("4a_atmosphere_and_vfx", m_atmo)
	var m_hydro: Dictionary = _svc_bootstrap.start_boot_phase()
	_init_hydro_mill_systems()
	_init_instant_combat_and_focus_fx()
	_svc_bootstrap.end_boot_phase("4b_hydro_mill_and_combat_fx", m_hydro)
	var m_hud: Dictionary = _svc_bootstrap.start_boot_phase()
	_wire_player_and_hud()
	_svc_bootstrap.end_boot_phase("4c_wire_player_and_hud", m_hud)
	if not _svc_bootstrap.is_progressive_boot_active():
		var m_v04: Dictionary = _svc_bootstrap.start_boot_phase()
		_init_v04_subsystems()
		_svc_bootstrap.end_boot_phase("4d_init_v04_subsystems", m_v04)
	var m_c2: Dictionary = _svc_bootstrap.start_boot_phase()
	_finalize_character_v2_boot()
	if not _svc_bootstrap.is_progressive_boot_active():
		_init_hunt_runtime()
	_refresh_interaction_magnet_pool()
	if is_instance_valid(hud):
		hud.bind_event_sources(self)
	_svc_bootstrap.end_boot_phase("4e_char_v2_hunt_magnet", m_c2)
	_set_boot_overlay_progress(0.94)
	var m_qt: Dictionary = _svc_bootstrap.start_boot_phase()
	set_quality_tier(_quality_tier)
	if _svc_bootstrap.is_progressive_boot_active() and not _svc_bootstrap.is_boot_converged() and _hydrator != null:
		# Frame-1 set_quality_tier() resets hydrator LRU back to steady-state 512 MiB;
		# preserve mid-boot dedup headroom until post-dresser convergence restores exact tier caps!
		if _hydrator.has_method("set_lru_capacity"):
			_hydrator.call("set_lru_capacity", maxi(384, int(_hydrator.call("get_lru_capacity"))))
		if _hydrator.has_method("set_lru_vram_budget_mb") and _hydrator.has_method("get_lru_vram_budget_bytes"):
			var tier_vram_mb: float = float(_hydrator.call("get_lru_vram_budget_bytes")) / 1048576.0
			_hydrator.call("set_lru_vram_budget_mb", maxf(2400.0, tier_vram_mb))
	_svc_bootstrap.end_boot_phase("5a_set_quality_tier", m_qt)

	var vp: Viewport = get_viewport()
	if vp != null and not vp.size_changed.is_connected(_on_viewport_size_changed):
		vp.size_changed.connect(_on_viewport_size_changed)

	if not tree_exiting.is_connected(cleanup):
		tree_exiting.connect(cleanup)

	var m_sp: Dictionary = _svc_bootstrap.start_boot_phase()
	if bool(_launch_config.get("load_save", false)):
		var load_res: Dictionary = quick_load(_save_path)
		if not bool(load_res.get("ok", false)):
			_svc_bootstrap.apply_initial_spawn_placement()
			if hud != null:
				hud.show_toast("未找到有效存档, 已启动全新世界")
	else:
		_svc_bootstrap.apply_initial_spawn_placement()
	_v5_init_order_trace.append("quests_characters_edits_restored")
	_svc_bootstrap.end_boot_phase("5b_initial_spawn_placement", m_sp)

	var m_v5f: Dictionary = _svc_bootstrap.start_boot_phase()
	if _v5_relief_active:
		_v5_aerial_cache_dirty = true
		_sync_v5_aerial_atmosphere(true)
		_sync_live_visual_focus_from_player(true)
		if _v7_style_preset_code != V07_DEFAULT_STYLE_PRESET:
			apply_visual_style_preset(_v7_style_preset_code)

	if hud != null and is_instance_valid(hud):
		var rust_bi: Dictionary = _svc_bootstrap.get_rust_build_info()
		if not bool(rust_bi.get("is_optimized", true)):
			hud.show_toast("警告: Rust GDExtension 为 opt-level=0 未优化构建，请用低内存 Release 重编!", 8.0)

	# Release one-off boot PackedScenes already mounted in SceneTree to cap steady-state RAM.
	# In progressive mode, defer LRU trim until full convergence (5d) so deferred 2h/3b/3e reuse cached scenes!
	if not _svc_bootstrap.is_progressive_boot_active():
		if _hydrator != null and _hydrator.has_method("trim_lru_to"):
			_hydrator.call("trim_lru_to", 48)
		StudioStageCosmeticsScript.release_non_essential_parts_cache()

	_refresh_hud_panels()
	_update_environment_and_buffs(0.0)
	_player_input_enabled = true
	_svc_clock.mark_ready_frame()
	_v5_init_order_trace.append("player_input_enabled")
	_set_boot_overlay_progress(1.0)
	_dismiss_boot_loading_overlay(_is_headless)
	_svc_bootstrap.end_boot_phase("5c_aerial_ground_hud_finalize", m_v5f)
	_svc_bootstrap.finish_boot_profiling()

	_maybe_autostart_direct_visual_tour_v7()


func _resolve_boot_location_title() -> String:
	var raw_title: String = str(_launch_config.get("loading_location_title", "")).strip_edges()
	if not raw_title.is_empty():
		return raw_title
	return "灰港"


func _mount_boot_loading_overlay() -> void:
	if _boot_loading_overlay != null and is_instance_valid(_boot_loading_overlay):
		return
	var inst: Variant = BootLoadingOverlayScript.new()
	if inst is CanvasLayer:
		_boot_loading_overlay = inst as CanvasLayer
		add_child(_boot_loading_overlay)
		if _boot_loading_overlay.has_method("show_loading"):
			_boot_loading_overlay.call("show_loading", _resolve_boot_location_title(), 0.08)


func _set_boot_overlay_progress(progress_01: float) -> void:
	if _boot_loading_overlay != null and is_instance_valid(_boot_loading_overlay) and _boot_loading_overlay.has_method("set_progress"):
		_boot_loading_overlay.call("set_progress", progress_01)


func _dismiss_boot_loading_overlay(immediate: bool = false) -> void:
	if _boot_loading_overlay != null and is_instance_valid(_boot_loading_overlay) and _boot_loading_overlay.has_method("dismiss"):
		_boot_loading_overlay.call("dismiss", immediate)


func get_boot_loading_overlay() -> CanvasLayer:
	return _boot_loading_overlay


func is_boot_converged() -> bool:
	return _svc_bootstrap.is_boot_converged()


func get_boot_streaming_progress() -> float:
	return _svc_bootstrap.get_boot_streaming_progress()


func get_boot_streaming_status() -> Dictionary:
	return _svc_bootstrap.get_boot_streaming_status()


func flush_pending_boot_work() -> Dictionary:
	return _svc_bootstrap.flush_pending_boot_work()


func _init_hunt_runtime() -> void:
	if _hunt != null and is_instance_valid(_hunt):
		return
	_hunt = HuntRuntime.new()
	_hunt.name = "HuntRuntime"
	add_child(_hunt)
	_hunt.bind(self)


func _exit_tree() -> void:
	cleanup()


func cleanup() -> void:
	if _cleaned_up:
		return
	_cleaned_up = true

	var vp: Viewport = get_viewport()
	if vp != null and vp.size_changed.is_connected(_on_viewport_size_changed):
		vp.size_changed.disconnect(_on_viewport_size_changed)

	_disconnect_signals()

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

	_mounted_wilderness_stamp_chunks.clear()
	_last_wilderness_stamp_sync_sig = -1
	if _world_service_registry != null:
		_world_service_registry.shutdown_all()

	if _boot_loading_overlay != null and is_instance_valid(_boot_loading_overlay):
		if _boot_loading_overlay.has_method("cleanup"):
			_boot_loading_overlay.call("cleanup")
		if _boot_loading_overlay.get_parent() != null:
			_boot_loading_overlay.get_parent().remove_child(_boot_loading_overlay)
		_boot_loading_overlay.free()
	_boot_loading_overlay = null

	if _services_root != null and is_instance_valid(_services_root):
		if _services_root.get_parent() != null:
			_services_root.get_parent().remove_child(_services_root)
		_services_root.free()
	_services_root = null
	_world_context = null

	# Clear secondary per-subsystem hydrator caches so zero PackedScene/Texture refs linger on exit.
	if player != null and is_instance_valid(player):
		var fp_hyd: Variant = player.get("_fp_hydrator")
		if fp_hyd is RefCounted and fp_hyd.has_method("clear_cache"):
			fp_hyd.call("clear_cache")
	if _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync):
		var ws_owns: Variant = _wardrobe_1p_sync.get("_owns_hydrator")
		if ws_owns == null or bool(ws_owns):
			var ws_hyd: Variant = _wardrobe_1p_sync.get("_hydrator")
			if ws_hyd is RefCounted and ws_hyd.has_method("clear_cache"):
				ws_hyd.call("clear_cache")
	if _dungeon_delve != null and is_instance_valid(_dungeon_delve):
		var dd_hyd: Variant = _dungeon_delve.get("_internal_hydrator")
		if dd_hyd is RefCounted and dd_hyd.has_method("clear_cache"):
			dd_hyd.call("clear_cache")
	if waterwheel_rig != null and is_instance_valid(waterwheel_rig):
		var ww_hyd: Variant = waterwheel_rig.get("_hydrator")
		if ww_hyd is RefCounted and ww_hyd.has_method("clear_cache"):
			ww_hyd.call("clear_cache")
	if bucket_controller != null and is_instance_valid(bucket_controller):
		var bk_hyd: Variant = bucket_controller.get("_hydrator")
		if bk_hyd is RefCounted and bk_hyd.has_method("clear_cache"):
			bk_hyd.call("clear_cache")

	# Release static GPU/resource/index caches so clean exit leaves 0 leaked RIDs/ObjectDB instances.
	_release_all_static_caches()


static func _release_all_static_caches() -> void:
	SeedAssetHydrator.clear_static_cache()
	SeedCityCompositionRuntime.clear_static_cache()
	GroundContacts.clear_static_cache()
	PatchStream.clear_static_cache()
	WildernessComposition.clear_static_cache()
	SeedWorldAssetPool.clear_static_cache()
	StudioSites.clear_static_cache()
	SeedMountainCity.clear_v6_asset_cache()
	SeedArcadeBuilder.clear_static_cache()
	V5FrontageRuntime.clear_static_cache()
	SeedWorldStream.clear_static_cache()
	SeedPlinthBuilder.clear_static_cache()
	SeedAtlasIconHelper.clear_static_cache()
	AvatarRig.clear_static_cache()
	V5PlazaRuntime.clear_static_cache()
	SeedTerracePlan.clear_static_cache()
	SeedTerrainStreamer.TERRAIN_SCATTER_LIBRARY.clear_static_cache()
	SeedWardrobeRuntime.clear_static_cache()
	SeedLightingFrame.clear_static_cache()
	GroundMaterialScript.release()
	SurfaceArrayLoaderScript.release_shared()
	VesselFillSpineScript.release_static_caches()
	CityDresserScript.clear_static_cache()
	MicroLandscapeRuntimeScript.clear_static_cache()
	ReliefSkylineScript.clear_static_cache()
	CreatureAnimatorScript.clear_static_cache()
	HabitatRenderer.clear_static_cache()
	PropDresserScript.clear_static_cache()
	CapitalMasterplanLoaderScript.clear_static_cache()
	NpcEcologyRuntimeScript.clear_static_cache()
	EcotoneLayoutScript.clear_static_cache()
	SurfacePatchStreamerScript.clear_static_cache()
	FreeportPlayerThemeScript.clear_static_cache()
	LocalDetailScript.clear_stamp_cache()
	SeedModularSpanAssembler.release_span_catalog()
	SeedModularSpanAssembler.release_modular_snap_kits()
	SeedWaterDomainRenderer.clear_static_cache()
	WorldQuestService.clear_static_cache()
	SeedNpcOutfitScript.clear_static_cache()
	StudioStageCosmeticsScript.release_non_essential_parts_cache()
	StudioStageCosmeticsScript.clear_static_cache()
	if ResourceLoader.exists(V04_WARDROBE_SYNC_PATH):
		var ws_script: Resource = ResourceLoader.load(V04_WARDROBE_SYNC_PATH)
		if ws_script != null and ws_script.has_method("clear_static_cache"):
			ws_script.call("clear_static_cache")


func _input(event: InputEvent) -> void:
	_svc_presentation.handle_input(event)


func _physics_process(delta: float) -> void:
	if _cleaned_up or _world_paused:
		return
	if is_instance_valid(_combat_ecology_loop):
		_combat_ecology_loop.call("step_weapon_actions", delta)

	var live_tick: int = _svc_clock.step_runtime_sim_ms(delta, _runtime_node)

	# Animate sluice gate cleanly in anchor-local space (zero Jolt drift)
	if sluice_gate != null and hydro_anchor != null:
		var target_y: float = _sluice_open_y if _sluice_open else _sluice_closed_y
		if sluice_gate.global_position.distance_to(hydro_anchor.global_position) > 15.0:
			var was_s: bool = sluice_gate.sync_to_physics
			sluice_gate.sync_to_physics = false
			sluice_gate.position = Vector3(SLUICE_LOCAL_X, target_y, SLUICE_LOCAL_Z)
			if sluice_gate.get_rid().is_valid():
				PhysicsServer3D.body_set_state(sluice_gate.get_rid(), PhysicsServer3D.BODY_STATE_TRANSFORM, sluice_gate.global_transform)
			sluice_gate.sync_to_physics = was_s
		else:
			var next_y: float = lerpf(sluice_gate.position.y, target_y, clampf(delta * 7.5, 0.0, 1.0))
			sluice_gate.position = Vector3(SLUICE_LOCAL_X, next_y, SLUICE_LOCAL_Z)

	# Guard BucketController against pre-_ready Jolt AnimatableBody3D snap-back
	if bucket_controller != null and hydro_anchor != null:
		if bucket_controller.global_position.distance_to(hydro_anchor.global_position) > 15.0:
			var target_bpos: Vector3 = bucket_controller.rest_position
			if bucket_controller.current_mode == BucketController.BucketMode.UNDER_WATERFALL:
				target_bpos = bucket_controller.waterfall_catch_position
			elif bucket_controller.current_mode == BucketController.BucketMode.CARRY_OVER_TROUGH or bucket_controller.current_mode == BucketController.BucketMode.POURING_INTO_TROUGH:
				target_bpos = bucket_controller.carry_over_trough_position
			bucket_controller.sync_to_physics = false
			bucket_controller.set_pose_immediate(target_bpos, bucket_controller.rotation)
			bucket_controller.release_manual_pose_override()

	_step_hydro_mill_physics(delta)

	if _destruction_fire != null and is_instance_valid(_destruction_fire) and _destruction_fire.has_method("step_runtime"):
		var w_id: String = str(WEATHER_MODES[_weather_index]["id"])
		var wind_v: Vector3 = _get_active_wind_vector(w_id)
		var p_pos_phys: Vector3 = player.global_position if player != null else Vector3.ZERO
		_destruction_fire.call("step_runtime", delta, w_id, wind_v, p_pos_phys, _runtime_node)

	if _mana < _max_mana:
		_mana = minf(_max_mana, _mana + 7.5 * delta)
	if _active_buffs.has("well_fed") and player != null:
		player.restore_vitals(1.8 * delta, 4.5 * delta)

	if _world_service_registry != null and _world_service_registry.is_activated():
		_last_service_tick = maxi(_last_service_tick + 1, live_tick)
		_world_service_registry.tick_simulation_all(_last_service_tick)


func _process(delta: float) -> void:
	if _cleaned_up:
		return
	if not _svc_bootstrap.is_boot_converged():
		_svc_bootstrap.step_progressive_boot(WorldBootstrap.PROGRESSIVE_BOOT_FRAME_BUDGET_MS)
	if _v7_visual_tour_active and _v7_native_capture != null and not _v7_visual_tour_external_poll:
		poll_visual_tour_v7()
	if _world_paused:
		return

	var cur_proc_frame: int = Engine.get_process_frames()
	var day_phase: float = _svc_clock.advance_frame_clock(delta, _v7_visual_tour_active)
	if atmo_ctrl != null and cur_proc_frame != _ready_process_frame and not _v7_visual_tour_active and not _v7_style_override_active:
		var need_atmo_check: bool = (
			_last_atmo_sun_elev_deg < -900.0
			or _weather_index != _last_atmo_weather_index
			or _quality_tier != _last_atmo_quality_tier
			or _last_atmo_checked_day_phase < 0.0
			or absf(day_phase - _last_atmo_checked_day_phase) >= 0.00015
		)
		if need_atmo_check:
			_last_atmo_checked_day_phase = day_phase
			var tod_h_now: float = fposmod(day_phase * 24.0, 24.0)
			var cur_elev_deg: float = rad_to_deg(SeedLightingFrame.compute_solar_elevation_rad_from_hour(tod_h_now))
			var cur_preset_id: String = SeedLightingFrame.resolve_preset_id(tod_h_now, _build_current_weather_state())
			if (
				_last_atmo_sun_elev_deg < -900.0
				or absf(cur_elev_deg - _last_atmo_sun_elev_deg) >= 0.15
				or cur_preset_id != _last_atmo_preset_id
				or _weather_index != _last_atmo_weather_index
				or _quality_tier != _last_atmo_quality_tier
			):
				atmo_ctrl.set_time_of_day(day_phase)
				_last_atmo_sun_elev_deg = cur_elev_deg
				_last_atmo_preset_id = cur_preset_id
				_last_atmo_weather_index = _weather_index
				_last_atmo_quality_tier = _quality_tier
	if _compositor_effect != null and sun_light != null:
		_compositor_effect.sun_direction = sun_light.global_transform.basis.z.normalized()

	_update_night_glow(day_phase)
	_step_ambient_vfx(delta)
	_step_v02_subsystems(delta, day_phase)
	_step_hero_animation_and_cloth(delta)
	_step_combat_and_focus_fx(delta)
	_step_track_a3_and_fallback_creatures(delta)
	_step_audio_and_footsteps(delta)
	_step_dungeon_delve(delta)
	_step_society_schedules(delta)
	var boot_ready_for_bg_stream: bool = _svc_bootstrap.is_boot_converged()
	if is_instance_valid(player):
		if boot_ready_for_bg_stream and is_instance_valid(_surface_patches):
			_surface_patches.update_focus(player.global_position, _quality_tier)
		if _studio_sites.entered(player.global_position) and is_instance_valid(hud) and not _is_in_dungeon():
			hud.show_toast("[F4] 使用魔镜", 2.4)
	if boot_ready_for_bg_stream:
		_step_prop_dresser_and_wilderness(delta)
	_step_lock_on_hud()
	_update_environment_and_buffs(delta)
	_update_hud_live()

	if _world_service_registry != null and _world_service_registry.is_activated():
		_world_service_registry.present_all(delta)


# ==============================================================================
# Thin Backward-Compatible Delegating Adapters
# ==============================================================================


func configure_launch(opts: Dictionary) -> void:
	_svc_bootstrap.configure_launch(opts)

func _init_authoritative_runtime() -> void:
	_svc_bootstrap.init_authoritative_runtime()

func _open_runtime_world() -> void:
	_svc_bootstrap.open_runtime_world()

func _init_atmosphere_and_vfx() -> void:
	_svc_presentation.init_atmosphere_and_vfx()

func _init_hydro_mill_systems() -> void:
	_svc_interaction.init_hydro_mill_systems()

func _setup_compositor_effect() -> void:
	_svc_presentation.setup_compositor_effect()

func _teardown_compositor_effect() -> void:
	_svc_presentation.teardown_compositor_effect()

func _make_sculpted_masonry_material() -> Material:
	return _svc_interaction._make_sculpted_masonry_material()

func _build_empty_stone_trough_and_canal() -> void:
	_svc_interaction.build_empty_stone_trough_and_canal()

func _build_sculpted_bucket_support_bench(parent_node: Node3D, masonry_mat: Material) -> void:
	_svc_interaction.build_sculpted_bucket_support_bench(parent_node, masonry_mat)

func _spawn_interactive_hinged_door(
	parent_node: Node3D,
	door_id: String,
	label_zh: String,
	local_pos: Vector3,
	base_rot_y_deg: float
) -> void:
	_svc_interaction.spawn_interactive_hinged_door(parent_node, door_id, label_zh, local_pos, base_rot_y_deg)

func _spawn_dynamic_crates() -> void:
	_svc_interaction.spawn_dynamic_crates()

func _init_instant_combat_and_focus_fx() -> void:
	_svc_combat.init_instant_combat_and_focus_fx()

func _build_crescent_arc_mesh(r_inner: float, r_outer: float, segments: int) -> ArrayMesh:
	return _svc_combat._build_crescent_arc_mesh(r_inner, r_outer, segments)

func _build_ring_mesh(r_inner: float, r_outer: float, segments: int) -> ArrayMesh:
	return _svc_combat._build_ring_mesh(r_inner, r_outer, segments)

func _trigger_swing_arc_fx(origin: Vector3, forward: Vector3) -> void:
	_svc_combat.trigger_swing_arc_fx(origin, forward)

func _trigger_spell_flash_fx(world_pos: Vector3, element: String) -> void:
	_svc_combat.trigger_spell_flash_fx(world_pos, element)

func _step_combat_and_focus_fx(delta: float) -> void:
	_svc_combat.step_combat_and_focus_fx(delta)

func _init_world_and_ecology() -> void:
	_svc_bootstrap.init_world_and_ecology()

func _init_world_v4_legacy_order() -> Variant:
	return _svc_bootstrap.init_world_v4_legacy_order()

func _init_world_v5_relief_frozen_order() -> Variant:
	return _svc_bootstrap.init_world_v5_relief_frozen_order()

func _load_and_validate_relief_v5_plan(plan_path: String) -> Dictionary:
	return _svc_bootstrap.load_and_validate_relief_v5_plan(plan_path)

func _compute_legacy_site_plan_digest() -> String:
	return _svc_bootstrap.compute_legacy_site_plan_digest()

func _init_shared_rust_relief_context_v5() -> bool:
	return _svc_bootstrap.init_shared_rust_relief_context_v5()

func _init_v5_micro_landscape_habitat(support_fn: Callable) -> void:
	_svc_streaming.init_v5_micro_landscape_habitat(support_fn)

func _ensure_city_navigation_v5() -> void:
	_svc_streaming.ensure_city_navigation_v5()

func _protect_citadel_skyline_landmarks() -> void:
	_svc_streaming.protect_citadel_skyline_landmarks()

func _init_relief_v5_terrain_and_horizon() -> void:
	_svc_streaming.init_relief_v5_terrain_and_horizon()

func sample_relief_support_v5(x: float, y: float, z: float, max_drop_m: float = 24.0, clearance_m: float = 2.0) -> Dictionary:
	return _svc_bootstrap.sample_relief_support_v5(x, y, z, max_drop_m, clearance_m)

func _build_current_weather_state() -> Dictionary:
	return _svc_presentation.build_current_weather_state()

func _record_atmo_quantized_state(day_phase: float) -> void:
	_svc_presentation.record_atmo_quantized_state(day_phase)

func _sync_v5_aerial_atmosphere(_force: bool = false) -> Dictionary:
	return _svc_presentation.sync_v5_aerial_atmosphere(_force)

func _sync_v5_aerial_atmosphere_runtime_fast() -> void:
	_svc_presentation.sync_v5_aerial_atmosphere_runtime_fast()

func _publish_environment_frame(frame: Dictionary, report: Dictionary = {}) -> Dictionary:
	return _svc_presentation.publish_environment_frame(frame, report)

func update_fixture_viewer(viewer: Vector3) -> void:
	_svc_presentation.update_fixture_viewer(viewer)

func get_fixture_lighting_status() -> Dictionary:
	return _svc_presentation.get_fixture_lighting_status()

func _bind_ground_exclusions() -> void:
	_svc_streaming.bind_ground_exclusions()

func _init_track_b4_terrain_streamer() -> void:
	_svc_streaming.init_track_b4_terrain_streamer()

func _init_track_b6_audio_director() -> void:
	_svc_presentation.init_track_b6_audio_director()

func _init_track_b7_dungeon_delve() -> void:
	_svc_interaction.init_track_b7_dungeon_delve()

func _init_track_b8_destruction_and_economy() -> void:
	_svc_combat.init_destruction_fire()
	_svc_society.init_station_economy()

func _init_track_b9_society_director() -> void:
	_svc_society.init_society_director()

func _collect_non_wilds_capital_masks() -> Array:
	return _svc_streaming.collect_non_wilds_capital_masks()

func _init_v02_micro_landscape() -> void:
	_svc_streaming.init_v02_micro_landscape()

func _collect_v5_wilderness_capital_masks() -> Array:
	return _svc_streaming.collect_v5_wilderness_capital_masks()

func _attach_v5_micro_landscape_dioramas(support_fn: Callable) -> void:
	_svc_streaming.attach_v5_micro_landscape_dioramas(support_fn)

func _apply_micro_landscape_shadow_and_vis_budget(viewer_pos: Vector3) -> void:
	_svc_streaming.apply_micro_landscape_shadow_and_vis_budget(viewer_pos)

func _set_shadow_and_vis_recursive(
	node: Node,
	cast_mode: GeometryInstance3D.ShadowCastingSetting,
	vis_end_m: float,
	vis_margin_m: float
) -> void:
	_svc_streaming.set_shadow_and_vis_recursive(node, cast_mode, vis_end_m, vis_margin_m)

func _init_v02_subsystem_hub() -> void:
	_svc_bootstrap.init_v02_subsystem_hub()

func _init_v02_world_pack_sdk() -> void:
	_svc_bootstrap.init_v02_world_pack_sdk()

func _make_fluid_field_texture(fill_color: Color) -> ImageTexture:
	return _svc_presentation.make_fluid_field_texture(fill_color)

func _ensure_harbor_water_material() -> ShaderMaterial:
	return _svc_presentation.ensure_harbor_water_material()

func _init_v02_water_weather_and_vessel() -> void:
	_svc_presentation.init_v02_water_weather_and_vessel()

func _init_v04_subsystems() -> void:
	_svc_bootstrap.init_v04_subsystems()

func _map_weather_id_to_v2(weather_id: String) -> String:
	return _svc_presentation.map_weather_id_to_v2(weather_id)

func toggle_water_render_style() -> int:
	return _svc_presentation.toggle_water_render_style()

func trigger_anomalous_weather_event(mode_name: String, event_id: String = "evt_manual_anomaly", duration_s: float = 120.0) -> Dictionary:
	return _svc_presentation.trigger_anomalous_weather_event(mode_name, event_id, duration_s)

func cycle_anomalous_weather_event() -> Dictionary:
	return _svc_presentation.cycle_anomalous_weather_event()

func _build_npc_station_anchors() -> void:
	_svc_society.build_npc_station_anchors()

func _play_sfx(cue_id: String, world_pos: Vector3 = Vector3.ZERO, pitch_jitter: float = 0.08) -> void:
	_svc_presentation.play_sfx(cue_id, world_pos, pitch_jitter)

func _align_hydro_mill_anchor_to_world(layout: Dictionary) -> void:
	_svc_interaction.align_hydro_mill_anchor_to_world(layout)

func get_hydro_alignment_diagnostics() -> Dictionary:
	return _svc_diagnostics.get_hydro_alignment_diagnostics()

func _normalize_race_id(raw_id: String) -> String:
	return _svc_character.normalize_race_id(raw_id)

func _get_race_spec(race_id: String) -> Dictionary:
	return _svc_character.get_race_spec(race_id)

func get_playable_races() -> Array[Dictionary]:
	return _svc_character.get_playable_races()

func get_active_race_info() -> Dictionary:
	return _svc_character.get_active_race_info()

func get_hero_wearable_count() -> int:
	return _svc_character.get_hero_wearable_count()

func switch_playable_race(race_id: String) -> Dictionary:
	return _svc_character.switch_playable_race(race_id)

func cycle_playable_race() -> Dictionary:
	return _svc_character.cycle_playable_race()

func _hydrate_player_voxel_avatar() -> void:
	_svc_character.hydrate_player_voxel_avatar()

func _init_hero_xpbd_cloth() -> void:
	_svc_character.init_hero_xpbd_cloth()

func _fit_starter_voxel_garments(
	hero_node: Node3D,
	fitter: WearableFitter,
	race: Dictionary,
	archetype: String
) -> void:
	_svc_character._fit_starter_voxel_garments(hero_node, fitter, race, archetype)

func _make_voxel_garment_piece(
	piece_name: String,
	dims: Vector3,
	base_col: Color,
	accent_col: Color = Color(0.0, 0.0, 0.0, 0.0)
) -> Node3D:
	return _svc_character._make_voxel_garment_piece(piece_name, dims, base_col, accent_col)

func _append_garment_box(st: SurfaceTool, center: Vector3, sz: Vector3, col: Color) -> void:
	_svc_character._append_garment_box(st, center, sz, col)

func _emit_garment_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
	_svc_character._emit_garment_quad(st, a, b, c, d, col)

func _get_district_pos(district_id: String, default_pos: Vector3) -> Vector3:
	return _svc_streaming.get_district_pos(district_id, default_pos)

func _merge_world_stream_districts(layout: Variant) -> void:
	_svc_streaming.merge_world_stream_districts(layout)

func _build_standalone_capital_and_districts() -> void:
	_svc_streaming.build_standalone_capital_and_districts()

func _spawn_brazier(parent_node: Node3D, spec: Dictionary) -> void:
	_svc_combat.spawn_brazier(parent_node, spec)

func _build_standalone_npcs_and_creatures() -> void:
	_svc_combat.build_standalone_npcs_and_creatures()

func _load_sample_glb(entry_id: String) -> Node3D:
	return _svc_combat.load_sample_glb(entry_id)

func _attach_interactable(
	parent_node: Node3D,
	interact_id: String,
	interact_kind: String,
	interact_label: String,
	interact_hint: String,
	box_size: Vector3
) -> void:
	_svc_interaction.attach_interactable(parent_node, interact_id, interact_kind, interact_label, interact_hint, box_size)

func _refresh_interaction_magnet_pool() -> void:
	_svc_interaction.refresh_interaction_magnet_pool()

func _wire_player_and_hud() -> void:
	_svc_presentation.wire_player_and_hud()

func _disconnect_signals() -> void:
	_svc_presentation.disconnect_signals()

func _handle_key_shortcut(keycode: Key) -> bool:
	return _svc_presentation.handle_key_shortcut(keycode)

func _set_cursor_locked(locked: bool) -> void:
	_svc_presentation.set_cursor_locked(locked)

func _step_hydro_mill_physics(delta: float) -> void:
	_svc_interaction.step_hydro_mill_physics(delta)

func _sync_mill_state_from_rust() -> Dictionary:
	return _svc_interaction.sync_mill_state_from_rust()

func _apply_authoritative_mill_telemetry(st: Dictionary, emit_production_fx: bool) -> void:
	_svc_interaction.apply_authoritative_mill_telemetry(st, emit_production_fx)

func _update_trough_water_visual(trough_liters: float) -> void:
	_svc_interaction.update_trough_water_visual(trough_liters)

func _sync_mill_quest_entry(st: Dictionary) -> void:
	_svc_quest.sync_mill_quest_entry(st)

func get_authoritative_mill_state() -> Dictionary:
	return _svc_interaction.sync_mill_state_from_rust()

func mill_accept_contract() -> Dictionary:
	return _svc_quest.mill_accept_contract()

func mill_settle_contract() -> Dictionary:
	return _svc_quest.mill_settle_contract()

func mill_step_authoritative(dt_sec: float) -> Dictionary:
	return _svc_interaction.mill_step_authoritative(dt_sec)

func mill_scoop_water(liters: float = 6.0) -> Dictionary:
	return _svc_interaction.mill_scoop_water(liters)

func mill_pour_trough(liters: float = 6.0) -> Dictionary:
	return _svc_interaction.mill_pour_trough(liters)

func _step_hero_animation_and_cloth(delta: float) -> void:
	_svc_character.step_hero_animation_and_cloth(delta)

func _is_alpine_sky_position(pos: Vector3) -> bool:
	return _svc_presentation.is_alpine_sky_position(pos)

func _step_v02_subsystems(delta: float, day_phase: float) -> void:
	_svc_presentation.step_v02_subsystems(delta, day_phase)

func _update_night_glow(day_phase: float) -> void:
	_svc_presentation.update_night_glow(day_phase)

func _step_ambient_vfx(delta: float) -> void:
	_svc_presentation.step_ambient_vfx(delta)

func _step_track_a3_and_fallback_creatures(delta: float) -> void:
	_svc_presentation.step_track_a3_and_fallback_creatures(delta)

func _get_active_wind_vector(weather_id: String) -> Vector3:
	return _svc_presentation.get_active_wind_vector(weather_id)

func _is_indoors() -> bool:
	return _svc_presentation.is_indoors()

func _is_in_dungeon() -> bool:
	return _svc_presentation.is_in_dungeon()

func _step_audio_and_footsteps(delta: float) -> void:
	_svc_presentation.step_audio_and_footsteps(delta)

func _step_dungeon_delve(delta: float) -> void:
	_svc_interaction.step_dungeon_delve(delta)

func _step_society_schedules(delta: float) -> void:
	_svc_society.step_society_schedules(delta)

func apply_relief_edit_v5(edit_dict: Dictionary) -> Dictionary:
	return _svc_interaction.apply_relief_edit_v5(edit_dict)

func apply_terrain_crater_edit(world_pos: Vector3, radius_m: float = 2.6, delta_y: float = -0.45) -> Dictionary:
	return _svc_interaction.apply_terrain_crater_edit(world_pos, radius_m, delta_y)

func enter_deepwell_dungeon(floor_index: int = 1) -> Dictionary:
	return _svc_interaction.enter_deepwell_dungeon(floor_index)

func exit_deepwell_dungeon() -> Dictionary:
	return _svc_interaction.exit_deepwell_dungeon()

func open_world_station(station_type: String) -> Dictionary:
	return _svc_society.open_world_station(station_type)

func execute_station_recipe(recipe_id: String) -> Dictionary:
	return _svc_society.execute_station_recipe(recipe_id)

func execute_market_trade(item_id: String, qty: int, is_buy: bool, district_id: String = "") -> Dictionary:
	return _svc_society.execute_world_market_trade(item_id, qty, is_buy, district_id)

func upgrade_player_estate() -> Dictionary:
	return _svc_society.upgrade_player_estate()

func _map_station_kind(raw_kind: String) -> String:
	return _svc_society.map_station_kind(raw_kind)

func _build_society_world_ctx(extra: Dictionary = {}) -> Dictionary:
	return _svc_society.build_society_world_ctx(extra)

func apply_player_buff(buff_id: String, label: String, duration_s: float, color: Color) -> void:
	_svc_combat.apply_player_buff(buff_id, label, duration_s, color)

func _update_environment_and_buffs(delta: float) -> void:
	_svc_combat.update_environment_and_buffs(delta)

func toggle_combat_lock_on() -> Dictionary:
	return _svc_combat.toggle_combat_lock_on()

func acquire_nearest_hostile_lock(max_range: float = 24.0) -> Dictionary:
	return _svc_combat.acquire_nearest_hostile_lock(max_range)

func release_combat_lock() -> void:
	_svc_combat.release_combat_lock()

func get_lock_on_state() -> Dictionary:
	return _svc_combat.get_lock_on_state()

func _step_lock_on_hud() -> void:
	_svc_combat.step_lock_on_hud()

func _update_hud_live() -> void:
	_svc_presentation.update_hud_live()

func _refresh_hud_panels() -> void:
	_svc_presentation.refresh_hud_panels()
	sync_life_panels_and_party()


func sync_life_panels_and_party() -> Dictionary:
	var companions_synced: int = 0
	if _svc_combat != null and _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop):
		companions_synced = _svc_combat.sync_companions_from_dungeon_party()
	if hud == null or not is_instance_valid(hud):
		return {"ok": false, "reason": "hud_unavailable", "companions_synced": companions_synced}
	var rpg: Node = null
	if _subsystem_hub != null and is_instance_valid(_subsystem_hub) and _subsystem_hub.has_method("get_rpg_progression"):
		var raw_rpg: Variant = _subsystem_hub.call("get_rpg_progression")
		if raw_rpg is Node and is_instance_valid(raw_rpg):
			rpg = raw_rpg as Node
	var factions: Dictionary = _last_society_factions.duplicate(true)
	if factions.is_empty() and _svc_society != null and _svc_society.is_living_society_v2_active():
		var living: SeedLivingSocietyV2 = _svc_society.get_living_society_v2()
		for fid: String in ["harbor_merchants", "iron_anvil_guild", "morningstar_guild", "cinder_garrison"]:
			var standing: int = living.get_faction_standing(fid)
			factions[fid] = {"name_zh": fid, "standing": standing, "tier_zh": "友善" if standing >= 20 else "中立"}
	var applied: Dictionary = {}
	if hud.has_method("sync_life_panels_from_runtime"):
		applied = hud.call(
			"sync_life_panels_from_runtime",
			rpg,
			_station_economy,
			_dungeon_delve,
			factions,
			_inventory,
			"player_hero"
		) as Dictionary
	return {
		"ok": bool(applied.get("ok", true)),
		"companions_synced": companions_synced,
		"life_panels": applied,
	}

func _refresh_field_book() -> void:
	_svc_presentation.refresh_field_book()

func _on_field_book_action(action: Dictionary) -> void:
	_svc_presentation.on_field_book_action(action)

func _eat_travel_ration() -> bool:
	return _svc_presentation.eat_travel_ration()

func select_hotbar_slot(slot_index: int) -> int:
	return _svc_combat.select_hotbar_slot(slot_index)

func trigger_primary_action() -> Dictionary:
	return _svc_combat.trigger_primary_action()

func _apply_destruction_impact(world_pos: Vector3, radius: float, damage: float, element: String) -> Dictionary:
	return _svc_combat.apply_destruction_impact(world_pos, radius, damage, element)

func _submit_canonical_melee_attack(base_dmg: float, did_hit: bool) -> void:
	_svc_combat.submit_canonical_melee_attack(base_dmg, did_hit)

func trigger_alternate_action() -> Dictionary:
	return _svc_combat.trigger_alternate_action()

func trigger_alternate_release() -> Dictionary:
	return _svc_combat.trigger_alternate_release()

func _cast_water_spell(origin: Vector3, forward: Vector3, hit_point: Vector3) -> Dictionary:
	return _svc_combat.cast_water_spell(origin, forward, hit_point)

func _cast_fire_spell(origin: Vector3, forward: Vector3, hit_point: Vector3) -> Dictionary:
	return _svc_combat.cast_fire_spell(origin, forward, hit_point)

func _cast_ice_spell(origin: Vector3, forward: Vector3, hit_point: Vector3) -> Dictionary:
	return _svc_combat.cast_ice_spell(origin, forward, hit_point)

func _check_water_on_braziers(center: Vector3, radius: float) -> int:
	return _svc_combat.check_water_on_braziers(center, radius)

func _check_fire_on_braziers(center: Vector3, radius: float) -> int:
	return _svc_combat.check_fire_on_braziers(center, radius)

func _apply_elemental_hit(origin: Vector3, forward: Vector3, damage: float, element: String) -> Dictionary:
	return _svc_combat.apply_elemental_hit(origin, forward, damage, element)

func _spawn_combat_hit_popups_from_ecology(rdict: Dictionary, default_pos: Vector3, cam: Camera3D) -> void:
	_svc_combat.spawn_combat_hit_popups_from_ecology(rdict, default_pos, cam)

func _reaction_banner_text(raw_reaction: String) -> String:
	return _svc_combat.reaction_banner_text(raw_reaction)

func _color_for_element(element: String) -> Color:
	return _svc_combat.color_for_element(element)

func _handle_interact_key() -> void:
	_svc_interaction.handle_interact_key()

func _present_ecology_interaction(rdict: Dictionary) -> void:
	_svc_interaction.present_ecology_interaction(rdict)

func _on_interacted(meta: Dictionary) -> void:
	_svc_interaction.on_interacted(meta)

func _toggle_interactive_door(door_id: String, meta: Dictionary) -> void:
	_svc_interaction.toggle_interactive_door(door_id, meta)

func _open_interactive_chest(chest_id: String, label: String, wpos: Vector3, meta: Dictionary) -> void:
	_svc_interaction.open_interactive_chest(chest_id, label, wpos, meta)

func _frame_speaker(npc_id: String, position_hint: Vector3 = Vector3.INF) -> void:
	_svc_presentation.frame_speaker(npc_id, position_hint)

func _open_dialogue_for_npc_meta(npc_id: String, kind: String, label: String) -> void:
	_svc_society.open_dialogue_for_npc_meta(npc_id, kind, label)

func choose_society_dialogue_option(npc_id: String, option_id: String, extra_ctx: Dictionary = {}) -> Dictionary:
	return _svc_society.choose_society_dialogue_option(npc_id, option_id, extra_ctx)

func _handle_society_dialogue_result(res: Dictionary) -> void:
	_svc_society.handle_society_dialogue_result(res)

func _on_hud_dialogue_choice(choice_id: String, npc_ctx: Dictionary) -> void:
	_svc_society.on_hud_dialogue_choice(choice_id, npc_ctx)

func set_sluice_open(is_open: bool) -> Dictionary:
	return _svc_interaction.set_world_sluice_open(is_open)

func fast_travel_to(district_id: String) -> Dictionary:
	var res: Dictionary = _svc_streaming.fast_travel_to(district_id)
	if bool(res.get("ok", false)) and _svc_society != null:
		_svc_society.notify_district_visited(str(res.get("district_id", _active_district_id)))
	return res

func cycle_district() -> Dictionary:
	var res: Dictionary = _svc_streaming.cycle_district()
	if bool(res.get("ok", false)) and _svc_society != null:
		_svc_society.notify_district_visited(str(res.get("district_id", _active_district_id)))
	return res

func get_active_district_id() -> String:
	return _svc_streaming.get_active_district_id()

func _place_player_at_district(district_id: String, show_feedback: bool) -> void:
	_svc_streaming.place_player_at_district(district_id, show_feedback)
	if _svc_society != null:
		_svc_society.notify_district_visited(_active_district_id)

func _get_district_label(district_id: String) -> String:
	return _svc_streaming.get_district_label(district_id)

func set_quality_tier(tier: String) -> String:
	return _svc_streaming.apply_quality_tier_to_world(tier)

func cycle_quality_tier() -> String:
	return _svc_streaming.cycle_quality_tier()

func get_quality_tier() -> String:
	return _svc_streaming.get_quality_tier()

func get_world_seed() -> int:
	return _svc_bootstrap.get_world_seed()

func is_terrain_streamer_active() -> bool:
	return _terrain_streamer != null and is_instance_valid(_terrain_streamer)

func set_world_paused(paused_state: bool) -> void:
	_svc_clock.set_world_paused(paused_state, atmo_ctrl, weather_vol, _runtime_node)

func quick_save(custom_path: String = "") -> Dictionary:
	if not is_boot_converged():
		flush_pending_boot_work()
	return _svc_save.quick_save(custom_path)

func quick_load(custom_path: String = "") -> Dictionary:
	if not is_boot_converged():
		flush_pending_boot_work()
	return _svc_save.quick_load(custom_path)

func _restore_regional_position(saved: Vector3, revision: int) -> Vector3:
	return _svc_save.restore_regional_position(saved, revision)

func _peek_save_header(path: String) -> Dictionary:
	return _svc_save.peek_save_header(path)

func _detect_save_generator_version(env: Dictionary) -> int:
	return _svc_save.detect_save_generator_version(env)

func _is_valid_sha256_hex(s: String) -> bool:
	return _svc_save.is_valid_sha256_hex(s)

func _canonicalize_for_digest(v: Variant) -> Variant:
	return _svc_save.canonicalize_for_digest(v)

func _compute_canonical_save_digest(body: Dictionary) -> String:
	return _svc_save.compute_canonical_save_digest(body)

func _normalize_relief_edit_dict(raw_edit: Dictionary) -> Dictionary:
	return _svc_save.normalize_relief_edit_dict(raw_edit)

func _relief_edit_to_rust_arg(canonical: Dictionary) -> Dictionary:
	return _svc_save.relief_edit_to_rust_arg(canonical)

func _edit_intrudes_protected_volumes_gd(center: Vector3, radius_m: float) -> String:
	return _svc_save.edit_intrudes_protected_volumes_gd(center, radius_m)

func _validate_save_candidate(env: Dictionary) -> Dictionary:
	return _svc_save.validate_save_candidate(env)

func _make_rollback_failure(reason: String, detail: String, target_path: String) -> Dictionary:
	return _svc_save.make_rollback_failure(reason, detail, target_path)

func _replay_v5_relief_edits_clean(validated_edits: Array, force_reconfigure: bool = false) -> void:
	_svc_save.replay_v5_relief_edits_clean(validated_edits, force_reconfigure)

func _switch_world_generator_version(target_gen_ver: int, target_seed: int) -> void:
	_svc_bootstrap.switch_world_generator_version(target_gen_ver, target_seed)

func submit_runtime_command(kind: String, body: Dictionary) -> Dictionary:
	return _svc_bootstrap.submit_runtime_command(kind, body)

func get_runtime_command_stats() -> Dictionary:
	return _svc_bootstrap.get_runtime_command_stats()

func get_sim_tick() -> int:
	return _svc_clock.get_live_sim_tick(_runtime_node)

func get_runtime_status() -> Dictionary:
	return _svc_diagnostics.get_runtime_status()

func get_generator_version() -> int:
	return _svc_bootstrap.get_generator_version()

func get_site_plan_version() -> int:
	return _site_plan_version

func get_terrain_plan_digest() -> String:
	return _svc_bootstrap.get_terrain_plan_digest()

func get_terrain_edit_revision() -> int:
	return _svc_bootstrap.get_terrain_edit_revision()

func get_city_layout_revision() -> int:
	return _city_layout_revision

func get_world_gen_node() -> Node:
	return _world_gen_node

func get_v5_horizon() -> Horizon:
	return _v5_horizon

func get_city_navigation() -> Node:
	return _city_navigation

func get_city_composition_runtime() -> SeedCityCompositionRuntime:
	return _city_composition_runtime

func get_catalog_spawner_registry() -> RefCounted:
	return _catalog_spawner_registry

func get_catalog_spawner_summary() -> Dictionary:
	return _catalog_spawner_summary.duplicate(true)

func get_v6_composition_status() -> Dictionary:
	return _svc_diagnostics.get_v6_composition_status()

func get_active_lighting_frame() -> Dictionary:
	return _svc_diagnostics.get_active_lighting_frame()

func get_v5_relief_status() -> Dictionary:
	return _svc_diagnostics.get_v5_relief_status()

func _build_unified_v7_revisions(site_rev: int) -> Dictionary:
	return _svc_streaming.build_unified_v7_revisions(site_rev)

func _build_v7_legacy_water_retirement_targets() -> Array[Dictionary]:
	return _svc_streaming.build_v7_legacy_water_retirement_targets()

func _derive_positive_v7_site_revision_id(rev_dict: Dictionary) -> int:
	return _svc_streaming.derive_positive_v7_site_revision_id(rev_dict)

func _solve_capital_site_v7() -> bool:
	return _svc_streaming.solve_capital_site_v7()

func _tag_v7_unified_revision_subsystems() -> void:
	_svc_streaming.tag_v7_unified_revision_subsystems()

func _verify_v7_subsystem_revisions_aligned() -> Dictionary:
	return _svc_streaming.verify_v7_subsystem_revisions_aligned()

func _normalize_v7_style_preset_code(raw_key: String) -> String:
	return _svc_presentation.normalize_v7_style_preset_code(raw_key)

func _collect_v7_ground_shader_materials() -> Dictionary:
	return _svc_presentation.collect_v7_ground_shader_materials()

func _bind_v7_ground_materials_in_scene(style_code: String) -> Dictionary:
	return _svc_presentation.bind_v7_ground_materials_in_scene(style_code)

func _apply_v7_calibrated_lighting_state(style_code: String, ablation_id: String = "plus_ssil_sdfgi_volfog") -> Dictionary:
	return _svc_presentation.apply_v7_calibrated_lighting_state(style_code, ablation_id)

func apply_visual_style_preset(preset_key: String) -> Dictionary:
	return _svc_presentation.apply_visual_style_preset(preset_key)

func get_active_visual_style_preset() -> String:
	return _v7_style_preset_code

func cycle_visual_style_preset() -> Dictionary:
	return _svc_presentation.cycle_visual_style_preset()

func apply_lighting_ablation(ablation_id: String) -> Dictionary:
	return _svc_presentation.apply_lighting_ablation(ablation_id)

func get_active_lighting_ablation() -> String:
	return _v7_active_ablation_id

func capture_effective_lighting_state() -> Dictionary:
	return _svc_presentation.capture_effective_lighting_state()

func get_lighting_diagnostics_v7() -> Dictionary:
	return _svc_diagnostics.get_lighting_diagnostics_v7()

func _sync_live_visual_focus_from_player(force_update: bool = false) -> void:
	_svc_streaming.sync_live_visual_focus_from_player(force_update)

func request_visual_focus(
	camera_xform: Transform3D,
	fov_y_deg: float = 60.0,
	viewport_size: Vector2i = Vector2i(1280, 720)
) -> void:
	_svc_streaming.request_visual_focus(camera_xform, fov_y_deg, viewport_size)

func has_pending_visual_work() -> bool:
	return _svc_streaming.has_pending_visual_work()

func pump_visual_work(max_commit_ms: float = 2.0) -> Dictionary:
	return _svc_streaming.pump_visual_work(max_commit_ms)

func get_visual_readiness() -> Dictionary:
	return _svc_streaming.get_visual_readiness()

func get_site_revision_v7() -> Dictionary:
	return _svc_streaming.get_site_revision_v7()

func query_bearing_v7(probes: Array) -> Dictionary:
	return _svc_streaming.query_bearing_v7(probes)

func validate_and_prepare_visual_site_v7(site_packet: Dictionary, settings: Dictionary = {}) -> Dictionary:
	return _svc_streaming.validate_and_prepare_visual_site_v7(site_packet, settings)

func build_engineered_city_v7(site_packet: Dictionary = {}) -> Dictionary:
	return _svc_streaming.build_engineered_city_v7(site_packet)

func _refresh_v07_bearing_audit() -> Dictionary:
	return _svc_streaming.refresh_v07_bearing_audit()

func audit_city_bearings_v7() -> Dictionary:
	return _svc_streaming.refresh_v07_bearing_audit().duplicate(true)

func get_locked_hero_cameras_v7() -> Dictionary:
	return SeedCityCompositionRuntime.LOCKED_HERO_CAMERAS.duplicate(true)

func _has_legacy_harbor_plane_nodes() -> bool:
	return _svc_presentation.has_legacy_harbor_plane_nodes()

func _parse_direct_v7_visual_tour_cli_args() -> Dictionary:
	return _svc_presentation.parse_direct_v7_visual_tour_cli_args()

func _maybe_autostart_direct_visual_tour_v7() -> void:
	_svc_presentation.maybe_autostart_direct_visual_tour_v7()

func start_visual_tour_v7(options: Dictionary = {}) -> Dictionary:
	return _svc_presentation.start_visual_tour_v7(options)

func poll_visual_tour_v7() -> Dictionary:
	return _svc_presentation.poll_visual_tour_v7()

func cancel_visual_tour_v7() -> void:
	_svc_presentation.cancel_visual_tour_v7()

func _quit_after_v7_visual_tour(exit_code: int) -> void:
	cleanup()
	_release_all_static_caches()
	if get_tree() != null:
		get_tree().quit(exit_code)

func get_visual_tour_v7_status() -> Dictionary:
	return _svc_presentation.get_visual_tour_v7_status()

func get_visual_tour_v7_receipt() -> Dictionary:
	return _svc_presentation.get_visual_tour_v7_receipt()

func get_v07_release_status() -> Dictionary:
	return _svc_diagnostics.get_v07_release_status()

func get_vessel_helm_controller() -> Node3D:
	return _vessel_helm_ctrl

func get_wardrobe_1p_sync() -> Node:
	return _wardrobe_1p_sync

func get_district_streamer_v2() -> Node:
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_district_streamer"):
		var ds_v: Variant = _world_stream.call("get_district_streamer")
		if ds_v is Node and is_instance_valid(ds_v):
			return ds_v as Node
	return null

func get_combat_ecology_loop() -> Node3D:
	return _combat_ecology_loop

func get_perf_telemetry_v2() -> Node:
	return _perf_telemetry_v2

func get_v04_status() -> Dictionary:
	return _svc_diagnostics.get_v04_status()

func get_v02_status() -> Dictionary:
	return _svc_diagnostics.get_v02_status()

func get_convergence_telemetry() -> Dictionary:
	return _svc_diagnostics.get_convergence_telemetry()

func get_hydration_summary() -> Dictionary:
	return _svc_diagnostics.get_hydration_summary()

func get_rd_lifetime_counts() -> Dictionary:
	return _svc_diagnostics.get_rd_lifetime_counts()

func _capture_runtime_snapshot() -> String:
	return _svc_bootstrap.capture_runtime_snapshot()

func _restore_runtime_snapshot(snap_str: String) -> bool:
	return _svc_bootstrap.restore_runtime_snapshot(snap_str)

func _query_runtime_state() -> Dictionary:
	return _svc_bootstrap.query_runtime_state()

func _fetch_explain_lines(limit: int) -> Array[String]:
	return _svc_bootstrap.fetch_explain_lines(limit)

func _complete_quest(quest_id: String) -> void:
	_svc_quest.complete_world_quest(quest_id)

func _get_player_forward() -> Vector3:
	return _svc_combat.get_player_forward()

func _get_combat_aim_forward(origin: Vector3) -> Vector3:
	return _svc_combat.get_combat_aim_forward(origin)

func _normalize_tier(raw: String) -> String:
	return WorldBootstrap.normalize_tier(raw)

func _sha256_str(text: String) -> String:
	return _svc_save.sha256_str(text)

func _on_viewport_size_changed() -> void:
	_svc_presentation.on_viewport_size_changed()

func _on_interaction_target_changed(label: String, meta: Dictionary) -> void:
	_svc_presentation.on_interaction_target_changed(label, meta)

func _on_buffered_attack_executed() -> void:
	trigger_primary_action()

func _on_buffered_interact_executed() -> void:
	_handle_interact_key()

func _on_dodge_cancelled_attack() -> void:
	_svc_presentation.on_dodge_cancelled_attack()

func _on_player_locomotion_state_changed(prev_state: int, next_state: int) -> void:
	_svc_presentation.on_player_locomotion_state_changed(prev_state, next_state)

func _on_combat_mode_toggled(is_turn_based: bool) -> void:
	_svc_presentation.on_combat_mode_toggled(is_turn_based)

func _on_camera_distance_changed(preset_name: String, arm_length: float) -> void:
	_svc_presentation.on_camera_distance_changed(preset_name, arm_length)

func _on_player_status_changed(hp: float, max_hp: float, stamina: float, max_stamina: float) -> void:
	_svc_presentation.on_player_status_changed(hp, max_hp, stamina, max_stamina)

func _on_hud_modal_changed(is_open: bool, _panel_name: String) -> void:
	_svc_presentation.on_hud_modal_changed(is_open, _panel_name)

func _on_hud_fast_travel(district_id: String) -> void:
	fast_travel_to(district_id)

func _on_hud_race_selected(race_id: String) -> void:
	_svc_presentation.on_hud_race_selected(race_id)

func _on_hud_craft_requested(recipe_id: String) -> void:
	_svc_presentation.on_hud_craft_requested(recipe_id)

func _on_weather_cycle() -> void:
	_svc_presentation.on_weather_cycle()

func _on_day_night_jump() -> void:
	_svc_presentation.on_day_night_jump()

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

func get_hero_avatar_rig_v2() -> AvatarRig:
	return _svc_character.get_hero_avatar_rig_v2()

func get_hero_assembler_v2() -> CharacterAssembler:
	return _svc_character.get_hero_assembler_v2()

func get_hero_facial_channels() -> FacialChannels:
	return _svc_character.get_hero_facial_channels()

func get_character_save_adapter() -> CharacterSaveAdapter:
	return _svc_character.get_character_save_adapter()

func get_character_replicator() -> CharacterReplicationController:
	return _svc_character.get_character_replicator()

func get_npc_appearance_presenter() -> NpcAppearancePresenter:
	return _svc_character.get_npc_appearance_presenter()

func get_player_appearance_recipe_v2() -> Dictionary:
	return _svc_character.get_player_appearance_recipe_v2()

func get_hero_expression_state() -> Dictionary:
	return _svc_character.get_hero_expression_state()

func _next_character_v2_cmd_id(prefix: String) -> String:
	return _svc_character.next_character_v2_cmd_id(prefix)

func _prepare_ecology_layout_for_character_v2(raw_layout: Variant) -> Dictionary:
	return _svc_character.prepare_ecology_layout_for_character_v2(raw_layout)

func _strip_npc_temp_fallback_placeholders() -> void:
	_svc_character.strip_npc_temp_fallback_placeholders()

func _build_sculpted_hero_modular_body_v2(rig: AvatarRig, palette: Dictionary) -> Array[ShaderMaterial]:
	return _svc_character.build_sculpted_hero_modular_body_v2(rig, palette)

func _teardown_hero_character_v2_nodes() -> void:
	_svc_character.teardown_hero_character_v2_nodes()

func _attach_hero_character_v2_rig(
	hero_node: Node3D,
	fitter: WearableFitter,
	race: Dictionary,
	archetype: String
) -> void:
	_svc_character.attach_hero_character_v2_rig(hero_node, fitter, race, archetype)

func _build_default_hero_recipe_v2(race_spec: Dictionary) -> Dictionary:
	return _svc_character.build_default_hero_recipe_v2(race_spec)

func _extract_palette_overrides_from_recipe(recipe: Dictionary) -> Dictionary:
	return _svc_character.extract_palette_overrides_from_recipe(recipe)

func _refresh_studio_actor() -> Dictionary:
	return _svc_character.refresh_studio_actor()

func _normalize_hero_recipe_v2(raw_recipe: Dictionary, bump_revision: bool = false, replace_recipe: bool = false) -> Dictionary:
	return _svc_character.normalize_hero_recipe_v2(raw_recipe, bump_revision, replace_recipe)

func _init_character_v2_services() -> void:
	_svc_character.init_character_v2_services()

func _finalize_character_v2_boot() -> void:
	_svc_character.finalize_character_v2_boot()

func _grant_origin_outfit(recipe: Dictionary) -> void:
	_svc_character.grant_origin_outfit(recipe)

func _cleanup_character_v2_runtime() -> void:
	_svc_character.cleanup_character_v2_runtime()

func _build_character_record_for_adapter(
	stable_id: String,
	recipe: Dictionary,
	assembler: CharacterAssembler,
	is_player: bool,
	extra_meta: Dictionary = {}
) -> Dictionary:
	return _svc_character.build_character_record_for_adapter(stable_id, recipe, assembler, is_player, extra_meta)

func _sync_hero_record_to_adapter_and_hub() -> Dictionary:
	return _svc_character.sync_hero_record_to_adapter_and_hub()

func _index_live_npcs_for_character_v2() -> void:
	_svc_character.index_live_npcs_for_character_v2()

func _normalize_npc_recipe_for_adapter(
	npc_id: String,
	raw_recipe: Dictionary,
	identity: Dictionary,
	npc_rec: Dictionary
) -> Dictionary:
	return _svc_character.normalize_npc_recipe_for_adapter(npc_id, raw_recipe, identity, npc_rec)

func _has_active_rust_character_bridge() -> bool:
	return _svc_character.has_active_rust_character_bridge()

func _get_character_customizer_hub(initial_recipe: Dictionary) -> Node:
	return _svc_character.get_character_customizer_hub(initial_recipe)

func open_magic_mirror() -> Dictionary:
	return _svc_character.open_magic_mirror()

func open_character_customizer(initial_recipe: Dictionary = {}) -> Dictionary:
	return _svc_character.open_character_customizer(initial_recipe)

func close_character_customizer(cancel_draft: bool = true) -> void:
	_svc_character.close_character_customizer(cancel_draft)
	StudioStageCosmeticsScript.release_non_essential_parts_cache()

func create_new_game_character_via_customizer(edits: Dictionary, commit: bool = true) -> Dictionary:
	return _svc_character.create_new_game_character_via_customizer(edits, commit)

func _on_hud_character_customizer_confirmed(receipt: Dictionary) -> void:
	_svc_character.on_hud_character_customizer_confirmed(receipt)

func _on_hud_character_customizer_closed(_committed: bool) -> void:
	_svc_character.on_hud_character_customizer_closed(_committed)
	StudioStageCosmeticsScript.release_non_essential_parts_cache()

func apply_player_appearance_recipe_v2(recipe: Dictionary, opts: Dictionary = {}) -> Dictionary:
	return _svc_character.apply_player_appearance_recipe_v2(recipe, opts)

func _is_known_playable_race_entry(race_id: String) -> bool:
	return _svc_character.is_known_playable_race_entry(race_id)

func restore_legacy_character_save(
	legacy_payload: Dictionary,
	slot_id: String = "legacy_restore"
) -> Dictionary:
	return _svc_character.restore_legacy_character_save(legacy_payload, slot_id)

func _apply_migrated_loadout_v2_to_hero(hero_rec: Dictionary) -> void:
	_svc_character.apply_migrated_loadout_v2_to_hero(hero_rec)

func _reconcile_npcs_from_character_records(records: Dictionary) -> int:
	return _svc_character.reconcile_npcs_from_character_records(records)

func _build_sculpted_garment_mesh_v2(plan: Dictionary) -> ArrayMesh:
	return _svc_character.build_sculpted_garment_mesh_v2(plan)

func _prepare_runtime_garment_plan_v2(raw_plan: Dictionary) -> Dictionary:
	return _svc_character.prepare_runtime_garment_plan_v2(raw_plan)

func _strip_runtime_nodes_from_plan(raw_plan: Dictionary) -> Dictionary:
	return _svc_character.strip_runtime_nodes_from_plan(raw_plan)

func equip_player_garment_v2(
	plan: Dictionary,
	allow_replace: bool = true,
	cmd_id: String = ""
) -> Dictionary:
	return _svc_character.equip_player_garment_v2(plan, allow_replace, cmd_id)

func unequip_player_garment_v2(item_instance_or_id: String, cmd_id: String = "") -> Dictionary:
	return _svc_character.unequip_player_garment_v2(item_instance_or_id, cmd_id)

func execute_character_equipment_tx(op_dict: Dictionary) -> Dictionary:
	return _svc_character.execute_character_equipment_tx(op_dict)

func _collect_eye_shader_materials(root_node: Node) -> Array[ShaderMaterial]:
	return _svc_character.collect_eye_shader_materials(root_node)

func rebind_player_rig_and_expression(
	expression_name: String = "",
	eye_state: String = "",
	sim_time_sec: float = -1.0
) -> Dictionary:
	return _svc_character.rebind_player_rig_and_expression(expression_name, eye_state, sim_time_sec)

func swap_combat_weapon(weapon_spec: Dictionary) -> Dictionary:
	return _svc_character.swap_combat_weapon(weapon_spec)

func get_active_combat_weapon_state() -> Dictionary:
	return _svc_character.get_active_combat_weapon_state()

func _sync_restored_combat_weapon_to_hero() -> void:
	_svc_character.sync_restored_combat_weapon_to_hero()

func _on_player_perspective_changed(is_fp: bool, _preset_name: String, _fov_deg: float) -> void:
	_svc_character.on_player_perspective_changed(is_fp, _preset_name, _fov_deg)

func _sync_character_v2_perspective_visibility(is_fp: bool) -> void:
	_svc_character.sync_character_v2_perspective_visibility(is_fp)

func set_camera_perspective_v2(first_person: bool) -> Dictionary:
	return _svc_character.set_camera_perspective_v2(first_person)

func toggle_camera_perspective_v2() -> Dictionary:
	return _svc_character.toggle_camera_perspective_v2()

func get_camera_perspective_visibility_state() -> Dictionary:
	return _svc_character.get_camera_perspective_visibility_state()

func _export_character_v2_save_state() -> Dictionary:
	return _svc_character.export_character_v2_save_state()

func _validate_character_v2_save_state(raw_v: Variant, expected_seed: int = 0) -> Dictionary:
	return _svc_character.validate_character_v2_save_state(raw_v, expected_seed)

func _restore_character_v2_save_state(st: Dictionary, preserve_wardrobe_slots: bool, hub_restored := false) -> Dictionary:
	return _svc_character.restore_character_v2_save_state(st, preserve_wardrobe_slots, hub_restored)

func _restore_legacy_character_from_save_envelope(env: Dictionary) -> Dictionary:
	return _svc_character.restore_legacy_character_from_save_envelope(env)

func unload_character_zone(zone_id: String) -> Dictionary:
	return _svc_character.unload_character_zone(zone_id)

func reload_character_zone(zone_id: String) -> Dictionary:
	return _svc_character.reload_character_zone(zone_id)

func get_character_zone_state(zone_id: String = "") -> Dictionary:
	return _svc_character.get_character_zone_state(zone_id)

func get_duplicate_npc_count() -> int:
	return _svc_character.get_duplicate_npc_count()

func get_npc_character_v2_summary() -> Dictionary:
	return _svc_character.get_npc_character_v2_summary()

func get_character_v2_production_audit() -> Dictionary:
	return _svc_character.get_character_v2_production_audit()

func _drop_surface_detail() -> void:
	_svc_streaming.drop_surface_detail()

func _bind_surface_detail() -> void:
	_svc_streaming.bind_surface_detail()

func _cleanup_prop_dresser_and_wilderness() -> void:
	var local_detail: Node3D = get_local_detail_node()
	if local_detail != null and local_detail.has_method("clear_wilderness_stamps"):
		local_detail.call("clear_wilderness_stamps", false)
	_mounted_wilderness_stamp_chunks.clear()
	_last_wilderness_stamp_sync_sig = -1
	_svc_streaming.cleanup_prop_dresser_and_wilderness()

func _init_v07_prop_dresser_and_wilderness() -> void:
	_mounted_wilderness_stamp_chunks.clear()
	_last_wilderness_stamp_sync_sig = -1
	_svc_streaming.init_v07_prop_dresser_and_wilderness()

func _spawn_capital_surface_loot_chests(host: Node3D) -> void:
	_svc_streaming.spawn_capital_surface_loot_chests(host)

func _step_prop_dresser_and_wilderness(delta: float) -> void:
	_svc_streaming.step_prop_dresser_and_wilderness(delta)
	_sync_wilderness_local_detail_stamps(false)

func is_outside_capital_for_wilderness(world_xz: Vector2) -> bool:
	return _svc_streaming.is_outside_capital_for_wilderness(world_xz)

func _wilderness_chunk_hash(cx: int, cz: int, salt: int) -> int:
	return _svc_streaming._wilderness_chunk_hash(cx, cz, salt)

func _build_wilderness_capital_mask_arrays() -> Array:
	return _svc_streaming.build_wilderness_capital_mask_arrays()

func _build_wilderness_diorama_clearings() -> Array:
	return _svc_streaming.build_wilderness_diorama_clearings()

func wilderness_atlas() -> Dictionary:
	return _svc_streaming.wilderness_atlas()

func wilderness_stream_status() -> Dictionary:
	return _svc_streaming.wilderness_stream_status()

func _wilderness_climate(wx: float, wz: float) -> Dictionary:
	return _svc_streaming._wilderness_climate(wx, wz)

func _wilderness_ground_streamed(wx: float, wz: float) -> Dictionary:
	return _svc_streaming._wilderness_ground_streamed(wx, wz)

func _wilderness_ground(wx: float, wz: float) -> Dictionary:
	return _svc_streaming._wilderness_ground(wx, wz)

func _sample_wilderness_point(wx: float, wz: float, streamed: bool = false) -> Dictionary:
	return _svc_streaming.sample_wilderness_point(wx, wz, streamed)

func update_wilderness_chunk_dressing(viewer_pos: Vector3, max_new_chunks: int = 1) -> Dictionary:
	var res: Dictionary = _svc_streaming.update_wilderness_chunk_dressing(viewer_pos, max_new_chunks)
	_sync_wilderness_local_detail_stamps(false)
	return res

func _dehydrate_wilderness_chunk_key(ckey: String) -> void:
	_svc_streaming.dehydrate_wilderness_chunk_key(ckey)
	_sync_wilderness_local_detail_stamps(true)

func _hydrate_single_wilderness_chunk(
	cx: int,
	cz: int,
	center_x: float,
	center_z: float,
	cap_masks_arr: Array,
	dio_clearings: Array,
	viewer_pos: Vector3,
	streamed: bool = false
) -> Dictionary:
	return _svc_streaming._hydrate_single_wilderness_chunk(cx, cz, center_x, center_z, cap_masks_arr, dio_clearings, viewer_pos, streamed)

func _apply_wilderness_extras_quality_tier(tier: String, viewer_pos: Vector3) -> void:
	_svc_streaming.apply_wilderness_extras_quality_tier(tier, viewer_pos)

func get_prop_dresser() -> SeedPropDresser:
	return _prop_dresser

func get_room_stream() -> RoomStream:
	return _room_stream

func get_city_wilderness_richness_status() -> Dictionary:
	return _svc_diagnostics.get_city_wilderness_richness_status()

func apply_v5_environment_baseline(baseline_id: String, viewer_pos: Vector3 = Vector3.INF, overrides: Dictionary = {}) -> Dictionary:
	return _svc_presentation.apply_v5_environment_baseline(baseline_id, viewer_pos, overrides)

func audit_v5_environment(options: Dictionary = {}) -> Dictionary:
	return _svc_presentation.audit_v5_environment(options)

func get_v5_horizon_readiness(expected_anchor: Variant = null) -> Dictionary:
	return _svc_streaming.get_v5_horizon_readiness(expected_anchor)

func rebuild_v5_horizon_atomic(camera_pos: Vector3, ring0_outer_m: float = -1.0) -> Dictionary:
	return _svc_streaming.rebuild_v5_horizon_atomic(camera_pos, ring0_outer_m)

func get_v5_visual_parity_status() -> Dictionary:
	return _svc_diagnostics.get_v5_visual_parity_status()

func get_capital_masterplan_status() -> Dictionary:
	return _svc_diagnostics.get_capital_masterplan_status()

func get_capital_masterplan_cameras() -> Array[Dictionary]:
	return _svc_diagnostics.get_capital_masterplan_cameras()

func get_local_detail_node() -> Node3D:
	if _micro_landscape != null and is_instance_valid(_micro_landscape):
		var ld: Node = _micro_landscape.get_node_or_null("LocalDetailsV6")
		if ld is Node3D and is_instance_valid(ld):
			return ld as Node3D
	return null

func _sync_wilderness_local_detail_stamps(force: bool = false) -> Dictionary:
	var sig: int = _svc_streaming._wilderness_chunks_hydrated_total * 1000003 + _svc_streaming._wilderness_chunks_dehydrated_total * 9176 + _svc_streaming._wilderness_dressed_chunks.size()
	if not force and sig == _last_wilderness_stamp_sync_sig:
		return {"ok": true, "skipped": true, "mounted_chunks": _mounted_wilderness_stamp_chunks.size()}
	_last_wilderness_stamp_sync_sig = sig
	var local_detail: Node3D = get_local_detail_node()
	if local_detail == null or not local_detail.has_method("mount_wilderness_chunk_stamps"):
		return {"ok": false, "reason": "local_detail_unavailable", "mounted_chunks": 0}
	var active_chunks: Dictionary = _svc_streaming._wilderness_dressed_chunks
	var unmounted: int = 0
	var mounted: int = 0
	for ckey_v: Variant in _mounted_wilderness_stamp_chunks.keys():
		var ckey: String = str(ckey_v)
		if not active_chunks.has(ckey):
			var coord: Vector2i = _mounted_wilderness_stamp_chunks[ckey] as Vector2i
			if local_detail.has_method("unmount_wilderness_chunk_stamps"):
				local_detail.call("unmount_wilderness_chunk_stamps", coord, true)
			_mounted_wilderness_stamp_chunks.erase(ckey)
			unmounted += 1
	for ckey_v: Variant in active_chunks.keys():
		var ckey: String = str(ckey_v)
		if _mounted_wilderness_stamp_chunks.has(ckey):
			continue
		var rec: Dictionary = active_chunks[ckey] as Dictionary
		var coord := Vector2i(int(rec.get("cx", 0)), int(rec.get("cz", 0)))
		var mres: Variant = local_detail.call(
			"mount_wilderness_chunk_stamps",
			coord,
			_world_seed,
			_wilderness_atlas,
			Callable(self, "_wilderness_ground"),
			_surface_patches,
			{
				"outside_fn": Callable(self, "is_outside_capital_for_wilderness"),
				"allow_metadata_only": false,
			}
		)
		if mres is Dictionary and bool((mres as Dictionary).get("ok", false)):
			_mounted_wilderness_stamp_chunks[ckey] = coord
			mounted += 1
	return {"ok": true, "mounted": mounted, "unmounted": unmounted, "mounted_chunks": _mounted_wilderness_stamp_chunks.size()}

func get_wilderness_local_detail_summary() -> Dictionary:
	var local_detail: Node3D = get_local_detail_node()
	if local_detail != null and local_detail.has_method("get_wilderness_stamp_summary"):
		return local_detail.call("get_wilderness_stamp_summary") as Dictionary
	return {"ok": false, "chunk_count": 0, "placed_count": 0, "stamp_catalog_size": 0}

func get_living_society_v2() -> SeedLivingSocietyV2:
	return _svc_society.get_living_society_v2()

func get_world_settlement_summary() -> Dictionary:
	return _svc_society.get_world_settlement_summary()

func get_npc_population_summary() -> Dictionary:
	return _svc_society.get_npc_population_summary()

func get_trade_caravan_statuses() -> Array[Dictionary]:
	return _svc_society.get_trade_caravan_statuses()

func dispatch_regional_caravan(corridor_id: String, stormy: bool = false) -> Dictionary:
	return _svc_society.dispatch_regional_caravan(corridor_id, stormy)

func execute_regional_trade(region_id: String, item_id: String, qty: int, is_buy: bool) -> Dictionary:
	return _svc_society.execute_regional_trade(region_id, item_id, qty, is_buy)

func get_streaming_governor() -> SeedStreamingGovernor:
	return _svc_streaming.get_streaming_governor()

func get_active_origin_spawn() -> Dictionary:
	return _svc_character.get_active_origin_spawn()

func get_homeland_spawn_for_race(race_id: String = "", origin_id: String = "", prefer_homeland: bool = false) -> Dictionary:
	return _svc_character.get_homeland_spawn_for_race(race_id, origin_id, prefer_homeland)

func recruit_combat_companion(spec: Dictionary) -> Dictionary:
	var res: Dictionary = _svc_combat.recruit_combat_companion(spec)
	sync_life_panels_and_party()
	return res

func dismiss_combat_companion(companion_id: String) -> bool:
	var ok: bool = _svc_combat.dismiss_combat_companion(companion_id)
	sync_life_panels_and_party()
	return ok

func set_party_companion_stance(companion_id: String, stance: String, hold_pos: Vector3 = Vector3.ZERO) -> Dictionary:
	return _svc_combat.set_party_companion_stance(companion_id, stance, hold_pos)

func get_party_companions() -> Array[Dictionary]:
	return _svc_combat.get_party_companions()

func sync_companions_from_dungeon_party() -> int:
	return _svc_combat.sync_companions_from_dungeon_party()

func get_regional_quest_board(site_or_district_id: String = "", actor_id: int = 201, context: Dictionary = {}) -> Dictionary:
	var target: String = site_or_district_id if not site_or_district_id.strip_edges().is_empty() else _active_district_id
	return _svc_quest.get_regional_quest_board(actor_id, target, context)

func get_rust_build_info() -> Dictionary:
	return _svc_bootstrap.get_rust_build_info()

func get_boot_profile_report() -> Dictionary:
	return _svc_bootstrap.get_boot_profile_report()

func get_active_capital_id() -> String:
	return _svc_streaming.get_active_capital_id()

func get_lazy_distant_capitals_status() -> Dictionary:
	return _svc_streaming.get_lazy_distant_capitals_status()

func ensure_capital_region_hydrated(site_id: String, sync_now: bool = true) -> Dictionary:
	return _svc_streaming.ensure_capital_region_hydrated(site_id, sync_now)

func resolve_enemy_attack_on_player(attacker_id: String, damage: float, attacker_pos: Vector3, strike_meta: Dictionary = {}) -> Dictionary:
	return _svc_combat.resolve_enemy_attack_on_player(attacker_id, damage, attacker_pos, strike_meta)

func get_last_incoming_hit_report() -> Dictionary:
	return _svc_combat.get_last_incoming_hit_report()

func get_combat_progression() -> Dictionary:
	return _svc_combat.get_combat_progression()

func discover_notice_board_quests(site_or_district_id: String = "") -> Dictionary:
	return _svc_society.discover_notice_board_quests(site_or_district_id)

func accept_board_quest(quest_id: String, source: String = "notice_board") -> Dictionary:
	return _svc_society.accept_board_quest(quest_id, source)

func set_tracked_quest(quest_id: String) -> Dictionary:
	return _svc_society.set_tracked_quest(quest_id)

func get_tracked_quest() -> Dictionary:
	return _svc_society.get_tracked_quest()

func get_quest_progress(quest_id: String) -> Dictionary:
	return _svc_society.get_quest_progress(quest_id)

func turn_in_quest(quest_id: String, npc_id: String = "") -> Dictionary:
	return _svc_society.turn_in_quest(quest_id, npc_id)

func fill_station_vessel(recipe_id: String, vessel_id: String = "", fill_ratio: float = 0.88, world_pos: Variant = null, temp_override_c: float = NAN) -> Dictionary:
	return _svc_interaction.fill_station_vessel(recipe_id, vessel_id, fill_ratio, world_pos, temp_override_c)

func consume_filled_vessel(vessel_id: String) -> Dictionary:
	return _svc_interaction.consume_filled_vessel(vessel_id)

func consume_item_or_vessel(target_id: String) -> Dictionary:
	return _svc_society.consume_item_or_vessel(target_id)

func repair_player_equipment(slot_id: String = "weapon", use_repair_kit: bool = false) -> Dictionary:
	return _svc_society.repair_player_equipment(slot_id, use_repair_kit)

func get_wave2_integration_status() -> Dictionary:
	var living: SeedLivingSocietyV2 = _svc_society.get_living_society_v2()
	var hub_soc: Variant = _subsystem_hub.call("get_living_society") if (_subsystem_hub != null and is_instance_valid(_subsystem_hub) and _subsystem_hub.has_method("get_living_society")) else null
	var ts_edits: Variant = _terrain_streamer.call("get_terrain_edits_node") if (_terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("get_terrain_edits_node")) else null
	var inter_edits: Variant = _svc_interaction.get_terrain_edits_node()
	var life_snap: Dictionary = {}
	if hud != null and is_instance_valid(hud) and hud.has_method("get_life_panels"):
		var lp: Variant = hud.call("get_life_panels")
		if lp != null and is_instance_valid(lp) and lp.has_method("get_panel_snapshot"):
			life_snap = lp.call("get_panel_snapshot") as Dictionary
	return {
		"ok": true,
		"playable_race_count": PLAYABLE_RACES.size(),
		"single_living_society": (living != null and hub_soc == living),
		"living_society_summary": get_world_settlement_summary(),
		"npc_population_summary": get_npc_population_summary(),
		"shared_terrain_edits_unified": (ts_edits == inter_edits),
		"streaming_governor_active": get_streaming_governor() != null,
		"wilderness_hydrate_radius_chunks": _svc_streaming.get_wilderness_hydrate_radius_chunks(),
		"regional_station_count": (_station_economy.call("get_regional_station_nodes") as Array).size() if (_station_economy != null and is_instance_valid(_station_economy) and _station_economy.has_method("get_regional_station_nodes")) else 0,
		"local_detail_summary": get_wilderness_local_detail_summary(),
		"origin_spawn": get_active_origin_spawn(),
		"party_companions": get_party_companions(),
		"life_panels_revision": int(life_snap.get("revision", 0)),
		"quest_settlement_count": _svc_quest.get_all_settlement_quest_profiles().size(),
		"bootstrap_wiring": _svc_bootstrap.get_wave2_wiring_report(),
		"rust_build": get_rust_build_info(),
		"lazy_capitals": get_lazy_distant_capitals_status(),
	}
