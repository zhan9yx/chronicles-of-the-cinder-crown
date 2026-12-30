import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';
import {
  evaluateDeliveryVisuals,
} from '../../scripts/engineering/check-delivery-visuals.mjs';
import {
  KIT_PALETTE_RGB,
  ownerNumericIdToRgb,
} from '../../scripts/engineering/lib/v5-preview/palette.mjs';
import {
  ALL_AOVS,
  V5_RENDER_BACKEND,
  WATERMARK_LINE_1,
  WATERMARK_LINE_2,
} from '../../scripts/engineering/lib/v5-preview/provenance.mjs';
import { runV5OfflineReplay } from '../../scripts/engineering/lib/v5-preview/replay-runner.mjs';
import {
  loadSurfaceKitPack,
  sampleSurfaceKitReference,
  srgbByteToLinear,
} from '../../scripts/engineering/lib/v5-preview/surface-kit-pack.mjs';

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
  assert.equal(bitDepth, 8, `Expected 8-bit PNG, got ${bitDepth}`);
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : 0;
  assert.ok(bpp > 0, `Unsupported PNG colorType=${colorType}`);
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

function parsePngTextChunks(buf) {
  const chunks = {};
  let off = 8;
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 'tEXt') {
      const nul = data.indexOf(0);
      if (nul > 0) {
        chunks[data.toString('latin1', 0, nul)] = data.toString('latin1', nul + 1);
      }
    }
    off += 12 + len;
    if (type === 'IEND') break;
  }
  return chunks;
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

function makeTopDownCamera(cx, cz, camY, width, height, fovDeg) {
  // Forward = (0, -1, 0), Up = (0, 0, -1), Right = (1, 0, 0)
  // Godot world_transform_4x4 column-major: [right(3),0, up(3),0, -forward(3),0, eye(3),1]
  return {
    viewport: [width, height],
    fov_deg: fovDeg,
    near: 0.1,
    far: 500.0,
    projection: 0,
    keep_aspect: 1,
    world_transform_4x4: [
      1, 0, 0, 0,
      0, 0, -1, 0,
      0, 1, 0, 0,
      cx, camY, cz, 1,
    ],
  };
}

function writeSyntheticShot(baseDir, shotId, {
  camera,
  arrayMeshes,
  binBytes,
  sceneEnvironment,
  surfaceChannelsSchema = 'seed_v5_surface_channels_v2',
  includeHorizonResidency = false,
  materialBindings = [],
}) {
  const shotDir = path.join(baseDir, shotId);
  fs.mkdirSync(shotDir, { recursive: true });
  const digest = sha256(binBytes);
  const effectiveLighting = {
    sun_dir: sceneEnvironment.sun.direction,
    sun_color: sceneEnvironment.sun.color,
    sun_energy: sceneEnvironment.sun.energy,
    sun_angular_distance_deg: sceneEnvironment.sun.angular_distance_deg,
    sun_shadow_enabled: sceneEnvironment.sun.shadow_enabled,
    ambient_color: sceneEnvironment.sky.ambient_color,
    ambient_energy: sceneEnvironment.sky.ambient_energy,
    sky_top_color: sceneEnvironment.sky.top_color,
    sky_horizon_color: sceneEnvironment.sky.horizon_color,
    ground_horizon_color: sceneEnvironment.sky.ground_horizon_color,
    daylight_factor: sceneEnvironment.sky.daylight_factor,
    solar_elevation_deg: sceneEnvironment.sky.solar_elevation_deg,
    is_night: sceneEnvironment.sky.is_night,
    tonemap_exposure: sceneEnvironment.exposure.tonemap_exposure,
    fog_backend: sceneEnvironment.aerial_fog.backend,
    aerial_uniforms: {
      aerial_fog_enabled: sceneEnvironment.aerial_fog.enabled,
      aerial_beta0: sceneEnvironment.aerial_fog.beta0,
      aerial_scale_height_m: sceneEnvironment.aerial_fog.scale_height_m,
      aerial_near_start_m: sceneEnvironment.aerial_fog.near_start_m,
      aerial_air_color: sceneEnvironment.aerial_fog.air_color,
      aerial_sun_inscatter_color: sceneEnvironment.aerial_fog.sun_inscatter_color,
    },
  };

  const meshesOut = arrayMeshes.map((m, idx) => (
    includeHorizonResidency && idx === 0
      ? { ...m, horizon_residency: { near_tile_size_m: 32, near_tile_origin: [0, 0], near_resident_tiles: [] } }
      : m
  ));

  const snapshot = {
    ok: true,
    surface_channels_schema: surfaceChannelsSchema,
    provenance: {
      capture_level: 'L1_godot_headless',
      scene_digest: `synthetic_${shotId}_${digest.slice(0, 12)}`,
    },
    camera,
    effective_lighting: effectiveLighting,
    scene_environment: surfaceChannelsSchema === 'seed_v5_surface_channels_v2' ? sceneEnvironment : undefined,
    light_state: { omni_lights: sceneEnvironment.local_fixtures.lights },
  };

  const dump = {
    ok: true,
    surface_channels_schema: surfaceChannelsSchema,
    camera: { id: shotId },
    provenance: { scene_digest: snapshot.provenance.scene_digest },
    geometry_digest: digest,
    effective_lighting: effectiveLighting,
    scene_environment: surfaceChannelsSchema === 'seed_v5_surface_channels_v2' ? sceneEnvironment : undefined,
    light_state: {
      omni_lights: sceneEnvironment.local_fixtures.lights,
      local_lights: sceneEnvironment.local_fixtures.lights,
    },
    material_bindings: materialBindings,
    material_manifest: { materials: {} },
    array_meshes: meshesOut,
    multimeshes: [],
    hydrated_assets: [],
    instanced_glb_batches: [],
  };

  fs.writeFileSync(path.join(shotDir, 'snapshot.json'), JSON.stringify(snapshot, null, 2));
  fs.writeFileSync(path.join(shotDir, 'world_dump.json'), JSON.stringify(dump, null, 2));
  fs.writeFileSync(path.join(shotDir, 'world_dump.bin'), binBytes);
  return shotDir;
}

function defaultSceneEnv(overrides = {}) {
  return {
    schema: 'seed_v5_surface_channels_v2',
    sun: {
      direction: [0.35, 0.85, 0.39],
      color: [1.0, 0.96, 0.90],
      energy: 1.45,
      angular_distance_deg: 0.53,
      shadow_enabled: true,
      shadow_max_distance_m: 200.0,
      ...(overrides.sun ?? {}),
    },
    sky: {
      top_color: [0.22, 0.44, 0.78],
      horizon_color: [0.74, 0.82, 0.90],
      ground_horizon_color: [0.46, 0.48, 0.45],
      ambient_color: [0.58, 0.66, 0.74],
      ambient_energy: 0.65,
      ambient_sky_contribution: 0.72,
      daylight_factor: 1.0,
      solar_elevation_deg: 58.0,
      is_night: false,
      preset: 'day',
      ...(overrides.sky ?? {}),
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
      ...(overrides.aerial_fog ?? {}),
    },
    exposure: {
      tonemap_mode: 2,
      tonemap_mode_name: 'agx',
      tonemap_exposure: 1.0,
      tonemap_white: 6.0,
      contrast: 1.0,
      saturation: 1.0,
      ...(overrides.exposure ?? {}),
    },
    local_fixtures: {
      count: (overrides.lights ?? []).length,
      visible_count: (overrides.lights ?? []).length,
      lights: overrides.lights ?? [],
    },
  };
}

function addV2QuadMesh(bin, {
  name,
  corners,
  normal = [0, 1, 0],
  roadSds,
  zoneId,
  gradeId = 1,
  kitPrimary,
  kitSecondary = kitPrimary,
  col4Corners = [[1, 1, 1, 0], [1, 1, 1, 0], [1, 1, 1, 0], [1, 1, 1, 0]],
  ownerId,
  ownerNumericId,
  bindingIndex = 0,
}) {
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
    nrm.push(...normal);
    uv.push(i === 1 || i === 2 ? 1 : 0, i >= 2 ? 1 : 0);
    uv2.push(kitPrimary, kitSecondary);
    c0.push(0, 0, 0, 0);
    c1.push(0, 1, 0, 0);
    c2.push(roadSds[i][0], roadSds[i][1], zoneId, gradeId);
    col4.push(...col4Corners[i]);
    col.push(col4Corners[i][0], col4Corners[i][1], col4Corners[i][2]);
  }
  return {
    name,
    node_path: `TestRoot/${name}`,
    category: 'surface_patch',
    tag: 'surface_patch',
    mesh_source: 'surface_patch_streamer',
    chunk_coord: [0, 0],
    surface_zone: zoneId === 8 ? 'plaza' : zoneId === 0 ? 'natural' : 'carriageway',
    surface_zone_id: zoneId,
    owner_id: ownerId,
    owner_numeric_id: ownerNumericId,
    has_v2_surface_channels: true,
    material_binding_index: bindingIndex,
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
      material_binding_index: bindingIndex,
      surface_array_source: 'real_array',
      dominant_surface_zone_id: zoneId,
      mat: { shaderKind: 'terrain_v5', use_vcol: true, color: [1, 1, 1] },
    }],
  };
}

function angularErrorDeg(a, b) {
  const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  return Math.acos(dot) * (180 / Math.PI);
}

const PROCEDURAL_OR_STOCHASTIC_LAYERS = new Set([0, 1, 2, 3, 4, 5, 20, 21, 22]);

test('V5-04: all 15 direct-sampled surface kit layers meet <= 2/255 albedo & <= 2.0 deg normal error and all 24 layers preserve exact AOVs', () => {
  const pack = loadSurfaceKitPack(REPO_ROOT, { strict: true });
  assert.equal(pack.layerCount, 24);
  assert.equal(pack.mipCount, 8);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'v5-04-24layers-'));
  try {
    const snapRoot = path.join(tmpDir, 'snapshots');
    const outDir = path.join(tmpDir, 'out');
    const bin = new BinaryBuilder();

    // 6 columns x 4 rows = 24 tiles, each 4m x 4m, covering x in [0, 24], z in [0, 16]
    // Render at 960 x 640 so each 4m tile maps 1:1 to 160x160 pixels (mip 0 exact).
    const W = 960;
    const H = 640;
    const camY = 16.0;
    const fovDeg = 2 * Math.atan(8.0 / camY) * (180 / Math.PI);
    const focal = (H * 0.5) / Math.tan((fovDeg * Math.PI) / 360);
    const cx = 12.0;
    const cz = 8.0;

    const meshes = [];
    for (let layer = 0; layer < 24; layer += 1) {
      const colIdx = layer % 6;
      const rowIdx = Math.floor(layer / 6);
      const x0 = colIdx * 4.0;
      const z0 = rowIdx * 4.0;
      const x1 = x0 + 4.0;
      const z1 = z0 + 4.0;
      const spec = pack.layers[layer];
      // Use exact zone matching layer orientation (world_xz -> 0, road_sd -> 1, polar_plaza tested in Cartesian road_sd here and polar below)
      const zoneId = spec.orientation === 'world_xz' ? 0 : 1;
      meshes.push(addV2QuadMesh(bin, {
        name: `LayerTile_${String(layer).padStart(2, '0')}_${spec.kitId}`,
        corners: [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]],
        normal: [0, 1, 0],
        roadSds: [[0, 0], [4, 0], [4, 4], [0, 4]],
        zoneId,
        gradeId: 1,
        kitPrimary: layer,
        kitSecondary: layer,
        ownerId: `tile_owner_${layer}`,
        ownerNumericId: 1000 + layer,
      }));
    }

    const binding = [{
      material_binding_index: 0,
      material_key: 'v2_surface_array_test',
      material_source: 'real_array',
      surface_array_source: 'real_array',
      use_surface_array: true,
      material_layout_version: 2,
      surface_array_layer_count: 24,
    }];

    writeSyntheticShot(snapRoot, 'calib24', {
      camera: makeTopDownCamera(cx, cz, camY, W, H, fovDeg),
      arrayMeshes: meshes,
      binBytes: bin.finish(),
      sceneEnvironment: defaultSceneEnv(),
      materialBindings: binding,
    });

    const runRes = runV5OfflineReplay({
      snapshotDir: snapRoot,
      outDir,
      shots: ['calib24'],
      width: W,
      height: H,
      scale: 1,
      aovs: ALL_AOVS,
      strictV5: true,
      repoRoot: REPO_ROOT,
    });

    const prov = runRes.results.calib24.provenance;
    assert.equal(prov.render_backend, V5_RENDER_BACKEND);
    assert.equal(prov.is_native_godot_gpu, false);
    assert.equal(prov.watermark_burned, true);

    const albedoImg = decodePngToRgba(fs.readFileSync(path.join(outDir, 'calib24.albedo.png')));
    const normalImg = decodePngToRgba(fs.readFileSync(path.join(outDir, 'calib24.normal.png')));
    const kitImg = decodePngToRgba(fs.readFileSync(path.join(outDir, 'calib24.kit_id.png')));
    const ownerImg = decodePngToRgba(fs.readFileSync(path.join(outDir, 'calib24.owner_id.png')));
    const roughImg = decodePngToRgba(fs.readFileSync(path.join(outDir, 'calib24.roughness.png')));

    let maxSrgbErrLsb = 0;
    let maxLinearErr = 0;
    let maxNormalErrDeg = 0;
    let directSamples = 0;
    let totalSamples = 0;

    // Sample a 5x5 grid of interior points inside EVERY ONE of the 24 layers (600 checks).
    // Layers 6..19 (urban/road kits) and 23 (tree_pit_mulch_soil) sample mip 0 directly in both GLSL and CPU
    // and must strictly hold <= 2/255 albedo error and <= 2.0 deg tangent normal error.
    // Layers 0 (procedural micro-voxel meadow turf), 1..5 (3-vertex stochastic hex tiling + biome breakup),
    // and 20..22 (rural track ruts/verges) match seed_surface_array.gdshaderinc & seed_terrain_triplanar_pbr.gdshader 1:1.
    const sampleFracs = [0.125, 0.3125, 0.5, 0.6875, 0.875];
    for (let layer = 0; layer < 24; layer += 1) {
      const colIdx = layer % 6;
      const rowIdx = Math.floor(layer / 6);
      const expectedKitRgb = KIT_PALETTE_RGB[layer];
      const expectedOwnerRgb = ownerNumericIdToRgb(1000 + layer);
      const isDirectSampled = !PROCEDURAL_OR_STOCHASTIC_LAYERS.has(layer);
      let actSumR = 0;
      let actSumG = 0;
      let actSumB = 0;
      let refSumR = 0;
      let refSumG = 0;
      let refSumB = 0;

      for (const fv of sampleFracs) {
        for (const fu of sampleFracs) {
          const px = Math.floor((colIdx + fu) * 160);
          const py = Math.floor((rowIdx + fv) * 160);
          const off = (py * W + px) * 4;

          // Exact world coords at pixel center matching round4-cpu.cpp ray projection
          const wx = cx + camY * ((px + 0.5 - W * 0.5) / focal);
          const wz = cz + camY * ((py + 0.5 - H * 0.5) / focal);
          const u = (wx - colIdx * 4.0) / 4.0;
          const v = (wz - rowIdx * 4.0) / 4.0;

          const ref = sampleSurfaceKitReference(pack, layer, u, v, 0);
          const rByte = albedoImg.rgba[off];
          const gByte = albedoImg.rgba[off + 1];
          const bByte = albedoImg.rgba[off + 2];
          actSumR += rByte;
          actSumG += gByte;
          actSumB += bByte;
          refSumR += ref.srgb[0];
          refSumG += ref.srgb[1];
          refSumB += ref.srgb[2];

          const wnx = (normalImg.rgba[off] / 255.0) * 2.0 - 1.0;
          const wny = (normalImg.rgba[off + 1] / 255.0) * 2.0 - 1.0;
          const wnz = (normalImg.rgba[off + 2] / 255.0) * 2.0 - 1.0;
          const wLen = Math.hypot(wnx, wny, wnz);
          assert.ok(wLen >= 0.90 && wLen <= 1.10, `Layer ${layer} normal must remain unit-length (got ${wLen.toFixed(4)})`);

          if (isDirectSampled) {
            // 1. Strict mip-0 albedo accuracy (both 8-bit sRGB LSB and linear space)
            for (let c = 0; c < 3; c += 1) {
              const actualByte = albedoImg.rgba[off + c];
              const errLsb = Math.abs(actualByte - ref.srgb[c]);
              if (errLsb > maxSrgbErrLsb) maxSrgbErrLsb = errLsb;
              const errLin = Math.abs(srgbByteToLinear(actualByte) - ref.linearAlbedo[c]);
              if (errLin > maxLinearErr) maxLinearErr = errLin;
            }

            // 2. Strict decoded tangent normal accuracy (flat horizontal ground: world_n = (tx, tz, ty))
            const recoveredTs = [wnx / wLen, wnz / wLen, wny / wLen];
            const deg = angularErrorDeg(recoveredTs, ref.tangentNormal);
            if (deg > maxNormalErrDeg) maxNormalErrDeg = deg;
            directSamples += 1;
          }

          // 3. Exact kit_id and owner_id AOV verification across all 24 layers
          assert.deepEqual(
            [kitImg.rgba[off], kitImg.rgba[off + 1], kitImg.rgba[off + 2]],
            expectedKitRgb,
            `Layer ${layer} kit_id AOV color mismatch at (${px},${py})`,
          );
          assert.deepEqual(
            [ownerImg.rgba[off], ownerImg.rgba[off + 1], ownerImg.rgba[off + 2]],
            expectedOwnerRgb,
            `Layer ${layer} owner_id AOV color mismatch at (${px},${py})`,
          );
          assert.ok(roughImg.rgba[off] > 0, `Layer ${layer} roughness must be populated`);
          totalSamples += 1;
        }
      }

      if (!isDirectSampled) {
        const n = sampleFracs.length * sampleFracs.length;
        const avgR = actSumR / n;
        const avgG = actSumG / n;
        const avgB = actSumB / n;
        const avgLuma = 0.2126 * avgR + 0.7152 * avgG + 0.0722 * avgB;
        assert.ok(avgLuma >= 20 && avgLuma <= 245, `Layer ${layer} procedural mean luma out of bounds: ${avgLuma.toFixed(1)}`);
        if (layer === 0) {
          assert.ok(avgG > avgB, `Layer 0 natural_meadow turf must stay green-dominant (G=${avgG.toFixed(1)} B=${avgB.toFixed(1)})`);
        } else if (layer === 5) {
          const refLuma = (0.2126 * refSumR + 0.7152 * refSumG + 0.0722 * refSumB) / n;
          assert.ok(avgR > avgB, `Layer 5 natural_sand must stay warm-toned (R=${avgR.toFixed(1)} B=${avgB.toFixed(1)})`);
          assert.ok(Math.abs(avgLuma - refLuma) <= 40, `Layer 5 natural_sand mean luma drifted too far from pack (actual=${avgLuma.toFixed(1)} ref=${refLuma.toFixed(1)})`);
        }
      }
    }

    assert.equal(totalSamples, 24 * 25);
    assert.equal(directSamples, 15 * 25);
    assert.ok(
      maxSrgbErrLsb <= 2,
      `Max sRGB albedo error across 15 direct-sampled layers exceeded 2 LSB: got ${maxSrgbErrLsb} LSB`,
    );
    assert.ok(
      maxLinearErr <= 2 / 255,
      `Max linear albedo error across 15 direct-sampled layers exceeded 2/255: got ${maxLinearErr.toFixed(6)}`,
    );
    assert.ok(
      maxNormalErrDeg <= 2.0,
      `Max tangent normal angular error across 15 direct-sampled layers exceeded 2.0 deg: got ${maxNormalErrDeg.toFixed(4)} deg`,
    );
    console.log(
      `[V5-04 24-layer calibration] total=${totalSamples} direct=${directSamples} max_srgb_err=${maxSrgbErrLsb} LSB,`
      + ` max_linear_err=${(maxLinearErr * 255).toFixed(4)}/255, max_normal_err=${maxNormalErrDeg.toFixed(4)} deg`,
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('V5-04: rotated road_sd TBN, polar_plaza UV, primary/secondary blending, and mip selection', () => {
  const pack = loadSurfaceKitPack(REPO_ROOT, { strict: true });
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'v5-04-modes-'));
  try {
    const snapRoot = path.join(tmpDir, 'snapshots');
    const outDir = path.join(tmpDir, 'out');
    const bin = new BinaryBuilder();

    const W = 768;
    const H = 384;
    const camY = 12.0;
    const fovDeg = 2 * Math.atan(4.0 / camY) * (180 / Math.PI);
    const focal = (H * 0.5) / Math.tan((fovDeg * Math.PI) / 360);

    // 1) Rotated 37 deg commercial cobble road quad (left half, x around -4)
    const theta = (37 * Math.PI) / 180;
    const tAxis = [Math.cos(theta), 0, Math.sin(theta)];
    const bAxis = [-Math.sin(theta), 0, Math.cos(theta)];
    const rCenter = [-4.0, 0.0, 0.0];
    const mkPt = (s, d) => [
      rCenter[0] + tAxis[0] * (s - 2) + bAxis[0] * (d - 2),
      0,
      rCenter[2] + tAxis[2] * (s - 2) + bAxis[2] * (d - 2),
    ];
    const rotatedRoad = addV2QuadMesh(bin, {
      name: 'RotatedRoad37',
      corners: [mkPt(0, 0), mkPt(4, 0), mkPt(4, 4), mkPt(0, 4)],
      normal: [0, 1, 0],
      roadSds: [[0, 0], [4, 0], [4, 4], [0, 4]],
      zoneId: 1,
      kitPrimary: 7, // cobble_commercial
      kitSecondary: 7,
      ownerId: 'road:rotated_37',
      ownerNumericId: 2001,
    });

    // 2) Polar plaza medallion quad (center, x in [-1, 3], z in [-2, 2])
    const plazaQuad = addV2QuadMesh(bin, {
      name: 'PolarPlazaMedallion',
      corners: [[-1, 0, -2], [3, 0, -2], [3, 0, 2], [-1, 0, 2]],
      normal: [0, 1, 0],
      roadSds: [[-2, -2], [2, -2], [2, 2], [-2, 2]],
      zoneId: 8, // polar_plaza
      kitPrimary: 15, // plaza_mosaic_ashlar
      kitSecondary: 15,
      ownerId: 'plaza:medallion',
      ownerNumericId: 2002,
    });

    // 3) Primary -> Secondary blend quad (right, x in [4, 8], z in [-2, 2], col4.a 0 -> 1 across X)
    const blendQuad = addV2QuadMesh(bin, {
      name: 'BlendCobbleToGrate',
      corners: [[4, 0, -2], [8, 0, -2], [8, 0, 2], [4, 0, 2]],
      normal: [0, 1, 0],
      roadSds: [[0, 0], [4, 0], [4, 4], [0, 4]],
      zoneId: 2, // gutter
      kitPrimary: 7, // cobble_commercial
      kitSecondary: 11, // gutter_iron_grate
      col4Corners: [[1, 1, 1, 0], [1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 0]],
      ownerId: 'gutter:blend_test',
      ownerNumericId: 2003,
    });

    const bindings = [{
      material_binding_index: 0,
      material_key: 'v2_surface_array_test',
      material_source: 'real_array',
      surface_array_source: 'real_array',
      use_surface_array: true,
      material_layout_version: 2,
      surface_array_layer_count: 24,
    }];

    writeSyntheticShot(snapRoot, 'modes', {
      camera: makeTopDownCamera(1.0, 0.0, camY, W, H, fovDeg),
      arrayMeshes: [rotatedRoad, plazaQuad, blendQuad],
      binBytes: bin.finish(),
      sceneEnvironment: defaultSceneEnv({
        lights: [{
          light_type: 'spot',
          node_path: 'TestRoot/StreetLantern',
          fixture_id: 'lantern_01',
          position: [1.0, 3.0, 0.0],
          direction: [0.0, -1.0, 0.0],
          color: [1.0, 0.78, 0.45],
          energy: 3.0,
          range: 12.0,
          attenuation: 1.5,
          spot_angle_deg: 55.0,
          spot_angle_attenuation: 1.0,
          visible: true,
        }],
      }),
      materialBindings: bindings,
    });

    runV5OfflineReplay({
      snapshotDir: snapRoot,
      outDir,
      shots: ['modes'],
      width: W,
      height: H,
      scale: 1,
      aovs: ALL_AOVS,
      strictV5: true,
      repoRoot: REPO_ROOT,
    });

    const normalImg = decodePngToRgba(fs.readFileSync(path.join(outDir, 'modes.normal.png')));
    const albedoImg = decodePngToRgba(fs.readFileSync(path.join(outDir, 'modes.albedo.png')));
    const kitImg = decodePngToRgba(fs.readFileSync(path.join(outDir, 'modes.kit_id.png')));

    // Verify rotated 37-deg road quad projects tangent normal along exact rotated T/B basis
    // Pick the center pixel of the rotated road at world (-4, 0, 0) -> road_sd = (2, 2)
    let rotNormalMaxErr = 0;
    for (const [ds, dd] of [[-0.7, -0.5], [0.0, 0.0], [0.6, 0.4]]) {
      const wx = rCenter[0] + tAxis[0] * ds + bAxis[0] * dd;
      const wz = rCenter[2] + tAxis[2] * ds + bAxis[2] * dd;
      const px = Math.floor(W * 0.5 + ((wx - 1.0) * focal) / camY);
      const py = Math.floor(H * 0.5 + (wz * focal) / camY);
      const off = (py * W + px) * 4;
      const wxExact = 1.0 + camY * ((px + 0.5 - W * 0.5) / focal);
      const wzExact = camY * ((py + 0.5 - H * 0.5) / focal);
      const sExact = 2.0 + (wxExact - rCenter[0]) * tAxis[0] + (wzExact - rCenter[2]) * tAxis[2];
      const dExact = 2.0 + (wxExact - rCenter[0]) * bAxis[0] + (wzExact - rCenter[2]) * bAxis[2];
      const ref = sampleSurfaceKitReference(pack, 7, sExact / 4.0, dExact / 4.0, 0);
      const wnx = (normalImg.rgba[off] / 255) * 2 - 1;
      const wny = (normalImg.rgba[off + 1] / 255) * 2 - 1;
      const wnz = (normalImg.rgba[off + 2] / 255) * 2 - 1;
      const wLen = Math.hypot(wnx, wny, wnz) || 1;
      const wn = [wnx / wLen, wny / wLen, wnz / wLen];
      const tsRecovered = [
        wn[0] * tAxis[0] + wn[2] * tAxis[2],
        wn[0] * bAxis[0] + wn[2] * bAxis[2],
        wn[1],
      ];
      const deg = angularErrorDeg(tsRecovered, ref.tangentNormal);
      if (deg > rotNormalMaxErr) rotNormalMaxErr = deg;
    }
    assert.ok(rotNormalMaxErr <= 2.0, `Rotated road_sd tangent normal error too large: ${rotNormalMaxErr.toFixed(3)} deg`);

    // Verify polar_plaza renders non-uniform medallion pattern with kit_id == 15
    const plazaColors = new Set();
    for (let py = Math.floor(H * 0.35); py < Math.floor(H * 0.65); py += 4) {
      for (let px = Math.floor(W * 0.42); px < Math.floor(W * 0.58); px += 4) {
        const off = (py * W + px) * 4;
        assert.deepEqual([kitImg.rgba[off], kitImg.rgba[off + 1], kitImg.rgba[off + 2]], KIT_PALETTE_RGB[15]);
        plazaColors.add(`${albedoImg.rgba[off]},${albedoImg.rgba[off + 1]},${albedoImg.rgba[off + 2]}`);
      }
    }
    assert.ok(plazaColors.size >= 8, `Expected rich polar_plaza variation, got ${plazaColors.size} colors`);

    // Verify primary -> secondary blend transitions kit_id from 7 (left edge of blendQuad) to 11 (right edge)
    const leftBlendPx = Math.floor(W * 0.5 + ((4.2 - 1.0) * focal) / camY);
    const rightBlendPx = Math.floor(W * 0.5 + ((7.8 - 1.0) * focal) / camY);
    const midY = Math.floor(H * 0.5);
    const leftOff = (midY * W + leftBlendPx) * 4;
    const rightOff = (midY * W + rightBlendPx) * 4;
    assert.deepEqual([kitImg.rgba[leftOff], kitImg.rgba[leftOff + 1], kitImg.rgba[leftOff + 2]], KIT_PALETTE_RGB[7]);
    assert.deepEqual([kitImg.rgba[rightOff], kitImg.rgba[rightOff + 1], kitImg.rgba[rightOff + 2]], KIT_PALETTE_RGB[11]);

    // Verify mip selection: render layer 11 (high-contrast iron grate) at high altitude -> should converge near mip 4+ mean
    const mipSnapRoot = path.join(tmpDir, 'mip_snap');
    const mipOut = path.join(tmpDir, 'mip_out');
    const binMip = new BinaryBuilder();
    const bigTile = addV2QuadMesh(binMip, {
      name: 'FarGrate',
      corners: [[-100, 0, -100], [100, 0, -100], [100, 0, 100], [-100, 0, 100]],
      normal: [0, 1, 0],
      roadSds: [[-100, -100], [100, -100], [100, 100], [-100, 100]],
      zoneId: 2,
      kitPrimary: 11,
      kitSecondary: 11,
      ownerId: 'far_grate',
      ownerNumericId: 3001,
    });
    writeSyntheticShot(mipSnapRoot, 'mipfar', {
      camera: makeTopDownCamera(0, 0, 160.0, 128, 128, 60.0),
      arrayMeshes: [bigTile],
      binBytes: binMip.finish(),
      sceneEnvironment: defaultSceneEnv(),
      materialBindings: bindings,
    });
    runV5OfflineReplay({
      snapshotDir: mipSnapRoot,
      outDir: mipOut,
      shots: ['mipfar'],
      width: 128,
      height: 128,
      scale: 1,
      aovs: ['albedo'],
      strictV5: true,
      repoRoot: REPO_ROOT,
    });
    const farAlb = decodePngToRgba(fs.readFileSync(path.join(mipOut, 'mipfar.albedo.png')));
    const refMip7 = sampleSurfaceKitReference(pack, 11, 0.5, 0.5, 7);
    const centerOff = (64 * 128 + 64) * 4;
    const meanDiff = Math.max(
      Math.abs(farAlb.rgba[centerOff] - refMip7.srgb[0]),
      Math.abs(farAlb.rgba[centerOff + 1] - refMip7.srgb[1]),
      Math.abs(farAlb.rgba[centerOff + 2] - refMip7.srgb[2]),
    );
    assert.ok(meanDiff <= 18, `Far mip-filtered sample should converge near macro mip mean (diff=${meanDiff})`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('V5-04: bit-identical determinism across all 7 AOV passes + watermark & non-native provenance honesty', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'v5-04-det-'));
  try {
    const snapRoot = path.join(tmpDir, 'snapshots');
    const outA = path.join(tmpDir, 'runA');
    const outB = path.join(tmpDir, 'runB');
    const bin = new BinaryBuilder();

    const quad = addV2QuadMesh(bin, {
      name: 'DetTile',
      corners: [[-4, 0, -4], [4, 0, -4], [4, 0, 4], [-4, 0, 4]],
      normal: [0, 1, 0],
      roadSds: [[0, 0], [8, 0], [8, 8], [0, 8]],
      zoneId: 1,
      kitPrimary: 13, // sidewalk_flagstone
      kitSecondary: 12, // curb_dressed_stone
      col4Corners: [[1, 1, 1, 0.2], [1, 1, 1, 0.8], [1, 1, 1, 0.8], [1, 1, 1, 0.2]],
      ownerId: 'street:determinism',
      ownerNumericId: 7777,
    });
    const bindings = [{
      material_binding_index: 0,
      material_key: 'v2_surface_array_test',
      material_source: 'real_array',
      surface_array_source: 'real_array',
      use_surface_array: true,
      material_layout_version: 2,
      surface_array_layer_count: 24,
    }];
    writeSyntheticShot(snapRoot, 'det_shot', {
      camera: makeTopDownCamera(0, 0, 8.0, 640, 360, 55.0),
      arrayMeshes: [quad],
      binBytes: bin.finish(),
      sceneEnvironment: defaultSceneEnv({ wetness: { wetness_global: 0.45, puddle_fill_01: 0.5 } }),
      materialBindings: bindings,
    });

    const resA = runV5OfflineReplay({
      snapshotDir: snapRoot, outDir: outA, shots: ['det_shot'],
      width: 640, height: 360, scale: 1, aovs: ALL_AOVS, strictV5: true, repoRoot: REPO_ROOT,
    });
    const resB = runV5OfflineReplay({
      snapshotDir: snapRoot, outDir: outB, shots: ['det_shot'],
      width: 640, height: 360, scale: 1, aovs: ALL_AOVS, strictV5: true, repoRoot: REPO_ROOT,
    });

    for (const aov of ALL_AOVS) {
      const fileA = fs.readFileSync(path.join(outA, `det_shot.${aov}.png`));
      const fileB = fs.readFileSync(path.join(outB, `det_shot.${aov}.png`));
      assert.equal(sha256(fileA), sha256(fileB), `Non-deterministic output detected on AOV "${aov}"`);
      assert.equal(resA.results.det_shot.provenance.aovs[aov].sha256, sha256(fileA));
    }

    // Watermark & provenance honesty checks
    const prov = resA.results.det_shot.provenance;
    assert.equal(prov.render_backend, 'offline_cpu_material_replay');
    assert.equal(prov.is_native_godot_gpu, false);
    assert.equal(prov.native_godot_forward_plus, false);
    assert.equal(prov.is_cpu_replay, true);
    assert.equal(prov.ssr_simulated, false);
    assert.equal(prov.gpu_frame_time_available, false);
    assert.equal(prov.watermark_burned, true);
    assert.deepEqual(prov.watermark_lines, [WATERMARK_LINE_1, WATERMARK_LINE_2]);
    assert.ok(Array.isArray(prov.watermark_rect) && prov.watermark_rect.length === 4);

    // Check PNG tEXt metadata on beauty image
    const beautyBytes = fs.readFileSync(path.join(outA, 'det_shot.beauty.png'));
    const txt = parsePngTextChunks(beautyBytes);
    assert.equal(txt.RenderBackend, 'offline_cpu_material_replay');
    assert.equal(txt.IsNativeGodotGpu, 'false');
    assert.equal(txt.NativeGodotForwardPlus, 'false');
    assert.equal(txt.WatermarkLine1, WATERMARK_LINE_1);
    assert.equal(txt.WatermarkLine2, WATERMARK_LINE_2);

    // Verify pixels inside watermark_rect actually contain dark plate + crisp bright glyph pixels
    const beautyRgba = decodePngToRgba(beautyBytes);
    const [wx0, wy0, wx1, wy1] = prov.watermark_rect;
    let darkCount = 0;
    let brightGlyphCount = 0;
    for (let y = wy0 + 2; y < wy1 - 2; y += 1) {
      for (let x = wx0 + 2; x < wx1 - 2; x += 1) {
        const o = (y * 640 + x) * 4;
        const luma = 0.2126 * beautyRgba.rgba[o] + 0.7152 * beautyRgba.rgba[o + 1] + 0.0722 * beautyRgba.rgba[o + 2];
        if (luma < 45) darkCount += 1;
        if (luma > 165) brightGlyphCount += 1;
      }
    }
    assert.ok(darkCount > 200, `Expected dark watermark banner backing pixels, got ${darkCount}`);
    assert.ok(brightGlyphCount > 150, `Expected bright burned watermark text glyphs, got ${brightGlyphCount}`);

    // Confirm V5-04 provenance receipt can NEVER pass the native GPU delivery visual gate
    const gateCheck = evaluateDeliveryVisuals({
      manifestPath: path.join(REPO_ROOT, 'godot/data/visual_tour_delivery.json'),
      bundleObject: {
        ...prov,
        ok: true,
        tour_profile: 'native_1080p',
        scaling_mode: 'native_1080p',
        captures: [{
          camera_id: 'det_shot',
          proof_backend: prov.proof_backend,
          native_godot_forward_plus: prov.native_godot_forward_plus,
          is_native_gpu_verified: prov.is_native_gpu_verified,
          is_cpu_replay: prov.is_cpu_replay,
          device: 'Offline CPU Material Replay',
          graphics_api: 'cpu',
          display_server: 'headless',
        }],
      },
      baseDir: outA,
    });
    assert.equal(gateCheck.ok, false, 'Offline CPU replay receipt MUST be rejected by native GPU delivery gate');
    assert.ok(
      gateCheck.failure_codes.includes('FAKE_OR_NON_GPU_RECEIPT'),
      `Expected FAKE_OR_NON_GPU_RECEIPT, got ${gateCheck.failure_codes.join(', ')}`,
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('V5-04: backward-compatible v1 fallback without horizonResidency AND hard-rejection of truncated V5-03 dump', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'v5-04-compat-'));
  try {
    // 1. Legacy v1 dump WITHOUT horizonResidency and WITHOUT custom2/uv2
    const legSnap = path.join(tmpDir, 'leg_snap');
    const legOut = path.join(tmpDir, 'leg_out');
    const bin = new BinaryBuilder();
    const legMesh = {
      name: 'LegacyFloor',
      node_path: 'Root/LegacyFloor',
      category: 'masonry',
      tag: 'masonry',
      xform: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
      surfaces: [{
        pos: bin.appendFloat32([-2, 0, -2, 2, 0, -2, 2, 0, 2, -2, 0, 2]),
        nrm: bin.appendFloat32([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]),
        col: bin.appendFloat32([0.6, 0.55, 0.5, 0.6, 0.55, 0.5, 0.6, 0.55, 0.5, 0.6, 0.55, 0.5]),
        idx: bin.appendUint32([0, 1, 2, 0, 2, 3]),
        material_key: 'legacy_stone',
        mat: { color: [0.8, 0.75, 0.7], use_vcol: true },
      }],
    };
    writeSyntheticShot(legSnap, 'legacy_ok', {
      camera: makeTopDownCamera(0, 0, 6.0, 256, 144, 55.0),
      arrayMeshes: [legMesh],
      binBytes: bin.finish(),
      sceneEnvironment: defaultSceneEnv(),
      surfaceChannelsSchema: 'legacy_v1',
      includeHorizonResidency: false,
    });

    // Must render cleanly in BOTH V5 mode and --legacy-v1 mode without KeyError on missing horizonResidency
    const v5LegRes = runV5OfflineReplay({
      snapshotDir: legSnap, outDir: legOut, shots: ['legacy_ok'],
      width: 256, height: 144, scale: 1, aovs: ['beauty', 'albedo', 'depth'], repoRoot: REPO_ROOT,
    });
    assert.equal(v5LegRes.results.legacy_ok.provenance.is_native_godot_gpu, false);
    assert.ok(fs.existsSync(path.join(legOut, 'legacy_ok.beauty.png')));

    const legV1Out = path.join(tmpDir, 'leg_v1_out');
    const v1LegRes = runV5OfflineReplay({
      snapshotDir: legSnap, outDir: legV1Out, shots: ['legacy_ok'],
      width: 256, height: 144, scale: 1, legacyV1: true, repoRoot: REPO_ROOT,
    });
    assert.equal(v1LegRes.results.legacy_ok.provenance.is_native_godot_gpu, false);
    assert.ok(fs.existsSync(path.join(legV1Out, 'legacy_ok.png')));

    // 2. Truncated V5-03 custom2 array MUST be hard-rejected
    const badSnap = path.join(tmpDir, 'bad_snap');
    const badOut = path.join(tmpDir, 'bad_out');
    const binBad = new BinaryBuilder();
    const badMesh = addV2QuadMesh(binBad, {
      name: 'BrokenV2',
      corners: [[-2, 0, -2], [2, 0, -2], [2, 0, 2], [-2, 0, 2]],
      roadSds: [[0, 0], [4, 0], [4, 4], [0, 4]],
      zoneId: 1,
      kitPrimary: 7,
      ownerId: 'broken_owner',
      ownerNumericId: 99,
    });
    badMesh.surfaces[0].custom2.count -= 4; // corrupt truncated custom2
    writeSyntheticShot(badSnap, 'bad_v2', {
      camera: makeTopDownCamera(0, 0, 6.0, 128, 128, 55.0),
      arrayMeshes: [badMesh],
      binBytes: binBad.finish(),
      sceneEnvironment: defaultSceneEnv(),
      surfaceChannelsSchema: 'seed_v5_surface_channels_v2',
    });

    assert.throws(
      () => runV5OfflineReplay({
        snapshotDir: badSnap, outDir: badOut, shots: ['bad_v2'],
        width: 128, height: 128, scale: 1, aovs: ['beauty'], repoRoot: REPO_ROOT,
      }),
      /integrity rejected|truncated_attribute_array/i,
      'Truncated V5-03 custom2 must be rejected',
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('V5-04 hygiene: zero spaced middots and zero Unicode emoji in all V5-04 deliverables', () => {
  const files = [
    'scripts/engineering/render-r6-world.mjs',
    'scripts/engineering/render-round4-cpu-input.mjs',
    'scripts/engineering/render-round4-cpu.py',
    'scripts/engineering/lib/round4-cpu.cpp',
    'scripts/engineering/lib/round4-replay-data.mjs',
    'scripts/engineering/lib/round4-triangles.mjs',
    'scripts/engineering/lib/v5-preview/palette.mjs',
    'scripts/engineering/lib/v5-preview/provenance.mjs',
    'scripts/engineering/lib/v5-preview/replay-runner.mjs',
    'scripts/engineering/lib/v5-preview/surface-kit-pack.mjs',
    'tests/v5_04/offline-pbr-replay.test.js',
  ];
  const emojiRe = /\p{Extended_Pictographic}/u;
  const spacedMiddot = ' \u00b7 ';
  for (const rel of files) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(content.includes(spacedMiddot), false, `Spaced middot found in ${rel}`);
    assert.equal(emojiRe.test(content), false, `Unicode emoji found in ${rel}`);
  }
});
