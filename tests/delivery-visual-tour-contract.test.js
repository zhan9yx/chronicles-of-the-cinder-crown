import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  REQUIRED_SHOT_FIELDS,
  PNG_MAGIC,
  EMPTY_SHA256,
  ZERO_SHA256,
  loadDeliveryConfig,
  validateNativeGpuIdentity,
  validateDeliveryTourReceipt,
  validateDualProfileDeliveryReceipts,
  runSelfCheck,
} from '../scripts/visual/check-delivery-visual-receipts.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const EXPECTED_CAMERAS = [
  'greyharbor_overview',
  'noon_market_plaza',
  'commercial_street_eye',
  'harbor_canal',
  'craftsman_wall',
  'hillside_acropolis_vista',
  'outskirts_waystation',
  'western_post_road',
  'farmstead_irrigation',
  'volcano_near',
  'volcano_far',
  'cross_biome_valley',
];

const EXPECTED_CONDITIONS = [
  'dawn_clear',
  'noon_clear',
  'overcast',
  'rain',
  'dusk',
  'night',
];

function makeFakePngBytes(tag) {
  const payload = Buffer.from(`SEED_DELIVERY_TEST_PNG_${tag}_${'A'.repeat(96)}`, 'utf8');
  return Buffer.concat([PNG_MAGIC, payload]);
}

function sha256Buf(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function buildSyntheticTourBundle(dir, config, overrides = {}) {
  const profile = overrides.profile || 'native_1080p';
  const viewport = overrides.viewport || (profile === 'native_1080p' ? [1920, 1080] : [2560, 1440]);
  const internalRes = overrides.internal_resolution || (profile === 'native_1080p' ? [1920, 1080] : [1920, 1080]);
  const device = overrides.device ?? 'NVIDIA GeForce RTX 4060';
  const driver = overrides.driver ?? 'vulkan 1.3.280';
  const renderer = overrides.renderer ?? 'forward_plus';
  const graphicsApi = overrides.graphics_api ?? 'vulkan';
  const proofBackend = overrides.proof_backend ?? 'godot_native_forward_plus';
  const displayServer = overrides.display_server ?? 'Windows';
  const nativeFp = overrides.native_godot_forward_plus ?? true;
  const nativeVerified = overrides.is_native_gpu_verified ?? true;
  const isMock = overrides.is_mock_test ?? false;

  fs.mkdirSync(dir, { recursive: true });
  const captures = [];
  for (const cam of config.cameras) {
    for (const cond of config.conditions) {
      const shotId = `${cam.id}__${cond.id}`;
      const pngName = `${shotId}.png`;
      const pngPath = path.join(dir, pngName);
      const pngBytes = makeFakePngBytes(`${profile}_${shotId}`);
      fs.writeFileSync(pngPath, pngBytes);
      const sha = sha256Buf(pngBytes);

      const shot = {
        schema_version: 'seed_native_visual_receipt_v1',
        delivery_contract_version: 'm1_01_native_gpu_delivery_72_shot_v1',
        camera_id: shotId,
        tour_camera_id: cam.id,
        base_camera_id: cam.id,
        condition_id: cond.id,
        independent_pass_required: Boolean(cond.independentPassRequired),
        tour_profile: profile,
        commit: 'a1b2c3d4e5f60718293a4b5c6d7e8f9012345678',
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
        viewport,
        internal_resolution: internalRes,
        scaling_mode: profile,
        world_seed: config.world_seed,
        camera: {
          id: shotId,
          base_camera_id: cam.id,
          pos: [...cam.pos],
          look_at: [...cam.look_at],
          forward: [0, 0, -1],
          stream_focus_pos: [...cam.stream_focus_pos],
          fov_deg: cam.fov_deg,
          near_m: 0.08,
          far_m: cam.far_m,
        },
        weather: cond.weather_id,
        time: cond.time_of_day_hours,
        resolved_lighting: {
          condition_id: cond.id,
          lighting_preset: cond.lighting_preset,
          independent_pass_required: Boolean(cond.independentPassRequired),
          sun_energy: cond.id === 'night' ? 0.0 : 2.35,
          tonemap_mode: 'AGX',
        },
        material_layout_version: 'seed_material_layout_v07',
        resident_tiles: {
          total: 26,
          terrain_loaded_tiles: 18,
          terrain_refined_tiles: 12,
          surface_patch_resident: 8,
          surface_patch_pending: false,
        },
        geometry: {
          draw_calls: 460,
          primitives: 412000,
          surface_patch_triangles: 44800,
          scene_revision_digest: '1111111111111111111111111111111111111111111111111111111111111111',
        },
        active_lights: {
          directional: cond.id === 'night' ? 0 : 1,
          fixture_active: cond.id === 'night' || cond.id === 'dusk' ? 20 : 2,
          fixture_total: 24,
          total: cond.id === 'night' ? 20 : 3,
        },
        cpu_frame_ms: { median: 5.8, p95: 7.4, mean: 6.0, min: 4.9, max: 8.1, sample_count: 12 },
        gpu_frame_ms: { median: 10.9, p95: 13.4, mean: 11.2, min: 9.8, max: 14.1, sample_count: 12, verified: true },
        vram_mb: 2610.25,
        screenshot_sha256: sha,
        image_sha256: sha,
        image_filename: pngName,
        image_path: pngPath,
        image_bytes: pngBytes.length,
        post_draw_verified: true,
      };
      captures.push(shot);
    }
  }

  const receipt = {
    schema_version: 'seed_native_visual_receipt_v1',
    delivery_contract_version: 'm1_01_native_gpu_delivery_72_shot_v1',
    ok: true,
    status: 'completed',
    tour_id: 'delivery',
    tour_profile: profile,
    scaling_mode: profile,
    commit: 'a1b2c3d4e5f60718293a4b5c6d7e8f9012345678',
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
    world_seed: config.world_seed,
    captures_expected: captures.length,
    captures_completed: captures.length,
    captures,
  };

  if (typeof overrides.mutateReceipt === 'function') {
    overrides.mutateReceipt(receipt, dir);
  }

  const receiptPath = path.join(dir, 'tour_receipt.json');
  fs.writeFileSync(receiptPath, JSON.stringify(receipt, null, 2));
  return { receipt, receiptPath };
}

test('visual_tour_delivery.json defines 12 frozen cameras x 6 conditions = 72 shots and separated profiles', () => {
  const cfg = loadDeliveryConfig(REPO_ROOT);
  const atlas = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'godot/data/world_atlas_v1.json'), 'utf8'));
  const [minX, minZ, maxX, maxZ] = atlas.bounds;

  assert.equal(cfg.tour_id, 'delivery');
  assert.equal(cfg.expected_base_camera_count, 12);
  assert.equal(cfg.expected_condition_count, 6);
  assert.equal(cfg.expected_total_shots, 72);
  assert.deepEqual(cfg.camera_order, EXPECTED_CAMERAS);
  assert.deepEqual(cfg.cameras.map((c) => c.id), EXPECTED_CAMERAS);
  assert.deepEqual(cfg.condition_order, EXPECTED_CONDITIONS);
  assert.deepEqual(cfg.conditions.map((c) => c.id), EXPECTED_CONDITIONS);
  assert.equal(cfg.cameras.length * cfg.conditions.length, 72);

  // Verify independentPassRequired on noon_clear and overcast
  const condById = new Map(cfg.conditions.map((c) => [c.id, c]));
  assert.equal(condById.get('noon_clear').independentPassRequired, true);
  assert.equal(condById.get('noon_clear').weather_id, 'clear');
  assert.ok(condById.get('noon_clear').time_of_day_hours >= 11.0 && condById.get('noon_clear').time_of_day_hours <= 14.0);
  assert.equal(condById.get('overcast').independentPassRequired, true);
  assert.equal(condById.get('overcast').weather_id, 'overcast');

  // Verify separated capture profiles
  assert.ok(cfg.profiles.native_1080p);
  assert.ok(cfg.profiles.default_player_scaling);
  assert.equal(cfg.profiles.native_1080p.bypass_hidpi_scaling, true);
  assert.equal(cfg.profiles.native_1080p.mix_allowed, false);
  assert.equal(cfg.profiles.default_player_scaling.bypass_hidpi_scaling, false);
  assert.equal(cfg.profiles.default_player_scaling.mix_allowed, false);

  // Verify every camera has real non-degenerate coordinates within world atlas bounds
  for (const cam of cfg.cameras) {
    assert.equal(cam.pos.length, 3, `${cam.id} pos must be 3D`);
    assert.equal(cam.look_at.length, 3, `${cam.id} look_at must be 3D`);
    assert.equal(cam.stream_focus_pos.length, 3, `${cam.id} stream_focus_pos must be 3D`);
    assert.ok(cam.pos[0] >= minX && cam.pos[0] <= maxX, `${cam.id} X in atlas bounds`);
    assert.ok(cam.pos[2] >= minZ && cam.pos[2] <= maxZ, `${cam.id} Z in atlas bounds`);
    const dist = Math.hypot(
      cam.look_at[0] - cam.pos[0],
      cam.look_at[1] - cam.pos[1],
      cam.look_at[2] - cam.pos[2]
    );
    assert.ok(dist >= 5.0, `${cam.id} pos and look_at must be meaningfully separated`);
    assert.ok(cam.fov_deg >= 30 && cam.fov_deg <= 100, `${cam.id} fov_deg in range`);
    assert.ok(cam.far_m >= 1000, `${cam.id} far_m >= 1000`);
    assert.ok(Array.isArray(cam.target_landmarks) && cam.target_landmarks.length > 0, `${cam.id} declares target_landmarks`);
  }

  // Verify specialty_cameras (7 landforms + 5 capitals + 4 specialty domains) & moving_camera_sequences
  assert.ok(Array.isArray(cfg.specialty_cameras) && cfg.specialty_cameras.length === 16, 'delivery config defines 16 specialty_cameras');
  const lfSeen = new Set();
  const capSeen = new Set();
  const domSeen = new Set();
  for (const sc of cfg.specialty_cameras) {
    assert.equal(sc.shot_kind, 'specialty', `${sc.id} must declare shot_kind=specialty`);
    assert.ok(sc.pos[0] >= minX && sc.pos[0] <= maxX, `${sc.id} X in atlas bounds`);
    assert.ok(sc.pos[2] >= minZ && sc.pos[2] <= maxZ, `${sc.id} Z in atlas bounds`);
    if (sc.landform_family) lfSeen.add(sc.landform_family);
    if (sc.capital_id) capSeen.add(sc.capital_id);
    if (sc.specialty_domain) domSeen.add(sc.specialty_domain);
  }
  assert.equal(lfSeen.size, 7, 'specialty_cameras cover all 7 landform families');
  assert.equal(capSeen.size, 5, 'specialty_cameras cover all 5 capitals');
  assert.equal(domSeen.size, 4, 'specialty_cameras cover all 4 specialty domains');

  assert.ok(Array.isArray(cfg.moving_camera_sequences) && cfg.moving_camera_sequences.length >= 1, 'delivery config defines moving_camera_sequences');
  assert.ok(cfg.moving_camera_sequences[0].waypoints.length >= 4, 'moving camera sequence has >= 4 waypoints');
  assert.ok(cfg.moving_camera_sequences[0].target_frames >= 30, 'moving camera sequence targets >= 30 frames');
});

test('check-delivery-visual-receipts accepts valid 72-shot native_1080p and dual-profile bundles', () => {
  const cfg = loadDeliveryConfig(REPO_ROOT);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'delivery-visual-pass-'));
  try {
    const nativeDir = path.join(tmp, 'native_1080p');
    const playerDir = path.join(tmp, 'default_player_scaling');
    buildSyntheticTourBundle(nativeDir, cfg, { profile: 'native_1080p' });
    buildSyntheticTourBundle(playerDir, cfg, {
      profile: 'default_player_scaling',
      viewport: [2560, 1440],
      internal_resolution: [1920, 1080],
    });

    const single = validateDeliveryTourReceipt({ dir: nativeDir, expectedProfile: 'native_1080p' });
    assert.equal(single.ok, true, JSON.stringify(single.failures));
    assert.equal(single.total_verified, 72);
    assert.equal(single.all_72_shots_verified, true);
    assert.equal(single.noon_clear_independent_pass, true);
    assert.equal(single.overcast_independent_pass, true);

    const dual = validateDualProfileDeliveryReceipts({
      nativeDir,
      playerScalingDir: playerDir,
    });
    assert.equal(dual.ok, true, JSON.stringify(dual.failures));
    assert.equal(dual.native_1080p.total_verified, 72);
    assert.equal(dual.default_player_scaling.total_verified, 72);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('check-delivery-visual-receipts hard-rejects Dummy, Headless, Mock, CPU Replay, and software GPUs', () => {
  const cfg = loadDeliveryConfig(REPO_ROOT);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'delivery-visual-spoof-'));
  try {
    const cases = [
      { name: 'dummy_headless', overrides: { device: 'Dummy/Headless', driver: 'dummy', proof_backend: 'dummy_headless', graphics_api: 'dummy', display_server: 'headless' } },
      { name: 'mock_hook', overrides: { is_mock_test: true, proof_backend: 'mock_forward_plus_test' } },
      { name: 'cpu_replay', overrides: { device: 'CPU Replay Renderer', proof_backend: 'cpu_replay', is_cpu_replay: true } },
      { name: 'swiftshader', overrides: { device: 'Google SwiftShader', driver: 'vulkan 1.3' } },
      { name: 'basic_render', overrides: { device: 'Microsoft Basic Render Driver', driver: 'd3d12' } },
      { name: 'flag_false', overrides: { is_native_gpu_verified: false } },
    ];

    for (const c of cases) {
      const dir = path.join(tmp, c.name);
      buildSyntheticTourBundle(dir, cfg, { profile: 'native_1080p', ...c.overrides });
      const res = validateDeliveryTourReceipt({ dir, expectedProfile: 'native_1080p' });
      assert.equal(res.ok, false, `Case ${c.name} MUST be rejected`);
      assert.ok(res.spoofed_claims.length > 0, `Case ${c.name} must flag spoofed_claims`);
    }

    assert.equal(
      validateNativeGpuIdentity({
        device: 'NVIDIA GeForce RTX 4060',
        driver: 'vulkan 1.3.280',
        renderer: 'forward_plus',
        graphics_api: 'vulkan',
        display_server: 'Windows',
        proof_backend: 'godot_native_forward_plus',
        native_godot_forward_plus: true,
        is_native_gpu_verified: true,
        is_mock_test: false,
      }).valid,
      true
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('check-delivery-visual-receipts rejects missing shots, dusk-compensated noon/overcast, mixed profiles, and corrupt SHA-256', () => {
  const cfg = loadDeliveryConfig(REPO_ROOT);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'delivery-visual-neg-'));
  try {
    // 1. Missing overcast shot -> fails overcast_independent_pass and 72-shot coverage
    const dirMissing = path.join(tmp, 'missing_overcast');
    buildSyntheticTourBundle(dirMissing, cfg, {
      profile: 'native_1080p',
      mutateReceipt: (rec) => {
        rec.captures = rec.captures.filter((s) => s.camera_id !== 'noon_market_plaza__overcast');
        rec.captures_completed = rec.captures.length;
      },
    });
    const resMissing = validateDeliveryTourReceipt({ dir: dirMissing, expectedProfile: 'native_1080p' });
    assert.equal(resMissing.ok, false);
    assert.equal(resMissing.overcast_independent_pass, false);
    assert.ok(resMissing.missing_shots.includes('noon_market_plaza__overcast'));

    // 2. Dusk-compensated noon_clear -> hard-rejected
    const dirDuskNoon = path.join(tmp, 'dusk_noon');
    buildSyntheticTourBundle(dirDuskNoon, cfg, {
      profile: 'native_1080p',
      mutateReceipt: (rec) => {
        const s = rec.captures.find((x) => x.camera_id === 'noon_market_plaza__noon_clear');
        s.resolved_lighting.lighting_preset = 'sundown_golden';
      },
    });
    const resDuskNoon = validateDeliveryTourReceipt({ dir: dirDuskNoon, expectedProfile: 'native_1080p' });
    assert.equal(resDuskNoon.ok, false);
    assert.equal(resDuskNoon.noon_clear_independent_pass, false);
    assert.ok(resDuskNoon.failures.some((f) => f.id.includes('noon_clear_dusk_compensation_forbidden')));

    // 3. Mixed native_1080p and default_player_scaling -> hard-rejected
    const dirMixed = path.join(tmp, 'mixed_profiles');
    buildSyntheticTourBundle(dirMixed, cfg, {
      profile: 'native_1080p',
      mutateReceipt: (rec) => {
        rec.captures[3].scaling_mode = 'default_player_scaling';
        rec.captures[3].tour_profile = 'default_player_scaling';
      },
    });
    const resMixed = validateDeliveryTourReceipt({ dir: dirMixed, expectedProfile: 'native_1080p' });
    assert.equal(resMixed.ok, false);
    assert.ok(resMixed.failures.some((f) => f.id.includes('mixed_scaling_profiles')));

    // 4. native_1080p downscaled internal_resolution -> hard-rejected
    const dirScaled = path.join(tmp, 'downscaled_native');
    buildSyntheticTourBundle(dirScaled, cfg, {
      profile: 'native_1080p',
      viewport: [1920, 1080],
      internal_resolution: [1280, 720],
    });
    const resScaled = validateDeliveryTourReceipt({ dir: dirScaled, expectedProfile: 'native_1080p' });
    assert.equal(resScaled.ok, false);
    assert.ok(resScaled.failures.some((f) => f.id.includes('native_1080p_resolution_mismatch')));

    // 5. Corrupt / zero SHA-256 and missing required field
    const dirBadSha = path.join(tmp, 'bad_sha');
    buildSyntheticTourBundle(dirBadSha, cfg, {
      profile: 'native_1080p',
      mutateReceipt: (rec) => {
        rec.captures[0].screenshot_sha256 = ZERO_SHA256;
        rec.captures[1].screenshot_sha256 = EMPTY_SHA256;
        delete rec.captures[2].asset_manifest_hash;
      },
    });
    const resBadSha = validateDeliveryTourReceipt({ dir: dirBadSha, expectedProfile: 'native_1080p' });
    assert.equal(resBadSha.ok, false);
    assert.ok(resBadSha.failures.some((f) => f.id.includes('shot_invalid_screenshot_sha256')));
    assert.ok(resBadSha.failures.some((f) => f.id.includes('shot_missing_required_fields')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('validator --self-check CLI passes cleanly', () => {
  const selfRes = runSelfCheck();
  assert.equal(selfRes.ok, true);
  const out = execFileSync(
    process.execPath,
    [path.join(REPO_ROOT, 'scripts/visual/check-delivery-visual-receipts.mjs'), '--self-check'],
    { encoding: 'utf8' }
  );
  const parsed = JSON.parse(out);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.pass_72_shots, true);
  assert.equal(parsed.rejected_dummy, true);
  assert.equal(parsed.rejected_mixed_profiles, true);
});

test('GDScript and PowerShell deliverables satisfy CLI, receipt schema, and hygiene contracts', () => {
  const captureGd = fs.readFileSync(path.join(REPO_ROOT, 'godot/scripts/seed_native_visual_capture.gd'), 'utf8');
  const desktopGd = fs.readFileSync(path.join(REPO_ROOT, 'godot/scripts/desktop_main.gd'), 'utf8');
  const verifyPs1 = fs.readFileSync(path.join(REPO_ROOT, 'scripts/visual/verify-desktop.ps1'), 'utf8');
  const deliveryJson = fs.readFileSync(path.join(REPO_ROOT, 'godot/data/visual_tour_delivery.json'), 'utf8');
  const validatorMjs = fs.readFileSync(path.join(REPO_ROOT, 'scripts/visual/check-delivery-visual-receipts.mjs'), 'utf8');

  // Every required per-shot receipt key is emitted by seed_native_visual_capture.gd
  for (const field of REQUIRED_SHOT_FIELDS) {
    assert.ok(
      captureGd.includes(`"${field}":`),
      `seed_native_visual_capture.gd must emit receipt field "${field}"`
    );
  }
  assert.ok(captureGd.includes('DELIVERY_TOUR_CONFIG_PATH'));
  assert.ok(captureGd.includes('is_trusted_native_gpu_probe'));

  // DesktopMain supports --visual-tour=delivery, --tour-profile, --cameras, --conditions
  assert.ok(desktopGd.includes('VISUAL_TOUR_DELIVERY_CONFIG_PATH'));
  assert.ok(desktopGd.includes('--tour-profile='));
  assert.ok(desktopGd.includes('--cameras='));
  assert.ok(desktopGd.includes('--conditions='));
  assert.ok(desktopGd.includes('default_player_scaling'));
  assert.ok(desktopGd.includes('native_1080p'));

  // verify-desktop.ps1 supports separated native_1080p and default_player_scaling passes + M1-01 & M4-03 strict validators
  assert.ok(verifyPs1.includes('--visual-tour=delivery'));
  assert.ok(verifyPs1.includes('native_1080p'));
  assert.ok(verifyPs1.includes('default_player_scaling'));
  assert.ok(verifyPs1.includes('check-delivery-visual-receipts.mjs'));
  assert.ok(verifyPs1.includes('check-delivery-visuals.mjs'));
  assert.ok(verifyPs1.includes('--native-receipts'));
  assert.ok(verifyPs1.includes('--scaling-receipts'));
  assert.ok(verifyPs1.includes('--strict'));
  assert.ok(verifyPs1.includes('--verify-files'));
  assert.ok(verifyPs1.includes('--resolution'));
  assert.ok(verifyPs1.includes('1920x1080'));
  assert.ok(captureGd.includes('"visual_metrics":'));
  assert.ok(captureGd.includes('"specialty_shots":'));
  assert.ok(captureGd.includes('"moving_camera_sequences":'));

  // Hygiene: zero spaced middots (' \u00b7 ') and zero Unicode emoji across all deliverables
  const emojiRe = /\p{Extended_Pictographic}/u;
  for (const [name, src] of [
    ['seed_native_visual_capture.gd', captureGd],
    ['desktop_main.gd', desktopGd],
    ['verify-desktop.ps1', verifyPs1],
    ['visual_tour_delivery.json', deliveryJson],
    ['check-delivery-visual-receipts.mjs', validatorMjs],
  ]) {
    assert.equal(src.includes(' \u00b7 '), false, `${name} must contain zero spaced middots`);
    assert.equal(emojiRe.test(src), false, `${name} must contain zero Unicode emoji`);
  }
});
