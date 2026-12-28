import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';
import {
  V5_RENDER_BACKEND,
  WATERMARK_LINE_1,
  WATERMARK_LINE_2,
} from '../../scripts/engineering/lib/v5-preview/provenance.mjs';
import { runV5OfflineReplay } from '../../scripts/engineering/lib/v5-preview/replay-runner.mjs';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

function decodePngToRgba(buf) {
  let off = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatParts = [];
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'IDAT') {
      idatParts.push(data);
    } else if (type === 'IEND') {
      break;
    }
    off += 12 + len;
  }
  assert.equal(bitDepth, 8);
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : 0;
  assert.ok(bpp > 0);
  const raw = inflateSync(Buffer.concat(idatParts));
  const stride = width * bpp;
  const recon = new Uint8Array(height * stride);
  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const srcOff = y * (stride + 1) + 1;
    const dstOff = y * stride;
    for (let x = 0; x < stride; x += 1) {
      const xVal = raw[srcOff + x];
      const a = x >= bpp ? recon[dstOff + x - bpp] : 0;
      const b = y > 0 ? recon[dstOff - stride + x] : 0;
      const c = (x >= bpp && y > 0) ? recon[dstOff - stride + x - bpp] : 0;
      let v = xVal;
      if (filter === 1) v = (xVal + a) & 255;
      else if (filter === 2) v = (xVal + b) & 255;
      else if (filter === 3) v = (xVal + ((a + b) >> 1)) & 255;
      else if (filter === 4) v = (xVal + paeth(a, b, c)) & 255;
      recon[dstOff + x] = v;
    }
  }
  if (bpp === 4) return { width, height, rgba: recon };
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0, j = 0; i < recon.length; i += 3, j += 4) {
    rgba[j] = recon[i];
    rgba[j + 1] = recon[i + 1];
    rgba[j + 2] = recon[i + 2];
    rgba[j + 3] = 255;
  }
  return { width, height, rgba };
}

class BinaryBuilder {
  constructor() {
    this.parts = [];
    this.offset = 0;
  }

  appendFloat32(arr) {
    const f32 = Float32Array.from(arr);
    const buf = Buffer.from(f32.buffer, f32.byteOffset, f32.byteLength);
    const ref = { off: this.offset, count: f32.length };
    this.parts.push(buf);
    this.offset += buf.length;
    return ref;
  }

  appendUint32(arr) {
    const u32 = Uint32Array.from(arr);
    const buf = Buffer.from(u32.buffer, u32.byteOffset, u32.byteLength);
    const ref = { off: this.offset, count: u32.length };
    this.parts.push(buf);
    this.offset += buf.length;
    return ref;
  }

  finish() {
    return Buffer.concat(this.parts);
  }
}

function makeSkyHorizonCamera(width, height, pitchDeg = 18.0, yawDeg = 0.0, fovDeg = 68.0) {
  // Forward looks toward -Z tilted upward by pitchDeg, rotated around Y by yawDeg
  const p = (pitchDeg * Math.PI) / 180;
  const y = (yawDeg * Math.PI) / 180;
  const fwd = [
    Math.sin(y) * Math.cos(p),
    Math.sin(p),
    -Math.cos(y) * Math.cos(p),
  ];
  const worldUp = [0, 1, 0];
  // right = normalize(fwd x worldUp)
  const rx = fwd[1] * worldUp[2] - fwd[2] * worldUp[1];
  const ry = fwd[2] * worldUp[0] - fwd[0] * worldUp[2];
  const rz = fwd[0] * worldUp[1] - fwd[1] * worldUp[0];
  const rLen = Math.hypot(rx, ry, rz) || 1;
  const right = [rx / rLen, ry / rLen, rz / rLen];
  // up = right x fwd
  const up = [
    right[1] * fwd[2] - right[2] * fwd[1],
    right[2] * fwd[0] - right[0] * fwd[2],
    right[0] * fwd[1] - right[1] * fwd[0],
  ];
  return {
    viewport: [width, height],
    fov_deg: fovDeg,
    near: 0.1,
    far: 4500.0,
    projection: 0,
    keep_aspect: 1,
    world_transform_4x4: [
      right[0], right[1], right[2], 0,
      up[0], up[1], up[2], 0,
      -fwd[0], -fwd[1], -fwd[2], 0,
      0, 2.0, 0, 1,
    ],
  };
}

function writeSkyShot(baseDir, shotId, { width, height, camera, sceneEnvironment }) {
  const shotDir = path.join(baseDir, shotId);
  fs.mkdirSync(shotDir, { recursive: true });
  const bin = new BinaryBuilder();

  // Small ground strip at y = 0 in the bottom band so scene has real v2 geometry plus wide open sky
  const corners = [[-30, 0, -2], [30, 0, -2], [30, 0, -80], [-30, 0, -80]];
  const pos = [];
  const nrm = [];
  const uv = [];
  const uv2 = [];
  const c0 = [];
  const c1 = [];
  const c2 = [];
  const col4 = [];
  const col = [];
  for (let i = 0; i < 4; i += 1) {
    pos.push(...corners[i]);
    nrm.push(0, 1, 0);
    uv.push(i === 1 || i === 2 ? 1 : 0, i >= 2 ? 1 : 0);
    uv2.push(0, 0);
    c0.push(0, 0, 0, 0);
    c1.push(0, 1, 0, 0);
    c2.push(0, 0, 0, 1);
    col4.push(1, 1, 1, 0);
    col.push(1, 1, 1);
  }
  const groundMesh = {
    name: 'SkyTestGround',
    node_path: 'SkyTestRoot/SkyTestGround',
    category: 'surface_patch',
    tag: 'surface_patch',
    mesh_source: 'surface_patch_streamer',
    chunk_coord: [0, 0],
    surface_zone: 'natural',
    surface_zone_id: 0,
    owner_id: 'sky_ground_0',
    owner_numeric_id: 101,
    has_v2_surface_channels: true,
    material_binding_index: 0,
    material_source: 'real_array',
    surface_array_source: 'real_array',
    xform: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    surfaces: [{
      pos: bin.appendFloat32(pos),
      nrm: bin.appendFloat32(nrm),
      uv: bin.appendFloat32(uv),
      uv2: bin.appendFloat32(uv2),
      col: bin.appendFloat32(col),
      col4: bin.appendFloat32(col4),
      col4_space: 'raw_linear_rgba',
      custom0: bin.appendFloat32(c0),
      custom1: bin.appendFloat32(c1),
      custom2: bin.appendFloat32(c2),
      idx: bin.appendUint32([0, 1, 2, 0, 2, 3]),
      has_v2_surface_channels: true,
      is_v2_surface: true,
      material_key: 'v2_surface_array_test',
      material_binding_index: 0,
      surface_array_source: 'real_array',
      dominant_surface_zone_id: 0,
      mat: { shaderKind: 'terrain_v5', use_vcol: true, color: [1, 1, 1] },
    }],
  };
  const binBytes = bin.finish();
  const digest = sha256(binBytes);
  const bindings = [{
    material_binding_index: 0,
    material_key: 'v2_surface_array_test',
    material_source: 'real_array',
    surface_array_source: 'real_array',
    use_surface_array: true,
    material_layout_version: 2,
    surface_array_layer_count: 24,
  }];

  const eff = {
    sun_dir: sceneEnvironment.sun.direction,
    sun_color: sceneEnvironment.sun.color,
    sun_energy: sceneEnvironment.sun.energy,
    sun_angular_distance_deg: sceneEnvironment.sun.angular_distance_deg,
    sun_shadow_enabled: true,
    ambient_color: sceneEnvironment.sky.ambient_color,
    ambient_energy: sceneEnvironment.sky.ambient_energy,
    sky_top_color: sceneEnvironment.sky.top_color,
    sky_horizon_color: sceneEnvironment.sky.horizon_color,
    ground_horizon_color: sceneEnvironment.sky.ground_horizon_color,
    daylight_factor: sceneEnvironment.sky.daylight_factor,
    solar_elevation_deg: sceneEnvironment.sky.solar_elevation_deg,
    is_night: sceneEnvironment.sky.is_night,
    tonemap_exposure: sceneEnvironment.exposure.tonemap_exposure,
    fog_backend: 'unified',
    sky_clouds: sceneEnvironment.sky.clouds,
    aerial_uniforms: {
      aerial_fog_enabled: false,
      aerial_beta0: 0,
      aerial_scale_height_m: 320,
      aerial_near_start_m: 180,
      aerial_air_color: [0.62, 0.74, 0.88],
      aerial_sun_inscatter_color: [0.98, 0.86, 0.68],
    },
  };

  const snapshot = {
    ok: true,
    surface_channels_schema: 'seed_v5_surface_channels_v2',
    provenance: {
      capture_level: 'L1_godot_headless',
      scene_digest: `sky_${shotId}_${digest.slice(0, 12)}`,
    },
    camera,
    effective_lighting: eff,
    scene_environment: sceneEnvironment,
    light_state: { omni_lights: [] },
  };
  const dump = {
    ok: true,
    surface_channels_schema: 'seed_v5_surface_channels_v2',
    camera: { id: shotId },
    provenance: { scene_digest: snapshot.provenance.scene_digest },
    geometry_digest: digest,
    effective_lighting: eff,
    scene_environment: sceneEnvironment,
    light_state: { omni_lights: [], local_lights: [] },
    material_bindings: bindings,
    material_manifest: { materials: {} },
    array_meshes: [groundMesh],
    multimeshes: [],
    hydrated_assets: [],
    instanced_glb_batches: [],
  };
  fs.writeFileSync(path.join(shotDir, 'snapshot.json'), JSON.stringify(snapshot, null, 2));
  fs.writeFileSync(path.join(shotDir, 'world_dump.json'), JSON.stringify(dump, null, 2));
  fs.writeFileSync(path.join(shotDir, 'world_dump.bin'), binBytes);
  return { width, height };
}

function makeEnv(overrides = {}) {
  return {
    schema: 'seed_v5_surface_channels_v2',
    sun: {
      direction: [0.42, 0.72, 0.55],
      color: [1.0, 0.96, 0.88],
      energy: 1.55,
      angular_distance_deg: 0.53,
      shadow_enabled: true,
      shadow_max_distance_m: 300.0,
      ...(overrides.sun ?? {}),
    },
    sky: {
      top_color: [0.16, 0.38, 0.76],
      horizon_color: [0.72, 0.84, 0.94],
      ground_horizon_color: [0.44, 0.48, 0.44],
      ambient_color: [0.56, 0.66, 0.78],
      ambient_energy: 0.70,
      ambient_sky_contribution: 0.75,
      daylight_factor: 1.0,
      solar_elevation_deg: 46.0,
      is_night: false,
      preset: 'day',
      ...(overrides.sky ?? {}),
      clouds: {
        schema_version: 'seed_sky_cloud_export_v1',
        source: 'seed_atmosphere_weather_v2',
        cloud_cover: 0.42,
        cirrus_cover: 0.34,
        cloud_density: 1.15,
        cloud_height_m: 1250.0,
        cloud_tint: [1.0, 1.0, 1.0],
        wind_offset: [0.0, 0.0],
        wind_direction: [0.92, 0.0, -0.39],
        moon_dir: [0.24, 0.42, -0.87],
        secondary_moon_dir: [-0.22, 0.34, -0.91],
        moon_dirs: [[0.24, 0.42, -0.87], [-0.22, 0.34, -0.91]],
        moon_phase: 0.72,
        moon_strength: 0.0,
        star_strength: 0.0,
        aurora_intensity: 0.0,
        aurora_strength: 0.0,
        volcanic_ash_density: 0.0,
        ash_plume_strength: 0.0,
        ash_plume_dir: [0.08, 0.16, -0.98],
        rain_darkening: 0.0,
        horizon_haze: 0.32,
        sky_energy: 1.0,
        time_sec: 12.0,
        ...(overrides.clouds ?? {}),
      },
    },
    wetness: {
      wetness_global: 0.0,
      wet_gloss_01: 0.0,
      rain_intensity: 0.0,
      snow_intensity: 0.0,
      puddle_fill_01: 0.0,
      weather_mode: 'Clear',
      ...(overrides.wetness ?? {}),
    },
    aerial_fog: {
      enabled: false,
      backend: 'unified',
      beta0: 0.0,
      density: 0.0,
      scale_height_m: 320.0,
      near_start_m: 180.0,
      air_color: [0.62, 0.74, 0.88],
      sun_inscatter_color: [0.98, 0.86, 0.68],
    },
    exposure: {
      tonemap_mode: 2,
      tonemap_mode_name: 'agx',
      tonemap_exposure: 1.0,
      tonemap_white: 6.0,
      contrast: 1.0,
      saturation: 1.0,
    },
    local_fixtures: { count: 0, visible_count: 0, lights: [] },
  };
}

function measureSkyRegionStats(img, yStartFrac = 0.18, yEndFrac = 0.65) {
  const { width, height, rgba } = img;
  const y0 = Math.floor(height * yStartFrac);
  const y1 = Math.floor(height * yEndFrac);
  // Skip top-left watermark region by starting x at 35% of width for upper rows
  const x0 = Math.floor(width * 0.35);
  const x1 = width - 4;

  let count = 0;
  let sumLuma = 0;
  let minLuma = 255;
  let maxLuma = 0;
  let rowStdAccum = 0;
  let rowCount = 0;
  let auroraPixels = 0;
  let emberPixels = 0;
  let brightStarOrMoonPixels = 0;

  for (let y = y0; y < y1; y += 1) {
    let rowSum = 0;
    let rowSumSq = 0;
    let nRow = 0;
    for (let x = x0; x < x1; x += 1) {
      const o = (y * width + x) * 4;
      const r = rgba[o];
      const g = rgba[o + 1];
      const b = rgba[o + 2];
      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      sumLuma += luma;
      if (luma < minLuma) minLuma = luma;
      if (luma > maxLuma) maxLuma = luma;
      rowSum += luma;
      rowSumSq += luma * luma;
      nRow += 1;
      count += 1;
      if (g > r + 18 && g > 48) auroraPixels += 1;
      if (r > b + 20 && r > 55) emberPixels += 1;
      if (luma > 135) brightStarOrMoonPixels += 1;
    }
    const meanR = rowSum / Math.max(1, nRow);
    const varR = Math.max(0, rowSumSq / Math.max(1, nRow) - meanR * meanR);
    rowStdAccum += Math.sqrt(varR);
    rowCount += 1;
  }

  return {
    count,
    meanLuma: sumLuma / Math.max(1, count),
    minLuma,
    maxLuma,
    rangeLuma: maxLuma - minLuma,
    meanHorizStd: rowStdAccum / Math.max(1, rowCount),
    auroraPixels,
    emberPixels,
    brightStarOrMoonPixels,
  };
}

test('W2-02: living sky parity renders cumulus/cirrus, overcast, Frostgate aurora + twin moons + stars, and Cinder volcanic ash plume', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'w2-02-sky-parity-'));
  try {
    const snapRoot = path.join(tmpDir, 'snapshots');
    const outDir = path.join(tmpDir, 'out');
    const W = 640;
    const H = 360;
    const camNorth = makeSkyHorizonCamera(W, H, 20.0, 0.0, 68.0);

    // 1. Blank control (explicit zero clouds/cosmos)
    writeSkyShot(snapRoot, 'blank_control', {
      width: W,
      height: H,
      camera: camNorth,
      sceneEnvironment: makeEnv({
        clouds: {
          cloud_cover: 0.0,
          cirrus_cover: 0.0,
          star_strength: 0.0,
          moon_strength: 0.0,
          aurora_intensity: 0.0,
          volcanic_ash_density: 0.0,
          horizon_haze: 0.0,
        },
      }),
    });

    // 2. Noon clear fair-weather cumulus + cirrus
    writeSkyShot(snapRoot, 'noon_clear', {
      width: W,
      height: H,
      camera: camNorth,
      sceneEnvironment: makeEnv({
        clouds: {
          cloud_cover: 0.42,
          cirrus_cover: 0.36,
          cloud_density: 1.25,
          cloud_height_m: 1250.0,
          wind_offset: [0.0, 0.0],
        },
      }),
    });

    // 3. Wind-advected noon clear (proves wind_offset moves cloud pattern deterministically)
    writeSkyShot(snapRoot, 'noon_wind_shifted', {
      width: W,
      height: H,
      camera: camNorth,
      sceneEnvironment: makeEnv({
        clouds: {
          cloud_cover: 0.42,
          cirrus_cover: 0.36,
          cloud_density: 1.25,
          cloud_height_m: 1250.0,
          wind_offset: [4.8, -2.6],
        },
      }),
    });

    // 4. Overcast storm deck (darker, denser multi-layer clouds)
    writeSkyShot(snapRoot, 'overcast_rain', {
      width: W,
      height: H,
      camera: camNorth,
      sceneEnvironment: makeEnv({
        sun: { energy: 0.45, color: [0.78, 0.84, 0.92] },
        sky: {
          top_color: [0.22, 0.27, 0.34],
          horizon_color: [0.42, 0.47, 0.54],
          ambient_energy: 0.45,
          daylight_factor: 0.65,
        },
        wetness: { weather_mode: 'Rain', rain_intensity: 0.85, wetness_global: 0.85 },
        clouds: {
          cloud_cover: 0.88,
          cirrus_cover: 0.14,
          cloud_density: 1.65,
          cloud_height_m: 960.0,
          rain_darkening: 0.65,
          horizon_haze: 0.62,
        },
      }),
    });

    // 5. Night Frostgate aurora + twin moons + stars
    writeSkyShot(snapRoot, 'night_frostgate', {
      width: W,
      height: H,
      camera: camNorth,
      sceneEnvironment: makeEnv({
        sun: { direction: [0.24, 0.42, -0.87], color: [0.64, 0.74, 0.96], energy: 0.18 },
        sky: {
          top_color: [0.025, 0.045, 0.105],
          horizon_color: [0.065, 0.095, 0.175],
          ambient_color: [0.10, 0.14, 0.24],
          ambient_energy: 0.22,
          daylight_factor: 0.0,
          solar_elevation_deg: -32.0,
          is_night: true,
          preset: 'night',
        },
        clouds: {
          cloud_cover: 0.20,
          cirrus_cover: 0.12,
          cloud_density: 0.95,
          cloud_tint: [0.72, 0.82, 0.98],
          moon_dir: [0.22, 0.42, -0.88],
          secondary_moon_dir: [-0.20, 0.33, -0.92],
          moon_dirs: [[0.22, 0.42, -0.88], [-0.20, 0.33, -0.92]],
          moon_phase: 0.74,
          moon_strength: 0.96,
          star_strength: 0.96,
          aurora_intensity: 0.95,
          aurora_strength: 0.95,
          horizon_haze: 0.24,
        },
      }),
    });

    // 6. Cinder volcanic ash plume + caldera ember underglow
    writeSkyShot(snapRoot, 'cinder_ash', {
      width: W,
      height: H,
      camera: camNorth,
      sceneEnvironment: makeEnv({
        sun: { direction: [0.55, 0.35, 0.75], color: [0.95, 0.72, 0.56], energy: 0.65 },
        sky: {
          top_color: [0.22, 0.18, 0.19],
          horizon_color: [0.46, 0.34, 0.28],
          ambient_color: [0.36, 0.28, 0.24],
          ambient_energy: 0.46,
          daylight_factor: 0.55,
          solar_elevation_deg: 20.0,
        },
        wetness: { weather_mode: 'Ashfall' },
        clouds: {
          cloud_cover: 0.76,
          cirrus_cover: 0.10,
          cloud_density: 1.55,
          cloud_tint: [0.82, 0.64, 0.56],
          rain_darkening: 0.55,
          volcanic_ash_density: 0.92,
          ash_plume_strength: 0.92,
          ash_plume_dir: [0.10, 0.16, -0.98],
          horizon_haze: 0.78,
        },
      }),
    });

    const shotIds = [
      'blank_control',
      'noon_clear',
      'noon_wind_shifted',
      'overcast_rain',
      'night_frostgate',
      'cinder_ash',
    ];
    const runRes = runV5OfflineReplay({
      snapshotDir: snapRoot,
      outDir,
      shots: shotIds,
      width: W,
      height: H,
      scale: 1,
      aovs: ['beauty'],
      strictV5: true,
      repoRoot: REPO_ROOT,
    });

    const imgs = {};
    const stats = {};
    for (const id of shotIds) {
      const prov = runRes.results[id].provenance;
      assert.equal(prov.render_backend, V5_RENDER_BACKEND);
      assert.equal(prov.is_native_godot_gpu, false);
      assert.equal(prov.watermark_burned, true);
      assert.deepEqual(prov.watermark_lines, [WATERMARK_LINE_1, WATERMARK_LINE_2]);
      assert.ok(prov.environment_summary.sky_clouds, `${id} missing sky_clouds provenance summary`);
      const pngPath = path.join(outDir, `${id}.beauty.png`);
      imgs[id] = decodePngToRgba(fs.readFileSync(pngPath));
      stats[id] = measureSkyRegionStats(imgs[id]);
    }

    // Blank control has only smooth perspective horizon-to-zenith gradient (no clouds)
    assert.ok(
      stats.blank_control.meanHorizStd < 5.0,
      `Expected blank control horizontal std < 5.0, got ${stats.blank_control.meanHorizStd.toFixed(2)}`,
    );

    // Noon clear must show prominent sculpted cloud contrast well above blank baseline
    assert.ok(
      stats.noon_clear.meanHorizStd >= stats.blank_control.meanHorizStd + 3.0,
      `Expected noon_clear cumulus horizontal std >= blank + 3.0 (${stats.noon_clear.meanHorizStd.toFixed(2)} vs ${stats.blank_control.meanHorizStd.toFixed(2)})`,
    );
    assert.ok(
      stats.noon_clear.rangeLuma >= 28,
      `Expected noon_clear cloud luma range >= 28, got ${stats.noon_clear.rangeLuma.toFixed(1)}`,
    );

    // Wind offset must visibly advect cloud deck
    const noonBytes = fs.readFileSync(path.join(outDir, 'noon_clear.beauty.png'));
    const windBytes = fs.readFileSync(path.join(outDir, 'noon_wind_shifted.beauty.png'));
    assert.notEqual(sha256(noonBytes), sha256(windBytes), 'Wind offset must advect clouds');

    // Overcast rain must be visibly darker than noon_clear while retaining cloud texture
    assert.ok(
      stats.overcast_rain.meanLuma < stats.noon_clear.meanLuma - 18,
      `Expected overcast_rain darker than noon_clear (${stats.overcast_rain.meanLuma.toFixed(1)} vs ${stats.noon_clear.meanLuma.toFixed(1)})`,
    );
    assert.ok(
      stats.overcast_rain.rangeLuma >= 14,
      `Expected overcast_rain textured cloud deck range >= 14, got ${stats.overcast_rain.rangeLuma.toFixed(1)}`,
    );

    // Night Frostgate must render emerald-cyan aurora pixels AND bright moon/star pixels
    assert.ok(
      stats.night_frostgate.auroraPixels >= 800,
      `Expected >= 800 green-cyan aurora pixels in night_frostgate, got ${stats.night_frostgate.auroraPixels}`,
    );
    assert.ok(
      stats.night_frostgate.brightStarOrMoonPixels >= 60,
      `Expected >= 60 bright moon/star pixels in night_frostgate, got ${stats.night_frostgate.brightStarOrMoonPixels}`,
    );

    // Cinder ash plume must render warm orange-red caldera ember underglow & dark plume contrast
    const cinderLowStats = measureSkyRegionStats(imgs.cinder_ash, 0.30, 0.72);
    assert.ok(
      cinderLowStats.emberPixels >= 500,
      `Expected >= 500 warm volcanic ember/ash pixels in cinder_ash, got ${cinderLowStats.emberPixels}`,
    );
    assert.ok(
      cinderLowStats.rangeLuma >= 24,
      `Expected dramatic plume luminance contrast >= 24 in cinder_ash, got ${cinderLowStats.rangeLuma.toFixed(1)}`,
    );

    console.log(
      `[W2-02 sky parity] blank_std=${stats.blank_control.meanHorizStd.toFixed(2)}`
      + ` noon_std=${stats.noon_clear.meanHorizStd.toFixed(2)} range=${stats.noon_clear.rangeLuma.toFixed(1)}`
      + ` overcast_mean=${stats.overcast_rain.meanLuma.toFixed(1)}`
      + ` aurora_px=${stats.night_frostgate.auroraPixels} moon_star_px=${stats.night_frostgate.brightStarOrMoonPixels}`
      + ` cinder_ember_px=${cinderLowStats.emberPixels}`,
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('W2-02: deterministic bit-identical living sky replay across repeated runs', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'w2-02-sky-det-'));
  try {
    const snapRoot = path.join(tmpDir, 'snapshots');
    const outA = path.join(tmpDir, 'outA');
    const outB = path.join(tmpDir, 'outB');
    const W = 320;
    const H = 180;
    writeSkyShot(snapRoot, 'det_aurora', {
      width: W,
      height: H,
      camera: makeSkyHorizonCamera(W, H, 18.0, 0.0, 68.0),
      sceneEnvironment: makeEnv({
        sky: {
          top_color: [0.03, 0.05, 0.12],
          horizon_color: [0.07, 0.10, 0.18],
          daylight_factor: 0.0,
          solar_elevation_deg: -28.0,
          is_night: true,
        },
        clouds: {
          cloud_cover: 0.26,
          cirrus_cover: 0.22,
          moon_strength: 0.9,
          star_strength: 0.9,
          aurora_intensity: 0.85,
          volcanic_ash_density: 0.35,
        },
      }),
    });

    runV5OfflineReplay({
      snapshotDir: snapRoot, outDir: outA, shots: ['det_aurora'],
      width: W, height: H, scale: 1, aovs: ['beauty'], strictV5: true, repoRoot: REPO_ROOT,
    });
    runV5OfflineReplay({
      snapshotDir: snapRoot, outDir: outB, shots: ['det_aurora'],
      width: W, height: H, scale: 1, aovs: ['beauty'], strictV5: true, repoRoot: REPO_ROOT,
    });

    const hashA = sha256(fs.readFileSync(path.join(outA, 'det_aurora.beauty.png')));
    const hashB = sha256(fs.readFileSync(path.join(outB, 'det_aurora.beauty.png')));
    assert.equal(hashA, hashB, 'Living sky CPU replay must be bit-identical across runs');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
