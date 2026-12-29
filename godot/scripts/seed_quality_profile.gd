class_name SeedQualityProfile
extends RefCounted

## M1-02: Single Authoritative Quality Profile (`Low / Medium / High / Ultra`).
##
## Serves as the ONE AND ONLY source of truth for quality-tier rendering budgets
## consumed by `SeedLightingFrame`, `SeedVisualBudget`, and `SeedPerfTelemetryV2`.
## Eliminates all multi-table contradictions across shadows, SSAO, SSIL, SDFGI,
## SSR, volumetric fog, anti-aliasing (TAA vs FSR2 mutual exclusion), and streaming.
##
## Hardware target for `High`: NVIDIA RTX 4060 / Apple M5 Pro @ 1920x1080 60 FPS.
## Pure `RefCounted`: allocates 0 Nodes and 0 RIDs (guaranteed 0 orphan leaks).

const SCHEMA_VERSION: String = "seed_quality_profile_v1"
const TARGET_TIER: String = "High"
const TARGET_RESOLUTION: String = "1920x1080"
const TARGET_FPS: float = 60.0
const TARGET_FRAME_BUDGET_MS: float = 16.67
const HARDWARE_BASELINE: String = "nvidia_rtx_4060_1080p60"

const TARGET_HARDWARE_PLATFORMS: Array[String] = [
	"nvidia_rtx_4060_1080p_high",
	"apple_m5_pro_1080p_high",
]

const QUALITY_TIERS: Array[String] = [
	"Low",
	"Medium",
	"High",
	"Ultra",
]

const SDFGI_MODES: Array[String] = [
	"off",
	"candidate_4cascade",
]

const STAGE_ORDER: Array[String] = [
	"base_geometry",
	"shadows",
	"lighting_ao_gi",
	"water_reflections",
	"sky_clouds_aerial",
	"post_aa_ui",
	"headroom",
]

const HIGH_STAGE_BUDGET_MS: Dictionary = {
	"base_geometry": 4.5,
	"shadows": 2.0,
	"lighting_ao_gi": 2.5,
	"water_reflections": 1.8,
	"sky_clouds_aerial": 1.5,
	"post_aa_ui": 1.2,
	"headroom": 3.17,
}

const CPU_BUDGET_TARGETS: Dictionary = {
	"main_p95_ms": 8.0,
	"terrain_commit_p95_ms": 2.0,
	"single_commit_stall_ms_max": 8.0,
	"collision_gap_frames_max": 0,
}

## Single authoritative 4-tier visual profile table.
## All environment, shadow, indirect lighting, reflection, AA, volumetric fog,
## and streaming budgets in `SeedLightingFrame`, `SeedVisualBudget`, and
## `SeedPerfTelemetryV2` derive directly from this table.
const TIER_PROFILES: Dictionary = {
	"Low": {
		"schema_version": SCHEMA_VERSION,
		"quality_tier": "Low",
		"tier_index": 0,
		"hardware_target": "integrated_or_entry_1080p60",
		"tonemap_preferred": "AGX",
		"daylight_exposure_min": 0.95,
		"daylight_exposure_max": 1.02,
		"daylight_exposure_default": 0.99,
		# Shadows
		"directional_shadow_size": 1024,
		"directional_atlas_16_bits": false,
		"positional_shadow_atlas_size": 1024,
		"shadow_atlas_size": 1024,
		"directional_shadow_max_distance_m": 110.0,
		"shadow_max_distance_m": 110.0,
		"directional_shadow_splits": 1,
		"shadow_splits": 1,
		"shadow_mode": DirectionalLight3D.SHADOW_ORTHOGONAL,
		"shadow_split_1": 0.15,
		"shadow_split_2": 0.35,
		"shadow_split_3": 0.65,
		"shadow_blend_splits": false,
		"shadow_fade_start": 0.80,
		"shadow_bias": 0.035,
		"shadow_normal_bias": 1.35,
		"shadow_blur": 1.0,
		"shadow_pancake_size": 20.0,
		"shadow_soft_quality": 0,
		"shadow_small_prop_cutoff_m": 18.0,
		"contact_shadows_enabled": false,
		"contact_shadow_range_m": 0.0,
		"contact_shadow_strength": 0.0,
		"fixture_shadow_lights_max": 0,
		# SSAO (tight micro-voxel contact grounding)
		"ssao_mode": "off",
		"ssao_enabled": false,
		"ssao_radius": 0.55,
		"ssao_intensity": 0.0,
		"ssao_power": 1.50,
		"ssao_detail": 0.40,
		"ssao_horizon": 0.06,
		"ssao_sharpness": 0.95,
		"ssao_light_affect": 0.08,
		"ssao_ao_channel_affect": 0.50,
		"aniso_level": 4,
		"voxelgi_enabled": false,
		"positional_shadow_quad_subdivs": [1, 2, 2, 4],
		"volumetric_fog_froxels": [96, 96, 96],
		# SSIL
		"ssil_mode": "off",
		"ssil_quality": "off",
		"ssil_half_size": true,
		"ssil_enabled": false,
		"ssil_radius": 3.5,
		"ssil_intensity": 0.0,
		"ssil_sharpness": 0.95,
		"ssil_normal_rejection": 1.0,
		# SDFGI (ablation / candidate feature-flag)
		"sdfgi_mode": "off",
		"sdfgi_enabled": false,
		"sdfgi_optional_allowed": false,
		"sdfgi_cascades": 4,
		"sdfgi_min_cell_size": 0.40,
		"sdfgi_use_occlusion": true,
		"sdfgi_read_sky_light": true,
		"sdfgi_energy": 0.85,
		"sdfgi_bounce_feedback": 0.35,
		"voxel_gi_indoor_candidate": false,
		# SSR & Reflections
		"reflection_mode": "sky_probe",
		"planar_reflection_enabled": false,
		"water_reflection_detail": 0,
		"water_ssr_enabled": false,
		"ssr_enabled": false,
		"ssr_max_steps": 16,
		"ssr_fade_in": 0.15,
		"ssr_fade_out": 2.0,
		"ssr_depth_tolerance": 0.20,
		"water_caustic_strength_scale": 0.35,
		"water_refraction_strength_scale": 0.0,
		# Anti-Aliasing & Resolution Scaling (native vs scaled mutual exclusion)
		"aa_quality_rank": 0,
		"aa_native_mode": "off",
		"aa_scaled_mode": "bilinear",
		"scaling_3d_scale": 1.0,
		"scaling_3d_mode": Viewport.SCALING_3D_MODE_BILINEAR,
		"fsr2_enabled": false,
		"msaa_3d": 0,
		"screen_space_aa": 0,
		"use_taa": false,
		# Volumetric Fog, Clouds & Glow
		"volumetric_fog_enabled": false,
		"volumetric_fog_samples": 0,
		"volumetric_fog_length_m": 0.0,
		"volumetric_fog_detail_spread": 1.0,
		"volumetric_fog_density_scale": 0.80,
		"volumetric_fog_density": 0.0018,
		"temporal_reprojection_enabled": false,
		"temporal_reprojection_amount": 0.0,
		"secondary_god_rays_enabled": false,
		"glow_enabled": false,
		"cloud_steps": 4,
		"fog_steps": 24,
		"cloud_shadow_quality": 0,
		# Terrain, Foliage, Props, Horizon & Budgets
		"near_terrain_voxel_m": 0.25,
		"near_terrain_focus_voxel_m": 0.25,
		"near_terrain_high_precision_radius_m": 48.0,
		"horizon_ring_density": 0.40,
		"horizon_max_distance_m": 1600.0,
		"camera_far_m": 1400.0,
		"hlod_distances_m": [40.0, 110.0, 280.0],
		"monumental_horizon_m": 650.0,
		"terrain_stream_radius_chunks": 4,
		"foliage_mode": "simplified_density",
		"foliage_density_scale": 0.45,
		"foliage_draw_distance_m": 90.0,
		"district_cull_distance_m": 900.0,
		"citadel_cull_distance_m": 2800.0,
		"district_shadow_distance_m": 90.0,
		"citadel_shadow_distance_m": 160.0,
		"detail_trim_cull_distance_m": 140.0,
		"arcade_trim_vis_end_m": 140.0,
		"arcade_macro_vis_end_m": 450.0,
		"plinth_vis_end_m": 180.0,
		"plinth_shadow_distance_m": 75.0,
		"prop_medium_vis_end_m": 120.0,
		"prop_small_vis_end_m": 65.0,
		"prop_shadow_distance_m": 60.0,
		"citadel_far_lod_tier": 2,
		"particle_budget_scale": 0.35,
		"prop_visibility_range_m": 110.0,
		"prop_visibility_margin_m": 12.0,
		"prop_scale_mult": 0.58,
		"district_occluder_culling_enabled": true,
		"internal_hidden_face_culling_enabled": true,
		"shared_material_atlas_required": true,
		"soft_draw_call_target": 550,
		"max_draw_calls_budget": 550,
		"soft_triangle_target": 700000,
		"max_active_triangles_budget": 700000,
		"soft_visible_triangle_target": 2600000,
		"soft_shadow_triangle_target": 1200000,
		"soft_shadow_draw_call_target": 700,
		"max_near_terrain_triangles_budget": 140000,
		"max_horizon_triangles_budget": 65000,
		"max_foliage_triangles_budget": 120000,
		"p95_budget_ms": 14.5,
		"stage_budget_ms": {
			"base_geometry": 3.2,
			"shadows": 1.1,
			"lighting_ao_gi": 1.3,
			"water_reflections": 0.9,
			"sky_clouds_aerial": 0.9,
			"post_aa_ui": 0.8,
			"headroom": 8.47,
		},
	},
	"Medium": {
		"schema_version": SCHEMA_VERSION,
		"quality_tier": "Medium",
		"tier_index": 1,
		"hardware_target": "midrange_1080p60",
		"tonemap_preferred": "AGX",
		"daylight_exposure_min": 0.95,
		"daylight_exposure_max": 1.02,
		"daylight_exposure_default": 0.99,
		# Shadows
		"directional_shadow_size": 2048,
		"directional_atlas_16_bits": true,
		"positional_shadow_atlas_size": 2048,
		"shadow_atlas_size": 2048,
		"directional_shadow_max_distance_m": 150.0,
		"shadow_max_distance_m": 150.0,
		"directional_shadow_splits": 2,
		"shadow_splits": 2,
		"shadow_mode": DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS,
		"shadow_split_1": 0.25,
		"shadow_split_2": 0.55,
		"shadow_split_3": 0.80,
		"shadow_blend_splits": true,
		"shadow_fade_start": 0.84,
		"shadow_bias": 0.028,
		"shadow_normal_bias": 1.20,
		"shadow_blur": 1.08,
		"shadow_pancake_size": 21.0,
		"shadow_soft_quality": 1,
		"shadow_small_prop_cutoff_m": 28.0,
		"contact_shadows_enabled": true,
		"contact_shadow_range_m": 18.0,
		"contact_shadow_strength": 0.55,
		"fixture_shadow_lights_max": 1,
		# SSAO (micro-voxel contact grounding)
		"ssao_mode": "contact",
		"ssao_enabled": true,
		"ssao_radius": 0.75,
		"ssao_intensity": 1.35,
		"ssao_power": 1.50,
		"ssao_detail": 0.55,
		"ssao_horizon": 0.06,
		"ssao_sharpness": 0.96,
		"ssao_light_affect": 0.12,
		"ssao_ao_channel_affect": 0.42,
		"aniso_level": 8,
		"voxelgi_enabled": false,
		"positional_shadow_quad_subdivs": [1, 2, 2, 4],
		"volumetric_fog_froxels": [96, 96, 96],
		# SSIL
		"ssil_mode": "off",
		"ssil_quality": "off",
		"ssil_half_size": true,
		"ssil_enabled": false,
		"ssil_radius": 4.0,
		"ssil_intensity": 0.0,
		"ssil_sharpness": 0.96,
		"ssil_normal_rejection": 1.0,
		# SDFGI
		"sdfgi_mode": "off",
		"sdfgi_enabled": false,
		"sdfgi_optional_allowed": false,
		"sdfgi_cascades": 4,
		"sdfgi_min_cell_size": 0.35,
		"sdfgi_use_occlusion": true,
		"sdfgi_read_sky_light": true,
		"sdfgi_energy": 0.88,
		"sdfgi_bounce_feedback": 0.38,
		"voxel_gi_indoor_candidate": false,
		# SSR & Reflections
		"reflection_mode": "probe",
		"planar_reflection_enabled": false,
		"water_reflection_detail": 1,
		"water_ssr_enabled": false,
		"ssr_enabled": false,
		"ssr_max_steps": 32,
		"ssr_fade_in": 0.15,
		"ssr_fade_out": 2.0,
		"ssr_depth_tolerance": 0.20,
		"water_caustic_strength_scale": 0.70,
		"water_refraction_strength_scale": 0.65,
		# Anti-Aliasing & Resolution Scaling
		"aa_quality_rank": 1,
		"aa_native_mode": "fxaa",
		"aa_scaled_mode": "fsr2",
		"scaling_3d_scale": 1.0,
		"scaling_3d_mode": Viewport.SCALING_3D_MODE_BILINEAR,
		"fsr2_enabled": false,
		"msaa_3d": 0,
		"screen_space_aa": 1,
		"use_taa": false,
		# Volumetric Fog, Clouds & Glow
		"volumetric_fog_enabled": true,
		"volumetric_fog_samples": 32,
		"volumetric_fog_length_m": 128.0,
		"volumetric_fog_detail_spread": 1.6,
		"volumetric_fog_density_scale": 0.90,
		"volumetric_fog_density": 0.0020,
		"temporal_reprojection_enabled": true,
		"temporal_reprojection_amount": 0.78,
		"secondary_god_rays_enabled": true,
		"glow_enabled": true,
		"cloud_steps": 8,
		"fog_steps": 32,
		"cloud_shadow_quality": 1,
		# Terrain, Foliage, Props, Horizon & Budgets
		"near_terrain_voxel_m": 0.25,
		"near_terrain_focus_voxel_m": 0.125,
		"near_terrain_high_precision_radius_m": 72.0,
		"horizon_ring_density": 0.68,
		"horizon_max_distance_m": 2600.0,
		"camera_far_m": 2600.0,
		"hlod_distances_m": [56.0, 160.0, 420.0],
		"monumental_horizon_m": 1300.0,
		"terrain_stream_radius_chunks": 6,
		"foliage_mode": "standard",
		"foliage_density_scale": 0.72,
		"foliage_draw_distance_m": 150.0,
		"district_cull_distance_m": 1250.0,
		"citadel_cull_distance_m": 2800.0,
		"district_shadow_distance_m": 115.0,
		"citadel_shadow_distance_m": 210.0,
		"detail_trim_cull_distance_m": 180.0,
		"arcade_trim_vis_end_m": 170.0,
		"arcade_macro_vis_end_m": 650.0,
		"plinth_vis_end_m": 260.0,
		"plinth_shadow_distance_m": 100.0,
		"prop_medium_vis_end_m": 155.0,
		"prop_small_vis_end_m": 85.0,
		"prop_shadow_distance_m": 85.0,
		"citadel_far_lod_tier": 2,
		"particle_budget_scale": 0.65,
		"prop_visibility_range_m": 175.0,
		"prop_visibility_margin_m": 18.0,
		"prop_scale_mult": 0.80,
		"district_occluder_culling_enabled": true,
		"internal_hidden_face_culling_enabled": true,
		"shared_material_atlas_required": true,
		"soft_draw_call_target": 950,
		"max_draw_calls_budget": 950,
		"soft_triangle_target": 1050000,
		"max_active_triangles_budget": 1050000,
		"soft_visible_triangle_target": 3600000,
		"soft_shadow_triangle_target": 1800000,
		"soft_shadow_draw_call_target": 950,
		"max_near_terrain_triangles_budget": 195000,
		"max_horizon_triangles_budget": 95000,
		"max_foliage_triangles_budget": 185000,
		"p95_budget_ms": 16.0,
		"stage_budget_ms": {
			"base_geometry": 3.9,
			"shadows": 1.6,
			"lighting_ao_gi": 2.0,
			"water_reflections": 1.3,
			"sky_clouds_aerial": 1.2,
			"post_aa_ui": 1.0,
			"headroom": 5.67,
		},
	},
	"High": {
		"schema_version": SCHEMA_VERSION,
		"quality_tier": "High",
		"tier_index": 2,
		"hardware_target": HARDWARE_BASELINE,
		"tonemap_preferred": "AGX",
		"daylight_exposure_min": 0.95,
		"daylight_exposure_max": 1.02,
		"daylight_exposure_default": 0.99,
		# Shadows: 4096, 4 splits, 200m (PEEPER P0.4 tight 15m near cascade & crisp micro-voxel shadows)
		"directional_shadow_size": 4096,
		"directional_atlas_16_bits": true,
		"positional_shadow_atlas_size": 2048,
		"shadow_atlas_size": 2048,
		"directional_shadow_max_distance_m": 200.0,
		"shadow_max_distance_m": 200.0,
		"directional_shadow_splits": 4,
		"shadow_splits": 4,
		"shadow_mode": DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS,
		"shadow_split_1": 0.075,
		"shadow_split_2": 0.30,
		"shadow_split_3": 0.62,
		"shadow_blend_splits": true,
		"shadow_fade_start": 0.86,
		"shadow_bias": 0.018,
		"shadow_normal_bias": 0.85,
		"shadow_blur": 0.72,
		"shadow_pancake_size": 22.0,
		"shadow_soft_quality": 2,
		"shadow_small_prop_cutoff_m": 42.0,
		"contact_shadows_enabled": true,
		"contact_shadow_range_m": 28.0,
		"contact_shadow_strength": 0.72,
		"fixture_shadow_lights_max": 3,
		# SSAO: PEEPER P0.4/P1.1 tight 0.60m micro-voxel contact grounding with direct-light affect
		"ssao_mode": "micro_contact",
		"ssao_enabled": true,
		"ssao_radius": 0.60,
		"ssao_intensity": 1.75,
		"ssao_power": 1.65,
		"ssao_detail": 0.75,
		"ssao_horizon": 0.06,
		"ssao_sharpness": 0.98,
		"ssao_light_affect": 0.14,
		"ssao_ao_channel_affect": 0.38,
		"aniso_level": 16,
		"voxelgi_enabled": true,
		"positional_shadow_quad_subdivs": [1, 2, 2, 4],
		"volumetric_fog_froxels": [96, 96, 96],
		# SSIL: RTX 4060 1080p60 balanced half-res (keeps ssil_mode="medium" contract for M1-02 parity)
		"ssil_mode": "medium",
		"ssil_quality": "low",
		"ssil_half_size": true,
		"ssil_enabled": true,
		"ssil_radius": 3.5,
		"ssil_intensity": 0.90,
		"ssil_sharpness": 0.98,
		"ssil_normal_rejection": 1.0,
		# SDFGI: off by default; explicit candidate_4cascade (4 cascades, 0.25m, occlusion)
		"sdfgi_mode": "off",
		"sdfgi_enabled": false,
		"sdfgi_optional_allowed": true,
		"sdfgi_cascades": 4,
		"sdfgi_min_cell_size": 0.25,
		"sdfgi_use_occlusion": true,
		"sdfgi_read_sky_light": true,
		"sdfgi_energy": 0.90,
		"sdfgi_bounce_feedback": 0.40,
		"voxel_gi_indoor_candidate": true,
		# SSR & Reflections: reconciled planar_reflection_enabled=false & water_ssr_enabled=false to match
		# SeedWaterDomainRenderer High SSOT; ssr_rtx4060_target_steps=32 (default 48 preserves M1-02 parity)
		"reflection_mode": "local_realtime",
		"planar_reflection_enabled": false,
		"water_reflection_detail": 2,
		"water_ssr_enabled": false,
		"ssr_enabled": true,
		"ssr_max_steps": 48,
		"ssr_rtx4060_target_steps": 32,
		"ssr_fade_in": 0.15,
		"ssr_fade_out": 2.0,
		"ssr_depth_tolerance": 0.20,
		"water_caustic_strength_scale": 1.00,
		"water_refraction_strength_scale": 1.00,
		# Anti-Aliasing: native resolution -> TAA (screen_space_aa DISABLED); scaled -> FSR2 (use_taa false)
		"aa_quality_rank": 2,
		"aa_native_mode": "taa",
		"aa_scaled_mode": "fsr2",
		"scaling_3d_scale": 1.0,
		"scaling_3d_mode": Viewport.SCALING_3D_MODE_BILINEAR,
		"fsr2_enabled": false,
		"msaa_3d": 0,
		"screen_space_aa": 0,
		"use_taa": true,
		# Volumetric Fog, Clouds & Glow (RTX 4060 1080p60: 48 temporal/march samples)
		"volumetric_fog_enabled": true,
		"volumetric_fog_samples": 48,
		"volumetric_fog_length_m": 192.0,
		"volumetric_fog_detail_spread": 2.0,
		"volumetric_fog_density_scale": 1.00,
		"volumetric_fog_density": 0.0020,
		"temporal_reprojection_enabled": true,
		"temporal_reprojection_amount": 0.88,
		"secondary_god_rays_enabled": true,
		"glow_enabled": true,
		"cloud_steps": 16,
		"fog_steps": 48,
		"cloud_shadow_quality": 2,
		# Terrain, Foliage, Props, Horizon & Budgets
		"near_terrain_voxel_m": 0.125,
		"near_terrain_focus_voxel_m": 0.0625,
		"near_terrain_high_precision_radius_m": 96.0,
		"horizon_ring_density": 1.00,
		"horizon_max_distance_m": 3800.0,
		"camera_far_m": 4000.0,
		"hlod_distances_m": [72.0, 220.0, 650.0],
		"monumental_horizon_m": 1650.0,
		"terrain_stream_radius_chunks": 8,
		"foliage_mode": "full_near",
		"foliage_density_scale": 1.00,
		"foliage_draw_distance_m": 220.0,
		"district_cull_distance_m": 1800.0,
		"citadel_cull_distance_m": 2800.0,
		"district_shadow_distance_m": 140.0,
		"citadel_shadow_distance_m": 260.0,
		"detail_trim_cull_distance_m": 220.0,
		"arcade_trim_vis_end_m": 200.0,
		"arcade_macro_vis_end_m": 900.0,
		"plinth_vis_end_m": 380.0,
		"plinth_shadow_distance_m": 130.0,
		"prop_medium_vis_end_m": 190.0,
		"prop_small_vis_end_m": 100.0,
		"prop_shadow_distance_m": 110.0,
		"citadel_far_lod_tier": 2,
		"particle_budget_scale": 1.00,
		"prop_visibility_range_m": 250.0,
		"prop_visibility_margin_m": 24.0,
		"prop_scale_mult": 1.00,
		"district_occluder_culling_enabled": true,
		"internal_hidden_face_culling_enabled": true,
		"shared_material_atlas_required": true,
		"soft_draw_call_target": 1500,
		"max_draw_calls_budget": 1500,
		"soft_triangle_target": 1500000,
		"max_active_triangles_budget": 1500000,
		"soft_visible_triangle_target": 5000000,
		"soft_shadow_triangle_target": 2500000,
		"soft_shadow_draw_call_target": 1200,
		"max_near_terrain_triangles_budget": 250000,
		"max_horizon_triangles_budget": 120000,
		"max_foliage_triangles_budget": 250000,
		"p95_budget_ms": 16.67,
		"stage_budget_ms": {
			"base_geometry": 4.5,
			"shadows": 2.0,
			"lighting_ao_gi": 2.5,
			"water_reflections": 1.8,
			"sky_clouds_aerial": 1.5,
			"post_aa_ui": 1.2,
			"headroom": 3.17,
		},
	},
	"Ultra": {
		"schema_version": SCHEMA_VERSION,
		"quality_tier": "Ultra",
		"tier_index": 3,
		"hardware_target": "high_end_desktop_1440p_or_1080p_ultra",
		"tonemap_preferred": "AGX",
		"daylight_exposure_min": 0.95,
		"daylight_exposure_max": 1.02,
		"daylight_exposure_default": 0.99,
		# Shadows: 4096, 4 splits, 320m with 22m & 80m near cascades
		"directional_shadow_size": 4096,
		"directional_atlas_16_bits": true,
		"positional_shadow_atlas_size": 4096,
		"shadow_atlas_size": 4096,
		"directional_shadow_max_distance_m": 320.0,
		"shadow_max_distance_m": 320.0,
		"directional_shadow_splits": 4,
		"shadow_splits": 4,
		"shadow_mode": DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS,
		"shadow_split_1": 0.06875,
		"shadow_split_2": 0.25,
		"shadow_split_3": 0.5625,
		"shadow_blend_splits": true,
		"shadow_fade_start": 0.88,
		"shadow_bias": 0.018,
		"shadow_normal_bias": 0.85,
		"shadow_blur": 0.72,
		"shadow_pancake_size": 26.0,
		"shadow_soft_quality": 3,
		"shadow_small_prop_cutoff_m": 64.0,
		"contact_shadows_enabled": true,
		"contact_shadow_range_m": 40.0,
		"contact_shadow_strength": 0.78,
		"fixture_shadow_lights_max": 4,
		# SSAO: tight 0.60m micro-voxel contact radius with PEEPER direct-light affect
		"ssao_mode": "high_micro_contact",
		"ssao_enabled": true,
		"ssao_radius": 0.60,
		"ssao_intensity": 1.80,
		"ssao_power": 1.65,
		"ssao_detail": 0.75,
		"ssao_horizon": 0.06,
		"ssao_sharpness": 0.98,
		"ssao_light_affect": 0.14,
		"ssao_ao_channel_affect": 0.38,
		"aniso_level": 16,
		"voxelgi_enabled": true,
		"positional_shadow_quad_subdivs": [1, 2, 2, 4],
		"volumetric_fog_froxels": [96, 96, 96],
		# SSIL: crisp half-res quality without blowing 8 GB 128-bit memory bandwidth
		"ssil_mode": "high",
		"ssil_quality": "medium",
		"ssil_half_size": true,
		"ssil_enabled": true,
		"ssil_radius": 4.5,
		"ssil_intensity": 1.10,
		"ssil_sharpness": 0.98,
		"ssil_normal_rejection": 1.0,
		# SDFGI: candidate_4cascade active by default on Ultra with 8 GB-safe 0.35m min cell size
		# (4 cascades ~358m aligned with 320m shadow max distance; safely skipped on headless/compat)
		"sdfgi_mode": "candidate_4cascade",
		"sdfgi_enabled": true,
		"sdfgi_optional_allowed": true,
		"sdfgi_cascades": 4,
		"sdfgi_min_cell_size": 0.35,
		"sdfgi_max_distance_m": 320.0,
		"sdfgi_use_occlusion": true,
		"sdfgi_read_sky_light": true,
		"sdfgi_energy": 0.92,
		"sdfgi_bounce_feedback": 0.42,
		"voxel_gi_indoor_candidate": true,
		# SSR & Reflections (Ultra capped at 48 steps for RTX 4060 8 GB bandwidth)
		"reflection_mode": "high_quality",
		"planar_reflection_enabled": true,
		"water_reflection_detail": 3,
		"water_ssr_enabled": true,
		"ssr_enabled": true,
		"ssr_max_steps": 48,
		"ssr_rtx4060_target_steps": 48,
		"ssr_fade_in": 0.15,
		"ssr_fade_out": 2.0,
		"ssr_depth_tolerance": 0.20,
		"water_caustic_strength_scale": 1.20,
		"water_refraction_strength_scale": 1.15,
		# Anti-Aliasing: RTX 4060 guardrail disallows MSAA+TAA stacking (msaa_3d = 0 when use_taa = true;
		# MSAA 2x/configured only if TAA is explicitly disabled). Scaled -> FSR2 (use_taa false, msaa 0).
		"aa_quality_rank": 3,
		"aa_native_mode": "taa",
		"aa_scaled_mode": "fsr2",
		"scaling_3d_scale": 1.0,
		"scaling_3d_mode": Viewport.SCALING_3D_MODE_BILINEAR,
		"fsr2_enabled": false,
		"msaa_3d": 0,
		"screen_space_aa": 0,
		"use_taa": true,
		# Volumetric Fog, Clouds & Glow (RTX 4060 8 GB tuned: 64 samples instead of 96)
		"volumetric_fog_enabled": true,
		"volumetric_fog_samples": 64,
		"volumetric_fog_length_m": 240.0,
		"volumetric_fog_detail_spread": 2.6,
		"volumetric_fog_density_scale": 1.08,
		"volumetric_fog_density": 0.0022,
		"temporal_reprojection_enabled": true,
		"temporal_reprojection_amount": 0.92,
		"secondary_god_rays_enabled": true,
		"glow_enabled": true,
		"cloud_steps": 24,
		"fog_steps": 64,
		"cloud_shadow_quality": 3,
		# Terrain, Foliage, Props, Horizon & Budgets
		"near_terrain_voxel_m": 0.0625,
		"near_terrain_focus_voxel_m": 0.0625,
		"near_terrain_high_precision_radius_m": 160.0,
		"horizon_ring_density": 1.35,
		"horizon_max_distance_m": 4500.0,
		"camera_far_m": 4800.0,
		"hlod_distances_m": [110.0, 320.0, 1100.0],
		"monumental_horizon_m": 2200.0,
		"terrain_stream_radius_chunks": 10,
		"foliage_mode": "extended_distance",
		"foliage_density_scale": 1.25,
		"foliage_draw_distance_m": 320.0,
		"district_cull_distance_m": 2600.0,
		"citadel_cull_distance_m": 3200.0,
		"district_shadow_distance_m": 190.0,
		"citadel_shadow_distance_m": 360.0,
		"detail_trim_cull_distance_m": 320.0,
		"arcade_trim_vis_end_m": 260.0,
		"arcade_macro_vis_end_m": 1400.0,
		"plinth_vis_end_m": 600.0,
		"plinth_shadow_distance_m": 180.0,
		"prop_medium_vis_end_m": 240.0,
		"prop_small_vis_end_m": 130.0,
		"prop_shadow_distance_m": 150.0,
		"citadel_far_lod_tier": 1,
		"particle_budget_scale": 1.25,
		"prop_visibility_range_m": 360.0,
		"prop_visibility_margin_m": 32.0,
		"prop_scale_mult": 1.35,
		"district_occluder_culling_enabled": true,
		"internal_hidden_face_culling_enabled": true,
		"shared_material_atlas_required": true,
		"soft_draw_call_target": 2600,
		"max_draw_calls_budget": 2600,
		"soft_triangle_target": 2600000,
		"max_active_triangles_budget": 2600000,
		"soft_visible_triangle_target": 7500000,
		"soft_shadow_triangle_target": 4200000,
		"soft_shadow_draw_call_target": 1700,
		"max_near_terrain_triangles_budget": 340000,
		"max_horizon_triangles_budget": 120000,
		"max_foliage_triangles_budget": 340000,
		"p95_budget_ms": 22.0,
		"stage_budget_ms": {
			"base_geometry": 4.5,
			"shadows": 2.0,
			"lighting_ao_gi": 2.5,
			"water_reflections": 1.8,
			"sky_clouds_aerial": 1.5,
			"post_aa_ui": 1.2,
			"headroom": 3.17,
		},
	},
}

## Shared fields whose values MUST match 100% identically across SeedQualityProfile,
## SeedVisualBudget, SeedPerfTelemetryV2, and SeedLightingFrame readback.
const PARITY_SHARED_KEYS: Array[String] = [
	"quality_tier",
	"directional_shadow_size",
	"positional_shadow_atlas_size",
	"directional_shadow_max_distance_m",
	"shadow_max_distance_m",
	"directional_shadow_splits",
	"shadow_splits",
	"shadow_soft_quality",
	"ssao_enabled",
	"ssao_radius",
	"ssao_intensity",
	"ssao_light_affect",
	"ssil_enabled",
	"ssil_mode",
	"ssil_intensity",
	"sdfgi_enabled",
	"sdfgi_mode",
	"sdfgi_cascades",
	"sdfgi_min_cell_size",
	"sdfgi_use_occlusion",
	"ssr_enabled",
	"ssr_max_steps",
	"volumetric_fog_enabled",
	"volumetric_fog_samples",
	"volumetric_fog_length_m",
	"glow_enabled",
	"use_taa",
	"screen_space_aa",
	"msaa_3d",
	"scaling_3d_scale",
	"scaling_3d_mode",
	"fsr2_enabled",
	"camera_far_m",
	"foliage_draw_distance_m",
	"foliage_density_scale",
]


static func normalize_quality_tier(raw_tier: String) -> String:
	var clean: String = raw_tier.strip_edges().to_lower()
	match clean:
		"low":
			return "Low"
		"med", "medium":
			return "Medium"
		"high":
			return "High"
		"ultra":
			return "Ultra"
		_:
			return TARGET_TIER


static func normalize_sdfgi_mode(raw_mode: Variant) -> String:
	if raw_mode is bool:
		return "candidate_4cascade" if bool(raw_mode) else "off"
	var clean: String = str(raw_mode).strip_edges().to_lower()
	match clean:
		"candidate_4cascade", "candidate", "4cascade", "on", "true":
			return "candidate_4cascade"
		_:
			return "off"


static func get_preferred_tonemap_mode() -> int:
	if ClassDB.class_has_integer_constant(&"Environment", &"TONE_MAPPER_AGX"):
		return ClassDB.class_get_integer_constant(&"Environment", &"TONE_MAPPER_AGX")
	return Environment.TONE_MAPPER_FILMIC


static func get_tonemap_mode_name(mode: int) -> String:
	if ClassDB.class_has_integer_constant(&"Environment", &"TONE_MAPPER_AGX"):
		if mode == ClassDB.class_get_integer_constant(&"Environment", &"TONE_MAPPER_AGX"):
			return "AGX"
	match mode:
		Environment.TONE_MAPPER_LINEAR:
			return "LINEAR"
		Environment.TONE_MAPPER_REINHARDT:
			return "REINHARDT"
		Environment.TONE_MAPPER_FILMIC:
			return "FILMIC"
		Environment.TONE_MAPPER_ACES:
			return "ACES"
		_:
			return "UNKNOWN"


static func get_fsr2_scaling_mode() -> int:
	if ClassDB.class_has_integer_constant(&"Viewport", &"SCALING_3D_MODE_FSR2"):
		return ClassDB.class_get_integer_constant(&"Viewport", &"SCALING_3D_MODE_FSR2")
	return int(Viewport.SCALING_3D_MODE_BILINEAR)


static func get_scaling_mode_name(mode: int) -> String:
	if ClassDB.class_has_integer_constant(&"Viewport", &"SCALING_3D_MODE_FSR2"):
		if mode == ClassDB.class_get_integer_constant(&"Viewport", &"SCALING_3D_MODE_FSR2"):
			return "FSR2"
	if ClassDB.class_has_integer_constant(&"Viewport", &"SCALING_3D_MODE_FSR"):
		if mode == ClassDB.class_get_integer_constant(&"Viewport", &"SCALING_3D_MODE_FSR"):
			return "FSR"
	return "BILINEAR"


## Returns the explicit 4-cascade SDFGI candidate configuration for ablation tests.
static func get_sdfgi_candidate_config(tier: String = TARGET_TIER) -> Dictionary:
	var norm: String = normalize_quality_tier(tier)
	var base: Dictionary = TIER_PROFILES[norm] as Dictionary
	return {
		"quality_tier": norm,
		"sdfgi_mode": "candidate_4cascade",
		"sdfgi_enabled": true,
		"sdfgi_cascades": 4,
		"sdfgi_min_cell_size": 0.25,
		"sdfgi_use_occlusion": true,
		"sdfgi_read_sky_light": true,
		"sdfgi_energy": float(base.get("sdfgi_energy", 0.90)),
		"sdfgi_bounce_feedback": float(base.get("sdfgi_bounce_feedback", 0.40)),
		"requires_forward_plus": true,
		"safe_skip_on_headless_or_compatibility": true,
	}


## Reports whether live GPU SDFGI can be activated safely on the active renderer.
## Under headless/Dummy or Compatibility (OpenGL), SDFGI is safely skipped without crash.
static func probe_sdfgi_renderer_support() -> Dictionary:
	var disp_name: String = DisplayServer.get_name()
	var is_headless: bool = OS.has_feature("headless") or disp_name.to_lower() == "headless"
	var rd: RenderingDevice = RenderingServer.get_rendering_device()
	var method_str: String = ""
	if RenderingServer.has_method("get_current_rendering_method"):
		method_str = str(RenderingServer.call("get_current_rendering_method")).strip_edges().to_lower()
	if method_str.is_empty():
		method_str = str(ProjectSettings.get_setting("rendering/renderer/rendering_method", "")).strip_edges().to_lower()
	var is_compat: bool = method_str.contains("compat") or method_str.contains("gl_") or method_str == "mobile"
	var supported: bool = (not is_headless) and (rd != null) and (not is_compat) and (method_str == "forward_plus" or method_str.is_empty())
	var reason: String = ""
	if is_headless:
		reason = "headless_dummy_renderer"
	elif rd == null:
		reason = "no_rendering_device"
	elif is_compat:
		reason = "compatibility_or_mobile_renderer_unsupported:" + method_str
	elif not supported:
		reason = "non_forward_plus_renderer:" + method_str
	return {
		"supported": supported,
		"is_headless": is_headless,
		"is_compatibility": is_compat,
		"rendering_method": method_str if not method_str.is_empty() else "dummy",
		"skip_reason": reason,
	}


## Resolves the mutually exclusive anti-aliasing and 3D scaling contract.
## - Native resolution (`scaling_3d_scale >= 0.99`) on High/Ultra: `use_taa = true`,
##   `screen_space_aa = DISABLED`, `scaling_3d_mode = BILINEAR`, `fsr2_enabled = false`,
##   and `msaa_3d = 0` whenever `perf_guardrails.disallow_msaa_with_taa == true` (NEVER stacks MSAA + TAA!).
##   Only enables configured MSAA (`msaa_3d = 2` on Ultra) when TAA is explicitly disabled via options.
## - Scaled resolution (`scaling_3d_scale < 0.99`) on Medium/High/Ultra: `scaling_3d_mode = FSR2`,
##   `fsr2_enabled = true`, `use_taa = false`, `screen_space_aa = DISABLED`, `msaa_3d = 0`.
## NEVER enables double temporal AA (`use_taa` AND `FSR2` simultaneously).
static func resolve_aa_contract(tier: String, scaling_3d_scale: float = 1.0, options: Dictionary = {}) -> Dictionary:
	var norm: String = normalize_quality_tier(tier)
	var base: Dictionary = TIER_PROFILES[norm] as Dictionary
	var peeper: Dictionary = SeedWorldgenConfig.get_section("lighting_peeper")
	var perf: Dictionary = SeedWorldgenConfig.get_section("perf_guardrails")
	var tier_ov_map: Dictionary = peeper.get("tier_overrides", {}) as Dictionary if (peeper.get("tier_overrides", null) is Dictionary) else {}
	var tier_ov: Dictionary = tier_ov_map.get(norm, {}) as Dictionary if (tier_ov_map.get(norm, null) is Dictionary) else {}
	var disallow_msaa_with_taa: bool = bool(perf.get("disallow_msaa_with_taa", true))
	var taa_explicitly_disabled: bool = (
		(options.has("use_taa") and not bool(options["use_taa"]))
		or bool(options.get("disable_taa", false))
	)
	var default_tier_msaa: int = int(peeper.get("msaa_3d_ultra", 2)) if norm == "Ultra" else (
		int(peeper.get("msaa_3d_high", 0)) if norm == "High" else int(base.get("msaa_3d", 0))
	)
	var cfg_msaa: int = int(tier_ov.get("msaa_3d", default_tier_msaa))

	var clamped_scale: float = clampf(scaling_3d_scale, 0.5, 1.0)
	var is_native: bool = clamped_scale >= 0.99
	var fsr2_mode: int = get_fsr2_scaling_mode()
	var fsr2_available: bool = fsr2_mode != int(Viewport.SCALING_3D_MODE_BILINEAR)

	var aa_mode: String = str(base.get("aa_native_mode", "off"))
	var use_taa: bool = false
	var ssaa: int = int(Viewport.SCREEN_SPACE_AA_DISABLED)
	var msaa_3d: int = int(Viewport.MSAA_DISABLED)
	var scale_mode: int = int(Viewport.SCALING_3D_MODE_BILINEAR)
	var fsr2_enabled: bool = false

	if is_native:
		clamped_scale = 1.0
		if aa_mode == "taa" and not taa_explicitly_disabled:
			use_taa = true
			ssaa = int(Viewport.SCREEN_SPACE_AA_DISABLED)
			msaa_3d = int(Viewport.MSAA_DISABLED) if disallow_msaa_with_taa else cfg_msaa
		elif aa_mode == "taa" and taa_explicitly_disabled:
			use_taa = false
			ssaa = int(Viewport.SCREEN_SPACE_AA_DISABLED)
			msaa_3d = cfg_msaa
			aa_mode = "msaa" if msaa_3d > 0 else "off"
		elif aa_mode == "fxaa":
			use_taa = false
			ssaa = int(Viewport.SCREEN_SPACE_AA_FXAA)
			msaa_3d = int(Viewport.MSAA_DISABLED)
		else:
			use_taa = false
			ssaa = int(Viewport.SCREEN_SPACE_AA_DISABLED)
			msaa_3d = int(Viewport.MSAA_DISABLED)
	else:
		var want_scaled: String = str(base.get("aa_scaled_mode", "bilinear"))
		if want_scaled == "fsr2" and fsr2_available:
			aa_mode = "fsr2"
			scale_mode = fsr2_mode
			fsr2_enabled = true
			use_taa = false
			ssaa = int(Viewport.SCREEN_SPACE_AA_DISABLED)
			msaa_3d = int(Viewport.MSAA_DISABLED)
		else:
			aa_mode = "bilinear"
			scale_mode = int(Viewport.SCALING_3D_MODE_BILINEAR)
			fsr2_enabled = false
			use_taa = false
			ssaa = int(Viewport.SCREEN_SPACE_AA_DISABLED)
			msaa_3d = int(Viewport.MSAA_DISABLED)

	var double_temporal: bool = use_taa and fsr2_enabled
	return {
		"quality_tier": norm,
		"is_native_resolution": is_native,
		"aa_mode": aa_mode,
		"aa_quality_rank": int(base.get("aa_quality_rank", 0)),
		"scaling_3d_scale": snappedf(clamped_scale, 0.001),
		"scaling_3d_mode": scale_mode,
		"scaling_3d_mode_name": get_scaling_mode_name(scale_mode),
		"fsr2_enabled": fsr2_enabled,
		"use_taa": use_taa,
		"screen_space_aa": ssaa,
		"msaa_3d": msaa_3d,
		"disallow_msaa_with_taa": disallow_msaa_with_taa,
		"double_temporal_aa": double_temporal,
	}


## Returns a complete, immutable-copy quality profile for `tier` with optional
## explicit feature flags (`sdfgi_mode`, `scaling_3d_scale`, `use_taa`, `disable_taa`).
## Dynamically overlays SSOT `lighting_peeper` & `perf_guardrails` sections from `SeedWorldgenConfig`.
static func get_profile(tier: String, options: Dictionary = {}) -> Dictionary:
	var norm: String = normalize_quality_tier(tier)
	var profile: Dictionary = (TIER_PROFILES[norm] as Dictionary).duplicate(true)

	# Overlay canonical SSOT tuning (`worldgen_tuning.v1.json`)
	var peeper: Dictionary = SeedWorldgenConfig.get_section("lighting_peeper")
	var perf: Dictionary = SeedWorldgenConfig.get_section("perf_guardrails")
	if not peeper.is_empty():
		var tier_ov_map: Dictionary = peeper.get("tier_overrides", {}) as Dictionary if (peeper.get("tier_overrides", null) is Dictionary) else {}
		var tier_ov: Dictionary = tier_ov_map.get(norm, {}) as Dictionary if (tier_ov_map.get(norm, null) is Dictionary) else {}
		if tier_ov.has("aniso_level"):
			profile["aniso_level"] = int(tier_ov["aniso_level"])
		if tier_ov.has("volumetric_fog_enabled"):
			profile["volumetric_fog_enabled"] = bool(tier_ov["volumetric_fog_enabled"])
		if tier_ov.has("voxelgi_enabled"):
			var vgi_en: bool = bool(tier_ov["voxelgi_enabled"])
			profile["voxelgi_enabled"] = vgi_en
			profile["voxel_gi_indoor_candidate"] = vgi_en
		if peeper.get("froxels", null) is Array:
			profile["volumetric_fog_froxels"] = (peeper["froxels"] as Array).duplicate(true)
		if peeper.get("positional_shadow_quad_subdivs", null) is Array:
			profile["positional_shadow_quad_subdivs"] = (peeper["positional_shadow_quad_subdivs"] as Array).duplicate(true)
		if norm == "High":
			profile["shadow_split_1"] = float(peeper.get("directional_high_split_1", profile["shadow_split_1"]))
			profile["shadow_bias"] = float(peeper.get("directional_high_shadow_bias", profile["shadow_bias"]))
			profile["shadow_normal_bias"] = float(peeper.get("directional_high_shadow_normal_bias", profile["shadow_normal_bias"]))
			profile["shadow_blur"] = float(peeper.get("directional_high_blur", profile["shadow_blur"]))
			profile["shadow_soft_quality"] = int(peeper.get("directional_high_soft_quality", profile["shadow_soft_quality"]))
			profile["ssao_radius"] = float(peeper.get("ssao_radius_outdoor", profile["ssao_radius"]))
			profile["ssao_intensity"] = float(peeper.get("ssao_intensity_outdoor", profile["ssao_intensity"]))
			profile["ssao_power"] = float(peeper.get("ssao_power_outdoor", profile["ssao_power"]))
			profile["ssao_detail"] = float(peeper.get("ssao_detail_outdoor", profile["ssao_detail"]))
			profile["ssao_light_affect"] = float(peeper.get("ssao_light_affect_outdoor", profile["ssao_light_affect"]))
			profile["ssao_ao_channel_affect"] = float(peeper.get("ssao_ao_channel_affect_outdoor", profile["ssao_ao_channel_affect"]))
		elif norm == "Ultra":
			profile["shadow_bias"] = float(peeper.get("directional_high_shadow_bias", profile["shadow_bias"]))
			profile["shadow_normal_bias"] = float(peeper.get("directional_high_shadow_normal_bias", profile["shadow_normal_bias"]))
			profile["shadow_blur"] = float(peeper.get("directional_high_blur", profile["shadow_blur"]))
			profile["ssao_light_affect"] = float(peeper.get("ssao_light_affect_outdoor", profile["ssao_light_affect"]))
			profile["ssao_ao_channel_affect"] = float(peeper.get("ssao_ao_channel_affect_outdoor", profile["ssao_ao_channel_affect"]))
	if not perf.is_empty():
		profile["disallow_msaa_with_taa"] = bool(perf.get("disallow_msaa_with_taa", true))
		profile["indoor_max_shadow_hearths"] = int(perf.get("indoor_max_shadow_hearths", 2))
		profile["enable_occlusion_culling"] = bool(perf.get("enable_occlusion_culling", true))

	# Resolve AA & scaling contract deterministically
	var scale_req: float = float(options.get("scaling_3d_scale", profile.get("scaling_3d_scale", 1.0)))
	var aa: Dictionary = resolve_aa_contract(norm, scale_req, options)
	profile["aa_mode"] = str(aa["aa_mode"])
	profile["scaling_3d_scale"] = float(aa["scaling_3d_scale"])
	profile["scaling_3d_mode"] = int(aa["scaling_3d_mode"])
	profile["scaling_3d_mode_name"] = str(aa["scaling_3d_mode_name"])
	profile["fsr2_enabled"] = bool(aa["fsr2_enabled"])
	profile["use_taa"] = bool(aa["use_taa"])
	profile["screen_space_aa"] = int(aa["screen_space_aa"])
	profile["msaa_3d"] = int(aa["msaa_3d"])
	profile["disallow_msaa_with_taa"] = bool(aa["disallow_msaa_with_taa"])
	profile["double_temporal_aa"] = bool(aa["double_temporal_aa"])

	# Resolve SDFGI feature flag / ablation toggle ("off" | "candidate_4cascade")
	if options.has("sdfgi_mode"):
		var req_mode: String = normalize_sdfgi_mode(options["sdfgi_mode"])
		var allow_opt: bool = bool(profile.get("sdfgi_optional_allowed", false))
		if req_mode == "candidate_4cascade" and allow_opt:
			var cand: Dictionary = get_sdfgi_candidate_config(norm)
			profile["sdfgi_mode"] = "candidate_4cascade"
			profile["sdfgi_enabled"] = true
			profile["sdfgi_cascades"] = int(cand["sdfgi_cascades"])
			profile["sdfgi_min_cell_size"] = float(cand["sdfgi_min_cell_size"])
			profile["sdfgi_use_occlusion"] = bool(cand["sdfgi_use_occlusion"])
			profile["sdfgi_read_sky_light"] = bool(cand["sdfgi_read_sky_light"])
			profile["sdfgi_energy"] = float(cand["sdfgi_energy"])
			profile["sdfgi_bounce_feedback"] = float(cand["sdfgi_bounce_feedback"])
		else:
			profile["sdfgi_mode"] = "off"
			profile["sdfgi_enabled"] = false

	# Optional RTX 4060 strict SSR step cap override (clamps High SSR <= 32 on demand without breaking M1-02 parity)
	if bool(options.get("rtx4060_strict_budget", false)):
		var target_ssr: int = int(profile.get("ssr_rtx4060_target_steps", profile.get("ssr_max_steps", 32)))
		profile["ssr_max_steps"] = mini(int(profile.get("ssr_max_steps", target_ssr)), target_ssr)
	elif options.has("ssr_max_steps_cap"):
		var cap_steps: int = maxi(8, int(options["ssr_max_steps_cap"]))
		profile["ssr_max_steps"] = mini(int(profile.get("ssr_max_steps", cap_steps)), cap_steps)

	profile["sdfgi_candidate"] = get_sdfgi_candidate_config(norm)
	var tm_mode: int = get_preferred_tonemap_mode()
	profile["tonemap_mode"] = tm_mode
	profile["tonemap_mode_name"] = get_tonemap_mode_name(tm_mode)
	return profile


static func get_all_profiles(options: Dictionary = {}) -> Dictionary:
	var out: Dictionary = {}
	for t: String in QUALITY_TIERS:
		out[t] = get_profile(t, options)
	return out


static func get_camera_far_for_tier(tier: String) -> float:
	var norm: String = normalize_quality_tier(tier)
	return float((TIER_PROFILES[norm] as Dictionary)["camera_far_m"])


static func get_unified_camera_far_table() -> Dictionary:
	var table: Dictionary = {}
	for t: String in QUALITY_TIERS:
		table[t] = float((TIER_PROFILES[t] as Dictionary)["camera_far_m"])
	return table
