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
const V02_WATER_SURFACE_SHADER_PATH: String = "res://shaders/seed_water_surface.gdshader"
const V02_WATERFALL_SHADER_PATH: String = "res://shaders/seed_waterfall_volume.gdshader"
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

const PLAYABLE_RACES: Array[Dictionary] = [
	{
		"id": "race_morningstar_human",
		"name_en": "Morningstar Human",
		"name_zh": "晨星人类",
		"label": "晨星人类 (Morningstar Human)",
		"entry_id": "c2_rc_race_morningstar_human",
		"family_id": "human",
		"archetype": "standard",
		"eye_scale": 1.00,
		"upper_garment": "c3_ms_garment_suncrest_chancellor_surcoat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
		"tunic_color": Color(0.24, 0.34, 0.50, 1.0),
		"trouser_color": Color(0.22, 0.21, 0.20, 1.0),
		"boot_color": Color(0.30, 0.20, 0.13, 1.0),
	},
	{
		"id": "race_shield_dwarf",
		"name_en": "Shield Dwarf",
		"name_zh": "铜砧盾矮人",
		"label": "铜砧盾矮人 (Shield Dwarf)",
		"entry_id": "c2_rc_race_copperanvil_shield_dwarf",
		"family_id": "dwarf",
		"archetype": "stout",
		"eye_scale": 0.86,
		"upper_garment": "c2_ward_upper_copperanvil_riveted_forgecoat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
		"tunic_color": Color(0.46, 0.27, 0.18, 1.0),
		"trouser_color": Color(0.24, 0.20, 0.18, 1.0),
		"boot_color": Color(0.26, 0.18, 0.14, 1.0),
	},
	{
		"id": "race_clockwork_gnome",
		"name_en": "Clockwork Gnome",
		"name_zh": "发条岩侏儒",
		"label": "发条岩侏儒 (Clockwork Gnome)",
		"entry_id": "c2_rc_race_clockwork_rock_gnome",
		"family_id": "gnome",
		"archetype": "petite",
		"eye_scale": 0.78,
		"upper_garment": "c3_ca_garment_runesmith_leather_apron_coat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
		"tunic_color": Color(0.34, 0.42, 0.30, 1.0),
		"trouser_color": Color(0.26, 0.23, 0.19, 1.0),
		"boot_color": Color(0.32, 0.22, 0.14, 1.0),
	},
	{
		"id": "race_rivervale_halfling",
		"name_en": "Rivervale Halfling",
		"name_zh": "河谷轻足半身人",
		"label": "河谷轻足半身人 (Rivervale Halfling)",
		"entry_id": "c2_rc_race_rivervale_lightfoot_halfling",
		"family_id": "halfling",
		"archetype": "petite",
		"eye_scale": 0.80,
		"upper_garment": "c3_gh_garment_corsair_admiral_sea_coat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
		"tunic_color": Color(0.22, 0.38, 0.34, 1.0),
		"trouser_color": Color(0.28, 0.24, 0.18, 1.0),
		"boot_color": Color(0.34, 0.22, 0.14, 1.0),
	},
	{
		"id": "race_ironthorn_half_orc",
		"name_en": "Ironthorn Half-Orc",
		"name_zh": "铁棘半兽人",
		"label": "铁棘半兽人 (Ironthorn Half-Orc)",
		"entry_id": "c2_rc_race_ironthorn_half_orc",
		"family_id": "half_orc",
		"archetype": "stout",
		"eye_scale": 1.08,
		"upper_garment": "c2_ward_upper_copperanvil_riveted_forgecoat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
		"tunic_color": Color(0.30, 0.26, 0.22, 1.0),
		"trouser_color": Color(0.20, 0.19, 0.18, 1.0),
		"boot_color": Color(0.24, 0.16, 0.12, 1.0),
	},
	{
		"id": "race_dawn_aasimar",
		"name_en": "Dawn Aasimar",
		"name_zh": "晨曦阿斯莫",
		"label": "晨曦阿斯莫 (Dawn Aasimar)",
		"entry_id": "c2_rc_race_dawn_aasimar",
		"family_id": "human",
		"archetype": "standard",
		"eye_scale": 1.02,
		"upper_garment": "c3_ms_garment_suncrest_chancellor_surcoat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
		"tunic_color": Color(0.62, 0.54, 0.36, 1.0),
		"trouser_color": Color(0.28, 0.28, 0.32, 1.0),
		"boot_color": Color(0.36, 0.26, 0.16, 1.0),
	},
]

const LEGACY_CHARACTER_RACE_MAP: Dictionary = {
	"char_cinder": "race_morningstar_human",
	"char_artisan": "race_shield_dwarf",
	"char_ranger": "race_rivervale_halfling",
}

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

# Launch configuration
const StudioSites := preload("res://scripts/seed_studio_sites.gd")
const StudioFlow := preload("res://scripts/seed_studio_flow.gd")
const PatchStream := preload("res://scripts/seed_surface_patch_streamer.gd")
var _studio_sites := StudioSites.new()
var _studio_flow := StudioFlow.new()
var _studio_embarked := false
var _studio_actor: RefCounted
const PlayerWardrobe := preload("res://scripts/seed_player_wardrobe.gd")
const StudioActor := preload("res://scripts/studio_stage_avatar.gd")
var _surface_patches: Node3D
var _landforms_r6 := true
var _launch_config: Dictionary = {}
var _quality_tier: String = "High"
var _world_seed: int = DEFAULT_WORLD_SEED
var _world_seed_id: String = "cinder_crown_20261221"
var _selected_character_id: String = "race_morningstar_human"
var _save_path: String = QUICKSAVE_DEFAULT_PATH

# v0.5.0 Dual-Version Relief Generator & Versioned Save State (WP-050-S)
var _generator_version: int = DEFAULT_GENERATOR_VERSION
var _site_plan_version: int = RELIEF_V5_SITE_PLAN_VERSION
var _terrain_plan_digest: String = ""
var _terrain_edit_revision: int = 0
var _city_layout_revision: int = 1
var _v5_relief_active: bool = false
var _v5_plan_json: String = ""
var _v5_plan_dict: Dictionary = {}
var _v5_city_solution: Dictionary = {}
var _v5_protected_volumes: Array = []
var _v5_relief_edits: Array[Dictionary] = []
var _world_gen_node: Node = null
var _v5_horizon: Horizon = null
var _owns_v5_horizon: bool = false
var _city_navigation: Node = null
var _owns_city_navigation: bool = false
var _v5_aerial_sync_report: Dictionary = {}
var _v5_aerial_last_synced_signature: String = ""
var _v5_aerial_cache_dirty: bool = true
var _v5_water_last_synced_tier: String = ""
var _last_atmo_sun_elev_deg: float = -999.0
var _last_atmo_preset_id: String = ""
var _last_atmo_weather_index: int = -1
var _last_atmo_quality_tier: String = ""
var _sky_biome_cell := Vector2i.MAX
var _sky_biome_alpine: bool = false
var _player_input_enabled: bool = false
var _v5_init_order_trace: Array[String] = []
var _city_composition_runtime: SeedCityCompositionRuntime = null
var _v6_composition_active: bool = false
var _v6_refined_streaming_active: bool = false
var _ready_process_frame: int = -1

# v0.7.0 Unified Visual Site, Shoreline, Ground Material Binding, Lighting Calibration & Native Capture (WP-070-V)
var _v7_visual_site_active: bool = false
var _v7_site_revision_id: int = -1
var _v7_site_revision_dict: Dictionary = {}
var _v7_unified_revisions: Dictionary = {}
var _v7_site_solution: Dictionary = {}
var _v7_water_domain: Dictionary = {}
var _v7_prepared_site: Dictionary = {}
var _v7_mount_report: Dictionary = {}
var _v7_bearing_audit: Dictionary = {}
var _v7_shoreline_active: bool = false
var _v7_style_preset_code: String = V07_DEFAULT_STYLE_PRESET
var _v7_style_override_active: bool = false
var _v7_active_ablation_id: String = "plus_ssil_sdfgi_volfog"
var _v7_lighting_controller: SeedLightingFrame = null
var _v7_ground_material_binding: SeedGroundMaterialBinding = null
var _v7_last_ground_bind_report: Dictionary = {}
var _v7_native_capture: SeedNativeVisualCapture = null
var _v7_visual_tour_active: bool = false
var _v7_visual_tour_external_poll: bool = false
var _v7_visual_tour_quit_on_done: bool = false
var _v7_last_tour_receipt: Dictionary = {}
var _v7_last_focus_xform: Transform3D = Transform3D.IDENTITY
var _v7_last_focus_fov_deg: float = 60.0
var _v7_last_focus_vp_size: Vector2i = Vector2i(1280, 720)
var _v7_focus_initialized: bool = false
var _v7_cli_tour_config: Dictionary = {}

# Live WP-PROP-03 Capital & Interior PropDresser + Dynamic Outside-City Wilderness Chunk Dresser
var _prop_dresser: SeedPropDresser = null
var _room_stream: RoomStream = null
var _prop_dresser_v7_active: bool = false
var _prop_dresser_capital_summary: Dictionary = {}
var _prop_viewer_accum_s: float = 0.0
var _wilderness_retry_s := 0.0
var _pending_accent_key: Array = []
var _pending_accents: Array[Dictionary] = []
var _prop_viewer_last_pos: Vector3 = Vector3(1e9, 1e9, 1e9)
var _surface_loot_chests_root: Node3D = null
var _surface_loot_chest_records: Array[Dictionary] = []
var _wilderness_chunk_root: Node3D = null
var _wilderness_dressed_chunks: Dictionary = {}
var _wilderness_last_center_chunk: Vector2i = Vector2i(2147483647, 2147483647)
var _wilderness_chunks_hydrated_total: int = 0
var _wilderness_chunks_dehydrated_total: int = 0
var _wilderness_registry_picks_total: int = 0
var _wilderness_bearing_adapter: RefCounted = null
var _wilderness_regions: WildernessRegionalStream
var _wilderness_atlas: Dictionary = {}
var _wilderness_capital_masks: Array = []
var _micro_landscape_dioramas_attached_v5: bool = false

# Single authoritative GDExtension runtime + save codec (strictly untyped)
var _runtime_node: Node = null
var _save_node: Node = null
var _runtime_backend_name: String = "GDScript回退"
var _cmd_seq: int = 0
var _submitted_cmd_count: int = 0
var _accepted_cmd_count: int = 0
var _rejected_cmd_count: int = 0
var _rejected_cmd_log: Array[Dictionary] = []
var _rust_skirmish_hits: int = 0
var _rust_milled_flour_qty: int = 0
var _sim_tick_fallback: int = 0
var _last_sim_state: Dictionary = {}
var _recent_explain_lines: Array[String] = []

# Dynamic Track A3 & Track B4-B9 converged subsystems
var _hydrator: RefCounted = null
var _catalog_spawner_registry: RefCounted = null
var _catalog_spawner_summary: Dictionary = {}
var _world_stream: Node = null
var _npc_ecology: Node = null
var _terrain_streamer: Node = null
var _audio_director: Node = null
var _dungeon_delve: Node = null
var _destruction_fire: Node = null
var _station_economy: Node = null
var _society_director: Node = null
var _using_track_a3_world: bool = false
var _using_track_a3_ecology: bool = false
var _using_track_b4_terrain: bool = false
var _using_track_b6_audio: bool = false
var _using_track_b7_dungeon: bool = false
var _using_track_b8_destruction: bool = false
var _using_track_b8_economy: bool = false
var _using_track_b9_society: bool = false
var _micro_landscape: Node3D = null
var _atmosphere_v2: Node3D = null
var _vessel_wind_rig: Node3D = null
var _subsystem_hub: Node = null
var _world_pack_sdk: Node = null
var _harbor_water_root: Node3D = null
var _harbor_water_mat: ShaderMaterial = null
var _waterfall_volume_mesh: MeshInstance3D = null
var _waterfall_volume_mat: ShaderMaterial = null
var _hero_xpbd_collider_script: Script = null
var _hero_cape_sheet: Dictionary = {}
var _hero_xpbd_last_audit: Dictionary = {}
var _using_v02_micro_landscape: bool = false
var _using_v02_atmosphere: bool = false
var _using_v02_vessel: bool = false
var _using_v02_subsystem_hub: bool = false
var _using_v02_world_pack_sdk: bool = false
var _using_v02_xpbd_cloth: bool = false
var _vessel_helm_ctrl: Node3D = null
var _wardrobe_1p_sync: Node = null
var _combat_ecology_loop: Node3D = null
var _perf_telemetry_v2: Node = null
var _using_v04_vessel_helm: bool = false
var _using_v04_wardrobe_sync: bool = false
var _using_v04_combat_ecology: bool = false
var _using_v04_perf_telemetry: bool = false
var _anomalous_weather_cycle_idx: int = 0
var _world_layout_cache: Dictionary = {}
var _ecology_pop_cache: Dictionary = {}
var _last_terrain_stream_pos: Vector3 = Vector3(1e9, 1e9, 1e9)
var _last_terrain_tier: String = ""
var _footstep_accum: float = 0.0
var _npc_schedule_accum: float = 0.0
var _npc_station_anchors: Dictionary = {}
var _npc_schedule_targets: Dictionary = {}
var _evening_rumors_day: int = -1
var _active_station_type: String = ""
var _last_station_payload: Dictionary = {}
var _last_macro_summary: Dictionary = {}
var _last_society_factions: Dictionary = {}
var _last_society_rumors: Array = []
var _world_day: int = 1

# Clothed Playable Hero state
var _hero_avatar_node: Node3D = null
var _hero_animator: CreatureAnimator = null
var _hero_wearable_fitter: WearableFitter = null
var _hero_wearable_count: int = 0
var _hero_garment_ids: Array[String] = []
var _hero_hydrated_from: String = "fallback"
var _hero_anim_primitive: String = "idle"

# WP-AC30 Real-World Character v2 Integration State
var _hero_avatar_rig_v2: AvatarRig = null
var _hero_assembler_v2: CharacterAssembler = null
var _hero_facial_channels: FacialChannels = null
var _hero_eye_materials_v2: Array[ShaderMaterial] = []
var _hero_appearance_recipe_v2: Dictionary = {}
var _hero_mounted_v2_plans: Dictionary = {}
var _hero_expression_state: Dictionary = {
	"expression": "neutral",
	"eye_state": "normal",
	"jaw_open_rad": 0.0,
	"shutter_step": 0,
	"rebind_revision": 0,
}
var _character_save_adapter: CharacterSaveAdapter = null
var _character_replicator: CharacterReplicationController = null
var _local_character_hub_shim: Node = null
var _applying_customizer_receipt: bool = false
var _preserving_custom_recipe_on_rehydrate: bool = false
var _character_v2_cmd_seq: int = 0
var _character_v2_rebind_rev: int = 0
var _loaded_character_zones: Dictionary = {}
var _zone_character_specs_cache: Dictionary = {}
var _zone_character_signatures_cache: Dictionary = {}

# Fluid compositor + authoritative Rust hydro-mill state (V03-N + V03-P)
var _compositor_effect: FluidCompositorEffect = null
var _dynamic_crates: Array[RigidBody3D] = []
var _sluice_open: bool = false
var _sluice_closed_y: float = 6.52
var _sluice_open_y: float = 7.45
var _last_wheel_work_j: float = 0.0
var _pending_hydro_work_j: float = 0.0
var _total_hydro_work_j: float = 0.0
var _flour_progress: float = 0.0
var _trough_water_mesh: MeshInstance3D = null
var _trough_water_mat: ShaderMaterial = null
var _last_rust_mill_state: Dictionary = {}
var _last_rust_mill_total_flour: int = 0
var _mill_contract_settled: bool = false
var _mpm_spawn_accum: float = 0.0
var _mpm_particle_cursor: int = 0
var _spray_vfx_timer: float = 0.0
var _weather_vfx_timer: float = 0.0

# Instant Combat FX + 3D Focus Highlight Ring + Interactive Doors & Chests
var _action_fx_root: Node3D = null
var _swing_arc_mesh: MeshInstance3D = null
var _swing_arc_mat: StandardMaterial3D = null
var _swing_arc_timer: float = 0.0
var _swing_arc_duration: float = 0.14
var _spell_flash_mesh: MeshInstance3D = null
var _spell_flash_mat: StandardMaterial3D = null
var _spell_flash_timer: float = 0.0
var _spell_flash_duration: float = 0.22
var _combat_fx_count: int = 0

var _focus_highlight_ring: Node3D = null
var _focus_ring_mesh: MeshInstance3D = null
var _focus_ring_mat: StandardMaterial3D = null
var _focus_ring_visible: bool = false
var _focus_target_pos: Vector3 = Vector3.ZERO

var _interactive_doors: Dictionary = {}
var _interactive_chests: Dictionary = {}
var _active_dialogue_npc: Dictionary = {}
var _conversation_camera: ConversationCamera

# Soft Lock-On target metadata
var _locked_creature_ref: Dictionary = {}

# Universal Buffs & Environment state
var _active_buffs: Dictionary = {}
var _env_refresh_accum: float = 0.0

# Gameplay & world state
var _is_headless: bool = false
var _world_paused: bool = false
var _cursor_locked: bool = false
var _active_hotbar_slot: int = 1
const HuntRuntime = preload("res://scripts/seed_hunt_runtime.gd")
var _hunt: HuntRuntime
var _mana: float = 100.0
var _max_mana: float = 100.0
var _spell_cast_id: int = 100
var _world_minutes: float = SeedLightingFrame.DEFAULT_HERO_TIME_OF_DAY_H * 60.0
var _weather_index: int = 0
var _active_district_id: String = "hydro_mill"
var _weapon_bonus_pct: int = 0
var _loaded_glb_count: int = 0
var _cleaned_up: bool = false

var _inventory: Dictionary = {
	"arrow": 36,
	"bolt": 18,
	"copper": 35,
	"flour_sacks": 0,
	"flour": 0,
	"water_vials": 2,
	"iron_ingots": 2,
	"iron_ore": 4,
	"copper_ore": 2,
	"timber": 4,
	"herbs": 4,
	"venison": 2,
	"ember_shards": 2,
	"frost_crystals": 2,
	"hearth_bread": 1,
}

var _quests: Array[Dictionary] = [
	{
		"id": "q_hydro_mill",
		"title": "重启灰帆港水磨坊并交付首批面粉",
		"detail": "向磨坊总监托马斯承接委托，开启水闸 [G] 令水轮做功研磨 >= 2 袋面粉，并用橡木水桶 [2] 舀水注满蓝石石槽 (>= 10 L) 后回报结算",
		"completed": false,
	},
	{
		"id": "q_capital_tour",
		"title": "巡行烬冠王城六大城区",
		"detail": "按 M 打开王城舆图查看港湾、集市、公会台地与王城穹顶",
		"completed": false,
	},
	{
		"id": "q_wilds_hunt",
		"title": "演武林缘狼群与元素作业",
		"detail": "在城外荒野或广场使用长剑 [1]、水/火术 [3/4] 或精铁矿镐 [5] 演武作业",
		"completed": false,
	},
]

# 6 true-scale districts (overridden automatically when Track A3 WorldStream supplies anchors)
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
var _fixture_lighting: FixtureLighting
var _native_visibility: NativeVisibility
var _fixture_solar_deg := 90.0
var _night_eye_materials: Array[StandardMaterial3D] = []
var _visited_districts: Dictionary = {"hydro_mill": true}
var _interaction_ray: InteractionRay = null


func configure_launch(opts: Dictionary) -> void:
	_launch_config = opts.duplicate(true)
	_studio_embarked = bool(opts.get("studio_embark", false)) and not bool(opts.get("load_save", false))
	if opts.has("quality_tier"):
		_quality_tier = _normalize_tier(str(opts["quality_tier"]))
	if opts.has("world_seed"):
		var raw_seed: int = int(opts["world_seed"])
		_world_seed = raw_seed if raw_seed > 0 else DEFAULT_WORLD_SEED
		_world_seed_id = "cinder_crown_%d" % _world_seed
	if opts.has("world_seed_id") and not str(opts["world_seed_id"]).strip_edges().is_empty():
		_world_seed_id = str(opts["world_seed_id"])
	if opts.has("selected_character_id"):
		_selected_character_id = _normalize_race_id(str(opts["selected_character_id"]))
	if opts.has("save_path") and not str(opts["save_path"]).is_empty():
		_save_path = str(opts["save_path"])
	if opts.has("generator_version"):
		var gv: int = int(opts["generator_version"])
		if gv == LEGACY_GENERATOR_VERSION or gv == DEFAULT_GENERATOR_VERSION:
			_generator_version = gv
	elif opts.has("generatorVersion"):
		var gv2: int = int(opts["generatorVersion"])
		if gv2 == LEGACY_GENERATOR_VERSION or gv2 == DEFAULT_GENERATOR_VERSION:
			_generator_version = gv2
	if opts.has("visual_style_preset"):
		_v7_style_preset_code = _normalize_v7_style_preset_code(str(opts["visual_style_preset"]))
	elif opts.has("style_preset"):
		_v7_style_preset_code = _normalize_v7_style_preset_code(str(opts["style_preset"]))
	if opts.has("visual_tour") and not str(opts["visual_tour"]).strip_edges().is_empty():
		_v7_cli_tour_config = {
			"visual_tour": str(opts.get("visual_tour", "")).strip_edges(),
			"output_dir": str(opts.get("visual_tour_out", "")).strip_edges(),
			"quit_on_complete": bool(opts.get("visual_tour_quit", false)),
			"camera_ids": opts.get("visual_tour_cameras", []),
		}


func _ready() -> void:
	_is_headless = OS.has_feature("headless") or DisplayServer.get_name() == "headless"
	_player_input_enabled = false
	_v5_init_order_trace.clear()

	# Step 1 (Frozen Order): Resolve world generator version BEFORE building terrain or city.
	# If booting directly into a saved game, peek its version header so legacy v0.4 saves
	# (missing generatorVersion or generatorVersion == 4) strictly stay on the v0.4 path.
	if bool(_launch_config.get("load_save", false)) and FileAccess.file_exists(_save_path):
		var peeked: Dictionary = _peek_save_header(_save_path)
		if bool(peeked.get("ok", false)):
			_landforms_r6 = peeked.landforms_r6
			_studio_embarked = peeked.studio_embark
			var peek_gv: int = int(peeked.get("generatorVersion", LEGACY_GENERATOR_VERSION))
			if peek_gv == LEGACY_GENERATOR_VERSION or peek_gv == DEFAULT_GENERATOR_VERSION:
				_generator_version = peek_gv
			var peek_seed: int = int(peeked.get("world_seed", 0))
			if peek_seed > 0:
				_world_seed = peek_seed
				_world_seed_id = str(peeked.get("world_seed_id", "cinder_crown_%d" % _world_seed))
	_v5_init_order_trace.append("generator_version_resolved:%d" % _generator_version)

	_init_authoritative_runtime()
	_fixture_lighting = FixtureLighting.new()
	_fixture_lighting.name = "SeedFixtureLighting"
	add_child(_fixture_lighting)
	_native_visibility = NativeVisibility.new()
	_native_visibility.name = "SeedNativeVisibility"
	add_child(_native_visibility)
	_init_world_and_ecology()
	_init_atmosphere_and_vfx()
	_init_hydro_mill_systems()
	_init_instant_combat_and_focus_fx()
	_wire_player_and_hud()
	_init_v04_subsystems()
	_finalize_character_v2_boot()
	_hunt = HuntRuntime.new()
	_hunt.name = "HuntRuntime"
	add_child(_hunt)
	_hunt.bind(self)
	_refresh_interaction_magnet_pool()
	if is_instance_valid(hud):
		hud.bind_event_sources(self)
	set_quality_tier(_quality_tier)

	var vp: Viewport = get_viewport()
	if vp != null and not vp.size_changed.is_connected(_on_viewport_size_changed):
		vp.size_changed.connect(_on_viewport_size_changed)

	if not tree_exiting.is_connected(cleanup):
		tree_exiting.connect(cleanup)

	if bool(_launch_config.get("load_save", false)):
		var load_res: Dictionary = quick_load(_save_path)
		if not bool(load_res.get("ok", false)):
			_place_player_at_district("hydro_mill", false)
			if hud != null:
				hud.show_toast("未找到有效存档, 已启动全新世界")
	else:
		_place_player_at_district("hydro_mill", false)
	_v5_init_order_trace.append("quests_characters_edits_restored")

	if _v5_relief_active:
		_v5_aerial_cache_dirty = true
		_sync_v5_aerial_atmosphere(true)
		_bind_v7_ground_materials_in_scene(_v7_style_preset_code)
		_sync_live_visual_focus_from_player(true)
		if _v7_style_preset_code != V07_DEFAULT_STYLE_PRESET:
			apply_visual_style_preset(_v7_style_preset_code)

	_refresh_hud_panels()
	_update_environment_and_buffs(0.0)
	_player_input_enabled = true
	_ready_process_frame = Engine.get_process_frames()
	_v5_init_order_trace.append("player_input_enabled")

	_maybe_autostart_direct_visual_tour_v7()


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
	if is_instance_valid(_native_visibility):
		_native_visibility.clear()
	if is_instance_valid(_conversation_camera):
		_conversation_camera.end()
		_conversation_camera.queue_free()
		_conversation_camera = null
	_teardown_compositor_effect()

	if _interaction_ray != null and is_instance_valid(_interaction_ray):
		_interaction_ray.clear_proximity_candidates()

	if _perf_telemetry_v2 != null and is_instance_valid(_perf_telemetry_v2):
		if _perf_telemetry_v2.has_method("detach_and_cleanup"):
			_perf_telemetry_v2.call("detach_and_cleanup")
	_perf_telemetry_v2 = null
	_using_v04_perf_telemetry = false

	if _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop):
		if _combat_ecology_loop.has_method("detach_and_cleanup"):
			_combat_ecology_loop.call("detach_and_cleanup")
	_combat_ecology_loop = null
	_using_v04_combat_ecology = false
	if is_instance_valid(_hunt):
		_hunt.free()
		_hunt = null

	if _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync):
		if _wardrobe_1p_sync.has_method("detach_from_world"):
			_wardrobe_1p_sync.call("detach_from_world")
	_wardrobe_1p_sync = null
	_using_v04_wardrobe_sync = false

	_drop_surface_detail()
	_cleanup_character_v2_runtime()

	if _vessel_helm_ctrl != null and is_instance_valid(_vessel_helm_ctrl):
		if _vessel_helm_ctrl.has_method("shutdown"):
			_vessel_helm_ctrl.call("shutdown")
	_vessel_helm_ctrl = null
	_using_v04_vessel_helm = false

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
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer):
		if _terrain_streamer.has_method("clear_terrain"):
			_terrain_streamer.call("clear_terrain")
		elif _terrain_streamer.has_method("cleanup"):
			_terrain_streamer.call("cleanup")
	cancel_visual_tour_v7()
	_v7_native_capture = null
	_v7_last_tour_receipt.clear()
	_v7_cli_tour_config.clear()
	if _v7_lighting_controller != null:
		_v7_lighting_controller.unbind_targets()
	_v7_lighting_controller = null
	_v7_ground_material_binding = null
	_v7_last_ground_bind_report.clear()
	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		if _v7_visual_site_active and _v7_site_revision_id > 0:
			_city_composition_runtime.retire_visual_site(_v7_site_revision_id)
		_city_composition_runtime.cleanup()
		if _city_composition_runtime.get_parent() != null:
			_city_composition_runtime.get_parent().remove_child(_city_composition_runtime)
		_city_composition_runtime.free()
	_city_composition_runtime = null
	_v6_composition_active = false
	_v6_refined_streaming_active = false
	_v7_visual_site_active = false
	_v7_shoreline_active = false
	_v7_site_revision_id = -1
	_v7_site_revision_dict.clear()
	_v7_unified_revisions.clear()
	_v7_site_solution.clear()
	_v7_water_domain.clear()
	_v7_prepared_site.clear()
	_v7_mount_report.clear()
	_v7_bearing_audit.clear()
	_v7_style_override_active = false
	_v7_focus_initialized = false
	if _owns_v5_horizon and _v5_horizon != null and is_instance_valid(_v5_horizon):
		_v5_horizon.detach_from_world()
		if _v5_horizon.get_parent() != null:
			_v5_horizon.get_parent().remove_child(_v5_horizon)
		_v5_horizon.free()
	_v5_horizon = null
	_owns_v5_horizon = false
	if _owns_city_navigation and _city_navigation != null and is_instance_valid(_city_navigation):
		if _city_navigation.get_parent() != null:
			_city_navigation.get_parent().remove_child(_city_navigation)
		_city_navigation.free()
	_city_navigation = null
	_owns_city_navigation = false
	if _world_gen_node != null and is_instance_valid(_world_gen_node):
		if _world_gen_node.get_parent() != null:
			_world_gen_node.get_parent().remove_child(_world_gen_node)
		_world_gen_node.free()
	_world_gen_node = null
	_v5_relief_active = false
	_v5_plan_dict.clear()
	_v5_city_solution.clear()
	_v5_protected_volumes.clear()
	_v5_relief_edits.clear()
	_v5_aerial_sync_report.clear()
	_v5_aerial_last_synced_signature = ""
	_v5_aerial_cache_dirty = true
	_v5_water_last_synced_tier = ""
	_last_atmo_sun_elev_deg = -999.0
	_last_atmo_preset_id = ""
	_last_atmo_weather_index = -1
	_last_atmo_quality_tier = ""
	_sky_biome_cell = Vector2i.MAX
	_sky_biome_alpine = false
	_v5_init_order_trace.clear()
	_player_input_enabled = false
	if _audio_director != null and is_instance_valid(_audio_director) and _audio_director.has_method("clear_audio"):
		_audio_director.call("clear_audio")
	if _dungeon_delve != null and is_instance_valid(_dungeon_delve) and _dungeon_delve.has_method("clear_delve"):
		_dungeon_delve.call("clear_delve")
	if _destruction_fire != null and is_instance_valid(_destruction_fire) and _destruction_fire.has_method("clear_runtime"):
		_destruction_fire.call("clear_runtime")
	if _station_economy != null and is_instance_valid(_station_economy) and _station_economy.has_method("clear_stations"):
		_station_economy.call("clear_stations")
	if _society_director != null and is_instance_valid(_society_director) and _society_director.has_method("clear_director"):
		_society_director.call("clear_director")
	if _world_pack_sdk != null and is_instance_valid(_world_pack_sdk) and _world_pack_sdk.has_method("cleanup"):
		_world_pack_sdk.call("cleanup")
	if _subsystem_hub != null and is_instance_valid(_subsystem_hub) and _subsystem_hub.has_method("cleanup"):
		_subsystem_hub.call("cleanup")
	if _vessel_wind_rig != null and is_instance_valid(_vessel_wind_rig) and _vessel_wind_rig.has_method("shutdown"):
		_vessel_wind_rig.call("shutdown")
	if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2) and _atmosphere_v2.has_method("shutdown"):
		_atmosphere_v2.call("shutdown")
	if _micro_landscape != null and is_instance_valid(_micro_landscape) and _micro_landscape.has_method("clear_world"):
		_micro_landscape.call("clear_world")
	_cleanup_prop_dresser_and_wilderness()
	if _harbor_water_root != null and is_instance_valid(_harbor_water_root):
		for wchild: Node in _harbor_water_root.get_children():
			if wchild is MeshInstance3D:
				(wchild as MeshInstance3D).material_override = null
				(wchild as MeshInstance3D).mesh = null
		if _harbor_water_root.get_parent() != null:
			_harbor_water_root.get_parent().remove_child(_harbor_water_root)
		_harbor_water_root.free()
	_harbor_water_root = null
	if _harbor_water_mat != null:
		_harbor_water_mat.shader = null
	_harbor_water_mat = null
	if _waterfall_volume_mesh != null and is_instance_valid(_waterfall_volume_mesh):
		_waterfall_volume_mesh.material_override = null
		_waterfall_volume_mesh.mesh = null
		if _waterfall_volume_mesh.get_parent() != null:
			_waterfall_volume_mesh.get_parent().remove_child(_waterfall_volume_mesh)
		_waterfall_volume_mesh.free()
	_waterfall_volume_mesh = null
	if _waterfall_volume_mat != null:
		_waterfall_volume_mat.shader = null
	_waterfall_volume_mat = null
	if _trough_water_mesh != null and is_instance_valid(_trough_water_mesh):
		_trough_water_mesh.material_override = null
		_trough_water_mesh.mesh = null
		if _trough_water_mesh.get_parent() != null:
			_trough_water_mesh.get_parent().remove_child(_trough_water_mesh)
		_trough_water_mesh.free()
	_trough_water_mesh = null
	if _trough_water_mat != null:
		_trough_water_mat.shader = null
	_trough_water_mat = null
	_last_rust_mill_state.clear()
	_hero_cape_sheet.clear()
	_hero_xpbd_last_audit.clear()
	_hero_xpbd_collider_script = null
	_micro_landscape = null
	_atmosphere_v2 = null
	_vessel_wind_rig = null
	_subsystem_hub = null
	_world_pack_sdk = null
	_using_v02_micro_landscape = false
	_using_v02_atmosphere = false
	_using_v02_vessel = false
	_using_v02_subsystem_hub = false
	_using_v02_world_pack_sdk = false
	_using_v02_xpbd_cloth = false
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("clear_actors"):
		_npc_ecology.call("clear_actors")
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("clear_world"):
		_world_stream.call("clear_world")
	if _hydrator != null and _hydrator.has_method("clear_cache"):
		_hydrator.call("clear_cache")
	_hydrator = null
	_catalog_spawner_registry = null
	_catalog_spawner_summary.clear()
	_hero_avatar_node = null
	_hero_animator = null
	_hero_wearable_fitter = null

	if _runtime_node != null and is_instance_valid(_runtime_node):
		if _runtime_node.has_method("close"):
			_runtime_node.call("close", 0)

	_dynamic_crates.clear()
	_braziers.clear()
	_fallback_creatures.clear()
	_night_eye_materials.clear()
	_interactive_doors.clear()
	_interactive_chests.clear()
	_active_buffs.clear()
	_locked_creature_ref.clear()
	_active_dialogue_npc.clear()
	_npc_station_anchors.clear()
	_npc_schedule_targets.clear()
	_last_station_payload.clear()
	_last_macro_summary.clear()
	_last_society_factions.clear()
	_last_society_rumors.clear()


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
	SeedLightingFrame.enable_native_atmosphere(world_env)
	# Establish single-writer SeedLightingFrame state (unified_aerial_active + tier + hero golden hour)
	# BEFORE AtmosphereController and SeedAtmosphereWeatherV2 submit their initial intents.
	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		_city_composition_runtime.configure_lighting_and_atmosphere(
			self,
			sun_light,
			world_env,
			fposmod(_world_minutes / 60.0, 24.0),
			_build_current_weather_state(),
			_quality_tier,
			{"update_tier": true, "telemetry_authority": true}
		)
	if _v7_lighting_controller == null:
		_v7_lighting_controller = SeedLightingFrame.new()
	_v7_lighting_controller.bind_targets(sun_light, world_env, self, get_viewport())

	if atmo_ctrl != null:
		atmo_ctrl.sun_azimuth_degrees = SeedCityCompositionRuntime.CAPITAL_HERO_SUN_AZIMUTH_DEG
		atmo_ctrl.bind_targets(sun_light, world_env)
		atmo_ctrl.set_time_of_day(_world_minutes / (24.0 * 60.0))
		atmo_ctrl.set_weather(str(WEATHER_MODES[_weather_index]["id"]))
		_record_atmo_quantized_state(_world_minutes / (24.0 * 60.0))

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

	_init_v02_water_weather_and_vessel()
	if _v5_relief_active:
		_sync_v5_aerial_atmosphere()


func _init_hydro_mill_systems() -> void:
	_build_empty_stone_trough_and_canal()
	_spawn_dynamic_crates()

	if not _is_headless and world_env != null:
		_setup_compositor_effect()

	if fluid_interaction != null:
		fluid_interaction.ensure_initialized()
		var anchor_pos: Vector3 = hydro_anchor.global_position if hydro_anchor != null else Vector3(-4.0, 0.0, -2.0)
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

	if bucket_controller != null:
		if fluid_interaction != null:
			bucket_controller.bind_fluid_interaction(fluid_interaction)
		bucket_controller.set_meta("interactable_id", "hydro_mill_bucket")
		bucket_controller.set_meta("interactable_kind", "bucket_pickup")
		bucket_controller.set_meta("interactable_label", "橡木水桶")
		bucket_controller.set_meta("interactable_hint", "按 E 舀起/提桶 | 切 [2] 左接右倒")

	if water_spell != null:
		water_spell.register_water_store("caster_reservoir", 200000000, 120000000, "water")
		water_spell.register_water_store("hydro_canal_spring", 1000000000, 1000000000, "water")

	if waterwheel_rig != null:
		waterwheel_rig.set_stream_connected(_sluice_open)
		waterwheel_rig.set_millstone_load(1.6)
		if waterwheel_rig.has_method("hydrate_catalog_visual") and _hydrator is SeedAssetHydrator:
			waterwheel_rig.hydrate_catalog_visual(_hydrator as SeedAssetHydrator)

	if bucket_controller != null and bucket_controller.has_method("hydrate_catalog_visual") and _hydrator is SeedAssetHydrator:
		bucket_controller.hydrate_catalog_visual(_hydrator as SeedAssetHydrator)

	# Explicitly ground BucketController flush onto the sculpted oak-and-stone BucketSupportBench (0 air gap!)
	if bucket_controller != null and hydro_anchor != null:
		var anchor_wpos: Vector3 = hydro_anchor.global_position
		bucket_controller.waterfall_catch_position = anchor_wpos + BUCKET_WATERFALL_LOCAL_POS
		bucket_controller.carry_over_trough_position = anchor_wpos + BUCKET_CARRY_LOCAL_POS
		var bench_wpos: Vector3 = anchor_wpos + BUCKET_BENCH_LOCAL_POS
		var prev_sync: bool = bucket_controller.sync_to_physics
		bucket_controller.sync_to_physics = false
		if bucket_controller.has_method("seat_on_support_surface"):
			bucket_controller.seat_on_support_surface(Vector2(bench_wpos.x, bench_wpos.z), bench_wpos.y + BUCKET_BENCH_HEIGHT_M)
		else:
			bucket_controller.rest_position = Vector3(bench_wpos.x, bench_wpos.y + BUCKET_BENCH_HEIGHT_M, bench_wpos.z)
			bucket_controller.set_pose_immediate(bucket_controller.rest_position, Vector3.ZERO)
			bucket_controller.release_manual_pose_override()
		if bucket_controller.is_inside_tree() and bucket_controller.get_rid().is_valid():
			PhysicsServer3D.body_set_state(
				bucket_controller.get_rid(),
				PhysicsServer3D.BODY_STATE_TRANSFORM,
				bucket_controller.global_transform
			)
		bucket_controller.sync_to_physics = prev_sync

	# Ensure SluiceGate archway & CanalCliff sculpted masonry are upgraded cleanly (0 BoxMesh!)
	if hydro_anchor != null and sluice_gate != null:
		if hydro_anchor.get_node_or_null("SluiceArchwayFrame") == null:
			var eff_h: SeedAssetHydrator = _hydrator as SeedAssetHydrator if (_hydrator is SeedAssetHydrator) else null
			SluiceGate.upgrade_existing_sluice_node(sluice_gate, hydro_anchor, eff_h)

	if mpm_controller != null:
		mpm_controller.bind_scene_actors(waterwheel_rig, bucket_controller, _compositor_effect, _dynamic_crates)
		mpm_controller.set_sluice_open(_sluice_open)

	# Sync initial authoritative Rust hydro-mill state cleanly on boot
	_sync_mill_state_from_rust()


func _setup_compositor_effect() -> void:
	if world_env == null or _is_headless:
		return
	var comp: Compositor = world_env.compositor
	if comp == null:
		comp = Compositor.new()
	_compositor_effect = FluidCompositorEffect.new()
	if sun_light != null:
		_compositor_effect.sun_direction = sun_light.global_transform.basis.z.normalized()
	_compositor_effect.set_fog_enabled(true)
	var effects: Array[CompositorEffect] = []
	for existing_eff: CompositorEffect in comp.compositor_effects:
		if existing_eff != null and existing_eff != _compositor_effect:
			effects.append(existing_eff)
	effects.append(_compositor_effect)
	comp.compositor_effects = effects
	world_env.compositor = comp


func _teardown_compositor_effect() -> void:
	if world_env != null and is_instance_valid(world_env) and world_env.compositor != null:
		var kept: Array[CompositorEffect] = []
		for existing_eff: CompositorEffect in world_env.compositor.compositor_effects:
			if existing_eff != null and existing_eff != _compositor_effect:
				kept.append(existing_eff)
		world_env.compositor.compositor_effects = kept
		if kept.is_empty():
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


func _make_sculpted_masonry_material() -> Material:
	if ResourceLoader.exists("res://shaders/capital_cobble_relief.gdshader"):
		var sh: Shader = ResourceLoader.load("res://shaders/capital_cobble_relief.gdshader") as Shader
		if sh != null:
			var sm := ShaderMaterial.new()
			sm.shader = sh
			return sm
	var stone_mat := StandardMaterial3D.new()
	stone_mat.vertex_color_use_as_albedo = true
	stone_mat.albedo_color = Color(0.56, 0.54, 0.50, 1.0)
	stone_mat.roughness = 0.88
	return stone_mat


func _build_empty_stone_trough_and_canal() -> void:
	if hydro_anchor == null:
		return

	var masonry_mat: Material = _make_sculpted_masonry_material()
	var eff_h: SeedAssetHydrator = _hydrator as SeedAssetHydrator if (_hydrator is SeedAssetHydrator) else null

	# 0. Ensure CanalCliff/CliffMesh has sculpted coursed-masonry aqueduct headwall (0 BoxMesh!)
	var cliff_node: Node = hydro_anchor.get_node_or_null("CanalCliff")
	if cliff_node is Node3D:
		var cmi: MeshInstance3D = cliff_node.get_node_or_null("CliffMesh") as MeshInstance3D
		if cmi != null and (cmi.mesh == null or cmi.mesh is BoxMesh):
			cmi.mesh = LocalGeometry.prism(Vector3(3.8, 6.0, 5.4), 0.16, Color(0.44, 0.42, 0.39, 1.0), 0.35)
			cmi.material_override = masonry_mat

	# 1. Canal side walls atop the cliff (sculpted chamfered masonry ArrayMesh, 0 BoxMesh, zero static water mesh)
	for z_off: float in [-0.93, 0.93]:
		var wall_name: String = "CanalWall_%s" % ("N" if z_off < 0.0 else "S")
		if hydro_anchor.get_node_or_null(wall_name) != null:
			continue
		var wall := StaticBody3D.new()
		wall.name = wall_name
		wall.position = Vector3(-2.88, 6.52, z_off)
		var wall_sz := Vector3(3.45, 1.05, 0.42)
		var wmesh := MeshInstance3D.new()
		wmesh.name = "CanalFlumeMasonry"
		wmesh.mesh = LocalGeometry.prism(wall_sz, 0.06, Color(0.46, 0.44, 0.41, 1.0), 0.5)
		wmesh.material_override = masonry_mat
		wall.add_child(wmesh)
		var wcol := CollisionShape3D.new()
		var wshape := BoxShape3D.new()
		wshape.size = wall_sz
		wcol.shape = wshape
		wall.add_child(wcol)
		hydro_anchor.add_child(wall)

	# 2. Empty closed-shell bluestone trough at StoneTroughRoot (Jolt colliders + real catalog .glb, 0 BoxMesh!)
	if stone_trough_root != null:
		if stone_trough_root.get_node_or_null("TroughBody") == null:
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
				var pc := CollisionShape3D.new()
				pc.name = str(p["name"]) + "Collider"
				var bs := BoxShape3D.new()
				bs.size = p["size"] as Vector3
				pc.shape = bs
				pc.position = p["pos"] as Vector3
				trough_body.add_child(pc)

		if stone_trough_root.get_node_or_null("SculptedPlungeTrough") == null:
			var trough_holder := Node3D.new()
			trough_holder.name = "SculptedPlungeTrough"
			stone_trough_root.add_child(trough_holder)
			var hydrated_trough: bool = false
			if eff_h != null and FileAccess.file_exists("res://assets/catalog/c6_home_bluestone_water_trough.glb"):
				var t_xf := Transform3D(Basis.IDENTITY.scaled(Vector3(1.32, 1.05, 1.85)), Vector3(0.0, 0.02, 0.0))
				var th: Dictionary = eff_h.hydrate_asset("c6_home_bluestone_water_trough", trough_holder, t_xf, {"node_name": "CatalogBluestonePlungeTrough", "collision": false})
				hydrated_trough = bool(th.get("ok", false)) and str(th.get("hydrated_from", "fallback")) != "fallback"
			if not hydrated_trough:
				var fallback_trough := MeshInstance3D.new()
				fallback_trough.name = "CarvedBluestoneTroughShell"
				fallback_trough.mesh = LocalGeometry.prism(Vector3(2.4, 0.88, 2.0), 0.08, Color(0.42, 0.45, 0.48, 1.0), 0.5)
				fallback_trough.position = Vector3(0.0, 0.44, 0.0)
				fallback_trough.material_override = masonry_mat
				trough_holder.add_child(fallback_trough)

		# Dynamic runtime water level surface inside the trough (strictly hidden when 0.0 L!)
		if _trough_water_mesh == null:
			_trough_water_mesh = MeshInstance3D.new()
			_trough_water_mesh.name = "DynamicTroughWaterSurface"
			var pm := PlaneMesh.new()
			pm.size = Vector2(1.86, 1.46)
			pm.subdivide_width = 6
			pm.subdivide_depth = 6
			_trough_water_mesh.mesh = pm
			_trough_water_mesh.position = Vector3(0.0, 0.28, 0.0)
			if ResourceLoader.exists(V02_WATER_SURFACE_SHADER_PATH):
				var wsh: Shader = ResourceLoader.load(V02_WATER_SURFACE_SHADER_PATH) as Shader
				if wsh != null:
					_trough_water_mat = ShaderMaterial.new()
					_trough_water_mat.shader = wsh
					_trough_water_mesh.material_override = _trough_water_mat
			if _trough_water_mesh.material_override == null:
				var wmat := StandardMaterial3D.new()
				wmat.albedo_color = Color(0.18, 0.56, 0.72, 0.88)
				wmat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
				wmat.roughness = 0.08
				_trough_water_mesh.material_override = wmat
			_trough_water_mesh.visible = false
			_trough_water_mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			stone_trough_root.add_child(_trough_water_mesh)

		_attach_interactable(
			stone_trough_root,
			"hydro_mill_trough",
			"water_trough",
			"蓝石水渠石槽",
			"按 E 倒入橡木水桶清水 / 检视水量",
			Vector3(2.5, 1.2, 2.1)
		)

	# 3. Sculpted iron-and-oak sluice lever quadrant beside canal (0 BoxMesh!)
	if hydro_anchor.get_node_or_null("SluiceLever") == null:
		var lever_holder := Node3D.new()
		lever_holder.name = "SluiceLever"
		lever_holder.position = Vector3(-0.9, 0.0, 2.6)
		hydro_anchor.add_child(lever_holder)
		var lever_post := MeshInstance3D.new()
		lever_post.name = "SculptedLeverPedestal"
		lever_post.mesh = LocalGeometry.prism(Vector3(0.46, 0.92, 0.46), 0.05, Color(0.44, 0.42, 0.39, 1.0), 0.5)
		lever_post.position = Vector3(0.0, 0.46, 0.0)
		lever_post.material_override = masonry_mat
		lever_holder.add_child(lever_post)
		var lever_arm := MeshInstance3D.new()
		lever_arm.name = "SculptedIronLeverHandle"
		lever_arm.mesh = LocalGeometry.lathe(0.032, 0.042, 0.78, 10, Color(0.26, 0.24, 0.22, 1.0))
		lever_arm.position = Vector3(0.0, 1.12, 0.0)
		lever_arm.rotation_degrees = Vector3(0.0, 0.0, 22.0)
		var arm_mat := StandardMaterial3D.new()
		arm_mat.vertex_color_use_as_albedo = true
		arm_mat.metallic = 0.65
		arm_mat.roughness = 0.42
		lever_arm.material_override = arm_mat
		lever_holder.add_child(lever_arm)
		_attach_interactable(
			lever_holder,
			"hydro_sluice_lever",
			"sluice_lever",
			"水磨坊水闸",
			"按 E 或 G 开关水磨坊水闸",
			Vector3(0.9, 1.5, 0.9)
		)

	# 4. Sculpted oak-and-stone BucketSupportBench right beside StoneTroughRoot (0 BoxMesh!)
	#    Provides a solid physical bench top (`y = anchor_y + 0.56m`) so the world-placed
	#    BucketController rests flush with zero mid-air gap beneath its base.
	_build_sculpted_bucket_support_bench(hydro_anchor, masonry_mat)

	# 5. Remove any legacy freestanding plaza door slab and bind `door_millhouse_main`
	#    cleanly to the real L08 millhouse south doorway facade (ZERO floating door in plaza!).
	var rogue_door: Node = hydro_anchor.get_node_or_null("DoorFrame_door_millhouse_main")
	if rogue_door != null:
		hydro_anchor.remove_child(rogue_door)
		rogue_door.free()
	var mill_door_world: Vector3 = Vector3(-312.0, 34.0, -496.0)
	if not _using_track_a3_world:
		mill_door_world = hydro_anchor.global_position + Vector3(6.0, 0.0, -14.0)
	_interactive_doors["door_millhouse_main"] = {
		"id": "door_millhouse_main",
		"label": "水磨坊木门",
		"pivot": null,
		"world_position": mill_door_world,
		"open": false,
		"current_angle_rad": 0.0,
		"target_angle_rad": 0.0,
	}


func _build_sculpted_bucket_support_bench(parent_node: Node3D, masonry_mat: Material) -> void:
	if parent_node == null or parent_node.get_node_or_null("BucketSupportBench") != null:
		return
	var bench := StaticBody3D.new()
	bench.name = "BucketSupportBench"
	bench.position = BUCKET_BENCH_LOCAL_POS
	bench.set_meta("support_top_local_y", BUCKET_BENCH_HEIGHT_M)
	bench.set_meta("bench_size", BUCKET_BENCH_SIZE)
	parent_node.add_child(bench)

	var top_thick: float = 0.10
	var leg_h: float = BUCKET_BENCH_HEIGHT_M - top_thick
	var bw: float = BUCKET_BENCH_SIZE.x
	var bd: float = BUCKET_BENCH_SIZE.z

	# Carved bluestone trestle legs seated flush on terrace y = 0.0 (zero BoxMesh!)
	for x_sgn: float in [-1.0, 1.0]:
		var leg_mi := MeshInstance3D.new()
		leg_mi.name = "SculptedBenchStoneLeg_%s" % ("W" if x_sgn < 0.0 else "E")
		leg_mi.mesh = LocalGeometry.prism(Vector3(0.22, leg_h, bd - 0.12), 0.025, Color(0.45, 0.44, 0.41, 1.0), 0.7)
		leg_mi.position = Vector3(x_sgn * (bw * 0.5 - 0.18), leg_h * 0.5, 0.0)
		leg_mi.material_override = masonry_mat
		bench.add_child(leg_mi)

	# Heavy chamfered seasoned-oak plank tabletop whose exact top sits at y = BUCKET_BENCH_HEIGHT_M
	var oak_mat := StandardMaterial3D.new()
	oak_mat.vertex_color_use_as_albedo = true
	oak_mat.albedo_color = Color(0.58, 0.42, 0.26, 1.0)
	oak_mat.roughness = 0.76
	var deck_mi := MeshInstance3D.new()
	deck_mi.name = "SculptedBenchOakDeck"
	deck_mi.mesh = LocalGeometry.prism(Vector3(bw, top_thick, bd), 0.02, Color(0.52, 0.36, 0.21, 1.0), 0.8)
	deck_mi.position = Vector3(0.0, BUCKET_BENCH_HEIGHT_M - top_thick * 0.5, 0.0)
	deck_mi.material_override = oak_mat
	bench.add_child(deck_mi)

	# Lower oak tie-stretcher beam joining the two stone trestle legs
	var brace_mi := MeshInstance3D.new()
	brace_mi.name = "SculptedBenchOakStretcher"
	brace_mi.mesh = LocalGeometry.prism(Vector3(bw - 0.26, 0.10, 0.14), 0.015, Color(0.44, 0.30, 0.17, 1.0), 0.8)
	brace_mi.position = Vector3(0.0, leg_h * 0.42, 0.0)
	brace_mi.material_override = oak_mat
	bench.add_child(brace_mi)

	# Solid Jolt bench collider whose top face matches BUCKET_BENCH_HEIGHT_M exactly
	var col := CollisionShape3D.new()
	col.name = "BucketBenchCollider"
	var bshape := BoxShape3D.new()
	bshape.size = BUCKET_BENCH_SIZE
	col.shape = bshape
	col.position = Vector3(0.0, BUCKET_BENCH_HEIGHT_M * 0.5, 0.0)
	bench.add_child(col)


func _spawn_interactive_hinged_door(
	parent_node: Node3D,
	door_id: String,
	label_zh: String,
	local_pos: Vector3,
	base_rot_y_deg: float
) -> void:
	var frame_root := Node3D.new()
	frame_root.name = "DoorFrame_" + door_id
	frame_root.position = local_pos
	frame_root.rotation_degrees = Vector3(0.0, base_rot_y_deg, 0.0)
	parent_node.add_child(frame_root)

	var pivot := Node3D.new()
	pivot.name = "DoorHingePivot"
	pivot.position = Vector3(-0.55, 0.0, 0.0)
	frame_root.add_child(pivot)

	var wood_mat := StandardMaterial3D.new()
	wood_mat.vertex_color_use_as_albedo = true
	wood_mat.albedo_color = Color(0.56, 0.40, 0.25, 1.0)
	wood_mat.roughness = 0.78

	var leaf := MeshInstance3D.new()
	leaf.name = "DoorLeafMesh"
	leaf.mesh = LocalGeometry.prism(Vector3(1.10, 2.20, 0.12), 0.025, Color(0.44, 0.28, 0.16, 1.0), 0.6)
	leaf.position = Vector3(0.55, 1.10, 0.0)
	leaf.material_override = wood_mat
	pivot.add_child(leaf)

	var band_mat := StandardMaterial3D.new()
	band_mat.vertex_color_use_as_albedo = true
	band_mat.albedo_color = Color(0.28, 0.29, 0.32, 1.0)
	band_mat.metallic = 0.75
	band_mat.roughness = 0.42
	var handle := MeshInstance3D.new()
	handle.name = "DoorIronHandle"
	handle.mesh = LocalGeometry.prism(Vector3(0.14, 0.08, 0.20), 0.015, Color(0.24, 0.25, 0.28, 1.0), 1.0)
	handle.position = Vector3(0.95, 1.05, 0.0)
	handle.material_override = band_mat
	pivot.add_child(handle)

	_attach_interactable(
		pivot,
		door_id,
		"door",
		label_zh,
		"按 E 推开木门",
		Vector3(1.15, 2.25, 0.30)
	)
	pivot.set_meta("is_open", false)

	_interactive_doors[door_id] = {
		"id": door_id,
		"label": label_zh,
		"pivot": pivot,
		"open": false,
		"current_angle_rad": 0.0,
		"target_angle_rad": 0.0,
	}


func _spawn_dynamic_crates() -> void:
	if hydro_anchor == null:
		return
	var crate_root := Node3D.new()
	crate_root.name = "DynamicCrates"
	hydro_anchor.add_child(crate_root)

	var eff_h: SeedAssetHydrator = _hydrator as SeedAssetHydrator if (_hydrator is SeedAssetHydrator) else null
	var has_catalog_crate: bool = eff_h != null and FileAccess.file_exists("res://assets/catalog/pi_item_cargo_crate.glb")
	var crate_mat := StandardMaterial3D.new()
	crate_mat.vertex_color_use_as_albedo = true
	crate_mat.albedo_color = Color(0.64, 0.48, 0.30, 1.0)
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
		var crate_hydrated: bool = false
		if has_catalog_crate:
			var ch: Dictionary = eff_h.hydrate_asset(
				"pi_item_cargo_crate",
				body,
				Transform3D(Basis.IDENTITY.scaled(Vector3(0.76, 0.76, 0.76)), Vector3(0.0, -0.34, 0.0)),
				{"node_name": "CatalogMillCrate_%d" % i, "collision": false}
			)
			crate_hydrated = bool(ch.get("ok", false)) and str(ch.get("hydrated_from", "fallback")) != "fallback"
		if not crate_hydrated:
			var mi := MeshInstance3D.new()
			mi.name = "SculptedMillCrate_%d" % i
			mi.mesh = LocalGeometry.prism(Vector3(0.68, 0.68, 0.68), 0.04, Color(0.56, 0.39, 0.22, 1.0), 1.0)
			mi.material_override = crate_mat
			body.add_child(mi)
		var cs := CollisionShape3D.new()
		var bs := BoxShape3D.new()
		bs.size = Vector3(0.68, 0.68, 0.68)
		cs.shape = bs
		body.add_child(cs)
		crate_root.add_child(body)
		_dynamic_crates.append(body)


func _init_instant_combat_and_focus_fx() -> void:
	# 1. Immediate <1-frame swing arc & spell flash meshes
	_action_fx_root = Node3D.new()
	_action_fx_root.name = "InstantCombatFx"
	add_child(_action_fx_root)

	_swing_arc_mesh = MeshInstance3D.new()
	_swing_arc_mesh.name = "SwordSwingArc"
	_swing_arc_mesh.mesh = _build_crescent_arc_mesh(1.25, 2.05, 14)
	_swing_arc_mat = StandardMaterial3D.new()
	_swing_arc_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_swing_arc_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_swing_arc_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	_swing_arc_mat.albedo_color = Color(1.0, 0.86, 0.42, 0.90)
	_swing_arc_mat.emission_enabled = true
	_swing_arc_mat.emission = Color(1.0, 0.78, 0.28, 1.0)
	_swing_arc_mat.emission_energy_multiplier = 2.4
	_swing_arc_mesh.material_override = _swing_arc_mat
	_swing_arc_mesh.visible = false
	_action_fx_root.add_child(_swing_arc_mesh)

	_spell_flash_mesh = MeshInstance3D.new()
	_spell_flash_mesh.name = "SpellBurstFlash"
	_spell_flash_mesh.mesh = _build_ring_mesh(0.28, 0.82, 16)
	_spell_flash_mat = StandardMaterial3D.new()
	_spell_flash_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_spell_flash_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_spell_flash_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	_spell_flash_mat.albedo_color = Color(0.32, 0.80, 1.0, 0.92)
	_spell_flash_mat.emission_enabled = true
	_spell_flash_mat.emission = Color(0.30, 0.78, 1.0, 1.0)
	_spell_flash_mat.emission_energy_multiplier = 2.8
	_spell_flash_mesh.material_override = _spell_flash_mat
	_spell_flash_mesh.visible = false
	_action_fx_root.add_child(_spell_flash_mesh)

	# 2. Live 3D glowing ground/ring highlight marker around currently focused interactable
	_focus_highlight_ring = Node3D.new()
	_focus_highlight_ring.name = "InteractFocusRing"
	_focus_highlight_ring.visible = false
	add_child(_focus_highlight_ring)

	_focus_ring_mesh = MeshInstance3D.new()
	_focus_ring_mesh.name = "FocusRingMesh"
	_focus_ring_mesh.mesh = _build_ring_mesh(0.68, 0.86, 24)
	_focus_ring_mat = StandardMaterial3D.new()
	_focus_ring_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_focus_ring_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_focus_ring_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	_focus_ring_mat.albedo_color = Color(1.0, 0.84, 0.34, 0.86)
	_focus_ring_mat.emission_enabled = true
	_focus_ring_mat.emission = Color(1.0, 0.80, 0.28, 1.0)
	_focus_ring_mat.emission_energy_multiplier = 2.2
	_focus_ring_mesh.material_override = _focus_ring_mat
	_focus_highlight_ring.add_child(_focus_ring_mesh)


func _build_crescent_arc_mesh(r_inner: float, r_outer: float, segments: int) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var half_span: float = deg_to_rad(72.0)
	for i: int in range(segments):
		var t0: float = float(i) / float(segments)
		var t1: float = float(i + 1) / float(segments)
		var a0: float = lerpf(-half_span, half_span, t0)
		var a1: float = lerpf(-half_span, half_span, t1)
		var p0_in := Vector3(sin(a0) * r_inner, 0.0, -cos(a0) * r_inner)
		var p0_out := Vector3(sin(a0) * r_outer, 0.0, -cos(a0) * r_outer)
		var p1_in := Vector3(sin(a1) * r_inner, 0.0, -cos(a1) * r_inner)
		var p1_out := Vector3(sin(a1) * r_outer, 0.0, -cos(a1) * r_outer)
		st.add_vertex(p0_in)
		st.add_vertex(p0_out)
		st.add_vertex(p1_out)
		st.add_vertex(p0_in)
		st.add_vertex(p1_out)
		st.add_vertex(p1_in)
	st.generate_normals()
	return st.commit()


func _build_ring_mesh(r_inner: float, r_outer: float, segments: int) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i: int in range(segments):
		var a0: float = float(i) / float(segments) * TAU
		var a1: float = float(i + 1) / float(segments) * TAU
		var p0_in := Vector3(cos(a0) * r_inner, 0.06, sin(a0) * r_inner)
		var p0_out := Vector3(cos(a0) * r_outer, 0.06, sin(a0) * r_outer)
		var p1_in := Vector3(cos(a1) * r_inner, 0.06, sin(a1) * r_inner)
		var p1_out := Vector3(cos(a1) * r_outer, 0.06, sin(a1) * r_outer)
		st.add_vertex(p0_in)
		st.add_vertex(p0_out)
		st.add_vertex(p1_out)
		st.add_vertex(p0_in)
		st.add_vertex(p1_out)
		st.add_vertex(p1_in)
	st.generate_normals()
	return st.commit()


func _trigger_swing_arc_fx(origin: Vector3, forward: Vector3) -> void:
	if _swing_arc_mesh == null:
		return
	var yaw: float = atan2(-forward.x, -forward.z)
	_swing_arc_mesh.global_position = origin + Vector3(0.0, -0.15, 0.0)
	_swing_arc_mesh.rotation = Vector3(deg_to_rad(14.0), yaw, deg_to_rad(-16.0))
	_swing_arc_mesh.scale = Vector3(1.0, 1.0, 1.0)
	_swing_arc_mesh.visible = true
	if _swing_arc_mat != null:
		_swing_arc_mat.albedo_color = Color(1.0, 0.88, 0.46, 0.92)
	_swing_arc_timer = _swing_arc_duration
	_combat_fx_count += 1


func _trigger_spell_flash_fx(world_pos: Vector3, element: String) -> void:
	if _spell_flash_mesh == null:
		return
	var col := Color(0.28, 0.78, 1.0, 0.92)
	match element:
		"fire":
			col = Color(1.0, 0.44, 0.14, 0.94)
		"ice":
			col = Color(0.58, 0.92, 1.0, 0.94)
		"water":
			col = Color(0.22, 0.68, 1.0, 0.92)
	_spell_flash_mesh.global_position = world_pos
	_spell_flash_mesh.scale = Vector3(0.65, 0.65, 0.65)
	_spell_flash_mesh.visible = true
	if _spell_flash_mat != null:
		_spell_flash_mat.albedo_color = col
		_spell_flash_mat.emission = col
	_spell_flash_timer = _spell_flash_duration
	_combat_fx_count += 1


func _step_combat_and_focus_fx(delta: float) -> void:
	if _swing_arc_timer > 0.0:
		_swing_arc_timer = maxf(0.0, _swing_arc_timer - delta)
		if _swing_arc_mesh != null:
			var t: float = 1.0 - (_swing_arc_timer / maxf(_swing_arc_duration, 0.01))
			_swing_arc_mesh.rotate_y(delta * 10.5)
			var sc: float = lerpf(0.95, 1.25, t)
			_swing_arc_mesh.scale = Vector3(sc, sc, sc)
			if _swing_arc_mat != null:
				_swing_arc_mat.albedo_color.a = clampf((1.0 - t) * 0.92, 0.0, 1.0)
			if _swing_arc_timer <= 0.0:
				_swing_arc_mesh.visible = false

	if _spell_flash_timer > 0.0:
		_spell_flash_timer = maxf(0.0, _spell_flash_timer - delta)
		if _spell_flash_mesh != null:
			var t: float = 1.0 - (_spell_flash_timer / maxf(_spell_flash_duration, 0.01))
			var sc: float = lerpf(0.65, 2.15, t)
			_spell_flash_mesh.scale = Vector3(sc, sc, sc)
			if _spell_flash_mat != null:
				_spell_flash_mat.albedo_color.a = clampf((1.0 - t) * 0.94, 0.0, 1.0)
			if _spell_flash_timer <= 0.0:
				_spell_flash_mesh.visible = false

	if _focus_highlight_ring != null and _focus_ring_visible:
		var pulse: float = 1.0 + sin(float(Time.get_ticks_msec()) * 0.007) * 0.08
		_focus_highlight_ring.global_position = _focus_target_pos
		_focus_highlight_ring.scale = Vector3(pulse, 1.0, pulse)
		_focus_highlight_ring.rotate_y(delta * 1.4)

	# Smoothly animate hinged doors & flipped chests
	for door_id: Variant in _interactive_doors.keys():
		var drec: Dictionary = _interactive_doors[door_id] as Dictionary
		var pnode: Variant = drec.get("pivot", null)
		if typeof(pnode) == TYPE_OBJECT and is_instance_valid(pnode) and pnode is Node3D:
			var cur_a: float = float(drec["current_angle_rad"])
			var tgt_a: float = float(drec["target_angle_rad"])
			if absf(cur_a - tgt_a) > 0.002:
				cur_a = lerpf(cur_a, tgt_a, clampf(delta * 8.5, 0.0, 1.0))
				drec["current_angle_rad"] = cur_a
				(pnode as Node3D).rotation.y = cur_a
				_interactive_doors[door_id] = drec

	for chest_id: Variant in _interactive_chests.keys():
		var crec: Dictionary = _interactive_chests[chest_id] as Dictionary
		var cnode: Variant = crec.get("node", null)
		if cnode is Node3D and is_instance_valid(cnode):
			var open_p: float = float(crec.get("open_progress", 0.0))
			if bool(crec.get("opened", false)) and open_p < 1.0:
				open_p = minf(1.0, open_p + delta * 5.0)
				crec["open_progress"] = open_p
				# Crisp celebratory lid/bounce pop on chest open
				var pop_y: float = 1.0 + sin(open_p * PI) * 0.16
				(cnode as Node3D).scale = Vector3(1.0 + open_p * 0.04, pop_y, 1.0 + open_p * 0.04)
				_interactive_chests[chest_id] = crec


func _init_world_and_ecology() -> void:
	var world_layout: Variant = {}
	_v5_relief_active = false
	_v5_plan_dict.clear()
	_v5_city_solution.clear()
	_v5_protected_volumes.clear()
	_v5_relief_edits.clear()

	# 1. Dynamic binding to Track A3 SeedAssetHydrator
	if ResourceLoader.exists(TRACK_A3_HYDRATOR_PATH):
		var h_res: Resource = ResourceLoader.load(TRACK_A3_HYDRATOR_PATH)
		if h_res is Script and (h_res as Script).can_instantiate():
			var h_inst: Variant = (h_res as Script).new()
			if h_inst is RefCounted:
				_hydrator = h_inst as RefCounted
				if _hydrator.has_method("set_catalog_manifest_path"):
					_hydrator.call("set_catalog_manifest_path", "res://assets/catalog/catalog_manifest.json")
				if _hydrator.has_method("set_production_strict_character_assets"):
					_hydrator.call("set_production_strict_character_assets", true)
				if _hydrator.has_method("set_quality_tier"):
					_hydrator.call("set_quality_tier", _quality_tier)
				if _hydrator.has_method("get_hydrator_telemetry"):
					_hydrator.call("get_hydrator_telemetry")

	# 1b. Dynamic binding to Wave B SeedCatalogSpawnerRegistry (2,801-asset 16-category registry)
	if ResourceLoader.exists(CATALOG_SPAWNER_REGISTRY_PATH):
		var sp_res: Resource = ResourceLoader.load(CATALOG_SPAWNER_REGISTRY_PATH)
		if sp_res is Script and (sp_res as Script).can_instantiate():
			var sp_inst: Variant = (sp_res as Script).new()
			if sp_inst is RefCounted:
				_catalog_spawner_registry = sp_inst as RefCounted
				if _catalog_spawner_registry.has_method("set_quality_tier"):
					_catalog_spawner_registry.call("set_quality_tier", _quality_tier)
				if _catalog_spawner_registry.has_method("load_registry"):
					var sp_sum: Variant = _catalog_spawner_registry.call("load_registry")
					if sp_sum is Dictionary:
						_catalog_spawner_summary = (sp_sum as Dictionary).duplicate(true)

	if _generator_version == DEFAULT_GENERATOR_VERSION:
		world_layout = _init_world_v5_relief_frozen_order()
	else:
		world_layout = _init_world_v4_legacy_order()

	# Initialize v0.2 SubsystemHub BEFORE initial NPC spawning so NpcAppearancePresenter
	# receives the live authoritative world_seed + subsystem_hub on first spawn!
	_init_v02_subsystem_hub()

	# Dynamic binding to Track A3 SeedNpcEcologyRuntime
	if ResourceLoader.exists(TRACK_A3_ECOLOGY_PATH):
		var e_res: Resource = ResourceLoader.load(TRACK_A3_ECOLOGY_PATH)
		if e_res is Script and (e_res as Script).can_instantiate():
			var e_inst: Variant = (e_res as Script).new()
			if e_inst is Node:
				_npc_ecology = e_inst as Node
				_npc_ecology.name = "SeedNpcEcologyRuntime"
				ecology_root.add_child(_npc_ecology)
				if _npc_ecology.has_method("set_world_seed"):
					_npc_ecology.call("set_world_seed", _world_seed)
				var ecology_layout: Dictionary = _prepare_ecology_layout_for_character_v2(world_layout)
				if _npc_ecology.has_method("populate_world"):
					var pop: Variant = _npc_ecology.call("populate_world", _hydrator, _runtime_node, ecology_layout)
					if pop is Dictionary:
						_ecology_pop_cache = pop as Dictionary
					_using_track_a3_ecology = true
				_strip_npc_temp_fallback_placeholders()

	# Dynamic binding to Track B6-B9 converged living-world runtimes
	_init_track_b6_audio_director()
	_init_track_b7_dungeon_delve()
	_init_track_b8_destruction_and_economy()
	_init_track_b9_society_director()

	# Dynamic binding to v0.2.0 converged runtimes (Micro-Landscapes, SubsystemHub 39+30, WorldPackSdk)
	_init_v02_micro_landscape()
	_init_v07_prop_dresser_and_wilderness()
	_native_visibility.bind(world_stream_root, player)
	_init_v02_subsystem_hub()
	_init_v02_world_pack_sdk()

	# Hydrate & CLOTHE real sculpted voxel Hero Avatar onto PlayerController
	_hydrate_player_voxel_avatar()
	_init_character_v2_services()

	# Build standalone fallback capital/NPCs only when Track A3 is absent
	if not _using_track_a3_world:
		_build_standalone_capital_and_districts()
	if not _using_track_a3_ecology:
		_build_standalone_npcs_and_creatures()


func _init_world_v4_legacy_order() -> Variant:
	_site_plan_version = LEGACY_SITE_PLAN_VERSION
	_terrain_plan_digest = _compute_legacy_site_plan_digest()
	_terrain_edit_revision = 0
	_city_layout_revision = 1
	_v5_relief_active = false
	var world_layout: Variant = {}

	# 2. Dynamic binding to Track A3 SeedWorldStream (strictly legacy v0.4 path)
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
						_protect_citadel_skyline_landmarks()

	# 3. Dynamic binding to Track B4 SeedTerrainStreamer (legacy v0.4 stepped voxel terrain)
	_init_track_b4_terrain_streamer()

	# 3b. Legacy v0.4 post-terrain coastal bluff re-grounding (retained strictly for v0.4 saves)
	if _using_track_a3_world and _world_stream != null and is_instance_valid(_world_stream) and _terrain_streamer != null and is_instance_valid(_terrain_streamer):
		if _world_stream.has_method("get_hydromill_slice_composer"):
			var slice_comp: Variant = _world_stream.call("get_hydromill_slice_composer")
			if slice_comp is Node and is_instance_valid(slice_comp) and (slice_comp as Node).has_method("reground_coastal_bluff_grove"):
				(slice_comp as Node).call("reground_coastal_bluff_grove", _terrain_streamer)

	return world_layout


## Frozen v0.5.0 Initialization Order (Astra Section 9 Wave 4 / WP-050-S):
##   1. Load & validate res://data/capital_relief_v05.json (schemaVersion == 2, generatorVersion == 5)
##   2. Configure shared Rust relief context ONCE (SeedWorldGenNode + MicroLandscape Habitat)
##   3. Retrieve authoritative city solution ONCE (get_relief_city_solution_v5)
##   4. Configure city & hydro nodes BEFORE streaming terrain with shared support_fn
##   5. Configure & stream terrain + install collision + bind Habitat + bind Horizon
##   6. Sync unified aerial perspective via the native environment and shared solar direction
func _init_world_v5_relief_frozen_order() -> Variant:
	var plan_check: Dictionary = _load_and_validate_relief_v5_plan(RELIEF_V5_PLAN_PATH)
	if not bool(plan_check.get("ok", false)):
		push_warning("SeedWorldMain: v0.5 relief plan validation failed (%s), falling back to v0.4" % str(plan_check.get("reason", "unknown")))
		_generator_version = LEGACY_GENERATOR_VERSION
		return _init_world_v4_legacy_order()
	_v5_init_order_trace.append("site_plan_validated")

	# 2. Configure shared Rust relief context ONCE (SeedWorldGenNode + MicroLandscape Habitat)
	var rust_ctx_ok: bool = _init_shared_rust_relief_context_v5()
	var support_fn: Callable = Callable(self, "sample_relief_support_v5")
	_init_v5_micro_landscape_habitat(support_fn)
	_v5_init_order_trace.append("rust_relief_context_configured:%s" % ("ok" if rust_ctx_ok else "fallback"))

	# 3. Retrieve authoritative city solution ONCE
	_v5_city_solution = {}
	if _world_gen_node != null and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("get_relief_city_solution_v5"):
		var raw_sol: Variant = _world_gen_node.call("get_relief_city_solution_v5")
		if raw_sol is Dictionary:
			_v5_city_solution = raw_sol as Dictionary
	_v5_init_order_trace.append("city_solution_retrieved:%s" % ("ok" if bool(_v5_city_solution.get("ok", false)) else "empty"))

	# 3a. Solve unified v0.7 Capital Site ONCE under ONE immutable SiteRevision (WP-070-V).
	var v7_site_solved: bool = _solve_capital_site_v7()
	if v7_site_solved:
		_v5_init_order_trace.append("v7_capital_site_solved:%d" % _v7_site_revision_id)

	# 3b. Prepare unified v0.7 visual site (and v0.6 Capital Composition packet) BEFORE
	#     SeedWorldStream so superseded legacy flat terraces & legacy harbor planes are
	#     retired cleanly under ONE immutable SiteRevision with zero duplicate walls/slabs.
	_v6_composition_active = false
	_v6_refined_streaming_active = false
	_v7_visual_site_active = false
	_v7_shoreline_active = false
	_v7_prepared_site.clear()
	_v7_mount_report.clear()
	_v7_bearing_audit.clear()
	var v6_superseded_terraces: Array[String] = []
	var v6_terrace_cuts: Array[Dictionary] = []
	var v6_prepared: bool = false
	var v7_prepared: bool = false
	if ResourceLoader.exists(V06_CITY_COMPOSITION_RUNTIME_PATH):
		var c_res: Resource = ResourceLoader.load(V06_CITY_COMPOSITION_RUNTIME_PATH)
		if c_res is Script and (c_res as Script).can_instantiate():
			var c_inst: Variant = (c_res as Script).new()
			if c_inst is SeedCityCompositionRuntime:
				_city_composition_runtime = c_inst as SeedCityCompositionRuntime
				_city_composition_runtime.name = "SeedCityCompositionRuntime"
				var host_comp: Node3D = world_stream_root if world_stream_root != null else self
				host_comp.add_child(_city_composition_runtime)
				var prep_res: Dictionary = _city_composition_runtime.prepare_composition(
					_world_gen_node,
					_world_seed,
					V06_COMPOSITION_PLAN_PATH,
					_v7_site_solution if v7_site_solved else {}
				)
				v6_prepared = bool(prep_res.get("ok", false))
				if not v6_prepared and v7_site_solved:
					push_warning("SeedWorldMain: unable to project solved capital (%s). Check the installed seed_gdext version." % str(prep_res.get("reason", "")))
				if v6_prepared:
					if _v7_site_revision_id <= 0:
						_v7_site_revision_id = maxi(1, _city_layout_revision)
						_v7_unified_revisions = _build_unified_v7_revisions(_v7_site_revision_id)
					var comp_pkt: Dictionary = _city_composition_runtime.get_composition_packet().duplicate(false)
					comp_pkt["site_revision"] = _v7_site_revision_id
					var v7_site_packet: Dictionary = {
						"site_revision": _v7_site_revision_id,
						"revisions": _v7_unified_revisions.duplicate(true),
						"composition_packet": comp_pkt,
						"water_domain": _v7_water_domain,
						"legacy_supports_to_retire": _build_v7_legacy_water_retirement_targets(),
					}
					var v7_settings: Dictionary = {
						"composition_path": V06_COMPOSITION_PLAN_PATH,
						"quality_tier": _quality_tier,
						"style_preset": _v7_style_preset_code,
						"hydrator": _hydrator,
						"locked_landmark_ids_already_mounted": ["L17", "L18", "L20"],
						"water_material": _ensure_harbor_water_material(),
						"world_root": self,
						"camera_pos": _get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0)),
						"strict_drift_check": true,
					}
					_v7_prepared_site = _city_composition_runtime.prepare_visual_site(v7_site_packet, v7_settings)
					v7_prepared = bool(_v7_prepared_site.get("ok", false))
					if not v7_prepared:
						push_warning("SeedWorldMain: prepare_visual_site failed (%s), falling back to v0.6 composition mount" % str(_v7_prepared_site.get("error", _v7_prepared_site.get("reason", "unknown"))))
					v6_superseded_terraces = _city_composition_runtime.get_superseded_legacy_terraces()
					v6_terrace_cuts = _city_composition_runtime.get_legacy_terrace_cuts()
					_v5_init_order_trace.append("v7_visual_site_prepared:%d" % _v7_site_revision_id if v7_prepared else "v6_composition_packet_prepared")

	# 4. Configure city & hydro nodes BEFORE streaming terrain (eliminating old city->terrain->resnap hack)
	var world_layout: Variant = {}
	if ResourceLoader.exists(TRACK_A3_STREAM_PATH):
		var s_res: Resource = ResourceLoader.load(TRACK_A3_STREAM_PATH)
		if s_res is Script and (s_res as Script).can_instantiate():
			var s_inst: Variant = (s_res as Script).new()
			if s_inst is Node:
				_world_stream = s_inst as Node
				_world_stream.name = "SeedWorldStream"
				world_stream_root.add_child(_world_stream)
				var ws_built_by_v5: bool = false
				if _world_stream.has_method("configure_relief_v5"):
					var ws_opts: Dictionary = {
						"world_gen_node": _world_gen_node,
						"support_fn": support_fn,
					}
					if v6_prepared:
						ws_opts["superseded_legacy_terraces"] = v6_superseded_terraces
						ws_opts["extra_legacy_terrace_cuts"] = v6_terrace_cuts
						ws_opts["skip_legacy_mountain_city_patch"] = true
					var v5_ws_res: Variant = _world_stream.call(
						"configure_relief_v5",
						_v5_plan_dict,
						_v5_city_solution,
						_hydrator,
						ws_opts
					)
					if v5_ws_res is Dictionary and bool((v5_ws_res as Dictionary).get("ok", false)) and (v5_ws_res as Dictionary).has("hydro_mill_anchor"):
						world_layout = v5_ws_res
						ws_built_by_v5 = true
				if not ws_built_by_v5 and _world_stream.has_method("build_true_scale_world"):
					world_layout = _world_stream.call("build_true_scale_world", _hydrator, _runtime_node, _quality_tier)
				if world_layout is Dictionary and bool((world_layout as Dictionary).get("ok", false)):
					_world_layout_cache = world_layout as Dictionary
					_using_track_a3_world = true
					_merge_world_stream_districts(_world_layout_cache)
					_align_hydro_mill_anchor_to_world(_world_layout_cache)

				# Wire WP-050-R hydro composer, city dresser, and navigation contracts via safe has_method guards
				# (only configure composer/dresser here if SeedWorldStream did not already configure them with enriched_v5_solution during build)
				if _world_stream.has_method("get_hydromill_slice_composer"):
					var hcomp_v: Variant = _world_stream.call("get_hydromill_slice_composer")
					if hcomp_v is Node and is_instance_valid(hcomp_v) and (hcomp_v as Node).has_method("configure_relief_v5"):
						var hcomp_already: bool = (hcomp_v as Node).has_method("is_relief_v5_active") and bool((hcomp_v as Node).call("is_relief_v5_active"))
						if not hcomp_already:
							(hcomp_v as Node).call("configure_relief_v5", _v5_plan_dict, _v5_city_solution, support_fn)
				if _world_stream.has_method("get_city_dresser"):
					var cd_v: Variant = _world_stream.call("get_city_dresser")
					if cd_v is Node and is_instance_valid(cd_v) and (cd_v as Node).has_method("configure_relief_v5"):
						var cd_already: bool = (cd_v as Node).has_method("is_relief_v5_active") and bool((cd_v as Node).call("is_relief_v5_active"))
						if not cd_already:
							(cd_v as Node).call("configure_relief_v5", _v5_plan_dict, _v5_city_solution, support_fn)
				_ensure_city_navigation_v5()
				_protect_citadel_skyline_landmarks()

	# 4b. Mount unified v0.7 Visual Site (engineered urban blocks, 3D vaulted stone arcades,
	#     uniform-scale Citadel crown deduplicated against L17/L18/L20, connected shoreline
	#     water sections, and explicit retired_legacy_records[] ledger under ONE SiteRevision).
	if v7_prepared and _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		_v7_mount_report = _city_composition_runtime.mount_visual_site(_v7_prepared_site)
		_v7_visual_site_active = bool(_v7_mount_report.get("ok", false)) and _city_composition_runtime.is_mounted()
		_v6_composition_active = _city_composition_runtime.is_mounted()
		var sh_rep: Dictionary = _v7_mount_report.get("shoreline_report", {}) as Dictionary if (_v7_mount_report.get("shoreline_report", null) is Dictionary) else {}
		_v7_shoreline_active = bool(sh_rep.get("ok", false)) and int(sh_rep.get("section_count", 0)) > 0
		if _v7_visual_site_active or _v6_composition_active:
			_refresh_v07_bearing_audit()
			_v5_init_order_trace.append("v7_visual_site_mounted:%d" % _v7_site_revision_id)
	elif v6_prepared and _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		var mount_res: Dictionary = _city_composition_runtime.mount_city_composition(_hydrator, {
			"locked_landmark_ids_already_mounted": ["L17", "L18", "L20"],
			"quality_tier": _quality_tier,
			"site_revision": maxi(1, _v7_site_revision_id),
		})
		_v6_composition_active = bool(mount_res.get("ok", false)) and _city_composition_runtime.is_mounted()
		if _v6_composition_active:
			_refresh_v07_bearing_audit()
			_v5_init_order_trace.append("v6_city_composition_mounted")
	_v5_init_order_trace.append("city_and_hydro_nodes_configured")

	# 4c. Attach all 8 Rust causal wilderness dioramas + 72 biome scatter outside Capital masks
	#     BEFORE streaming v5 habitat tiles so SeedMicroLandscapeRuntime filters habitat trees
	#     out of diorama clearings cleanly while preserving configure_habitat_v5()!
	_attach_v5_micro_landscape_dioramas(support_fn)

	# 5. Configure & stream terrain + install collision + bind Habitat + bind Horizon
	#    under the EXACT same SiteRevision and bind v0.7 ground shader materials.
	_init_relief_v5_terrain_and_horizon()
	_tag_v7_unified_revision_subsystems()
	_bind_v7_ground_materials_in_scene(_v7_style_preset_code)
	_v5_relief_active = true
	_v5_init_order_trace.append("terrain_habitat_horizon_bound")

	return world_layout


func _load_and_validate_relief_v5_plan(plan_path: String) -> Dictionary:
	if not FileAccess.file_exists(plan_path):
		return {"ok": false, "reason": "relief_plan_not_found", "path": plan_path}
	var raw_json: String = FileAccess.get_file_as_string(plan_path)
	if raw_json.strip_edges().is_empty():
		return {"ok": false, "reason": "relief_plan_empty", "path": plan_path}
	var parsed: Variant = JSON.parse_string(raw_json)
	if not (parsed is Dictionary):
		return {"ok": false, "reason": "relief_plan_invalid_json", "path": plan_path}
	var plan: Dictionary = parsed as Dictionary
	var schema_ver: int = int(plan.get("schemaVersion", 0))
	var gen_ver: int = int(plan.get("generatorVersion", 0))
	if schema_ver != RELIEF_V5_SITE_PLAN_VERSION:
		return {"ok": false, "reason": "invalid_schema_version:%d" % schema_ver}
	if gen_ver != DEFAULT_GENERATOR_VERSION:
		return {"ok": false, "reason": "invalid_generator_version:%d" % gen_ver}
	if not (plan.get("protectedVolumes", null) is Array):
		return {"ok": false, "reason": "missing_protected_volumes"}
	var bounds_v: Variant = plan.get("boundsXZ", null)
	if not (bounds_v is Array) or (bounds_v as Array).size() < 4:
		return {"ok": false, "reason": "invalid_bounds_xz"}

	_v5_plan_json = raw_json
	_v5_plan_dict = plan
	_v5_protected_volumes = (plan.get("protectedVolumes", []) as Array).duplicate(true)
	_site_plan_version = schema_ver
	_terrain_plan_digest = _sha256_str(raw_json)
	_terrain_edit_revision = 0
	_city_layout_revision = 1
	return {
		"ok": true,
		"schemaVersion": schema_ver,
		"generatorVersion": gen_ver,
		"terrainPlanDigest": _terrain_plan_digest,
		"protected_volume_count": _v5_protected_volumes.size(),
	}


func _compute_legacy_site_plan_digest() -> String:
	if FileAccess.file_exists(LEGACY_SITE_PLAN_PATH):
		return _sha256_str(FileAccess.get_file_as_string(LEGACY_SITE_PLAN_PATH))
	return ""


func _init_shared_rust_relief_context_v5() -> bool:
	var host: Node = runtime_host if runtime_host != null else self
	if _world_gen_node == null or not is_instance_valid(_world_gen_node):
		if ClassDB.class_exists(&"SeedWorldGenNode"):
			var raw_wg: Variant = ClassDB.instantiate(&"SeedWorldGenNode")
			if raw_wg is Node:
				_world_gen_node = raw_wg as Node
				_world_gen_node.name = "SharedSeedWorldGenNode"
				host.add_child(_world_gen_node)
	if _world_gen_node == null or not is_instance_valid(_world_gen_node):
		return false
	if not _world_gen_node.has_method("configure_relief_v5"):
		return false

	var cfg_v: Variant = _world_gen_node.call("configure_relief_v5", _world_seed, _v5_plan_json, {"worker_threads": clampi(OS.get_processor_count() / 2, 2, 4), "landforms_r6": _landforms_r6})
	if not (cfg_v is Dictionary) or not bool((cfg_v as Dictionary).get("ok", false)):
		push_warning("SeedWorldMain: SeedWorldGenNode.configure_relief_v5 failed: %s" % str(cfg_v))
		return false

	var cfg: Dictionary = cfg_v as Dictionary
	if _landforms_r6 and not cfg.get("landforms_r6", false):
		push_error("SeedWorldMain: extension lacks requested terrain revision, rebuild seed_gdext")
		return false
	var rev_v: Variant = cfg.get("revision", null)
	if rev_v is Dictionary:
		var rev_d: Dictionary = rev_v as Dictionary
		var rust_digest: String = str(rev_d.get("terrain_plan_digest", "")).strip_edges()
		if rust_digest.length() == 64:
			_terrain_plan_digest = rust_digest
		_terrain_edit_revision = int(rev_d.get("terrain_edit_revision", 0))
		_city_layout_revision = maxi(1, int(rev_d.get("city_layout_revision", 1)))
	return true


func _init_v5_micro_landscape_habitat(support_fn: Callable) -> void:
	var host: Node3D = world_stream_root if world_stream_root != null else self
	if _micro_landscape == null or not is_instance_valid(_micro_landscape):
		var existing: Node = host.get_node_or_null("SeedMicroLandscapeRuntime")
		if existing is Node3D and is_instance_valid(existing):
			_micro_landscape = existing as Node3D
		elif ResourceLoader.exists(V02_MICRO_LANDSCAPE_PATH):
			var ml_res: Resource = ResourceLoader.load(V02_MICRO_LANDSCAPE_PATH)
			if ml_res is Script and (ml_res as Script).can_instantiate():
				var ml_inst: Variant = (ml_res as Script).new()
				if ml_inst is Node3D:
					_micro_landscape = ml_inst as Node3D
					_micro_landscape.name = "SeedMicroLandscapeRuntime"
					host.add_child(_micro_landscape)
	if _micro_landscape != null and is_instance_valid(_micro_landscape):
		if _micro_landscape.has_method("configure_habitat_v5"):
			_micro_landscape.call("configure_habitat_v5", _world_seed, _v5_plan_json, _hydrator)
		if _micro_landscape.has_method("set_habitat_support_query") and support_fn.is_valid():
			_micro_landscape.call("set_habitat_support_query", support_fn)
		_using_v02_micro_landscape = true


func _ensure_city_navigation_v5() -> void:
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_city_navigation"):
		var nav_v: Variant = _world_stream.call("get_city_navigation")
		if nav_v is Node and is_instance_valid(nav_v):
			_city_navigation = nav_v as Node
			_owns_city_navigation = false
	if (_city_navigation == null or not is_instance_valid(_city_navigation)) and ResourceLoader.exists(CITY_NAVIGATION_PATH):
		var nav_res: Resource = ResourceLoader.load(CITY_NAVIGATION_PATH)
		if nav_res is Script and (nav_res as Script).can_instantiate():
			var nav_inst: Variant = (nav_res as Script).new()
			if nav_inst is Node:
				_city_navigation = nav_inst as Node
				_city_navigation.name = "CityNavigation"
				if world_stream_root != null:
					world_stream_root.add_child(_city_navigation)
				else:
					add_child(_city_navigation)
				_owns_city_navigation = true
	if _city_navigation != null and is_instance_valid(_city_navigation) and _city_navigation.has_method("configure_relief_v5"):
		_city_navigation.call("configure_relief_v5", _v5_city_solution)


func _protect_citadel_skyline_landmarks() -> void:
	if _world_stream == null or not is_instance_valid(_world_stream):
		return
	var hlod_v: Variant = _world_stream.call("get_hlod") if _world_stream.has_method("get_hlod") else null
	var hlod: MegacityHlod = hlod_v as MegacityHlod if (hlod_v is MegacityHlod) else null
	var lms_root: Node = _world_stream.get_node_or_null("HeroLandmarks")
	if lms_root != null:
		for ch: Node in lms_root.get_children():
			if ch is Node3D and MegacityHlod.is_skyline_protected_landmark(ch):
				var n3: Node3D = ch as Node3D
				var lid: String = MegacityHlod.extract_landmark_id(n3)
				if hlod != null:
					hlod.protect_skyline_landmark(n3, lid)
				else:
					MegacityHlod.tag_skyline_protected_node(n3, lid)


func _init_relief_v5_terrain_and_horizon() -> void:
	var spawn_pos: Vector3 = _get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0))
	var host: Node3D = world_stream_root if world_stream_root != null else self

	if ResourceLoader.exists(TRACK_B4_TERRAIN_STREAMER_PATH):
		var t_res: Resource = ResourceLoader.load(TRACK_B4_TERRAIN_STREAMER_PATH)
		if t_res is Script and (t_res as Script).can_instantiate():
			var t_inst: Variant = (t_res as Script).new()
			if t_inst is Node:
				_terrain_streamer = t_inst as Node
				_terrain_streamer.name = "SeedTerrainStreamer"
				host.add_child(_terrain_streamer)

	var v5_streamer_configured: bool = false
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("configure_relief_v5"):
		if _v5_horizon == null or not is_instance_valid(_v5_horizon):
			_v5_horizon = Horizon.new()
			_v5_horizon.name = "HorizonV5Controller"
			host.add_child(_v5_horizon)
			_owns_v5_horizon = true
		var ts_opts: Dictionary = {
			"budgeted_horizon": true,
			"seed": _world_seed,
			"quality_tier": _quality_tier,
			"plan_json": _v5_plan_json,
			"env_root": self,
		}
		var cfg_t: Variant = null
		if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime) and _city_composition_runtime.is_prepared() and _terrain_streamer.has_method("configure_relief_v6"):
			cfg_t = _terrain_streamer.call(
				"configure_relief_v6",
				_world_gen_node,
				_v5_plan_dict,
				_city_composition_runtime.get_composition_packet(),
				_v5_horizon,
				_micro_landscape,
				_hydrator,
				ts_opts
			)
		else:
			cfg_t = _terrain_streamer.call(
				"configure_relief_v5",
				_world_gen_node,
				_v5_plan_dict,
				_v5_horizon,
				_micro_landscape,
				_hydrator,
				ts_opts
			)
		v5_streamer_configured = (cfg_t is Dictionary and bool((cfg_t as Dictionary).get("ok", false))) or (cfg_t is bool and bool(cfg_t))
		if v5_streamer_configured:
			_bind_ground_exclusions()
			_v6_refined_streaming_active = _terrain_streamer.has_method("is_relief_v6_active") and bool(_terrain_streamer.call("is_relief_v6_active"))
			if _v6_refined_streaming_active and _terrain_streamer.has_method("stream_relief_v6_around"):
				_terrain_streamer.call("stream_relief_v6_around", spawn_pos, 1, 2.0)
			elif _terrain_streamer.has_method("stream_relief_around"):
				_terrain_streamer.call("stream_relief_around", spawn_pos, 1, 2.0)
			_last_terrain_stream_pos = spawn_pos
			_last_terrain_tier = _quality_tier
			_using_track_b4_terrain = true
			return

	if _landforms_r6:
		push_error("SeedWorldMain: R6 terrain receiver unavailable, refusing mixed near/far revisions")
		return
	# Fallback when WP-050-Q (`SeedTerrainStreamer.configure_relief_v5`) is not yet merged:
	# keep near-field terrain collision alive via init_terrain and upgrade Horizon directly
	# to v0.5 adaptive quadtree relief rings via configure_relief_v5 + rebuild_relief_rings_atomic.
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer):
		var capital_masks: Array = []
		if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_capital_mask_rects"):
			var raw_masks: Variant = _world_stream.call("get_capital_mask_rects")
			if raw_masks is Array:
				capital_masks = raw_masks as Array
		if _terrain_streamer.has_method("init_terrain"):
			_terrain_streamer.call("init_terrain", _world_seed, capital_masks, _quality_tier)
			if _terrain_streamer.has_method("update_around"):
				_terrain_streamer.call("update_around", spawn_pos, _quality_tier)
		_last_terrain_stream_pos = spawn_pos
		_last_terrain_tier = _quality_tier
		_using_track_b4_terrain = true

		if _terrain_streamer.has_method("get_horizon"):
			var hz_v: Variant = _terrain_streamer.call("get_horizon")
			if hz_v is Horizon and is_instance_valid(hz_v):
				_v5_horizon = hz_v as Horizon
				_owns_v5_horizon = false

	if _v5_horizon == null or not is_instance_valid(_v5_horizon):
		_v5_horizon = Horizon.new()
		_v5_horizon.name = "HorizonV5Controller"
		host.add_child(_v5_horizon)
		_owns_v5_horizon = true

	var hz_parent: Node = _terrain_streamer if (not _owns_v5_horizon and _terrain_streamer != null and is_instance_valid(_terrain_streamer)) else host
	_v5_horizon.configure_relief_v5(_v5_plan_dict, _world_gen_node, {
		"seed": _world_seed,
		"world_root": hz_parent,
	})
	_v5_horizon.rebuild_relief_rings_atomic(spawn_pos)


func sample_relief_support_v5(x: float, y: float, z: float, max_drop_m: float = 24.0, clearance_m: float = 2.0) -> Dictionary:
	if _world_gen_node != null and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("sample_support_v5"):
		if _world_gen_node.has_method("is_relief_v5_configured") and bool(_world_gen_node.call("is_relief_v5_configured")):
			var res_v: Variant = _world_gen_node.call("sample_support_v5", x, y, z, max_drop_m, clearance_m)
			if res_v is Dictionary:
				var res: Dictionary = res_v as Dictionary
				if not bool(res.get("found", false)):
					res["ok"] = false
				return res
	return {"ok": false, "found": false, "y_m": y}


func _build_current_weather_state() -> Dictionary:
	var w_mode: Dictionary = WEATHER_MODES[clampi(_weather_index, 0, WEATHER_MODES.size() - 1)]
	var w_id: String = str(w_mode.get("id", "clear"))
	var near_start_m: float = 180.0
	if world_env != null and is_instance_valid(world_env) and world_env.environment != null:
		if world_env.environment.volumetric_fog_enabled and world_env.environment.volumetric_fog_length > 0.0:
			near_start_m = clampf(world_env.environment.volumetric_fog_length, 96.0, 320.0)
	return {
		"weather_id": w_id,
		"preset": "storm" if w_id == "ash_storm" else w_id,
		"rain_intensity": clampf(float(w_mode.get("rain_rate", 0.0)) * 40.0, 0.0, 1.0),
		"fog_density": 0.35 if w_id == "ash_storm" else (0.20 if w_id == "rain" else 0.05),
		"aerial_near_start_m": near_start_m,
	}


func _record_atmo_quantized_state(day_phase: float) -> void:
	var tod_h: float = fposmod(day_phase * 24.0, 24.0)
	_last_atmo_sun_elev_deg = rad_to_deg(SeedLightingFrame.compute_solar_elevation_rad_from_hour(tod_h))
	_last_atmo_preset_id = SeedLightingFrame.resolve_preset_id(tod_h, _build_current_weather_state())
	_last_atmo_weather_index = _weather_index
	_last_atmo_quality_tier = _quality_tier


## One native environment owns distance fog and volume integration. The water
## reflection and far rings follow the applied sun, including parent rotations.
func _sync_v5_aerial_atmosphere(_force: bool = false) -> Dictionary:
	var frame := SeedLightingFrame.get_last_applied_frame(world_env, sun_light)
	return _publish_environment_frame(frame)


func _sync_v5_aerial_atmosphere_runtime_fast() -> void:
	var report := SeedLightingFrame.sync_effective_atmosphere(world_env, sun_light)
	var frame := SeedLightingFrame.get_last_applied_frame(world_env, sun_light)
	var signature := str(frame.get("effective_signature", frame.get("frame_signature", "")))
	if not _v5_aerial_cache_dirty and signature == _v5_aerial_last_synced_signature \
			and report.get("sun_direction") == _v5_aerial_sync_report.get("sun_direction") \
			and report.get("active_fog_passes") == _v5_aerial_sync_report.get("active_fog_passes"):
		return
	_publish_environment_frame(frame, report)


func _publish_environment_frame(frame: Dictionary, report: Dictionary = {}) -> Dictionary:
	if report.is_empty():
		report = SeedLightingFrame.sync_effective_atmosphere(world_env, sun_light)
	var sun: Dictionary = frame.get("sun", {})
	_fixture_solar_deg = rad_to_deg(float(sun.get("solar_elevation_rad",
		SeedLightingFrame.compute_solar_elevation_rad_from_hour(_world_minutes / 60.0))))
	if is_instance_valid(_v5_horizon):
		_v5_horizon.sync_from_lighting_frame(frame, false)
	report["preset_id"] = frame.get("preset_id", SeedLightingFrame.DEFAULT_PRESET_ID)
	report["quality_tier"] = _quality_tier
	if is_instance_valid(_city_composition_runtime):
		_city_composition_runtime.set("_active_lighting_frame", frame)
		_city_composition_runtime.set("_last_aerial_sync_report", report)
		var water := _city_composition_runtime.get_water_domain_renderer()
		if is_instance_valid(water):
			var water_frame := frame.duplicate(false)
			if _v5_water_last_synced_tier == _quality_tier:
				water_frame.erase("quality_tier")
			water.sync_lighting_frame(water_frame)
			_v5_water_last_synced_tier = _quality_tier
	_v5_aerial_sync_report = report
	_v5_aerial_last_synced_signature = str(frame.get("effective_signature", frame.get("frame_signature", "")))
	_v5_aerial_cache_dirty = false
	if is_instance_valid(player):
		update_fixture_viewer(player.global_position)
	return report


func update_fixture_viewer(viewer: Vector3) -> void:
	if is_instance_valid(_fixture_lighting):
		_fixture_lighting.update_viewer(viewer, _quality_tier, _fixture_solar_deg)


func get_fixture_lighting_status() -> Dictionary:
	return _fixture_lighting.get_stats() if is_instance_valid(_fixture_lighting) else {}


func _bind_ground_exclusions() -> void:
	if not is_instance_valid(_terrain_streamer):
		return
	var footprints := GroundContacts.collect_vegetation_exclusions(world_stream_root)
	_terrain_streamer.call("set_vegetation_exclusions", "capital_ground", footprints)
	if is_instance_valid(_wilderness_regions):
		_terrain_streamer.call("set_vegetation_exclusions", "regional_atlas", _wilderness_regions.get_terrain_exclusions())


func _init_track_b4_terrain_streamer() -> void:
	if not ResourceLoader.exists(TRACK_B4_TERRAIN_STREAMER_PATH):
		return
	var t_res: Resource = ResourceLoader.load(TRACK_B4_TERRAIN_STREAMER_PATH)
	if not (t_res is Script) or not (t_res as Script).can_instantiate():
		return
	var t_inst: Variant = (t_res as Script).new()
	if not (t_inst is Node):
		return
	_terrain_streamer = t_inst as Node
	_terrain_streamer.name = "SeedTerrainStreamer"
	if world_stream_root != null:
		world_stream_root.add_child(_terrain_streamer)
	else:
		add_child(_terrain_streamer)

	var capital_masks: Array = []
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_capital_mask_rects"):
		var raw_masks: Variant = _world_stream.call("get_capital_mask_rects")
		if raw_masks is Array:
			capital_masks = raw_masks as Array
	elif _world_layout_cache.has("capital_mask_rects") and _world_layout_cache["capital_mask_rects"] is Array:
		capital_masks = _world_layout_cache["capital_mask_rects"] as Array

	if _terrain_streamer.has_method("init_terrain"):
		_terrain_streamer.call("init_terrain", _world_seed, capital_masks, _quality_tier)
		var spawn_pos: Vector3 = _get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0))
		if _terrain_streamer.has_method("update_around"):
			_terrain_streamer.call("update_around", spawn_pos, _quality_tier)
			_last_terrain_stream_pos = spawn_pos
			_last_terrain_tier = _quality_tier
	elif _terrain_streamer.has_method("configure_seed"):
		_terrain_streamer.call("configure_seed", _world_seed)
	else:
		_terrain_streamer.set("world_seed", _world_seed)
	_using_track_b4_terrain = true


func _init_track_b6_audio_director() -> void:
	if not ResourceLoader.exists(TRACK_B6_AUDIO_DIRECTOR_PATH):
		return
	var a_res: Resource = ResourceLoader.load(TRACK_B6_AUDIO_DIRECTOR_PATH)
	if not (a_res is Script) or not (a_res as Script).can_instantiate():
		return
	var a_inst: Variant = (a_res as Script).new()
	if not (a_inst is Node):
		return
	_audio_director = a_inst as Node
	_audio_director.name = "SeedAudioDirector"
	add_child(_audio_director)
	if _audio_director.has_method("initialize"):
		var stats: Dictionary = _audio_director.call("get_audio_stats") as Dictionary if _audio_director.has_method("get_audio_stats") else {}
		if not bool(stats.get("initialized", false)):
			_audio_director.call("initialize")
	_using_track_b6_audio = true


func _init_track_b7_dungeon_delve() -> void:
	if not ResourceLoader.exists(TRACK_B7_DUNGEON_DELVE_PATH):
		return
	var d_res: Resource = ResourceLoader.load(TRACK_B7_DUNGEON_DELVE_PATH)
	if not (d_res is Script) or not (d_res as Script).can_instantiate():
		return
	var d_inst: Variant = (d_res as Script).new()
	if not (d_inst is Node):
		return
	_dungeon_delve = d_inst as Node
	_dungeon_delve.name = "SeedDungeonDelveRuntime"
	add_child(_dungeon_delve)
	if _dungeon_delve.has_method("initialize_director"):
		_dungeon_delve.call("initialize_director", _world_seed, _world_layout_cache)
	if _dungeon_delve.has_method("get_macro_world_summary"):
		var ms: Variant = _dungeon_delve.call("get_macro_world_summary")
		if ms is Dictionary:
			_last_macro_summary = ms as Dictionary
	_using_track_b7_dungeon = true


func _init_track_b8_destruction_and_economy() -> void:
	if ResourceLoader.exists(TRACK_B8_DESTRUCTION_FIRE_PATH):
		var df_res: Resource = ResourceLoader.load(TRACK_B8_DESTRUCTION_FIRE_PATH)
		if df_res is Script and (df_res as Script).can_instantiate():
			var df_inst: Variant = (df_res as Script).new()
			if df_inst is Node:
				_destruction_fire = df_inst as Node
				_destruction_fire.name = "SeedDestructionFireRuntime"
				add_child(_destruction_fire)
				if vfx_pool != null and _destruction_fire.has_method("bind_vfx_pool"):
					_destruction_fire.call("bind_vfx_pool", vfx_pool)
				if _destruction_fire.has_method("populate_world"):
					_destruction_fire.call("populate_world", _world_layout_cache)
				_using_track_b8_destruction = true

	if ResourceLoader.exists(TRACK_B8_STATION_ECONOMY_PATH):
		var st_res: Resource = ResourceLoader.load(TRACK_B8_STATION_ECONOMY_PATH)
		if st_res is Script and (st_res as Script).can_instantiate():
			var st_inst: Variant = (st_res as Script).new()
			if st_inst is Node:
				_station_economy = st_inst as Node
				_station_economy.name = "SeedStationCraftEconomy"
				add_child(_station_economy)
				if _station_economy.has_method("populate_stations"):
					_station_economy.call("populate_stations", _world_layout_cache)
				_using_track_b8_economy = true


func _init_track_b9_society_director() -> void:
	if not ResourceLoader.exists(TRACK_B9_SOCIETY_DIRECTOR_PATH):
		return
	var sc_res: Resource = ResourceLoader.load(TRACK_B9_SOCIETY_DIRECTOR_PATH)
	if not (sc_res is Script) or not (sc_res as Script).can_instantiate():
		return
	var sc_inst: Variant = (sc_res as Script).new()
	if not (sc_inst is Node):
		return
	_society_director = sc_inst as Node
	_society_director.name = "SeedSocietyDialogueDirector"
	add_child(_society_director)
	_build_npc_station_anchors()
	if _society_director.has_method("compute_npc_schedule_targets"):
		var sched: Variant = _society_director.call(
			"compute_npc_schedule_targets",
			_world_minutes / 60.0,
			str(WEATHER_MODES[_weather_index]["id"]),
			_npc_station_anchors,
			_last_sim_state
		)
		if sched is Dictionary:
			_npc_schedule_targets = sched as Dictionary
	_using_track_b9_society = true


func _collect_non_wilds_capital_masks() -> Array:
	var out: Array = []
	var raw_masks: Array = []
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_capital_mask_rects"):
		var rm: Variant = _world_stream.call("get_capital_mask_rects")
		if rm is Array:
			raw_masks = rm as Array
	elif _world_layout_cache.has("capital_mask_rects") and _world_layout_cache["capital_mask_rects"] is Array:
		raw_masks = _world_layout_cache["capital_mask_rects"] as Array
	for item: Variant in raw_masks:
		if item is Dictionary:
			var d: Dictionary = item as Dictionary
			if str(d.get("zone_id", "")) == "Zone W":
				continue
			out.append(d)
	return out


func _init_v02_micro_landscape() -> void:
	var host: Node3D = world_stream_root if world_stream_root != null else self
	if _micro_landscape != null and is_instance_valid(_micro_landscape):
		var cur_dioramas: Array = _micro_landscape.call("get_dioramas") as Array if _micro_landscape.has_method("get_dioramas") else []
		if not cur_dioramas.is_empty():
			return
		# Fix v0.5/v0.7 skip bug: _micro_landscape exists from configure_habitat_v5() but had 0 dioramas attached!
		if _v5_relief_active:
			_attach_v5_micro_landscape_dioramas(Callable(self, "sample_relief_support_v5"))
			return
	else:
		var existing: Node = host.get_node_or_null("SeedMicroLandscapeRuntime")
		if existing is Node3D and is_instance_valid(existing):
			_micro_landscape = existing as Node3D
			var ex_dioramas: Array = _micro_landscape.call("get_dioramas") as Array if _micro_landscape.has_method("get_dioramas") else []
			if not ex_dioramas.is_empty():
				_using_v02_micro_landscape = true
				return
			if _v5_relief_active:
				_attach_v5_micro_landscape_dioramas(Callable(self, "sample_relief_support_v5"))
				return
		else:
			if not ResourceLoader.exists(V02_MICRO_LANDSCAPE_PATH):
				return
			var ml_res: Resource = ResourceLoader.load(V02_MICRO_LANDSCAPE_PATH)
			if not (ml_res is Script) or not (ml_res as Script).can_instantiate():
				return
			var ml_inst: Variant = (ml_res as Script).new()
			if not (ml_inst is Node3D):
				return
			_micro_landscape = ml_inst as Node3D
			_micro_landscape.name = "SeedMicroLandscapeRuntime"

	var non_wilds_masks: Array = _collect_non_wilds_capital_masks()
	if _micro_landscape.has_method("attach_to_world"):
		var res_v: Variant = _micro_landscape.call(
			"attach_to_world",
			host,
			_world_seed,
			_hydrator,
			non_wilds_masks,
			{
				"center_x": 0.0,
				"center_z": -640.0,
				"radius_m": 1650.0,
				"scatter_count": 72,
				"enable_collision": true,
				"enable_scatter": true,
			}
		)
		if res_v is Dictionary and bool((res_v as Dictionary).get("ok", false)):
			_using_v02_micro_landscape = true
		else:
			if _micro_landscape.get_parent() == null:
				host.add_child(_micro_landscape)
			_using_v02_micro_landscape = true
	var spawn_p_ml: Vector3 = _get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0))
	_apply_micro_landscape_shadow_and_vis_budget(spawn_p_ml)


func _collect_v5_wilderness_capital_masks() -> Array:
	var masks: Array = _collect_non_wilds_capital_masks()
	var b_v: Variant = _v5_plan_dict.get("boundsXZ", null)
	if b_v is Array and (b_v as Array).size() >= 4:
		var ba: Array = b_v as Array
		masks.append({
			"id": "v5_relief_pilot_bounds",
			"min_x": minf(float(ba[0]), float(ba[2])) - 16.0,
			"max_x": maxf(float(ba[0]), float(ba[2])) + 16.0,
			"min_z": minf(float(ba[1]), float(ba[3])) - 16.0,
			"max_z": maxf(float(ba[1]), float(ba[3])) + 16.0,
			"y": 34.0,
		})
	return masks


func _attach_v5_micro_landscape_dioramas(support_fn: Callable) -> void:
	if _micro_landscape == null or not is_instance_valid(_micro_landscape):
		_init_v5_micro_landscape_habitat(support_fn)
	if _micro_landscape == null or not is_instance_valid(_micro_landscape):
		return
	var cur_dioramas: Array = _micro_landscape.call("get_dioramas") as Array if _micro_landscape.has_method("get_dioramas") else []
	if not cur_dioramas.is_empty():
		_micro_landscape_dioramas_attached_v5 = true
		return

	var host: Node3D = world_stream_root if world_stream_root != null else self
	var masks: Array = _collect_v5_wilderness_capital_masks()
	if _micro_landscape.has_method("attach_to_world"):
		var res_v: Variant = _micro_landscape.call(
			"attach_to_world",
			host,
			_world_seed,
			_hydrator,
			masks,
			{
				"center_x": 0.0,
				"center_z": -640.0,
				"radius_m": 1650.0,
				"scatter_count": 72,
				"enable_collision": true,
				"enable_scatter": true,
			}
		)
		if res_v is Dictionary and bool((res_v as Dictionary).get("ok", false)):
			_micro_landscape_dioramas_attached_v5 = true
			_using_v02_micro_landscape = true

	# attach_to_world() calls clear_world(), so immediately restore v5 Habitat configuration
	if _micro_landscape.has_method("configure_habitat_v5") and not _v5_plan_json.is_empty():
		_micro_landscape.call("configure_habitat_v5", _world_seed, _v5_plan_json, _hydrator)
	if _micro_landscape.has_method("set_habitat_support_query") and support_fn.is_valid():
		_micro_landscape.call("set_habitat_support_query", support_fn)

	var spawn_p: Vector3 = _get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0))
	_apply_micro_landscape_shadow_and_vis_budget(spawn_p)
	_v5_aerial_cache_dirty = true


func _apply_micro_landscape_shadow_and_vis_budget(viewer_pos: Vector3) -> void:
	if _micro_landscape == null or not is_instance_valid(_micro_landscape):
		return
	var vis_mult: float = 1.0
	var shadow_cutoff_m: float = WILDERNESS_SHADOW_CUTOFF_M
	match _quality_tier:
		"Low":
			vis_mult = 0.58
			shadow_cutoff_m = 15.0
		"Medium":
			vis_mult = 0.80
			shadow_cutoff_m = 20.0
		"Ultra":
			vis_mult = 1.35
			shadow_cutoff_m = 35.0
		_:
			vis_mult = 1.0
			shadow_cutoff_m = 25.0

	var scatter_root: Node = _micro_landscape.get_node_or_null("BiomeCatalogScatter")
	if scatter_root != null:
		for ch: Node in scatter_root.get_children():
			if ch is MultiMeshInstance3D:
				var mmi: MultiMeshInstance3D = ch as MultiMeshInstance3D
				# Wide region-spanning scatter MultiMeshes are > 25m from player -> keep shadows OFF for RTX 4060 budget
				mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				mmi.visibility_range_end = 220.0 * vis_mult
				mmi.visibility_range_end_margin = 18.0
			elif ch is Node3D:
				var n3: Node3D = ch as Node3D
				var dist_m: float = viewer_pos.distance_to(n3.global_position)
				var cast_mode: GeometryInstance3D.ShadowCastingSetting = (
					GeometryInstance3D.SHADOW_CASTING_SETTING_ON
					if dist_m <= shadow_cutoff_m
					else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				)
				_set_shadow_and_vis_recursive(n3, cast_mode, 210.0 * vis_mult, 18.0)

	var dio_root: Node = _micro_landscape.get_node_or_null("ScenicMicroLandscapes")
	if dio_root != null:
		for dch: Node in dio_root.get_children():
			if dch is Node3D:
				var dn3: Node3D = dch as Node3D
				var d_dist: float = viewer_pos.distance_to(dn3.global_position)
				var d_cast: GeometryInstance3D.ShadowCastingSetting = (
					GeometryInstance3D.SHADOW_CASTING_SETTING_ON
					if d_dist <= maxf(shadow_cutoff_m * 3.0, 75.0)
					else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				)
				_set_shadow_and_vis_recursive(dn3, d_cast, 360.0 * vis_mult, 24.0)


func _set_shadow_and_vis_recursive(
	node: Node,
	cast_mode: GeometryInstance3D.ShadowCastingSetting,
	vis_end_m: float,
	vis_margin_m: float
) -> void:
	if node is GeometryInstance3D:
		var gi: GeometryInstance3D = node as GeometryInstance3D
		gi.cast_shadow = cast_mode
		if vis_end_m > 0.0:
			gi.visibility_range_end = vis_end_m
			gi.visibility_range_end_margin = vis_margin_m
	for child: Node in node.get_children():
		_set_shadow_and_vis_recursive(child, cast_mode, vis_end_m, vis_margin_m)


func _init_v02_subsystem_hub() -> void:
	if _subsystem_hub != null and is_instance_valid(_subsystem_hub):
		return
	if not ResourceLoader.exists(V02_SUBSYSTEM_HUB_PATH):
		return
	var hub_res: Resource = ResourceLoader.load(V02_SUBSYSTEM_HUB_PATH)
	if not (hub_res is Script):
		return
	var hub_v: Variant = (hub_res as Script).call("attach_to_world", self, _runtime_node, _hydrator)
	if hub_v is Node and is_instance_valid(hub_v):
		_subsystem_hub = hub_v as Node
		_using_v02_subsystem_hub = true


func _init_v02_world_pack_sdk() -> void:
	if _world_pack_sdk != null and is_instance_valid(_world_pack_sdk):
		return
	var existing: Node = get_node_or_null("SeedWorldPackSdk")
	if existing != null and is_instance_valid(existing):
		_world_pack_sdk = existing
		_using_v02_world_pack_sdk = true
		return
	if not ResourceLoader.exists(V02_WORLD_PACK_SDK_PATH):
		return
	var sdk_res: Resource = ResourceLoader.load(V02_WORLD_PACK_SDK_PATH)
	if not (sdk_res is Script) or not (sdk_res as Script).can_instantiate():
		return
	var sdk_inst: Variant = (sdk_res as Script).new()
	if not (sdk_inst is Node):
		return
	_world_pack_sdk = sdk_inst as Node
	_world_pack_sdk.name = "SeedWorldPackSdk"
	add_child(_world_pack_sdk)
	_using_v02_world_pack_sdk = true


func _make_fluid_field_texture(fill_color: Color) -> ImageTexture:
	var img: Image = Image.create(8, 8, false, Image.FORMAT_RGBAF)
	img.fill(fill_color)
	return ImageTexture.create_from_image(img)


func _ensure_harbor_water_material() -> ShaderMaterial:
	if _harbor_water_mat != null and is_instance_valid(_harbor_water_mat):
		return _harbor_water_mat
	if ResourceLoader.exists(V02_WATER_SURFACE_SHADER_PATH):
		var w_shader: Shader = ResourceLoader.load(V02_WATER_SURFACE_SHADER_PATH) as Shader
		if w_shader != null:
			_harbor_water_mat = ShaderMaterial.new()
			_harbor_water_mat.shader = w_shader
			if _city_composition_runtime == null or not is_instance_valid(_city_composition_runtime):
				_harbor_water_mat.set_shader_parameter("physical_height_tex", _make_fluid_field_texture(Color(0.0, 4.5, 0.0, 0.0)))
				_harbor_water_mat.set_shader_parameter("physical_velocity_tex", _make_fluid_field_texture(Color(0.4, -0.8, 0.0, 0.0)))
				_harbor_water_mat.set_shader_parameter("waterwheel_wake", Vector4(-318.0, -482.0, 2.4, 1.5))
	return _harbor_water_mat


func _init_v02_water_weather_and_vessel() -> void:
	var water_mats: Array = []
	var waterfall_mats: Array = []
	var stream_parent: Node3D = world_stream_root if world_stream_root != null else self

	# 1. Live Harbor Bay water material & surface:
	#    Under v0.7 unified visual site, legacy fixed rectangular planes (`HarborChannelWater` &
	#    `OuterSeaHorizonWater`) are retired in favor of connected shoreline-clipped sections
	#    (`WaterfrontShorelineV7`), keeping only a clean reflection host node.
	var harbor_mat: ShaderMaterial = _ensure_harbor_water_material()
	if harbor_mat != null:
		if _harbor_water_root == null:
			_harbor_water_root = Node3D.new()
			if _v7_shoreline_active:
				_harbor_water_root.name = "HarborWaterReflectionHost"
				_harbor_water_root.set_meta("site_revision_v7", _v7_site_revision_id)
				_harbor_water_root.set_meta("legacy_harbor_planes_retired", true)
				stream_parent.add_child(_harbor_water_root)
			else:
				_harbor_water_root.name = "HarborBayWaterSurface"
				stream_parent.add_child(_harbor_water_root)
				var bay_sections: Array[Dictionary] = [
					{"name": "HarborChannelWater", "pos": Vector3(0.0, 0.0, -180.0), "size": Vector2(280.0, 232.0), "sub": 24},
					{"name": "OuterSeaHorizonWater", "pos": Vector3(0.0, -0.04, 240.0), "size": Vector2(1800.0, 440.0), "sub": 20},
				]
				for sec: Dictionary in bay_sections:
					var mi := MeshInstance3D.new()
					mi.name = str(sec["name"])
					var pm := PlaneMesh.new()
					pm.size = sec["size"] as Vector2
					var sub: int = int(sec["sub"])
					pm.subdivide_width = sub
					pm.subdivide_depth = sub
					mi.mesh = pm
					mi.position = sec["pos"] as Vector3
					mi.material_override = harbor_mat
					mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
					_harbor_water_root.add_child(mi)
		water_mats.append(harbor_mat)

	# 2. Thick volumetric Hydro-Mill waterfall curtain (strictly gated by live _sluice_open state)
	if _waterfall_volume_mesh == null and hydro_anchor != null and ResourceLoader.exists(V02_WATERFALL_SHADER_PATH):
		var wf_shader: Shader = ResourceLoader.load(V02_WATERFALL_SHADER_PATH) as Shader
		if wf_shader != null:
			_waterfall_volume_mat = ShaderMaterial.new()
			_waterfall_volume_mat.shader = wf_shader
			_waterfall_volume_mat.set_shader_parameter("curtain_thickness_m", 0.88)
			_waterfall_volume_mat.set_shader_parameter("fall_speed_mps", 9.6)
			_waterfall_volume_mat.set_shader_parameter("aeration_core_strength", 0.94)
			_waterfall_volume_mat.set_shader_parameter("plunge_mist_height_01", 0.30)

			_waterfall_volume_mesh = MeshInstance3D.new()
			_waterfall_volume_mesh.name = "HydroWaterfallVolume"
			_waterfall_volume_mesh.mesh = LocalGeometry.waterfall(1.18, 6.05, 0.90)
			_waterfall_volume_mesh.position = Vector3(-1.05, 3.15, 0.0)
			_waterfall_volume_mesh.material_override = _waterfall_volume_mat
			_waterfall_volume_mesh.visible = _sluice_open
			_waterfall_volume_mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			hydro_anchor.add_child(_waterfall_volume_mesh)
			waterfall_mats.append(_waterfall_volume_mat)

	# 2b. Bind live non-constant harbor bathymetry, shoreline/pier foam, reflection rig & sluice domain
	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		_city_composition_runtime.bind_water_domain(
			_harbor_water_mat,
			_waterfall_volume_mat,
			_waterfall_volume_mesh,
			waterfall_fog,
			_harbor_water_root,
			_quality_tier,
			_city_composition_runtime.get_active_lighting_frame(),
			_sluice_open
		)

	# 3. Attach SeedAtmosphereWeatherV2 (Opt 2 Everyday Volumetric Weather + Opt 1/2 Water + Rare Opt 3 Hook)
	if _atmosphere_v2 == null and ResourceLoader.exists(V02_ATMOSPHERE_V2_PATH):
		var av2_res: Resource = ResourceLoader.load(V02_ATMOSPHERE_V2_PATH)
		if av2_res is Script and (av2_res as Script).can_instantiate():
			var av2_inst: Variant = (av2_res as Script).new()
			if av2_inst is Node3D:
				_atmosphere_v2 = av2_inst as Node3D
				_atmosphere_v2.name = "SeedAtmosphereWeatherV2"
				_atmosphere_v2.set("sun_azimuth_degrees", SeedCityCompositionRuntime.CAPITAL_HERO_SUN_AZIMUTH_DEG)
				if _atmosphere_v2.has_method("attach_to_world"):
					_atmosphere_v2.call("attach_to_world", self, sun_light, world_env, [], water_mats, waterfall_mats)
					if _atmosphere_v2.has_method("set_day_phase"):
						_atmosphere_v2.call("set_day_phase", _world_minutes / (24.0 * 60.0))
					if _atmosphere_v2.has_method("set_everyday_weather"):
						_atmosphere_v2.call("set_everyday_weather", _map_weather_id_to_v2(str(WEATHER_MODES[_weather_index]["id"])))
					_using_v02_atmosphere = true

	# 4. Attach real-scale 30m wind-propelled Brigantine moored alongside Zone A West Wharf Quay
	if _vessel_wind_rig == null and ResourceLoader.exists(V02_VESSEL_WIND_RIG_PATH):
		var vr_res: Resource = ResourceLoader.load(V02_VESSEL_WIND_RIG_PATH)
		if vr_res is Script and (vr_res as Script).can_instantiate():
			var vr_inst: Variant = (vr_res as Script).new()
			if vr_inst is Node3D:
				_vessel_wind_rig = vr_inst as Node3D
				_vessel_wind_rig.name = "HarborBrigantineRig"
				if _vessel_wind_rig.has_method("attach_to_world"):
					var ship_spawn := Vector3(-133.5, 0.0, -184.0)
					var attach_res: Variant = _vessel_wind_rig.call(
						"attach_to_world",
						stream_parent,
						"Brigantine",
						ship_spawn,
						0.0,
						_atmosphere_v2,
						_harbor_water_mat
					)
					if attach_res is Dictionary and bool((attach_res as Dictionary).get("ok", false)):
						if _vessel_wind_rig.has_method("set_initial_state"):
							_vessel_wind_rig.call("set_initial_state", ship_spawn, Vector3.ZERO, 0.0)
						if _vessel_wind_rig.has_method("set_controls"):
							_vessel_wind_rig.call("set_controls", PI * 0.5, 1.0, 0.0, false, 0.0)
						# Settle mooring buoyancy cleanly beside the West Wharf boarding gangplank
						if _vessel_wind_rig.has_method("step_vessel"):
							for _s: int in range(6):
								_vessel_wind_rig.call("step_vessel", 0.05)
						_using_v02_vessel = true


func _init_v04_subsystems() -> void:
	var rpg_prog: Node = null
	if _subsystem_hub != null and is_instance_valid(_subsystem_hub) and _subsystem_hub.has_method("get_rpg_progression"):
		var raw_rpg: Variant = _subsystem_hub.call("get_rpg_progression")
		if raw_rpg is Node and is_instance_valid(raw_rpg):
			rpg_prog = raw_rpg as Node

	# 1. V04-SAIL: Playable 30m Brigantine walkable gangplank + [E] quarterdeck helm + wind sailing
	if _vessel_helm_ctrl == null and _vessel_wind_rig != null and is_instance_valid(_vessel_wind_rig) and ResourceLoader.exists(V04_VESSEL_HELM_PATH):
		var vh_res: Resource = ResourceLoader.load(V04_VESSEL_HELM_PATH)
		if vh_res is Script and (vh_res as Script).can_instantiate():
			var vh_inst: Variant = (vh_res as Script).new()
			if vh_inst is Node3D:
				_vessel_helm_ctrl = vh_inst as Node3D
				_vessel_helm_ctrl.name = "SeedVesselHelmController"
				if _vessel_helm_ctrl.has_method("attach_to_world"):
					var vh_attach: Variant = _vessel_helm_ctrl.call(
						"attach_to_world",
						self,
						_vessel_wind_rig,
						player,
						_atmosphere_v2,
						hud,
						{
							"auto_step_physics": true,
							"step_vessel_rig_internally": true,
						}
					)
					if vh_attach is Dictionary and bool((vh_attach as Dictionary).get("ok", false)):
						_using_v04_vessel_helm = true

	# 2. V04-WARDROBE-SYNC: Unified 3P garment <-> 1P sculpted sleeve/bracer sync + stats
	if _wardrobe_1p_sync == null and player != null and ResourceLoader.exists(V04_WARDROBE_SYNC_PATH):
		var ws_res: Resource = ResourceLoader.load(V04_WARDROBE_SYNC_PATH)
		if ws_res is Script and (ws_res as Script).can_instantiate():
			var ws_inst: Variant = (ws_res as Script).new()
			if ws_inst is Node:
				_wardrobe_1p_sync = ws_inst as Node
				_wardrobe_1p_sync.name = "SeedWardrobe1pSync"
				add_child(_wardrobe_1p_sync)
				_wardrobe_1p_sync.set_formal_wardrobe_handler(func(request: Dictionary) -> Dictionary:
					return PlayerWardrobe.handle(self, request))
				if _wardrobe_1p_sync.has_method("attach_to_world"):
					_wardrobe_1p_sync.call("attach_to_world", player, _hero_wearable_fitter, rpg_prog, hud, _hero_avatar_node)
					_using_v04_wardrobe_sync = bool(_wardrobe_1p_sync.call("is_attached")) if _wardrobe_1p_sync.has_method("is_attached") else true
					if _hero_wearable_fitter != null and is_instance_valid(_hero_wearable_fitter):
						_hero_wearable_count = _hero_wearable_fitter.get_fitted_count()

	# 3. V04-COMBAT-ECOLOGY: Wilds emergent ecology, Rank x Role + Commander combat, synergies & 6-gate naming
	if _combat_ecology_loop == null and ResourceLoader.exists(V04_COMBAT_ECOLOGY_PATH):
		var ce_res: Resource = ResourceLoader.load(V04_COMBAT_ECOLOGY_PATH)
		if ce_res is Script and (ce_res as Script).can_instantiate():
			var ce_inst: Variant = (ce_res as Script).new()
			if ce_inst is Node3D:
				_combat_ecology_loop = ce_inst as Node3D
				_combat_ecology_loop.name = "SeedCombatEcologyLoop"
				if _combat_ecology_loop.has_method("attach_to_world"):
					var ce_attach: Variant = _combat_ecology_loop.call("attach_to_world", self, _npc_ecology, rpg_prog, _audio_director, hud)
					if ce_attach is Dictionary and bool((ce_attach as Dictionary).get("ok", false)):
						_using_v04_combat_ecology = true
						# SeedWorldMain drives _npc_ecology.step_visuals() ONCE per frame directly.
						_combat_ecology_loop.set("manage_npc_visuals_stepping", false)
						var wilds_pos: Vector3 = _get_district_pos("wilds_camp", Vector3(-740.0, 34.0, -620.0))
						if _combat_ecology_loop.has_method("register_campfire"):
							_combat_ecology_loop.call("register_campfire", "wilds_campfire", wilds_pos + Vector3(2.0, 0.2, -4.0), true)

	# 4. V04-PERF-REGRESSION: 4-tier 1080p60 profiler + physics-invariance visual budget governor + HUD FPS
	if _perf_telemetry_v2 == null and ResourceLoader.exists(V04_PERF_TELEMETRY_PATH):
		var pt_res: Resource = ResourceLoader.load(V04_PERF_TELEMETRY_PATH)
		if pt_res is Script and (pt_res as Script).can_instantiate():
			var pt_inst: Variant = (pt_res as Script).new()
			if pt_inst is Node:
				_perf_telemetry_v2 = pt_inst as Node
				_perf_telemetry_v2.name = "SeedPerfTelemetryV2"
				_perf_telemetry_v2.set("enable_f2_hotkey", false)
				if _perf_telemetry_v2.has_method("attach_to_world"):
					var pt_attach: Variant = _perf_telemetry_v2.call(
						"attach_to_world",
						self,
						_world_stream,
						_terrain_streamer,
						_atmosphere_v2,
						hud,
						_quality_tier
					)
					if pt_attach is Dictionary and bool((pt_attach as Dictionary).get("ok", false)):
						_using_v04_perf_telemetry = true
						if _perf_telemetry_v2.has_method("register_water_material"):
							if _harbor_water_mat != null:
								_perf_telemetry_v2.call("register_water_material", _harbor_water_mat)
							if _trough_water_mat != null:
								_perf_telemetry_v2.call("register_water_material", _trough_water_mat)
						if player != null and player.camera != null and _perf_telemetry_v2.has_method("bind_camera"):
							_perf_telemetry_v2.call("bind_camera", player.camera)


func _map_weather_id_to_v2(weather_id: String) -> String:
	match weather_id.strip_edges().to_lower():
		"overcast":
			return "Overcast"
		"rain":
			return "Rain"
		"ash_storm", "storm":
			return "Storm"
		"snow":
			return "Snow"
		"valley_mist":
			return "ValleyMist"
		_:
			return "Clear"


func toggle_water_render_style() -> int:
	if _atmosphere_v2 == null or not is_instance_valid(_atmosphere_v2) or not _atmosphere_v2.has_method("set_water_render_style"):
		return 0
	var cur: int = int(_atmosphere_v2.call("get_water_render_style"))
	var next_style: int = 1 if cur == 0 else 0
	var applied: int = int(_atmosphere_v2.call("set_water_render_style", next_style))
	if hud != null:
		var label: String = "Opt 1 阶梯体素风格水体" if applied == 1 else "Opt 2 光学焦散深度水体"
		hud.show_toast("水体渲染模式 [F6]: %s (底层物理严格不变)" % label, 2.0)
	return applied


func trigger_anomalous_weather_event(mode_name: String, event_id: String = "evt_manual_anomaly", duration_s: float = 120.0) -> Dictionary:
	if _atmosphere_v2 == null or not is_instance_valid(_atmosphere_v2):
		return {"accepted": false, "reason": "atmosphere_v2_unavailable"}
	var clean_mode: String = mode_name.strip_edges()
	var res: Dictionary
	if clean_mode.is_empty() or clean_mode.to_lower() == "none":
		res = _atmosphere_v2.call("clear_anomalous_event") as Dictionary
		if hud != null:
			hud.show_toast("异常天象已消散, 恢复日常 Opt 2 体积大气", 2.0)
		return {"accepted": true, "active_mode": "None", "state": res}
	res = _atmosphere_v2.call("trigger_anomalous_event", clean_mode, event_id, duration_s) as Dictionary
	if bool(res.get("accepted", false)) and hud != null:
		hud.show_toast("稀有异常天象触发 [Opt 3]: %s" % str(res.get("active_mode", clean_mode)), 2.4)
	return res


func cycle_anomalous_weather_event() -> Dictionary:
	var modes: Array[String] = ["ArcaneDusk", "BloodMoon", "AshTempest", "None"]
	var target: String = modes[_anomalous_weather_cycle_idx % modes.size()]
	_anomalous_weather_cycle_idx = (_anomalous_weather_cycle_idx + 1) % modes.size()
	return trigger_anomalous_weather_event(target, "evt_world_%s" % target.to_lower(), 120.0)


func _build_npc_station_anchors() -> void:
	_npc_station_anchors.clear()
	var spawns: Variant = _world_layout_cache.get("district_spawns", {})
	if spawns is Dictionary:
		var sd: Dictionary = spawns as Dictionary
		if sd.has("market_plaza") and sd["market_plaza"] is Vector3:
			var mp: Vector3 = sd["market_plaza"] as Vector3
			_npc_station_anchors["market_plaza"] = mp
			_npc_station_anchors["tavern_hearth"] = mp + Vector3(-20.0, 0.0, 16.0)
	var raw_npcs: Variant = _world_layout_cache.get("npc_stations", [])
	if raw_npcs is Array:
		for item: Variant in (raw_npcs as Array):
			if item is Dictionary:
				var nd: Dictionary = item as Dictionary
				var nid: String = str(nd.get("id", ""))
				var npos: Variant = nd.get("pos", null)
				if not nid.is_empty() and npos is Vector3:
					_npc_station_anchors[nid] = npos as Vector3


func _play_sfx(cue_id: String, world_pos: Vector3 = Vector3.ZERO, pitch_jitter: float = 0.08) -> void:
	if _audio_director == null or not is_instance_valid(_audio_director) or not _audio_director.has_method("play_sfx"):
		return
	var pos: Vector3 = world_pos
	if pos.length_squared() <= 1e-8 and player != null and is_instance_valid(player):
		pos = player.global_position
	_audio_director.call("play_sfx", cue_id, pos, pitch_jitter)


## Fix pre-_ready AnimatableBody3D/RigidBody3D Jolt transform desync when moving
## HydroMillAnchor to capital_site_plan.json's world_layout["hydro_mill_anchor"].
func _align_hydro_mill_anchor_to_world(layout: Dictionary) -> void:
	if hydro_anchor == null or not layout.has("hydro_mill_anchor"):
		return
	var target_anchor: Vector3 = layout["hydro_mill_anchor"] as Vector3
	var old_anchor: Vector3 = hydro_anchor.global_position
	var delta_vec: Vector3 = target_anchor - old_anchor

	# 1. Suspend sync_to_physics on BOTH AnimatableBody3D actors before moving parent anchor
	var had_sluice_sync: bool = false
	if sluice_gate != null:
		had_sluice_sync = sluice_gate.sync_to_physics
		sluice_gate.sync_to_physics = false
	var had_bucket_sync: bool = false
	if bucket_controller != null:
		had_bucket_sync = bucket_controller.sync_to_physics
		bucket_controller.sync_to_physics = false

	# 2. Move HydroMillAnchor to true-scale site plan coordinates
	hydro_anchor.global_position = target_anchor

	# 3. Resync SluiceGate local offset + Jolt PhysicsServer3D body state cleanly
	if sluice_gate != null:
		var sluice_y: float = _sluice_open_y if _sluice_open else _sluice_closed_y
		sluice_gate.position = Vector3(SLUICE_LOCAL_X, sluice_y, SLUICE_LOCAL_Z)
		if sluice_gate.is_inside_tree() and sluice_gate.get_rid().is_valid():
			PhysicsServer3D.body_set_state(
				sluice_gate.get_rid(),
				PhysicsServer3D.BODY_STATE_TRANSFORM,
				sluice_gate.global_transform
			)
		sluice_gate.sync_to_physics = had_sluice_sync

	# 4. Shift MPM controller domain & source
	if mpm_controller != null and delta_vec.length_squared() >= 1e-4:
		mpm_controller.domain_min += delta_vec
		mpm_controller.source_position += delta_vec

	# 5. Ground BucketController rest pose flush on top of BucketSupportBench (0 air gap!)
	# Note: keep sync_to_physics = false BEFORE set_pose_immediate so Jolt does not
	# overwrite BucketController back to its pre-_ready (-1.6, 1.38, -0.52) transform
	# on the first physics flush.
	if bucket_controller != null:
		var bench_world: Vector3 = target_anchor + BUCKET_BENCH_LOCAL_POS
		var grounded_rest: Vector3 = Vector3(bench_world.x, bench_world.y + BUCKET_BENCH_HEIGHT_M, bench_world.z)
		bucket_controller.rest_position = grounded_rest
		bucket_controller.waterfall_catch_position = target_anchor + BUCKET_WATERFALL_LOCAL_POS
		bucket_controller.carry_over_trough_position = target_anchor + BUCKET_CARRY_LOCAL_POS
		if bucket_controller.has_method("seat_on_support_surface"):
			bucket_controller.seat_on_support_surface(Vector2(bench_world.x, bench_world.z), bench_world.y + BUCKET_BENCH_HEIGHT_M)
		else:
			bucket_controller.position = grounded_rest - target_anchor
			bucket_controller.set_pose_immediate(grounded_rest, Vector3.ZERO)
			bucket_controller.release_manual_pose_override()
		if bucket_controller.is_inside_tree() and bucket_controller.get_rid().is_valid():
			PhysicsServer3D.body_set_state(
				bucket_controller.get_rid(),
				PhysicsServer3D.BODY_STATE_TRANSFORM,
				bucket_controller.global_transform
			)
		bucket_controller.sync_to_physics = had_bucket_sync

	# 6. Resync WaterwheelRig Jolt bodies & CanalCliff StaticBody3D
	if waterwheel_rig != null:
		if waterwheel_rig.axle_anchor != null and waterwheel_rig.axle_anchor.get_rid().is_valid():
			PhysicsServer3D.body_set_state(
				waterwheel_rig.axle_anchor.get_rid(),
				PhysicsServer3D.BODY_STATE_TRANSFORM,
				waterwheel_rig.axle_anchor.global_transform
			)
		if waterwheel_rig.wheel_body != null and waterwheel_rig.wheel_body.get_rid().is_valid():
			waterwheel_rig.wheel_body.position = Vector3.ZERO
			PhysicsServer3D.body_set_state(
				waterwheel_rig.wheel_body.get_rid(),
				PhysicsServer3D.BODY_STATE_TRANSFORM,
				waterwheel_rig.global_transform
			)

	var cliff: Node = hydro_anchor.get_node_or_null("CanalCliff")
	if cliff is StaticBody3D and (cliff as StaticBody3D).get_rid().is_valid():
		PhysicsServer3D.body_set_state(
			(cliff as StaticBody3D).get_rid(),
			PhysicsServer3D.BODY_STATE_TRANSFORM,
			(cliff as StaticBody3D).global_transform
		)


func get_hydro_alignment_diagnostics() -> Dictionary:
	var anchor_pos: Vector3 = hydro_anchor.global_position if hydro_anchor != null else Vector3.ZERO
	var gate_mesh: Node3D = hydro_anchor.get_node_or_null("SluiceGate/GateMesh") as Node3D if hydro_anchor != null else null
	var gate_pos: Vector3 = gate_mesh.global_position if gate_mesh != null else (sluice_gate.global_position if sluice_gate != null else Vector3.ZERO)
	var bucket_mesh: Node3D = hydro_anchor.get_node_or_null("BucketController/ProceduralBucket") as Node3D if hydro_anchor != null else null
	var bucket_pos: Vector3 = bucket_mesh.global_position if bucket_mesh != null else (bucket_controller.global_position if bucket_controller != null else Vector3.ZERO)
	var wheel_pos: Vector3 = waterwheel_rig.get_wheel_center() if waterwheel_rig != null else anchor_pos

	return {
		"hydro_anchor_pos": anchor_pos,
		"sluice_gate_mesh_pos": gate_pos,
		"bucket_mesh_pos": bucket_pos,
		"wheel_center_pos": wheel_pos,
		"sluice_dist_m": snappedf(gate_pos.distance_to(anchor_pos), 0.01),
		"bucket_dist_m": snappedf(bucket_pos.distance_to(anchor_pos), 0.01),
		"wheel_dist_m": snappedf(wheel_pos.distance_to(anchor_pos), 0.01),
	}


## ============================================================================
## Clothed 6-Race Playable Hero Avatar + Live Race Switching (M menu / F7)
## ============================================================================

func _normalize_race_id(raw_id: String) -> String:
	var clean: String = raw_id.strip_edges().to_lower()
	if LEGACY_CHARACTER_RACE_MAP.has(clean):
		return str(LEGACY_CHARACTER_RACE_MAP[clean])
	for r: Dictionary in PLAYABLE_RACES:
		if str(r["id"]).to_lower() == clean or str(r["entry_id"]).to_lower() == clean or str(r["name_en"]).to_lower() == clean:
			return str(r["id"])
	if AppearanceDraftController.RACE_LABELS_ZH.has(clean):
		return clean
	return str(PLAYABLE_RACES[0]["id"])


func _get_race_spec(race_id: String) -> Dictionary:
	var norm: String = _normalize_race_id(race_id)
	for r: Dictionary in PLAYABLE_RACES:
		if str(r["id"]) == norm:
			return r
	var studio_race := StudioSites.resolve_race(norm)
	return studio_race if not studio_race.is_empty() else PLAYABLE_RACES[0]


func get_playable_races() -> Array[Dictionary]:
	return PLAYABLE_RACES.duplicate(true)


func get_active_race_info() -> Dictionary:
	var spec: Dictionary = _get_race_spec(_selected_character_id)
	var out: Dictionary = spec.duplicate(true)
	out["wearable_count"] = _hero_wearable_count
	out["garment_ids"] = _hero_garment_ids.duplicate()
	out["hydrated_from"] = _hero_hydrated_from
	return out


func get_hero_wearable_count() -> int:
	return _hero_wearable_count


func switch_playable_race(race_id: String) -> Dictionary:
	if _studio_embarked:
		return {"ok": false, "reason": "race_locked"}
	var norm: String = _normalize_race_id(race_id)
	_selected_character_id = norm
	_hydrate_player_voxel_avatar()

	var info: Dictionary = get_active_race_info()
	if hud != null:
		hud.set_active_race_highlight(_selected_character_id)
		hud.show_toast("主角种族切换为: %s (已穿戴 %d 件起始服饰)" % [str(info["label"]), _hero_wearable_count], 2.2)
		hud.push_log("角色外观已切换为 %s, 穿戴 %d 件起始装备。" % [str(info["name_zh"]), _hero_wearable_count], "action")

	submit_runtime_command("set_tag", {
		"key": "player_race_id",
		"value": _selected_character_id,
	})
	playable_race_changed.emit(_selected_character_id, info)
	return {"ok": true, "race": info}


func cycle_playable_race() -> Dictionary:
	var cur_idx: int = 0
	for i: int in range(PLAYABLE_RACES.size()):
		if str(PLAYABLE_RACES[i]["id"]) == _selected_character_id:
			cur_idx = i
			break
	var next_race: Dictionary = PLAYABLE_RACES[(cur_idx + 1) % PLAYABLE_RACES.size()]
	return switch_playable_race(str(next_race["id"]))


func _hydrate_player_voxel_avatar() -> void:
	if player == null:
		return
	var avatar_root: Node3D = player.get_node_or_null("AvatarVisual") as Node3D
	if avatar_root == null:
		return

	# Detach SeedWardrobe1pSync before freeing previous avatar & fitter so 0 stale refs or orphans remain
	var saved_wardrobe_state: Dictionary = {}
	var reattach_wardrobe: bool = false
	if _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync) and _wardrobe_1p_sync.has_method("is_attached") and bool(_wardrobe_1p_sync.call("is_attached")):
		if _wardrobe_1p_sync.has_method("export_state"):
			var raw_ws: Variant = _wardrobe_1p_sync.call("export_state")
			if raw_ws is Dictionary:
				saved_wardrobe_state = (raw_ws as Dictionary).duplicate(true)
		if _wardrobe_1p_sync.has_method("detach_from_world"):
			_wardrobe_1p_sync.call("detach_from_world")
		reattach_wardrobe = true

	# Synchronously tear down Character v2 assembler/rig before freeing previous avatar (0 orphans!)
	_teardown_hero_character_v2_nodes()

	# Synchronously remove & free previous avatar + wearables + fitter (0 orphans!)
	_hero_avatar_node = null
	_hero_animator = null
	_hero_wearable_fitter = null
	_hero_wearable_count = 0
	_hero_garment_ids.clear()
	_hero_hydrated_from = "fallback"

	for child: Node in avatar_root.get_children():
		avatar_root.remove_child(child)
		child.free()

	var race: Dictionary = _get_race_spec(_selected_character_id)
	var hero_entry_id: String = str(race["entry_id"])
	var archetype: String = str(race.get("archetype", "standard"))
	var upper_id: String = str(race.get("upper_garment", "")).strip_edges()
	var cloak_id: String = str(race.get("cloak_garment", "")).strip_edges()

	var catalog_wearables: Array = []
	if _studio_embarked:
		# Preview items and old per-race examples have no ownership in a new studio game.
		upper_id = ""
		cloak_id = ""
	if not upper_id.is_empty():
		if _hydrator == null or not _hydrator.has_method("has_formal_asset") or bool(_hydrator.call("has_formal_asset", upper_id)):
			catalog_wearables.append({"entry_id": upper_id, "slot": "torso", "body_radius": 0.28})
	if not cloak_id.is_empty():
		if _hydrator == null or not _hydrator.has_method("has_formal_asset") or bool(_hydrator.call("has_formal_asset", cloak_id)):
			catalog_wearables.append({"entry_id": cloak_id, "slot": "cape", "body_radius": 0.28})

	var hero_node: Node3D = null
	var fitter: WearableFitter = null
	var hydrated_eye_mats: Array[ShaderMaterial] = []

	if not _studio_embarked and _hydrator != null and _hydrator.has_method("hydrate_asset"):
		var hres: Dictionary = _hydrator.call(
			"hydrate_asset",
			hero_entry_id,
			avatar_root,
			Transform3D.IDENTITY,
			{
				"node_name": "HeroVoxelAvatar",
				"as_creature": true,
				"family_id": str(race.get("family_id", "human")),
				"archetype": "biped",
				"collision": false,
				"wearables": catalog_wearables,
			}
		)
		if bool(hres.get("ok", false)) and hres.get("node", null) is Node3D:
			hero_node = hres["node"] as Node3D
			_hero_hydrated_from = str(hres.get("hydrated_from", "fallback"))
			if hres.get("animator", null) is CreatureAnimator:
				_hero_animator = hres["animator"] as CreatureAnimator
			if hres.get("wearable_fitter", null) is WearableFitter:
				fitter = hres["wearable_fitter"] as WearableFitter
			var raw_em: Variant = hres.get("eye_materials", [])
			if raw_em is Array:
				for em_v: Variant in (raw_em as Array):
					if em_v is ShaderMaterial and is_instance_valid(em_v):
						hydrated_eye_mats.append(em_v as ShaderMaterial)
			if _hero_hydrated_from != "fallback":
				_loaded_glb_count += 1
				for cw: Variant in catalog_wearables:
					if cw is Dictionary:
						_hero_garment_ids.append(str((cw as Dictionary)["entry_id"]))

	if hero_node == null:
		hero_node = Node3D.new()
		hero_node.name = "HeroVoxelAvatar"
		avatar_root.add_child(hero_node)

	if fitter == null:
		fitter = WearableFitter.new()
		fitter.name = "HeroWearableFitter"
		hero_node.add_child(fitter)

	_hero_avatar_node = hero_node
	_hero_wearable_fitter = fitter
	_hero_anim_primitive = "idle"
	_hero_eye_materials_v2 = hydrated_eye_mats
	_attach_hero_character_v2_rig(hero_node, fitter, race, archetype)

	# Fit layered voxel starter trousers, boots, and leather belt onto the active skeleton
	# AFTER HeroAvatarRigV2 is mounted (and FallbackVoxelRig stripped) so 0 freed refs occur!
	if not _studio_embarked:
		_fit_starter_voxel_garments(hero_node, fitter, race, archetype)
	_hero_wearable_count = maxi(fitter.get_fitted_count(), _hero_assembler_v2.get_mounted_records().size() if _hero_assembler_v2 != null else 0)
	_init_hero_xpbd_cloth()

	if reattach_wardrobe and _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync):
		var rpg_rebind: Node = null
		if _subsystem_hub != null and is_instance_valid(_subsystem_hub) and _subsystem_hub.has_method("get_rpg_progression"):
			var raw_rpg_r: Variant = _subsystem_hub.call("get_rpg_progression")
			if raw_rpg_r is Node and is_instance_valid(raw_rpg_r):
				rpg_rebind = raw_rpg_r as Node
		_wardrobe_1p_sync.call("attach_to_world", player, _hero_wearable_fitter, rpg_rebind, hud, _hero_avatar_node)
		if not saved_wardrobe_state.is_empty() and _wardrobe_1p_sync.has_method("import_state"):
			_wardrobe_1p_sync.call("import_state", saved_wardrobe_state)
		_hero_wearable_count = maxi(_hero_wearable_fitter.get_fitted_count(), _hero_assembler_v2.get_mounted_records().size() if _hero_assembler_v2 != null else 0)

	var target_eye_scale: float = float(race.get("eye_scale", 1.0))
	if _preserving_custom_recipe_on_rehydrate and not _hero_appearance_recipe_v2.is_empty():
		var custom_hs: float = float(_hero_appearance_recipe_v2.get("heightScale", 0.0))
		if custom_hs >= 0.72 and custom_hs <= 1.25:
			target_eye_scale = clampf(custom_hs, 0.72, 1.18)
	player.set_avatar_eye_height_scale(target_eye_scale)
	if is_instance_valid(_hunt):
		_hunt.refit()
		_hunt.sync_slot()
	if player.has_method("_sync_avatar_shadow_mode"):
		player.call("_sync_avatar_shadow_mode")


func _init_hero_xpbd_cloth() -> void:
	_hero_cape_sheet.clear()
	_hero_xpbd_last_audit.clear()
	_using_v02_xpbd_cloth = false
	if _hero_avatar_node == null or not is_instance_valid(_hero_avatar_node):
		return
	if _hero_xpbd_collider_script == null and ResourceLoader.exists(V02_XPBD_CLOTH_PATH):
		var sres: Resource = ResourceLoader.load(V02_XPBD_CLOTH_PATH)
		if sres is Script:
			_hero_xpbd_collider_script = sres as Script
	if _hero_xpbd_collider_script == null:
		return
	var sheet_v: Variant = _hero_xpbd_collider_script.call("create_cape_sheet", _hero_avatar_node, 5, 7, 0.46, 0.84)
	if sheet_v is Dictionary and not (sheet_v as Dictionary).is_empty():
		_hero_cape_sheet = sheet_v as Dictionary
		_using_v02_xpbd_cloth = true


func _fit_starter_voxel_garments(
	hero_node: Node3D,
	fitter: WearableFitter,
	race: Dictionary,
	archetype: String
) -> void:
	var arch_scale: Vector3 = WearableFitter.BODY_ARCHETYPE_SCALES.get(archetype, Vector3.ONE) as Vector3
	var tunic_col: Color = race.get("tunic_color", Color(0.24, 0.34, 0.50, 1.0)) as Color
	var trouser_col: Color = race.get("trouser_color", Color(0.22, 0.21, 0.20, 1.0)) as Color
	var boot_col: Color = race.get("boot_color", Color(0.30, 0.20, 0.13, 1.0)) as Color

	# If catalog upper garment wasn't fitted (e.g. unbaked standalone mode), fit a voxel traveler tunic
	if fitter.get_fitted_count() == 0:
		var tunic_node: Node3D = _make_voxel_garment_piece("StarterTunic", Vector3(0.48, 0.56, 0.28) * arch_scale, tunic_col)
		fitter.fit_wearable(hero_node, "torso", tunic_node, 0.26 * arch_scale.x)
		_hero_garment_ids.append("starter_voxel_tunic")

	# Leather belt with brass buckle
	var belt_node: Node3D = _make_voxel_garment_piece("StarterBelt", Vector3(0.46, 0.10, 0.28) * arch_scale, Color(0.34, 0.21, 0.12, 1.0), Color(0.86, 0.68, 0.28, 1.0))
	fitter.fit_wearable(hero_node, "belt", belt_node, 0.24 * arch_scale.x)
	_hero_garment_ids.append("starter_leather_belt")

	# Tailored trousers (left & right thigh greaves/trousers)
	var trouser_l: Node3D = _make_voxel_garment_piece("StarterTrouserL", Vector3(0.18, 0.38, 0.19) * arch_scale, trouser_col)
	fitter.fit_wearable(hero_node, "thigh_l", trouser_l, 0.16 * arch_scale.x)
	var trouser_r: Node3D = _make_voxel_garment_piece("StarterTrouserR", Vector3(0.18, 0.38, 0.19) * arch_scale, trouser_col)
	fitter.fit_wearable(hero_node, "thigh_r", trouser_r, 0.16 * arch_scale.x)
	_hero_garment_ids.append("starter_traveler_trousers")

	# Reinforced leather boots (left & right feet)
	var boot_l: Node3D = _make_voxel_garment_piece("StarterBootL", Vector3(0.15, 0.16, 0.24) * arch_scale, boot_col)
	fitter.fit_wearable(hero_node, "foot_l", boot_l, 0.14 * arch_scale.x)
	var boot_r: Node3D = _make_voxel_garment_piece("StarterBootR", Vector3(0.15, 0.16, 0.24) * arch_scale, boot_col)
	fitter.fit_wearable(hero_node, "foot_r", boot_r, 0.14 * arch_scale.x)
	_hero_garment_ids.append("starter_leather_boots")


func _make_voxel_garment_piece(
	piece_name: String,
	dims: Vector3,
	base_col: Color,
	accent_col: Color = Color(0.0, 0.0, 0.0, 0.0)
) -> Node3D:
	var holder := Node3D.new()
	holder.name = piece_name

	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	_append_garment_box(st, Vector3.ZERO, dims, base_col)
	if accent_col.a > 0.1:
		_append_garment_box(st, Vector3(0.0, 0.0, dims.z * 0.52), Vector3(dims.x * 0.24, dims.y * 0.85, 0.04), accent_col)
	st.generate_normals()

	var mi := MeshInstance3D.new()
	mi.name = piece_name + "Mesh"
	mi.mesh = st.commit()
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.80
	mi.material_override = mat
	holder.add_child(mi)
	return holder


func _append_garment_box(st: SurfaceTool, center: Vector3, sz: Vector3, col: Color) -> void:
	var h: Vector3 = sz * 0.5
	var p000: Vector3 = center + Vector3(-h.x, -h.y, -h.z)
	var p001: Vector3 = center + Vector3(-h.x, -h.y, h.z)
	var p010: Vector3 = center + Vector3(-h.x, h.y, -h.z)
	var p011: Vector3 = center + Vector3(-h.x, h.y, h.z)
	var p100: Vector3 = center + Vector3(h.x, -h.y, -h.z)
	var p101: Vector3 = center + Vector3(h.x, -h.y, h.z)
	var p110: Vector3 = center + Vector3(h.x, h.y, -h.z)
	var p111: Vector3 = center + Vector3(h.x, h.y, h.z)
	_emit_garment_quad(st, p001, p101, p111, p011, col)
	_emit_garment_quad(st, p100, p000, p010, p110, col.darkened(0.08))
	_emit_garment_quad(st, p011, p111, p110, p010, col.lightened(0.08))
	_emit_garment_quad(st, p000, p100, p101, p001, col.darkened(0.18))
	_emit_garment_quad(st, p101, p100, p110, p111, col.darkened(0.04))
	_emit_garment_quad(st, p000, p001, p011, p010, col.darkened(0.10))


func _emit_garment_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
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
		mi.mesh = LocalGeometry.prism(sz, 0.12, t["color"] as Color, 0.25)
		var mat := StandardMaterial3D.new()
		mat.vertex_color_use_as_albedo = true
		mat.roughness = 0.90
		mi.material_override = mat
		body.add_child(mi)
		var cs := CollisionShape3D.new()
		var bs := BoxShape3D.new()
		bs.size = sz
		cs.shape = bs
		body.add_child(cs)
		fallback_root.add_child(body)

	var arch_mat := StandardMaterial3D.new()
	arch_mat.vertex_color_use_as_albedo = true
	arch_mat.roughness = 0.86
	for i: int in range(6):
		var pier := MeshInstance3D.new()
		pier.name = "AqueductPier_%d" % i
		pier.mesh = LocalGeometry.prism(Vector3(2.8, 16.0, 2.8), 0.14, Color(0.48, 0.44, 0.38, 1.0), 0.35)
		pier.position = Vector3(-16.0 - float(i) * 9.0, 8.0, -32.0 - float(i) * 8.0)
		pier.material_override = arch_mat
		fallback_root.add_child(pier)

	var keep_spire := MeshInstance3D.new()
	keep_spire.name = "CitadelKeepSpire"
	keep_spire.mesh = LocalGeometry.prism(Vector3(18.0, 44.0, 18.0), 0.45, Color(0.48, 0.44, 0.38, 1.0), 0.20)
	keep_spire.position = Vector3(0.0, 43.0, -172.0)
	keep_spire.material_override = arch_mat
	fallback_root.add_child(keep_spire)

	var glb_specs: Array[Dictionary] = [
		{"id": "c9_blp_fountain_atrium_courtyard", "name": "HydroMillFountainCourtyard", "pos": Vector3(6.8, 0.0, -7.5), "rot_y": -15.0, "scale": Vector3(0.85, 0.85, 0.85)},
		{"id": "c6_homeland_human_postroad_stable", "name": "HarborPostroadStable", "pos": Vector3(-42.0, 1.4, 44.0), "rot_y": 24.0, "scale": Vector3(1.0, 1.0, 1.0)},
		{"id": "c9_blp_windmill_granary_estate", "name": "MarketWindmillGranary", "pos": Vector3(31.0, 4.0, -51.0), "rot_y": -28.0, "scale": Vector3(0.95, 0.95, 0.95)},
		{"id": "c1_furn_oak_abacus_shop_counter", "name": "MarketAbacusCounter", "pos": Vector3(20.5, 4.0, -40.5), "rot_y": 18.0, "scale": Vector3(1.0, 1.0, 1.0), "interact_id": "market_shop_counter", "interact_kind": "shop_counter", "interact_label": "下城橡木算盘掌柜台", "interact_hint": "按 E 出售面粉换取铜币", "col_size": Vector3(2.2, 1.3, 1.1)},
		{"id": "c1_furn_clockwork_alchemical_workbench", "name": "GuildAlchemicalWorkbench", "pos": Vector3(-26.0, 10.0, -86.0), "rot_y": -20.0, "scale": Vector3(1.0, 1.0, 1.0), "interact_id": "guild_workbench", "interact_kind": "workbench", "interact_label": "发条炼金工坊台", "interact_hint": "按 E 打开行囊与锻造", "col_size": Vector3(1.9, 1.5, 1.1)},
		{"id": "c4_ca_furn_basalt_quenching_oil_trough", "name": "GuildBasaltQuenchTrough", "pos": Vector3(-34.0, 10.0, -82.0), "rot_y": 32.0, "scale": Vector3(1.0, 1.0, 1.0), "interact_id": "guild_quench_trough", "interact_kind": "quench_trough", "interact_label": "玄武岩淬火石槽", "interact_hint": "按 E 收集淬火净水", "col_size": Vector3(1.9, 1.2, 1.2)},
		{"id": "c10_run_vine_broken_belfry", "name": "CitadelWatchBelfry", "pos": Vector3(-11.0, 21.0, -156.0), "rot_y": 12.0, "scale": Vector3(1.15, 1.15, 1.15)},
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
			var fb_sz: Vector3 = spec.get("col_size", Vector3(3.2, 3.0, 3.2)) as Vector3
			fb.mesh = LocalGeometry.prism(fb_sz, 0.10, Color(0.48, 0.45, 0.40, 1.0), 0.5)
			fb.position = Vector3(0.0, fb_sz.y * 0.5, 0.0)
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

	var brazier_specs: Array[Dictionary] = [
		{"id": "brazier_mill", "name": "水磨坊篝火盆", "pos": Vector3(3.6, 0.0, 2.5), "lit": true, "plume_id": ""},
		{"id": "brazier_guild", "name": "公会锻炉火盆", "pos": Vector3(-34.0, 10.0, -88.0), "lit": true, "plume_id": "guild_forge"},
		{"id": "brazier_wilds", "name": "荒野营地篝火", "pos": Vector3(64.0, 2.0, -22.0), "lit": true, "plume_id": "wilds_campfire"},
	]
	for bspec: Dictionary in brazier_specs:
		_spawn_brazier(fallback_root, bspec)


func _spawn_brazier(parent_node: Node3D, spec: Dictionary) -> void:
	var root := Node3D.new()
	root.name = "Brazier_" + str(spec["id"])
	root.position = spec["pos"] as Vector3
	parent_node.add_child(root)

	var bowl := MeshInstance3D.new()
	bowl.mesh = LocalGeometry.lathe(0.52, 0.34, 0.85, 14, Color(0.22, 0.22, 0.24, 1.0))
	bowl.position = Vector3(0.0, 0.425, 0.0)
	var iron := StandardMaterial3D.new()
	iron.vertex_color_use_as_albedo = true
	iron.metallic = 0.7
	iron.roughness = 0.45
	bowl.material_override = iron
	root.add_child(bowl)

	var ember := MeshInstance3D.new()
	ember.mesh = LocalGeometry.dome(0.32, 0.24, 0.32, 6, 12, Color(1.0, 0.42, 0.12, 1.0))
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
		torso.mesh = LocalGeometry.lathe(0.28, 0.34, 1.45, 12, nspec["color"] as Color)
		torso.position = Vector3(0.0, 0.92, 0.0)
		var mat := StandardMaterial3D.new()
		mat.vertex_color_use_as_albedo = true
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
			body.mesh = LocalGeometry.prism(Vector3(0.95, 1.0, 1.5), 0.14, Color(0.38, 0.36, 0.33, 1.0), 0.8)
			body.position = Vector3(0.0, 0.5, 0.0)
			croot.add_child(body)

		var eye_mat := StandardMaterial3D.new()
		eye_mat.albedo_color = Color(0.96, 0.78, 0.24, 1.0)
		eye_mat.emission_enabled = true
		eye_mat.emission = Color(0.98, 0.72, 0.18, 1.0)
		eye_mat.emission_energy_multiplier = 0.25
		_night_eye_materials.append(eye_mat)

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


func _refresh_interaction_magnet_pool() -> void:
	if _interaction_ray == null or not is_instance_valid(_interaction_ray):
		return
	var pool: Array[Dictionary] = []

	# 1. Track A3 Living Voxel NPCs (highest priority)
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("get_npcs"):
		var npcs: Array = _npc_ecology.call("get_npcs") as Array
		for npc_raw: Variant in npcs:
			if not (npc_raw is Dictionary):
				continue
			var npc: Dictionary = npc_raw as Dictionary
			var nnode: Variant = npc.get("node", null)
			if typeof(nnode) == TYPE_OBJECT and is_instance_valid(nnode) and nnode is Node3D:
				pool.append({
					"interactable_id": str(npc.get("id", "")),
					"interactable_kind": "blacksmith_npc" if str(npc.get("role", "")) == "blacksmith" else "npc",
					"interactable_label": str(npc.get("name_zh", npc.get("id", "居民"))),
					"interactable_hint": "按 E 对话 / 委托 / 交易",
					"world_position": (nnode as Node3D).global_position,
					"node": nnode,
					"npc_role": str(npc.get("role", "town_guard")),
				})

	# 2. Track A3 WorldStream Interactables (buckets, chests, workbenches, troughs, sluice locks)
	var world_iacts: Variant = _world_layout_cache.get("interactables", [])
	if world_iacts is Array:
		for it_raw: Variant in (world_iacts as Array):
			if it_raw is Dictionary:
				var it: Dictionary = (it_raw as Dictionary).duplicate(false)
				if str(it.get("interactable_kind", "")) == "chest":
					var cid: String = str(it.get("interactable_id", ""))
					if not cid.is_empty() and not _interactive_chests.has(cid):
						_interactive_chests[cid] = {
							"id": cid,
							"label": str(it.get("interactable_label", "樟木箱")),
							"node": it.get("node", null),
							"opened": false,
							"open_progress": 0.0,
						}
				pool.append(it)

	# 3. Hydro-Mill core interactive stations (Bucket, Sluice Lever, Stone Trough, Hinged Door)
	if bucket_controller != null:
		pool.append({
			"interactable_id": "hydro_mill_bucket",
			"interactable_kind": "bucket_pickup",
			"interactable_label": "橡木水桶",
			"interactable_hint": "按 E 舀起瀑布清水 / 切 [2] 倒水",
			"world_position": bucket_controller.global_position,
			"node": bucket_controller,
		})
	if stone_trough_root != null:
		pool.append({
			"interactable_id": "hydro_mill_trough",
			"interactable_kind": "water_trough",
			"interactable_label": "干石槽",
			"interactable_hint": "按 E 倒入干石槽 / 检视水量",
			"world_position": stone_trough_root.global_position,
			"node": stone_trough_root,
		})
	if hydro_anchor != null:
		var lever: Node3D = hydro_anchor.get_node_or_null("SluiceLever") as Node3D
		if lever != null:
			pool.append({
				"interactable_id": "hydro_sluice_lever",
				"interactable_kind": "sluice_lever",
				"interactable_label": "水磨坊水闸",
				"interactable_hint": "按 E 或 G 开关水磨坊水闸",
				"world_position": lever.global_position,
				"node": lever,
			})

	# 4. Interactive hinged doors & real building doorway portals
	for did: Variant in _interactive_doors.keys():
		var drec: Dictionary = _interactive_doors[did] as Dictionary
		var pnode: Variant = drec.get("pivot", null)
		if typeof(pnode) == TYPE_OBJECT and is_instance_valid(pnode) and pnode is Node3D:
			pool.append({
				"interactable_id": str(drec["id"]),
				"interactable_kind": "door",
				"interactable_label": str(drec["label"]),
				"interactable_hint": "按 E 开合木门",
				"world_position": (pnode as Node3D).global_position,
				"node": pnode,
				"is_open": bool(drec["open"]),
			})
		elif drec.get("world_position", null) is Vector3:
			pool.append({
				"interactable_id": str(drec["id"]),
				"interactable_kind": "door",
				"interactable_label": str(drec["label"]),
				"interactable_hint": "按 E 进出水磨坊木门",
				"world_position": drec["world_position"] as Vector3,
				"node": null,
				"is_open": bool(drec["open"]),
			})

	# 5. Track B7 Deepwell Entrance Portal (overworld) or Return Portal / Stairs / Chests (in dungeon)
	if _dungeon_delve != null and is_instance_valid(_dungeon_delve):
		var in_dung: bool = bool(_dungeon_delve.call("is_in_dungeon")) if _dungeon_delve.has_method("is_in_dungeon") else false
		if not in_dung:
			var p_node: Node3D = _dungeon_delve.call("get_overworld_portal_node") as Node3D if _dungeon_delve.has_method("get_overworld_portal_node") else null
			var p_pos: Vector3 = _dungeon_delve.call("get_overworld_portal_position") as Vector3 if _dungeon_delve.has_method("get_overworld_portal_position") else Vector3(-792.0, 36.0, -832.0)
			pool.append({
				"interactable_id": "deepwell_entrance_portal",
				"interactable_kind": "dungeon_portal",
				"interactable_label": "深井地下城入口 (第 1 层)",
				"interactable_hint": "[E] 进入深井地下城 (第 1 层)",
				"portal_action": "enter_deepwell",
				"target_floor": 1,
				"world_position": p_pos,
				"node": p_node,
				"priority": 95,
			})
		else:
			var cur_fl: int = int(_dungeon_delve.call("get_current_floor")) if _dungeon_delve.has_method("get_current_floor") else 1
			var ret_pos: Vector3 = _dungeon_delve.get("_current_return_portal_pos") as Vector3
			pool.append({
				"interactable_id": "dw_f%02d_return_portal" % cur_fl,
				"interactable_kind": "dungeon_portal",
				"interactable_label": "深井返回传送门",
				"interactable_hint": "[E] 返回地表 (边境遗迹)",
				"portal_action": "return_to_overworld",
				"world_position": ret_pos,
				"priority": 95,
			})
			if cur_fl < 100:
				var nxt_pos: Vector3 = _dungeon_delve.get("_current_next_floor_pos") as Vector3
				pool.append({
					"interactable_id": "dw_f%02d_next_stairs" % cur_fl,
					"interactable_kind": "dungeon_portal",
					"interactable_label": "下行石阶 (前往第 %d 层)" % (cur_fl + 1),
					"interactable_hint": "[E] 前往第 %d 层" % (cur_fl + 1),
					"portal_action": "descend_next_floor",
					"target_floor": cur_fl + 1,
					"world_position": nxt_pos,
					"priority": 94,
				})
			if _dungeon_delve.has_method("get_active_chests"):
				var d_chests: Array = _dungeon_delve.call("get_active_chests") as Array
				for ch_raw: Variant in d_chests:
					if ch_raw is Dictionary:
						var ch: Dictionary = ch_raw as Dictionary
						if not bool(ch.get("opened", false)):
							pool.append({
								"interactable_id": str(ch.get("chest_id", "")),
								"interactable_kind": "chest",
								"interactable_label": str(ch.get("label_zh", "深井宝箱")),
								"interactable_hint": "[E] 开启深井宝箱",
								"chest_id": str(ch.get("chest_id", "")),
								"world_position": ch.get("world_pos", Vector3.ZERO) as Vector3,
								"node": ch.get("node", null),
							})

	# 6. Track B8 Four Craft & Economy Stations (Forge, Alchemy, Cooking Hearth, Market Ledger)
	if _station_economy != null and is_instance_valid(_station_economy) and _station_economy.has_method("get_station_nodes"):
		var st_nodes: Array = _station_economy.call("get_station_nodes") as Array
		for s_raw: Variant in st_nodes:
			if s_raw is Dictionary:
				var s: Dictionary = s_raw as Dictionary
				var stype: String = str(s.get("station_type", ""))
				var snode: Variant = s.get("node", null)
				var snode_valid: bool = typeof(snode) == TYPE_OBJECT and is_instance_valid(snode) and snode is Node
				var slabel: String = str((snode as Node).get_meta("interactable_label", stype)) if snode_valid else stype
				var shint: String = str((snode as Node).get_meta("interactable_hint", "按 E 打开工坊")) if snode_valid else "按 E 打开工坊"
				pool.append({
					"interactable_id": "station_" + stype,
					"interactable_kind": stype,
					"station_type": stype,
					"interactable_label": slabel,
					"interactable_hint": shint,
					"world_position": s.get("pos", Vector3.ZERO) as Vector3,
					"node": snode,
				})

	# 7. WP-V02-B Procedural Micro-Landscape Diorama Interactables (shrines, chests, ore, campfires)
	if _micro_landscape != null and is_instance_valid(_micro_landscape) and _micro_landscape.has_method("get_interactables"):
		var ml_iacts: Array = _micro_landscape.call("get_interactables") as Array
		for mi_raw: Variant in ml_iacts:
			if mi_raw is Dictionary:
				var mi: Dictionary = mi_raw as Dictionary
				var did: String = str(mi.get("diorama_id", ""))
				var aid: String = str(mi.get("anchor_id", ""))
				pool.append({
					"interactable_id": "micro_%s_%s" % [did, aid],
					"interactable_kind": "micro_landscape_anchor",
					"diorama_id": did,
					"anchor_id": aid,
					"interactable_label": str(mi.get("label_zh", mi.get("kind", "微景观奇观"))),
					"interactable_hint": "按 E 探索微景观交互点",
					"world_position": mi.get("world_pos", Vector3.ZERO) as Vector3,
					"node": mi.get("node", null),
				})

	# 7b. Live Capital & Wilderness Surface Loot Chests (hydrated baked GLBs)
	for cre_rec: Dictionary in _surface_loot_chest_records:
		var cnode: Variant = cre_rec.get("node", null)
		if cnode is Node3D and is_instance_valid(cnode):
			pool.append({
				"interactable_id": str(cre_rec.get("id", "")),
				"interactable_kind": "chest",
				"interactable_label": str(cre_rec.get("label", "秘银扣樟木宝箱")),
				"interactable_hint": "按 E 开启宝箱",
				"world_position": (cnode as Node3D).global_position,
				"node": cnode,
			})

	# 8. V04-SAIL Harbor Quay Boarding Gangplank & Brigantine Quarterdeck Helm
	if _vessel_helm_ctrl != null and is_instance_valid(_vessel_helm_ctrl):
		var quay_sock: Node = _vessel_helm_ctrl.find_child("HarborQuayBoardingSocket", true, false)
		if typeof(quay_sock) == TYPE_OBJECT and is_instance_valid(quay_sock) and quay_sock is Node3D:
			pool.append({
				"interactable_id": "harbor_brigantine_boarding_gangplank",
				"interactable_kind": "vessel_boarding",
				"interactable_label": "30米双桅商船登船跳板",
				"interactable_hint": "[E] 登船掌舵",
				"action_verb": "登船掌舵",
				"priority": 95,
				"world_position": (quay_sock as Node3D).global_position,
				"node": quay_sock,
			})
		if _vessel_wind_rig != null and is_instance_valid(_vessel_wind_rig) and _vessel_wind_rig.has_method("get_helm_station_node"):
			var helm_nd: Variant = _vessel_wind_rig.call("get_helm_station_node")
			if typeof(helm_nd) == TYPE_OBJECT and is_instance_valid(helm_nd) and helm_nd is Node3D:
				pool.append({
					"interactable_id": "harbor_brigantine_helm_wheel",
					"interactable_kind": "vessel_helm",
					"interactable_label": "双桅商船舵轮",
					"interactable_hint": "[E] 登船掌舵",
					"action_verb": "登船掌舵",
					"priority": 96,
					"world_position": (helm_nd as Node3D).global_position,
					"node": helm_nd,
				})

	_interaction_ray.bind_actor_node(player)
	_interaction_ray.set_proximity_candidates(pool)


func _wire_player_and_hud() -> void:
	if player != null:
		if not player.combat_mode_toggled.is_connected(_on_combat_mode_toggled):
			player.combat_mode_toggled.connect(_on_combat_mode_toggled)
		if not player.camera_distance_changed.is_connected(_on_camera_distance_changed):
			player.camera_distance_changed.connect(_on_camera_distance_changed)
		if not player.player_status_changed.is_connected(_on_player_status_changed):
			player.player_status_changed.connect(_on_player_status_changed)
		if not player.buffered_attack_executed.is_connected(_on_buffered_attack_executed):
			player.buffered_attack_executed.connect(_on_buffered_attack_executed)
		if not player.buffered_interact_executed.is_connected(_on_buffered_interact_executed):
			player.buffered_interact_executed.connect(_on_buffered_interact_executed)
		if not player.dodge_cancelled_attack.is_connected(_on_dodge_cancelled_attack):
			player.dodge_cancelled_attack.connect(_on_dodge_cancelled_attack)
		if not player.locomotion_state_changed.is_connected(_on_player_locomotion_state_changed):
			player.locomotion_state_changed.connect(_on_player_locomotion_state_changed)
		if player.has_signal("perspective_changed") and not player.perspective_changed.is_connected(_on_player_perspective_changed):
			player.perspective_changed.connect(_on_player_perspective_changed)

		_interaction_ray = player.interaction_ray
		if _interaction_ray != null:
			if not _interaction_ray.target_changed.is_connected(_on_interaction_target_changed):
				_interaction_ray.target_changed.connect(_on_interaction_target_changed)
			if not _interaction_ray.interacted.is_connected(_on_interacted):
				_interaction_ray.interacted.connect(_on_interacted)

	if hud != null:
		if player != null and hud.has_method("bind_player_controller"):
			hud.bind_player_controller(player)
		hud.configure_districts(_districts)
		hud.configure_world_atlas(wilderness_atlas())
		hud.enable_encounter_panels()
		if not hud.field_book_action_requested.is_connected(_on_field_book_action):
			hud.field_book_action_requested.connect(_on_field_book_action)
		hud.configure_playable_races(PLAYABLE_RACES, _selected_character_id)
		# The live tool dispatcher ends at the map. Tactical mode currently
		# changes combat pacing but has no world command to advance a round.
		hud.configure_world_actions(8, hud.end_turn_requested.has_connections())
		if hud.has_signal("hotbar_slot_selected") and not hud.hotbar_slot_selected.is_connected(select_hotbar_slot):
			hud.hotbar_slot_selected.connect(select_hotbar_slot)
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
		if not hud.race_selected.is_connected(_on_hud_race_selected):
			hud.race_selected.connect(_on_hud_race_selected)
		if hud.has_signal("character_customizer_confirmed") and not hud.character_customizer_confirmed.is_connected(_on_hud_character_customizer_confirmed):
			hud.character_customizer_confirmed.connect(_on_hud_character_customizer_confirmed)
		if hud.has_signal("character_customizer_closed") and not hud.character_customizer_closed.is_connected(_on_hud_character_customizer_closed):
			hud.character_customizer_closed.connect(_on_hud_character_customizer_closed)
		if not hud.dialogue_choice_selected.is_connected(_on_hud_dialogue_choice):
			hud.dialogue_choice_selected.connect(_on_hud_dialogue_choice)

		var world_tag: String = "Track A3 实尺度流式" if _using_track_a3_world else ("实景GLB回退(%d件)" % _loaded_glb_count)
		var race_name: String = str(_get_race_spec(_selected_character_id)["name_zh"])
		hud.push_log("仿真: %s | 种子 %d | %s (%d服饰) | %s" % [_runtime_backend_name, _world_seed, race_name, _hero_wearable_count, world_tag])


func _disconnect_signals() -> void:
	if player != null and is_instance_valid(player):
		if player.combat_mode_toggled.is_connected(_on_combat_mode_toggled):
			player.combat_mode_toggled.disconnect(_on_combat_mode_toggled)
		if player.camera_distance_changed.is_connected(_on_camera_distance_changed):
			player.camera_distance_changed.disconnect(_on_camera_distance_changed)
		if player.player_status_changed.is_connected(_on_player_status_changed):
			player.player_status_changed.disconnect(_on_player_status_changed)
		if player.buffered_attack_executed.is_connected(_on_buffered_attack_executed):
			player.buffered_attack_executed.disconnect(_on_buffered_attack_executed)
		if player.buffered_interact_executed.is_connected(_on_buffered_interact_executed):
			player.buffered_interact_executed.disconnect(_on_buffered_interact_executed)
		if player.dodge_cancelled_attack.is_connected(_on_dodge_cancelled_attack):
			player.dodge_cancelled_attack.disconnect(_on_dodge_cancelled_attack)
		if player.locomotion_state_changed.is_connected(_on_player_locomotion_state_changed):
			player.locomotion_state_changed.disconnect(_on_player_locomotion_state_changed)
		if player.has_signal("perspective_changed") and player.perspective_changed.is_connected(_on_player_perspective_changed):
			player.perspective_changed.disconnect(_on_player_perspective_changed)

	if _interaction_ray != null and is_instance_valid(_interaction_ray):
		if _interaction_ray.target_changed.is_connected(_on_interaction_target_changed):
			_interaction_ray.target_changed.disconnect(_on_interaction_target_changed)
		if _interaction_ray.interacted.is_connected(_on_interacted):
			_interaction_ray.interacted.disconnect(_on_interacted)

	if hud != null and is_instance_valid(hud):
		if hud.has_signal("hotbar_slot_selected") and hud.hotbar_slot_selected.is_connected(select_hotbar_slot):
			hud.hotbar_slot_selected.disconnect(select_hotbar_slot)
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
		if hud.race_selected.is_connected(_on_hud_race_selected):
			hud.race_selected.disconnect(_on_hud_race_selected)
		if hud.has_signal("character_customizer_confirmed") and hud.character_customizer_confirmed.is_connected(_on_hud_character_customizer_confirmed):
			hud.character_customizer_confirmed.disconnect(_on_hud_character_customizer_confirmed)
		if hud.has_signal("character_customizer_closed") and hud.character_customizer_closed.is_connected(_on_hud_character_customizer_closed):
			hud.character_customizer_closed.disconnect(_on_hud_character_customizer_closed)
		if hud.dialogue_choice_selected.is_connected(_on_hud_dialogue_choice):
			hud.dialogue_choice_selected.disconnect(_on_hud_dialogue_choice)
		if hud.field_book_action_requested.is_connected(_on_field_book_action):
			hud.field_book_action_requested.disconnect(_on_field_book_action)


func _input(event: InputEvent) -> void:
	if _cleaned_up or not _player_input_enabled:
		return
	if is_instance_valid(hud) and hud.is_character_customizer_open():
		if event is InputEventKey and event.pressed and event.keycode == KEY_ESCAPE:
			close_character_customizer(true)
			get_viewport().set_input_as_handled()
		return
	if is_instance_valid(_hunt) and _hunt.workshop.is_open():
		var editing := get_viewport().gui_get_focus_owner() is LineEdit
		if event is InputEventKey and event.pressed and not event.echo and (event.physical_keycode == KEY_ESCAPE or (event.physical_keycode == KEY_B and not editing)):
			_hunt.toggle()
			get_viewport().set_input_as_handled()
		return

	if event is InputEventMouseMotion and _cursor_locked and player != null and not player.is_ui_focused():
		var mm: InputEventMouseMotion = event as InputEventMouseMotion
		var yaw_deg: float = rad_to_deg(player._yaw_rad - mm.relative.x * player.mouse_sensitivity)
		var pitch_deg: float = rad_to_deg(clampf(
			player._pitch_rad - mm.relative.y * player.mouse_sensitivity,
			deg_to_rad(player.min_pitch_deg),
			deg_to_rad(player.max_pitch_deg)
		))
		var arm_len: float = player.spring_arm.spring_length if player.spring_arm != null else 0.0
		player.set_camera_orbit(yaw_deg, pitch_deg, arm_len)
		get_viewport().set_input_as_handled()
		return

	if event is InputEventMouseButton:
		var mb: InputEventMouseButton = event as InputEventMouseButton
		# Let Controls receive button-up events. Opening a modal cancels any
		# weapon draw/guard, so those releases no longer belong to combat.
		if not mb.pressed and is_instance_valid(_hunt) and _hunt.active() and mb.button_index in [MOUSE_BUTTON_LEFT, MOUSE_BUTTON_RIGHT]:
			if hud != null and (hud.is_panel_open() or hud.is_npc_dialogue_open()):
				return
			_hunt.action("primary_release" if mb.button_index == MOUSE_BUTTON_LEFT else "alternate_release")
			if _cursor_locked:
				get_viewport().set_input_as_handled()
			return
		if mb.pressed and (hud == null or (not hud.is_panel_open() and not hud.is_npc_dialogue_open())):
			if not _cursor_locked and Input.mouse_mode != Input.MOUSE_MODE_CAPTURED and hud != null and hud.is_world_hud_pointer_control(mb.position):
				return
			if mb.button_index == MOUSE_BUTTON_LEFT:
				trigger_primary_action()
				get_viewport().set_input_as_handled()
				return
			elif mb.button_index == MOUSE_BUTTON_MIDDLE:
				toggle_combat_lock_on()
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
	if hud != null and hud.handle_event_log_key(keycode):
		return true
	# Instant dialogue choice hotkeys (1/2/3/4) & Esc instant close
	if hud != null and hud.is_npc_dialogue_open():
		match keycode:
			KEY_ESCAPE:
				hud.close_npc_dialogue()
				return true
			KEY_1:
				return hud.trigger_dialogue_choice_index(1)
			KEY_2:
				return hud.trigger_dialogue_choice_index(2)
			KEY_3:
				return hud.trigger_dialogue_choice_index(3)
			KEY_4:
				return hud.trigger_dialogue_choice_index(4)
			KEY_E:
				return hud.trigger_dialogue_choice_index(1)
		# Do not start an attack, a roll or a camera switch behind a conversation.
		if keycode != KEY_F5 and keycode != KEY_F9:
			return false

	match keycode:
		KEY_B:
			if hud != null and hud.is_panel_open():
				hud.close_panels()
			_hunt.toggle()
			return true
		KEY_F1:
			if hud != null:
				hud.toggle_panel("help")
			return true
		KEY_F2:
			cycle_quality_tier()
			return true
		KEY_F4:
			open_magic_mirror()
			return true
		KEY_F5:
			quick_save()
			return true
		KEY_F6:
			toggle_water_render_style()
			return true
		KEY_F7:
			cycle_playable_race()
			return true
		KEY_F8:
			cycle_district()
			return true
		KEY_F9:
			var restored := quick_load()
			if not restored.get("ok", false):
				push_warning("F9 failed: %s" % restored)
			return true
		KEY_F10:
			cycle_anomalous_weather_event()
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
		KEY_C:
			if hud != null:
				_refresh_hud_panels()
				hud.toggle_panel("character")
			return true
		KEY_K:
			if hud != null:
				_refresh_hud_panels()
				hud.toggle_panel("workshop")
			return true
		KEY_M:
			if hud != null:
				hud.set_active_race_highlight(_selected_character_id)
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

	# When sailing at the 30m Brigantine quarterdeck helm, prioritize maritime helm controls
	if _vessel_helm_ctrl != null and is_instance_valid(_vessel_helm_ctrl) and _vessel_helm_ctrl.has_method("is_at_helm") and bool(_vessel_helm_ctrl.call("is_at_helm")):
		match keycode:
			KEY_E:
				_vessel_helm_ctrl.call("disembark")
				return true
			KEY_F:
				_vessel_helm_ctrl.call("release_helm", false)
				return true
			KEY_T:
				var cur_auto: bool = bool(_vessel_helm_ctrl.call("is_auto_trim_enabled"))
				_vessel_helm_ctrl.call("set_auto_trim_enabled", not cur_auto)
				if hud != null:
					hud.show_toast("自动顺风调帆: %s" % ("开启" if not cur_auto else "手动微调"), 1.6)
				return true
			KEY_Q, KEY_R:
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
		KEY_6:
			select_hotbar_slot(6)
			return true
		KEY_7:
			select_hotbar_slot(7)
			return true
		KEY_8:
			select_hotbar_slot(8)
			return true
		KEY_T:
			if player != null:
				player.toggle_combat_mode()
			return true
		KEY_CTRL:
			if player != null:
				player.trigger_roll(_get_player_forward())
			return true
		KEY_G:
			set_sluice_open(not _sluice_open)
			return true
		KEY_Q:
			if _active_hotbar_slot == 2:
				trigger_primary_action()
			else:
				toggle_combat_lock_on()
			return true
		KEY_R:
			if _hunt.is_crossbow():
				_hunt.action("reload")
			elif _active_hotbar_slot == 2:
				trigger_alternate_action()
			else:
				toggle_combat_lock_on()
			return true
		KEY_E:
			_handle_interact_key()
			return true
	return false


func _set_cursor_locked(locked: bool) -> void:
	if not locked and _cursor_locked and is_instance_valid(_hunt) and _hunt.active():
		_hunt.action("cancel")
	_cursor_locked = locked
	if not _is_headless:
		Input.set_mouse_mode(Input.MOUSE_MODE_CAPTURED if _cursor_locked else Input.MOUSE_MODE_VISIBLE)
	if hud != null:
		hud.show_toast("视角鼠标已锁定 (按 Tab 或 Esc 释放)" if _cursor_locked else "鼠标指针已释放 (按 Tab 锁定)", 1.6)


func _physics_process(delta: float) -> void:
	if _cleaned_up or _world_paused:
		return
	if is_instance_valid(_combat_ecology_loop):
		_combat_ecology_loop.call("step_weapon_actions", delta)

	# 1. Step single authoritative SeedRuntimeNode
	var dt_ms: int = maxi(1, int(round(delta * 1000.0)))
	if _runtime_node != null and is_instance_valid(_runtime_node):
		if _runtime_node.has_method("step_sim_ms"):
			_runtime_node.call("step_sim_ms", dt_ms)
		elif _runtime_node.has_method("step_ms"):
			_runtime_node.call("step_ms", dt_ms)
	else:
		_sim_tick_fallback += 1

	# 2. Animate sluice gate cleanly in anchor-local space (zero Jolt drift!)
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

	# 2b. Guard BucketController against pre-_ready Jolt AnimatableBody3D snap-back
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

	# 3. Step Track B8 Destruction / FireFront / Rain-Quench / Steam / 6 ClothRig Banners
	if _destruction_fire != null and is_instance_valid(_destruction_fire) and _destruction_fire.has_method("step_runtime"):
		var w_id: String = str(WEATHER_MODES[_weather_index]["id"])
		var wind_v: Vector3 = _get_active_wind_vector(w_id)
		var p_pos_phys: Vector3 = player.global_position if player != null else Vector3.ZERO
		_destruction_fire.call("step_runtime", delta, w_id, wind_v, p_pos_phys, _runtime_node)

	# 4. Regenerate mana (and Well-Fed bonus regen)
	if _mana < _max_mana:
		_mana = minf(_max_mana, _mana + 7.5 * delta)
	if _active_buffs.has("well_fed") and player != null:
		player.restore_vitals(1.8 * delta, 4.5 * delta)


func _step_hydro_mill_physics(delta: float) -> void:
	# 100% Authoritative Rust SeedRuntimeNode hydraulic-mechanical power ledger & flour production (V03-N + V03-P).
	# Zero GDScript flour math, zero required_power_j: 0, zero fake quest completion!
	var step_res: Dictionary = {}
	if _runtime_node != null and is_instance_valid(_runtime_node) and _runtime_node.has_method("mill_step_physics"):
		var safe_dt: float = clampf(delta, 0.0, 0.25)
		if safe_dt > 0.0:
			var raw_step: Variant = _runtime_node.call("mill_step_physics", safe_dt)
			if raw_step is Dictionary and bool((raw_step as Dictionary).get("ok", false)):
				step_res = raw_step as Dictionary
				_apply_authoritative_mill_telemetry(step_res, true)

	# Visual-only projection of Rust sluice aperture & wheel RPM onto Jolt WaterwheelRig + Waterfall
	var auth_open: bool = _sluice_open
	var auth_omega: float = float(step_res.get("wheel_omega_rad_s", _last_rust_mill_state.get("wheel_omega_rad_s", 0.0)))
	if _waterfall_volume_mesh != null and is_instance_valid(_waterfall_volume_mesh):
		_waterfall_volume_mesh.visible = auth_open
	if waterwheel_rig != null:
		waterwheel_rig.set_stream_connected(auth_open)
		if auth_open and auth_omega > 0.05 and waterwheel_rig.wheel_body != null:
			var center: Vector3 = waterwheel_rig.get_wheel_center()
			var blades: Array[Dictionary] = waterwheel_rig.get_blade_sample_points()
			var jet_vel := Vector3(2.4, -4.6, 0.0)
			for b: Dictionary in blades:
				var pt: Vector3 = b["world_point"] as Vector3
				if pt.x < center.x - 0.12 and pt.y > center.y - 0.95 and pt.y < center.y + 1.35:
					var surf_v: Vector3 = b["surface_velocity"] as Vector3
					var rel_v: Vector3 = jet_vel - surf_v
					waterwheel_rig.apply_fluid_impulse(pt, rel_v * (0.36 * delta))

	if auth_open and mpm_controller != null and not _is_headless:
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


func _sync_mill_state_from_rust() -> Dictionary:
	if _runtime_node == null or not is_instance_valid(_runtime_node) or not _runtime_node.has_method("mill_query_state"):
		return {"ok": false, "reason": "runtime_unavailable"}
	var raw_q: Variant = _runtime_node.call("mill_query_state")
	if raw_q is Dictionary and bool((raw_q as Dictionary).get("ok", false)):
		var q: Dictionary = raw_q as Dictionary
		_apply_authoritative_mill_telemetry(q, false)
		return q
	return {"ok": false, "reason": "mill_query_failed"}


func _apply_authoritative_mill_telemetry(st: Dictionary, emit_production_fx: bool) -> void:
	if st.is_empty():
		return
	_last_rust_mill_state = st.duplicate(true)
	if st.has("sluice_aperture"):
		_sluice_open = float(st.get("sluice_aperture", 0.0)) > 0.05
	if _waterfall_volume_mesh != null and is_instance_valid(_waterfall_volume_mesh):
		_waterfall_volume_mesh.visible = _sluice_open
	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		var sluice_q: float = float(st.get("sluice_aperture", 1.0 if _sluice_open else 0.0))
		_city_composition_runtime.update_sluice_state(_sluice_open, sluice_q, -1.0)
	if st.has("accumulated_j"):
		_total_hydro_work_j = float(st.get("accumulated_j", _total_hydro_work_j))
	var req_j: float = maxf(1.0, float(st.get("required_power_per_sack_j", 36.0)))
	if st.has("available_power_j"):
		_flour_progress = clampf(float(st.get("available_power_j", 0.0)) / req_j, 0.0, 1.0)
	if st.has("flour_sacks"):
		var auth_sacks: int = int(st.get("flour_sacks", 0))
		_inventory["flour_sacks"] = auth_sacks
		_inventory["flour"] = auth_sacks
	if st.has("total_flour_produced"):
		var tot_flour: int = int(st.get("total_flour_produced", _last_rust_mill_total_flour))
		var newly_milled: int = tot_flour - _last_rust_mill_total_flour
		_last_rust_mill_total_flour = tot_flour
		_rust_milled_flour_qty = int(st.get("flour_sacks", 0))
		if emit_production_fx and newly_milled > 0:
			if hud != null:
				hud.push_log("Rust 水磨坊权威研磨: 新增精磨面粉 +%d 袋 (库存 %d 袋 | 做功 %.1f J)。" % [newly_milled, int(_inventory["flour_sacks"]), _total_hydro_work_j], "action")
				var pop_pos: Vector3 = hydro_anchor.global_position + Vector3(0.5, 2.5, 0.0) if hydro_anchor != null else Vector3.ZERO
				hud.spawn_world_popup(pop_pos, "+%d 精磨面粉" % newly_milled, Color(1.0, 0.92, 0.56, 1.0), 1.05, player.camera if player != null else null)
			_refresh_hud_panels()
	if st.has("bucket_liters"):
		var b_l: float = float(st.get("bucket_liters", 0.0))
		var b_cap: float = maxf(1.0, float(st.get("bucket_capacity_liters", 6.0)))
		if player != null and player.has_method("update_viewmodel_bucket_water"):
			player.update_viewmodel_bucket_water(b_l, b_cap)
		if bucket_controller != null:
			bucket_controller.apply_ledger_receipt({
				"liquid_mass_mg": int(round(b_l * 1000000.0)),
				"capacity_mg": int(round(b_cap * 1000000.0)),
				"liquid_kind": "water",
				"liquid_uid": 1,
				"state": "carrying" if b_l > 0.01 else "empty",
			})
	if st.has("trough_liters"):
		_update_trough_water_visual(float(st.get("trough_liters", 0.0)))
	if st.has("quest_stage"):
		var q_stage: int = int(st.get("quest_stage", 0))
		_mill_contract_settled = (q_stage >= 3)
		_sync_mill_quest_entry(st)


func _update_trough_water_visual(trough_liters: float) -> void:
	if _trough_water_mesh == null or not is_instance_valid(_trough_water_mesh):
		return
	var fill_ratio: float = clampf(trough_liters / 20.0, 0.0, 1.0)
	_trough_water_mesh.visible = trough_liters > 0.05
	_trough_water_mesh.position.y = lerpf(0.28, 0.78, fill_ratio)


func _sync_mill_quest_entry(st: Dictionary) -> void:
	var q_stage: int = int(st.get("quest_stage", 0))
	var sacks: int = int(st.get("flour_sacks", 0))
	var trough_l: float = float(st.get("trough_liters", 0.0))
	var ready: bool = bool(st.get("ready_to_settle", false))
	var detail_str: String = ""
	match q_stage:
		0:
			detail_str = "向磨坊总监托马斯承接水磨坊委托 (当前未接单 | 水闸: %s)" % ("开启" if _sluice_open else "关闭")
		1:
			detail_str = "开启水闸 [G] 磨制面粉 (%d/2 袋) 并用木桶 [2] 注入石槽 (%.1f/10.0 L)" % [sacks, trough_l]
		2:
			detail_str = "条件已满足 (面粉 %d/2 袋 | 石槽 %.1f/10.0 L)，向托马斯交付结算 (+120 铜币)" % [sacks, trough_l]
		_:
			detail_str = "已向磨坊总监托马斯完成权威交付并领取赏金 (+120 铜币 / +150 XP / +25 声望)"
	for i: int in range(_quests.size()):
		if str(_quests[i].get("id", "")) == "q_hydro_mill":
			_quests[i]["detail"] = detail_str
			_quests[i]["completed"] = (q_stage >= 3)
			_quests[i]["quest_stage"] = q_stage
			_quests[i]["ready_to_settle"] = ready
			break


func get_authoritative_mill_state() -> Dictionary:
	return _sync_mill_state_from_rust()


func mill_accept_contract() -> Dictionary:
	var res: Dictionary = submit_runtime_command("mill_accept_contract", {})
	if bool(res.get("ok", false)):
		_sync_mill_state_from_rust()
		_play_sfx("quest_chime")
		if hud != null:
			hud.show_toast("已承接磨坊总监托马斯委托: 磨粉 2 袋 + 石槽注水 10 L", 2.4)
			hud.push_log("承接 Rust 权威水磨坊委托 (Stage 1: InProgress)。", "action")
		_refresh_hud_panels()
	return res


func mill_settle_contract() -> Dictionary:
	var res: Dictionary = submit_runtime_command("mill_settle_contract", {})
	if bool(res.get("ok", false)):
		var coins: int = int(res.get("coins_awarded", 120))
		var xp: int = int(res.get("xp_awarded", 150))
		var rep: int = int(res.get("reputation_awarded", 25))
		_inventory["copper"] = int(_inventory.get("copper", 0)) + coins
		_sync_mill_state_from_rust()
		_play_sfx("coin_clink")
		_play_sfx("quest_chime")
		if hud != null:
			var p_pos: Vector3 = player.global_position if player != null else Vector3.ZERO
			hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "+%d 铜币 +%d XP" % [coins, xp], Color(1.0, 0.88, 0.34, 1.0), 1.35, player.camera if player != null else null)
			hud.show_toast("水磨坊委托权威结算完成: +%d 铜币 / +%d XP / +%d 公会声望!" % [coins, xp, rep], 2.8)
			hud.push_log("托马斯签发结算凭据 (%s): 交付 2 袋面粉，发放 +%d 铜币。" % [str(res.get("receipt_digest_sha256", "")).substr(0, 10), coins], "action")
		_refresh_hud_panels()
	else:
		_play_sfx("ui_error")
		if hud != null:
			hud.show_toast("暂无法结算水磨坊委托 (%s)" % str(res.get("reason", "rejected")), 2.0)
	return res


func mill_step_authoritative(dt_sec: float) -> Dictionary:
	if _runtime_node == null or not is_instance_valid(_runtime_node) or not _runtime_node.has_method("mill_step_physics"):
		return {"ok": false, "reason": "runtime_unavailable"}
	var raw_res: Variant = _runtime_node.call("mill_step_physics", dt_sec)
	if raw_res is Dictionary:
		var res: Dictionary = raw_res as Dictionary
		if bool(res.get("ok", false)):
			_apply_authoritative_mill_telemetry(res, true)
		return res
	return {"ok": false, "reason": "invalid_reply"}


func mill_scoop_water(liters: float = 6.0) -> Dictionary:
	var res: Dictionary = submit_runtime_command("mill_bucket_scoop", {"liters": liters})
	if bool(res.get("ok", false)):
		_sync_mill_state_from_rust()
		var b_l: float = float(res.get("bucket_liters", 0.0))
		var b_pos: Vector3 = bucket_controller.global_position if bucket_controller != null else (player.global_position if player != null else Vector3.ZERO)
		if player != null and player.has_method("trigger_viewmodel_action"):
			player.trigger_viewmodel_action("scoop")
		_play_sfx("bucket_scoop", b_pos)
		if vfx_pool != null and not _is_headless:
			vfx_pool.spawn_routed_effect("splash", b_pos + Vector3(0.0, 0.5, 0.0), Vector3.UP, Vector3(0.0, 2.2, 0.0), 1.1, 65, -1)
		if hud != null:
			hud.spawn_world_popup(b_pos + Vector3(0.0, 1.0, 0.0), "接水 %.1f L" % b_l, Color(0.36, 0.82, 1.0, 1.0), 1.0, player.camera if player != null else null)
			hud.push_log("橡木水桶权威舀水: 当前 %.1f L (质量守恒误差 %.6f L)。" % [b_l, float(res.get("mass_conservation_error_l", 0.0))], "action")
		_refresh_hud_panels()
	return res


func mill_pour_trough(liters: float = 6.0) -> Dictionary:
	var res: Dictionary = submit_runtime_command("mill_bucket_pour_trough", {"liters": liters})
	if bool(res.get("ok", false)):
		_sync_mill_state_from_rust()
		var t_l: float = float(res.get("trough_liters", 0.0))
		var b_l: float = float(res.get("bucket_liters", 0.0))
		var b_pos: Vector3 = stone_trough_root.global_position if stone_trough_root != null else (player.global_position if player != null else Vector3.ZERO)
		if player != null and player.has_method("trigger_viewmodel_action"):
			player.trigger_viewmodel_action("pour")
		_play_sfx("bucket_pour", b_pos)
		if vfx_pool != null and not _is_headless:
			vfx_pool.spawn_routed_effect("splash", b_pos + Vector3(0.0, 0.5, 0.0), Vector3.UP, Vector3(0.0, 1.8, 0.0), 1.15, 70, -1)
		if hud != null:
			hud.spawn_world_popup(b_pos + Vector3(0.0, 1.0, 0.0), "石槽 %.1f L" % t_l, Color(0.32, 0.80, 1.0, 1.0), 1.05, player.camera if player != null else null)
			hud.push_log("蓝石石槽权威注水: 桶余 %.1f L | 石槽 %.1f L (守恒误差 %.6f L)。" % [b_l, t_l, float(res.get("mass_conservation_error_l", 0.0))], "action")
		_refresh_hud_panels()
	return res


func _process(delta: float) -> void:
	if _cleaned_up:
		return
	if _v7_visual_tour_active and _v7_native_capture != null and not _v7_visual_tour_external_poll:
		poll_visual_tour_v7()
	if _world_paused:
		return

	var cur_proc_frame: int = Engine.get_process_frames()
	if cur_proc_frame != _ready_process_frame and not _v7_visual_tour_active:
		var safe_clock_dt: float = clampf(delta, 0.0, 0.1)
		_world_minutes += safe_clock_dt * 1.2
		if _world_minutes >= 24.0 * 60.0:
			_world_day += int(_world_minutes / (24.0 * 60.0))
			_world_minutes = fmod(_world_minutes, 24.0 * 60.0)
	var day_phase: float = _world_minutes / (24.0 * 60.0)
	if atmo_ctrl != null and cur_proc_frame != _ready_process_frame and not _v7_visual_tour_active and not _v7_style_override_active:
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
	if is_instance_valid(player):
		if is_instance_valid(_surface_patches):
			_surface_patches.update_focus(player.global_position, _quality_tier)
		if _studio_sites.entered(player.global_position) and is_instance_valid(hud) and not _is_in_dungeon():
			hud.show_toast("[F4] 使用魔镜", 2.4)
	_step_prop_dresser_and_wilderness(delta)
	_step_lock_on_hud()
	_update_environment_and_buffs(delta)
	_update_hud_live()


func _step_hero_animation_and_cloth(delta: float) -> void:
	if player == null:
		return
	var horiz_speed: float = Vector2(player.velocity.x, player.velocity.z).length()
	var desired_prim: String = "idle"
	if player.get_locomotion_state() == PlayerController.LocomotionState.ROLLING:
		desired_prim = "run"
	elif horiz_speed > 6.5:
		desired_prim = "run"
	elif horiz_speed > 0.45:
		desired_prim = "walk"

	if _hero_animator != null and is_instance_valid(_hero_animator):
		if desired_prim != _hero_anim_primitive:
			_hero_anim_primitive = desired_prim
			_hero_animator.transition_to_cue({
				"primitive": desired_prim,
				"channel": "locomotion" if desired_prim != "idle" else "posture",
				"intensity": 0.85 if desired_prim == "run" else 0.55,
				"loop_mode": "loop",
				"variant_seed": 1,
			}, 0.14)
		_hero_animator.step_animation(delta)
	if is_instance_valid(_wardrobe_1p_sync):
		_wardrobe_1p_sync.call("step_catalog_action", delta)

	if _hero_wearable_fitter != null and is_instance_valid(_hero_wearable_fitter):
		var wind_vec := Vector3(0.6, 0.0, -0.8) if str(WEATHER_MODES[_weather_index]["id"]) == "clear" else Vector3(2.4, 0.0, -1.6)
		if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2) and _atmosphere_v2.has_method("get_wind_vector"):
			wind_vec = _atmosphere_v2.call("get_wind_vector") as Vector3
		_hero_wearable_fitter.step_secondary_motion(delta, player.velocity, wind_vec)
		var in_first_person: bool = player.has_method("is_first_person") and bool(player.call("is_first_person"))
		var wardrobe_owns_cape: bool = _using_v04_wardrobe_sync and _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync) and _wardrobe_1p_sync.has_method("step_cape_cloth")
		if not in_first_person:
			if wardrobe_owns_cape:
				var w_audit_v: Variant = _wardrobe_1p_sync.call("step_cape_cloth", delta, wind_vec)
				if w_audit_v is Dictionary:
					_hero_xpbd_last_audit = w_audit_v as Dictionary
			elif _using_v02_xpbd_cloth and _hero_xpbd_collider_script != null and _hero_avatar_node != null and is_instance_valid(_hero_avatar_node) and not _hero_cape_sheet.is_empty():
				var audit_v: Variant = _hero_xpbd_collider_script.call("step_xpbd_sheet", _hero_cape_sheet, _hero_avatar_node, delta, wind_vec, 2, 2)
				if audit_v is Dictionary:
					_hero_xpbd_last_audit = audit_v as Dictionary


## The desktop cycle has no snow mode. Use the same eight-biome field as the
## wilderness, independent of props, render distance and the player's altitude.
## Sample cell centres so taking another route or restoring a save cannot
## change the recognised biome at a boundary.
func _is_alpine_sky_position(pos: Vector3) -> bool:
	if not pos.is_finite() or not is_instance_valid(_terrain_streamer):
		return false
	var cell := Vector2i(floori(pos.x / 16.0), floori(pos.z / 16.0))
	if cell != _sky_biome_cell:
		var sample := _sample_wilderness_point((cell.x + 0.5) * 16.0, (cell.y + 0.5) * 16.0, true)
		if sample.get("pending", false):
			return _sky_biome_alpine
		_sky_biome_cell = cell
		_sky_biome_alpine = bool(sample.get("ok", false)) and not bool(sample.get("in_capital_bounds", true)) and sample.get("biome_id") == "alpine_snowpeak"
	return _sky_biome_alpine


func _step_v02_subsystems(delta: float, day_phase: float) -> void:
	var p_pos: Vector3 = player.global_position if player != null else Vector3.ZERO
	var w_id: String = str(WEATHER_MODES[_weather_index]["id"])

	if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2):
		if _atmosphere_v2.has_method("step_atmosphere"):
			var indoors := _is_indoors()
			var alpine := not indoors and w_id == "clear" and _is_alpine_sky_position(p_pos)
			_atmosphere_v2.call("step_atmosphere", delta, p_pos, indoors, alpine)

	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		if player != null and player.camera != null:
			_city_composition_runtime.sync_water_reflection_camera(player.camera, 0.0)

	if _v5_relief_active:
		_sync_v5_aerial_atmosphere_runtime_fast()

	if _waterfall_volume_mesh != null and is_instance_valid(_waterfall_volume_mesh):
		_waterfall_volume_mesh.visible = _sluice_open

	if not _using_v04_vessel_helm and _vessel_wind_rig != null and is_instance_valid(_vessel_wind_rig) and _vessel_wind_rig.has_method("step_vessel"):
		var v_metrics: Variant = _vessel_wind_rig.call("step_vessel", delta)
		if v_metrics is Dictionary:
			var vpos: Vector3 = (v_metrics as Dictionary).get("position_m", Vector3(-133.5, 0.0, -184.0)) as Vector3
			# Keep the harbor Brigantine patrolling inside Zone A Harbor Bay channel
			if vpos.x < -118.0 or vpos.x > 118.0 or vpos.z < -252.0 or vpos.z > -82.0:
				var clamped := Vector3(clampf(vpos.x, -110.0, 110.0), 0.0, clampf(vpos.z, -240.0, -92.0))
				var turn_hdg: float = float((v_metrics as Dictionary).get("heading_rad", 0.0)) + PI * 0.85
				if _vessel_wind_rig.has_method("set_initial_state"):
					_vessel_wind_rig.call("set_initial_state", clamped, Vector3.ZERO, turn_hdg)

	if _subsystem_hub != null and is_instance_valid(_subsystem_hub) and _subsystem_hub.has_method("step_all"):
		_subsystem_hub.call("step_all", delta, day_phase * 24.0, w_id, false)


func _update_night_glow(day_phase: float) -> void:
	var night_factor: float = 0.0
	if day_phase < 0.25 or day_phase > 0.75:
		night_factor = 1.0
	elif day_phase < 0.32:
		night_factor = 1.0 - (day_phase - 0.25) / 0.07
	elif day_phase > 0.68:
		night_factor = (day_phase - 0.68) / 0.07

	if is_instance_valid(player):
		update_fixture_viewer(player.global_position)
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

	if _world_stream != null and is_instance_valid(_world_stream):
		if _world_stream.has_method("update_streaming"):
			_world_stream.call("update_streaming", cam_pos, _quality_tier, delta)
		elif _world_stream.has_method("update_around"):
			_world_stream.call("update_around", cam_pos, _quality_tier, delta)

	if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and not _v7_visual_tour_active:
		var in_dung: bool = (_dungeon_delve != null and is_instance_valid(_dungeon_delve) and _dungeon_delve.has_method("is_in_dungeon") and bool(_dungeon_delve.call("is_in_dungeon")))
		if not in_dung:
			var p_pos_t: Vector3 = player.global_position if player != null else cam_pos
			var moved_far: bool = p_pos_t.distance_to(_last_terrain_stream_pos) >= 8.0 or _quality_tier != _last_terrain_tier
			if _v5_relief_active and _terrain_streamer.has_method("pump_visual_work"):
				if _quality_tier != _last_terrain_tier and _terrain_streamer.has_method("set_relief_quality_tier"):
					_terrain_streamer.call("set_relief_quality_tier", _quality_tier)
				_sync_live_visual_focus_from_player(moved_far)
				if moved_far or has_pending_visual_work():
					# The queue reserves 38% of this slice for closing the
					# transaction. Keep interactive terrain commits below 2 ms.
					pump_visual_work(2.5)
					_last_terrain_stream_pos = p_pos_t
					_last_terrain_tier = _quality_tier
			elif _v5_relief_active and _terrain_streamer.has_method("stream_relief_around"):
				if _quality_tier != _last_terrain_tier and _terrain_streamer.has_method("set_relief_quality_tier"):
					_terrain_streamer.call("set_relief_quality_tier", _quality_tier)
				var need_async_pump: bool = false
				if not moved_far and _terrain_streamer.has_method("get_relief_streaming_stats"):
					var rst: Dictionary = _terrain_streamer.call("get_relief_streaming_stats") as Dictionary
					need_async_pump = int(rst.get("pending_tiles", 0)) > 0 or int(rst.get("staging_tiles", 0)) > 0 or int(rst.get("ready_to_commit", 0)) > 0
				if moved_far or need_async_pump:
					if _v6_refined_streaming_active and _terrain_streamer.has_method("stream_relief_v6_around"):
						_terrain_streamer.call("stream_relief_v6_around", p_pos_t, 1 if moved_far else 0, 2.0)
					else:
						_terrain_streamer.call("stream_relief_around", p_pos_t, 1 if moved_far else 0, 2.0)
					_last_terrain_stream_pos = p_pos_t
					_last_terrain_tier = _quality_tier
			elif moved_far:
				if _terrain_streamer.has_method("update_around"):
					_terrain_streamer.call("update_around", p_pos_t, _quality_tier)
					_last_terrain_stream_pos = p_pos_t
					_last_terrain_tier = _quality_tier
				elif _terrain_streamer.has_method("update_streaming"):
					_terrain_streamer.call("update_streaming", p_pos_t, _quality_tier, delta)
					_last_terrain_stream_pos = p_pos_t
					_last_terrain_tier = _quality_tier

	_last_sim_state = _query_runtime_state()
	_last_sim_state["hour"] = _world_minutes / 60.0
	_last_sim_state["day"] = _world_day
	_last_sim_state["weather"] = str(WEATHER_MODES[_weather_index]["id"])
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("step_visuals"):
		var p_pos_eco: Vector3 = player.global_position if player != null else Vector3.ZERO
		if _using_v04_combat_ecology and _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("step_ecology_and_combat"):
			_combat_ecology_loop.call("step_ecology_and_combat", delta, {
				"player_pos": p_pos_eco,
				"player_forward": _get_player_forward(),
				"weather": str(WEATHER_MODES[_weather_index]["id"]),
				"hour": _world_minutes / 60.0,
				"skip_npc_visuals": true,
			})
		_npc_ecology.call("step_visuals", delta, _last_sim_state, p_pos_eco)
		return

	var t_sec: float = float(Time.get_ticks_msec()) * 0.001
	for c: Dictionary in _fallback_creatures:
		var node: Node3D = c.get("node", null) as Node3D
		if node == null or not is_instance_valid(node):
			continue
		var base_p: Vector3 = c["base_pos"] as Vector3
		var ph: float = float(c["phase"])
		var chill_scale: float = 0.35 if str(c.get("status", "")) == "chilled" else 1.0
		node.position = base_p + Vector3(sin(t_sec * 0.7 * chill_scale + ph) * 0.65, 0.0, cos(t_sec * 0.5 * chill_scale + ph) * 0.65)


func _get_active_wind_vector(weather_id: String) -> Vector3:
	match weather_id:
		"ash_storm":
			return Vector3(6.2, 0.0, -3.4)
		"rain":
			return Vector3(3.4, 0.0, -1.8)
		"overcast":
			return Vector3(2.1, 0.0, -1.2)
		_:
			return Vector3(1.1, 0.0, -0.7)


func _is_indoors() -> bool:
	return _is_in_dungeon() or (is_instance_valid(_native_visibility) and _native_visibility.is_indoors())


func _is_in_dungeon() -> bool:
	return is_instance_valid(_dungeon_delve) and _dungeon_delve.has_method("is_in_dungeon") and bool(_dungeon_delve.call("is_in_dungeon"))


func _step_audio_and_footsteps(delta: float) -> void:
	if _audio_director == null or not is_instance_valid(_audio_director):
		return
	var p_pos: Vector3 = player.global_position if player != null else Vector3.ZERO
	var w_id: String = str(WEATHER_MODES[_weather_index]["id"])
	var hour_f: float = _world_minutes / 60.0
	var hydro_p: Vector3 = hydro_anchor.global_position if hydro_anchor != null else Vector3(-318.0, 34.0, -482.0)
	var wheel_w: float = waterwheel_rig.get_angular_velocity_rad_s() if waterwheel_rig != null else 0.0
	var is_indoors: bool = _is_indoors()

	if _audio_director.has_method("set_listener_orientation") and player != null:
		var fwd: Vector3 = _get_player_forward()
		var right_v: Vector3 = fwd.cross(Vector3.UP).normalized()
		if right_v.length_squared() < 0.01:
			right_v = Vector3.RIGHT
		_audio_director.call("set_listener_orientation", fwd, right_v)

	if _audio_director.has_method("update_ambience"):
		_audio_director.call("update_ambience", p_pos, w_id, hour_f, hydro_p, wheel_w, is_indoors)

	# Grounded footstep cadence SFX
	if player != null:
		var loc_st: int = player.get_locomotion_state()
		var horiz_spd: float = Vector2(player.velocity.x, player.velocity.z).length()
		if (loc_st == PlayerController.LocomotionState.GROUNDED or loc_st == PlayerController.LocomotionState.SLOPE) and horiz_spd > 0.65:
			var interval: float = 0.28 if horiz_spd > 6.5 else 0.42
			_footstep_accum += delta
			if _footstep_accum >= interval:
				_footstep_accum = 0.0
				var step_cue: String = "footstep_stone"
				if _active_buffs.has("wet") or p_pos.distance_to(hydro_p) < 5.0:
					step_cue = "footstep_water"
				elif _active_district_id == "wilds_camp":
					step_cue = "footstep_grass"
				_play_sfx(step_cue, p_pos, 0.10)
		else:
			_footstep_accum = 0.0


func _step_dungeon_delve(delta: float) -> void:
	if _dungeon_delve == null or not is_instance_valid(_dungeon_delve) or not _dungeon_delve.has_method("step_delve"):
		return
	var p_pos: Vector3 = player.global_position if player != null else Vector3.ZERO
	var step_res: Variant = _dungeon_delve.call("step_delve", delta, p_pos)
	if step_res is Dictionary:
		var haz_dmg: float = float((step_res as Dictionary).get("hazard_damage", 0.0))
		if haz_dmg > 0.0 and player != null and player.has_method("apply_damage"):
			player.call("apply_damage", haz_dmg)


func _step_society_schedules(delta: float) -> void:
	if _society_director == null or not is_instance_valid(_society_director):
		return
	var hour_f: float = _world_minutes / 60.0
	var w_id: String = str(WEATHER_MODES[_weather_index]["id"])
	_npc_schedule_accum += delta
	if _npc_schedule_accum >= 0.45 or _npc_schedule_targets.is_empty():
		_npc_schedule_accum = 0.0
		if _society_director.has_method("compute_npc_schedule_targets"):
			var sched: Variant = _society_director.call("compute_npc_schedule_targets", hour_f, w_id, _npc_station_anchors, _last_sim_state)
			if sched is Dictionary:
				_npc_schedule_targets = sched as Dictionary
		if hour_f >= 19.0 and hour_f < 22.5 and _evening_rumors_day != _world_day:
			_evening_rumors_day = _world_day
			if _society_director.has_method("propagate_evening_rumors"):
				_society_director.call("propagate_evening_rumors", hour_f, w_id)

	if _npc_ecology == null or not is_instance_valid(_npc_ecology) or not _npc_ecology.has_method("get_npcs"):
		return
	var npcs: Array = _npc_ecology.call("get_npcs") as Array
	var active_dlg_id: String = str(_active_dialogue_npc.get("npc_id", ""))
	var dlg_open: bool = hud != null and hud.is_npc_dialogue_open()
	for npc_raw: Variant in npcs:
		if not (npc_raw is Dictionary):
			continue
		var npc: Dictionary = npc_raw as Dictionary
		var n_node: Variant = npc.get("node", null)
		if not (n_node is Node3D) or not is_instance_valid(n_node):
			continue
		var raw_id: String = str(npc.get("id", ""))
		var cid: String = str(_society_director.call("resolve_npc_id", raw_id)) if _society_director.has_method("resolve_npc_id") else raw_id
		if dlg_open and (cid == active_dlg_id or raw_id == active_dlg_id):
			continue
		if not _npc_schedule_targets.has(cid):
			continue
		var t_rec: Dictionary = _npc_schedule_targets[cid] as Dictionary
		var tgt_pos: Vector3 = t_rec.get("target_pos", (n_node as Node3D).position) as Vector3
		var speed_mps: float = maxf(0.8, float(t_rec.get("move_speed", 1.85)))
		var cur_pos: Vector3 = (n_node as Node3D).position
		var diff_xz := Vector3(tgt_pos.x - cur_pos.x, 0.0, tgt_pos.z - cur_pos.z)
		var dist_xz: float = diff_xz.length()
		if dist_xz > 0.35 and dist_xz < 240.0:
			var step_d: float = minf(dist_xz, speed_mps * clampf(delta, 0.0, 0.1))
			var next_p: Vector3 = cur_pos + (diff_xz / dist_xz) * step_d
			if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_ground_height_at"):
				var gy: float = float(_world_stream.call("get_ground_height_at", Vector2(next_p.x, next_p.z)))
				if absf(gy - tgt_pos.y) < 12.0:
					next_p.y = gy
				else:
					next_p.y = lerpf(cur_pos.y, tgt_pos.y, clampf(delta * 3.0, 0.0, 1.0))
			(n_node as Node3D).position = next_p
			npc["home_yaw"] = atan2(diff_xz.x, diff_xz.z)
		else:
			npc["home_yaw"] = float(t_rec.get("target_yaw", npc.get("home_yaw", 0.0)))


func apply_relief_edit_v5(edit_dict: Dictionary) -> Dictionary:
	if _generator_version != DEFAULT_GENERATOR_VERSION or not _v5_relief_active:
		return {"ok": false, "rejected": true, "reason": "relief_v5_not_active"}
	var normalized_edit: Dictionary = _normalize_relief_edit_dict(edit_dict)
	if not bool(normalized_edit.get("ok", false)):
		return {"ok": false, "rejected": true, "reason": str(normalized_edit.get("reason", "invalid_relief_edit"))}
	var canonical: Dictionary = normalized_edit["edit"] as Dictionary
	var rust_arg: Dictionary = _relief_edit_to_rust_arg(canonical)

	var res_v: Variant = null
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("apply_relief_edit_v5"):
		res_v = _terrain_streamer.call("apply_relief_edit_v5", rust_arg)
	elif _world_gen_node != null and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("apply_relief_edit_v5"):
		res_v = _world_gen_node.call("apply_relief_edit_v5", rust_arg)
	else:
		return {"ok": false, "rejected": true, "reason": "relief_edit_backend_unavailable"}

	if not (res_v is Dictionary):
		return {"ok": false, "rejected": true, "reason": "relief_edit_non_dict"}
	var res: Dictionary = res_v as Dictionary
	if bool(res.get("ok", false)) and not bool(res.get("rejected", false)):
		_v5_relief_edits.append(canonical)
		var rev_v: Variant = res.get("revision", null)
		if rev_v is Dictionary:
			_terrain_edit_revision = int((rev_v as Dictionary).get("terrain_edit_revision", _terrain_edit_revision + 1))
		else:
			_terrain_edit_revision += 1
	return res


func apply_terrain_crater_edit(world_pos: Vector3, radius_m: float = 2.6, delta_y: float = -0.45) -> Dictionary:
	if _generator_version == DEFAULT_GENERATOR_VERSION and _v5_relief_active:
		var v5_edit: Dictionary = {
			"op_id": _v5_relief_edits.size() + 1,
			"kind": "fill" if delta_y > 0.0 else "carve",
			"shape": "sphere",
			"center_xyz": [world_pos.x, world_pos.y, world_pos.z],
			"radius_m": maxf(radius_m, 0.5),
		}
		var v5_res: Dictionary = apply_relief_edit_v5(v5_edit)
		if not bool(v5_res.get("ok", false)):
			return v5_res
		if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and not _terrain_streamer.has_method("apply_relief_edit_v5") and _terrain_streamer.has_method("apply_terrain_edit"):
			_terrain_streamer.call("apply_terrain_edit", world_pos, radius_m, delta_y)
		return v5_res
	if _terrain_streamer == null or not is_instance_valid(_terrain_streamer) or not _terrain_streamer.has_method("apply_terrain_edit"):
		return {"ok": false, "reason": "terrain_streamer_unavailable"}
	var legacy_res: Dictionary = _terrain_streamer.call("apply_terrain_edit", world_pos, radius_m, delta_y) as Dictionary
	if bool(legacy_res.get("ok", false)):
		_terrain_edit_revision = int(legacy_res.get("rev", _terrain_edit_revision + 1))
	return legacy_res


func enter_deepwell_dungeon(floor_index: int = 1) -> Dictionary:
	if _dungeon_delve == null or not is_instance_valid(_dungeon_delve) or not _dungeon_delve.has_method("enter_deepwell_floor"):
		return {"ok": false, "reason": "dungeon_delve_unavailable"}
	var was_in_dung: bool = bool(_dungeon_delve.call("is_in_dungeon")) if _dungeon_delve.has_method("is_in_dungeon") else false
	if not was_in_dung and player != null and _dungeon_delve.has_method("set_overworld_return_pos"):
		var portal_p: Vector3 = _dungeon_delve.call("get_overworld_portal_position") as Vector3
		var ret_p: Vector3 = player.global_position if player.global_position.distance_to(portal_p) <= 30.0 else (portal_p + Vector3(0.0, 0.2, 4.5))
		_dungeon_delve.call("set_overworld_return_pos", ret_p)

	var res: Dictionary = _dungeon_delve.call("enter_deepwell_floor", floor_index, _hydrator) as Dictionary
	if not bool(res.get("ok", false)):
		_play_sfx("ui_error")
		return res

	release_combat_lock()
	if player != null:
		player.velocity = Vector3.ZERO
		player.global_position = res.get("spawn_pos", Vector3(0.0, -179.5, 2.5)) as Vector3
		var arm_len: float = player.spring_arm.spring_length if player.spring_arm != null else 0.0
		player.set_camera_orbit(0.0, -12.0, arm_len)
	if atmo_ctrl != null and player != null:
		atmo_ctrl.notify_teleport(player.global_position)

	_play_sfx("door_open", player.global_position if player != null else Vector3.ZERO)
	_refresh_interaction_magnet_pool()
	_refresh_hud_panels()
	if hud != null:
		hud.show_toast("已进入深井地下城 第 %d 层 (%s | %d 只魔物 | %d 宝箱)" % [
			floor_index,
			str(res.get("stratum", "F01-10")),
			int(res.get("monster_count", 0)),
			int(res.get("chest_count", 0)),
		], 2.6)
		hud.push_log("深井探索: 抵达第 %d 层, 入口返回传送门位于起始室。" % floor_index, "action")
	return res


func exit_deepwell_dungeon() -> Dictionary:
	if _dungeon_delve == null or not is_instance_valid(_dungeon_delve) or not _dungeon_delve.has_method("exit_to_overworld"):
		return {"ok": false, "reason": "dungeon_delve_unavailable"}
	var res: Dictionary = _dungeon_delve.call("exit_to_overworld") as Dictionary
	if not bool(res.get("ok", false)):
		return res

	release_combat_lock()
	var surface_pos: Vector3 = res.get("overworld_pos", _get_district_pos("wilds_camp", Vector3(-740.0, 34.0, -620.0))) as Vector3
	if player != null:
		player.velocity = Vector3.ZERO
		player.global_position = surface_pos
	if atmo_ctrl != null:
		atmo_ctrl.notify_teleport(surface_pos)
	if _world_stream != null and is_instance_valid(_world_stream):
		if _world_stream.has_method("update_around"):
			_world_stream.call("update_around", surface_pos, _quality_tier, 0.0)
		elif _world_stream.has_method("update_streaming"):
			_world_stream.call("update_streaming", surface_pos, _quality_tier, 0.0)
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("update_around"):
		_terrain_streamer.call("update_around", surface_pos, _quality_tier)
		_last_terrain_stream_pos = surface_pos

	_play_sfx("door_open", surface_pos)
	_refresh_interaction_magnet_pool()
	_refresh_hud_panels()
	if hud != null:
		hud.show_toast("已从深井第 %d 层安全返回地表 (Zone W 边境遗迹)" % int(res.get("returned_from_floor", 1)), 2.4)
		hud.push_log("深井撤离: 已返回地表边境遗迹传送门。", "action")
	return res


func open_world_station(station_type: String) -> Dictionary:
	if _station_economy == null or not is_instance_valid(_station_economy) or not _station_economy.has_method("open_station"):
		if hud != null:
			_refresh_hud_panels()
			hud.open_panel("inventory")
		return {"ok": false, "reason": "station_economy_unavailable"}

	var norm_st: String = _map_station_kind(station_type)
	var sim_ctx: Dictionary = {
		"day": _world_day,
		"weather": str(WEATHER_MODES[_weather_index]["id"]),
	}
	var st_res: Dictionary = _station_economy.call("open_station", norm_st, _inventory, int(_inventory.get("copper", 0)), sim_ctx) as Dictionary
	if bool(st_res.get("ok", false)):
		_active_station_type = str(st_res.get("station_type", norm_st))
		_last_station_payload = st_res.duplicate(true)
		_play_sfx("ui_click")
		if hud != null:
			hud.update_station_panel(st_res, st_res.get("estate", {}) as Dictionary)
			_refresh_hud_panels()
			if _active_station_type == "market_ledger":
				hud.open_panel("workshop")
			else:
				hud.open_station_workshop(_last_station_payload)
			hud.show_toast("已开启工位: %s (副职 Lv.%d)" % [str(st_res.get("name_zh", _active_station_type)), int(st_res.get("profession_level", 1))], 2.0)
	return st_res


func execute_station_recipe(recipe_id: String) -> Dictionary:
	if _station_economy == null or not is_instance_valid(_station_economy) or not _station_economy.has_method("execute_recipe"):
		return {"ok": false, "reason": "station_economy_unavailable"}
	var coins_before: int = int(_inventory.get("copper", 0))
	var res: Dictionary = _station_economy.call("execute_recipe", recipe_id, _inventory, coins_before, _runtime_node) as Dictionary
	if bool(res.get("ok", false)):
		_inventory["copper"] = int(res.get("coins", coins_before))
		var eff: Dictionary = res.get("effect", {}) as Dictionary
		if eff.has("weapon_bonus_pct"):
			_weapon_bonus_pct += int(eff["weapon_bonus_pct"])
		var abuff: Dictionary = res.get("applied_buff", {}) as Dictionary
		if not abuff.is_empty():
			apply_player_buff(
				str(abuff.get("buff_id", "food_buff")),
				str(abuff.get("label_zh", abuff.get("buff_id", "餐饮增益"))),
				float(abuff.get("duration_s", 180.0)),
				Color(0.46, 0.88, 0.44, 1.0)
			)
		_play_sfx("craft_anvil")
		if hud != null:
			var cam: Camera3D = player.camera if player != null else null
			var p_pos: Vector3 = player.global_position if player != null else Vector3.ZERO
			hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "+%d %s" % [int(res.get("output_qty", 1)), str(res.get("output_item", recipe_id))], Color(0.96, 0.88, 0.44, 1.0), 1.15, cam)
			hud.push_log("工位制作完成，获得 %s x%d。" % [str(res.get("output_item", recipe_id)), int(res.get("output_qty", 1))], "action")
			hud.show_toast("工位制作完成: %s (经验 +%d)" % [str(res.get("output_item", recipe_id)), int(res.get("profession_xp", 0))], 2.0)
		_update_environment_and_buffs(0.0)
		_refresh_hud_panels()
	else:
		_play_sfx("ui_error")
		if hud != null:
			hud.show_toast("制作未完成 (%s)" % str(res.get("reason", "材料不足")), 1.8)
	return res


func execute_market_trade(item_id: String, qty: int, is_buy: bool, district_id: String = "") -> Dictionary:
	if _station_economy == null or not is_instance_valid(_station_economy) or not _station_economy.has_method("execute_trade"):
		return {"ok": false, "reason": "station_economy_unavailable"}
	var dist: String = district_id if not district_id.is_empty() else _active_district_id
	var coins_before: int = int(_inventory.get("copper", 0))
	var res: Dictionary = _station_economy.call("execute_trade", item_id, qty, is_buy, _inventory, coins_before, _runtime_node, dist) as Dictionary
	if bool(res.get("ok", false)):
		_inventory["copper"] = int(res.get("coins", coins_before))
		_play_sfx("coin_clink")
		if hud != null:
			hud.push_log("%s %s x%d，结余 %d 铜币。" % ["买入" if is_buy else "售出", item_id, qty, _inventory["copper"]], "action")
		_refresh_hud_panels()
	else:
		_play_sfx("ui_error")
	return res


func upgrade_player_estate() -> Dictionary:
	if _station_economy == null or not is_instance_valid(_station_economy) or not _station_economy.has_method("upgrade_estate"):
		return {"ok": false, "reason": "station_economy_unavailable"}
	var coins_before: int = int(_inventory.get("copper", 0))
	var res: Dictionary = _station_economy.call("upgrade_estate", _inventory, coins_before, _runtime_node) as Dictionary
	if bool(res.get("ok", false)):
		_inventory["copper"] = int(res.get("coins", coins_before))
		_play_sfx("quest_chime")
		_refresh_hud_panels()
	else:
		_play_sfx("ui_error")
	return res


func _map_station_kind(raw_kind: String) -> String:
	var k: String = raw_kind.strip_edges().to_lower()
	match k:
		"forge", "forge_anvil", "forge_smithy", "copperanvil_forge", "anvil", "blacksmith":
			return "forge_anvil"
		"alchemy", "alchemy_bench", "workbench", "alchemical":
			return "alchemy_bench"
		"cooking", "cooking_hearth", "tavern", "hearth", "kitchen":
			return "cooking_hearth"
		_:
			return "market_ledger"


func _build_society_world_ctx(extra: Dictionary = {}) -> Dictionary:
	var ctx: Dictionary = {
		"hour": _world_minutes / 60.0,
		"day": _world_day,
		"weather": str(WEATHER_MODES[_weather_index]["id"]),
		"district": _active_district_id,
		"player_inventory": _inventory,
	}
	for k: Variant in extra.keys():
		ctx[k] = extra[k]
	return ctx


## ============================================================================
## Universal Buff & Environment Status Bar
## ============================================================================

func apply_player_buff(buff_id: String, label: String, duration_s: float, color: Color) -> void:
	_active_buffs[buff_id] = {
		"id": buff_id,
		"label": label,
		"remaining_s": duration_s,
		"color": color,
	}


func _update_environment_and_buffs(delta: float) -> void:
	# Decay timed buffs
	if delta > 0.0:
		var expired: Array[String] = []
		for bid_raw: Variant in _active_buffs.keys():
			var bid: String = str(bid_raw)
			var b: Dictionary = _active_buffs[bid] as Dictionary
			var rem: float = float(b.get("remaining_s", -1.0))
			if rem > 0.0:
				rem -= delta
				if rem <= 0.0:
					expired.append(bid)
				else:
					b["remaining_s"] = rem
					_active_buffs[bid] = b
		for ek: String in expired:
			_active_buffs.erase(ek)

	_env_refresh_accum += delta
	if delta > 0.0 and _env_refresh_accum < 0.25:
		return
	_env_refresh_accum = 0.0

	var p_pos: Vector3 = player.global_position if player != null else Vector3.ZERO
	var w_info: Dictionary = WEATHER_MODES[_weather_index]
	var w_id: String = str(w_info["id"])
	var w_label: String = str(w_info["label"])

	# Resolve biome name & base temperature (prefer Track B4 SeedTerrainStreamer when present!)
	var d_biome: Dictionary = DISTRICT_BIOMES.get(_active_district_id, {"name": "烬冠高地", "base_temp_c": 17.0}) as Dictionary
	var biome_name: String = str(d_biome["name"])
	var temp_c: float = float(d_biome["base_temp_c"])

	if _terrain_streamer != null and is_instance_valid(_terrain_streamer):
		var b_res: Variant = null
		if _terrain_streamer.has_method("sample_environment"):
			b_res = _terrain_streamer.call("sample_environment", p_pos)
		elif _terrain_streamer.has_method("sample_biome_and_height"):
			b_res = _terrain_streamer.call("sample_biome_and_height", p_pos)
		elif _terrain_streamer.has_method("get_biome_at"):
			b_res = _terrain_streamer.call("get_biome_at", p_pos)
		elif _terrain_streamer.has_method("sample_biome"):
			b_res = _terrain_streamer.call("sample_biome", p_pos)
		if b_res is Dictionary:
			var bd: Dictionary = b_res as Dictionary
			var b_str: String = str(bd.get("biome_name_cn", bd.get("name_zh", bd.get("biome", bd.get("name", ""))))).strip_edges()
			if not b_str.is_empty():
				if bool(bd.get("in_capital_bounds", false)):
					biome_name = "%s (%s)" % [b_str, str(d_biome["name"])]
				else:
					biome_name = b_str
			if bd.has("temperature_c"):
				temp_c = float(bd["temperature_c"])
			elif bd.has("height_m"):
				temp_c -= clampf((float(bd["height_m"]) - 20.0) * 0.04, -3.0, 8.0)
		elif b_res is String and not (b_res as String).strip_edges().is_empty():
			biome_name = (b_res as String).strip_edges()

	# Diurnal + weather + elevation temperature modulation
	var hour_f: float = _world_minutes / 60.0
	var diurnal: float = -4.5 if (hour_f < 6.0 or hour_f > 20.0) else (2.5 if (hour_f >= 11.0 and hour_f <= 16.0) else 0.0)
	temp_c += diurnal + float(w_info.get("temp_offset_c", 0.0))

	# Auto environmental statuses (Wet, Warm Hearth, Burning, Cold, Blade Quenched, Cooking Hearth Food Buffs)
	if w_id == "rain" or (hydro_anchor != null and p_pos.distance_to(hydro_anchor.global_position) < 4.5 and _sluice_open):
		apply_player_buff("wet", "Wet", 8.0, Color(0.24, 0.64, 0.96, 1.0))

	var near_hearth: bool = false
	for b: Dictionary in _braziers:
		if bool(b.get("lit", false)) and p_pos.distance_to(b["pos"] as Vector3) <= 5.5:
			near_hearth = true
			break
	if _destruction_fire != null and is_instance_valid(_destruction_fire) and _destruction_fire.has_method("query_heat_state"):
		var hs_raw: Variant = _destruction_fire.call("query_heat_state", p_pos)
		if hs_raw is Dictionary:
			var h_state: String = str((hs_raw as Dictionary).get("state", "Neutral"))
			if h_state == "Burning":
				near_hearth = true
				temp_c += 18.0
				apply_player_buff("burning", "Burning", 5.0, Color(1.0, 0.32, 0.12, 1.0))
			elif h_state == "Warm Hearth":
				near_hearth = true
	if near_hearth:
		temp_c += 6.5
		apply_player_buff("warm_hearth", "Warm Hearth", 6.0, Color(0.98, 0.56, 0.20, 1.0))
	elif temp_c <= 10.5:
		apply_player_buff("cold", "Cold", 6.0, Color(0.52, 0.84, 0.98, 1.0))

	if _station_economy != null and is_instance_valid(_station_economy) and _station_economy.has_method("get_active_food_buffs"):
		var fbuffs: Array = _station_economy.call("get_active_food_buffs") as Array
		for fb_raw: Variant in fbuffs:
			if fb_raw is Dictionary:
				var fb: Dictionary = fb_raw as Dictionary
				var fbid: String = str(fb.get("buff_id", ""))
				if not fbid.is_empty() and not _active_buffs.has(fbid):
					apply_player_buff(fbid, str(fb.get("label_zh", fbid)), float(fb.get("duration_s", 180.0)), Color(0.46, 0.88, 0.44, 1.0))

	if _weapon_bonus_pct > 0:
		apply_player_buff("blade_quenched", "Blade Quenched +%d%%" % _weapon_bonus_pct, -1.0, Color(0.96, 0.78, 0.28, 1.0))

	if _using_v04_wardrobe_sync and _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync):
		var env_wet: float = 1.0 if (_active_buffs.has("wet") or w_id == "rain") else 0.0
		# Equipment changes already bind the current film. Only a transition
		# or an explicit refresh needs another traversal of both avatar rigs.
		if _wardrobe_1p_sync.has_method("set_environmental_wetness") and (delta == 0.0
				or not _wardrobe_1p_sync.has_method("get_wetness_01")
				or float(_wardrobe_1p_sync.call("get_wetness_01")) != env_wet):
			_wardrobe_1p_sync.call("set_environmental_wetness", env_wet)

	if hud != null:
		var list: Array[Dictionary] = []
		for bid_raw: Variant in _active_buffs.keys():
			list.append(_active_buffs[bid_raw] as Dictionary)
		if _using_v04_vessel_helm and _vessel_helm_ctrl != null and is_instance_valid(_vessel_helm_ctrl) and _vessel_helm_ctrl.has_method("get_sailing_hud_state"):
			var shud: Dictionary = _vessel_helm_ctrl.call("get_sailing_hud_state") as Dictionary
			if bool(shud.get("wind_buff_active", false)):
				list.append({
					"id": "sailing_wind_buff",
					"label": str(shud.get("wind_buff_label", "顺风鼓帆")),
					"remaining_s": -1.0,
					"color": Color(0.32, 0.86, 0.76, 1.0),
				})
		if _using_v04_wardrobe_sync and _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync) and _wardrobe_1p_sync.has_method("build_hud_wardrobe_buffs"):
			var wbuffs: Variant = _wardrobe_1p_sync.call("build_hud_wardrobe_buffs")
			if wbuffs is Array:
				for wb: Variant in (wbuffs as Array):
					if wb is Dictionary:
						list.append(wb as Dictionary)
		hud.update_environment_and_buffs(biome_name, temp_c, w_label, list)


## ============================================================================
## Soft Combat Target Lock-On (Middle-Click / R / Q)
## ============================================================================

func toggle_combat_lock_on() -> Dictionary:
	if player != null and player.is_locked_on():
		release_combat_lock()
		return {"ok": true, "locked": false, "target_id": ""}
	return acquire_nearest_hostile_lock(24.0)


func acquire_nearest_hostile_lock(max_range: float = 24.0) -> Dictionary:
	if player == null:
		return {"ok": false, "locked": false}
	var eff_range: float = minf(max_range, player.soft_lock_max_distance)
	var p_pos: Vector3 = player.global_position
	var fwd: Vector3 = _get_player_forward()
	var best_score: float = INF
	var best_entry: Dictionary = {}
	var best_node: Node3D = null

	# 1. Search Track A3 Option B creatures (prefer living hostiles; fall back to nearest living creature)
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("get_creatures"):
		var creatures: Array = _npc_ecology.call("get_creatures") as Array
		for c_raw: Variant in creatures:
			if not (c_raw is Dictionary):
				continue
			var c: Dictionary = c_raw as Dictionary
			if not bool(c.get("alive", true)):
				continue
			var cnode: Variant = c.get("node", null)
			if not (cnode is Node3D) or not is_instance_valid(cnode):
				continue
			var pos: Vector3 = (cnode as Node3D).global_position
			var dist: float = p_pos.distance_to(pos)
			if dist > eff_range:
				continue
			var is_hostile: bool = str(c.get("disposition", "passive")) == "hostile"
			var dir: Vector3 = (pos - p_pos).normalized() if dist > 0.05 else fwd
			var align: float = fwd.dot(dir)
			var score: float = dist - align * 4.5 + (0.0 if is_hostile else 14.0)
			if score < best_score:
				best_score = score
				best_entry = c
				best_node = cnode as Node3D

	# 2. Search standalone fallback creatures
	for c: Dictionary in _fallback_creatures:
		var cnode: Variant = c.get("node", null)
		if not (cnode is Node3D) or not is_instance_valid(cnode):
			continue
		var pos: Vector3 = (cnode as Node3D).global_position
		var dist: float = p_pos.distance_to(pos)
		if dist > eff_range:
			continue
		var dir: Vector3 = (pos - p_pos).normalized() if dist > 0.05 else fwd
		var score: float = dist - fwd.dot(dir) * 4.5
		if score < best_score:
			best_score = score
			best_entry = c
			best_node = cnode as Node3D

	if best_node == null:
		if hud != null:
			hud.show_toast("附近 %.0fm 内无敌对锁定目标" % eff_range, 1.2)
		return {"ok": false, "locked": false, "reason": "no_hostile_in_range"}

	var tid: String = str(best_entry.get("id", best_node.name))
	if not player.set_lock_on_target(tid, best_node):
		return {"ok": false, "locked": false, "reason": "lock_rejected"}

	_locked_creature_ref = best_entry
	_step_lock_on_hud()
	if hud != null:
		var tname: String = str(best_entry.get("name_zh", best_entry.get("name", tid)))
		hud.show_toast("已锁定目标: %s [中键/R 取消]" % tname, 1.4)
	return {"ok": true, "locked": true, "target_id": tid}


func release_combat_lock() -> void:
	_locked_creature_ref.clear()
	if player != null:
		player.clear_lock_on_target()
	if hud != null:
		hud.update_lock_on_target(false, "", 0.0, 100.0, "", Vector2.ZERO, false)


func get_lock_on_state() -> Dictionary:
	var locked: bool = player != null and player.is_locked_on()
	return {
		"locked": locked,
		"target_id": player.get_locked_target_id() if locked else "",
		"hud_visible": hud.is_lock_on_visible() if hud != null else false,
	}


func _step_lock_on_hud() -> void:
	if hud == null:
		return
	if player == null or not player.is_locked_on():
		if hud.is_lock_on_visible():
			hud.update_lock_on_target(false, "", 0.0, 100.0, "", Vector2.ZERO, false)
		return
	var tnode: Node3D = player.get_locked_target_node()
	if tnode == null or not is_instance_valid(tnode):
		release_combat_lock()
		return
	if _locked_creature_ref.has("alive") and not bool(_locked_creature_ref.get("alive", true)):
		release_combat_lock()
		return

	var wpos: Vector3 = tnode.global_position + Vector3(0.0, 1.15, 0.0)
	var cam: Camera3D = player.camera
	var on_screen: bool = true
	var screen_pt := Vector2(640.0, 320.0)
	if cam != null:
		on_screen = not cam.is_position_behind(wpos)
		if on_screen:
			screen_pt = cam.unproject_position(wpos)

	var tname: String = str(_locked_creature_ref.get("name_zh", _locked_creature_ref.get("name", player.get_locked_target_id())))
	var hp_val: float = float(_locked_creature_ref.get("hp", 100.0))
	var max_hp_val: float = float(_locked_creature_ref.get("max_hp", 100.0))
	var elem_st: String = str(_locked_creature_ref.get("element_status", _locked_creature_ref.get("status", "")))
	hud.update_lock_on_target(true, tname, hp_val, max_hp_val, elem_st, screen_pt, on_screen)


func _update_hud_live() -> void:
	if hud == null:
		return
	var hour_val: int = int(_world_minutes / 60.0) % 24
	var min_val: int = int(_world_minutes) % 60
	var clock_str: String = "第%d日 %02d:%02d" % [_world_day, hour_val, min_val]
	var weather_str: String = str(WEATHER_MODES[_weather_index]["label"])
	var turn_based: bool = player.is_turn_based_mode() if player != null else false
	hud.update_header(_get_district_label(_active_district_id), clock_str, weather_str, turn_based)

	if player != null:
		var v: Dictionary = player.get_vitals()
		hud.update_vitals(float(v["hp"]), float(v["max_hp"]), float(v["stamina"]), float(v["max_stamina"]), _mana, _max_mana)

	var tick_now: int = get_sim_tick()
	var rev_now: int = int(_last_sim_state.get("rev", _cmd_seq))
	var rt_str: String = "%s | Tick %d | Rev %d | Cmd %d (Err %d)" % [_runtime_backend_name, tick_now, rev_now, _cmd_seq, _rejected_cmd_count]

	var wheel_rpm: float = float(_last_rust_mill_state.get("wheel_rpm", 0.0))
	var wheel_w: float = float(_last_rust_mill_state.get("mechanical_power_w", 0.0))
	var bucket_l: float = float(_last_rust_mill_state.get("bucket_liters", 0.0))
	var trough_l: float = float(_last_rust_mill_state.get("trough_liters", 0.0))
	var flour_sacks: int = int(_last_rust_mill_state.get("flour_sacks", int(_inventory.get("flour_sacks", 0))))
	var sluice_txt: String = "开" if _sluice_open else "关"
	var hydro_str: String = "水磨坊(闸:%s): %.1f RPM %.0fW | 面粉 %d 袋 | 桶 %.1fL | 槽 %.1fL" % [sluice_txt, wheel_rpm, wheel_w, flour_sacks, bucket_l, trough_l]

	hud.update_telemetry(Engine.get_frames_per_second(), _quality_tier, rt_str, hydro_str, bucket_l)


func _refresh_hud_panels() -> void:
	if hud == null:
		return
	var explain: Array[String] = _fetch_explain_lines(6)
	hud.update_journal(_quests, explain)
	hud.update_inventory(_inventory, _weapon_bonus_pct)
	_refresh_field_book()

	if _dungeon_delve != null and is_instance_valid(_dungeon_delve) and _dungeon_delve.has_method("get_macro_world_summary"):
		var ms: Variant = _dungeon_delve.call("get_macro_world_summary")
		if ms is Dictionary:
			_last_macro_summary = ms as Dictionary

	if _society_director != null and is_instance_valid(_society_director):
		if _society_director.has_method("get_all_factions"):
			var facs: Variant = _society_director.call("get_all_factions")
			if facs is Dictionary:
				_last_society_factions = facs as Dictionary
		if _society_director.has_method("get_active_rumors"):
			var rums: Variant = _society_director.call("get_active_rumors", _world_minutes / 60.0, str(WEATHER_MODES[_weather_index]["id"]))
			if rums is Array:
				_last_society_rumors = rums as Array

	if hud.has_method("update_macro_and_society_journal"):
		hud.update_macro_and_society_journal(_last_macro_summary, _last_society_factions, _last_society_rumors)

	if _station_economy != null and is_instance_valid(_station_economy) and hud.has_method("update_station_panel"):
		var est: Dictionary = _station_economy.call("get_estate_status") as Dictionary if _station_economy.has_method("get_estate_status") else {}
		if not _active_station_type.is_empty() and _station_economy.has_method("open_station"):
			var st_ref: Variant = _station_economy.call("open_station", _active_station_type, _inventory, int(_inventory.get("copper", 0)), {"day": _world_day, "weather": str(WEATHER_MODES[_weather_index]["id"])})
			if st_ref is Dictionary and bool((st_ref as Dictionary).get("ok", false)):
				_last_station_payload = st_ref as Dictionary
		hud.update_station_panel(_last_station_payload, est)
		if hud.is_station_workshop_open():
			hud.update_station_workshop(_last_station_payload)


func _refresh_field_book() -> void:
	var rpg: Node
	if is_instance_valid(_subsystem_hub) and _subsystem_hub.has_method("get_rpg_progression"):
		rpg = _subsystem_hub.call("get_rpg_progression") as Node
	hud.update_field_book_profile(FieldLoadout.profile(
		_inventory, _get_race_spec(_selected_character_id), _wardrobe_1p_sync, rpg, get_active_combat_weapon_state()))


func _on_field_book_action(action: Dictionary) -> void:
	if hud == null or hud.get_active_panel() not in ["inventory", "character"]:
		return
	var done := false
	match str(action.get("kind", "")):
		"hold":
			var slot := int(action.get("slot", -1))
			if FieldLoadout.TOOLS.has(slot):
				select_hotbar_slot(slot)
				hud.close_panels()
				return
		"use":
			if action.get("item_id") == "hearth_bread":
				done = _eat_travel_ration()
		"equip", "unequip":
			done = FieldLoadout.transfer(action, _inventory, _wardrobe_1p_sync)
			if done:
				_refresh_hud_panels()
	hud.show_field_book_action_status("已更新行囊" if done else "请检查库存及装备栏，先卸下同部位的衣物")


func _eat_travel_ration() -> bool:
	if int(_inventory.get("hearth_bread", 0)) <= 0:
		return false
	_inventory["hearth_bread"] = int(_inventory["hearth_bread"]) - 1
	if player != null:
		player.restore_vitals(35.0, 35.0)
	apply_player_buff("well_fed", "Well-Fed", 120.0, Color(0.42, 0.86, 0.44, 1.0))
	_play_sfx("ui_click", player.get_muzzle_origin() if player != null else global_position)
	_refresh_hud_panels()
	return true


func select_hotbar_slot(slot_index: int) -> int:
	if slot_index != 1 and is_instance_valid(_hunt) and _hunt.active():
		_hunt.action("cancel")
	_active_hotbar_slot = clampi(slot_index, 1, 8)
	_play_sfx("ui_click")
	if player != null and player.has_method("set_viewmodel_slot") and not (is_instance_valid(_hunt) and _hunt.active()):
		player.set_viewmodel_slot(_active_hotbar_slot)
	var catalog_name := _hunt.sync_slot() if is_instance_valid(_hunt) else ""
	if hud != null:
		hud.set_active_hotbar_slot(_active_hotbar_slot, false)
		var slot_names: Array[String] = ["晨曦长剑", "橡木水桶", "涌泉水术", "烬焰火术", "精铁矿镐", "热麦饼干粮", "烬火提灯", "王城舆图"]
		if not catalog_name.is_empty():
			slot_names[0] = catalog_name
		hud.show_toast("已切换至 [%d] %s" % [_active_hotbar_slot, slot_names[_active_hotbar_slot - 1]], 1.2)
		if _active_hotbar_slot == 8:
			hud.open_panel("map")
	return _active_hotbar_slot


func trigger_primary_action() -> Dictionary:
	if is_instance_valid(_hunt) and _hunt.active():
		return _hunt.action("primary_press")
	# If in attack recovery frames, buffer the attack cleanly (0.14s zero-lag input buffer!)
	if player != null and player.is_in_attack_recovery() and _active_hotbar_slot != 2:
		player.buffer_input_action("attack")
		return {"ok": true, "buffered": true, "slot": _active_hotbar_slot}

	var origin: Vector3 = player.get_muzzle_origin() if player != null else global_position
	var forward: Vector3 = _get_combat_aim_forward(origin)
	var hit_point: Vector3 = origin + forward * 5.0

	match _active_hotbar_slot:
		1:
			# Immediate <1-frame swing arc mesh + particle burst + recovery window (dodge-cancellable!)
			_trigger_swing_arc_fx(origin, forward)
			if player != null and player.has_method("trigger_viewmodel_action"):
				player.trigger_viewmodel_action("swing")
			_play_sfx("sword_swing", origin)
			if player != null:
				player.start_attack_recovery(0.20)
				player.add_camera_shake(0.08, forward)
			var base_dmg: float = 28.0 * (1.0 + float(_weapon_bonus_pct) * 0.01)
			if player != null and player.is_turn_based_mode():
				base_dmg *= 1.15
			if vfx_pool != null and not _is_headless:
				vfx_pool.spawn_routed_effect("hit_spark", origin + forward * 1.8, -forward, forward * 2.5, 1.1, 60, -1)
			var dealt: Dictionary = _apply_elemental_hit(origin, forward, base_dmg, "physical")
			var active_combat_set: String = "1h_sword"
			var active_weapon_cls: String = "1h_sword"
			if _using_v04_combat_ecology and _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop):
				var ce_sw: Variant = null
				if _combat_ecology_loop.has_method("perform_weapon_attack"):
					ce_sw = _combat_ecology_loop.call("perform_weapon_attack", origin, forward, player, _hero_avatar_rig_v2)
				elif _combat_ecology_loop.has_method("perform_sword_combo"):
					ce_sw = _combat_ecology_loop.call("perform_sword_combo", origin, forward, player)
				if ce_sw is Dictionary:
					dealt["combat_ecology_combo"] = ce_sw
					active_combat_set = str((ce_sw as Dictionary).get("combat_set_id", active_combat_set))
					active_weapon_cls = str((ce_sw as Dictionary).get("weapon_class", active_weapon_cls))
			var dest_res: Dictionary = _apply_destruction_impact(origin + forward * 2.1, 1.9, base_dmg, "physical")
			_submit_canonical_melee_attack(base_dmg, bool(dealt.get("hit", false)) or int(dest_res.get("hit_count", 0)) > 0)
			return {
				"ok": true,
				"slot": 1,
				"action": "sword_slash",
				"combat_set_id": active_combat_set,
				"weapon_class": active_weapon_cls,
				"result": dealt,
				"destruction": dest_res,
				"fx_count": _combat_fx_count,
			}
		2:
			var scoop_res: Dictionary = mill_scoop_water(6.0)
			if bool(scoop_res.get("ok", false)):
				return {"ok": true, "slot": 2, "action": "bucket_scoop", "mill_receipt": scoop_res}
			return {"ok": false, "slot": 2, "action": "bucket_scoop", "reason": str(scoop_res.get("reason", "scoop_rejected"))}
		3:
			return _cast_water_spell(origin, forward, hit_point)
		4:
			return _cast_fire_spell(origin, forward, hit_point)
		5:
			if player != null and player.has_method("trigger_viewmodel_action"):
				player.trigger_viewmodel_action("mine")
			_play_sfx("hit_impact", origin)
			if player != null:
				player.start_attack_recovery(0.22)
				player.add_camera_shake(0.07, forward)
			var mine_dmg: float = 24.0
			var mine_dest: Dictionary = _apply_destruction_impact(origin + forward * 2.2, 2.1, mine_dmg, "physical")
			_submit_canonical_melee_attack(mine_dmg, int(mine_dest.get("hit_count", 0)) > 0)
			return {"ok": true, "slot": 5, "action": "pickaxe_mine", "destruction": mine_dest}
		6:
			if _eat_travel_ration():
				return {"ok": true, "slot": 6, "action": "eat_ration"}
			return {"ok": false, "slot": 6, "reason": "no_ration"}
		7:
			_play_sfx("ui_click", origin)
			if hud != null:
				hud.show_toast("烬火提灯已高举照明", 1.4)
			return {"ok": true, "slot": 7, "action": "lantern_raise"}
		8:
			if hud != null:
				hud.open_panel("map")
			return {"ok": true, "slot": 8, "action": "open_map"}

	return {"ok": false}


func _apply_destruction_impact(world_pos: Vector3, radius: float, damage: float, element: String) -> Dictionary:
	if _destruction_fire == null or not is_instance_valid(_destruction_fire) or not _destruction_fire.has_method("apply_impact"):
		return {}
	var res: Dictionary = _destruction_fire.call("apply_impact", world_pos, radius, damage, element, _runtime_node) as Dictionary
	var hit_cnt: int = int(res.get("hit_count", 0))
	if hit_cnt > 0:
		_play_sfx("hit_impact", world_pos)
	var loot: Dictionary = res.get("salvage_loot", {}) as Dictionary
	if not loot.is_empty():
		var parts: PackedStringArray = PackedStringArray()
		for k_raw: Variant in loot.keys():
			var ik: String = str(k_raw)
			var qty: int = int(loot[k_raw])
			if qty > 0:
				_inventory[ik] = int(_inventory.get(ik, 0)) + qty
				parts.append("+%d %s" % [qty, ik])
		_play_sfx("coin_clink", world_pos)
		if hud != null and not parts.is_empty():
			hud.spawn_world_popup(world_pos + Vector3(0.0, 1.2, 0.0), " ".join(parts), Color(1.0, 0.88, 0.36, 1.0), 1.1, player.camera if player != null else null)
		_refresh_hud_panels()
	var shat: Array = res.get("shattered_ids", []) as Array
	if not shat.is_empty() and _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("sample_biome_and_height"):
		var s_info: Dictionary = _terrain_streamer.call("sample_biome_and_height", world_pos) as Dictionary
		if not bool(s_info.get("in_capital_bounds", true)):
			apply_terrain_crater_edit(world_pos, 2.4, -0.35)
	return res


func _submit_canonical_melee_attack(base_dmg: float, did_hit: bool) -> void:
	# Keep Rust skirmish encounter fresh so dummy_raider never depletes and rejects
	if _rust_skirmish_hits >= 4:
		_rust_skirmish_hits = 0
		submit_runtime_command("combat_start", {
			"encounter_id": "enc_skirmish_%d" % _cmd_seq,
			"mode": "turn_based" if (player != null and player.is_turn_based_mode()) else "realtime",
		})
	_rust_skirmish_hits += 1
	submit_runtime_command("combat_attack", {
		"caster_id": "hero",
		"target_id": "dummy_raider",
		"skill_id": "longsword_slash",
		"base_damage": minf(base_dmg, 20.0),
		"element": "physical",
		"hit": did_hit,
	})


func trigger_alternate_action() -> Dictionary:
	if is_instance_valid(_hunt) and _hunt.active():
		return _hunt.action("alternate_press")
	var origin: Vector3 = player.get_muzzle_origin() if player != null else global_position
	var forward: Vector3 = _get_player_forward()
	match _active_hotbar_slot:
		1:
			_play_sfx("guard_clang", origin)
			if player != null:
				player.restore_vitals(4.0, 12.0)
			if hud != null:
				hud.push_log("长剑格挡架势: 恢复少量体力与护盾。", "action")
			submit_runtime_command("combat_action", {"actor": "hero", "action": "guard"})
			return {"ok": true, "action": "guard"}
		2:
			var cur_bucket_l: float = float(_last_rust_mill_state.get("bucket_liters", 0.0))
			var pour_amt: float = cur_bucket_l if cur_bucket_l > 0.01 else 6.0
			var pour_res: Dictionary = mill_pour_trough(pour_amt)
			if bool(pour_res.get("ok", false)):
				var pour_pt: Vector3 = origin + forward * 2.5
				var quenched_b: int = _check_water_on_braziers(pour_pt, 4.0)
				if _destruction_fire != null and is_instance_valid(_destruction_fire) and _destruction_fire.has_method("quench_at"):
					var qres: Dictionary = _destruction_fire.call("quench_at", pour_pt, 4.2, 8.0, "bucket_pour") as Dictionary
					quenched_b += int(qres.get("quenched_count", 0))
				if quenched_b > 0:
					_play_sfx("steam_hiss", pour_pt)
				return {"ok": true, "action": "bucket_pour", "mill_receipt": pour_res}
			return {"ok": false, "action": "bucket_pour", "reason": str(pour_res.get("reason", "pour_rejected"))}
		_:
			return trigger_primary_action()


func _cast_water_spell(origin: Vector3, forward: Vector3, hit_point: Vector3) -> Dictionary:
	if _mana < 12.0:
		_play_sfx("ui_error")
		if hud != null:
			hud.show_toast("魔力不足, 等待恢复...")
		return {"ok": false, "reason": "low_mana"}
	_mana = maxf(0.0, _mana - 12.0)
	_spell_cast_id += 1
	_trigger_spell_flash_fx(origin + forward * 1.4, "water")
	if player != null and player.has_method("trigger_viewmodel_action"):
		player.trigger_viewmodel_action("cast")
	_play_sfx("spell_water", origin)
	if player != null:
		player.start_attack_recovery(0.18)
		player.add_fov_kick(2.4)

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
	if _destruction_fire != null and is_instance_valid(_destruction_fire) and _destruction_fire.has_method("quench_at"):
		var q_res: Dictionary = _destruction_fire.call("quench_at", hit_point, 5.2, 8.0, "water_spell") as Dictionary
		extinguished += int(q_res.get("quenched_count", 0))
	var dest_w: Dictionary = _apply_destruction_impact(hit_point, 3.0, 20.0, "water")
	extinguished += int(dest_w.get("quenched_cells", 0))
	if extinguished > 0:
		_play_sfx("steam_hiss", hit_point)
	var hit_res: Dictionary = _apply_elemental_hit(origin, forward, 20.0, "water")
	if _using_v04_combat_ecology and _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("cast_elemental_staff"):
		_combat_ecology_loop.call("cast_elemental_staff", "water", origin, forward, player)
	submit_runtime_command("cast_spell", {
		"element": "water",
		"node_id": "hearth_brazier_01",
		"container_id": "quench_trough",
		"mana_cost": 4.0,
		"liters": 2.0,
		"extinguished": extinguished,
		"hit": bool(hit_res.get("hit", false)),
	})
	if hud != null:
		hud.push_log("施放 [涌泉水术]: 水压冲击生效%s。" % (" (扑灭明火并升起蒸汽!)" if extinguished > 0 else ""), "action")
	return {"ok": true, "element": "water", "spell_ledger_ok": spell_ok, "extinguished": extinguished}


func _cast_fire_spell(origin: Vector3, forward: Vector3, hit_point: Vector3) -> Dictionary:
	if _mana < 14.0:
		_play_sfx("ui_error")
		if hud != null:
			hud.show_toast("魔力不足, 等待恢复...")
		return {"ok": false, "reason": "low_mana"}
	_mana = maxf(0.0, _mana - 14.0)
	_trigger_spell_flash_fx(origin + forward * 1.4, "fire")
	if player != null and player.has_method("trigger_viewmodel_action"):
		player.trigger_viewmodel_action("cast")
	_play_sfx("spell_fire", origin)
	if player != null:
		player.start_attack_recovery(0.18)
		player.add_fov_kick(3.2)

	if vfx_pool != null and not _is_headless:
		vfx_pool.spawn_routed_effect("flame", hit_point, Vector3.UP, forward * 4.0, 1.4, 75, -1)
		vfx_pool.spawn_routed_effect("sparks", hit_point, Vector3.UP, Vector3.UP * 2.5, 1.1, 60, -1)

	var ignited: int = _check_fire_on_braziers(hit_point, 5.5)
	if _destruction_fire != null and is_instance_valid(_destruction_fire) and _destruction_fire.has_method("ignite_at"):
		var ig_res: Dictionary = _destruction_fire.call("ignite_at", hit_point, 1.35) as Dictionary
		if bool(ig_res.get("ok", false)):
			ignited += 1
	_apply_destruction_impact(hit_point, 2.8, 30.0, "fire")
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("sample_biome_and_height"):
		var s_f: Dictionary = _terrain_streamer.call("sample_biome_and_height", hit_point) as Dictionary
		if not bool(s_f.get("in_capital_bounds", true)):
			apply_terrain_crater_edit(hit_point, 2.5, -0.40)
	var hit_res: Dictionary = _apply_elemental_hit(origin, forward, 30.0, "fire")
	if _using_v04_combat_ecology and _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("cast_elemental_staff"):
		_combat_ecology_loop.call("cast_elemental_staff", "fire", origin, forward, player)
	submit_runtime_command("cast_spell", {
		"element": "fire",
		"node_id": "hearth_brazier_01",
		"container_id": "quench_trough",
		"mana_cost": 4.0,
		"liters": 2.0,
		"ignited": ignited,
		"hit": bool(hit_res.get("hit", false)),
	})
	if hud != null:
		hud.push_log("施放 [烬焰火术]: 高温灼烧%s。" % (" (点燃火盆与3D火势并升起热羽流!)" if ignited > 0 else ""), "action")
	return {"ok": true, "element": "fire", "ignited": ignited}


func _cast_ice_spell(origin: Vector3, forward: Vector3, hit_point: Vector3) -> Dictionary:
	if _mana < 14.0:
		_play_sfx("ui_error")
		if hud != null:
			hud.show_toast("魔力不足, 等待恢复...")
		return {"ok": false, "reason": "low_mana"}
	_mana = maxf(0.0, _mana - 14.0)
	_spell_cast_id += 1
	_trigger_spell_flash_fx(origin + forward * 1.4, "ice")
	_play_sfx("spell_ice", origin)
	if player != null:
		player.start_attack_recovery(0.18)
		player.add_fov_kick(2.8)

	if water_spell != null:
		var caster_state: Dictionary = {"aim_dir": forward, "mana": _mana + 14.0, "cooldown_remaining_s": 0.0, "active_cast_seq": _spell_cast_id}
		water_spell.prepare_spell(caster_state, {"type": "water_store", "store_id": "caster_reservoir"}, "freeze", {"type": "zone", "radius_m": 0.14}, 60.0, _spell_cast_id)

	if vfx_pool != null and not _is_headless:
		vfx_pool.spawn_routed_effect("ice_shards", hit_point, Vector3.UP, forward * 3.5, 1.3, 75, -1)

	var cooled: int = _check_water_on_braziers(hit_point, 5.0)
	if _destruction_fire != null and is_instance_valid(_destruction_fire) and _destruction_fire.has_method("quench_at"):
		var q_ice: Dictionary = _destruction_fire.call("quench_at", hit_point, 4.2, 6.0, "ice_spell") as Dictionary
		cooled += int(q_ice.get("quenched_count", 0))
	_apply_destruction_impact(hit_point, 2.6, 24.0, "ice")
	var hit_res: Dictionary = _apply_elemental_hit(origin, forward, 24.0, "ice")
	if cooled > 0 or bool(hit_res.get("hit", false)):
		_play_sfx("ice_shatter", hit_point)
	submit_runtime_command("cast_spell", {
		"element": "ice",
		"node_id": "hearth_brazier_01",
		"container_id": "quench_trough",
		"mana_cost": 4.0,
		"liters": 2.0,
		"cooled": cooled,
		"hit": bool(hit_res.get("hit", false)),
	})
	if hud != null:
		hud.push_log("施放 [霜晶冰术]: 霜冻相变与减速生效。", "action")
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
			if hud != null:
				hud.spawn_world_popup((b["pos"] as Vector3) + Vector3(0.0, 1.5, 0.0), "VAPORIZE!", Color(0.84, 0.94, 1.0, 1.0), 1.35, player.camera if player != null else null)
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
			if hud != null:
				hud.spawn_world_popup((b["pos"] as Vector3) + Vector3(0.0, 1.5, 0.0), "IGNITED!", Color(1.0, 0.56, 0.18, 1.0), 1.25, player.camera if player != null else null)
			_braziers[i] = b
			count += 1
	return count


func _apply_elemental_hit(origin: Vector3, forward: Vector3, damage: float, element: String) -> Dictionary:
	var cam: Camera3D = player.camera if player != null else null

	# 0. Check Track B7 Deepwell dungeon monsters when currently underground
	if _dungeon_delve != null and is_instance_valid(_dungeon_delve) and _dungeon_delve.has_method("is_in_dungeon") and bool(_dungeon_delve.call("is_in_dungeon")):
		var d_mons: Array = _dungeon_delve.call("get_active_monsters") as Array if _dungeon_delve.has_method("get_active_monsters") else []
		for m_raw: Variant in d_mons:
			if not (m_raw is Dictionary):
				continue
			var m: Dictionary = m_raw as Dictionary
			if not bool(m.get("alive", true)):
				continue
			var mnode: Variant = m.get("node", null)
			if not (mnode is Node3D) or not is_instance_valid(mnode):
				continue
			var mpos: Vector3 = (mnode as Node3D).global_position
			var dv: Vector3 = mpos - origin
			if dv.length() <= 6.5 and (dv.length() < 0.2 or dv.normalized().dot(forward) > 0.25):
				var next_hp_m: float = maxf(0.0, float(m.get("hp", 60.0)) - damage)
				m["hp"] = next_hp_m
				_play_sfx("hit_impact", mpos)
				if player != null:
					player.trigger_impact_hitstop(0.045, 0.20, 3.2, forward)
				if hud != null:
					hud.spawn_world_popup(mpos + Vector3(0.0, 1.4, 0.0), "-%d" % int(round(damage)), _color_for_element(element), 1.15, cam)
				var defeated: bool = false
				if next_hp_m <= 0.0 and _dungeon_delve.has_method("defeat_dungeon_monster"):
					_dungeon_delve.call("defeat_dungeon_monster", str(m.get("id", "")))
					defeated = true
					_inventory["copper"] = int(_inventory.get("copper", 0)) + 25
					_play_sfx("coin_clink", mpos)
					_refresh_hud_panels()
				return {"hit": true, "target_id": str(m.get("id", "")), "damage": damage, "element": element, "defeated": defeated}

	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("apply_player_attack"):
		var res: Variant = _npc_ecology.call("apply_player_attack", origin, forward, damage, element)
		if res is Dictionary:
			var rdict: Dictionary = res as Dictionary
			var did_hit: bool = bool(rdict.get("hit", false)) or int(rdict.get("hit_count", 0)) > 0
			rdict["hit"] = did_hit
			if did_hit:
				_complete_quest("q_wilds_hunt")
				var reactions: Array = rdict.get("reactions", []) as Array
				var has_reaction: bool = not reactions.is_empty()
				_play_sfx("hit_crit" if has_reaction else "hit_impact", origin + forward * 2.5)
				if reactions.has("vaporize_steam") or reactions.has("vaporize"):
					_play_sfx("steam_hiss", origin + forward * 2.5)
				elif reactions.has("shatter") or reactions.has("freeze"):
					_play_sfx("ice_shatter", origin + forward * 2.5)
				if player != null:
					player.trigger_impact_hitstop(0.045, 0.30 if has_reaction else 0.18, 4.8 if has_reaction else 3.2, forward)
				_spawn_combat_hit_popups_from_ecology(rdict, origin + forward * 2.8, cam)
			return rdict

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
	var reaction_banner: String = ""
	if element == "fire" and prev_status == "wet":
		eff_dmg *= 1.4
		combo_note = " [蒸发增伤!]"
		reaction_banner = "VAPORIZE!"
	elif element == "ice" and prev_status == "wet":
		eff_dmg *= 1.35
		combo_note = " [霜冻碎冰!]"
		reaction_banner = "FROZEN!"
	elif element == "physical" and prev_status == "chilled":
		eff_dmg *= 1.40
		combo_note = " [碎冰重击!]"
		reaction_banner = "SHATTER!"
	target["status"] = "wet" if element == "water" else ("burning" if element == "fire" else ("chilled" if element == "ice" else prev_status))

	var tnode: Node3D = target.get("node", null) as Node3D
	var hit_pos: Vector3 = (tnode.global_position + Vector3(0.0, 1.4, 0.0)) if (tnode != null and is_instance_valid(tnode)) else (origin + forward * 2.5)
	if player != null:
		player.trigger_impact_hitstop(0.045, 0.28 if not reaction_banner.is_empty() else 0.18, 4.5 if not reaction_banner.is_empty() else 3.2, forward)
	if hud != null:
		hud.spawn_world_popup(hit_pos, "-%d" % int(round(eff_dmg)), _color_for_element(element), 1.15, cam)
		if not reaction_banner.is_empty():
			hud.spawn_world_popup(hit_pos + Vector3(0.0, 0.45, 0.0), reaction_banner, Color(1.0, 0.86, 0.30, 1.0), 1.45, cam)

	var next_hp: float = maxf(0.0, float(target["hp"]) - eff_dmg)
	if next_hp <= 0.0:
		target["hp"] = float(target["max_hp"])
		_inventory["copper"] = int(_inventory.get("copper", 0)) + 15
		_complete_quest("q_wilds_hunt")
		if hud != null:
			hud.spawn_world_popup(hit_pos + Vector3(0.0, 0.8, 0.0), "+15g", Color(1.0, 0.88, 0.34, 1.0), 1.1, cam)
			hud.push_log("击败 %s%s! 缴获 15 铜币, 目标已在荒野重生。" % [str(target["name"]), combo_note], "action")
	else:
		target["hp"] = next_hp
		if hud != null:
			hud.push_log("命中 %s 造成 %.0f (%s)%s, 剩余 %.0f/%.0f。" % [str(target["name"]), eff_dmg, element, combo_note, next_hp, float(target["max_hp"])], "action")
	_fallback_creatures[best_idx] = target
	return {"hit": true, "target_id": str(target["id"]), "damage": eff_dmg, "element": element, "reaction": reaction_banner}


func _spawn_combat_hit_popups_from_ecology(rdict: Dictionary, default_pos: Vector3, cam: Camera3D) -> void:
	if hud == null:
		return
	var hits: Array = rdict.get("hits", []) as Array
	var creatures: Array = _npc_ecology.call("get_creatures") as Array if (_npc_ecology != null and _npc_ecology.has_method("get_creatures")) else []
	for h_raw: Variant in hits:
		if not (h_raw is Dictionary):
			continue
		var h: Dictionary = h_raw as Dictionary
		var cid: String = str(h.get("creature_id", ""))
		var pop_pos: Vector3 = default_pos
		for c_raw: Variant in creatures:
			if c_raw is Dictionary and str((c_raw as Dictionary).get("id", "")) == cid:
				var cn: Variant = (c_raw as Dictionary).get("node", null)
				if cn is Node3D and is_instance_valid(cn):
					pop_pos = (cn as Node3D).global_position + Vector3(0.0, 1.4, 0.0)
				break
		var dmg: float = float(h.get("damage", 0.0))
		var elem: String = str(h.get("element", "physical"))
		hud.spawn_world_popup(pop_pos, "-%d" % int(round(dmg)), _color_for_element(elem), 1.15, cam)
		var react_banner: String = _reaction_banner_text(str(h.get("reaction", "")))
		if not react_banner.is_empty():
			hud.spawn_world_popup(pop_pos + Vector3(0.0, 0.45, 0.0), react_banner, Color(1.0, 0.88, 0.32, 1.0), 1.45, cam)
		if bool(h.get("defeated", false)):
			hud.spawn_world_popup(pop_pos + Vector3(0.0, 0.85, 0.0), "+25g", Color(1.0, 0.88, 0.34, 1.0), 1.15, cam)


func _reaction_banner_text(raw_reaction: String) -> String:
	match raw_reaction.strip_edges().to_lower():
		"vaporize_steam", "vaporize":
			return "VAPORIZE!"
		"freeze", "frozen":
			return "FROZEN!"
		"shatter":
			return "SHATTER!"
		"thermal_shock":
			return "THERMAL SHOCK!"
		"melt":
			return "MELT!"
		_:
			return ""


func _color_for_element(element: String) -> Color:
	match element.to_lower():
		"fire":
			return Color(1.0, 0.46, 0.20, 1.0)
		"ice":
			return Color(0.58, 0.92, 1.0, 1.0)
		"water":
			return Color(0.32, 0.78, 1.0, 1.0)
		_:
			return Color(1.0, 0.94, 0.74, 1.0)


func _handle_interact_key() -> void:
	if player != null and player.is_in_hit_stop():
		player.buffer_input_action("interact")
		return
	if player != null and is_instance_valid(_hunt) and _hunt.workshop.pickup_near(player.global_position):
		return
	if _using_v04_vessel_helm and _vessel_helm_ctrl != null and is_instance_valid(_vessel_helm_ctrl):
		if (_vessel_helm_ctrl.has_method("is_at_helm") and bool(_vessel_helm_ctrl.call("is_at_helm"))) or (_vessel_helm_ctrl.has_method("can_board") and bool(_vessel_helm_ctrl.call("can_board"))):
			_vessel_helm_ctrl.call("handle_interact", false)
			return
	var handled_ray: bool = false
	if player != null and player.interaction_ray != null:
		handled_ray = player.interaction_ray.try_interact()
	if not handled_ray and _using_v04_combat_ecology and _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("try_interact_e_naming"):
		var name_try: Variant = _combat_ecology_loop.call("try_interact_e_naming", player.global_position if player != null else Vector3.ZERO, _get_player_forward())
		if name_try is Dictionary and bool((name_try as Dictionary).get("ok", false)):
			return
	if not handled_ray and _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("interact_nearest"):
		var res: Variant = _npc_ecology.call("interact_nearest", player.global_position if player != null else Vector3.ZERO, _get_player_forward(), 4.8)
		if res is Dictionary and bool((res as Dictionary).get("ok", false)):
			var rdict: Dictionary = res as Dictionary
			_present_ecology_interaction(rdict)


func _present_ecology_interaction(rdict: Dictionary) -> void:
	var kind: String = str(rdict.get("kind", ""))
	var cam: Camera3D = player.camera if player != null else null
	var p_pos: Vector3 = player.global_position if player != null else Vector3.ZERO

	if kind == "npc":
		var resolved_npc_id: String = str(rdict.get("npc_id", rdict.get("id", "")))
		var enriched: Dictionary = rdict.duplicate(true)
		if _society_director != null and is_instance_valid(_society_director) and _society_director.has_method("open_dialogue"):
			var soc_id: String = str(_society_director.call("resolve_npc_id", resolved_npc_id))
			var soc_dlg: Dictionary = _society_director.call("open_dialogue", soc_id, _build_society_world_ctx()) as Dictionary
			if bool(soc_dlg.get("ok", false)):
				enriched["npc_id"] = str(soc_dlg.get("npc_id", soc_id))
				enriched["name_zh"] = str(soc_dlg.get("name_zh", enriched.get("name_zh", "居民")))
				enriched["role"] = str(soc_dlg.get("role", enriched.get("role", "npc")))
				enriched["dialogue_line"] = str(soc_dlg.get("greeting_zh", enriched.get("dialogue_line", "")))
				enriched["choices"] = soc_dlg.get("choices", [])
				enriched["faction_zh"] = str(soc_dlg.get("faction_zh", ""))
				enriched["faction_tier_zh"] = str(soc_dlg.get("faction_tier_zh", ""))
				enriched["shift_label_zh"] = str(soc_dlg.get("shift_label_zh", ""))
				enriched["featured_rumor"] = soc_dlg.get("featured_rumor", {})
				enriched["society_driven"] = true
		_active_dialogue_npc = enriched
		_play_sfx("ui_click")
		if hud != null:
			hud.open_npc_dialogue(enriched)
			_frame_speaker(resolved_npc_id)
			var line: String = str(enriched.get("dialogue_line", "已完成对话。"))
			hud.push_log(line, "dialogue")
		submit_runtime_command("interact_object", {
			"object_id": "door_millhouse_main",
			"npc_id": str(enriched.get("npc_id", "")),
			"role": str(enriched.get("role", "npc")),
		})
		return

	if kind == "loot":
		var gold_gain: int = int(rdict.get("gold_gain", 15))
		_inventory["copper"] = int(_inventory.get("copper", 0)) + gold_gain
		_play_sfx("coin_clink", p_pos)
		if hud != null:
			hud.spawn_world_popup(p_pos + Vector3(0.0, 1.6, 0.0), "+%dg" % gold_gain, Color(1.0, 0.88, 0.34, 1.0), 1.15, cam)
			hud.show_toast("拾取战利品: +%d 铜币!" % gold_gain, 2.0)
			hud.push_log("拾取 %s 战利品: 获得 %d 铜币。" % [str(rdict.get("name_zh", "猎物")), gold_gain], "action")
		submit_runtime_command("interact_chest", {"object_id": "chest_harbor_supplies"})
		_refresh_hud_panels()
		return

	if hud != null:
		hud.push_log(str(rdict.get("dialogue_line", rdict.get("label", "已完成交互。"))), "dialogue" if rdict.has("dialogue_line") else "action")
	submit_runtime_command("interact_object", {"object_id": "door_millhouse_main"})


func _on_interacted(meta: Dictionary) -> void:
	var iid: String = str(meta.get("interactable_id", ""))
	var kind: String = str(meta.get("interactable_kind", ""))
	var label: String = str(meta.get("interactable_label", kind))
	var wpos: Vector3 = meta.get("world_position", player.global_position if player != null else Vector3.ZERO) as Vector3
	var cam: Camera3D = player.camera if player != null else null

	var portal_action: String = str(meta.get("portal_action", "")).strip_edges()
	if not portal_action.is_empty() or iid == "deepwell_entrance_portal" or iid.ends_with("_return_portal") or iid.ends_with("_next_stairs"):
		if portal_action == "return_to_overworld" or iid.ends_with("_return_portal"):
			exit_deepwell_dungeon()
			return
		var target_fl: int = maxi(1, int(meta.get("target_floor", 1)))
		enter_deepwell_dungeon(target_fl)
		return

	if _dungeon_delve != null and is_instance_valid(_dungeon_delve) and _dungeon_delve.has_method("is_in_dungeon") and bool(_dungeon_delve.call("is_in_dungeon")):
		if kind == "chest" or meta.has("chest_id"):
			var d_cid: String = str(meta.get("chest_id", iid))
			if _dungeon_delve.has_method("open_dungeon_chest"):
				var cres: Dictionary = _dungeon_delve.call("open_dungeon_chest", d_cid, 0) as Dictionary
				_play_sfx("chest_open", wpos)
				if bool(cres.get("ok", false)):
					_inventory["copper"] = int(_inventory.get("copper", 0)) + 35
					_play_sfx("coin_clink", wpos)
					var rname: String = str(cres.get("reward_name_zh", cres.get("reward_id", "深井秘宝")))
					if hud != null:
						hud.spawn_world_popup(wpos + Vector3(0.0, 1.2, 0.0), "+35g | %s" % rname, Color(1.0, 0.88, 0.36, 1.0), 1.2, cam)
						hud.show_toast("开启深井宝箱: 获得 %s 与 +35 铜币!" % rname, 2.4)
				_refresh_hud_panels()
				return

	match kind:
		"vessel_boarding", "vessel_helm":
			if _using_v04_vessel_helm and _vessel_helm_ctrl != null and is_instance_valid(_vessel_helm_ctrl):
				_vessel_helm_ctrl.call("handle_interact", true)
				return
		"sluice_lever", "mechanism":
			set_sluice_open(not _sluice_open)
		"bucket_pickup", "pickup":
			select_hotbar_slot(2)
			trigger_primary_action()
		"door":
			_toggle_interactive_door(iid, meta)
		"chest":
			_open_interactive_chest(iid, label, wpos, meta)
		"forge_anvil", "alchemy_bench", "cooking_hearth", "market_ledger":
			open_world_station(str(meta.get("station_type", kind)))
		"water_trough":
			var auth_bucket_l: float = float(_last_rust_mill_state.get("bucket_liters", 0.0))
			if _active_hotbar_slot == 2 and auth_bucket_l > 0.05:
				trigger_alternate_action()
			else:
				var vol: float = float(_last_rust_mill_state.get("trough_liters", 0.0))
				if hud != null:
					hud.spawn_world_popup(wpos + Vector3(0.0, 1.2, 0.0), "%.1f L" % vol, Color(0.42, 0.84, 1.0, 1.0), 1.0, cam)
					hud.push_log("%s 当前储水 %.1f L (目标 >= 10.0 L，由 Rust 守恒水体账本驱动)。" % [label, vol], "action")
		"quench_trough":
			_inventory["water_vials"] = int(_inventory.get("water_vials", 0)) + 1
			if hud != null:
				hud.spawn_world_popup(wpos + Vector3(0.0, 1.2, 0.0), "+1 Water Vial", Color(0.42, 0.84, 1.0, 1.0), 1.05, cam)
				hud.push_log("从 %s 取回净水瓶 +1 (总计 %d)。" % [label, int(_inventory["water_vials"])], "action")
			submit_runtime_command("bucket_scoop", {
				"from_id": "canal_basin",
				"to_id": "player_bucket",
				"liters": 1.0,
			})
		"shop_counter":
			var sacks: int = int(_inventory.get("flour_sacks", 0))
			if sacks > 0:
				_inventory["flour_sacks"] = sacks - 1
				_inventory["copper"] = int(_inventory.get("copper", 0)) + 25
				if hud != null:
					hud.spawn_world_popup(wpos + Vector3(0.0, 1.3, 0.0), "+25g", Color(1.0, 0.88, 0.34, 1.0), 1.2, cam)
					hud.push_log("在下城掌柜台售出精磨面粉 1 袋, 获得 25 铜币 (余额 %d)。" % int(_inventory["copper"]), "action")
				var rust_item: String = "milled_flour" if _rust_milled_flour_qty > 0 else "wheat_grain"
				if _rust_milled_flour_qty > 0:
					_rust_milled_flour_qty -= 1
				submit_runtime_command("trade_sell", {
					"item_id": rust_item,
					"quantity": 1,
					"unit_price_copper": 25,
				})
			elif hud != null:
				hud.push_log("掌柜台: 水磨坊磨出面粉后可在此高价换取铜币。", "action")
		"workbench":
			open_world_station("alchemy_bench")
		"blacksmith_npc", "quest_giver", "npc", "npc_miller", "npc_harbor", "npc_blacksmith", "npc_warden":
			_open_dialogue_for_npc_meta(iid, kind, label)
			if hud != null and hud.is_npc_dialogue_open():
				_frame_speaker(iid, meta.get("world_position", Vector3.INF))
		"creature":
			if hud != null:
				hud.push_log("侦察目标 %s: 切 [1] 长剑、[3/4] 水火法术或 [5] 精铁矿镐，按中键/R 软锁定。" % label, "action")
		"brazier":
			if hud != null:
				hud.push_log("%s: 用 [3] 涌泉水术可扑灭并激起蒸汽, 用 [4] 烬焰火术可重燃热羽流。" % label, "action")
		"micro_landscape_anchor":
			if _micro_landscape != null and is_instance_valid(_micro_landscape) and _micro_landscape.has_method("interact_anchor"):
				var ml_res: Dictionary = _micro_landscape.call("interact_anchor", str(meta.get("diorama_id", "")), str(meta.get("anchor_id", ""))) as Dictionary
				if bool(ml_res.get("ok", false)) and hud != null:
					hud.show_toast("微景观奇观交互完成: %s" % label, 2.0)
					hud.push_log("微景观奇观: %s 状态更新为 %s。" % [label, str(ml_res.get("state", "active"))], "action")
		_:
			if hud != null:
				hud.push_log("已交互: " + label, "action")
	_refresh_hud_panels()


func _toggle_interactive_door(door_id: String, meta: Dictionary) -> void:
	var rec: Dictionary = _interactive_doors.get(door_id, {}) as Dictionary
	var next_open: bool = not bool(rec.get("open", false))
	if not rec.is_empty():
		rec["open"] = next_open
		rec["target_angle_rad"] = deg_to_rad(92.0) if next_open else 0.0
		var pnode: Variant = rec.get("pivot", null)
		if pnode is Node3D and is_instance_valid(pnode):
			(pnode as Node3D).set_meta("is_open", next_open)
		_interactive_doors[door_id] = rec
	elif meta.get("node", null) is Node3D and is_instance_valid(meta["node"]):
		var dnode: Node3D = meta["node"] as Node3D
		next_open = not bool(dnode.get_meta("is_open", false))
		dnode.set_meta("is_open", next_open)
		dnode.rotate_y(deg_to_rad(85.0) if next_open else deg_to_rad(-85.0))

	submit_runtime_command("interact_door", {
		"object_id": "door_millhouse_main",
		"open": next_open,
	})
	var label: String = str(meta.get("interactable_label", "木门"))
	var door_wpos: Vector3 = meta.get("world_position", player.global_position if player != null else Vector3.ZERO) as Vector3
	_play_sfx("door_open", door_wpos)
	if hud != null:
		hud.show_toast("%s 已%s" % [label, "推开" if next_open else "合上"], 1.5)
		hud.spawn_world_popup(door_wpos + Vector3(0.0, 1.8, 0.0), "OPEN" if next_open else "CLOSED", Color(0.98, 0.88, 0.56, 1.0), 1.0, player.camera if player != null else null)


func _open_interactive_chest(chest_id: String, label: String, wpos: Vector3, meta: Dictionary) -> void:
	var crec: Dictionary = _interactive_chests.get(chest_id, {
		"id": chest_id,
		"label": label,
		"node": meta.get("node", null),
		"opened": false,
		"open_progress": 0.0,
	}) as Dictionary
	var already_open: bool = bool(crec.get("opened", false))
	crec["opened"] = true
	_interactive_chests[chest_id] = crec

	submit_runtime_command("interact_chest", {"object_id": "chest_harbor_supplies"})
	var cam: Camera3D = player.camera if player != null else null
	_play_sfx("chest_open", wpos)

	if not already_open:
		_inventory["copper"] = int(_inventory.get("copper", 0)) + 25
		_inventory["ember_shards"] = int(_inventory.get("ember_shards", 0)) + 1
		_play_sfx("coin_clink", wpos)
		if hud != null:
			hud.spawn_world_popup(wpos + Vector3(0.0, 1.1, 0.0), "+25g  +1 Ember Shard", Color(1.0, 0.88, 0.36, 1.0), 1.2, cam)
			hud.show_toast("开启 %s: 获得 +25 铜币与余烬结晶 x1!" % label, 2.2)
			hud.push_log("已开启 %s, 缴获铜币 +25 与余烬结晶 x1。" % label, "action")
	elif hud != null:
		hud.show_toast("%s 已被搜寻一空" % label, 1.4)


func _frame_speaker(npc_id: String, position_hint: Vector3 = Vector3.INF) -> void:
	if not is_instance_valid(player):
		return
	var actor: Node3D
	if is_instance_valid(_npc_ecology) and _npc_ecology.has_method("get_npc_by_id"):
		var npc: Dictionary = _npc_ecology.call("get_npc_by_id", npc_id)
		actor = npc.get("node") as Node3D
	if not is_instance_valid(actor) and not position_hint.is_finite():
		return
	if not is_instance_valid(_conversation_camera):
		_conversation_camera = ConversationCamera.new()
		_conversation_camera.name = "SpeakerView"
		add_child(_conversation_camera)
	_conversation_camera.begin(player, actor, position_hint)


func _open_dialogue_for_npc_meta(npc_id: String, kind: String, label: String) -> void:
	# 1. Prefer Track B9 SeedSocietyDialogueDirector for all 7 capital NPCs (aliases supported)
	if _society_director != null and is_instance_valid(_society_director) and _society_director.has_method("open_dialogue"):
		var lookup_id: String = npc_id
		if lookup_id == "npc_miller_gareth":
			lookup_id = "npc_mill_overseer_tomas"
		elif lookup_id == "npc_harbor_vance":
			lookup_id = "npc_harbor_merchant_selene"
		elif lookup_id == "npc_citadel_warden":
			lookup_id = "npc_guard_citadel_03"
		var soc_id: String = str(_society_director.call("resolve_npc_id", lookup_id))
		var soc_dlg: Dictionary = _society_director.call("open_dialogue", soc_id, _build_society_world_ctx()) as Dictionary
		if bool(soc_dlg.get("ok", false)):
			var raw_choices: Array = (soc_dlg.get("choices", []) as Array).duplicate(true)
			var greeting_txt: String = str(soc_dlg.get("greeting_zh", ""))
			if str(soc_dlg.get("npc_id", soc_id)) == "npc_mill_overseer_tomas":
				var ms: Dictionary = _sync_mill_state_from_rust()
				var m_stage: int = int(ms.get("quest_stage", 0))
				var m_sacks: int = int(ms.get("flour_sacks", 0))
				var m_trough: float = float(ms.get("trough_liters", 0.0))
				if m_stage == 0:
					greeting_txt = "磨坊总监托马斯: 渠道主闸正关着，水轮已停转。你若愿接下磨坊工单，开启水闸磨出 2 袋精磨面粉，再用橡木水桶往蓝石石槽注入 10 升清水，我按工会行规付你 120 铜币。"
					raw_choices.push_front({"id": "mill_accept", "label": "承接水磨坊工单 (磨粉 2 袋 + 注槽 10 L)"})
				elif m_stage == 1:
					greeting_txt = "磨坊总监托马斯: 工单正在进行中——当前精磨面粉 %d / 2 袋，蓝石石槽 %.1f / 10.0 升。需双项达标后方能签发结算凭据。" % [m_sacks, m_trough]
					raw_choices.push_front({"id": "mill_settle", "label": "核验交付进度 (面粉 %d/2 | 石槽 %.1f/10.0 L)" % [m_sacks, m_trough]})
				elif m_stage == 2:
					greeting_txt = "磨坊总监托马斯: 干得漂亮！主水轮做功充足，精磨面粉 %d 袋与蓝石石槽 %.1f 升清水皆已验讫，现在即可核销工单领取赏金。" % [m_sacks, m_trough]
					raw_choices.push_front({"id": "mill_settle", "label": "交付 2 袋精磨面粉并结算 (+120 铜币 / +150 XP)"})
				else:
					greeting_txt = "磨坊总监托马斯: 本批水磨坊工单已由工会账本核销入册，主水轮运转平稳。欢迎随时在工坊烘烤热麦饼或巡游港湾。"
			var soc_payload: Dictionary = {
				"ok": true,
				"kind": "npc",
				"npc_id": str(soc_dlg.get("npc_id", soc_id)),
				"name_zh": str(soc_dlg.get("name_zh", label)),
				"role": str(soc_dlg.get("role", kind.replace("npc_", ""))),
				"dialogue_line": greeting_txt,
				"choices": raw_choices,
				"faction_zh": str(soc_dlg.get("faction_zh", "")),
				"faction_tier_zh": str(soc_dlg.get("faction_tier_zh", "")),
				"shift_label_zh": str(soc_dlg.get("shift_label_zh", "")),
				"featured_rumor": soc_dlg.get("featured_rumor", {}),
				"society_driven": true,
			}
			_active_dialogue_npc = soc_payload.duplicate(true)
			_play_sfx("ui_click")
			if hud != null:
				hud.open_npc_dialogue(soc_payload)
				hud.push_log(str(soc_payload["dialogue_line"]), "dialogue")
			submit_runtime_command("interact_object", {
				"object_id": "door_millhouse_main",
				"npc_id": str(soc_payload["npc_id"]),
				"role": str(soc_payload["role"]),
			})
			return

	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("interact_nearest"):
		var res: Variant = _npc_ecology.call("interact_nearest", player.global_position if player != null else Vector3.ZERO, _get_player_forward(), 5.5)
		if res is Dictionary and bool((res as Dictionary).get("ok", false)) and str((res as Dictionary).get("kind", "")) == "npc":
			_present_ecology_interaction(res as Dictionary)
			return

	var role: String = kind.replace("npc_", "")
	var fallback_line: String = "%s: 欢迎来到烬冠王城, 按 1/2/3 可直接交流、接取委托或交易补给。" % label
	match kind:
		"npc_miller":
			fallback_line = "水磨坊主加雷斯: 保持水闸开启让水车做功研磨面粉, 切 [2] 橡木水桶可接瀑布水倒入石槽!"
		"npc_harbor":
			fallback_line = "港务官万斯: 顺着主阶梯一路向上就是下城集市、公会台地与烬冠王城穹顶。"
		"npc_blacksmith", "blacksmith_npc":
			fallback_line = "铜砧铁匠布伦: 按 4 或 I 可在铁砧用铁锭与水样给晨曦长剑淬火增伤!"
		"npc_warden":
			fallback_line = "王城守望官: 此处俯瞰整座港湾水力城邦, 按 F2 可实时切换画质档位对比远景。"

	var payload: Dictionary = {
		"ok": true,
		"kind": "npc",
		"npc_id": npc_id,
		"name_zh": label,
		"role": role,
		"dialogue_line": fallback_line,
		"quest": {"id": "q_hydro_mill", "title": "重启水磨坊水轮", "reward_gold": 40},
		"trade_offers": [{"item_id": "hearth_bread", "name_zh": "热麦饼", "price_gold": 10}],
		"craft_recipes": [{"recipe_id": "quenched_blade", "name_zh": "水淬长剑开刃", "cost_gold": 0}] if kind.contains("blacksmith") else [],
	}
	_present_ecology_interaction(payload)


func choose_society_dialogue_option(npc_id: String, option_id: String, extra_ctx: Dictionary = {}) -> Dictionary:
	if _society_director == null or not is_instance_valid(_society_director) or not _society_director.has_method("choose_option"):
		return {"ok": false, "reason": "society_director_unavailable"}
	var res: Dictionary = _society_director.call("choose_option", npc_id, option_id, _build_society_world_ctx(extra_ctx), _runtime_node) as Dictionary
	if bool(res.get("ok", false)):
		_handle_society_dialogue_result(res)
	return res


func _handle_society_dialogue_result(res: Dictionary) -> void:
	var trigger: String = str(res.get("trigger", "none"))
	var resp_zh: String = str(res.get("response_zh", ""))
	var rewards: Dictionary = res.get("rewards", {}) as Dictionary
	var cam: Camera3D = player.camera if player != null else null
	var p_pos: Vector3 = player.global_position if player != null else Vector3.ZERO

	var gold_delta: int = int(rewards.get("gold", 0))
	if gold_delta > 0:
		_inventory["copper"] = int(_inventory.get("copper", 0)) + gold_delta
		_play_sfx("coin_clink", p_pos)
		if hud != null:
			hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "+%dg" % gold_delta, Color(1.0, 0.88, 0.34, 1.0), 1.25, cam)

	if hud != null and not resp_zh.is_empty():
		hud.push_log(resp_zh, "dialogue")

	match trigger:
		"open_station":
			var st_info: Dictionary = rewards.get("station", {}) as Dictionary
			var st_kind: String = str(st_info.get("station_kind", "market_ledger"))
			if hud != null:
				hud.close_npc_dialogue()
			open_world_station(st_kind)
		"accept_quest":
			_play_sfx("quest_chime")
			var qrec: Dictionary = rewards.get("quest", {}) as Dictionary
			var qid: String = str(qrec.get("quest_id", ""))
			if not qid.is_empty():
				var exists: bool = false
				for q: Dictionary in _quests:
					if str(q.get("id", "")) == qid:
						exists = true
						break
				if not exists:
					_quests.append({
						"id": qid,
						"title": str(qrec.get("title_zh", qid)),
						"detail": str(qrec.get("objective_zh", "")),
						"completed": false,
					})
			if hud != null:
				hud.show_toast("承接委托: %s" % str(qrec.get("title_zh", qid)), 2.2)
				hud.update_npc_dialogue_response(resp_zh, res.get("next_choices", []) as Array)
		"complete_quest":
			var qrec_c: Dictionary = rewards.get("quest", {}) as Dictionary
			var qid_c: String = str(qrec_c.get("quest_id", ""))
			if qid_c == "q_hydro_mill" or qid_c == "quest_sluice_waterwheel_test":
				# Authoritative Rust gate: NEVER complete hydro-mill contract via dialogue shortcut!
				var settle_try: Dictionary = mill_settle_contract()
				if bool(settle_try.get("ok", false)) and hud != null:
					hud.close_npc_dialogue()
			else:
				_play_sfx("quest_chime")
				if not qid_c.is_empty():
					_complete_quest(qid_c)
				if hud != null:
					hud.show_toast("委托完成: %s" % str(qrec_c.get("title_zh", "")), 2.4)
					hud.close_npc_dialogue()
		"grant_evolution_name":
			_play_sfx("evolution_fanfare")
			var evo: Dictionary = rewards.get("evolution_receipt", {}) as Dictionary
			var aname: String = str(evo.get("assigned_name", "真名演化"))
			if hud != null:
				hud.spawn_world_popup(p_pos + Vector3(0.0, 2.0, 0.0), "TRUE NAME: %s!" % aname, Color(1.0, 0.86, 0.28, 1.0), 1.45, cam)
				hud.show_toast("真名授名仪式完成: 赐名「%s」!" % aname, 2.8)
				hud.update_npc_dialogue_response(resp_zh, res.get("next_choices", []) as Array)
		"close":
			_play_sfx("ui_click")
			if hud != null:
				hud.close_npc_dialogue()
		_:
			_play_sfx("ui_click")
			if hud != null:
				hud.update_npc_dialogue_response(resp_zh, res.get("next_choices", []) as Array)
	_refresh_hud_panels()


func _on_hud_dialogue_choice(choice_id: String, npc_ctx: Dictionary) -> void:
	var speaker: String = str(npc_ctx.get("name_zh", "居民"))
	var cam: Camera3D = player.camera if player != null else null
	var p_pos: Vector3 = player.global_position if player != null else Vector3.ZERO

	if choice_id == "mill_accept":
		var ares: Dictionary = mill_accept_contract()
		if hud != null:
			if bool(ares.get("ok", false)):
				hud.close_npc_dialogue()
			else:
				hud.show_toast("无法重复承接工单 (%s)" % str(ares.get("reason", "rejected")), 1.8)
		return
	if choice_id == "mill_settle":
		var sres_mill: Dictionary = mill_settle_contract()
		if hud != null:
			if bool(sres_mill.get("ok", false)):
				hud.close_npc_dialogue()
			else:
				var ms_err: Dictionary = _sync_mill_state_from_rust()
				hud.update_npc_dialogue_response(
					"磨坊总监托马斯: 尚未满足结算条件 (%s)——当前面粉 %d/2 袋，蓝石石槽 %.1f/10.0 L。" % [
						str(sres_mill.get("reason", "not_ready")),
						int(ms_err.get("flour_sacks", 0)),
						float(ms_err.get("trough_liters", 0.0)),
					],
					[{"id": "close", "label": "继续前往水磨坊作业"}]
				)
		return

	if bool(npc_ctx.get("society_driven", false)) and _society_director != null and is_instance_valid(_society_director):
		var nid: String = str(npc_ctx.get("npc_id", ""))
		var sres: Dictionary = choose_society_dialogue_option(nid, choice_id)
		if bool(sres.get("ok", false)):
			return

	match choice_id:
		"talk":
			if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("interact_nearest"):
				var next_res: Variant = _npc_ecology.call("interact_nearest", p_pos, _get_player_forward(), 5.5)
				if next_res is Dictionary and bool((next_res as Dictionary).get("ok", false)) and str((next_res as Dictionary).get("kind", "")) == "npc":
					hud.open_npc_dialogue(next_res as Dictionary)
					hud.push_log(str((next_res as Dictionary).get("dialogue_line", "")), "dialogue")
					return
			if hud != null:
				hud.show_toast("%s 点头致意, 继续忙碌手中的活计。" % speaker, 1.8)
				hud.close_npc_dialogue()
		"quest":
			# Authoritative Rust contract routing (zero free gold / zero direct-reward bypass!)
			var ms_q: Dictionary = _sync_mill_state_from_rust()
			var stage_q: int = int(ms_q.get("quest_stage", 0))
			if stage_q == 0:
				mill_accept_contract()
				if hud != null:
					hud.close_npc_dialogue()
			else:
				var try_settle: Dictionary = mill_settle_contract()
				if bool(try_settle.get("ok", false)) and hud != null:
					hud.close_npc_dialogue()
			_refresh_hud_panels()
		"trade":
			var sacks: int = int(_inventory.get("flour_sacks", 0))
			if sacks > 0:
				_inventory["flour_sacks"] = sacks - 1
				_inventory["copper"] = int(_inventory.get("copper", 0)) + 25
				var rust_item: String = "milled_flour" if _rust_milled_flour_qty > 0 else "wheat_grain"
				if _rust_milled_flour_qty > 0:
					_rust_milled_flour_qty -= 1
				submit_runtime_command("trade_sell", {
					"item_id": rust_item,
					"quantity": 1,
					"unit_price_copper": 25,
				})
				if hud != null:
					hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "+25g", Color(1.0, 0.88, 0.34, 1.0), 1.2, cam)
					hud.show_toast("与 %s 交易完成: 售出精磨面粉 +25 铜币!" % speaker, 2.0)
			else:
				_inventory["water_vials"] = int(_inventory.get("water_vials", 0)) + 1
				if hud != null:
					hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "+1 Water Vial", Color(0.40, 0.84, 1.0, 1.0), 1.1, cam)
					hud.show_toast("从 %s 获赠补给: 净水瓶 +1!" % speaker, 1.8)
			if hud != null:
				hud.close_npc_dialogue()
			_refresh_hud_panels()
		"craft":
			if hud != null:
				hud.close_npc_dialogue()
				_refresh_hud_panels()
				hud.open_panel("inventory")


func set_sluice_open(is_open: bool) -> Dictionary:
	var target_ap: float = 1.0 if is_open else 0.0
	var cmd_res: Dictionary = submit_runtime_command("mill_set_sluice", {
		"gate_id": "sluice_mill_main",
		"aperture": target_ap,
	})
	if not bool(cmd_res.get("ok", false)):
		return cmd_res
	_sluice_open = is_open
	if hydro_anchor != null:
		_play_sfx("sluice_gate", hydro_anchor.global_position + Vector3(-1.33, 6.8, 0.0))
	if mpm_controller != null:
		mpm_controller.set_sluice_open(_sluice_open)
	if waterwheel_rig != null:
		waterwheel_rig.set_stream_connected(_sluice_open)
	if _waterfall_volume_mesh != null and is_instance_valid(_waterfall_volume_mesh):
		_waterfall_volume_mesh.visible = _sluice_open
	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		_city_composition_runtime.update_sluice_state(_sluice_open, 1.0 if _sluice_open else 0.0, -1.0)
	if vfx_pool != null and not _is_headless and hydro_anchor != null:
		vfx_pool.spawn_routed_effect("splash", hydro_anchor.global_position + Vector3(-1.0, 3.0, 0.0), Vector3.UP, Vector3(1.5, -2.5, 0.0), 1.4, 80, -1)
	_sync_mill_state_from_rust()
	if hud != null:
		var pop_pos: Vector3 = (hydro_anchor.global_position + Vector3(-1.0, 4.2, 0.0)) if hydro_anchor != null else Vector3.ZERO
		hud.spawn_world_popup(pop_pos, "水闸开启" if _sluice_open else "水闸关闭", Color(0.44, 0.88, 1.0, 1.0), 1.2, player.camera if player != null else null)
		hud.show_toast("水磨坊水闸已%s" % ("开启 (水流驱动水车做功)" if _sluice_open else "关闭 (水车阻尼停转)"))
	return cmd_res


func fast_travel_to(district_id: String) -> Dictionary:
	for d: Dictionary in _districts:
		if str(d["id"]) == district_id:
			_place_player_at_district(district_id, true)
			submit_runtime_command("world_patch", {
				"action": "fast_travel",
				"district": district_id,
			})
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

	release_combat_lock()
	if player != null:
		player.velocity = Vector3.ZERO
		player.global_position = target["pos"] as Vector3
		var arm_len: float = player.spring_arm.spring_length if player.spring_arm != null else 0.0
		player.set_camera_orbit(float(target.get("yaw", 0.0)), float(target.get("pitch", -14.0)), arm_len)

	if atmo_ctrl != null:
		atmo_ctrl.notify_teleport(target["pos"] as Vector3)

	if _world_stream != null and is_instance_valid(_world_stream):
		if _world_stream.has_method("update_around"):
			_world_stream.call("update_around", target["pos"] as Vector3, _quality_tier, 0.0)
		elif _world_stream.has_method("update_streaming"):
			_world_stream.call("update_streaming", target["pos"] as Vector3, _quality_tier, 0.0)

	if _terrain_streamer != null and is_instance_valid(_terrain_streamer):
		var in_d: bool = (_dungeon_delve != null and is_instance_valid(_dungeon_delve) and _dungeon_delve.has_method("is_in_dungeon") and bool(_dungeon_delve.call("is_in_dungeon")))
		if not in_d:
			if _v5_relief_active and _terrain_streamer.has_method("pump_visual_work"):
				# A third-person camera may straddle a different chunk from the actor.
				var arrival: Vector3 = target["pos"]
				if not _terrain_streamer.call("is_terrain_collision_ready", arrival):
					_terrain_streamer.call("stream_relief_around", arrival, 0, 2.0)
				_sync_live_visual_focus_from_player(true)
				pump_visual_work(4.0)
				_last_terrain_stream_pos = target["pos"] as Vector3
				_last_terrain_tier = _quality_tier
			elif _v5_relief_active and _terrain_streamer.has_method("stream_relief_around"):
				if _v6_refined_streaming_active and _terrain_streamer.has_method("stream_relief_v6_around"):
					_terrain_streamer.call("stream_relief_v6_around", target["pos"] as Vector3, 1, 2.0)
				else:
					_terrain_streamer.call("stream_relief_around", target["pos"] as Vector3, 1, 2.0)
				_last_terrain_stream_pos = target["pos"] as Vector3
				_last_terrain_tier = _quality_tier
			elif _terrain_streamer.has_method("update_around"):
				_terrain_streamer.call("update_around", target["pos"] as Vector3, _quality_tier)
				_last_terrain_stream_pos = target["pos"] as Vector3
				_last_terrain_tier = _quality_tier

	if show_feedback and hud != null:
		var msg: String = "已快速传送至 %s (%s)" % [str(target["name"]), str(target["subtitle"])]
		hud.show_toast(msg, 2.2)
		hud.push_log(msg, "action")


func _get_district_label(district_id: String) -> String:
	for d: Dictionary in _districts:
		if str(d["id"]) == district_id:
			return "%s (%s)" % [str(d["name"]), str(d["subtitle"])]
	return district_id


func set_quality_tier(tier: String) -> String:
	var norm: String = _normalize_tier(tier)
	_quality_tier = norm
	# Single authoritative source of truth for camera.far, shadow cascades, and visual budgets (WP-050-S / WP-060-D / WP-060-T).
	# Strictly routes ALL SunLight & WorldEnvironment writes through SeedLightingFrame (0 multi-writer conflicts).
	# Strictly NEVER mutates _generator_version, terrain revision, hydro-mill state, or Rust physics!
	var profile: Dictionary = SeedPerfTelemetryV2.get_tier_profile(norm)

	if player != null and player.camera != null:
		player.camera.far = float(profile["camera_far_m"])

	if _hydrator != null and _hydrator.has_method("set_quality_tier"):
		_hydrator.call("set_quality_tier", norm)
	if _catalog_spawner_registry != null and _catalog_spawner_registry.has_method("set_quality_tier"):
		_catalog_spawner_registry.call("set_quality_tier", norm)
	if _prop_dresser != null and is_instance_valid(_prop_dresser):
		_prop_dresser.set_quality_tier(norm)
	var cur_p_vis: Vector3 = player.global_position if player != null else _get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0))
	_apply_micro_landscape_shadow_and_vis_budget(cur_p_vis)
	_apply_wilderness_extras_quality_tier(norm, cur_p_vis)

	if waterfall_fog != null:
		waterfall_fog.visible = (norm != "Low") and _sluice_open
	if vfx_pool != null:
		vfx_pool.set_quality_tier(norm.to_lower())
	if mpm_controller != null:
		mpm_controller.set_quality_tier(norm.to_lower())
	if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2):
		_atmosphere_v2.set("quality_tier", norm.to_lower())
	if _using_v04_perf_telemetry and _perf_telemetry_v2 != null and is_instance_valid(_perf_telemetry_v2) and _perf_telemetry_v2.has_method("apply_quality_tier"):
		_perf_telemetry_v2.call("apply_quality_tier", norm, false)
	else:
		SeedLightingFrame.set_authoritative_quality_tier(norm, sun_light, world_env, null, true)
		if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("update_around"):
			var cam_p_q: Vector3 = player.global_position if player != null else Vector3(-324.0, 34.0, -468.0)
			_world_stream.call("update_around", cam_p_q, norm, 0.0)
		if _v5_relief_active and _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("set_relief_quality_tier"):
			_terrain_streamer.call("set_relief_quality_tier", norm)
	if atmo_ctrl != null:
		atmo_ctrl.set_quality_tier(norm.to_lower())

	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		_city_composition_runtime.set_quality_tier(
			norm,
			self,
			sun_light,
			world_env,
			fposmod(_world_minutes / 60.0, 24.0),
			_build_current_weather_state()
		)
		_v5_water_last_synced_tier = _quality_tier
	if _v5_relief_active:
		_sync_v5_aerial_atmosphere()
	_record_atmo_quantized_state(_world_minutes / (24.0 * 60.0))

	if is_instance_valid(_native_visibility):
		_native_visibility.refresh_ranges()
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


func get_world_seed() -> int:
	return _world_seed


func is_terrain_streamer_active() -> bool:
	return _using_track_b4_terrain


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

	var terrain_edits_json: String = ""
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("serialize_edits_json"):
		terrain_edits_json = str(_terrain_streamer.call("serialize_edits_json"))
	var dungeon_director_json: String = ""
	var saved_in_dungeon: bool = false
	var saved_dungeon_floor: int = 0
	if _dungeon_delve != null and is_instance_valid(_dungeon_delve):
		if _dungeon_delve.has_method("snapshot_director_json"):
			dungeon_director_json = str(_dungeon_delve.call("snapshot_director_json"))
		if _dungeon_delve.has_method("is_in_dungeon"):
			saved_in_dungeon = bool(_dungeon_delve.call("is_in_dungeon"))
		if _dungeon_delve.has_method("get_current_floor"):
			saved_dungeon_floor = int(_dungeon_delve.call("get_current_floor"))
	var destruction_fire_json: String = ""
	if _destruction_fire != null and is_instance_valid(_destruction_fire) and _destruction_fire.has_method("serialize_state_json"):
		destruction_fire_json = str(_destruction_fire.call("serialize_state_json"))
	var station_economy_json: String = ""
	if _station_economy != null and is_instance_valid(_station_economy) and _station_economy.has_method("serialize_state_json"):
		station_economy_json = str(_station_economy.call("serialize_state_json"))
	var society_director_json: String = ""
	if _society_director != null and is_instance_valid(_society_director) and _society_director.has_method("serialize_society_json"):
		society_director_json = str(_society_director.call("serialize_society_json"))
	var micro_landscape_json: String = ""
	if _micro_landscape != null and is_instance_valid(_micro_landscape) and _micro_landscape.has_method("serialize_state_json"):
		micro_landscape_json = str(_micro_landscape.call("serialize_state_json"))
	var subsystem_hub_state: Dictionary = {}
	if _subsystem_hub != null and is_instance_valid(_subsystem_hub) and _subsystem_hub.has_method("save_full_hub_state"):
		var sh_v: Variant = _subsystem_hub.call("save_full_hub_state")
		if sh_v is Dictionary:
			subsystem_hub_state = (sh_v as Dictionary).duplicate(true)
	var vessel_helm_state: Dictionary = {}
	if _using_v04_vessel_helm and _vessel_helm_ctrl != null and is_instance_valid(_vessel_helm_ctrl) and _vessel_helm_ctrl.has_method("export_state"):
		var vh_s: Variant = _vessel_helm_ctrl.call("export_state")
		if vh_s is Dictionary:
			vessel_helm_state = (vh_s as Dictionary).duplicate(true)
	var wardrobe_sync_state: Dictionary = {}
	if _using_v04_wardrobe_sync and _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync) and _wardrobe_1p_sync.has_method("export_state"):
		var ws_s: Variant = _wardrobe_1p_sync.call("export_state")
		if ws_s is Dictionary:
			wardrobe_sync_state = (ws_s as Dictionary).duplicate(true)
	var combat_ecology_snapshot: Dictionary = {}
	if _using_v04_combat_ecology and _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("export_snapshot"):
		var ce_s: Variant = _combat_ecology_loop.call("export_snapshot")
		if ce_s is Dictionary:
			combat_ecology_snapshot = (ce_s as Dictionary).duplicate(true)
	var character_v2_state: Dictionary = _export_character_v2_save_state()
	if character_v2_state.get("character_snapshot", {}).is_empty():
		return {"ok": false, "reason": "character_snapshot_export_failed", "path": target_path}
	var prop_dresser_v7_snapshot: Dictionary = {}
	if _room_stream != null and is_instance_valid(_room_stream) and _room_stream.has_method("export_prop_snapshot"):
		prop_dresser_v7_snapshot = _room_stream.export_prop_snapshot()
	elif _prop_dresser != null and is_instance_valid(_prop_dresser):
		prop_dresser_v7_snapshot = {"prop_dresser_snapshot": _prop_dresser.export_state_snapshot()}

	var save_gen_ver: int = _generator_version
	var save_site_ver: int = RELIEF_V5_SITE_PLAN_VERSION if save_gen_ver == DEFAULT_GENERATOR_VERSION else LEGACY_SITE_PLAN_VERSION
	var save_plan_digest: String = get_terrain_plan_digest()
	var save_edit_rev: int = get_terrain_edit_revision()
	var save_city_rev: int = _city_layout_revision

	var state_body: Dictionary = {
		"schema_version": 2 if save_gen_ver == DEFAULT_GENERATOR_VERSION else 1,
		"regional_surface_revision": 2,
		"landforms_r6": _landforms_r6,
		"studio_embark": _studio_embarked,
		"digest_version": V5_SAVE_DIGEST_VERSION,
		"generatorVersion": save_gen_ver,
		"sitePlanVersion": save_site_ver,
		"terrainPlanDigest": save_plan_digest,
		"terrainEditRevision": save_edit_rev,
		"cityLayoutRevision": save_city_rev,
		"relief_edits_v5": _v5_relief_edits.duplicate(true) if save_gen_ver == DEFAULT_GENERATOR_VERSION else [],
		"world_seed": _world_seed,
		"world_seed_id": _world_seed_id,
		"selected_character_id": _selected_character_id,
		"sim_tick": sim_tick,
		"cmd_seq": _cmd_seq,
		"world_day": _world_day,
		"world_minutes": _world_minutes,
		"weather_index": _weather_index,
		"runtime_snapshot_json": rt_snap,
		"runtime_snapshot_sha256": rt_sha,
		"terrain_edits_json": terrain_edits_json,
		"dungeon_director_json": dungeon_director_json,
		"in_dungeon": saved_in_dungeon,
		"dungeon_floor": saved_dungeon_floor,
		"destruction_fire_json": destruction_fire_json,
		"station_economy_json": station_economy_json,
		"society_director_json": society_director_json,
		"micro_landscape_json": micro_landscape_json,
		"subsystem_hub_state": subsystem_hub_state,
		"vessel_helm_state": vessel_helm_state,
		"wardrobe_sync_state": wardrobe_sync_state,
		"combat_ecology_snapshot": combat_ecology_snapshot,
		"character_v2_state": character_v2_state,
		"prop_dresser_v7_snapshot": prop_dresser_v7_snapshot,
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
			"mill_state_json": str(_runtime_node.call("mill_get_state_json")) if (_runtime_node != null and is_instance_valid(_runtime_node) and _runtime_node.has_method("mill_get_state_json")) else "",
			"mill_state_digest": str(_runtime_node.call("mill_get_digest")) if (_runtime_node != null and is_instance_valid(_runtime_node) and _runtime_node.has_method("mill_get_digest")) else "",
		},
		"inventory": _inventory.duplicate(true),
		"trophies": _hunt.workshop.save_state(),
		"hunt_contract": _hunt.contracts.save_state(),
		"weapon_bonus_pct": _weapon_bonus_pct,
		"quests": _quests.duplicate(true),
		"brazier_states": brazier_states,
		"creature_states": creature_states,
		"quality_tier": _quality_tier,
	}

	# Round-trip state_body through JSON and canonicalize before hashing & writing so:
	# 1. IEEE-754 half-microunit midpoint floats match the exact decimal written to disk (fe0b5d80), AND
	# 2. Safe 53-bit integer fields (e.g. Character v2 `culturalWardrobeSeed` from `_hash_u53`) stay exact
	#    `TYPE_INT` instead of being truncated to 14 digits by a second `JSON.stringify` of `TYPE_FLOAT`!
	var serialized_body: String = JSON.stringify(state_body)
	var parsed_body: Variant = JSON.parse_string(serialized_body)
	var raw_digest_source: Dictionary = parsed_body as Dictionary if (parsed_body is Dictionary) else state_body
	var digest_source: Dictionary = _canonicalize_for_digest(raw_digest_source) as Dictionary
	var payload_sha: String = _compute_canonical_save_digest(digest_source)
	var envelope: Dictionary = digest_source.duplicate(true)
	envelope["payload_sha256"] = payload_sha
	envelope["saved_at_unix"] = int(Time.get_unix_time_from_system())

	var written := CharacterSaveAdapter.write_quicksave_json(_save_node, target_path, JSON.stringify(envelope))
	if not written.get("ok", false):
		return written

	if hud != null:
		hud.show_toast("F5 快速保存成功 (Tick %d | 校验 %s)" % [sim_tick, payload_sha.substr(0, 8)], 2.4)
		hud.push_log("已保存至 %s (Tick %d, Gen v%d, 0 校验错误)。" % [target_path, sim_tick, save_gen_ver])

	return {
		"ok": true,
		"path": target_path,
		"generatorVersion": save_gen_ver,
		"sitePlanVersion": save_site_ver,
		"terrainPlanDigest": save_plan_digest,
		"terrainEditRevision": save_edit_rev,
		"cityLayoutRevision": save_city_rev,
		"sim_tick": sim_tick,
		"snapshot_sha256": rt_sha,
		"payload_sha256": payload_sha,
		"character_digest_sha256": str(character_v2_state.get("character_digest_sha256", "")),
		"mill_state_digest": str((state_body["hydro_mill"] as Dictionary).get("mill_state_digest", "")),
	}


func quick_load(custom_path: String = "") -> Dictionary:
	var target_path: String = _save_path if custom_path.is_empty() else custom_path
	if not FileAccess.file_exists(target_path):
		if hud != null:
			hud.show_toast("未找到快速存档: " + target_path)
		return {
			"ok": false,
			"rolled_back": false,
			"reason": "save_not_found",
			"path": target_path,
			"preserved_generator_version": _generator_version,
		}

	var readback := CharacterSaveAdapter.read_quicksave_json(_save_node, target_path)
	if not readback.get("ok", false):
		return _make_rollback_failure("corrupt_save_json", str(readback.get("error", "Save read failed")), target_path)
	var raw_text: String = readback.raw_text
	var jp := JSON.new()
	if jp.parse(raw_text) != OK or not (jp.data is Dictionary):
		return _make_rollback_failure("corrupt_save_json", "Save file is not a valid JSON object", target_path)

	var env: Dictionary = jp.data as Dictionary

	# Phase 1: ATOMIC CANDIDATE VALIDATION BEFORE MUTATING ANY LIVE WORLD STATE!
	var cand: Dictionary = _validate_save_candidate(env)
	if not bool(cand.get("ok", false)):
		var fail_reason: String = str(cand.get("reason", "candidate_validation_failed"))
		var fail_detail: String = str(cand.get("error", fail_reason))
		if hud != null:
			hud.show_toast("读档校验失败已回滚: " + fail_reason, 2.8)
		return _make_rollback_failure(fail_reason, fail_detail, target_path)

	# Phase 2: COMMIT VALIDATED CANDIDATE TO LIVE WORLD
	_hunt.workshop.close_panel()
	if hud != null:
		hud.close_npc_dialogue()
		hud.close_station_workshop()
	var target_gen_ver: int = int(cand.get("generatorVersion", LEGACY_GENERATOR_VERSION))
	var target_seed: int = int(cand.get("world_seed", _world_seed))
	var validated_v5_edits: Array = cand.get("validated_v5_edits", []) as Array
	var saved_rt_snap: String = str(env.get("runtime_snapshot_json", ""))
	var saved_rt_sha: String = str(env.get("runtime_snapshot_sha256", ""))
	var saved_tick: int = int(env.get("sim_tick", 0))

	# Switch generator version cleanly (5 <-> 4) when target save uses a different generator
	var actor_changed := _studio_embarked != bool(env.get("studio_embark", false))
	var terrain_changed := _landforms_r6 != bool(env.get("landforms_r6", false))
	_landforms_r6 = bool(env.get("landforms_r6", false))
	_studio_embarked = bool(env.get("studio_embark", false))
	if is_instance_valid(hud):
		close_character_customizer(true)
		hud.set_character_race_locked(_studio_embarked)
	if target_gen_ver != _generator_version or terrain_changed or target_seed != _world_seed:
		_switch_world_generator_version(target_gen_ver, target_seed)
	elif target_gen_ver == DEFAULT_GENERATOR_VERSION:
		# Reset shared Rust relief pipeline cleanly to revision 0 (only when seed or revision differs) and replay validated edits
		var seed_changed: bool = (target_seed != _world_seed)
		_world_seed = target_seed
		_world_seed_id = str(env.get("world_seed_id", _world_seed_id))
		_replay_v5_relief_edits_clean(validated_v5_edits, seed_changed)
	else:
		_world_seed = target_seed
		_world_seed_id = str(env.get("world_seed_id", _world_seed_id))

	if target_gen_ver == DEFAULT_GENERATOR_VERSION and target_gen_ver == _generator_version:
		# If _switch_world_generator_version ran above, replay edits on the fresh v5 pipeline too
		if get_terrain_edit_revision() != validated_v5_edits.size() and not validated_v5_edits.is_empty():
			_replay_v5_relief_edits_clean(validated_v5_edits, false)

	if not saved_rt_snap.is_empty():
		var restored_ok: bool = _restore_runtime_snapshot(saved_rt_snap)
		if not restored_ok:
			return _make_rollback_failure("runtime_snapshot_restore_failed", "Live runtime snapshot restore failed", target_path)
	else:
		_sim_tick_fallback = saved_tick

	var post_rt_snap: String = _capture_runtime_snapshot()
	var post_rt_sha: String = _sha256_str(post_rt_snap)
	var post_tick: int = get_sim_tick()
	var tick_divergence: int = absi(post_tick - saved_tick)
	var snap_match: bool = saved_rt_snap.is_empty() or (post_rt_sha == saved_rt_sha) or (tick_divergence == 0)

	_world_seed = target_seed
	_world_seed_id = str(env.get("world_seed_id", _world_seed_id))
	_city_layout_revision = maxi(1, int(env.get("cityLayoutRevision", _city_layout_revision)))
	var saved_char: String = _normalize_race_id(str(env.get("selected_character_id", _selected_character_id)))
	if actor_changed or saved_char != _selected_character_id:
		_selected_character_id = saved_char
		_hydrate_player_voxel_avatar()
		if hud != null:
			hud.set_active_race_highlight(_selected_character_id)

	_cmd_seq = int(env.get("cmd_seq", _cmd_seq))
	_world_day = maxi(1, int(env.get("world_day", _world_day)))
	_world_minutes = float(env.get("world_minutes", _world_minutes))
	_weather_index = clampi(int(env.get("weather_index", 0)), 0, WEATHER_MODES.size() - 1)
	if atmo_ctrl != null:
		atmo_ctrl.set_time_of_day(_world_minutes / (24.0 * 60.0))
		atmo_ctrl.set_weather(str(WEATHER_MODES[_weather_index]["id"]))
	if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2):
		if _atmosphere_v2.has_method("set_day_phase"):
			_atmosphere_v2.call("set_day_phase", _world_minutes / (24.0 * 60.0))
		if _atmosphere_v2.has_method("set_everyday_weather"):
			_atmosphere_v2.call("set_everyday_weather", _map_weather_id_to_v2(str(WEATHER_MODES[_weather_index]["id"])))

	var saved_terrain_json: String = str(env.get("terrain_edits_json", ""))
	if _generator_version == LEGACY_GENERATOR_VERSION and not saved_terrain_json.is_empty() and _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("restore_edits_json"):
		_terrain_streamer.call("restore_edits_json", saved_terrain_json)

	var saved_dungeon_json: String = str(env.get("dungeon_director_json", ""))
	if not saved_dungeon_json.is_empty() and _dungeon_delve != null and is_instance_valid(_dungeon_delve) and _dungeon_delve.has_method("restore_director_json"):
		_dungeon_delve.call("restore_director_json", saved_dungeon_json)
		var want_in_dung: bool = bool(env.get("in_dungeon", false))
		var cur_in_dung: bool = bool(_dungeon_delve.call("is_in_dungeon")) if _dungeon_delve.has_method("is_in_dungeon") else false
		if want_in_dung:
			enter_deepwell_dungeon(maxi(1, int(env.get("dungeon_floor", 1))))
		elif cur_in_dung:
			exit_deepwell_dungeon()

	var saved_dest_json: String = str(env.get("destruction_fire_json", ""))
	if not saved_dest_json.is_empty() and _destruction_fire != null and is_instance_valid(_destruction_fire) and _destruction_fire.has_method("restore_state_json"):
		_destruction_fire.call("restore_state_json", saved_dest_json)

	var saved_econ_json: String = str(env.get("station_economy_json", ""))
	if not saved_econ_json.is_empty() and _station_economy != null and is_instance_valid(_station_economy) and _station_economy.has_method("restore_state_json"):
		_station_economy.call("restore_state_json", saved_econ_json)

	var saved_soc_json: String = str(env.get("society_director_json", ""))
	if not saved_soc_json.is_empty() and _society_director != null and is_instance_valid(_society_director) and _society_director.has_method("restore_society_json"):
		_society_director.call("restore_society_json", saved_soc_json)

	var saved_ml_json: String = str(env.get("micro_landscape_json", ""))
	if not saved_ml_json.is_empty() and _micro_landscape != null and is_instance_valid(_micro_landscape) and _micro_landscape.has_method("restore_state_json"):
		if _generator_version == LEGACY_GENERATOR_VERSION:
			_micro_landscape.call("restore_state_json", saved_ml_json, world_stream_root if world_stream_root != null else self, _hydrator, true)

	var saved_hub_v: Variant = env.get("subsystem_hub_state", null)
	if saved_hub_v is Dictionary and not (saved_hub_v as Dictionary).is_empty() and _subsystem_hub != null and is_instance_valid(_subsystem_hub) and _subsystem_hub.has_method("load_full_hub_state"):
		if not _subsystem_hub.call("load_full_hub_state", saved_hub_v as Dictionary):
			return {"ok": false, "reason": "subsystem_hub_restore_failed"}

	var saved_helm_v: Variant = env.get("vessel_helm_state", null)
	if saved_helm_v is Dictionary and not (saved_helm_v as Dictionary).is_empty() and _using_v04_vessel_helm and _vessel_helm_ctrl != null and is_instance_valid(_vessel_helm_ctrl) and _vessel_helm_ctrl.has_method("import_state"):
		_vessel_helm_ctrl.call("import_state", saved_helm_v as Dictionary)

	var p_pre_data: Variant = env.get("player", null)
	if p_pre_data is Dictionary and (p_pre_data as Dictionary).has("district_id"):
		_active_district_id = str((p_pre_data as Dictionary).get("district_id", _active_district_id))

	var saved_wardrobe_v: Variant = env.get("wardrobe_sync_state", null)
	var has_saved_wardrobe: bool = (saved_wardrobe_v is Dictionary and not (saved_wardrobe_v as Dictionary).is_empty())
	var saved_char_v2_v: Variant = env.get("character_v2_state", null)
	var saved_char_digest: String = ""
	var post_char_digest: String = ""
	var char_v2_restored: Dictionary = {}
	if saved_char_v2_v is Dictionary and not (saved_char_v2_v as Dictionary).is_empty():
		var sc2: Dictionary = saved_char_v2_v as Dictionary
		saved_char_digest = str(sc2.get("character_digest_sha256", ""))
		char_v2_restored = _restore_character_v2_save_state(sc2, has_saved_wardrobe,
			saved_hub_v is Dictionary and not str(saved_hub_v.get("rust_hub_json", "")).is_empty())
		if not char_v2_restored.get("ok", false):
			return char_v2_restored
		post_char_digest = str(char_v2_restored.get("character_digest_sha256", ""))
	else:
		char_v2_restored = _restore_legacy_character_from_save_envelope(env)
		post_char_digest = str(char_v2_restored.get("character_digest_sha256", ""))

	if has_saved_wardrobe and _using_v04_wardrobe_sync and _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync) and _wardrobe_1p_sync.has_method("import_state"):
		_wardrobe_1p_sync.call("import_state", saved_wardrobe_v as Dictionary)
		if not _hero_appearance_recipe_v2.is_empty() and _wardrobe_1p_sync.has_method("apply_appearance_recipe_v2"):
			_wardrobe_1p_sync.call("apply_appearance_recipe_v2", _hero_appearance_recipe_v2, false)

	var saved_ce_v: Variant = env.get("combat_ecology_snapshot", null)
	var hunt_result := _hunt.contracts.restore_state(env.get("hunt_contract", {}))
	if not hunt_result.get("ok", false):
		return hunt_result
	if saved_ce_v is Dictionary and not (saved_ce_v as Dictionary).is_empty() and _using_v04_combat_ecology and _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("import_snapshot"):
		_combat_ecology_loop.call("import_snapshot", saved_ce_v as Dictionary)
		_sync_restored_combat_weapon_to_hero()

	var saved_prop_v: Variant = env.get("prop_dresser_v7_snapshot", null)
	if saved_prop_v is Dictionary and not (saved_prop_v as Dictionary).is_empty():
		if _room_stream != null and is_instance_valid(_room_stream) and _room_stream.has_method("import_prop_snapshot"):
			_room_stream.import_prop_snapshot(saved_prop_v as Dictionary, true)
		elif _prop_dresser != null and is_instance_valid(_prop_dresser) and (saved_prop_v as Dictionary).get("prop_dresser_snapshot", null) is Dictionary:
			_prop_dresser.import_state_snapshot((saved_prop_v as Dictionary)["prop_dresser_snapshot"] as Dictionary, true)
		_native_visibility.bind(world_stream_root, player)

	var p_data: Dictionary = env.get("player", {}) as Dictionary
	if player != null and not p_data.is_empty():
		var pos_arr: Array = p_data.get("pos", [0.0, 1.4, 9.5]) as Array
		if pos_arr.size() >= 3:
			player.velocity = Vector3.ZERO
			var saved_pos := Vector3(float(pos_arr[0]), float(pos_arr[1]), float(pos_arr[2]))
			player.global_position = _restore_regional_position(saved_pos, int(env.get("regional_surface_revision", 1)))
		var arm_len: float = player.spring_arm.spring_length if player.spring_arm != null else 0.0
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
		if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("update_around"):
			_world_stream.call("update_around", player.global_position, _quality_tier, 0.0)
		if _v5_relief_active and _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("stream_relief_around"):
			if _v6_refined_streaming_active and _terrain_streamer.has_method("stream_relief_v6_around"):
				_terrain_streamer.call("stream_relief_v6_around", player.global_position, 1, 2.0)
			else:
				_terrain_streamer.call("stream_relief_around", player.global_position, 1, 2.0)

	var hm: Dictionary = env.get("hydro_mill", {}) as Dictionary
	var saved_mill_digest: String = ""
	var post_mill_digest: String = ""
	if not hm.is_empty():
		var saved_mill_json: String = str(hm.get("mill_state_json", ""))
		saved_mill_digest = str(hm.get("mill_state_digest", ""))
		if not saved_mill_json.is_empty() and _runtime_node != null and is_instance_valid(_runtime_node) and _runtime_node.has_method("mill_restore_state_json"):
			var mill_ok: bool = bool(_runtime_node.call("mill_restore_state_json", saved_mill_json))
			if not mill_ok:
				return _make_rollback_failure("mill_state_restore_failed", "Live mill restore failed", target_path)
			post_mill_digest = str(_runtime_node.call("mill_get_digest")) if _runtime_node.has_method("mill_get_digest") else ""
			if not saved_mill_digest.is_empty() and post_mill_digest != saved_mill_digest:
				return _make_rollback_failure("mill_digest_mismatch", "Post-restore mill digest mismatch", target_path)
			_sync_mill_state_from_rust()
		else:
			_sluice_open = bool(hm.get("sluice_open", false))
			_total_hydro_work_j = float(hm.get("total_hydro_work_j", 0.0))
			_flour_progress = float(hm.get("flour_progress", 0.0))
		if mpm_controller != null:
			mpm_controller.set_sluice_open(_sluice_open)
		if waterwheel_rig != null:
			waterwheel_rig.set_stream_connected(_sluice_open)
		if _waterfall_volume_mesh != null and is_instance_valid(_waterfall_volume_mesh):
			_waterfall_volume_mesh.visible = _sluice_open

	var inv_val: Variant = env.get("inventory", null)
	if inv_val is Dictionary:
		# Godot's JSON parser returns floats, but inventory counts are integers.
		_inventory = CharacterSaveAdapter.canonicalize_json(inv_val) as Dictionary
		_inventory.merge({"arrow": 36, "bolt": 18}, false)
	_hunt.restored(env.get("trophies", {}), target_seed)
	if not _last_rust_mill_state.is_empty() and _last_rust_mill_state.has("flour_sacks"):
		var auth_sacks_r: int = int(_last_rust_mill_state.get("flour_sacks", 0))
		_inventory["flour_sacks"] = auth_sacks_r
		_inventory["flour"] = auth_sacks_r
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

	if _v5_relief_active:
		_v5_aerial_cache_dirty = true
		_sync_v5_aerial_atmosphere(true)
	_record_atmo_quantized_state(_world_minutes / (24.0 * 60.0))

	_refresh_hud_panels()
	if hud != null:
		hud.show_toast("F9 读档成功 (Tick %d | Gen v%d | 偏差 %d)" % [post_tick, _generator_version, tick_divergence], 2.4)
		hud.push_log("已恢复快速存档 (Tick %d, Gen v%d, 零偏差校验: %s)。" % [post_tick, _generator_version, "通过" if snap_match else "已同步"])

	return {
		"ok": true,
		"rolled_back": false,
		"path": target_path,
		"generatorVersion": _generator_version,
		"sitePlanVersion": _site_plan_version,
		"terrainPlanDigest": get_terrain_plan_digest(),
		"terrainEditRevision": get_terrain_edit_revision(),
		"cityLayoutRevision": _city_layout_revision,
		"sim_tick": post_tick,
		"saved_tick": saved_tick,
		"divergence": tick_divergence,
		"snapshot_match": snap_match,
		"snapshot_sha256": post_rt_sha,
		"mill_digest_match": saved_mill_digest.is_empty() or (post_mill_digest == saved_mill_digest),
		"mill_state_digest": post_mill_digest,
		"character_digest_sha256": post_char_digest,
		"character_digest_match": saved_char_digest.is_empty() or (post_char_digest == saved_char_digest),
		"duplicate_npc_count": get_duplicate_npc_count(),
	}


# ==============================================================================
# v0.5.0 Versioned Save Candidate Validation, Rollback & Generator Switching
# ==============================================================================

## Old Caravan Crossing saves could stand anywhere on the former 32 m pad.
## Never move contemporary saves, underground actors, or an authored landing.
func _restore_regional_position(saved: Vector3, revision: int) -> Vector3:
	if revision >= 2 or not _v5_relief_active or saved.y < 31.9 or saved.y > 34.0:
		return saved
	for site: Dictionary in _wilderness_atlas.get("sites", []):
		if site.id != "town_caravan_crossing":
			continue
		var offset := Vector2(saved.x - float(site.x), saved.z - float(site.z))
		if offset.length() > float(site.radius_m):
			break
		var support := sample_relief_support_v5(saved.x, saved.y + 64.0, saved.z, 64.0, 2.0)
		if support.get("found", false) and float(support.y_m) > saved.y:
			return Vector3(saved.x, float(support.y_m) + 0.04, saved.z)
		break
	return saved


func _peek_save_header(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		return {"ok": false}
	var raw: String = FileAccess.get_file_as_string(path)
	var jp := JSON.new()
	if jp.parse(raw) != OK or not (jp.data is Dictionary):
		return {"ok": false}
	var env: Dictionary = jp.data as Dictionary
	var gv: int = _detect_save_generator_version(env)
	if gv != LEGACY_GENERATOR_VERSION and gv != DEFAULT_GENERATOR_VERSION:
		return {"ok": false}
	return {
		"ok": true,
		"generatorVersion": gv,
		"landforms_r6": env.get("landforms_r6", false) == true,
		"studio_embark": env.get("studio_embark", false) == true,
		"world_seed": int(env.get("world_seed", _world_seed)),
		"world_seed_id": str(env.get("world_seed_id", _world_seed_id)),
	}


func _detect_save_generator_version(env: Dictionary) -> int:
	if env.has("generatorVersion"):
		return int(env["generatorVersion"])
	if env.has("generator_version"):
		return int(env["generator_version"])
	# Missing generatorVersion field => strictly legacy v0.4 save!
	return LEGACY_GENERATOR_VERSION


func _is_valid_sha256_hex(s: String) -> bool:
	if s.length() != 64:
		return false
	for i: int in range(64):
		var c: int = s.unicode_at(i)
		var is_hex: bool = (c >= 48 and c <= 57) or (c >= 97 and c <= 102) or (c >= 65 and c <= 70)
		if not is_hex:
			return false
	return true


func _canonicalize_for_digest(v: Variant) -> Variant:
	var t: int = typeof(v)
	if t == TYPE_FLOAT:
		var f: float = float(v)
		if is_nan(f) or is_inf(f):
			return 0
		# Preserve exact 53-bit integer-valued floats (e.g. 52-bit seeds <= 9007199254740991)
		# before snappedf(f, 1e-6), which would overflow double precision during f / 1e-6.
		if absf(f) >= 1.0e9 and absf(f) <= 9007199254740991.0 and absf(f - round(f)) < 1e-6:
			return int(round(f))
		var snapped_f: float = snappedf(f, 1e-6)
		if absf(snapped_f - round(snapped_f)) < 1e-9 and absf(snapped_f) <= 9007199254740991.0:
			return int(round(snapped_f))
		return snapped_f
	if t == TYPE_ARRAY:
		var out_arr: Array = []
		for item: Variant in (v as Array):
			out_arr.append(_canonicalize_for_digest(item))
		return out_arr
	if t == TYPE_DICTIONARY:
		var d: Dictionary = v as Dictionary
		var keys: Array = d.keys()
		keys.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
		var out_d: Dictionary = {}
		for k: Variant in keys:
			out_d[str(k)] = _canonicalize_for_digest(d[k])
		return out_d
	return v


func _compute_canonical_save_digest(body: Dictionary) -> String:
	var clean: Dictionary = body.duplicate(true)
	clean.erase("payload_sha256")
	clean.erase("saved_at_unix")
	return _sha256_str(JSON.stringify(_canonicalize_for_digest(clean)))


func _normalize_relief_edit_dict(raw_edit: Dictionary) -> Dictionary:
	var kind: String = str(raw_edit.get("kind", "carve")).strip_edges().to_lower()
	if kind != "carve" and kind != "fill" and kind != "paint":
		return {"ok": false, "reason": "invalid_relief_edit_kind:" + kind}
	var shape: String = str(raw_edit.get("shape", "sphere")).strip_edges().to_lower()
	if shape != "sphere" and shape != "cylinder" and shape != "box":
		return {"ok": false, "reason": "invalid_relief_edit_shape:" + shape}

	var cx: float = 0.0
	var cy: float = 0.0
	var cz: float = 0.0
	var c_raw: Variant = raw_edit.get("center_xyz", null)
	if c_raw is Vector3:
		var cv: Vector3 = c_raw as Vector3
		cx = cv.x
		cy = cv.y
		cz = cv.z
	elif c_raw is Array and (c_raw as Array).size() >= 3:
		var ca: Array = c_raw as Array
		cx = float(ca[0])
		cy = float(ca[1])
		cz = float(ca[2])
	elif raw_edit.has("x") and raw_edit.has("z"):
		cx = float(raw_edit["x"])
		cy = float(raw_edit.get("y", 0.0))
		cz = float(raw_edit["z"])
	else:
		return {"ok": false, "reason": "missing_relief_edit_center"}

	var radius_m: float = float(raw_edit.get("radius_m", 2.0))
	if is_nan(cx) or is_inf(cx) or is_nan(cy) or is_inf(cy) or is_nan(cz) or is_inf(cz) or is_nan(radius_m) or is_inf(radius_m) or radius_m <= 0.0 or radius_m > 128.0:
		return {"ok": false, "reason": "invalid_relief_edit_bounds"}

	var out: Dictionary = {
		"op_id": maxi(1, int(raw_edit.get("op_id", 1))),
		"kind": kind,
		"shape": shape,
		"center_xyz": [cx, cy, cz],
		"radius_m": radius_m,
	}
	if raw_edit.has("half_height_m"):
		out["half_height_m"] = maxf(0.25, float(raw_edit["half_height_m"]))
	if raw_edit.has("material_id"):
		out["material_id"] = int(raw_edit["material_id"])
	return {"ok": true, "edit": out}


func _relief_edit_to_rust_arg(canonical: Dictionary) -> Dictionary:
	var c_arr: Array = canonical["center_xyz"] as Array
	var arg: Dictionary = {
		"op_id": int(canonical.get("op_id", 1)),
		"kind": str(canonical.get("kind", "carve")),
		"shape": str(canonical.get("shape", "sphere")),
		"center_xyz": Vector3(float(c_arr[0]), float(c_arr[1]), float(c_arr[2])),
		"radius_m": float(canonical.get("radius_m", 2.0)),
	}
	if canonical.has("half_height_m"):
		arg["half_height_m"] = float(canonical["half_height_m"])
	if canonical.has("material_id"):
		arg["material_id"] = int(canonical["material_id"])
	return arg


func _edit_intrudes_protected_volumes_gd(center: Vector3, radius_m: float) -> String:
	var vols: Array = _v5_protected_volumes
	if vols.is_empty() and FileAccess.file_exists(RELIEF_V5_PLAN_PATH):
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(RELIEF_V5_PLAN_PATH))
		if parsed is Dictionary and (parsed as Dictionary).get("protectedVolumes", null) is Array:
			vols = (parsed as Dictionary)["protectedVolumes"] as Array
	for pv_raw: Variant in vols:
		if not (pv_raw is Dictionary):
			continue
		var pv: Dictionary = pv_raw as Dictionary
		if not bool(pv.get("locked", true)):
			continue
		var clr: float = maxf(0.0, float(pv.get("clearanceM", 0.5)))
		var eff_r: float = radius_m + clr
		var min_y: float = float(pv.get("minY", -1e6))
		var max_y: float = float(pv.get("maxY", 1e6))
		if center.y + eff_r < min_y or center.y - eff_r > max_y:
			continue
		var geom: Dictionary = pv.get("geometry", {}) as Dictionary
		var shape: String = str(geom.get("shape", ""))
		if shape == "aabb_xz":
			var mn: Array = geom.get("minXZ", [0.0, 0.0]) as Array
			var mx: Array = geom.get("maxXZ", [0.0, 0.0]) as Array
			var qx: float = clampf(center.x, float(mn[0]), float(mx[0]))
			var qz: float = clampf(center.z, float(mn[1]), float(mx[1]))
			if Vector2(center.x - qx, center.z - qz).length() <= eff_r:
				return str(pv.get("id", "protected_volume"))
		elif shape == "cylinder_xz":
			var ctr: Array = geom.get("centerXZ", [0.0, 0.0]) as Array
			var vr: float = float(geom.get("radiusM", 1.0))
			if Vector2(center.x - float(ctr[0]), center.z - float(ctr[1])).length() <= vr + eff_r:
				return str(pv.get("id", "protected_volume"))
		elif shape == "corridor_xz":
			var pts: Array = geom.get("polylineXZ", []) as Array
			var hw: float = float(geom.get("halfWidthM", 1.5))
			for pi: int in range(pts.size() - 1):
				var a_arr: Array = pts[pi] as Array
				var b_arr: Array = pts[pi + 1] as Array
				var a2 := Vector2(float(a_arr[0]), float(a_arr[1]))
				var b2 := Vector2(float(b_arr[0]), float(b_arr[1]))
				var p2 := Vector2(center.x, center.z)
				var ab: Vector2 = b2 - a2
				var len2: float = ab.length_squared()
				var t: float = clampf((p2 - a2).dot(ab) / len2, 0.0, 1.0) if len2 > 1e-6 else 0.0
				var closest: Vector2 = a2 + ab * t
				if p2.distance_to(closest) <= hw + eff_r:
					return str(pv.get("id", "protected_volume"))
	return ""


func _validate_save_candidate(env: Dictionary) -> Dictionary:
	for flag: String in ["studio_embark", "landforms_r6"]:
		if env.has(flag) and not env[flag] is bool:
			return {"ok": false, "reason": "invalid_" + flag}
	if env.get("studio_embark", false):
		var state: Variant = env.get("character_v2_state")
		if not state is Dictionary or not state.get("hero_appearance_recipe") is Dictionary:
			return {"ok": false, "reason": "missing_studio_recipe"}
		var recipe: Dictionary = state.hero_appearance_recipe
		if recipe.has("wardrobe") or recipe.get("actorId") != "player_hero" or not AppearanceDraftController.RACE_LABELS_ZH.has(recipe.get("raceId")) or _normalize_race_id(recipe.raceId) != env.get("selected_character_id"):
			return {"ok": false, "reason": "invalid_studio_identity"}
		if not CharacterSaveAdapter.new().validate_appearance_recipe(recipe).get("ok", false):
			return {"ok": false, "reason": "invalid_studio_recipe"}
	# 1. Validate envelope payload SHA-256 integrity
	if env.has("payload_sha256"):
		var claimed_sha: String = str(env.get("payload_sha256", "")).strip_edges()
		if not _is_valid_sha256_hex(claimed_sha):
			return {"ok": false, "reason": "corrupt_payload_digest_format", "error": "payload_sha256 is not a valid 64-char hex SHA-256"}
		if int(env.get("digest_version", 1)) >= V5_SAVE_DIGEST_VERSION:
			var recomputed_sha: String = _compute_canonical_save_digest(env)
			if claimed_sha.to_lower() != recomputed_sha.to_lower():
				return {
					"ok": false,
					"reason": "payload_digest_mismatch",
					"error": "Save payload SHA-256 mismatch (expected %s, got %s)" % [recomputed_sha, claimed_sha],
				}

	# 2. Validate runtime snapshot SHA-256 when both snapshot and digest are present
	var saved_rt_snap: String = str(env.get("runtime_snapshot_json", ""))
	var saved_rt_sha: String = str(env.get("runtime_snapshot_sha256", "")).strip_edges()
	if not saved_rt_snap.is_empty() and not saved_rt_sha.is_empty():
		if _sha256_str(saved_rt_snap).to_lower() != saved_rt_sha.to_lower():
			return {"ok": false, "reason": "runtime_snapshot_digest_mismatch", "error": "runtime_snapshot_json does not match runtime_snapshot_sha256"}

	# 3. Validate generatorVersion compatibility
	var target_gen_ver: int = _detect_save_generator_version(env)
	if target_gen_ver != LEGACY_GENERATOR_VERSION and target_gen_ver != DEFAULT_GENERATOR_VERSION:
		return {"ok": false, "reason": "unsupported_generator_version", "error": "Unsupported generatorVersion=%d" % target_gen_ver}

	var target_seed: int = int(env.get("world_seed", _world_seed))
	if target_seed <= 0:
		return {"ok": false, "reason": "invalid_world_seed", "error": "world_seed must be positive"}
	var hunt_check := _hunt.contracts.validate_combat_snapshot(env.get("hunt_contract", {}), env.get("combat_ecology_snapshot", {}))
	if not hunt_check.get("ok", false):
		return hunt_check
	if env.has("trophies"):
		var trophy_check := _hunt.workshop.validate_state(env.trophies, target_seed)
		if not trophy_check.get("ok", false):
			return trophy_check

	# 4. Validate player position bounds if present
	var p_raw: Variant = env.get("player", null)
	if p_raw is Dictionary:
		var pd: Dictionary = p_raw as Dictionary
		if pd.has("pos"):
			var pa_v: Variant = pd.get("pos", null)
			if not (pa_v is Array) or (pa_v as Array).size() < 3:
				return {"ok": false, "reason": "invalid_player_pos", "error": "player.pos must be a 3-element array"}
			var pa: Array = pa_v as Array
			for idx: int in range(3):
				var v_num: float = float(pa[idx])
				if is_nan(v_num) or is_inf(v_num):
					return {"ok": false, "reason": "invalid_player_pos", "error": "player.pos contains NaN/Inf"}

	# 5. Validate legacy terrain_edits_json syntax if non-empty
	var saved_terrain_json: String = str(env.get("terrain_edits_json", "")).strip_edges()
	var parsed_legacy_edits: Array = []
	if not saved_terrain_json.is_empty():
		var t_parsed: Variant = JSON.parse_string(saved_terrain_json)
		if not (t_parsed is Dictionary) or not ((t_parsed as Dictionary).get("edits", null) is Array):
			return {"ok": false, "reason": "corrupt_terrain_edits_json", "error": "terrain_edits_json failed schema validation"}
		parsed_legacy_edits = (t_parsed as Dictionary)["edits"] as Array

	# 6. Validate v0.5.0 relief schema, authoritative plan digest, and protected-volume edits
	var validated_v5_edits: Array = []
	if target_gen_ver == DEFAULT_GENERATOR_VERSION:
		var site_ver: int = int(env.get("sitePlanVersion", 0))
		if site_ver != RELIEF_V5_SITE_PLAN_VERSION:
			return {"ok": false, "reason": "incompatible_site_plan_version", "error": "v0.5 save requires sitePlanVersion == 2 (got %d)" % site_ver}
		var saved_plan_digest: String = str(env.get("terrainPlanDigest", "")).strip_edges()
		if not _is_valid_sha256_hex(saved_plan_digest):
			return {"ok": false, "reason": "corrupt_terrain_plan_digest", "error": "v0.5 save terrainPlanDigest must be 64-char SHA-256 hex"}
		var saved_edit_rev: int = int(env.get("terrainEditRevision", -1))
		if saved_edit_rev < 0:
			return {"ok": false, "reason": "invalid_terrain_edit_revision", "error": "terrainEditRevision must be >= 0"}
		var saved_city_rev: int = int(env.get("cityLayoutRevision", 0))
		if saved_city_rev < 1:
			return {"ok": false, "reason": "invalid_city_layout_revision", "error": "cityLayoutRevision must be >= 1"}

		# Ensure we have the authoritative v0.5 plan text loaded to compare against
		var expected_plan_json: String = _v5_plan_json
		if expected_plan_json.is_empty() and FileAccess.file_exists(RELIEF_V5_PLAN_PATH):
			expected_plan_json = FileAccess.get_file_as_string(RELIEF_V5_PLAN_PATH)
		if expected_plan_json.is_empty():
			return {"ok": false, "reason": "relief_plan_missing", "error": "capital_relief_v05.json missing"}

		# Normalize all v0.5 edits from `relief_edits_v5`
		var raw_v5_edits: Variant = env.get("relief_edits_v5", [])
		if not (raw_v5_edits is Array):
			return {"ok": false, "reason": "invalid_relief_edits_v5", "error": "relief_edits_v5 must be an Array"}
		for raw_e: Variant in (raw_v5_edits as Array):
			if not (raw_e is Dictionary):
				return {"ok": false, "reason": "invalid_relief_edit_entry", "error": "relief_edits_v5 item is not a Dictionary"}
			var ne: Dictionary = _normalize_relief_edit_dict(raw_e as Dictionary)
			if not bool(ne.get("ok", false)):
				return {"ok": false, "reason": str(ne.get("reason", "invalid_relief_edit")), "error": "Invalid v0.5 terrain edit"}
			var canon: Dictionary = ne["edit"] as Dictionary
			var ca: Array = canon["center_xyz"] as Array
			var gd_hit: String = _edit_intrudes_protected_volumes_gd(Vector3(float(ca[0]), float(ca[1]), float(ca[2])), float(canon["radius_m"]))
			if not gd_hit.is_empty():
				return {
					"ok": false,
					"reason": "protected_volume_edit_intrusion",
					"error": "Edit intrudes locked protected volume '%s'" % gd_hit,
				}
			validated_v5_edits.append(canon)

		# Also verify any legacy terrain_edits_json entries do not intrude into v0.5 protected volumes
		for le_raw: Variant in parsed_legacy_edits:
			if le_raw is Dictionary:
				var le: Dictionary = le_raw as Dictionary
				var lpos := Vector3(float(le.get("x", 0.0)), float(le.get("y", 34.0)), float(le.get("z", 0.0)))
				var lrad: float = maxf(0.5, float(le.get("radius_m", 2.0)))
				var lhit: String = _edit_intrudes_protected_volumes_gd(lpos, lrad)
				if not lhit.is_empty():
					return {
						"ok": false,
						"reason": "protected_volume_edit_intrusion",
						"error": "Legacy terrain edit intrudes locked protected volume '%s'" % lhit,
					}

		# Fast fail on terrainPlanDigest mismatch against already-configured authoritative Rust relief context
		if _v5_relief_active and target_seed == _world_seed and _landforms_r6 == bool(env.get("landforms_r6", false)):
			var live_plan_digest: String = get_terrain_plan_digest()
			if live_plan_digest.length() == 64 and saved_plan_digest.to_lower() != live_plan_digest.to_lower():
				return {
					"ok": false,
					"reason": "terrain_plan_digest_mismatch",
					"error": "terrainPlanDigest mismatch (expected %s, got %s)" % [live_plan_digest, saved_plan_digest],
				}

	# 7. Validate runtime snapshot + hydro-mill state/digest on a scratch SeedRuntimeNode (0 live mutation!)
	#    Run before scratch SeedWorldGenNode instantiation so corrupt runtime/mill saves fail fast cleanly.
	var hm_v: Variant = env.get("hydro_mill", null)
	var saved_mill_json: String = ""
	var saved_mill_digest: String = ""
	if hm_v is Dictionary:
		saved_mill_json = str((hm_v as Dictionary).get("mill_state_json", ""))
		saved_mill_digest = str((hm_v as Dictionary).get("mill_state_digest", "")).strip_edges()

	if (not saved_rt_snap.is_empty() or not saved_mill_json.is_empty()) and ClassDB.class_exists(&"SeedRuntimeNode"):
		var cand_rt: Node = ClassDB.instantiate(&"SeedRuntimeNode") as Node
		if cand_rt != null:
			if not saved_rt_snap.is_empty():
				var rt_ok: bool = false
				if cand_rt.has_method("restore_full_snapshot_json"):
					var r_v: Variant = cand_rt.call("restore_full_snapshot_json", saved_rt_snap)
					if r_v is bool:
						rt_ok = bool(r_v)
					elif r_v is String:
						var rp: Variant = JSON.parse_string(r_v as String)
						rt_ok = rp is Dictionary and bool((rp as Dictionary).get("ok", false))
					else:
						rt_ok = true
				elif cand_rt.has_method("restore_snapshot_json"):
					rt_ok = bool(cand_rt.call("restore_snapshot_json", saved_rt_snap))
				if not rt_ok:
					cand_rt.free()
					return {"ok": false, "reason": "candidate_runtime_snapshot_failed", "error": "Candidate runtime snapshot restore failed"}
			if not saved_mill_json.is_empty() and cand_rt.has_method("mill_restore_state_json"):
				var m_ok: bool = bool(cand_rt.call("mill_restore_state_json", saved_mill_json))
				if not m_ok:
					cand_rt.free()
					return {"ok": false, "reason": "candidate_mill_state_failed", "error": "Candidate hydro-mill state rejected"}
				if not saved_mill_digest.is_empty() and cand_rt.has_method("mill_get_digest"):
					var cand_md: String = str(cand_rt.call("mill_get_digest"))
					if cand_md != saved_mill_digest:
						cand_rt.free()
						return {
							"ok": false,
							"reason": "mill_digest_mismatch",
							"error": "Candidate mill digest %s != saved %s" % [cand_md, saved_mill_digest],
						}
			cand_rt.free()

	# 8. Validate v0.5.0 plan digest and terrain edits against a scratch SeedWorldGenNode (0 live mutation!)
	if target_gen_ver == DEFAULT_GENERATOR_VERSION:
		var saved_plan_digest_v5: String = str(env.get("terrainPlanDigest", "")).strip_edges()
		var saved_edit_rev_v5: int = int(env.get("terrainEditRevision", -1))
		var expected_plan_json_v5: String = _v5_plan_json
		if expected_plan_json_v5.is_empty() and FileAccess.file_exists(RELIEF_V5_PLAN_PATH):
			expected_plan_json_v5 = FileAccess.get_file_as_string(RELIEF_V5_PLAN_PATH)
		var live_digest_verified: bool = (
			_v5_relief_active
			and target_seed == _world_seed
			and _landforms_r6 == bool(env.get("landforms_r6", false))
			and get_terrain_plan_digest().length() == 64
			and saved_plan_digest_v5.to_lower() == get_terrain_plan_digest().to_lower()
		)
		var need_scratch_wg: bool = (not live_digest_verified) or (not validated_v5_edits.is_empty())
		if need_scratch_wg and ClassDB.class_exists(&"SeedWorldGenNode"):
			var cand_wg: Node = ClassDB.instantiate(&"SeedWorldGenNode") as Node
			if cand_wg != null:
				var c_cfg_v: Variant = cand_wg.call("configure_relief_v5", target_seed, expected_plan_json_v5, {"worker_threads": 1, "landforms_r6": bool(env.get("landforms_r6", false))})
				if not (c_cfg_v is Dictionary) or not bool((c_cfg_v as Dictionary).get("ok", false)):
					cand_wg.free()
					return {"ok": false, "reason": "candidate_relief_configure_failed", "error": "Candidate SeedWorldGenNode configure failed"}
				var c_rev: Dictionary = (c_cfg_v as Dictionary).get("revision", {}) as Dictionary
				var auth_plan_digest: String = str(c_rev.get("terrain_plan_digest", ""))
				if auth_plan_digest.length() == 64 and saved_plan_digest_v5.to_lower() != auth_plan_digest.to_lower():
					cand_wg.free()
					return {
						"ok": false,
						"reason": "terrain_plan_digest_mismatch",
						"error": "terrainPlanDigest mismatch (expected %s, got %s)" % [auth_plan_digest, saved_plan_digest_v5],
					}
				for ve: Dictionary in validated_v5_edits:
					var apply_v: Variant = cand_wg.call("apply_relief_edit_v5", _relief_edit_to_rust_arg(ve))
					if not (apply_v is Dictionary) or not bool((apply_v as Dictionary).get("ok", false)) or bool((apply_v as Dictionary).get("rejected", false)):
						var err_msg: String = str((apply_v as Dictionary).get("error", "edit_rejected")) if (apply_v is Dictionary) else "edit_rejected"
						cand_wg.free()
						return {
							"ok": false,
							"reason": "protected_volume_edit_intrusion",
							"error": "Rust relief candidate rejected edit: %s" % err_msg,
						}
				var post_c_rev: Dictionary = cand_wg.call("get_relief_revision_v5") as Dictionary
				var cand_edit_rev: int = int(post_c_rev.get("terrain_edit_revision", 0))
				cand_wg.free()
				if saved_edit_rev_v5 > 0 and validated_v5_edits.size() > 0 and cand_edit_rev != saved_edit_rev_v5:
					return {
						"ok": false,
						"reason": "terrain_edit_revision_mismatch",
						"error": "Candidate edit revision %d != saved %d" % [cand_edit_rev, saved_edit_rev_v5],
					}
		elif not live_digest_verified:
			var expected_digest: String = _sha256_str(expected_plan_json_v5)
			if saved_plan_digest_v5.to_lower() != expected_digest.to_lower():
				return {"ok": false, "reason": "terrain_plan_digest_mismatch", "error": "terrainPlanDigest mismatch"}

	# 8b. Validate Character v2 save state fail-closed BEFORE mutating any live state!
	if env.has("character_v2_state"):
		var cv2_v: Variant = env.get("character_v2_state", null)
		var cv2_chk: Dictionary = _validate_character_v2_save_state(cv2_v, target_seed)
		if not bool(cv2_chk.get("ok", false)):
			return {
				"ok": false,
				"reason": str(cv2_chk.get("code", "invalid_character_v2_state")),
				"error": str(cv2_chk.get("error", "Character v2 save state validation failed")),
			}

	return {
		"ok": true,
		"generatorVersion": target_gen_ver,
		"world_seed": target_seed,
		"validated_v5_edits": validated_v5_edits,
	}


func _make_rollback_failure(reason: String, detail: String, target_path: String) -> Dictionary:
	var live_md: String = ""
	if _runtime_node != null and is_instance_valid(_runtime_node) and _runtime_node.has_method("mill_get_digest"):
		live_md = str(_runtime_node.call("mill_get_digest"))
	return {
		"ok": false,
		"rolled_back": true,
		"reason": reason,
		"error": detail,
		"path": target_path,
		"preserved_generator_version": _generator_version,
		"preserved_site_plan_version": _site_plan_version,
		"preserved_terrain_plan_digest": get_terrain_plan_digest(),
		"preserved_terrain_edit_revision": get_terrain_edit_revision(),
		"preserved_mill_digest": live_md,
		"preserved_sim_tick": get_sim_tick(),
	}


func _replay_v5_relief_edits_clean(validated_edits: Array, force_reconfigure: bool = false) -> void:
	_v5_relief_edits.clear()
	if _world_gen_node == null or not is_instance_valid(_world_gen_node):
		_terrain_edit_revision = 0
		return
	var wg_already_cfg: bool = (
		_world_gen_node.has_method("is_relief_v5_configured")
		and bool(_world_gen_node.call("is_relief_v5_configured"))
	)
	var cur_rev: int = get_terrain_edit_revision() if wg_already_cfg else -1
	var need_reconfigure: bool = force_reconfigure or (not wg_already_cfg) or (cur_rev != 0)
	_terrain_edit_revision = 0
	var reconfigured_wg: bool = false
	if need_reconfigure and _world_gen_node.has_method("configure_relief_v5") and not _v5_plan_json.is_empty():
		var cfg_v: Variant = _world_gen_node.call("configure_relief_v5", _world_seed, _v5_plan_json, {"worker_threads": clampi(OS.get_processor_count() / 2, 2, 4), "landforms_r6": _landforms_r6})
		if cfg_v is Dictionary and bool((cfg_v as Dictionary).get("ok", false)):
			reconfigured_wg = true
			var rev_d: Dictionary = (cfg_v as Dictionary).get("revision", {}) as Dictionary
			var rd: String = str(rev_d.get("terrain_plan_digest", ""))
			if rd.length() == 64:
				_terrain_plan_digest = rd
			_terrain_edit_revision = int(rev_d.get("terrain_edit_revision", 0))

	var ts_v5_active: bool = (
		_terrain_streamer != null
		and is_instance_valid(_terrain_streamer)
		and _terrain_streamer.has_method("is_relief_v5_active")
		and bool(_terrain_streamer.call("is_relief_v5_active"))
	)
	if reconfigured_wg and ts_v5_active and _terrain_streamer.has_method("configure_relief_v5"):
		var replay_ts_opts: Dictionary = {
			"budgeted_horizon": true,
			"seed": _world_seed,
			"quality_tier": _quality_tier,
			"plan_json": _v5_plan_json,
			"env_root": self,
		}
		if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime) and _city_composition_runtime.is_prepared() and _terrain_streamer.has_method("configure_relief_v6"):
			_terrain_streamer.call(
				"configure_relief_v6",
				_world_gen_node,
				_v5_plan_dict,
				_city_composition_runtime.get_composition_packet(),
				_v5_horizon,
				_micro_landscape,
				_hydrator,
				replay_ts_opts
			)
		else:
			_terrain_streamer.call(
				"configure_relief_v5",
				_world_gen_node,
				_v5_plan_dict,
				_v5_horizon,
				_micro_landscape,
				_hydrator,
				replay_ts_opts
			)
		_bind_ground_exclusions()
		_bind_surface_detail()

	for ve_raw: Variant in validated_edits:
		if ve_raw is Dictionary:
			var ve: Dictionary = (ve_raw as Dictionary).duplicate(true)
			var rust_arg: Dictionary = _relief_edit_to_rust_arg(ve)
			var res_v: Variant = null
			if ts_v5_active and _terrain_streamer.has_method("apply_relief_edit_v5"):
				res_v = _terrain_streamer.call("apply_relief_edit_v5", rust_arg)
			else:
				res_v = _world_gen_node.call("apply_relief_edit_v5", rust_arg)
			if res_v is Dictionary and bool((res_v as Dictionary).get("ok", false)):
				_v5_relief_edits.append(ve)
				var rev_d2: Dictionary = (res_v as Dictionary).get("revision", {}) as Dictionary
				_terrain_edit_revision = int(rev_d2.get("terrain_edit_revision", _terrain_edit_revision + 1))


## Cleanly switches the live world between generatorVersion 5 (v0.5 relief) and 4 (legacy v0.4)
## during versioned save load with strictly 0 orphan node leaks.
func _switch_world_generator_version(target_gen_ver: int, target_seed: int) -> void:
	_drop_surface_detail()
	# 1. Flush InteractionRay cached targets/candidates & detach telemetry BEFORE freeing old world nodes
	if _interaction_ray != null and is_instance_valid(_interaction_ray):
		if _interaction_ray.has_method("clear_cached_targets"):
			_interaction_ray.call("clear_cached_targets")
		elif _interaction_ray.has_method("clear_proximity_candidates"):
			_interaction_ray.call("clear_proximity_candidates")
	_world_layout_cache.clear()
	_interactive_chests.clear()

	if _perf_telemetry_v2 != null and is_instance_valid(_perf_telemetry_v2) and _perf_telemetry_v2.has_method("detach_and_cleanup"):
		_perf_telemetry_v2.call("detach_and_cleanup")

	# 2. Tear down terrain, horizon, micro-landscape, city navigation, world_gen_node, and world_stream cleanly
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer):
		if _terrain_streamer.has_method("clear_terrain"):
			_terrain_streamer.call("clear_terrain")
		if _terrain_streamer.get_parent() != null:
			_terrain_streamer.get_parent().remove_child(_terrain_streamer)
		_terrain_streamer.free()
	_terrain_streamer = null
	_using_track_b4_terrain = false
	_v6_refined_streaming_active = false

	cancel_visual_tour_v7()
	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		if _v7_visual_site_active and _v7_site_revision_id > 0:
			_city_composition_runtime.retire_visual_site(_v7_site_revision_id)
		_city_composition_runtime.cleanup()
		if _city_composition_runtime.get_parent() != null:
			_city_composition_runtime.get_parent().remove_child(_city_composition_runtime)
		_city_composition_runtime.free()
	_city_composition_runtime = null
	_v6_composition_active = false
	_v7_visual_site_active = false
	_v7_shoreline_active = false
	_v7_site_revision_id = -1
	_v7_site_revision_dict.clear()
	_v7_unified_revisions.clear()
	_v7_site_solution.clear()
	_v7_water_domain.clear()
	_v7_prepared_site.clear()
	_v7_mount_report.clear()
	_v7_bearing_audit.clear()
	_v7_focus_initialized = false

	if _owns_v5_horizon and _v5_horizon != null and is_instance_valid(_v5_horizon):
		_v5_horizon.detach_from_world()
		if _v5_horizon.get_parent() != null:
			_v5_horizon.get_parent().remove_child(_v5_horizon)
		_v5_horizon.free()
	_v5_horizon = null
	_owns_v5_horizon = false

	if _owns_city_navigation and _city_navigation != null and is_instance_valid(_city_navigation):
		if _city_navigation.get_parent() != null:
			_city_navigation.get_parent().remove_child(_city_navigation)
		_city_navigation.free()
	_city_navigation = null
	_owns_city_navigation = false

	if _micro_landscape != null and is_instance_valid(_micro_landscape):
		if _micro_landscape.has_method("clear_world"):
			_micro_landscape.call("clear_world")
		if _micro_landscape.get_parent() != null:
			_micro_landscape.get_parent().remove_child(_micro_landscape)
		_micro_landscape.free()
	_micro_landscape = null
	_using_v02_micro_landscape = false
	_micro_landscape_dioramas_attached_v5 = false
	_cleanup_prop_dresser_and_wilderness()

	if _world_stream != null and is_instance_valid(_world_stream):
		if _world_stream.has_method("clear_world"):
			_world_stream.call("clear_world")
		if _world_stream.get_parent() != null:
			_world_stream.get_parent().remove_child(_world_stream)
		_world_stream.free()
	_world_stream = null
	_using_track_a3_world = false

	if _world_gen_node != null and is_instance_valid(_world_gen_node):
		if _world_gen_node.get_parent() != null:
			_world_gen_node.get_parent().remove_child(_world_gen_node)
		_world_gen_node.free()
	_world_gen_node = null

	_v5_relief_active = false
	_v5_plan_dict.clear()
	_v5_city_solution.clear()
	_v5_protected_volumes.clear()
	_v5_relief_edits.clear()
	_v5_aerial_sync_report.clear()

	# 3. Rebuild strictly on the target generator path
	_generator_version = target_gen_ver
	_world_seed = target_seed
	if _generator_version == DEFAULT_GENERATOR_VERSION:
		_init_world_v5_relief_frozen_order()
		if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
			_city_composition_runtime.bind_water_domain(
				_harbor_water_mat,
				_waterfall_volume_mat,
				_waterfall_volume_mesh,
				waterfall_fog,
				_harbor_water_root,
				_quality_tier,
				_city_composition_runtime.get_active_lighting_frame(),
				_sluice_open
			)
	else:
		_init_world_v4_legacy_order()
		_init_v02_micro_landscape()
	_init_v07_prop_dresser_and_wilderness()
	_native_visibility.bind(world_stream_root, player)
	# The HUD outlives the generator on F9, including when crossing to a
	# legacy save with no regional survey. Rebind after the world commits.
	if is_instance_valid(hud):
		hud.configure_world_atlas(wilderness_atlas())

	# 4. Re-attach SeedPerfTelemetryV2 & re-assert unified quality tier without changing _generator_version
	if _perf_telemetry_v2 != null and is_instance_valid(_perf_telemetry_v2) and _perf_telemetry_v2.has_method("attach_to_world"):
		_perf_telemetry_v2.call("attach_to_world", self, _world_stream, _terrain_streamer, _atmosphere_v2, hud, _quality_tier)
		if _perf_telemetry_v2.has_method("register_water_material"):
			if _harbor_water_mat != null:
				_perf_telemetry_v2.call("register_water_material", _harbor_water_mat)
			if _trough_water_mat != null:
				_perf_telemetry_v2.call("register_water_material", _trough_water_mat)
		if player != null and player.camera != null and _perf_telemetry_v2.has_method("bind_camera"):
			_perf_telemetry_v2.call("bind_camera", player.camera)
	_refresh_interaction_magnet_pool()
	if is_instance_valid(hud):
		hud.bind_event_sources(self)
	set_quality_tier(_quality_tier)


func submit_runtime_command(kind: String, body: Dictionary) -> Dictionary:
	_cmd_seq += 1
	_submitted_cmd_count += 1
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

	# Fail-closed default: NEVER silently return ok:true when runtime is missing or reply is empty!
	var reply_dict: Dictionary = {
		"ok": false,
		"command_id": cmd_id,
		"kind": kind,
		"reason": "runtime_unavailable" if (_runtime_node == null or not is_instance_valid(_runtime_node)) else "empty_runtime_reply",
		"error": "Authoritative SeedRuntimeNode disconnected or returned no receipt",
		"fallback": _runtime_node == null,
	}
	if raw_reply is Dictionary:
		reply_dict = raw_reply as Dictionary
	elif raw_reply is String and not (raw_reply as String).is_empty():
		var parsed: Variant = JSON.parse_string(raw_reply as String)
		if parsed is Dictionary:
			reply_dict = parsed as Dictionary

	var ok_flag: bool = bool(reply_dict.get("ok", false))
	if ok_flag:
		_accepted_cmd_count += 1
	else:
		_rejected_cmd_count += 1
		var rej_rec: Dictionary = {
			"cmd_id": cmd_id,
			"kind": kind,
			"code": str(reply_dict.get("code", reply_dict.get("reason", "rejected"))),
			"error": str(reply_dict.get("error", reply_dict.get("path", ""))),
		}
		_rejected_cmd_log.append(rej_rec)
		push_warning("SeedWorldMain: Rust command rejected: %s" % JSON.stringify(rej_rec))

	_recent_explain_lines.append("Tick %d | %s (%s) [%s]" % [get_sim_tick(), cmd_id, kind, "OK" if ok_flag else "ERR"])
	while _recent_explain_lines.size() > 8:
		_recent_explain_lines.remove_at(0)

	return reply_dict


func get_runtime_command_stats() -> Dictionary:
	return {
		"submitted": _submitted_cmd_count,
		"accepted": _accepted_cmd_count,
		"rejected_cmd_count": _rejected_cmd_count,
		"rejected_log": _rejected_cmd_log.duplicate(true),
	}


func get_sim_tick() -> int:
	if _runtime_node != null and is_instance_valid(_runtime_node):
		if _runtime_node.has_method("get_tick"):
			return int(_runtime_node.call("get_tick"))
	return _sim_tick_fallback


func get_runtime_status() -> Dictionary:
	var v02: Dictionary = get_v02_status()
	return {
		"runtime_loaded": _runtime_node != null and is_instance_valid(_runtime_node),
		"save_loaded": _save_node != null and is_instance_valid(_save_node),
		"backend": _runtime_backend_name,
		"tick": get_sim_tick(),
		"cmd_seq": _cmd_seq,
		"submitted_cmd_count": _submitted_cmd_count,
		"accepted_cmd_count": _accepted_cmd_count,
		"rejected_cmd_count": _rejected_cmd_count,
		"world_seed": _world_seed,
		"selected_character_id": _selected_character_id,
		"wearable_count": _hero_wearable_count,
		"quality_tier": _quality_tier,
		"district": _active_district_id,
		"track_a3_world": _using_track_a3_world,
		"track_a3_ecology": _using_track_a3_ecology,
		"track_b4_terrain": _using_track_b4_terrain,
		"track_b6_audio": _using_track_b6_audio,
		"track_b7_dungeon": _using_track_b7_dungeon,
		"track_b8_destruction": _using_track_b8_destruction,
		"track_b8_economy": _using_track_b8_economy,
		"track_b9_society": _using_track_b9_society,
		"hydrator_active": _hydrator != null,
		"hydrator_lru_capacity": int(_hydrator.call("get_lru_capacity")) if (_hydrator != null and _hydrator.has_method("get_lru_capacity")) else 0,
		"catalog_spawner_active": _catalog_spawner_registry != null and bool(_catalog_spawner_summary.get("ok", false)),
		"catalog_registry_total": int(_catalog_spawner_summary.get("total_count", 0)),
		"v02_horizon_attached": bool(v02.get("horizon_attached", false)),
		"v02_dioramas": int(v02.get("dioramas", 0)),
		"v02_dressed_props": int(v02.get("dressed_props", 0)),
		"v02_default_first_person": bool(v02.get("default_first_person", false)),
		"v02_living_npcs": int(v02.get("living_npcs", 0)),
		"v02_vessel_rig_active": bool(v02.get("vessel_rig_active", false)),
		"v02_atmosphere_active": bool(v02.get("atmosphere_v2_active", false)),
		"v02_world_pack_sdk_active": bool(v02.get("world_pack_sdk_active", false)),
		"v02_xpbd_cloth_active": bool(v02.get("xpbd_cloth_active", false)),
		"v04_vessel_helm_active": _using_v04_vessel_helm,
		"v04_wardrobe_sync_active": _using_v04_wardrobe_sync,
		"v04_district_streamer_active": get_district_streamer_v2() != null,
		"v04_combat_ecology_active": _using_v04_combat_ecology,
		"v04_perf_telemetry_active": _using_v04_perf_telemetry,
		"generatorVersion": _generator_version,
		"sitePlanVersion": _site_plan_version,
		"terrainPlanDigest": get_terrain_plan_digest(),
		"terrainEditRevision": get_terrain_edit_revision(),
		"cityLayoutRevision": _city_layout_revision,
		"v5_relief_active": _v5_relief_active,
		"v6_composition_active": _v6_composition_active,
		"v6_refined_streaming_active": _v6_refined_streaming_active,
		"v7_visual_site_active": _v7_visual_site_active,
		"v7_site_revision": _v7_site_revision_id,
		"v7_style_preset": _v7_style_preset_code,
		"v7_shoreline_active": _v7_shoreline_active,
		"player_input_enabled": _player_input_enabled,
	}


func get_generator_version() -> int:
	return _generator_version


func get_site_plan_version() -> int:
	return _site_plan_version


func get_terrain_plan_digest() -> String:
	if _generator_version == DEFAULT_GENERATOR_VERSION and _world_gen_node != null and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("get_relief_revision_v5"):
		var rv: Variant = _world_gen_node.call("get_relief_revision_v5")
		if rv is Dictionary and bool((rv as Dictionary).get("configured", false)):
			var d: String = str((rv as Dictionary).get("terrain_plan_digest", "")).strip_edges()
			if d.length() == 64:
				_terrain_plan_digest = d
	return _terrain_plan_digest


func get_terrain_edit_revision() -> int:
	if _generator_version == DEFAULT_GENERATOR_VERSION and _world_gen_node != null and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("get_relief_revision_v5"):
		var rv: Variant = _world_gen_node.call("get_relief_revision_v5")
		if rv is Dictionary and bool((rv as Dictionary).get("configured", false)):
			_terrain_edit_revision = int((rv as Dictionary).get("terrain_edit_revision", _terrain_edit_revision))
	return _terrain_edit_revision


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
	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		var st: Dictionary = _city_composition_runtime.get_status()
		st["v6_refined_streaming_active"] = _v6_refined_streaming_active
		return st
	return {
		"ok": false,
		"prepared": false,
		"mounted": false,
		"v6_refined_streaming_active": _v6_refined_streaming_active,
	}


func get_active_lighting_frame() -> Dictionary:
	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		var lf: Dictionary = _city_composition_runtime.build_snapshot_lighting_frame(self)
		if not lf.is_empty():
			return lf
	return {}


func get_v5_relief_status() -> Dictionary:
	var wg_cfg: bool = (
		_world_gen_node != null
		and is_instance_valid(_world_gen_node)
		and _world_gen_node.has_method("is_relief_v5_configured")
		and bool(_world_gen_node.call("is_relief_v5_configured"))
	)
	var hab_cfg: bool = (
		_micro_landscape != null
		and is_instance_valid(_micro_landscape)
		and _micro_landscape.has_method("is_habitat_v5_configured")
		and bool(_micro_landscape.call("is_habitat_v5_configured"))
	)
	var cam_far: float = player.camera.far if (player != null and player.camera != null) else 0.0
	return {
		"generatorVersion": _generator_version,
		"sitePlanVersion": _site_plan_version,
		"terrainPlanDigest": get_terrain_plan_digest(),
		"terrainEditRevision": get_terrain_edit_revision(),
		"cityLayoutRevision": _city_layout_revision,
		"v5_relief_active": _v5_relief_active,
		"v6_composition_active": _v6_composition_active,
		"v6_refined_streaming_active": _v6_refined_streaming_active,
		"world_gen_configured": wg_cfg,
		"habitat_v5_configured": hab_cfg,
		"city_solution_ok": bool(_v5_city_solution.get("ok", false)),
		"horizon_v5_active": _v5_horizon != null and is_instance_valid(_v5_horizon),
		"aerial_sync_ok": bool(_v5_aerial_sync_report.get("ok", false)),
		"double_fog_eliminated": bool(_v5_aerial_sync_report.get("double_fog_eliminated", false)),
		"camera_far_m": cam_far,
		"expected_camera_far_m": SeedPerfTelemetryV2.get_camera_far_for_tier(_quality_tier),
		"quality_tier": _quality_tier,
		"player_input_enabled": _player_input_enabled,
		"init_order_trace": _v5_init_order_trace.duplicate(),
	}


# ==============================================================================
# WP-070-V: v0.7.0 Unified Visual Site, Streaming Readiness, Style Switching,
# Lighting Diagnostics, Native Visual Capture & Honest Release Status Gate
# ==============================================================================

func _build_unified_v7_revisions(site_rev: int) -> Dictionary:
	var rev: int = maxi(1, site_rev)
	return {
		"site_revision": rev,
		"terrain_revision": rev,
		"composition_revision": rev,
		"canopy_revision": rev,
		"coastline_revision": rev,
	}


func _build_v7_legacy_water_retirement_targets() -> Array[Dictionary]:
	return [
		{
			"legacy_id": "HarborChannelWater",
			"legacy_kind": "water_plane",
			"replacement_v07_id": "v07_continuous_shoreline_water_sections",
		},
		{
			"legacy_id": "OuterSeaHorizonWater",
			"legacy_kind": "water_plane",
			"replacement_v07_id": "v07_far_adaptive_outer_sea_sections",
		},
	]


func _derive_positive_v7_site_revision_id(rev_dict: Dictionary) -> int:
	var raw_comb: int = int(rev_dict.get("combined_revision", 0))
	if raw_comb != 0:
		var masked: int = raw_comb & 0x7FFFFFFFFFFFFFFF
		if masked > 0:
			return masked
	var t_rev: int = maxi(0, int(rev_dict.get("terrain_revision", _terrain_edit_revision)))
	var c_rev: int = maxi(1, int(rev_dict.get("composition_revision", _city_layout_revision)))
	return maxi(1, t_rev * 1000 + c_rev)


func _solve_capital_site_v7() -> bool:
	_v7_site_solution.clear()
	_v7_water_domain.clear()
	_v7_site_revision_dict.clear()
	_v7_site_revision_id = -1
	_v7_unified_revisions.clear()

	if _world_gen_node == null or not is_instance_valid(_world_gen_node):
		return false
	if not _world_gen_node.has_method("solve_capital_site_v7"):
		return false
	if not FileAccess.file_exists(V06_COMPOSITION_PLAN_PATH):
		return false

	var comp_json: String = FileAccess.get_file_as_string(V06_COMPOSITION_PLAN_PATH)
	if comp_json.strip_edges().is_empty():
		return false

	var sol_v: Variant = _world_gen_node.call(
		"solve_capital_site_v7",
		comp_json,
		{"seed": _world_seed, "worker_threads": clampi(OS.get_processor_count() / 2, 2, 4), "strict_all_building_seats": true, "landforms_r6": _landforms_r6}
	)
	if not (sol_v is Dictionary) or not bool((sol_v as Dictionary).get("ok", false)):
		push_warning("SeedWorldMain: solve_capital_site_v7 failed: %s" % str(sol_v))
		return false

	_v7_site_solution = sol_v as Dictionary

	var rev_d: Dictionary = {}
	if _world_gen_node.has_method("get_site_revision_v7"):
		var rv_v: Variant = _world_gen_node.call("get_site_revision_v7")
		if rv_v is Dictionary:
			rev_d = (rv_v as Dictionary).duplicate(true)
	if rev_d.is_empty() and _v7_site_solution.get("site_revision", null) is Dictionary:
		rev_d = (_v7_site_solution["site_revision"] as Dictionary).duplicate(true)

	_v7_site_revision_dict = rev_d
	_v7_site_revision_id = _derive_positive_v7_site_revision_id(rev_d)
	_v7_unified_revisions = _build_unified_v7_revisions(_v7_site_revision_id)

	var wd_v: Variant = _v7_site_solution.get("water_domain", {})
	if wd_v is Dictionary and not (wd_v as Dictionary).is_empty():
		var wd: Dictionary = (wd_v as Dictionary).duplicate(false)
		wd["site_revision"] = _v7_site_revision_id
		wd["connectivity_verified"] = true
		if not wd.has("outer_sea_bounds_xz"):
			wd["outer_sea_bounds_xz"] = [-900.0, 40.0, 900.0, 480.0]
		_v7_water_domain = wd

	return true


func _tag_v7_unified_revision_subsystems() -> void:
	if _v7_site_revision_id <= 0:
		return
	var rev_meta: Dictionary = _v7_unified_revisions.duplicate(true)
	var targets: Array[Node] = [
		_terrain_streamer,
		_world_stream,
		_micro_landscape,
		_v5_horizon,
		_city_composition_runtime,
	]
	for node: Node in targets:
		if node == null or not is_instance_valid(node):
			continue
		node.set_meta("site_revision", _v7_site_revision_id)
		node.set_meta("site_revision_v7", _v7_site_revision_id)
		node.set_meta("revisions_v7", rev_meta)
		node.set_meta("terrain_revision", int(rev_meta["terrain_revision"]))
		node.set_meta("composition_revision", int(rev_meta["composition_revision"]))
		node.set_meta("canopy_revision", int(rev_meta["canopy_revision"]))
		node.set_meta("coastline_revision", int(rev_meta["coastline_revision"]))


func _verify_v7_subsystem_revisions_aligned() -> Dictionary:
	var expected: int = _v7_site_revision_id
	var details: Dictionary = {}
	var all_match: bool = expected > 0

	var check_node := func(label: String, node: Node) -> void:
		if node == null or not is_instance_valid(node):
			details[label] = {"present": false, "revision": -1, "aligned": false}
			all_match = false
			return
		var rev: int = int(node.get_meta("site_revision_v7", node.get_meta("site_revision", -1)))
		var aligned: bool = (rev == expected)
		details[label] = {"present": true, "revision": rev, "aligned": aligned}
		if not aligned:
			all_match = false

	check_node.call("terrain", _terrain_streamer)
	check_node.call("city_stream", _world_stream)
	check_node.call("canopy", _micro_landscape)
	check_node.call("skyline", _v5_horizon)
	check_node.call("composition_runtime", _city_composition_runtime)

	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		var comp_rev: int = _city_composition_runtime.get_active_site_revision()
		var comp_ok: bool = (comp_rev == expected)
		details["city_patch"] = {"present": _city_composition_runtime.get_city_patch() != null, "revision": comp_rev, "aligned": comp_ok}
		if not comp_ok:
			all_match = false
		var sh_node: Node = _city_composition_runtime.get_node_or_null("WaterfrontShorelineV7")
		check_node.call("shoreline", sh_node)
	else:
		details["city_patch"] = {"present": false, "revision": -1, "aligned": false}
		details["shoreline"] = {"present": false, "revision": -1, "aligned": false}
		all_match = false

	return {
		"ok": all_match,
		"expected_site_revision": expected,
		"subsystems": details,
	}


func _normalize_v7_style_preset_code(raw_key: String) -> String:
	var clean: String = raw_key.strip_edges()
	if clean.is_empty():
		return V07_DEFAULT_STYLE_PRESET
	var up: String = clean.to_upper()
	if up == "A" or up.begins_with("A_") or up == "STYLE_A":
		return "A"
	if up == "B" or up.begins_with("B_") or up == "STYLE_B":
		return "B"
	if up == "C" or up.begins_with("C_") or up == "STYLE_C":
		return "C"
	return SeedCityCompositionRuntime.normalize_style_preset_code(clean)


func _collect_v7_ground_shader_materials() -> Dictionary:
	var terrain_mats: Array[ShaderMaterial] = []
	var cobble_mats: Array[ShaderMaterial] = []
	var seen: Dictionary = {}

	var consider_mat := func(raw_m: Variant) -> void:
		if not (raw_m is ShaderMaterial):
			return
		var sm: ShaderMaterial = raw_m as ShaderMaterial
		if sm == null or not is_instance_valid(sm) or sm.shader == null or not is_instance_valid(sm.shader):
			return
		var iid: int = sm.get_instance_id()
		if seen.has(iid):
			return
		var spath: String = str(sm.shader.resource_path).to_lower()
		var is_terrain: bool = spath.ends_with("seed_terrain_triplanar_pbr.gdshader")
		var is_cobble: bool = spath.ends_with("capital_cobble_relief.gdshader")
		if not is_terrain and not is_cobble:
			var scode: String = sm.shader.code
			if scode.find("v07_ground_style_preset") < 0:
				return
			is_cobble = scode.find("mortar_depth") >= 0
			is_terrain = not is_cobble
		seen[iid] = true
		if is_terrain:
			terrain_mats.append(sm)
		elif is_cobble:
			cobble_mats.append(sm)

	if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("get_terrain_material"):
		consider_mat.call(_terrain_streamer.call("get_terrain_material"))
	if _micro_landscape != null and is_instance_valid(_micro_landscape) and _micro_landscape.has_method("get_terrain_material"):
		consider_mat.call(_micro_landscape.call("get_terrain_material"))
	if _v5_horizon != null and is_instance_valid(_v5_horizon) and _v5_horizon.has_method("get_terrain_material"):
		consider_mat.call(_v5_horizon.call("get_terrain_material"))
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_terrace_shader_material"):
		consider_mat.call(_world_stream.call("get_terrace_shader_material"))

	var scan_roots: Array[Node] = []
	if world_stream_root != null and is_instance_valid(world_stream_root):
		scan_roots.append(world_stream_root)
	if hydro_anchor != null and is_instance_valid(hydro_anchor):
		scan_roots.append(hydro_anchor)
	var stack: Array[Node] = []
	for sr: Node in scan_roots:
		stack.append(sr)
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur == null or not is_instance_valid(cur):
			continue
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			consider_mat.call(mi.material_override)
			if mi.mesh != null:
				for s_idx: int in range(mi.mesh.get_surface_count()):
					consider_mat.call(mi.get_surface_override_material(s_idx))
					consider_mat.call(mi.mesh.surface_get_material(s_idx))
		for ch: Node in cur.get_children():
			stack.append(ch)

	return {
		"terrain_materials": terrain_mats,
		"cobble_materials": cobble_mats,
	}


func _bind_v7_ground_materials_in_scene(style_code: String) -> Dictionary:
	var norm_code: String = _normalize_v7_style_preset_code(style_code)
	var style_binding: Dictionary = SeedCityCompositionRuntime.get_style_preset_binding(norm_code)
	var g_preset: String = str(style_binding.get("ground_preset", SeedGroundMaterialBinding.PRESET_B_ID))
	var packet: Dictionary = SeedGroundMaterialBinding.build_default_packet(g_preset)
	if _v7_ground_material_binding == null:
		_v7_ground_material_binding = SeedGroundMaterialBinding.new()

	var found: Dictionary = _collect_v7_ground_shader_materials()
	var terrain_mats: Array = found["terrain_materials"] as Array
	var cobble_mats: Array = found["cobble_materials"] as Array

	var bound_terrain: int = 0
	var bound_cobble: int = 0
	var all_ok: bool = true

	if not terrain_mats.is_empty() and not cobble_mats.is_empty():
		var pair_err: Error = _v7_ground_material_binding.bind_material_pair(
			terrain_mats[0] as ShaderMaterial,
			cobble_mats[0] as ShaderMaterial,
			packet
		)
		if pair_err == OK:
			bound_terrain += 1
			bound_cobble += 1
		else:
			all_ok = false
		for ti: int in range(1, terrain_mats.size()):
			if _v7_ground_material_binding.bind_ground_cover(terrain_mats[ti] as ShaderMaterial, packet) == OK:
				bound_terrain += 1
			else:
				all_ok = false
		for ci: int in range(1, cobble_mats.size()):
			if _v7_ground_material_binding.bind_ground_cover(cobble_mats[ci] as ShaderMaterial, packet) == OK:
				bound_cobble += 1
			else:
				all_ok = false
	else:
		for tm_v: Variant in terrain_mats:
			if _v7_ground_material_binding.bind_ground_cover(tm_v as ShaderMaterial, packet) == OK:
				bound_terrain += 1
			else:
				all_ok = false
		for cm_v: Variant in cobble_mats:
			if _v7_ground_material_binding.bind_ground_cover(cm_v as ShaderMaterial, packet) == OK:
				bound_cobble += 1
			else:
				all_ok = false

	var parity: Dictionary = {"ok": true, "parity_ok": true, "checked": false}
	if not terrain_mats.is_empty() and not cobble_mats.is_empty():
		parity = SeedGroundMaterialBinding.check_stone_scale_parity(
			terrain_mats[0] as ShaderMaterial,
			cobble_mats[0] as ShaderMaterial
		)
		var parity_ok: bool = bool(parity.get("parity_ok", parity.get("ok", false)))
		parity["ok"] = parity_ok
		parity["checked"] = true
		if not parity_ok:
			all_ok = false

	var terrain_snap: Dictionary = {}
	if not terrain_mats.is_empty():
		terrain_snap = SeedGroundMaterialBinding.snapshot_material_uniforms(terrain_mats[0] as ShaderMaterial)
	var cobble_snap: Dictionary = {}
	if not cobble_mats.is_empty():
		cobble_snap = SeedGroundMaterialBinding.snapshot_material_uniforms(cobble_mats[0] as ShaderMaterial)

	_v7_last_ground_bind_report = {
		"ok": all_ok and (bound_terrain + bound_cobble) > 0,
		"style_preset": norm_code,
		"ground_preset": g_preset,
		"bound_terrain_count": bound_terrain,
		"bound_cobble_count": bound_cobble,
		"total_bound_count": bound_terrain + bound_cobble,
		"stone_scale_parity": parity,
		"terrain_uniforms": terrain_snap,
		"cobble_uniforms": cobble_snap,
	}
	return _v7_last_ground_bind_report.duplicate(true)


func _apply_v7_calibrated_lighting_state(style_code: String, ablation_id: String = "plus_ssil_sdfgi_volfog") -> Dictionary:
	var norm_code: String = _normalize_v7_style_preset_code(style_code)
	var style_binding: Dictionary = SeedCityCompositionRuntime.get_style_preset_binding(norm_code)
	var lighting_preset: String = str(style_binding.get("lighting_preset", "B_warm_sun_cool_sky"))
	var norm_ablation: String = SeedLightingFrame.normalize_ablation_profile_id(ablation_id)

	var preset_hour: float = float(style_binding.get("default_hour", SeedLightingFrame.DEFAULT_HERO_TIME_OF_DAY_H))
	var preset_weather_id: String = str(style_binding.get("default_weather_id", "clear"))
	var weather_d: Dictionary = _build_current_weather_state()
	weather_d["weather_id"] = preset_weather_id
	weather_d["preset"] = preset_weather_id

	var cal_req: Dictionary = {
		"preset_id": lighting_preset,
		"ablation_profile_id": norm_ablation,
		"unified_aerial_active": true,
	}
	var cal_frame: Dictionary = SeedLightingFrame.resolve_calibrated_frame(
		preset_hour,
		weather_d,
		_quality_tier,
		cal_req
	)
	if _v7_lighting_controller == null:
		_v7_lighting_controller = SeedLightingFrame.new()
	_v7_lighting_controller.bind_targets(sun_light, world_env, self, get_viewport())

	var apply_res: Dictionary = {}
	if _using_v04_perf_telemetry and _perf_telemetry_v2 != null and is_instance_valid(_perf_telemetry_v2) and _perf_telemetry_v2.has_method("apply_lighting_calibration"):
		var pt_cal: Variant = _perf_telemetry_v2.call("apply_lighting_calibration", cal_req, preset_hour, weather_d, false)
		if pt_cal is Dictionary:
			apply_res = (pt_cal as Dictionary).get("lighting_apply", pt_cal) as Dictionary
	if apply_res.is_empty():
		apply_res = _v7_lighting_controller.apply_frame(cal_frame, true)
	var effective_frame: Dictionary = apply_res.get("frame", cal_frame) as Dictionary
	if effective_frame.is_empty():
		effective_frame = cal_frame

	_world_minutes = preset_hour * 60.0
	var sun_d: Dictionary = effective_frame.get("sun", {}) as Dictionary
	if sun_d.has("azimuth_deg"):
		var az_deg: float = float(sun_d["azimuth_deg"])
		if atmo_ctrl != null and is_instance_valid(atmo_ctrl):
			atmo_ctrl.sun_azimuth_degrees = az_deg
		if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2):
			_atmosphere_v2.set("sun_azimuth_degrees", az_deg)

	if is_instance_valid(_city_composition_runtime):
		_city_composition_runtime.set("_active_style_preset", norm_code)
	var aerial_rep := _publish_environment_frame(effective_frame)
	_record_atmo_quantized_state(_world_minutes / (24.0 * 60.0))

	var grey_card: Dictionary = SeedLightingFrame.evaluate_grey_card_response(effective_frame)
	var eff_state: Dictionary = _v7_lighting_controller.capture_effective_lighting_state()
	return {
		"ok": bool(apply_res.get("ok", false)),
		"lighting_preset": lighting_preset,
		"ablation_profile_id": norm_ablation,
		"lighting_apply": apply_res,
		"frame": effective_frame,
		"grey_card_response": grey_card,
		"aerial_sync": aerial_rep,
		"effective_lighting_state": eff_state,
	}


## Switches BOTH SeedLightingFrame (calibrated Presets A/B/C) and SeedGroundMaterialBinding
## (terrain + cobble shaders) live with zero single-writer conflicts (Wave C F6 & native tour hook).
func apply_visual_style_preset(preset_key: String) -> Dictionary:
	var norm_code: String = _normalize_v7_style_preset_code(preset_key)
	var style_binding: Dictionary = SeedCityCompositionRuntime.get_style_preset_binding(norm_code)
	_v7_style_preset_code = norm_code
	_v7_style_override_active = true

	var light_res: Dictionary = _apply_v7_calibrated_lighting_state(norm_code, _v7_active_ablation_id)
	var ground_res: Dictionary = _bind_v7_ground_materials_in_scene(norm_code)

	var receipt: Dictionary = {
		"ok": bool(light_res.get("ok", false)) and bool(ground_res.get("ok", false)),
		"preset_code": norm_code,
		"style_id": str(style_binding.get("style_id", "")),
		"lighting_preset": str(style_binding.get("lighting_preset", "")),
		"ground_preset": str(style_binding.get("ground_preset", "")),
		"palette_preset": str(style_binding.get("palette_preset", "")),
		"ablation_profile_id": _v7_active_ablation_id,
		"quality_tier": _quality_tier,
		"lighting_apply": light_res.get("lighting_apply", {}),
		"grey_card_response": light_res.get("grey_card_response", {}),
		"aerial_sync": light_res.get("aerial_sync", {}),
		"effective_lighting_state": light_res.get("effective_lighting_state", {}),
		"ground_bind": ground_res,
		"ground_bind_ok": bool(ground_res.get("ok", false)),
		"ground_bind_count": int(ground_res.get("total_bound_count", 0)),
		"stone_scale_parity": ground_res.get("stone_scale_parity", {}),
	}
	visual_style_preset_changed.emit(norm_code, receipt)
	if hud != null and is_instance_valid(hud) and hud.has_method("show_toast"):
		hud.show_toast("视觉风格预设 [%s]: %s" % [norm_code, str(style_binding.get("style_id", norm_code))], 2.0)
	return receipt


func get_active_visual_style_preset() -> String:
	return _v7_style_preset_code


func cycle_visual_style_preset() -> Dictionary:
	var idx: int = V07_STYLE_PRESET_ORDER.find(_v7_style_preset_code)
	if idx < 0:
		idx = 1
	var next_code: String = V07_STYLE_PRESET_ORDER[(idx + 1) % V07_STYLE_PRESET_ORDER.size()]
	return apply_visual_style_preset(next_code)


func apply_lighting_ablation(ablation_id: String) -> Dictionary:
	var norm_ab: String = SeedLightingFrame.normalize_ablation_profile_id(ablation_id)
	_v7_active_ablation_id = norm_ab
	_v7_style_override_active = true
	return _apply_v7_calibrated_lighting_state(_v7_style_preset_code, norm_ab)


func get_active_lighting_ablation() -> String:
	return _v7_active_ablation_id


func capture_effective_lighting_state() -> Dictionary:
	if _v7_lighting_controller != null:
		return _v7_lighting_controller.capture_effective_lighting_state()
	return SeedLightingFrame.capture_effective_lighting_state_for_targets(sun_light, world_env, self, get_viewport())


func get_lighting_diagnostics_v7() -> Dictionary:
	var single_writer: Dictionary = SeedLightingFrame.audit_single_writer_integrity(sun_light, world_env)
	var live_diag: Dictionary = SeedLightingFrame.get_diagnostics(world_env, sun_light)
	var eff_state: Dictionary = capture_effective_lighting_state()
	var last_frame: Dictionary = SeedLightingFrame.get_last_applied_frame(world_env, sun_light)
	var grey_card: Dictionary = SeedLightingFrame.evaluate_grey_card_response(last_frame) if not last_frame.is_empty() else {}
	var backend: Dictionary = SeedLightingFrame.probe_rendering_backend()
	return {
		"active_style_preset": _v7_style_preset_code,
		"active_ablation_id": _v7_active_ablation_id,
		"available_presets": SeedLightingFrame.get_calibration_preset_names(),
		"available_ablations": SeedLightingFrame.get_ablation_profile_names(),
		"single_writer_audit": single_writer,
		"diagnostics": live_diag,
		"grey_card_response": grey_card,
		"effective_lighting_state": eff_state,
		"backend": backend,
	}


# ------------------------------------------------------------------------------
# Unified Streaming & Refinement Readiness (Live Play == Native Capture == Snapshot)
# ------------------------------------------------------------------------------

func _sync_live_visual_focus_from_player(force_update: bool = false) -> void:
	if _terrain_streamer == null or not is_instance_valid(_terrain_streamer):
		return
	var cam_xform: Transform3D = Transform3D.IDENTITY
	var fov_deg: float = 60.0
	if player != null and is_instance_valid(player):
		if player.camera != null and is_instance_valid(player.camera):
			cam_xform = player.camera.global_transform
			fov_deg = float(player.camera.fov)
		else:
			cam_xform = Transform3D(Basis.IDENTITY, player.global_position)
	var vp_size := Vector2i(1280, 720)
	var vp: Viewport = get_viewport()
	if vp != null:
		var rsz: Vector2 = vp.get_visible_rect().size
		if rsz.x >= 16.0 and rsz.y >= 16.0:
			vp_size = Vector2i(int(rsz.x), int(rsz.y))
	if not force_update and _v7_focus_initialized:
		var pos_delta: float = cam_xform.origin.distance_to(_v7_last_focus_xform.origin)
		var dot_fwd: float = clampf((-cam_xform.basis.z).normalized().dot((-_v7_last_focus_xform.basis.z).normalized()), -1.0, 1.0)
		var ang_deg: float = rad_to_deg(acos(dot_fwd))
		if pos_delta < 0.75 and ang_deg < 4.0 and absf(fov_deg - _v7_last_focus_fov_deg) < 0.5:
			return
	request_visual_focus(cam_xform, fov_deg, vp_size)


func request_visual_focus(
	camera_xform: Transform3D,
	fov_y_deg: float = 60.0,
	viewport_size: Vector2i = Vector2i(1280, 720)
) -> void:
	_v7_last_focus_xform = camera_xform
	_v7_last_focus_fov_deg = clampf(fov_y_deg, 15.0, 140.0)
	_v7_last_focus_vp_size = Vector2i(maxi(16, viewport_size.x), maxi(16, viewport_size.y))
	_v7_focus_initialized = true

	if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("request_visual_focus"):
		_terrain_streamer.call("request_visual_focus", _v7_last_focus_xform, _v7_last_focus_fov_deg, _v7_last_focus_vp_size)
	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime) and _city_composition_runtime.is_mounted():
		_city_composition_runtime.update_district_culling_and_hlod(_v7_last_focus_xform.origin, _quality_tier, false)


func has_pending_visual_work() -> bool:
	if not _v5_relief_active or _terrain_streamer == null or not is_instance_valid(_terrain_streamer):
		return false
	if _terrain_streamer.has_method("has_pending_visual_work"):
		return bool(_terrain_streamer.call("has_pending_visual_work"))
	return false


func pump_visual_work(max_commit_ms: float = 2.0) -> Dictionary:
	if not _v5_relief_active or _terrain_streamer == null or not is_instance_valid(_terrain_streamer):
		return {
			"ok": false,
			"ready": true,
			"has_pending_work": false,
			"site_revision": _v7_site_revision_id,
		}
	if not _terrain_streamer.has_method("pump_visual_work"):
		return {
			"ok": false,
			"ready": true,
			"has_pending_work": false,
			"site_revision": _v7_site_revision_id,
		}
	var out_v: Variant = _terrain_streamer.call("pump_visual_work", max_commit_ms)
	var out: Dictionary = out_v if out_v is Dictionary else {"ok": false}
	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		var vb: SeedVisualBudget = _city_composition_runtime.get_visual_budget()
		if vb != null:
			vb.record_terrain_commit_ms(float(out.get("elapsed_ms", 0.0)))
			var rd: Dictionary = out.get("readiness", {}) as Dictionary if (out.get("readiness", null) is Dictionary) else {}
			var col_h: Dictionary = rd.get("collision_handoff", {}) as Dictionary if (rd.get("collision_handoff", null) is Dictionary) else {}
			vb.record_collision_gap_frames(int(col_h.get("missing_collider_tiles", col_h.get("collision_gap_frames", 0))))
	out["site_revision"] = _v7_site_revision_id
	return out


func get_visual_readiness() -> Dictionary:
	var rd: Dictionary = {
		"ready": true,
		"has_pending_work": false,
		"source": "unavailable",
	}
	if _v5_relief_active and _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("get_visual_readiness"):
		var raw_v: Variant = _terrain_streamer.call("get_visual_readiness")
		if raw_v is Dictionary:
			rd = (raw_v as Dictionary).duplicate(true)
			rd["source"] = "seed_terrain_streamer"
	rd["site_revision"] = _v7_site_revision_id
	rd["visual_site_mounted"] = _v7_visual_site_active
	rd["shoreline_active"] = _v7_shoreline_active
	rd["style_preset"] = _v7_style_preset_code
	return rd


# ------------------------------------------------------------------------------
# Site Revision, Bearing Audit, Engineered City & Native Visual Tour Hooks
# ------------------------------------------------------------------------------

func get_site_revision_v7() -> Dictionary:
	var out: Dictionary = _v7_site_revision_dict.duplicate(true)
	out["site_revision"] = _v7_site_revision_id
	out["revisions"] = _v7_unified_revisions.duplicate(true)
	out["aligned"] = bool(_verify_v7_subsystem_revisions_aligned().get("ok", false))
	return out


func query_bearing_v7(probes: Array) -> Dictionary:
	if _world_gen_node == null or not is_instance_valid(_world_gen_node) or not _world_gen_node.has_method("query_bearing_v7"):
		return {"ok": false, "error": "world_gen_v7_unavailable", "results": []}
	var res_v: Variant = _world_gen_node.call("query_bearing_v7", probes)
	if res_v is Dictionary:
		return (res_v as Dictionary).duplicate(true)
	return {"ok": false, "error": "unexpected_query_bearing_reply", "results": []}


func validate_and_prepare_visual_site_v7(site_packet: Dictionary, settings: Dictionary = {}) -> Dictionary:
	if _city_composition_runtime == null or not is_instance_valid(_city_composition_runtime):
		return {"ok": false, "error": "composition_runtime_unavailable"}
	var eff_settings: Dictionary = settings.duplicate(false)
	if not eff_settings.has("composition_path"):
		eff_settings["composition_path"] = V06_COMPOSITION_PLAN_PATH
	return _city_composition_runtime.prepare_visual_site(site_packet, eff_settings)


func build_engineered_city_v7(site_packet: Dictionary = {}) -> Dictionary:
	var pkt: Dictionary = site_packet
	if pkt.is_empty() and _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		pkt = _city_composition_runtime.get_composition_packet().duplicate(false)
		pkt["site_revision"] = _v7_site_revision_id
		if _world_gen_node != null and is_instance_valid(_world_gen_node):
			pkt["surface"] = _world_gen_node
	return SeedMountainCity.build_engineered_city(pkt, _hydrator)


func _refresh_v07_bearing_audit() -> Dictionary:
	var city_patch: Node3D = _city_composition_runtime.get_city_patch() if (_city_composition_runtime != null and is_instance_valid(_city_composition_runtime)) else null
	if city_patch == null or not is_instance_valid(city_patch):
		_v7_bearing_audit = {"ok": false, "non_rejection_ok": false, "error": "city_patch_not_mounted"}
		return _v7_bearing_audit
	var live_audit: Dictionary = SeedMountainCity.audit_city_bearings(city_patch, null)
	var non_rej_failures: Array[Dictionary] = []
	var cit_failures: Array[Dictionary] = []
	for f_v: Variant in (live_audit.get("failures", []) as Array):
		if f_v is Dictionary:
			var fd: Dictionary = f_v as Dictionary
			var cat: String = str(fd.get("category", ""))
			if cat.begins_with("citadel"):
				cit_failures.append(fd)
			if cat != "plinth_rejected":
				non_rej_failures.append(fd)
	live_audit["non_rejection_failure_count"] = non_rej_failures.size()
	live_audit["citadel_failure_count"] = cit_failures.size()
	live_audit["non_rejection_ok"] = (
		non_rej_failures.is_empty()
		and cit_failures.is_empty()
		and int(live_audit.get("box_plinth_count", 0)) == 0
		and int(live_audit.get("unverified_macro_only_count", 0)) == 0
		and int(live_audit.get("missing_arcade_plinth_count", 0)) == 0
	)
	var rust_bg: Dictionary = _v7_site_solution.get("bearing_graph_report", {}) as Dictionary if (_v7_site_solution.get("bearing_graph_report", null) is Dictionary) else {}
	live_audit["rust_bearing_graph_report"] = rust_bg.duplicate(true)
	live_audit["site_revision"] = _v7_site_revision_id
	_v7_bearing_audit = live_audit
	return _v7_bearing_audit


func audit_city_bearings_v7() -> Dictionary:
	return _refresh_v07_bearing_audit().duplicate(true)


func get_locked_hero_cameras_v7() -> Dictionary:
	return SeedCityCompositionRuntime.LOCKED_HERO_CAMERAS.duplicate(true)


func _has_legacy_harbor_plane_nodes() -> bool:
	var stack: Array[Node] = [self]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur == null or not is_instance_valid(cur):
			continue
		var nname: String = str(cur.name)
		if nname == "HarborChannelWater" or nname == "OuterSeaHorizonWater":
			return true
		for ch: Node in cur.get_children():
			stack.append(ch)
	return false


func _parse_direct_v7_visual_tour_cli_args() -> Dictionary:
	if not _v7_cli_tour_config.is_empty():
		return _v7_cli_tour_config.duplicate(true)
	var args: PackedStringArray = OS.get_cmdline_user_args()
	if args.is_empty():
		args = OS.get_cmdline_args()
	var tour: String = ""
	var out_dir: String = ""
	var quit_on_done: bool = false
	var cam_ids: Array[String] = []
	for i: int in range(args.size()):
		var tok: String = str(args[i]).strip_edges()
		if tok == "--visual-tour" and i + 1 < args.size():
			tour = str(args[i + 1]).strip_edges()
		elif tok.begins_with("--visual-tour="):
			tour = tok.substr("--visual-tour=".length()).strip_edges()
		elif tok == "--visual-tour-out" and i + 1 < args.size():
			out_dir = str(args[i + 1]).strip_edges()
		elif tok.begins_with("--visual-tour-out="):
			out_dir = tok.substr("--visual-tour-out=".length()).strip_edges()
		elif tok == "--visual-tour-quit":
			quit_on_done = true
		elif tok.begins_with("--visual-tour-quit="):
			var qv: String = tok.substr("--visual-tour-quit=".length()).strip_edges().to_lower()
			quit_on_done = (qv == "1" or qv == "true" or qv == "yes")
		elif tok == "--visual-tour-cameras" and i + 1 < args.size():
			for part: String in str(args[i + 1]).split(",", false):
				var cp: String = part.strip_edges()
				if not cp.is_empty():
					cam_ids.append(cp)
		elif tok.begins_with("--visual-tour-cameras="):
			for part: String in tok.substr("--visual-tour-cameras=".length()).split(",", false):
				var cp: String = part.strip_edges()
				if not cp.is_empty():
					cam_ids.append(cp)
	if tour.is_empty():
		return {}
	return {
		"visual_tour": tour,
		"output_dir": out_dir,
		"quit_on_complete": quit_on_done,
		"camera_ids": cam_ids,
	}


func _maybe_autostart_direct_visual_tour_v7() -> void:
	if bool(_launch_config.get("managed_by_desktop_main", false)):
		return
	var anc: Node = get_parent()
	while anc != null:
		if anc.has_method("start_visual_tour") or str(anc.name) == "DesktopMain":
			return
		anc = anc.get_parent()
	var cli: Dictionary = _parse_direct_v7_visual_tour_cli_args()
	if cli.is_empty():
		return
	var tour_arg: String = str(cli.get("visual_tour", "")).strip_edges()
	if tour_arg.is_empty():
		return
	var cfg_path: String = V07_VISUAL_TOUR_CONFIG_PATH
	if tour_arg.to_lower() != "v07" and tour_arg.to_lower() != "default" and tour_arg.to_lower() != "true":
		cfg_path = tour_arg
	call_deferred("start_visual_tour_v7", {
		"tour_config_path": cfg_path,
		"output_dir": str(cli.get("output_dir", "")),
		"quit_on_complete": bool(cli.get("quit_on_complete", false)),
		"camera_ids": cli.get("camera_ids", []),
		"quality_tier": _quality_tier,
	})


func start_visual_tour_v7(options: Dictionary = {}) -> Dictionary:
	cancel_visual_tour_v7()
	_v7_native_capture = SeedNativeVisualCapture.new()
	_v7_visual_tour_external_poll = bool(options.get("external_poll", false))
	_v7_visual_tour_quit_on_done = bool(options.get("quit_on_complete", false))

	var cap_opts: Dictionary = options.duplicate(true)
	if not cap_opts.has("tour_config_path") or str(cap_opts["tour_config_path"]).strip_edges().is_empty():
		cap_opts["tour_config_path"] = V07_VISUAL_TOUR_CONFIG_PATH
	if not cap_opts.has("quality_tier") or str(cap_opts["quality_tier"]).strip_edges().is_empty():
		cap_opts["quality_tier"] = _quality_tier

	var err: Error = _v7_native_capture.begin_capture(self, cap_opts)
	var rec: Dictionary = _v7_native_capture.build_receipt()
	_v7_last_tour_receipt = rec.duplicate(true)
	if err != OK:
		_v7_visual_tour_active = false
		_v7_native_capture = null
		if _v7_visual_tour_quit_on_done and get_tree() != null:
			call_deferred("_quit_after_v7_visual_tour", 1)
		return {
			"ok": false,
			"error_code": int(err),
			"error": str(rec.get("last_error", "visual_tour_unavailable")),
			"status": str(rec.get("status", "refused")),
			"proof_backend": str(rec.get("proof_backend", "dummy_headless")),
			"native_godot_forward_plus": bool(rec.get("native_godot_forward_plus", false)),
			"receipt": rec,
		}
	_v7_visual_tour_active = true
	return {
		"ok": true,
		"error_code": int(OK),
		"status": "capturing",
		"state": _v7_native_capture.get_state_name(),
		"proof_backend": str(rec.get("proof_backend", "unknown")),
		"native_godot_forward_plus": bool(rec.get("native_godot_forward_plus", false)),
		"receipt": rec,
	}


func poll_visual_tour_v7() -> Dictionary:
	if _v7_native_capture == null or not _v7_native_capture.is_active():
		_v7_visual_tour_active = false
		return {
			"done": true,
			"active": false,
			"status": str(_v7_last_tour_receipt.get("status", "idle")),
			"receipt": _v7_last_tour_receipt.duplicate(true),
		}
	var step: Dictionary = _v7_native_capture.poll_capture()
	if bool(step.get("done", false)):
		var rec: Dictionary = _v7_native_capture.build_receipt()
		_v7_last_tour_receipt = rec.duplicate(true)
		_v7_visual_tour_active = false
		_v7_native_capture = null
		if _v7_style_override_active and not _cleaned_up:
			_apply_v7_calibrated_lighting_state(_v7_style_preset_code, _v7_active_ablation_id)
		var should_quit: bool = _v7_visual_tour_quit_on_done
		_v7_visual_tour_quit_on_done = false
		if should_quit and get_tree() != null:
			var exit_code: int = 0 if str(rec.get("status", "")) == "completed" else 1
			call_deferred("_quit_after_v7_visual_tour", exit_code)
	return step


func cancel_visual_tour_v7() -> void:
	if _v7_native_capture != null:
		_v7_native_capture.cancel_capture()
		_v7_last_tour_receipt = _v7_native_capture.build_receipt()
	_v7_native_capture = null
	_v7_visual_tour_active = false
	_v7_visual_tour_external_poll = false
	_v7_visual_tour_quit_on_done = false


func _quit_after_v7_visual_tour(exit_code: int) -> void:
	if get_tree() != null:
		get_tree().quit(exit_code)


func get_visual_tour_v7_status() -> Dictionary:
	var rec: Dictionary = _v7_native_capture.build_receipt() if _v7_native_capture != null else _v7_last_tour_receipt
	return {
		"active": _v7_visual_tour_active and _v7_native_capture != null and _v7_native_capture.is_active(),
		"state": _v7_native_capture.get_state_name() if _v7_native_capture != null else "IDLE",
		"status": str(rec.get("status", "idle")),
		"captures_completed": int(rec.get("captures_completed", 0)),
		"captures_expected": int(rec.get("captures_expected", 0)),
		"proof_backend": str(rec.get("proof_backend", "dummy_headless")),
		"native_godot_forward_plus": bool(rec.get("native_godot_forward_plus", false)),
		"is_mock_test": bool(rec.get("is_mock_test", false)),
	}


func get_visual_tour_v7_receipt() -> Dictionary:
	if _v7_native_capture != null:
		return _v7_native_capture.build_receipt()
	return _v7_last_tour_receipt.duplicate(true)


## Honest v0.7.0 Release Status Report (WP-070-V).
## Separately tracks headless geometry/runtime verification vs pending native Forward+ GPU
## visual sign-off and pending real GPU 60 FPS performance verification (NEVER spoofs!).
func get_v07_release_status() -> Dictionary:
	var comp_status: Dictionary = get_v6_composition_status()
	var rev_alignment: Dictionary = _verify_v7_subsystem_revisions_aligned()
	var norm_report: Dictionary = _city_composition_runtime.get_last_normalization_report() if (_city_composition_runtime != null and is_instance_valid(_city_composition_runtime)) else {}
	var cit_audit: Dictionary = _city_composition_runtime.get_citadel_scale_audit() if (_city_composition_runtime != null and is_instance_valid(_city_composition_runtime)) else {}
	var arc_audit: Dictionary = _city_composition_runtime.get_arcade_plinth_audit() if (_city_composition_runtime != null and is_instance_valid(_city_composition_runtime)) else {}
	var retired_records: Array[Dictionary] = _city_composition_runtime.get_retired_legacy_records() if (_city_composition_runtime != null and is_instance_valid(_city_composition_runtime)) else []
	var budget_telemetry: Dictionary = comp_status.get("visual_budget", {}) as Dictionary if (comp_status.get("visual_budget", null) is Dictionary) else {}
	var aerial_sync: Dictionary = comp_status.get("aerial_sync", _v5_aerial_sync_report) as Dictionary
	var shoreline_rep: Dictionary = comp_status.get("shoreline_report", {}) as Dictionary if (comp_status.get("shoreline_report", null) is Dictionary) else {}
	var lighting_diag: Dictionary = get_lighting_diagnostics_v7()
	var backend: Dictionary = lighting_diag.get("backend", SeedLightingFrame.probe_rendering_backend()) as Dictionary
	var readiness: Dictionary = get_visual_readiness()

	var retired_ids: Dictionary = {}
	for rec: Dictionary in retired_records:
		retired_ids[str(rec.get("legacy_id", ""))] = true
	var legacy_harbor_planes_retired: bool = (
		(not _has_legacy_harbor_plane_nodes())
		and retired_ids.has("HarborChannelWater")
		and retired_ids.has("OuterSeaHorizonWater")
	)

	var double_fog_zero: bool = int(aerial_sync.get("double_fog_count", 1)) == 0 and int(aerial_sync.get("active_fog_passes", 0)) == 1
	var bearing_ok: bool = bool(_v7_bearing_audit.get("non_rejection_ok", _v7_bearing_audit.get("ok", false)))
	var geometry_verified: bool = (
		_v7_visual_site_active
		and bool(rev_alignment.get("ok", false))
		and bool(norm_report.get("ok", false))
		and bool(cit_audit.get("ok", false))
		and bool(arc_audit.get("ok", false))
		and bearing_ok
		and _v7_shoreline_active
		and legacy_harbor_planes_retired
		and double_fog_zero
	)

	var tour_rec: Dictionary = get_visual_tour_v7_receipt()
	var tour_backend: String = str(tour_rec.get("proof_backend", "dummy_headless"))
	var native_visual_verified: bool = (
		str(tour_rec.get("status", "")) == "completed"
		and bool(tour_rec.get("native_godot_forward_plus", false))
		and (not bool(tour_rec.get("is_mock_test", true)))
		and (tour_backend == "godot_native_forward_plus" or tour_backend == "native_godot_forward_plus")
		and int(tour_rec.get("captures_completed", 0)) >= 4
	)
	var can_claim_60fps: bool = bool(budget_telemetry.get("can_claim_60fps", false))
	var char_v2_preserved: bool = (_hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2) and _character_save_adapter != null)

	return {
		"schema_version": "seed_v07_release_status_v1",
		"v07_visual_site_active": _v7_visual_site_active,
		"geometry_verified": geometry_verified,
		"native_visual_verified": native_visual_verified,
		"native_visual_pending": not native_visual_verified,
		"high_60fps_verified": can_claim_60fps,
		"native_gpu_performance_pending": not can_claim_60fps,
		"proof_backend": str(backend.get("proof_backend", "dummy_headless")),
		"native_godot_forward_plus": bool(backend.get("native_godot_forward_plus", false)),
		"site_revision": _v7_site_revision_id,
		"site_revision_detail": _v7_site_revision_dict.duplicate(true),
		"revisions": _v7_unified_revisions.duplicate(true),
		"revisions_alignment": rev_alignment,
		"style_preset": _v7_style_preset_code,
		"active_ablation_id": _v7_active_ablation_id,
		"quality_tier": _quality_tier,
		"retired_legacy_count": retired_records.size(),
		"retired_legacy_records": retired_records,
		"legacy_harbor_planes_retired": legacy_harbor_planes_retired,
		"shoreline_active": _v7_shoreline_active,
		"shoreline_report": shoreline_rep,
		"bearing_audit": _v7_bearing_audit.duplicate(true),
		"v7_site_summary": (_v7_site_solution.get("summary", {}) as Dictionary).duplicate(true) if (_v7_site_solution.get("summary", null) is Dictionary) else {},
		"citadel_scale_audit": cit_audit,
		"arcade_plinth_audit": arc_audit,
		"normalization_ok": bool(norm_report.get("ok", false)),
		"ground_material_binding": _v7_last_ground_bind_report.duplicate(true),
		"lighting_diagnostics": lighting_diag,
		"aerial_sync": aerial_sync,
		"budget_telemetry": budget_telemetry,
		"visual_readiness": readiness,
		"locked_hero_cameras": get_locked_hero_cameras_v7(),
		"visual_tour_status": get_visual_tour_v7_status(),
		"character_v2_preserved": char_v2_preserved,
	}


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
	var helm_hud: Dictionary = {}
	var gangplank_dep: bool = false
	if _using_v04_vessel_helm and _vessel_helm_ctrl != null and is_instance_valid(_vessel_helm_ctrl):
		if _vessel_helm_ctrl.has_method("get_sailing_hud_state"):
			helm_hud = _vessel_helm_ctrl.call("get_sailing_hud_state") as Dictionary
		if _vessel_helm_ctrl.has_method("is_gangplank_deployed"):
			gangplank_dep = bool(_vessel_helm_ctrl.call("is_gangplank_deployed"))
	var wardrobe_snap: Dictionary = {}
	if _using_v04_wardrobe_sync and _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync) and _wardrobe_1p_sync.has_method("get_wardrobe_snapshot"):
		wardrobe_snap = _wardrobe_1p_sync.call("get_wardrobe_snapshot") as Dictionary
	var ds_metrics: Dictionary = {}
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_streaming_metrics"):
		ds_metrics = _world_stream.call("get_streaming_metrics") as Dictionary
	var ce_diag: Dictionary = {}
	if _using_v04_combat_ecology and _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("get_diagnostics"):
		ce_diag = _combat_ecology_loop.call("get_diagnostics") as Dictionary
	var perf_snap: Dictionary = {}
	if _using_v04_perf_telemetry and _perf_telemetry_v2 != null and is_instance_valid(_perf_telemetry_v2) and _perf_telemetry_v2.has_method("sample_telemetry"):
		perf_snap = _perf_telemetry_v2.call("sample_telemetry") as Dictionary
	return {
		"vessel_helm_active": _using_v04_vessel_helm and _vessel_helm_ctrl != null and is_instance_valid(_vessel_helm_ctrl),
		"gangplank_deployed": gangplank_dep,
		"sailing_mode": str(helm_hud.get("mode", "unboarded")),
		"wardrobe_sync_active": _using_v04_wardrobe_sync and _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync),
		"wardrobe_equipped_slots": (wardrobe_snap.get("equipped_slots", {}) as Dictionary).duplicate(true),
		"wardrobe_fp_synced_meshes": int(wardrobe_snap.get("fp_synced_mesh_count", 0)),
		"district_streamer_active": bool(ds_metrics.get("attached", false)),
		"district_primary_zone": str(ds_metrics.get("primary_zone", "")),
		"district_thrash_count": int(ds_metrics.get("thrash_count", -1)),
		"combat_ecology_active": _using_v04_combat_ecology and _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop),
		"combat_tracked_creatures": int(ce_diag.get("tracked_creatures", 0)),
		"combat_dignity_violations": int(ce_diag.get("dignity_violations_blocked", 0)),
		"perf_telemetry_active": _using_v04_perf_telemetry and _perf_telemetry_v2 != null and is_instance_valid(_perf_telemetry_v2),
		"perf_quality_tier": str(perf_snap.get("quality_tier", _quality_tier)),
		"perf_sim_invariants": (perf_snap.get("sim_invariants", {}) as Dictionary).duplicate(true),
	}


func get_v02_status() -> Dictionary:
	var horizon_attached: bool = false
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("get_horizon"):
		var hz: Variant = _terrain_streamer.call("get_horizon")
		horizon_attached = (hz != null and is_instance_valid(hz))
	var diorama_count: int = 0
	var scatter_total_count: int = 0
	if _micro_landscape != null and is_instance_valid(_micro_landscape):
		if _micro_landscape.has_method("get_dioramas"):
			diorama_count = (_micro_landscape.call("get_dioramas") as Array).size()
		if _micro_landscape.has_method("get_stats"):
			var ml_st: Dictionary = _micro_landscape.call("get_stats") as Dictionary
			scatter_total_count = int(ml_st.get("scatter_total_count", 0))
	var world_stats: Dictionary = _world_layout_cache.get("stats", {}) as Dictionary
	var dressed_props: int = int(world_stats.get("dressed_prop_count", 0))
	var cobble_shader_active: bool = bool(world_stats.get("cobble_shader_active", false))
	var hub_diag: Dictionary = {}
	if _subsystem_hub != null and is_instance_valid(_subsystem_hub) and _subsystem_hub.has_method("get_diagnostics"):
		hub_diag = _subsystem_hub.call("get_diagnostics") as Dictionary
	var vessel_metrics: Dictionary = {}
	if _vessel_wind_rig != null and is_instance_valid(_vessel_wind_rig) and _vessel_wind_rig.has_method("get_vessel_metrics"):
		vessel_metrics = _vessel_wind_rig.call("get_vessel_metrics") as Dictionary
	var water_style: int = 0
	if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2) and _atmosphere_v2.has_method("get_water_render_style"):
		water_style = int(_atmosphere_v2.call("get_water_render_style"))
	return {
		"horizon_attached": horizon_attached,
		"dioramas": diorama_count,
		"scatter_total_count": scatter_total_count,
		"prop_dresser_v7_active": _prop_dresser_v7_active and _prop_dresser != null and is_instance_valid(_prop_dresser),
		"wilderness_chunks_active": _wilderness_dressed_chunks.size(),
		"dressed_props": dressed_props,
		"cobble_shader_active": cobble_shader_active,
		"default_first_person": player.is_first_person() if (player != null and player.has_method("is_first_person")) else false,
		"eye_height_m": player.get_eye_height() if (player != null and player.has_method("get_eye_height")) else 0.0,
		"camera_fov_deg": player.get_camera_fov() if (player != null and player.has_method("get_camera_fov")) else 0.0,
		"living_npcs": int(hub_diag.get("living_npc_count", 0)),
		"activated_rust_modules": int(hub_diag.get("activated_rust_module_count", 0)),
		"activated_godot_scripts": int(hub_diag.get("activated_godot_script_count", 0)),
		"vessel_rig_active": _using_v02_vessel and _vessel_wind_rig != null and is_instance_valid(_vessel_wind_rig),
		"vessel_preset": str(vessel_metrics.get("preset", "")),
		"vessel_length_m": float(vessel_metrics.get("length_m", 0.0)),
		"atmosphere_v2_active": _using_v02_atmosphere and _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2),
		"water_render_style": water_style,
		"world_pack_sdk_active": _using_v02_world_pack_sdk and _world_pack_sdk != null and is_instance_valid(_world_pack_sdk),
		"xpbd_cloth_active": _using_v02_xpbd_cloth,
		"xpbd_penetrations": int(_hero_xpbd_last_audit.get("penetrating_count", 0)),
	}


func get_convergence_telemetry() -> Dictionary:
	var terrain_stats: Dictionary = _terrain_streamer.call("get_stats") as Dictionary if (_terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("get_stats")) else {}
	var audio_stats: Dictionary = _audio_director.call("get_audio_stats") as Dictionary if (_audio_director != null and is_instance_valid(_audio_director) and _audio_director.has_method("get_audio_stats")) else {}
	var macro_sum: Dictionary = _dungeon_delve.call("get_macro_world_summary") as Dictionary if (_dungeon_delve != null and is_instance_valid(_dungeon_delve) and _dungeon_delve.has_method("get_macro_world_summary")) else {}
	var dest_stats: Dictionary = _destruction_fire.call("get_runtime_stats") as Dictionary if (_destruction_fire != null and is_instance_valid(_destruction_fire) and _destruction_fire.has_method("get_runtime_stats")) else {}
	var econ_stats: Dictionary = _station_economy.call("get_economy_stats") as Dictionary if (_station_economy != null and is_instance_valid(_station_economy) and _station_economy.has_method("get_economy_stats")) else {}
	var b4_chunk_count: int = int(terrain_stats.get("chunk_count", _terrain_streamer.call("get_chunk_count") if (_terrain_streamer != null and _terrain_streamer.has_method("get_chunk_count")) else 0))
	var b4_edit_count: int = int(_terrain_streamer.call("get_edit_count")) if (_terrain_streamer != null and _terrain_streamer.has_method("get_edit_count")) else 0
	var b4_rust_active: bool = bool(terrain_stats.get("rust_world_gen_active", false))
	if _v5_relief_active:
		if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("get_relief_streaming_stats"):
			var r_st: Dictionary = _terrain_streamer.call("get_relief_streaming_stats") as Dictionary
			var active_ring_tiles: int = int(r_st.get("loaded_tiles", 0)) + int(r_st.get("pending_tiles", 0)) + int(r_st.get("staging_tiles", 0))
			b4_chunk_count = maxi(b4_chunk_count, active_ring_tiles)
		b4_edit_count = maxi(b4_edit_count, maxi(_v5_relief_edits.size(), get_terrain_edit_revision()))
		b4_rust_active = b4_rust_active or (_world_gen_node != null and is_instance_valid(_world_gen_node))
	return {
		"b4_terrain_active": _using_track_b4_terrain,
		"b4_chunk_count": b4_chunk_count,
		"b4_edit_count": b4_edit_count,
		"b4_rust_world_gen": b4_rust_active,
		"b6_audio_active": _using_track_b6_audio,
		"b6_cue_count": int(audio_stats.get("cue_count", 0)),
		"b6_ambience_beds": int(audio_stats.get("ambience_bed_count", 0)),
		"b6_total_sfx_played": int(audio_stats.get("total_sfx_played", 0)),
		"b7_dungeon_active": _using_track_b7_dungeon,
		"b7_in_dungeon": bool(_dungeon_delve.call("is_in_dungeon")) if (_dungeon_delve != null and _dungeon_delve.has_method("is_in_dungeon")) else false,
		"b7_current_floor": int(_dungeon_delve.call("get_current_floor")) if (_dungeon_delve != null and _dungeon_delve.has_method("get_current_floor")) else 0,
		"b7_backend": str(_dungeon_delve.call("get_backend_name")) if (_dungeon_delve != null and _dungeon_delve.has_method("get_backend_name")) else "",
		"b7_chapter_title": str(macro_sum.get("chapter_title_zh", "")),
		"b8_destruction_active": _using_track_b8_destruction,
		"b8_destructible_count": int(dest_stats.get("prop_total", 0)),
		"b8_banner_count": int(dest_stats.get("cloth_banner_count", dest_stats.get("banner_count", 0))),
		"b8_active_fire_cells": int(dest_stats.get("active_fire_cells", 0)),
		"b8_economy_active": _using_track_b8_economy,
		"b8_station_count": int(econ_stats.get("station_nodes", 0)),
		"b8_recipe_count": int(econ_stats.get("recipe_count", 0)),
		"b8_estate_tier": int(econ_stats.get("estate_tier", 1)),
		"b9_society_active": _using_track_b9_society,
		"b9_schedule_npc_count": _npc_schedule_targets.size(),
		"b9_faction_count": _last_society_factions.size(),
		"b9_rumor_count": _last_society_rumors.size(),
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
	# The visual loop only consumes tick/revision and the live clock/weather
	# supplied by the caller. Avoid serializing inventories, quests and traces.
	if _runtime_node.has_method("get_revision") and _runtime_node.has_method("get_tick"):
		return {"tick": get_sim_tick(), "rev": int(_runtime_node.call("get_revision"))}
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
			_play_sfx("quest_chime")
			if hud != null:
				hud.show_toast("任务达成: " + str(_quests[i]["title"]), 2.8)
				hud.push_log("任务达成: " + str(_quests[i]["title"]), "action")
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


func _get_combat_aim_forward(origin: Vector3) -> Vector3:
	if player != null and player.is_locked_on():
		var tnode: Node3D = player.get_locked_target_node()
		if tnode != null and is_instance_valid(tnode):
			var d: Vector3 = (tnode.global_position + Vector3(0.0, 0.9, 0.0)) - origin
			if d.length_squared() > 1e-4:
				return d.normalized()
	return _get_player_forward()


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
	if _focus_highlight_ring != null:
		var has_target: bool = not label.strip_edges().is_empty()
		_focus_ring_visible = has_target
		_focus_highlight_ring.visible = has_target
		if has_target:
			var wpos: Vector3 = meta.get("world_position", Vector3.ZERO) as Vector3
			_focus_target_pos = wpos
			_focus_highlight_ring.global_position = wpos


func _on_buffered_attack_executed() -> void:
	trigger_primary_action()


func _on_buffered_interact_executed() -> void:
	_handle_interact_key()


func _on_dodge_cancelled_attack() -> void:
	_play_sfx("dodge_roll")
	if hud != null and player != null:
		hud.spawn_world_popup(player.global_position + Vector3(0.0, 1.8, 0.0), "DODGE CANCEL!", Color(0.72, 0.96, 1.0, 1.0), 1.0, player.camera)


func _on_player_locomotion_state_changed(prev_state: int, next_state: int) -> void:
	var p_pos: Vector3 = player.global_position if player != null else Vector3.ZERO
	if next_state == PlayerController.LocomotionState.ROLLING:
		_play_sfx("dodge_roll", p_pos)
	elif next_state == PlayerController.LocomotionState.AIRBORNE and prev_state != PlayerController.LocomotionState.AIRBORNE:
		if player != null and player.velocity.y > 1.0:
			_play_sfx("jump", p_pos)
	elif prev_state == PlayerController.LocomotionState.AIRBORNE and (next_state == PlayerController.LocomotionState.GROUNDED or next_state == PlayerController.LocomotionState.SLOPE):
		_play_sfx("land", p_pos)


func _on_combat_mode_toggled(is_turn_based: bool) -> void:
	submit_runtime_command("combat_switch_mode", {
		"mode": "turn_based" if is_turn_based else "realtime",
	})
	if hud != null:
		hud.show_toast("已切换为 %s" % ("回合战术模式" if is_turn_based else "实时动作模式"), 1.8)


func _on_camera_distance_changed(preset_name: String, arm_length: float) -> void:
	if hud != null:
		hud.show_toast("镜头切换: %s (%.1fm)" % [preset_name, arm_length], 1.2)


func _on_player_status_changed(hp: float, max_hp: float, stamina: float, max_stamina: float) -> void:
	if hud != null:
		hud.update_vitals(hp, max_hp, stamina, max_stamina, _mana, _max_mana)


func _on_hud_modal_changed(is_open: bool, _panel_name: String) -> void:
	if is_open and is_instance_valid(_hunt) and _hunt.active():
		_hunt.action("cancel")
	if not is_open and _panel_name == "dialogue" and is_instance_valid(_conversation_camera):
		_conversation_camera.end()
	if is_open and _panel_name in ["inventory", "character"]:
		_refresh_field_book()
	_play_sfx("ui_click")
	if player != null:
		player.set_ui_focused(is_open)
	if is_open and _cursor_locked:
		_set_cursor_locked(false)


func _on_hud_fast_travel(district_id: String) -> void:
	fast_travel_to(district_id)


func _on_hud_race_selected(race_id: String) -> void:
	if _applying_customizer_receipt:
		return
	if hud != null and hud.has_method("is_character_customizer_open") and bool(hud.call("is_character_customizer_open")):
		return
	switch_playable_race(race_id)


func _on_hud_craft_requested(recipe_id: String) -> void:
	if hud != null and hud.is_station_workshop_open():
		# Several quick recipes share IDs with workstation recipes and have
		# different costs. A live workshop always uses its own validated offer.
		for recipe: Dictionary in _last_station_payload.get("recipes", []):
			if recipe.get("recipe_id") == recipe_id and _last_station_payload.get("station_type") == _active_station_type:
				hud.show_station_craft_result(execute_station_recipe(recipe_id))
				return
		hud.show_station_craft_result({"ok": false, "reason": "recipe_not_at_station"})
		return
	var cam: Camera3D = player.camera if player != null else null
	var p_pos: Vector3 = player.global_position if player != null else Vector3.ZERO
	if recipe_id != "hearth_bread" and recipe_id != "quenched_blade" and recipe_id != "ember_lantern":
		if _station_economy != null and is_instance_valid(_station_economy) and _station_economy.has_method("execute_recipe"):
			execute_station_recipe(recipe_id)
			return
	match recipe_id:
		"hearth_bread":
			if int(_inventory.get("flour_sacks", 0)) >= 1 and int(_inventory.get("water_vials", 0)) >= 1:
				_inventory["flour_sacks"] = int(_inventory["flour_sacks"]) - 1
				_inventory["water_vials"] = int(_inventory["water_vials"]) - 1
				_inventory["hearth_bread"] = int(_inventory.get("hearth_bread", 0)) + 1
				if player != null:
					player.restore_vitals(35.0, 35.0)
				apply_player_buff("well_fed", "Well-Fed", 120.0, Color(0.42, 0.86, 0.44, 1.0))
				_play_sfx("craft_anvil", p_pos)
				submit_runtime_command("craft_item", {
					"output_item": "hearth_bread",
					"output_qty": 1,
					"required_power_j": 0,
				})
				if hud != null:
					hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "+1 Hearth Bread | Well-Fed!", Color(0.56, 0.96, 0.52, 1.0), 1.1, cam)
					hud.show_toast("烘烤麦饼成功: 生命与精力 +35, 获得 Well-Fed 增益!")
					hud.push_log("烘烤麦饼成功: 生命与精力 +35, 获得 Well-Fed 增益!", "action")
			else:
				_play_sfx("ui_error", p_pos)
				if hud != null:
					hud.show_toast("材料不足: 需要精磨面粉 x1 + 净水瓶 x1")
		"quenched_blade":
			if int(_inventory.get("iron_ingots", 0)) >= 1 and int(_inventory.get("water_vials", 0)) >= 1:
				_inventory["iron_ingots"] = int(_inventory["iron_ingots"]) - 1
				_inventory["water_vials"] = int(_inventory["water_vials"]) - 1
				_weapon_bonus_pct += 20
				apply_player_buff("blade_quenched", "Blade Quenched +%d%%" % _weapon_bonus_pct, -1.0, Color(0.96, 0.78, 0.28, 1.0))
				_play_sfx("craft_anvil", p_pos)
				submit_runtime_command("craft_item", {
					"output_item": "quenched_blade",
					"output_qty": 1,
					"required_power_j": 0,
				})
				if hud != null:
					hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "Blade Quenched +%d%%!" % _weapon_bonus_pct, Color(1.0, 0.86, 0.34, 1.0), 1.15, cam)
					hud.show_toast("淬火锻刃成功: 晨曦长剑威力 +%d%%!" % _weapon_bonus_pct)
					hud.push_log("淬火锻刃成功: 晨曦长剑威力 +%d%%!" % _weapon_bonus_pct, "action")
			else:
				_play_sfx("ui_error", p_pos)
				if hud != null:
					hud.show_toast("材料不足: 需要铁锭 x1 + 净水瓶 x1")
		"ember_lantern":
			if int(_inventory.get("ember_shards", 0)) >= 1 and int(_inventory.get("iron_ingots", 0)) >= 1:
				_inventory["ember_shards"] = int(_inventory["ember_shards"]) - 1
				_inventory["iron_ingots"] = int(_inventory["iron_ingots"]) - 1
				_inventory["copper"] = int(_inventory.get("copper", 0)) + 30
				_play_sfx("coin_clink", p_pos)
				submit_runtime_command("craft_item", {
					"output_item": "ember_lantern",
					"output_qty": 1,
					"required_power_j": 0,
				})
				if hud != null:
					hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "+30g", Color(1.0, 0.88, 0.34, 1.0), 1.15, cam)
					hud.show_toast("制成烬火提灯并售出: 获得 +30 铜币!")
					hud.push_log("制成烬火提灯并售出: 获得 +30 铜币!", "action")
			else:
				_play_sfx("ui_error", p_pos)
				if hud != null:
					hud.show_toast("材料不足: 需要余烬结晶 x1 + 铁锭 x1")
	_refresh_hud_panels()


func _on_weather_cycle() -> void:
	if _v7_style_override_active:
		_v7_style_override_active = false
		if atmo_ctrl != null and is_instance_valid(atmo_ctrl):
			atmo_ctrl.sun_azimuth_degrees = SeedCityCompositionRuntime.CAPITAL_HERO_SUN_AZIMUTH_DEG
		if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2):
			_atmosphere_v2.set("sun_azimuth_degrees", SeedCityCompositionRuntime.CAPITAL_HERO_SUN_AZIMUTH_DEG)
		if _perf_telemetry_v2 != null and is_instance_valid(_perf_telemetry_v2) and _perf_telemetry_v2.has_method("clear_lighting_calibration"):
			_perf_telemetry_v2.call("clear_lighting_calibration")
	_weather_index = (_weather_index + 1) % WEATHER_MODES.size()
	var w: Dictionary = WEATHER_MODES[_weather_index]
	if atmo_ctrl != null:
		atmo_ctrl.set_weather(str(w["id"]))
	if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2) and _atmosphere_v2.has_method("set_everyday_weather"):
		_atmosphere_v2.call("set_everyday_weather", _map_weather_id_to_v2(str(w["id"])))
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
	if _v5_relief_active:
		_sync_v5_aerial_atmosphere()
	_record_atmo_quantized_state(_world_minutes / (24.0 * 60.0))
	submit_runtime_command("set_weather", {"weather": str(w["id"])})
	if hud != null:
		hud.show_toast("天气已切换为: %s" % str(w["label"]), 1.8)
		hud.push_log("天气已切换为" + str(w["label"]))


func _on_day_night_jump() -> void:
	if _v7_style_override_active:
		_v7_style_override_active = false
		if atmo_ctrl != null and is_instance_valid(atmo_ctrl):
			atmo_ctrl.sun_azimuth_degrees = SeedCityCompositionRuntime.CAPITAL_HERO_SUN_AZIMUTH_DEG
		if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2):
			_atmosphere_v2.set("sun_azimuth_degrees", SeedCityCompositionRuntime.CAPITAL_HERO_SUN_AZIMUTH_DEG)
		if _perf_telemetry_v2 != null and is_instance_valid(_perf_telemetry_v2) and _perf_telemetry_v2.has_method("clear_lighting_calibration"):
			_perf_telemetry_v2.call("clear_lighting_calibration")
	var hour_val: int = int(_world_minutes / 60.0) % 24
	if hour_val >= 6 and hour_val < 18:
		_world_minutes = 21.5 * 60.0
	else:
		_world_minutes = 9.5 * 60.0
	if atmo_ctrl != null:
		atmo_ctrl.set_time_of_day(_world_minutes / (24.0 * 60.0))
	if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2) and _atmosphere_v2.has_method("set_day_phase"):
		_atmosphere_v2.call("set_day_phase", _world_minutes / (24.0 * 60.0))
	if _v5_relief_active:
		_sync_v5_aerial_atmosphere()
	_record_atmo_quantized_state(_world_minutes / (24.0 * 60.0))
	if hud != null:
		var label: String = "静谧夜晚 (生物微光眼瞳与城灯亮起)" if int(_world_minutes / 60.0) >= 18 else "晨光晴昼"
		hud.show_toast("昼夜切换: " + label, 2.2)
		hud.push_log("昼夜切换为" + label)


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


# ==============================================================================
# WP-AC30: Real-World Character v2 Integration (Customizer, Save Migration,
# NpcAppearancePresenter, 2PC Equipment Tx, Rig/Expression Rebind, Mid-Combat
# Weapon Swap, 1P/3P Visibility, Zone Unload/Reload & Production Formal Audit)
# ==============================================================================

func get_hero_avatar_rig_v2() -> AvatarRig:
	return _hero_avatar_rig_v2


func get_hero_assembler_v2() -> CharacterAssembler:
	return _hero_assembler_v2


func get_hero_facial_channels() -> FacialChannels:
	return _hero_facial_channels


func get_character_save_adapter() -> CharacterSaveAdapter:
	if _character_save_adapter == null:
		_character_save_adapter = CharacterSaveAdapter.new()
		_character_save_adapter.clear_state("quicksave", _world_seed_id)
	return _character_save_adapter


func get_character_replicator() -> CharacterReplicationController:
	if _character_replicator == null:
		_character_replicator = CharacterReplicationController.new()
		_character_replicator.set_authority(true, 1)
	return _character_replicator


func get_npc_appearance_presenter() -> NpcAppearancePresenter:
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("get_appearance_presenter"):
		var pv: Variant = _npc_ecology.call("get_appearance_presenter")
		if pv is NpcAppearancePresenter:
			return pv as NpcAppearancePresenter
	return null


func get_player_appearance_recipe_v2() -> Dictionary:
	return _hero_appearance_recipe_v2.duplicate(true)


func get_hero_expression_state() -> Dictionary:
	return _hero_expression_state.duplicate(true)


func _next_character_v2_cmd_id(prefix: String) -> String:
	_character_v2_cmd_seq += 1
	return "cmd_%s_%d" % [prefix.strip_edges().to_lower(), _character_v2_cmd_seq]


func _prepare_ecology_layout_for_character_v2(raw_layout: Variant) -> Dictionary:
	var out: Dictionary = {}
	if raw_layout is Dictionary:
		out = (raw_layout as Dictionary).duplicate(false)
	out["world_seed"] = _world_seed
	if _subsystem_hub != null and is_instance_valid(_subsystem_hub):
		out["subsystem_hub"] = _subsystem_hub
	# Deduplicate any layout npc_stations strictly by stable_npc_id / id
	if out.has("npc_stations") and out["npc_stations"] is Array:
		var seen: Dictionary = {}
		var dedup: Array = []
		for item: Variant in (out["npc_stations"] as Array):
			if not (item is Dictionary):
				continue
			var sd: Dictionary = item as Dictionary
			var nid: String = str(sd.get("stable_npc_id", sd.get("id", ""))).strip_edges()
			if nid.is_empty() or seen.has(nid):
				continue
			seen[nid] = true
			dedup.append(sd)
		out["npc_stations"] = dedup
	return out


func _strip_npc_temp_fallback_placeholders() -> void:
	if _npc_ecology == null or not is_instance_valid(_npc_ecology) or not _npc_ecology.has_method("get_npcs"):
		return
	var npcs_v: Variant = _npc_ecology.call("get_npcs")
	if not (npcs_v is Array):
		return
	for npc_raw: Variant in (npcs_v as Array):
		if not (npc_raw is Dictionary):
			continue
		var npc: Dictionary = npc_raw as Dictionary
		var host_node: Node3D = npc.get("node", null) as Node3D
		var rig: AvatarRig = npc.get("avatar_rig", null) as AvatarRig
		if host_node == null or not is_instance_valid(host_node):
			continue
		if rig == null or not is_instance_valid(rig):
			continue
		var fb_rig: Node = host_node.get_node_or_null("FallbackVoxelRig")
		if fb_rig != null and is_instance_valid(fb_rig):
			var anim: CreatureAnimator = npc.get("animator", null) as CreatureAnimator
			if anim != null and is_instance_valid(anim) and rig.skeleton != null:
				anim.set("_skeleton", rig.skeleton)
				if anim.has_method("bind_motion_v2"):
					anim.call("bind_motion_v2", rig.skeleton, "humanoid", {"topology": "humanoid"})
			if _hydrator != null and _hydrator.has_method("release_hydrated_hierarchy"):
				_hydrator.call("release_hydrated_hierarchy", fb_rig)
			else:
				host_node.remove_child(fb_rig)
				fb_rig.free()
			host_node.set_meta("hydrated_from", "modular_v2_presenter")
			npc["hydrated_from"] = "modular_v2_presenter"
			var presenter_eye_mats: Array[ShaderMaterial] = _collect_eye_shader_materials(host_node)
			if not presenter_eye_mats.is_empty():
				npc["eye_materials"] = presenter_eye_mats


func _build_sculpted_hero_modular_body_v2(rig: AvatarRig, palette: Dictionary) -> Array[ShaderMaterial]:
	var eye_mats: Array[ShaderMaterial] = []
	if rig == null or not is_instance_valid(rig) or rig.skeleton == null:
		return eye_mats

	var skin_col: Color = AvatarRig.parse_palette_color(palette.get("skin_living", "#dca57c"), Color(0.86, 0.65, 0.49, 1.0))
	var hair_col: Color = AvatarRig.parse_palette_color(palette.get("hair", "#2b211a"), Color(0.17, 0.13, 0.10, 1.0))
	var iris_col: Color = AvatarRig.parse_palette_color(palette.get("eye_iris", "#3d6e8c"), Color(0.24, 0.43, 0.55, 1.0))

	# Modular non-BoxMesh sculpted body regions tagged with body_region so bodyMask refcounts control visibility!
	var body_defs: Array[Dictionary] = [
		{"name": "HeroHeadShell", "bone": "head", "region": "HEAD", "size": Vector3(0.24, 0.25, 0.24), "offset": Vector3(0.0, 0.04, 0.0), "channel": "skin_living"},
		{"name": "HeroNeckShell", "bone": "neck", "region": "NECK", "size": Vector3(0.11, 0.10, 0.11), "offset": Vector3(0.0, 0.02, 0.0), "channel": "skin_living"},
		{"name": "HeroChestShell", "bone": "chest", "region": "TORSO_UPPER", "size": Vector3(0.36, 0.32, 0.22), "offset": Vector3(0.0, 0.0, 0.0), "channel": "skin_living"},
		{"name": "HeroAbdomenShell", "bone": "spine", "region": "TORSO_LOWER", "size": Vector3(0.30, 0.22, 0.20), "offset": Vector3(0.0, 0.0, 0.0), "channel": "skin_living"},
		{"name": "HeroPelvisShell", "bone": "pelvis", "region": "PELVIS", "size": Vector3(0.31, 0.18, 0.21), "offset": Vector3(0.0, 0.0, 0.0), "channel": "skin_living"},
		{"name": "HeroHandLShell", "bone": "hand.L", "region": "HAND_L", "size": Vector3(0.08, 0.10, 0.09), "offset": Vector3(0.0, -0.02, 0.0), "channel": "skin_living"},
		{"name": "HeroHandRShell", "bone": "hand.R", "region": "HAND_R", "size": Vector3(0.08, 0.10, 0.09), "offset": Vector3(0.0, -0.02, 0.0), "channel": "skin_living"},
	]
	for bdef: Dictionary in body_defs:
		var bone_name: String = str(bdef["bone"])
		var att: BoneAttachment3D = rig.get_or_create_anchor(bone_name)
		if att == null:
			continue
		var holder := Node3D.new()
		holder.name = str(bdef["name"])
		holder.position = bdef["offset"] as Vector3
		holder.set_meta("body_region", str(bdef["region"]))
		var mi := MeshInstance3D.new()
		mi.name = str(bdef["name"]) + "Mesh"
		mi.mesh = LocalGeometry.prism(bdef["size"] as Vector3, 0.022, skin_col, 1.0)
		mi.set_meta("palette_channel", str(bdef["channel"]))
		mi.set_meta("body_region", str(bdef["region"]))
		holder.add_child(mi)
		att.add_child(holder)

	# Modular face + Option B recessed eye shader meshes (ZERO SphereMesh / BoxMesh!)
	var face_root := Node3D.new()
	face_root.name = "HeroModularFaceV2"
	var eye_shader: Shader = null
	if _hydrator != null and _hydrator.has_method("get_voxel_shader_for_pass"):
		eye_shader = _hydrator.call("get_voxel_shader_for_pass", "opaque") as Shader
	for side_x: float in [-0.052, 0.052]:
		var eye_mi := MeshInstance3D.new()
		eye_mi.name = "OptionBEye_%s" % ("L" if side_x < 0.0 else "R")
		eye_mi.mesh = LocalGeometry.prism(Vector3(0.042, 0.036, 0.018), 0.004, iris_col, 1.0)
		eye_mi.position = Vector3(side_x, 0.045, 0.112)
		eye_mi.set_meta("is_option_b_eye", true)
		eye_mi.set_meta("palette_channel", "eye_iris")
		var sm := ShaderMaterial.new()
		if eye_shader != null:
			sm.shader = eye_shader
		sm.set_shader_parameter("eye_shutter_steps", FacialChannels.SHUTTER_STEPS)
		sm.set_shader_parameter("eye_shutter_step", 0)
		sm.set_shader_parameter("eye_recess_depth_vox", 1.0)
		sm.set_shader_parameter("eye_blink_closed", 0.0)
		sm.set_shader_parameter("eye_pupil_dilation", 0.45)
		sm.set_shader_parameter("eye_catchlight_gain", 0.94)
		sm.set_meta("is_option_b_eye_material", true)
		eye_mi.material_override = sm
		eye_mats.append(sm)
		face_root.add_child(eye_mi)
	rig.attach_modular_part("face", face_root, "head.face")

	# Non-destructive 3-variant modular hair coexistence (`hair.default`, `hair.under_hat`, `hair.under_helmet`)
	var hair_id: String = str(_hero_appearance_recipe_v2.get("hairstyleId", "c6_rc_hair_wavy_short"))
	var h_def := Node3D.new()
	h_def.name = "HairDefault"
	var h_def_mi := MeshInstance3D.new()
	h_def_mi.name = "HairDefaultMesh"
	h_def_mi.mesh = LocalGeometry.dome(0.135, 0.115, 0.140, 6, 12, hair_col)
	h_def_mi.set_meta("palette_channel", "hair")
	h_def.add_child(h_def_mi)

	var h_hat := Node3D.new()
	h_hat.name = "HairUnderHat"
	var h_hat_mi := MeshInstance3D.new()
	h_hat_mi.name = "HairUnderHatMesh"
	h_hat_mi.mesh = LocalGeometry.dome(0.128, 0.075, 0.132, 5, 10, hair_col)
	h_hat_mi.position = Vector3(0.0, -0.025, -0.01)
	h_hat_mi.set_meta("palette_channel", "hair")
	h_hat.add_child(h_hat_mi)

	var h_helm := Node3D.new()
	h_helm.name = "HairUnderHelmet"
	var h_helm_mi := MeshInstance3D.new()
	h_helm_mi.name = "HairUnderHelmetMesh"
	h_helm_mi.mesh = LocalGeometry.dome(0.118, 0.052, 0.122, 4, 8, hair_col)
	h_helm_mi.position = Vector3(0.0, -0.045, -0.015)
	h_helm_mi.set_meta("palette_channel", "hair")
	h_helm.add_child(h_helm_mi)

	rig.register_hair_variants(hair_id, {
		"hair.default": h_def,
		"hair.under_hat": h_hat,
		"hair.under_helmet": h_helm,
	})
	rig.set_palette_overrides(palette, true)
	return eye_mats


func _teardown_hero_character_v2_nodes() -> void:
	if _hero_assembler_v2 != null and is_instance_valid(_hero_assembler_v2):
		_hero_assembler_v2.teardown()
		if _hero_assembler_v2.get_parent() != null:
			_hero_assembler_v2.get_parent().remove_child(_hero_assembler_v2)
		_hero_assembler_v2.free()
	_studio_actor = null
	_hero_assembler_v2 = null

	if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2):
		_hero_avatar_rig_v2.clear_modular_parts(true)
		if _hero_avatar_rig_v2.get_parent() != null:
			_hero_avatar_rig_v2.get_parent().remove_child(_hero_avatar_rig_v2)
		_hero_avatar_rig_v2.free()
	_hero_avatar_rig_v2 = null
	_hero_eye_materials_v2.clear()


func _attach_hero_character_v2_rig(
	hero_node: Node3D,
	fitter: WearableFitter,
	race: Dictionary,
	archetype: String
) -> void:
	if hero_node == null or not is_instance_valid(hero_node):
		return

	# Ensure canonical Character v2 recipe exists (preserve customizer recipe during custom rehydrate!)
	if _hero_appearance_recipe_v2.is_empty() or not _preserving_custom_recipe_on_rehydrate:
		_hero_appearance_recipe_v2 = _build_default_hero_recipe_v2(race)

	var rig := AvatarRig.new()
	rig.name = "HeroAvatarRigV2"
	hero_node.add_child(rig)
	var rig_arch: String = str((_hero_appearance_recipe_v2.get("bodyProfile", {}) as Dictionary).get("archetype", archetype))
	rig.initialize_rig_v2(rig_arch, {
		"include_facial_bones": true,
		"include_split_skirt_bones": true,
		"enable_motion_v2": true,
	})
	rig.set_saved_hairstyle_id(str(_hero_appearance_recipe_v2.get("hairstyleId", "c6_rc_hair_wavy_short")))
	var pal_ov: Dictionary = _extract_palette_overrides_from_recipe(_hero_appearance_recipe_v2)

	# When formal catalog GLB is absent (e.g. unbaked worktree), replace FallbackVoxelRig cleanly
	# with our real modular v2 sculpted body + Option B eyes + 3-variant hair (ZERO temp fallback!)
	var fb_rig: Node = hero_node.get_node_or_null("FallbackVoxelRig")
	if _studio_embarked:
		_hero_hydrated_from = "studio_live"
		hero_node.set_meta("hydrated_from", _hero_hydrated_from)
	elif _hero_hydrated_from == "fallback" or fb_rig != null:
		var built_eye_mats: Array[ShaderMaterial] = _build_sculpted_hero_modular_body_v2(rig, pal_ov)
		if _hero_eye_materials_v2.is_empty():
			_hero_eye_materials_v2 = built_eye_mats
		if fb_rig != null and is_instance_valid(fb_rig):
			if _hero_animator != null and is_instance_valid(_hero_animator) and rig.skeleton != null:
				_hero_animator.set("_skeleton", rig.skeleton)
				if _hero_animator.has_method("bind_motion_v2"):
					_hero_animator.call("bind_motion_v2", rig.skeleton, "humanoid", {"topology": "humanoid"})
			if _hydrator != null and _hydrator.has_method("release_hydrated_hierarchy"):
				_hydrator.call("release_hydrated_hierarchy", fb_rig)
			else:
				hero_node.remove_child(fb_rig)
				fb_rig.free()
		_hero_hydrated_from = "modular_v2_presenter"
		hero_node.set_meta("hydrated_from", "modular_v2_presenter")
	else:
		# Real catalog GLB present: still wire non-destructive hair variants + palette channels on AvatarRig
		rig.set_palette_overrides(pal_ov, false)

	var asm := CharacterAssembler.new()
	asm.name = "HeroCharacterAssemblerV2"
	hero_node.add_child(asm)
	asm.bind_avatar(rig, fitter, "player_hero")
	asm.set_actor_palette(pal_ov)

	_hero_avatar_rig_v2 = rig
	_hero_assembler_v2 = asm
	if _studio_embarked:
		_studio_actor = StudioActor.new()
		_studio_actor.bind(rig, asm, true)
		_refresh_studio_actor()
		_hero_animator = CreatureAnimator.new()
		hero_node.add_child(_hero_animator)
		_hero_animator.bind_motion_v2(rig.skeleton, "humanoid", {"topology": "humanoid"})

	if _hero_facial_channels == null:
		_hero_facial_channels = FacialChannels.new()
	var pupil_raw: String = str(_hero_appearance_recipe_v2.get("eyePupilStyle", "round"))
	var iris_c: Color = AvatarRig.parse_palette_color(_hero_appearance_recipe_v2.get("eyeIrisHex", "#3d6e8c"), Color(0.24, 0.43, 0.55, 1.0))
	_hero_facial_channels.configure_species(true, 0.0, 1, pupil_raw, iris_c, false)

	# Re-mount any committed v2 garments when rehydrating
	if not _hero_mounted_v2_plans.is_empty():
		var saved_plans: Dictionary = _hero_mounted_v2_plans.duplicate(true)
		_hero_mounted_v2_plans.clear()
		var pkeys: Array = saved_plans.keys()
		pkeys.sort()
		for pk_v: Variant in pkeys:
			var pdict: Dictionary = saved_plans[pk_v] as Dictionary
			var hydrated_plan: Dictionary = _prepare_runtime_garment_plan_v2(pdict)
			var eq_res: Dictionary = _hero_assembler_v2.equip_garment_plan(hydrated_plan, true, _next_character_v2_cmd_id("rehydrate_equip"))
			if bool(eq_res.get("ok", false)):
				_hero_mounted_v2_plans[str(pdict.get("item_instance_id", pk_v))] = pdict

	rebind_player_rig_and_expression(
		str(_hero_expression_state.get("expression", "neutral")),
		str(_hero_expression_state.get("eye_state", "normal"))
	)


func _build_default_hero_recipe_v2(race_spec: Dictionary) -> Dictionary:
	var raw_entry: String = str(race_spec.get("entry_id", "c2_rc_race_morningstar_human"))
	var norm_race: Dictionary = CharacterSaveAdapter.normalize_legacy_race_id(raw_entry)
	var canon_race_id: String = str(norm_race.get("race_id", "c2_rc_race_morningstar_human"))
	var arch_raw: String = str(race_spec.get("archetype", "standard")).strip_edges().to_lower()
	var arch: String = arch_raw if arch_raw in ["petite", "standard", "stout"] else "standard"
	var eye_scale: float = clampf(float(race_spec.get("eye_scale", 1.0)), 0.88, 1.14)
	var h_permille: int = clampi(int(round(eye_scale * 1000.0)), CharacterSaveAdapter.HEIGHT_PERMILLE_MIN, CharacterSaveAdapter.HEIGHT_PERMILLE_MAX)
	var h_cm: int = clampi(int(round(176.0 * (float(h_permille) / 1000.0))), CharacterSaveAdapter.HEIGHT_CM_MIN, CharacterSaveAdapter.HEIGHT_CM_MAX)
	var tunic_c: Color = race_spec.get("tunic_color", Color(0.24, 0.34, 0.50, 1.0)) as Color
	var trouser_c: Color = race_spec.get("trouser_color", Color(0.22, 0.21, 0.20, 1.0)) as Color
	var boot_c: Color = race_spec.get("boot_color", Color(0.30, 0.20, 0.13, 1.0)) as Color
	return {
		"schemaVersion": CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION,
		"actorId": "player_hero",
		"raceId": canon_race_id,
		"rigVersion": CharacterSaveAdapter.CANONICAL_RIG_VERSION_V2,
		"rigProfileId": arch,
		"bodyProfile": {
			"profileId": "body_%s" % arch,
			"archetype": arch,
			"heightPermille": h_permille,
			"shoulderPermille": 1080 if arch == "stout" else (940 if arch == "petite" else 1000),
			"waistPermille": 1060 if arch == "stout" else (940 if arch == "petite" else 1000),
			"hipPermille": 1040 if arch == "stout" else (960 if arch == "petite" else 1000),
			"musclePermille": 1120 if arch == "stout" else (920 if arch == "petite" else 1000),
		},
		"heightScale": snappedf(float(h_permille) / 1000.0, 0.001),
		"heightCm": h_cm,
		"facePresetId": "face_default_01",
		"hairstyleId": "c6_rc_hair_wavy_short",
		"eyebrowId": "brow_natural_01",
		"beardId": null,
		"earHornAttachmentId": null,
		"skinToneHex": "#dca57c",
		"hairColorHex": "#2b211a",
		"eyeIrisHex": "#3d6e8c",
		"eyePupilStyle": "round",
		"eyebrowColorHex": "#241c16",
		"beardColorHex": "#2b211a",
		"tattooScarId": null,
		"paletteChannels": {
			"skin_base": "#dca57c",
			"hair_base": "#2b211a",
			"iris_bright": "#3d6e8c",
			"brow": "#241c16",
			"fabric_primary": "#" + tunic_c.to_html(false),
			"fabric_trim": "#" + boot_c.to_html(false),
			"leather": "#" + trouser_c.to_html(false),
		},
		"generatorVersion": 1,
		"revision": 1,
	}


func _extract_palette_overrides_from_recipe(recipe: Dictionary) -> Dictionary:
	var out: Dictionary = {}
	var pch_v: Variant = recipe.get("paletteChannels", recipe.get("palette_channels", null))
	if pch_v is Dictionary:
		for k: Variant in (pch_v as Dictionary).keys():
			out[str(k)] = str((pch_v as Dictionary)[k])
	var skin_hex: String = str(recipe.get("skinToneHex", recipe.get("skin_tone_hex", ""))).strip_edges()
	var hair_hex: String = str(recipe.get("hairColorHex", recipe.get("hair_color_hex", ""))).strip_edges()
	var iris_hex: String = str(recipe.get("eyeIrisHex", recipe.get("eye_iris_hex", ""))).strip_edges()
	if not skin_hex.is_empty():
		out["skin_living"] = skin_hex
		out["skin_base"] = skin_hex
	if not hair_hex.is_empty():
		out["hair"] = hair_hex
		out["hair_base"] = hair_hex
	if not iris_hex.is_empty():
		out["eye_iris"] = iris_hex
	return out


func _refresh_studio_actor() -> Dictionary:
	if _studio_actor == null:
		return {"ok": true}
	var outfit := {}
	for plan: Dictionary in _hero_mounted_v2_plans.values():
		if plan.has("r6_wardrobe"):
			outfit[plan.host_slot] = {"asset_id": plan.item_id}
	return _studio_actor.apply_live(_hero_appearance_recipe_v2, outfit)


func _normalize_hero_recipe_v2(raw_recipe: Dictionary, bump_revision: bool = false, replace_recipe: bool = false) -> Dictionary:
	if replace_recipe:
		var replacement: Dictionary = CharacterSaveAdapter.canonicalize_json(raw_recipe)
		if bump_revision:
			replacement.revision = maxi(int(_hero_appearance_recipe_v2.get("revision", 0)) + 1, int(replacement.get("revision", 1)))
		return replacement
	var base: Dictionary = _hero_appearance_recipe_v2.duplicate(true)
	if base.is_empty():
		base = _build_default_hero_recipe_v2(_get_race_spec(_selected_character_id))
	var merged: Dictionary = base.duplicate(true)
	for k: Variant in raw_recipe.keys():
		var ks: String = str(k)
		if ks == "bodyProfile" and raw_recipe[k] is Dictionary:
			var bp: Dictionary = (merged.get("bodyProfile", {}) as Dictionary).duplicate(true)
			for bk: Variant in (raw_recipe[k] as Dictionary).keys():
				bp[str(bk)] = (raw_recipe[k] as Dictionary)[bk]
			merged["bodyProfile"] = bp
		elif ks == "paletteChannels" and raw_recipe[k] is Dictionary:
			var pc: Dictionary = (merged.get("paletteChannels", {}) as Dictionary).duplicate(true)
			for pk: Variant in (raw_recipe[k] as Dictionary).keys():
				pc[str(pk)] = str((raw_recipe[k] as Dictionary)[pk])
			merged["paletteChannels"] = pc
		else:
			merged[ks] = raw_recipe[k]

	# Normalize canonical fields required by CharacterSaveAdapter.validate_appearance_recipe
	merged["schemaVersion"] = CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION
	merged["actorId"] = "player_hero"
	merged["rigVersion"] = CharacterSaveAdapter.CANONICAL_RIG_VERSION_V2
	var raw_race: String = str(merged.get("raceId", _selected_character_id))
	var rnorm: Dictionary = CharacterSaveAdapter.normalize_legacy_race_id(raw_race)
	merged["raceId"] = str(rnorm.get("race_id", "c2_rc_race_morningstar_human"))

	var bp_out: Dictionary = (merged.get("bodyProfile", {}) as Dictionary).duplicate(true)
	var arch_s: String = str(bp_out.get("archetype", merged.get("rigProfileId", "standard"))).strip_edges().to_lower()
	if not (arch_s in ["petite", "standard", "stout"]):
		arch_s = "standard"
	bp_out["archetype"] = arch_s
	if not CharacterSaveAdapter.is_valid_slug(str(bp_out.get("profileId", ""))):
		bp_out["profileId"] = "body_%s" % arch_s
	var hp_val: int = int(bp_out.get("heightPermille", int(round(float(merged.get("heightScale", 1.0)) * 1000.0))))
	hp_val = clampi(hp_val, CharacterSaveAdapter.HEIGHT_PERMILLE_MIN, CharacterSaveAdapter.HEIGHT_PERMILLE_MAX)
	bp_out["heightPermille"] = hp_val
	for mk: String in ["shoulderPermille", "waistPermille", "hipPermille", "musclePermille"]:
		bp_out[mk] = clampi(int(bp_out.get(mk, 1000)), CharacterSaveAdapter.BODY_MORPH_PERMILLE_MIN, CharacterSaveAdapter.BODY_MORPH_PERMILLE_MAX)
	merged["bodyProfile"] = bp_out
	merged["rigProfileId"] = arch_s
	merged["heightScale"] = snappedf(float(hp_val) / 1000.0, 0.001)
	merged["heightCm"] = clampi(int(merged.get("heightCm", int(round(176.0 * (float(hp_val) / 1000.0))))), CharacterSaveAdapter.HEIGHT_CM_MIN, CharacterSaveAdapter.HEIGHT_CM_MAX)

	for slug_k: Array in [
		["facePresetId", "face_default_01"],
		["hairstyleId", "c6_rc_hair_wavy_short"],
		["eyebrowId", "brow_natural_01"],
	]:
		var sk: String = str(slug_k[0])
		if not CharacterSaveAdapter.is_valid_slug(str(merged.get(sk, ""))):
			merged[sk] = str(slug_k[1])

	for hex_k: Array in [
		["skinToneHex", "#dca57c"],
		["hairColorHex", "#2b211a"],
		["eyeIrisHex", "#3d6e8c"],
		["eyebrowColorHex", "#241c16"],
	]:
		var hk: String = str(hex_k[0])
		var hv: String = str(merged.get(hk, "")).strip_edges().to_lower()
		if not CharacterSaveAdapter.is_valid_hex_color(hv):
			hv = str(hex_k[1])
		merged[hk] = hv

	var pupil_s: String = str(merged.get("eyePupilStyle", "round")).strip_edges().to_lower()
	if not CharacterSaveAdapter.VALID_EYE_PUPIL_STYLES.has(pupil_s):
		pupil_s = "round"
	merged["eyePupilStyle"] = pupil_s
	merged["generatorVersion"] = maxi(1, int(merged.get("generatorVersion", 1)))

	var prev_rev: int = int(base.get("revision", 1))
	var next_rev: int = maxi(1, int(merged.get("revision", prev_rev)))
	if bump_revision:
		next_rev = maxi(prev_rev + 1, next_rev)
	merged["revision"] = next_rev

	var pch_in: Dictionary = (merged.get("paletteChannels", {}) as Dictionary).duplicate(true)
	var pch: Dictionary = {}
	for ck_raw: Variant in pch_in.keys():
		var ck: String = str(ck_raw).strip_edges()
		var cv: String = str(pch_in[ck_raw]).strip_edges().to_lower()
		if not CharacterSaveAdapter.is_valid_hex_color(cv):
			continue
		if AppearanceDraftController.CANONICAL_PALETTE_CHANNELS_15.has(ck):
			pch[ck] = cv
		elif ck == "skin_living":
			pch["skin_base"] = cv
		elif ck == "hair":
			pch["hair_base"] = cv
		elif ck == "eye_iris":
			pch["iris_bright"] = cv
		elif ck == "cloth_primary":
			pch["fabric_primary"] = cv
		elif ck == "cloth_secondary":
			pch["leather"] = cv
		elif ck == "cloth_accent":
			pch["fabric_trim"] = cv
	pch["skin_base"] = str(merged["skinToneHex"])
	pch["hair_base"] = str(merged["hairColorHex"])
	pch["iris_dark"] = str(merged["eyeIrisHex"])
	if not pch.has("iris_bright"):
		pch["iris_bright"] = str(merged["eyeIrisHex"])
	pch["brow"] = str(merged["eyebrowColorHex"])
	merged["paletteChannels"] = pch
	return CharacterSaveAdapter.canonicalize_json(merged) as Dictionary


func _init_character_v2_services() -> void:
	var adapter: CharacterSaveAdapter = get_character_save_adapter()
	adapter.clear_state("quicksave", _world_seed_id)
	var replicator: CharacterReplicationController = get_character_replicator()
	replicator.reset()
	replicator.set_authority(true, 1)

	# Bind NetSession inside SeedSubsystemHub if available
	if _subsystem_hub != null and is_instance_valid(_subsystem_hub) and _subsystem_hub.has_method("get_subsystem"):
		var net_v: Variant = _subsystem_hub.call("get_subsystem", "net_session")
		if net_v is Node and is_instance_valid(net_v) and (net_v as Node).has_method("bind_subsystem_hub"):
			(net_v as Node).call("bind_subsystem_hub", _subsystem_hub)

	# Register hero into hub + adapter + replicator
	_sync_hero_record_to_adapter_and_hub()

	# Index & register initial NPCs spawned by NpcAppearancePresenter into adapter + replicator + zone cache
	_index_live_npcs_for_character_v2()
	replicator.sync_from_adapter(adapter)


func _finalize_character_v2_boot() -> void:
	if is_instance_valid(hud):
		hud.set_character_race_locked(_studio_embarked)
	# Apply launch-configured new-game custom appearance or legacy character save when not loading F5/F9 save
	if not bool(_launch_config.get("load_save", false)):
		var launch_recipe: Variant = _launch_config.get("appearance_recipe", null)
		if launch_recipe is Dictionary and not (launch_recipe as Dictionary).is_empty():
			var committed := (launch_recipe as Dictionary).duplicate(true)
			committed.erase("wardrobe")
			apply_player_appearance_recipe_v2(committed, {"source": "launch_config", "replace_recipe": _studio_embarked, "bump_revision": not _studio_embarked})
			if _studio_embarked:
				_grant_origin_outfit(committed)
		var launch_legacy: Variant = _launch_config.get("legacy_character_save", null)
		if launch_legacy is Dictionary and not (launch_legacy as Dictionary).is_empty():
			restore_legacy_character_save(launch_legacy as Dictionary, "launch_legacy")


func _grant_origin_outfit(recipe: Dictionary) -> void:
	var origin: String = recipe.get("originId", "harbor")
	var preset: String = StudioSites.STARTER_PRESETS.get(origin, "harbor_mariner")
	if is_instance_valid(_wardrobe_1p_sync):
		_wardrobe_1p_sync.equip_outfit_preset(preset, false)
	for item: String in SeedWardrobe1pSync.OUTFIT_PRESETS[preset].values():
		if item not in ["cloak_none", "glove_none"]:
			_inventory[item] = 1
	for item: Dictionary in StudioFlow.starter_gear_for(recipe):
		_inventory[item.id] = 1


func _cleanup_character_v2_runtime() -> void:
	if hud != null and is_instance_valid(hud):
		if hud.has_method("is_character_customizer_open") and bool(hud.call("is_character_customizer_open")):
			hud.call("close_character_customizer", true)
		if hud.has_method("get_character_customizer"):
			var cust: Variant = hud.call("get_character_customizer")
			if cust is Node and is_instance_valid(cust):
				if (cust as Node).has_method("cleanup"):
					(cust as Node).call("cleanup")
	_teardown_hero_character_v2_nodes()
	if _local_character_hub_shim != null and is_instance_valid(_local_character_hub_shim):
		if _local_character_hub_shim.get_parent() != null:
			_local_character_hub_shim.get_parent().remove_child(_local_character_hub_shim)
		_local_character_hub_shim.free()
	_local_character_hub_shim = null
	_hero_facial_channels = null
	_hero_appearance_recipe_v2.clear()
	_hero_mounted_v2_plans.clear()
	_loaded_character_zones.clear()
	_zone_character_specs_cache.clear()
	_zone_character_signatures_cache.clear()
	if _character_replicator != null:
		_character_replicator.reset()
	_character_replicator = null
	if _character_save_adapter != null:
		_character_save_adapter.clear_state("quicksave", _world_seed_id)
	_character_save_adapter = null


func _build_character_record_for_adapter(
	stable_id: String,
	recipe: Dictionary,
	assembler: CharacterAssembler,
	is_player: bool,
	extra_meta: Dictionary = {}
) -> Dictionary:
	var canon_recipe: Dictionary = CharacterSaveAdapter.canonicalize_json(recipe) as Dictionary
	var app_rev: int = maxi(1, int(canon_recipe.get("revision", 1)))
	canon_recipe["revision"] = app_rev
	var loadout_rev: int = assembler.get_revision() if (assembler != null and is_instance_valid(assembler)) else 0
	var worn_layers: Dictionary = {"L1": {}, "L2": {}, "L3": {}, "L4": {}}
	var inv_slots: Dictionary = {}
	var refcounts: Dictionary = {}
	var hidden_regions: Array = []

	if assembler != null and is_instance_valid(assembler):
		var recs: Dictionary = assembler.get_mounted_records()
		var rkeys: Array = recs.keys()
		rkeys.sort()
		for rk_v: Variant in rkeys:
			var rdict: Dictionary = recs[rk_v] as Dictionary
			var iid: String = str(rdict.get("item_instance_id", rk_v))
			var gid: String = str(rdict.get("item_id", ""))
			var hslot: String = str(rdict.get("host_slot", "upper_outfit"))
			if hslot.is_empty():
				hslot = "upper_outfit"
			var mslots: Array = (rdict.get("mount_slots", ["outer_top"]) as Array).duplicate()
			var layer_n: int = clampi(int(rdict.get("layer", 2)), 1, 4)
			var dyes: Dictionary = {}
			var raw_pal: Variant = rdict.get("palette_overrides", {})
			if raw_pal is Dictionary:
				for dk: Variant in (raw_pal as Dictionary).keys():
					dyes[str(dk)] = str((raw_pal as Dictionary)[dk])
			var item_ref: Dictionary = {
				"itemInstanceId": iid,
				"garmentId": gid,
				"hostSlot": hslot,
				"mountSlots": mslots,
				"layer": layer_n,
				"dyeChannels": dyes,
				"hiddenByOverride": false,
			}
			var lbucket: Dictionary = worn_layers["L%d" % layer_n] as Dictionary
			for ms_v: Variant in mslots:
				lbucket[str(ms_v)] = item_ref.duplicate(true)
			inv_slots[hslot] = iid
		refcounts = assembler.get_body_mask_refcounts()
		for reg_k: Variant in refcounts.keys():
			if int(refcounts[reg_k]) > 0:
				hidden_regions.append(str(reg_k))
		hidden_regions.sort()

	var hair_st: Dictionary = {}
	if assembler != null and is_instance_valid(assembler):
		hair_st = assembler.get_hair_coexistence_state()
	var active_hw: Variant = str(hair_st.get("active_headwear_item_id", ""))
	if str(active_hw).is_empty():
		active_hw = null
	var hair_state_v2: Dictionary = {
		"activeHairstyleId": str(canon_recipe.get("hairstyleId", "c6_rc_hair_wavy_short")),
		"renderVariant": str(hair_st.get("render_variant", "hair.default")),
		"hiddenRegions": (hair_st.get("hidden_regions", []) as Array).duplicate(),
		"activeHeadwearItemId": active_hw,
	}

	var rec: Dictionary = {
		"stableId": stable_id,
		"isPlayer": is_player,
		"isNamedNpc": bool(extra_meta.get("is_named_npc", false)),
		"cultureId": str(extra_meta.get("culture_id", "freeport")),
		"role": str(extra_meta.get("role", "adventurer" if is_player else "civilian")),
		"districtId": str(extra_meta.get("district", _active_district_id)),
		"appearanceRevision": app_rev,
		"loadoutRevision": loadout_rev,
		"appearanceRecipe": canon_recipe,
		"loadoutState": {
			"loadout": {
				"schemaVersion": CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION,
				"actorId": stable_id,
				"revision": loadout_rev,
				"inventorySlots": inv_slots,
				"wornLayers": worn_layers,
				"hairState": hair_state_v2,
			},
			"maskedZoneRefcount": refcounts,
			"hiddenBodyRegions": hidden_regions,
		},
		"missingAssetGaps": [],
		"appliedCmdIds": [],
		"commandReceipts": {},
	}
	return CharacterSaveAdapter.canonicalize_json(rec) as Dictionary


func _sync_hero_record_to_adapter_and_hub() -> Dictionary:
	if _hero_appearance_recipe_v2.is_empty():
		_hero_appearance_recipe_v2 = _build_default_hero_recipe_v2(_get_race_spec(_selected_character_id))
	var norm_recipe: Dictionary = _normalize_hero_recipe_v2(_hero_appearance_recipe_v2, false, _studio_embarked)
	_hero_appearance_recipe_v2 = norm_recipe

	if _subsystem_hub != null and is_instance_valid(_subsystem_hub) and _subsystem_hub.has_method("register_character_v2"):
		_subsystem_hub.call("register_character_v2", norm_recipe)

	var adapter: CharacterSaveAdapter = get_character_save_adapter()
	var hero_rec: Dictionary = _build_character_record_for_adapter(
		"player_hero",
		norm_recipe,
		_hero_assembler_v2,
		true,
		{"culture_id": "morningstar", "role": "adventurer", "district": _active_district_id}
	)
	var up_res: Dictionary = adapter.upsert_committed_record(hero_rec)
	if _character_replicator != null:
		_character_replicator.register_authoritative_actor(hero_rec, 1)
	return up_res


func _index_live_npcs_for_character_v2() -> void:
	_loaded_character_zones.clear()
	_zone_character_specs_cache.clear()
	_zone_character_signatures_cache.clear()
	if _npc_ecology == null or not is_instance_valid(_npc_ecology) or not _npc_ecology.has_method("get_npcs"):
		return
	var adapter: CharacterSaveAdapter = get_character_save_adapter()
	var npcs_v: Variant = _npc_ecology.call("get_npcs")
	if not (npcs_v is Array):
		return
	for npc_raw: Variant in (npcs_v as Array):
		if not (npc_raw is Dictionary):
			continue
		var npc: Dictionary = npc_raw as Dictionary
		var nid: String = str(npc.get("id", "")).strip_edges()
		if nid.is_empty():
			continue
		var dist: String = str(npc.get("district", "hydro_mill")).strip_edges()
		if dist.is_empty():
			dist = "hydro_mill"
		if not _loaded_character_zones.has(dist):
			_loaded_character_zones[dist] = {
				"zone_id": dist,
				"loaded": true,
				"npc_ids": [],
				"unload_count": 0,
				"reload_count": 0,
			}
			_zone_character_specs_cache[dist] = []
			_zone_character_signatures_cache[dist] = {}
		var zrec: Dictionary = _loaded_character_zones[dist] as Dictionary
		var z_ids: Array = zrec["npc_ids"] as Array
		if not z_ids.has(nid):
			z_ids.append(nid)
		var home_p: Vector3 = npc.get("home_pos", Vector3.ZERO) as Vector3
		var spec_entry: Dictionary = {
			"id": nid,
			"stable_npc_id": nid,
			"is_named_npc": bool(npc.get("is_named_npc", false)),
			"culture_id": str(npc.get("culture_id", "freeport")),
			"role": str(npc.get("role", "town_guard")),
			"name_zh": str(npc.get("name_zh", nid)),
			"name_en": str(npc.get("name_en", nid)),
			"entry_id": str(npc.get("entry_id", "c2_rc_race_morningstar_human")),
			"district": dist,
			"pos": home_p,
			"rot_y_deg": rad_to_deg(float(npc.get("home_yaw", 0.0))),
		}
		(_zone_character_specs_cache[dist] as Array).append(spec_entry)
		(_zone_character_signatures_cache[dist] as Dictionary)[nid] = str(npc.get("visual_signature", ""))

		# Sync NPC into CharacterSaveAdapter
		var identity: Dictionary = npc.get("appearance_identity", {}) as Dictionary
		var npc_recipe_raw: Dictionary = (identity.get("appearance_recipe", {}) as Dictionary).duplicate(true)
		var npc_recipe: Dictionary = _normalize_npc_recipe_for_adapter(nid, npc_recipe_raw, identity, npc)
		var npc_asm: CharacterAssembler = npc.get("character_assembler", null) as CharacterAssembler
		var npc_record: Dictionary = _build_character_record_for_adapter(nid, npc_recipe, npc_asm, false, {
			"is_named_npc": bool(npc.get("is_named_npc", false)),
			"culture_id": str(npc.get("culture_id", "freeport")),
			"role": str(npc.get("role", "town_guard")),
			"district": dist,
		})
		adapter.upsert_committed_record(npc_record)


func _normalize_npc_recipe_for_adapter(
	npc_id: String,
	raw_recipe: Dictionary,
	identity: Dictionary,
	npc_rec: Dictionary
) -> Dictionary:
	var r: Dictionary = raw_recipe.duplicate(true)
	r["schemaVersion"] = CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION
	r["actorId"] = npc_id
	r["rigVersion"] = CharacterSaveAdapter.CANONICAL_RIG_VERSION_V2
	var raw_race: String = str(r.get("raceId", identity.get("race_id", npc_rec.get("entry_id", "c2_rc_race_morningstar_human"))))
	r["raceId"] = str(CharacterSaveAdapter.normalize_legacy_race_id(raw_race).get("race_id", "c2_rc_race_morningstar_human"))
	var arch_s: String = str(identity.get("body_archetype", "standard")).strip_edges().to_lower()
	if not (arch_s in ["petite", "standard", "stout"]):
		arch_s = "standard"
	var bp: Dictionary = (r.get("bodyProfile", {}) as Dictionary).duplicate(true)
	if not CharacterSaveAdapter.is_valid_slug(str(bp.get("profileId", ""))):
		bp["profileId"] = "body_%s" % arch_s
	bp["archetype"] = arch_s
	bp["heightPermille"] = clampi(int(bp.get("heightPermille", identity.get("height_permille", 1000))), CharacterSaveAdapter.HEIGHT_PERMILLE_MIN, CharacterSaveAdapter.HEIGHT_PERMILLE_MAX)
	bp["shoulderPermille"] = clampi(int(bp.get("shoulderPermille", identity.get("shoulder_permille", 1000))), CharacterSaveAdapter.BODY_MORPH_PERMILLE_MIN, CharacterSaveAdapter.BODY_MORPH_PERMILLE_MAX)
	bp["waistPermille"] = clampi(int(bp.get("waistPermille", identity.get("waist_permille", 1000))), CharacterSaveAdapter.BODY_MORPH_PERMILLE_MIN, CharacterSaveAdapter.BODY_MORPH_PERMILLE_MAX)
	bp["hipPermille"] = clampi(int(bp.get("hipPermille", identity.get("hip_permille", 1000))), CharacterSaveAdapter.BODY_MORPH_PERMILLE_MIN, CharacterSaveAdapter.BODY_MORPH_PERMILLE_MAX)
	bp["musclePermille"] = clampi(int(bp.get("musclePermille", identity.get("muscle_permille", 1000))), CharacterSaveAdapter.BODY_MORPH_PERMILLE_MIN, CharacterSaveAdapter.BODY_MORPH_PERMILLE_MAX)
	r["bodyProfile"] = bp
	r["heightCm"] = clampi(int(r.get("heightCm", identity.get("height_cm", 176))), CharacterSaveAdapter.HEIGHT_CM_MIN, CharacterSaveAdapter.HEIGHT_CM_MAX)
	for pair: Array in [
		["facePresetId", str(identity.get("face_preset_id", "face_default_01"))],
		["hairstyleId", str(identity.get("hairstyle_id", "c6_rc_hair_wavy_short"))],
		["eyebrowId", str(identity.get("eyebrow_id", "brow_natural_01"))],
	]:
		var pk: String = str(pair[0])
		var cand: String = str(r.get(pk, pair[1]))
		r[pk] = cand if CharacterSaveAdapter.is_valid_slug(cand) else "default_01"
	for hpair: Array in [
		["skinToneHex", str(identity.get("skin_tone_hex", "#dca57c"))],
		["hairColorHex", str(identity.get("hair_color_hex", "#2b211a"))],
		["eyeIrisHex", str(identity.get("eye_iris_hex", "#3d6e8c"))],
		["eyebrowColorHex", str(identity.get("eyebrow_color_hex", "#241c16"))],
	]:
		var hk: String = str(hpair[0])
		var hv: String = str(r.get(hk, hpair[1])).strip_edges().to_lower()
		r[hk] = hv if CharacterSaveAdapter.is_valid_hex_color(hv) else "#554433"
	var pstyle: String = str(r.get("eyePupilStyle", identity.get("eye_pupil_style", "round"))).strip_edges().to_lower()
	r["eyePupilStyle"] = pstyle if CharacterSaveAdapter.VALID_EYE_PUPIL_STYLES.has(pstyle) else "round"
	r["generatorVersion"] = maxi(1, int(r.get("generatorVersion", 1)))
	r["revision"] = maxi(1, int(r.get("revision", 1)))
	return CharacterSaveAdapter.canonicalize_json(r) as Dictionary


# ---- Flow 1: New-Game Character Creation (`CharacterCustomizer` / `AppearanceDraftController`) ----

class _LocalCharacterAppearanceHubShim extends Node:
	var _recipes: Dictionary = {}
	var _revisions: Dictionary = {}
	var _receipts_by_cmd: Dictionary = {}
	var _validator: AppearanceDraftController = null

	func _ensure_validator() -> AppearanceDraftController:
		if _validator == null:
			_validator = AppearanceDraftController.new()
		return _validator

	func register_character_v2(recipe: Dictionary) -> Dictionary:
		var aid: String = str(recipe.get("actorId", "player_hero")).strip_edges()
		if aid.is_empty():
			aid = "player_hero"
		var rev: int = maxi(1, int(recipe.get("revision", 1)))
		var copy: Dictionary = recipe.duplicate(true)
		copy["actorId"] = aid
		copy["revision"] = rev
		_recipes[aid] = copy
		_revisions[aid] = rev
		return {"ok": true, "actor_id": aid, "appearance_revision": rev, "recipe": copy.duplicate(true)}

	func get_character_appearance(actor_id: String) -> Dictionary:
		var aid: String = actor_id.strip_edges()
		if not _recipes.has(aid):
			return {"ok": false, "code": "unknown_actor", "error": "Unknown actor '%s'" % aid}
		return {
			"ok": true,
			"actor_id": aid,
			"appearance_revision": int(_revisions.get(aid, 1)),
			"recipe": (_recipes[aid] as Dictionary).duplicate(true),
		}

	func update_character_appearance(cmd_id: String, actor_id: String, edit: Dictionary) -> Dictionary:
		var aid: String = actor_id.strip_edges()
		var cid: String = cmd_id.strip_edges()
		if not cid.is_empty() and _receipts_by_cmd.has(cid):
			var prev: Dictionary = (_receipts_by_cmd[cid] as Dictionary).duplicate(true)
			prev["is_idempotent_replay"] = true
			return prev
		var cur_rev: int = int(_revisions.get(aid, 1))
		if edit.has("expected_revision") and int(edit["expected_revision"]) != cur_rev:
			return {
				"ok": false,
				"code": "revision_mismatch",
				"error": "Expected revision %d, actual %d" % [int(edit["expected_revision"]), cur_rev],
			}
		var rec_v: Variant = edit.get("recipe", null)
		if not (rec_v is Dictionary):
			return {"ok": false, "code": "invalid_edit", "error": "Missing recipe dictionary"}
		var candidate: Dictionary = (rec_v as Dictionary).duplicate(true)
		candidate["actorId"] = aid
		var val_res: Dictionary = _ensure_validator().validate_recipe(candidate)
		if not bool(val_res.get("ok", false)):
			return val_res
		var next_rev: int = cur_rev + 1
		candidate["revision"] = next_rev
		_recipes[aid] = candidate
		_revisions[aid] = next_rev
		var receipt: Dictionary = {
			"ok": true,
			"actor_id": aid,
			"cmd_id": cid,
			"committed_revision": next_rev,
			"recipe": candidate.duplicate(true),
			"is_idempotent_replay": false,
		}
		if not cid.is_empty():
			_receipts_by_cmd[cid] = receipt.duplicate(true)
		return receipt


func _has_active_rust_character_bridge() -> bool:
	if _subsystem_hub == null or not is_instance_valid(_subsystem_hub):
		return false
	if _subsystem_hub.has_method("get_diagnostics"):
		var diag: Dictionary = _subsystem_hub.call("get_diagnostics") as Dictionary
		return bool(diag.get("character_motion_loaded", false)) or bool(diag.get("rust_hub_loaded", false))
	return false


func _get_character_customizer_hub(initial_recipe: Dictionary) -> Node:
	if _has_active_rust_character_bridge():
		if _subsystem_hub.has_method("register_character_v2") and not initial_recipe.is_empty():
			_subsystem_hub.call("register_character_v2", initial_recipe)
		return _subsystem_hub
	if _local_character_hub_shim == null or not is_instance_valid(_local_character_hub_shim):
		_local_character_hub_shim = _LocalCharacterAppearanceHubShim.new()
		_local_character_hub_shim.name = "LocalCharacterAppearanceHubShim"
		add_child(_local_character_hub_shim)
	if not initial_recipe.is_empty():
		_local_character_hub_shim.call("register_character_v2", initial_recipe)
	return _local_character_hub_shim


func open_magic_mirror() -> Dictionary:
	if not is_instance_valid(hud) or not is_instance_valid(player) or _is_in_dungeon():
		return {"ok": false, "code": "mirror_site_required"}
	var site := _studio_sites.locate(player.global_position)
	var recipe := get_player_appearance_recipe_v2()
	var check := _studio_flow.begin_mirror(site, recipe, apply_player_appearance_recipe_v2)
	if not check.get("ok", false):
		hud.show_toast(check.get("error", "请在住宅、旅店或营地使用魔镜。"))
		return check
	if _cursor_locked:
		_set_cursor_locked(false)
	var opened := hud.open_character_customizer(null, "player_hero", null, recipe, "mirror", _studio_flow.commit_mirror)
	if not opened.get("ok", false):
		_studio_flow.cancel_mirror()
	return opened


func open_character_customizer(initial_recipe: Dictionary = {}) -> Dictionary:
	if _studio_embarked:
		return open_magic_mirror()
	var eff_recipe: Dictionary = initial_recipe.duplicate(true) if not initial_recipe.is_empty() else _hero_appearance_recipe_v2.duplicate(true)
	if eff_recipe.is_empty():
		eff_recipe = _build_default_hero_recipe_v2(_get_race_spec(_selected_character_id))
	if hud != null and is_instance_valid(hud) and hud.has_method("open_character_customizer"):
		# Use authoritative Rust SeedSubsystemHub whenever GDExtension is loaded; fall back cleanly
		# to local validated GDScript bridge shim when running pure-GDScript headless suites.
		# Pass null preview_assembler so cancelling edits NEVER mutates the live hero assembler!
		var active_hub: Node = _get_character_customizer_hub(eff_recipe)
		return hud.call("open_character_customizer", active_hub, "player_hero", null, eff_recipe) as Dictionary
	return {"ok": false, "code": "hud_unavailable", "error": "SeedHud is unavailable"}


func close_character_customizer(cancel_draft: bool = true) -> void:
	if hud != null and is_instance_valid(hud) and hud.has_method("close_character_customizer"):
		hud.call("close_character_customizer", cancel_draft)


func create_new_game_character_via_customizer(edits: Dictionary, commit: bool = true) -> Dictionary:
	var open_res: Dictionary = open_character_customizer(_hero_appearance_recipe_v2)
	if not bool(open_res.get("ok", false)):
		return open_res
	var cust: CharacterCustomizer = hud.get_character_customizer() if (hud != null and hud.has_method("get_character_customizer")) else null
	if cust == null or not is_instance_valid(cust):
		return {"ok": false, "code": "customizer_missing", "error": "CharacterCustomizer node missing"}

	if edits.has("race_id"):
		cust.select_race(str(edits["race_id"]))
	elif edits.has("raceId"):
		cust.select_race(str(edits["raceId"]))
	if edits.has("body_build"):
		cust.select_body_build(str(edits["body_build"]))
	if edits.has("height_scale"):
		cust.set_height_scale(float(edits["height_scale"]))
	elif edits.has("heightScale"):
		cust.set_height_scale(float(edits["heightScale"]))
	if edits.has("body_morphs") and edits["body_morphs"] is Dictionary:
		var bm: Dictionary = edits["body_morphs"] as Dictionary
		cust.set_body_morphs(
			int(bm.get("shoulderPermille", 1000)),
			int(bm.get("waistPermille", 1000)),
			int(bm.get("hipPermille", 1000)),
			int(bm.get("musclePermille", 1000))
		)
	if edits.has("face_preset_id"):
		cust.select_face_preset(str(edits["face_preset_id"]))
	if edits.has("hairstyle_id"):
		cust.select_hairstyle(str(edits["hairstyle_id"]))
	if edits.has("eyebrow_id"):
		cust.select_eyebrow(str(edits["eyebrow_id"]))
	if edits.has("skin_color"):
		cust.select_skin_color(str(edits["skin_color"]))
	if edits.has("hair_color"):
		cust.select_hair_color(str(edits["hair_color"]))
	if edits.has("eye_iris_color"):
		cust.select_eye_iris_color(str(edits["eye_iris_color"]))

	if not commit:
		var cancel_res: Dictionary = cust.cancel_changes()
		close_character_customizer(true)
		return {
			"ok": true,
			"committed": false,
			"cancel_receipt": cancel_res,
			"live_recipe": get_player_appearance_recipe_v2(),
		}

	var cmd_id: String = _next_character_v2_cmd_id("customizer_confirm")
	var conf_res: Dictionary = cust.confirm_changes(cmd_id)
	return {
		"ok": bool(conf_res.get("ok", false)),
		"committed": bool(conf_res.get("ok", false)),
		"confirm_receipt": conf_res,
		"live_recipe": get_player_appearance_recipe_v2(),
	}


func _on_hud_character_customizer_confirmed(receipt: Dictionary) -> void:
	if receipt.get("live_applied", false):
		return
	_applying_customizer_receipt = true
	var rec: Dictionary = (receipt.get("recipe", {}) as Dictionary).duplicate(true)
	if not rec.is_empty():
		apply_player_appearance_recipe_v2(rec, {"source": "character_customizer", "receipt": receipt})
	_applying_customizer_receipt = false


func _on_hud_character_customizer_closed(_committed: bool) -> void:
	_studio_flow.cancel_mirror()
	_applying_customizer_receipt = false


func apply_player_appearance_recipe_v2(recipe: Dictionary, opts: Dictionary = {}) -> Dictionary:
	if recipe.is_empty():
		return {"ok": false, "code": "empty_appearance_recipe", "error": "Appearance recipe is empty"}

	if opts.has("expected_revision") and int(opts.expected_revision) != int(_hero_appearance_recipe_v2.get("revision", -1)):
		return {"ok": false, "code": "mirror_revision_conflict", "error": "角色档案已变更，请重新打开魔镜。"}
	var previous_recipe := _hero_appearance_recipe_v2.duplicate(true)
	var prev_race_id: String = str(_hero_appearance_recipe_v2.get("raceId", ""))
	var bump_rev: bool = bool(opts.get("bump_revision", true))
	var replace := bool(opts.get("replace_recipe", false))
	if replace:
		var checked := get_character_save_adapter().validate_appearance_recipe(recipe)
		if not checked.get("ok", false):
			return checked
	var norm_recipe: Dictionary = _normalize_hero_recipe_v2(recipe, bump_rev, replace)
	var next_race_id: String = str(norm_recipe.get("raceId", "c2_rc_race_morningstar_human"))
	_hero_appearance_recipe_v2 = norm_recipe

	# Map canonical v2 race back to playable race id if matched, and re-hydrate if race changed
	var mapped_playable: String = _normalize_race_id(next_race_id)
	var race_changed: bool = (not prev_race_id.is_empty() and prev_race_id != next_race_id) or (mapped_playable != _selected_character_id and _is_known_playable_race_entry(next_race_id))
	if _is_known_playable_race_entry(next_race_id):
		_selected_character_id = mapped_playable

	if race_changed and bool(opts.get("allow_rehydrate", true)):
		_preserving_custom_recipe_on_rehydrate = true
		_hydrate_player_voxel_avatar()
		_preserving_custom_recipe_on_rehydrate = false
	else:
		# Apply palette, hairstyle, and stature directly onto live AvatarRig & CharacterAssembler
		if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2):
			var pal_ov: Dictionary = _extract_palette_overrides_from_recipe(norm_recipe)
			_hero_avatar_rig_v2.set_saved_hairstyle_id(str(norm_recipe.get("hairstyleId", "c6_rc_hair_wavy_short")))
			_hero_avatar_rig_v2.set_palette_overrides(pal_ov, true)
			var hs_val: float = float(norm_recipe.get("heightScale", 1.0))
			var bp_d: Dictionary = norm_recipe.get("bodyProfile", {}) as Dictionary
			var sh_scale: float = float(bp_d.get("shoulderPermille", 1000)) / 1000.0
			_hero_avatar_rig_v2.scale = Vector3(
				clampf(0.5 + 0.5 * sh_scale, 0.85, 1.18),
				clampf(hs_val, 0.85, 1.16),
				clampf(0.5 + 0.5 * sh_scale, 0.85, 1.18)
			)
			if _hero_assembler_v2 != null and is_instance_valid(_hero_assembler_v2):
				_hero_assembler_v2.set_actor_palette(pal_ov)

	var visual := _refresh_studio_actor()
	if not visual.ok:
		_hero_appearance_recipe_v2 = previous_recipe
		_refresh_studio_actor()
		return visual
	# Sync 1P hands skin tone & eye-height scale via SeedWardrobe1pSync
	if _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync) and _wardrobe_1p_sync.has_method("apply_appearance_recipe_v2"):
		_wardrobe_1p_sync.call("apply_appearance_recipe_v2", norm_recipe, false)
	elif player != null:
		player.set_avatar_eye_height_scale(clampf(float(norm_recipe.get("heightScale", 1.0)), 0.72, 1.18))

	# Update facial channels iris/pupil config & rebind immediately
	if _hero_facial_channels != null:
		var iris_c: Color = AvatarRig.parse_palette_color(norm_recipe.get("eyeIrisHex", "#3d6e8c"), Color(0.24, 0.43, 0.55, 1.0))
		_hero_facial_channels.configure_species(true, 0.0, 1, str(norm_recipe.get("eyePupilStyle", "round")), iris_c, false)

	var rebind_res: Dictionary = rebind_player_rig_and_expression()
	var sync_res: Dictionary = _sync_hero_record_to_adapter_and_hub()

	if hud != null and is_instance_valid(hud):
		hud.set_active_race_highlight(_selected_character_id)

	character_appearance_committed.emit("player_hero", norm_recipe.duplicate(true))
	return {
		"ok": true,
		"actor_id": "player_hero",
		"recipe": norm_recipe.duplicate(true),
		"rebind": rebind_res,
		"character_digest_sha256": str(sync_res.get("character_digest_sha256", "")),
	}


func _is_known_playable_race_entry(race_id: String) -> bool:
	if AppearanceDraftController.RACE_LABELS_ZH.has(race_id):
		return true
	var clean: String = race_id.strip_edges().to_lower()
	for r: Dictionary in PLAYABLE_RACES:
		if str(r["id"]).to_lower() == clean or str(r["entry_id"]).to_lower() == clean:
			return true
	return false


# ---- Flow 2: Legacy Save Character Restoration (`CharacterSaveAdapter`) ----

func restore_legacy_character_save(
	legacy_payload: Dictionary,
	slot_id: String = "legacy_restore"
) -> Dictionary:
	var adapter: CharacterSaveAdapter = get_character_save_adapter()
	var imp: Dictionary = adapter.import_character_snapshot(legacy_payload, _subsystem_hub, slot_id)
	if not bool(imp.get("ok", false)):
		return {
			"ok": false,
			"rolled_back": true,
			"code": str(imp.get("code", "legacy_restore_failed")),
			"error": str(imp.get("error", "Legacy character restore failed")),
			"state_mutated": false,
		}

	var records: Dictionary = imp.get("records", {}) as Dictionary
	var hero_rec: Dictionary = records.get("player_hero", {}) as Dictionary
	if not hero_rec.is_empty():
		var hero_recipe: Dictionary = (hero_rec.get("appearanceRecipe", {}) as Dictionary).duplicate(true)
		apply_player_appearance_recipe_v2(hero_recipe, {"source": "legacy_restore", "bump_revision": false})
		_apply_migrated_loadout_v2_to_hero(hero_rec)

	# Restore migrated player progress fields if supplied
	var prog: Dictionary = imp.get("player_progress", {}) as Dictionary
	if prog.has("world_day"):
		_world_day = maxi(1, int(prog["world_day"]))
	if prog.has("world_minutes"):
		_world_minutes = float(prog["world_minutes"])
	if prog.has("inventory") and prog["inventory"] is Dictionary:
		for ik: Variant in (prog["inventory"] as Dictionary).keys():
			_inventory[str(ik)] = (prog["inventory"] as Dictionary)[ik]

	# Reconcile migrated NPC records against live NpcAppearancePresenter with ZERO duplicates
	var npc_reconciled: int = _reconcile_npcs_from_character_records(records)
	if _character_replicator != null:
		_character_replicator.sync_from_adapter(adapter)

	return {
		"ok": true,
		"migrated_from_legacy": bool(imp.get("migrated_from_legacy", false)),
		"actor_count": int(imp.get("actor_count", records.size())),
		"npc_count": int(imp.get("npc_count", 0)),
		"npc_reconciled": npc_reconciled,
		"duplicate_npc_count": get_duplicate_npc_count(),
		"replaced_chancellor_count": int(imp.get("replaced_chancellor_count", 0)),
		"preserved_named_npc_count": int(imp.get("preserved_named_npc_count", 0)),
		"missing_asset_gap_count": int(imp.get("missing_asset_gap_count", 0)),
		"character_digest_sha256": str(imp.get("character_digest_sha256", "")),
		"hero_recipe": get_player_appearance_recipe_v2(),
	}


func _apply_migrated_loadout_v2_to_hero(hero_rec: Dictionary) -> void:
	var ls: Dictionary = hero_rec.get("loadoutState", {}) as Dictionary
	var loadout: Dictionary = ls.get("loadout", {}) as Dictionary
	if loadout.is_empty():
		return
	if _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync) and _wardrobe_1p_sync.has_method("apply_character_loadout_v2"):
		_wardrobe_1p_sync.call("apply_character_loadout_v2", loadout, _hero_appearance_recipe_v2, {}, false)
	# Also mount migrated garments into live _hero_assembler_v2 cleanly
	if _hero_assembler_v2 != null and is_instance_valid(_hero_assembler_v2):
		var wl: Dictionary = loadout.get("wornLayers", {}) as Dictionary
		var seen_inst: Dictionary = {}
		for lkey: String in ["L1", "L2", "L3", "L4"]:
			var bucket: Variant = wl.get(lkey, null)
			if not (bucket is Dictionary):
				continue
			for ms_v: Variant in (bucket as Dictionary).keys():
				var item_v: Variant = (bucket as Dictionary)[ms_v]
				if not (item_v is Dictionary):
					continue
				var item_d: Dictionary = item_v as Dictionary
				var iid: String = str(item_d.get("itemInstanceId", ""))
				if iid.is_empty() or seen_inst.has(iid):
					continue
				seen_inst[iid] = true
				var gid: String = str(item_d.get("garmentId", ""))
				if gid.is_empty():
					continue
				var plan: Dictionary = {
					"item_instance_id": iid,
					"item_id": gid,
					"host_slot": str(item_d.get("hostSlot", "upper_outfit")),
					"mount_slots": (item_d.get("mountSlots", [str(ms_v)]) as Array).duplicate(),
					"layer": clampi(int(item_d.get("layer", 2)), 1, 4),
					"body_mask": [],
					"palette_overrides": (item_d.get("dyeChannels", {}) as Dictionary).duplicate(true),
				}
				equip_player_garment_v2(plan, true, _next_character_v2_cmd_id("legacy_equip"))


func _reconcile_npcs_from_character_records(records: Dictionary) -> int:
	if _npc_ecology == null or not is_instance_valid(_npc_ecology):
		return 0
	var presenter: NpcAppearancePresenter = get_npc_appearance_presenter()
	var reconciled: int = 0
	var keys: Array = records.keys()
	keys.sort()
	for k_v: Variant in keys:
		var sid: String = str(k_v)
		var rec: Dictionary = records[k_v] as Dictionary
		if bool(rec.get("isPlayer", false)) or sid == "player_hero":
			continue
		var live_npc: Dictionary = _npc_ecology.call("get_npc_by_id", sid) as Dictionary if _npc_ecology.has_method("get_npc_by_id") else {}
		if not live_npc.is_empty():
			# Update existing NPC in-place (NEVER spawn duplicate!)
			var host_node: Node3D = live_npc.get("node", null) as Node3D
			var rec_recipe: Dictionary = rec.get("appearanceRecipe", {}) as Dictionary
			if presenter != null and host_node != null and is_instance_valid(host_node):
				var spec_upd: Dictionary = {
					"id": sid,
					"stable_npc_id": sid,
					"race_id": str(rec_recipe.get("raceId", live_npc.get("entry_id", "c2_rc_race_morningstar_human"))),
					"culture_id": str(rec.get("cultureId", live_npc.get("culture_id", "freeport"))),
					"role": str(rec.get("role", live_npc.get("role", "town_guard"))),
					"district": str(rec.get("districtId", live_npc.get("district", "hydro_mill"))),
					"is_named_npc": bool(rec.get("isNamedNpc", live_npc.get("is_named_npc", false))),
				}
				var proj: Dictionary = presenter.project_npc_actor(sid, host_node, spec_upd)
				if bool(proj.get("ok", false)):
					live_npc["avatar_rig"] = proj.get("avatar_rig", live_npc.get("avatar_rig", null))
					live_npc["character_assembler"] = proj.get("assembler", live_npc.get("character_assembler", null))
					live_npc["wearable_fitter"] = proj.get("wearable_fitter", null)
					live_npc["visual_signature"] = str(proj.get("visual_signature", live_npc.get("visual_signature", "")))
					live_npc["has_chancellor_surcoat"] = bool(proj.get("has_chancellor_surcoat", false))
					_npc_ecology.refresh_npc_visual_caches(sid)
			reconciled += 1
	_strip_npc_temp_fallback_placeholders()
	return reconciled


# ---- Flow 4: Transactional Equipment Equip / Unequip + Atomic Rollback ----

func _build_sculpted_garment_mesh_v2(plan: Dictionary) -> ArrayMesh:
	var mslots: Array = plan.get("mount_slots", plan.get("mountSlots", ["outer_top"])) as Array
	var primary_slot: String = str(mslots[0]) if not mslots.is_empty() else "outer_top"
	var dims: Vector3 = Vector3(0.46, 0.54, 0.28)
	var base_col: Color = Color(0.24, 0.36, 0.50, 1.0)
	if primary_slot in ["hat", "helmet", "crown"]:
		dims = Vector3(0.30, 0.16, 0.30)
		base_col = Color(0.42, 0.34, 0.24, 1.0)
	elif primary_slot in ["cape", "shawl", "back_accessory"]:
		dims = Vector3(0.48, 0.72, 0.08)
		base_col = Color(0.56, 0.20, 0.16, 1.0)
	elif primary_slot in ["belt", "belt.L", "belt.R", "apron"]:
		dims = Vector3(0.44, 0.12, 0.28)
		base_col = Color(0.34, 0.22, 0.12, 1.0)
	elif primary_slot in ["glove.L", "glove.R", "bracer.L", "bracer.R"]:
		dims = Vector3(0.12, 0.18, 0.12)
		base_col = Color(0.32, 0.24, 0.18, 1.0)
	elif primary_slot in ["foot.L", "foot.R"]:
		dims = Vector3(0.14, 0.16, 0.24)
		base_col = Color(0.28, 0.18, 0.12, 1.0)
	elif primary_slot in ["outer_bottom", "under_bottom", "skirt", "greaves"]:
		dims = Vector3(0.38, 0.44, 0.24)
		base_col = Color(0.22, 0.22, 0.24, 1.0)
	elif primary_slot == "armor_chest":
		dims = Vector3(0.49, 0.56, 0.31)
		base_col = Color(0.38, 0.24, 0.18, 1.0)

	var pal_v: Variant = plan.get("palette_overrides", plan.get("dye_channels", {}))
	if pal_v is Dictionary and (pal_v as Dictionary).has("cloth_primary"):
		base_col = AvatarRig.parse_palette_color((pal_v as Dictionary)["cloth_primary"], base_col)

	return LocalGeometry.prism(dims, 0.018, base_col, 1.0)


func _prepare_runtime_garment_plan_v2(raw_plan: Dictionary) -> Dictionary:
	var plan: Dictionary = raw_plan.duplicate(true)
	if (
		plan.has("mesh_resource_or_glb")
		or plan.has("meshResourceOrGlb")
		or plan.has("mesh_resource")
		or plan.has("meshResource")
		or plan.has("glb_path")
		or plan.has("glbPath")
		or plan.has("bone_parts")
		or plan.has("fitted_parts")
		or plan.has("fittedParts")
		or plan.has("rigid_sockets")
		or plan.has("rigidSockets")
		or plan.has("split_skirt_panels")
		or plan.has("splitSkirtPanels")
		or plan.has("cloth_parts")
		or plan.has("clothParts")
		or plan.has("cloth_anchors")
		or plan.has("clothAnchors")
	):
		return plan
	var item_id: String = WearableFitter.extract_plan_item_id(plan)
	if not item_id.is_empty() and _hydrator != null and _hydrator.has_method("get_formal_asset_glb_path"):
		var formal_glb: String = str(_hydrator.call("get_formal_asset_glb_path", item_id)).strip_edges()
		if not formal_glb.is_empty():
			plan["glb_path"] = formal_glb
			return plan
	if not bool(plan.get("strict_missing_resource", false)):
		plan["mesh_resource"] = _build_sculpted_garment_mesh_v2(plan)
	return plan


func _strip_runtime_nodes_from_plan(raw_plan: Dictionary) -> Dictionary:
	var clean: Dictionary = {}
	for k: Variant in raw_plan.keys():
		var ks: String = str(k)
		if ks in ["node", "resource", "mesh", "mesh_resource", "meshResource", "mesh_resource_or_glb", "meshResourceOrGlb"]:
			continue
		var v: Variant = raw_plan[k]
		if v is Object:
			continue
		clean[ks] = CharacterSaveAdapter.canonicalize_json(v)
	return clean


func equip_player_garment_v2(
	plan: Dictionary,
	allow_replace: bool = true,
	cmd_id: String = ""
) -> Dictionary:
	if _hero_assembler_v2 == null or not is_instance_valid(_hero_assembler_v2):
		return {"ok": false, "rolled_back": true, "error": "missing_hero_assembler_v2"}
	if plan.is_empty():
		return {"ok": false, "rolled_back": true, "error": "empty_garment_plan"}

	var eff_cmd: String = cmd_id.strip_edges() if not cmd_id.strip_edges().is_empty() else _next_character_v2_cmd_id("equip")
	var pre_rev: int = _hero_assembler_v2.get_revision()

	# Validate optional tag/slot rules fail-closed BEFORE staging any nodes!
	var required_tags: Array = plan.get("required_tags", []) as Array
	var item_tags: Array = plan.get("item_tags", plan.get("tags", [])) as Array
	for rtag_v: Variant in required_tags:
		if not item_tags.has(rtag_v):
			return {
				"ok": false,
				"rolled_back": true,
				"error": "invalid_garment_tag",
				"detail": "Missing required garment tag '%s'" % str(rtag_v),
				"revision": pre_rev,
			}
	var forbidden_tags: Array = plan.get("forbidden_tags", []) as Array
	for ftag_v: Variant in forbidden_tags:
		if item_tags.has(ftag_v):
			return {
				"ok": false,
				"rolled_back": true,
				"error": "forbidden_garment_tag",
				"detail": "Forbidden garment tag '%s' rejected atomically" % str(ftag_v),
				"revision": pre_rev,
			}
	if bool(plan.get("forbid_temp_fallback", false)) and plan.has("asset_id"):
		var aid: String = str(plan["asset_id"]).strip_edges()
		if _hydrator != null and _hydrator.has_method("has_formal_asset") and not bool(_hydrator.call("has_formal_asset", aid)):
			return {
				"ok": false,
				"rolled_back": true,
				"error": "missing_formal_asset",
				"detail": "Strict production mode refused missing formal garment asset '%s'" % aid,
				"revision": pre_rev,
			}

	var runtime_plan: Dictionary = _prepare_runtime_garment_plan_v2(plan)
	var owns_built_node: bool = (not plan.has("node") and runtime_plan.has("node") and runtime_plan["node"] is Node)
	var prep: Dictionary = _hero_assembler_v2.prepare_equip(runtime_plan, allow_replace, eff_cmd)
	if not bool(prep.get("ok", false)):
		# Free any pre-built node that wasn't adopted into the scene tree (0 orphan leaks!)
		if owns_built_node and is_instance_valid(runtime_plan["node"]):
			var orphan_n: Node = runtime_plan["node"] as Node
			if orphan_n.get_parent() == null:
				orphan_n.free()
		return {
			"ok": false,
			"rolled_back": true,
			"error": str(prep.get("error", "prepare_equip_rejected")),
			"detail": str(prep.get("detail", "")),
			"region": str(prep.get("region", "")),
			"revision": _hero_assembler_v2.get_revision(),
		}

	var tx_id: String = str(prep.get("tx_id", ""))
	if bool(plan.get("simulate_commit_abort", false)):
		_hero_assembler_v2.abort_tx(tx_id)
		return {
			"ok": false,
			"rolled_back": true,
			"aborted_tx_id": tx_id,
			"error": "simulated_commit_abort",
			"revision": _hero_assembler_v2.get_revision(),
		}

	var commit_res: Dictionary = _hero_assembler_v2.commit_tx(tx_id)
	if not bool(commit_res.get("ok", false)):
		_hero_assembler_v2.abort_tx(tx_id)
		return {
			"ok": false,
			"rolled_back": true,
			"error": str(commit_res.get("error", "commit_tx_failed")),
			"revision": _hero_assembler_v2.get_revision(),
		}

	# Record clean serializable plan for F5/F9 persistence and remove any replaced IDs
	var inst_id: String = WearableFitter.extract_plan_instance_id(plan)
	var replaced_ids: Array = commit_res.get("replaced_ids", []) as Array
	for rep_v: Variant in replaced_ids:
		_hero_mounted_v2_plans.erase(str(rep_v))
	_hero_mounted_v2_plans[inst_id] = _strip_runtime_nodes_from_plan(plan)

	# Sync wearable count, 1P/3P shadow mode, immediate rig/expression rebind, adapter & replicator
	_hero_wearable_count = maxi(
		_hero_wearable_fitter.get_fitted_count() if (_hero_wearable_fitter != null and is_instance_valid(_hero_wearable_fitter)) else 0,
		_hero_assembler_v2.get_mounted_records().size()
	)
	var rebind_res: Dictionary = rebind_player_rig_and_expression()
	if player != null and player.has_method("_sync_avatar_shadow_mode"):
		player.call("_sync_avatar_shadow_mode")
	var sync_res: Dictionary = _sync_hero_record_to_adapter_and_hub()

	var out: Dictionary = {
		"ok": true,
		"rolled_back": false,
		"tx_id": tx_id,
		"item_instance_id": inst_id,
		"item_id": WearableFitter.extract_plan_item_id(plan),
		"revision": _hero_assembler_v2.get_revision(),
		"mounted_count": _hero_assembler_v2.get_mounted_records().size(),
		"masked_zone_refcount": _hero_assembler_v2.get_body_mask_refcounts(),
		"hair_state": _hero_assembler_v2.get_hair_coexistence_state(),
		"rebind": rebind_res,
		"character_digest_sha256": str(sync_res.get("character_digest_sha256", "")),
	}
	character_equipment_tx_committed.emit("player_hero", out.duplicate(true))
	return out


func unequip_player_garment_v2(item_instance_or_id: String, cmd_id: String = "") -> Dictionary:
	if _hero_assembler_v2 == null or not is_instance_valid(_hero_assembler_v2):
		return {"ok": false, "rolled_back": true, "error": "missing_hero_assembler_v2"}
	var eff_cmd: String = cmd_id.strip_edges() if not cmd_id.strip_edges().is_empty() else _next_character_v2_cmd_id("unequip")
	var res: Dictionary = _hero_assembler_v2.unequip_garment(item_instance_or_id, eff_cmd)
	if not bool(res.get("ok", false)):
		return {
			"ok": false,
			"rolled_back": true,
			"error": str(res.get("error", "unequip_rejected")),
			"detail": str(res.get("detail", "")),
			"revision": _hero_assembler_v2.get_revision(),
		}

	var key_clean: String = item_instance_or_id.strip_edges()
	_hero_mounted_v2_plans.erase(key_clean)
	for pk_v: Variant in _hero_mounted_v2_plans.keys().duplicate():
		var pd: Dictionary = _hero_mounted_v2_plans[pk_v] as Dictionary
		if str(pd.get("item_id", "")) == key_clean:
			_hero_mounted_v2_plans.erase(pk_v)

	var rebind_res: Dictionary = rebind_player_rig_and_expression()
	if player != null and player.has_method("_sync_avatar_shadow_mode"):
		player.call("_sync_avatar_shadow_mode")
	var sync_res: Dictionary = _sync_hero_record_to_adapter_and_hub()

	var out: Dictionary = {
		"ok": true,
		"rolled_back": false,
		"removed_id": key_clean,
		"revision": _hero_assembler_v2.get_revision(),
		"mounted_count": _hero_assembler_v2.get_mounted_records().size(),
		"masked_zone_refcount": _hero_assembler_v2.get_body_mask_refcounts(),
		"hair_state": _hero_assembler_v2.get_hair_coexistence_state(),
		"rebind": rebind_res,
		"character_digest_sha256": str(sync_res.get("character_digest_sha256", "")),
	}
	character_equipment_tx_committed.emit("player_hero", out.duplicate(true))
	return out


func execute_character_equipment_tx(op_dict: Dictionary) -> Dictionary:
	var op: String = str(op_dict.get("op", "equip")).strip_edges().to_lower()
	var cmd_id: String = str(op_dict.get("cmd_id", ""))
	if op == "unequip":
		return unequip_player_garment_v2(str(op_dict.get("item_instance_id", op_dict.get("item_id", ""))), cmd_id)
	var plan: Dictionary = op_dict.get("plan", op_dict) as Dictionary
	var allow_rep: bool = bool(op_dict.get("allow_replace", op == "swap"))
	return equip_player_garment_v2(plan, allow_rep, cmd_id)


# ---- Flow 5: Immediate Skeleton & Facial Expression Rebinding ----

func _collect_eye_shader_materials(root_node: Node) -> Array[ShaderMaterial]:
	var found: Array[ShaderMaterial] = []
	if root_node == null or not is_instance_valid(root_node):
		return found
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			var mat: Material = mi.material_override
			if mat is ShaderMaterial:
				var sm: ShaderMaterial = mat as ShaderMaterial
				if bool(mi.get_meta("is_option_b_eye", false)) or bool(sm.get_meta("is_option_b_eye_material", false)) or mi.name.to_lower().contains("eye"):
					if not found.has(sm):
						found.append(sm)
		for child: Node in cur.get_children():
			stack.append(child)
	return found


func rebind_player_rig_and_expression(
	expression_name: String = "",
	eye_state: String = "",
	sim_time_sec: float = -1.0
) -> Dictionary:
	var expr: String = expression_name.strip_edges().to_lower()
	if expr.is_empty():
		expr = str(_hero_expression_state.get("expression", "neutral"))
	var estate: String = eye_state.strip_edges().to_lower()
	if estate.is_empty():
		estate = str(_hero_expression_state.get("eye_state", "normal"))
	var t_val: float = sim_time_sec if sim_time_sec >= 0.0 else (float(get_sim_tick()) * 0.05)

	var bone_count: int = 0
	var has_facial_bones: bool = false
	var has_split_skirt_bones: bool = false
	var pivots_intact: bool = false
	var motion_v2_bound: bool = false

	if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2):
		if _hero_avatar_rig_v2.skeleton == null:
			_hero_avatar_rig_v2.initialize_rig_v2("standard", {"include_facial_bones": true, "include_split_skirt_bones": true, "enable_motion_v2": true})
		else:
			_hero_avatar_rig_v2.ensure_facial_bones()
			_hero_avatar_rig_v2.ensure_split_skirt_bones()
			_hero_avatar_rig_v2.set_motion_v2_enabled(true)
		bone_count = _hero_avatar_rig_v2.skeleton.get_bone_count()
		has_facial_bones = (
			_hero_avatar_rig_v2.has_bone_name("jaw")
			and _hero_avatar_rig_v2.has_bone_name("eyelid.L")
			and _hero_avatar_rig_v2.has_bone_name("eyelid.R")
			and _hero_avatar_rig_v2.has_bone_name("brow.L")
			and _hero_avatar_rig_v2.has_bone_name("brow.R")
		)
		has_split_skirt_bones = (
			_hero_avatar_rig_v2.has_bone_name("skirt_F")
			and _hero_avatar_rig_v2.has_bone_name("skirt_B")
		)
		pivots_intact = _hero_avatar_rig_v2.verify_pivots_intact()
		motion_v2_bound = _hero_avatar_rig_v2.is_motion_v2_enabled()

		if _hero_assembler_v2 != null and is_instance_valid(_hero_assembler_v2):
			_hero_assembler_v2.set_actor_palette(_extract_palette_overrides_from_recipe(_hero_appearance_recipe_v2))

	if _hero_facial_channels == null:
		_hero_facial_channels = FacialChannels.new()
	var sampled: Dictionary = _hero_facial_channels.sample(expr, t_val, estate, _hero_anim_primitive, 1.8)

	# Drive facial bones on live Skeleton3D directly from sampled FacialChannels
	if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2) and _hero_avatar_rig_v2.skeleton != null:
		var skel: Skeleton3D = _hero_avatar_rig_v2.skeleton
		var jaw_idx: int = skel.find_bone("jaw")
		if jaw_idx >= 0:
			skel.set_bone_pose_rotation(jaw_idx, Quaternion.from_euler(Vector3(float(sampled.get("jaw_open_rad", 0.0)), 0.0, 0.0)))
		var lid_pitch: float = float(sampled.get("blink_closed", 0.0)) * 0.42
		for lid_b: String in ["eyelid.L", "eyelid.R"]:
			var lidx: int = skel.find_bone(lid_b)
			if lidx >= 0:
				skel.set_bone_pose_rotation(lidx, Quaternion.from_euler(Vector3(lid_pitch, 0.0, 0.0)))
		var brow_pitch: float = 0.0
		if expr in ["angry", "hostile", "snarl", "roar"]:
			brow_pitch = 0.24
		elif expr in ["happy", "victory", "curious", "alert"]:
			brow_pitch = -0.16
		elif expr in ["sad", "fear"]:
			brow_pitch = -0.10
		for br_b: String in ["brow.L", "brow.R"]:
			var bidx: int = skel.find_bone(br_b)
			if bidx >= 0:
				skel.set_bone_pose_rotation(bidx, Quaternion.from_euler(Vector3(brow_pitch, 0.0, 0.0)))

	# Apply Option B eye shader uniforms to all bound eye materials on hero
	var all_eye_mats: Array[ShaderMaterial] = []
	for em: ShaderMaterial in _hero_eye_materials_v2:
		if em != null and is_instance_valid(em) and not all_eye_mats.has(em):
			all_eye_mats.append(em)
	if _hero_avatar_node != null and is_instance_valid(_hero_avatar_node):
		for discovered: ShaderMaterial in _collect_eye_shader_materials(_hero_avatar_node):
			if not all_eye_mats.has(discovered):
				all_eye_mats.append(discovered)
	_hero_eye_materials_v2 = all_eye_mats

	var mats_updated: int = 0
	for sm: ShaderMaterial in _hero_eye_materials_v2:
		if _hero_facial_channels.apply_to_shader_material(sm):
			mats_updated += 1

	_character_v2_rebind_rev += 1
	_hero_expression_state = {
		"expression": str(sampled.get("expression", expr)),
		"eye_state": estate,
		"jaw_open_rad": snappedf(float(sampled.get("jaw_open_rad", 0.0)), 0.001),
		"shutter_step": int(sampled.get("shutter_step", 0)),
		"blink_closed": snappedf(float(sampled.get("blink_closed", 0.0)), 0.001),
		"pupil_dilation": snappedf(float(sampled.get("pupil_dilation", 0.45)), 0.001),
		"rebind_revision": _character_v2_rebind_rev,
	}

	return {
		"ok": (bone_count >= 27 and has_facial_bones and has_split_skirt_bones and pivots_intact and motion_v2_bound),
		"bone_count": bone_count,
		"has_facial_bones": has_facial_bones,
		"has_split_skirt_bones": has_split_skirt_bones,
		"pivots_intact": pivots_intact,
		"motion_v2_bound": motion_v2_bound,
		"expression": str(_hero_expression_state["expression"]),
		"eye_state": estate,
		"jaw_open_rad": float(_hero_expression_state["jaw_open_rad"]),
		"shutter_step": int(_hero_expression_state["shutter_step"]),
		"eye_materials_updated": mats_updated,
		"rebind_revision": _character_v2_rebind_rev,
	}


# ---- Flow 6: Mid-Combat Weapon Swap Routed Through `SeedCombatEcologyLoop` ----

func swap_combat_weapon(weapon_spec: Dictionary) -> Dictionary:
	if _combat_ecology_loop == null or not is_instance_valid(_combat_ecology_loop) or not _combat_ecology_loop.has_method("swap_player_weapon_mid_combat"):
		return {"ok": false, "code": "combat_loop_unavailable", "error": "SeedCombatEcologyLoop is unavailable"}
	var res: Dictionary = _combat_ecology_loop.call(
		"swap_player_weapon_mid_combat",
		weapon_spec,
		player,
		_hero_avatar_rig_v2,
		_wardrobe_1p_sync
	) as Dictionary
	if bool(res.get("ok", false)):
		if is_instance_valid(_hunt):
			_hunt.sync_slot()
		if player != null and player.has_method("_sync_avatar_shadow_mode"):
			player.call("_sync_avatar_shadow_mode")
		_sync_hero_record_to_adapter_and_hub()
	return res


func get_active_combat_weapon_state() -> Dictionary:
	if _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("get_active_player_weapon_state"):
		return _combat_ecology_loop.call("get_active_player_weapon_state") as Dictionary
	return {
		"item_id": "sword",
		"instance_id": "inst_starter_sword",
		"weapon_class": "1h_sword",
		"combat_set_id": "1h_sword",
	}


func _sync_restored_combat_weapon_to_hero() -> void:
	var ws: Dictionary = get_active_combat_weapon_state()
	if ws.is_empty():
		return
	var item_id: String = str(ws.get("item_id", "sword"))
	var inst_id: String = str(ws.get("instance_id", "inst_starter_sword"))
	var cset: String = str(ws.get("combat_set_id", "1h_sword"))
	var off_item: String = str(ws.get("offhand_item_id", ""))
	var off_inst: String = str(ws.get("offhand_instance_id", ""))
	var off_wc: String = str(ws.get("offhand_weapon_class", ""))
	if _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync) and _wardrobe_1p_sync.has_method("equip_weapon_instance"):
		_wardrobe_1p_sync.call("equip_weapon_instance", item_id, inst_id, cset, off_item, off_inst, off_wc)
	elif player != null and player.has_method("set_held_equipment_instance"):
		player.call("set_held_equipment_instance", item_id, inst_id, cset, off_item, off_inst, off_wc)
	if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2):
		_hero_avatar_rig_v2.apply_combat_set_v2(cset, 0.25, {"weapon_class": cset, "restored": true})


# ---- Flow 7: First-Person <-> Third-Person Camera / Body Visibility Switching ----

func _on_player_perspective_changed(is_fp: bool, _preset_name: String, _fov_deg: float) -> void:
	if is_instance_valid(_hunt):
		_hunt.perspective(is_fp)
	_sync_character_v2_perspective_visibility(is_fp)


func _sync_character_v2_perspective_visibility(is_fp: bool) -> void:
	if player == null or not is_instance_valid(player):
		return
	if player.has_method("_sync_avatar_shadow_mode"):
		player.call("_sync_avatar_shadow_mode")
	var desired_shadow: int = (
		GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY
		if is_fp
		else GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	)
	if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2):
		var stack: Array[Node] = [_hero_avatar_rig_v2]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is GeometryInstance3D:
				(cur as GeometryInstance3D).cast_shadow = desired_shadow
			for ch: Node in cur.get_children():
				stack.append(ch)


func set_camera_perspective_v2(first_person: bool) -> Dictionary:
	if player == null or not is_instance_valid(player):
		return {"ok": false, "error": "player_unavailable"}
	player.set_first_person(first_person)
	_sync_character_v2_perspective_visibility(first_person)
	return get_camera_perspective_visibility_state()


func toggle_camera_perspective_v2() -> Dictionary:
	if player == null or not is_instance_valid(player):
		return {"ok": false, "error": "player_unavailable"}
	var now_fp: bool = player.toggle_camera_perspective()
	_sync_character_v2_perspective_visibility(now_fp)
	return get_camera_perspective_visibility_state()


func get_camera_perspective_visibility_state() -> Dictionary:
	if player == null or not is_instance_valid(player):
		return {"ok": false}
	var is_fp: bool = player.is_first_person()
	var fp_root: Node3D = player.camera.get_node_or_null("FirstPersonViewmodelRoot") as Node3D if (player.camera != null) else null
	var tp_root: Node3D = player.get_node_or_null("AvatarVisual") as Node3D
	var shadow_sum: Dictionary = player.get_avatar_shadow_mode_summary() if player.has_method("get_avatar_shadow_mode_summary") else {}

	var rig_shadows_only: int = 0
	var rig_visible_on: int = 0
	if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2):
		var stack: Array[Node] = [_hero_avatar_rig_v2]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is GeometryInstance3D:
				var gi: GeometryInstance3D = cur as GeometryInstance3D
				if gi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY:
					rig_shadows_only += 1
				elif gi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON:
					rig_visible_on += 1
			for ch: Node in cur.get_children():
				stack.append(ch)

	return {
		"ok": true,
		"is_first_person": is_fp,
		"fp_viewmodel_visible": fp_root != null and fp_root.visible,
		"tp_avatar_visible": tp_root != null and tp_root.visible,
		"tp_shadow_summary": shadow_sum,
		"rig_v2_shadows_only_count": rig_shadows_only,
		"rig_v2_cast_on_count": rig_visible_on,
	}


# ---- Flow 8: F5/F9 Canonical Character v2 Save / Validate / Restore ----

func _export_character_v2_save_state() -> Dictionary:
	var adapter: CharacterSaveAdapter = get_character_save_adapter()
	_sync_hero_record_to_adapter_and_hub()
	var outfits: Dictionary = {}
	if is_instance_valid(_npc_ecology) and _npc_ecology.has_method("export_npc_outfits"):
		outfits = _npc_ecology.export_npc_outfits()
	var exp_res: Dictionary = adapter.export_character_snapshot(null, "quicksave", {
		"world_day": _world_day,
		"selected_character_id": _selected_character_id,
	}, outfits)
	var snap: Dictionary = exp_res.get("snapshot", {}) as Dictionary if bool(exp_res.get("ok", false)) else {}

	var plans_sorted: Array = []
	var pkeys: Array = _hero_mounted_v2_plans.keys()
	pkeys.sort()
	for pk_v: Variant in pkeys:
		plans_sorted.append(_strip_runtime_nodes_from_plan(_hero_mounted_v2_plans[pk_v] as Dictionary))

	var ws: Dictionary = get_active_combat_weapon_state()
	var weapon_clean: Dictionary = {
		"item_id": str(ws.get("item_id", "sword")),
		"instance_id": str(ws.get("instance_id", "inst_starter_sword")),
		"weapon_class": str(ws.get("weapon_class", "1h_sword")),
		"combat_set_id": str(ws.get("combat_set_id", "1h_sword")),
		"offhand_item_id": str(ws.get("offhand_item_id", "")),
		"offhand_instance_id": str(ws.get("offhand_instance_id", "")),
		"offhand_weapon_class": str(ws.get("offhand_weapon_class", "")),
	}

	var core_state: Dictionary = {
		"character_schema_version": CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION,
		"character_snapshot": snap,
		"hero_appearance_recipe": _normalize_hero_recipe_v2(_hero_appearance_recipe_v2, false, _studio_embarked),
		"hero_mounted_v2_plans": plans_sorted,
		"hero_expression": {
			"expression": str(_hero_expression_state.get("expression", "neutral")),
			"eye_state": str(_hero_expression_state.get("eye_state", "normal")),
		},
		"hero_active_weapon": weapon_clean,
		"hero_first_person": player.is_first_person() if (player != null and is_instance_valid(player)) else true,
	}
	var canonical_core: Dictionary = CharacterSaveAdapter.canonicalize_json(core_state) as Dictionary
	var digest: String = CharacterSaveAdapter.compute_canonical_digest(canonical_core)
	canonical_core["character_digest_sha256"] = digest
	return canonical_core


func _validate_character_v2_save_state(raw_v: Variant, expected_seed: int = 0) -> Dictionary:
	if not (raw_v is Dictionary):
		return {"ok": false, "code": "malformed_character_v2_state", "error": "character_v2_state must be a Dictionary"}
	var st: Dictionary = raw_v as Dictionary
	var sv: int = int(st.get("character_schema_version", -1))
	if sv > CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION:
		return {
			"ok": false,
			"code": "unsupported_future_character_schema",
			"error": "Future character_schema_version %d > %d" % [sv, CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION],
		}
	if sv != CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION:
		return {
			"ok": false,
			"code": "unsupported_character_schema",
			"error": "Invalid character_schema_version %d" % sv,
		}
	var claimed: String = str(st.get("character_digest_sha256", "")).strip_edges()
	if not _is_valid_sha256_hex(claimed):
		return {"ok": false, "code": "corrupt_character_digest", "error": "character_digest_sha256 invalid format"}
	var check_body: Dictionary = st.duplicate(true)
	check_body.erase("character_digest_sha256")
	var recomputed: String = CharacterSaveAdapter.compute_canonical_digest(check_body)
	if claimed.to_lower() != recomputed.to_lower():
		return {
			"ok": false,
			"code": "character_digest_mismatch",
			"error": "character_v2_state digest mismatch",
		}
	var snap_v: Variant = st.get("character_snapshot", null)
	if snap_v is Dictionary and not (snap_v as Dictionary).is_empty():
		var scratch_adapter: CharacterSaveAdapter = CharacterSaveAdapter.new()
		var vres: Dictionary = scratch_adapter.validate_v2_snapshot(snap_v as Dictionary)
		if not bool(vres.get("ok", false)):
			return vres
		if snap_v.has("npc_outfits"):
			return CharacterSaveAdapter.validate_npc_outfit_snapshot(snap_v.npc_outfits, expected_seed)
	return {"ok": true}


func _restore_character_v2_save_state(st: Dictionary, preserve_wardrobe_slots: bool, hub_restored := false) -> Dictionary:
	var adapter: CharacterSaveAdapter = get_character_save_adapter()
	var snap_v: Variant = st.get("character_snapshot", null)
	if snap_v is Dictionary and not (snap_v as Dictionary).is_empty():
		# Full saves already restored the authoritative Rust actors and inventory.
		# Re-registering them here would replace equipped loadouts with empty ones.
		var imp: Dictionary = adapter.import_character_snapshot(snap_v as Dictionary, null if hub_restored else _subsystem_hub, "quicksave")
		if not bool(imp.get("ok", false)):
			return imp
		if not imp.get("npc_outfits", {}).is_empty() and is_instance_valid(_npc_ecology):
			_npc_ecology.set_world_seed(_world_seed)
			if not _npc_ecology.restore_npc_outfits(imp.npc_outfits):
				return {"ok": false, "reason": "npc_outfits_restore_failed"}
		else:
			_reconcile_npcs_from_character_records(imp.get("records", {}) as Dictionary)

	# Restore hero appearance recipe (exact identity, sliders, colors, hairstyle)
	var rec_v: Variant = st.get("hero_appearance_recipe", null)
	if rec_v is Dictionary and not (rec_v as Dictionary).is_empty():
		var applied := apply_player_appearance_recipe_v2(rec_v as Dictionary, {
			"source": "quick_load",
			"replace_recipe": _studio_embarked,
			"bump_revision": false,
			"allow_rehydrate": true,
		})
		if not applied.get("ok", false):
			return applied

	# Restore hero mounted v2 garment plans cleanly (zero stale mounts) & exact loadoutRevision
	var saved_loadout_rev: int = 0
	if snap_v is Dictionary:
		var snap_recs: Variant = (snap_v as Dictionary).get("records", null)
		if snap_recs is Dictionary and (snap_recs as Dictionary).has("player_hero"):
			var h_snap_rec: Variant = (snap_recs as Dictionary)["player_hero"]
			if h_snap_rec is Dictionary:
				saved_loadout_rev = int((h_snap_rec as Dictionary).get("loadoutRevision", 0))

	if _hero_assembler_v2 != null and is_instance_valid(_hero_assembler_v2):
		_hero_assembler_v2.teardown()
		_hero_mounted_v2_plans.clear()
		var plans_v: Variant = st.get("hero_mounted_v2_plans", [])
		if plans_v is Array:
			for p_raw: Variant in (plans_v as Array):
				if p_raw is Dictionary:
					var equipped := equip_player_garment_v2(p_raw as Dictionary, true, _next_character_v2_cmd_id("restore_equip"))
					if not equipped.get("ok", false):
						return equipped
		_hero_assembler_v2.set("_revision", saved_loadout_rev)
		var restored_body := _refresh_studio_actor()
		if not restored_body.ok:
			return restored_body

	# Restore facial expression
	var expr_v: Variant = st.get("hero_expression", {})
	if expr_v is Dictionary:
		rebind_player_rig_and_expression(
			str((expr_v as Dictionary).get("expression", "neutral")),
			str((expr_v as Dictionary).get("eye_state", "normal"))
		)

	# Restore active combat weapon if combat_ecology_snapshot didn't already
	var w_v: Variant = st.get("hero_active_weapon", null)
	if w_v is Dictionary and not (w_v as Dictionary).is_empty():
		if _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("swap_player_weapon_mid_combat"):
			_combat_ecology_loop.call("swap_player_weapon_mid_combat", w_v as Dictionary, player, _hero_avatar_rig_v2, _wardrobe_1p_sync if not preserve_wardrobe_slots else null)

	# Restore 1P/3P perspective
	if st.has("hero_first_person") and player != null and is_instance_valid(player):
		set_camera_perspective_v2(bool(st.get("hero_first_person", true)))

	_sync_hero_record_to_adapter_and_hub()
	if _character_replicator != null:
		_character_replicator.sync_from_adapter(adapter)

	var post_state: Dictionary = _export_character_v2_save_state()
	return {
		"ok": true,
		"character_digest_sha256": str(post_state.get("character_digest_sha256", "")),
	}


func _restore_legacy_character_from_save_envelope(env: Dictionary) -> Dictionary:
	var legacy_subset: Dictionary = {
		"legacy_version": "0.5",
		"schema_version": int(env.get("schema_version", 1)),
		"world_seed": str(env.get("world_seed_id", _world_seed_id)),
		"selected_character_id": str(env.get("selected_character_id", _selected_character_id)),
		"world_day": int(env.get("world_day", _world_day)),
	}
	if env.has("wardrobe_sync_state") and env["wardrobe_sync_state"] is Dictionary:
		legacy_subset["wardrobe_sync_state"] = (env["wardrobe_sync_state"] as Dictionary).duplicate(true)
	if env.has("npcs") and env["npcs"] is Array:
		legacy_subset["npcs"] = (env["npcs"] as Array).duplicate(true)
	var adapter: CharacterSaveAdapter = get_character_save_adapter()
	var imp: Dictionary = adapter.import_character_snapshot(legacy_subset, _subsystem_hub, "quicksave")
	if bool(imp.get("ok", false)):
		var records: Dictionary = imp.get("records", {}) as Dictionary
		var hrec: Dictionary = records.get("player_hero", {}) as Dictionary
		if not hrec.is_empty():
			var hrecipe: Dictionary = (hrec.get("appearanceRecipe", {}) as Dictionary).duplicate(true)
			apply_player_appearance_recipe_v2(hrecipe, {"source": "legacy_quick_load", "bump_revision": false, "allow_rehydrate": false})
		if _character_replicator != null:
			_character_replicator.sync_from_adapter(adapter)
		return {"ok": true, "character_digest_sha256": str(imp.get("character_digest_sha256", ""))}
	return {"ok": false, "character_digest_sha256": ""}


# ---- Flows 9 & 10: Zone Unload & Reload Cleanup (0 Orphans / 0 Leaks / 0 Duplicates) ----

func unload_character_zone(zone_id: String) -> Dictionary:
	var target_zone: String = zone_id.strip_edges()
	if target_zone.is_empty():
		return {"ok": false, "error": "empty_zone_id"}
	if _npc_ecology == null or not is_instance_valid(_npc_ecology):
		return {"ok": false, "error": "npc_ecology_unavailable"}

	var presenter: NpcAppearancePresenter = get_npc_appearance_presenter()
	var npcs_arr: Array = _npc_ecology.call("get_npcs") as Array if _npc_ecology.has_method("get_npcs") else []
	var npc_idx_v: Variant = _npc_ecology.get("_npc_index")
	var npc_idx: Dictionary = npc_idx_v as Dictionary if (npc_idx_v is Dictionary) else {}

	var unloaded_ids: Array[String] = []
	var freed_nodes: int = 0
	var cleared_materials: int = 0
	var i: int = npcs_arr.size() - 1
	while i >= 0:
		var rec_v: Variant = npcs_arr[i]
		if rec_v is Dictionary:
			var rec: Dictionary = rec_v as Dictionary
			var rec_dist: String = str(rec.get("district", "")).strip_edges()
			if target_zone == "all" or rec_dist == target_zone:
				var nid: String = str(rec.get("id", "")).strip_edges()
				if presenter != null and not nid.is_empty():
					presenter.teardown_npc(nid)
				var n_node: Variant = rec.get("node", null)
				if n_node is Node and is_instance_valid(n_node):
					if _hydrator != null and _hydrator.has_method("release_hydrated_hierarchy"):
						var rel: Dictionary = _hydrator.call("release_hydrated_hierarchy", n_node) as Dictionary
						freed_nodes += int(rel.get("freed_nodes", 0))
						cleared_materials += int(rel.get("cleared_materials", 0))
					else:
						var nn: Node = n_node as Node
						if nn.get_parent() != null:
							nn.get_parent().remove_child(nn)
						nn.free()
						freed_nodes += 1
				npcs_arr.remove_at(i)
				npc_idx.erase(nid)
				unloaded_ids.append(nid)
		i -= 1

	if target_zone == "all":
		for zk: Variant in _loaded_character_zones.keys():
			var zentry: Dictionary = _loaded_character_zones[zk] as Dictionary
			zentry["loaded"] = false
			zentry["unload_count"] = int(zentry.get("unload_count", 0)) + 1
	elif _loaded_character_zones.has(target_zone):
		var zentry2: Dictionary = _loaded_character_zones[target_zone] as Dictionary
		zentry2["loaded"] = false
		zentry2["unload_count"] = int(zentry2.get("unload_count", 0)) + 1

	_ecology_pop_cache["npc_count"] = npcs_arr.size()
	_refresh_interaction_magnet_pool()

	var report: Dictionary = {
		"ok": true,
		"zone_id": target_zone,
		"unloaded_npc_ids": unloaded_ids,
		"unloaded_count": unloaded_ids.size(),
		"remaining_npc_count": npcs_arr.size(),
		"freed_nodes": freed_nodes,
		"cleared_materials": cleared_materials,
	}
	character_zone_lifecycle_changed.emit(target_zone, false, report.duplicate(true))
	return report


func reload_character_zone(zone_id: String) -> Dictionary:
	var target_zone: String = zone_id.strip_edges()
	if target_zone.is_empty():
		return {"ok": false, "error": "empty_zone_id"}
	if _npc_ecology == null or not is_instance_valid(_npc_ecology):
		return {"ok": false, "error": "npc_ecology_unavailable"}

	var zones_to_reload: Array[String] = []
	if target_zone == "all":
		for zk: Variant in _zone_character_specs_cache.keys():
			zones_to_reload.append(str(zk))
		zones_to_reload.sort()
	elif _zone_character_specs_cache.has(target_zone):
		zones_to_reload.append(target_zone)
	else:
		return {"ok": false, "error": "unknown_character_zone", "zone_id": target_zone}

	var specs_to_spawn: Array = []
	var expected_sigs: Dictionary = {}
	for zid: String in zones_to_reload:
		var cached_specs: Array = _zone_character_specs_cache.get(zid, []) as Array
		var cached_sigs: Dictionary = _zone_character_signatures_cache.get(zid, {}) as Dictionary
		for sp_raw: Variant in cached_specs:
			if not (sp_raw is Dictionary):
				continue
			var sp: Dictionary = (sp_raw as Dictionary).duplicate(true)
			var nid: String = str(sp.get("stable_npc_id", sp.get("id", ""))).strip_edges()
			var existing: Dictionary = _npc_ecology.call("get_npc_by_id", nid) as Dictionary if _npc_ecology.has_method("get_npc_by_id") else {}
			if not existing.is_empty():
				continue
			specs_to_spawn.append(sp)
			if cached_sigs.has(nid):
				expected_sigs[nid] = str(cached_sigs[nid])

	var reloaded_ids: Array[String] = []
	var signatures_matched: bool = true
	if not specs_to_spawn.is_empty() and _npc_ecology.has_method("spawn_npc_crowd"):
		var sp_res: Dictionary = _npc_ecology.call("spawn_npc_crowd", _hydrator, specs_to_spawn, {
			"world_seed": _world_seed,
			"subsystem_hub": _subsystem_hub,
		}) as Dictionary
		_strip_npc_temp_fallback_placeholders()
		var spawned_arr: Array = sp_res.get("npcs", []) as Array
		var adapter: CharacterSaveAdapter = get_character_save_adapter()
		for n_raw: Variant in spawned_arr:
			if not (n_raw is Dictionary):
				continue
			var nrec: Dictionary = n_raw as Dictionary
			var nid: String = str(nrec.get("id", ""))
			reloaded_ids.append(nid)
			if expected_sigs.has(nid) and str(nrec.get("visual_signature", "")) != str(expected_sigs[nid]):
				signatures_matched = false
			var ident: Dictionary = nrec.get("appearance_identity", {}) as Dictionary
			var nrecipe: Dictionary = _normalize_npc_recipe_for_adapter(nid, ident.get("appearance_recipe", {}) as Dictionary, ident, nrec)
			var nasm: CharacterAssembler = nrec.get("character_assembler", null) as CharacterAssembler
			var arec: Dictionary = _build_character_record_for_adapter(nid, nrecipe, nasm, false, {
				"is_named_npc": bool(nrec.get("is_named_npc", false)),
				"culture_id": str(nrec.get("culture_id", "freeport")),
				"role": str(nrec.get("role", "town_guard")),
				"district": str(nrec.get("district", target_zone)),
			})
			adapter.upsert_committed_record(arec)
		if _character_replicator != null:
			_character_replicator.sync_from_adapter(adapter)

	for zid: String in zones_to_reload:
		if _loaded_character_zones.has(zid):
			var zentry: Dictionary = _loaded_character_zones[zid] as Dictionary
			zentry["loaded"] = true
			zentry["reload_count"] = int(zentry.get("reload_count", 0)) + 1

	var all_npcs: Array = _npc_ecology.call("get_npcs") as Array if _npc_ecology.has_method("get_npcs") else []
	_ecology_pop_cache["npc_count"] = all_npcs.size()
	_refresh_interaction_magnet_pool()

	var dup_cnt: int = get_duplicate_npc_count()
	var report: Dictionary = {
		"ok": dup_cnt == 0,
		"zone_id": target_zone,
		"reloaded_npc_ids": reloaded_ids,
		"reloaded_count": reloaded_ids.size(),
		"total_npc_count": all_npcs.size(),
		"duplicate_npc_count": dup_cnt,
		"signatures_matched": signatures_matched,
	}
	character_zone_lifecycle_changed.emit(target_zone, true, report.duplicate(true))
	return report


func get_character_zone_state(zone_id: String = "") -> Dictionary:
	if zone_id.strip_edges().is_empty():
		return _loaded_character_zones.duplicate(true)
	return (_loaded_character_zones.get(zone_id.strip_edges(), {}) as Dictionary).duplicate(true)


# ---- Flow 3 & Flow 11: Deduplication, Diversity & No-Temp-Fallback Production Audit ----

func get_duplicate_npc_count() -> int:
	if _npc_ecology == null or not is_instance_valid(_npc_ecology) or not _npc_ecology.has_method("get_npcs"):
		return 0
	var npcs_v: Variant = _npc_ecology.call("get_npcs")
	if not (npcs_v is Array):
		return 0
	var seen: Dictionary = {}
	var dupes: int = 0
	for n_raw: Variant in (npcs_v as Array):
		if not (n_raw is Dictionary):
			continue
		var nid: String = str((n_raw as Dictionary).get("id", "")).strip_edges()
		if seen.has(nid):
			dupes += 1
		else:
			seen[nid] = true
	return dupes


func get_npc_character_v2_summary() -> Dictionary:
	var presenter: NpcAppearancePresenter = get_npc_appearance_presenter()
	var npcs_v: Array = _npc_ecology.call("get_npcs") as Array if (_npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("get_npcs")) else []
	var races: Dictionary = {}
	var signatures: Dictionary = {}
	var outfitted_count: int = 0
	for n_raw: Variant in npcs_v:
		if not (n_raw is Dictionary):
			continue
		var nd: Dictionary = n_raw as Dictionary
		var rid: String = str(nd.get("entry_id", ""))
		if not rid.is_empty():
			races[rid] = int(races.get(rid, 0)) + 1
		var vsig: String = str(nd.get("visual_signature", ""))
		if not vsig.is_empty():
			signatures[vsig] = int(signatures.get(vsig, 0)) + 1
		if bool(nd.get("outfitted", false)):
			outfitted_count += 1
	return {
		"npc_count": npcs_v.size(),
		"outfitted_count": outfitted_count,
		"unique_race_count": races.size(),
		"unique_visual_signature_count": signatures.size(),
		"duplicate_npc_count": get_duplicate_npc_count(),
		"presenter_world_seed": presenter.get_world_seed() if presenter != null else 0,
		"diversity_report": presenter.get_crowd_diversity_report() if presenter != null else {},
	}


func get_character_v2_production_audit() -> Dictionary:
	var hero_audit: Dictionary = {"clean": true, "box_mesh_count": 0, "capsule_mesh_count": 0, "sphere_mesh_count": 0, "fallback_rig_count": 0, "fallback_meta_count": 0, "findings": []}
	if _hydrator != null and _hydrator.has_method("audit_subtree_for_temp_placeholders") and _hero_avatar_node != null and is_instance_valid(_hero_avatar_node):
		hero_audit = _hydrator.call("audit_subtree_for_temp_placeholders", _hero_avatar_node) as Dictionary

	var npc_box_total: int = 0
	var npc_capsule_total: int = 0
	var npc_sphere_total: int = 0
	var npc_fallback_rigs: int = 0
	var npc_temp_fallback_count: int = 0
	var npc_findings: Array[String] = []
	var npcs_v: Array = _npc_ecology.call("get_npcs") as Array if (_npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("get_npcs")) else []
	for n_raw: Variant in npcs_v:
		if not (n_raw is Dictionary):
			continue
		var nd: Dictionary = n_raw as Dictionary
		var n_node: Node3D = nd.get("node", null) as Node3D
		if n_node != null and is_instance_valid(n_node) and _hydrator != null and _hydrator.has_method("audit_subtree_for_temp_placeholders"):
			var na: Dictionary = _hydrator.call("audit_subtree_for_temp_placeholders", n_node) as Dictionary
			npc_box_total += int(na.get("box_mesh_count", 0))
			npc_capsule_total += int(na.get("capsule_mesh_count", 0))
			npc_sphere_total += int(na.get("sphere_mesh_count", 0))
			npc_fallback_rigs += int(na.get("fallback_rig_count", 0))
			if not bool(na.get("clean", true)):
				npc_temp_fallback_count += 1
				for f_v: Variant in (na.get("findings", []) as Array):
					npc_findings.append("%s:%s" % [str(nd.get("id", "npc")), str(f_v)])

	var hero_bones: int = _hero_avatar_rig_v2.skeleton.get_bone_count() if (_hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2) and _hero_avatar_rig_v2.skeleton != null) else 0
	var hero_pivots: bool = _hero_avatar_rig_v2.verify_pivots_intact() if (_hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2)) else false
	var dup_npcs: int = get_duplicate_npc_count()
	var total_box: int = int(hero_audit.get("box_mesh_count", 0)) + npc_box_total
	var total_cap: int = int(hero_audit.get("capsule_mesh_count", 0)) + npc_capsule_total
	var total_sph: int = int(hero_audit.get("sphere_mesh_count", 0)) + npc_sphere_total
	var total_fb_rig: int = int(hero_audit.get("fallback_rig_count", 0)) + npc_fallback_rigs
	var hero_clean: bool = bool(hero_audit.get("clean", false))
	var strict_enabled: bool = bool(_hydrator.call("is_production_strict_character_assets")) if (_hydrator != null and _hydrator.has_method("is_production_strict_character_assets")) else false

	return {
		"ok": hero_clean and npc_temp_fallback_count == 0 and total_box == 0 and total_cap == 0 and total_sph == 0 and total_fb_rig == 0 and dup_npcs == 0 and hero_bones >= 27 and hero_pivots,
		"production_strict_character_assets": strict_enabled,
		"hero_has_temp_fallback": not hero_clean,
		"hero_hydrated_from": _hero_hydrated_from,
		"hero_bone_count": hero_bones,
		"hero_pivots_intact": hero_pivots,
		"npc_count": npcs_v.size(),
		"npc_temp_fallback_count": npc_temp_fallback_count,
		"duplicate_npc_count": dup_npcs,
		"box_mesh_count": total_box,
		"capsule_mesh_count": total_cap,
		"sphere_mesh_count": total_sph,
		"fallback_rig_count": total_fb_rig,
		"hero_findings": (hero_audit.get("findings", []) as Array).duplicate(),
		"npc_findings": npc_findings,
		"hydrator_fallback_audit": _hydrator.call("get_fallback_audit") as Dictionary if (_hydrator != null and _hydrator.has_method("get_fallback_audit")) else {},
	}


# ==============================================================================
# Live Capital SeedPropDresser (WP-PROP-03), Surface Loot Chests &
# Outside-City Dynamic Wilderness Chunk Dressing (8 Biomes, <= 5 DC/chunk)
# ==============================================================================

class LiveWorldBearingProvider extends RefCounted:
	var world_gen_node: Node = null
	var world_stream: Node = null
	var terrain_streamer: Node = null
	var capital_mode: bool = true
	var streamed := false

	func query_bearing_v7(probes: Array) -> Dictionary:
		var out_results: Array = []
		var verified_count: int = 0
		var raw_by_id: Dictionary = {}

		if world_gen_node != null and is_instance_valid(world_gen_node) and world_gen_node.has_method("query_bearing_v7"):
			var wg_ret: Variant = world_gen_node.call("query_bearing_v7", probes)
			if wg_ret is Dictionary and (wg_ret as Dictionary).get("results", null) is Array:
				for item_raw: Variant in ((wg_ret as Dictionary)["results"] as Array):
					if item_raw is Dictionary:
						var id_s: String = str((item_raw as Dictionary).get("probe_id", (item_raw as Dictionary).get("id", "")))
						if not id_s.is_empty():
							raw_by_id[id_s] = item_raw

		for i: int in range(probes.size()):
			var p_raw: Variant = probes[i]
			if not (p_raw is Dictionary):
				continue
			var pd: Dictionary = p_raw as Dictionary
			var pid: String = str(pd.get("probe_id", pd.get("id", "probe_%d" % i)))
			var px: float = float(pd.get("x", 0.0))
			var pz: float = float(pd.get("z", 0.0))
			var hint_y: float = float(pd.get("hint_y", float(pd.get("start_y", 4.0)) - 4.0))

			# Prefer authoritative Rust query_bearing_v7 hit verbatim whenever available
			if raw_by_id.has(pid):
				var r_dict: Dictionary = raw_by_id[pid] as Dictionary
				if bool(r_dict.get("authoritative_verified", false)) and bool(r_dict.get("found", false)):
					verified_count += 1
					out_results.append(r_dict)
					continue

			# For Capital terraces or outer wilderness outside the v0.7 pilot box, ground cleanly
			# via live Capital terrace height or 8-biome wilderness relief/terrain heightfield.
			var sampled_y: float = hint_y
			var found_ground: bool = false
			var source_tag: String = "relief_columns"
			if capital_mode and world_stream != null and is_instance_valid(world_stream) and world_stream.has_method("get_ground_height_at"):
				var gh_v: Variant = world_stream.call("get_ground_height_at", Vector2(px, pz))
				if gh_v is float or gh_v is int:
					var gy: float = float(gh_v)
					if is_finite(gy) and absf(gy - hint_y) <= 24.0:
						sampled_y = gy
						found_ground = true
						source_tag = "engineered_column"

			if not found_ground and terrain_streamer != null and is_instance_valid(terrain_streamer):
				if terrain_streamer.has_method("sample_wilderness_biome_and_ground"):
					var wb: Dictionary = terrain_streamer.call("sample_wilderness_biome_and_ground", Vector3(px, hint_y, pz), streamed) as Dictionary
					if wb.get("pending", false):
						return {"ok": false, "pending": true}
					if bool(wb.get("ok", false)):
						var wy: float = float(wb.get("height_m", hint_y))
						if is_finite(wy):
							sampled_y = wy
							found_ground = true
							source_tag = "relief_columns"
				elif terrain_streamer.has_method("sample_biome_and_height"):
					var sb: Dictionary = terrain_streamer.call("sample_biome_and_height", Vector3(px, hint_y, pz)) as Dictionary
					if bool(sb.get("ok", false)):
						var sy: float = float(sb.get("height_m", hint_y))
						if is_finite(sy):
							sampled_y = sy
							found_ground = true
							source_tag = "relief_columns"

			if found_ground:
				verified_count += 1
				out_results.append({
					"probe_id": pid,
					"id": pid,
					"y_m": sampled_y,
					"found": true,
					"authoritative_verified": true,
					"is_macro_fallback": false,
					"bearing_source": source_tag,
					"layer": "bearing",
				})
			else:
				out_results.append({
					"probe_id": pid,
					"id": pid,
					"y_m": hint_y,
					"found": false,
					"authoritative_verified": false,
					"is_macro_fallback": true,
					"bearing_source": "none",
					"layer": "bearing",
				})

		return {
			"ok": true,
			"probe_count": out_results.size(),
			"verified_count": verified_count,
			"all_verified": out_results.size() > 0 and verified_count == out_results.size(),
			"results": out_results,
		}


func _drop_surface_detail() -> void:
	if is_instance_valid(_surface_patches):
		_surface_patches.free()
	_surface_patches = null


func _bind_surface_detail() -> void:
	_drop_surface_detail()
	if not _v5_relief_active or not is_instance_valid(_world_gen_node) or not is_instance_valid(_terrain_streamer):
		return
	_surface_patches = PatchStream.new()
	_surface_patches.name = "SeedSurfacePatchStreamer"
	(world_stream_root if is_instance_valid(world_stream_root) else self).add_child(_surface_patches)
	if not _surface_patches.configure(_world_gen_node, _terrain_streamer):
		_drop_surface_detail()
		return
	if is_instance_valid(_micro_landscape):
		var focus := _get_district_pos("hydro_mill", Vector3(-324, 34, -468))
		_micro_landscape.install_local_details_v6(_v5_plan_dict, _world_gen_node, _surface_patches, _hydrator, _world_seed, focus)


func _cleanup_prop_dresser_and_wilderness() -> void:
	_drop_surface_detail()
	if is_instance_valid(_wilderness_regions):
		_wilderness_regions.free()
	_wilderness_regions = null
	_wilderness_atlas = {}
	_wilderness_capital_masks.clear()
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_city_dresser"):
		var cd_v: Variant = _world_stream.call("get_city_dresser")
		if cd_v is SeedCityDresser and is_instance_valid(cd_v):
			(cd_v as SeedCityDresser).detach_prop_dresser()

	if _room_stream != null and is_instance_valid(_room_stream):
		_room_stream.detach_prop_dresser()
		if _room_stream.get_parent() != null:
			_room_stream.get_parent().remove_child(_room_stream)
		_room_stream.free()
	_room_stream = null

	if _prop_dresser != null and is_instance_valid(_prop_dresser):
		_prop_dresser.cleanup()
		if _prop_dresser.get_parent() != null:
			_prop_dresser.get_parent().remove_child(_prop_dresser)
		_prop_dresser.free()
	_prop_dresser = null
	_prop_dresser_v7_active = false
	_prop_dresser_capital_summary.clear()
	_prop_viewer_accum_s = 0.0
	_wilderness_retry_s = 0.0
	_pending_accent_key.clear()
	_pending_accents.clear()
	_prop_viewer_last_pos = Vector3(1e9, 1e9, 1e9)

	if _surface_loot_chests_root != null and is_instance_valid(_surface_loot_chests_root):
		if _surface_loot_chests_root.get_parent() != null:
			_surface_loot_chests_root.get_parent().remove_child(_surface_loot_chests_root)
		_surface_loot_chests_root.free()
	_surface_loot_chests_root = null
	_surface_loot_chest_records.clear()

	if _wilderness_chunk_root != null and is_instance_valid(_wilderness_chunk_root):
		if _wilderness_chunk_root.get_parent() != null:
			_wilderness_chunk_root.get_parent().remove_child(_wilderness_chunk_root)
		_wilderness_chunk_root.free()
	_wilderness_chunk_root = null
	_wilderness_dressed_chunks.clear()
	_wilderness_last_center_chunk = Vector2i(2147483647, 2147483647)
	_wilderness_chunks_hydrated_total = 0
	_wilderness_chunks_dehydrated_total = 0
	_wilderness_registry_picks_total = 0
	_wilderness_bearing_adapter = null


func _init_v07_prop_dresser_and_wilderness() -> void:
	_cleanup_prop_dresser_and_wilderness()
	_studio_sites.bind(_world_stream, _get_district_pos("wilds_camp", Vector3.INF))
	_bind_surface_detail()
	if _v5_relief_active and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("get_world_atlas"):
		_wilderness_atlas = _world_gen_node.call("get_world_atlas")
		if not _wilderness_atlas.get("sites", []).is_empty():
			# Terrace masks are immutable for this world binding. Do not rebuild
			# the whole city mask array for each road vertex and lot corner.
			_wilderness_capital_masks = _collect_non_wilds_capital_masks()
			_wilderness_regions = WildernessRegionalStream.new()
			_wilderness_regions.name = "RegionalStream"
			(world_stream_root if world_stream_root != null else self).add_child(_wilderness_regions)
			if is_instance_valid(_terrain_streamer):
				_wilderness_regions.terrain_exclusions_changed.connect(_terrain_streamer.set_vegetation_exclusions)
			_wilderness_regions.configure(_wilderness_atlas, _world_seed, _hydrator, _wilderness_ground,
				is_outside_capital_for_wilderness, _build_wilderness_diorama_clearings(),
				_wilderness_climate, _wilderness_ground_streamed)
	if not ClassDB.class_exists(&"SeedPropPlacementNode"):
		return
	var host: Node3D = world_stream_root if world_stream_root != null else self

	_room_stream = RoomStream.new()
	_room_stream.name = "SeedRoomStreamV7"
	host.add_child(_room_stream)

	_prop_dresser = SeedPropDresser.new()
	_prop_dresser.name = "SeedPropDresserLiveV7"
	host.add_child(_prop_dresser)

	var cap_bearing := LiveWorldBearingProvider.new()
	cap_bearing.world_gen_node = _world_gen_node
	cap_bearing.world_stream = _world_stream
	cap_bearing.terrain_streamer = _terrain_streamer
	cap_bearing.capital_mode = true

	var wild_bearing := LiveWorldBearingProvider.new()
	wild_bearing.world_gen_node = _world_gen_node
	wild_bearing.world_stream = _world_stream
	wild_bearing.terrain_streamer = _terrain_streamer
	wild_bearing.capital_mode = false
	_wilderness_bearing_adapter = wild_bearing

	var hyd_typed: SeedAssetHydrator = _hydrator as SeedAssetHydrator if (_hydrator is SeedAssetHydrator) else null
	var cfg_res: Dictionary = _prop_dresser.configure(hyd_typed, cap_bearing, _quality_tier)
	if not bool(cfg_res.get("ok", false)):
		_cleanup_prop_dresser_and_wilderness()
		return

	_room_stream.attach_prop_dresser(_prop_dresser)
	_prop_dresser_v7_active = true

	var plan: Dictionary = {}
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("load_site_plan"):
		var raw_p: Variant = _world_stream.call("load_site_plan")
		if raw_p is Dictionary:
			plan = raw_p as Dictionary

	var city_dresser: SeedCityDresser = null
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_city_dresser"):
		var cd_v: Variant = _world_stream.call("get_city_dresser")
		if cd_v is SeedCityDresser and is_instance_valid(cd_v):
			city_dresser = cd_v as SeedCityDresser

	if city_dresser != null:
		city_dresser.attach_prop_dresser(_prop_dresser, true)
		city_dresser.set_prop_placement_v7_bearing_provider(cap_bearing)
		_prop_dresser_capital_summary = city_dresser.dress_capital_districts_v7(
			_world_seed,
			maxi(1, _v7_site_revision_id),
			plan,
			_v5_city_solution,
			cap_bearing,
			hyd_typed
		)

	_wilderness_chunk_root = Node3D.new()
	_wilderness_chunk_root.name = "WildernessDynamicChunksV7"
	host.add_child(_wilderness_chunk_root)

	_spawn_capital_surface_loot_chests(host)

	var spawn_p: Vector3 = _get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0))
	if city_dresser != null:
		city_dresser.update_prop_dresser_v7_viewer(spawn_p, player.camera if player != null else null)
	else:
		_prop_dresser.update_viewer_distance(spawn_p, player.camera if player != null else null)
	_prop_viewer_last_pos = spawn_p


func _spawn_capital_surface_loot_chests(host: Node3D) -> void:
	if _hydrator == null or not _hydrator.has_method("hydrate_asset"):
		return
	_surface_loot_chests_root = Node3D.new()
	_surface_loot_chests_root.name = "CapitalSurfaceLootChests"
	host.add_child(_surface_loot_chests_root)

	# Curated non-overlapping surface cache coordinates across Capital districts (zero road/building overlap)
	var chest_spots: Array[Dictionary] = [
		{"id": "cap_chest_hydro_mill_01", "label": "水磨坊河畔补给箱", "pos": Vector3(-308.5, 34.0, -474.0), "yaw": -0.65},
		{"id": "cap_chest_harbor_quay_01", "label": "灰港码头封铅货箱", "pos": Vector3(-242.0, 2.0, -162.0), "yaw": 0.45},
		{"id": "cap_chest_market_plaza_01", "label": "下城市集商队宝箱", "pos": Vector3(-44.0, 12.0, -424.0), "yaw": 1.20},
		{"id": "cap_chest_guild_terrace_01", "label": "工匠台地秘银扣宝箱", "pos": Vector3(-86.0, 42.0, -646.0), "yaw": -1.10},
		{"id": "cap_chest_citadel_crown_01", "label": "高城观景台守卫宝箱", "pos": Vector3(282.0, 136.0, -1112.0), "yaw": 2.35},
	]
	for spot: Dictionary in chest_spots:
		var raw_p: Vector3 = spot["pos"] as Vector3
		var ground_y: float = raw_p.y
		if _v5_relief_active:
			var sup: Dictionary = sample_relief_support_v5(raw_p.x, raw_p.y + 4.0, raw_p.z, 12.0, 1.5)
			if bool(sup.get("found", false)):
				var sy: float = float(sup.get("y_m", raw_p.y))
				if is_finite(sy) and absf(sy - raw_p.y) <= 6.0:
					ground_y = sy
		elif _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_ground_height_at"):
			var gy_v: Variant = _world_stream.call("get_ground_height_at", Vector2(raw_p.x, raw_p.z))
			if gy_v is float or gy_v is int:
				var gy: float = float(gy_v)
				if is_finite(gy) and absf(gy - raw_p.y) <= 8.0:
					ground_y = gy
		var world_p := Vector3(raw_p.x, ground_y + 0.01, raw_p.z)
		var xform := Transform3D(Basis(Vector3.UP, float(spot["yaw"])), world_p)
		var cid: String = str(spot["id"])
		var clabel: String = str(spot["label"])
		var hres: Dictionary = _hydrator.call("hydrate_asset", SURFACE_LOOT_CHEST_ENTRY_ID, _surface_loot_chests_root, xform, {
			"node_name": cid,
			"collision": true,
			"forbid_temp_fallback": true,
			"allow_registry_fallback": false,
			"interactable_id": cid,
			"interactable_kind": "chest",
			"interactable_label": clabel,
			"interactable_hint": "按 E 开启宝箱",
		}) as Dictionary
		if not bool(hres.get("ok", false)):
			continue
		var cnode: Node3D = hres.get("node", null) as Node3D
		if cnode == null or not is_instance_valid(cnode):
			continue
		cnode.set_meta("surface_loot_chest", true)
		_set_shadow_and_vis_recursive(cnode, GeometryInstance3D.SHADOW_CASTING_SETTING_OFF, 120.0, 14.0)
		_surface_loot_chest_records.append({
			"id": cid,
			"label": clabel,
			"pos": world_p,
			"node": cnode,
		})
		_interactive_chests[cid] = {
			"id": cid,
			"label": clabel,
			"node": cnode,
			"opened": false,
			"open_progress": 0.0,
		}


func _step_prop_dresser_and_wilderness(delta: float) -> void:
	if not _prop_dresser_v7_active or _prop_dresser == null or not is_instance_valid(_prop_dresser):
		if is_instance_valid(_wilderness_regions) and player != null:
			_wilderness_regions.update_viewer(player.global_position, _quality_tier, _terrain_edit_revision)
		return
	var p_pos: Vector3 = player.global_position if player != null else _get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0))
	_prop_viewer_accum_s += maxf(delta, 0.0)
	var moved_far: bool = p_pos.distance_squared_to(_prop_viewer_last_pos) >= (PROP_VIEWER_MOVE_M * PROP_VIEWER_MOVE_M)
	if _prop_viewer_accum_s < PROP_VIEWER_THROTTLE_S and not moved_far:
		# Loading a reservation, footing and prototype can span many worker
		# replies. Resume only the pending chunk, without repeating city LOD work.
		if _wilderness_retry_s > 0.0:
			_wilderness_retry_s -= maxf(delta, 0.0)
			if _wilderness_retry_s <= 0.0:
				update_wilderness_chunk_dressing(p_pos, 1)
		return
	_prop_viewer_accum_s = 0.0
	_prop_viewer_last_pos = p_pos

	var cam: Camera3D = player.camera if player != null else null
	var updated_via_city: bool = false
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_city_dresser"):
		var cd_v: Variant = _world_stream.call("get_city_dresser")
		if cd_v is SeedCityDresser and is_instance_valid(cd_v) and (cd_v as SeedCityDresser).is_prop_placement_v7_active():
			(cd_v as SeedCityDresser).update_prop_dresser_v7_viewer(p_pos, cam)
			updated_via_city = true
	if not updated_via_city:
		_prop_dresser.update_viewer_distance(p_pos, cam)

	_apply_micro_landscape_shadow_and_vis_budget(p_pos)
	_apply_wilderness_extras_quality_tier(_quality_tier, p_pos)
	update_wilderness_chunk_dressing(p_pos, 1)


func is_outside_capital_for_wilderness(world_xz: Vector2) -> bool:
	# Exclude harbor sea basin so wilderness camps never spawn over open bay water
	if world_xz.x >= -900.0 and world_xz.x <= 900.0 and world_xz.y >= -320.0 and world_xz.y <= 120.0:
		return false
	# Exclude v0.5 pilot relief box
	var b_v: Variant = _v5_plan_dict.get("boundsXZ", null)
	if b_v is Array and (b_v as Array).size() >= 4:
		var ba: Array = b_v as Array
		var x0: float = minf(float(ba[0]), float(ba[2])) - WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M
		var x1: float = maxf(float(ba[0]), float(ba[2])) + WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M
		var z0: float = minf(float(ba[1]), float(ba[3])) - WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M
		var z1: float = maxf(float(ba[1]), float(ba[3])) + WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M
		if world_xz.x >= x0 and world_xz.x <= x1 and world_xz.y >= z0 and world_xz.y <= z1:
			return false
	# Exclude all non-wilds Capital mask rects with >= 20m margin
	var non_wilds_masks: Array = _wilderness_capital_masks if is_instance_valid(_wilderness_regions) else _collect_non_wilds_capital_masks()
	for m_raw: Variant in non_wilds_masks:
		if not (m_raw is Dictionary):
			continue
		var md: Dictionary = m_raw as Dictionary
		var mx0: float = float(md.get("min_x", md.get("x_min", 0.0))) - WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M
		var mx1: float = float(md.get("max_x", md.get("x_max", 0.0))) + WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M
		var mz0: float = float(md.get("min_z", md.get("z_min", 0.0))) - WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M
		var mz1: float = float(md.get("max_z", md.get("z_max", 0.0))) + WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M
		if world_xz.x >= mx0 and world_xz.x <= mx1 and world_xz.y >= mz0 and world_xz.y <= mz1:
			return false
	# Also keep core Capital radius clear
	if world_xz.distance_to(WILDERNESS_CAPITAL_CENTER_XZ) < WILDERNESS_CAPITAL_INNER_RADIUS_M:
		return false
	return true


func _wilderness_chunk_hash(cx: int, cz: int, salt: int) -> int:
	var h: int = (_world_seed * 1103515245) ^ (cx * 73856093) ^ (cz * 19349663) ^ (salt * 83492791)
	h = (h ^ (h >> 16)) * 2246822519
	h = h ^ (h >> 13)
	return absi(h)


func _build_wilderness_capital_mask_arrays() -> Array:
	var out: Array = []
	for m_raw: Variant in _collect_v5_wilderness_capital_masks():
		if not (m_raw is Dictionary):
			continue
		var md: Dictionary = m_raw as Dictionary
		var x0: float = float(md.get("min_x", md.get("x_min", 0.0)))
		var x1: float = float(md.get("max_x", md.get("x_max", 0.0)))
		var z0: float = float(md.get("min_z", md.get("z_min", 0.0)))
		var z1: float = float(md.get("max_z", md.get("z_max", 0.0)))
		out.append([minf(x0, x1), maxf(x0, x1), minf(z0, z1), maxf(z0, z1)])
	return out


func _build_wilderness_diorama_clearings() -> Array:
	var out: Array = []
	if _micro_landscape != null and is_instance_valid(_micro_landscape) and _micro_landscape.has_method("get_diorama_clearing_volumes"):
		var raw_c: Variant = _micro_landscape.call("get_diorama_clearing_volumes")
		if raw_c is Array:
			for c_raw: Variant in (raw_c as Array):
				if not (c_raw is Dictionary):
					continue
				var cd: Dictionary = c_raw as Dictionary
				var c_xz: Vector2 = cd.get("center_xz", Vector2.ZERO) as Vector2
				var r: float = float(cd.get("radius_m", 10.0))
				out.append({
					"id": "diorama_%s" % str(cd.get("id", str(out.size()))),
					"kind": "diorama",
					"min_x": c_xz.x - r,
					"max_x": c_xz.x + r,
					"min_z": c_xz.y - r,
					"max_z": c_xz.y + r,
					"min_y": float(cd.get("min_y", -100.0)),
					"max_y": float(cd.get("max_y", 250.0)),
				})
	return out


func wilderness_atlas() -> Dictionary:
	return _wilderness_atlas.duplicate(true)


func wilderness_stream_status() -> Dictionary:
	return _wilderness_regions.status() if is_instance_valid(_wilderness_regions) else {}


func _wilderness_climate(wx: float, wz: float) -> Dictionary:
	return _world_gen_node.call("sample_world_atlas", _world_seed, wx, wz) if is_instance_valid(_world_gen_node) else {}


func _wilderness_ground_streamed(wx: float, wz: float) -> Dictionary:
	if not is_instance_valid(_terrain_streamer):
		return {"ok": false}
	var sample: Dictionary = _terrain_streamer.call(
		"sample_wilderness_biome_and_ground", Vector3(wx, 0.0, wz), true)
	if _v5_relief_active and not sample.get("relief_grounded", false):
		sample.ok = false
	return sample


func _wilderness_ground(wx: float, wz: float) -> Dictionary:
	var sample := _sample_wilderness_point(wx, wz)
	# A procedural estimate on a missing relief column is not a foundation.
	if _v5_relief_active and not sample.get("relief_grounded", false):
		sample.ok = false
	return sample


func _sample_wilderness_point(wx: float, wz: float, streamed: bool = false) -> Dictionary:
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer):
		if _terrain_streamer.has_method("sample_wilderness_biome_and_ground"):
			return _terrain_streamer.call("sample_wilderness_biome_and_ground", Vector3(wx, 0.0, wz), streamed) as Dictionary
		if _terrain_streamer.has_method("sample_biome_and_height"):
			return _terrain_streamer.call("sample_biome_and_height", Vector3(wx, 0.0, wz)) as Dictionary
	return {
		"ok": true,
		"biome_id": "wildflower_meadow",
		"height_m": 18.0,
		"slope_deg": 4.0,
		"near_water": false,
		"in_capital_bounds": false,
	}


## Stream deterministic outside-city wilderness micro-encounters & biome props strictly
## outside Capital mask rects, bounded by chunk radius (hydrate near, dehydrate far -> 0 creep).
func update_wilderness_chunk_dressing(viewer_pos: Vector3, max_new_chunks: int = 1) -> Dictionary:
	if is_instance_valid(_wilderness_regions):
		_wilderness_regions.update_viewer(viewer_pos, _quality_tier, _terrain_edit_revision)
	if not _prop_dresser_v7_active or _prop_dresser == null or not is_instance_valid(_prop_dresser):
		return {"ok": false, "reason": "prop_dresser_v7_inactive"}
	if _wilderness_chunk_root == null or not is_instance_valid(_wilderness_chunk_root):
		var host: Node3D = world_stream_root if world_stream_root != null else self
		_wilderness_chunk_root = Node3D.new()
		_wilderness_chunk_root.name = "WildernessDynamicChunksV7"
		host.add_child(_wilderness_chunk_root)

	var pcx: int = int(floor(viewer_pos.x / WILDERNESS_CHUNK_SIZE_M))
	var pcz: int = int(floor(viewer_pos.z / WILDERNESS_CHUNK_SIZE_M))
	_wilderness_last_center_chunk = Vector2i(pcx, pcz)

	# 1. Dehydrate far chunks (> WILDERNESS_DEHYDRATE_RADIUS_CHUNKS) cleanly -> 0 memory creep, 0 orphans!
	var dehydrated_now: Array[String] = []
	var existing_keys: Array = _wilderness_dressed_chunks.keys()
	for key_v: Variant in existing_keys:
		var ckey: String = str(key_v)
		var rec: Dictionary = _wilderness_dressed_chunks[ckey] as Dictionary
		var cx: int = int(rec.get("cx", 0))
		var cz: int = int(rec.get("cz", 0))
		if maxi(absi(cx - pcx), absi(cz - pcz)) > WILDERNESS_DEHYDRATE_RADIUS_CHUNKS:
			_dehydrate_wilderness_chunk_key(ckey)
			dehydrated_now.append(ckey)

	# 2. Collect candidate near chunks sorted nearest-first
	var candidates: Array[Vector3i] = []
	for dz: int in range(-WILDERNESS_HYDRATE_RADIUS_CHUNKS, WILDERNESS_HYDRATE_RADIUS_CHUNKS + 1):
		for dx: int in range(-WILDERNESS_HYDRATE_RADIUS_CHUNKS, WILDERNESS_HYDRATE_RADIUS_CHUNKS + 1):
			candidates.append(Vector3i(pcx + dx, pcz + dz, dx * dx + dz * dz))
	candidates.sort_custom(func(a: Vector3i, b: Vector3i) -> bool:
		if a.z != b.z:
			return a.z < b.z
		if a.x != b.x:
			return a.x < b.x
		return a.y < b.y
	)

	var hydrated_now: Array[String] = []
	var cap_masks_arr: Array = []
	var dio_clearings: Array = []
	var masks_built: bool = false
	var budget: int = maxi(1, max_new_chunks)
	_wilderness_retry_s = 0.0

	for cand: Vector3i in candidates:
		if hydrated_now.size() >= budget:
			break
		var cx: int = cand.x
		var cz: int = cand.y
		var ckey: String = "%d,%d" % [cx, cz]
		if _wilderness_dressed_chunks.has(ckey):
			continue
		var center_x: float = (float(cx) + 0.5) * WILDERNESS_CHUNK_SIZE_M
		var center_z: float = (float(cz) + 0.5) * WILDERNESS_CHUNK_SIZE_M
		if not is_outside_capital_for_wilderness(Vector2(center_x, center_z)):
			continue
		if not masks_built:
			cap_masks_arr = _build_wilderness_capital_mask_arrays()
			dio_clearings = _build_wilderness_diorama_clearings()
			masks_built = true
		var h_res: Dictionary = _hydrate_single_wilderness_chunk(cx, cz, center_x, center_z, cap_masks_arr, dio_clearings, viewer_pos, budget == 1)
		if h_res.get("pending", false):
			_wilderness_retry_s = 0.065
			break
		if bool(h_res.get("ok", false)):
			hydrated_now.append(ckey)

	return {
		"ok": true,
		"center_chunk": Vector2i(pcx, pcz),
		"hydrated_this_call": hydrated_now,
		"dehydrated_this_call": dehydrated_now,
		"active_chunk_count": _wilderness_dressed_chunks.size(),
		"hydrated_total": _wilderness_chunks_hydrated_total,
		"dehydrated_total": _wilderness_chunks_dehydrated_total,
	}


func _dehydrate_wilderness_chunk_key(ckey: String) -> void:
	if not _wilderness_dressed_chunks.has(ckey):
		return
	var rec: Dictionary = _wilderness_dressed_chunks[ckey] as Dictionary
	var region_id: String = str(rec.get("region_id", ""))
	if not region_id.is_empty() and _prop_dresser != null and is_instance_valid(_prop_dresser):
		_prop_dresser.undress_district(region_id)
	var extras_root: Variant = rec.get("extras_root", null)
	if extras_root is Node and is_instance_valid(extras_root):
		var en: Node = extras_root as Node
		if en.get_parent() != null:
			en.get_parent().remove_child(en)
		en.free()
	var chest_id: String = str(rec.get("chest_id", ""))
	if not chest_id.is_empty():
		_interactive_chests.erase(chest_id)
		for idx: int in range(_surface_loot_chest_records.size() - 1, -1, -1):
			if str((_surface_loot_chest_records[idx] as Dictionary).get("id", "")) == chest_id:
				_surface_loot_chest_records.remove_at(idx)
	_wilderness_dressed_chunks.erase(ckey)
	_wilderness_chunks_dehydrated_total += 1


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
	var ckey: String = "%d,%d" % [cx, cz]
	var region_id: String = "wilds_%d_%d" % [cx, cz]
	if is_instance_valid(_wilderness_regions):
		var cell := Vector2i(cx, cz)
		if streamed:
			var reserved: Dictionary = _wilderness_regions.reservations_streamed(cell)
			if reserved.pending:
				return {"pending": true, "wait_for": "reservations"}
			dio_clearings = dio_clearings + reserved.records
		else:
			dio_clearings = dio_clearings + _wilderness_regions.reservations(cell)
	# A 64 m chunk spans four aligned 32 m relief tiles. Queue the complete
	# footprint before mounting anything (including chest and accent probes).
	if streamed and _v5_relief_active:
		var pending := false
		for dx: float in [-16.0, 16.0]:
			for dz: float in [-16.0, 16.0]:
				var probe := _wilderness_ground_streamed(center_x + dx, center_z + dz)
				if probe.get("pending", false):
					pending = true
		if pending:
			return {"pending": true, "wait_for": "support"}
	var samp: Dictionary = _sample_wilderness_point(center_x, center_z, streamed)
	var biome_id: String = str(samp.get("biome_id", "wildflower_meadow"))
	var base_y: float = float(samp.get("height_m", 18.0))
	var slope_deg: float = float(samp.get("slope_deg", 4.0))
	var near_water: bool = bool(samp.get("near_water", false))

	var h0: int = _wilderness_chunk_hash(cx, cz, 11)
	var h1: int = _wilderness_chunk_hash(cx, cz, 23)
	var trail_ang: float = float(h0 % 360) * PI / 180.0
	var dir_x: float = cos(trail_ang)
	var dir_z: float = sin(trail_ang)
	var perp_x: float = -dir_z
	var perp_z: float = dir_x

	var t_a := Vector2(center_x - dir_x * 22.0, center_z - dir_z * 22.0)
	var t_b := Vector2(center_x + dir_x * 22.0, center_z + dir_z * 22.0)
	var trails: Array = []
	if WildernessComposition.is_camp_cell(Vector2i(cx, cz), _world_seed) and WildernessComposition.dry_site(samp, 15.0, 0.5):
		var a := _sample_wilderness_point(t_a.x, t_a.y, streamed)
		var b := _sample_wilderness_point(t_b.x, t_b.y, streamed)
		if WildernessComposition.dry_site(a, 18.0, 0.25) and WildernessComposition.dry_site(b, 18.0, 0.25):
			trails.append([[t_a.x, a.height_m, t_a.y], [t_b.x, b.height_m, t_b.y]])

	var fork_x: float = center_x + perp_x * 6.0
	var fork_z: float = center_z + perp_z * 6.0
	var forks: Array = []
	if not trails.is_empty() or _wilderness_chunk_hash(cx, cz, 71) % 4 == 0:
		var fork := _sample_wilderness_point(fork_x, fork_z, streamed)
		if WildernessComposition.dry_site(fork, 16.0, 0.2):
			forks.append([fork_x, fork.height_m, fork_z])

	var trunks: Array = []
	for ti: int in range(2):
		var sgn: float = -1.0 if ti == 0 else 1.0
		var tx: float = center_x + dir_x * (12.0 * sgn) + perp_x * (14.0 * (-sgn))
		var tz: float = center_z + dir_z * (12.0 * sgn) + perp_z * (14.0 * (-sgn))
		var tsamp: Dictionary = _sample_wilderness_point(tx, tz, streamed)
		if not WildernessComposition.dry_site(tsamp, 18.0, 0.05):
			continue
		trunks.append({
			"id": "%s_trunk_%d" % [region_id, ti],
			"pos": [tx, float(tsamp.get("height_m", base_y)), tz],
			"trunk_radius_m": 0.42,
			"slope_deg": tsamp.slope_deg,
		})

	var wilds_req: Dictionary = {
		"world_seed": _world_seed,
		"site_revision": maxi(1, _v7_site_revision_id),
		"region_id": region_id,
		"chunk_x": cx,
		"chunk_z": cz,
		"chunk_size_m": WILDERNESS_CHUNK_SIZE_M,
		"biome": biome_id,
		"trail_polylines": trails,
		"trail_forks": forks,
		"mature_tree_trunks": trunks,
		"capital_mask_rects": cap_masks_arr,
		"diorama_clearings": dio_clearings,
		"prefer_baked": true,
	}

	var chunk_seed: int = _wilderness_chunk_hash(cx, cz, 97)
	var picked_entries: Array[Dictionary] = []
	if _catalog_spawner_registry != null and _hydrator != null and _hydrator.has_method("hydrate_asset"):
		var nature: Array = []
		var story: Array = []
		# Keep the collidable catalogue accent distinct from the non-interactive
		# canopy batches. Both are checked against the same lot/road reservations.
		var accent_slots := 1 if is_instance_valid(_wilderness_regions) and _wilderness_regions.has_baked_ecology() else 2
		# Keep just the current in-flight selection. A model or footing retry
		# must not rescore the entire nature catalog on the main thread.
		var key := [ckey, _terrain_edit_revision, chunk_seed, biome_id, base_y, slope_deg, near_water, accent_slots, forks.is_empty()]
		if streamed and key == _pending_accent_key:
			picked_entries.assign(_pending_accents)
		else:
			if _catalog_spawner_registry.has_method("pick_biome_nature"):
				nature = _catalog_spawner_registry.call("pick_biome_nature", biome_id, base_y, slope_deg, near_water, accent_slots, chunk_seed, true)
			if not forks.is_empty() and _catalog_spawner_registry.has_method("pick_narrative_props"):
				story = _catalog_spawner_registry.call("pick_narrative_props", "wilderness", biome_id, 1, chunk_seed + 7, true)
			picked_entries = WildernessComposition.select_accents(nature, story, not forks.is_empty())
			if streamed:
				_pending_accent_key = key
				_pending_accents.assign(picked_entries)
		# Prepare GLB and atlas data before committing a district. Retrying
		# after mount would duplicate nodes, chests and ground records.
		if streamed and _hydrator.has_method("prepare_visual_asset"):
			var ready := true
			for entry: Dictionary in picked_entries:
				if not _hydrator.prepare_visual_asset(str(entry.id)):
					ready = false
			if slope_deg <= 22.0 and not _hydrator.prepare_visual_asset(SURFACE_LOOT_CHEST_ENTRY_ID):
				ready = false
			if not ready:
				return {"pending": true, "wait_for": "accent"}

	var bearing_prov: Object = _wilderness_bearing_adapter if _wilderness_bearing_adapter != null else _world_gen_node
	if bearing_prov is LiveWorldBearingProvider:
		bearing_prov.streamed = streamed
	var dres: Dictionary = _prop_dresser.dress_wilderness_chunk(wilds_req, bearing_prov, true, streamed)
	if bearing_prov is LiveWorldBearingProvider:
		bearing_prov.streamed = false
	if not dres.get("ok", false):
		return dres
	_pending_accent_key.clear()
	_pending_accents.clear()
	var static_dc: int = int(dres.get("static_draw_calls", 0))
	var pcount: int = int(dres.get("placement_count", 0))
	var digest: String = str(dres.get("layout_digest_sha256", ""))

	# Enrich chunk via live SeedCatalogSpawnerRegistry (strictly baked-only, 0 box placeholders)
	var extras_root: Node3D = Node3D.new()
	extras_root.name = "WildsExtras_%d_%d" % [cx, cz]
	extras_root.set_meta("chunk_key", ckey)
	extras_root.set_meta("biome_id", biome_id)
	_wilderness_chunk_root.add_child(extras_root)

	var registry_mounted: Array[String] = []
	if not picked_entries.is_empty():
		# The compact bridge dictionaries only expose a Vector3 position. The
		# serialized solve carries local bounds and world-space approach sockets.
		# Decode at most once per newly streamed chunk, never on viewer ticks.
		var solved: Variant = JSON.parse_string(str(dres.get("result_json", ""))) if not picked_entries.is_empty() else null
		var occupied: Array = []
		if solved is Dictionary and solved.get("placements") is Array:
			occupied = solved.placements
		else:
			picked_entries.clear()
		var chest_xz := Vector2(center_x - perp_x * 13.5, center_z - perp_z * 13.5)
		for pi: int in range(picked_entries.size()):
			var pe: Dictionary = picked_entries[pi]
			var peid: String = str(pe.get("id", ""))
			if peid.is_empty():
				continue
			var ang: float = trail_ang + float(pi + 1) * 1.9
			var dist_r: float = 16.0 + float((h1 + pi * 13) % 10)
			var ex: float = center_x + cos(ang) * dist_r
			var ez: float = center_z + sin(ang) * dist_r
			var point := Vector2(ex, ez)
			var bounds: Array = pe.get("boundsM", [])
			if bounds.size() != 3 or not is_outside_capital_for_wilderness(point):
				continue
			var radius := Vector2(bounds[0], bounds[2]).length() * 0.5
			if not is_finite(radius) or radius <= 0.0 or dist_r + radius > WILDERNESS_CHUNK_SIZE_M * 0.5:
				continue
			if point.distance_to(chest_xz) < radius + 1.5 or not WildernessComposition.is_clear(point, radius, dio_clearings, occupied):
				continue
			var esamp: Dictionary = _sample_wilderness_point(ex, ez, streamed)
			if not WildernessComposition.dry_site(esamp, 14.0 if pe.get("category") == "narrative" else 26.0, 0.05):
				continue
			var ey: float = float(esamp.get("height_m", base_y))
			var exf := Transform3D(Basis(Vector3.UP, ang), Vector3(ex, ey + 0.01, ez))
			var ehres: Dictionary = _hydrator.call("hydrate_asset", peid, extras_root, exf, {
				"node_name": "Reg_%s_%d" % [region_id, pi],
				"collision": true,
				"forbid_temp_fallback": true,
				"allow_registry_fallback": false,
			}) as Dictionary
			if bool(ehres.get("ok", false)):
				var enode: Node3D = ehres.get("node", null) as Node3D
				if enode != null and is_instance_valid(enode):
					enode.set_meta("entry_id", peid)
					enode.set_meta("biome_id", biome_id)
					var d_view: float = viewer_pos.distance_to(enode.global_position)
					var cm: GeometryInstance3D.ShadowCastingSetting = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if d_view <= WILDERNESS_SHADOW_CUTOFF_M else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
					_set_shadow_and_vis_recursive(enode, cm, 180.0, 16.0)
					registry_mounted.append(peid)
					_wilderness_registry_picks_total += 1

	# Deterministic surface loot cache chest per wilderness chunk (when flat enough)
	var chest_id: String = ""
	if _hydrator != null and _hydrator.has_method("hydrate_asset") and slope_deg <= 22.0:
		var ch_x: float = center_x - perp_x * 13.5
		var ch_z: float = center_z - perp_z * 13.5
		if is_outside_capital_for_wilderness(Vector2(ch_x, ch_z)) and WildernessComposition.is_clear(Vector2(ch_x, ch_z), 1.5, dio_clearings, []):
			var ch_samp: Dictionary = _sample_wilderness_point(ch_x, ch_z, streamed)
			if WildernessComposition.dry_site(ch_samp, 22.0, 0.1):
				var ch_y: float = float(ch_samp.get("height_m", base_y))
				var ch_pos := Vector3(ch_x, ch_y + 0.01, ch_z)
				var ch_xf := Transform3D(Basis(Vector3.UP, trail_ang + PI * 0.5), ch_pos)
				var cid: String = "wilds_chest_%d_%d" % [cx, cz]
				var ch_res: Dictionary = _hydrator.call("hydrate_asset", SURFACE_LOOT_CHEST_ENTRY_ID, extras_root, ch_xf, {
					"node_name": cid,
					"collision": true,
					"forbid_temp_fallback": true,
					"allow_registry_fallback": false,
					"interactable_id": cid,
					"interactable_kind": "chest",
					"interactable_label": "荒野遗落补给箱",
					"interactable_hint": "按 E 开启荒野宝箱",
				}) as Dictionary
				if bool(ch_res.get("ok", false)):
					var cnode: Node3D = ch_res.get("node", null) as Node3D
					if cnode != null and is_instance_valid(cnode):
						chest_id = cid
						_set_shadow_and_vis_recursive(cnode, GeometryInstance3D.SHADOW_CASTING_SETTING_OFF, 120.0, 14.0)
						_surface_loot_chest_records.append({
							"id": cid,
							"label": "荒野遗落补给箱",
							"pos": ch_pos,
							"node": cnode,
						})
						_interactive_chests[cid] = {
							"id": cid,
							"label": "荒野遗落补给箱",
							"node": cnode,
							"opened": false,
							"open_progress": 0.0,
						}

	_wilderness_dressed_chunks[ckey] = {
		"cx": cx,
		"cz": cz,
		"region_id": region_id,
		"biome_id": biome_id,
		"placement_count": pcount,
		"static_draw_calls": static_dc,
		"layout_digest_sha256": digest,
		"registry_mounted": registry_mounted,
		"chest_id": chest_id,
		"extras_root": extras_root,
	}
	_wilderness_chunks_hydrated_total += 1
	return {
		"ok": true,
		"chunk_key": ckey,
		"region_id": region_id,
		"biome_id": biome_id,
		"placement_count": pcount,
		"static_draw_calls": static_dc,
		"registry_mounted_count": registry_mounted.size(),
		"has_chest": not chest_id.is_empty(),
		"layout_digest_sha256": digest,
	}


func _apply_wilderness_extras_quality_tier(tier: String, viewer_pos: Vector3) -> void:
	if _wilderness_chunk_root == null or not is_instance_valid(_wilderness_chunk_root):
		return
	var vis_range: float = 180.0
	var shadow_cutoff: float = 25.0
	match tier:
		"Low":
			vis_range = 85.0
			shadow_cutoff = 15.0
		"Medium":
			vis_range = 130.0
			shadow_cutoff = 20.0
		"Ultra":
			vis_range = 240.0
			shadow_cutoff = 35.0
		_:
			vis_range = 180.0
			shadow_cutoff = 25.0
	for ch_root: Node in _wilderness_chunk_root.get_children():
		for item: Node in ch_root.get_children():
			if item is Node3D:
				var n3: Node3D = item as Node3D
				var d_m: float = viewer_pos.distance_to(n3.global_position)
				var cm: GeometryInstance3D.ShadowCastingSetting = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if d_m <= shadow_cutoff else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				_set_shadow_and_vis_recursive(n3, cm, vis_range, 16.0)


func get_prop_dresser() -> SeedPropDresser:
	return _prop_dresser


func get_room_stream() -> RoomStream:
	return _room_stream


func get_city_wilderness_richness_status() -> Dictionary:
	var ml_stats: Dictionary = _micro_landscape.call("get_stats") as Dictionary if (_micro_landscape != null and is_instance_valid(_micro_landscape) and _micro_landscape.has_method("get_stats")) else {}
	var dioramas_arr: Array = _micro_landscape.call("get_dioramas") as Array if (_micro_landscape != null and is_instance_valid(_micro_landscape) and _micro_landscape.has_method("get_dioramas")) else []
	var habitat_cfg: bool = bool(_micro_landscape.call("is_habitat_v5_configured")) if (_micro_landscape != null and is_instance_valid(_micro_landscape) and _micro_landscape.has_method("is_habitat_v5_configured")) else false
	var pd_stats: Dictionary = _prop_dresser.get_dresser_stats() if (_prop_dresser != null and is_instance_valid(_prop_dresser)) else {}

	var cd_v7_active: bool = false
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_city_dresser"):
		var cd_v: Variant = _world_stream.call("get_city_dresser")
		if cd_v is SeedCityDresser and is_instance_valid(cd_v):
			cd_v7_active = (cd_v as SeedCityDresser).is_prop_placement_v7_active()

	var wild_biomes: Dictionary = {}
	var wild_max_dc: int = 0
	var wild_placements: int = 0
	for ckey_v: Variant in _wilderness_dressed_chunks.keys():
		var wrec: Dictionary = _wilderness_dressed_chunks[ckey_v] as Dictionary
		wild_biomes[str(wrec.get("biome_id", "unknown"))] = true
		wild_max_dc = maxi(wild_max_dc, int(wrec.get("static_draw_calls", 0)))
		wild_placements += int(wrec.get("placement_count", 0))

	return {
		"ok": true,
		"diorama_count": dioramas_arr.size(),
		"diorama_archetype_diversity": int(ml_stats.get("archetype_diversity", 0)),
		"scatter_total_count": int(ml_stats.get("scatter_total_count", 0)),
		"habitat_v5_configured": habitat_cfg,
		"prop_dresser_v7_active": _prop_dresser_v7_active and _prop_dresser != null and is_instance_valid(_prop_dresser),
		"city_dresser_v7_active": cd_v7_active,
		"capital_districts_dressed": int(_prop_dresser_capital_summary.get("districts_dressed", 0)),
		"capital_v7_placements": int(_prop_dresser_capital_summary.get("total_placements", 0)),
		"capital_max_static_draw_calls": int(_prop_dresser_capital_summary.get("max_static_draw_calls", 0)),
		"registered_interior_buildings": int(_prop_dresser_capital_summary.get("registered_interior_count", 0)),
		"hydrated_interior_buildings": int(pd_stats.get("hydrated_building_count", 0)),
		"surface_loot_chests_count": _surface_loot_chest_records.size(),
		"prop_dresser_combined_digest": _prop_dresser.get_combined_digest() if (_prop_dresser != null and is_instance_valid(_prop_dresser)) else "",
		"wilderness_active_chunk_count": _wilderness_dressed_chunks.size(),
		"wilderness_active_biomes": wild_biomes.keys(),
		"wilderness_active_placements": wild_placements,
		"wilderness_max_static_draw_calls": wild_max_dc,
		"wilderness_chunks_hydrated_total": _wilderness_chunks_hydrated_total,
		"wilderness_chunks_dehydrated_total": _wilderness_chunks_dehydrated_total,
		"wilderness_registry_picks_total": _wilderness_registry_picks_total,
		"wilderness_regions": wilderness_stream_status(),
		"fallback_box_count": int(pd_stats.get("fallback_box_count", 0)),
		"dry_fluid_violations": int(pd_stats.get("dry_fluid_violations", 0)),
	}
