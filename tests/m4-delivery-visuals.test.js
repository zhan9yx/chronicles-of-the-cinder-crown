import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  EMPTY_SHA256,
  ZERO_SHA256,
  PNG_MAGIC,
  sha256Buffer,
  evaluateV07VisualReceipts,
  runSelfCheck as runV07SelfCheck,
} from '../scripts/engineering/check-v07-visual-receipts.mjs';

import {
  SCHEMA_VERSION,
  TRACK_NATIVE_1080P,
  TRACK_DEFAULT_SCALING,
  REQUIRED_LANDFORM_FAMILIES,
  REQUIRED_CAPITALS,
  REQUIRED_SPECIALTY_DOMAINS,
  REQUIRED_PROVENANCE_SPECS,
  loadDeliveryManifest,
  evaluateDeliveryVisuals,
  createSyntheticPngBuffer,
  runSelfCheck as runDeliverySelfCheck,
} from '../scripts/engineering/check-delivery-visuals.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const DELIVERY_GATE_CLI = path.join(REPO_ROOT, 'scripts/engineering/check-delivery-visuals.mjs');
const V07_GATE_CLI = path.join(REPO_ROOT, 'scripts/engineering/check-v07-visual-receipts.mjs');
const MANIFEST_PATH = path.join(REPO_ROOT, 'godot/data/visual_tour_delivery.json');

function buildFullTrackFixture(dir, manifest, options = {}) {
  const trackProfile = options.profile || TRACK_NATIVE_1080P;
  const isNative = trackProfile === TRACK_NATIVE_1080P;
  const viewport = options.viewport || (isNative ? [1920, 1080] : [2560, 1440]);
  const internalRes = options.internal_resolution || [1920, 1080];
  const device = options.device ?? 'NVIDIA GeForce RTX 4060';
  const driver = options.driver ?? 'vulkan 1.3.280';
  const renderer = options.renderer ?? 'forward_plus';
  const graphicsApi = options.graphics_api ?? 'vulkan';
  const displayServer = options.display_server ?? 'Windows';
  const proofBackend = options.proof_backend ?? 'godot_native_forward_plus';
  const nativeFp = options.native_godot_forward_plus ?? true;
  const nativeVerified = options.is_native_gpu_verified ?? true;
  const isMock = options.is_mock_test ?? false;
  const isCpuReplay = options.is_cpu_replay ?? false;
  const useBlueprintShortMetricKeys = Boolean(options.useBlueprintShortMetricKeys);

  fs.mkdirSync(dir, { recursive: true });

  const makeShot = (shotId, camPos, camLook, fovDeg, weather, timeH, preset, condId, extra = {}) => {
    const pngName = `${shotId}.png`;
    const pngPath = path.join(dir, pngName);
    const pngBuf = createSyntheticPngBuffer(16, 9, `${trackProfile}:${shotId}:${options.pngSeed || 'v1'}`);
    fs.writeFileSync(pngPath, pngBuf);
    const sha = sha256Buffer(pngBuf);

    const shot = {
      schema_version: 'seed_native_visual_receipt_v1',
      delivery_contract_version: manifest.contract_id,
      camera_id: shotId,
      commit: 'ba19280385d64f9e1584fd01d600e5329c53e127',
      build_hash: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
      asset_manifest_hash: 'fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210',
      device,
      driver,
      renderer,
      graphics_api: graphicsApi,
      display_server: displayServer,
      proof_backend: proofBackend,
      native_godot_forward_plus: nativeFp,
      is_native_gpu_verified: nativeVerified,
      is_mock_test: isMock,
      is_cpu_replay: isCpuReplay,
      viewport,
      internal_resolution: internalRes,
      scaling_mode: trackProfile,
      tour_profile: trackProfile,
      scaling_details: {
        tour_profile: trackProfile,
        bypass_hidpi_scaling: isNative,
        hidpi_cap_active: !isNative,
        scaling_3d_scale: isNative ? 1.0 : Number((internalRes[1] / viewport[1]).toFixed(4)),
      },
      world_seed: manifest.world_seed,
      camera: {
        id: shotId,
        pos: [...camPos],
        look_at: [...camLook],
        fov_deg: fovDeg,
      },
      weather,
      time: timeH,
      resolved_lighting: {
        condition_id: condId || 'specialty',
        lighting_preset: preset,
        sun_elevation_deg: condId === 'noon_clear' ? 55.0 : condId === 'dusk' ? 14.0 : 34.0,
        sun_energy: condId === 'night' ? 0.0 : 2.35,
        sun_shadow_enabled: true,
        contact_shadows_enabled: true,
        ssao_enabled: true,
        v7_style_override_active: false,
      },
      visual_metrics: {
        brightness: condId === 'overcast' ? 0.45 : condId === 'night' ? 0.16 : 0.56,
        contrast: 0.21,
        contrast_ratio: 3.6,
        blown_out_ratio: 0.003,
        crushed_black_ratio: 0.004,
        contact_shadow_score: 0.80,
        readability_score: 0.90,
        material_separation_score: 0.86,
        completeness_score: 0.995,
        void_pixel_ratio: 0.0,
      },
      material_layout_version: 'seed_material_layout_v07',
      resident_tiles: { total: 26, terrain_loaded_tiles: 18, surface_patch_resident: 8 },
      geometry: { draw_calls: 440, primitives: 405000 },
      active_lights: { directional: condId === 'night' ? 0 : 1, fixture_active: condId === 'night' ? 20 : 4, total: 20 },
      screenshot_sha256: sha,
      image_sha256: sha,
      image_filename: pngName,
      image_path: pngPath,
      post_draw_verified: true,
      streaming_readiness: { wait_frames: 6, history_frames: 12, timed_out: false },
      ...extra,
    };

    if (useBlueprintShortMetricKeys) {
      shot.cpu_frame = { median: 5.5, p95: 7.2, sample_count: 12 };
      shot.gpu_frame = { median: 10.4, p95: 13.0, sample_count: 12, verified: true };
      shot.vram = 2512.5;
    } else {
      shot.cpu_frame_ms = { median: 5.5, p95: 7.2, sample_count: 12 };
      shot.gpu_frame_ms = { median: 10.4, p95: 13.0, sample_count: 12, verified: true };
      shot.vram_mb = 2512.5;
    }

    return shot;
  };

  const captures = [];
  for (const cam of manifest.cameras) {
    for (const cond of manifest.conditions) {
      const shotId = `${cam.id}__${cond.id}`;
      captures.push(
        makeShot(
          shotId,
          cam.pos,
          cam.look_at,
          cam.fov_deg,
          cond.weather_id,
          cond.time_of_day_hours,
          cond.lighting_preset,
          cond.id,
          {
            tour_camera_id: cam.id,
            base_camera_id: cam.id,
            condition_id: cond.id,
            region: cam.region,
            independent_pass_required: Boolean(cond.independentPassRequired),
          }
        )
      );
    }
  }

  const specialtyShots = [
    ...REQUIRED_LANDFORM_FAMILIES.map((lf, idx) =>
      makeShot(`spec_landform_${lf}`, [120 + idx * 50, 50, -340], [140 + idx * 50, 38, -400], 64, 'clear', 12.0, 'day_clear', '', {
        shot_kind: 'specialty',
        landform_family: lf,
      })
    ),
    ...REQUIRED_CAPITALS.map((cap, idx) =>
      makeShot(`spec_capital_${cap}`, [220 + idx * 70, 58, -540], [240 + idx * 70, 44, -600], 64, 'clear', 12.0, 'day_clear', '', {
        shot_kind: 'specialty',
        capital_id: cap,
      })
    ),
    ...REQUIRED_SPECIALTY_DOMAINS.map((dom, idx) =>
      makeShot(`spec_domain_${dom}`, [320 + idx * 35, 30, -740], [335 + idx * 35, 25, -780], 62, dom === 'snow' ? 'overcast' : 'clear', 13.0, 'day_clear', '', {
        shot_kind: 'specialty',
        specialty_domain: dom,
      })
    ),
  ];

  const receipt = {
    schema_version: 'seed_native_visual_receipt_v1',
    delivery_contract_version: manifest.contract_id,
    ok: true,
    status: 'completed',
    tour_id: 'delivery',
    tour_profile: trackProfile,
    scaling_mode: trackProfile,
    commit: 'ba19280385d64f9e1584fd01d600e5329c53e127',
    build_hash: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    asset_manifest_hash: 'fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210',
    device,
    driver,
    renderer,
    graphics_api: graphicsApi,
    display_server: displayServer,
    proof_backend: proofBackend,
    native_godot_forward_plus: nativeFp,
    is_native_gpu_verified: nativeVerified,
    is_mock_test: isMock,
    is_cpu_replay: isCpuReplay,
    world_seed: manifest.world_seed,
    captures_expected: captures.length,
    captures_completed: captures.length,
    captures,
    specialty_shots: specialtyShots,
    moving_camera_sequences: [
      {
        sequence_id: `walkthrough_city_to_ridge_${trackProfile}`,
        scaling_mode: trackProfile,
        frames_captured: 120,
        flicker_count: 0,
        flicker_rate: 0.0,
        lod_pop_count: 1,
        temporal_ghosting_score: 0.06,
        horizon_seam_p95_px: 0.85,
        horizon_seam_continuity: 0.995,
      },
    ],
  };

  if (typeof options.mutate === 'function') {
    options.mutate(receipt, dir);
  }

  const receiptPath = path.join(dir, 'tour_receipt.json');
  fs.writeFileSync(receiptPath, JSON.stringify(receipt, null, 2));
  return { receipt, receiptPath, dir };
}

test('positive: full synthetic real-GPU 72-shot + specialty + moving-camera dual-track bundle passes strictly via API and CLI', () => {
  const manifestRes = loadDeliveryManifest(MANIFEST_PATH);
  assert.equal(manifestRes.ok, true, JSON.stringify(manifestRes.failures));

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm4-03-positive-'));
  try {
    const nativeDir = path.join(tmp, 'native_1080p');
    const scalingDir = path.join(tmp, 'default_scaling');
    buildFullTrackFixture(nativeDir, manifestRes.manifest, {
      profile: TRACK_NATIVE_1080P,
      viewport: [1920, 1080],
      internal_resolution: [1920, 1080],
    });
    buildFullTrackFixture(scalingDir, manifestRes.manifest, {
      profile: TRACK_DEFAULT_SCALING,
      viewport: [2560, 1440],
      internal_resolution: [1920, 1080],
      useBlueprintShortMetricKeys: true,
    });

    // 1. Directory auto-discovery (native_1080p/ + default_scaling/) with --strict and --verify-files
    const report = evaluateDeliveryVisuals({
      manifestPath: MANIFEST_PATH,
      receiptsPath: tmp,
      strict: true,
      verifyFiles: true,
    });
    assert.equal(report.schema_version, SCHEMA_VERSION);
    assert.equal(report.ok, true, JSON.stringify(report.failures, null, 2));
    assert.equal(report.summary.dual_track_verified, true);
    assert.equal(report.summary.noon_clear_independent_pass, true);
    assert.equal(report.summary.overcast_independent_pass, true);
    assert.equal(report.summary.specialty_coverage_verified, true);
    assert.equal(report.summary.moving_camera_verified, true);
    assert.equal(report.tracks.native_1080p.base_shots_verified, 72);
    assert.equal(report.tracks.native_1080p.files_verified_count, 88);
    assert.equal(report.tracks.default_scaling.base_shots_verified, 72);
    assert.equal(report.tracks.default_scaling.files_verified_count, 88);
    assert.deepEqual(report.tracks.native_1080p.specialty_coverage.landforms_missing, []);
    assert.deepEqual(report.tracks.native_1080p.specialty_coverage.capitals_missing, []);
    assert.deepEqual(report.tracks.native_1080p.specialty_coverage.domains_missing, []);

    // 2. CLI invocation with --manifest --receipts --strict --verify-files --json
    const cliRaw = execFileSync(
      process.execPath,
      [DELIVERY_GATE_CLI, '--manifest', MANIFEST_PATH, '--receipts', tmp, '--strict', '--verify-files', '--json'],
      { encoding: 'utf8' }
    );
    const cliReport = JSON.parse(cliRaw);
    assert.equal(cliReport.ok, true);
    assert.equal(cliReport.summary.dual_track_verified, true);

    // 3. M1-01 `default_player_scaling` track alias + dual-track bundle JSON format
    const m1PlayerDir = path.join(tmp, 'default_player_scaling');
    buildFullTrackFixture(m1PlayerDir, manifestRes.manifest, {
      profile: 'default_player_scaling',
      viewport: [3840, 2160],
      internal_resolution: [1920, 1080],
    });
    const bundleJsonPath = path.join(tmp, 'dual_bundle.json');
    fs.writeFileSync(
      bundleJsonPath,
      JSON.stringify({
        tracks: {
          native_1080p: './native_1080p/tour_receipt.json',
          default_player_scaling: './default_player_scaling/tour_receipt.json',
        },
      })
    );
    const bundleReport = evaluateDeliveryVisuals({
      manifestPath: MANIFEST_PATH,
      receiptsPath: bundleJsonPath,
      strict: true,
    });
    assert.equal(bundleReport.ok, true, JSON.stringify(bundleReport.failures));
    assert.equal(bundleReport.tracks.default_scaling.raw_profile, 'default_player_scaling');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('negative: missing 1 of 72 base shots and duplicate base shots fail closed', () => {
  const manifest = loadDeliveryManifest(MANIFEST_PATH).manifest;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm4-03-missing-shot-'));
  try {
    const dirMissing = path.join(tmp, 'missing_1');
    buildFullTrackFixture(dirMissing, manifest, {
      profile: TRACK_NATIVE_1080P,
      mutate: (rec) => {
        rec.captures = rec.captures.filter((s) => s.camera_id !== 'volcano_far__rain');
        rec.captures_completed = rec.captures.length;
      },
    });
    const resMissing = evaluateDeliveryVisuals({ manifestPath: MANIFEST_PATH, receiptsPath: dirMissing });
    assert.equal(resMissing.ok, false);
    assert.ok(resMissing.failure_codes.includes('MISSING_BASE_SHOTS'));
    assert.ok(resMissing.tracks.native_1080p.missing_base_shots.includes('volcano_far__rain'));

    const dirDup = path.join(tmp, 'dup_shot');
    buildFullTrackFixture(dirDup, manifest, {
      profile: TRACK_NATIVE_1080P,
      mutate: (rec) => {
        rec.captures.push(structuredClone(rec.captures[0]));
      },
    });
    const resDup = evaluateDeliveryVisuals({ manifestPath: MANIFEST_PATH, receiptsPath: dirDup });
    assert.equal(resDup.ok, false);
    assert.ok(resDup.failure_codes.includes('DUPLICATE_BASE_SHOT'));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('negative: noon_clear and overcast failing independently ALWAYS fail overall gate regardless of dusk/night quality', () => {
  const manifest = loadDeliveryManifest(MANIFEST_PATH).manifest;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm4-03-anti-dusk-'));
  try {
    const cases = [
      {
        name: 'noon_dusk_masking',
        expectedCode: 'NOON_DUSK_MASKING_FORBIDDEN',
        checkNoon: true,
        mutate: (rec) => {
          const s = rec.captures.find((c) => c.camera_id === 'noon_market_plaza__noon_clear');
          s.resolved_lighting.lighting_preset = 'sundown_golden';
        },
      },
      {
        name: 'noon_brightness_blowout',
        expectedCode: 'CONDITION_BRIGHTNESS_OUT_OF_RANGE',
        checkNoon: true,
        mutate: (rec) => {
          const s = rec.captures.find((c) => c.camera_id === 'commercial_street_eye__noon_clear');
          s.visual_metrics.brightness = 0.94;
        },
      },
      {
        name: 'noon_low_contrast',
        expectedCode: 'CONDITION_CONTRAST_BELOW_MIN',
        checkNoon: true,
        mutate: (rec) => {
          const s = rec.captures.find((c) => c.camera_id === 'harbor_canal__noon_clear');
          s.visual_metrics.contrast = 0.03;
        },
      },
      {
        name: 'noon_streaming_incomplete',
        expectedCode: 'CONDITION_COMPLETENESS_FAILED',
        checkNoon: true,
        mutate: (rec) => {
          const s = rec.captures.find((c) => c.camera_id === 'craftsman_wall__noon_clear');
          s.streaming_readiness.timed_out = true;
        },
      },
      {
        name: 'overcast_dusk_masking',
        expectedCode: 'OVERCAST_DUSK_MASKING_FORBIDDEN',
        checkOvercast: true,
        mutate: (rec) => {
          const s = rec.captures.find((c) => c.camera_id === 'hillside_acropolis_vista__overcast');
          s.resolved_lighting.lighting_preset = 'dusk_warm';
        },
      },
      {
        name: 'overcast_contact_shadow_fail',
        expectedCode: 'CONDITION_CONTACT_SHADOW_FAILED',
        checkOvercast: true,
        mutate: (rec) => {
          const s = rec.captures.find((c) => c.camera_id === 'noon_market_plaza__overcast');
          s.visual_metrics.contact_shadow_score = 0.25;
        },
      },
      {
        name: 'overcast_readability_fail',
        expectedCode: 'CONDITION_READABILITY_FAILED',
        checkOvercast: true,
        mutate: (rec) => {
          const s = rec.captures.find((c) => c.camera_id === 'western_post_road__overcast');
          s.visual_metrics.readability_score = 0.42;
        },
      },
      {
        name: 'overcast_crushed_blacks',
        expectedCode: 'CONDITION_CRUSHED_BLACKS',
        checkOvercast: true,
        mutate: (rec) => {
          const s = rec.captures.find((c) => c.camera_id === 'outskirts_waystation__overcast');
          s.visual_metrics.crushed_black_ratio = 0.14;
        },
      },
    ];

    for (const c of cases) {
      const dir = path.join(tmp, c.name);
      buildFullTrackFixture(dir, manifest, {
        profile: TRACK_NATIVE_1080P,
        mutate: (rec) => {
          // Give dusk & night stellar scores to verify anti-masking independence
          for (const shot of rec.captures) {
            if (shot.condition_id === 'dusk' || shot.condition_id === 'night') {
              shot.visual_metrics.readability_score = 1.0;
              shot.visual_metrics.contact_shadow_score = 1.0;
              shot.visual_metrics.completeness_score = 1.0;
            }
          }
          c.mutate(rec);
        },
      });
      const res = evaluateDeliveryVisuals({ manifestPath: MANIFEST_PATH, receiptsPath: dir });
      assert.equal(res.ok, false, `Case ${c.name} MUST fail overall gate`);
      assert.ok(
        res.failure_codes.includes(c.expectedCode),
        `Case ${c.name} expected failure code ${c.expectedCode}, got ${res.failure_codes.join(', ')}`
      );
      if (c.checkNoon) {
        assert.equal(res.summary.noon_clear_independent_pass, false);
        assert.ok(res.failure_codes.includes('NOON_CLEAR_INDEPENDENT_PASS_FAILED'));
      }
      if (c.checkOvercast) {
        assert.equal(res.summary.overcast_independent_pass, false);
        assert.ok(res.failure_codes.includes('OVERCAST_INDEPENDENT_PASS_FAILED'));
      }
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('negative: missing regional specialty coverage and moving-camera telemetry violations fail closed', () => {
  const manifest = loadDeliveryManifest(MANIFEST_PATH).manifest;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm4-03-specialty-moving-'));
  try {
    // 1. Missing 1 landform family (karst)
    const dirNoKarst = path.join(tmp, 'no_karst');
    buildFullTrackFixture(dirNoKarst, manifest, {
      mutate: (rec) => {
        rec.specialty_shots = rec.specialty_shots.filter((s) => s.landform_family !== 'karst');
      },
    });
    const resNoKarst = evaluateDeliveryVisuals({ manifestPath: MANIFEST_PATH, receiptsPath: dirNoKarst });
    assert.equal(resNoKarst.ok, false);
    assert.ok(resNoKarst.failure_codes.includes('MISSING_LANDFORM_FAMILY_COVERAGE'));
    assert.deepEqual(resNoKarst.tracks.native_1080p.specialty_coverage.landforms_missing, ['karst']);

    // 2. Missing 1 capital (capital_ironthorn_frostgate)
    const dirNoCap = path.join(tmp, 'no_capital');
    buildFullTrackFixture(dirNoCap, manifest, {
      mutate: (rec) => {
        rec.specialty_shots = rec.specialty_shots.filter((s) => s.capital_id !== 'capital_ironthorn_frostgate');
      },
    });
    const resNoCap = evaluateDeliveryVisuals({ manifestPath: MANIFEST_PATH, receiptsPath: dirNoCap });
    assert.equal(resNoCap.ok, false);
    assert.ok(resNoCap.failure_codes.includes('MISSING_CAPITAL_COVERAGE'));
    assert.deepEqual(resNoCap.tracks.native_1080p.specialty_coverage.capitals_missing, ['capital_ironthorn_frostgate']);

    // 3. Missing specialty domain (underground)
    const dirNoUnder = path.join(tmp, 'no_underground');
    buildFullTrackFixture(dirNoUnder, manifest, {
      mutate: (rec) => {
        rec.specialty_shots = rec.specialty_shots.filter((s) => s.specialty_domain !== 'underground');
      },
    });
    const resNoUnder = evaluateDeliveryVisuals({ manifestPath: MANIFEST_PATH, receiptsPath: dirNoUnder });
    assert.equal(resNoUnder.ok, false);
    assert.ok(resNoUnder.failure_codes.includes('MISSING_SPECIALTY_DOMAIN_COVERAGE'));

    // 4. Moving-camera flicker, LOD pop, temporal ghosting, horizon seam violations
    const mvViolations = [
      { name: 'flicker', mutateSeq: (s) => { s.flicker_count = 2; }, code: 'MOVING_CAMERA_FLICKER_EXCEEDED' },
      { name: 'lod_pop', mutateSeq: (s) => { s.lod_pop_count = 5; }, code: 'MOVING_CAMERA_LOD_POP_EXCEEDED' },
      { name: 'ghosting', mutateSeq: (s) => { s.temporal_ghosting_score = 0.32; }, code: 'MOVING_CAMERA_GHOSTING_EXCEEDED' },
      { name: 'horizon_seam', mutateSeq: (s) => { s.horizon_seam_p95_px = 3.4; }, code: 'MOVING_CAMERA_HORIZON_SEAM_EXCEEDED' },
      { name: 'short_seq', mutateSeq: (s) => { s.frames_captured = 12; }, code: 'MOVING_CAMERA_FRAMES_INSUFFICIENT' },
    ];
    for (const v of mvViolations) {
      const dirMv = path.join(tmp, `mv_${v.name}`);
      buildFullTrackFixture(dirMv, manifest, {
        mutate: (rec) => v.mutateSeq(rec.moving_camera_sequences[0]),
      });
      const resMv = evaluateDeliveryVisuals({ manifestPath: MANIFEST_PATH, receiptsPath: dirMv });
      assert.equal(resMv.ok, false, `Moving-camera violation ${v.name} MUST fail`);
      assert.ok(resMv.failure_codes.includes(v.code), `Expected ${v.code}, got ${resMv.failure_codes.join(', ')}`);
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('negative: mixed native_1080p and scaled shots inside one track are hard-rejected', () => {
  const manifest = loadDeliveryManifest(MANIFEST_PATH).manifest;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm4-03-mixed-tracks-'));
  try {
    // 1. Track A (native_1080p) containing 1 default_scaling shot
    const dirMixedA = path.join(tmp, 'mixed_in_a');
    buildFullTrackFixture(dirMixedA, manifest, {
      profile: TRACK_NATIVE_1080P,
      mutate: (rec) => {
        rec.captures[5].scaling_mode = TRACK_DEFAULT_SCALING;
        rec.captures[5].tour_profile = TRACK_DEFAULT_SCALING;
        rec.captures[5].viewport = [2560, 1440];
        rec.captures[5].internal_resolution = [1920, 1080];
      },
    });
    const resA = evaluateDeliveryVisuals({ manifestPath: MANIFEST_PATH, receiptsPath: dirMixedA });
    assert.equal(resA.ok, false);
    assert.ok(resA.failure_codes.includes('MIXED_SCALING_TRACK'));

    // 2. Track B (default_scaling) containing 1 native_1080p shot
    const dirMixedB = path.join(tmp, 'mixed_in_b');
    buildFullTrackFixture(dirMixedB, manifest, {
      profile: TRACK_DEFAULT_SCALING,
      viewport: [2560, 1440],
      internal_resolution: [1920, 1080],
      mutate: (rec) => {
        rec.captures[11].scaling_mode = TRACK_NATIVE_1080P;
        rec.captures[11].tour_profile = TRACK_NATIVE_1080P;
        rec.captures[11].viewport = [1920, 1080];
        rec.captures[11].internal_resolution = [1920, 1080];
      },
    });
    const resB = evaluateDeliveryVisuals({ manifestPath: MANIFEST_PATH, receiptsPath: dirMixedB });
    assert.equal(resB.ok, false);
    assert.ok(resB.failure_codes.includes('MIXED_SCALING_TRACK'));

    // 3. Track B mixing scaled (2560x1440->1920x1080) and unscaled (1920x1080->1920x1080) under same scaling_mode label
    const dirRatioMix = path.join(tmp, 'ratio_mix_in_b');
    buildFullTrackFixture(dirRatioMix, manifest, {
      profile: TRACK_DEFAULT_SCALING,
      viewport: [2560, 1440],
      internal_resolution: [1920, 1080],
      mutate: (rec) => {
        rec.captures[2].viewport = [1920, 1080];
        rec.captures[2].internal_resolution = [1920, 1080];
      },
    });
    const resRatio = evaluateDeliveryVisuals({ manifestPath: MANIFEST_PATH, receiptsPath: dirRatioMix });
    assert.equal(resRatio.ok, false);
    assert.ok(resRatio.failure_codes.includes('MIXED_SCALING_TRACK'));

    // 4. Strict mode with only 1 track provided fails MISSING_REQUIRED_TRACK
    const dirSingleOnly = path.join(tmp, 'single_track_only');
    buildFullTrackFixture(dirSingleOnly, manifest, { profile: TRACK_NATIVE_1080P });
    const resStrictSingle = evaluateDeliveryVisuals({
      manifestPath: MANIFEST_PATH,
      receiptsPath: dirSingleOnly,
      strict: true,
    });
    assert.equal(resStrictSingle.ok, false);
    assert.ok(resStrictSingle.failure_codes.includes('MISSING_REQUIRED_TRACK'));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('negative: Dummy, Mock, Headless, Null, CPU Replay, SwiftShader, llvmpipe, and Mesa software renderers are hard-rejected', () => {
  const manifest = loadDeliveryManifest(MANIFEST_PATH).manifest;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm4-03-fake-gpu-'));
  try {
    const fakeCases = [
      { name: 'dummy', overrides: { device: 'Dummy/Headless', driver: 'dummy', graphics_api: 'dummy', proof_backend: 'dummy_headless', display_server: 'headless' } },
      { name: 'mock', overrides: { device: 'Mock Forward+ GPU', is_mock_test: true, proof_backend: 'mock_forward_plus_test' } },
      { name: 'headless', overrides: { display_server: 'headless' } },
      { name: 'null_device', overrides: { device: 'Null Renderer', driver: 'null 1.0' } },
      { name: 'cpu_replay', overrides: { device: 'CPU Replay Engine', is_cpu_replay: true, proof_backend: 'cpu_replay' } },
      { name: 'swiftshader', overrides: { device: 'Google SwiftShader Subzero', driver: 'vulkan 1.3' } },
      { name: 'llvmpipe', overrides: { device: 'llvmpipe (LLVM 17.0.6, 256 bits)', driver: 'vulkan 1.3' } },
      { name: 'mesa_software', overrides: { device: 'Mesa software rasterizer', driver: 'vulkan 1.3' } },
      { name: 'missing_api', overrides: { graphics_api: '' } },
      { name: 'missing_device', overrides: { device: '' } },
    ];

    for (const fc of fakeCases) {
      const dir = path.join(tmp, fc.name);
      buildFullTrackFixture(dir, manifest, { profile: TRACK_NATIVE_1080P, ...fc.overrides });
      const res = evaluateDeliveryVisuals({ manifestPath: MANIFEST_PATH, receiptsPath: dir });
      assert.equal(res.ok, false, `Fake GPU case '${fc.name}' MUST fail closed`);
      assert.ok(
        res.failure_codes.includes('FAKE_OR_NON_GPU_RECEIPT'),
        `Fake GPU case '${fc.name}' expected FAKE_OR_NON_GPU_RECEIPT, got ${res.failure_codes.join(', ')}`
      );
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('negative: PNG SHA-256 tamper, corrupt header, empty IHDR dimensions, missing file, and missing provenance fields fail closed', () => {
  const manifest = loadDeliveryManifest(MANIFEST_PATH).manifest;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm4-03-tamper-provenance-'));
  try {
    // 1. SHA-256 tamper on disk PNG
    const dirTamper = path.join(tmp, 'sha_tamper');
    buildFullTrackFixture(dirTamper, manifest, {
      mutate: (rec) => {
        const target = rec.captures[0].image_path;
        fs.appendFileSync(target, Buffer.from([0xde, 0xad, 0xbe, 0xef]));
      },
    });
    const resTamper = evaluateDeliveryVisuals({ manifestPath: MANIFEST_PATH, receiptsPath: dirTamper, verifyFiles: true });
    assert.equal(resTamper.ok, false);
    assert.ok(resTamper.failure_codes.includes('SCREENSHOT_SHA256_MISMATCH'));

    // 2. Missing PNG on disk
    const dirNoPng = path.join(tmp, 'missing_png');
    buildFullTrackFixture(dirNoPng, manifest, {
      mutate: (rec) => {
        fs.unlinkSync(rec.captures[4].image_path);
      },
    });
    const resNoPng = evaluateDeliveryVisuals({ manifestPath: MANIFEST_PATH, receiptsPath: dirNoPng, verifyFiles: true });
    assert.equal(resNoPng.ok, false);
    assert.ok(resNoPng.failure_codes.includes('SCREENSHOT_FILE_MISSING'));

    // 3. Invalid non-PNG header (even with matching SHA-256!)
    const dirBadHdr = path.join(tmp, 'bad_hdr');
    buildFullTrackFixture(dirBadHdr, manifest, {
      mutate: (rec) => {
        const fakeBytes = Buffer.from('NOT_A_PNG_FILE_AT_ALL_0123456789abcdef0123456789');
        fs.writeFileSync(rec.captures[1].image_path, fakeBytes);
        const sha = sha256Buffer(fakeBytes);
        rec.captures[1].screenshot_sha256 = sha;
        rec.captures[1].image_sha256 = sha;
      },
    });
    const resBadHdr = evaluateDeliveryVisuals({ manifestPath: MANIFEST_PATH, receiptsPath: dirBadHdr, verifyFiles: true });
    assert.equal(resBadHdr.ok, false);
    assert.ok(resBadHdr.failure_codes.includes('SCREENSHOT_INVALID_PNG_HEADER'));

    // 4. PNG magic with 0x0 empty IHDR dimensions (even with matching SHA-256!)
    const dirZeroDim = path.join(tmp, 'zero_dim_png');
    buildFullTrackFixture(dirZeroDim, manifest, {
      mutate: (rec) => {
        const zeroIhdr = Buffer.concat([
          PNG_MAGIC,
          Buffer.from([0x00, 0x00, 0x00, 0x0d]),
          Buffer.from('IHDR', 'ascii'),
          Buffer.alloc(17, 0),
        ]);
        fs.writeFileSync(rec.captures[2].image_path, zeroIhdr);
        const sha = sha256Buffer(zeroIhdr);
        rec.captures[2].screenshot_sha256 = sha;
        rec.captures[2].image_sha256 = sha;
      },
    });
    const resZeroDim = evaluateDeliveryVisuals({ manifestPath: MANIFEST_PATH, receiptsPath: dirZeroDim, verifyFiles: true });
    assert.equal(resZeroDim.ok, false);
    assert.ok(resZeroDim.failure_codes.includes('SCREENSHOT_EMPTY_PNG_DIMENSIONS'));

    // 5. ZERO_SHA256 / EMPTY_SHA256 rejected
    const dirZeroSha = path.join(tmp, 'zero_sha');
    buildFullTrackFixture(dirZeroSha, manifest, {
      mutate: (rec) => {
        rec.captures[0].screenshot_sha256 = ZERO_SHA256;
        rec.captures[1].screenshot_sha256 = EMPTY_SHA256;
      },
    });
    const resZeroSha = evaluateDeliveryVisuals({ manifestPath: MANIFEST_PATH, receiptsPath: dirZeroSha });
    assert.equal(resZeroSha.ok, false);
    assert.ok(resZeroSha.failure_codes.includes('SCREENSHOT_SHA256_INVALID'));

    // 6. Systematically delete EVERY mandatory provenance field and confirm PROVENANCE_FIELD_MISSING
    const baseDir = path.join(tmp, 'provenance_base');
    const { receipt: validBaseReceipt } = buildFullTrackFixture(baseDir, manifest);
    for (const spec of REQUIRED_PROVENANCE_SPECS) {
      const mutated = structuredClone(validBaseReceipt);
      for (const k of spec.keys) {
        delete mutated.captures[0][k];
      }
      const resMissingField = evaluateDeliveryVisuals({
        manifestPath: MANIFEST_PATH,
        bundleObject: mutated,
        baseDir,
      });
      assert.equal(resMissingField.ok, false, `Deleting provenance field '${spec.name}' MUST fail`);
      assert.ok(
        resMissingField.failure_codes.includes('PROVENANCE_FIELD_MISSING'),
        `Deleting '${spec.name}' expected PROVENANCE_FIELD_MISSING, got ${resMissingField.failure_codes.join(', ')}`
      );
    }

    // 7. CLI non-zero exit code on failure
    const failProc = spawnSync(
      process.execPath,
      [DELIVERY_GATE_CLI, '--manifest', MANIFEST_PATH, '--receipts', dirTamper, '--json'],
      { encoding: 'utf8' }
    );
    assert.equal(failProc.status, 1, 'CLI must exit with code 1 when delivery visual gate fails');
    const failJson = JSON.parse(failProc.stdout);
    assert.equal(failJson.ok, false);
    assert.ok(failJson.failure_codes.includes('SCREENSHOT_SHA256_MISMATCH'));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('backward-compat smoke test: check-v07-visual-receipts.mjs preserves legacy CLI/API and rejects new fake GPU vectors', () => {
  const v07Self = runV07SelfCheck();
  assert.equal(v07Self.ok, true, JSON.stringify(v07Self.checks.filter((c) => !c.ok)));
  assert.ok(v07Self.passed_count >= 27);

  const cliOut = execFileSync(process.execPath, [V07_GATE_CLI, '--self-check', '--json'], { encoding: 'utf8' });
  const parsed = JSON.parse(cliOut);
  assert.equal(parsed.ok, true);

  const deliverySelf = runDeliverySelfCheck();
  assert.equal(deliverySelf.ok, true, JSON.stringify(deliverySelf));

  // Verify honest pending v0.7 workflow remains 100% backward compatible
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm4-03-v07-compat-'));
  try {
    const honestPath = path.join(tmp, 'honest_v07.json');
    fs.writeFileSync(
      honestPath,
      JSON.stringify({
        schema_version: 'seed_v07_release_status_v1',
        ok: true,
        geometry_verified: true,
        native_visual_pending: true,
        native_gpu_performance_pending: true,
        proof_backend: 'dummy_headless',
        native_godot_forward_plus: false,
      })
    );
    const resHonest = evaluateV07VisualReceipts({
      receiptPaths: [honestPath],
      skipDefaultReceiptDirs: true,
      skipRepoContracts: true,
    });
    assert.equal(resHonest.ok, true);
    assert.equal(resHonest.status, 'honest_pending_native_gpu');
    assert.equal(resHonest.native_visual_verified, false);

    // Verify strengthened v0.7 gate rejects SwiftShader & llvmpipe & CPU Replay claims
    const spoofPath = path.join(tmp, 'spoof_llvmpipe.json');
    fs.writeFileSync(
      spoofPath,
      JSON.stringify({
        ok: true,
        native_visual_verified: true,
        native_godot_forward_plus: true,
        proof_backend: 'godot_native_forward_plus',
        display_server: 'X11',
        rendering_method: 'forward_plus',
        rendering_driver: 'vulkan',
        gpu_device: 'llvmpipe (LLVM 17.0)',
      })
    );
    const resSpoof = evaluateV07VisualReceipts({
      receiptPaths: [spoofPath],
      skipDefaultReceiptDirs: true,
      skipRepoContracts: true,
    });
    assert.equal(resSpoof.ok, false);
    assert.equal(resSpoof.status, 'failed_closed');
    assert.ok(resSpoof.spoofed_claims.length >= 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('hygiene: zero spaced middots and zero Unicode emoji across all M4-03 deliverables', () => {
  const emojiRe = /\p{Extended_Pictographic}/u;
  const ownedFiles = [
    'scripts/engineering/check-v07-visual-receipts.mjs',
    'scripts/engineering/check-delivery-visuals.mjs',
    'godot/tests/delivery_visual/headless_m4_03_delivery_visual.gd',
    'tests/m4-delivery-visuals.test.js',
  ];
  for (const rel of ownedFiles) {
    const abs = path.join(REPO_ROOT, rel);
    assert.ok(fs.existsSync(abs), `Owned file must exist: ${rel}`);
    const content = fs.readFileSync(abs, 'utf8');
    assert.equal(content.includes(' \u00b7 '), false, `${rel} must contain zero spaced middots`);
    assert.equal(emojiRe.test(content), false, `${rel} must contain zero Unicode emoji`);
  }
});
