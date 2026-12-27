# Streaming, Lighting, and VFX Pool Lifecycle

Authoritative architecture reference for capital/wilderness world streaming, physical camp hydration, the single-writer lighting frame pipeline (`biome_atmo`), and leak-free `VfxPool` lifecycle rules in Godot 4.7 Forward+.

---

## 1. World Streaming Architecture

```text
godot/data/capital_site_plan.json + godot/data/world_atlas_v1.json
  -> godot/scripts/seed_world_stream.gd (SeedWorldStream: terraced capital + Jolt collision + HLOD)
  -> godot/scripts/world_services/world_streaming_service.gd (WorldStreamingService, Service 3/11)
       |- godot/scripts/seed_terrain_streamer.gd (terrain height/chunk streaming)
       |- godot/scripts/seed_regional_stream.gd (outer wilderness streaming)
       |- godot/scripts/seed_wilderness_composition.gd (64m deterministic ecology & camps)
       |- godot/scripts/seed_surface_patch_streamer.gd (decal/surface patch streaming)
       |- godot/scripts/performance/streaming_governor.gd (frame-time budgeting)
```

Key streaming budgets and constants:
- `SeedWorldStream`: `POSTROAD_MAX_CHUNKS_PER_FRAME = 2`, `POSTROAD_FRAME_BUDGET_MS = 2.5`.
- `QUALITY_LOD_DISTANCES`: `Low: [40, 110, 280]`, plus `Medium`, `High`, `Ultra` tiers.
- `WorldStreamingService`: `WILDERNESS_CHUNK_SIZE_M = 64.0`, `WILDERNESS_HYDRATE_RADIUS_CHUNKS = 2`, viewer prop throttle `0.25 s` / `2.0 m`.
- **Physical camp hydration**: Wilderness camp cells are selected deterministically by `WildernessComposition.is_camp_cell(chunk, seed_value)` (1 of 4 interior cells per `4 x 4` region, >= `148 m` separation after hearth offset). `WorldStreamingService` hydrates camp structures/props once a chunk enters the active radius and tears them down cleanly on exit; living camp agents coordinate via `WorldSocietyService` and `SeedNpcEcologyRuntime`.

Capital terraced elevation bands (`SeedWorldStream`): Tier 0 Harbor/Canal `0 m`, Tier 1 Port Market `+12 m`, Tier 2 Hydro-Mill `+34 m` / Guild Terrace `+42 m`, Tier 3 Inner Rampart `+78 m`, Tier 4 Acropolis Plaza `+136 m`, Tier 5 Citadel Keep `+152 m` (`+184 m` crown).

---

## 2. Single-Writer Lighting Pipeline (`biome_atmo`)

All `DirectionalLight3D` and `WorldEnvironment` mutations flow through **one** authoritative writer so weather ticks, atmosphere controllers, skyline builders, and quality-tier changes never clobber one another:

```text
godot/scripts/seed_atmosphere_weather_v2.gd (SeedAtmosphereWeatherV2: pure producer)
  -> produce_lighting_intent()  { EverydayWeather, AnomalousEventMode, wetness, wind, fog_bias }
  -> godot/scripts/seed_lighting_frame.gd (SeedLightingFrame: pure resolver + single writer)
       |- resolve_lighting_frame(quality_tier, clock_state, weather_state, biome_atmo, interior_exposure)
       |- resolve_sub_biome_lighting_mood(biome_atmo)
       |- apply_lighting_frame(...)  -> DirectionalLight3D + WorldEnvironment + global seed_sun_dir
```

### Everyday Weather & Anomalous Events (`SeedAtmosphereWeatherV2`)
- `EverydayWeather`: `CLEAR`, `OVERCAST`, `RAIN`, `STORM`, `SNOW`, `VALLEY_MIST`.
- `AnomalousEventMode`: `NONE`, `ARCANE_DUSK`, `BLOOD_MOON`, `ASH_TEMPEST`.
- Condition IDs start from `dawn_clear`, `noon_clear`, etc.
- Water render style toggle: `WATER_STYLE_OPTICAL_CAUSTIC = 0` (Opt 2) vs `WATER_STYLE_STEPPED_VOXEL = 1` (Opt 1).
- Precipitation streaks use velocity-stretched `GPUParticles3D` with custom shaders (`seed_particles.gdshader` + `seed_soft_particle.gdshader`), never `ParticleProcessMaterial`.

### `SeedLightingFrame` Guarantees
- Pure `RefCounted` registry keyed by instance ID (0 scene nodes, 0 RID leaks).
- Golden-Hour AgX presets (`dawn_golden`, `day_clear`, `sundown_golden`, `overcast`) and calibration profiles (`A_crisp_daylight`, `B_warm_sun_cool_sky`, `C_soft_overcast_wet_stone`) from `res://data/lighting_calibration_v07.json`.
- Quality-tier shadow/SSAO/SSIL/SDFGI/SSR/volumetric-fog budgets are preserved strictly across weather ticks.
- `biome_atmo` supports `biome_id`, `sub_biome_id`, `belt_id`, `canopy_band`, `canopy_density`, `elevation_m`, plus explicit caller overrides (`fog_density_mult`, `sky_tint`, `ambient_tint`, `under_canopy_dim`).

---

## 3. `VfxPool` Zero-Leak Lifecycle

`godot/scripts/vfx_pool.gd` (`VfxPool`) and `godot/scripts/combat_blade_ribbon.gd` (`CombatBladeRibbon`) enforce strict Forward+ RID hygiene:

- **Zero `ParticleProcessMaterial`**: Uses custom `ShaderMaterial` pipelines (`godot/shaders/seed_particles.gdshader` + `godot/shaders/seed_soft_particle.gdshader`) to avoid the known Godot `DummyShaderE` / `ParticlesShaderRD` RID leak on exit.
  (Legacy baseline tracked in `docs/REUSE_AND_SSOT_REGISTRY.md`: 3 refs remain only in `godot/scripts/spike_main.gd`.)
- **Priority preemption**: Fixed pool slots arbitrate by `DEFAULT_ROUTE_PRIORITIES` (`hit_impact = 100`, `spell`/`lightning_arc = 90`, `flame = 80`, `ice_shards = 75`, `splash = 70`, `hit_spark = 65`, `steam = 45`, `rain_snow = 15`, `dust = 10`), clearing trails cleanly on slot reuse.
- **Idempotent teardown (`active_rid_holders == 0`)**: Both `VfxPool` and `CombatBladeRibbon` execute idempotent cleanup in `shutdown()`, `_exit_tree()`, and `NOTIFICATION_PREDELETE`, releasing every pooled mesh/material/shader RID holder so headless and live runs exit cleanly with zero leaked RIDs or orphan nodes.

---

## 4. Do NOT Reinvent

| Need | Reuse This SSOT | Do Not Build |
| --- | --- | --- |
| Sun/fog/sky/AgX updates | `SeedLightingFrame.apply_lighting_frame` | Direct writes to `DirectionalLight3D.rotation` or `Environment` |
| Weather & wind broadcasts | `SeedAtmosphereWeatherV2` | Independent per-biome weather timers |
| Wilderness chunk/camp hydration | `WorldStreamingService` + `SeedWorldStream` | Unbudgeted synchronous `load()` spikes |
| Pooled GPU VFX & blade trails | `VfxPool` + `CombatBladeRibbon` | `ParticleProcessMaterial` or unpooled `GPUParticles3D` |
| Frame-time streaming throttling | `godot/scripts/performance/streaming_governor.gd` | Hardcoded per-script chunk caps |
