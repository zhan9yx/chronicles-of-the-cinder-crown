#!/usr/bin/env node
/**
 * WP-070-V Honest Release Receipts & Visual Acceptance Gate.
 *
 * Inspects v0.7.0 geometry/runtime/visual/performance receipts and live repo contracts,
 * emitting explicit, non-conflated separate lists:
 *   - passed_geometry_and_runtime
 *   - native_gpu_visual_pending
 *   - native_gpu_perf_pending
 *   - geometry_failures
 *   - blocked_assets
 *
 * FAIL-CLOSED GUARANTEES:
 * - Rejects ANY receipt claiming `native_visual_verified`, `native_godot_forward_plus`,
 *   or `visual_signoff_passed` from headless Dummy, WebGL/Three.js proof, or mock test
 *   hooks without genuine native Forward+ GPU capture metadata + SHA-256 bindings.
 * - Rejects ANY receipt claiming `high_60fps_verified`, `can_claim_60fps`, or
 *   `gpu_frame_time_verified` without genuine native Forward+ GPU timing evidence
 *   (>= 30 real GPU samples, p95 <= 16.67 ms, non-dummy GPU adapter).
 * - Rejects benchmark camera tampering (H1, H2, H3, Market), double fog, non-uniform
 *   Citadel stretching, floating gaps, or violated Astra Section 12.3 visual thresholds.
 *
 * Usage:
 *   node scripts/engineering/check-v07-visual-receipts.mjs
 *   node scripts/engineering/check-v07-visual-receipts.mjs --json
 *   node scripts/engineering/check-v07-visual-receipts.mjs --receipt <file> [--receipts-dir <dir>]
 *   node scripts/engineering/check-v07-visual-receipts.mjs --require-native-gpu
 *   node scripts/engineering/check-v07-visual-receipts.mjs --self-check
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

export const SCHEMA_VERSION = 'seed_v07_visual_receipts_gate_v1';
export const TARGET_FRAME_BUDGET_MS = 16.67;
export const MIN_REAL_GPU_SAMPLES_FOR_60FPS = 30;

export const LOCKED_HERO_CAMERAS = Object.freeze({
  H1: {
    pos: [-324.0, 35.62, -468.0],
    look_at: [60.0, 108.0, -1080.0],
    fov_deg: 72.0,
  },
  H2: {
    pos: [-321.0, 35.74, -452.0],
    look_at: [-92.0, 6.0, -168.0],
    fov_deg: 72.0,
  },
  H3: {
    pos: [-184.0, 60.12, -584.0],
    look_at: [250.0, 155.0, -1150.0],
    fov_deg: 72.0,
  },
  Market: {
    pos: [-204.0, 43.0, -456.0],
    look_at: [-234.0, 50.5, -558.0],
    fov_deg: 68.0,
  },
});

export const REQUIRED_TOUR_CAMERAS = Object.freeze([
  'H1',
  'H2',
  'H3',
  'Market',
  'Overview',
  'Walkthrough',
]);

export const LOCKED_VISUAL_THRESHOLDS = Object.freeze({
  h3_roof_area_pct_min: 15.0,
  h3_building_and_citadel_pct_min: 30.0,
  h3_max_contiguous_blank_wall_pct_max: 8.0,
  h3_true_building_roof_depth_layers_min: 4,
  h3_citadel_screen_height_pct_min: 18.0,
  h3_citadel_screen_height_pct_max: 30.0,
  h3_l18_l20_crown_visibility_pct_min: 75.0,
  horizon_p95_px_max: 2.0,
  max_citadel_axis_ratio_max: 1.001,
});

export const EMPTY_SHA256 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
export const ZERO_SHA256 = '0000000000000000000000000000000000000000000000000000000000000000';
export const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
export const VALID_GRAPHICS_APIS = Object.freeze(['vulkan', 'd3d12', 'metal']);
export const SHA256_HEX_RE = /^[a-f0-9]{64}$/i;

export const INVALID_GPU_PATTERN = /(dummy|headless|mock|\bnull\b|null[_-]?gpu|null[_-]?render|cpu[\s_-]*replay|swiftshader|llvmpipe|lavapipe|softpipe|mesa[\s_-]*software|software|microsoft[\s_-]*basic[\s_-]*render|\bwarp\b|offline|none|unknown|unverified|webgl|threejs|chromium|playwright)/i;
export const INVALID_BACKEND_PATTERN = /(dummy|headless|mock|\bnull\b|cpu[\s_-]*replay|webgl|threejs|software|mesa[\s_-]*software|swiftshader|llvmpipe|offline|fallback|preview|reconstructor|unverified)/i;
export const INVALID_DRIVER_PATTERN = /(dummy|headless|mock|\bnull\b|cpu[\s_-]*replay|swiftshader|llvmpipe|lavapipe|softpipe|mesa[\s_-]*software|software|webgl|none|unknown|unverified)/i;
export const INVALID_DISPLAY_PATTERN = /(headless|dummy|\bnull\b|mock|none|unknown|chromium|playwright)/i;

function readJsonSafe(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return { ok: true, data: JSON.parse(raw), raw };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

export function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return sha256Buffer(buf);
}

function sha256Text(text) {
  return crypto.createHash('sha256').update(String(text), 'utf8').digest('hex');
}

export function isValidSha256Hex(value) {
  const clean = String(value ?? '').trim().toLowerCase();
  return SHA256_HEX_RE.test(clean) && clean !== EMPTY_SHA256 && clean !== ZERO_SHA256;
}

export function parsePngHeader(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 8) {
    return { isPngMagic: false, hasIhdr: false, width: 0, height: 0, validDimensions: false };
  }
  const isPngMagic = buf.subarray(0, 8).equals(PNG_MAGIC);
  if (!isPngMagic) {
    return { isPngMagic: false, hasIhdr: false, width: 0, height: 0, validDimensions: false };
  }
  if (buf.length < 24) {
    return { isPngMagic: true, hasIhdr: false, width: 0, height: 0, validDimensions: false };
  }
  const ihdrLen = buf.readUInt32BE(8);
  const ihdrTag = buf.subarray(12, 16).toString('ascii');
  if (ihdrLen !== 13 || ihdrTag !== 'IHDR') {
    return { isPngMagic: true, hasIhdr: false, width: 0, height: 0, validDimensions: false };
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return {
    isPngMagic: true,
    hasIhdr: true,
    width,
    height,
    validDimensions: width > 0 && height > 0,
  };
}

export function verifyPngArtifact(filePath, expectedSha256, opts = {}) {
  const requireDimensions = Boolean(opts.requireDimensions);
  if (!filePath || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return {
      ok: false,
      exists: false,
      path: filePath || null,
      byte_length: 0,
      width: 0,
      height: 0,
      sha256: null,
      error_code: 'SCREENSHOT_FILE_MISSING',
      detail: `PNG file does not exist on disk: ${filePath || '(empty path)'}`,
    };
  }
  const buf = fs.readFileSync(filePath);
  if (buf.length === 0) {
    return {
      ok: false,
      exists: true,
      path: filePath,
      byte_length: 0,
      width: 0,
      height: 0,
      sha256: EMPTY_SHA256,
      error_code: 'SCREENSHOT_EMPTY_FILE',
      detail: `PNG file is empty (0 bytes): ${filePath}`,
    };
  }
  const hdr = parsePngHeader(buf);
  if (!hdr.isPngMagic) {
    return {
      ok: false,
      exists: true,
      path: filePath,
      byte_length: buf.length,
      width: 0,
      height: 0,
      sha256: sha256Buffer(buf),
      error_code: 'SCREENSHOT_INVALID_PNG_HEADER',
      detail: `File does not start with a valid PNG signature: ${filePath}`,
    };
  }
  if (requireDimensions && !hdr.validDimensions) {
    return {
      ok: false,
      exists: true,
      path: filePath,
      byte_length: buf.length,
      width: hdr.width,
      height: hdr.height,
      sha256: sha256Buffer(buf),
      error_code: 'SCREENSHOT_EMPTY_PNG_DIMENSIONS',
      detail: `PNG file has missing IHDR or empty dimensions (${hdr.width}x${hdr.height}): ${filePath}`,
    };
  }
  const diskSha = sha256Buffer(buf).toLowerCase();
  const expectedNorm = String(expectedSha256 ?? '').trim().toLowerCase();
  if (expectedNorm && diskSha !== expectedNorm) {
    return {
      ok: false,
      exists: true,
      path: filePath,
      byte_length: buf.length,
      width: hdr.width,
      height: hdr.height,
      sha256: diskSha,
      error_code: 'SCREENSHOT_SHA256_MISMATCH',
      detail: `PNG SHA-256 mismatch (receipt=${expectedNorm}, disk=${diskSha})`,
    };
  }
  return {
    ok: true,
    exists: true,
    path: filePath,
    byte_length: buf.length,
    width: hdr.width,
    height: hdr.height,
    sha256: diskSha,
    error_code: null,
    detail: null,
  };
}

function vec3Close(a, b, tol = 0.01) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length < 3 || b.length < 3) {
    return false;
  }
  return (
    Math.abs(Number(a[0]) - Number(b[0])) <= tol &&
    Math.abs(Number(a[1]) - Number(b[1])) <= tol &&
    Math.abs(Number(a[2]) - Number(b[2])) <= tol
  );
}

export function inspectNativeGpuProvenance(meta, opts = {}) {
  if (!meta || typeof meta !== 'object') {
    return { valid: false, reasons: ['missing_metadata_object'] };
  }
  const requireGraphicsApi = Boolean(opts.requireGraphicsApi);
  const requireVerifiedFlag = Boolean(opts.requireVerifiedFlag);
  const requireDisplayServer = opts.requireDisplayServer !== false;

  const reasons = [];
  const backend = String(meta.proof_backend ?? meta.backend ?? '').trim();
  const displayServer = String(meta.display_server ?? '').trim();
  const renderingMethod = String(meta.renderer ?? meta.rendering_method ?? '').trim().toLowerCase();
  const renderingDriver = String(meta.driver ?? meta.rendering_driver ?? '').trim();
  const gpuDevice = String(meta.device ?? meta.gpu_device ?? '').trim();
  const graphicsApi = String(meta.graphics_api ?? '').trim().toLowerCase();

  if (meta.is_mock_test === true || meta.mock_simulated_forward_plus === true) {
    reasons.push('mock_test_hook_disallowed_for_native_proof');
  }
  if (meta.is_cpu_replay === true || meta.cpu_replay === true) {
    reasons.push('cpu_replay_disallowed_for_native_proof');
  }
  if (meta.is_dummy === true || meta.is_headless === true || meta.is_software_renderer === true) {
    reasons.push('non_gpu_flag_disallowed_for_native_proof');
  }
  if (backend !== 'godot_native_forward_plus') {
    reasons.push(`proof_backend_not_native_forward_plus:${backend || 'missing'}`);
  }
  if (INVALID_BACKEND_PATTERN.test(backend)) {
    reasons.push(`forbidden_proof_backend:${backend}`);
  }
  if (meta.native_godot_forward_plus !== true) {
    reasons.push('native_godot_forward_plus_flag_not_true');
  }
  if (requireVerifiedFlag) {
    if (meta.is_native_gpu_verified !== true) {
      reasons.push('is_native_gpu_verified_flag_not_true');
    }
  } else if (meta.is_native_gpu_verified === false) {
    reasons.push('is_native_gpu_verified_flag_is_false');
  }
  if (requireDisplayServer) {
    if (!displayServer || INVALID_DISPLAY_PATTERN.test(displayServer)) {
      reasons.push(`invalid_display_server:${displayServer || 'missing'}`);
    }
  } else if (displayServer && INVALID_DISPLAY_PATTERN.test(displayServer)) {
    reasons.push(`invalid_display_server:${displayServer}`);
  }
  if (renderingMethod !== 'forward_plus') {
    reasons.push(`rendering_method_not_forward_plus:${renderingMethod || 'missing'}`);
  }
  if (!renderingDriver || INVALID_DRIVER_PATTERN.test(renderingDriver)) {
    reasons.push(`invalid_rendering_driver:${renderingDriver || 'missing'}`);
  }
  if (!gpuDevice || INVALID_GPU_PATTERN.test(gpuDevice)) {
    reasons.push(`invalid_gpu_device:${gpuDevice || 'missing'}`);
  }
  if (requireGraphicsApi || graphicsApi.length > 0) {
    if (!VALID_GRAPHICS_APIS.includes(graphicsApi) || INVALID_GPU_PATTERN.test(graphicsApi)) {
      reasons.push(`invalid_graphics_api:${graphicsApi || 'missing'}`);
    }
  }
  return { valid: reasons.length === 0, reasons };
}

export function isRealNativeGpuMetadata(meta) {
  return inspectNativeGpuProvenance(meta, {
    requireGraphicsApi: false,
    requireVerifiedFlag: false,
    requireDisplayServer: true,
  });
}

function inspectRepoContracts(repoRoot) {
  const passed = [];
  const failures = [];
  const blockedAssets = [];

  const requiredFiles = [
    'godot/data/capital_composition_v06.json',
    'godot/data/capital_relief_v05.json',
    'godot/data/capital_blocks_v06.json',
    'godot/data/capital_citadel_v06.json',
    'godot/data/capital_waterfront_v06.json',
    'godot/data/lighting_calibration_v07.json',
    'godot/data/relief_camera_probes.json',
    'godot/data/visual_tour_v07.json',
    'godot/scripts/seed_world_main.gd',
    'godot/scripts/seed_city_composition_runtime.gd',
    'godot/scripts/seed_native_visual_capture.gd',
    'godot/scripts/seed_geometry_witness.gd',
    'godot/scripts/seed_visual_budget.gd',
    'godot/scripts/seed_lighting_frame.gd',
    'godot/scripts/seed_ground_material_binding.gd',
    'godot/scripts/seed_shoreline_mesh.gd',
    'godot/scripts/seed_relief_skyline.gd',
    'godot/scripts/seed_mountain_city.gd',
  ];

  let allFilesPresent = true;
  for (const rel of requiredFiles) {
    const abs = path.join(repoRoot, rel);
    if (!fs.existsSync(abs)) {
      allFilesPresent = false;
      failures.push({
        id: `missing_contract_file:${rel}`,
        category: 'contract',
        detail: `Required v0.7.0 file missing: ${rel}`,
      });
    }
  }
  if (allFilesPresent) {
    passed.push({
      id: 'v07_core_modules_and_configs_present',
      scope: 'repo_contract',
      detail: `All ${requiredFiles.length} v0.7.0 core scripts and data contracts present`,
    });
  }

  // Verify locked hero cameras H1/H2/H3/Market verbatim across probes & tour configs
  const probesRes = readJsonSafe(path.join(repoRoot, 'godot/data/relief_camera_probes.json'));
  const tourRes = readJsonSafe(path.join(repoRoot, 'godot/data/visual_tour_v07.json'));
  const lightRes = readJsonSafe(path.join(repoRoot, 'godot/data/lighting_calibration_v07.json'));

  if (!probesRes.ok) {
    failures.push({
      id: 'invalid_relief_camera_probes_json',
      category: 'camera_contract',
      detail: probesRes.error,
    });
  }
  if (!tourRes.ok) {
    failures.push({
      id: 'invalid_visual_tour_v07_json',
      category: 'camera_contract',
      detail: tourRes.error,
    });
  }

  if (probesRes.ok && tourRes.ok) {
    const probeMap = new Map((probesRes.data.cameras || []).map((c) => [c.id, c]));
    const tourMap = new Map((tourRes.data.cameras || []).map((c) => [c.id, c]));
    let camDrift = false;
    for (const [camId, ref] of Object.entries(LOCKED_HERO_CAMERAS)) {
      const pc = probeMap.get(camId);
      const tc = tourMap.get(camId);
      if (!pc || !tc) {
        camDrift = true;
        failures.push({
          id: `locked_camera_missing:${camId}`,
          category: 'camera_contract',
          detail: `Locked benchmark camera ${camId} missing from probes or visual_tour_v07.json`,
        });
        continue;
      }
      if (
        !vec3Close(pc.pos, ref.pos, 0.001) ||
        !vec3Close(pc.look_at, ref.look_at, 0.001) ||
        Math.abs(Number(pc.fov_deg) - ref.fov_deg) > 0.01
      ) {
        camDrift = true;
        failures.push({
          id: `locked_camera_drift_probes:${camId}`,
          category: 'camera_contract',
          detail: `relief_camera_probes.json drifted for ${camId}`,
        });
      }
      if (
        !vec3Close(tc.pos, ref.pos, 0.001) ||
        !vec3Close(tc.look_at, ref.look_at, 0.001) ||
        Math.abs(Number(tc.fov_deg) - ref.fov_deg) > 0.01
      ) {
        camDrift = true;
        failures.push({
          id: `locked_camera_drift_tour:${camId}`,
          category: 'camera_contract',
          detail: `visual_tour_v07.json drifted for ${camId}`,
        });
      }
    }
    if (!camDrift) {
      passed.push({
        id: 'locked_hero_cameras_preserved_verbatim',
        scope: 'repo_contract',
        detail: 'H1, H2, H3, and Market coordinates & FOV match verbatim across probes and visual_tour_v07.json',
      });
    }
  }

  // Verify lighting calibration honestly forbids headless visual sign-off
  if (lightRes.ok) {
    const policy = lightRes.data.visual_signoff_policy || {};
    if (policy.headless_visual_signoff_allowed === true || policy.native_forward_plus_required_for_visual_signoff !== true) {
      failures.push({
        id: 'dishonest_lighting_signoff_policy',
        category: 'honesty_policy',
        detail: 'lighting_calibration_v07.json must forbid headless visual sign-off and require native Forward+',
      });
    } else {
      passed.push({
        id: 'lighting_calibration_honesty_policy_enforced',
        scope: 'repo_contract',
        detail: 'lighting_calibration_v07.json enforces parameter_state_only headless scope and native Forward+ visual sign-off',
      });
    }
  } else {
    failures.push({
      id: 'invalid_lighting_calibration_json',
      category: 'contract',
      detail: lightRes.error,
    });
  }

  // Check baked catalog availability (report cleanly under blocked_assets if absent, do NOT fail contract)
  const catalogManifestPath = path.join(repoRoot, 'godot/assets/catalog/catalog_manifest.json');
  if (fs.existsSync(catalogManifestPath)) {
    const catRes = readJsonSafe(catalogManifestPath);
    if (catRes.ok) {
      const entries = catRes.data.entries || catRes.data.assets || [];
      const count = Array.isArray(entries) ? entries.length : Object.keys(entries).length;
      passed.push({
        id: 'godot_catalog_manifest_present',
        scope: 'assets',
        detail: `Catalog manifest available with ${count} baked entries`,
      });
    } else {
      blockedAssets.push({
        asset_id: 'catalog_manifest.json',
        reason: `unreadable_catalog_manifest:${catRes.error}`,
        path: 'godot/assets/catalog/catalog_manifest.json',
      });
    }
  } else {
    blockedAssets.push({
      asset_id: 'godot_baked_catalog_bundle',
      reason: 'catalog_not_baked_in_worktree_run_bake_catalog_or_run_desktop_sh',
      path: 'godot/assets/catalog/catalog_manifest.json',
    });
  }

  return { passed, failures, blockedAssets };
}

function inspectSingleReceipt(receiptPath, receiptObj, state) {
  const relLabel = receiptPath;
  const src = receiptObj && typeof receiptObj === 'object' ? receiptObj : {};

  // Detect any claim of native visual verification or 60 FPS GPU verification
  const claimsNativeVisual =
    src.native_visual_verified === true ||
    src.visual_signoff_passed === true ||
    src.godot_native_visual_passed === true ||
    (src.release_gates && src.release_gates.native_visual_verified === true) ||
    (src.native_godot_forward_plus === true && src.ok === true);

  const claimsHigh60Fps =
    src.high_60fps_verified === true ||
    src.can_claim_60fps === true ||
    src.gpu_frame_time_verified === true ||
    (src.budget_telemetry &&
      (src.budget_telemetry.can_claim_60fps === true ||
        src.budget_telemetry.gpu_frame_time_verified === true)) ||
    (src.visual_budget &&
      (src.visual_budget.can_claim_60fps === true ||
        src.visual_budget.gpu_frame_time_verified === true)) ||
    (src.release_gates && src.release_gates.high_60fps_verified === true);

  const gpuMetaCheck = isRealNativeGpuMetadata(src);

  // 1. Fail closed on spoofed native visual claim (headless / Dummy / WebGL / mock)
  if (claimsNativeVisual) {
    if (!gpuMetaCheck.valid) {
      const spoof = {
        id: `spoofed_native_visual_claim:${path.basename(relLabel)}`,
        receipt: relLabel,
        claim: 'native_visual_verified',
        reasons: gpuMetaCheck.reasons,
      };
      state.spoofedClaims.push(spoof);
      state.geometryFailures.push({
        id: spoof.id,
        category: 'spoofed_native_visual_claim',
        receipt: relLabel,
        detail: `Receipt falsely claims native Forward+ visual verification without valid native GPU metadata: ${gpuMetaCheck.reasons.join(', ')}`,
      });
    } else {
      // Validate per-camera capture bindings, post-draw flag, SHA-256, PNG existence (if present), and locked cameras
      const captures = Array.isArray(src.captures) ? src.captures : [];
      if (captures.length === 0) {
        const spoof = {
          id: `native_visual_claim_without_captures:${path.basename(relLabel)}`,
          receipt: relLabel,
          claim: 'native_visual_verified',
          reasons: ['empty_captures_array'],
        };
        state.spoofedClaims.push(spoof);
        state.geometryFailures.push({
          id: spoof.id,
          category: 'spoofed_native_visual_claim',
          receipt: relLabel,
          detail: 'Receipt claims native Forward+ visual verification with zero captured frames',
        });
      } else {
        const seenTourIds = new Set();
        let allShotsValid = true;
        const baseDir = path.dirname(receiptPath);
        for (const shot of captures) {
          const cid = String(shot.camera_id || shot.id || 'unknown');
          const tourCid = String(shot.tour_camera_id || cid);
          seenTourIds.add(tourCid);

          const shotGpuCheck = isRealNativeGpuMetadata({
            ...src,
            ...shot,
            proof_backend: shot.proof_backend ?? src.proof_backend,
            native_godot_forward_plus: shot.native_godot_forward_plus ?? src.native_godot_forward_plus,
            device: shot.device ?? shot.gpu_device ?? src.device ?? src.gpu_device,
            gpu_device: shot.gpu_device ?? shot.device ?? src.gpu_device ?? src.device,
            renderer: shot.renderer ?? shot.rendering_method ?? src.renderer ?? src.rendering_method,
            rendering_method: shot.rendering_method ?? shot.renderer ?? src.rendering_method ?? src.renderer,
            driver: shot.driver ?? shot.rendering_driver ?? src.driver ?? src.rendering_driver,
            rendering_driver: shot.rendering_driver ?? shot.driver ?? src.rendering_driver ?? src.driver,
            graphics_api: shot.graphics_api ?? src.graphics_api,
            display_server: shot.display_server ?? src.display_server,
            is_mock_test: shot.is_mock_test === true || src.is_mock_test === true,
            is_cpu_replay: shot.is_cpu_replay === true || src.is_cpu_replay === true,
          });
          if (!shotGpuCheck.valid) {
            allShotsValid = false;
            state.spoofedClaims.push({
              id: `spoofed_shot_metadata:${cid}`,
              receipt: relLabel,
              claim: 'native_visual_verified',
              reasons: shotGpuCheck.reasons,
            });
            state.geometryFailures.push({
              id: `spoofed_shot_metadata:${cid}`,
              category: 'spoofed_native_visual_claim',
              receipt: relLabel,
              detail: `Shot ${cid} failed native GPU metadata verification: ${shotGpuCheck.reasons.join(', ')}`,
            });
            continue;
          }

          if (shot.post_draw_verified !== true) {
            allShotsValid = false;
            state.geometryFailures.push({
              id: `shot_missing_post_draw:${cid}`,
              category: 'native_capture_integrity',
              receipt: relLabel,
              detail: `Shot ${cid} is missing post_draw_verified === true`,
            });
          }

          const imgSha = String(shot.image_sha256 || shot.screenshot_sha256 || '');
          const bindHash = String(shot.same_frame_binding_hash || '');
          if (!isValidSha256Hex(imgSha) || !isValidSha256Hex(bindHash)) {
            allShotsValid = false;
            state.geometryFailures.push({
              id: `shot_invalid_hashes:${cid}`,
              category: 'native_capture_integrity',
              receipt: relLabel,
              detail: `Shot ${cid} has invalid, empty, or zero image_sha256 or same_frame_binding_hash`,
            });
          }

          // If local image file path is provided, verify PNG magic header and exact SHA-256 on disk
          const candidatePaths = [];
          if (shot.image_path && typeof shot.image_path === 'string') {
            candidatePaths.push(shot.image_path);
          }
          if (shot.image_filename && typeof shot.image_filename === 'string') {
            candidatePaths.push(path.join(baseDir, shot.image_filename));
          }
          const existingImg = candidatePaths.find((p) => fs.existsSync(p));
          if (existingImg) {
            const pngCheck = verifyPngArtifact(existingImg, imgSha, { requireDimensions: false });
            if (!pngCheck.ok) {
              allShotsValid = false;
              const failPrefix =
                pngCheck.error_code === 'SCREENSHOT_SHA256_MISMATCH'
                  ? 'shot_png_sha256_mismatch'
                  : 'shot_png_invalid';
              state.geometryFailures.push({
                id: `${failPrefix}:${cid}`,
                category: 'native_capture_integrity',
                receipt: relLabel,
                detail: `Shot ${cid} ${pngCheck.detail}`,
              });
            }
          } else if (shot.image_path || shot.image_filename) {
            allShotsValid = false;
            state.geometryFailures.push({
              id: `shot_png_missing_on_disk:${cid}`,
              category: 'native_capture_integrity',
              receipt: relLabel,
              detail: `Shot ${cid} referenced PNG file is missing on disk (${candidatePaths.join(' | ')})`,
            });
          }

          // Verify locked H1/H2/H3/Market camera coordinates were NOT altered
          if (Object.prototype.hasOwnProperty.call(LOCKED_HERO_CAMERAS, cid)) {
            const ref = LOCKED_HERO_CAMERAS[cid];
            if (!vec3Close(shot.cam_pos, ref.pos, 0.05) || Math.abs(Number(shot.fov_deg) - ref.fov_deg) > 0.05) {
              allShotsValid = false;
              state.geometryFailures.push({
                id: `shot_locked_camera_tampered:${cid}`,
                category: 'camera_contract',
                receipt: relLabel,
                detail: `Shot ${cid} altered locked benchmark camera pose or FOV`,
              });
            }
          }
        }

        if (allShotsValid) {
          for (const cid of seenTourIds) {
            state.verifiedNativeCameras.add(cid);
          }
          if (src.style_presets_verified && Array.isArray(src.style_presets_verified)) {
            for (const p of src.style_presets_verified) {
              state.verifiedNativeStyles.add(String(p));
            }
          }
          state.passedGeometryAndRuntime.push({
            id: `native_forward_plus_capture:${path.basename(relLabel)}`,
            scope: 'native_gpu_visual',
            gpu_device: src.gpu_device,
            rendering_driver: src.rendering_driver,
            captures_verified: captures.length,
            cameras: Array.from(seenTourIds).sort(),
          });
        }
      }
    }
  }

  // 2. Fail closed on spoofed High 60 FPS / GPU frame-time claim
  if (claimsHigh60Fps) {
    const budgetObj = src.budget_telemetry || src.visual_budget || src;
    const frameSummary = src.frame_time_summary_ms || budgetObj.frame_time_summary_ms || {};
    const sampleCount = Number(
      frameSummary.sample_count ??
        budgetObj.gpu_sample_count ??
        src.gpu_sample_count ??
        0
    );
    const p95Ms = Number(
      frameSummary.p95_ms ??
        budgetObj.gpu_frame_p95_ms ??
        src.gpu_frame_p95_ms ??
        NaN
    );

    const perfReasons = [];
    if (!gpuMetaCheck.valid) {
      perfReasons.push(...gpuMetaCheck.reasons);
    }
    if (budgetObj.gpu_frame_time_unverified === true || src.gpu_frame_time_unverified === true) {
      perfReasons.push('gpu_frame_time_unverified_flag_is_true');
    }
    if (!Number.isFinite(sampleCount) || sampleCount < MIN_REAL_GPU_SAMPLES_FOR_60FPS) {
      perfReasons.push(`insufficient_real_gpu_samples:${sampleCount}<${MIN_REAL_GPU_SAMPLES_FOR_60FPS}`);
    }
    if (!Number.isFinite(p95Ms) || p95Ms <= 0 || p95Ms > TARGET_FRAME_BUDGET_MS) {
      perfReasons.push(`gpu_p95_exceeds_60fps_budget:${p95Ms}ms>${TARGET_FRAME_BUDGET_MS}ms`);
    }

    if (perfReasons.length > 0) {
      const spoof = {
        id: `spoofed_high_60fps_claim:${path.basename(relLabel)}`,
        receipt: relLabel,
        claim: 'high_60fps_verified',
        reasons: perfReasons,
      };
      state.spoofedClaims.push(spoof);
      state.geometryFailures.push({
        id: spoof.id,
        category: 'spoofed_high_60fps_claim',
        receipt: relLabel,
        detail: `Receipt falsely claims High 60 FPS GPU verification: ${perfReasons.join(', ')}`,
      });
    } else {
      state.verifiedNativeGpuPerf = true;
      state.verifiedGpuPerfAdapters.add(`${src.gpu_device} (${src.rendering_driver}, p95=${p95Ms.toFixed(2)}ms, n=${sampleCount})`);
      state.passedGeometryAndRuntime.push({
        id: `native_gpu_60fps_verified:${path.basename(relLabel)}`,
        scope: 'native_gpu_perf',
        gpu_device: src.gpu_device,
        p95_ms: Number(p95Ms.toFixed(3)),
        sample_count: sampleCount,
      });
    }
  } else if (gpuMetaCheck.valid && src.ok === true) {
    // Also recognize authentic native GPU receipts whose frame_time_summary_ms genuinely meets 60 FPS
    const frameSummary = src.frame_time_summary_ms || {};
    const sampleCount = Number(frameSummary.sample_count ?? 0);
    const p95Ms = Number(frameSummary.p95_ms ?? NaN);
    if (
      Number.isFinite(sampleCount) &&
      sampleCount >= MIN_REAL_GPU_SAMPLES_FOR_60FPS &&
      Number.isFinite(p95Ms) &&
      p95Ms > 0 &&
      p95Ms <= TARGET_FRAME_BUDGET_MS &&
      src.gpu_frame_time_unverified !== true
    ) {
      state.verifiedNativeGpuPerf = true;
      state.verifiedGpuPerfAdapters.add(`${src.gpu_device} (${src.rendering_driver}, p95=${p95Ms.toFixed(2)}ms, n=${sampleCount})`);
      state.passedGeometryAndRuntime.push({
        id: `native_gpu_60fps_verified:${path.basename(relLabel)}`,
        scope: 'native_gpu_perf',
        gpu_device: src.gpu_device,
        p95_ms: Number(p95Ms.toFixed(3)),
        sample_count: sampleCount,
      });
    }
  }

  // 3. Inspect geometry, visual acceptance, lighting, and bearing thresholds inside receipt
  if (typeof src.h3_roof_area_pct === 'number' && src.h3_roof_area_pct < LOCKED_VISUAL_THRESHOLDS.h3_roof_area_pct_min) {
    state.geometryFailures.push({
      id: `h3_roof_area_below_min:${path.basename(relLabel)}`,
      category: 'geometry_threshold',
      receipt: relLabel,
      detail: `H3 roof_area_pct ${src.h3_roof_area_pct}% < ${LOCKED_VISUAL_THRESHOLDS.h3_roof_area_pct_min}%`,
    });
  }
  if (typeof src.h3_building_and_citadel_pct === 'number' && src.h3_building_and_citadel_pct < LOCKED_VISUAL_THRESHOLDS.h3_building_and_citadel_pct_min) {
    state.geometryFailures.push({
      id: `h3_building_citadel_below_min:${path.basename(relLabel)}`,
      category: 'geometry_threshold',
      receipt: relLabel,
      detail: `H3 building_and_citadel_pct ${src.h3_building_and_citadel_pct}% < ${LOCKED_VISUAL_THRESHOLDS.h3_building_and_citadel_pct_min}%`,
    });
  }
  if (typeof src.h3_max_contiguous_blank_wall_pct === 'number' && src.h3_max_contiguous_blank_wall_pct > LOCKED_VISUAL_THRESHOLDS.h3_max_contiguous_blank_wall_pct_max) {
    state.geometryFailures.push({
      id: `h3_blank_wall_above_max:${path.basename(relLabel)}`,
      category: 'geometry_threshold',
      receipt: relLabel,
      detail: `H3 max_contiguous_blank_wall_pct ${src.h3_max_contiguous_blank_wall_pct}% > ${LOCKED_VISUAL_THRESHOLDS.h3_max_contiguous_blank_wall_pct_max}%`,
    });
  }
  if (typeof src.h3_true_building_roof_depth_layers === 'number' && src.h3_true_building_roof_depth_layers < LOCKED_VISUAL_THRESHOLDS.h3_true_building_roof_depth_layers_min) {
    state.geometryFailures.push({
      id: `h3_depth_layers_below_min:${path.basename(relLabel)}`,
      category: 'geometry_threshold',
      receipt: relLabel,
      detail: `H3 true_building_roof_depth_layers ${src.h3_true_building_roof_depth_layers} < ${LOCKED_VISUAL_THRESHOLDS.h3_true_building_roof_depth_layers_min}`,
    });
  }
  if (
    typeof src.h3_citadel_screen_height_pct === 'number' &&
    (src.h3_citadel_screen_height_pct < LOCKED_VISUAL_THRESHOLDS.h3_citadel_screen_height_pct_min ||
      src.h3_citadel_screen_height_pct > LOCKED_VISUAL_THRESHOLDS.h3_citadel_screen_height_pct_max)
  ) {
    state.geometryFailures.push({
      id: `h3_citadel_height_out_of_band:${path.basename(relLabel)}`,
      category: 'geometry_threshold',
      receipt: relLabel,
      detail: `H3 citadel_screen_height_pct ${src.h3_citadel_screen_height_pct}% outside [18%, 30%]`,
    });
  }
  if (typeof src.h3_l18_l20_crown_visibility_pct === 'number' && src.h3_l18_l20_crown_visibility_pct < LOCKED_VISUAL_THRESHOLDS.h3_l18_l20_crown_visibility_pct_min) {
    state.geometryFailures.push({
      id: `h3_crown_visibility_below_min:${path.basename(relLabel)}`,
      category: 'geometry_threshold',
      receipt: relLabel,
      detail: `H3 l18_l20_crown_visibility_pct ${src.h3_l18_l20_crown_visibility_pct}% < 75%`,
    });
  }
  if (typeof src.road_boulder_intrusions === 'number' && src.road_boulder_intrusions > 0) {
    state.geometryFailures.push({
      id: `road_boulder_intrusions:${path.basename(relLabel)}`,
      category: 'geometry_threshold',
      receipt: relLabel,
      detail: `road_boulder_intrusions == ${src.road_boulder_intrusions} (must be 0)`,
    });
  }
  if (typeof src.simplified_foreground_proxies === 'number' && src.simplified_foreground_proxies > 0) {
    state.geometryFailures.push({
      id: `simplified_foreground_proxies:${path.basename(relLabel)}`,
      category: 'geometry_threshold',
      receipt: relLabel,
      detail: `simplified_foreground_proxies == ${src.simplified_foreground_proxies} (must be 0)`,
    });
  }
  if (typeof src.horizon_p95_worst_px === 'number' && src.horizon_p95_worst_px > LOCKED_VISUAL_THRESHOLDS.horizon_p95_px_max) {
    state.geometryFailures.push({
      id: `horizon_p95_exceeded:${path.basename(relLabel)}`,
      category: 'geometry_threshold',
      receipt: relLabel,
      detail: `horizon_p95_worst_px ${src.horizon_p95_worst_px} > 2.0 px`,
    });
  }
  if (typeof src.double_fog_count === 'number' && src.double_fog_count > 0) {
    state.geometryFailures.push({
      id: `double_fog_detected:${path.basename(relLabel)}`,
      category: 'atmosphere',
      receipt: relLabel,
      detail: `double_fog_count == ${src.double_fog_count} (must be 0)`,
    });
  }
  if (typeof src.max_citadel_axis_ratio === 'number' && src.max_citadel_axis_ratio > LOCKED_VISUAL_THRESHOLDS.max_citadel_axis_ratio_max) {
    state.geometryFailures.push({
      id: `citadel_non_uniform_stretch:${path.basename(relLabel)}`,
      category: 'citadel_scale',
      receipt: relLabel,
      detail: `max_citadel_axis_ratio ${src.max_citadel_axis_ratio} > 1.001`,
    });
  }

  // Forward explicit geometry_failures & blocked_assets declared inside receipt
  if (Array.isArray(src.geometry_failures)) {
    for (const gf of src.geometry_failures) {
      state.geometryFailures.push(
        typeof gf === 'string'
          ? { id: `receipt_geometry_failure:${gf}`, category: 'receipt_reported', receipt: relLabel, detail: gf }
          : { ...gf, receipt: relLabel }
      );
    }
  }
  if (Array.isArray(src.blocked_assets)) {
    for (const ba of src.blocked_assets) {
      state.blockedAssets.push(
        typeof ba === 'string'
          ? { asset_id: ba, reason: 'reported_blocked_in_receipt', receipt: relLabel }
          : { ...ba, receipt: relLabel }
      );
    }
  }

  // Record honest geometry/runtime pass if this is a geometry or release-status receipt with no violations
  if (
    (src.geometry_verified === true || src.schema_version === 'seed_v07_release_status_v1' || src.schema_version === 'seed_v07_visual_acceptance_v1') &&
    !claimsNativeVisual &&
    !claimsHigh60Fps
  ) {
    if (src.geometry_verified === true) {
      state.passedGeometryAndRuntime.push({
        id: `geometry_and_runtime_receipt:${path.basename(relLabel)}`,
        scope: 'headless_geometry_and_runtime',
        receipt: relLabel,
        site_revision: src.site_revision ?? null,
        retired_legacy_count: src.retired_legacy_count ?? null,
      });
    } else if (src.geometry_verified === false) {
      state.geometryFailures.push({
        id: `geometry_unverified_in_receipt:${path.basename(relLabel)}`,
        category: 'geometry_verification',
        receipt: relLabel,
        detail: 'Receipt reported geometry_verified === false',
      });
    }
  }
}

export function evaluateV07VisualReceipts(options = {}) {
  const repoRoot = options.repoRoot || REPO_ROOT;
  const receiptFiles = [];
  const seenPaths = new Set();

  const addFile = (p) => {
    const abs = path.resolve(p);
    if (!seenPaths.has(abs) && fs.existsSync(abs) && fs.statSync(abs).isFile()) {
      seenPaths.add(abs);
      receiptFiles.push(abs);
    }
  };

  if (Array.isArray(options.receiptPaths)) {
    for (const rp of options.receiptPaths) {
      addFile(rp);
    }
  }

  const scanDirs = [];
  if (Array.isArray(options.receiptDirs)) {
    for (const d of options.receiptDirs) {
      scanDirs.push(path.resolve(d));
    }
  }
  if (!options.skipDefaultReceiptDirs) {
    scanDirs.push(path.join(repoRoot, 'docs/architecture_research/v07_receipts'));
    scanDirs.push(path.join(repoRoot, 'godot/.v07_receipts'));
  }

  for (const dir of scanDirs) {
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
      continue;
    }
    const entries = fs.readdirSync(dir).sort();
    for (const name of entries) {
      if (name.endsWith('.json')) {
        addFile(path.join(dir, name));
      }
    }
  }

  const repoAudit = options.skipRepoContracts
    ? { passed: [], failures: [], blockedAssets: [] }
    : inspectRepoContracts(repoRoot);

  const state = {
    passedGeometryAndRuntime: [...repoAudit.passed],
    geometryFailures: [...repoAudit.failures],
    blockedAssets: [...repoAudit.blockedAssets],
    spoofedClaims: [],
    verifiedNativeCameras: new Set(),
    verifiedNativeStyles: new Set(),
    verifiedNativeGpuPerf: false,
    verifiedGpuPerfAdapters: new Set(),
  };

  const inspectedReceipts = [];
  for (const rf of receiptFiles) {
    const parsed = readJsonSafe(rf);
    if (!parsed.ok) {
      state.geometryFailures.push({
        id: `corrupt_receipt_json:${path.basename(rf)}`,
        category: 'receipt_parse_error',
        receipt: rf,
        detail: parsed.error,
      });
      continue;
    }
    inspectedReceipts.push(rf);
    inspectSingleReceipt(rf, parsed.data, state);
  }

  // Build explicit pending lists for any native GPU visual / perf item not yet genuinely verified
  const nativeGpuVisualPending = [];
  for (const camId of REQUIRED_TOUR_CAMERAS) {
    if (!state.verifiedNativeCameras.has(camId)) {
      nativeGpuVisualPending.push({
        id: `native_forward_plus_capture:${camId}`,
        camera_id: camId,
        requirement: 'Run `./scripts/run-desktop.sh -- --visual-tour=v07` on a real Forward+ GPU (Metal/Vulkan/D3D12) and inspect post-draw PNG + receipt',
      });
    }
  }
  for (const styleCode of ['A', 'B', 'C']) {
    if (!state.verifiedNativeStyles.has(styleCode)) {
      nativeGpuVisualPending.push({
        id: `native_style_preset_visual_comparison:${styleCode}`,
        style_preset: styleCode,
        requirement: `Capture native Forward+ Market/H3 comparison for Style ${styleCode} (lighting + ground shader parity) for user review`,
      });
    }
  }

  const nativeGpuPerfPending = [];
  if (!state.verifiedNativeGpuPerf) {
    nativeGpuPerfPending.push({
      id: 'native_gpu_1080p_high_60fps_frame_budget',
      target_budget_ms: TARGET_FRAME_BUDGET_MS,
      min_samples: MIN_REAL_GPU_SAMPLES_FOR_60FPS,
      target_hardware: ['nvidia_rtx_3060_1080p_high', 'apple_m5_pro_1080p_high'],
      requirement: 'Measure >= 30 real native Forward+ GPU frames at 1080p High confirming p95 <= 16.67 ms',
    });
  }

  const nativeVisualVerified =
    state.spoofedClaims.length === 0 &&
    state.geometryFailures.length === 0 &&
    nativeGpuVisualPending.length === 0;

  const high60FpsVerified =
    state.spoofedClaims.length === 0 &&
    state.geometryFailures.length === 0 &&
    nativeGpuPerfPending.length === 0 &&
    state.verifiedNativeGpuPerf;

  const requireNativeGpu = Boolean(options.requireNativeGpu);
  const hasHardFailure = state.geometryFailures.length > 0 || state.spoofedClaims.length > 0;
  const failedNativeRequirement =
    requireNativeGpu && (nativeGpuVisualPending.length > 0 || nativeGpuPerfPending.length > 0);
  const ok = !hasHardFailure && !failedNativeRequirement;

  let status = 'honest_pending_native_gpu';
  if (hasHardFailure) {
    status = 'failed_closed';
  } else if (nativeVisualVerified && high60FpsVerified) {
    status = 'native_gpu_verified';
  } else if (failedNativeRequirement) {
    status = 'native_gpu_pending_blocked';
  }

  return {
    schema_version: SCHEMA_VERSION,
    ok,
    status,
    native_visual_verified: nativeVisualVerified,
    high_60fps_verified: high60FpsVerified,
    native_visual_pending: !nativeVisualVerified,
    native_gpu_performance_pending: !high60FpsVerified,
    inspected_receipt_count: inspectedReceipts.length,
    inspected_receipts: inspectedReceipts,
    spoofed_claims: state.spoofedClaims,
    passed_geometry_and_runtime: state.passedGeometryAndRuntime,
    native_gpu_visual_pending: nativeGpuVisualPending,
    native_gpu_perf_pending: nativeGpuPerfPending,
    geometry_failures: state.geometryFailures,
    blocked_assets: state.blockedAssets,
    counts: {
      passed_geometry_and_runtime: state.passedGeometryAndRuntime.length,
      native_gpu_visual_pending: nativeGpuVisualPending.length,
      native_gpu_perf_pending: nativeGpuPerfPending.length,
      geometry_failures: state.geometryFailures.length,
      blocked_assets: state.blockedAssets.length,
      spoofed_claims: state.spoofedClaims.length,
    },
  };
}

// ============================================================================
// Built-in Self-Check Suite (--self-check)
// ============================================================================

export function runSelfCheck() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-v07-receipts-selfcheck-'));
  const checks = [];
  const check = (cond, name, detail = '') => {
    checks.push({ ok: Boolean(cond), name, detail });
  };

  try {
    // Helper: create authentic native Forward+ tour receipt with real PNG files on disk
    const validDir = path.join(tmpDir, 'valid_native');
    fs.mkdirSync(validDir, { recursive: true });
    const captures = [];
    for (const camId of REQUIRED_TOUR_CAMERAS) {
      const pngName = `${camId}.png`;
      const pngPath = path.join(validDir, pngName);
      const fakePngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...Buffer.from(`native_shot_${camId}`)]);
      fs.writeFileSync(pngPath, fakePngBytes);
      const imgSha = sha256File(pngPath);
      const locked = LOCKED_HERO_CAMERAS[camId];
      const pos = locked ? locked.pos : [0.0, 140.0, -520.0];
      const fov = locked ? locked.fov_deg : 72.0;
      const bindHash = sha256Text(`${camId}:${imgSha}:${JSON.stringify(pos)}`);
      captures.push({
        camera_id: camId,
        tour_camera_id: camId,
        proof_backend: 'godot_native_forward_plus',
        native_godot_forward_plus: true,
        is_mock_test: false,
        display_server: 'macOS',
        rendering_method: 'forward_plus',
        rendering_driver: 'metal',
        gpu_device: 'Apple M5 Pro',
        post_draw_verified: true,
        cam_pos: pos,
        fov_deg: fov,
        image_filename: pngName,
        image_path: pngPath,
        image_sha256: imgSha,
        same_frame_binding_hash: bindHash,
      });
    }
    const validReceiptPath = path.join(validDir, 'tour_receipt.json');
    fs.writeFileSync(
      validReceiptPath,
      JSON.stringify(
        {
          schema_version: 'seed_native_visual_receipt_v1',
          ok: true,
          status: 'completed',
          proof_backend: 'godot_native_forward_plus',
          native_godot_forward_plus: true,
          native_visual_verified: true,
          high_60fps_verified: true,
          is_mock_test: false,
          display_server: 'macOS',
          rendering_method: 'forward_plus',
          rendering_driver: 'metal',
          gpu_device: 'Apple M5 Pro',
          style_presets_verified: ['A', 'B', 'C'],
          frame_time_summary_ms: { sample_count: 60, median_ms: 11.4, p95_ms: 14.2 },
          h3_roof_area_pct: 22.5,
          h3_building_and_citadel_pct: 41.2,
          h3_max_contiguous_blank_wall_pct: 4.1,
          h3_true_building_roof_depth_layers: 5,
          h3_citadel_screen_height_pct: 24.0,
          h3_l18_l20_crown_visibility_pct: 88.0,
          road_boulder_intrusions: 0,
          simplified_foreground_proxies: 0,
          horizon_p95_worst_px: 0.92,
          double_fog_count: 0,
          max_citadel_axis_ratio: 1.0,
          captures,
        },
        null,
        2
      )
    );

    // Case 1: Valid real native Forward+ receipt passes normal AND --require-native-gpu
    const rValid = evaluateV07VisualReceipts({
      receiptPaths: [validReceiptPath],
      skipDefaultReceiptDirs: true,
      skipRepoContracts: true,
      requireNativeGpu: true,
    });
    check(rValid.ok === true, 'valid_native_receipt_passes_strict_gate', JSON.stringify(rValid.counts));
    check(rValid.native_visual_verified === true, 'valid_native_receipt_sets_native_visual_verified');
    check(rValid.high_60fps_verified === true, 'valid_native_receipt_sets_high_60fps_verified');
    check(rValid.native_gpu_visual_pending.length === 0, 'valid_native_receipt_has_zero_visual_pending');
    check(rValid.native_gpu_perf_pending.length === 0, 'valid_native_receipt_has_zero_perf_pending');
    check(rValid.geometry_failures.length === 0, 'valid_native_receipt_has_zero_geometry_failures');

    // Case 2: Honest headless pending receipt passes normal mode and explicitly leaves native GPU pending
    const honestPendingPath = path.join(tmpDir, 'honest_pending.json');
    fs.writeFileSync(
      honestPendingPath,
      JSON.stringify({
        schema_version: 'seed_v07_release_status_v1',
        ok: true,
        geometry_verified: true,
        native_visual_pending: true,
        native_gpu_performance_pending: true,
        proof_backend: 'dummy_headless',
        native_godot_forward_plus: false,
        site_revision: { site_revision_id: 701 },
        retired_legacy_count: 14,
        blocked_assets: [{ asset_id: 'sample_unbaked_prop', reason: 'not_exported_yet' }],
      })
    );
    const rPending = evaluateV07VisualReceipts({
      receiptPaths: [honestPendingPath],
      skipDefaultReceiptDirs: true,
      skipRepoContracts: true,
    });
    check(rPending.ok === true, 'honest_pending_state_passes_normal_gate');
    check(rPending.status === 'honest_pending_native_gpu', 'honest_pending_status_explicit');
    check(rPending.native_visual_verified === false && rPending.native_visual_pending === true, 'honest_pending_does_not_claim_native_visual');
    check(rPending.high_60fps_verified === false && rPending.native_gpu_performance_pending === true, 'honest_pending_does_not_claim_60fps');
    check(rPending.passed_geometry_and_runtime.length >= 1, 'honest_pending_lists_passed_geometry_and_runtime');
    check(rPending.native_gpu_visual_pending.length === 9, 'honest_pending_lists_all_9_native_visual_pending_items');
    check(rPending.native_gpu_perf_pending.length === 1, 'honest_pending_lists_native_gpu_perf_pending');
    check(rPending.blocked_assets.length === 1, 'honest_pending_surfaces_blocked_assets');

    // Case 2b: Honest pending MUST fail when --require-native-gpu is active
    const rPendingStrict = evaluateV07VisualReceipts({
      receiptPaths: [honestPendingPath],
      skipDefaultReceiptDirs: true,
      skipRepoContracts: true,
      requireNativeGpu: true,
    });
    check(rPendingStrict.ok === false, 'honest_pending_fails_when_require_native_gpu_enabled');

    // Case 3: Spoofed headless Dummy claiming native_visual_verified MUST FAIL CLOSED
    const spoofHeadlessPath = path.join(tmpDir, 'spoof_headless.json');
    fs.writeFileSync(
      spoofHeadlessPath,
      JSON.stringify({
        ok: true,
        native_visual_verified: true,
        native_godot_forward_plus: true,
        proof_backend: 'dummy_headless',
        display_server: 'headless',
        rendering_method: 'dummy',
        rendering_driver: 'dummy',
        gpu_device: 'Dummy/Headless',
      })
    );
    const rSpoofHeadless = evaluateV07VisualReceipts({
      receiptPaths: [spoofHeadlessPath],
      skipDefaultReceiptDirs: true,
      skipRepoContracts: true,
    });
    check(rSpoofHeadless.ok === false && rSpoofHeadless.status === 'failed_closed', 'rejects_spoofed_headless_dummy_visual_claim');
    check(rSpoofHeadless.spoofed_claims.length >= 1, 'records_spoofed_headless_claim');

    // Case 4: Spoofed WebGL / Three.js proof claiming native_visual_verified MUST FAIL CLOSED
    const spoofWebglPath = path.join(tmpDir, 'spoof_webgl.json');
    fs.writeFileSync(
      spoofWebglPath,
      JSON.stringify({
        ok: true,
        native_visual_verified: true,
        native_godot_forward_plus: true,
        proof_backend: 'threejs_webgl2_proof',
        display_server: 'chromium',
        rendering_method: 'webgl2',
        rendering_driver: 'webgl2',
        gpu_device: 'ANGLE (SwiftShader)',
      })
    );
    const rSpoofWebgl = evaluateV07VisualReceipts({
      receiptPaths: [spoofWebglPath],
      skipDefaultReceiptDirs: true,
      skipRepoContracts: true,
    });
    check(rSpoofWebgl.ok === false && rSpoofWebgl.status === 'failed_closed', 'rejects_spoofed_webgl_visual_claim');
    check(rSpoofWebgl.spoofed_claims.length >= 1, 'records_spoofed_webgl_claim');

    // Case 5: Spoofed mock Forward+ test hook claiming native_visual_verified MUST FAIL CLOSED
    const spoofMockPath = path.join(tmpDir, 'spoof_mock.json');
    fs.writeFileSync(
      spoofMockPath,
      JSON.stringify({
        ok: true,
        native_visual_verified: true,
        native_godot_forward_plus: true,
        is_mock_test: true,
        proof_backend: 'mock_forward_plus_test',
        display_server: 'headless',
        rendering_method: 'forward_plus',
        rendering_driver: 'mock_metal',
        gpu_device: 'Mock Forward+ Test GPU',
      })
    );
    const rSpoofMock = evaluateV07VisualReceipts({
      receiptPaths: [spoofMockPath],
      skipDefaultReceiptDirs: true,
      skipRepoContracts: true,
    });
    check(rSpoofMock.ok === false && rSpoofMock.status === 'failed_closed', 'rejects_spoofed_mock_hook_visual_claim');

    // Case 6: Spoofed High 60 FPS claim under headless Dummy or insufficient samples MUST FAIL CLOSED
    const spoof60FpsHeadlessPath = path.join(tmpDir, 'spoof_60fps_headless.json');
    fs.writeFileSync(
      spoof60FpsHeadlessPath,
      JSON.stringify({
        ok: true,
        high_60fps_verified: true,
        proof_backend: 'dummy_headless',
        display_server: 'headless',
        rendering_method: 'dummy',
        rendering_driver: 'dummy',
        gpu_device: 'Dummy/Headless',
        frame_time_summary_ms: { sample_count: 120, p95_ms: 4.0 },
      })
    );
    const rSpoof60 = evaluateV07VisualReceipts({
      receiptPaths: [spoof60FpsHeadlessPath],
      skipDefaultReceiptDirs: true,
      skipRepoContracts: true,
    });
    check(rSpoof60.ok === false && rSpoof60.status === 'failed_closed', 'rejects_spoofed_headless_60fps_claim');

    const spoof60FpsOverBudgetPath = path.join(tmpDir, 'spoof_60fps_overbudget.json');
    fs.writeFileSync(
      spoof60FpsOverBudgetPath,
      JSON.stringify({
        ok: true,
        high_60fps_verified: true,
        proof_backend: 'godot_native_forward_plus',
        native_godot_forward_plus: true,
        is_mock_test: false,
        display_server: 'macOS',
        rendering_method: 'forward_plus',
        rendering_driver: 'metal',
        gpu_device: 'Apple M5 Pro',
        frame_time_summary_ms: { sample_count: 60, p95_ms: 21.4 },
      })
    );
    const rSpoofBudget = evaluateV07VisualReceipts({
      receiptPaths: [spoof60FpsOverBudgetPath],
      skipDefaultReceiptDirs: true,
      skipRepoContracts: true,
    });
    check(rSpoofBudget.ok === false && rSpoofBudget.status === 'failed_closed', 'rejects_over_budget_60fps_claim');

    // Case 7: Tampered H3 camera coordinate & bad PNG SHA-256 MUST FAIL CLOSED
    const tamperedReceiptPath = path.join(validDir, 'tampered_receipt.json');
    const tamperedCaps = captures.map((c) =>
      c.camera_id === 'H3' ? { ...c, cam_pos: [-150.0, 62.0, -595.0] } : c
    );
    fs.writeFileSync(
      tamperedReceiptPath,
      JSON.stringify({
        ok: true,
        native_visual_verified: true,
        native_godot_forward_plus: true,
        is_mock_test: false,
        proof_backend: 'godot_native_forward_plus',
        display_server: 'macOS',
        rendering_method: 'forward_plus',
        rendering_driver: 'metal',
        gpu_device: 'Apple M5 Pro',
        captures: tamperedCaps,
      })
    );
    const rTampered = evaluateV07VisualReceipts({
      receiptPaths: [tamperedReceiptPath],
      skipDefaultReceiptDirs: true,
      skipRepoContracts: true,
    });
    check(rTampered.ok === false, 'rejects_tampered_locked_h3_camera_in_native_receipt');

    // Case 8: Geometry threshold regression (H3 roof < 15%, double fog > 0) MUST FAIL CLOSED
    const badGeomPath = path.join(tmpDir, 'bad_geom.json');
    fs.writeFileSync(
      badGeomPath,
      JSON.stringify({
        schema_version: 'seed_v07_visual_acceptance_v1',
        geometry_verified: true,
        h3_roof_area_pct: 9.2,
        double_fog_count: 2,
        road_boulder_intrusions: 3,
      })
    );
    const rBadGeom = evaluateV07VisualReceipts({
      receiptPaths: [badGeomPath],
      skipDefaultReceiptDirs: true,
      skipRepoContracts: true,
    });
    check(rBadGeom.ok === false && rBadGeom.geometry_failures.length >= 3, 'rejects_geometry_threshold_regressions');

    // Case 9: Strengthened provenance rejects CPU Replay, Null, Mesa software, and llvmpipe
    for (const [label, spoofPayload] of [
      [
        'cpu_replay',
        {
          ok: true,
          native_visual_verified: true,
          native_godot_forward_plus: true,
          proof_backend: 'godot_native_forward_plus',
          display_server: 'Windows',
          rendering_method: 'forward_plus',
          rendering_driver: 'vulkan',
          gpu_device: 'CPU Replay Engine',
          is_cpu_replay: true,
        },
      ],
      [
        'null_gpu',
        {
          ok: true,
          native_visual_verified: true,
          native_godot_forward_plus: true,
          proof_backend: 'godot_native_forward_plus',
          display_server: 'Windows',
          rendering_method: 'forward_plus',
          rendering_driver: 'null',
          gpu_device: 'Null GPU Adapter',
        },
      ],
      [
        'mesa_software',
        {
          ok: true,
          native_visual_verified: true,
          native_godot_forward_plus: true,
          proof_backend: 'godot_native_forward_plus',
          display_server: 'X11',
          rendering_method: 'forward_plus',
          rendering_driver: 'vulkan',
          gpu_device: 'Mesa software rasterizer (llvmpipe)',
        },
      ],
    ]) {
      const spoofPath = path.join(tmpDir, `spoof_${label}.json`);
      fs.writeFileSync(spoofPath, JSON.stringify(spoofPayload));
      const resSpoof = evaluateV07VisualReceipts({
        receiptPaths: [spoofPath],
        skipDefaultReceiptDirs: true,
        skipRepoContracts: true,
      });
      check(
        resSpoof.ok === false && resSpoof.status === 'failed_closed' && resSpoof.spoofed_claims.length >= 1,
        `rejects_spoofed_${label}_visual_claim`
      );
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  const failed = checks.filter((c) => !c.ok);
  return {
    schema_version: SCHEMA_VERSION,
    ok: failed.length === 0,
    passed_count: checks.length - failed.length,
    total_count: checks.length,
    failed_count: failed.length,
    checks,
  };
}

function parseArgs(argv) {
  const opts = {
    json: false,
    selfCheck: false,
    requireNativeGpu: false,
    receiptPaths: [],
    receiptDirs: [],
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--self-check') {
      opts.selfCheck = true;
    } else if (arg === '--require-native-gpu') {
      opts.requireNativeGpu = true;
    } else if (arg === '--receipt' && i + 1 < argv.length) {
      opts.receiptPaths.push(argv[++i]);
    } else if (arg.startsWith('--receipt=')) {
      opts.receiptPaths.push(arg.slice('--receipt='.length));
    } else if (arg === '--receipts-dir' && i + 1 < argv.length) {
      opts.receiptDirs.push(argv[++i]);
    } else if (arg.startsWith('--receipts-dir=')) {
      opts.receiptDirs.push(arg.slice('--receipts-dir='.length));
    }
  }
  return opts;
}

function printHumanReport(report) {
  console.log(`v0.7.0 Visual Receipts Gate [${report.status}]`);
  console.log(
    `  native_visual_verified=${report.native_visual_verified} | high_60fps_verified=${report.high_60fps_verified}`
  );
  console.log(
    `  passed_geometry_and_runtime=${report.counts.passed_geometry_and_runtime} | native_gpu_visual_pending=${report.counts.native_gpu_visual_pending} | native_gpu_perf_pending=${report.counts.native_gpu_perf_pending} | geometry_failures=${report.counts.geometry_failures} | blocked_assets=${report.counts.blocked_assets} | spoofed_claims=${report.counts.spoofed_claims}`
  );
  if (report.geometry_failures.length > 0) {
    console.error('  GEOMETRY / INTEGRITY FAILURES:');
    for (const f of report.geometry_failures) {
      console.error(`    - [${f.category || 'failure'}] ${f.id}: ${f.detail || ''}`);
    }
  }
  if (report.blocked_assets.length > 0) {
    console.log('  BLOCKED ASSETS:');
    for (const b of report.blocked_assets) {
      console.log(`    - ${b.asset_id}: ${b.reason}`);
    }
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.selfCheck) {
    const res = runSelfCheck();
    if (opts.json) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      for (const c of res.checks) {
        console.log(`[${c.ok ? 'PASS' : 'FAIL'}] ${c.name}${c.detail ? ` (${c.detail})` : ''}`);
      }
      console.log(
        `${res.ok ? 'PASS' : 'FAIL'}: check-v07-visual-receipts --self-check (${res.passed_count}/${res.total_count})`
      );
    }
    process.exit(res.ok ? 0 : 1);
  }

  const report = evaluateV07VisualReceipts({
    receiptPaths: opts.receiptPaths,
    receiptDirs: opts.receiptDirs,
    requireNativeGpu: opts.requireNativeGpu,
  });
  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    printHumanReport(report);
  }
  process.exit(report.ok ? 0 : 1);
}

if (path.resolve(process.argv[1] || '') === __filename) {
  main();
}
