import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  PROOF_BACKEND_LABEL,
  WATER_DOMAIN_PROFILES,
  ProofMaterialError,
  resolveProofMaterial,
  collectFidelityWarnings,
  extractUnsupportedFeatures,
  buildGrassBladeAlphaTextureData,
  buildVoxelLeafSprigAlphaTextureData,
  computeMaterialContrastTelemetry,
} from '../scripts/engineering/v07-proof-materials.mjs';

import {
  PROOF_LIGHTING_MODES,
  SEMANTIC_CLASS_BY_KEY,
  GOLDEN_HOUR_LIGHTING_PRESET,
  resolveProofLighting,
  vectorAngleDeg,
  computeSunCameraDot,
} from '../scripts/engineering/v06-proof-lighting.mjs';

import {
  parseCliArgs,
  buildSixV05ProofShots,
  buildV05Webgl2Html,
  injectPngProvenanceText,
} from '../scripts/engineering/render-v05-desktop-proof.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

// ============================================================================
// 1. Grass Card Alpha-Scissor & Shadow Toggle (Zero Opaque Black Rectangles)
// ============================================================================

test('v0.7 grass card surface honors alpha_mode=scissor, alpha_cutoff, DoubleSide, and cast_shadow=false', () => {
  const res = resolveProofMaterial({
    name: 'Hab_0_0_L3_meadow_fescue_Grass',
    material_key: 'foliage_grass_card',
    alpha_mode: 'scissor',
    alpha_cutoff: 0.42,
    cast_shadow: false,
    receive_shadow: true,
    double_sided: true,
  });

  assert.equal(res.ok, true);
  assert.equal(res.status, 'resolved');
  assert.equal(res.isFoliageCard, true);
  assert.equal(res.alphaMode, 'scissor');
  assert.equal(res.alphaTest, 0.42);
  assert.equal(res.transparent, false);
  assert.equal(res.depthWrite, true);
  assert.equal(res.doubleSided, true);
  assert.equal(res.castShadow, false);
  assert.equal(res.receiveShadow, true);
  assert.equal(res.bladeMaskMode, 'grass_blade_32x32');
  assert.equal(res.error, null);
  assert.equal(res.warnings.length, 0);

  // Also honor Godot integer ShadowCastingSetting.OFF (0)
  const godotIntShadowOff = resolveProofMaterial({
    name: 'Hab_0_0_L3_clover_Grass',
    material_key: 'foliage_wildflower_card',
    alpha_mode: 'scissor',
    alpha_cutoff: 0.45,
    cast_shadow: 0,
    receive_shadow: false,
  });
  assert.equal(godotIntShadowOff.ok, true);
  assert.equal(godotIntShadowOff.castShadow, false);
  assert.equal(godotIntShadowOff.receiveShadow, false);
  assert.equal(godotIntShadowOff.alphaTest, 0.45);
  assert.equal(godotIntShadowOff.bladeMaskMode, 'wildflower_blade_32x32');
});

test('Legacy grass/foliage card snapshot safely falls back to alphaTest > 0 and castShadow=false (zero opaque black rectangles)', () => {
  // Exact shape emitted by legacy v0.6 headless_export_v05_snapshot.gd
  const legacyGrass = resolveProofMaterial({
    name: 'Hab_-10_-14_L3_c10_bir_broadleaf_wood_fern_clump_Grass',
    tag: 'foliage_card',
    layer: 3,
    mat: {
      color: [0.68, 0.66, 0.62, 1],
      double_sided: true,
      metalness: 0.04,
      roughness: 0.82,
      shaderKind: 'foliage_card',
      translucent: false,
      use_vcol: true,
    },
  });

  assert.equal(legacyGrass.ok, true);
  assert.equal(legacyGrass.status, 'legacy_fallback');
  assert.equal(legacyGrass.alphaMode, 'scissor');
  assert.ok(legacyGrass.alphaTest > 0 && legacyGrass.alphaTest <= 0.6, `Expected alphaTest > 0, got ${legacyGrass.alphaTest}`);
  assert.equal(legacyGrass.transparent, false);
  assert.equal(legacyGrass.doubleSided, true);
  assert.equal(legacyGrass.castShadow, false);
  assert.equal(legacyGrass.receiveShadow, true);
  assert.ok(legacyGrass.warnings.some((w) => w.code === 'LEGACY_GRASS_ALPHA_SCISSOR_FALLBACK'));
  assert.ok(legacyGrass.warnings.some((w) => w.code === 'LEGACY_GRASS_CAST_SHADOW_DISABLED'));

  // Guardrail against mistakenly declaring opaque alpha_mode on a grass card
  const misconfiguredGrass = resolveProofMaterial({
    name: 'Hab_1_2_L3_meadow_Grass',
    tag: 'foliage_card',
    layer: 3,
    alpha_mode: 'opaque',
    cast_shadow: false,
  });
  assert.equal(misconfiguredGrass.ok, true);
  assert.equal(misconfiguredGrass.alphaMode, 'scissor');
  assert.ok(misconfiguredGrass.alphaTest > 0);
  assert.equal(misconfiguredGrass.castShadow, false);
  assert.ok(misconfiguredGrass.warnings.some((w) => w.code === 'GRASS_CARD_OPAQUE_OVERRIDDEN'));
});

test('Generic alpha_mode=scissor surface uses alpha_cutoff ?? 0.5 and honors cast_shadow / receive_shadow', () => {
  const fence = resolveProofMaterial({
    name: 'IronGrateFence',
    material_key: 'standard_pbr',
    alpha_mode: 'scissor',
    cast_shadow: false,
    receive_shadow: false,
    double_sided: true,
  });
  assert.equal(fence.ok, true);
  assert.equal(fence.alphaMode, 'scissor');
  assert.equal(fence.alphaTest, 0.5);
  assert.equal(fence.transparent, false);
  assert.equal(fence.depthWrite, true);
  assert.equal(fence.doubleSided, true);
  assert.equal(fence.castShadow, false);
  assert.equal(fence.receiveShadow, false);
});

test('Procedural grass-blade and leaf-sprig cutout textures have genuine transparent gaps and tapered silhouettes', () => {
  const grassTex = buildGrassBladeAlphaTextureData();
  assert.equal(grassTex.width, 32);
  assert.equal(grassTex.height, 32);
  assert.equal(grassTex.data.length, 32 * 32 * 4);
  assert.ok(grassTex.transparentPixels > 200, 'Grass blade card must have substantial transparent background cutout');
  assert.ok(grassTex.opaquePixels > 150, 'Grass blade card must have opaque botanical blades');
  assert.ok(grassTex.coverageRatio > 0.15 && grassTex.coverageRatio < 0.85, `Unexpected coverage ${grassTex.coverageRatio}`);
  // Top-left corner (0,0) must be transparent sky gap (alpha=0), NOT opaque rectangle!
  assert.equal(grassTex.data[3], 0);

  const sprigTex = buildVoxelLeafSprigAlphaTextureData({ size: 16 });
  assert.equal(sprigTex.width, 16);
  assert.ok(sprigTex.transparentPixels > 30);
  assert.ok(sprigTex.opaquePixels > 60);
  assert.equal(sprigTex.data[3], 0);
});

// ============================================================================
// 2. Missing / Unknown Materials Fail Explicitly (Zero Silent Collapse)
// ============================================================================

test('Unknown or missing required material_key produces explicit structured error instead of silent fallback', () => {
  // 1. Unknown explicit material_key
  const unknown = resolveProofMaterial({
    name: 'GlacierSpringPool',
    category: 'water',
    material_key: 'water_unregistered_glacier_spring',
  }, { materials: {} });

  assert.equal(unknown.ok, false);
  assert.equal(unknown.status, 'error');
  assert.equal(unknown.kind, 'missing_material_error');
  assert.equal(unknown.error?.code, 'UNKNOWN_MATERIAL_KEY');
  assert.equal(unknown.error?.severity, 'error');
  assert.equal(unknown.error?.materialKey, 'water_unregistered_glacier_spring');
  assert.ok(unknown.warnings.some((w) => w.code === 'UNKNOWN_MATERIAL_KEY'));

  // 2. Strict mode throws ProofMaterialError
  assert.throws(
    () => resolveProofMaterial(
      { name: 'BrokenRoof', material_key: 'roof_nonexistent_slate' },
      { strict: true }
    ),
    (err) => {
      assert.ok(err instanceof ProofMaterialError);
      assert.equal(err.code, 'UNKNOWN_MATERIAL_KEY');
      assert.equal(err.materialKey, 'roof_nonexistent_slate');
      return true;
    }
  );

  // 3. v0.7 manifest requires material_key on surfaces
  const missingReq = resolveProofMaterial(
    { name: 'MarketPlinth', category: 'masonry', mat: { shaderKind: 'cobble' } },
    { schema: 'seed_v07_snapshot_v1' }
  );
  assert.equal(missingReq.ok, false);
  assert.equal(missingReq.error?.code, 'MISSING_REQUIRED_MATERIAL_KEY');

  // 4. Ambiguous water mesh with no material_key, no water_domain, and generic name refuses to collapse to harbor water
  const ambiguousWater = resolveProofMaterial({
    name: 'GenericWaterSurface_01',
    category: 'water',
    mat: { shaderKind: 'water' },
  });
  assert.equal(ambiguousWater.ok, false);
  assert.equal(ambiguousWater.error?.code, 'MISSING_WATER_MATERIAL_KEY');
  assert.equal(ambiguousWater.isWater, false);

  // 5. Empty surface descriptor produces explicit error
  const emptySurf = resolveProofMaterial({});
  assert.equal(emptySurf.ok, false);
  assert.equal(emptySurf.error?.code, 'MISSING_SURFACE_MATERIAL');
});

// ============================================================================
// 3. Multi-Domain Water Differentiation (Harbor vs Canal vs Flume vs Ocean)
// ============================================================================

test('Water surfaces with distinct material_key resolve to distinct material descriptors and optical profiles', () => {
  const manifest = {
    materials: {
      water_citadel_cistern: {
        kind: 'water',
        domain: 'cistern',
        absorptionRgb: [0.18, 0.06, 0.04],
        shallowSrgb: [0.20, 0.58, 0.64],
        deepSrgb: [0.05, 0.25, 0.34],
        foamDepthM: 0.15,
        waveAmplitude: 0.004,
        waveFrequency: 2.2,
        flowSpeed: [0.02, 0.01],
        planarReflectionEnabled: false,
      },
    },
  };

  const harbor = resolveProofMaterial({ name: 'HarborBay', material_key: 'water_harbor' }, manifest);
  const canal = resolveProofMaterial({ name: 'LowerCanal', material_key: 'water_canal' }, manifest);
  const flume = resolveProofMaterial({ name: 'HydroMillFlume', material_key: 'water_flume' }, manifest);
  const ocean = resolveProofMaterial({ name: 'OuterSea', material_key: 'water_ocean' }, manifest);
  const cistern = resolveProofMaterial({ name: 'CitadelCistern', material_key: 'water_citadel_cistern' }, manifest);

  const all = [harbor, canal, flume, ocean, cistern];
  for (const w of all) {
    assert.equal(w.ok, true);
    assert.equal(w.isWater, true);
    assert.equal(w.castShadow, false);
    assert.equal(w.receiveShadow, true);
  }

  // Distinct keys, domains, and optical signatures (never collapsed onto one water material!)
  const keys = new Set(all.map((w) => w.materialKey));
  const domains = new Set(all.map((w) => w.domain));
  const paramFingerprints = new Set(all.map((w) => JSON.stringify(w.params)));
  assert.equal(keys.size, 5);
  assert.equal(domains.size, 5);
  assert.equal(paramFingerprints.size, 5);

  // Domain-specific physical differences
  assert.equal(harbor.params.planarReflectionEnabled, true);
  assert.equal(ocean.params.planarReflectionEnabled, true);
  assert.equal(canal.params.planarReflectionEnabled, false);
  assert.equal(flume.params.planarReflectionEnabled, false);
  assert.ok(ocean.params.waveAmplitude > harbor.params.waveAmplitude);
  assert.ok(flume.params.flowSpeed[0] > canal.params.flowSpeed[0]);
  assert.ok(flume.params.aerationBoost > harbor.params.aerationBoost);
  assert.equal(cistern.materialKey, 'water_citadel_cistern');
  assert.deepEqual(cistern.params.absorptionRgb, [0.18, 0.06, 0.04]);

  // Built-in profile catalog covers all expected domains
  assert.ok(WATER_DOMAIN_PROFILES.water_harbor);
  assert.ok(WATER_DOMAIN_PROFILES.water_canal);
  assert.ok(WATER_DOMAIN_PROFILES.water_flume);
  assert.ok(WATER_DOMAIN_PROFILES.water_ocean);
});

test('Legacy v0.6 water nodes resolve to distinct domain profiles with explicit legacy warnings', () => {
  const legacyNodes = [
    { name: 'HarborChannelWater', tag: 'water', category: 'water', mat: { shaderKind: 'water' } },
    { name: 'OuterSeaHorizonWater', tag: 'water', category: 'water', mat: { shaderKind: 'water' } },
    { name: 'DynamicTroughWaterSurface', tag: 'water', category: 'water', mat: { shaderKind: 'water' } },
    { name: 'DynamicBucketWaterDisc', tag: 'water', category: 'water', mat: { shaderKind: 'water' } },
    { name: 'HydroWaterfallVolume', tag: 'waterfall', category: 'water', mat: { shaderKind: 'waterfall' } },
  ];

  const resolved = legacyNodes.map((n) => resolveProofMaterial(n));
  const keys = resolved.map((r) => r.materialKey);
  assert.deepEqual(keys, [
    'water_harbor',
    'water_ocean',
    'water_trough',
    'water_bucket',
    'water_waterfall',
  ]);
  for (const r of resolved) {
    assert.equal(r.ok, true);
    assert.equal(r.status, 'legacy_fallback');
    assert.ok(r.warnings.some((w) => w.code === 'LEGACY_WATER_DOMAIN_INFERRED'));
  }
});

// ============================================================================
// 4. Honest Lighting Modes (`diagnostic` vs `art_preview`, Zero Auto-Rotate)
// ============================================================================

test('diagnostic mode inherits snapshot effective_lighting unmodified and FORBIDS sun auto-rotation', () => {
  assert.deepEqual([...PROOF_LIGHTING_MODES], ['diagnostic', 'art_preview']);

  // Construct an intentionally awkward behind-camera sun (camera looks due West, sun is due East!)
  // plus distinct overcast / noon lighting values that differ strongly from GOLDEN_HOUR_LIGHTING_PRESET.
  const behindCamSun = [0.95, 0.31225, 0.0];
  const snapshot = {
    schema: 'seed_v07_snapshot_v1',
    camera: {
      pos: [0, 30, 0],
      look_at: [-200, 30, 0],
    },
    effective_lighting: {
      preset_id: 'overcast_midday_test',
      quality_tier: 'High',
      sun_dir: behindCamSun,
      sun_color: [0.84, 0.88, 0.94],
      sun_energy: 1.40,
      ambient_color: [0.46, 0.53, 0.62],
      ambient_energy: 0.50,
      ambient_sky_contribution: 0.76,
      sky_top_color: [0.32, 0.38, 0.46],
      sky_horizon_color: [0.58, 0.63, 0.69],
      ground_bottom_color: [0.13, 0.14, 0.13],
      ground_horizon_color: [0.40, 0.44, 0.47],
      fog_enabled: false,
      volumetric_fog_enabled: true,
      volumetric_fog_density: 0.0032,
      ssao_enabled: false,
      ssil_enabled: true,
      sdfgi_enabled: false,
      sun_shadow_enabled: true,
      sun_shadow_max_distance_m: 600,
      tonemap_mode: 3,
      tonemap_exposure: 1.03,
      adjustment_contrast: 1.06,
      adjustment_saturation: 0.98,
      aerial_uniforms: {
        aerial_fog_enabled: false,
        aerial_beta0: 0.00048,
        aerial_near_start_m: 120,
        aerial_scale_height_m: 280,
        aerial_sun_dir: [0.0, 0.9, -0.4359],
        aerial_air_color: [0.55, 0.60, 0.66],
        aerial_sun_inscatter_color: [0.82, 0.85, 0.90],
      },
    },
  };

  // Default mode MUST be diagnostic
  const diag = resolveProofLighting(snapshot);
  assert.equal(diag.mode, 'diagnostic');
  assert.equal(diag.isArtPreview, false);
  assert.equal(diag.isNativeGodotForwardPlus, false);
  assert.equal(diag.forwardPlusEquivalent, false);
  assert.equal(diag.backend, PROOF_BACKEND_LABEL);
  assert.equal(diag.lightingSource, 'snapshot_effective_lighting');
  assert.equal(diag.sunAutoRotated, false);
  assert.equal(diag.autoRotateForbidden, true);

  // Sun direction MUST NOT be rotated even though sun is directly behind camera (dot < -0.9)!
  const angleErr = vectorAngleDeg(diag.sun.dir, behindCamSun);
  assert.ok(angleErr < 0.001, `diagnostic mode rotated sun by ${angleErr} deg!`);
  const dot = computeSunCameraDot(snapshot.camera.pos, snapshot.camera.look_at, diag.sun.dir);
  assert.ok(dot < -0.9, `Expected behind-camera sun dot < -0.9 preserved faithfully, got ${dot}`);
  assert.ok(vectorAngleDeg(diag.sun.dir, diag.environment.sunDir) <= 0.001);

  // Snapshot lighting energies, sky, AO, fog, and tonemap inherited unmodified (NOT golden-hour!)
  assert.equal(diag.sun.intensity, 1.40);
  assert.equal(diag.hemisphere.intensity, 0.50);
  assert.equal(diag.ao.enabled, false);
  assert.equal(diag.aerial.enabled, false);
  assert.equal(diag.aerial.beta0, 0.00048);
  assert.equal(diag.tonemap.operator, 'ACES');
  assert.equal(diag.tonemap.exposure, 1.03);
  assert.equal(diag.tonemap.contrast, 1.06);
  assert.equal(diag.tonemap.saturation, 0.98);
  assert.deepEqual(diag.environment.skyZenithSrgb, [0.32, 0.38, 0.46]);

  // Cross-module aerial sun direction mismatch flagged explicitly
  assert.ok(diag.warnings.some((w) => w.code === 'AERIAL_SUN_DIR_MISMATCH'));
  // Unsupported Forward+ features (ssil, volumetric fog) surfaced
  assert.ok(diag.unsupportedFeatures.some((f) => f.feature === 'ssil'));
  assert.ok(diag.unsupportedFeatures.some((f) => f.feature === 'volumetric_fog_froxels'));
});

test('art_preview mode explicitly tags itself as artistic preview and isolates golden-hour override', () => {
  const behindCamSnap = {
    camera: {
      pos: [0, 30, 0],
      look_at: [-200, 30, 0],
    },
    effective_lighting: {
      sun_dir: [0.95, 0.31225, 0.0],
      sun_energy: 1.40,
    },
  };

  const art = resolveProofLighting(behindCamSnap, 'art_preview');
  assert.equal(art.mode, 'art_preview');
  assert.equal(art.isArtPreview, true);
  assert.equal(art.isNativeGodotForwardPlus, false);
  assert.equal(art.forwardPlusEquivalent, false);
  assert.equal(art.id, GOLDEN_HOUR_LIGHTING_PRESET.id);
  assert.ok(art.artPreviewLabel && art.artPreviewLabel.includes('Artistic Preview'));
  assert.equal(art.sun.intensity, GOLDEN_HOUR_LIGHTING_PRESET.sun.intensity);
  assert.equal(art.sunAutoRotated, true);
  assert.ok(art.warnings.some((w) => w.code === 'ART_PREVIEW_MODE_ACTIVE'));

  // Invalid mode MUST fail loudly
  assert.throws(() => resolveProofLighting(behindCamSnap, 'fake_forward_plus'), /Invalid proof lighting mode/i);
});

test('CLI flags default to diagnostic mode and allow explicit --mode art_preview / --strict-materials', () => {
  const def = parseCliArgs(['node', 'render-v05-desktop-proof.mjs']);
  assert.equal(def.lightingMode, 'diagnostic');
  assert.equal(def.strictMaterials, false);

  const artCli = parseCliArgs(['node', 'render-v05-desktop-proof.mjs', '--mode', 'art_preview', '--strict-materials']);
  assert.equal(artCli.lightingMode, 'art_preview');
  assert.equal(artCli.strictMaterials, true);

  const shortArt = parseCliArgs(['node', 'render-v05-desktop-proof.mjs', '--art-preview']);
  assert.equal(shortArt.lightingMode, 'art_preview');

  assert.throws(
    () => parseCliArgs(['node', 'render-v05-desktop-proof.mjs', '--mode', 'invalid_mode']),
    /Invalid --mode/i
  );

  // Diagnostic shots must NOT carry hardcoded golden-hour exposure/aerialBeta0 overrides
  const diagShots = buildSixV05ProofShots('/tmp/out', 1280, 720, { lightingMode: 'diagnostic' }).filter((s) => s.mode === 'explore');
  for (const s of diagShots) {
    assert.equal(s.lightingMode, 'diagnostic');
    assert.equal(s.exposure, undefined);
    assert.equal(s.aerialBeta0, undefined);
  }
  const artShots = buildSixV05ProofShots('/tmp/out', 1280, 720, { lightingMode: 'art_preview' }).filter((s) => s.mode === 'explore');
  for (const s of artShots) {
    assert.equal(s.lightingMode, 'art_preview');
    assert.equal(s.exposure, GOLDEN_HOUR_LIGHTING_PRESET.tonemap.exposure);
  }
});

// ============================================================================
// 5. Fidelity Warnings & Honest Unsupported Forward+ Feature Reporting
// ============================================================================

test('collectFidelityWarnings flags Forward+ unsupported features, legacy fallbacks, sun drift, and material errors', () => {
  const legacySnapshot = {
    schema: 'seed_v06_camera_world_dump_v1',
    lighting_frame: {
      sun_dir: [0.8993, 0.3253, 0.2922],
      sdfgi_enabled: true,
      ssil_enabled: true,
      volumetric_fog_enabled: true,
      sun_shadow_mode: 2,
    },
    aerial_uniforms: {
      aerial_sun_dir: [0.3512, 0.8029, 0.4817],
    },
    mesh_counts: {
      terrain_chunks: 197,
    },
    relief_streaming_stats: {
      refined_tile_count: 1,
      total_tiles: 197,
    },
    unsupported_effects: [
      {
        effect_id: 'rd_compute_mls_mpm_fluid_compositing',
        godot_feature: 'RenderingDevice MLS-MPM compute',
        proxy_status: 'omitted_compute_splat_surface_proxy_only',
        detail: 'Compute fluid splatting requires native Forward+.',
      },
    ],
    multimeshes: [
      {
        name: 'Hab_0_0_L3_meadow_Grass',
        tag: 'foliage_card',
        layer: 3,
        surfaces: [{ mat: { shaderKind: 'foliage_card' } }],
      },
    ],
    array_meshes: [
      {
        name: 'HarborChannelWater',
        tag: 'water',
        category: 'water',
        surfaces: [{ mat: { shaderKind: 'water' } }],
      },
      {
        name: 'BrokenCustomProp',
        category: 'prop',
        surfaces: [{ material_key: 'missing_custom_prop_shader' }],
      },
    ],
  };

  const warnings = collectFidelityWarnings(legacySnapshot, { mode: 'diagnostic' });
  const codes = new Set(warnings.map((w) => w.code));
  const unsupportedNames = new Set(
    warnings.filter((w) => w.code === 'UNSUPPORTED_FORWARD_PLUS_FEATURE').map((w) => w.feature)
  );

  assert.ok(codes.has('BACKEND_NOT_FORWARD_PLUS'));
  assert.ok(codes.has('LEGACY_SNAPSHOT_SCHEMA'));
  assert.ok(codes.has('LEGACY_SNAPSHOT_MISSING_EFFECTIVE_LIGHTING'));
  assert.ok(codes.has('AERIAL_SUN_DIR_MISMATCH'));
  assert.ok(codes.has('LOW_REFINED_TERRAIN_COVERAGE'));
  assert.ok(codes.has('LEGACY_GRASS_CARD_METADATA_FALLBACK'));
  assert.ok(codes.has('LEGACY_WATER_DOMAIN_FALLBACK'));
  assert.ok(codes.has('UNKNOWN_MATERIAL_KEY'));

  assert.ok(unsupportedNames.has('sdfgi'));
  assert.ok(unsupportedNames.has('ssil'));
  assert.ok(unsupportedNames.has('volumetric_fog_froxels'));
  assert.ok(unsupportedNames.has('godot_4split_pssm_shadows'));
  assert.ok(unsupportedNames.has('rd_compute_mls_mpm_fluid_compositing'));

  const matErr = warnings.find((w) => w.code === 'UNKNOWN_MATERIAL_KEY');
  assert.equal(matErr.severity, 'error');

  // Clean v0.7 snapshot reports honest backend non-equivalence + explicit unsupported_features without legacy schema warnings
  const cleanV07 = {
    schema: 'seed_v07_snapshot_v1',
    effective_lighting: {
      sun_dir: [0.8993, 0.3253, 0.2922],
      sdfgi_enabled: true,
      ssil_enabled: false,
      volumetric_fog_enabled: false,
      aerial_uniforms: { aerial_sun_dir: [0.8993, 0.3253, 0.2922] },
    },
    refinement_readiness: {
      refined_tile_count: 16,
      total_tile_count: 197,
    },
    unsupported_features: ['sdfgi', 'custom_caustic_compute'],
    surfaces: [
      {
        name: 'MeadowGrass',
        material_key: 'foliage_grass_card',
        alpha_mode: 'scissor',
        alpha_cutoff: 0.42,
        cast_shadow: false,
        receive_shadow: true,
      },
      {
        name: 'HarborWater',
        material_key: 'water_harbor',
      },
    ],
  };
  const v07Warnings = collectFidelityWarnings(cleanV07, { mode: 'diagnostic' });
  const v07Codes = new Set(v07Warnings.map((w) => w.code));
  assert.ok(v07Codes.has('BACKEND_NOT_FORWARD_PLUS'));
  assert.ok(v07Codes.has('UNSUPPORTED_FORWARD_PLUS_FEATURE'));
  assert.equal(v07Codes.has('LEGACY_SNAPSHOT_SCHEMA'), false);
  assert.equal(v07Codes.has('LEGACY_SNAPSHOT_MISSING_EFFECTIVE_LIGHTING'), false);
  assert.equal(v07Codes.has('AERIAL_SUN_DIR_MISMATCH'), false);
  assert.equal(v07Codes.has('LEGACY_GRASS_CARD_METADATA_FALLBACK'), false);
  assert.equal(v07Codes.has('LEGACY_WATER_DOMAIN_FALLBACK'), false);
  assert.equal(v07Warnings.filter((w) => w.severity === 'error').length, 0);

  const ufList = extractUnsupportedFeatures(cleanV07);
  assert.ok(ufList.some((u) => u.feature === 'sdfgi'));
  assert.ok(ufList.some((u) => u.feature === 'custom_caustic_compute'));

  // Art preview mode adds explicit warning
  const artWarnings = collectFidelityWarnings(cleanV07, { mode: 'art_preview' });
  assert.ok(artWarnings.some((w) => w.code === 'ART_PREVIEW_MODE_ACTIVE'));
});

test('Local H1 snapshot reports replay limits and preserves recorded lighting', (t) => {
  const h1Path = path.join(REPO_ROOT, 'scratch', 'v06_scene_snapshots', 'H1', 'world_dump.json');
  if (!fs.existsSync(h1Path)) {
    t.skip('Local H1 capture is unavailable');
    return;
  }
  const dump = JSON.parse(fs.readFileSync(h1Path, 'utf8'));
  const warnings = collectFidelityWarnings(dump, { mode: 'diagnostic' });
  const backend = warnings.find((w) => w.code === 'BACKEND_NOT_FORWARD_PLUS');
  assert.ok(backend, 'Expected the replay backend disclosure');
  assert.equal(backend.details.is_native_godot_forward_plus, false);
  assert.equal(backend.details.forward_plus_equivalent, false);
  const unsupported = new Set(warnings
    .filter((w) => w.code === 'UNSUPPORTED_FORWARD_PLUS_FEATURE')
    .map((w) => w.feature));
  assert.ok(unsupported.size > 0);
  for (const entry of [...(dump.unsupported_features ?? []), ...(dump.unsupported_effects ?? [])]) {
    const effectId = typeof entry === 'string' ? entry : entry.effect_id;
    assert.ok(unsupported.has(effectId), `Expected a replay warning for capture effect ${effectId}`);
  }

  const recorded = dump.effective_lighting ?? dump.lighting_frame;
  const sunDir = recorded?.sun_dir;
  const aerial = dump.aerial_uniforms ?? recorded?.aerial_uniforms;
  const aerialSunDir = aerial?.aerial_sun_dir;
  assert.ok(Array.isArray(sunDir) && sunDir.length === 3 && sunDir.every(Number.isFinite));
  assert.ok(Array.isArray(aerialSunDir) && aerialSunDir.length === 3 && aerialSunDir.every(Number.isFinite));
  const sunDrift = vectorAngleDeg(sunDir, aerialSunDir);
  const mismatch = warnings.find((w) => w.code === 'AERIAL_SUN_DIR_MISMATCH');
  assert.equal(Boolean(mismatch), sunDrift > 0.1, `Recorded sun direction drift is ${sunDrift} degrees`);

  const light = resolveProofLighting(dump, 'diagnostic');
  assert.equal(light.mode, 'diagnostic');
  assert.equal(light.isNativeGodotForwardPlus, false);
  assert.equal(light.forwardPlusEquivalent, false);
  assert.equal(light.sunAutoRotated, false);
  assert.ok(vectorAngleDeg(light.sun.dir, sunDir) < 0.001);
  assert.equal(light.sun.intensity, recorded.sun_energy);
});

// ============================================================================
// 6. Same-Material Lit/Shadow Contrast & Crushed-Black Pixel Telemetry
// ============================================================================

test('computeMaterialContrastTelemetry computes accurate per-material lit/shadow contrast and crushed-black ratios', () => {
  // 100 synthetic pixels:
  //   0..19   (20 px): sky (shadowBuf alpha = 0)
  //   20..39  (20 px): masonry_wall SUNLIT   (linLuma = 0.60, disp = 0.78)
  //   40..59  (20 px): masonry_wall SHADOWED (linLuma = 0.12, disp = 0.35) -> exact 5.0:1 ratio, 0 crushed
  //   60..79  (20 px): foliage_grass SUNLIT  (linLuma = 0.40, disp = 0.65)
  //   80..89  (10 px): foliage_grass SHADOWED normal (linLuma = 0.08, disp = 0.30)
  //   90..99  (10 px): foliage_grass SHADOWED CRUSHED DEAD-BLACK (linLuma = 0.0, disp = 0.0)
  const N = 100;
  const beautyBuf = new Uint8Array(N * 4);
  const shadowBuf = new Uint8Array(N * 4);
  const linearLumaBuf = new Float32Array(N);
  const materialIdBuf = new Uint8Array(N * 4);
  const albedoBuf = new Uint8Array(N * 4);

  const wallRgb = SEMANTIC_CLASS_BY_KEY.masonry_wall.rgb;
  const grassRgb = SEMANTIC_CLASS_BY_KEY.foliage_grass.rgb;
  const skyRgb = SEMANTIC_CLASS_BY_KEY.sky.rgb;

  const writePix = (i, { isGeom, csmVis, sunNdl, disp, lin, semRgb, alb }) => {
    const o = i * 4;
    const dByte = Math.round(disp * 255);
    beautyBuf[o] = dByte;
    beautyBuf[o + 1] = dByte;
    beautyBuf[o + 2] = dByte;
    beautyBuf[o + 3] = 255;

    shadowBuf[o] = Math.round(csmVis * 255);
    shadowBuf[o + 1] = Math.round(sunNdl * 255);
    shadowBuf[o + 2] = 255;
    shadowBuf[o + 3] = isGeom ? 255 : 0;

    linearLumaBuf[i] = lin;

    materialIdBuf[o] = semRgb[0];
    materialIdBuf[o + 1] = semRgb[1];
    materialIdBuf[o + 2] = semRgb[2];
    materialIdBuf[o + 3] = 255;

    const aByte = Math.round(alb * 255);
    albedoBuf[o] = aByte;
    albedoBuf[o + 1] = aByte;
    albedoBuf[o + 2] = aByte;
    albedoBuf[o + 3] = 255;
  };

  for (let i = 0; i < 20; i += 1) {
    writePix(i, { isGeom: false, csmVis: 0, sunNdl: 0, disp: 0.0, lin: 0.0, semRgb: skyRgb, alb: 0.0 });
  }
  for (let i = 20; i < 40; i += 1) {
    writePix(i, { isGeom: true, csmVis: 1.0, sunNdl: 0.85, disp: 0.78, lin: 0.60, semRgb: wallRgb, alb: 0.55 });
  }
  for (let i = 40; i < 60; i += 1) {
    writePix(i, { isGeom: true, csmVis: 0.0, sunNdl: 0.85, disp: 0.35, lin: 0.12, semRgb: wallRgb, alb: 0.55 });
  }
  for (let i = 60; i < 80; i += 1) {
    writePix(i, { isGeom: true, csmVis: 1.0, sunNdl: 0.75, disp: 0.65, lin: 0.40, semRgb: grassRgb, alb: 0.40 });
  }
  for (let i = 80; i < 90; i += 1) {
    writePix(i, { isGeom: true, csmVis: 0.0, sunNdl: 0.75, disp: 0.30, lin: 0.08, semRgb: grassRgb, alb: 0.40 });
  }
  for (let i = 90; i < 100; i += 1) {
    writePix(i, { isGeom: true, csmVis: 0.0, sunNdl: 0.75, disp: 0.0, lin: 0.0, semRgb: grassRgb, alb: 0.40 });
  }

  const stats = computeMaterialContrastTelemetry(
    { beautyBuf, shadowBuf, linearLumaBuf, materialIdBuf, albedoBuf },
    { pixelCount: N, minSamplesPerBucket: 4 }
  );

  // Sky excluded: 80 non-sky geometry pixels
  assert.equal(stats.non_sky_pixel_count, 80);
  assert.equal(stats.non_sky_pixel_pct, 80);

  // Exact dead-black crushed ratio: 10 / 80 = 0.125 (12.5%)
  assert.equal(stats.crushed_black_pixel_count, 10);
  assert.equal(stats.crushed_black_ratio, 0.125);
  assert.equal(stats.crushed_black_pct, 12.5);
  assert.equal(stats.dead_black_linear_pixel_count, 10);
  assert.equal(stats.dead_black_display_pixel_count, 10);

  // Same-material contrast: masonry_wall exact 5.0:1 (0.60 / 0.12)
  const wall = stats.same_material_contrast.materials.masonry_wall;
  assert.ok(wall);
  assert.equal(wall.lit_pixel_count, 20);
  assert.equal(wall.shadow_pixel_count, 20);
  assert.ok(Math.abs(wall.lit_to_shadow_linear_ratio - 5.0) < 0.005, `Expected 5.0, got ${wall.lit_to_shadow_linear_ratio}`);
  assert.equal(wall.crushed_black_pixel_count, 0);
  assert.equal(wall.crushed_black_pct, 0);

  // Same-material contrast: foliage_grass MUST include all 20 shadow pixels (including 10 crushed blacks!)
  const grass = stats.same_material_contrast.materials.foliage_grass;
  assert.ok(grass);
  assert.equal(grass.lit_pixel_count, 20);
  assert.equal(grass.shadow_pixel_count, 20);
  assert.equal(grass.crushed_black_pixel_count, 10);
  assert.equal(grass.crushed_black_pct, 25);
  assert.equal(grass.shadow_luma_p5, 0);
  assert.equal(stats.same_material_contrast.evaluated_material_count, 2);
});

test('computeMaterialContrastTelemetry decodes 16-bit RG-encoded GPU linear buffers and excludes pure-black albedo', () => {
  // 20 pixels: 10 sunlit stone (lin=0.80), 6 shadowed stone (lin=0.20 -> exact 4:1), 4 inherently pure-black coal albedo (lin=0.0, alb=0.0)
  const N = 20;
  const beautyBuf = new Uint8Array(N * 4);
  const shadowBuf = new Uint8Array(N * 4);
  const linBuf = new Uint8Array(N * 4);
  const albedoBuf = new Uint8Array(N * 4);
  const materialIdBuf = new Array(N);

  const encodeLinRg = (linVal, ssaoVal) => {
    const norm = Math.max(0, Math.min(1, linVal / 4.0));
    const scaled = norm * 255.0;
    const hi = Math.floor(scaled);
    const lo = Math.round((scaled - hi) * 256.0);
    return [hi, Math.min(255, lo), Math.round(ssaoVal * 255), 255];
  };

  for (let i = 0; i < N; i += 1) {
    const o = i * 4;
    const isLit = i < 10;
    const isCoal = i >= 16;
    const lin = isCoal ? 0.0 : (isLit ? 0.80 : 0.20);
    const disp = isCoal ? 0 : (isLit ? 200 : 100);
    const alb = isCoal ? 0 : 128;

    beautyBuf.set([disp, disp, disp, 255], o);
    shadowBuf.set([isLit ? 255 : 0, 220, 255, 255], o);
    linBuf.set(encodeLinRg(lin, 0.9), o);
    albedoBuf.set([alb, alb, alb, 255], o);
    materialIdBuf[i] = isCoal ? 'charcoal_black' : 'limestone';
  }

  const res = computeMaterialContrastTelemetry(
    { beautyBuf, shadowBuf, linearLumaBuf: linBuf, materialIdBuf, albedoBuf },
    { pixelCount: N, minSamplesPerBucket: 4 }
  );

  assert.equal(res.pure_black_albedo_excluded_count, 4);
  assert.equal(res.crushed_black_pixel_count, 0);
  assert.equal(res.crushed_black_pct, 0);
  const limestone = res.same_material_contrast.materials.limestone;
  assert.ok(limestone);
  assert.ok(Math.abs(limestone.lit_to_shadow_linear_ratio - 4.0) < 0.05, `Expected ~4.0, got ${limestone.lit_to_shadow_linear_ratio}`);
});

// ============================================================================
// 7. Browser Harness HTML Syntax Check, Wiring Verification & Character Hygiene
// ============================================================================

test('Generated WebGL2 harness HTML has valid inline ES module JS syntax and removes v0.6 distortions', () => {
  const html = buildV05Webgl2Html();
  assert.ok(html.includes('/v07-proof-materials.mjs'), 'Harness must import v07-proof-materials.mjs');
  assert.ok(html.includes('resolveProofMaterial'), 'Harness must route surfaces through resolveProofMaterial');
  assert.ok(html.includes('resolveProofLighting'), 'Harness must resolve lighting through resolveProofLighting');
  assert.ok(html.includes('createV07WaterMaterialForProfile'), 'Harness must use per-domain water materials');
  assert.ok(html.includes('createGrassBladeDataTexture'), 'Harness must apply botanical grass blade cutout texture');
  assert.ok(html.includes('im.castShadow = castShadow;'), 'MultiMesh grass cards must honor resolved castShadow');
  assert.ok(html.includes('forward_plus_equivalent: false'), 'Harness must explicitly declare forward_plus_equivalent=false');
  assert.equal(html.includes('const sharedWaterMat ='), false, 'Single collapsed sharedWaterMat must be removed');

  // Extract the <script type="module"> block and syntax-check it with `node --check`!
  const match = html.match(/<script type="module">([\s\S]*?)<\/script>/);
  assert.ok(match && match[1], 'Expected inline <script type="module"> block');
  const tmpFile = path.join(os.tmpdir(), `v07-proof-inline-check-${process.pid}.mjs`);
  try {
    fs.writeFileSync(tmpFile, match[1], 'utf8');
    execFileSync(process.execPath, ['--check', tmpFile], { stdio: 'pipe' });
  } finally {
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
  }

  // Provenance PNG injector embeds honest non-Forward+ metadata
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
    NativeGodotForwardPlus: 'false',
    ForwardPlusEquivalent: 'false',
    LightingMode: 'diagnostic',
  });
  assert.ok(stamped.includes(Buffer.from('ForwardPlusEquivalent\0false', 'latin1')));
  assert.ok(stamped.includes(Buffer.from('LightingMode\0diagnostic', 'latin1')));
});

test('All WP-070-F files pass strict repository character hygiene (zero spaced middle-dot and zero emoji)', () => {
  const files = [
    path.join(REPO_ROOT, 'scripts', 'engineering', 'v07-proof-materials.mjs'),
    path.join(REPO_ROOT, 'scripts', 'engineering', 'v06-proof-lighting.mjs'),
    path.join(REPO_ROOT, 'scripts', 'engineering', 'render-v05-desktop-proof.mjs'),
    __filename,
  ];
  const spacedMiddleDot = ' ' + '\u00b7' + ' ';
  const emojiRe = /\p{Extended_Pictographic}/u;

  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    assert.equal(src.includes(spacedMiddleDot), false, `Spaced middle-dot found in ${path.basename(f)}`);
    assert.equal(emojiRe.test(src), false, `Emoji found in ${path.basename(f)}`);
  }
});
