import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  PROOF_BACKEND_LABEL,
  DIAGNOSTIC_MODES,
  DIAGNOSTIC_MODE_INDEX,
  SEMANTIC_CLASSES,
  CSM_CASCADE_SPLITS_M,
  GOLDEN_HOUR_LIGHTING_PRESET,
  resolveLightingFrame,
  estimateLitToShadowRatio,
  computeSunCameraDot,
  vectorAngleDeg,
  evaluateLinearAerialTransmittance,
  evaluateLinearAerialRadiance,
  computeCascadeFrustums,
  classifyMeshSemanticId,
  V06_PRETONEMAP_AERIAL_AND_DIAG_CHUNK,
} from './v06-proof-lighting.mjs';

import {
  parseCliArgs,
  resolveSnapshotPlan,
  collectSnapshotGlbBindings,
  buildSixV05ProofShots,
  buildV05Webgl2Html,
  injectPngProvenanceText,
} from './render-v05-desktop-proof.mjs';

import { resolveRepoRoots } from './render-desktop-fp-proof.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

// ============================================================================
// 1. Canonical Golden-Hour Lighting Preset & Fill-Removal Contract
// ============================================================================

test('GOLDEN_HOUR_LIGHTING_PRESET matches golden-hour raking spec and removes shadow-killing fillLight', () => {
  const p = GOLDEN_HOUR_LIGHTING_PRESET;
  assert.equal(p.backend, 'WebGL2 Reconstruction (Chromium)');
  assert.equal(PROOF_BACKEND_LABEL, 'WebGL2 Reconstruction (Chromium)');

  // Low-angle golden-hour sun (18..22 deg), strong warm direct key
  assert.ok(p.sun.elevationDeg >= 18 && p.sun.elevationDeg <= 22, `Expected 18..22 deg elevation, got ${p.sun.elevationDeg}`);
  assert.equal(p.sun.colorHex.toLowerCase(), '#ffd9a6');
  assert.ok(p.sun.intensity >= 3.2 && p.sun.intensity <= 4.0, `Expected strong warm sun intensity, got ${p.sun.intensity}`);

  // Restrained cool sky hemisphere + warm ground bounce
  assert.equal(p.hemisphere.skyColorHex.toLowerCase(), '#7fa6cf');
  assert.equal(p.hemisphere.groundColorHex.toLowerCase(), '#3b322a');
  assert.ok(p.hemisphere.intensity > 0.15 && p.hemisphere.intensity <= 0.35);

  // Shadow-killing 3rd directional fillLight MUST be disabled/removed
  assert.equal(p.fillLight.enabled, false);
  assert.equal(p.fillLight.intensity, 0.0);

  // Linear HDR pre-tonemap aerial + AgX filmic tonemapping
  assert.equal(p.aerial.stage, 'pre_tonemap_linear_hdr');
  assert.equal(p.tonemap.operator, 'AgX');
});

// ============================================================================
// 2. Sun Alignment (sunDir === envMapSunDir <= 0.01 deg) & Zero Behind-Camera Shots
// ============================================================================

test('sunDir and envMapSunDir align within <= 0.01 deg across canonical and overridden frames', () => {
  const canonical = resolveLightingFrame({});
  const errCanonical = vectorAngleDeg(canonical.sun.dir, canonical.environment.sunDir);
  assert.ok(errCanonical <= 0.01, `Canonical sun/env mismatch: ${errCanonical} deg`);

  const custom = resolveLightingFrame({
    camPos: [-150, 62, -595],
    camTarget: [250, 152, -1145],
    sunDirOverride: [-0.82, 0.34, -0.46],
  });
  const errCustom = vectorAngleDeg(custom.sun.dir, custom.environment.sunDir);
  assert.ok(errCustom <= 0.01, `Custom sun/env mismatch: ${errCustom} deg`);
});

test('ZERO hero shots (H1, H2, H3, Market, and relief_camera_probes H1-H3) are flat front-lit with sun behind camera', () => {
  const shots = buildSixV05ProofShots('/tmp/out', 1920, 1080).filter((s) => s.mode === 'explore');
  assert.equal(shots.length, 4);

  const canonicalSunDirs = [];
  for (const shot of shots) {
    const frame = resolveLightingFrame({ camPos: shot.camPos, camTarget: shot.camTarget });
    const dot = computeSunCameraDot(shot.camPos, shot.camTarget, frame.sun.dir);
    assert.ok(
      dot >= -0.25 && dot <= 0.68,
      `Shot ${shot.id} has non-raking sun_cam_dot=${dot.toFixed(3)} (must be in [-0.25, +0.68], never behind camera!)`
    );
    assert.ok(vectorAngleDeg(frame.sun.dir, frame.environment.sunDir) <= 0.01);
    canonicalSunDirs.push(frame.sun.dir);
  }

  // All 4 hero shots share ONE coherent world golden-hour sun direction (<= 0.01 deg spread)
  for (let i = 1; i < canonicalSunDirs.length; i += 1) {
    const spread = vectorAngleDeg(canonicalSunDirs[0], canonicalSunDirs[i]);
    assert.ok(spread <= 0.01, `World sun drifted by ${spread} deg between hero shots`);
  }

  // Also verify authoritative relief_camera_probes.json H1/H2/H3 cameras!
  const probesPath = path.join(REPO_ROOT, 'godot', 'data', 'relief_camera_probes.json');
  if (fs.existsSync(probesPath)) {
    const probes = JSON.parse(fs.readFileSync(probesPath, 'utf8'));
    for (const cam of (probes.cameras || []).filter((c) => ['H1', 'H2', 'H3'].includes(c.id))) {
      const frame = resolveLightingFrame({ camPos: cam.pos, camTarget: cam.look_at });
      const dot = computeSunCameraDot(cam.pos, cam.look_at, frame.sun.dir);
      assert.ok(dot >= -0.25 && dot <= 0.68, `Probe ${cam.id} sun_cam_dot=${dot.toFixed(3)} out of raking band`);
    }
  }

  // Anti-front-lit guardrail rotates sun cleanly if an arbitrary unseen camera looks due West (opposite East sun)
  const westCameraFrame = resolveLightingFrame({
    camPos: [0, 30, 0],
    camTarget: [-200, 30, 0],
  });
  const westDot = computeSunCameraDot([0, 30, 0], [-200, 30, 0], westCameraFrame.sun.dir);
  assert.ok(westDot >= -0.25 && westDot <= 0.68, `Guardrail failed for west-facing camera: dot=${westDot}`);
  assert.ok(vectorAngleDeg(westCameraFrame.sun.dir, westCameraFrame.environment.sunDir) <= 0.01);
});

// ============================================================================
// 3. Lit-to-Shadow Ratio >= 4.0 (True 6:1-10:1 Golden-Hour Contrast)
// ============================================================================

test('Golden-hour rig achieves >= 4.0 (target 6:1-10:1) lit-to-shadow ratio on ground and stone facades', () => {
  const frame = resolveLightingFrame({});

  const ground = estimateLitToShadowRatio(frame, [0, 1, 0]);
  assert.ok(
    ground.ratio >= 4.0 && ground.ratio <= 14.0,
    `Horizontal ground lit-to-shadow ratio ${ground.ratio.toFixed(2)} must be >= 4.0 (target 6:1-10:1)`
  );
  assert.ok(ground.ratio >= 6.0, `Expected >= 6:1 on horizontal ground, got ${ground.ratio.toFixed(2)}:1`);

  // Angled sunlit stone facade (45 deg off sun vector)
  const facade45 = estimateLitToShadowRatio(frame, [0.70, 0.25, -0.67]);
  assert.ok(facade45.ratio >= 6.0, `Angled stone facade ratio ${facade45.ratio.toFixed(2)} must be >= 6.0`);

  // Confirm removing legacy v0.5 stacked fills (hemi 0.68 + fill 0.36 + env 1.0) dramatically lifts contrast
  const legacyFlatFrame = {
    ...frame,
    sun: { ...frame.sun, intensity: 2.85 },
    hemisphere: { ...frame.hemisphere, intensity: 0.68 },
    fillLight: { enabled: true, intensity: 0.36 },
    environment: { ...frame.environment, intensity: 1.0 },
  };
  const legacyGround = estimateLitToShadowRatio(legacyFlatFrame, [0, 1, 0]);
  assert.ok(legacyGround.ratio < 3.0, `Expected legacy stacked fills to be flat (<3:1), got ${legacyGround.ratio.toFixed(2)}`);
  assert.ok(ground.ratio > legacyGround.ratio * 2.5, 'v0.6 rig must deliver >2.5x higher contrast than legacy flat rig');
});

// ============================================================================
// 4. Linear Pre-Tonemap Aerial Perspective Monotonicity & Shader Injection Stage
// ============================================================================

test('Linear pre-tonemap aerial transmittance T(d,h) is strictly monotonic and converges to air radiance', () => {
  const frame = resolveLightingFrame({});
  const camPos = [-150, 62, -595];
  const rayDirs = [
    [0.58, 0.0, -0.81],   // flat coastal/city ray
    [0.58, 0.08, -0.81],  // gently rising toward Citadel & foothills
    [0.58, 0.16, -0.81],  // ascending toward high alpine snow peaks
  ];

  for (const rawDir of rayDirs) {
    const len = Math.hypot(...rawDir);
    const dir = rawDir.map((v) => v / len);
    let prevT = 1.0;

    // Within nearStartM, transmittance MUST be exactly 1.0 (zero foreground haze veil)
    const nearPos = [camPos[0] + dir[0] * 100, camPos[1] + dir[1] * 100, camPos[2] + dir[2] * 100];
    const nearRes = evaluateLinearAerialTransmittance({
      camPos,
      worldPos: nearPos,
      beta0: frame.aerial.beta0,
      scaleHeightM: frame.aerial.scaleHeightM,
      nearStartM: frame.aerial.nearStartM,
    });
    assert.equal(nearRes.transmittance, 1.0, 'Foreground within nearStartM must have T=1.0');

    for (let d = 150; d <= 4500; d += 125) {
      const wPos = [camPos[0] + dir[0] * d, camPos[1] + dir[1] * d, camPos[2] + dir[2] * d];
      const res = evaluateLinearAerialTransmittance({
        camPos,
        worldPos: wPos,
        beta0: frame.aerial.beta0,
        scaleHeightM: frame.aerial.scaleHeightM,
        nearStartM: frame.aerial.nearStartM,
      });
      assert.ok(Number.isFinite(res.transmittance) && res.transmittance > 0 && res.transmittance <= 1.0);
      assert.ok(
        res.transmittance <= prevT + 1e-12,
        `Non-monotonic aerial transmittance at d=${d}m: prev=${prevT}, curr=${res.transmittance}`
      );
      prevT = res.transmittance;
    }

    // Far horizon (4500m) must show meaningful aerial attenuation and converge cleanly toward air radiance
    const farPos = [camPos[0] + dir[0] * 4500, camPos[1] + dir[1] * 4500, camPos[2] + dir[2] * 4500];
    const farRad = evaluateLinearAerialRadiance({
      surfaceLinearRgb: [0.05, 0.06, 0.08],
      camPos,
      worldPos: farPos,
      lightingFrame: frame,
    });
    assert.ok(farRad.transmittance < 0.75, `Expected visible far haze attenuation at 4500m, got T=${farRad.transmittance}`);
    for (let c = 0; c < 3; c += 1) {
      const distToAir = Math.abs(farRad.radianceLinear[c] - farRad.airRadianceLinear[c]);
      const origDist = Math.abs(0.06 - farRad.airRadianceLinear[c]);
      assert.ok(distToAir < origDist, 'Far surface radiance must converge monotonically toward linear air radiance');
    }
  }
});

test('Generated WebGL2 shader pipeline injects aerial haze BEFORE tonemapping_fragment, removes fog_fragment haze & opposite-sun bug', () => {
  const html = buildV05Webgl2Html();

  // Pre-tonemap linear aerial comes strictly BEFORE #include <tonemapping_fragment>
  const aerialIdx = V06_PRETONEMAP_AERIAL_AND_DIAG_CHUNK.indexOf('seedApplyUnifiedAerial');
  const tonemapIdx = V06_PRETONEMAP_AERIAL_AND_DIAG_CHUNK.indexOf('#include <tonemapping_fragment>');
  assert.ok(aerialIdx >= 0 && tonemapIdx > aerialIdx, 'Aerial haze must run BEFORE #include <tonemapping_fragment>');

  // ZERO post-tonemap fog_fragment haze injections anywhere in HTML harness
  assert.equal(html.includes('#include <fog_fragment>'), false, 'Legacy post-tonemap fog_fragment injection must be removed');

  // ZERO legacy shadow-killing third fillLight or opposite hardcoded sun
  assert.equal(html.includes('const fillLight'), false, 'Legacy shadow-killing fillLight declaration must be removed');
  assert.equal(html.includes('scene.add(fillLight)'), false, 'Legacy shadow-killing fillLight must not be added to scene');
  assert.equal(html.includes('0x6d9cd2'), false, 'Legacy cool directional fill light color must be removed');
  assert.equal(html.includes('vec3(0.42, 0.48, -0.77)'), false, 'Hardcoded opposite envMap sunD must be removed');

  // Horizon silhouettes, foliage cards, and instanced GLBs route through v0.7 resolveProofMaterial
  assert.ok(html.includes("if (resolved.kind === 'horizon_v5')"), 'Horizon material branch present');
  assert.ok(html.includes('im.castShadow = castShadow;'), 'Foliage cards honor resolveProofMaterial castShadow contract');
  assert.ok(html.includes('im.castShadow = batchCast;'), 'Instanced GLB batches honor explicit castShadow contract');

  // Honest provenance tag present in HTML
  assert.ok(html.includes('WebGL2 Reconstruction (Chromium)'));
});

// ============================================================================
// 5. 3-Cascade Directional Shadow Frustum Coverage (0..750m @ 2048^2)
// ============================================================================

test('3-Cascade CSM covers 0..750m contiguously @ 2048^2 with crisp near texels and Citadel-scale far reach', () => {
  assert.deepEqual([...CSM_CASCADE_SPLITS_M], [45, 180, 750]);

  const h3Cam = {
    pos: [-150, 62, -595],
    target: [250, 152, -1145],
    fovDeg: 64,
    aspect: 16 / 9,
    near: 0.18,
    far: 4800,
  };
  const frame = resolveLightingFrame({ camPos: h3Cam.pos, camTarget: h3Cam.target });
  const cascades = computeCascadeFrustums(h3Cam, frame.sun.dir, frame.shadows);

  assert.equal(cascades.length, 3);
  assert.equal(cascades[0].mapSize, 2048);
  assert.equal(cascades[1].mapSize, 2048);
  assert.equal(cascades[2].mapSize, 2048);

  // Contiguous overlapping depth coverage from near plane to 750m (covering 650m Citadel L18!)
  assert.ok(cascades[0].zNear <= 0.25);
  assert.equal(cascades[0].zFar, 45);
  assert.ok(cascades[1].zNear <= cascades[0].zFar, 'Cascade 1 must overlap Cascade 0');
  assert.equal(cascades[1].zFar, 180);
  assert.ok(cascades[2].zNear <= cascades[1].zFar, 'Cascade 2 must overlap Cascade 1');
  assert.equal(cascades[2].zFar, 750);

  // Near texel density crisp for foreground foliage & architectural relief; strictly coarser per cascade
  assert.ok(cascades[0].texelSizeM < 0.08, `Near cascade texel too coarse: ${cascades[0].texelSizeM}m`);
  assert.ok(cascades[1].texelSizeM > cascades[0].texelSizeM && cascades[1].texelSizeM < 0.30);
  assert.ok(cascades[2].texelSizeM > cascades[1].texelSizeM && cascades[2].texelSizeM < 1.20);

  // Orthographic shadow depth range covers tall upwind mountains & Citadel towers
  for (const c of cascades) {
    assert.ok(c.ortho.right > 0 && c.ortho.left === -c.ortho.right);
    assert.ok(c.ortho.far - c.ortho.near >= 400, `Cascade ${c.index} depth span too shallow`);
  }
});

// ============================================================================
// 6. Strict Zero-Skipped-GLB Contract & Per-Camera v0.6 Snapshot Resolution
// ============================================================================

test('collectSnapshotGlbBindings fails loudly on ANY missing GLB (zero silent skips) and passes with 0 skipped on live dump', () => {
  const roots = resolveRepoRoots(REPO_ROOT);

  // 1. Missing hydrated GLB MUST throw loudly!
  assert.throws(
    () => collectSnapshotGlbBindings(
      {
        hydrated_assets: [{ asset_id: 'missing_tower_glb', glb_abs_path: '/nonexistent/path/missing_tower_glb.glb', mat4: new Array(16).fill(0) }],
        instanced_glb_batches: [],
      },
      roots,
      new Map(),
      []
    ),
    (err) => {
      assert.match(err.message, /silent skip forbidden/i);
      assert.equal(err.missingGlbs.length, 1);
      assert.equal(err.missingGlbs[0].asset_id, 'missing_tower_glb');
      return true;
    }
  );

  // 2. Missing instanced batch GLB MUST throw loudly!
  assert.throws(
    () => collectSnapshotGlbBindings(
      {
        hydrated_assets: [],
        instanced_glb_batches: [{ asset_id: 'missing_pine_batch', glb_abs_path: '/nonexistent/missing_pine.glb', count: 12, xforms: { off: 0, count: 144 } }],
      },
      roots,
      new Map(),
      []
    ),
    (err) => {
      assert.equal(err.missingGlbs.length, 1);
      assert.equal(err.missingGlbs[0].sourceKind, 'instanced_glb_batch');
      return true;
    }
  );

  // 3. Real live snapshot dump (when present in worktree) MUST resolve with 0 skipped GLBs!
  const liveDumpPath = path.join(REPO_ROOT, 'scratch', 'v05_scene_snapshot', 'v05_world_dump.json');
  if (fs.existsSync(liveDumpPath)) {
    const dump = JSON.parse(fs.readFileSync(liveDumpPath, 'utf8'));
    const res = collectSnapshotGlbBindings(dump, roots, new Map(), []);
    assert.equal(res.skippedGlbs, 0);
    assert.equal(res.missingGlbs.length, 0);
    assert.ok(res.glbInstances.length > 0, 'Expected live hydrated GLB instances');
    assert.ok(res.instancedGlbBatches.length > 0, 'Expected live instanced GLB batches');
  }
});

test('resolveSnapshotPlan supports per-camera v06_scene_snapshots/<cam>/ AND legacy single snapshot fallback', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'v06-snap-test-'));
  try {
    const v06Root = path.join(tmpRoot, 'v06_scene_snapshots');
    for (const cam of ['H1', 'H2', 'H3', 'Market']) {
      const d = path.join(v06Root, cam);
      fs.mkdirSync(d, { recursive: true });
      fs.writeFileSync(path.join(d, 'v06_world_dump.json'), JSON.stringify({ schema: 'v06', camera: { id: cam } }));
      fs.writeFileSync(path.join(d, 'v06_world_dump.bin'), Buffer.alloc(16));
    }

    const plan = resolveSnapshotPlan(v06Root);
    assert.equal(plan.mode, 'per_camera_v06');
    assert.equal(plan.entries.length, 4);
    assert.ok(plan.byCameraKey.has('h1'));
    assert.ok(plan.byCameraKey.has('02_hydromill_hillside_h1'));
    assert.ok(plan.byCameraKey.has('04_guild_corner_citadel_h3'));
    assert.ok(plan.byCameraKey.has('05_market_climbing_stairs'));

    // Single legacy snapshot pack also resolves cleanly
    const legacyDir = path.join(tmpRoot, 'v05_scene_snapshot');
    fs.mkdirSync(legacyDir, { recursive: true });
    fs.writeFileSync(path.join(legacyDir, 'v05_world_dump.json'), '{}');
    fs.writeFileSync(path.join(legacyDir, 'v05_world_dump.bin'), Buffer.alloc(16));

    const legacyPlan = resolveSnapshotPlan(legacyDir);
    assert.equal(legacyPlan.mode, 'single_snapshot');
    assert.equal(legacyPlan.defaultEntry.dir, legacyDir);
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

// ============================================================================
// 7. All 6 Diagnostic Modes, 15 Semantic Classes, CLI Flags & PNG Provenance
// ============================================================================

test('All 6 diagnostic channels and 15 semantic classes are completely defined and distinct', () => {
  assert.deepEqual([...DIAGNOSTIC_MODES], [
    'beauty',
    'albedo',
    'normals',
    'depth',
    'semantic_ids',
    'shadow_ao',
  ]);

  const seenIdx = new Set();
  for (const mode of DIAGNOSTIC_MODES) {
    assert.ok(Number.isInteger(DIAGNOSTIC_MODE_INDEX[mode]), `Missing index for ${mode}`);
    seenIdx.add(DIAGNOSTIC_MODE_INDEX[mode]);
  }
  assert.equal(seenIdx.size, 6);

  // Semantic classes have unique IDs and unique flat colors
  const ids = new Set(SEMANTIC_CLASSES.map((c) => c.id));
  const hexes = new Set(SEMANTIC_CLASSES.map((c) => c.hex.toLowerCase()));
  assert.equal(ids.size, SEMANTIC_CLASSES.length);
  assert.equal(hexes.size, SEMANTIC_CLASSES.length);
  assert.ok(SEMANTIC_CLASSES.length >= 12);

  // Classifier routes core world classes accurately
  assert.equal(classifyMeshSemanticId({ category: 'terrain' }), 1);
  assert.equal(classifyMeshSemanticId({ category: 'horizon' }), 2);
  assert.equal(classifyMeshSemanticId({ category: 'pilot_building_v5' }), 3);
  assert.equal(classifyMeshSemanticId({ category: 'pilot_building_v5', name: 'SeedWorldMain/WatermillHouse' }), 3);
  assert.equal(classifyMeshSemanticId({ category: 'landmark', name: 'HeroLandmarks/L08_WaterwheelMill' }), 4);
  assert.equal(classifyMeshSemanticId({ shaderKind: 'cobble', matId: 2, name: 'MarketStreet' }), 5);
  assert.equal(classifyMeshSemanticId({ shaderKind: 'cobble', matId: 3, name: 'RetainingWall' }), 6);
  assert.equal(classifyMeshSemanticId({ category: 'foliage', layer: 0, asset_id: 'c10_alp_pine' }), 7);
  assert.equal(classifyMeshSemanticId({ category: 'foliage', layer: 2, asset_id: 'shrub_hydrangea' }), 8);
  assert.equal(classifyMeshSemanticId({ tag: 'foliage_card' }), 9);
  assert.equal(classifyMeshSemanticId({ category: 'foliage', layer: 4, asset_id: 'c8_boulder' }), 10);
  assert.equal(classifyMeshSemanticId({ category: 'water' }), 11);
  assert.equal(classifyMeshSemanticId({ tag: 'waterfall' }), 12);
});

test('CLI flags (--no-hud, --diagnostics, --shots) and PNG provenance tEXt injection work cleanly', () => {
  const parsed = parseCliArgs([
    'node',
    'render-v05-desktop-proof.mjs',
    '--no-hud',
    '--diagnostics',
    '--shots',
    '02_hydromill_hillside_h1,04_guild_corner_citadel_h3',
    '--width',
    '1280',
    '--height',
    '720',
  ]);
  assert.equal(parsed.noHud, true);
  assert.equal(parsed.diagnostics, true);
  assert.equal(parsed.width, 1280);
  assert.equal(parsed.height, 720);
  assert.equal(parsed.onlyShots.has('02_hydromill_hillside_h1'), true);
  assert.equal(parsed.onlyShots.has('04_guild_corner_citadel_h3'), true);

  // Minimal valid PNG buffer (signature + IHDR + IEND)
  const minimalPng = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    Buffer.from([0, 0, 0, 13]),
    Buffer.from('IHDR', 'ascii'),
    Buffer.alloc(13),
    Buffer.alloc(4),
    Buffer.from([0, 0, 0, 0]),
    Buffer.from('IEND', 'ascii'),
    Buffer.from([0xae, 0x42, 0x60, 0x82]),
  ]);
  const stamped = injectPngProvenanceText(minimalPng, {
    ProofBackend: PROOF_BACKEND_LABEL,
    GLRenderer: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))',
  });
  assert.ok(stamped.length > minimalPng.length);
  assert.ok(stamped.includes(Buffer.from('ProofBackend\0WebGL2 Reconstruction (Chromium)', 'latin1')));
  assert.ok(stamped.includes(Buffer.from('GLRenderer\0ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))', 'latin1')));
  assert.ok(stamped.subarray(stamped.length - 12).equals(minimalPng.subarray(minimalPng.length - 12)));
});

// ============================================================================
// 8. Repository Character Hygiene Gate (NO ' \u00b7 ' and NO Emoji)
// ============================================================================

test('All three WP-060-B files pass strict character hygiene (zero spaced middle-dot and zero emoji)', () => {
  const files = [
    path.join(__dirname, 'v06-proof-lighting.mjs'),
    path.join(__dirname, 'render-v05-desktop-proof.mjs'),
    path.join(__dirname, 'v06-proof-parity.test.mjs'),
  ];
  const spacedMiddleDot = ' \u00b7 ';
  const emojiRe = /\p{Extended_Pictographic}/u;

  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    // Skip checking the literal regex/test string inside this test file itself by checking raw lines
    if (f === __filename) {
      assert.equal(emojiRe.test(src), false, `Emoji found in ${path.basename(f)}`);
      continue;
    }
    assert.equal(src.includes(spacedMiddleDot), false, `Spaced middle-dot found in ${path.basename(f)}`);
    assert.equal(emojiRe.test(src), false, `Emoji found in ${path.basename(f)}`);
  }
});
