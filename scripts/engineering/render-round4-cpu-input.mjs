#!/usr/bin/env node
/**
 * Convert a live Godot world dump (V5-03 `seed_v5_surface_channels_v2` or legacy v1)
 * to a packed binary triangle stream + 24-layer PBR texture pack for the offline
 * CPU PBR Material & Lighting Diagnostic Replay rasterizer.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import {
  getRound4Camera,
  getRound4Lighting,
  getV5SceneEnvironment,
  getV5SurfaceMetadata,
  readRound4Snapshots,
} from './lib/round4-replay-data.mjs';
import {
  ROUND4_TRIANGLE_BYTES,
  V5_TRIANGLE_BYTES,
  writeRound4Triangles,
  writeV5Triangles,
} from './lib/round4-triangles.mjs';
import { validateWorldDumpIntegrity } from './render-r6-capture.mjs';
import { buildKitPaletteLegend } from './lib/v5-preview/palette.mjs';
import { V5_RENDER_BACKEND, V5_REPLAY_SCHEMA } from './lib/v5-preview/provenance.mjs';
import {
  DEFAULT_INTERIOR_MANIFEST_REL,
  ensureCachedInteriorKitBinaryPack,
  ensureCachedSurfaceKitBinaryPack,
} from './lib/v5-preview/surface-kit-pack.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

function clamp01(v) {
  return Math.min(1, Math.max(0, v));
}

function clampRange(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

function pickFinite(fallback, ...candidates) {
  for (const c of candidates) {
    if (Number.isFinite(c)) return c;
  }
  return fallback;
}

function pickVec(raw, size, fallback) {
  if (Array.isArray(raw) && raw.length >= size && raw.slice(0, size).every(Number.isFinite)) {
    return raw.slice(0, size);
  }
  return [...fallback];
}

function resolveV5SkyClouds(entry, sceneEnvironment) {
  const { dump, snapshot } = entry;
  const raw = dump.scene_environment?.sky?.clouds
    ?? dump.scene_environment?.sky_clouds
    ?? snapshot.scene_environment?.sky?.clouds
    ?? snapshot.scene_environment?.sky_clouds
    ?? dump.effective_lighting?.sky_clouds
    ?? snapshot.effective_lighting?.sky_clouds
    ?? {};
  const hasExplicit = raw && typeof raw === 'object' && Object.keys(raw).length > 0;

  const sky = sceneEnvironment.sky ?? {};
  const wet = sceneEnvironment.wetness ?? {};
  const sun = sceneEnvironment.sun ?? {};
  const air = sceneEnvironment.aerial_fog ?? {};
  const weatherMode = String(wet.weather_mode ?? 'Clear').trim().toLowerCase();
  const isNight = Boolean(sky.is_night);
  const solarElevDeg = pickFinite(isNight ? -28.0 : 45.0, sky.solar_elevation_deg);
  const rainIntensity = clamp01(pickFinite(0.0, wet.rain_intensity));

  let defaultCover = isNight ? 0.24 : 0.38;
  let defaultRainDark = 0.0;
  if (weatherMode.includes('storm') || weatherMode.includes('tempest')) {
    defaultCover = 0.94;
    defaultRainDark = 0.90;
  } else if (weatherMode.includes('ash')) {
    defaultCover = 0.86;
    defaultRainDark = 0.68;
  } else if (weatherMode.includes('rain') || weatherMode.includes('drizzle')) {
    defaultCover = 0.85;
    defaultRainDark = Math.max(0.55, rainIntensity * 0.85);
  } else if (weatherMode.includes('snow') || weatherMode.includes('blizzard')) {
    defaultCover = 0.78;
    defaultRainDark = 0.20;
  } else if (weatherMode.includes('overcast') || weatherMode.includes('cloud')) {
    defaultCover = 0.78;
    defaultRainDark = 0.24;
  } else if (weatherMode.includes('mist') || weatherMode.includes('fog')) {
    defaultCover = 0.48;
    defaultRainDark = 0.14;
  }

  const cloudCover = clamp01(pickFinite(defaultCover, raw.cloud_cover));
  const rainDarkening = clamp01(pickFinite(defaultRainDark, raw.rain_darkening));
  const defaultCirrus = (weatherMode === 'clear' || weatherMode === '')
    ? (isNight ? 0.24 : 0.34)
    : 0.18;
  const cirrusCover = clamp01(pickFinite(defaultCirrus, raw.cirrus_cover, raw.cirrus_strength));
  const defaultDensity = clampRange((0.88 + (1.58 - 0.88) * cloudCover) * (1.0 + 0.32 * rainDarkening), 0.25, 2.5);
  const cloudDensity = clampRange(pickFinite(defaultDensity, raw.cloud_density), 0.25, 2.5);
  const defaultHeightM = 1350.0 + (920.0 - 1350.0) * Math.max(rainDarkening, clamp01((cloudCover - 0.35) * 1.3));
  const cloudHeightM = clampRange(pickFinite(defaultHeightM, raw.cloud_height_m), 400.0, 6000.0);

  let defaultTint = [1.0, 1.0, 1.0];
  if (weatherMode.includes('ash')) defaultTint = [0.82, 0.64, 0.56];
  else if (weatherMode.includes('rain') || weatherMode.includes('storm')) defaultTint = [0.76, 0.81, 0.88];
  else if (isNight) defaultTint = [0.72, 0.82, 0.98];
  else if (solarElevDeg > -4.0 && solarElevDeg < 18.0) defaultTint = [1.0, 0.90, 0.78];

  const moonDirsRaw = Array.isArray(raw.moon_dirs) ? raw.moon_dirs : [];
  const moonDir = pickVec(raw.moon_dir ?? moonDirsRaw[0], 3, [0.54, 0.56, 0.63]);
  const secondaryMoonDir = pickVec(raw.secondary_moon_dir ?? moonDirsRaw[1], 3, [0.32, 0.44, 0.84]);

  const sunH = Math.sin((solarElevDeg * Math.PI) / 180.0);
  const nightVis = clamp01((-sunH - 0.04) / (0.22 - 0.04));
  const skyClarity = clamp01(1.0 - Math.max(cloudCover - 0.35, 0.0) * 1.25 - rainDarkening * 0.55);
  const starStrength = clamp01(pickFinite(isNight ? Math.max(nightVis, 0.85) * skyClarity : 0.0, raw.star_strength));
  const moonStrength = clamp01(pickFinite(isNight ? Math.max(nightVis, 0.85) * (1.0 - rainDarkening * 0.65) : 0.0, raw.moon_strength));
  const moonPhase = clamp01(pickFinite(0.68, raw.moon_phase, raw.moon_phase_01));
  const auroraIntensity = clamp01(pickFinite(0.0, raw.aurora_intensity, raw.aurora_strength));
  const volcanicAshDensity = clamp01(pickFinite(
    weatherMode.includes('ash') ? 0.86 : 0.0,
    raw.volcanic_ash_density,
    raw.ash_plume_strength,
  ));
  const ashPlumeDir = pickVec(raw.ash_plume_dir, 3, [0.38, 0.16, -0.91]);
  const horizonHazeDefault = clampRange(
    0.28 + 0.34 * rainDarkening + 0.28 * volcanicAshDensity + clampRange((air.beta0 ?? 0) * 180.0, 0.0, 0.25),
    0.15,
    0.95,
  );
  const horizonHaze = clamp01(pickFinite(horizonHazeDefault, raw.horizon_haze));

  return {
    schema_version: String(raw.schema_version ?? 'seed_sky_cloud_export_v1'),
    source: String(raw.source ?? (hasExplicit ? 'snapshot_sky_clouds' : 'derived_from_scene_environment')),
    cloud_cover: cloudCover,
    cirrus_cover: cirrusCover,
    cloud_density: cloudDensity,
    cloud_height_m: cloudHeightM,
    cloud_tint: pickVec(raw.cloud_tint, 3, defaultTint),
    wind_offset: pickVec(raw.wind_offset, 2, [0.0, 0.0]),
    wind_direction: pickVec(raw.wind_direction, 3, [0.92, 0.0, -0.39]),
    sun_dir: pickVec(raw.sun_dir, 3, sun.direction ?? [0.4132, 0.766, 0.4924]),
    sun_color: pickVec(raw.sun_color, 3, sun.color ?? [1.0, 0.95, 0.88]),
    moon_dir: moonDir,
    secondary_moon_dir: secondaryMoonDir,
    moon_dirs: [moonDir, secondaryMoonDir],
    moon_phase: moonPhase,
    moon_strength: moonStrength,
    star_strength: starStrength,
    aurora_strength: auroraIntensity,
    aurora_intensity: auroraIntensity,
    ash_plume_strength: volcanicAshDensity,
    volcanic_ash_density: volcanicAshDensity,
    ash_plume_dir: ashPlumeDir,
    rain_darkening: rainDarkening,
    horizon_haze: horizonHaze,
    sky_energy: clampRange(pickFinite(1.0, raw.sky_energy), 0.05, 4.0),
    time_sec: pickFinite(0.0, raw.time_sec),
    ground_cloud_shadow_01: clamp01(pickFinite(0.0, raw.ground_cloud_shadow_01)),
    ground_cloud_shadow_mult: clampRange(pickFinite(1.0, raw.ground_cloud_shadow_mult), 0.5, 1.0),
    volumetric_clouds_active: Boolean(raw.volumetric_clouds_active ?? false),
  };
}

const { values: args } = parseArgs({ options: {
  'snapshot-dir': { type: 'string', default: path.join(ROOT, 'artifacts/round4_proof/snapshots') },
  'out-dir': { type: 'string', default: path.join(ROOT, 'artifacts/round4_proof/cpu_input') },
  shots: { type: 'string' },
  width: { type: 'string', default: '1920' },
  height: { type: 'string', default: '1080' },
  'legacy-v1': { type: 'boolean', default: false },
  'disable-frustum-cull': { type: 'boolean', default: false },
  'strict-v5': { type: 'boolean', default: false },
  help: { type: 'boolean' },
} });

if (args.help) {
  console.log(
    'render-round4-cpu-input.mjs --snapshot-dir DIR --out-dir DIR [--shots ID,ID] [--width 1920 --height 1080] [--legacy-v1] [--disable-frustum-cull] [--strict-v5]',
  );
  process.exit(0);
}

const width = Number(args.width);
const height = Number(args.height);
if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
  throw new Error('Invalid image dimensions');
}

const input = path.resolve(args['snapshot-dir']);
const output = path.resolve(args['out-dir']);
const entries = readRound4Snapshots(input, args.shots?.split(',').filter(Boolean));
fs.mkdirSync(output, { recursive: true });

let surfaceKitSummary = null;
let texPackInfo = null;
let interiorKitSummary = null;
let interiorTexPackInfo = null;
if (!args['legacy-v1']) {
  const cachedPack = ensureCachedSurfaceKitBinaryPack(ROOT, path.join(output, 'v5_surface_kits.bin'), { strict: true });
  surfaceKitSummary = cachedPack.summary;
  texPackInfo = cachedPack.texPackInfo;
  if (fs.existsSync(path.join(ROOT, DEFAULT_INTERIOR_MANIFEST_REL))) {
    const cachedInt = ensureCachedInteriorKitBinaryPack(ROOT, path.join(output, 'interior_kits.bin'), { strict: true });
    interiorKitSummary = cachedInt.summary;
    interiorTexPackInfo = cachedInt.texPackInfo;
  }
}

const sharedGlbCache = new Map();
for (const entry of entries) {
  const camera = getRound4Camera(entry, width / height);
  const lighting = getRound4Lighting(entry);
  const binary = fs.readFileSync(entry.binaryPath);
  const snapshotSha = sha256(fs.readFileSync(entry.snapshotPath));
  const worldDumpSha = sha256(fs.readFileSync(entry.dumpPath));
  const binarySha = sha256(binary);

  const isV5Dump = entry.dump.surface_channels_schema === 'seed_v5_surface_channels_v2';
  if (isV5Dump || args['strict-v5']) {
    const integrity = validateWorldDumpIntegrity(entry.dump, binary);
    if (!integrity.ok) {
      throw new Error(`${entry.id}: V5-03 world dump integrity rejected: ${JSON.stringify(integrity.errors)}`);
    }
  }

  const triPath = path.join(output, `${entry.id}.tri`);
  const tmpPath = `${triPath}.${process.pid}.tmp`;
  const fd = fs.openSync(tmpPath, 'wx');
  let geometry;
  try {
    if (args['legacy-v1']) {
      geometry = writeRound4Triangles(entry, binary, fd, ROOT, camera, width / height, {
        glbCache: sharedGlbCache,
      });
    } else {
      geometry = writeV5Triangles(entry, binary, fd, ROOT, camera, width / height, {
        disableFrustumCull: args['disable-frustum-cull'],
        glbCache: sharedGlbCache,
      });
    }
  } catch (error) {
    fs.rmSync(tmpPath, { force: true });
    throw new Error(`${entry.id}: ${error.message}`, { cause: error });
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmpPath, triPath);

  const rawResidency = (entry.dump.array_meshes ?? []).find((mesh) => mesh?.horizon_residency)?.horizon_residency;
  const horizonResidency = rawResidency && Array.isArray(rawResidency.near_resident_tiles)
    ? rawResidency
    : { near_tile_size_m: 0, near_tile_origin: [0, 0], near_resident_tiles: [] };

  if (args['legacy-v1']) {
    fs.writeFileSync(path.join(output, `${entry.id}.json`), `${JSON.stringify({
      schema: 'seed_round4_cpu_triangle_stream_v1',
      shot: entry.id,
      ...camera,
      ...lighting,
      width,
      height,
      triangleBytes: ROUND4_TRIANGLE_BYTES,
      geometry,
      sceneDigest: entry.snapshot.provenance?.scene_digest ?? '',
      geometryDigest: entry.dump.geometry_digest ?? '',
      horizonResidency,
      alphaCoverage: geometry.foliageCutoutInstances > 0
        ? 'Captured habitat alpha atlas clipped in UV space, GLB masks sampled per triangle, blend coverage approximated'
        : 'GLB masks sampled per triangle, habitat cards and blend coverage approximated',
      shadingInput: 'Godot exported vertex albedo and GLB texture samples in sRGB',
    }, null, 2)}\n`);
    console.log(`${entry.id} [v1]: ${geometry.written.toLocaleString()} triangles, ${lighting.lights.length} local lights`);
    continue;
  }

  const sceneEnvironment = getV5SceneEnvironment(entry);
  const skyClouds = resolveV5SkyClouds(entry, sceneEnvironment);
  sceneEnvironment.sky.clouds = skyClouds;
  sceneEnvironment.sky_clouds = skyClouds;
  const surfaceMetadata = getV5SurfaceMetadata(entry);
  const { ownerLegend, ...geometrySummary } = geometry;

  fs.writeFileSync(path.join(output, `${entry.id}.json`), `${JSON.stringify({
    schema: V5_REPLAY_SCHEMA,
    renderBackend: V5_RENDER_BACKEND,
    isNativeGodotGpu: false,
    shot: entry.id,
    ...camera,
    ...lighting,
    width,
    height,
    triangleBytes: V5_TRIANGLE_BYTES,
    texPackFile: path.basename(texPackInfo.path),
    texPackSha256: texPackInfo.sha256,
    surfaceKitSummary,
    interiorTexPackFile: interiorTexPackInfo ? path.basename(interiorTexPackInfo.path) : null,
    interiorTexPackSha256: interiorTexPackInfo ? interiorTexPackInfo.sha256 : null,
    interiorKitSummary,
    kitPalette: buildKitPaletteLegend(),
    sceneEnvironment,
    surfaceMetadata,
    horizonResidency,
    geometry: geometrySummary,
    ownerLegend,
    sceneDigest: entry.snapshot.provenance?.scene_digest ?? '',
    geometryDigest: entry.dump.geometry_digest ?? '',
    snapshotSha256: snapshotSha,
    worldDumpSha256: worldDumpSha,
    binarySha256: binarySha,
    shadingInput: 'V5-04 perspective-correct 24-layer PBR Texture2DArray + linear vertex/GLB material replay (approximate CPU lighting, NOT native Godot GPU)',
  }, null, 2)}\n`);

  console.log(
    `${entry.id} [v5-pbr]: ${geometry.written.toLocaleString()} triangles`
    + ` (${geometry.v2SurfaceTriangles.toLocaleString()} v2 surface, ${(geometry.interiorArrayTriangles ?? 0).toLocaleString()} interior array, ${geometry.v1ArrayTerrainTriangles.toLocaleString()} v1 terrain array),`
    + ` ${sceneEnvironment.local_fixtures.visible_count} local lights, ${geometry.ownerCount} owners`,
  );
}
