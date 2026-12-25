import fs from 'node:fs';
import path from 'node:path';

const SHOT_ID = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

export function readRound4Snapshots(root, ids) {
  const entries = ids ?? fs.readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(root, entry.name, 'world_dump.json')))
    .map((entry) => entry.name).sort();
  if (!entries.length) throw new Error(`No live world snapshots found in ${root}`);
  if (new Set(entries).size !== entries.length) throw new Error('Duplicate shot ID');
  return entries.map((id) => {
    if (!SHOT_ID.test(id)) throw new Error(`Invalid shot ID ${id}`);
    const dir = path.join(root, id);
    const snapshotPath = path.join(dir, 'snapshot.json');
    const dumpPath = path.join(dir, 'world_dump.json');
    const binaryPath = path.join(dir, 'world_dump.bin');
    const snapshot = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
    const dump = JSON.parse(fs.readFileSync(dumpPath, 'utf8'));
    if (!snapshot.ok || snapshot.provenance?.capture_level !== 'L1_godot_headless') {
      throw new Error(`${id} is missing a successful live Godot headless capture`);
    }
    if (dump.camera?.id !== id) throw new Error(`${id} has a different captured camera ID ${dump.camera?.id}`);
    if (snapshot.provenance.scene_digest && dump.provenance?.scene_digest !== snapshot.provenance.scene_digest) {
      throw new Error(`${id} snapshot and world dump have different live scene digests`);
    }
    if (!fs.statSync(binaryPath).isFile()) throw new Error(`${id} has no binary world dump`);
    return { id, dir, snapshot, dump, binaryPath, dumpPath, snapshotPath };
  });
}

function vector(value, size, label) {
  if (!Array.isArray(value) || value.length < size || !value.slice(0, size).every(Number.isFinite)) {
    throw new Error(`Missing or invalid live ${label}`);
  }
  return value.slice(0, size);
}

function scalar(value, label) {
  if (!Number.isFinite(value)) throw new Error(`Missing or invalid live ${label}`);
  return value;
}

export function getRound4Camera(entry, aspect) {
  const camera = entry.snapshot.camera;
  const matrix = vector(camera?.world_transform_4x4, 16, `${entry.id} camera transform`);
  const viewport = vector(camera.viewport, 2, `${entry.id} viewport`);
  if (viewport.some((dimension) => dimension <= 0)) throw new Error(`${entry.id} has a zero-sized viewport`);
  const forward = matrix.slice(8, 11).map((component) => -component);
  const up = matrix.slice(4, 7);
  if (Math.hypot(...forward) < 0.99 || Math.hypot(...up) < 0.99) throw new Error(`${entry.id} has a degenerate camera basis`);
  const projection = camera.projection;
  if (projection !== undefined && ![0, 'perspective'].includes(projection)) {
    throw new Error(`${entry.id} camera projection ${projection} is outside the perspective replay contract`);
  }
  const sourceFov = scalar(camera.fov_deg, `${entry.id} camera FOV`);
  const near = scalar(camera.near, `${entry.id} near plane`);
  const far = scalar(camera.far, `${entry.id} far plane`);
  if (sourceFov <= 0 || sourceFov >= 180 || near <= 0 || far <= near) {
    throw new Error(`${entry.id} has an invalid camera frustum`);
  }
  const keepWidth = [0, 'keep_width'].includes(camera.keep_aspect);
  const fov = keepWidth
    ? Math.atan(Math.tan(sourceFov * Math.PI / 360) / aspect) * 360 / Math.PI
    : sourceFov;
  return { eye: matrix.slice(12, 15), forward, up, matrix, fov, near, far, viewport };
}

function optVector(value, size, fallback) {
  if (Array.isArray(value) && value.length >= size && value.slice(0, size).every(Number.isFinite)) {
    return value.slice(0, size);
  }
  return [...fallback];
}

function optScalar(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}

const MAX_LOCAL_FIXTURE_LIGHTS = 256;

function normalizeLocalLight(light) {
  if (!light || light.visible === false) return null;
  const pos = light.position ?? light.pos;
  const color = light.color;
  if (!Array.isArray(pos) || pos.length < 3 || !pos.slice(0, 3).every(Number.isFinite)) return null;
  if (!Array.isArray(color) || color.length < 3 || !color.slice(0, 3).every(Number.isFinite)) return null;
  if (!Number.isFinite(light.energy) || !Number.isFinite(light.range)) return null;
  const lightType = light.light_type === 'spot' ? 'spot' : 'omni';
  return {
    lightType,
    nodePath: light.node_path ?? '',
    fixtureId: light.fixture_id ?? '',
    fixtureSocketId: light.fixture_socket_id ?? '',
    pos: pos.slice(0, 3),
    direction: optVector(light.direction, 3, [0, -1, 0]),
    color: color.slice(0, 3),
    energy: light.energy,
    range: light.range,
    attenuation: optScalar(light.attenuation, 1.0),
    spotAngleDeg: optScalar(light.spot_angle_deg, 45.0),
    spotAngleAttenuation: optScalar(light.spot_angle_attenuation, 1.0),
    shadowEnabled: Boolean(light.shadow_enabled),
    cullMask: light.cull_mask,
    negative: Boolean(light.negative),
  };
}

export function getRound4Lighting(entry) {
  const { dump, snapshot } = entry;
  const env = dump.scene_environment ?? snapshot.scene_environment ?? null;
  const lighting = dump.effective_lighting ?? snapshot.effective_lighting ?? dump.lighting_frame;
  if (!lighting && !env) throw new Error(`${entry.id} is missing live effective lighting`);
  const lightState = dump.light_state ?? snapshot.light_state;
  const rawOmni = lightState?.omni_lights ?? env?.local_fixtures?.lights ?? [];
  const lights = rawOmni.filter((light) => light && light.visible !== false).map((light) => ({
    nodePath: light.node_path,
    fixtureId: light.fixture_id,
    pos: vector(light.position ?? light.pos, 3, 'OmniLight3D world position'),
    color: vector(light.color, 3, 'OmniLight3D color'),
    energy: scalar(light.energy, 'OmniLight3D energy'),
    range: scalar(light.range, 'OmniLight3D range'),
    attenuation: light.attenuation,
    shadowEnabled: light.shadow_enabled,
    cullMask: light.cull_mask,
    negative: light.negative,
  }));
  const defaultAerial = {
    aerial_fog_enabled: Boolean(env?.aerial_fog?.enabled),
    aerial_beta0: optScalar(env?.aerial_fog?.beta0, 0),
    aerial_scale_height_m: optScalar(env?.aerial_fog?.scale_height_m, 320),
    aerial_near_start_m: optScalar(env?.aerial_fog?.near_start_m, 180),
    aerial_air_color: optVector(env?.aerial_fog?.air_color, 3, [0.62, 0.74, 0.88]),
    aerial_sun_inscatter_color: optVector(env?.aerial_fog?.sun_inscatter_color, 3, [0.98, 0.86, 0.68]),
  };
  return {
    sun: vector(
      lighting?.sun_direction_readback?.effective_direction ?? lighting?.sun_dir ?? env?.sun?.direction ?? dump.sun_dir,
      3,
      'sun direction',
    ),
    sunColor: vector(lighting?.sun_color ?? env?.sun?.color, 3, 'sun color'),
    energy: scalar(lighting?.sun_energy ?? env?.sun?.energy, 'sun energy'),
    sunAngularDistanceDeg: lighting?.sun_angular_distance_deg ?? env?.sun?.angular_distance_deg ?? 0.53,
    ambientColor: vector(lighting?.ambient_color ?? env?.sky?.ambient_color, 3, 'ambient color'),
    ambientEnergy: scalar(lighting?.ambient_energy ?? env?.sky?.ambient_energy, 'ambient energy'),
    skyTop: vector(lighting?.sky_top_color ?? env?.sky?.top_color, 3, 'zenith color'),
    skyHorizon: vector(lighting?.sky_horizon_color ?? env?.sky?.horizon_color, 3, 'horizon color'),
    daylightFactor: lighting?.daylight_factor ?? env?.sky?.daylight_factor ?? 1.0,
    solarElevationDeg: lighting?.solar_elevation_deg ?? env?.sky?.solar_elevation_deg ?? 45.0,
    isNight: Boolean(lighting?.is_night ?? env?.sky?.is_night ?? false),
    fogBackend: lighting?.fog_backend ?? env?.aerial_fog?.backend ?? 'legacy',
    tonemapExposure: lighting?.tonemap_exposure ?? env?.exposure?.tonemap_exposure ?? 1.0,
    aerial: dump.aerial_uniforms ?? lighting?.aerial_uniforms ?? defaultAerial,
    lights,
    liveLightStateCaptured: Array.isArray(lightState?.omni_lights) || Array.isArray(env?.local_fixtures?.lights),
  };
}

export function getV5SceneEnvironment(entry) {
  const { dump, snapshot } = entry;
  const legacy = getRound4Lighting(entry);
  const env = dump.scene_environment ?? snapshot.scene_environment ?? {};
  const eff = dump.effective_lighting ?? snapshot.effective_lighting ?? dump.lighting_frame ?? {};
  const lightState = dump.light_state ?? snapshot.light_state ?? {};

  const rawLights = Array.isArray(env.local_fixtures?.lights)
    ? env.local_fixtures.lights
    : Array.isArray(lightState.local_lights)
      ? lightState.local_lights
      : (lightState.omni_lights ?? []);

  const normalizedLights = rawLights
    .map(normalizeLocalLight)
    .filter(Boolean)
    .sort((a, b) => (a.nodePath.localeCompare(b.nodePath) || a.fixtureId.localeCompare(b.fixtureId)))
    .slice(0, MAX_LOCAL_FIXTURE_LIGHTS);

  const aerialRaw = env.aerial_fog ?? {};
  const aerialLegacy = legacy.aerial ?? {};
  const wetnessGlobal = optScalar(env.wetness?.wetness_global, optScalar(eff.wetness_global, optScalar(eff.wet_gloss_01, 0)));
  const wetGloss = optScalar(env.wetness?.wet_gloss_01, optScalar(eff.wet_gloss_01, 0));
  const rainIntensity = optScalar(env.wetness?.rain_intensity, optScalar(eff.rain_intensity, 0));
  const snowIntensity = optScalar(env.wetness?.snow_intensity, optScalar(eff.snow_intensity, 0));
  const puddleFill = optScalar(
    env.wetness?.puddle_fill_01,
    Math.min(1, Math.max(0, Math.max(rainIntensity * 0.85, wetGloss * 0.75))),
  );

  const residency = (dump.array_meshes ?? []).find((mesh) => mesh?.horizon_residency)?.horizon_residency;
  const horizonResidency = residency && Array.isArray(residency.near_resident_tiles)
    ? {
      near_tile_size_m: optScalar(residency.near_tile_size_m, 0),
      near_tile_origin: optVector(residency.near_tile_origin, 2, [0, 0]),
      near_resident_tiles: residency.near_resident_tiles,
    }
    : {
      near_tile_size_m: 0,
      near_tile_origin: [0, 0],
      near_resident_tiles: [],
    };

  const saUniforms = dump.surface_array_uniforms ?? env.surface_array ?? {};

  return {
    sourceSchema: env.schema ?? dump.surface_channels_schema ?? 'legacy_v1_fallback',
    hasV5SceneEnvironment: Boolean(dump.scene_environment ?? snapshot.scene_environment),
    sun: {
      direction: optVector(env.sun?.direction, 3, legacy.sun),
      color: optVector(env.sun?.color, 3, legacy.sunColor),
      energy: optScalar(env.sun?.energy, legacy.energy),
      angular_distance_deg: optScalar(env.sun?.angular_distance_deg, legacy.sunAngularDistanceDeg),
      shadow_enabled: env.sun?.shadow_enabled !== undefined ? Boolean(env.sun.shadow_enabled) : (eff.sun_shadow_enabled !== false),
      shadow_max_distance_m: optScalar(env.sun?.shadow_max_distance_m, optScalar(eff.sun_shadow_max_distance_m, 600.0)),
    },
    sky: {
      top_color: optVector(env.sky?.top_color, 3, legacy.skyTop),
      horizon_color: optVector(env.sky?.horizon_color, 3, legacy.skyHorizon),
      ground_horizon_color: optVector(env.sky?.ground_horizon_color, 3, optVector(eff.ground_horizon_color, 3, [0.46, 0.49, 0.46])),
      ambient_color: optVector(env.sky?.ambient_color, 3, legacy.ambientColor),
      ambient_energy: optScalar(env.sky?.ambient_energy, legacy.ambientEnergy),
      ambient_sky_contribution: optScalar(env.sky?.ambient_sky_contribution, optScalar(eff.ambient_sky_contribution, 0.72)),
      daylight_factor: optScalar(env.sky?.daylight_factor, optScalar(legacy.daylightFactor, 1.0)),
      solar_elevation_deg: optScalar(env.sky?.solar_elevation_deg, optScalar(legacy.solarElevationDeg, 45.0)),
      is_night: Boolean(env.sky?.is_night ?? legacy.isNight),
      preset: String(env.sky?.preset ?? eff.sky_preset ?? 'day'),
    },
    wetness: {
      wetness_global: wetnessGlobal,
      wet_gloss_01: optScalar(env.wetness?.wet_gloss_01, optScalar(eff.wet_gloss_01, wetnessGlobal)),
      rain_intensity: rainIntensity,
      snow_intensity: snowIntensity,
      puddle_fill_01: puddleFill,
      weather_mode: String(env.wetness?.weather_mode ?? eff.weather_mode ?? 'Clear'),
    },
    aerial_fog: {
      enabled: aerialRaw.enabled !== undefined ? Boolean(aerialRaw.enabled) : Boolean(aerialLegacy.aerial_fog_enabled),
      backend: String(aerialRaw.backend ?? legacy.fogBackend ?? 'legacy'),
      beta0: optScalar(aerialRaw.beta0, optScalar(aerialLegacy.aerial_beta0, 0)),
      density: optScalar(aerialRaw.density, optScalar(eff.fog_density, 0)),
      scale_height_m: optScalar(aerialRaw.scale_height_m, optScalar(aerialLegacy.aerial_scale_height_m, 320.0)),
      near_start_m: optScalar(aerialRaw.near_start_m, optScalar(aerialLegacy.aerial_near_start_m, 180.0)),
      air_color: optVector(aerialRaw.air_color, 3, optVector(aerialLegacy.aerial_air_color, 3, [0.62, 0.74, 0.88])),
      sun_inscatter_color: optVector(aerialRaw.sun_inscatter_color, 3, optVector(aerialLegacy.aerial_sun_inscatter_color, 3, [0.98, 0.86, 0.68])),
    },
    exposure: {
      tonemap_mode: Number.isInteger(env.exposure?.tonemap_mode) ? env.exposure.tonemap_mode : 2,
      tonemap_mode_name: String(env.exposure?.tonemap_mode_name ?? 'agx'),
      tonemap_exposure: optScalar(env.exposure?.tonemap_exposure, optScalar(legacy.tonemapExposure, 1.0)),
      tonemap_white: optScalar(env.exposure?.tonemap_white, 6.0),
      contrast: optScalar(env.exposure?.contrast, 1.0),
      saturation: optScalar(env.exposure?.saturation, 1.0),
    },
    surface_array: {
      tile_m: optScalar(saUniforms.surface_array_tile_m ?? saUniforms.tile_m, 4.0),
      blend_strength: optScalar(saUniforms.surface_array_blend_strength ?? saUniforms.blend_strength, 1.0),
      normal_strength: optScalar(saUniforms.surface_array_normal_strength ?? saUniforms.normal_strength, 1.0),
      lod_start_m: optScalar(saUniforms.surface_array_lod_start_m ?? saUniforms.lod_start_m, 36.0),
      lod_end_m: optScalar(saUniforms.surface_array_lod_end_m ?? saUniforms.lod_end_m, 48.0),
      triplanar_ny_threshold: optScalar(saUniforms.surface_array_triplanar_ny_threshold ?? saUniforms.triplanar_ny_threshold, 0.70),
      plaza_center_xz: optVector(saUniforms.surface_plaza_center_xz ?? saUniforms.plaza_center_xz, 2, [0, 0]),
      plaza_use_world_center: Boolean(saUniforms.surface_plaza_use_world_center ?? saUniforms.plaza_use_world_center ?? false),
      plaza_radial_scale: optScalar(saUniforms.surface_plaza_radial_scale ?? saUniforms.plaza_radial_scale, 1.0),
      plaza_apron_radius_m: optScalar(saUniforms.surface_plaza_apron_radius_m ?? saUniforms.plaza_apron_radius_m, 18.0),
      plaza_polar_blend: optScalar(saUniforms.surface_plaza_polar_blend ?? saUniforms.plaza_polar_blend, 0.88),
    },
    local_fixtures: {
      count: rawLights.length,
      visible_count: normalizedLights.length,
      bounded_cap: MAX_LOCAL_FIXTURE_LIGHTS,
      lights: normalizedLights,
    },
    horizonResidency,
  };
}

export function getV5SurfaceMetadata(entry) {
  const { dump, snapshot } = entry;
  return {
    surface_channels_schema: dump.surface_channels_schema ?? snapshot.surface_channels_schema ?? 'legacy_v1',
    is_v2_channels: (dump.surface_channels_schema ?? snapshot.surface_channels_schema) === 'seed_v5_surface_channels_v2',
    material_bindings: Array.isArray(dump.material_bindings) ? dump.material_bindings : [],
    surface_material_channels: dump.surface_material_channels ?? snapshot.surface_material_channels ?? null,
  };
}

export function round4ViewmodelRole(record) {
  if (['hand', 'weapon'].includes(record.viewmodel_role)) return record.viewmodel_role;
  const node = record.node_path ?? '';
  if (!node.includes('/FirstPersonViewmodelRoot/')) return null;
  // Older dumps can contain native viewmodel subtrees, distinguished by their live parent path.
  if (node.includes('/SculptedHandsRig/')) return 'hand';
  if (/\/(Right|Left)GripAnchor\//.test(node)) return 'weapon';
  return null;
}
