import { WarmLightPool } from './WarmLightPool.js';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import * as VoxelMesherModule from './VoxelMesherAndShaders.js';
import {
  KinematicActionChoreographer3D,
  WeaponSlashRibbon3D,
  FishingLineAndBobber3D,
  PooledSpellVfxDirector3D,
  AdaptiveBossTelegraphDirector3D,
  SPELL_VFX_CATALOG_22,
  SLASH_STYLE_PRESETS,
  EIGHT_VFX_SCHOOL_LIGHT_CALIBRATION_V19,
  SPELL_LIGHT_ENCLOSURE_PROFILES_V19,
  sanitizeSpellLightChromaColor,
} from './KinematicCombatAndSpellVfx3D.js';
import {
  RenderBudget,
  DirtyShadowTracker,
  RENDER_QUALITY_TIER,
  RENDER_QUALITY_TIERS,
  BUDGET_PROFILES,
  DEFAULT_RENDER_QUALITY_TIER,
  normalizeRenderQualityTier,
  resolveInitialQualityTier,
  getRenderQualityPreset,
  getBudgetProfile,
  resolveEffectiveDpr,
  computeViewportBudget,
} from './RenderBudget.js';
import {
  CAMERA_PROFILE_NAMES,
  CAMERA_PROFILES,
  createCameraProfile,
  normalizeWheelDelta,
  computeHorizontalBasisFromYaw,
  dampScalar,
  shortestAngleDelta,
  CameraOrbitController,
} from '../controllers/CameraOrbitController.js';
import {
  CameraCollision,
  computeCameraSphereRadius,
  computeNearPlaneHalfExtents,
  computeNearPlanePoints,
  selectDialogueCameraShot,
} from '../physics/CameraCollision.js';
import { CutawayController, CUTAWAY_ROLES } from './CutawayController.js';
import { normalizeShaderQualityTier, resolveShaderQualityConfig } from './ShaderQuality.js';
import {
  createFlowWaterMaterial,
  createCascadeRibbonMesh,
  HEIGHT_FOG_GLSL_CHUNK,
  REGION_FOG_PRESETS,
  RENDER_DOMAINS,
  tagRenderDomain,
  validateMeshByRenderDomain,
} from './hybrid/index.js';

const {
  updateShaderUniforms,
  updateVoxelWeatherShaderUniforms,
  getVoxelWeatherShaderUniforms,
} = VoxelMesherModule;

export {
  KinematicActionChoreographer3D,
  WeaponSlashRibbon3D,
  FishingLineAndBobber3D,
  PooledSpellVfxDirector3D,
  AdaptiveBossTelegraphDirector3D,
  SPELL_VFX_CATALOG_22,
  SLASH_STYLE_PRESETS,
  EIGHT_VFX_SCHOOL_LIGHT_CALIBRATION_V19,
  SPELL_LIGHT_ENCLOSURE_PROFILES_V19,
  sanitizeSpellLightChromaColor,
  updateVoxelWeatherShaderUniforms,
  getVoxelWeatherShaderUniforms,
  RenderBudget,
  DirtyShadowTracker,
  RENDER_QUALITY_TIER,
  RENDER_QUALITY_TIERS,
  BUDGET_PROFILES,
  DEFAULT_RENDER_QUALITY_TIER,
  normalizeRenderQualityTier,
  resolveInitialQualityTier,
  getRenderQualityPreset,
  getBudgetProfile,
  resolveEffectiveDpr,
  computeViewportBudget,
  CAMERA_PROFILE_NAMES,
  CAMERA_PROFILES,
  CameraOrbitController,
  CameraCollision,
  computeCameraSphereRadius,
  computeNearPlaneHalfExtents,
  computeNearPlanePoints,
  selectDialogueCameraShot,
  CutawayController,
  CUTAWAY_ROLES,
};

/**
 * Builds a lightweight procedural high-dynamic Sky-Horizon-Ground 3-band dome scene for
 * `THREE.PMREMGenerator.fromScene(...)`, supplying full-sphere diffuse & specular IBL (`scene.environment`)
 * so backlit cliff risers, fortress curtain walls (`dot(N, sunDir) <= 0`), and floating-island underbellies
 * (`N.y < 0`) receive rich multi-azimuth sky-horizon scatter and warm earth ground albedo bounce even in
 * headless WebGL2 environments without external HDR `.hdr`/`.exr` assets.
 */
function buildSteppedVoxelProbeClusterGeometry(halfExtent = 2.4) {
  const h = Math.max(0.05, Number(halfExtent) || 2.4);
  const c = h * 0.76;
  const boxes = [
    [-c, -c, -c, c, c, c],
    [-h, -c * 0.62, -c * 0.62, h, c * 0.62, c * 0.62],
    [-c * 0.62, -h, -c * 0.62, c * 0.62, h, c * 0.62],
    [-c * 0.62, -c * 0.62, -h, c * 0.62, c * 0.62, h],
  ];
  const positions = [];
  const normals = [];
  for (let b = 0; b < boxes.length; b++) {
    const [x0, y0, z0, x1, y1, z1] = boxes[b];
    // +Y
    positions.push(x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z1, x1, y1, z0, x0, y1, z0);
    for (let k = 0; k < 6; k++) normals.push(0, 1, 0);
    // -Y
    positions.push(x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z0, x1, y0, z1, x0, y0, z1);
    for (let k = 0; k < 6; k++) normals.push(0, -1, 0);
    // +X
    positions.push(x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y0, z1, x1, y1, z0, x1, y1, z1);
    for (let k = 0; k < 6; k++) normals.push(1, 0, 0);
    // -X
    positions.push(x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y0, z0, x0, y1, z1, x0, y1, z0);
    for (let k = 0; k < 6; k++) normals.push(-1, 0, 0);
    // +Z
    positions.push(x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y0, z1, x1, y1, z1, x0, y1, z1);
    for (let k = 0; k < 6; k++) normals.push(0, 0, 1);
    // -Z
    positions.push(x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y0, z0, x0, y1, z0, x1, y1, z0);
    for (let k = 0; k < 6; k++) normals.push(0, 0, -1);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return geom;
}

export function buildProceduralSkyHorizonGroundEnvScene(palette = {}) {
  const envScene = new THREE.Scene();

  const zenithCol = new THREE.Color(palette.skyColor ?? 0x76b0ea);
  const horizonCoolCol = new THREE.Color(palette.horizonCoolColor ?? 0xa8cae8);
  const horizonWarmCol = new THREE.Color(palette.horizonWarmColor ?? 0xdcc6a8);
  const groundUpperCol = new THREE.Color(palette.groundColor ?? 0x9e7d5e);
  const groundNadirCol = new THREE.Color(palette.groundNadirColor ?? 0x7a5e46);

  const domeGeom = new THREE.BoxGeometry(28.0, 28.0, 28.0, 14, 14, 14);
  const posAttr = domeGeom.getAttribute('position');
  const vCount = posAttr.count;
  const colors = new Float32Array(vCount * 3);
  const scratchCol = new THREE.Color();
  const scratchHoriz = new THREE.Color();

  for (let i = 0; i < vCount; i++) {
    const px = posAttr.getX(i);
    const py = posAttr.getY(i);
    const pz = posAttr.getZ(i);
    const len = Math.max(1e-5, Math.hypot(px, py, pz));
    const nx = px / len;
    const ny = py / len;
    const nz = pz / len;

    // Multi-azimuth warm/cool horizon blend (+X/+Z warm solar horizon scatter, -X/-Z crisp cerulean sky bounce)
    const azWarmT = THREE.MathUtils.clamp((nx * 0.65 + nz * 0.55) * 0.5 + 0.5, 0.0, 1.0);
    scratchHoriz.copy(horizonCoolCol).lerp(horizonWarmCol, azWarmT * 0.58);

    if (ny >= 0.0) {
      const skyT = THREE.MathUtils.smoothstep(ny, 0.0, 0.68);
      scratchCol.copy(scratchHoriz).lerp(zenithCol, skyT);
      // Modest HDR radiance boost (1.12..1.18) for clean diffuse IBL wrap without blowing out highlights
      const hdrBoost = THREE.MathUtils.lerp(1.16, 1.12, skyT);
      colors[i * 3] = scratchCol.r * hdrBoost;
      colors[i * 3 + 1] = scratchCol.g * hdrBoost;
      colors[i * 3 + 2] = scratchCol.b * hdrBoost;
    } else {
      // Lower hemisphere: smooth horizon-to-warm-earth transition so N.y < 0 undersides never reflect black
      const downT = THREE.MathUtils.smoothstep(-ny, 0.0, 0.24);
      const nadirT = THREE.MathUtils.smoothstep(-ny, 0.22, 0.96);
      scratchCol.copy(scratchHoriz).lerp(groundUpperCol, downT);
      scratchCol.lerp(groundNadirCol, nadirT * 0.72);
      colors[i * 3] = scratchCol.r * 0.96;
      colors[i * 3 + 1] = scratchCol.g * 0.96;
      colors[i * 3 + 2] = scratchCol.b * 0.96;
    }
  }

  domeGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const domeMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: false,
  });
  const domeMesh = new THREE.Mesh(domeGeom, domeMat);
  envScene.add(domeMesh);

  // Soft anti-solar cerulean horizon glow voxel block & warm earth bounce voxel block for richer PMREM spherical harmonics
  const skyCardGeom = buildSteppedVoxelProbeClusterGeometry(2.4);
  const skyCardMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0x98c8f6).multiplyScalar(1.32),
    toneMapped: false,
  });
  const skyCard = new THREE.Mesh(skyCardGeom, skyCardMat);
  skyCard.position.set(-8.2, 3.6, -7.4);
  envScene.add(skyCard);

  const earthBounceGeom = buildSteppedVoxelProbeClusterGeometry(2.8);
  const earthBounceMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0x82654c).multiplyScalar(1.08),
    toneMapped: false,
  });
  const earthBounce = new THREE.Mesh(earthBounceGeom, earthBounceMat);
  earthBounce.position.set(0.0, -9.2, 0.0);
  envScene.add(earthBounce);

  envScene.userData.disposeProbeScene = () => {
    domeGeom.dispose();
    domeMat.dispose();
    skyCardGeom.dispose();
    skyCardMat.dispose();
    earthBounceGeom.dispose();
    earthBounceMat.dispose();
  };

  return envScene;
}

export const LIGHTING_CONTRAST_MODES = Object.freeze(['soft', 'natural_high', 'cinematic']);

export const RENDER_DISTANCE_CHUNK_TIERS = Object.freeze([16, 32, 48, 64]);

export const LIGHTING_CONTRAST_PROFILES = Object.freeze({
  soft: Object.freeze({
    id: 'soft',
    modeIndex: 0,
    sunScale: 0.88,
    ambientScale: 1.46,
    hemiScale: 1.40,
    rimScale: 1.30,
    backFillScale: 1.28,
    exposureDelta: 0.015,
    shadowRadiusScale: 1.22,
    shaderAoStrength: 0.86,
    shaderShadowContrast: 0.85,
    shaderCavityDarkening: 0.85,
    targetKeyToFill: 2.8,
  }),
  natural_high: Object.freeze({
    id: 'natural_high',
    modeIndex: 1,
    sunScale: 1.0,
    ambientScale: 1.0,
    hemiScale: 1.0,
    rimScale: 1.0,
    backFillScale: 1.0,
    exposureDelta: 0.0,
    shadowRadiusScale: 1.0,
    shaderAoStrength: 1.0,
    shaderShadowContrast: 1.0,
    shaderCavityDarkening: 1.0,
    targetKeyToFill: 4.2,
  }),
  cinematic: Object.freeze({
    id: 'cinematic',
    modeIndex: 2,
    sunScale: 1.06,
    ambientScale: 0.66,
    hemiScale: 0.74,
    rimScale: 0.82,
    backFillScale: 0.84,
    exposureDelta: -0.02,
    shadowRadiusScale: 0.86,
    shaderAoStrength: 1.16,
    shaderShadowContrast: 1.20,
    shaderCavityDarkening: 1.18,
    targetKeyToFill: 5.6,
  }),
});

export function normalizeLightingContrastMode(mode) {
  const raw = String(mode || '').toLowerCase().trim();
  if (raw === 'soft' || raw === 'gentle' || raw === 'morning') return 'soft';
  if (raw === 'cinematic' || raw === 'dramatic' || raw === 'chiaroscuro') return 'cinematic';
  return 'natural_high';
}

export function normalizeRenderDistanceViewMeters(viewMeters) {
  let raw = viewMeters;
  if (raw && typeof raw === 'object') {
    raw = raw.viewMeters ?? raw.meters ?? (typeof raw.chunks === 'number' ? raw.chunks * 16 : 768);
  }
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return 768;
  const meters = n <= 96 ? n * 16 : n;
  return THREE.MathUtils.clamp(Math.round(meters), 192, 2048);
}

export const TELEPORT_MOOD_SNAP_DISTANCE_M = 120.0;

export const HOSTILE_REGIONAL_MOOD_PROFILES = Object.freeze({
  atmo_cinder_volcanic_gloom: Object.freeze({
    profileId: 'atmo_cinder_volcanic_gloom',
    atmosphereProfileId: 'cinder_volcano_gloom',
    factionId: 'cinder_crown_cult',
    targetExposure: 0.90,
    sunTargetIntensity: 1.76,
    ambientTargetIntensity: 0.210,
    hemiTargetIntensity: 0.245,
    sunScale: 0.72,
    sunTintHex: '#e89a74',
    ambientScale: 0.92,
    ambientTintHex: '#6d6272',
    hemiScale: 0.82,
    hemiSkyTintHex: '#8c7278',
    hemiGroundTintHex: '#3a2420',
    rimIntensity: 0.68,
    rimColorHex: '#f05a32',
    rimOffset: Object.freeze([-19.0, 28.0, -21.0]),
    fogTintHex: '#281716',
    fogTintStrength: 0.56,
    fogDensityMul: 1.24,
    minKeyToFill: 7.6,
    maxKeyToFill: 10.4,
    shaderAoBoost: 1.08,
    shaderShadowContrastBoost: 1.06,
    shaderCavityBoost: 1.08,
  }),
  atmo_redfang_war_smoke: Object.freeze({
    profileId: 'atmo_redfang_war_smoke',
    atmosphereProfileId: 'orc_war_storm',
    factionId: 'redfang_orc_horde',
    targetExposure: 0.92,
    sunTargetIntensity: 1.82,
    ambientTargetIntensity: 0.216,
    hemiTargetIntensity: 0.255,
    sunScale: 0.74,
    sunTintHex: '#e6b67e',
    ambientScale: 0.94,
    ambientTintHex: '#6e6a66',
    hemiScale: 0.85,
    hemiSkyTintHex: '#8f8272',
    hemiGroundTintHex: '#362c22',
    rimIntensity: 0.60,
    rimColorHex: '#e88438',
    rimOffset: Object.freeze([-18.0, 30.0, -20.0]),
    fogTintHex: '#2d241b',
    fogTintStrength: 0.52,
    fogDensityMul: 1.18,
    minKeyToFill: 7.5,
    maxKeyToFill: 10.4,
    shaderAoBoost: 1.06,
    shaderShadowContrastBoost: 1.05,
    shaderCavityBoost: 1.06,
  }),
  atmo_necropolis_spectral_miasma: Object.freeze({
    profileId: 'atmo_necropolis_spectral_miasma',
    atmosphereProfileId: 'undead_blight_miasma',
    factionId: 'sunken_bell_scourge',
    targetExposure: 0.89,
    sunTargetIntensity: 1.66,
    ambientTargetIntensity: 0.204,
    hemiTargetIntensity: 0.238,
    sunScale: 0.68,
    sunTintHex: '#a6d4ce',
    ambientScale: 0.90,
    ambientTintHex: '#5c7482',
    hemiScale: 0.80,
    hemiSkyTintHex: '#789ca8',
    hemiGroundTintHex: '#223438',
    rimIntensity: 0.66,
    rimColorHex: '#4ef0b4',
    rimOffset: Object.freeze([-17.0, 29.0, -22.0]),
    fogTintHex: '#14262a',
    fogTintStrength: 0.60,
    fogDensityMul: 1.28,
    minKeyToFill: 7.6,
    maxKeyToFill: 10.4,
    shaderAoBoost: 1.08,
    shaderShadowContrastBoost: 1.06,
    shaderCavityBoost: 1.08,
  }),
  atmo_frostbone_polar_blizzard: Object.freeze({
    profileId: 'atmo_frostbone_polar_blizzard',
    atmosphereProfileId: 'frostbone_whiteout_gloom',
    factionId: 'frostbone_giant_clan',
    targetExposure: 0.93,
    sunTargetIntensity: 1.80,
    ambientTargetIntensity: 0.220,
    hemiTargetIntensity: 0.265,
    sunScale: 0.74,
    sunTintHex: '#c4def8',
    ambientScale: 0.96,
    ambientTintHex: '#667c96',
    hemiScale: 0.88,
    hemiSkyTintHex: '#84a2c2',
    hemiGroundTintHex: '#2a3848',
    rimIntensity: 0.64,
    rimColorHex: '#7cc8ff',
    rimOffset: Object.freeze([-18.0, 32.0, -19.0]),
    fogTintHex: '#1e2b3a',
    fogTintStrength: 0.55,
    fogDensityMul: 1.22,
    minKeyToFill: 7.5,
    maxKeyToFill: 10.4,
    shaderAoBoost: 1.06,
    shaderShadowContrastBoost: 1.05,
    shaderCavityBoost: 1.06,
  }),
  atmo_blacksail_gallows_squall: Object.freeze({
    profileId: 'atmo_blacksail_gallows_squall',
    atmosphereProfileId: 'corsair_abyssal_squall',
    factionId: 'blacksail_corsair_syndicate',
    targetExposure: 0.91,
    sunTargetIntensity: 1.72,
    ambientTargetIntensity: 0.208,
    hemiTargetIntensity: 0.245,
    sunScale: 0.70,
    sunTintHex: '#b4cfe4',
    ambientScale: 0.91,
    ambientTintHex: '#60768a',
    hemiScale: 0.82,
    hemiSkyTintHex: '#7c98b0',
    hemiGroundTintHex: '#24323e',
    rimIntensity: 0.62,
    rimColorHex: '#68b4ec',
    rimOffset: Object.freeze([-18.0, 30.0, -20.0]),
    fogTintHex: '#1c2631',
    fogTintStrength: 0.54,
    fogDensityMul: 1.20,
    minKeyToFill: 7.5,
    maxKeyToFill: 10.4,
    shaderAoBoost: 1.06,
    shaderShadowContrastBoost: 1.05,
    shaderCavityBoost: 1.06,
  }),
});

export const HOSTILE_MOOD_PROFILE_ALIASES = Object.freeze({
  // 1) Cinder Crown Cult / Active Volcano
  atmo_cinder_volcanic_gloom: 'atmo_cinder_volcanic_gloom',
  cinder_volcano_gloom: 'atmo_cinder_volcanic_gloom',
  cinder_volcanic_gloom: 'atmo_cinder_volcanic_gloom',
  volcano_gloom: 'atmo_cinder_volcanic_gloom',
  cinder_crown_cult: 'atmo_cinder_volcanic_gloom',
  faction_cinder_abyss_cult: 'atmo_cinder_volcanic_gloom',
  cinder_abyss_cult: 'atmo_cinder_volcanic_gloom',
  cinder_cult_remnant: 'atmo_cinder_volcanic_gloom',
  cinder_crown_cabal: 'atmo_cinder_volcanic_gloom',
  cinder_cult: 'atmo_cinder_volcanic_gloom',
  domain_cinder_abyss_cult: 'atmo_cinder_volcanic_gloom',
  domain_cinder_crown_caldera: 'atmo_cinder_volcanic_gloom',

  // 2) Redfang Orc & Goblin Raider Legion
  atmo_redfang_war_smoke: 'atmo_redfang_war_smoke',
  redfang_blood_storm: 'atmo_redfang_war_smoke',
  orc_war_storm: 'atmo_redfang_war_smoke',
  redfang_war_smoke: 'atmo_redfang_war_smoke',
  war_storm: 'atmo_redfang_war_smoke',
  blood_storm: 'atmo_redfang_war_smoke',
  orc_blood_storm: 'atmo_redfang_war_smoke',
  redfang_orc_horde: 'atmo_redfang_war_smoke',
  faction_redfang_orc_legion: 'atmo_redfang_war_smoke',
  redfang_orc_legion: 'atmo_redfang_war_smoke',
  redfang_orc: 'atmo_redfang_war_smoke',
  orc_legion: 'atmo_redfang_war_smoke',
  orc_horde: 'atmo_redfang_war_smoke',
  domain_redfang_orc_legion: 'atmo_redfang_war_smoke',
  domain_redfang_badland_ravine: 'atmo_redfang_war_smoke',

  // 3) Sunken-Bell Undead Scourge
  atmo_necropolis_spectral_miasma: 'atmo_necropolis_spectral_miasma',
  sunken_necro_miasma: 'atmo_necropolis_spectral_miasma',
  undead_blight_miasma: 'atmo_necropolis_spectral_miasma',
  necropolis_spectral_miasma: 'atmo_necropolis_spectral_miasma',
  necro_spectral_miasma: 'atmo_necropolis_spectral_miasma',
  necro_miasma: 'atmo_necropolis_spectral_miasma',
  sunken_miasma: 'atmo_necropolis_spectral_miasma',
  sunken_bell_scourge: 'atmo_necropolis_spectral_miasma',
  faction_sunken_bell_scourge: 'atmo_necropolis_spectral_miasma',
  sunken_bell: 'atmo_necropolis_spectral_miasma',
  undead_scourge: 'atmo_necropolis_spectral_miasma',
  domain_sunken_bell_scourge: 'atmo_necropolis_spectral_miasma',
  domain_sunken_bell_necropolis: 'atmo_necropolis_spectral_miasma',

  // 4) Frostbone Giant & Troll Clan
  atmo_frostbone_polar_blizzard: 'atmo_frostbone_polar_blizzard',
  frostbone_blizzard_dread: 'atmo_frostbone_polar_blizzard',
  frostbone_whiteout_gloom: 'atmo_frostbone_polar_blizzard',
  frostbone_polar_blizzard: 'atmo_frostbone_polar_blizzard',
  blizzard_dread: 'atmo_frostbone_polar_blizzard',
  polar_blizzard_dread: 'atmo_frostbone_polar_blizzard',
  frostbone_giant_clan: 'atmo_frostbone_polar_blizzard',
  faction_frostbone_troll_clan: 'atmo_frostbone_polar_blizzard',
  frostbone_troll_clan: 'atmo_frostbone_polar_blizzard',
  frostbone: 'atmo_frostbone_polar_blizzard',
  frost_troll: 'atmo_frostbone_polar_blizzard',
  domain_frostbone_troll_clan: 'atmo_frostbone_polar_blizzard',
  domain_frostbone_glacial_highlands: 'atmo_frostbone_polar_blizzard',

  // 5) Blacksail Corsair Pirate Fleet
  atmo_blacksail_gallows_squall: 'atmo_blacksail_gallows_squall',
  blacksail_storm_squall: 'atmo_blacksail_gallows_squall',
  corsair_abyssal_squall: 'atmo_blacksail_gallows_squall',
  blacksail_gallows_squall: 'atmo_blacksail_gallows_squall',
  storm_squall: 'atmo_blacksail_gallows_squall',
  gallows_squall: 'atmo_blacksail_gallows_squall',
  blacksail_corsair_syndicate: 'atmo_blacksail_gallows_squall',
  faction_blacksail_pirate_fleet: 'atmo_blacksail_gallows_squall',
  blacksail_pirate_fleet: 'atmo_blacksail_gallows_squall',
  blackwake_syndicate: 'atmo_blacksail_gallows_squall',
  black_sail: 'atmo_blacksail_gallows_squall',
  corsair: 'atmo_blacksail_gallows_squall',
  pirate: 'atmo_blacksail_gallows_squall',
  domain_blacksail_pirate_fleet: 'atmo_blacksail_gallows_squall',
  domain_blacksail_corsair_bay: 'atmo_blacksail_gallows_squall',
});

export const PEACEFUL_LANDFORM_MOOD_PRESETS = Object.freeze({
  plains: Object.freeze({
    id: 'plains',
    exposureTarget: 1.06,
    sunScale: 1.0,
    sunTintHex: '#fff0d4',
    sunTintMix: 0.0,
    ambientScale: 1.0,
    ambientTintHex: '#7ba2cc',
    ambientTintMix: 0.0,
    hemiScale: 1.0,
    hemiSkyTintHex: '#8cb8e8',
    hemiSkyMix: 0.0,
    hemiGroundTintHex: '#221c17',
    hemiGroundMix: 0.0,
    rimScale: 1.0,
    rimTintHex: '#82b2e6',
    rimTintMix: 0.0,
    fogTintHex: '#6990b7',
    fogTintMix: 0.0,
    fogDensityScale: 1.0,
    panoramaFarFloorM: 0,
  }),
  ocean_coast: Object.freeze({
    id: 'ocean_coast',
    exposureTarget: 1.06,
    sunScale: 1.02,
    sunTintHex: '#fff4de',
    sunTintMix: 0.18,
    ambientScale: 0.98,
    ambientTintHex: '#72b0d8',
    ambientTintMix: 0.26,
    hemiScale: 0.99,
    hemiSkyTintHex: '#94d4f6',
    hemiSkyMix: 0.30,
    hemiGroundTintHex: '#1a272e',
    hemiGroundMix: 0.28,
    rimScale: 1.18,
    rimTintHex: '#60c6f0',
    rimTintMix: 0.42,
    fogTintHex: '#72a6cc',
    fogTintMix: 0.24,
    fogDensityScale: 0.91,
    panoramaFarFloorM: 3850,
  }),
  alpine_plateau: Object.freeze({
    id: 'alpine_plateau',
    exposureTarget: 1.07,
    sunScale: 1.05,
    sunTintHex: '#fff6e8',
    sunTintMix: 0.28,
    ambientScale: 0.90,
    ambientTintHex: '#82aee0',
    ambientTintMix: 0.24,
    hemiScale: 0.92,
    hemiSkyTintHex: '#9cc9fa',
    hemiSkyMix: 0.32,
    hemiGroundTintHex: '#1d1c1e',
    hemiGroundMix: 0.22,
    rimScale: 1.22,
    rimTintHex: '#8ac8ff',
    rimTintMix: 0.38,
    fogTintHex: '#7aa6d2',
    fogTintMix: 0.22,
    fogDensityScale: 0.82,
    panoramaFarFloorM: 4100,
  }),
  volcanic_caldera: Object.freeze({
    id: 'volcanic_caldera',
    exposureTarget: 1.02,
    sunScale: 0.97,
    sunTintHex: '#f6cca2',
    sunTintMix: 0.24,
    ambientScale: 0.90,
    ambientTintHex: '#685654',
    ambientTintMix: 0.26,
    hemiScale: 0.92,
    hemiSkyTintHex: '#8e6d62',
    hemiSkyMix: 0.25,
    hemiGroundTintHex: '#1a110f',
    hemiGroundMix: 0.32,
    rimScale: 1.34,
    rimTintHex: '#e4622e',
    rimTintMix: 0.44,
    fogTintHex: '#584440',
    fogTintMix: 0.25,
    fogDensityScale: 1.06,
    panoramaFarFloorM: 3850,
  }),
});

/**
 * V18 R5-03 Six-Stratum Delicious-in-Dungeon Subterranean Lighting & Atmospheric Depth Profiles (F1..F6).
 * Each floor pairs a directional Cavern Skylight shaft + Upper/Lower Hemisphere Bounce + Backlight Sky Fill
 * with a crystal-clear FogExp2 range strictly inside [0.0045, 0.0075] so 20m..75m cottages, hills, waterwheels,
 * and giant mushrooms read with sharp 3D depth and warm/cool chiaroscuro (zero black crush, zero whitewash).
 */
export const SUBTERRANEAN_STRATA_LIGHTING_PROFILES = Object.freeze({
  1: Object.freeze({
    stratumIndex: 1,
    id: 'stratum_1_skylight_moss_ruin_graveyard',
    nameZh: '下沉古庭院与天窗青苔旧街层',
    skylightColorHex: '#e8f2ff',
    skylightIntensity: 2.18,
    skylightDirection: Object.freeze([0.34, 0.86, 0.38]),
    hemiSkyColorHex: '#84baa8',
    hemiGroundColorHex: '#384a35',
    hemiIntensity: 0.34,
    ambientColorHex: '#688882',
    ambientIntensity: 0.22,
    rimColorHex: '#9cd8c8',
    rimIntensity: 0.28,
    rimOffset: Object.freeze([-16.0, 38.0, -18.0]),
    backFillColorHex: '#7ab2a4',
    backFillIntensity: 0.35,
    fogColorHex: '#1a2c30',
    backgroundColorHex: '#162428',
    fogDensity: 0.0050,
    heightMistStrength: 0.10,
    exposure: 1.03,
    shadowedAlbedoFloor: 0.24,
    hemiWrapStrength: 1.14,
    horizonBounceStrength: 1.16,
    groundBounceStrength: 1.12,
    subterraneanBiolumRim: 0.18,
    subterraneanBiolumColorHex: '#6be8b4',
    subterraneanWarmHearthBoost: 0.32,
    subterraneanHearthColorHex: '#ffa44c',
    surfaceWetnessFloor: 0.12,
    envProbePalette: Object.freeze({
      skyColor: '#7ab6a8',
      horizonCoolColor: '#96ccb8',
      horizonWarmColor: '#d4dec4',
      groundColor: '#4a5e44',
      groundNadirColor: '#2f3d2c',
    }),
  }),
  2: Object.freeze({
    stratumIndex: 2,
    id: 'stratum_2_bioluminescent_giant_mushroom_gorge',
    nameZh: '荧光巨蕈森林与暗河水车溪谷层',
    skylightColorHex: '#76e2dc',
    skylightIntensity: 1.88,
    skylightDirection: Object.freeze([-0.38, 0.82, 0.43]),
    hemiSkyColorHex: '#48c6d8',
    hemiGroundColorHex: '#523622',
    hemiIntensity: 0.36,
    ambientColorHex: '#4e748a',
    ambientIntensity: 0.22,
    rimColorHex: '#3cf2cc',
    rimIntensity: 0.42,
    rimOffset: Object.freeze([17.0, 34.0, -19.0]),
    backFillColorHex: '#549ab8',
    backFillIntensity: 0.35,
    fogColorHex: '#13303e',
    backgroundColorHex: '#102834',
    fogDensity: 0.0058,
    heightMistStrength: 0.11,
    exposure: 1.02,
    shadowedAlbedoFloor: 0.25,
    hemiWrapStrength: 1.22,
    horizonBounceStrength: 1.20,
    groundBounceStrength: 1.22,
    subterraneanBiolumRim: 0.78,
    subterraneanBiolumColorHex: '#3cf2d0',
    subterraneanWarmHearthBoost: 0.88,
    subterraneanHearthColorHex: '#ff9a3c',
    surfaceWetnessFloor: 0.18,
    envProbePalette: Object.freeze({
      skyColor: '#369cb2',
      horizonCoolColor: '#5ad8d2',
      horizonWarmColor: '#d69a5c',
      groundColor: '#6b482e',
      groundNadirColor: '#3d281a',
    }),
  }),
  3: Object.freeze({
    stratumIndex: 3,
    id: 'stratum_3_sunken_canal_water_town',
    nameZh: '沉没运河水闸与临水青石古镇层',
    skylightColorHex: '#9ce4de',
    skylightIntensity: 1.98,
    skylightDirection: Object.freeze([0.42, 0.80, -0.43]),
    hemiSkyColorHex: '#5ec6c0',
    hemiGroundColorHex: '#2d4448',
    hemiIntensity: 0.35,
    ambientColorHex: '#567e86',
    ambientIntensity: 0.22,
    rimColorHex: '#68e6de',
    rimIntensity: 0.36,
    rimOffset: Object.freeze([-18.0, 35.0, 17.0]),
    backFillColorHex: '#64aab6',
    backFillIntensity: 0.36,
    fogColorHex: '#162e38',
    backgroundColorHex: '#12262e',
    fogDensity: 0.0056,
    heightMistStrength: 0.11,
    exposure: 1.02,
    shadowedAlbedoFloor: 0.24,
    hemiWrapStrength: 1.18,
    horizonBounceStrength: 1.20,
    groundBounceStrength: 1.14,
    subterraneanBiolumRim: 0.42,
    subterraneanBiolumColorHex: '#52e6dc',
    subterraneanWarmHearthBoost: 0.52,
    subterraneanHearthColorHex: '#ffa24a',
    surfaceWetnessFloor: 0.42,
    envProbePalette: Object.freeze({
      skyColor: '#489ea4',
      horizonCoolColor: '#76d4ce',
      horizonWarmColor: '#c8d6cc',
      groundColor: '#3c585c',
      groundNadirColor: '#24363a',
    }),
  }),
  4: Object.freeze({
    stratumIndex: 4,
    id: 'stratum_4_dwarven_geothermal_terraces',
    nameZh: '矮人地热梯田锻屋与玄武柱廊层',
    skylightColorHex: '#ffc07a',
    skylightIntensity: 2.06,
    skylightDirection: Object.freeze([0.46, 0.77, 0.44]),
    hemiSkyColorHex: '#5e84aa',
    hemiGroundColorHex: '#92431e',
    hemiIntensity: 0.38,
    ambientColorHex: '#6a5e68',
    ambientIntensity: 0.22,
    rimColorHex: '#ff7e3c',
    rimIntensity: 0.46,
    rimOffset: Object.freeze([-18.0, 28.0, -19.0]),
    backFillColorHex: '#6c90b8',
    backFillIntensity: 0.34,
    fogColorHex: '#2b1b18',
    backgroundColorHex: '#241614',
    fogDensity: 0.0054,
    heightMistStrength: 0.11,
    exposure: 1.04,
    shadowedAlbedoFloor: 0.27,
    hemiWrapStrength: 1.18,
    horizonBounceStrength: 1.18,
    groundBounceStrength: 1.36,
    subterraneanBiolumRim: 0.24,
    subterraneanBiolumColorHex: '#ff8c44',
    subterraneanWarmHearthBoost: 0.96,
    subterraneanHearthColorHex: '#ff822c',
    surfaceWetnessFloor: 0.14,
    envProbePalette: Object.freeze({
      skyColor: '#4c6e94',
      horizonCoolColor: '#7296bc',
      horizonWarmColor: '#f09452',
      groundColor: '#a84e24',
      groundNadirColor: '#6e2e14',
    }),
  }),
  5: Object.freeze({
    stratumIndex: 5,
    id: 'stratum_5_buried_golden_country_pastoral',
    nameZh: '地下沉没黄金乡田园农舍与果园层',
    skylightColorHex: '#ffd78a',
    skylightIntensity: 2.48,
    skylightDirection: Object.freeze([0.48, 0.72, 0.50]),
    hemiSkyColorHex: '#a2d2f0',
    hemiGroundColorHex: '#4e6e38',
    hemiIntensity: 0.38,
    ambientColorHex: '#889eb2',
    ambientIntensity: 0.24,
    rimColorHex: '#ffe39e',
    rimIntensity: 0.30,
    rimOffset: Object.freeze([-16.0, 42.0, -17.0]),
    backFillColorHex: '#8cbef6',
    backFillIntensity: 0.38,
    fogColorHex: '#6e7f78',
    backgroundColorHex: '#4e6d8a',
    fogDensity: 0.0046,
    heightMistStrength: 0.07,
    exposure: 1.08,
    shadowedAlbedoFloor: 0.24,
    hemiWrapStrength: 1.14,
    horizonBounceStrength: 1.15,
    groundBounceStrength: 1.24,
    subterraneanBiolumRim: 0.14,
    subterraneanBiolumColorHex: '#d8f274',
    subterraneanWarmHearthBoost: 0.58,
    subterraneanHearthColorHex: '#ffb85c',
    surfaceWetnessFloor: 0.0,
    envProbePalette: Object.freeze({
      skyColor: '#7ebae6',
      horizonCoolColor: '#b2daf4',
      horizonWarmColor: '#ffe09e',
      groundColor: '#688a4c',
      groundNadirColor: '#486234',
    }),
  }),
  6: Object.freeze({
    stratumIndex: 6,
    id: 'stratum_6_mad_mage_mana_crystal_abyss',
    nameZh: '古代星脉龙巢圣殿与紫晶深渊层',
    skylightColorHex: '#d8deff',
    skylightIntensity: 1.98,
    skylightDirection: Object.freeze([-0.41, 0.81, 0.42]),
    hemiSkyColorHex: '#8e74da',
    hemiGroundColorHex: '#5c4338',
    hemiIntensity: 0.36,
    ambientColorHex: '#625e88',
    ambientIntensity: 0.22,
    rimColorHex: '#b68eff',
    rimIntensity: 0.44,
    rimOffset: Object.freeze([18.0, 33.0, -20.0]),
    backFillColorHex: '#7e9ad8',
    backFillIntensity: 0.35,
    fogColorHex: '#21193b',
    backgroundColorHex: '#1a1430',
    fogDensity: 0.0066,
    heightMistStrength: 0.12,
    exposure: 1.01,
    shadowedAlbedoFloor: 0.25,
    hemiWrapStrength: 1.20,
    horizonBounceStrength: 1.18,
    groundBounceStrength: 1.16,
    subterraneanBiolumRim: 0.68,
    subterraneanBiolumColorHex: '#b888ff',
    subterraneanWarmHearthBoost: 0.44,
    subterraneanHearthColorHex: '#ffae52',
    surfaceWetnessFloor: 0.08,
    envProbePalette: Object.freeze({
      skyColor: '#5c4e9e',
      horizonCoolColor: '#8e82d8',
      horizonWarmColor: '#e2b878',
      groundColor: '#664c58',
      groundNadirColor: '#3a2a38',
    }),
  }),
});

export function normalizeSubterraneanStratumIndex(stratumInput = 0) {
  if (typeof stratumInput === 'number' && Number.isFinite(stratumInput)) {
    const rounded = Math.round(stratumInput);
    if (rounded <= 0) return 0;
    return THREE.MathUtils.clamp(rounded, 1, 6);
  }
  if (typeof stratumInput === 'string') {
    const raw = stratumInput.trim().toLowerCase();
    if (!raw || raw === '0' || raw === 'surface' || raw === 'outdoor' || raw === 'none') {
      return 0;
    }
    const digitMatch = raw.match(/([1-6])/);
    if (digitMatch) {
      return THREE.MathUtils.clamp(parseInt(digitMatch[1], 10), 1, 6);
    }
    if (raw.includes('golden') || raw.includes('pastoral')) return 5;
    if (raw.includes('geothermal') || raw.includes('dwarven')) return 4;
    if (raw.includes('canal') || raw.includes('water_town')) return 3;
    if (raw.includes('mushroom') || raw.includes('biolum')) return 2;
    if (raw.includes('dragon') || raw.includes('astral') || raw.includes('abyss')) return 6;
    if (raw.includes('courtyard') || raw.includes('skylight')) return 1;
  }
  return 0;
}

/**
 * Top-level exported director function & SceneRenderer3D delegate for configuring F1..F6 subterranean
 * lighting (1..6) or restoring outdoor surface atmospheric lighting (0).
 */
export function configureSubterraneanStratumLighting(
  rendererOrStratumIndex = 0,
  stratumIndexOrOptions = {},
  maybeOptions = {}
) {
  if (
    rendererOrStratumIndex &&
    typeof rendererOrStratumIndex === 'object' &&
    typeof rendererOrStratumIndex.configureSubterraneanStratumLighting === 'function'
  ) {
    return rendererOrStratumIndex.configureSubterraneanStratumLighting(
      stratumIndexOrOptions,
      maybeOptions
    );
  }
  const opts =
    stratumIndexOrOptions && typeof stratumIndexOrOptions === 'object'
      ? stratumIndexOrOptions
      : {};
  if (
    opts.renderer &&
    typeof opts.renderer.configureSubterraneanStratumLighting === 'function'
  ) {
    return opts.renderer.configureSubterraneanStratumLighting(rendererOrStratumIndex, opts);
  }
  const idx = normalizeSubterraneanStratumIndex(rendererOrStratumIndex);
  if (idx === 0) {
    if (typeof updateVoxelWeatherShaderUniforms === 'function') {
      updateVoxelWeatherShaderUniforms({
        uSubterraneanWarmHearthBoost: 0.0,
        uSubterraneanBiolumRim: 0.0,
      });
    }
    return {
      active: false,
      mode: 'surface_outdoor',
      stratumIndex: 0,
      profileId: 'surface_outdoor_atmosphere',
      fogDensity: Number((opts.surfaceFogDensity ?? 0.00064).toFixed(6)),
      uSubterraneanWarmHearthBoost: 0.0,
      uSubterraneanBiolumRim: 0.0,
    };
  }
  const prof = SUBTERRANEAN_STRATA_LIGHTING_PROFILES[idx];
  const fogDensity = THREE.MathUtils.clamp(
    typeof opts.fogDensity === 'number' && Number.isFinite(opts.fogDensity)
      ? opts.fogDensity
      : prof.fogDensity,
    0.0045,
    0.0075
  );
  const warmHearth =
    typeof opts.warmHearthBoost === 'number' && Number.isFinite(opts.warmHearthBoost)
      ? THREE.MathUtils.clamp(opts.warmHearthBoost, 0.0, 1.5)
      : prof.subterraneanWarmHearthBoost;
  const biolumRim =
    typeof opts.biolumRim === 'number' && Number.isFinite(opts.biolumRim)
      ? THREE.MathUtils.clamp(opts.biolumRim, 0.0, 1.5)
      : prof.subterraneanBiolumRim;
  if (typeof updateVoxelWeatherShaderUniforms === 'function') {
    updateVoxelWeatherShaderUniforms({
      uSubterraneanWarmHearthBoost: warmHearth,
      uSubterraneanBiolumRim: biolumRim,
      uSubterraneanBiolumColor: prof.subterraneanBiolumColorHex,
      uSubterraneanHearthColor: prof.subterraneanHearthColorHex,
    });
  }
  return {
    active: true,
    mode: 'subterranean_stratum',
    stratumIndex: idx,
    profileId: prof.id,
    nameZh: prof.nameZh,
    skylightColorHex: prof.skylightColorHex,
    skylightIntensity: prof.skylightIntensity,
    hemiSkyColorHex: prof.hemiSkyColorHex,
    hemiGroundColorHex: prof.hemiGroundColorHex,
    hemiIntensity: prof.hemiIntensity,
    ambientIntensity: prof.ambientIntensity,
    rimColorHex: prof.rimColorHex,
    rimIntensity: prof.rimIntensity,
    backFillColorHex: prof.backFillColorHex,
    backFillIntensity: prof.backFillIntensity,
    fogColorHex: prof.fogColorHex,
    backgroundColorHex: prof.backgroundColorHex,
    fogDensity: Number(fogDensity.toFixed(6)),
    exposure: prof.exposure,
    uSubterraneanWarmHearthBoost: warmHearth,
    uSubterraneanBiolumRim: biolumRim,
  };
}

export function resolveHostileMoodProfile(profileOrFactionId, fallbackFactionId = null) {
  const matchToken = (rawToken) => {
    const key = String(rawToken || '').toLowerCase().trim();
    if (!key || key === 'none' || key === 'peaceful') return null;
    if (HOSTILE_REGIONAL_MOOD_PROFILES[key]) {
      return HOSTILE_REGIONAL_MOOD_PROFILES[key];
    }
    const aliasHit = HOSTILE_MOOD_PROFILE_ALIASES[key];
    if (aliasHit && HOSTILE_REGIONAL_MOOD_PROFILES[aliasHit]) {
      return HOSTILE_REGIONAL_MOOD_PROFILES[aliasHit];
    }
    // Check Redfang BEFORE 'blood' so 'redfang_blood_storm' routes 100% to Redfang Orc Horde
    if (
      key.includes('redfang') ||
      key.includes('orc') ||
      key.includes('smoke') ||
      key.includes('horde') ||
      key.includes('blood_storm')
    ) {
      return HOSTILE_REGIONAL_MOOD_PROFILES.atmo_redfang_war_smoke;
    }
    if (
      key.includes('sunken') ||
      key.includes('bell') ||
      key.includes('necro') ||
      key.includes('scourge') ||
      key.includes('undead') ||
      key.includes('grave') ||
      key.includes('miasma')
    ) {
      return HOSTILE_REGIONAL_MOOD_PROFILES.atmo_necropolis_spectral_miasma;
    }
    if (
      key.includes('frost') ||
      key.includes('troll') ||
      key.includes('giant') ||
      key.includes('polar') ||
      key.includes('blizzard') ||
      key.includes('whiteout')
    ) {
      return HOSTILE_REGIONAL_MOOD_PROFILES.atmo_frostbone_polar_blizzard;
    }
    if (
      key.includes('blacksail') ||
      key.includes('black_sail') ||
      key.includes('corsair') ||
      key.includes('pirate') ||
      key.includes('gallows') ||
      key.includes('squall')
    ) {
      return HOSTILE_REGIONAL_MOOD_PROFILES.atmo_blacksail_gallows_squall;
    }
    if (
      key.includes('cinder') ||
      key.includes('volcan') ||
      key.includes('cult') ||
      key.includes('caldera')
    ) {
      return HOSTILE_REGIONAL_MOOD_PROFILES.atmo_cinder_volcanic_gloom;
    }
    return null;
  };

  const primary = matchToken(profileOrFactionId);
  const secondary = fallbackFactionId ? matchToken(fallbackFactionId) : null;

  if (
    primary &&
    primary.profileId === 'atmo_cinder_volcanic_gloom' &&
    secondary &&
    secondary.profileId !== 'atmo_cinder_volcanic_gloom'
  ) {
    const rawP = String(profileOrFactionId || '').toLowerCase().trim();
    const rawS = String(fallbackFactionId || '').toLowerCase().trim();
    if (!rawS.includes('cinder') && rawP === 'cinder_volcano_gloom') {
      return secondary;
    }
  }

  return primary || secondary || HOSTILE_REGIONAL_MOOD_PROFILES.atmo_cinder_volcanic_gloom;
}

export function normalizeLandformMoodCategory(landformType) {
  const raw = String(landformType || '').toLowerCase().trim();
  if (!raw) return 'plains';
  if (
    raw.includes('ocean') ||
    raw.includes('coast') ||
    raw.includes('bay') ||
    raw.includes('harbor') ||
    raw.includes('sea') ||
    raw.includes('shoal') ||
    raw.includes('delta') ||
    raw.includes('fjord') ||
    raw.includes('island')
  ) {
    return 'ocean_coast';
  }
  if (
    raw.includes('volcan') ||
    raw.includes('caldera') ||
    raw.includes('magma') ||
    raw.includes('lava') ||
    raw.includes('abyssal_crag')
  ) {
    return 'volcanic_caldera';
  }
  if (
    raw.includes('snow') ||
    raw.includes('alpine') ||
    raw.includes('plateau') ||
    raw.includes('glacier') ||
    raw.includes('cirque') ||
    raw.includes('peak') ||
    raw.includes('highland') ||
    raw.includes('mesa') ||
    raw.includes('terrace')
  ) {
    return 'alpine_plateau';
  }
  return 'plains';
}

export function computeBaseCameraFarForViewMeters(viewMeters) {
  const meters = normalizeRenderDistanceViewMeters(viewMeters);
  if (meters <= 768) {
    const t = THREE.MathUtils.clamp((meters - 256) / (768 - 256), 0.0, 1.0);
    return Math.round(THREE.MathUtils.lerp(2600, 3800, t));
  }
  const tHigh = THREE.MathUtils.clamp((meters - 768) / (1024 - 768), 0.0, 2.0);
  return Math.round(THREE.MathUtils.clamp(3800 + tHigh * 600, 3800, 4800));
}

export function computeRayleighFogScaleForViewMeters(viewMeters) {
  const meters = normalizeRenderDistanceViewMeters(viewMeters);
  return Math.pow(768.0 / meters, 0.90);
}

function toVec3(input, fallbackY = 0) {
  if (!input) return new THREE.Vector3(0, fallbackY, 0);
  if (input.isVector3) return input.clone();
  if (Array.isArray(input)) {
    return new THREE.Vector3(input[0] ?? 0, input[1] ?? fallbackY, input[2] ?? 0);
  }
  return new THREE.Vector3(input.x ?? 0, input.y ?? fallbackY, input.z ?? 0);
}

function damp(current, target, lambda, dt) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

/**
 * Baldur's Gate 3 + Teardown Miniature Diorama & Royal Capital Skyline 3D Camera Controller.
 * - 36 deg telephoto miniature FOV
 * - Smooth damped WASD / edge / 1-finger & middle/left-drag XZ ground-plane panning
 * - Continuous 360 deg yaw orbit (Right-mouse drag or Q/E) + pitch tilt clamped [24 deg..62 deg]
 * - Multi-scale mouse wheel & 2-finger iOS Safari pinch zoom clamped [6.5m..125m] (default 24.0m)
 * - Cinematic over-the-shoulder D&D dialogue framing (enterDialogueCamera / exitDialogueCamera)
 * - Physical multi-harmonic Camera Trauma Shake & FOV impact punch (addTrauma)
 */
export class BG3CameraController {
  constructor(camera, domElement, options = {}) {
    this.camera = camera;
    this.domElement = domElement;

    this.baseFov = options.fov ?? 36;
    this.targetFov = this.baseFov;
    this.camera.fov = this.baseFov;
    this.camera.updateProjectionMatrix();

    this.minPitch = THREE.MathUtils.degToRad(options.minPitchDeg ?? 24);
    this.maxPitch = THREE.MathUtils.degToRad(options.maxPitchDeg ?? 62);
    this.minDistance = options.minDistance ?? 6.5;
    this.maxDistance = options.maxDistance ?? 125.0;

    this.panSpeedKey = options.panSpeedKey ?? 15.0;
    this.orbitSpeedKey = options.orbitSpeedKey ?? 1.85;
    this.damping = options.damping ?? 11.5;
    this.enableEdgePan = options.enableEdgePan ?? true;
    this.allowLeftDragPan = options.allowLeftDragPan ?? true;

    this.bounds = options.bounds || {
      minX: -3200,
      maxX: 3200,
      minY: -380,
      maxY: 460,
      minZ: -3200,
      maxZ: 3200,
    };

    const initTarget = toVec3(options.initialTarget || { x: 0, y: 1.5, z: 0 });
    this.target = initTarget.clone();
    this.currentTarget = initTarget.clone();

    this.yaw = options.initialYaw ?? THREE.MathUtils.degToRad(38);
    this.currentYaw = this.yaw;

    this.pitch = THREE.MathUtils.clamp(
      options.initialPitch ?? THREE.MathUtils.degToRad(44),
      this.minPitch,
      this.maxPitch
    );
    this.currentPitch = this.pitch;

    this.distance = THREE.MathUtils.clamp(
      options.initialDistance ?? 24.0,
      this.minDistance,
      this.maxDistance
    );
    this.currentDistance = this.distance;

    // Camera Trauma Shake & FOV micro-punch state (zero steady-state drift)
    this.trauma = 0;
    this.traumaDecay = 2.45;
    this.lastTraumaTint = 0xff7418;
    this._traumaTime = 0;
    this._fovPunch = 0;
    this._shakeOffset = new THREE.Vector3();
    this._lookTargetWithShake = new THREE.Vector3();

    // Dialogue over-the-shoulder state
    this.inDialogue = false;
    this._savedTacticalState = null;

    // Input tracking
    this.keys = new Set();
    this._pointerInside = false;
    this._mouseClientX = 0;
    this._mouseClientY = 0;
    this._dragMode = null; // 'pan' | 'orbit' | null
    this._lastPointerX = 0;
    this._lastPointerY = 0;
    this._dragAccumPx = 0;
    this._lastInteractionWasDrag = false;

    // Multi-touch iOS Safari pinch / pan state
    this._activeTouches = new Map();
    this._prevPinchDist = 0;
    this._prevPinchAngle = 0;
    this._prevMidX = 0;
    this._prevMidY = 0;

    this._forwardXZ = new THREE.Vector3();
    this._rightXZ = new THREE.Vector3();
    this._basisView = { forward: this._forwardXZ, right: this._rightXZ };
    this._desiredCamPos = new THREE.Vector3();
    this._resolvedCamPos = new THREE.Vector3();
    this._collisionFrame = { dt: 0, out: this._resolvedCamPos };
    this._collisionResolver =
      typeof options.collisionResolver === 'function' ? options.collisionResolver : null;
    this._cameraCollision = options.cameraCollision || null;
    this._lastUpdateDt = 1 / 60;
    this._cameraCommitCount = 0;
    this._lastDialogueShot = null;

    // WP-02-02 Camera profile registry (disjoint exploration/dialogue/tactical clamps)
    this._profiles = new Map();
    for (const [name, cfg] of Object.entries(CAMERA_PROFILES)) {
      this._profiles.set(name, cfg);
    }
    this._profiles.set(
      CAMERA_PROFILE_NAMES.EXPLORATION,
      createCameraProfile(CAMERA_PROFILES.exploration, {
        name: CAMERA_PROFILE_NAMES.EXPLORATION,
        minPitch: this.minPitch,
        maxPitch: this.maxPitch,
        minDistance: this.minDistance,
        maxDistance: this.maxDistance,
        defaultDistance: this.distance,
        defaultPitch: this.pitch,
        fov: this.baseFov,
        orbitDampingTau: Number.isFinite(options.orbitDampingTau)
          ? options.orbitDampingTau
          : 1 / Math.max(0.01, this.damping),
        zoomDampingTau: Number.isFinite(options.zoomDampingTau)
          ? options.zoomDampingTau
          : Math.max(0.12, 1 / Math.max(0.01, this.damping)),
        targetDampingTau: Number.isFinite(options.targetDampingTau)
          ? options.targetDampingTau
          : 1 / Math.max(0.01, this.damping),
      })
    );
    this._activeProfileName = CAMERA_PROFILE_NAMES.EXPLORATION;
    this._activeProfile = this._profiles.get(this._activeProfileName);
    this.dragThresholdPx = Number.isFinite(options.dragThresholdPx) ? options.dragThresholdPx : 5;
    this.orbitDragYawSensitivity = Number.isFinite(options.orbitDragYawSensitivity)
      ? options.orbitDragYawSensitivity
      : 0.0065;
    this.orbitDragPitchSensitivity = Number.isFinite(options.orbitDragPitchSensitivity)
      ? options.orbitDragPitchSensitivity
      : 0.0052;

    this._bindEvents();
    this._syncCameraTransform();
  }

  /**
   * Zero-allocation horizontal XZ basis for camera-relative movement (`camForwardXZ`, `camRightXZ`).
   */
  getHorizontalBasis(outForward = null, outRight = null) {
    const fwd = outForward || this._forwardXZ;
    const right = outRight || this._rightXZ;
    computeHorizontalBasisFromYaw(this.currentYaw, fwd, right);
    this._basisView.forward = fwd;
    this._basisView.right = right;
    return this._basisView;
  }

  /**
   * Switch active camera profile (`exploration`, `dialogue`, `tactical`, `mounted`, `ship`)
   * without conflicting distance or pitch clamps across modes.
   */
  setCameraProfile(profileName, overrides = null, opts = {}) {
    const base = this._profiles.get(profileName) || CAMERA_PROFILES[profileName];
    if (!base) {
      throw new Error(`Unknown camera profile: "${profileName}"`);
    }
    const nextProfile = overrides
      ? createCameraProfile(base, { ...overrides, name: profileName })
      : base;
    this._profiles.set(profileName, nextProfile);
    this._activeProfileName = profileName;
    this._activeProfile = nextProfile;
    this.minPitch = nextProfile.minPitch;
    this.maxPitch = nextProfile.maxPitch;
    this.minDistance = nextProfile.minDistance;
    this.maxDistance = nextProfile.maxDistance;
    if (opts.applyDefaults) {
      this.pitch = nextProfile.defaultPitch;
      this.distance = nextProfile.defaultDistance;
      this.targetFov = nextProfile.fov;
    } else {
      this.pitch = THREE.MathUtils.clamp(this.pitch, this.minPitch, this.maxPitch);
      this.distance = THREE.MathUtils.clamp(this.distance, this.minDistance, this.maxDistance);
    }
    if (opts.immediate) {
      this.currentPitch = this.pitch;
      this.currentDistance = this.distance;
      this._syncCameraTransform();
    }
    return this._activeProfile;
  }

  getCameraProfile() {
    return this._activeProfile;
  }

  getCameraProfileName() {
    return this._activeProfileName;
  }

  setCameraCollisionResolver(resolverFn) {
    this._collisionResolver = typeof resolverFn === 'function' ? resolverFn : null;
  }

  setCameraCollision(cameraCollision) {
    this._cameraCollision = cameraCollision || null;
    return this._cameraCollision;
  }

  getCameraCollision() {
    return this._cameraCollision;
  }

  getCameraCommitCount() {
    return this._cameraCommitCount;
  }

  resetCameraCommitCount() {
    this._cameraCommitCount = 0;
  }

  _resolveFrameCollision(target, desired, dt, out) {
    const frame = this._collisionFrame;
    frame.dt = dt;
    frame.out = out;
    if (this._cameraCollision?.resolve) {
      frame.near = this.camera?.near ?? .35;
      frame.fovDeg = this.camera?.fov ?? this.baseFov ?? 36;
      frame.aspect = this.camera?.aspect ?? 16/9;
      this._cameraCollision.resolve(target, desired, frame);
    } else if (this._collisionResolver) {
      out.copy(desired);
      const resolved = this._collisionResolver(target, desired, out);
      if (resolved && resolved !== out) out.copy(resolved);
    }
  }

  resolveCameraCollision(targetPos, desiredCamPos, options = {}) {
    const out = options.out || this._resolvedCamPos;
    if (this._cameraCollision && typeof this._cameraCollision.resolve === 'function') {
      const report = this._cameraCollision.resolve(targetPos, desiredCamPos, {
        near: this.camera?.near ?? 0.35,
        fovDeg: this.camera?.fov ?? this.baseFov ?? 36,
        aspect: this.camera?.aspect ?? 16 / 9,
        dt: Number.isFinite(options.dt) ? options.dt : this._lastUpdateDt,
        ...options,
        out,
      });
      return report;
    }
    if (this._collisionResolver) {
      out.set(desiredCamPos.x, desiredCamPos.y, desiredCamPos.z);
      const resolved = this._collisionResolver(targetPos, desiredCamPos, out);
      if (resolved && resolved !== out) {
        out.set(resolved.x, resolved.y, resolved.z);
      }
      const desiredDist = Math.hypot(
        desiredCamPos.x - targetPos.x,
        desiredCamPos.y - targetPos.y,
        desiredCamPos.z - targetPos.z
      );
      const appliedDist = Math.hypot(
        out.x - targetPos.x,
        out.y - targetPos.y,
        out.z - targetPos.z
      );
      return {
        position: { x: out.x, y: out.y, z: out.z },
        desiredDistance: desiredDist,
        safeDistance: appliedDist,
        appliedDistance: appliedDist,
        collided: Math.abs(appliedDist - desiredDist) > 1e-4,
        nearPlaneAdjusted: false,
      };
    }
    out.set(desiredCamPos.x, desiredCamPos.y, desiredCamPos.z);
    const dist = Math.hypot(
      desiredCamPos.x - targetPos.x,
      desiredCamPos.y - targetPos.y,
      desiredCamPos.z - targetPos.z
    );
    return {
      position: { x: out.x, y: out.y, z: out.z },
      desiredDistance: dist,
      safeDistance: dist,
      appliedDistance: dist,
      collided: false,
      nearPlaneAdjusted: false,
    };
  }

  applyOrbitDelta(deltaX, deltaY = 0, opts = {}) {
    if ((this.inDialogue || !this._activeProfile.allowOrbit) && !opts.force) return false;
    const yawSens = Number.isFinite(opts.yawSensitivity)
      ? opts.yawSensitivity
      : this.orbitDragYawSensitivity;
    const pitchSens = Number.isFinite(opts.pitchSensitivity)
      ? opts.pitchSensitivity
      : this.orbitDragPitchSensitivity;
    this.yaw -= (Number(deltaX) || 0) * yawSens;
    this.pitch = THREE.MathUtils.clamp(
      this.pitch + (Number(deltaY) || 0) * pitchSens,
      this.minPitch,
      this.maxPitch
    );
    return true;
  }

  applyOrbitYawRate(rateRadPerSec, dt) {
    if (this.inDialogue || !this._activeProfile.allowOrbit) return false;
    if (!Number.isFinite(rateRadPerSec) || !Number.isFinite(dt) || dt <= 0) return false;
    this.yaw += rateRadPerSec * dt;
    return true;
  }

  applyWheelZoom(rawDeltaY, deltaMode = 0) {
    if (this.inDialogue || !this._activeProfile.allowZoom) return this.distance;
    const zoomStep = this.computeWheelZoomStep(rawDeltaY, this.distance, deltaMode);
    this.distance = THREE.MathUtils.clamp(
      this.distance + zoomStep,
      this.minDistance,
      this.maxDistance
    );
    return this.distance;
  }

  resetTransientInput() {
    this.keys.clear();
    this._dragMode = null;
    this._dragAccumPx = 0;
  }

  setBounds(bounds) {
    this.bounds = { ...this.bounds, ...bounds };
  }

  wasPointerDrag() {
    return this._lastInteractionWasDrag;
  }

  /**
   * Adds physical quadratic-falloff Camera Trauma Shake [0..1] + optional FOV punch.
   */
  addTrauma(amount = 0.35, opts = {}) {
    this.trauma = THREE.MathUtils.clamp(this.trauma + Math.max(0, amount), 0, 1.0);
    if (opts.tint !== undefined) {
      this.lastTraumaTint = opts.tint;
    }
    if (typeof opts.punchFov === 'number') {
      this._fovPunch = THREE.MathUtils.clamp(this._fovPunch + opts.punchFov, -3.2, 3.2);
    }
  }

  focusOn(worldPos, opts = {}) {
    const p = toVec3(worldPos, this.target.y);
    this.target.copy(p);
    this._clampTarget();
    if (typeof opts.distance === 'number') {
      this.distance = THREE.MathUtils.clamp(opts.distance, this.minDistance, this.maxDistance);
    }
    if (typeof opts.yaw === 'number') {
      this.yaw = opts.yaw;
    }
    if (typeof opts.pitch === 'number') {
      this.pitch = THREE.MathUtils.clamp(opts.pitch, this.minPitch, this.maxPitch);
    }
    if (opts.immediate) {
      this.currentTarget.copy(this.target);
      this.currentYaw = this.yaw;
      this.currentPitch = this.pitch;
      this.currentDistance = this.distance;
      this._syncCameraTransform();
    }
  }

  /**
   * Smoothly dollies the 3D camera down to an over-the-shoulder close-up framing the speaker.
   */
  enterDialogueCamera(speakerWorldPos, listenerWorldPos, options = {}) {
    const speaker = toVec3(speakerWorldPos, 0);
    const hasListener = Boolean(listenerWorldPos);
    const listener = hasListener ? toVec3(listenerWorldPos, speaker.y) : null;

    if (!this.inDialogue) {
      this._savedTacticalState = {
        profileName: this._activeProfileName,
        minPitch: this.minPitch,
        maxPitch: this.maxPitch,
        minDistance: this.minDistance,
        maxDistance: this.maxDistance,
        target: this.target.clone(),
        yaw: this.yaw,
        pitch: this.pitch,
        distance: this.distance,
        fov: this.baseFov,
      };
      this.setCameraProfile(CAMERA_PROFILE_NAMES.DIALOGUE);
    }

    this.inDialogue = true;

    const hasCollisionWorld = Boolean(
      options?.useShotScorer ||
        options?.spatialWorld ||
        options?.colliders ||
        (this._cameraCollision &&
          (this._cameraCollision.spatialWorld ||
            (Array.isArray(this._cameraCollision.colliders) &&
              this._cameraCollision.colliders.length > 0) ||
            this._cameraCollision.terrainHeightSampler))
    );

    if (hasCollisionWorld && listener) {
      const shotParams = {
        npc: { position: speaker, ...(options?.npc || {}) },
        player: { position: listener, ...(options?.player || {}) },
        spatialWorld: options?.spatialWorld,
        colliders: options?.colliders,
        terrainHeightSampler: options?.terrainHeightSampler,
        foregroundOccluders: options?.foregroundOccluders,
        camera: {
          near: this.camera?.near ?? 0.35,
          fovDeg: this._activeProfile?.fov ?? 29,
          aspect: this.camera?.aspect ?? 16 / 9,
        },
        previousShot: options?.previousShot ?? this._lastDialogueShot,
      };
      const shotResult =
        this._cameraCollision && typeof this._cameraCollision.selectDialogueShot === 'function'
          ? this._cameraCollision.selectDialogueShot(shotParams)
          : selectDialogueCameraShot(shotParams);

      if (shotResult?.selected) {
        const chosen = shotResult.selected;
        this._lastDialogueShot = {
          id: chosen.id,
          position: { ...chosen.position },
          lookAt: { ...chosen.lookAt },
        };
        const dx = chosen.position.x - chosen.lookAt.x;
        const dy = chosen.position.y - chosen.lookAt.y;
        const dz = chosen.position.z - chosen.lookAt.z;
        const dist = Math.max(0.25, Math.hypot(dx, dy, dz));
        const horiz = Math.max(1e-4, Math.hypot(dx, dz));
        const desiredYaw = Math.atan2(dx, dz);
        const desiredPitch = Math.atan2(dy, horiz);
        const deltaYaw = shortestAngleDelta(this.currentYaw, desiredYaw);

        this.target.set(chosen.lookAt.x, chosen.lookAt.y, chosen.lookAt.z);
        this.yaw = this.currentYaw + deltaYaw;
        this.pitch = THREE.MathUtils.clamp(desiredPitch, THREE.MathUtils.degToRad(-10), THREE.MathUtils.degToRad(65));
        // Physical clearance overrides composition minDistance when walls are close
        this.distance = Math.min(dist, this.maxDistance);
        this.targetFov = this._activeProfile.fov;
        return shotResult;
      }
    }

    const lookPoint = new THREE.Vector3(speaker.x, speaker.y + 1.28, speaker.z);
    let desiredYaw = this.yaw;

    if (listener) {
      const dx = listener.x - speaker.x;
      const dz = listener.z - speaker.z;
      const horizLen = Math.hypot(dx, dz);
      if (horizLen > 0.25) {
        const baseAzimuth = Math.atan2(dx, dz);
        desiredYaw = baseAzimuth + THREE.MathUtils.degToRad(22);
        lookPoint.lerp(new THREE.Vector3(listener.x, listener.y + 1.22, listener.z), 0.18);
      }
    } else {
      desiredYaw = this.currentYaw + THREE.MathUtils.degToRad(12);
    }

    const deltaYaw = shortestAngleDelta(this.currentYaw, desiredYaw);

    this.target.copy(lookPoint);
    this.yaw = this.currentYaw + deltaYaw;
    this.pitch = THREE.MathUtils.clamp(
      THREE.MathUtils.degToRad(17),
      this.minPitch,
      this.maxPitch
    );
    this.distance = THREE.MathUtils.clamp(3.9, this.minDistance, this.maxDistance);
    this.targetFov = this._activeProfile.fov;
    return null;
  }

  /**
   * Smoothly glides the camera back from dialogue framing to the tactical overview.
   */
  exitDialogueCamera() {
    if (!this.inDialogue) return;
    this.inDialogue = false;
    this._lastDialogueShot = null;
    this._cameraCollision?.resetDialogueContinuity?.();

    if (this._savedTacticalState) {
      const saved = this._savedTacticalState;
      this.setCameraProfile(saved.profileName || CAMERA_PROFILE_NAMES.EXPLORATION, {
        minPitch: saved.minPitch,
        maxPitch: saved.maxPitch,
        minDistance: saved.minDistance,
        maxDistance: saved.maxDistance,
      });
      this.target.copy(saved.target);
      const deltaYaw = shortestAngleDelta(this.currentYaw, saved.yaw);
      this.yaw = this.currentYaw + deltaYaw;
      this.pitch = THREE.MathUtils.clamp(saved.pitch, this.minPitch, this.maxPitch);
      this.distance = THREE.MathUtils.clamp(saved.distance, this.minDistance, this.maxDistance);
      this.targetFov = saved.fov ?? this.baseFov;
      this._savedTacticalState = null;
    } else {
      this.setCameraProfile(CAMERA_PROFILE_NAMES.EXPLORATION);
      this.pitch = THREE.MathUtils.clamp(THREE.MathUtils.degToRad(44), this.minPitch, this.maxPitch);
      this.distance = THREE.MathUtils.clamp(24.0, this.minDistance, this.maxDistance);
      this.targetFov = this.baseFov;
    }
  }

  _clampTarget() {
    const b = this.bounds;
    this.target.x = THREE.MathUtils.clamp(this.target.x, b.minX, b.maxX);
    this.target.y = THREE.MathUtils.clamp(this.target.y, b.minY, b.maxY);
    this.target.z = THREE.MathUtils.clamp(this.target.z, b.minZ, b.maxZ);
  }

  _panGroundPlane(rightUnits, forwardUnits) {
    if (this.inDialogue) return;
    this.getHorizontalBasis(this._forwardXZ, this._rightXZ);

    this.target.addScaledVector(this._rightXZ, rightUnits);
    this.target.addScaledVector(this._forwardXZ, forwardUnits);
    this._clampTarget();
  }

  update(dt, opts = {}) {
    const clampedDt = Math.min(0.1, Math.max(0.0001, dt));
    this._lastUpdateDt = clampedDt;

    if (!this.inDialogue) {
      let moveRight = 0;
      let moveFwd = 0;

      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveFwd += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveFwd -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveRight += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveRight -= 1;

      if (this.keys.has('KeyQ')) this.yaw -= this.orbitSpeedKey * clampedDt;
      if (this.keys.has('KeyE')) this.yaw += this.orbitSpeedKey * clampedDt;

      if (
        this.enableEdgePan &&
        this._pointerInside &&
        !this._dragMode &&
        this._activeTouches.size === 0 &&
        this.domElement
      ) {
        const rect = this.domElement.getBoundingClientRect();
        if (rect.width > 120 && rect.height > 120) {
          const lx = this._mouseClientX - rect.left;
          const ly = this._mouseClientY - rect.top;
          const margin = 18;
          if (lx > 1 && lx < rect.width - 1 && ly > 1 && ly < rect.height - 1) {
            if (lx < margin) moveRight -= (1 - lx / margin) * 0.75;
            else if (lx > rect.width - margin) moveRight += (1 - (rect.width - lx) / margin) * 0.75;
            if (ly < margin) moveFwd += (1 - ly / margin) * 0.75;
            else if (ly > rect.height - margin) moveFwd -= (1 - (rect.height - ly) / margin) * 0.75;
          }
        }
      }

      if (moveRight !== 0 || moveFwd !== 0) {
        const len = Math.hypot(moveRight, moveFwd);
        if (len > 1) {
          moveRight /= len;
          moveFwd /= len;
        }
        const distScale = THREE.MathUtils.clamp(this.currentDistance / 20.0, 0.42, 4.85);
        const speed = this.panSpeedKey * distScale * clampedDt;
        this._panGroundPlane(moveRight * speed, moveFwd * speed);
      }
    }

    // Decay trauma shake & FOV micro-punch cleanly
    if (this.trauma > 0) {
      this._traumaTime += clampedDt;
      this.trauma = Math.max(0, this.trauma - this.traumaDecay * clampedDt);
      const shake = this.trauma * this.trauma;
      const distFactor = THREE.MathUtils.clamp(this.currentDistance / 19.0, 0.45, 1.45);
      const maxOffset = 0.42 * distFactor;
      const t = this._traumaTime;
      this._shakeOffset.set(
        (Math.sin(t * 47.0) * 0.65 + Math.cos(t * 83.0) * 0.35) * shake * maxOffset,
        (Math.cos(t * 59.0) * 0.6 + Math.sin(t * 97.0) * 0.4) * shake * maxOffset * 0.85,
        (Math.sin(t * 53.0) * 0.65 + Math.cos(t * 71.0) * 0.35) * shake * maxOffset
      );
    } else {
      this._shakeOffset.set(0, 0, 0);
    }

    if (Math.abs(this._fovPunch) > 0.005) {
      this._fovPunch = damp(this._fovPunch, 0, 14.0, clampedDt);
    } else {
      this._fovPunch = 0;
    }

    const smoothLambda = this.inDialogue ? this.damping * 0.72 : this.damping;
    const targetTau = this._activeProfile?.targetDampingTau ?? 1 / Math.max(0.01, smoothLambda);
    const orbitTau = this._activeProfile?.orbitDampingTau ?? 1 / Math.max(0.01, smoothLambda);
    const zoomTau = this._activeProfile?.zoomDampingTau ?? 1 / Math.max(0.01, smoothLambda);

    this.currentTarget.x = dampScalar(this.currentTarget.x, this.target.x, targetTau, clampedDt);
    this.currentTarget.y = dampScalar(this.currentTarget.y, this.target.y, targetTau, clampedDt);
    this.currentTarget.z = dampScalar(this.currentTarget.z, this.target.z, targetTau, clampedDt);
    this.currentYaw = dampScalar(this.currentYaw, this.yaw, orbitTau, clampedDt);
    this.currentPitch = dampScalar(this.currentPitch, this.pitch, orbitTau, clampedDt);
    this.currentDistance = dampScalar(this.currentDistance, this.distance, zoomTau, clampedDt);

    const desiredEffectiveFov = this.targetFov + this._fovPunch;
    if (!opts?.deferProjection && Math.abs(this.camera.fov - desiredEffectiveFov) > 0.015) {
      this.camera.fov = damp(this.camera.fov, desiredEffectiveFov, smoothLambda * 0.95, clampedDt);
      this.camera.updateProjectionMatrix();
    }

    if (!opts?.deferCameraCommit) {
      this._syncCameraTransform(clampedDt);
    }
  }

  /**
   * Computes non-linear progressive wheel zoom delta: ultra-fine micro-stepping at close range
   * (6.5m..16m for characters & 3D cookware) and smooth panoramic glide at high altitude (40m..125m).
   * Normalizes DOM wheel deltaMode (pixel/line/page) to prevent trackpad or stepped-mouse spikes.
   */
  computeWheelZoomStep(rawDeltaY, refDistance = this.distance, deltaMode = 0) {
    const clampedDelta = normalizeWheelDelta(rawDeltaY, deltaMode, 180);
    const span = Math.max(1.0, this.maxDistance - this.minDistance);
    const zoomT = THREE.MathUtils.clamp((refDistance - this.minDistance) / span, 0, 1);
    const proportionalRate = THREE.MathUtils.lerp(0.00062, 0.00112, Math.sqrt(zoomT));
    return clampedDelta * refDistance * proportionalRate;
  }

  _syncCameraTransform(dt = this._lastUpdateDt) {
    const cosPitch = Math.cos(this.currentPitch);
    const sinPitch = Math.sin(this.currentPitch);
    const horizDist = this.currentDistance * cosPitch;
    const vertDist = this.currentDistance * sinPitch;

    const camX = this.currentTarget.x + Math.sin(this.currentYaw) * horizDist + this._shakeOffset.x;
    const camY = this.currentTarget.y + vertDist + this._shakeOffset.y;
    const camZ = this.currentTarget.z + Math.cos(this.currentYaw) * horizDist + this._shakeOffset.z;

    this._lookTargetWithShake.copy(this.currentTarget).addScaledVector(this._shakeOffset, 0.55);
    if (this._cameraCollision || this._collisionResolver) {
      this._desiredCamPos.set(camX, camY, camZ);
      this._resolveFrameCollision(this._lookTargetWithShake, this._desiredCamPos, dt, this._resolvedCamPos);
      this.camera.position.copy(this._resolvedCamPos);
    } else {
      this.camera.position.set(camX, camY, camZ);
    }
    this.camera.lookAt(this._lookTargetWithShake);
    this._cameraCommitCount += 1;
  }

  _bindEvents() {
    if (!this.domElement || typeof window === 'undefined') return;

    const isTextInputFocused = () => {
      const el = document.activeElement;
      if (!el) return false;
      const tag = el.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    };

    this._onKeyDown = (e) => {
      if (isTextInputFocused()) return;
      this.keys.add(e.code);
      if (e.code === 'KeyO' && !e.repeat && this.tacticalDirector?.isInCombat) {
        this.tacticalDirector.toggleTacticalTopDownOView();
      }
    };

    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    this._onBlur = () => {
      this.resetTransientInput();
      this._pointerInside = false;
    };

    this._onContextMenu = (e) => {
      e.preventDefault();
    };

    this._onMouseDown = (e) => {
      this._dragAccumPx = 0;
      this._lastInteractionWasDrag = false;
      this._lastPointerX = e.clientX;
      this._lastPointerY = e.clientY;

      if (
        e.button === 2 ||
        (e.button === 0 && e.altKey) ||
        (e.button === 1 && !e.shiftKey && this.tacticalDirector?.isInCombat)
      ) {
        this._dragMode = 'orbit';
      } else if (e.button === 1 || (e.button === 0 && (this.allowLeftDragPan || e.shiftKey))) {
        this._dragMode = 'pan';
      }
    };

    this._onMouseMove = (e) => {
      this._mouseClientX = e.clientX;
      this._mouseClientY = e.clientY;

      if (!this._dragMode || this.inDialogue) return;

      const dx = e.clientX - this._lastPointerX;
      const dy = e.clientY - this._lastPointerY;
      this._lastPointerX = e.clientX;
      this._lastPointerY = e.clientY;

      this._dragAccumPx += Math.hypot(dx, dy);
      if (this._dragAccumPx > this.dragThresholdPx) {
        this._lastInteractionWasDrag = true;
      } else {
        return;
      }

      if (this._dragMode === 'orbit') {
        this.applyOrbitDelta(dx, dy);
      } else if (this._dragMode === 'pan') {
        const panFactor = this.currentDistance * 0.00145;
        this._panGroundPlane(-dx * panFactor, dy * panFactor);
      }
    };

    this._onMouseUp = () => {
      this._dragMode = null;
    };

    this._onMouseEnter = () => {
      this._pointerInside = true;
    };

    this._onMouseLeave = () => {
      this._pointerInside = false;
    };

    this._onWheel = (e) => {
      e.preventDefault();
      if (this.inDialogue) return;
      if (this.tacticalDirector?.isInCombat) {
        this.tacticalDirector.applyTacticalWheelZoom(normalizeWheelDelta(e.deltaY, e.deltaMode, 180));
        return;
      }
      this.applyWheelZoom(e.deltaY, e.deltaMode);
    };

    this._onTouchStart = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        this._activeTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
      }

      if (this._activeTouches.size === 1) {
        const [first] = this._activeTouches.values();
        this._lastPointerX = first.x;
        this._lastPointerY = first.y;
        this._dragAccumPx = 0;
        this._lastInteractionWasDrag = false;
      } else if (this._activeTouches.size >= 2) {
        this._lastInteractionWasDrag = true;
        const pts = Array.from(this._activeTouches.values());
        this._prevPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        this._prevPinchAngle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
        this._prevMidX = 0.5 * (pts[0].x + pts[1].x);
        this._prevMidY = 0.5 * (pts[0].y + pts[1].y);
      }
    };

    this._onTouchMove = (e) => {
      if (this._activeTouches.size > 0) {
        e.preventDefault();
      }
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (this._activeTouches.has(t.identifier)) {
          this._activeTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
        }
      }

      if (this.inDialogue) return;

      if (this._activeTouches.size === 1) {
        const [pt] = this._activeTouches.values();
        const dx = pt.x - this._lastPointerX;
        const dy = pt.y - this._lastPointerY;
        this._lastPointerX = pt.x;
        this._lastPointerY = pt.y;

        this._dragAccumPx += Math.hypot(dx, dy);
        if (this._dragAccumPx > 7) {
          this._lastInteractionWasDrag = true;
          const panFactor = this.currentDistance * 0.00165;
          this._panGroundPlane(-dx * panFactor, dy * panFactor);
        }
      } else if (this._activeTouches.size >= 2) {
        const pts = Array.from(this._activeTouches.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const angle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
        const midX = 0.5 * (pts[0].x + pts[1].x);
        const midY = 0.5 * (pts[0].y + pts[1].y);

        if (this._prevPinchDist > 8 && dist > 8) {
          const scaleRatio = this._prevPinchDist / dist;
          this.distance = THREE.MathUtils.clamp(
            this.distance * scaleRatio,
            this.minDistance,
            this.maxDistance
          );
        }

        const dAngle = Math.atan2(
          Math.sin(angle - this._prevPinchAngle),
          Math.cos(angle - this._prevPinchAngle)
        );
        if (Math.abs(dAngle) < 0.35) {
          this.yaw -= dAngle * 0.85;
        }

        const dMidX = midX - this._prevMidX;
        const dMidY = midY - this._prevMidY;
        this.pitch = THREE.MathUtils.clamp(
          this.pitch + dMidY * 0.0038,
          this.minPitch,
          this.maxPitch
        );

        this._prevPinchDist = dist;
        this._prevPinchAngle = angle;
        this._prevMidX = midX;
        this._prevMidY = midY;
        void dMidX;
      }
    };

    this._onTouchEnd = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        this._activeTouches.delete(e.changedTouches[i].identifier);
      }
      if (this._activeTouches.size === 1) {
        const [remaining] = this._activeTouches.values();
        this._lastPointerX = remaining.x;
        this._lastPointerY = remaining.y;
      }
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    window.addEventListener('mousemove', this._onMouseMove);
    window.addEventListener('mouseup', this._onMouseUp);

    this.domElement.addEventListener('contextmenu', this._onContextMenu);
    this.domElement.addEventListener('mousedown', this._onMouseDown);
    this.domElement.addEventListener('mouseenter', this._onMouseEnter);
    this.domElement.addEventListener('mouseleave', this._onMouseLeave);
    this.domElement.addEventListener('wheel', this._onWheel, { passive: false });
    this.domElement.addEventListener('touchstart', this._onTouchStart, { passive: true });
    this.domElement.addEventListener('touchmove', this._onTouchMove, { passive: false });
    this.domElement.addEventListener('touchend', this._onTouchEnd, { passive: true });
    this.domElement.addEventListener('touchcancel', this._onTouchEnd, { passive: true });
  }

  dispose() {
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      window.removeEventListener('blur', this._onBlur);
      window.removeEventListener('mousemove', this._onMouseMove);
      window.removeEventListener('mouseup', this._onMouseUp);
    }
    if (this.domElement) {
      this.domElement.removeEventListener('contextmenu', this._onContextMenu);
      this.domElement.removeEventListener('mousedown', this._onMouseDown);
      this.domElement.removeEventListener('mouseenter', this._onMouseEnter);
      this.domElement.removeEventListener('mouseleave', this._onMouseLeave);
      this.domElement.removeEventListener('wheel', this._onWheel);
      this.domElement.removeEventListener('touchstart', this._onTouchStart);
      this.domElement.removeEventListener('touchmove', this._onTouchMove);
      this.domElement.removeEventListener('touchend', this._onTouchEnd);
      this.domElement.removeEventListener('touchcancel', this._onTouchEnd);
    }
  }
}

/**
 * Computes Baldur's Gate 3 style non-linear zoom-coupled pitch angle (in degrees):
 * - At minDist (5.5m): 22.0 deg low-angle heroic action close-up
 * - At maxDist (28.0m): 66.0 deg elevated tactical chessboard overview
 */
export function computeBG3ZoomCoupledPitchDeg(
  distanceM,
  minDist = 5.5,
  maxDist = 28.0,
  minPitchDeg = 22.0,
  maxPitchDeg = 66.0
) {
  const span = Math.max(0.001, maxDist - minDist);
  const d = Number.isFinite(Number(distanceM)) ? Number(distanceM) : 16.0;
  const t = THREE.MathUtils.clamp((d - minDist) / span, 0.0, 1.0);
  const hermite = t * t * (3.0 - 2.0 * t);
  const curvedT = 0.68 * hermite + 0.32 * Math.pow(t, 1.35);
  return minPitchDeg + (maxPitchDeg - minPitchDeg) * THREE.MathUtils.clamp(curvedT, 0.0, 1.0);
}

function cubicHermite01(t) {
  const u = THREE.MathUtils.clamp(Number.isFinite(t) ? t : 1.0, 0.0, 1.0);
  return u * u * (3.0 - 2.0 * u);
}

function shortestYawDeltaRad(fromYaw, toYaw) {
  const a = Number.isFinite(fromYaw) ? fromYaw : 0;
  const b = Number.isFinite(toYaw) ? toYaw : 0;
  return Math.atan2(Math.sin(b - a), Math.cos(b - a));
}

function extractWorldPosVec3(entityOrPos, fallbackY = 0) {
  if (!entityOrPos) return null;
  if (entityOrPos.isVector3) {
    return new THREE.Vector3(
      Number.isFinite(entityOrPos.x) ? entityOrPos.x : 0,
      Number.isFinite(entityOrPos.y) ? entityOrPos.y : fallbackY,
      Number.isFinite(entityOrPos.z) ? entityOrPos.z : 0
    );
  }
  if (entityOrPos.isObject3D) {
    const out = new THREE.Vector3();
    entityOrPos.updateWorldMatrix?.(true, false);
    entityOrPos.getWorldPosition(out);
    if (!Number.isFinite(out.x) || !Number.isFinite(out.y) || !Number.isFinite(out.z)) {
      out.set(0, fallbackY, 0);
    }
    return out;
  }
  if (entityOrPos.position) {
    return extractWorldPosVec3(entityOrPos.position, fallbackY);
  }
  if (Array.isArray(entityOrPos)) {
    return new THREE.Vector3(
      Number.isFinite(Number(entityOrPos[0])) ? Number(entityOrPos[0]) : 0,
      Number.isFinite(Number(entityOrPos[1])) ? Number(entityOrPos[1]) : fallbackY,
      Number.isFinite(Number(entityOrPos[2])) ? Number(entityOrPos[2]) : 0
    );
  }
  if (typeof entityOrPos === 'object' && ('x' in entityOrPos || 'z' in entityOrPos)) {
    return new THREE.Vector3(
      Number.isFinite(Number(entityOrPos.x)) ? Number(entityOrPos.x) : 0,
      Number.isFinite(Number(entityOrPos.y)) ? Number(entityOrPos.y) : fallbackY,
      Number.isFinite(Number(entityOrPos.z)) ? Number(entityOrPos.z) : 0
    );
  }
  return null;
}

const CUTAWAY_OVERHEAD_CROWN_RE = /(?:roof|dome|cupola|gable|thatch|shingle|slate_top|eave|overhang|dormer|chimney|ceiling|vault|cavern_top|cave_top|arch_top|battlement_top|tower_top|canopy|foliage|tree_crown|leaves|bough)/i;
const CUTAWAY_FLOOR_SLAB_OR_DECK_RE = /(?:floor_slab|walkable_floor|balcony_floor|terrace_floor|gallery_floor|floor_deck|slab|walkway|stair|step|plinth|foundation)/i;
const CUTAWAY_STORY_1_RE = /(?:^|[^0-9a-z])(?:first_floor|ground_floor|ground_hall|floor_1|1f|story_1|level_1)(?:$|[^0-9a-z])/i;
const CUTAWAY_STORY_2_RE = /(?:^|[^0-9a-z])(?:second_floor|floor_2|2f|story_2|level_2|jettied|cantilever_2f)(?:$|[^0-9a-z])/i;
const CUTAWAY_STORY_3_RE = /(?:^|[^0-9a-z])(?:third_floor|floor_3|3f|story_3|level_3|belvedere_3f)(?:$|[^0-9a-z])/i;
const CUTAWAY_STORY_4_RE = /(?:^|[^0-9a-z])(?:fourth_floor|floor_4|4f|story_4|level_4)(?:$|[^0-9a-z])/i;
const CUTAWAY_GENERIC_UPPER_RE = /(?:upper_floor|upper_gallery|upper_story)/i;
const CUTAWAY_EXCLUDE_ENTITY_RE = /(?:character|combatant|player|avatar|enemy|npc_unit|creature|monster|vfx|tactical_terrain_indicator|slash_ribbon|dice_mesh|ground_plane|terrain_floor|terrain_chunk|voxel_chunk|macro_terrain|distant_horizon|water_surface|water_channel|sky_dome|atmosphere_|celestial_micro_voxel|v18_toroidal|v18_ground_splash|v18_volumetric_god_ray|v18_microvoxel_forked|double_rainbow)/i;

/**
 * V19 R5-01 Baldur's Gate 3 Dual-Mode Tactical Combat Camera Director:
 * 1. Smooth 0.45s cubic Hermite transitions between 3rd-person exploration follow & free tactical combat camera
 * 2. Non-linear wheel zoom [5.5m..28.0m] coupled pitch spline [22 deg..66 deg] + soft-bounded free pan/orbit + [O] 78 deg top-down O-View
 * 3. Golden-composition turn combatant & target auto-framing (frameActiveCombatantAndTarget)
 * 4. Automatic sightline cone & raycast roof / 2nd-floor overhang / cavern ceiling / tree canopy cutaway fade (opacity -> 0.15, depthWrite: false) with 100% lossless restoration
 * 5. 0.65s dramatic low-angle over-the-shoulder action cut-in camera with anti-wall-clipping collision guard
 */
export class BG3TacticalCombatCameraDirector {
  constructor(rendererOrConfig = {}, maybeCamera = null, maybeController = null, extraOptions = {}) {
    let scene = null;
    let camera = null;
    let cameraController = null;
    let opts = { ...extraOptions };

    if (rendererOrConfig && rendererOrConfig.isScene) {
      scene = rendererOrConfig;
      camera = maybeCamera;
      cameraController = maybeController;
    } else if (rendererOrConfig && typeof rendererOrConfig === 'object') {
      scene = rendererOrConfig.scene || null;
      camera = rendererOrConfig.camera || maybeCamera || null;
      cameraController = rendererOrConfig.cameraController || maybeController || null;
      if (!rendererOrConfig.render) {
        opts = { ...rendererOrConfig, ...extraOptions };
      }
    }

    this.scene = scene;
    this.camera = camera || new THREE.PerspectiveCamera(36, 16 / 9, 0.35, 2600);
    this.cameraController =
      cameraController || new BG3CameraController(this.camera, null, opts);
    this.cameraController.tacticalDirector = this;

    this.minTacticalDistance = opts.minTacticalDistance ?? 5.5;
    this.maxTacticalDistance = opts.maxTacticalDistance ?? 28.0;
    this.minCoupledPitchDeg = opts.minCoupledPitchDeg ?? 22.0;
    this.maxCoupledPitchDeg = opts.maxCoupledPitchDeg ?? 66.0;
    this.topDownOViewPitchDeg = opts.topDownOViewPitchDeg ?? 78.0;
    this.transitionDurationSec = opts.transitionDurationSec ?? 0.45;
    this.cutawayTargetOpacity = opts.cutawayTargetOpacity ?? 0.035;
    this.cutawayFadeOutLambda = opts.cutawayFadeOutLambda ?? 14.5;
    this.cutawayFadeInLambda = opts.cutawayFadeInLambda ?? 13.0;
    this.dampingLambda = opts.dampingLambda ?? 12.5;

    this.isInCombat = false;
    this.isTopDownOView = false;

    this.battlefieldCenter = new THREE.Vector3(0, 0, 0);
    this.battlefieldSoftRadiusM = opts.battlefieldRadiusM ?? 34.0;
    this.battlefieldHardRadiusM = this.battlefieldSoftRadiusM + 10.0;

    this.tacticalTarget = this.cameraController.currentTarget.clone();
    this.currentTarget = this.cameraController.currentTarget.clone();
    this.tacticalYaw = this.cameraController.currentYaw;
    this.currentYaw = this.cameraController.currentYaw;
    this.tacticalDistance = THREE.MathUtils.clamp(16.0, this.minTacticalDistance, this.maxTacticalDistance);
    this.currentDistance = this.tacticalDistance;
    this.tacticalPitch = this.computeCoupledPitchForDistance(this.tacticalDistance);
    this.currentPitch = this.tacticalPitch;
    this.tacticalFov = this.cameraController.baseFov || 36;
    this.currentFov = this.camera.fov || 36;

    this._preOViewDistance = this.tacticalDistance;
    this._savedExplorationState = null;

    this._modeTransition = {
      active: false,
      direction: 'none',
      elapsed: 0,
      duration: this.transitionDurationSec,
      fromTarget: new THREE.Vector3(),
      fromYaw: 0,
      fromPitch: 0,
      fromDistance: 16,
      fromFov: 36,
      toTarget: new THREE.Vector3(),
      toYaw: 0,
      toPitch: 0,
      toDistance: 16,
      toFov: 36,
    };

    this._actionCutIn = {
      active: false,
      elapsed: 0,
      duration: 0.65,
      blendInSec: 0.14,
      blendOutSec: 0.17,
      camPosStart: new THREE.Vector3(),
      camPosHoldEnd: new THREE.Vector3(),
      lookAtPos: new THREE.Vector3(),
      fov: 30,
      wasClipPrevented: false,
      chosenShoulderSign: 1,
      obstacleHitDistanceM: null,
      savedTacticalPose: null,
    };

    this._activeFocusPoints = [];
    this._cutawayMeshRecords = new Map();
    this._lastResolvedCombatStoryIndex = 1;
    this._lastResolvedCombatFloorY = 0;

    this.tacticalIndicators =
      opts.tacticalIndicators ||
      (rendererOrConfig && rendererOrConfig.tacticalIndicators) ||
      (rendererOrConfig && rendererOrConfig.vfx && rendererOrConfig.vfx.tacticalIndicators) ||
      (this.scene
        ? new TacticalTerrainConformingIndicator3D(this.scene, {
            terrainHeightSampler: opts.terrainHeightSampler || null,
          })
        : null);
    this._ownsTacticalIndicators = Boolean(
      this.tacticalIndicators &&
        !opts.tacticalIndicators &&
        !(rendererOrConfig && (rendererOrConfig.tacticalIndicators || rendererOrConfig.vfx?.tacticalIndicators))
    );

    // Scratch math objects (zero per-frame heap churn)
    this._raycaster = new THREE.Raycaster();
    this._scratchRay = new THREE.Ray();
    this._scratchBox = new THREE.Box3();
    this._scratchPaddedBox = new THREE.Box3();
    this._scratchHitPt = new THREE.Vector3();
    this._scratchCenter = new THREE.Vector3();
    this._scratchDir = new THREE.Vector3();
    this._scratchCamPos = new THREE.Vector3();
    this._cutFrom = new THREE.Vector3();
    this._cutTo = new THREE.Vector3();
    this._cutLook = new THREE.Vector3();
    this._noShake = new THREE.Vector3();
    this._occlusionFrame = { dt: 0 };
    this._scratchLookAt = new THREE.Vector3();
    this._lastSyncedCtrlTarget = this.cameraController.target.clone();
    this._lastSyncedCtrlYaw = this.cameraController.yaw;
    this._cutawayController = opts.cutawayController || null;
  }

  setCutawayController(controller) {
    this._cutawayController = controller || null;
    return this._cutawayController;
  }

  getCutawayController() {
    return this._cutawayController;
  }

  ownsCameraTransform() {
    return Boolean(
      this.isInCombat ||
      this._modeTransition.active ||
      this._actionCutIn.active
    );
  }

  isActiveOrTransitioning() {
    return (
      this.isInCombat ||
      this._modeTransition.active ||
      this._actionCutIn.active ||
      this._cutawayMeshRecords.size > 0
    );
  }

  computeCoupledPitchDegForDistance(distanceM = this.tacticalDistance) {
    return computeBG3ZoomCoupledPitchDeg(
      distanceM,
      this.minTacticalDistance,
      this.maxTacticalDistance,
      this.minCoupledPitchDeg,
      this.maxCoupledPitchDeg
    );
  }

  computeCoupledPitchForDistance(distanceM = this.tacticalDistance) {
    return THREE.MathUtils.degToRad(this.computeCoupledPitchDegForDistance(distanceM));
  }

  _applySoftBattlefieldBoundary(vec3) {
    const dx = vec3.x - this.battlefieldCenter.x;
    const dz = vec3.z - this.battlefieldCenter.z;
    const radialDist = Math.hypot(dx, dz);
    if (radialDist <= this.battlefieldSoftRadiusM || radialDist < 1e-6) {
      return vec3;
    }
    const band = Math.max(1.0, this.battlefieldHardRadiusM - this.battlefieldSoftRadiusM);
    const excess = radialDist - this.battlefieldSoftRadiusM;
    // Smooth asymptotic soft-wall compression within [softRadius..hardRadius]
    const compressedExcess = band * (1.0 - Math.exp(-excess / band));
    const clampedRadius = Math.min(this.battlefieldHardRadiusM, this.battlefieldSoftRadiusM + compressedExcess);
    const scale = clampedRadius / radialDist;
    vec3.x = this.battlefieldCenter.x + dx * scale;
    vec3.z = this.battlefieldCenter.z + dz * scale;
    return vec3;
  }

  /**
   * 1. Smoothly transitions (0.45s cubic Hermite) from exploration follow camera into BG3 free tactical combat camera.
   */
  enterTacticalCombatCamera(combatCenterOrOptions = {}) {
    const cc = this.cameraController;
    const isBarePos =
      combatCenterOrOptions &&
      (combatCenterOrOptions.isVector3 ||
        combatCenterOrOptions.isObject3D ||
        Array.isArray(combatCenterOrOptions) ||
        ('x' in combatCenterOrOptions &&
          !('center' in combatCenterOrOptions) &&
          !('focusPos' in combatCenterOrOptions) &&
          !('combatants' in combatCenterOrOptions)));

    const opts = isBarePos ? { center: combatCenterOrOptions } : (combatCenterOrOptions || {});

    if (!this.isInCombat) {
      this._savedExplorationState = {
        target: cc.currentTarget.clone(),
        goalTarget: cc.target.clone(),
        yaw: cc.currentYaw,
        pitch: cc.currentPitch,
        distance: cc.currentDistance,
        fov: this.camera.fov || cc.baseFov || 36,
        minPitch: cc.minPitch,
        maxPitch: cc.maxPitch,
        minDistance: cc.minDistance,
        maxDistance: cc.maxDistance,
      };
    }

    // Unlock BG3 tactical pitch/distance range on controller while combat is active
    cc.minPitch = THREE.MathUtils.degToRad(12);
    cc.maxPitch = THREE.MathUtils.degToRad(80);
    cc.minDistance = Math.min(cc.minDistance, 3.0);

    let centerPos =
      extractWorldPosVec3(opts.center || opts.focusPos || opts.playerPos) || null;
    if (!centerPos && Array.isArray(opts.combatants) && opts.combatants.length > 0) {
      const acc = new THREE.Vector3();
      let validCount = 0;
      for (const unit of opts.combatants) {
        const p = extractWorldPosVec3(unit);
        if (p) {
          acc.add(p);
          validCount++;
        }
      }
      if (validCount > 0) {
        centerPos = acc.multiplyScalar(1 / validCount);
      }
    }
    if (!centerPos) {
      centerPos = cc.currentTarget.clone();
    }

    const focusYOffset = opts.exactY ? 0 : (opts.focusHeightOffset ?? 0.95);
    this.battlefieldCenter.set(centerPos.x, centerPos.y, centerPos.z);
    this.battlefieldSoftRadiusM = THREE.MathUtils.clamp(
      Number(opts.battlefieldRadiusM ?? 34.0) || 34.0,
      8.0,
      220.0
    );
    this.battlefieldHardRadiusM = this.battlefieldSoftRadiusM + 10.0;

    this.isInCombat = true;
    this.isTopDownOView = false;
    this._actionCutIn.active = false;

    const startTarget = cc.currentTarget.clone();
    const startYaw = cc.currentYaw;
    const startPitch = cc.currentPitch;
    const startDist = cc.currentDistance;
    const startFov = this.camera.fov || cc.baseFov || 36;

    this.currentTarget.copy(startTarget);
    this.currentYaw = startYaw;
    this.currentPitch = startPitch;
    this.currentDistance = startDist;
    this.currentFov = startFov;

    this.tacticalTarget.set(centerPos.x, centerPos.y + focusYOffset, centerPos.z);
    this._applySoftBattlefieldBoundary(this.tacticalTarget);

    this.tacticalDistance = THREE.MathUtils.clamp(
      Number(opts.distance ?? 16.0) || 16.0,
      this.minTacticalDistance,
      this.maxTacticalDistance
    );
    this._preOViewDistance = this.tacticalDistance;

    if (typeof opts.yaw === 'number' && Number.isFinite(opts.yaw)) {
      this.tacticalYaw = startYaw + shortestYawDeltaRad(startYaw, opts.yaw);
    } else {
      this.tacticalYaw = startYaw;
    }
    this.tacticalPitch = this.computeCoupledPitchForDistance(this.tacticalDistance);
    this.tacticalFov = opts.fov ?? (cc.baseFov || 36);

    this._activeFocusPoints = [new THREE.Vector3(centerPos.x, centerPos.y, centerPos.z)];

    const dur = THREE.MathUtils.clamp(
      Number(opts.transitionDurationSec ?? this.transitionDurationSec) || 0.45,
      0.05,
      2.0
    );
    this._modeTransition = {
      active: !opts.immediate,
      direction: 'enter',
      elapsed: 0,
      duration: dur,
      fromTarget: startTarget,
      fromYaw: startYaw,
      fromPitch: startPitch,
      fromDistance: startDist,
      fromFov: startFov,
      toTarget: this.tacticalTarget.clone(),
      toYaw: this.tacticalYaw,
      toPitch: this.tacticalPitch,
      toDistance: this.tacticalDistance,
      toFov: this.tacticalFov,
    };

    cc.target.copy(this.tacticalTarget);
    cc.yaw = this.tacticalYaw;
    this._lastSyncedCtrlTarget.copy(cc.target);
    this._lastSyncedCtrlYaw = cc.yaw;

    if (opts.immediate) {
      this.currentTarget.copy(this.tacticalTarget);
      this.currentYaw = this.tacticalYaw;
      this.currentPitch = this.tacticalPitch;
      this.currentDistance = this.tacticalDistance;
      this.currentFov = this.tacticalFov;
      this._syncToCameraAndController();
    }

    return this.getTacticalCameraTelemetry();
  }

  /**
   * 1b. Smoothly exits tactical combat camera (0.45s cubic Hermite) back to 3rd-person exploration follow view,
   * and restores all cutaway roof/canopy materials 100% losslessly.
   */
  exitTacticalCombatCamera(restorePosOrOptions = {}) {
    const cc = this.cameraController;
    const isBarePos =
      restorePosOrOptions &&
      (restorePosOrOptions.isVector3 ||
        restorePosOrOptions.isObject3D ||
        Array.isArray(restorePosOrOptions) ||
        ('x' in restorePosOrOptions && !('playerPos' in restorePosOrOptions)));
    const opts = isBarePos ? { playerPos: restorePosOrOptions } : (restorePosOrOptions || {});

    this.isInCombat = false;
    this.isTopDownOView = false;
    this._actionCutIn.active = false;
    this._activeFocusPoints = [];
    if (this.tacticalIndicators && typeof this.tacticalIndicators.clearAll === 'function') {
      this.tacticalIndicators.clearAll();
    }

    const saved = this._savedExplorationState;
    const overridePos = extractWorldPosVec3(opts.playerPos || opts.target);
    const goalTarget = overridePos
      ? new THREE.Vector3(overridePos.x, overridePos.y + (opts.focusHeightOffset ?? 1.15), overridePos.z)
      : (saved?.target ? saved.target.clone() : this.currentTarget.clone());

    const goalYawRaw = typeof opts.yaw === 'number'
      ? opts.yaw
      : (saved?.yaw ?? this.currentYaw);
    const goalYaw = this.currentYaw + shortestYawDeltaRad(this.currentYaw, goalYawRaw);
    const goalPitch = typeof opts.pitch === 'number'
      ? opts.pitch
      : (saved?.pitch ?? THREE.MathUtils.degToRad(34));
    const goalDistance = typeof opts.distance === 'number'
      ? opts.distance
      : (saved?.distance ?? 11.5);
    const goalFov = saved?.fov ?? (cc.baseFov || 36);

    if (saved) {
      cc.minPitch = saved.minPitch;
      cc.maxPitch = saved.maxPitch;
      cc.minDistance = saved.minDistance;
      cc.maxDistance = saved.maxDistance;
    }

    const dur = THREE.MathUtils.clamp(
      Number(opts.transitionDurationSec ?? this.transitionDurationSec) || 0.45,
      0.05,
      2.0
    );

    this._modeTransition = {
      active: !opts.immediate,
      direction: 'exit',
      elapsed: 0,
      duration: dur,
      fromTarget: this.currentTarget.clone(),
      fromYaw: this.currentYaw,
      fromPitch: this.currentPitch,
      fromDistance: this.currentDistance,
      fromFov: this.currentFov,
      toTarget: goalTarget.clone(),
      toYaw: goalYaw,
      toPitch: THREE.MathUtils.clamp(goalPitch, cc.minPitch, cc.maxPitch),
      toDistance: THREE.MathUtils.clamp(goalDistance, cc.minDistance, cc.maxDistance),
      toFov: goalFov,
    };

    cc.target.copy(goalTarget);
    cc.yaw = goalYaw;
    cc.pitch = this._modeTransition.toPitch;
    cc.distance = this._modeTransition.toDistance;
    cc.targetFov = goalFov;
    this._lastSyncedCtrlTarget.copy(cc.target);
    this._lastSyncedCtrlYaw = cc.yaw;

    if (opts.immediate || opts.immediateCutawayRestore) {
      this.restoreAllOccludedMeshes(true);
    }
    if (opts.immediate) {
      this.currentTarget.copy(goalTarget);
      this.currentYaw = goalYaw;
      this.currentPitch = this._modeTransition.toPitch;
      this.currentDistance = this._modeTransition.toDistance;
      this.currentFov = goalFov;
      this._syncToCameraAndController();
    }

    this._savedExplorationState = null;
    return this.getTacticalCameraTelemetry();
  }

  /**
   * 2. Sets tactical zoom distance [5.5m..28.0m] and couples target pitch along the non-linear 22..66 deg spline.
   */
  setTacticalZoomDistance(distanceM, options = {}) {
    const clamped = THREE.MathUtils.clamp(
      Number(distanceM) || 16.0,
      this.minTacticalDistance,
      this.maxTacticalDistance
    );
    this.tacticalDistance = clamped;
    if (!this.isTopDownOView) {
      this._preOViewDistance = clamped;
      this.tacticalPitch = this.computeCoupledPitchForDistance(clamped);
    }
    if (options.immediate) {
      this._modeTransition.active = false;
      this.currentDistance = this.tacticalDistance;
      this.currentPitch = this.isTopDownOView
        ? THREE.MathUtils.degToRad(this.topDownOViewPitchDeg)
        : this.tacticalPitch;
      this._syncToCameraAndController();
    }
    return {
      distanceM: this.tacticalDistance,
      coupledPitchDeg: THREE.MathUtils.radToDeg(this.tacticalPitch),
    };
  }

  applyTacticalWheelZoom(rawDeltaY) {
    if (this.isTopDownOView) {
      this.isTopDownOView = false;
    }
    const clampedDelta = THREE.MathUtils.clamp(Number(rawDeltaY) || 0, -180, 180);
    const normT = THREE.MathUtils.clamp(
      (this.tacticalDistance - this.minTacticalDistance) /
        Math.max(1.0, this.maxTacticalDistance - this.minTacticalDistance),
      0,
      1
    );
    const rate = THREE.MathUtils.lerp(0.00085, 0.00135, Math.sqrt(normT));
    const nextDist = this.tacticalDistance + clampedDelta * this.tacticalDistance * rate;
    return this.setTacticalZoomDistance(nextDist);
  }

  panTacticalFocus(rightMeters = 0, forwardMeters = 0) {
    const r = Number(rightMeters) || 0;
    const f = Number(forwardMeters) || 0;
    const sinY = Math.sin(this.currentYaw);
    const cosY = Math.cos(this.currentYaw);
    this.tacticalTarget.x += cosY * r - sinY * f;
    this.tacticalTarget.z += -sinY * r - cosY * f;
    this._applySoftBattlefieldBoundary(this.tacticalTarget);
    this.cameraController.target.copy(this.tacticalTarget);
    this._lastSyncedCtrlTarget.copy(this.tacticalTarget);
    return this.tacticalTarget.clone();
  }

  orbitTacticalYaw(deltaYawRad = 0) {
    if (!Number.isFinite(deltaYawRad)) return this.tacticalYaw;
    this.tacticalYaw += deltaYawRad;
    this.cameraController.yaw = this.tacticalYaw;
    this._lastSyncedCtrlYaw = this.tacticalYaw;
    return this.tacticalYaw;
  }

  /**
   * 2b. Toggles BG3 [O] Tactical Top-Down View (78 deg high-altitude vertical tactical bird's-eye overview).
   */
  toggleTacticalTopDownOView(forceState = undefined) {
    const nextState = typeof forceState === 'boolean' ? forceState : !this.isTopDownOView;
    if (nextState === this.isTopDownOView) return this.isTopDownOView;

    this.isTopDownOView = nextState;
    if (this.isTopDownOView) {
      this._preOViewDistance = this.tacticalDistance;
      this.tacticalDistance = THREE.MathUtils.clamp(
        Math.max(this.tacticalDistance, 23.5),
        this.minTacticalDistance,
        this.maxTacticalDistance
      );
      this.tacticalPitch = THREE.MathUtils.degToRad(this.topDownOViewPitchDeg);
    } else {
      this.tacticalDistance = THREE.MathUtils.clamp(
        this._preOViewDistance ?? 16.0,
        this.minTacticalDistance,
        this.maxTacticalDistance
      );
      this.tacticalPitch = this.computeCoupledPitchForDistance(this.tacticalDistance);
    }
    return this.isTopDownOView;
  }

  /**
   * 3. Smart Golden-Composition Turn Combatant & Target Framing:
   * Centers weighted focus between active combatant & hovered/aimed target, adjusts optimal zoom distance,
   * nudges yaw if sightline would eclipse one unit behind the other, and offsets focus above bottom skill HUD.
   */
  frameActiveCombatantAndTarget(actorPosInput, targetPosInput = null, options = {}) {
    const actorPos = extractWorldPosVec3(actorPosInput, 0);
    if (!actorPos) return null;
    const targetPos = extractWorldPosVec3(targetPosInput, actorPos.y);

    this._activeFocusPoints = targetPos ? [actorPos.clone(), targetPos.clone()] : [actorPos.clone()];

    let focusX = actorPos.x;
    let focusY = actorPos.y + 1.05;
    let focusZ = actorPos.z;
    let optimalDist = this.tacticalDistance;

    if (targetPos) {
      const wTarget = THREE.MathUtils.clamp(Number(options.targetWeight ?? 0.52), 0.15, 0.85);
      focusX = THREE.MathUtils.lerp(actorPos.x, targetPos.x, wTarget);
      focusY = THREE.MathUtils.lerp(actorPos.y, targetPos.y, wTarget) + 1.02;
      focusZ = THREE.MathUtils.lerp(actorPos.z, targetPos.z, wTarget);

      const sep3D = actorPos.distanceTo(targetPos);
      optimalDist = THREE.MathUtils.clamp(
        7.8 + sep3D * 1.24,
        Math.max(7.2, this.minTacticalDistance),
        Math.min(26.8, this.maxTacticalDistance)
      );

      // Avoid eclipsing attacker directly behind target along camera azimuth
      const dx = targetPos.x - actorPos.x;
      const dz = targetPos.z - actorPos.z;
      const horizSep = Math.hypot(dx, dz);
      if (horizSep > 0.65 && options.allowYawNudge !== false) {
        const combatAxisYaw = Math.atan2(dx, dz);
        const alignment = Math.abs(Math.cos(combatAxisYaw - this.tacticalYaw));
        if (alignment > 0.92) {
          const sideSign = Math.sin(combatAxisYaw - this.tacticalYaw) >= 0 ? 1 : -1;
          this.tacticalYaw += sideSign * THREE.MathUtils.degToRad(24);
          this.cameraController.yaw = this.tacticalYaw;
          this._lastSyncedCtrlYaw = this.tacticalYaw;
        }
      }
    } else if (typeof options.distance === 'number') {
      optimalDist = THREE.MathUtils.clamp(
        options.distance,
        this.minTacticalDistance,
        this.maxTacticalDistance
      );
    }

    // Golden-thirds vertical & screen-bottom action-bar clearance offset:
    // Shifting lookAt slightly toward camera horizontal azimuth raises characters into upper-middle golden frame
    const sinY = Math.sin(this.tacticalYaw);
    const cosY = Math.cos(this.tacticalYaw);
    const hudLiftShiftM = THREE.MathUtils.clamp(optimalDist * 0.045, 0.25, 1.15);
    focusX += sinY * hudLiftShiftM;
    focusZ += cosY * hudLiftShiftM;
    focusY -= 0.14;

    this.tacticalTarget.set(focusX, focusY, focusZ);
    this._applySoftBattlefieldBoundary(this.tacticalTarget);
    this.cameraController.target.copy(this.tacticalTarget);
    this._lastSyncedCtrlTarget.copy(this.tacticalTarget);

    if (!this.isTopDownOView) {
      this.setTacticalZoomDistance(optimalDist);
    }

    if (options.immediate) {
      this._modeTransition.active = false;
      this.currentTarget.copy(this.tacticalTarget);
      this.currentYaw = this.tacticalYaw;
      this.currentDistance = this.tacticalDistance;
      this.currentPitch = this.tacticalPitch;
      this._syncToCameraAndController();
    }

    return {
      focusTarget: this.tacticalTarget.clone(),
      recommendedDistanceM: this.tacticalDistance,
      coupledPitchDeg: THREE.MathUtils.radToDeg(this.tacticalPitch),
    };
  }

  /**
   * Resolves the architectural story index (1 = 1F ground hall, 2 = 2F balcony/gallery,
   * 3 = 3F belvedere pavilion, 4+ = tower/attic) for a combatant foot height relative to building datum.
   */
  resolveStoryIndexFromElevation(footY = 0, buildingBaseY = 0, storyHeightM = 3.0) {
    const step = Math.max(2.2, Number(storyHeightM) || 3.0);
    const relY = (Number(footY) || 0) - (Number(buildingBaseY) || 0);
    if (relY < step * 0.72) return 1;
    if (relY < step * 1.72) return 2;
    if (relY < step * 2.72) return 3;
    return 4;
  }

  /**
   * Non-destructively partitions a monolithic multi-story voxel building Group (such as
   * GrandThreeStoryBanquetRestaurant3D, GrandDomedAuctionHouse3D, SilkAndBrocadeFashionBoutique3D)
   * into per-story child meshes (`story_1_ground_hall`, `story_2_floor_slab`, `story_2_upper_gallery`,
   * `story_3_floor_slab`, `story_3_belvedere`, `crown_roof_dome`) so floor-by-floor cutaway operates
   * cleanly without losing a single triangle or vertex attribute.
   */
  static partitionMonolithicBuildingIntoStoryMeshes(buildingGroup, options = {}) {
    if (!buildingGroup || typeof buildingGroup.traverse !== 'function') return [];
    buildingGroup.updateMatrixWorld?.(true);
    const rootWorldPos = new THREE.Vector3();
    if (typeof buildingGroup.getWorldPosition === 'function') {
      buildingGroup.getWorldPosition(rootWorldPos);
    } else if (buildingGroup.position) {
      rootWorldPos.copy(buildingGroup.position);
    }
    const baseWorldY = Number.isFinite(rootWorldPos.y) ? rootWorldPos.y : 0;
    buildingGroup.userData = {
      ...(buildingGroup.userData || {}),
      isBuildingRoot: true,
      buildingBaseWorldY: baseWorldY,
    };

    const floor1PlinthTopY = Number(options.firstFloorPlinthTopY ?? 0.62);
    const floor1LowInteriorTopY = Number(options.firstFloorLowInteriorTopY ?? 1.80);
    const floor2Y = Number(options.secondFloorY ?? 2.85);
    const floor2SlabTopY = Number(options.secondFloorSlabTopY ?? (floor2Y + 0.42));
    const floor3Y = Number(options.thirdFloorY ?? 5.85);
    const floor3SlabTopY = Number(options.thirdFloorSlabTopY ?? (floor3Y + 0.42));
    const roofBaseY = Number(options.roofBaseY ?? 8.25);

    const candidateMeshes = [];
    let overallMinX = Infinity;
    let overallMaxX = -Infinity;
    let overallMinZ = Infinity;
    let overallMaxZ = -Infinity;

    buildingGroup.traverse((child) => {
      if (
        child.isMesh &&
        child.geometry &&
        !child.userData?._isStoryPartitionSlice &&
        !child.userData?.storyIndex
      ) {
        child.geometry.computeBoundingBox?.();
        const bb = child.geometry.boundingBox;
        if (bb && bb.max.y - Math.max(0, bb.min.y) >= 4.2) {
          candidateMeshes.push(child);
          if (bb.min.x < overallMinX) overallMinX = bb.min.x;
          if (bb.max.x > overallMaxX) overallMaxX = bb.max.x;
          if (bb.min.z < overallMinZ) overallMinZ = bb.min.z;
          if (bb.max.z > overallMaxZ) overallMaxZ = bb.max.z;
        }
      }
    });

    if (!Number.isFinite(overallMinX)) {
      overallMinX = -8;
      overallMaxX = 8;
      overallMinZ = -8;
      overallMaxZ = 8;
    }
    const midX = (overallMinX + overallMaxX) * 0.5;
    const midZ = (overallMinZ + overallMaxZ) * 0.5;
    const halfSpanX = Math.max(1.5, (overallMaxX - overallMinX) * 0.5);
    const halfSpanZ = Math.max(1.5, (overallMaxZ - overallMinZ) * 0.5);
    const wallMarginX = Math.min(2.2, halfSpanX * 0.34);
    const wallMarginZ = Math.min(2.2, halfSpanZ * 0.34);

    // Compute world-space outward normal for 4 directional 1F facades (accounting for buildingGroup rotationY)
    const rotQuat = new THREE.Quaternion();
    if (typeof buildingGroup.getWorldQuaternion === 'function') {
      buildingGroup.getWorldQuaternion(rotQuat);
    }
    const rotOutward = (lx, lz) => {
      const v = new THREE.Vector3(lx, 0, lz).applyQuaternion(rotQuat);
      const len = Math.hypot(v.x, v.z) || 1;
      return { x: v.x / len, z: v.z / len };
    };
    const outSouth = rotOutward(0, 1);
    const outNorth = rotOutward(0, -1);
    const outEast = rotOutward(1, 0);
    const outWest = rotOutward(-1, 0);

    const createdSlices = [];
    const bandDefs = [
      { key: 'story_1_floor_plinth', storyIndex: 1, isFloorSlab: true, isRoof: false, isFacadeWall: false },
      { key: 'story_1_interior_low', storyIndex: 1, isFloorSlab: false, isRoof: false, isFacadeWall: false, isInteriorLowProp: true },
      { key: 'story_1_facade_south', storyIndex: 1, isFloorSlab: false, isRoof: false, isFacadeWall: true, outward: outSouth },
      { key: 'story_1_facade_north', storyIndex: 1, isFloorSlab: false, isRoof: false, isFacadeWall: true, outward: outNorth },
      { key: 'story_1_facade_east', storyIndex: 1, isFloorSlab: false, isRoof: false, isFacadeWall: true, outward: outEast },
      { key: 'story_1_facade_west', storyIndex: 1, isFloorSlab: false, isRoof: false, isFacadeWall: true, outward: outWest },
      { key: 'story_2_floor_slab', storyIndex: 2, isFloorSlab: true, isRoof: false, isFacadeWall: false },
      { key: 'story_2_upper_gallery', storyIndex: 2, isFloorSlab: false, isRoof: false, isFacadeWall: false },
      { key: 'story_3_floor_slab', storyIndex: 3, isFloorSlab: true, isRoof: false, isFacadeWall: false },
      { key: 'story_3_belvedere', storyIndex: 3, isFloorSlab: false, isRoof: false, isFacadeWall: false },
      { key: 'crown_roof_dome', storyIndex: 99, isFloorSlab: false, isRoof: true, isFacadeWall: false },
    ];

    for (const srcMesh of candidateMeshes) {
      const geom = srcMesh.geometry;
      const posAttr = geom.getAttribute('position');
      if (!posAttr) continue;
      const normAttr = geom.getAttribute('normal');
      const colAttr = geom.getAttribute('color');
      const uvAttr = geom.getAttribute('uv');
      const indexAttr = geom.getIndex();
      const triCount = indexAttr ? Math.floor(indexAttr.count / 3) : Math.floor(posAttr.count / 3);
      if (triCount <= 0) continue;

      const buckets = bandDefs.map(() => []);
      for (let t = 0; t < triCount; t++) {
        const i0 = indexAttr ? indexAttr.getX(t * 3) : t * 3;
        const i1 = indexAttr ? indexAttr.getX(t * 3 + 1) : t * 3 + 1;
        const i2 = indexAttr ? indexAttr.getX(t * 3 + 2) : t * 3 + 2;
        const cx = (posAttr.getX(i0) + posAttr.getX(i1) + posAttr.getX(i2)) / 3.0;
        const cy = (posAttr.getY(i0) + posAttr.getY(i1) + posAttr.getY(i2)) / 3.0;
        const cz = (posAttr.getZ(i0) + posAttr.getZ(i1) + posAttr.getZ(i2)) / 3.0;

        let bIdx = 10; // crown_roof_dome
        if (cy < floor1PlinthTopY) {
          bIdx = 0; // story_1_floor_plinth
        } else if (cy < floor2Y) {
          const nearPerimeter =
            cx <= overallMinX + wallMarginX ||
            cx >= overallMaxX - wallMarginX ||
            cz <= overallMinZ + wallMarginZ ||
            cz >= overallMaxZ - wallMarginZ;
          if (!nearPerimeter && cy < floor1LowInteriorTopY) {
            bIdx = 1; // story_1_interior_low (banquet tables, chairs, bar counters)
          } else {
            const nx = (cx - midX) / halfSpanX;
            const nz = (cz - midZ) / halfSpanZ;
            if (Math.abs(nz) >= Math.abs(nx)) {
              bIdx = nz >= 0 ? 2 : 3; // south (+Z) vs north (-Z)
            } else {
              bIdx = nx >= 0 ? 4 : 5; // east (+X) vs west (-X)
            }
          }
        } else if (cy < floor2SlabTopY) {
          bIdx = 6; // story_2_floor_slab
        } else if (cy < floor3Y) {
          bIdx = 7; // story_2_upper_gallery
        } else if (cy < floor3SlabTopY) {
          bIdx = 8; // story_3_floor_slab
        } else if (cy < roofBaseY) {
          bIdx = 9; // story_3_belvedere
        }
        buckets[bIdx].push(i0, i1, i2);
      }

      const parentObj = srcMesh.parent || buildingGroup;
      for (let b = 0; b < bandDefs.length; b++) {
        const vIndices = buckets[b];
        if (vIndices.length === 0) continue;
        const def = bandDefs[b];
        const subGeom = new THREE.BufferGeometry();
        const vLen = vIndices.length;
        const subPos = new Float32Array(vLen * 3);
        const subNorm = normAttr ? new Float32Array(vLen * 3) : null;
        const subCol = colAttr ? new Float32Array(vLen * colAttr.itemSize) : null;
        const subUv = uvAttr ? new Float32Array(vLen * 2) : null;

        for (let k = 0; k < vLen; k++) {
          const vi = vIndices[k];
          subPos[k * 3] = posAttr.getX(vi);
          subPos[k * 3 + 1] = posAttr.getY(vi);
          subPos[k * 3 + 2] = posAttr.getZ(vi);
          if (subNorm) {
            subNorm[k * 3] = normAttr.getX(vi);
            subNorm[k * 3 + 1] = normAttr.getY(vi);
            subNorm[k * 3 + 2] = normAttr.getZ(vi);
          }
          if (subCol) {
            const cSize = colAttr.itemSize;
            for (let c = 0; c < cSize; c++) {
              subCol[k * cSize + c] = colAttr.array[vi * cSize + c];
            }
          }
          if (subUv) {
            subUv[k * 2] = uvAttr.getX(vi);
            subUv[k * 2 + 1] = uvAttr.getY(vi);
          }
        }

        subGeom.setAttribute('position', new THREE.BufferAttribute(subPos, 3));
        if (subNorm) subGeom.setAttribute('normal', new THREE.BufferAttribute(subNorm, 3));
        if (subCol) subGeom.setAttribute('color', new THREE.BufferAttribute(subCol, colAttr.itemSize));
        if (subUv) subGeom.setAttribute('uv', new THREE.BufferAttribute(subUv, 2));
        subGeom.computeBoundingBox();
        subGeom.computeBoundingSphere();

        const sliceMesh = new THREE.Mesh(subGeom, srcMesh.material);
        sliceMesh.name = `${srcMesh.name || 'building'}_${def.key}`;
        sliceMesh.position.copy(srcMesh.position);
        sliceMesh.quaternion.copy(srcMesh.quaternion);
        sliceMesh.scale.copy(srcMesh.scale);
        sliceMesh.castShadow = srcMesh.castShadow;
        sliceMesh.receiveShadow = srcMesh.receiveShadow;
        sliceMesh.userData = {
          ...srcMesh.userData,
          _isStoryPartitionSlice: true,
          buildingBaseWorldY: baseWorldY,
          storyIndex: def.storyIndex,
          isFloorSlab: def.isFloorSlab,
          isRoof: def.isRoof,
          isFacadeWall: Boolean(def.isFacadeWall),
          isInteriorLowProp: Boolean(def.isInteriorLowProp),
          facadeOutwardX: def.outward ? def.outward.x : 0,
          facadeOutwardZ: def.outward ? def.outward.z : 0,
          partType: def.key,
        };
        parentObj.add(sliceMesh);
        createdSlices.push(sliceMesh);
      }
      srcMesh.visible = false;
      srcMesh.userData._partitionedSourceHidden = true;
    }
    return createdSlices;
  }

  _inspectMeshArchitecturalStoryProfile(mesh) {
    let cur = mesh;
    let excluded = false;
    let explicitStoryIndex = null;
    let isOverheadCrown = false;
    let isFloorSlabOrDeck = false;
    let isFacadeWall = false;
    let isInteriorLowProp = false;
    let facadeOutwardX = 0;
    let facadeOutwardZ = 0;
    let genericUpperFloor = false;
    let explicitOcclusionCutaway = false;
    let buildingBaseY = null;
    let fallbackAncestorY = null;

    while (cur) {
      const ud = cur.userData;
      if (ud) {
        if (
          ud.noOcclusionCutaway === true ||
          ud._partitionedSourceHidden === true ||
          ud.isCharacter === true ||
          ud.isCombatant === true ||
          ud.isUnit === true ||
          ud.isVfx === true ||
          ud.isTacticalIndicator === true ||
          ud.isGround === true ||
          ud.isTerrainFloor === true
        ) {
          excluded = true;
          break;
        }

        if (buildingBaseY === null && Number.isFinite(Number(ud.buildingBaseWorldY))) {
          buildingBaseY = Number(ud.buildingBaseWorldY);
        }
        if (buildingBaseY === null && (ud.buildingId || ud.isBuildingRoot || ud.plinthDepthM !== undefined)) {
          const wp = extractWorldPosVec3(cur, 0);
          if (wp) buildingBaseY = wp.y;
        }

        if (ud.isFacadeWall === true) {
          isFacadeWall = true;
          facadeOutwardX = Number(ud.facadeOutwardX) || 0;
          facadeOutwardZ = Number(ud.facadeOutwardZ) || 0;
        }
        if (ud.isInteriorLowProp === true) {
          isInteriorLowProp = true;
        }

        const numericStory = Number(ud.storyIndex ?? ud.floorIndex ?? ud.floorLevel ?? ud.story);
        if (explicitStoryIndex === null && Number.isFinite(numericStory) && numericStory >= 1) {
          explicitStoryIndex = Math.round(numericStory);
        }

        if (
          ud.isFloorSlab === true ||
          ud.isWalkableFloor === true ||
          ud.isBalconyFloor === true ||
          ud.isDeck === true
        ) {
          isFloorSlabOrDeck = true;
        }

        if (
          ud.isRoof === true ||
          ud.isCutawayRoof === true ||
          ud.isDome === true ||
          ud.isOctagonalDome === true ||
          ud.isOverhang === true ||
          ud.isCeiling === true ||
          ud.isCavernCeiling === true ||
          ud.isCanopy === true ||
          ud.isTreeCanopy === true
        ) {
          isOverheadCrown = true;
        }

        if (ud.isFirstFloor === true && explicitStoryIndex === null) explicitStoryIndex = 1;
        if (ud.isSecondFloor === true && explicitStoryIndex === null) explicitStoryIndex = 2;
        if (ud.isThirdFloor === true && explicitStoryIndex === null) explicitStoryIndex = 3;
        if (ud.isUpperFloor === true) genericUpperFloor = true;
        if (ud.occlusionCutaway === true) explicitOcclusionCutaway = true;

        const roleStr = `${ud.partType || ''} ${ud.layerRole || ''} ${ud.category || ''} ${ud.archPart || ''}`;
        if (roleStr.trim()) {
          if (CUTAWAY_OVERHEAD_CROWN_RE.test(roleStr)) isOverheadCrown = true;
          if (CUTAWAY_FLOOR_SLAB_OR_DECK_RE.test(roleStr)) isFloorSlabOrDeck = true;
          if (explicitStoryIndex === null) {
            if (CUTAWAY_STORY_4_RE.test(roleStr)) explicitStoryIndex = 4;
            else if (CUTAWAY_STORY_3_RE.test(roleStr)) explicitStoryIndex = 3;
            else if (CUTAWAY_STORY_2_RE.test(roleStr)) explicitStoryIndex = 2;
            else if (CUTAWAY_STORY_1_RE.test(roleStr)) explicitStoryIndex = 1;
          }
          if (CUTAWAY_GENERIC_UPPER_RE.test(roleStr)) genericUpperFloor = true;
        }
      }

      if (cur !== mesh && !cur.isScene && cur.position && Math.abs(cur.position.y) > 1e-4 && fallbackAncestorY === null) {
        const wp = extractWorldPosVec3(cur, 0);
        if (wp) fallbackAncestorY = wp.y;
      }

      if (cur.name) {
        if (CUTAWAY_EXCLUDE_ENTITY_RE.test(cur.name)) {
          excluded = true;
          break;
        }
        if (CUTAWAY_OVERHEAD_CROWN_RE.test(cur.name)) {
          isOverheadCrown = true;
        }
        if (CUTAWAY_FLOOR_SLAB_OR_DECK_RE.test(cur.name)) {
          isFloorSlabOrDeck = true;
        }
        if (explicitStoryIndex === null) {
          if (CUTAWAY_STORY_4_RE.test(cur.name)) explicitStoryIndex = 4;
          else if (CUTAWAY_STORY_3_RE.test(cur.name)) explicitStoryIndex = 3;
          else if (CUTAWAY_STORY_2_RE.test(cur.name)) explicitStoryIndex = 2;
          else if (CUTAWAY_STORY_1_RE.test(cur.name)) explicitStoryIndex = 1;
        }
        if (CUTAWAY_GENERIC_UPPER_RE.test(cur.name)) {
          genericUpperFloor = true;
        }
      }
      cur = cur.parent;
    }

    const resolvedBaseY = buildingBaseY ?? fallbackAncestorY ?? 0;
    return {
      excluded,
      explicitStoryIndex,
      isOverheadCrown,
      isFloorSlabOrDeck,
      isFacadeWall,
      isInteriorLowProp,
      facadeOutwardX,
      facadeOutwardZ,
      genericUpperFloor,
      explicitOcclusionCutaway,
      hasDetectedBuildingDatum: buildingBaseY !== null || fallbackAncestorY !== null,
      buildingBaseY: resolvedBaseY,
    };
  }

  _classifyMeshForOcclusionCutaway(mesh, combatFloorY, focusPoints = null, options = {}) {
    if (!mesh || !mesh.isMesh || !mesh.material) return false;
    const profile = this._inspectMeshArchitecturalStoryProfile(mesh);
    if (profile.excluded || profile.isInteriorLowProp) return false;

    this._scratchBox.setFromObject(mesh);
    if (this._scratchBox.isEmpty()) return false;

    const boxMinY = this._scratchBox.min.y;
    const boxMaxY = this._scratchBox.max.y;
    const boxHeight = boxMaxY - boxMinY;
    const baseDatumY =
      options.hasExplicitBuildingBaseY && Number.isFinite(options.buildingBaseY)
        ? Number(options.buildingBaseY)
        : profile.buildingBaseY;
    const storyHeightM = Math.max(2.2, Number(options.storyHeightM) || 3.0);

    const activeFootY = Number.isFinite(combatFloorY) ? combatFloorY : 0;
    const activeStoryIndex =
      options.hasExplicitActiveStory && Number.isInteger(options.activeStoryIndex) && options.activeStoryIndex >= 1
        ? options.activeStoryIndex
        : this.resolveStoryIndexFromElevation(activeFootY, baseDatumY, storyHeightM);

    profile.resolvedActiveStoryIndex = activeStoryIndex;
    this._lastMeshStoryProfile = profile;

    // 1. Absolute Underfoot Slab & Low Interior Prop Protection:
    // Never fade out a floor slab, balcony deck, plinth, or low table <= focusY + 1.8m!
    if (!profile.isOverheadCrown) {
      if (profile.isFloorSlabOrDeck && boxMaxY <= activeFootY + 0.72) {
        return false;
      }
      if (boxMaxY <= activeFootY + 1.80) {
        return false;
      }
      if (Array.isArray(focusPoints)) {
        for (let i = 0; i < focusPoints.length; i++) {
          const fp = focusPoints[i];
          if (
            (profile.isFloorSlabOrDeck || boxHeight <= 1.05) &&
            boxMinY <= fp.y + 0.25 &&
            boxMaxY >= fp.y - 0.85 &&
            boxMaxY <= fp.y + 0.65
          ) {
            return false;
          }
        }
      }
    }

    // 2. Camera-Facing Front Facade Wall Cutaway above focusY + 1.8m (BG3 interior diorama cutaway!):
    // When a front facade wall stands taller than focusY + 1.8m on the camera-facing side of the combatants,
    // allow sightline corridor cutaway while keeping back-side walls 100% opaque!
    if (profile.isFacadeWall && boxMaxY > activeFootY + 1.80) {
      if (profile.explicitStoryIndex !== null && profile.explicitStoryIndex > activeStoryIndex) {
        return true;
      }
      if (options.camDirFromFocusXZ) {
        const dotCam =
          profile.facadeOutwardX * options.camDirFromFocusXZ.x +
          profile.facadeOutwardZ * options.camDirFromFocusXZ.z;
        // Only cut away facades facing toward the camera; rear backdrop walls stay 100% solid!
        return dotCam > 0.08;
      }
      return true;
    }

    // 3. Explicit Story-Number Hierarchy (1F vs 2F vs 3F vs 4F):
    if (profile.explicitStoryIndex !== null && profile.explicitStoryIndex < 90) {
      if (profile.isOverheadCrown) {
        if (profile.explicitStoryIndex > activeStoryIndex) return true;
        return boxMinY >= activeFootY + 1.35 || boxMaxY > activeFootY + 1.80;
      }
      if (profile.explicitStoryIndex > activeStoryIndex) return true;
      // Same-story tall front wall / partition standing > focusY + 1.8m between camera and focus centroid
      if (boxMaxY > activeFootY + 1.80 && options.focusCentroid && options.camDirFromFocusXZ) {
        const cx = (this._scratchBox.min.x + this._scratchBox.max.x) * 0.5;
        const cz = (this._scratchBox.min.z + this._scratchBox.max.z) * 0.5;
        const frontProj =
          (cx - options.focusCentroid.x) * options.camDirFromFocusXZ.x +
          (cz - options.focusCentroid.z) * options.camDirFromFocusXZ.z;
        if (frontProj > 0.65) return true;
      }
      return false;
    }

    // 4. Roofs, Octagonal Ribbed Domes, Eaves, Cavern Ceilings & Tree Canopies:
    if (profile.isOverheadCrown) {
      return boxMaxY >= activeFootY + 1.65 && boxMinY >= activeFootY + 0.85;
    }

    // 5. Generic upper-floor or explicit cutaway flag:
    if (profile.genericUpperFloor || profile.explicitOcclusionCutaway) {
      return boxMaxY > activeFootY + 1.80;
    }

    // 6. Overhead story slab / ceiling or tall front-side architectural wall (> focusY + 1.8m):
    if (boxMaxY > activeFootY + 1.80) {
      if (boxMinY >= activeFootY + 1.35) {
        return true;
      }
      // Tall wall rooted near ground: only cut away if it belongs to a building/structure and sits on camera side of focus!
      if (profile.hasDetectedBuildingDatum && options.focusCentroid && options.camDirFromFocusXZ) {
        const cx = (this._scratchBox.min.x + this._scratchBox.max.x) * 0.5;
        const cz = (this._scratchBox.min.z + this._scratchBox.max.z) * 0.5;
        const frontProj =
          (cx - options.focusCentroid.x) * options.camDirFromFocusXZ.x +
          (cz - options.focusCentroid.z) * options.camDirFromFocusXZ.z;
        if (frontProj > 0.75) return true;
      }
    }
    return false;
  }

  /**
   * 4. BG3 Multi-Story Floor-by-Floor Precision Sightline, Front-Facade & Overhead Column Occlusion Cutaway:
   * - Fighting on 1F: fades 2F + 3F + Roof/Dome + camera-facing 1F front walls (> focusY + 1.8m), keeping 1F floor & rear walls opaque.
   * - Fighting on 2F balcony/gallery: keeps 1F and 2F floor slab opaque, fading 3F + Roof/Dome + occluding upper walls.
   * - Exiting combat or rotating sightline restores 100% of original material & shadow states losslessly with 0 leaked clones.
   */
  updateTacticalOcclusionCutaway(cameraPosInput = null, focusTargetsInput = null, options = {}) {
    if (!this.scene) {
      return {
        occludedMeshCount: 0,
        activeCutawayCount: 0,
        restoredCount: 0,
        activeStoryIndex: 1,
        activeCombatFloorY: 0,
        occludedNames: [],
      };
    }

    const dt = THREE.MathUtils.clamp(Number(options.dt ?? 1 / 60) || 1 / 60, 0.0005, 0.25);
    const immediate = Boolean(options.immediate);
    const conePaddingM = Number(options.coneRadiusM ?? 1.45) || 1.45;
    const overheadColumnPadM = Number(options.overheadColumnPadM ?? 1.25) || 1.25;

    this.scene.updateMatrixWorld?.(true);
    const camPos = extractWorldPosVec3(cameraPosInput) || this.camera.position.clone();

    let rawTargets = [];
    if (Array.isArray(focusTargetsInput)) {
      rawTargets = focusTargetsInput;
    } else if (focusTargetsInput) {
      rawTargets = [focusTargetsInput];
    } else if (this._activeFocusPoints.length > 0) {
      rawTargets = this._activeFocusPoints;
    } else if (this.isInCombat) {
      rawTargets = [this.currentTarget];
    }

    const focusPoints = [];
    let minFootY = Infinity;
    let maxFootY = -Infinity;
    let sumFx = 0;
    let sumFz = 0;
    let explicitTargetStory = null;
    for (const item of rawTargets) {
      if (item && typeof item === 'object' && item.userData) {
        const st = Number(item.userData.storyIndex ?? item.userData.floorLevel ?? item.userData.floorIndex);
        if (Number.isFinite(st) && st >= 1) {
          explicitTargetStory = Math.max(explicitTargetStory ?? 1, Math.round(st));
        }
      }
      const p = extractWorldPosVec3(item, 0);
      if (p) {
        focusPoints.push(p);
        sumFx += p.x;
        sumFz += p.z;
        if (p.y < minFootY) minFootY = p.y;
        if (p.y > maxFootY) maxFootY = p.y;
      }
    }
    if (!Number.isFinite(minFootY)) minFootY = 0;
    if (!Number.isFinite(maxFootY)) maxFootY = minFootY;

    const explicitFloorArg =
      options.activeFloorY !== undefined && Number.isFinite(Number(options.activeFloorY))
        ? Number(options.activeFloorY)
        : options.activeCombatFloorY !== undefined && Number.isFinite(Number(options.activeCombatFloorY))
          ? Number(options.activeCombatFloorY)
          : null;
    const activeCombatFloorY = explicitFloorArg !== null ? explicitFloorArg : maxFootY;

    const hasExplicitBuildingBaseY =
      options.buildingBaseY !== undefined && Number.isFinite(Number(options.buildingBaseY));
    const buildingBaseY = hasExplicitBuildingBaseY ? Number(options.buildingBaseY) : activeCombatFloorY;
    const storyHeightM = Math.max(2.2, Number(options.storyHeightM) || 3.0);
    const hasExplicitActiveStory =
      (Number.isInteger(options.activeStoryIndex) && options.activeStoryIndex >= 1) ||
      explicitTargetStory !== null;
    let activeStoryIndex =
      Number.isInteger(options.activeStoryIndex) && options.activeStoryIndex >= 1
        ? options.activeStoryIndex
        : explicitTargetStory !== null
          ? explicitTargetStory
          : this.resolveStoryIndexFromElevation(activeCombatFloorY, buildingBaseY, storyHeightM);

    const focusCentroid =
      focusPoints.length > 0
        ? { x: sumFx / focusPoints.length, y: activeCombatFloorY, z: sumFz / focusPoints.length }
        : { x: camPos.x, y: activeCombatFloorY, z: camPos.z };
    const camDx = camPos.x - focusCentroid.x;
    const camDz = camPos.z - focusCentroid.z;
    const camHorizLen = Math.hypot(camDx, camDz) || 1.0;
    const camDirFromFocusXZ = { x: camDx / camHorizLen, z: camDz / camHorizLen };
    const camRightXZ = { x: -camDirFromFocusXZ.z, z: camDirFromFocusXZ.x };

    const classifyOpts = {
      activeStoryIndex,
      hasExplicitActiveStory,
      buildingBaseY,
      hasExplicitBuildingBaseY,
      storyHeightM,
      focusCentroid,
      camDirFromFocusXZ,
    };

    const currentlyOccludingSet = new Set();
    let detectedBuildingStoryIndex = null;
    const shouldDetect =
      options.forceDetect === true || (this.isInCombat && focusPoints.length > 0);

    if (shouldDetect && focusPoints.length > 0) {
      // Sample combatant bodies AND the ground tactical ring corridor (+/-4.8m around focus points)
      // so front walls never mask the 540 terrain-conforming tactical ring voxels or spell bursts!
      const sampleTargets = [];
      for (const fp of focusPoints) {
        sampleTargets.push(
          fp,
          new THREE.Vector3(fp.x, fp.y + 1.0, fp.z),
          new THREE.Vector3(fp.x, fp.y + 1.65, fp.z),
          new THREE.Vector3(fp.x + camDirFromFocusXZ.x * 4.2, fp.y + 0.15, fp.z + camDirFromFocusXZ.z * 4.2),
          new THREE.Vector3(fp.x + camRightXZ.x * 3.8, fp.y + 0.15, fp.z + camRightXZ.z * 3.8),
          new THREE.Vector3(fp.x - camRightXZ.x * 3.8, fp.y + 0.15, fp.z - camRightXZ.z * 3.8)
        );
      }

      this.scene.traverse((obj) => {
        if (!obj.isMesh || (!obj.visible && !this._cutawayMeshRecords.has(obj))) return;
        if (!this._classifyMeshForOcclusionCutaway(obj, activeCombatFloorY, focusPoints, classifyOpts)) {
          return;
        }
        const prof = this._lastMeshStoryProfile;

        // _classifyMeshForOcclusionCutaway already populated this._scratchBox
        if (this._scratchBox.isEmpty()) return;
        if (this._scratchBox.max.y <= activeCombatFloorY + 1.80) return;

        // Check A: Direct Overhead Architectural Story / Dome / Roof Column above focused combatant inside building footprint
        let blocksInteriorOverhead = false;
        if (!prof?.isFacadeWall) {
          for (let f = 0; f < focusPoints.length; f++) {
            const fp = focusPoints[f];
            if (
              fp.x >= this._scratchBox.min.x - overheadColumnPadM &&
              fp.x <= this._scratchBox.max.x + overheadColumnPadM &&
              fp.z >= this._scratchBox.min.z - overheadColumnPadM &&
              fp.z <= this._scratchBox.max.z + overheadColumnPadM &&
              this._scratchBox.max.y >= fp.y + 1.80
            ) {
              blocksInteriorOverhead = true;
              break;
            }
          }
        }
        if (blocksInteriorOverhead) {
          if (detectedBuildingStoryIndex === null && prof?.resolvedActiveStoryIndex) {
            detectedBuildingStoryIndex = prof.resolvedActiveStoryIndex;
          }
          currentlyOccludingSet.add(obj);
          return;
        }

        // Check B: Sightline Corridor Intersection between Camera, Combatants & Ground Tactical Rings
        this._scratchPaddedBox.copy(this._scratchBox).expandByScalar(conePaddingM);
        this._scratchBox.getCenter(this._scratchCenter);

        for (let i = 0; i < sampleTargets.length; i++) {
          const tp = sampleTargets[i];
          this._scratchDir.subVectors(tp, camPos);
          const segLen = this._scratchDir.length();
          if (segLen < 0.15) continue;
          this._scratchDir.multiplyScalar(1 / segLen);

          this._scratchRay.origin.copy(camPos);
          this._scratchRay.direction.copy(this._scratchDir);

          let hitsCone = false;
          if (this._scratchPaddedBox.containsPoint(camPos)) {
            hitsCone = true;
          } else {
            const hit = this._scratchRay.intersectBox(this._scratchPaddedBox, this._scratchHitPt);
            if (hit) {
              const hitDist = camPos.distanceTo(this._scratchHitPt);
              if (hitDist <= segLen + 0.45) {
                hitsCone = true;
              }
            }
          }

          if (hitsCone) {
            const camToCenterProj =
              (this._scratchCenter.x - camPos.x) * this._scratchDir.x +
              (this._scratchCenter.y - camPos.y) * this._scratchDir.y +
              (this._scratchCenter.z - camPos.z) * this._scratchDir.z;
            if (camToCenterProj <= segLen + 3.2 && camToCenterProj >= -1.5) {
              if (detectedBuildingStoryIndex === null && prof?.resolvedActiveStoryIndex) {
                detectedBuildingStoryIndex = prof.resolvedActiveStoryIndex;
              }
              currentlyOccludingSet.add(obj);
              break;
            }
          }
        }
      });
    }

    if (!hasExplicitActiveStory && detectedBuildingStoryIndex !== null) {
      activeStoryIndex = detectedBuildingStoryIndex;
    }
    this._lastResolvedCombatFloorY = activeCombatFloorY;
    this._lastResolvedCombatStoryIndex = activeStoryIndex;

    // Apply cutaway material clones, disable shadow-blocking & damp opacity -> cutawayTargetOpacity (0.035)
    for (const mesh of currentlyOccludingSet) {
      let rec = this._cutawayMeshRecords.get(mesh);
      if (!rec) {
        const origMat = mesh.material;
        const isArr = Array.isArray(origMat);
        const origList = isArr ? origMat : [origMat];
        const origOpacity =
          typeof origList[0]?.uniforms?.uOpacity?.value === 'number'
            ? origList[0].uniforms.uOpacity.value
            : typeof origList[0]?.opacity === 'number'
              ? origList[0].opacity
              : 1.0;
        const clonedList = origList.map((m) => {
          if (!m || typeof m.clone !== 'function') return m;
          const c = m.clone();
          if (typeof m.onBeforeCompile === 'function') c.onBeforeCompile = m.onBeforeCompile;
          if (typeof m.customProgramCacheKey === 'function') c.customProgramCacheKey = m.customProgramCacheKey;
          if (m.uniforms) {
            c.uniforms = THREE.UniformsUtils ? THREE.UniformsUtils.clone(m.uniforms) : { ...m.uniforms };
            if (c.uniforms.uOpacity) c.uniforms.uOpacity.value = origOpacity;
          }
          c.transparent = true;
          c.depthWrite = false;
          c.opacity = origOpacity;
          c.needsUpdate = true;
          return c;
        });
        mesh.material = isArr ? clonedList : clonedList[0];
        rec = {
          mesh,
          isArray: isArr,
          originalMaterial: origMat,
          originalCastShadow: Boolean(mesh.castShadow),
          clonedList,
          originalSnapshots: origList.map((m) => ({
            mat: m,
            opacity:
              typeof m?.uniforms?.uOpacity?.value === 'number'
                ? m.uniforms.uOpacity.value
                : typeof m?.opacity === 'number'
                  ? m.opacity
                  : 1.0,
            transparent: Boolean(m?.transparent),
            depthWrite: m?.depthWrite !== undefined ? Boolean(m.depthWrite) : true,
          })),
          currentOpacity: origOpacity,
        };
        this._cutawayMeshRecords.set(mesh, rec);
      }

      mesh.castShadow = false;
      rec.currentOpacity = immediate
        ? this.cutawayTargetOpacity
        : damp(rec.currentOpacity, this.cutawayTargetOpacity, this.cutawayFadeOutLambda, dt);

      for (const cm of rec.clonedList) {
        if (!cm) continue;
        cm.transparent = true;
        cm.depthWrite = false;
        cm.opacity = rec.currentOpacity;
        if (cm.uniforms?.uOpacity) {
          cm.uniforms.uOpacity.value = rec.currentOpacity;
        }
      }
    }

    // Smoothly restore non-occluding meshes back to 100% lossless original material & shadow state
    let restoredCount = 0;
    for (const [mesh, rec] of Array.from(this._cutawayMeshRecords.entries())) {
      if (currentlyOccludingSet.has(mesh)) continue;
      const targetOrigOpacity = rec.originalSnapshots[0]?.opacity ?? 1.0;
      rec.currentOpacity = immediate
        ? targetOrigOpacity
        : damp(rec.currentOpacity, targetOrigOpacity, this.cutawayFadeInLambda, dt);

      if (immediate || Math.abs(rec.currentOpacity - targetOrigOpacity) <= 0.008) {
        this._restoreSingleMeshCutawayRecord(mesh, rec);
        this._cutawayMeshRecords.delete(mesh);
        restoredCount++;
      } else {
        for (const cm of rec.clonedList) {
          if (!cm) continue;
          cm.opacity = rec.currentOpacity;
          if (cm.uniforms?.uOpacity) {
            cm.uniforms.uOpacity.value = rec.currentOpacity;
          }
        }
      }
    }

    const occludedNames = Array.from(currentlyOccludingSet).map((m) => m.name || 'unnamed_roof');
    return {
      occludedMeshCount: currentlyOccludingSet.size,
      activeCutawayCount: this._cutawayMeshRecords.size,
      restoredCount,
      activeStoryIndex,
      activeCombatFloorY,
      occludedNames,
    };
  }

  _restoreSingleMeshCutawayRecord(mesh, rec) {
    if (!mesh || !rec) return;
    if (rec.originalCastShadow !== undefined) {
      mesh.castShadow = rec.originalCastShadow;
    }
    for (let i = 0; i < rec.originalSnapshots.length; i++) {
      const snap = rec.originalSnapshots[i];
      if (snap.mat) {
        snap.mat.opacity = snap.opacity;
        if (snap.mat.uniforms?.uOpacity) {
          snap.mat.uniforms.uOpacity.value = snap.opacity;
        }
        snap.mat.transparent = snap.transparent;
        snap.mat.depthWrite = snap.depthWrite;
      }
    }
    mesh.material = rec.originalMaterial;
    for (let i = 0; i < rec.clonedList.length; i++) {
      const cm = rec.clonedList[i];
      const origM = rec.originalSnapshots[i]?.mat;
      if (cm && cm !== origM && typeof cm.dispose === 'function') {
        cm.dispose();
      }
    }
  }

  restoreAllOccludedMeshes(immediate = true) {
    if (!immediate) {
      return this.updateTacticalOcclusionCutaway(this.camera.position, [], {
        forceDetect: false,
        immediate: false,
      });
    }
    let count = 0;
    for (const [mesh, rec] of this._cutawayMeshRecords.entries()) {
      this._restoreSingleMeshCutawayRecord(mesh, rec);
      count++;
    }
    this._cutawayMeshRecords.clear();
    return count;
  }

  _collectSolidWallObstacleMeshes() {
    if (!this.scene) return [];
    const obstacles = [];
    this.scene.traverse((obj) => {
      if (!obj.isMesh || !obj.visible) return;
      if (this._cutawayMeshRecords.has(obj)) return;
      let cur = obj;
      let skip = false;
      while (cur) {
        const ud = cur.userData;
        if (
          ud?.isCharacter ||
          ud?.isCombatant ||
          ud?.isUnit ||
          ud?.isVfx ||
          ud?.noCameraCollision
        ) {
          skip = true;
          break;
        }
        if (cur.name && CUTAWAY_EXCLUDE_ENTITY_RE.test(cur.name)) {
          skip = true;
          break;
        }
        cur = cur.parent;
      }
      if (!skip) obstacles.push(obj);
    });
    return obstacles;
  }

  /**
   * 5. Triggers a 0.65s dramatic low-angle over-the-shoulder action cut-in camera
   * for critical hits or high-tier spell casts, with raycast anti-wall-clipping protection.
   */
  triggerBG3ActionCutInCamera(attackerPosInput, targetPosInput = null, options = {}) {
    const attacker = extractWorldPosVec3(attackerPosInput, 0);
    if (!attacker) return null;
    const target =
      extractWorldPosVec3(targetPosInput, attacker.y) ||
      new THREE.Vector3(
        attacker.x - Math.sin(this.currentYaw) * 3.0,
        attacker.y,
        attacker.z - Math.cos(this.currentYaw) * 3.0
      );

    let fwdX = target.x - attacker.x;
    let fwdZ = target.z - attacker.z;
    let horizLen = Math.hypot(fwdX, fwdZ);
    if (horizLen < 1e-4) {
      fwdX = -Math.sin(this.currentYaw);
      fwdZ = -Math.cos(this.currentYaw);
      horizLen = 1.0;
    }
    fwdX /= horizLen;
    fwdZ /= horizLen;

    // Right-hand perpendicular vector in XZ
    const rightX = -fwdZ;
    const rightZ = fwdX;

    const shoulderAnchor = new THREE.Vector3(attacker.x, attacker.y + 1.24, attacker.z);
    const lookAtPos = new THREE.Vector3(
      THREE.MathUtils.lerp(attacker.x, target.x, 0.58),
      THREE.MathUtils.lerp(attacker.y + 1.26, target.y + 1.16, 0.58),
      THREE.MathUtils.lerp(attacker.z, target.z, 0.58)
    );

    const desiredBackM = THREE.MathUtils.clamp(Number(options.distance ?? 2.85) || 2.85, 1.4, 6.0);
    const shoulderOffsetM = Number(options.shoulderOffsetM ?? 0.78) || 0.78;
    const camElevY = attacker.y + (Number(options.heightOffsetM ?? 0.98) || 0.98);
    const wallMarginM = 0.36;

    this.scene?.updateMatrixWorld?.(true);
    const obstacles = this._collectSolidWallObstacleMeshes();

    const probeShoulderCandidate = (shoulderSign) => {
      const candidate = new THREE.Vector3(
        attacker.x - fwdX * desiredBackM + rightX * shoulderOffsetM * shoulderSign,
        camElevY,
        attacker.z - fwdZ * desiredBackM + rightZ * shoulderOffsetM * shoulderSign
      );
      const rayVec = new THREE.Vector3().subVectors(candidate, shoulderAnchor);
      const fullDist = rayVec.length();
      if (fullDist < 0.05 || obstacles.length === 0) {
        return { pos: candidate, clipped: false, clearDist: fullDist, hitDist: null };
      }
      rayVec.multiplyScalar(1 / fullDist);
      this._raycaster.set(shoulderAnchor, rayVec);
      this._raycaster.near = 0.12;
      this._raycaster.far = fullDist + wallMarginM;
      const hits = this._raycaster.intersectObjects(obstacles, false);
      if (hits.length > 0 && hits[0].distance < fullDist + 0.05) {
        const hitDist = hits[0].distance;
        const safeDist = Math.max(0.55, hitDist - wallMarginM);
        const clampedPos = shoulderAnchor.clone().addScaledVector(rayVec, safeDist);
        clampedPos.y = Math.max(attacker.y + 0.45, clampedPos.y);
        return { pos: clampedPos, clipped: true, clearDist: safeDist, hitDist };
      }
      return { pos: candidate, clipped: false, clearDist: fullDist, hitDist: null };
    };

    const prefSign = options.shoulder === 'left' ? -1 : 1;
    const primary = probeShoulderCandidate(prefSign);
    let chosen = primary;
    let chosenSign = prefSign;

    if (primary.clipped) {
      const alternate = probeShoulderCandidate(-prefSign);
      if (alternate.clearDist > primary.clearDist + 0.35) {
        chosen = alternate;
        chosenSign = -prefSign;
      }
    }

    const driftArcEnd = chosen.pos
      .clone()
      .add(new THREE.Vector3(rightX * chosenSign * 0.16, 0.05, rightZ * chosenSign * 0.16));
    // Re-verify drift endpoint does not clip into wall either
    if (obstacles.length > 0) {
      const driftVec = new THREE.Vector3().subVectors(driftArcEnd, shoulderAnchor);
      const dLen = driftVec.length();
      if (dLen > 0.05) {
        this._raycaster.set(shoulderAnchor, driftVec.clone().multiplyScalar(1 / dLen));
        this._raycaster.near = 0.12;
        this._raycaster.far = dLen + wallMarginM;
        const dHits = this._raycaster.intersectObjects(obstacles, false);
        if (dHits.length > 0 && dHits[0].distance < dLen + 0.05) {
          driftArcEnd.copy(chosen.pos);
        }
      }
    }

    const duration = THREE.MathUtils.clamp(Number(options.durationSec ?? 0.65) || 0.65, 0.25, 2.5);
    this._actionCutIn = {
      active: true,
      elapsed: 0,
      duration,
      blendInSec: Math.min(0.14, duration * 0.24),
      blendOutSec: Math.min(0.18, duration * 0.28),
      camPosStart: chosen.pos,
      camPosHoldEnd: driftArcEnd,
      lookAtPos,
      fov: THREE.MathUtils.clamp(Number(options.fov ?? 30) || 30, 22, 48),
      wasClipPrevented: primary.clipped,
      chosenShoulderSign: chosenSign,
      obstacleHitDistanceM: primary.hitDist,
      savedTacticalPose: {
        target: this.tacticalTarget.clone(),
        yaw: this.tacticalYaw,
        pitch: this.tacticalPitch,
        distance: this.tacticalDistance,
        fov: this.tacticalFov,
      },
    };

    return {
      active: true,
      durationSec: duration,
      cameraStartPos: chosen.pos.clone(),
      lookAtPos: lookAtPos.clone(),
      wasClipPrevented: primary.clipped,
      chosenShoulderSign: chosenSign,
      obstacleHitDistanceM: primary.hitDist,
    };
  }

  _computeSphericalCameraPos(targetVec, yawRad, pitchRad, distM, outVec) {
    const cosP = Math.cos(pitchRad);
    const sinP = Math.sin(pitchRad);
    const hDist = distM * cosP;
    const vDist = distM * sinP;
    outVec.set(
      targetVec.x + Math.sin(yawRad) * hDist,
      targetVec.y + vDist,
      targetVec.z + Math.cos(yawRad) * hDist
    );
    return outVec;
  }

  _syncToCameraAndController(
    overrideCamPos = null,
    overrideLookAt = null,
    overrideFov = null,
    dt = 1 / 60
  ) {
    const cc = this.cameraController;
    const shake = cc._shakeOffset || this._noShake;
    const fovPunch = Number.isFinite(cc._fovPunch) ? cc._fovPunch : 0;

    cc.currentTarget.copy(this.currentTarget);
    cc.currentYaw = this.currentYaw;
    cc.currentPitch = this.currentPitch;
    cc.currentDistance = this.currentDistance;

    const effFov = THREE.MathUtils.clamp(
      (overrideFov !== null ? overrideFov : this.currentFov) + fovPunch,
      18,
      75
    );
    if (Math.abs(this.camera.fov - effFov) > 0.01) {
      this.camera.fov = effFov;
      this.camera.updateProjectionMatrix();
    }

    if (overrideCamPos && overrideLookAt) {
      this._scratchCamPos.set(
        overrideCamPos.x + shake.x,
        overrideCamPos.y + shake.y,
        overrideCamPos.z + shake.z
      );
      this._scratchLookAt.set(
        overrideLookAt.x + shake.x * 0.5,
        overrideLookAt.y + shake.y * 0.5,
        overrideLookAt.z + shake.z * 0.5
      );
    } else {
      this._computeSphericalCameraPos(
        this.currentTarget,
        this.currentYaw,
        this.currentPitch,
        this.currentDistance,
        this._scratchCamPos
      );
      this._scratchCamPos.x += shake.x;
      this._scratchCamPos.y += shake.y;
      this._scratchCamPos.z += shake.z;
      this._scratchLookAt.set(
        this.currentTarget.x + shake.x * 0.55,
        this.currentTarget.y + shake.y * 0.55,
        this.currentTarget.z + shake.z * 0.55
      );
    }

    if (cc._cameraCollision || cc._collisionResolver) {
      cc._resolveFrameCollision(this._scratchLookAt, this._scratchCamPos, dt, this._scratchCamPos);
    }

    this.camera.position.copy(this._scratchCamPos);
    this.camera.lookAt(this._scratchLookAt);
    this.camera.updateMatrixWorld(true);
    cc._cameraCommitCount = (cc._cameraCommitCount || 0) + 1;
  }

  /**
   * Advances transitions, zoom-pitch spline damping, soft battlefield bounds,
   * 0.65s action cut-in camera, and roof/canopy occlusion cutaway.
   */
  update(dt = 1 / 60, opts = {}) {
    const clampedDt = THREE.MathUtils.clamp(Number(dt) || 1 / 60, 0.0001, 0.1);
    this._occlusionFrame.dt = clampedDt;
    const cc = this.cameraController;

    // Absorb any user WASD / mouse-drag pan & Q/E / mouse-orbit deltas accumulated on BG3CameraController
    if (this.isInCombat && !this._modeTransition.active && !this._actionCutIn.active) {
      const dTx = cc.target.x - this._lastSyncedCtrlTarget.x;
      const dTz = cc.target.z - this._lastSyncedCtrlTarget.z;
      if (Math.abs(dTx) > 1e-6 || Math.abs(dTz) > 1e-6) {
        this.tacticalTarget.x += dTx;
        this.tacticalTarget.z += dTz;
        this._applySoftBattlefieldBoundary(this.tacticalTarget);
        cc.target.copy(this.tacticalTarget);
      }
      const dYaw = cc.yaw - this._lastSyncedCtrlYaw;
      if (Math.abs(dYaw) > 1e-6) {
        this.tacticalYaw += dYaw;
      }
      this._lastSyncedCtrlTarget.copy(cc.target);
      this._lastSyncedCtrlYaw = cc.yaw;
    }

    // 1. Enter / Exit 0.45s Cubic Hermite Transition
    if (this._modeTransition.active) {
      const tr = this._modeTransition;
      tr.elapsed += clampedDt;
      const rawT = THREE.MathUtils.clamp(tr.elapsed / Math.max(0.01, tr.duration), 0, 1);
      const s = cubicHermite01(rawT);

      if (tr.direction === 'enter') {
        tr.toTarget.copy(this.tacticalTarget);
        tr.toYaw = tr.fromYaw + shortestYawDeltaRad(tr.fromYaw, this.tacticalYaw);
        tr.toPitch = this.isTopDownOView
          ? THREE.MathUtils.degToRad(this.topDownOViewPitchDeg)
          : this.tacticalPitch;
        tr.toDistance = this.tacticalDistance;
        tr.toFov = this.tacticalFov;
      }

      this.currentTarget.lerpVectors(tr.fromTarget, tr.toTarget, s);
      this.currentYaw = THREE.MathUtils.lerp(tr.fromYaw, tr.toYaw, s);
      this.currentPitch = THREE.MathUtils.lerp(tr.fromPitch, tr.toPitch, s);
      this.currentDistance = THREE.MathUtils.lerp(tr.fromDistance, tr.toDistance, s);
      this.currentFov = THREE.MathUtils.lerp(tr.fromFov, tr.toFov, s);

      if (rawT >= 1.0) {
        tr.active = false;
        if (tr.direction === 'exit') {
          this.restoreAllOccludedMeshes(true);
          cc.target.copy(this.currentTarget);
          cc.currentTarget.copy(this.currentTarget);
          cc.yaw = this.currentYaw;
          cc.currentYaw = this.currentYaw;
          cc.pitch = this.currentPitch;
          cc.currentPitch = this.currentPitch;
          cc.distance = this.currentDistance;
          cc.currentDistance = this.currentDistance;
        }
      }

      this._syncToCameraAndController(null, null, null, clampedDt);
      if (!opts.skipOcclusion) {
        this.updateTacticalOcclusionCutaway(this.camera.position, null, this._occlusionFrame);
      }
      return;
    }

    // 2. Steady-state Tactical Damping (Zoom-Pitch Spline + [O] 78 deg Top-Down O-View)
    if (this.isInCombat) {
      this._applySoftBattlefieldBoundary(this.tacticalTarget);
      this.tacticalPitch = this.isTopDownOView
        ? THREE.MathUtils.degToRad(this.topDownOViewPitchDeg)
        : this.computeCoupledPitchForDistance(this.tacticalDistance);

      this.currentTarget.x = damp(this.currentTarget.x, this.tacticalTarget.x, this.dampingLambda, clampedDt);
      this.currentTarget.y = damp(this.currentTarget.y, this.tacticalTarget.y, this.dampingLambda, clampedDt);
      this.currentTarget.z = damp(this.currentTarget.z, this.tacticalTarget.z, this.dampingLambda, clampedDt);
      const yawStep = shortestYawDeltaRad(this.currentYaw, this.tacticalYaw);
      this.currentYaw = damp(this.currentYaw, this.currentYaw + yawStep, this.dampingLambda, clampedDt);
      this.currentPitch = damp(this.currentPitch, this.tacticalPitch, this.dampingLambda, clampedDt);
      this.currentDistance = damp(this.currentDistance, this.tacticalDistance, this.dampingLambda, clampedDt);
      this.currentFov = damp(this.currentFov, this.tacticalFov, this.dampingLambda, clampedDt);
    }

    // 3. 0.65s Dramatic Over-the-Shoulder Action Cut-In Overlay
    if (this._actionCutIn.active) {
      const ci = this._actionCutIn;
      ci.elapsed += clampedDt;

      const baseTacticalCamPos = this._computeSphericalCameraPos(
        this.currentTarget,
        this.currentYaw,
        this.currentPitch,
        this.currentDistance,
        this._cutFrom
      );
      const holdProgress = THREE.MathUtils.clamp(ci.elapsed / Math.max(0.01, ci.duration), 0, 1);
      const cutCamPos = this._cutTo.lerpVectors(ci.camPosStart, ci.camPosHoldEnd, holdProgress);

      let weight = 1.0;
      if (ci.elapsed < ci.blendInSec) {
        weight = cubicHermite01(ci.elapsed / Math.max(0.001, ci.blendInSec));
      } else if (ci.elapsed > ci.duration - ci.blendOutSec) {
        const rem = Math.max(0, ci.duration - ci.elapsed);
        weight = cubicHermite01(rem / Math.max(0.001, ci.blendOutSec));
      }

      const blendedPos = baseTacticalCamPos.lerp(cutCamPos, weight);
      const blendedLook = this._cutLook.copy(this.currentTarget).lerp(ci.lookAtPos, weight);
      const blendedFov = THREE.MathUtils.lerp(this.currentFov, ci.fov, weight);

      if (ci.elapsed >= ci.duration) {
        ci.active = false;
        this._syncToCameraAndController(null, null, null, clampedDt);
      } else {
        this._syncToCameraAndController(blendedPos, blendedLook, blendedFov, clampedDt);
      }

      if (!opts.skipOcclusion) {
        this.updateTacticalOcclusionCutaway(this.camera.position, null, this._occlusionFrame);
      }
      return;
    }

    if (this.isInCombat) {
      this._syncToCameraAndController(null, null, null, clampedDt);
    }

    if (!opts.skipOcclusion && (this.isInCombat || this._cutawayMeshRecords.size > 0)) {
      this.updateTacticalOcclusionCutaway(this.camera.position, null, this._occlusionFrame);
    }
  }

  getTacticalCameraTelemetry() {
    return {
      isInCombat: this.isInCombat,
      isTopDownOView: this.isTopDownOView,
      isTransitioning: this._modeTransition.active,
      transitionDirection: this._modeTransition.direction,
      isActionCutInActive: this._actionCutIn.active,
      tacticalDistanceM: Number(this.tacticalDistance.toFixed(3)),
      currentDistanceM: Number(this.currentDistance.toFixed(3)),
      tacticalPitchDeg: Number(THREE.MathUtils.radToDeg(this.tacticalPitch).toFixed(2)),
      currentPitchDeg: Number(THREE.MathUtils.radToDeg(this.currentPitch).toFixed(2)),
      currentYawDeg: Number(THREE.MathUtils.radToDeg(this.currentYaw).toFixed(2)),
      activeCutawayCount: this._cutawayMeshRecords.size,
      battlefieldSoftRadiusM: this.battlefieldSoftRadiusM,
    };
  }

  dispose() {
    this.restoreAllOccludedMeshes(true);
    this._activeFocusPoints = [];
    if (this.tacticalIndicators) {
      if (this._ownsTacticalIndicators) {
        this.tacticalIndicators.dispose();
      } else {
        this.tacticalIndicators.clearAll?.();
      }
      this.tacticalIndicators = null;
    }
    if (this.cameraController?.tacticalDirector === this) {
      this.cameraController.tacticalDirector = null;
    }
  }
}


/**
 * Builds a pure stepped micro-voxel tactical brick BufferGeometry (2-tier bevelled voxel tile)
 * centered in XZ with y spanning [-0.5, +0.5] so y = sampledGroundY + 0.04m places the glowing top cap
 * cleanly above terrain, stairs, ship decks, and multi-story balconies with zero smooth geometry primitives.
 */
function buildSteppedMicroVoxelTacticalTileGeometry() {
  const boxes = [
    [-0.50, -0.50, -0.50, 0.50, 0.18, 0.50],
    [-0.38, 0.18, -0.38, 0.38, 0.50, 0.38],
  ];
  const positions = [];
  const normals = [];
  for (let b = 0; b < boxes.length; b++) {
    const [x0, y0, z0, x1, y1, z1] = boxes[b];
    // +Y
    positions.push(x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z1, x1, y1, z0, x0, y1, z0);
    for (let k = 0; k < 6; k++) normals.push(0, 1, 0);
    // -Y
    positions.push(x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z0, x1, y0, z1, x0, y0, z1);
    for (let k = 0; k < 6; k++) normals.push(0, -1, 0);
    // +X
    positions.push(x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y0, z1, x1, y1, z0, x1, y1, z1);
    for (let k = 0; k < 6; k++) normals.push(1, 0, 0);
    // -X
    positions.push(x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y0, z0, x0, y1, z1, x0, y1, z0);
    for (let k = 0; k < 6; k++) normals.push(-1, 0, 0);
    // +Z
    positions.push(x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y0, z1, x1, y1, z1, x0, y1, z1);
    for (let k = 0; k < 6; k++) normals.push(0, 0, 1);
    // -Z
    positions.push(x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y0, z0, x0, y1, z0, x1, y1, z0);
    for (let k = 0; k < 6; k++) normals.push(0, 0, -1);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Builds a stepped micro-voxel square frame BufferGeometry in XZ for path target markers.
 */
function buildSteppedMicroVoxelFrameXZGeometry(innerHalf = 0.24, outerHalf = 0.34, halfThicknessY = 0.025) {
  const boxes = [
    [-outerHalf, -halfThicknessY, -outerHalf, outerHalf, halfThicknessY, -innerHalf],
    [-outerHalf, -halfThicknessY, innerHalf, outerHalf, halfThicknessY, outerHalf],
    [-outerHalf, -halfThicknessY, -innerHalf, -innerHalf, halfThicknessY, innerHalf],
    [innerHalf, -halfThicknessY, -innerHalf, outerHalf, halfThicknessY, innerHalf],
  ];
  const positions = [];
  const normals = [];
  for (let b = 0; b < boxes.length; b++) {
    const [x0, y0, z0, x1, y1, z1] = boxes[b];
    positions.push(x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z1, x1, y1, z0, x0, y1, z0);
    for (let k = 0; k < 6; k++) normals.push(0, 1, 0);
    positions.push(x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z0, x1, y0, z1, x0, y0, z1);
    for (let k = 0; k < 6; k++) normals.push(0, -1, 0);
    positions.push(x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y0, z1, x1, y1, z0, x1, y1, z1);
    for (let k = 0; k < 6; k++) normals.push(1, 0, 0);
    positions.push(x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y0, z0, x0, y1, z1, x0, y1, z0);
    for (let k = 0; k < 6; k++) normals.push(-1, 0, 0);
    positions.push(x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y0, z1, x1, y1, z1, x0, y1, z1);
    for (let k = 0; k < 6; k++) normals.push(0, 0, 1);
    positions.push(x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y0, z0, x0, y1, z0, x1, y1, z0);
    for (let k = 0; k < 6; k++) normals.push(0, 0, -1);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return geom;
}

/**
 * Builds an exact 20-face polyhedral D20 die directly as a raw BufferGeometry from golden-ratio vertices
 * with zero Three.js smooth/polyhedron primitive classes.
 */
function buildFacetedTwentySidedDieBufferGeometry(radius = 0.52) {
  const phi = (1 + Math.sqrt(5)) * 0.5;
  const invLen = (Number(radius) || 0.52) / Math.hypot(1, phi);
  const rawVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ].map(([x, y, z]) => [x * invLen, y * invLen, z * invLen]);

  const faces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];

  const positions = new Float32Array(faces.length * 9);
  const normals = new Float32Array(faces.length * 9);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const n = new THREE.Vector3();

  for (let f = 0; f < faces.length; f++) {
    const [i0, i1, i2] = faces[f];
    a.fromArray(rawVerts[i0]);
    b.fromArray(rawVerts[i1]);
    c.fromArray(rawVerts[i2]);
    ab.subVectors(b, a);
    ac.subVectors(c, a);
    n.crossVectors(ab, ac).normalize();
    const base = f * 9;
    positions[base] = a.x; positions[base + 1] = a.y; positions[base + 2] = a.z;
    positions[base + 3] = b.x; positions[base + 4] = b.y; positions[base + 5] = b.z;
    positions[base + 6] = c.x; positions[base + 7] = c.y; positions[base + 8] = c.z;
    for (let k = 0; k < 3; k++) {
      normals[base + k * 3] = n.x;
      normals[base + k * 3 + 1] = n.y;
      normals[base + k * 3 + 2] = n.z;
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geom.computeBoundingSphere();
  return geom;
}

/**
 * V19 R8-05 Baldur's Gate 3 Tactical Terrain-Conforming Stepped Micro-Voxel Ground Indicator Engine.
 * - 100% pure stepped micro-voxel InstancedMesh tiles (0 Ring/Circle/Sphere/Cylinder/Cone smooth primitives).
 * - Every micro-voxel independently samples terrain/stair/balcony/deck height (`terrainHeightSampler(x, z) + 0.04m`),
 *   eliminating floating horizontal discs and underground hillside clipping on uneven 3D terrain.
 * - Supports movement budget rings, stepped waypoint paths, melee threat & ranged/spell reach rings,
 *   120-deg backstab rear-sector & high-ground advantage crests, and Fireball/Cone-of-Cold/Line/Cube AOE templates.
 * - Zero runtime geometry/material allocations; automatically hides and recycles all instances on combat exit.
 */
export class TacticalTerrainConformingIndicator3D {
  constructor(parentOrScene = null, options = {}) {
    this.parent = parentOrScene;
    this.groundClearanceM = Number.isFinite(Number(options.groundClearanceM))
      ? Number(options.groundClearanceM)
      : 0.04;
    this.voxelStepM = THREE.MathUtils.clamp(Number(options.voxelStepM) || 0.22, 0.10, 0.45);
    this.maxRimVoxels = Math.max(512, Math.min(12288, Number(options.maxRimVoxels) || 4096));
    this.maxFillVoxels = Math.max(512, Math.min(16384, Number(options.maxFillVoxels) || 6144));
    this._terrainHeightSampler =
      typeof options.terrainHeightSampler === 'function' ? options.terrainHeightSampler : null;

    this.root = new THREE.Group();
    this.root.name = 'tactical_terrain_indicator_3d_root';
    this.root.userData = {
      isTacticalIndicator: true,
      noOcclusionCutaway: true,
      noCameraCollision: true,
    };
    this.root.visible = false;
    if (this.parent && typeof this.parent.add === 'function') {
      this.parent.add(this.root);
    }

    this._tileGeo = buildSteppedMicroVoxelTacticalTileGeometry();
    this._rimMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.90,
      depthWrite: false,
    });
    this._fillMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });

    this.rimInstancedMesh = new THREE.InstancedMesh(this._tileGeo, this._rimMat, this.maxRimVoxels);
    this.rimInstancedMesh.name = 'tactical_terrain_indicator_rim_voxels';
    this.rimInstancedMesh.frustumCulled = false;
    this.rimInstancedMesh.count = 0;
    this.rimInstancedMesh.userData = { isTacticalIndicator: true, noOcclusionCutaway: true };
    this.rimInstancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    this.fillInstancedMesh = new THREE.InstancedMesh(this._tileGeo, this._fillMat, this.maxFillVoxels);
    this.fillInstancedMesh.name = 'tactical_terrain_indicator_fill_voxels';
    this.fillInstancedMesh.frustumCulled = false;
    this.fillInstancedMesh.count = 0;
    this.fillInstancedMesh.userData = { isTacticalIndicator: true, noOcclusionCutaway: true };
    this.fillInstancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    this._dummy = new THREE.Object3D();
    this._tmpColor = new THREE.Color();
    this._dummy.position.set(0, -9999, 0);
    this._dummy.scale.set(0.0001, 0.0001, 0.0001);
    this._dummy.updateMatrix();
    this._tmpColor.setHex(0xffffff);
    for (let i = 0; i < this.maxRimVoxels; i++) {
      this.rimInstancedMesh.setMatrixAt(i, this._dummy.matrix);
      this.rimInstancedMesh.setColorAt(i, this._tmpColor);
    }
    for (let i = 0; i < this.maxFillVoxels; i++) {
      this.fillInstancedMesh.setMatrixAt(i, this._dummy.matrix);
      this.fillInstancedMesh.setColorAt(i, this._tmpColor);
    }

    this.root.add(this.fillInstancedMesh, this.rimInstancedMesh);

    // Map<layerId, { rimVoxels: Array, fillVoxels: Array, meta: object }>
    this._layers = new Map();
    this._activeRimCount = 0;
    this._activeFillCount = 0;
    this._elapsedSec = 0;
  }

  setTerrainHeightSampler(samplerFn) {
    this._terrainHeightSampler = typeof samplerFn === 'function' ? samplerFn : null;
    return this;
  }

  sampleGroundElevation(x, z, fallbackY = 0, overrideSampler = null) {
    const fn = typeof overrideSampler === 'function' ? overrideSampler : this._terrainHeightSampler;
    if (fn) {
      const h = Number(fn(x, z));
      if (Number.isFinite(h)) return h;
    }
    return Number.isFinite(fallbackY) ? fallbackY : 0;
  }

  _makeVoxelEntry(x, z, fallbackY, colorHex, scaleXZ, scaleY, yaw = 0, sampler = null, layerId = '') {
    const groundY = this.sampleGroundElevation(x, z, fallbackY, sampler);
    const clearanceM = this.groundClearanceM;
    const y = groundY + clearanceM;
    return {
      x: Number(x),
      y: Number(y),
      z: Number(z),
      groundY: Number(groundY),
      clearanceM: Number(clearanceM),
      colorHex: colorHex >>> 0,
      scaleX: Math.max(0.02, Number(scaleXZ) || 0.16),
      scaleY: Math.max(0.02, Number(scaleY) || 0.055),
      scaleZ: Math.max(0.02, Number(scaleXZ) || 0.16),
      yaw: Number(yaw) || 0,
      layerId,
    };
  }

  _buildSteppedPerimeterRingVoxels(
    cx,
    cz,
    fallbackY,
    radiusM,
    colorHex,
    options = {}
  ) {
    const r = Math.max(0.25, Number(radiusM) || 1.5);
    const stepM = THREE.MathUtils.clamp(Number(options.stepM) || this.voxelStepM, 0.10, 0.45);
    const startAngle = Number(options.startAngleRad ?? 0);
    const arcSpan = THREE.MathUtils.clamp(Number(options.arcSpanRad ?? Math.PI * 2), 0.08, Math.PI * 2);
    const sampler = options.terrainHeightSampler || null;
    const layerId = String(options.layerId || 'ring');
    const dashed = Boolean(options.dashed);
    const notchPeriod = Math.max(0, Math.round(Number(options.notchEvery) || 8));
    const accentColorHex = options.accentColorHex ?? colorHex;

    const circumference = r * arcSpan;
    const segCount = Math.max(12, Math.ceil(circumference / stepM));
    const brickSizeXZ = THREE.MathUtils.clamp(stepM * 0.86, 0.09, 0.36);
    const baseHeightY = Number(options.brickHeightM) || 0.062;
    const out = [];
    let prevGroundY = null;

    for (let i = 0; i < segCount; i++) {
      if (dashed && i % 3 === 2) continue;
      const frac = arcSpan >= Math.PI * 1.999 ? i / segCount : i / Math.max(1, segCount - 1);
      const ang = startAngle + frac * arcSpan;
      const wx = cx + Math.cos(ang) * r;
      const wz = cz + Math.sin(ang) * r;
      const isNotch = notchPeriod > 0 && i % notchPeriod === 0;
      const groundY = this.sampleGroundElevation(wx, wz, fallbackY, sampler);
      const slopeDelta = prevGroundY !== null ? Math.abs(groundY - prevGroundY) : 0;
      prevGroundY = groundY;

      // Step-bridging vertical skirt thickness on slopes/stairs so neighboring bricks never leave floating gaps
      const adaptiveH = Math.min(0.32, baseHeightY + slopeDelta * 0.55 + (isNotch ? 0.035 : 0));
      const entry = this._makeVoxelEntry(
        wx,
        wz,
        groundY,
        isNotch ? accentColorHex : colorHex,
        isNotch ? brickSizeXZ * 1.14 : brickSizeXZ,
        adaptiveH,
        -ang,
        () => groundY,
        layerId
      );
      out.push(entry);
    }
    return out;
  }

  _rebuildInstancedBuffers() {
    let rimIdx = 0;
    let fillIdx = 0;

    for (const layer of this._layers.values()) {
      const rList = layer.rimVoxels;
      for (let i = 0; i < rList.length && rimIdx < this.maxRimVoxels; i++) {
        const v = rList[i];
        this._dummy.position.set(v.x, v.y, v.z);
        this._dummy.rotation.set(0, v.yaw, 0);
        this._dummy.scale.set(v.scaleX, v.scaleY, v.scaleZ);
        this._dummy.updateMatrix();
        this.rimInstancedMesh.setMatrixAt(rimIdx, this._dummy.matrix);
        this._tmpColor.setHex(v.colorHex);
        this.rimInstancedMesh.setColorAt(rimIdx, this._tmpColor);
        rimIdx++;
      }

      const fList = layer.fillVoxels;
      for (let i = 0; i < fList.length && fillIdx < this.maxFillVoxels; i++) {
        const v = fList[i];
        this._dummy.position.set(v.x, v.y, v.z);
        this._dummy.rotation.set(0, v.yaw, 0);
        this._dummy.scale.set(v.scaleX, v.scaleY, v.scaleZ);
        this._dummy.updateMatrix();
        this.fillInstancedMesh.setMatrixAt(fillIdx, this._dummy.matrix);
        this._tmpColor.setHex(v.colorHex);
        this.fillInstancedMesh.setColorAt(fillIdx, this._tmpColor);
        fillIdx++;
      }
    }

    this._activeRimCount = rimIdx;
    this._activeFillCount = fillIdx;
    this.rimInstancedMesh.count = rimIdx;
    this.fillInstancedMesh.count = fillIdx;
    this.rimInstancedMesh.instanceMatrix.needsUpdate = true;
    this.fillInstancedMesh.instanceMatrix.needsUpdate = true;
    if (this.rimInstancedMesh.instanceColor) this.rimInstancedMesh.instanceColor.needsUpdate = true;
    if (this.fillInstancedMesh.instanceColor) this.fillInstancedMesh.instanceColor.needsUpdate = true;
    this.root.visible = rimIdx + fillIdx > 0;
  }

  _setLayer(layerId, rimVoxels, fillVoxels = [], meta = {}) {
    this._layers.set(layerId, {
      layerId,
      rimVoxels,
      fillVoxels,
      meta,
    });
    this._rebuildInstancedBuffers();
    return {
      layerId,
      rimVoxelCount: rimVoxels.length,
      fillVoxelCount: fillVoxels.length,
      totalLayerVoxels: rimVoxels.length + fillVoxels.length,
      ...meta,
    };
  }

  /**
   * 1. Remaining Movement Budget Boundary Ring (BG3 cyan-gold standard move / amber dash ring).
   */
  showMovementBoundaryRing(originPos, remainingMoveM = 9.0, options = {}) {
    const c = toVec3(originPos, 0);
    const radiusM = Math.max(0.4, Number(remainingMoveM) || 9.0);
    const isDash = Boolean(options.isDash);
    const mainHex = options.colorHex ?? (isDash ? 0xf59e0b : 0x38bdf8);
    const accentHex = options.accentColorHex ?? (isDash ? 0xfef08a : 0xa5f3fc);
    const layerId = String(options.layerId || 'movement_boundary');

    const rimVoxels = this._buildSteppedPerimeterRingVoxels(c.x, c.z, c.y, radiusM, mainHex, {
      ...options,
      layerId,
      accentColorHex: accentHex,
      notchEvery: 8,
      brickHeightM: 0.068,
    });
    return this._setLayer(layerId, rimVoxels, [], { radiusM, isDash });
  }

  /**
   * 2. Stepped Micro-Voxel Waypoint Path + 1.5m AP Milestones + Budget Cutoff Gate + Target Footprint Frame.
   */
  showMovementPath(waypoints, maxMoveM = 9.0, options = {}) {
    const layerId = String(options.layerId || 'movement_path');
    if (!Array.isArray(waypoints) || waypoints.length < 2) {
      this.clearLayer(layerId);
      return { layerId, rimVoxelCount: 0, fillVoxelCount: 0, totalDistanceM: 0, withinBudget: true };
    }

    const sampler = options.terrainHeightSampler || null;
    const stepM = THREE.MathUtils.clamp(Number(options.stepM) || 0.20, 0.10, 0.35);
    const validHex = options.validColorHex ?? 0x38bdf8;
    const milestoneHex = options.milestoneColorHex ?? 0xfbbf24;
    const overHex = options.overBudgetColorHex ?? 0xef4444;

    const rawPts = waypoints.map((p) => toVec3(p, 0));
    const rimVoxels = [];
    let cumDist = 0;
    let milestoneAccum = 0;
    let cutoffMarked = false;
    let lastPt = rawPts[0];
    let lastYaw = 0;

    for (let seg = 0; seg < rawPts.length - 1; seg++) {
      const a = rawPts[seg];
      const b = rawPts[seg + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const segFlat = Math.hypot(dx, dz);
      const seg3D = a.distanceTo(b);
      if (seg3D < 1e-4) continue;
      const yaw = segFlat > 1e-4 ? Math.atan2(dx, dz) : lastYaw;
      lastYaw = yaw;
      const count = Math.max(1, Math.ceil(seg3D / stepM));

      for (let s = 1; s <= count; s++) {
        const u = s / count;
        const px = THREE.MathUtils.lerp(a.x, b.x, u);
        const py = THREE.MathUtils.lerp(a.y, b.y, u);
        const pz = THREE.MathUtils.lerp(a.z, b.z, u);
        const dStep = Math.hypot(px - lastPt.x, py - lastPt.y, pz - lastPt.z);
        cumDist += dStep;
        milestoneAccum += dStep;
        lastPt = new THREE.Vector3(px, py, pz);

        const within = cumDist <= maxMoveM + 0.02;
        if (!within && !cutoffMarked) {
          cutoffMarked = true;
          const perpX = Math.cos(yaw);
          const perpZ = -Math.sin(yaw);
          for (let g = -1; g <= 1; g++) {
            rimVoxels.push(
              this._makeVoxelEntry(
                px + perpX * g * 0.18,
                pz + perpZ * g * 0.18,
                py,
                milestoneHex,
                0.15,
                0.13,
                yaw,
                sampler,
                layerId
              )
            );
          }
        }

        if (!within && s % 2 === 1) continue;
        const isMilestone = milestoneAccum >= 1.5;
        if (isMilestone) milestoneAccum = 0;

        rimVoxels.push(
          this._makeVoxelEntry(
            px,
            pz,
            py,
            within ? (isMilestone ? milestoneHex : validHex) : overHex,
            isMilestone ? 0.18 : 0.145,
            isMilestone ? 0.115 : 0.058,
            yaw,
            sampler,
            layerId
          )
        );
      }
    }

    // Stepped 8-voxel square target footprint frame at final waypoint, terrain-conformed per corner!
    const dest = rawPts[rawPts.length - 1];
    const withinBudget = cumDist <= maxMoveM + 0.02;
    const frameHex = withinBudget ? milestoneHex : overHex;
    const frameOffsets = [
      [-0.30, -0.30], [0.0, -0.30], [0.30, -0.30],
      [-0.30, 0.0],                 [0.30, 0.0],
      [-0.30, 0.30],  [0.0, 0.30],  [0.30, 0.30],
    ];
    for (let f = 0; f < frameOffsets.length; f++) {
      const [ox, oz] = frameOffsets[f];
      rimVoxels.push(
        this._makeVoxelEntry(dest.x + ox, dest.z + oz, dest.y, frameHex, 0.14, 0.075, 0, sampler, layerId)
      );
    }

    return this._setLayer(layerId, rimVoxels, [], {
      totalDistanceM: Number(cumDist.toFixed(3)),
      withinBudget,
    });
  }

  /**
   * 3a. Melee Threat Ring (1.5m standard / 3.0m reach polearm).
   */
  showMeleeThreatRing(originPos, meleeReachM = 1.5, options = {}) {
    const c = toVec3(originPos, 0);
    const reachM = Math.max(0.5, Number(meleeReachM) || 1.5);
    const layerId = String(options.layerId || 'melee_threat_ring');
    const rimVoxels = this._buildSteppedPerimeterRingVoxels(
      c.x,
      c.z,
      c.y,
      reachM,
      options.colorHex ?? 0xf97316,
      {
        ...options,
        layerId,
        accentColorHex: options.accentColorHex ?? 0xfef08a,
        notchEvery: 4,
        brickHeightM: 0.064,
      }
    );
    return this._setLayer(layerId, rimVoxels, [], { meleeReachM: reachM });
  }

  /**
   * 3b. Ranged Weapon / Spell Reach Ring (e.g. 12m..18m stepped dashed tactical ring).
   */
  showRangedReachRing(originPos, rangedReachM = 18.0, options = {}) {
    const c = toVec3(originPos, 0);
    const rangeM = Math.max(1.5, Number(rangedReachM) || 18.0);
    const layerId = String(options.layerId || 'ranged_reach_ring');
    const rimVoxels = this._buildSteppedPerimeterRingVoxels(
      c.x,
      c.z,
      c.y,
      rangeM,
      options.colorHex ?? 0xa855f7,
      {
        ...options,
        layerId,
        accentColorHex: options.accentColorHex ?? 0x60a5fa,
        dashed: options.dashed !== false,
        notchEvery: 9,
        brickHeightM: 0.066,
      }
    );
    return this._setLayer(layerId, rimVoxels, [], { rangedReachM: rangeM });
  }

  /**
   * 3c. Combined Melee Threat + Ranged/Spell Reach Rings.
   */
  showAttackAndSpellRangeRings(originPos, options = {}) {
    const meleeRes = this.showMeleeThreatRing(originPos, options.meleeReachM ?? 1.5, {
      ...options,
      layerId: 'melee_threat_ring',
      colorHex: options.meleeColorHex ?? 0xf97316,
    });
    const rangedRes = this.showRangedReachRing(originPos, options.rangedReachM ?? options.spellRangeM ?? 15.0, {
      ...options,
      layerId: 'ranged_reach_ring',
      colorHex: options.rangedColorHex ?? 0xa855f7,
    });
    return {
      melee: meleeRes,
      ranged: rangedRes,
      totalLayerVoxels: meleeRes.totalLayerVoxels + rangedRes.totalLayerVoxels,
    };
  }

  /**
   * 4. BG3 Backstab Rear-Sector Arc (120 deg behind target facing) & High-Ground Elevation Advantage Crest.
   */
  showTacticalAdvantageIndicators(attackerPos, targetPos, options = {}) {
    const atk = toVec3(attackerPos, 0);
    const tgt = toVec3(targetPos, 0);
    const sampler = options.terrainHeightSampler || null;
    const layerId = String(options.layerId || 'tactical_advantage');

    const sampledAtkTerrainY = this.sampleGroundElevation(atk.x, atk.z, atk.y, sampler);
    const sampledTgtTerrainY = this.sampleGroundElevation(tgt.x, tgt.z, tgt.y, sampler);
    // Honor elevated architectural platforms / 2F balconies when actor.y sits above terrain!
    const atkOnElevatedPlatform = Number.isFinite(atk.y) && atk.y > sampledAtkTerrainY + 0.45;
    const tgtOnElevatedPlatform = Number.isFinite(tgt.y) && tgt.y > sampledTgtTerrainY + 0.45;
    const atkGroundY = atkOnElevatedPlatform ? atk.y : sampledAtkTerrainY;
    const tgtGroundY = tgtOnElevatedPlatform ? tgt.y : sampledTgtTerrainY;
    const elevationDeltaM = atkGroundY - tgtGroundY;
    const highGroundThresholdM = Math.max(0.5, Number(options.highGroundThresholdM) || 2.4);
    const hasHighGroundAdvantage = elevationDeltaM >= highGroundThresholdM;
    const hasLowGroundDisadvantage = elevationDeltaM <= -highGroundThresholdM;

    const targetFacingYaw = Number.isFinite(Number(options.targetFacingYaw))
      ? Number(options.targetFacingYaw)
      : Math.atan2(atk.x - tgt.x, atk.z - tgt.z) + Math.PI;
    // Rear direction opposite target's forward vector (sin(yaw), cos(yaw))
    const rearCenterAngle = Math.atan2(-Math.cos(targetFacingYaw), -Math.sin(targetFacingYaw));
    // Note: in _buildSteppedPerimeterRingVoxels, wx = cx + cos(ang)*r, wz = cz + sin(ang)*r.
    // If target faces (+sin(yaw), +cos(yaw)), rear vector in (x, z) is (-sin(yaw), -cos(yaw)),
    // so polar angle in (cos(ang), sin(ang)) is atan2(-cos(yaw), -sin(yaw)).
    const backstabArcSpan = THREE.MathUtils.degToRad(Number(options.backstabArcDeg) || 120);
    const atkPolarAngle = Math.atan2(atk.z - tgt.z, atk.x - tgt.x);
    const angleDiff = Math.abs(shortestYawDeltaRad(rearCenterAngle, atkPolarAngle));
    const horizDist = Math.hypot(atk.x - tgt.x, atk.z - tgt.z);
    const maxBackstabReachM = Number(options.backstabReachM) || 2.35;
    const isInBackstabArc = angleDiff <= backstabArcSpan * 0.5 + 0.04 && horizDist <= maxBackstabReachM;

    const rearRadiusM = Math.max(0.85, Number(options.targetFootprintRadiusM) || 1.15);
    const arcHex = isInBackstabArc ? 0x10b981 : 0xf43f5e;
    const arcAccentHex = isInBackstabArc ? 0xfef08a : 0xfb7185;

    const rimVoxels = this._buildSteppedPerimeterRingVoxels(
      tgt.x,
      tgt.z,
      tgt.y,
      rearRadiusM,
      arcHex,
      {
        terrainHeightSampler: sampler,
        layerId,
        startAngleRad: rearCenterAngle - backstabArcSpan * 0.5,
        arcSpanRad: backstabArcSpan,
        accentColorHex: arcAccentHex,
        notchEvery: 3,
        stepM: 0.16,
        brickHeightM: 0.078,
      }
    );

    const fillVoxels = [];
    // Fill inner rear-flank sector lattice
    const innerR = rearRadiusM * 0.72;
    const innerSteps = 7;
    for (let i = 0; i < innerSteps; i++) {
      const ang =
        rearCenterAngle - backstabArcSpan * 0.42 + (i / Math.max(1, innerSteps - 1)) * backstabArcSpan * 0.84;
      fillVoxels.push(
        this._makeVoxelEntry(
          tgt.x + Math.cos(ang) * innerR,
          tgt.z + Math.sin(ang) * innerR,
          tgt.y,
          arcHex,
          0.16,
          0.045,
          -ang,
          sampler,
          layerId
        )
      );
    }

    // High-Ground Elevation Advantage 3-Tier Ascending Golden Voxel Crest around Attacker
    if (hasHighGroundAdvantage || hasLowGroundDisadvantage) {
      const crestHex = hasHighGroundAdvantage ? 0xfbbf24 : 0xef4444;
      const crestRadius = 0.92;
      const crestSampler = atkOnElevatedPlatform ? () => atkGroundY : sampler;
      const crestRing = this._buildSteppedPerimeterRingVoxels(
        atk.x,
        atk.z,
        atkGroundY,
        crestRadius,
        crestHex,
        {
          terrainHeightSampler: crestSampler,
          layerId,
          accentColorHex: hasHighGroundAdvantage ? 0xfef08a : 0xfca5a5,
          notchEvery: 3,
          stepM: 0.18,
          brickHeightM: 0.085,
        }
      );
      for (let i = 0; i < crestRing.length; i++) rimVoxels.push(crestRing[i]);
    }

    return this._setLayer(layerId, rimVoxels, fillVoxels, {
      isInBackstabArc,
      hasHighGroundAdvantage,
      hasLowGroundDisadvantage,
      elevationDeltaM: Number(elevationDeltaM.toFixed(3)),
    });
  }

  /**
   * 5. Spell & Breath Terrain-Conforming AOE Templates:
   * - 'sphere' / 'circle' / 'fireball' (radiusM)
   * - 'cone' / 'cone_of_cold' / 'breath' (lengthM, angleDeg, directionYaw or targetPos)
   * - 'line' / 'lightning_bolt' (lengthM, widthM, directionYaw or targetPos)
   * - 'cube' / 'thunderwave' (sizeM, directionYaw)
   * Every single perimeter and interior lattice micro-voxel conforms to terrainHeightSampler(x, z) + 0.04m!
   */
  showSpellAoePreview(spec = {}) {
    const shapeRaw = String(spec.shape || spec.kind || 'sphere').toLowerCase();
    const layerId = String(spec.layerId || 'spell_aoe_preview');
    const sampler = spec.terrainHeightSampler || null;
    const colorHex = spec.colorHex ?? (shapeRaw.includes('cold') || shapeRaw.includes('frost') ? 0x38bdf8 : 0xff6b2b);
    const accentHex = spec.accentColorHex ?? 0xfef08a;
    const cellStepM = THREE.MathUtils.clamp(Number(spec.cellStepM) || 0.38, 0.20, 0.75);

    const rimVoxels = [];
    const fillVoxels = [];

    if (shapeRaw.includes('cone') || shapeRaw.includes('breath')) {
      const origin = toVec3(spec.originPos || spec.centerPos, 0);
      const lengthM = Math.max(1.5, Number(spec.lengthM ?? spec.radiusM ?? 6.0));
      const coneAngleRad = THREE.MathUtils.degToRad(
        THREE.MathUtils.clamp(Number(spec.angleDeg ?? 60), 15, 150)
      );
      let dirYaw = Number(spec.directionYaw);
      if (!Number.isFinite(dirYaw)) {
        const tgt = toVec3(spec.targetPos || { x: origin.x, y: origin.y, z: origin.z + lengthM }, origin.y);
        dirYaw = Math.atan2(tgt.x - origin.x, tgt.z - origin.z);
      }
      // Polar angle in (x = cos(a), z = sin(a)) matching forward (sin(dirYaw), cos(dirYaw))
      const centerPolar = Math.atan2(Math.cos(dirYaw), Math.sin(dirYaw));
      const halfCone = coneAngleRad * 0.5;

      // Stepped front arc
      const arcBricks = this._buildSteppedPerimeterRingVoxels(
        origin.x,
        origin.z,
        origin.y,
        lengthM,
        colorHex,
        {
          terrainHeightSampler: sampler,
          layerId,
          startAngleRad: centerPolar - halfCone,
          arcSpanRad: coneAngleRad,
          accentColorHex: accentHex,
          notchEvery: 5,
          stepM: this.voxelStepM,
          brickHeightM: 0.072,
        }
      );
      for (let i = 0; i < arcBricks.length; i++) rimVoxels.push(arcBricks[i]);

      // Two stepped radial flank edges
      const edgeSteps = Math.max(4, Math.ceil(lengthM / this.voxelStepM));
      for (const sideSign of [-1, 1]) {
        const edgeAng = centerPolar + sideSign * halfCone;
        for (let s = 1; s < edgeSteps; s++) {
          const dist = (s / edgeSteps) * lengthM;
          rimVoxels.push(
            this._makeVoxelEntry(
              origin.x + Math.cos(edgeAng) * dist,
              origin.z + Math.sin(edgeAng) * dist,
              origin.y,
              colorHex,
              this.voxelStepM * 0.84,
              0.066,
              -edgeAng,
              sampler,
              layerId
            )
          );
        }
      }

      // Terrain-conforming interior micro-voxel grid inside cone sector
      const maxCells = Math.ceil(lengthM / cellStepM);
      for (let gx = -maxCells; gx <= maxCells; gx++) {
        for (let gz = -maxCells; gz <= maxCells; gz++) {
          if ((gx + gz) % 2 !== 0) continue;
          const ox = gx * cellStepM;
          const oz = gz * cellStepM;
          const d = Math.hypot(ox, oz);
          if (d < cellStepM * 0.7 || d > lengthM - cellStepM * 0.45) continue;
          const ang = Math.atan2(oz, ox);
          if (Math.abs(shortestYawDeltaRad(centerPolar, ang)) <= halfCone - 0.03) {
            fillVoxels.push(
              this._makeVoxelEntry(
                origin.x + ox,
                origin.z + oz,
                origin.y,
                colorHex,
                cellStepM * 0.62,
                0.042,
                0,
                sampler,
                layerId
              )
            );
          }
        }
      }

      return this._setLayer(layerId, rimVoxels, fillVoxels, {
        shape: 'cone',
        lengthM,
        angleDeg: THREE.MathUtils.radToDeg(coneAngleRad),
      });
    }

    if (shapeRaw.includes('line') || shapeRaw.includes('bolt')) {
      const origin = toVec3(spec.originPos || spec.centerPos, 0);
      const lengthM = Math.max(2.0, Number(spec.lengthM ?? spec.radiusM ?? 9.0));
      const halfW = Math.max(0.35, Number(spec.widthM ?? 1.5) * 0.5);
      let dirYaw = Number(spec.directionYaw);
      if (!Number.isFinite(dirYaw)) {
        const tgt = toVec3(spec.targetPos || { x: origin.x, y: origin.y, z: origin.z + lengthM }, origin.y);
        dirYaw = Math.atan2(tgt.x - origin.x, tgt.z - origin.z);
      }
      const fwdX = Math.sin(dirYaw);
      const fwdZ = Math.cos(dirYaw);
      const rightX = Math.cos(dirYaw);
      const rightZ = -Math.sin(dirYaw);

      const railSteps = Math.max(6, Math.ceil(lengthM / this.voxelStepM));
      for (let s = 0; s <= railSteps; s++) {
        const d = (s / railSteps) * lengthM;
        for (const side of [-1, 1]) {
          rimVoxels.push(
            this._makeVoxelEntry(
              origin.x + fwdX * d + rightX * side * halfW,
              origin.z + fwdZ * d + rightZ * side * halfW,
              origin.y,
              s % 5 === 0 ? accentHex : colorHex,
              this.voxelStepM * 0.84,
              0.066,
              dirYaw,
              sampler,
              layerId
            )
          );
        }
        if (s % 2 === 1 && s < railSteps) {
          fillVoxels.push(
            this._makeVoxelEntry(
              origin.x + fwdX * d,
              origin.z + fwdZ * d,
              origin.y,
              colorHex,
              halfW * 1.15,
              0.040,
              dirYaw,
              sampler,
              layerId
            )
          );
        }
      }
      return this._setLayer(layerId, rimVoxels, fillVoxels, {
        shape: 'line',
        lengthM,
        widthM: halfW * 2,
      });
    }

    // Default: 'sphere' / 'circle' / 'fireball' terrain-conforming stepped voxel blast zone
    const center = toVec3(spec.centerPos || spec.targetPos || spec.originPos, 0);
    const radiusM = Math.max(0.5, Number(spec.radiusM ?? 4.0));
    const outerRing = this._buildSteppedPerimeterRingVoxels(center.x, center.z, center.y, radiusM, colorHex, {
      terrainHeightSampler: sampler,
      layerId,
      accentColorHex: accentHex,
      notchEvery: 6,
      stepM: this.voxelStepM,
      brickHeightM: 0.072,
    });
    for (let i = 0; i < outerRing.length; i++) rimVoxels.push(outerRing[i]);

    if (radiusM >= 1.6) {
      const innerRing = this._buildSteppedPerimeterRingVoxels(
        center.x,
        center.z,
        center.y,
        radiusM * 0.62,
        accentHex,
        {
          terrainHeightSampler: sampler,
          layerId,
          dashed: true,
          stepM: this.voxelStepM * 1.15,
          brickHeightM: 0.052,
        }
      );
      for (let i = 0; i < innerRing.length; i++) rimVoxels.push(innerRing[i]);
    }

    const maxCells = Math.ceil(radiusM / cellStepM);
    for (let gx = -maxCells; gx <= maxCells; gx++) {
      for (let gz = -maxCells; gz <= maxCells; gz++) {
        if ((gx + gz) % 2 !== 0) continue;
        const ox = gx * cellStepM;
        const oz = gz * cellStepM;
        const d = Math.hypot(ox, oz);
        if (d <= radiusM - cellStepM * 0.48) {
          fillVoxels.push(
            this._makeVoxelEntry(
              center.x + ox,
              center.z + oz,
              center.y,
              colorHex,
              cellStepM * 0.62,
              0.042,
              0,
              sampler,
              layerId
            )
          );
        }
      }
    }

    return this._setLayer(layerId, rimVoxels, fillVoxels, {
      shape: 'sphere',
      radiusM,
    });
  }

  getLayerSamples(layerId) {
    const layer = this._layers.get(layerId);
    if (!layer) return [];
    return [...layer.rimVoxels, ...layer.fillVoxels];
  }

  getAllActiveVoxelSamples() {
    const all = [];
    for (const layer of this._layers.values()) {
      all.push(...layer.rimVoxels, ...layer.fillVoxels);
    }
    return all;
  }

  getTelemetry() {
    return {
      visible: this.root.visible,
      activeLayerCount: this._layers.size,
      activeLayerIds: Array.from(this._layers.keys()),
      activeRimVoxelCount: this._activeRimCount,
      activeFillVoxelCount: this._activeFillCount,
      totalActiveVoxels: this._activeRimCount + this._activeFillCount,
      groundClearanceM: this.groundClearanceM,
    };
  }

  update(dt = 1 / 60, elapsedSec = null) {
    this._elapsedSec = Number.isFinite(elapsedSec)
      ? elapsedSec
      : this._elapsedSec + Math.max(0.0001, Number(dt) || 1 / 60);
    if (!this.root.visible) return;
    this._rimMat.opacity = 0.84 + 0.12 * Math.sin(this._elapsedSec * 4.4);
    this._fillMat.opacity = 0.28 + 0.08 * Math.sin(this._elapsedSec * 3.6 + 0.7);
  }

  clearLayer(layerId) {
    if (this._layers.delete(layerId)) {
      this._rebuildInstancedBuffers();
    }
  }

  clearAll() {
    if (this._layers.size === 0 && !this.root.visible) return;
    this._layers.clear();
    this._activeRimCount = 0;
    this._activeFillCount = 0;
    this.rimInstancedMesh.count = 0;
    this.fillInstancedMesh.count = 0;
    this.root.visible = false;
  }

  hideAll() {
    this.clearAll();
  }

  dispose() {
    this.clearAll();
    this._tileGeo.dispose();
    this._rimMat.dispose();
    this._fillMat.dispose();
    if (this.root.parent) {
      this.root.parent.remove(this.root);
    }
  }
}

/**
 * Tactical 3D Overlays, Zero-GC 22-Spell Pooled VFX Director, 3D Crescent Slash Ribbons,
 * 3-Stage Kinematic Action Choreographer & Catenary Fishing Line/Bobber System.
 */
export class VfxSystem3D {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'vfx_and_tactical_overlays';
    this.scene.add(this.root);

    this._onCameraTrauma = options.onCameraTrauma || null;
    this._onHitStop = options.onHitStop || null;

    this._pipGeom = buildSteppedVoxelProbeClusterGeometry(0.062);
    this._endFrameGeom = buildSteppedMicroVoxelFrameXZGeometry(0.27, 0.37, 0.026);
    this._capFrameGeom = buildSteppedMicroVoxelFrameXZGeometry(0.19, 0.26, 0.024);
    this._activeDice = [];

    // 1. Zero-GC Pooled 22-Spell Director + Instanced Micro-Voxel Particle Banks
    this.spellDirector = new PooledSpellVfxDirector3D(this.scene, this.root, {
      onCameraTrauma: (amt, opts) => this._onCameraTrauma?.(amt, opts),
      onHitStop: (sec) => this._onHitStop?.(sec),
    });

    // 2. 3D Curved Crescent Blade Trail Ribbons
    this.slashRibbons = new WeaponSlashRibbon3D(this.root, {
      particleEmitter: this.spellDirector.fineParticles,
    });
    this.spellDirector.slashRibbons = this.slashRibbons;

    // 3. 3-Stage Combat & Life Action Kinematic Choreographer
    this.choreographer = new KinematicActionChoreographer3D(this.root, {
      slashRibbons: this.slashRibbons,
      spellDirector: this.spellDirector,
      onCameraTrauma: (amt, opts) => this._onCameraTrauma?.(amt, opts),
      onHitStop: (sec) => this._onHitStop?.(sec),
    });

    // 4. 3D Catenary Fishing Line, Micro-Voxel Bobber, Water Ripples & Bite Splash
    this.fishing = new FishingLineAndBobber3D(this.root, {
      particleEmitter: this.spellDirector.fineParticles,
      choreographer: this.choreographer,
    });

    // 5. 4-Tier Boss-Size Adaptive 3D Telegraph Totems (1.0x -> 4.0x + PointLight flash)
    this.bossTelegraphs = new AdaptiveBossTelegraphDirector3D(this.root, {
      spellDirector: this.spellDirector,
    });

    // 6. V19 R8-05 BG3 Terrain-Conforming Stepped Micro-Voxel Tactical Ground Indicators
    this.tacticalIndicators = new TacticalTerrainConformingIndicator3D(this.root, {
      terrainHeightSampler: options.terrainHeightSampler || null,
    });

    // Movement path 3D group (retained for backward compatibility alongside terrain-conforming voxel path)
    this._pathGroup = new THREE.Group();
    this._pathGroup.name = 'tactical_movement_path';
    this.root.add(this._pathGroup);

    this._validRibbonMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setRGB(0.38, 1.18, 1.32, THREE.LinearSRGBColorSpace),
      transparent: true,
      opacity: 0.84,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this._overRibbonMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setRGB(1.22, 0.34, 0.36, THREE.LinearSRGBColorSpace),
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this._validPipMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setRGB(1.28, 1.06, 0.42, THREE.LinearSRGBColorSpace),
    });
    this._overPipMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setRGB(0.85, 0.42, 0.42, THREE.LinearSRGBColorSpace),
    });
  }

  /**
   * Renders a BG3 terrain-conforming stepped micro-voxel movement path (+0.04m ground clearance).
   */
  drawMovementPath3D(pointsArray, maxMoveDist = Infinity, options = {}) {
    this.clearMovementPath3D();
    if (!pointsArray || pointsArray.length < 2) return null;
    return this.tacticalIndicators.showMovementPath(pointsArray, maxMoveDist, {
      ...options,
      layerId: 'vfx_movement_path',
    });
  }

  clearMovementPath3D() {
    this.tacticalIndicators?.clearLayer('vfx_movement_path');
    while (this._pathGroup.children.length > 0) {
      const child = this._pathGroup.children.pop();
      if (child.userData?.ownGeometry && child.geometry) {
        child.geometry.dispose();
      }
    }
  }

  hideMovementPath3D() {
    this.clearMovementPath3D();
  }

  /**
   * Renders a terrain-conforming stepped micro-voxel tactical AOE indicator (+0.04m per voxel above ground).
   */
  drawAoeIndicator3D(centerPos, radius = 3.0, colorHex = 0xff6b2b, options = {}) {
    return this.tacticalIndicators.showSpellAoePreview({
      ...options,
      layerId: 'vfx_aoe_indicator',
      shape: options.shape || 'sphere',
      centerPos,
      radiusM: Math.max(0.25, radius),
      colorHex,
    });
  }

  hideAoeIndicator3D() {
    this.tacticalIndicators?.clearLayer('vfx_aoe_indicator');
  }

  clearTacticalIndicators3D() {
    this.tacticalIndicators?.clearAll();
  }

  /**
   * Spawns any of the 22 multi-stage zero-GC pooled 3D spell VFX + legacy tactical effects.
   */
  spawnSpellVfx(kind, fromPos, toPos, onImpact, options = {}) {
    return this.spellDirector.spawnSpellVfx(kind, fromPos, toPos, onImpact, options);
  }

  /**
   * Spawns a 3D curved crescent blade ribbon ('steel', 'flame', 'divine_smite', 'shadow', 'whirlwind', 'crit').
   */
  spawnWeaponSlash(actorOrOrigin, style = 'steel', options = {}) {
    return this.slashRibbons.spawnSlash(actorOrOrigin, style, options);
  }

  /**
   * Plays a 3-stage kinematic combat or life action choreography on a 3D actorGroup.
   */
  playAction(actorGroup, actionId, options = {}) {
    return this.choreographer.playAction(actorGroup, actionId, options);
  }

  /**
   * One-call 3D fishing bobber & catenary line launcher.
   */
  castFishingLine(config = {}) {
    return this.fishing.castLine(config);
  }

  triggerFishingBite(intensity = 1.0) {
    this.fishing.triggerBite(intensity);
  }

  clearFishingLine() {
    this.fishing.clear();
  }

  /**
   * Spawns a 4-tier adaptive 3D Boss Sword-Skill / Breath / Shockwave telegraph totem (1.0x..4.0x).
   */
  spawnBossTelegraph(bossEntityOrGroup, skillOptions = {}) {
    return this.bossTelegraphs?.spawnTelegraph?.(bossEntityOrGroup, skillOptions) || null;
  }

  clearBossTelegraphs() {
    this.bossTelegraphs?.clearAll?.();
  }

  /**
   * Spawns and tumbles a faceted 20-sided D20 polyhedral BufferGeometry die with gilded wireframe edges.
   */
  roll3DDiceMesh(targetNumber = 20, options = {}) {
    const anchor = toVec3(options.position || { x: 0, y: 2.4, z: 0 }, 2.4);
    const radius = options.radius ?? 0.52;
    const duration = options.duration ?? 0.95;

    const isCrit = targetNumber >= 20;
    const isFumble = targetNumber <= 1;

    const group = new THREE.Group();
    group.position.copy(anchor);

    const bodyGeom = buildFacetedTwentySidedDieBufferGeometry(radius);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: isCrit ? 0x3b2808 : isFumble ? 0x3b0d11 : 0x1d263b,
      roughness: 0.25,
      metalness: 0.55,
      flatShading: true,
    });
    const bodyMesh = new THREE.Mesh(bodyGeom, bodyMat);
    bodyMesh.castShadow = true;

    const edgeGeom = new THREE.EdgesGeometry(bodyGeom);
    const edgeMat = new THREE.LineBasicMaterial({
      color: isCrit ? 0xffe066 : isFumble ? 0xff4d6d : 0xd4af37,
    });
    const edgeLines = new THREE.LineSegments(edgeGeom, edgeMat);

    group.add(bodyMesh, edgeLines);
    this.root.add(group);

    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      this.root.remove(group);
      bodyGeom.dispose();
      bodyMat.dispose();
      edgeGeom.dispose();
      edgeMat.dispose();
    };

    const targetRotX = (targetNumber * 1.37) % (Math.PI * 2);
    const targetRotY = (targetNumber * 2.19) % (Math.PI * 2);
    const startRotX = targetRotX + Math.PI * 6;
    const startRotY = targetRotY + Math.PI * 8;

    let resolveRoll;
    const promise = new Promise((resolve) => {
      resolveRoll = resolve;
    });

    this._activeDice.push({
      age: 0,
      duration,
      settled: false,
      autoRemoveDelay: options.autoRemoveDelay ?? 0.9,
      dispose,
      update: (_dt, state) => {
        if (disposed) return true;
        const t = THREE.MathUtils.clamp(state.age / state.duration, 0, 1);
        const easeOut = 1 - Math.pow(1 - t, 3);

        group.rotation.x = THREE.MathUtils.lerp(startRotX, targetRotX, easeOut);
        group.rotation.y = THREE.MathUtils.lerp(startRotY, targetRotY, easeOut);
        const hop = Math.abs(Math.sin(t * Math.PI * 1.5)) * (1 - t) * 1.1;
        group.position.y = anchor.y + hop;

        if (t >= 1 && !state.settled) {
          state.settled = true;
          if (isCrit) {
            this.spellDirector.fineParticles.emitBurst(
              group.position,
              28,
              [0xfff3b0, 0xffd166, 0xff9f1c],
              { speedMin: 1.5, speedMax: 4.5, scale: 1.4, life: 0.55 }
            );
          } else if (isFumble) {
            this.spellDirector.fineParticles.emitBurst(
              group.position,
              18,
              [0xff4d6d, 0xc9184a, 0x590d22],
              { speedMin: 1.2, speedMax: 3.2, scale: 1.3, life: 0.45 }
            );
          }
          resolveRoll(targetNumber);
        }

        if (state.age >= state.duration + state.autoRemoveDelay) {
          if (options.autoDispose !== false) {
            dispose();
          }
          return true;
        }
        return false;
      },
    });

    return { mesh: group, targetNumber, promise, dispose };
  }

  update(dt, elapsedSec = 0) {
    const clampedDt = Math.min(0.1, Math.max(0.0001, dt));

    this.tacticalIndicators?.update(clampedDt, elapsedSec);

    if (this._pathGroup.children.length > 0) {
      this._validRibbonMat.opacity = 0.76 + 0.14 * Math.sin(elapsedSec * 5.0);
    }

    this.choreographer.update(clampedDt);
    this.slashRibbons.update(clampedDt);
    this.spellDirector.update(clampedDt);
    this.bossTelegraphs?.update?.(clampedDt);
    this.fishing.update(clampedDt, elapsedSec);

    for (let i = this._activeDice.length - 1; i >= 0; i--) {
      const d = this._activeDice[i];
      d.age += clampedDt;
      const done = d.update(clampedDt, d);
      if (done) {
        this._activeDice.splice(i, 1);
      }
    }
  }

  dispose() {
    this.clearMovementPath3D();
    this.tacticalIndicators?.dispose();
    for (const d of this._activeDice) {
      d.dispose?.();
    }
    this._activeDice.length = 0;

    this.fishing.dispose();
    this.bossTelegraphs?.dispose?.();
    this.choreographer.dispose();
    this.slashRibbons.dispose();
    this.spellDirector.dispose();

    this._pipGeom.dispose();
    this._endFrameGeom.dispose();
    this._capFrameGeom.dispose();
    this._validRibbonMat.dispose();
    this._overRibbonMat.dispose();
    this._validPipMat.dispose();
    this._overPipMat.dispose();
    this.scene.remove(this.root);
  }
}

/**
 * Dyadic-friendly zoom-adaptive orthographic shadow frustum schedule with hysteresis deadband.
 * - Tier 0 (<= 28m): +-42m razor-sharp micro-voxel & close-up exploration frustum (~2.05cm texel @ 4096)
 * - Tier 1 (28m..46m): +-68m district tactical frustum (~3.32cm texel @ 4096)
 * - Tier 2 (46m..66m): +-96m lower Royal Capital bird's-eye frustum (~4.69cm texel @ 4096)
 * - Tier 3 (66m..94m): +-112m Royal Capital skyline panorama frustum (~5.47cm texel @ 4096)
 * - Tier 4 (94m..125m): +-118m full metropolis & grand skyline frustum (~5.76cm texel @ 4096)
 */
const SHADOW_ZOOM_TIERS = Object.freeze([
  Object.freeze({ tier: 0, maxDistance: 28.0, halfExtent: 28.0 }),
  Object.freeze({ tier: 1, maxDistance: 46.0, halfExtent: 46.0 }),
  Object.freeze({ tier: 2, maxDistance: 66.0, halfExtent: 70.0 }),
  Object.freeze({ tier: 3, maxDistance: 94.0, halfExtent: 94.0 }),
  Object.freeze({ tier: 4, maxDistance: Infinity, halfExtent: 118.0 }),
]);
const SHADOW_TIER_HYSTERESIS_M = 1.5;

function stepToward(cur, target, blend, minLinear) {
  const diff = target - cur;
  if (Math.abs(diff) <= 1e-5) return target;
  const mag = Math.max(Math.abs(diff) * blend, minLinear);
  return mag >= Math.abs(diff) ? target : cur + Math.sign(diff) * mag;
}

function distHour(hour, center) {
  const d = Math.abs(hour - center);
  return d > 12 ? 24 - d : d;
}

/**
 * Primary Next-Gen 3D Micro-Voxel PBR Scene Renderer (V14 Natural Physical Key-to-Fill & Distant Horizons 64-Chunk Aerial Perspective).
 * - High Key-to-Fill Physical Stereoscopy (Key:Fill >= 3.8:1 in 'natural_high', >= 4.8:1 in 'cinematic'):
 *   - Restrained AmbientLight (0.15..0.22 daytime) preventing flat whiteout on shaded interiors & back-faces
 *   - Clear Cerulean Sky (#8cb8e8) / Deep Light-Absorbing Dark Rock-Soil (#221c17 in #1e1915..#26201a) HemisphereLight (0.32..0.42)
 *   - High-Elevation (~66 deg) Cool-Blue Rim Sky Bounce Fill DirectionalLight (0.08..0.14) with zero horizontal flat fill
 *   - Strong Warm-Gold Sunlight (#fff0d4, intensity 2.45..2.85) with razor-sharp contact shadow bias (-0.000085) & normalBias (0.014)
 * - Distant Horizons Multi-Chunk Aerial Perspective (16 / 32 / 48 / 64 chunks = 256m..1024m+):
 *   - PerspectiveCamera near = 0.35, far = 2600 (default at 48 chunks, scaling up to 3000+ at 64 chunks)
 *   - View-distance-adaptive Rayleigh FogExp2 (0.00055..0.00075 at 48 chunks) keeping near/midground crisp and veiling
 *     600m..1000m stepped voxel mountains in a clean, translucent pale-cerulean aerial haze.
 */
export class SceneRenderer3D {
  /**
   * @param {HTMLElement | HTMLCanvasElement | { container?: HTMLElement, canvas?: HTMLCanvasElement, highQuality?: boolean }} containerOrOptions
   * @param {object} [extraOptions]
   */
  constructor(containerOrOptions, extraOptions = {}) {
    let container = null;
    let canvas = null;
    let options = { ...extraOptions };

    if (containerOrOptions && typeof containerOrOptions === 'object') {
      if (typeof containerOrOptions.tagName === 'string') {
        if (containerOrOptions.tagName.toUpperCase() === 'CANVAS') {
          canvas = containerOrOptions;
          container = canvas.parentElement;
        } else {
          container = containerOrOptions;
        }
      } else {
        options = { ...containerOrOptions, ...extraOptions };
        container = options.container || null;
        canvas = options.canvas || null;
      }
    }

    this.container = container;
    this.atmosphere = null;

    this.lightingContrastMode = normalizeLightingContrastMode(
      options.lightingContrastMode ?? 'natural_high'
    );
    this.renderDistanceViewMeters = normalizeRenderDistanceViewMeters(
      options.renderDistanceViewMeters ?? options.viewMeters ?? 768
    );
    this.renderDistanceChunks = Math.max(12, Math.round(this.renderDistanceViewMeters / 16));

    const initWidth =
      options.cssWidth ||
      options.width ||
      container?.clientWidth ||
      canvas?.clientWidth ||
      options.renderer?.domElement?.clientWidth ||
      (typeof window !== 'undefined' ? window.innerWidth : 1280) ||
      1280;
    const initHeight =
      options.cssHeight ||
      options.height ||
      container?.clientHeight ||
      canvas?.clientHeight ||
      options.renderer?.domElement?.clientHeight ||
      (typeof window !== 'undefined' ? window.innerHeight : 720) ||
      720;

    // 0. Deterministic GPU RenderBudget (defaults to STANDARD on macOS Retina & standard startup)
    const initialTier = resolveInitialQualityTier(options);
    const initialPreset = getRenderQualityPreset(initialTier);
    this._pixelBudgetOverride =
      typeof options.pixelBudget === 'number' &&
      Number.isFinite(options.pixelBudget) &&
      options.pixelBudget > 0
        ? options.pixelBudget
        : null;
    this.renderBudget = new RenderBudget({
      tier: initialTier,
      pixelBudget: this._pixelBudgetOverride,
      shadowThresholds: options.shadowThresholds,
    });
    this.renderQualityTier = initialTier;
    this.shaderQualityTier = normalizeShaderQualityTier(
      options.shaderQualityTier ?? initialTier
    );
    this.highQuality = Boolean(initialPreset.bloomEnabled);
    this.maxDrawCalls = initialPreset.maxDrawCalls;
    this.maxShadowCalls = initialPreset.maxShadowCalls;
    this.maxTransparentPasses = initialPreset.maxTransparentPasses;
    this._viewportCssWidth = Math.max(1, Math.floor(initWidth));
    this._viewportCssHeight = Math.max(1, Math.floor(initHeight));
    this._lastDevicePixelRatio =
      typeof options.devicePixelRatio === 'number' &&
      Number.isFinite(options.devicePixelRatio) &&
      options.devicePixelRatio > 0
        ? options.devicePixelRatio
        : (typeof window !== 'undefined' && window.devicePixelRatio
            ? window.devicePixelRatio
            : 1);
    this._lastViewportMetrics = null;
    this._createComposerFn =
      typeof options.createComposer === 'function' ? options.createComposer : null;
    this._injectedComposerBundle = null;
    this._shadowSubjectAnchor = new THREE.Vector3();
    this._hasShadowSubjectAnchor = false;
    this._gpuDisposalCounters = {
      shadowMapsDisposed: 0,
      renderTargetsDisposed: 0,
      composersDisposed: 0,
      passesDisposed: 0,
    };

    // 1. WebGLRenderer setup + Software-WebGL (SwiftShader / llvmpipe / Mesa) detection
    const rendererParams = {
      antialias:
        typeof options.antialias === 'boolean' ? options.antialias : initialPreset.antialias,
      powerPreference: 'high-performance',
      stencil: false,
    };
    if (canvas) rendererParams.canvas = canvas;
    if (options.context) rendererParams.context = options.context;

    this.renderer = options.renderer || new THREE.WebGLRenderer(rendererParams);
    this.domElement = this.renderer.domElement;

    let glRendererStr = '';
    try {
      const gl = this.renderer.getContext?.();
      if (gl) {
        const dbgExt = gl.getExtension('WEBGL_debug_renderer_info');
        const unmasked = dbgExt ? gl.getParameter(dbgExt.UNMASKED_RENDERER_WEBGL) : '';
        const baseRenderer = gl.getParameter(gl.RENDERER) || '';
        glRendererStr = `${unmasked || ''} ${baseRenderer || ''}`.trim();
      }
    } catch (_err) {
      glRendererStr = '';
    }
    this.webglRendererString = glRendererStr;
    this.isSoftwareRenderer = /swiftshader|llvmpipe|software|mesa/i.test(glRendererStr);

    // Rolling frame duration EMA (adaptive DPR scaling is owned by PerformanceAndCullingOptimizer3D)
    this._frameDtAvg = 1 / 60;
    this._slowFrameStreak = 0;
    this._fpsWatchdogSteppedDown = false;
    this._lastRenderWallMs = 0;

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this._baseToneMappingExposure =
      typeof options.baseToneMappingExposure === 'number' &&
      Number.isFinite(options.baseToneMappingExposure)
        ? options.baseToneMappingExposure
        : 1.00;
    this.renderer.toneMappingExposure = this._baseToneMappingExposure;

    if (this.renderer.info) {
      this.renderer.info.autoReset = false;
    }

    const maxTexSizeInit = this.renderer.capabilities?.maxTextureSize || 4096;
    const initViewport = this.renderBudget.computeViewport(
      this._viewportCssWidth,
      this._viewportCssHeight,
      this._lastDevicePixelRatio,
      { maxTextureSize: maxTexSizeInit }
    );
    this._lastViewportMetrics = initViewport;

    if (this.renderer.shadowMap) {
      this.renderer.shadowMap.enabled = initViewport.shadowEnabled;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.shadowMap.autoUpdate = initialPreset.shadowUpdatePolicy !== 'dirty';
      this.renderer.shadowMap.needsUpdate = initViewport.shadowEnabled;
    }

    this.renderer.setPixelRatio(initViewport.effectiveDpr);
    this.renderer.setSize(initViewport.cssWidth, initViewport.cssHeight, false);

    if (container && !canvas) {
      this.domElement.style.width = '100%';
      this.domElement.style.height = '100%';
      this.domElement.style.display = 'block';
      this.domElement.style.touchAction = 'none';
      container.appendChild(this.domElement);
    } else if (this.domElement?.style) {
      this.domElement.style.touchAction = 'none';
    }

    // 2. Scene & View-Distance-Adaptive Physical Rayleigh Aerial Perspective
    const initWeatherFogDensity = options.fogDensity ?? 0.00064;
    const initViewFogScale = computeRayleighFogScaleForViewMeters(this.renderDistanceViewMeters);
    const initEffectiveFog = initWeatherFogDensity * initViewFogScale;

    this.scene = new THREE.Scene();
    this.warmLights = new WarmLightPool(this.scene);
    this._cameraUpdateOptions = { deferCameraCommit: false };
    this.scene.background = new THREE.Color(0x6990b7);
    this.scene.fog = new THREE.FogExp2(0x6990b7, initEffectiveFog);
    this._weatherBaseFogDensity = initWeatherFogDensity;
    this._baseFogDensity = initWeatherFogDensity;
    this._lastAppliedFogDensity = initEffectiveFog;
    this._aerialPanoramaStartDist = 40.0;
    this.aerialFogAttenuation = 1.0;
    this.viewDistanceFogScale = initViewFogScale;

    // 3. Miniature Diorama 36 deg Telephoto Perspective Camera (near = 0.35, far = 2600+ for 48/64-chunk LODs)
    this._explicitCameraFarFloor =
      typeof options.cameraFar === 'number' && Number.isFinite(options.cameraFar)
        ? Math.max(2000, options.cameraFar)
        : 0;
    const computedBaseFar = computeBaseCameraFarForViewMeters(this.renderDistanceViewMeters);
    const initCameraFar = Math.max(computedBaseFar, this._explicitCameraFarFloor || 2600);

    this.camera = new THREE.PerspectiveCamera(
      36,
      initWidth / Math.max(1, initHeight),
      0.35,
      initCameraFar
    );
    this._baseCameraFar = initCameraFar;
    this._lastAppliedCameraFar = initCameraFar;
    this.cameraController = new BG3CameraController(
      this.camera,
      this.domElement,
      options.camera || options
    );

    // 4. Physical High Key-to-Fill Lighting Rig (ambientIntensity >= 0.18, Key:Fill ~ 8.5..10.5:1)
    this._baseAmbientIntensity = 0.236;
    this.ambientLight = new THREE.AmbientLight(0x7ba2cc, this._baseAmbientIntensity);
    this.ambient = this.ambientLight;
    this.scene.add(this.ambientLight);

    // Clear cerulean sky (#8cb8e8) + warm ochre-earth ground albedo (#3b2e23) for lower-hemisphere bounce
    this._baseHemiIntensity = 0.25;
    this.hemiLight = new THREE.HemisphereLight(0x8cb8e8, 0x3b2e23, this._baseHemiIntensity);
    this.hemiLight.position.set(0, 48, 0);
    this.scene.add(this.hemiLight);

    // V18 Procedural PMREM Sky-Horizon-Ground High-Dynamic Diffuse Environment Probe (scene.environment)
    this._pmremGenerator = null;
    this._envRenderTarget = null;
    this._hasProceduralEnvironmentProbe = false;
    this._baseEnvironmentIntensity =
      typeof options.environmentIntensity === 'number' && Number.isFinite(options.environmentIntensity)
        ? THREE.MathUtils.clamp(options.environmentIntensity, 0.0, 1.5)
        : 0.48;
    if (options.enableEnvironmentProbe !== false) {
      this._initProceduralEnvironmentProbe(options.environmentPalette);
    }

    this._sunOffset = new THREE.Vector3(25.0, 25.5, 21.0);
    this._sunFocusSmoothed = this.cameraController.currentTarget.clone();

    this._goldenSunColor = new THREE.Color(0xfff0d4);
    this._goldenSunOffset = new THREE.Vector3(25.0, 25.5, 21.0);
    this._goldenHemiSky = new THREE.Color(0x8cb8e8);
    this._goldenHemiGround = new THREE.Color(0x3b2e23);
    this._goldenFogColor = new THREE.Color(0x6990b7);
    this._shaderSunDir = new THREE.Vector3(25.0, 25.5, 21.0).normalize();
    this._shaderSkyBounceColor = new THREE.Color(0x8cb8e8);
    this._shaderGroundBounceColor = new THREE.Color(0x4a3a2c);
    this._warmEarthBounceFloor = new THREE.Color(0x4a3a2c);
    this._shaderHeightFogColor = new THREE.Color(0x7ca8d6);
    this._shaderHeightFogParams = new THREE.Vector4(2.2, 0.036, 0.22, initEffectiveFog);
    this._diurnalDawnMistTint = new THREE.Color(0xebc696);
    this._diurnalNoonMistTint = new THREE.Color(0x7ca8d6);
    this._diurnalDuskMistTint = new THREE.Color(0xe0986c);
    this._diurnalNightMistTint = new THREE.Color(0x273b54);
    this._diurnalScratchTint = new THREE.Color();
    this._diurnalScratchHostileMist = new THREE.Color();
    this._diurnalScratchRimMist = new THREE.Color();
    this._timeOfDayPhaseHint = 'auto';
    this._atmosphericPerspectiveState = {
      regime: 'noon_cerulean',
      dawnWeight: 0.0,
      noonWeight: 1.0,
      duskWeight: 0.0,
      nightWeight: 0.0,
      hostileMiasmaWeight: 0.0,
      valleyBaseYM: 2.2,
      heightFalloffPerM: 0.036,
      heightMistStrength: 0.22,
      hemiWrapStrength: 1.04,
      sunGlintIntensity: 1.10,
      shoreSwashStrength: 1.0,
    };
    this._shaderEnvState = {
      sunDir: this._shaderSunDir,
      sunColor: this._goldenSunColor,
      fogColor: this.scene.fog.color,
      fogDensity: initEffectiveFog,
      skyBounceColor: this._shaderSkyBounceColor,
      groundBounceColor: this._shaderGroundBounceColor,
      hemiWrapStrength: 1.08,
      horizonBounceStrength: 1.05,
      groundBounceStrength: 1.06,
      shadowedAlbedoFloor: 0.22,
      heightFogColor: this._shaderHeightFogColor,
      heightFogParams: this._shaderHeightFogParams,
      sunGlintIntensity: 1.10,
      shoreSwashStrength: 1.0,
    };

    const maxTexSize = this.renderer.capabilities?.maxTextureSize || 4096;
    const shadowMapRes = initViewport.shadowEnabled
      ? Math.min(maxTexSize, initViewport.shadowMapSize || 1024)
      : 0;
    const explicitFixedExtent = options.shadowExtent ?? options.shadowFrustumSize;
    this.adaptiveShadowFrustum =
      options.adaptiveShadowFrustum ?? (explicitFixedExtent === undefined);
    this._fixedShadowHalfExtent = explicitFixedExtent ?? 42.0;
    this.shadowTierIndex = 0;
    this._undergroundThresholdY = -30.0;

    const initTier = this._resolveAdaptiveShadowTier(
      this.cameraController.currentDistance,
      true
    );
    const initViewShadowScale = this._computeViewDistanceShadowScale();
    const shadowHalfExtent = this.adaptiveShadowFrustum
      ? Math.round(initTier.halfExtent * initViewShadowScale * 10) / 10
      : this._fixedShadowHalfExtent;

    this.shadowHalfExtent = shadowHalfExtent;
    this.shadowFrustumSize = shadowHalfExtent;
    this.shadowMapWidth = shadowMapRes;
    this.shadowTexelSize =
      shadowMapRes > 0 ? (shadowHalfExtent * 2.0) / shadowMapRes : shadowHalfExtent * 2.0;
    this._surfaceShadowDistance = this._computeSurfaceShadowStandoff(shadowHalfExtent);
    this._undergroundShadowDistance = 32.0;
    this._isUndergroundShadowMode = false;
    this._baseSunIntensity = 2.42;
    this._savedSurfaceSunIntensity = this._baseSunIntensity;
    this._savedSurfaceSunColor = new THREE.Color(0xfff0d4);
    this._undergroundVaultTint = new THREE.Color(0xe4ecfa);
    this._undergroundLightDir = new THREE.Vector3(8.5, 48.0, 10.5).normalize();
    this._activeSubterraneanStratumIndex = 0;
    this._activeSubterraneanProfile = null;
    this._activeSubterraneanFogDensity = 0.0056;
    this._activeSubterraneanSkylightDir = new THREE.Vector3(0.34, 0.86, 0.38).normalize();
    this._savedPreSubterraneanSurfaceSnapshot = null;

    // Zero-GC scratch vectors for Light-View-Space Texel Grid Quantization
    this._shadowLightDir = new THREE.Vector3();
    this._shadowLightRight = new THREE.Vector3();
    this._shadowLightUp = new THREE.Vector3();
    this._shadowWorldUp = new THREE.Vector3(0, 1, 0);
    this._shadowFallbackUp = new THREE.Vector3(0, 0, 1);
    this._shadowSnappedTarget = new THREE.Vector3();

    // Primary Warm-Gold Sun (#fff0d4, 2.65 in 2.45..2.85) + Knife-Sharp Contact Shadow Bias
    this.sunLight = new THREE.DirectionalLight(0xfff0d4, this._baseSunIntensity);
    this.sunLight.castShadow = shadowMapRes > 0;
    if (shadowMapRes > 0) {
      this.sunLight.shadow.mapSize.set(shadowMapRes, shadowMapRes);
    }
    this.sunLight.shadow.camera.near = 2.5;
    this.sunLight.shadow.camera.far = Math.max(
      268.0,
      Math.round(this._surfaceShadowDistance * 2.02)
    );
    this.sunLight.shadow.camera.left = -shadowHalfExtent;
    this.sunLight.shadow.camera.right = shadowHalfExtent;
    this.sunLight.shadow.camera.top = shadowHalfExtent;
    this.sunLight.shadow.camera.bottom = -shadowHalfExtent;
    this.sunLight.shadow.camera.updateProjectionMatrix();
    this.sunLight.shadow.bias = -0.000085;
    this.sunLight.shadow.normalBias = this.isSoftwareRenderer ? 0.022 : 0.014;
    this._baseShadowRadius = this.isSoftwareRenderer ? 1.15 : 1.28;
    this.sunLight.shadow.radius = this._baseShadowRadius;

    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // High-Elevation (~66 deg) Cool-Blue Rim Sky Bounce Fill Light (0.13)
    this._baseRimIntensity = 0.13;
    this._baseRimPosition = new THREE.Vector3(-14, 46, -15);
    this.rimLight = new THREE.DirectionalLight(0x82b2e6, this._baseRimIntensity);
    this.rimLight.position.copy(this._baseRimPosition);
    this.fillLight = this.rimLight;
    this.scene.add(this.rimLight);

    // V18 Dedicated Non-Shadow-Casting Backlight Cool-Blue Sky Fill DirectionalLight:
    // Tracks the anti-solar low-elevation azimuth (-sunDir.x, +0.24, -sunDir.z) to illuminate
    // backlit cliff risers, canyon steps, and shadowed fortress facades without double shadows.
    this._baseSkyBackFillIntensity = 0.36;
    this._baseSkyBackFillColor = new THREE.Color(0x88b8ec);
    this._skyBackFillScratchColor = new THREE.Color(0x88b8ec);
    this._skyBackFillEclipseTint = new THREE.Color(0xc83244);
    this._skyBackFillDir = new THREE.Vector3(-0.62, 0.24, -0.54).normalize();
    this.skyBackFillLight = new THREE.DirectionalLight(0x88b8ec, this._baseSkyBackFillIntensity);
    this.skyBackFillLight.name = 'sky_backlight_cliff_fill';
    this.skyBackFillLight.castShadow = false;
    this.backFillLight = this.skyBackFillLight;
    this.scene.add(this.skyBackFillLight);
    this.scene.add(this.skyBackFillLight.target);

    // Spatial & Regional Mood Grading state (flicker-free exponential damping + Key:Fill >= 6.0:1 shadow protection)
    this._regionalMoodState = {
      targetHostileWeight: 0.0,
      currentHostileWeight: 0.0,
      profileId: 'atmo_cinder_volcanic_gloom',
      factionId: '',
      landformType: 'plains',
      landformCategory: 'plains',
      targetOceanWeight: 0.0,
      currentOceanWeight: 0.0,
      targetAlpineWeight: 0.0,
      currentAlpineWeight: 0.0,
      targetVolcanoWeight: 0.0,
      currentVolcanoWeight: 0.0,
      isAerialFlight: false,
      aerialAltitudeM: 0.0,
      dampingLambda: 2.68,
      transitionDurationSec: 1.8,
    };
    this._lastCameraJumpProbeXZ = {
      x: this.cameraController.currentTarget.x,
      z: this.cameraController.currentTarget.z,
    };
    this._lastCameraJumpMeters = 0.0;
    this._pendingCameraJumpSnapFrames = 0;
    this._atmoAppliedHostileGloomMix = 0.0;
    this._smoothedCameraFar = initCameraFar;
    this._ungradedBaseline = {
      captured: false,
      sunIntensity: this._baseSunIntensity,
      sunColor: new THREE.Color(0xfff0d4),
      ambientIntensity: this._baseAmbientIntensity,
      ambientColor: new THREE.Color(0x7ba2cc),
      hemiIntensity: this._baseHemiIntensity,
      hemiSkyColor: new THREE.Color(0x8cb8e8),
      hemiGroundColor: new THREE.Color(0x221c17),
      rimIntensity: this._baseRimIntensity,
      rimColor: new THREE.Color(0x82b2e6),
      rimPos: this._baseRimPosition.clone(),
      exposure: this._baseToneMappingExposure,
      fogColor: new THREE.Color(0x6990b7),
      bgColor: new THREE.Color(0x6990b7),
    };
    this._lastGradedApplied = {
      active: false,
      sunIntensity: -1,
      ambientIntensity: -1,
      hemiIntensity: -1,
      rimIntensity: -1,
      exposure: -1,
    };
    this._moodScratchSunColor = new THREE.Color();
    this._moodScratchAmbColor = new THREE.Color();
    this._moodScratchHemiSky = new THREE.Color();
    this._moodScratchHemiGround = new THREE.Color();
    this._moodScratchRimColor = new THREE.Color();
    this._moodScratchFogColor = new THREE.Color();
    this._moodScratchRimPos = new THREE.Vector3();
    this._moodScratchHostileColor = new THREE.Color();

    this._applyStandaloneContrastProfile();
    this.applySpatialMoodGrading(0, true);
    this.updateAerialFogAndCameraFar(0, true);
    this.updateShadowFrustumTracking(true);
    this._updateDiurnalHeightFogAndShaderBounce(true);

    // 5. Post-Processing Pipeline (lazy-allocated only when active tier enables Bloom; zero idle RTs on STANDARD/LOW)
    this.composer = null;
    this.renderPass = null;
    this.bloomPass = null;
    this.outputPass = null;
    if (options.composer) {
      const injectedBundle = {
        composer: options.composer,
        renderPass: options.renderPass || null,
        bloomPass: options.bloomPass || {
          enabled: initialPreset.bloomEnabled,
          threshold: 0.93,
          strength: 0.17,
          radius: 0.34,
          resolution: new THREE.Vector2(
            initViewport.bloomWidth || initViewport.internalWidth,
            initViewport.bloomHeight || initViewport.internalHeight
          ),
        },
        outputPass: options.outputPass || null,
      };
      if (initialPreset.bloomEnabled) {
        this.composer = injectedBundle.composer;
        this.renderPass = injectedBundle.renderPass;
        this.bloomPass = injectedBundle.bloomPass;
        this.outputPass = injectedBundle.outputPass;
      } else {
        this._injectedComposerBundle = injectedBundle;
      }
    }

    if (options.subjectAnchor || options.playerAnchor) {
      this.setShadowSubjectAnchor(options.subjectAnchor || options.playerAnchor);
    }

    // 6. Tactical 3D Overlays, Pooled 22-Spell VFX, Slash Ribbons, Choreographer & Fishing VFX
    this._hitStopRemaining = 0;
    this._traumaBloomKick = 0;

    this.vfx = new VfxSystem3D(this.scene, {
      onCameraTrauma: (amount, opts) => this.addCameraTrauma(amount, opts),
      onHitStop: (durationSec) => this.triggerHitStop(durationSec),
      terrainHeightSampler: options.terrainHeightSampler || null,
    });
    this.tacticalIndicators = this.vfx.tacticalIndicators;
    this.choreographer = this.vfx.choreographer;
    this.slashRibbons = this.vfx.slashRibbons;
    this.fishingVfx = this.vfx.fishing;

    this.raycaster = new THREE.Raycaster();
    this._ndc = new THREE.Vector2();
    this._elapsedSec = 0;

    this.tacticalCombatCamera = new BG3TacticalCombatCameraDirector(
      this,
      this.camera,
      this.cameraController,
      options.tacticalCamera || {}
    );

    // WP-03-09 Camera Collision & Multi-Story Room Cutaway Controller hooks
    this.cameraCollision = null;
    this.cutawayController = null;
    this._lastFrameCameraCommitCount = 0;
    if (options.cameraCollision) {
      this.setCameraCollision(options.cameraCollision);
    }
    if (options.cutawayController) {
      this.setCutawayController(options.cutawayController);
    }

    // Wave 7 Route C flow-map water materials, cascade ribbons & shared height fog state
    this._routeCWaterMaterials = [];
    this._routeCCascades = [];
    this._routeCWaterMeta = new WeakMap();
    this._routeCCascadeMeta = new WeakMap();
    this._routeCWindScratch = { x: 0.25, z: 0.65 };
    this._routeCFallbackFogUniforms = null;
    this._routeCDisposalCounters = {
      waterMaterialsDisposed: 0,
      cascadesDisposed: 0,
    };

    this._syncShaderLightingContrastParams(
      this.lightingContrastMode,
      LIGHTING_CONTRAST_PROFILES[this.lightingContrastMode]
    );
    this.setRenderQualityTier(initialTier, {
      force: true,
      _skipShaderTierSync: options.shaderQualityTier !== undefined,
    });
    this._bindResize();
  }

  /**
   * Generates and assigns a procedural high-dynamic Sky-Horizon-Ground PMREM environment probe
   * (`this.scene.environment`) for 360-degree PBR diffuse & specular IBL in headless/live WebGL2.
   */
  _initProceduralEnvironmentProbe(palette = {}) {
    if (!this.renderer || !this.scene || typeof THREE.PMREMGenerator !== 'function') {
      return false;
    }
    try {
      const gl = this.renderer.getContext?.();
      if (!gl || !this.renderer.capabilities) {
        return false;
      }
      if (!this._pmremGenerator) {
        this._pmremGenerator = new THREE.PMREMGenerator(this.renderer);
        this._pmremGenerator.compileEquirectangularShader?.();
      }
      return this.rebuildProceduralEnvironmentProbe(palette);
    } catch (_err) {
      this._hasProceduralEnvironmentProbe = false;
      return false;
    }
  }

  /**
   * Rebuilds the procedural Sky-Horizon-Ground PMREM environment texture cleanly (disposing any prior RT).
   */
  rebuildProceduralEnvironmentProbe(palette = {}) {
    if (!this._pmremGenerator || !this.scene) return false;
    let probeScene = null;
    try {
      probeScene = buildProceduralSkyHorizonGroundEnvScene(palette);
      const nextTarget = this._pmremGenerator.fromScene(probeScene, 0.045);
      if (this._envRenderTarget && this._envRenderTarget !== nextTarget) {
        this._envRenderTarget.dispose?.();
      }
      this._envRenderTarget = nextTarget;
      this.scene.environment = nextTarget.texture;
      if ('environmentIntensity' in this.scene) {
        this.scene.environmentIntensity = this._baseEnvironmentIntensity;
      }
      this._hasProceduralEnvironmentProbe = Boolean(this.scene.environment);
      return this._hasProceduralEnvironmentProbe;
    } catch (_err) {
      this._hasProceduralEnvironmentProbe = false;
      return false;
    } finally {
      probeScene?.userData?.disposeProbeScene?.();
    }
  }

  /**
   * V18 12-State Otherworld Weather Micro-Voxel Surface Bridge:
   * Synchronizes rain puddle specular ripples (`wetness`), upward-normal snow (`snowAccumulation`),
   * mana-aurora / giant mushroom spore bioluminescence (`manaSporeGlow`), and Demon-King Solar Eclipse
   * crimson atmospheric tint (`eclipseCrimsonTint`), while updating backlight sky-fill & bounce.
   */
  updateWeatherSurfaceUniforms(weatherParams = {}) {
    const snap =
      typeof updateVoxelWeatherShaderUniforms === 'function'
        ? updateVoxelWeatherShaderUniforms(weatherParams)
        : {};
    if (weatherParams && typeof weatherParams.time === 'number' && Number.isFinite(weatherParams.time)) {
      this._elapsedSec = weatherParams.time;
    }
    this._updateDiurnalHeightFogAndShaderBounce(true);
    return snap;
  }

  getWeatherSurfaceUniforms() {
    return typeof getVoxelWeatherShaderUniforms === 'function'
      ? getVoxelWeatherShaderUniforms()
      : {};
  }

  getSubterraneanStratumLightingState() {
    const idx = this._activeSubterraneanStratumIndex || 0;
    const prof = this._activeSubterraneanProfile || null;
    const weatherSnap = this.getWeatherSurfaceUniforms();
    return {
      active: idx > 0,
      mode: idx > 0 ? 'subterranean_stratum' : 'surface_outdoor',
      stratumIndex: idx,
      profileId: prof ? prof.id : 'surface_outdoor_atmosphere',
      nameZh: prof ? prof.nameZh : '地表室外大气天光',
      skylightColorHex: this.sunLight?.color ? '#' + this.sunLight.color.getHexString() : '#fff0d4',
      skylightIntensity: Number((this.sunLight?.intensity ?? 0).toFixed(4)),
      hemiSkyColorHex: this.hemiLight?.color ? '#' + this.hemiLight.color.getHexString() : '#8cb8e8',
      hemiGroundColorHex: this.hemiLight?.groundColor
        ? '#' + this.hemiLight.groundColor.getHexString()
        : '#3b2e23',
      hemiIntensity: Number((this.hemiLight?.intensity ?? 0).toFixed(4)),
      ambientColorHex: this.ambientLight?.color
        ? '#' + this.ambientLight.color.getHexString()
        : '#7ba2cc',
      ambientIntensity: Number((this.ambientLight?.intensity ?? 0).toFixed(4)),
      rimColorHex: this.rimLight?.color ? '#' + this.rimLight.color.getHexString() : '#82b2e6',
      rimIntensity: Number((this.rimLight?.intensity ?? 0).toFixed(4)),
      skyBackFillColorHex: this.skyBackFillLight?.color
        ? '#' + this.skyBackFillLight.color.getHexString()
        : '#88b8ec',
      skyBackFillIntensity: Number((this.skyBackFillLight?.intensity ?? 0).toFixed(4)),
      fogColorHex: this.scene?.fog?.color ? '#' + this.scene.fog.color.getHexString() : '#6990b7',
      backgroundColorHex: this.scene?.background?.isColor
        ? '#' + this.scene.background.getHexString()
        : (prof ? prof.backgroundColorHex : '#6990b7'),
      fogDensity: Number((this.scene?.fog?.density ?? 0).toFixed(6)),
      exposure: Number((this.renderer?.toneMappingExposure ?? 1.06).toFixed(4)),
      keyToFillRatio: Number(this.getKeyToFillRatio().toFixed(3)),
      uSubterraneanWarmHearthBoost: Number(
        (weatherSnap.uSubterraneanWarmHearthBoost ?? 0).toFixed(4)
      ),
      uSubterraneanBiolumRim: Number((weatherSnap.uSubterraneanBiolumRim ?? 0).toFixed(4)),
    };
  }

  _setOutdoorCelestialSkyDomeVisible(visible) {
    const show = Boolean(visible);
    const dome = this.atmosphere?.skyAuroraDome;
    if (dome) {
      if (dome.mesh) dome.mesh.visible = show;
      if (dome.solarDiscGroup) dome.solarDiscGroup.visible = show;
      if (dome._eclipseGroup) dome._eclipseGroup.visible = show;
    }
    if (this.scene && Array.isArray(this.scene.children)) {
      for (let i = 0; i < this.scene.children.length; i++) {
        const ch = this.scene.children[i];
        if (
          ch &&
          (ch.name === 'atmosphere_celestial_sky_aurora_dome' ||
            ch.name === 'atmosphere_micro_voxel_eclipse_corona')
        ) {
          ch.visible = show;
        }
      }
    }
  }

  _enforceActiveSubterraneanStratumLights() {
    const prof = this._activeSubterraneanProfile;
    if (!prof || this._activeSubterraneanStratumIndex <= 0) return;
    this._setOutdoorCelestialSkyDomeVisible(false);
    if (this.sunLight) {
      this.sunLight.color.set(prof.skylightColorHex);
      this.sunLight.intensity = prof.skylightIntensity;
    }
    if (this.hemiLight) {
      this.hemiLight.color.set(prof.hemiSkyColorHex);
      this.hemiLight.groundColor.set(prof.hemiGroundColorHex);
      this.hemiLight.intensity = prof.hemiIntensity;
    }
    if (this.ambientLight) {
      this.ambientLight.color.set(prof.ambientColorHex);
      this.ambientLight.intensity = prof.ambientIntensity;
    }
    if (this.rimLight) {
      this.rimLight.color.set(prof.rimColorHex);
      this.rimLight.intensity = prof.rimIntensity;
      this.rimLight.position.set(prof.rimOffset[0], prof.rimOffset[1], prof.rimOffset[2]);
    }
    if (this.skyBackFillLight) {
      this.skyBackFillLight.color.set(prof.backFillColorHex);
      this.skyBackFillLight.intensity = prof.backFillIntensity;
      this.skyBackFillLight.castShadow = false;
    }
    if (this.scene) {
      if (this.scene.fog) {
        this.scene.fog.color.set(prof.fogColorHex);
        this.scene.fog.density = this._activeSubterraneanFogDensity;
      }
      if (this.scene.background?.isColor) {
        this.scene.background.set(prof.backgroundColorHex);
      } else {
        this.scene.background = new THREE.Color(prof.backgroundColorHex);
      }
    }
    if (this.renderer && typeof this.renderer.toneMappingExposure === 'number') {
      this.renderer.toneMappingExposure = prof.exposure;
    }
  }

  configureSubterraneanStratumLighting(stratumIndex = 0, options = {}) {
    const opts = options && typeof options === 'object' ? options : {};
    const targetIdx = normalizeSubterraneanStratumIndex(stratumIndex);

    if (targetIdx === 0) {
      const wasSubterranean = this._activeSubterraneanStratumIndex > 0;
      const snap = this._savedPreSubterraneanSurfaceSnapshot;
      this._activeSubterraneanStratumIndex = 0;
      this._activeSubterraneanProfile = null;
      this._isUndergroundShadowMode = false;
      this._setOutdoorCelestialSkyDomeVisible(true);

      if (typeof updateVoxelWeatherShaderUniforms === 'function') {
        const restoreWeather = {
          uSubterraneanWarmHearthBoost: 0.0,
          uSubterraneanBiolumRim: 0.0,
        };
        if (snap) {
          restoreWeather.wetness = snap.surfaceWetness;
          restoreWeather.manaSporeRim = snap.manaSporeRim;
        }
        updateVoxelWeatherShaderUniforms(restoreWeather);
      }

      if (snap) {
        this._weatherBaseFogDensity = snap.weatherBaseFogDensity;
        this._baseFogDensity = snap.weatherBaseFogDensity;
        this._sunOffset.copy(snap.sunOffset);
        if (this.sunLight) {
          this.sunLight.intensity = snap.sunIntensity;
          this.sunLight.color.copy(snap.sunColor);
          this._savedSurfaceSunIntensity = snap.sunIntensity;
          this._savedSurfaceSunColor.copy(snap.sunColor);
          if (this._ungradedBaseline) {
            this._ungradedBaseline.sunIntensity = snap.sunIntensity;
            this._ungradedBaseline.sunColor.copy(snap.sunColor);
          }
        }
        if (this.ambientLight) {
          this.ambientLight.intensity = snap.ambientIntensity;
          this.ambientLight.color.copy(snap.ambientColor);
        }
        if (this.hemiLight) {
          this.hemiLight.intensity = snap.hemiIntensity;
          this.hemiLight.color.copy(snap.hemiSkyColor);
          this.hemiLight.groundColor.copy(snap.hemiGroundColor);
        }
        if (this.rimLight) {
          this.rimLight.intensity = snap.rimIntensity;
          this.rimLight.color.copy(snap.rimColor);
          this.rimLight.position.copy(snap.rimPos);
        }
        if (this.skyBackFillLight) {
          this.skyBackFillLight.intensity = snap.skyBackFillIntensity;
          this.skyBackFillLight.color.copy(snap.skyBackFillColor);
        }
        if (this.scene?.fog) {
          this.scene.fog.color.copy(snap.fogColor);
          this.scene.fog.density = snap.effectiveFogDensity;
          this._lastAppliedFogDensity = snap.effectiveFogDensity;
        }
        if (this.scene) {
          if (this.scene.background?.isColor) {
            this.scene.background.copy(snap.bgColor);
          } else if (snap.bgColor?.isColor) {
            this.scene.background = snap.bgColor.clone();
          }
        }
        if (this.renderer && typeof this.renderer.toneMappingExposure === 'number') {
          this.renderer.toneMappingExposure = snap.exposure;
        }
        this._savedPreSubterraneanSurfaceSnapshot = null;
      } else if (wasSubterranean) {
        this._weatherBaseFogDensity = 0.00064;
        this._baseFogDensity = 0.00064;
        this._sunOffset.copy(this._goldenSunOffset);
        this._applyStandaloneContrastProfile();
      }

      if (this._pmremGenerator && opts.rebuildEnvironmentProbe !== false) {
        this.rebuildProceduralEnvironmentProbe(opts.surfaceEnvironmentPalette || {});
      }
      if (typeof VoxelMesherModule.setVoxelLightingAndMaterialParams === 'function') {
        VoxelMesherModule.setVoxelLightingAndMaterialParams({
          hostileSurfaceGloom: this._regionalMoodState?.currentHostileWeight ?? 0.0,
          shadowedAlbedoFloor: 0.22,
        });
      }

      this.applySpatialMoodGrading(0, true);
      this.updateAerialFogAndCameraFar(0, true);
      this.updateShadowFrustumTracking(true);
      this.markShadowsDirty('subterranean_exit');
      this._updateDiurnalHeightFogAndShaderBounce(true);
      updateShaderUniforms(this._elapsedSec, this._shaderEnvState);

      return this.getSubterraneanStratumLightingState();
    }

    if (this._activeSubterraneanStratumIndex === 0 && !this._savedPreSubterraneanSurfaceSnapshot) {
      const curWeather = this.getWeatherSurfaceUniforms();
      this._savedPreSubterraneanSurfaceSnapshot = {
        weatherBaseFogDensity: this._weatherBaseFogDensity,
        effectiveFogDensity: this.scene?.fog?.density ?? 0.00064,
        fogColor: this.scene?.fog?.color ? this.scene.fog.color.clone() : new THREE.Color(0x6990b7),
        bgColor: this.scene?.background?.isColor
          ? this.scene.background.clone()
          : new THREE.Color(0x6990b7),
        sunOffset: this._sunOffset.clone(),
        sunIntensity: this._isUndergroundShadowMode
          ? (this._ungradedBaseline?.sunIntensity || this._savedSurfaceSunIntensity || this._baseSunIntensity)
          : (this.sunLight?.intensity ?? this._baseSunIntensity),
        sunColor: this._isUndergroundShadowMode && this._ungradedBaseline?.sunColor
          ? this._ungradedBaseline.sunColor.clone()
          : (this.sunLight?.color ? this.sunLight.color.clone() : new THREE.Color(0xfff0d4)),
        ambientIntensity: this.ambientLight?.intensity ?? this._baseAmbientIntensity,
        ambientColor: this.ambientLight?.color
          ? this.ambientLight.color.clone()
          : new THREE.Color(0x7ba2cc),
        hemiIntensity: this.hemiLight?.intensity ?? this._baseHemiIntensity,
        hemiSkyColor: this.hemiLight?.color
          ? this.hemiLight.color.clone()
          : new THREE.Color(0x8cb8e8),
        hemiGroundColor: this.hemiLight?.groundColor
          ? this.hemiLight.groundColor.clone()
          : new THREE.Color(0x3b2e23),
        rimIntensity: this.rimLight?.intensity ?? this._baseRimIntensity,
        rimColor: this.rimLight?.color ? this.rimLight.color.clone() : new THREE.Color(0x82b2e6),
        rimPos: this.rimLight?.position
          ? this.rimLight.position.clone()
          : this._baseRimPosition.clone(),
        skyBackFillIntensity: this.skyBackFillLight?.intensity ?? this._baseSkyBackFillIntensity,
        skyBackFillColor: this.skyBackFillLight?.color
          ? this.skyBackFillLight.color.clone()
          : this._baseSkyBackFillColor.clone(),
        exposure: this.renderer?.toneMappingExposure ?? this._baseToneMappingExposure,
        surfaceWetness: Number(curWeather.surfaceWetness ?? 0.0),
        manaSporeRim: Number(curWeather.manaSporeRim ?? 0.0),
      };
    }

    const prof = SUBTERRANEAN_STRATA_LIGHTING_PROFILES[targetIdx];
    const resolvedFogDensity = THREE.MathUtils.clamp(
      typeof opts.fogDensity === 'number' && Number.isFinite(opts.fogDensity)
        ? opts.fogDensity
        : prof.fogDensity,
      0.0045,
      0.0075
    );
    const resolvedWarmHearth =
      typeof opts.warmHearthBoost === 'number' && Number.isFinite(opts.warmHearthBoost)
        ? THREE.MathUtils.clamp(opts.warmHearthBoost, 0.0, 1.5)
        : prof.subterraneanWarmHearthBoost;
    const resolvedBiolumRim =
      typeof opts.biolumRim === 'number' && Number.isFinite(opts.biolumRim)
        ? THREE.MathUtils.clamp(opts.biolumRim, 0.0, 1.5)
        : prof.subterraneanBiolumRim;

    this._activeSubterraneanStratumIndex = targetIdx;
    this._activeSubterraneanProfile = prof;
    this._activeSubterraneanFogDensity = resolvedFogDensity;
    this._activeSubterraneanSkylightDir
      .set(prof.skylightDirection[0], prof.skylightDirection[1], prof.skylightDirection[2])
      .normalize();

    this._enforceActiveSubterraneanStratumLights();
    this._lastAppliedFogDensity = resolvedFogDensity;

    if (this._pmremGenerator && opts.rebuildEnvironmentProbe !== false) {
      this.rebuildProceduralEnvironmentProbe(prof.envProbePalette);
    }

    const baseWetness = this._savedPreSubterraneanSurfaceSnapshot?.surfaceWetness ?? 0.0;
    const effectiveWetness =
      typeof opts.wetness === 'number' && Number.isFinite(opts.wetness)
        ? THREE.MathUtils.clamp(opts.wetness, 0.0, 1.0)
        : Math.max(baseWetness * 0.25, prof.surfaceWetnessFloor || 0.0);

    if (typeof updateVoxelWeatherShaderUniforms === 'function') {
      updateVoxelWeatherShaderUniforms({
        wetness: effectiveWetness,
        uSubterraneanWarmHearthBoost: resolvedWarmHearth,
        uSubterraneanBiolumRim: resolvedBiolumRim,
        uSubterraneanBiolumColor: opts.biolumColor || prof.subterraneanBiolumColorHex,
        uSubterraneanHearthColor: opts.hearthColor || prof.subterraneanHearthColorHex,
      });
    }

    if (typeof VoxelMesherModule.setVoxelLightingAndMaterialParams === 'function') {
      VoxelMesherModule.setVoxelLightingAndMaterialParams({
        hostileSurfaceGloom: 0.0,
        shadowedAlbedoFloor: prof.shadowedAlbedoFloor,
      });
    }

    this.updateAerialFogAndCameraFar(0, true);
    this.updateShadowFrustumTracking(true);
    this.markShadowsDirty('subterranean_enter');
    this._updateDiurnalHeightFogAndShaderBounce(true);
    updateShaderUniforms(this._elapsedSec, this._shaderEnvState);

    return this.getSubterraneanStratumLightingState();
  }

  /**
   * Registers an AtmosphereAndWeather3D controller for bidirectional real-time settings sync.
   */
  attachAtmosphere(atmosphereInstance) {
    this.atmosphere = atmosphereInstance || null;
    return this.atmosphere;
  }

  /**
   * Switches real-time physical lighting contrast mode:
   * - 'soft'         : gentle morning fill
   * - 'natural_high' : default physical high contrast (Key:Fill >= 3.8:1), deep cool shadows
   * - 'cinematic'    : dramatic chiaroscuro (Key:Fill >= 4.8:1)
   */
  setLightingContrastMode(mode) {
    const normMode = normalizeLightingContrastMode(mode);
    this.lightingContrastMode = normMode;
    const profile =
      LIGHTING_CONTRAST_PROFILES[normMode] || LIGHTING_CONTRAST_PROFILES.natural_high;

    if (
      this.atmosphere &&
      typeof this.atmosphere._setLightingContrastModeFromRenderer === 'function'
    ) {
      this.atmosphere._setLightingContrastModeFromRenderer(normMode);
    } else {
      this._applyStandaloneContrastProfile();
    }

    this._syncShaderLightingContrastParams(normMode, profile);
    this.updateShadowFrustumTracking(true);
    return this.getLightingTelemetry();
  }

  getLightingContrastMode() {
    return this.lightingContrastMode;
  }

  _applyStandaloneContrastProfile() {
    const profile =
      LIGHTING_CONTRAST_PROFILES[this.lightingContrastMode] ||
      LIGHTING_CONTRAST_PROFILES.natural_high;
    if (this.sunLight && !this._isUndergroundShadowMode) {
      this.sunLight.intensity = this._baseSunIntensity * profile.sunScale;
      this.sunLight.color.copy(this._goldenSunColor);
      this._savedSurfaceSunIntensity = this.sunLight.intensity;
      this._savedSurfaceSunColor.copy(this._goldenSunColor);
    }
    if (this.ambientLight) {
      this.ambientLight.intensity = this._baseAmbientIntensity * profile.ambientScale;
      this.ambientLight.color.setHex(0x7ba2cc);
    }
    if (this.hemiLight) {
      this.hemiLight.intensity = this._baseHemiIntensity * profile.hemiScale;
      this.hemiLight.color.copy(this._goldenHemiSky);
      this.hemiLight.groundColor.copy(this._goldenHemiGround);
    }
    if (this.rimLight) {
      this.rimLight.intensity = this._baseRimIntensity * profile.rimScale;
      this.rimLight.color.setHex(0x82b2e6);
      if (this._baseRimPosition) {
        this.rimLight.position.copy(this._baseRimPosition);
      }
    }
    if (this.skyBackFillLight) {
      this.skyBackFillLight.intensity =
        this._baseSkyBackFillIntensity * (profile.backFillScale ?? 1.0);
      this.skyBackFillLight.color.copy(this._baseSkyBackFillColor);
      this.skyBackFillLight.castShadow = false;
    }
    if (this.sunLight?.shadow) {
      this.sunLight.shadow.radius = this._baseShadowRadius * profile.shadowRadiusScale;
    }
    if (this.renderer && typeof this.renderer.toneMappingExposure === 'number') {
      this.renderer.toneMappingExposure = THREE.MathUtils.clamp(
        this._baseToneMappingExposure + profile.exposureDelta,
        0.90,
        1.10
      );
    }
    this._captureUngradedBaseline(true);
    if (this._regionalMoodState) {
      this.applySpatialMoodGrading(0, true);
    }
  }

  _captureUngradedBaseline(force = false) {
    if (!this._ungradedBaseline) return;
    const base = this._ungradedBaseline;
    if (this.atmosphere && this._atmoPeacefulBaseline?.valid) {
      const pb = this._atmoPeacefulBaseline;
      base.sunIntensity = pb.sunIntensity;
      base.sunColor.copy(pb.sunColor);
      base.ambientIntensity = pb.ambientIntensity;
      base.ambientColor.copy(pb.ambientColor);
      base.hemiIntensity = pb.hemiIntensity;
      base.hemiSkyColor.copy(pb.hemiSkyColor);
      base.hemiGroundColor.copy(pb.hemiGroundColor);
      base.rimIntensity = pb.rimIntensity;
      base.rimColor.copy(pb.rimColor);
      base.rimPos.copy(pb.rimPos);
      base.exposure = pb.exposure;
      base.fogColor.copy(pb.fogColor);
      base.bgColor.copy(pb.fogColor);
      base.captured = true;
      return;
    }
    const last = this._lastGradedApplied;
    const approxEq = (a, b) => Math.abs((a ?? 0) - (b ?? 0)) <= 1e-4;

    if (
      force ||
      !base.captured ||
      !last.active ||
      (this.sunLight && !this._isUndergroundShadowMode && !approxEq(this.sunLight.intensity, last.sunIntensity))
    ) {
      if (this.sunLight && !this._isUndergroundShadowMode) {
        base.sunIntensity = this.sunLight.intensity;
        base.sunColor.copy(this.sunLight.color);
      }
    }
    if (
      force ||
      !base.captured ||
      !last.active ||
      (this.ambientLight && !approxEq(this.ambientLight.intensity, last.ambientIntensity))
    ) {
      if (this.ambientLight) {
        base.ambientIntensity = this.ambientLight.intensity;
        base.ambientColor.copy(this.ambientLight.color);
      }
    }
    if (
      force ||
      !base.captured ||
      !last.active ||
      (this.hemiLight && !approxEq(this.hemiLight.intensity, last.hemiIntensity))
    ) {
      if (this.hemiLight) {
        base.hemiIntensity = this.hemiLight.intensity;
        base.hemiSkyColor.copy(this.hemiLight.color);
        base.hemiGroundColor.copy(this.hemiLight.groundColor);
      }
    }
    if (
      force ||
      !base.captured ||
      !last.active ||
      (this.rimLight && !approxEq(this.rimLight.intensity, last.rimIntensity))
    ) {
      if (this.rimLight) {
        base.rimIntensity = this.rimLight.intensity;
        base.rimColor.copy(this.rimLight.color);
        base.rimPos.copy(this.rimLight.position);
      }
    }
    if (
      force ||
      !base.captured ||
      !last.active ||
      (this.renderer &&
        typeof this.renderer.toneMappingExposure === 'number' &&
        !approxEq(this.renderer.toneMappingExposure, last.exposure))
    ) {
      if (this.renderer && typeof this.renderer.toneMappingExposure === 'number') {
        base.exposure = this.renderer.toneMappingExposure;
      }
    }
    if (this.scene?.fog?.color) {
      if (force || !base.captured || !last.active) {
        base.fogColor.copy(this.scene.fog.color);
      }
    }
    if (this.scene?.background?.isColor) {
      if (force || !base.captured || !last.active) {
        base.bgColor.copy(this.scene.background);
      }
    }
    base.captured = true;
  }

  /**
   * Configures smooth flicker-free regional & landform spatial mood grading:
   * - Peaceful plains, royal capitals, ocean bays & plateaus maintain crisp, bright natural sunlight
   *   (with subtle cerulean marine diffuse bounce on coasts and high-altitude clarity on snow plateaus).
   * - Entering the 5 Hostile Dark Faction Domains (hostileWeight -> 1.0) smoothly depresses
   *   toneMappingExposure from 1.06 down to 0.78..0.85 somber chiaroscuro while boosting
   *   cold-iron-cyan / volcanic-blood-flame side-back contour rimLight and strictly preserving
   *   Key:Fill >= 6.0:1 deep dark shadow faces without flat gray washout.
   */
  setRegionalMoodGrading(config = {}, extraOptions = {}) {
    if (!this._regionalMoodState) return this.getRegionalMoodGrading();
    const st = this._regionalMoodState;
    const cfg =
      typeof config === 'string'
        ? { profileId: config, hostileWeight: extraOptions?.hostileWeight ?? extraOptions?.weight ?? 1.0 }
        : config && typeof config === 'object'
          ? config
          : {};

    let jumpedOverThreshold = false;
    const focusProbe = cfg.focusPos ?? cfg.position ?? extraOptions?.focusPos ?? null;
    if (focusProbe && typeof focusProbe.x === 'number' && typeof focusProbe.z === 'number') {
      if (Number.isFinite(this._lastCameraJumpProbeXZ?.x) && Number.isFinite(this._lastCameraJumpProbeXZ?.z)) {
        const d = Math.hypot(
          focusProbe.x - this._lastCameraJumpProbeXZ.x,
          focusProbe.z - this._lastCameraJumpProbeXZ.z
        );
        this._lastCameraJumpMeters = d;
        if (d > TELEPORT_MOOD_SNAP_DISTANCE_M) {
          jumpedOverThreshold = true;
        }
      }
      this._lastCameraJumpProbeXZ.x = focusProbe.x;
      this._lastCameraJumpProbeXZ.z = focusProbe.z;
    }

    const rawPrimary = cfg.profileId ?? cfg.atmosphereProfileId ?? cfg.id ?? '';
    const rawFaction = cfg.factionId ?? cfg.domainId ?? extraOptions?.factionId ?? '';
    const hasProfileOrFaction = Boolean(String(rawPrimary || rawFaction).trim());

    const incomingWeight =
      typeof cfg.hostileWeight === 'number' && Number.isFinite(cfg.hostileWeight)
        ? cfg.hostileWeight
        : typeof cfg.weight === 'number' && Number.isFinite(cfg.weight)
          ? cfg.weight
          : hasProfileOrFaction && String(rawPrimary).toLowerCase() !== 'none'
            ? 1.0
            : undefined;

    if (typeof incomingWeight === 'number') {
      st.targetHostileWeight = THREE.MathUtils.clamp(incomingWeight, 0.0, 1.0);
    }
    if (String(rawPrimary).toLowerCase().trim() === 'none' && incomingWeight === undefined) {
      st.targetHostileWeight = 0.0;
    }

    if (hasProfileOrFaction && String(rawPrimary).toLowerCase().trim() !== 'none') {
      const resolved = resolveHostileMoodProfile(rawPrimary || rawFaction, rawFaction);
      st.profileId = resolved.profileId;
      st.factionId = resolved.factionId;
    }

    if (typeof cfg.landformType === 'string') {
      st.landformType = cfg.landformType.trim() || 'plains';
      st.landformCategory = normalizeLandformMoodCategory(st.landformType);
    }
    st.targetOceanWeight = st.landformCategory === 'ocean_coast' ? 1.0 : 0.0;
    st.targetAlpineWeight = st.landformCategory === 'alpine_plateau' ? 1.0 : 0.0;
    st.targetVolcanoWeight = st.landformCategory === 'volcanic_caldera' ? 1.0 : 0.0;

    if (typeof cfg.isAerialFlight === 'boolean') {
      st.isAerialFlight = cfg.isAerialFlight;
    }
    if (typeof cfg.aerialAltitudeM === 'number' && Number.isFinite(cfg.aerialAltitudeM)) {
      st.aerialAltitudeM = Math.max(0.0, cfg.aerialAltitudeM);
    }

    const immediate =
      Boolean(cfg.immediate ?? extraOptions?.immediate ?? jumpedOverThreshold) ||
      this._pendingCameraJumpSnapFrames > 0;
    if (this._pendingCameraJumpSnapFrames > 0) {
      this._pendingCameraJumpSnapFrames = Math.max(0, this._pendingCameraJumpSnapFrames - 1);
    }

    if (jumpedOverThreshold && this.atmosphere?.notifyCameraTeleportSnap) {
      this.atmosphere.notifyCameraTeleportSnap(focusProbe);
    }

    this.applySpatialMoodGrading(immediate ? 0 : 1 / 60, immediate);
    this.updateAerialFogAndCameraFar(immediate ? 0 : 1 / 60, immediate);
    return this.getRegionalMoodGrading();
  }

  /**
   * Explicitly toggles or updates high-altitude Royal Griffon / mountain-sea aerial panorama mode,
   * smoothly ensuring camera.far covers >= 3800m so +/-1250m cities and coastlines never clip.
   */
  setAerialFlightPanorama({ active = false, altitudeM = 0, immediate = false } = {}) {
    if (this._regionalMoodState) {
      this._regionalMoodState.isAerialFlight = Boolean(active);
      if (typeof altitudeM === 'number' && Number.isFinite(altitudeM)) {
        this._regionalMoodState.aerialAltitudeM = Math.max(0.0, altitudeM);
      }
    }
    this.updateAerialFogAndCameraFar(immediate ? 0 : 1 / 60, Boolean(immediate));
    return {
      isAerialFlight: Boolean(this._regionalMoodState?.isAerialFlight),
      aerialAltitudeM: this._regionalMoodState?.aerialAltitudeM ?? 0,
      cameraFar: this.camera?.far ?? 3800,
    };
  }

  getRegionalMoodGrading() {
    const st = this._regionalMoodState;
    const hostileProf = resolveHostileMoodProfile(st?.profileId || st?.factionId, st?.factionId);
    return {
      hostileWeight: Number((st?.currentHostileWeight ?? 0).toFixed(4)),
      targetHostileWeight: Number((st?.targetHostileWeight ?? 0).toFixed(4)),
      profileId: hostileProf.profileId,
      atmosphereProfileId: hostileProf.atmosphereProfileId,
      factionId: hostileProf.factionId,
      landformType: st?.landformType || 'plains',
      landformCategory: st?.landformCategory || 'plains',
      oceanWeight: Number((st?.currentOceanWeight ?? 0).toFixed(4)),
      alpineWeight: Number((st?.currentAlpineWeight ?? 0).toFixed(4)),
      volcanoWeight: Number((st?.currentVolcanoWeight ?? 0).toFixed(4)),
      isAerialFlight: Boolean(st?.isAerialFlight),
      aerialAltitudeM: Number((st?.aerialAltitudeM ?? 0).toFixed(2)),
      exposure: Number((this.renderer?.toneMappingExposure ?? 1.06).toFixed(4)),
      keyToFillRatio: Number(this.getKeyToFillRatio().toFixed(3)),
      rimIntensity: Number((this.rimLight?.intensity ?? 0.11).toFixed(4)),
      rimColorHex: this.rimLight?.color ? `#${this.rimLight.color.getHexString()}` : '#82b2e6',
      cameraFar: this.camera?.far ?? 3800,
      lastCameraJumpMeters: Number((this._lastCameraJumpMeters ?? 0).toFixed(2)),
    };
  }

  /**
   * Applies 1.8s damped spatial & regional mood grading (or instant snap on immediate / >120m jump)
   * without compounding across frames or double-crushing sunlight when AtmosphereAndWeather3D is active,
   * strictly enforcing Key:Fill >= 6.5:1 in all 5 hostile dark domains.
   */
  applySpatialMoodGrading(dtOrOptions = 1 / 60, immediateFlag = false, snapshot = true) {
    if (!this._regionalMoodState || !this._ungradedBaseline) return snapshot ? this.getRegionalMoodGrading() : undefined;
    if (this._activeSubterraneanStratumIndex > 0 && this._activeSubterraneanProfile) {
      this._enforceActiveSubterraneanStratumLights();
      return snapshot ? this.getRegionalMoodGrading() : undefined;
    }
    let dt = 1 / 60;
    let immediate = Boolean(immediateFlag);
    if (dtOrOptions && typeof dtOrOptions === 'object') {
      return this.setRegionalMoodGrading(dtOrOptions);
    }
    if (typeof dtOrOptions === 'number' && Number.isFinite(dtOrOptions)) {
      dt = Math.max(0.0, Math.min(0.25, dtOrOptions));
    }

    this._captureUngradedBaseline(false);

    const st = this._regionalMoodState;
    const lambda = st.dampingLambda || 2.68;
    const minLinear = (dt / (st.transitionDurationSec || 1.8)) * 0.24;
    const blend = 1 - Math.exp(-lambda * dt);

    if (immediate || dt <= 0) {
      st.currentHostileWeight = st.targetHostileWeight;
      st.currentOceanWeight = st.targetOceanWeight;
      st.currentAlpineWeight = st.targetAlpineWeight;
      st.currentVolcanoWeight = st.targetVolcanoWeight;
    } else {
      st.currentHostileWeight = stepToward(st.currentHostileWeight, st.targetHostileWeight, blend, minLinear);
      st.currentOceanWeight = stepToward(st.currentOceanWeight, st.targetOceanWeight, blend, minLinear);
      st.currentAlpineWeight = stepToward(st.currentAlpineWeight, st.targetAlpineWeight, blend, minLinear);
      st.currentVolcanoWeight = stepToward(st.currentVolcanoWeight, st.targetVolcanoWeight, blend, minLinear);
    }

    const hw = THREE.MathUtils.clamp(st.currentHostileWeight, 0.0, 1.0);
    const ow = THREE.MathUtils.clamp(st.currentOceanWeight, 0.0, 1.0);
    const aw = THREE.MathUtils.clamp(st.currentAlpineWeight, 0.0, 1.0);
    const vw = THREE.MathUtils.clamp(st.currentVolcanoWeight, 0.0, 1.0);

    const base = this._ungradedBaseline;
    const oceanP = PEACEFUL_LANDFORM_MOOD_PRESETS.ocean_coast;
    const alpineP = PEACEFUL_LANDFORM_MOOD_PRESETS.alpine_plateau;
    const volcanoP = PEACEFUL_LANDFORM_MOOD_PRESETS.volcanic_caldera;
    const hostileP = resolveHostileMoodProfile(st.profileId || st.factionId, st.factionId);

    const atmoRegW = this.atmosphere
      ? THREE.MathUtils.clamp(Number(this._atmoAppliedRegionalWeight ?? this._atmoAppliedHostileGloomMix ?? 0), 0.0, 1.0)
      : 0.0;
    const effHw = Math.max(hw, atmoRegW);

    // 1. Peaceful landform scales & color tints (smoothly suppressed to 0 inside hostile dark domains)
    const peacefulGate = 1.0 - effHw;
    const effOw = ow * peacefulGate;
    const effAw = aw * peacefulGate;
    const effVw = vw * peacefulGate;

    const landSunScale =
      1.0 +
      effOw * (oceanP.sunScale - 1.0) +
      effAw * (alpineP.sunScale - 1.0) +
      effVw * (volcanoP.sunScale - 1.0);
    const landAmbScale =
      1.0 +
      effOw * (oceanP.ambientScale - 1.0) +
      effAw * (alpineP.ambientScale - 1.0) +
      effVw * (volcanoP.ambientScale - 1.0);
    const landHemiScale =
      1.0 +
      effOw * (oceanP.hemiScale - 1.0) +
      effAw * (alpineP.hemiScale - 1.0) +
      effVw * (volcanoP.hemiScale - 1.0);
    const landRimScale =
      1.0 +
      effOw * (oceanP.rimScale - 1.0) +
      effAw * (alpineP.rimScale - 1.0) +
      effVw * (volcanoP.rimScale - 1.0);

    const sunColor = this._moodScratchSunColor.copy(base.sunColor);
    if (effOw > 1e-3) {
      this._moodScratchHostileColor.set(oceanP.sunTintHex);
      sunColor.lerp(this._moodScratchHostileColor, effOw * oceanP.sunTintMix);
    }
    if (effAw > 1e-3) {
      this._moodScratchHostileColor.set(alpineP.sunTintHex);
      sunColor.lerp(this._moodScratchHostileColor, effAw * alpineP.sunTintMix);
    }
    if (effVw > 1e-3) {
      this._moodScratchHostileColor.set(volcanoP.sunTintHex);
      sunColor.lerp(this._moodScratchHostileColor, effVw * volcanoP.sunTintMix);
    }

    const ambColor = this._moodScratchAmbColor.copy(base.ambientColor);
    if (effOw > 1e-3) {
      this._moodScratchHostileColor.set(oceanP.ambientTintHex);
      ambColor.lerp(this._moodScratchHostileColor, effOw * oceanP.ambientTintMix);
    }
    if (effAw > 1e-3) {
      this._moodScratchHostileColor.set(alpineP.ambientTintHex);
      ambColor.lerp(this._moodScratchHostileColor, effAw * alpineP.ambientTintMix);
    }
    if (effVw > 1e-3) {
      this._moodScratchHostileColor.set(volcanoP.ambientTintHex);
      ambColor.lerp(this._moodScratchHostileColor, effVw * volcanoP.ambientTintMix);
    }

    const hemiSky = this._moodScratchHemiSky.copy(base.hemiSkyColor);
    const hemiGround = this._moodScratchHemiGround.copy(base.hemiGroundColor);
    if (effOw > 1e-3) {
      this._moodScratchHostileColor.set(oceanP.hemiSkyTintHex);
      hemiSky.lerp(this._moodScratchHostileColor, effOw * oceanP.hemiSkyMix);
      this._moodScratchHostileColor.set(oceanP.hemiGroundTintHex);
      hemiGround.lerp(this._moodScratchHostileColor, effOw * oceanP.hemiGroundMix);
    }
    if (effAw > 1e-3) {
      this._moodScratchHostileColor.set(alpineP.hemiSkyTintHex);
      hemiSky.lerp(this._moodScratchHostileColor, effAw * alpineP.hemiSkyMix);
      this._moodScratchHostileColor.set(alpineP.hemiGroundTintHex);
      hemiGround.lerp(this._moodScratchHostileColor, effAw * alpineP.hemiGroundMix);
    }
    if (effVw > 1e-3) {
      this._moodScratchHostileColor.set(volcanoP.hemiSkyTintHex);
      hemiSky.lerp(this._moodScratchHostileColor, effVw * volcanoP.hemiSkyMix);
      this._moodScratchHostileColor.set(volcanoP.hemiGroundTintHex);
      hemiGround.lerp(this._moodScratchHostileColor, effVw * volcanoP.hemiGroundMix);
    }

    const rimColor = this._moodScratchRimColor.copy(base.rimColor);
    if (effOw > 1e-3) {
      this._moodScratchHostileColor.set(oceanP.rimTintHex);
      rimColor.lerp(this._moodScratchHostileColor, effOw * oceanP.rimTintMix);
    }
    if (effAw > 1e-3) {
      this._moodScratchHostileColor.set(alpineP.rimTintHex);
      rimColor.lerp(this._moodScratchHostileColor, effAw * alpineP.rimTintMix);
    }
    if (effVw > 1e-3) {
      this._moodScratchHostileColor.set(volcanoP.rimTintHex);
      rimColor.lerp(this._moodScratchHostileColor, effVw * volcanoP.rimTintMix);
    }

    let gradedSunI = base.sunIntensity * landSunScale;
    let gradedAmbI = base.ambientIntensity * landAmbScale;
    let gradedHemiI = base.hemiIntensity * landHemiScale;
    let gradedRimI = base.rimIntensity * landRimScale;
    const rimPos = this._moodScratchRimPos.copy(base.rimPos);

    const atmoHostileMix = this.atmosphere
      ? THREE.MathUtils.clamp(Number(this._atmoAppliedHostileGloomMix || 0), 0.0, 1.0)
      : 0.0;

    // 2. Hostile Dark Faction Chiaroscuro Layer (Golden Interval: sun 1.55..1.85, amb/hemi 0.20..0.28, rim 0.55..0.75, exp 0.88..0.94, Key:Fill 7.5..10.5:1)
    if (effHw > 1e-4) {
      gradedSunI = THREE.MathUtils.lerp(gradedSunI, hostileP.sunTargetIntensity, effHw);
      gradedAmbI = THREE.MathUtils.lerp(gradedAmbI, hostileP.ambientTargetIntensity, effHw);
      gradedHemiI = THREE.MathUtils.lerp(gradedHemiI, hostileP.hemiTargetIntensity, effHw);
      gradedRimI = THREE.MathUtils.lerp(gradedRimI, hostileP.rimIntensity, effHw);

      this._moodScratchHostileColor.set(hostileP.sunTintHex);
      sunColor.lerp(this._moodScratchHostileColor, effHw * 0.92);

      this._moodScratchHostileColor.set(hostileP.ambientTintHex);
      ambColor.lerp(this._moodScratchHostileColor, effHw * 0.92);

      this._moodScratchHostileColor.set(hostileP.hemiSkyTintHex);
      hemiSky.lerp(this._moodScratchHostileColor, effHw * 0.90);

      this._moodScratchHostileColor.set(hostileP.hemiGroundTintHex);
      hemiGround.lerp(this._moodScratchHostileColor, effHw * 0.90);

      this._moodScratchHostileColor.set(hostileP.rimColorHex);
      rimColor.lerp(this._moodScratchHostileColor, effHw * 0.95);

      const ro = hostileP.rimOffset;
      rimPos.set(
        THREE.MathUtils.lerp(base.rimPos.x, ro[0], effHw),
        THREE.MathUtils.lerp(base.rimPos.y, ro[1], effHw),
        THREE.MathUtils.lerp(base.rimPos.z, ro[2], effHw)
      );
    }

    // 3. Enforce golden dark-fantasy Key:Fill window [7.5:1, 10.5:1] while guaranteeing ambientIntensity >= 0.18
    if (!this._isUndergroundShadowMode && effHw > 1e-3 && gradedSunI > 0.05) {
      const peacefulKey = base.sunIntensity + 0.55 * base.rimIntensity;
      const peacefulFill = Math.max(1e-4, base.ambientIntensity + 0.20 * base.hemiIntensity);
      const peacefulRatio = peacefulKey / peacefulFill;
      const minRequiredRatio = THREE.MathUtils.lerp(
        Math.min(peacefulRatio, 7.5),
        hostileP.minKeyToFill || 7.6,
        effHw
      );
      const maxAllowedRatio = THREE.MathUtils.lerp(
        Math.max(peacefulRatio, 10.8),
        hostileP.maxKeyToFill || 10.4,
        effHw
      );
      const currentKeyNum = gradedSunI + 0.55 * gradedRimI;
      const currentFillDenom = gradedAmbI + 0.20 * gradedHemiI;
      const minAllowedFill = currentKeyNum / Math.max(1.0, maxAllowedRatio);
      const maxAllowedFill = currentKeyNum / Math.max(1.0, minRequiredRatio);
      if (currentFillDenom < minAllowedFill && currentFillDenom > 1e-5) {
        const boost = minAllowedFill / currentFillDenom;
        gradedAmbI *= boost;
        gradedHemiI *= boost;
      } else if (currentFillDenom > maxAllowedFill && currentFillDenom > 1e-5) {
        const shrink = maxAllowedFill / currentFillDenom;
        gradedAmbI = Math.max(0.185, gradedAmbI * shrink);
        gradedHemiI = Math.max(0.20, gradedHemiI * shrink);
      }
    }

    // 4. Smoothly grade ACESFilmic toneMappingExposure into 0.88..0.94 in hostile domains
    const landExpDelta =
      effOw * (oceanP.exposureTarget - 1.06) +
      effAw * (alpineP.exposureTarget - 1.06) +
      effVw * (volcanoP.exposureTarget - 1.06);
    const rawBaseExp = base.exposure;
    const peacefulExp =
      this.atmosphere && rawBaseExp < 1.04
        ? THREE.MathUtils.clamp(rawBaseExp * (1.00 / 0.96) + landExpDelta, 0.90, 1.04)
        : THREE.MathUtils.clamp(Math.max(0.95, rawBaseExp) + landExpDelta, 0.92, 1.09);
    const hostileTargetExp = THREE.MathUtils.clamp(hostileP.targetExposure, 0.88, 0.94);
    const gradedExposure = THREE.MathUtils.lerp(
      peacefulExp,
      Math.min(peacefulExp, hostileTargetExp),
      effHw
    );

    // 5. Commit graded values & synchronize global voxel hostileSurfaceGloom uniform
    if (this.sunLight && !this._isUndergroundShadowMode) {
      this.sunLight.intensity = gradedSunI;
      this.sunLight.color.copy(sunColor);
      this._savedSurfaceSunIntensity = gradedSunI;
      this._savedSurfaceSunColor.copy(sunColor);
    }
    if (this.ambientLight) {
      this.ambientLight.intensity = gradedAmbI;
      this.ambientLight.color.copy(ambColor);
    }
    if (this.hemiLight) {
      this.hemiLight.intensity = gradedHemiI;
      this.hemiLight.color.copy(hemiSky);
      this.hemiLight.groundColor.copy(hemiGround);
    }
    if (this.rimLight) {
      this.rimLight.intensity = gradedRimI;
      this.rimLight.color.copy(rimColor);
      this.rimLight.position.copy(rimPos);
    }
    if (this.renderer && typeof this.renderer.toneMappingExposure === 'number') {
      this.renderer.toneMappingExposure = gradedExposure;
    }
    this._shaderEnvState.hostileSurfaceGloom = Math.max(hw, atmoHostileMix);

    if (this.scene?.fog?.color && (!this.atmosphere || atmoHostileMix <= 0.01)) {
      const fogCol = this._moodScratchFogColor.copy(base.fogColor);
      if (effOw > 1e-3) {
        this._moodScratchHostileColor.set(oceanP.fogTintHex);
        fogCol.lerp(this._moodScratchHostileColor, effOw * oceanP.fogTintMix);
      }
      if (effAw > 1e-3) {
        this._moodScratchHostileColor.set(alpineP.fogTintHex);
        fogCol.lerp(this._moodScratchHostileColor, effAw * alpineP.fogTintMix);
      }
      if (effVw > 1e-3) {
        this._moodScratchHostileColor.set(volcanoP.fogTintHex);
        fogCol.lerp(this._moodScratchHostileColor, effVw * volcanoP.fogTintMix);
      }
      if (effHw > 1e-3) {
        this._moodScratchHostileColor.set(hostileP.fogTintHex);
        fogCol.lerp(this._moodScratchHostileColor, effHw * hostileP.fogTintStrength);
      }
      this.scene.fog.color.copy(fogCol);
      if (this.scene.background?.isColor) {
        this.scene.background.copy(fogCol);
      }
    }

    this._lastGradedApplied.active = true;
    this._lastGradedApplied.sunIntensity = this.sunLight?.intensity ?? gradedSunI;
    this._lastGradedApplied.ambientIntensity = this.ambientLight?.intensity ?? gradedAmbI;
    this._lastGradedApplied.hemiIntensity = this.hemiLight?.intensity ?? gradedHemiI;
    this._lastGradedApplied.rimIntensity = this.rimLight?.intensity ?? gradedRimI;
    this._lastGradedApplied.exposure = gradedExposure;

    // The main frame commits once after camera, fog and sun tracking have settled.
    if (!snapshot) return;
    this._updateDiurnalHeightFogAndShaderBounce(true);
    return this.getRegionalMoodGrading();
  }

  /**
   * Defensively forwards lighting contrast & view distance parameters to VoxelMesherAndShaders
   * (if setVoxelLightingAndMaterialParams is exported) and optional custom shader material uniforms.
   */
  _syncShaderLightingContrastParams(mode, profileInput) {
    const profile =
      profileInput ||
      LIGHTING_CONTRAST_PROFILES[mode] ||
      LIGHTING_CONTRAST_PROFILES.natural_high;

    try {
      if (typeof VoxelMesherModule.setVoxelLightingAndMaterialParams === 'function') {
        VoxelMesherModule.setVoxelLightingAndMaterialParams({
          contrastMode: profile.id,
          mode: profile.id,
          modeIndex: profile.modeIndex,
          aoStrength: profile.shaderAoStrength,
          shadowContrast: profile.shaderShadowContrast,
          cavityDarkening: profile.shaderCavityDarkening,
          keyToFillTarget: profile.targetKeyToFill,
          viewDistanceMeters: this.renderDistanceViewMeters,
          fogDensity: this.scene?.fog?.density ?? 0.00064,
        });
      }
    } catch (_err) {
      // Defensive optional linkage: ignore signature mismatches across independent shader builds
    }

    if (!this.scene || typeof this.scene.traverse !== 'function') return;
    try {
      const seenMats = new Set();
      this.scene.traverse((obj) => {
        if (!obj || !obj.material) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (let i = 0; i < mats.length; i++) {
          const mat = mats[i];
          if (!mat || seenMats.has(mat)) continue;
          seenMats.add(mat);
          const uBag =
            mat.userData?.voxelUniforms ||
            mat.userData?.shader?.uniforms ||
            mat.uniforms ||
            null;
          if (!uBag) continue;
          if (uBag.uContrastMode && typeof uBag.uContrastMode.value === 'number') {
            uBag.uContrastMode.value = profile.modeIndex;
          }
          if (uBag.uAoStrength && typeof uBag.uAoStrength.value === 'number') {
            uBag.uAoStrength.value = profile.shaderAoStrength;
          }
          if (uBag.uShadowContrast && typeof uBag.uShadowContrast.value === 'number') {
            uBag.uShadowContrast.value = profile.shaderShadowContrast;
          }
          if (uBag.uCavityDarkening && typeof uBag.uCavityDarkening.value === 'number') {
            uBag.uCavityDarkening.value = profile.shaderCavityDarkening;
          }
        }
      });
    } catch (_err) {
      // Defensive scene traversal guard
    }
  }

  /**
   * Real-time Distant Horizons render distance updater (16 / 32 / 48 / 64 chunks = 256m..1024m+).
   * Synchronizes camera.far, Rayleigh aerial perspective fog density, sky dome radius & shadow frustum coverage.
   */
  setRenderDistanceViewMeters(viewMeters) {
    const meters = normalizeRenderDistanceViewMeters(viewMeters);
    this.renderDistanceViewMeters = meters;
    this.renderDistanceChunks = Math.max(12, Math.round(meters / 16));
    this._baseCameraFar = Math.max(
      computeBaseCameraFarForViewMeters(meters),
      this._explicitCameraFarFloor
    );

    this.updateAerialFogAndCameraFar();
    this.updateShadowFrustumTracking(true);

    if (
      this.atmosphere &&
      typeof this.atmosphere._setRenderDistanceFromRenderer === 'function'
    ) {
      this.atmosphere._setRenderDistanceFromRenderer(meters);
    }

    this._syncShaderLightingContrastParams(
      this.lightingContrastMode,
      LIGHTING_CONTRAST_PROFILES[this.lightingContrastMode]
    );

    if (this.scene?.fog) {
      this._shaderEnvState.fogColor = this.scene.fog.color;
      this._shaderEnvState.fogDensity = this.scene.fog.density;
      updateShaderUniforms(this._elapsedSec, this._shaderEnvState);
    }

    return {
      renderDistanceViewMeters: this.renderDistanceViewMeters,
      renderDistanceChunks: this.renderDistanceChunks,
      cameraNear: this.camera.near,
      cameraFar: this.camera.far,
      fogDensity: this.scene?.fog?.density ?? 0,
      shadowHalfExtent: this.shadowHalfExtent,
      shadowCameraFar: this.sunLight?.shadow?.camera?.far ?? 0,
    };
  }

  getRenderDistanceViewMeters() {
    return this.renderDistanceViewMeters;
  }

  /**
   * Computes active physical Key-to-Fill ratio: sunLight.intensity / (ambientLight.intensity + 0.5 * hemiLight.intensity).
   */
  getKeyToFillRatio() {
    const sunI = this.sunLight?.intensity ?? 0;
    const ambI = this.ambientLight?.intensity ?? 0;
    const hemiI = this.hemiLight?.intensity ?? 0;
    const rimI = this.rimLight?.intensity ?? 0;
    const directionalKey = sunI + 0.55 * rimI;
    const shadowFill = Math.max(1e-4, ambI + 0.20 * hemiI);
    return directionalKey / shadowFill;
  }

  /**
   * Returns complete live lighting, shadow & aerial perspective telemetry snapshot.
   */
  getLightingTelemetry() {
    const sunI = this.sunLight?.intensity ?? 0;
    const ambI = this.ambientLight?.intensity ?? 0;
    const hemiI = this.hemiLight?.intensity ?? 0;
    const fillI = this.rimLight?.intensity ?? 0;
    return {
      mode: this.lightingContrastMode,
      keyToFillRatio: Number(this.getKeyToFillRatio().toFixed(3)),
      strictFullFillRatio: Number((sunI / Math.max(1e-4, ambI + hemiI + fillI)).toFixed(3)),
      sunIntensity: Number(sunI.toFixed(4)),
      ambientIntensity: Number(ambI.toFixed(4)),
      hemiIntensity: Number(hemiI.toFixed(4)),
      fillIntensity: Number(fillI.toFixed(4)),
      exposure: Number((this.renderer?.toneMappingExposure ?? 0.96).toFixed(4)),
      cameraNear: this.camera?.near ?? 0.35,
      cameraFar: this.camera?.far ?? 2600,
      fogDensity: Number((this.scene?.fog?.density ?? 0).toFixed(6)),
      renderDistanceViewMeters: this.renderDistanceViewMeters,
      renderDistanceChunks: this.renderDistanceChunks,
      skyBackFillIntensity: Number((this.skyBackFillLight?.intensity ?? 0).toFixed(4)),
      skyBackFillColorHex: this.skyBackFillLight?.color
        ? `#${this.skyBackFillLight.color.getHexString()}`
        : '#88b8ec',
      skyBackFillCastShadow: Boolean(this.skyBackFillLight?.castShadow),
      hasEnvironmentProbe: Boolean(this._hasProceduralEnvironmentProbe && this.scene?.environment),
      environmentIntensity: Number(
        (this.scene?.environmentIntensity ?? this._baseEnvironmentIntensity ?? 0.48).toFixed(4)
      ),
      shadowBias: this.sunLight?.shadow?.bias ?? -0.000085,
      shadowNormalBias: this.sunLight?.shadow?.normalBias ?? 0.014,
      shadowHalfExtent: this.shadowHalfExtent,
      regionalMood: this.getRegionalMoodGrading(),
      atmosphericPerspective: this.getAtmosphericPerspectiveState(),
      weatherSurface: this.getWeatherSurfaceUniforms(),
      subterraneanStratum: this.getSubterraneanStratumLightingState(),
    };
  }

  /**
   * Optional diurnal phase hint ('auto' | 'dawn' | 'noon' | 'dusk' | 'night' or solar hour 0..24)
   * driving V17 valley height-fog, water sun-glint scales, and sky-ground hemisphere bounce wrap.
   */
  setTimeOfDayAtmosphereHint(phaseOrHour = 'auto') {
    if (typeof phaseOrHour === 'number' && Number.isFinite(phaseOrHour)) {
      this._timeOfDayPhaseHint = ((phaseOrHour % 24) + 24) % 24;
    } else if (typeof phaseOrHour === 'string') {
      const norm = phaseOrHour.trim().toLowerCase();
      if (norm === 'dawn' || norm === 'morning' || norm === 'sunrise') {
        this._timeOfDayPhaseHint = 'dawn';
      } else if (norm === 'noon' || norm === 'day' || norm === 'midday') {
        this._timeOfDayPhaseHint = 'noon';
      } else if (norm === 'dusk' || norm === 'sunset' || norm === 'evening' || norm === 'twilight') {
        this._timeOfDayPhaseHint = 'dusk';
      } else if (norm === 'night' || norm === 'midnight') {
        this._timeOfDayPhaseHint = 'night';
      } else {
        this._timeOfDayPhaseHint = 'auto';
      }
    } else {
      this._timeOfDayPhaseHint = 'auto';
    }
    this._updateDiurnalHeightFogAndShaderBounce(true);
    return this.getAtmosphericPerspectiveState();
  }

  getAtmosphericPerspectiveState() {
    const st = this._atmosphericPerspectiveState;
    return {
      regime: st?.regime || 'noon_cerulean',
      dawnWeight: Number((st?.dawnWeight ?? 0).toFixed(4)),
      noonWeight: Number((st?.noonWeight ?? 1).toFixed(4)),
      duskWeight: Number((st?.duskWeight ?? 0).toFixed(4)),
      nightWeight: Number((st?.nightWeight ?? 0).toFixed(4)),
      hostileMiasmaWeight: Number((st?.hostileMiasmaWeight ?? 0).toFixed(4)),
      valleyBaseYM: Number((st?.valleyBaseYM ?? 2.2).toFixed(3)),
      heightFalloffPerM: Number((st?.heightFalloffPerM ?? 0.036).toFixed(4)),
      heightMistStrength: Number((st?.heightMistStrength ?? 0.22).toFixed(4)),
      hemiWrapStrength: Number((st?.hemiWrapStrength ?? 1.04).toFixed(4)),
      sunGlintIntensity: Number((st?.sunGlintIntensity ?? 1.1).toFixed(4)),
      shoreSwashStrength: Number((st?.shoreSwashStrength ?? 1.0).toFixed(4)),
      heightFogColorHex: this._shaderHeightFogColor
        ? '#' + this._shaderHeightFogColor.getHexString()
        : '#7ca8d6',
      skyBounceColorHex: this._shaderSkyBounceColor
        ? '#' + this._shaderSkyBounceColor.getHexString()
        : '#8cb8e8',
      groundBounceColorHex: this._shaderGroundBounceColor
        ? '#' + this._shaderGroundBounceColor.getHexString()
        : '#342a22',
    };
  }

  /**
   * Zero-GC V17 diurnal & regional aerial-perspective height-fog, sky-ground hemisphere bounce wrap,
   * shoreline surf swash, and multi-scale sun-glint resolver.
   * Blends smoothly across 4 diurnal regimes (dawn warm-gold mist, noon translucent cerulean,
   * dusk molten-amber afterglow, cold polar night) plus hostile dark-domain volumetric miasma.
   */
  _updateDiurnalHeightFogAndShaderBounce(commitToVoxelRegistry = false) {
    if (!this._shaderEnvState || !this._shaderHeightFogColor) return;

    if (this._activeSubterraneanStratumIndex > 0 && this._activeSubterraneanProfile) {
      const prof = this._activeSubterraneanProfile;
      const subFogDensity = THREE.MathUtils.clamp(
        this._activeSubterraneanFogDensity,
        0.0045,
        0.0075
      );
      const focusY = this.cameraController?.currentTarget?.y ?? 0.0;
      const subValleyBaseY = focusY - 2.2;
      const subHeightFalloff = 0.048;
      const subHeightMistStr = THREE.MathUtils.clamp(prof.heightMistStrength ?? 0.10, 0.04, 0.18);

      this._shaderHeightFogColor.set(prof.fogColorHex).lerp(
        this._diurnalScratchTint.set(prof.hemiSkyColorHex),
        0.22
      );
      this._shaderHeightFogParams.set(
        subValleyBaseY,
        subHeightFalloff,
        subHeightMistStr,
        subFogDensity
      );

      this._shaderSkyBounceColor.set(prof.hemiSkyColorHex);
      this._shaderGroundBounceColor.set(prof.hemiGroundColorHex);

      if (this.skyBackFillLight) {
        this.skyBackFillLight.color.set(prof.backFillColorHex);
        this.skyBackFillLight.intensity = prof.backFillIntensity;
        this.skyBackFillLight.castShadow = false;
      }
      if (this.scene && this._hasProceduralEnvironmentProbe && 'environmentIntensity' in this.scene) {
        this.scene.environmentIntensity = THREE.MathUtils.clamp(
          this._baseEnvironmentIntensity * (this._activeSubterraneanStratumIndex === 5 ? 1.08 : 0.96),
          0.32,
          0.68
        );
      }

      const subSunGlint = this._activeSubterraneanStratumIndex === 5 ? 1.16 : 0.78;
      const subSwash = this._activeSubterraneanStratumIndex === 3 ? 1.12 : 0.88;

      const ap = this._atmosphericPerspectiveState;
      ap.regime = 'subterranean_f' + String(this._activeSubterraneanStratumIndex);
      ap.valleyBaseYM = subValleyBaseY;
      ap.heightFalloffPerM = subHeightFalloff;
      ap.heightMistStrength = subHeightMistStr;
      ap.hemiWrapStrength = prof.hemiWrapStrength;
      ap.sunGlintIntensity = subSunGlint;
      ap.shoreSwashStrength = subSwash;

      this._shaderEnvState.sunDir = this._shaderSunDir;
      this._shaderEnvState.sunColor = this.sunLight?.color || this._goldenSunColor;
      this._shaderEnvState.fogColor = this.scene?.fog?.color || this._goldenFogColor;
      this._shaderEnvState.fogDensity = subFogDensity;
      this._shaderEnvState.skyBounceColor = this._shaderSkyBounceColor;
      this._shaderEnvState.groundBounceColor = this._shaderGroundBounceColor;
      this._shaderEnvState.hemiWrapStrength = prof.hemiWrapStrength;
      this._shaderEnvState.horizonBounceStrength = prof.horizonBounceStrength;
      this._shaderEnvState.groundBounceStrength = prof.groundBounceStrength;
      this._shaderEnvState.shadowedAlbedoFloor = prof.shadowedAlbedoFloor;
      this._shaderEnvState.heightFogColor = this._shaderHeightFogColor;
      this._shaderEnvState.heightFogParams = this._shaderHeightFogParams;
      this._shaderEnvState.hostileSurfaceGloom = 0;
      this._shaderEnvState.sunGlintIntensity = subSunGlint;
      this._shaderEnvState.shoreSwashStrength = subSwash;

      if (
        commitToVoxelRegistry &&
        typeof VoxelMesherModule.setVoxelLightingAndMaterialParams === 'function'
      ) {
        VoxelMesherModule.setVoxelLightingAndMaterialParams(this._shaderEnvState, false);
      }
      return;
    }

    const sunDir = this._shaderSunDir;
    const sunElev = THREE.MathUtils.clamp(sunDir?.y ?? 0.58, -1.0, 1.0);
    const sunCol = this.sunLight?.color || this._goldenSunColor;
    const fogCol = this.scene?.fog?.color || this._goldenFogColor;
    const fogDensity = this.scene?.fog?.density ?? this._lastAppliedFogDensity ?? 0.00064;

    // 1. Resolve continuous diurnal regime weights (wDawn, wNoon, wDusk, wNight)
    let wDawn = 0.0;
    let wNoon = 0.0;
    let wDusk = 0.0;
    let wNight = 0.0;

    let resolvedHour = NaN;
    if (typeof this._timeOfDayPhaseHint === 'number') {
      resolvedHour = this._timeOfDayPhaseHint;
    } else if (
      this._timeOfDayPhaseHint === 'auto' &&
      this.atmosphere &&
      typeof this.atmosphere.timeOfDayHours === 'number' &&
      Number.isFinite(this.atmosphere.timeOfDayHours)
    ) {
      resolvedHour = ((this.atmosphere.timeOfDayHours % 24) + 24) % 24;
    } else if (
      this._timeOfDayPhaseHint === 'auto' &&
      this.atmosphere &&
      typeof this.atmosphere.currentHour === 'number' &&
      Number.isFinite(this.atmosphere.currentHour)
    ) {
      resolvedHour = ((this.atmosphere.currentHour % 24) + 24) % 24;
    }

    if (this._timeOfDayPhaseHint === 'dawn') {
      wDawn = 1.0;
    } else if (this._timeOfDayPhaseHint === 'noon') {
      wNoon = 1.0;
    } else if (this._timeOfDayPhaseHint === 'dusk') {
      wDusk = 1.0;
    } else if (this._timeOfDayPhaseHint === 'night') {
      wNight = 1.0;
    } else if (Number.isFinite(resolvedHour)) {
      wDawn = Math.max(0.0, 1.0 - distHour(resolvedHour, 6.5) / 3.4);
      wNoon = Math.max(0.0, 1.0 - distHour(resolvedHour, 12.5) / 4.8);
      wDusk = Math.max(0.0, 1.0 - distHour(resolvedHour, 18.4) / 3.2);
      const nightMid = Math.max(
        1.0 - distHour(resolvedHour, 0.5) / 5.2,
        1.0 - distHour(resolvedHour, 23.5) / 4.8
      );
      wNight = Math.max(0.0, nightMid);
    } else {
      // Derive directly from live sun elevation, azimuth X, and solar warmth ratio
      wNight = THREE.MathUtils.clamp(1.0 - THREE.MathUtils.smoothstep(sunElev, -0.10, 0.08), 0.0, 1.0);
      wNoon = THREE.MathUtils.smoothstep(sunElev, 0.34, 0.64);
      const lowSunBand =
        THREE.MathUtils.smoothstep(sunElev, -0.06, 0.10) *
        (1.0 - THREE.MathUtils.smoothstep(sunElev, 0.32, 0.58));
      const redBlueRatio = (sunCol?.r ?? 1.0) / Math.max(0.08, sunCol?.b ?? 0.85);
      const duskBias = THREE.MathUtils.clamp(
        ((sunDir?.x ?? 0.5) < 0.0 ? 0.62 : 0.28) + (redBlueRatio - 1.18) * 0.65,
        0.0,
        1.0
      );
      wDusk = lowSunBand * duskBias;
      wDawn = lowSunBand * (1.0 - duskBias);
      if (wNight + wNoon + wDusk + wDawn < 1e-4) {
        wNoon = 1.0;
      }
    }

    const wSum = Math.max(1e-5, wDawn + wNoon + wDusk + wNight);
    wDawn /= wSum;
    wNoon /= wSum;
    wDusk /= wSum;
    wNight /= wSum;

    // 2. Regional & landform modifiers
    const st = this._regionalMoodState;
    const atmoHostileMix = this.atmosphere
      ? THREE.MathUtils.clamp(Number(this._atmoAppliedHostileGloomMix || 0), 0.0, 1.0)
      : 0.0;
    const hw = THREE.MathUtils.clamp(Math.max(st?.currentHostileWeight ?? 0.0, atmoHostileMix), 0.0, 1.0);
    const peacefulGate = 1.0 - hw;
    const ow = THREE.MathUtils.clamp((st?.currentOceanWeight ?? 0.0) * peacefulGate, 0.0, 1.0);
    const aw = THREE.MathUtils.clamp((st?.currentAlpineWeight ?? 0.0) * peacefulGate, 0.0, 1.0);
    const vw = THREE.MathUtils.clamp((st?.currentVolcanoWeight ?? 0.0) * peacefulGate, 0.0, 1.0);
    const hostileProf = resolveHostileMoodProfile(st?.profileId || st?.factionId, st?.factionId);

    // 3. Blend diurnal valley height-fog tint (Dawn warm-gold, Noon clear cerulean, Dusk amber, Night cold indigo)
    const mistTint = this._diurnalScratchTint.setRGB(0, 0, 0);
    mistTint.r =
      this._diurnalDawnMistTint.r * wDawn +
      this._diurnalNoonMistTint.r * wNoon +
      this._diurnalDuskMistTint.r * wDusk +
      this._diurnalNightMistTint.r * wNight;
    mistTint.g =
      this._diurnalDawnMistTint.g * wDawn +
      this._diurnalNoonMistTint.g * wNoon +
      this._diurnalDuskMistTint.g * wDusk +
      this._diurnalNightMistTint.g * wNight;
    mistTint.b =
      this._diurnalDawnMistTint.b * wDawn +
      this._diurnalNoonMistTint.b * wNoon +
      this._diurnalDuskMistTint.b * wDusk +
      this._diurnalNightMistTint.b * wNight;

    // Anchor diurnal mist tint gently to active scene.fog.color so horizon transition is 100% seamless
    this._shaderHeightFogColor.copy(fogCol).lerp(mistTint, 0.58 + 0.16 * (wDawn + wDusk));

    let valleyBaseY = 2.6 * wDawn + 1.8 * wNoon + 2.8 * wDusk + 2.4 * wNight;
    let heightFalloff = 0.034 * wDawn + 0.038 * wNoon + 0.032 * wDusk + 0.040 * wNight;
    let heightMistStrength = 0.32 * wDawn + 0.16 * wNoon + 0.35 * wDusk + 0.25 * wNight;

    // Crisp alpine clarity vs coastal marine mist
    heightMistStrength *= 1.0 - aw * 0.30 + ow * 0.14 + vw * 0.18;

    // Hostile Dark-Domain Cold Volumetric Miasma
    if (hw > 1e-4) {
      this._diurnalScratchHostileMist.set(hostileProf.fogTintHex);
      this._diurnalScratchRimMist.set(hostileProf.rimColorHex);
      this._diurnalScratchHostileMist.lerp(this._diurnalScratchRimMist, 0.15);
      this._shaderHeightFogColor.lerp(this._diurnalScratchHostileMist, hw * 0.78);
      valleyBaseY = THREE.MathUtils.lerp(valleyBaseY, 4.4, hw);
      heightFalloff = THREE.MathUtils.lerp(heightFalloff, 0.044, hw);
      heightMistStrength = THREE.MathUtils.lerp(heightMistStrength, 0.44, hw);
    }

    // Attenuate valley mist slightly during high-altitude Griffon aerial flight so panoramas stay clear
    if (st?.isAerialFlight || (st?.aerialAltitudeM ?? 0) > 24.0) {
      const altFade = THREE.MathUtils.clamp(((st?.aerialAltitudeM ?? 36.0) - 20.0) / 80.0, 0.0, 0.45);
      heightMistStrength *= 1.0 - altFade;
    }

    this._shaderHeightFogParams.set(
      valleyBaseY,
      THREE.MathUtils.clamp(heightFalloff, 0.012, 0.12),
      THREE.MathUtils.clamp(heightMistStrength, 0.04, 0.62),
      fogDensity
    );

    // 4. V18 Multi-Azimuth Sky-Horizon Bounce, Warm Ground Albedo Uplift & Backlight Sky Fill DirectionalLight
    if (this.hemiLight) {
      this._shaderSkyBounceColor.copy(this.hemiLight.color);
      this._shaderGroundBounceColor.copy(this.hemiLight.groundColor);
    } else {
      this._shaderSkyBounceColor.copy(this._goldenHemiSky);
      this._shaderGroundBounceColor.copy(this._goldenHemiGround);
    }
    // Guarantee warm earth ground bounce floor so N.y < 0 floating-island undersides & eaves never starve
    if (this._warmEarthBounceFloor) {
      this._shaderGroundBounceColor.r = Math.max(
        this._shaderGroundBounceColor.r,
        this._warmEarthBounceFloor.r * THREE.MathUtils.lerp(1.0, 0.72, hw)
      );
      this._shaderGroundBounceColor.g = Math.max(
        this._shaderGroundBounceColor.g,
        this._warmEarthBounceFloor.g * THREE.MathUtils.lerp(1.0, 0.72, hw)
      );
      this._shaderGroundBounceColor.b = Math.max(
        this._shaderGroundBounceColor.b,
        this._warmEarthBounceFloor.b * THREE.MathUtils.lerp(1.0, 0.78, hw)
      );
    }
    // Guarantee non-zero sky bounce chroma/luma in oblique/hostile/night lighting so cliffs never crush to black
    const skyLuma =
      this._shaderSkyBounceColor.r * 0.2126 +
      this._shaderSkyBounceColor.g * 0.7152 +
      this._shaderSkyBounceColor.b * 0.0722;
    if (skyLuma < 0.26) {
      const lift = 0.26 / Math.max(0.03, skyLuma);
      this._shaderSkyBounceColor.multiplyScalar(Math.min(lift, 2.5));
    }

    const seasonUniforms = VoxelMesherModule.GLOBAL_SEASON_SHADER_UNIFORMS;
    const liveWetness = THREE.MathUtils.clamp(
      Math.max(
        seasonUniforms?.uSurfaceWetness?.value ?? 0,
        seasonUniforms?.uWetnessGloss?.value ?? 0
      ),
      0.0,
      1.0
    );
    const liveSnow = THREE.MathUtils.clamp(seasonUniforms?.uSnowAccumulation?.value ?? 0, 0.0, 1.0);
    const liveEclipse = THREE.MathUtils.clamp(seasonUniforms?.uEclipseTint?.value ?? 0, 0.0, 1.0);
    const liveSpore = THREE.MathUtils.clamp(seasonUniforms?.uManaSporeRim?.value ?? 0, 0.0, 1.0);

    // Low-angle oblique sun (Dawn / Dusk) & overcast rain/snow naturally amplify diffuse sky-horizon & snow-ground bounce
    const obliqueSunBoost = 1.0 + 0.14 * (wDawn + wDusk) + 0.10 * liveWetness + 0.12 * liveSnow;
    const hemiWrapStrength = THREE.MathUtils.clamp(
      (1.08 * wDawn + 1.05 * wNoon + 1.12 * wDusk + 1.16 * wNight) *
        THREE.MathUtils.lerp(1.0, 1.14, hw) *
        (1.0 + 0.08 * liveWetness),
      0.80,
      1.60
    );
    const horizonBounceStrength = THREE.MathUtils.clamp(
      1.05 * obliqueSunBoost * THREE.MathUtils.lerp(1.0, 1.10, hw),
      0.80,
      1.65
    );
    const groundBounceStrength = THREE.MathUtils.clamp(
      (1.06 + 0.20 * liveSnow + 0.08 * ow + 0.10 * aw) * THREE.MathUtils.lerp(1.0, 0.92, hw),
      0.80,
      1.65
    );
    const shadowedAlbedoFloor = THREE.MathUtils.clamp(
      0.18 + 0.03 * (wDawn + wDusk) + 0.02 * liveSnow,
      0.16,
      0.34
    );

    // Synchronize Non-Shadow-Casting Backlight Cool-Blue Sky Fill DirectionalLight & PMREM environmentIntensity
    if (this.skyBackFillLight) {
      const profile =
        LIGHTING_CONTRAST_PROFILES[this.lightingContrastMode] ||
        LIGHTING_CONTRAST_PROFILES.natural_high;
      const contrastBackScale = profile.backFillScale ?? 1.0;
      const diurnalBackScale =
        1.08 * wDawn + 1.00 * wNoon + 1.12 * wDusk + 0.72 * wNight;
      const hostileBackScale = THREE.MathUtils.lerp(1.0, 0.78, hw);
      const weatherBackScale = 1.0 + 0.10 * liveWetness + 0.12 * liveSnow;
      this.skyBackFillLight.intensity = THREE.MathUtils.clamp(
        this._baseSkyBackFillIntensity *
          contrastBackScale *
          diurnalBackScale *
          hostileBackScale *
          weatherBackScale,
        0.16,
        0.62
      );

      const bfCol = this._skyBackFillScratchColor.copy(this._baseSkyBackFillColor);
      bfCol.lerp(this._shaderSkyBounceColor, 0.45);
      if (hw > 1e-3 && this._diurnalScratchRimMist) {
        this._diurnalScratchRimMist.set(hostileProf.hemiSkyTintHex || '#7c98b0');
        bfCol.lerp(this._diurnalScratchRimMist, hw * 0.52);
      }
      if (liveEclipse > 1e-3 && this._skyBackFillEclipseTint) {
        if (seasonUniforms?.uEclipseCrimsonColor?.value?.isColor) {
          this._skyBackFillEclipseTint.copy(seasonUniforms.uEclipseCrimsonColor.value);
        }
        bfCol.lerp(this._skyBackFillEclipseTint, liveEclipse * 0.68);
      }
      if (liveSpore > 1e-3 && seasonUniforms?.uManaSporeColor?.value?.isColor) {
        bfCol.lerp(seasonUniforms.uManaSporeColor.value, liveSpore * 0.22);
      }
      this.skyBackFillLight.color.copy(bfCol);
      this.skyBackFillLight.castShadow = false;
    }

    if (this.scene && this._hasProceduralEnvironmentProbe && 'environmentIntensity' in this.scene) {
      const diurnalEnvScale = 1.04 * wDawn + 1.00 * wNoon + 1.06 * wDusk + 0.82 * wNight;
      const hostileEnvScale = THREE.MathUtils.lerp(1.0, 0.82, hw);
      const weatherEnvScale = 1.0 + 0.10 * liveWetness + 0.12 * liveSnow - 0.12 * liveEclipse;
      this.scene.environmentIntensity = THREE.MathUtils.clamp(
        this._baseEnvironmentIntensity * diurnalEnvScale * hostileEnvScale * weatherEnvScale,
        0.28,
        0.72
      );
    }

    // 5. Water Sun-Glint Specular Scales & Shoreline Surf Swash Strength
    const sunGlintIntensity = THREE.MathUtils.clamp(
      (1.18 * wDawn + 1.10 * wNoon + 1.26 * wDusk + 0.42 * wNight) *
        THREE.MathUtils.lerp(1.0, 1.14, ow),
      0.25,
      1.65
    );
    const corsairSwashBoost =
      hostileProf.factionId === 'blacksail_corsair_syndicate' ? 1.22 : 1.06;
    const shoreSwashStrength = THREE.MathUtils.clamp(
      THREE.MathUtils.lerp(1.0, 1.28, ow) * THREE.MathUtils.lerp(1.0, corsairSwashBoost, hw),
      0.65,
      1.65
    );

    // Determine dominant regime label for telemetry
    let regime = 'noon_cerulean';
    if (hw >= 0.5) {
      regime = 'hostile_volumetric_miasma';
    } else if (wDawn >= wNoon && wDawn >= wDusk && wDawn >= wNight) {
      regime = 'dawn_warm_gold_mist';
    } else if (wDusk >= wNoon && wDusk >= wDawn && wDusk >= wNight) {
      regime = 'dusk_amber_afterglow';
    } else if (wNight >= wNoon && wNight >= wDawn && wNight >= wDusk) {
      regime = 'night_polar_starlight';
    }

    const ap = this._atmosphericPerspectiveState;
    ap.regime = regime;
    ap.dawnWeight = wDawn;
    ap.noonWeight = wNoon;
    ap.duskWeight = wDusk;
    ap.nightWeight = wNight;
    ap.hostileMiasmaWeight = hw;
    ap.valleyBaseYM = valleyBaseY;
    ap.heightFalloffPerM = this._shaderHeightFogParams.y;
    ap.heightMistStrength = this._shaderHeightFogParams.z;
    ap.hemiWrapStrength = hemiWrapStrength;
    ap.sunGlintIntensity = sunGlintIntensity;
    ap.shoreSwashStrength = shoreSwashStrength;

    this._shaderEnvState.sunDir = this._shaderSunDir;
    this._shaderEnvState.sunColor = sunCol;
    this._shaderEnvState.fogColor = fogCol;
    this._shaderEnvState.fogDensity = fogDensity;
    this._shaderEnvState.skyBounceColor = this._shaderSkyBounceColor;
    this._shaderEnvState.groundBounceColor = this._shaderGroundBounceColor;
    this._shaderEnvState.hemiWrapStrength = hemiWrapStrength;
    this._shaderEnvState.horizonBounceStrength = horizonBounceStrength;
    this._shaderEnvState.groundBounceStrength = groundBounceStrength;
    this._shaderEnvState.shadowedAlbedoFloor = shadowedAlbedoFloor;
    this._shaderEnvState.heightFogColor = this._shaderHeightFogColor;
    this._shaderEnvState.heightFogParams = this._shaderHeightFogParams;
    this._shaderEnvState.sunGlintIntensity = sunGlintIntensity;
    this._shaderEnvState.shoreSwashStrength = shoreSwashStrength;

    if (
      commitToVoxelRegistry &&
      typeof VoxelMesherModule.setVoxelLightingAndMaterialParams === 'function'
    ) {
      VoxelMesherModule.setVoxelLightingAndMaterialParams(this._shaderEnvState, false);
    }
  }

  /**
   * Authoritative zero-GC bridge invoked by AtmosphereAndWeather3D to commit 48-chunk baseline weather fog
   * and apply live view-distance Rayleigh scaling + high-altitude bird's-eye transmittance.
   */
  syncAtmosphericFog(baseFogDensity48, fogColor, bgColor) {
    if (typeof baseFogDensity48 === 'number' && Number.isFinite(baseFogDensity48)) {
      this._weatherBaseFogDensity = Math.max(0.00018, baseFogDensity48);
      this._baseFogDensity = this._weatherBaseFogDensity;
    }
    if (this._activeSubterraneanStratumIndex > 0 && this._activeSubterraneanProfile) {
      if (this._savedPreSubterraneanSurfaceSnapshot) {
        this._savedPreSubterraneanSurfaceSnapshot.weatherBaseFogDensity = this._weatherBaseFogDensity;
        if (fogColor?.isColor) {
          this._savedPreSubterraneanSurfaceSnapshot.fogColor.copy(fogColor);
        }
        if (bgColor?.isColor) {
          this._savedPreSubterraneanSurfaceSnapshot.bgColor.copy(bgColor);
        }
      }
      this._enforceActiveSubterraneanStratumLights();
      this._updateDiurnalHeightFogAndShaderBounce(true);
      return this._activeSubterraneanFogDensity;
    }
    if (this.scene) {
      if (bgColor?.isColor) {
        if (this.scene.background?.isColor) {
          this.scene.background.copy(bgColor);
        } else {
          this.scene.background = bgColor.clone();
        }
      }
      if (fogColor?.isColor && this.scene.fog?.color) {
        this.scene.fog.color.copy(fogColor);
      }
    }
    this.updateAerialFogAndCameraFar();
    this._updateDiurnalHeightFogAndShaderBounce(true);
    return this.scene?.fog?.density ?? this._weatherBaseFogDensity;
  }

  _computeViewDistanceShadowScale() {
    const t = THREE.MathUtils.clamp(
      (this.renderDistanceViewMeters - 256.0) / (1024.0 - 256.0),
      0.0,
      1.0
    );
    return THREE.MathUtils.lerp(0.92, 1.16, t);
  }

  _computeSurfaceShadowStandoff(halfExtent) {
    const viewBonus = THREE.MathUtils.lerp(
      0.0,
      54.0,
      THREE.MathUtils.clamp((this.renderDistanceViewMeters - 256.0) / 768.0, 0.0, 1.0)
    );
    return Math.max(128.0, Math.round(halfExtent * 1.78 + 34.0 + viewBonus));
  }

  /**
   * Disposes superseded directional shadow map RenderTargets (`shadow.map`, `shadow.mapPass`)
   * and nulls references so Three.js allocates a clean buffer at the new resolution with zero VRAM leaks.
   */
  _disposeSunShadowMap() {
    const shadow = this.sunLight?.shadow;
    if (!shadow) return 0;
    const hadMap = Boolean(shadow.map);
    const hadMapPass = Boolean(shadow.mapPass);
    if (!hadMap && !hadMapPass) return 0;

    if (typeof shadow.dispose === 'function') {
      shadow.dispose();
    } else {
      shadow.map?.dispose?.();
      shadow.mapPass?.dispose?.();
    }
    shadow.map = null;
    shadow.mapPass = null;

    const disposed = (hadMap ? 1 : 0) + (hadMapPass ? 1 : 0);
    this._gpuDisposalCounters.shadowMapsDisposed += disposed;
    this._gpuDisposalCounters.renderTargetsDisposed += disposed;
    return disposed;
  }

  /**
   * Synchronizes bounded half-resolution bloom RenderTargets and resolution metadata.
   */
  _syncBloomPassResolution(viewport) {
    if (!this.bloomPass || !viewport) return;
    const bw = Math.max(
      32,
      Math.floor(viewport.bloomWidth || Math.round((viewport.internalWidth || viewport.cssWidth) * 0.5))
    );
    const bh = Math.max(
      32,
      Math.floor(viewport.bloomHeight || Math.round((viewport.internalHeight || viewport.cssHeight) * 0.5))
    );
    // UnrealBloomPass.setSize(w, h) allocates renderTargetBright at round(w/2) x round(h/2),
    // so passing (bw*2, bh*2) yields an exact bounded half-res (bw x bh) bright target & mip pyramid.
    if (typeof this.bloomPass.setSize === 'function') {
      this.bloomPass.setSize(bw * 2, bh * 2);
    }
    if (this.bloomPass.resolution?.set) {
      this.bloomPass.resolution.set(bw, bh);
    }
  }

  /**
   * Lazily allocates the EffectComposer + bounded half-res UnrealBloomPass + OutputPass pipeline
   * when entering a Bloom-enabled quality tier (`HIGH`).
   */
  _createPostProcessingPipeline() {
    const maxTextureSize = this.renderer?.capabilities?.maxTextureSize || 4096;
    const vp =
      this._lastViewportMetrics ||
      this.renderBudget.computeViewport(
        this._viewportCssWidth,
        this._viewportCssHeight,
        this._lastDevicePixelRatio,
        {
          pixelBudget: this._pixelBudgetOverride ?? undefined,
          maxTextureSize,
        }
      );

    if (this._injectedComposerBundle) {
      const bundle = this._injectedComposerBundle;
      this._injectedComposerBundle = null;
      this.composer = bundle.composer;
      this.renderPass = bundle.renderPass;
      this.bloomPass = bundle.bloomPass;
      this.outputPass = bundle.outputPass;
      this.composer?.setPixelRatio?.(vp.effectiveDpr);
      this.composer?.setSize?.(vp.cssWidth, vp.cssHeight);
      if (this.bloomPass) {
        this.bloomPass.enabled = true;
        this._syncBloomPassResolution(vp);
      }
      return;
    }

    if (this._createComposerFn) {
      const created = this._createComposerFn({
        renderer: this.renderer,
        scene: this.scene,
        camera: this.camera,
        viewport: vp,
      });
      if (created) {
        this.composer = created.composer || null;
        this.renderPass = created.renderPass || null;
        this.bloomPass = created.bloomPass || null;
        this.outputPass = created.outputPass || null;
        this.composer?.setPixelRatio?.(vp.effectiveDpr);
        this.composer?.setSize?.(vp.cssWidth, vp.cssHeight);
        if (this.bloomPass) {
          this.bloomPass.enabled = true;
          this._syncBloomPassResolution(vp);
        }
        return;
      }
    }

    const bw = Math.max(32, Math.floor(vp.bloomWidth || Math.round(vp.internalWidth * 0.5)));
    const bh = Math.max(32, Math.floor(vp.bloomHeight || Math.round(vp.internalHeight * 0.5)));

    this.renderer.setPixelRatio?.(vp.effectiveDpr);
    this.renderer.setSize?.(vp.cssWidth, vp.cssHeight, false);

    if (typeof this.renderer.getSize === 'function') {
      this.composer = new EffectComposer(this.renderer);
    } else {
      const fallbackRt = new THREE.WebGLRenderTarget(vp.internalWidth, vp.internalHeight, {
        type: THREE.HalfFloatType,
      });
      this.composer = new EffectComposer(this.renderer, fallbackRt);
    }
    this.composer.setPixelRatio?.(vp.effectiveDpr);

    this.renderPass = new RenderPass(this.scene, this.camera);
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(bw, bh),
      0.17, // strength
      0.34, // radius
      0.93  // threshold
    );
    this.bloomPass.threshold = 0.93;
    this.bloomPass.strength = 0.17;
    this.bloomPass.radius = 0.34;
    this.bloomPass.enabled = true;
    this.outputPass = new OutputPass();

    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(this.outputPass);
    this.composer.setSize(vp.cssWidth, vp.cssHeight);
    this._syncBloomPassResolution(vp);
  }

  /**
   * Disposes all EffectComposer ping-pong RenderTargets and pass resources (UnrealBloomPass
   * bright/mip targets + shader materials + OutputPass + RenderPass) with zero GPU memory leaks.
   */
  _disposePostProcessingPipeline() {
    let rtCount = 0;
    let passCount = 0;
    let composerCount = 0;

    if (this.bloomPass) {
      const bp = this.bloomPass;
      if (bp.renderTargetBright) rtCount += 1;
      if (Array.isArray(bp.renderTargetsHorizontal)) rtCount += bp.renderTargetsHorizontal.length;
      if (Array.isArray(bp.renderTargetsVertical)) rtCount += bp.renderTargetsVertical.length;
      bp.dispose?.();
      // Three.js r170 UnrealBloomPass.dispose() omits materialHighPassFilter
      bp.materialHighPassFilter?.dispose?.();
      passCount += 1;
      this.bloomPass = null;
    }

    if (this.outputPass) {
      this.outputPass.dispose?.();
      passCount += 1;
      this.outputPass = null;
    }

    if (this.renderPass) {
      this.renderPass.dispose?.();
      passCount += 1;
      this.renderPass = null;
    }

    if (this.composer) {
      const comp = this.composer;
      if (comp.renderTarget1) rtCount += 1;
      if (comp.renderTarget2) rtCount += 1;
      if (typeof comp.dispose === 'function') {
        comp.dispose();
      } else {
        comp.renderTarget1?.dispose?.();
        comp.renderTarget2?.dispose?.();
        comp.copyPass?.dispose?.();
      }
      composerCount += 1;
      this.composer = null;
    }

    this._gpuDisposalCounters.renderTargetsDisposed += rtCount;
    this._gpuDisposalCounters.passesDisposed += passCount;
    this._gpuDisposalCounters.composersDisposed += composerCount;

    return {
      renderTargetsDisposed: rtCount,
      passesDisposed: passCount,
      composersDisposed: composerCount,
    };
  }

  /**
   * Switches deterministic GPU RenderBudget quality tier (`LOW`, `STANDARD`, `HIGH`),
   * cleanly disposing superseded shadow maps and EffectComposer/Bloom RenderTargets.
   *
   * @param {'low' | 'standard' | 'high' | 'LOW' | 'STANDARD' | 'HIGH'} tier
   * @param {{ force?: boolean, cssWidth?: number, cssHeight?: number, devicePixelRatio?: number }} [options={}]
   */
  setRenderQualityTier(tier, options = {}) {
    const { changed, previousTier, tier: nextTier, preset } = this.renderBudget.setTier(tier);
    const force = Boolean(options.force);

    this.renderQualityTier = nextTier;
    this.highQuality = Boolean(preset.bloomEnabled);
    this.maxDrawCalls = preset.maxDrawCalls;
    this.maxShadowCalls = preset.maxShadowCalls;
    this.maxTransparentPasses = preset.maxTransparentPasses;
    this._fpsWatchdogSteppedDown = false;
    this._slowFrameStreak = 0;

    const maxTextureSize = this.renderer?.capabilities?.maxTextureSize || 4096;
    const targetShadowSize =
      preset.shadowEnabled && preset.shadowMapSize > 0
        ? Math.min(maxTextureSize, preset.shadowMapSize)
        : 0;

    // 1. Reconfigure shadow map & dispose superseded shadow RenderTargets on size/enabled change
    if (this.sunLight?.shadow) {
      const prevMapW = this.sunLight.shadow.mapSize?.x ?? this.shadowMapWidth ?? 0;
      const prevMapH = this.sunLight.shadow.mapSize?.y ?? this.shadowMapWidth ?? 0;
      const shadowResChanged = prevMapW !== targetShadowSize || prevMapH !== targetShadowSize;
      const shadowDisabled = targetShadowSize <= 0;

      if (shadowResChanged || shadowDisabled) {
        this._disposeSunShadowMap();
      }

      if (shadowDisabled) {
        this.sunLight.castShadow = false;
        if (this.renderer?.shadowMap) {
          this.renderer.shadowMap.enabled = false;
          this.renderer.shadowMap.autoUpdate = false;
          this.renderer.shadowMap.needsUpdate = false;
        }
        this.shadowMapWidth = 0;
      } else {
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.set(targetShadowSize, targetShadowSize);
        this.shadowMapWidth = targetShadowSize;
        this.shadowTexelSize = (this.shadowHalfExtent * 2.0) / targetShadowSize;
        if (this.renderer?.shadowMap) {
          this.renderer.shadowMap.enabled = true;
          this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
          this.renderer.shadowMap.autoUpdate = preset.shadowUpdatePolicy !== 'dirty';
        }
      }
    }

    // 2. Reconfigure post-processing pipeline: allocate on HIGH, dispose completely on STANDARD/LOW
    if (preset.bloomEnabled) {
      if (!this.composer) {
        this._createPostProcessingPipeline();
      }
      if (this.bloomPass) {
        this.bloomPass.enabled = true;
      }
    } else if (this.composer || this.bloomPass || this.outputPass || this.renderPass) {
      this._disposePostProcessingPipeline();
    }

    // 3. Unified viewport/DPR resize across WebGLRenderer, EffectComposer, and Bloom RenderTargets
    const cssW =
      (typeof options.cssWidth === 'number' && options.cssWidth > 0 ? options.cssWidth : 0) ||
      this._viewportCssWidth ||
      this.domElement?.clientWidth ||
      this.container?.clientWidth ||
      1280;
    const cssH =
      (typeof options.cssHeight === 'number' && options.cssHeight > 0 ? options.cssHeight : 0) ||
      this._viewportCssHeight ||
      this.domElement?.clientHeight ||
      this.container?.clientHeight ||
      720;
    const dprArg =
      typeof options.devicePixelRatio === 'number' &&
      Number.isFinite(options.devicePixelRatio) &&
      options.devicePixelRatio > 0
        ? options.devicePixelRatio
        : this._lastDevicePixelRatio;
    const viewport = this.resizeViewport(cssW, cssH, dprArg);

    // 4. Sync shadow frustum texel snapping and force one-shot shadow refresh on tier switch
    if (changed || force) {
      this.updateShadowFrustumTracking?.(true);
      if (targetShadowSize > 0) {
        this.markShadowsDirty('tier_change');
      }
    }

    // 5. Sync Wave 7 Route C ShaderQuality tier for flow water materials, cascades & height fog
    if (!options._skipShaderTierSync) {
      const nextShaderTier = normalizeShaderQualityTier(nextTier);
      const shaderTierChanged = this.shaderQualityTier !== nextShaderTier;
      this.shaderQualityTier = nextShaderTier;
      if (shaderTierChanged || force) {
        this._rebuildRouteCFluidAssetsForTier(nextShaderTier);
        this.atmosphere?.routeCAtmosphere?.setQualityTier?.(nextShaderTier);
        if (this._routeCFallbackFogUniforms) {
          this._routeCFallbackFogUniforms.uQualityLevel.value =
            resolveShaderQualityConfig(nextShaderTier).level;
        }
      }
    }

    return {
      changed,
      previousTier,
      tier: nextTier,
      shaderQualityTier: this.shaderQualityTier,
      preset,
      viewport,
    };
  }

  /**
   * Switches active Route C ShaderQuality tier (`LOW` / `MEDIUM` / `HIGH`) between frames,
   * recreating tiered flow-water materials & cascade ribbons and disposing superseded GPU resources.
   */
  setShaderQualityTier(tier, options = {}) {
    const previousTier = this.shaderQualityTier;
    const nextShaderTier = normalizeShaderQualityTier(tier);
    const force = Boolean(options.force);
    const changed = previousTier !== nextShaderTier;
    this.shaderQualityTier = nextShaderTier;

    const rebuilt =
      changed || force
        ? this._rebuildRouteCFluidAssetsForTier(nextShaderTier, { force })
        : { recreatedWaterMaterials: 0, recreatedCascades: 0 };

    if (changed || force) {
      this.atmosphere?.routeCAtmosphere?.setQualityTier?.(nextShaderTier);
      if (this._routeCFallbackFogUniforms) {
        this._routeCFallbackFogUniforms.uQualityLevel.value =
          resolveShaderQualityConfig(nextShaderTier).level;
      }
    }

    return {
      changed,
      previousTier,
      tier: nextShaderTier,
      ...rebuilt,
    };
  }

  _getRouteCWindVec() {
    const atmoWind = this.atmosphere?.routeCAtmosphere?.uniforms?.uWindVec?.value;
    if (atmoWind && Number.isFinite(atmoWind.x) && Number.isFinite(atmoWind.z)) {
      this._routeCWindScratch.x = atmoWind.x;
      this._routeCWindScratch.z = atmoWind.z;
      return this._routeCWindScratch;
    }
    const calDir = this.atmosphere?.calendar?._windDirectionXZ;
    if (calDir && Number.isFinite(calDir.x) && Number.isFinite(calDir.z)) {
      const spd =
        typeof this.atmosphere.calendar.getWindSpeedMps === 'function'
          ? this.atmosphere.calendar.getWindSpeedMps()
          : 1.0;
      const safeSpd = Number.isFinite(spd) ? spd : 1.0;
      this._routeCWindScratch.x = calDir.x * safeSpd;
      this._routeCWindScratch.z = calDir.z * safeSpd;
      return this._routeCWindScratch;
    }
    return this._routeCWindScratch;
  }

  /**
   * Registers an existing Route C flow-water material or creates and registers a new one
   * respecting the active `shaderQualityTier`.
   */
  registerRouteCWaterMaterial(optionsOrMat = {}) {
    let mat = null;
    let savedOptions = {};
    const boundMeshes = new Set();
    let onReplace = null;

    if (optionsOrMat && (optionsOrMat.isMaterial || optionsOrMat.isShaderMaterial)) {
      mat = optionsOrMat;
      if (this._routeCWaterMaterials.includes(mat)) {
        return mat;
      }
      savedOptions = {
        waterPreset: mat.userData?.waterPreset || 'morningstar_river',
      };
      if (Number.isFinite(mat.uniforms?.uFlowSpeed?.value)) {
        savedOptions.flowSpeed = mat.uniforms.uFlowSpeed.value;
      }
      if (Number.isFinite(mat.uniforms?.uFlowCycleRate?.value)) {
        savedOptions.flowCycleRate = mat.uniforms.uFlowCycleRate.value;
      }
      if (Number.isFinite(mat.uniforms?.uFlowStrength?.value)) {
        savedOptions.flowStrength = mat.uniforms.uFlowStrength.value;
      }
      if (Number.isFinite(mat.uniforms?.uFlowMapScale?.value)) {
        savedOptions.flowMapScale = mat.uniforms.uFlowMapScale.value;
      }
      if (Number.isFinite(mat.uniforms?.uDetailScale?.value)) {
        savedOptions.detailScale = mat.uniforms.uDetailScale.value;
      }
      if (Number.isFinite(mat.uniforms?.uShoreFoamDepthM?.value)) {
        savedOptions.shoreFoamDepthM = mat.uniforms.uShoreFoamDepthM.value;
      }
      if (Number.isFinite(mat.uniforms?.uOpacity?.value)) {
        savedOptions.opacity = mat.uniforms.uOpacity.value;
      }
      if (mat.uniforms?.uShallowColor?.value?.isColor) {
        savedOptions.shallowColor = mat.uniforms.uShallowColor.value.getHex();
      }
      if (mat.uniforms?.uMidColor?.value?.isColor) {
        savedOptions.midColor = mat.uniforms.uMidColor.value.getHex();
      }
      if (mat.uniforms?.uDeepColor?.value?.isColor) {
        savedOptions.deepColor = mat.uniforms.uDeepColor.value.getHex();
      }
      if (mat.uniforms?.uBedRefractColor?.value?.isColor) {
        savedOptions.bedRefractColor = mat.uniforms.uBedRefractColor.value.getHex();
      }
      if (mat.uniforms?.uFoamColor?.value?.isColor) {
        savedOptions.foamColor = mat.uniforms.uFoamColor.value.getHex();
      }
      if (mat.uniforms?.uSkyReflectColor?.value?.isColor) {
        savedOptions.skyReflectColor = mat.uniforms.uSkyReflectColor.value.getHex();
      }
      if (mat.uniforms?.uSunColor?.value?.isColor) {
        savedOptions.sunColor = mat.uniforms.uSunColor.value.getHex();
      }
    } else {
      const opts = optionsOrMat && typeof optionsOrMat === 'object' ? { ...optionsOrMat } : {};
      if (opts.material && (opts.material.isMaterial || opts.material.isShaderMaterial)) {
        mat = opts.material;
      }
      if (opts.mesh) boundMeshes.add(opts.mesh);
      if (Array.isArray(opts.meshes)) {
        for (let i = 0; i < opts.meshes.length; i += 1) {
          if (opts.meshes[i]) boundMeshes.add(opts.meshes[i]);
        }
      }
      if (typeof opts.onReplace === 'function') {
        onReplace = opts.onReplace;
      }
      const {
        mesh: _omitMesh,
        meshes: _omitMeshes,
        material: _omitMaterial,
        onReplace: _omitOnReplace,
        tier: explicitTier,
        qualityTier: explicitQualityTier,
        ...cleanOpts
      } = opts;
      savedOptions = cleanOpts;
      if (!mat) {
        const tier = normalizeShaderQualityTier(
          explicitTier ?? explicitQualityTier ?? this.shaderQualityTier
        );
        mat = createFlowWaterMaterial({
          ...cleanOpts,
          tier,
          sunDir: cleanOpts.sunDir ?? this._shaderSunDir,
          windVec: cleanOpts.windVec ?? this._getRouteCWindVec(),
        });
      } else if (this._routeCWaterMaterials.includes(mat)) {
        const existingMeta = this._routeCWaterMeta.get(mat);
        for (const m of boundMeshes) {
          m.material = mat;
          if (!m.userData?.renderDomain) {
            tagRenderDomain(m, RENDER_DOMAINS.FLUID_WATER);
          }
          existingMeta?.boundMeshes?.add(m);
        }
        return mat;
      }
    }

    for (const m of boundMeshes) {
      m.material = mat;
      if (!m.userData?.renderDomain) {
        tagRenderDomain(m, RENDER_DOMAINS.FLUID_WATER);
      }
    }

    this._routeCWaterMaterials.push(mat);
    this._routeCWaterMeta.set(mat, {
      options: savedOptions,
      boundMeshes,
      onReplace,
    });
    return mat;
  }

  /**
   * Unregisters a Route C flow-water material and optionally disposes it.
   */
  unregisterRouteCWaterMaterial(mat, options = {}) {
    const idx = this._routeCWaterMaterials.indexOf(mat);
    if (idx === -1) return false;
    this._routeCWaterMaterials.splice(idx, 1);
    this._routeCWaterMeta.delete(mat);
    if (options.dispose && typeof mat?.dispose === 'function') {
      mat.dispose();
      this._routeCDisposalCounters.waterMaterialsDisposed += 1;
    }
    return true;
  }

  /**
   * Creates a Route C parabolic cascade ribbon + splash mist group at the active
   * `shaderQualityTier`, mounts it into `parent` (default `this.scene`), and tracks it.
   */
  createAndMountCascade(options = {}) {
    const opts = options && typeof options === 'object' ? { ...options } : {};
    const {
      parent,
      mount = true,
      position,
      rotation,
      scale,
      tier: explicitTier,
      qualityTier: explicitQualityTier,
      ...cascadeOpts
    } = opts;

    const tier = normalizeShaderQualityTier(
      explicitTier ?? explicitQualityTier ?? this.shaderQualityTier
    );
    const cascade = createCascadeRibbonMesh({
      ...cascadeOpts,
      tier,
      sunDir: cascadeOpts.sunDir ?? this._shaderSunDir,
      windVec: cascadeOpts.windVec ?? this._getRouteCWindVec(),
    });

    if (position) {
      if (Array.isArray(position)) {
        cascade.position.set(position[0] || 0, position[1] || 0, position[2] || 0);
      } else if (typeof position === 'object') {
        cascade.position.set(position.x || 0, position.y || 0, position.z || 0);
      }
    }
    if (rotation) {
      if (Array.isArray(rotation)) {
        cascade.rotation.set(rotation[0] || 0, rotation[1] || 0, rotation[2] || 0);
      } else if (typeof rotation === 'object') {
        cascade.rotation.set(rotation.x || 0, rotation.y || 0, rotation.z || 0);
      }
    }
    if (typeof scale === 'number' && Number.isFinite(scale)) {
      cascade.scale.setScalar(scale);
    } else if (Array.isArray(scale)) {
      cascade.scale.set(scale[0] ?? 1, scale[1] ?? 1, scale[2] ?? 1);
    } else if (scale && typeof scale === 'object') {
      cascade.scale.set(scale.x ?? 1, scale.y ?? 1, scale.z ?? 1);
    }

    const targetParent = mount === false ? null : parent ?? this.scene;
    if (targetParent && typeof targetParent.add === 'function') {
      targetParent.add(cascade);
    }

    this._routeCCascades.push(cascade);
    this._routeCCascadeMeta.set(cascade, {
      options: cascadeOpts,
      parent: targetParent,
    });
    return cascade;
  }

  _getOrCreateFallbackRouteCHeightFogUniforms() {
    if (!this._routeCFallbackFogUniforms) {
      const preset = REGION_FOG_PRESETS.morningstar_valley;
      const sunDir = this._shaderSunDir || new THREE.Vector3(0.45, 0.72, 0.52).normalize();
      const wind = this._getRouteCWindVec();
      const resolvedQ = resolveShaderQualityConfig(this.shaderQualityTier);
      this._routeCFallbackFogUniforms = {
        uGroundMistColor: { value: new THREE.Color(preset.groundMistColor) },
        uGroundMistDensity: { value: preset.groundMistDensity },
        uGroundMistBaseY: { value: preset.groundMistBaseY },
        uGroundMistFalloff: { value: preset.groundMistFalloff },
        uValleyBandColor: { value: new THREE.Color(preset.valleyBandColor) },
        uValleyBandDensity: { value: preset.valleyBandDensity },
        uValleyBandCenterY: { value: preset.valleyBandCenterY },
        uValleyBandHalfHeight: { value: preset.valleyBandHalfHeight },
        uHorizonScatterColor: { value: new THREE.Color(preset.horizonScatterColor) },
        uHorizonScatterDensity: { value: preset.horizonScatterDensity },
        uHorizonStartM: { value: preset.horizonStartM },
        uHorizonEndM: { value: preset.horizonEndM },
        uSunScatterColor: { value: new THREE.Color(preset.sunScatterColor) },
        uSunScatterPower: { value: preset.sunScatterPower },
        uSunDir: { value: sunDir.clone() },
        uWindVec: { value: new THREE.Vector3(wind.x, 0.0, wind.z) },
        uTime: { value: this._elapsedSec || 0.0 },
        uFogEnabled: { value: 1.0 },
        uQualityLevel: { value: resolvedQ.level },
      };
    }
    return this._routeCFallbackFogUniforms;
  }

  _syncFallbackRouteCHeightFogUniforms() {
    if (!this._routeCFallbackFogUniforms) return;
    const u = this._routeCFallbackFogUniforms;
    u.uTime.value = this._elapsedSec || 0.0;
    if (this._shaderSunDir) {
      u.uSunDir.value.copy(this._shaderSunDir);
    }
    const wind = this._getRouteCWindVec();
    u.uWindVec.value.set(wind.x, 0.0, wind.z);
  }

  /**
   * Returns the live Route C 3-tier height fog uniform block (delegating to attached
   * `AtmosphereAndWeather3D` when present, or falling back to a synced standalone block).
   */
  getRouteCHeightFogUniforms() {
    const live =
      this.atmosphere?.getRouteCFogUniforms?.() ??
      this.atmosphere?.routeCAtmosphere?.getFogUniforms?.() ??
      null;
    if (live) {
      return live;
    }
    return this._getOrCreateFallbackRouteCHeightFogUniforms();
  }

  /**
   * Returns the reusable Route C 3-tier height fog GLSL chunk for terrain/world shaders.
   */
  getRouteCHeightFogGlslChunk() {
    return HEIGHT_FOG_GLSL_CHUNK;
  }

  /**
   * Validates a Route C fluid object against the canonical `FLUID_WATER` render domain policy.
   */
  validateRouteCFluidObject(object3D) {
    return validateMeshByRenderDomain(object3D, RENDER_DOMAINS.FLUID_WATER);
  }

  _rebuildRouteCFluidAssetsForTier(nextShaderTier, options = {}) {
    const canonicalTier = normalizeShaderQualityTier(nextShaderTier);
    const force = Boolean(options.force);
    const windVec = this._getRouteCWindVec();
    const sunDir = this._shaderSunDir;
    let recreatedWaterMaterials = 0;
    let recreatedCascades = 0;

    if (Array.isArray(this._routeCWaterMaterials) && this._routeCWaterMaterials.length > 0) {
      const replacementPairs = [];
      for (let i = 0; i < this._routeCWaterMaterials.length; i += 1) {
        const oldMat = this._routeCWaterMaterials[i];
        if (!oldMat) continue;
        if (!force && oldMat.tier === canonicalTier) continue;

        const meta = this._routeCWaterMeta.get(oldMat) || {
          options: { waterPreset: oldMat.userData?.waterPreset || 'morningstar_river' },
          boundMeshes: new Set(),
          onReplace: null,
        };
        const nextMat = createFlowWaterMaterial({
          ...meta.options,
          tier: canonicalTier,
          sunDir,
          windVec,
        });
        nextMat.update(0, this._elapsedSec || 0, windVec, sunDir);

        for (const m of meta.boundMeshes) {
          if (!m) continue;
          if (Array.isArray(m.material)) {
            m.material = m.material.map((entry) => (entry === oldMat ? nextMat : entry));
          } else if (m.material === oldMat) {
            m.material = nextMat;
          }
        }

        this._routeCWaterMaterials[i] = nextMat;
        this._routeCWaterMeta.delete(oldMat);
        this._routeCWaterMeta.set(nextMat, meta);
        replacementPairs.push([oldMat, nextMat, meta.onReplace]);
        recreatedWaterMaterials += 1;
      }

      if (replacementPairs.length > 0 && this.scene && typeof this.scene.traverse === 'function') {
        const pairMap = new Map(replacementPairs.map(([o, n]) => [o, n]));
        this.scene.traverse((obj) => {
          if (!obj || !obj.isMesh || !obj.material) return;
          if (Array.isArray(obj.material)) {
            let swapped = false;
            const nextArr = obj.material.map((entry) => {
              const rep = pairMap.get(entry);
              if (rep) {
                swapped = true;
                return rep;
              }
              return entry;
            });
            if (swapped) obj.material = nextArr;
          } else {
            const rep = pairMap.get(obj.material);
            if (rep) obj.material = rep;
          }
        });
      }

      for (let i = 0; i < replacementPairs.length; i += 1) {
        const [oldMat, nextMat, onReplace] = replacementPairs[i];
        if (typeof onReplace === 'function') {
          onReplace(nextMat, oldMat);
        }
        oldMat.dispose?.();
        this._routeCDisposalCounters.waterMaterialsDisposed += 1;
      }
    }

    if (Array.isArray(this._routeCCascades) && this._routeCCascades.length > 0) {
      for (let i = 0; i < this._routeCCascades.length; i += 1) {
        const oldCascade = this._routeCCascades[i];
        if (!oldCascade) continue;
        if (!force && oldCascade.tier === canonicalTier) continue;

        const meta = this._routeCCascadeMeta.get(oldCascade) || {
          options: {},
          parent: oldCascade.parent || this.scene,
        };
        const activeParent = oldCascade.parent || meta.parent || null;
        const nextCascade = createCascadeRibbonMesh({
          ...meta.options,
          tier: canonicalTier,
          sunDir,
          windVec,
        });
        nextCascade.position.copy(oldCascade.position);
        nextCascade.rotation.copy(oldCascade.rotation);
        nextCascade.scale.copy(oldCascade.scale);
        nextCascade.visible = oldCascade.visible;
        nextCascade.update(0, this._elapsedSec || 0, windVec, sunDir);

        oldCascade.dispose?.();
        this._routeCDisposalCounters.cascadesDisposed += 1;

        if (activeParent && typeof activeParent.add === 'function') {
          activeParent.add(nextCascade);
        }

        this._routeCCascades[i] = nextCascade;
        this._routeCCascadeMeta.delete(oldCascade);
        this._routeCCascadeMeta.set(nextCascade, {
          ...meta,
          parent: activeParent,
        });
        recreatedCascades += 1;
      }
    }

    return { recreatedWaterMaterials, recreatedCascades };
  }

  _updateRouteCFluids(worldDt) {
    if (this._worldFrozen || !(Number.isFinite(worldDt) && worldDt > 0)) return;
    const windVec = this._getRouteCWindVec();
    const sunDir = this._shaderSunDir;

    const waterMats = this._routeCWaterMaterials;
    for (let i = 0; i < waterMats.length; i += 1) {
      const mat = waterMats[i];
      if (mat && typeof mat.update === 'function') {
        mat.update(worldDt, this._elapsedSec, windVec, sunDir);
      }
    }

    const cascades = this._routeCCascades;
    for (let i = 0; i < cascades.length; i += 1) {
      const cascade = cascades[i];
      if (cascade && typeof cascade.update === 'function') {
        cascade.update(worldDt, this._elapsedSec, windVec, sunDir);
      }
    }

    if (this._routeCFallbackFogUniforms) {
      this._syncFallbackRouteCHeightFogUniforms();
    }
  }

  _disposeRouteCFluidAssets() {
    if (Array.isArray(this._routeCWaterMaterials)) {
      for (let i = 0; i < this._routeCWaterMaterials.length; i += 1) {
        const mat = this._routeCWaterMaterials[i];
        if (mat && typeof mat.dispose === 'function') {
          mat.dispose();
          this._routeCDisposalCounters.waterMaterialsDisposed += 1;
        }
      }
      this._routeCWaterMaterials.length = 0;
    }
    if (Array.isArray(this._routeCCascades)) {
      for (let i = 0; i < this._routeCCascades.length; i += 1) {
        const cascade = this._routeCCascades[i];
        if (cascade && typeof cascade.dispose === 'function') {
          cascade.dispose();
          this._routeCDisposalCounters.cascadesDisposed += 1;
        }
      }
      this._routeCCascades.length = 0;
    }
  }

  /**
   * Returns the active canonical quality tier (`'low' | 'standard' | 'high'`).
   */
  getRenderQualityTier() {
    return this.renderBudget.getTier();
  }

  /**
   * Returns the active RenderBudget controller instance.
   */
  getRenderBudget() {
    return this.renderBudget;
  }

  /**
   * Returns a full diagnostic snapshot of active RenderBudget tier, viewport pixels,
   * dirty shadow scheduler telemetry, and GPU RenderTarget disposal counters.
   */
  getRenderBudgetSnapshot() {
    return {
      ...this.renderBudget.getSnapshot(),
      hasComposer: Boolean(this.composer),
      hasBloomPass: Boolean(this.bloomPass),
      gpuDisposalCounters: { ...this._gpuDisposalCounters },
    };
  }

  /**
   * Explicitly marks the shadow map dirty so the next render refreshes it once.
   */
  markShadowsDirty(reason = 'manual') {
    this.renderBudget.markShadowsDirty(reason);
    if (this.renderer?.shadowMap && this.renderer.shadowMap.enabled) {
      this.renderer.shadowMap.needsUpdate = true;
    }
  }

  /**
   * Updates the player / primary subject world anchor tracked by the dirty shadow policy.
   */
  setShadowSubjectAnchor(worldPos) {
    if (!worldPos || typeof worldPos !== 'object') {
      this._hasShadowSubjectAnchor = false;
      return;
    }
    const x = Number(worldPos.x);
    const y = Number(worldPos.y ?? 0);
    const z = Number(worldPos.z);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
      return;
    }
    this._shadowSubjectAnchor.set(x, y, z);
    this._hasShadowSubjectAnchor = true;
  }

  clearShadowSubjectAnchor() {
    this._hasShadowSubjectAnchor = false;
  }

  /**
   * Updates directional sun offset/direction used by shadow frustum tracking and dirty shadow checks.
   */
  setSunDirection(dirOrX, y, z) {
    if (!this._sunOffset) return;
    if (dirOrX && typeof dirOrX === 'object') {
      const x = Number(dirOrX.x);
      const yy = Number(dirOrX.y);
      const zz = Number(dirOrX.z);
      if (Number.isFinite(x) && Number.isFinite(yy) && Number.isFinite(zz)) {
        this._sunOffset.set(x, yy, zz);
      }
    } else if (Number.isFinite(dirOrX) && Number.isFinite(y) && Number.isFinite(z)) {
      this._sunOffset.set(dirOrX, y, z);
    }
  }

  getShadowUpdateStats() {
    return this.renderBudget.getShadowStats();
  }

  canRunTransparentPass(passIndex = 0) {
    return this.renderBudget.canRunTransparentPass(passIndex);
  }

  requestTransparentPass() {
    return this.renderBudget.requestTransparentPass();
  }

  /**
   * Legacy boolean toggle wrapper mapping cleanly onto RenderBudget quality tiers:
   * `true` -> `HIGH` (bounded half-res Bloom + 2048 shadow), `false` -> `STANDARD` (direct raster + 1024 shadow).
   */
  setHighQuality(enabled) {
    const nextTier = Boolean(enabled) ? RENDER_QUALITY_TIER.HIGH : RENDER_QUALITY_TIER.STANDARD;
    return this.setRenderQualityTier(nextTier);
  }

  /**
   * Unified viewport resize controller governing WebGLRenderer, EffectComposer, and Bloom RenderTargets.
   * Preserves CSS layout size (`updateStyle = false`) so DOM/UI text stays native Retina crisp.
   *
   * @param {number} cssWidth
   * @param {number} cssHeight
   * @param {number} [devicePixelRatio]
   */
  resizeViewport(cssWidth, cssHeight, devicePixelRatio) {
    const w = Math.max(1, Math.floor(Number(cssWidth) || this._viewportCssWidth || 1280));
    const h = Math.max(1, Math.floor(Number(cssHeight) || this._viewportCssHeight || 720));
    const dpr =
      typeof devicePixelRatio === 'number' &&
      Number.isFinite(devicePixelRatio) &&
      devicePixelRatio > 0
        ? devicePixelRatio
        : (typeof window !== 'undefined' && window.devicePixelRatio
            ? window.devicePixelRatio
            : this._lastDevicePixelRatio || 1);

    this._viewportCssWidth = w;
    this._viewportCssHeight = h;
    this._lastDevicePixelRatio = dpr;

    const maxTextureSize = this.renderer?.capabilities?.maxTextureSize || 4096;
    const vp = this.renderBudget.computeViewport(w, h, dpr, {
      pixelBudget: this._pixelBudgetOverride ?? undefined,
      maxTextureSize,
    });
    this._lastViewportMetrics = vp;

    if (this.camera) {
      this.camera.aspect = vp.cssWidth / vp.cssHeight;
      this.camera.updateProjectionMatrix();
    }

    // Apply internal DPR strictly to WebGL drawing buffer; NEVER shrink CSS width/height!
    this.renderer.setPixelRatio?.(vp.effectiveDpr);
    this.renderer.setSize?.(vp.cssWidth, vp.cssHeight, false);

    if (this.composer) {
      this.composer.setPixelRatio?.(vp.effectiveDpr);
      this.composer.setSize?.(vp.cssWidth, vp.cssHeight);
    }
    if (this.bloomPass) {
      this._syncBloomPassResolution(vp);
    }

    return vp;
  }

  resize(width, height, devicePixelRatio) {
    return this.resizeViewport(width, height, devicePixelRatio);
  }

  _bindResize() {
    if (typeof window === 'undefined') return;
    this._onWindowResize = () => {
      const targetEl = this.container || this.domElement;
      const w = targetEl?.clientWidth || window.innerWidth;
      const h = targetEl?.clientHeight || window.innerHeight;
      if (w > 0 && h > 0) this.resizeViewport(w, h, window.devicePixelRatio || 1);
    };
    window.addEventListener('resize', this._onWindowResize);

    if (typeof ResizeObserver !== 'undefined' && this.container) {
      this._resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          if (width > 0 && height > 0) {
            this.resizeViewport(width, height, window.devicePixelRatio || 1);
          }
        }
      });
      this._resizeObserver.observe(this.container);
    }
  }

  // Camera & Impact Feedback convenience delegations
  setRecommendedCameraMaxDistance(recommendedDist = 56.0, floorMaxDist = 125.0) {
    if (!this.cameraController) return 125.0;
    const rec = Number.isFinite(Number(recommendedDist)) ? Number(recommendedDist) : 56.0;
    const nextMax = Math.max(Number(floorMaxDist) || 125.0, rec + 8.0);
    this.cameraController.maxDistance = nextMax;
    return nextMax;
  }

  focusOn(worldPos, opts) {
    const prevTargetX = this.cameraController?.currentTarget?.x ?? 0;
    const prevTargetZ = this.cameraController?.currentTarget?.z ?? 0;
    if (opts && typeof opts.distance === 'number' && this.cameraController) {
      if (opts.distance > this.cameraController.maxDistance) {
        this.cameraController.maxDistance = opts.distance + 4.0;
      }
    }
    this.cameraController.focusOn(worldPos, opts);

    const nextTarget = this.cameraController?.target;
    const jumpDist = nextTarget
      ? Math.hypot(nextTarget.x - prevTargetX, nextTarget.z - prevTargetZ)
      : 0.0;
    const isLongJump = jumpDist > TELEPORT_MOOD_SNAP_DISTANCE_M;
    if (isLongJump) {
      this._lastCameraJumpMeters = jumpDist;
      this._pendingCameraJumpSnapFrames = Math.max(this._pendingCameraJumpSnapFrames, 3);
      if (this._lastCameraJumpProbeXZ && nextTarget) {
        this._lastCameraJumpProbeXZ.x = nextTarget.x;
        this._lastCameraJumpProbeXZ.z = nextTarget.z;
      }
      if (this.atmosphere && typeof this.atmosphere.notifyCameraTeleportSnap === 'function') {
        this.atmosphere.notifyCameraTeleportSnap(nextTarget);
      }
    }
    if (opts?.immediate || isLongJump) {
      this.applySpatialMoodGrading(0, true);
      this.updateAerialFogAndCameraFar(0, true);
      this.updateShadowFrustumTracking(true);
      this.markShadowsDirty('camera_focus');
    }
  }

  enterDialogueCamera(speakerWorldPos, listenerWorldPos, options = {}) {
    return this.cameraController.enterDialogueCamera(speakerWorldPos, listenerWorldPos, options);
  }

  exitDialogueCamera() {
    this.cameraController.exitDialogueCamera();
  }

  // WP-02-02 Camera horizontal basis, profile, orbit/zoom, and collision hooks
  getCameraHorizontalBasis(outForward = null, outRight = null) {
    return this.cameraController.getHorizontalBasis(outForward, outRight);
  }

  setCameraProfile(profileName, overrides = null, opts = {}) {
    return this.cameraController.setCameraProfile(profileName, overrides, opts);
  }

  getCameraProfile() {
    return this.cameraController.getCameraProfile();
  }

  applyCameraOrbitDelta(deltaX, deltaY = 0, opts = {}) {
    return this.cameraController.applyOrbitDelta(deltaX, deltaY, opts);
  }

  applyCameraWheelZoom(rawDeltaY, deltaMode = 0) {
    return this.cameraController.applyWheelZoom(rawDeltaY, deltaMode);
  }

  resetCameraTransientInput() {
    this.cameraController.resetTransientInput();
  }

  setCameraCollisionResolver(resolverFn) {
    this.cameraController.setCameraCollisionResolver(resolverFn);
  }

  // WP-03-09 Spring Arm Sphere Sweep CameraCollision & Visual-Only CutawayController hooks
  setCameraCollision(cameraCollision) {
    this.cameraCollision = cameraCollision || null;
    this.cameraController.setCameraCollision(this.cameraCollision);
    return this.cameraCollision;
  }

  getCameraCollision() {
    return this.cameraCollision;
  }

  resolveCameraCollision(targetPos, desiredCamPos, options = {}) {
    return this.cameraController.resolveCameraCollision(targetPos, desiredCamPos, options);
  }

  setCutawayController(controller) {
    this.cutawayController = controller || null;
    this.tacticalCombatCamera?.setCutawayController?.(this.cutawayController);
    return this.cutawayController;
  }

  getCutawayController() {
    return this.cutawayController;
  }

  updateCutawayForFocus(focusPos = null, options = {}) {
    const resolvedFocus = focusPos || this.cameraController?.currentTarget || null;
    const camPos = options.cameraPos || this.camera?.position || null;
    if (this.cutawayController && typeof this.cutawayController.update === 'function') {
      return this.cutawayController.update(resolvedFocus, camPos, options);
    }
    if (this.tacticalCombatCamera) {
      return this.tacticalCombatCamera.updateTacticalOcclusionCutaway(camPos, resolvedFocus, {
        forceDetect: true,
        ...options,
      });
    }
    return {
      insideRoom: false,
      activeBuildingId: null,
      activeRoomId: null,
      activeFloorId: null,
      cutawayIds: [],
      activeCutawayCount: 0,
      restoredCount: 0,
      colliderMutationCount: 0,
    };
  }

  getLastFrameCameraCommitCount() {
    return this._lastFrameCameraCommitCount;
  }

  enterTacticalCombatCamera(combatCenterOrOptions = {}) {
    return this.tacticalCombatCamera.enterTacticalCombatCamera(combatCenterOrOptions);
  }

  exitTacticalCombatCamera(restorePosOrOptions = {}) {
    return this.tacticalCombatCamera.exitTacticalCombatCamera(restorePosOrOptions);
  }

  toggleTacticalTopDownOView(forceState = undefined) {
    return this.tacticalCombatCamera.toggleTacticalTopDownOView(forceState);
  }

  frameActiveCombatantAndTarget(actorPos, targetPos = null, options = {}) {
    return this.tacticalCombatCamera.frameActiveCombatantAndTarget(actorPos, targetPos, options);
  }

  updateTacticalOcclusionCutaway(cameraPos = null, focusTargets = null, options = {}) {
    return this.tacticalCombatCamera.updateTacticalOcclusionCutaway(cameraPos, focusTargets, options);
  }

  triggerBG3ActionCutInCamera(attackerPos, targetPos = null, options = {}) {
    return this.tacticalCombatCamera.triggerBG3ActionCutInCamera(attackerPos, targetPos, options);
  }

  setTacticalCombatZoomDistance(distanceM, options = {}) {
    return this.tacticalCombatCamera.setTacticalZoomDistance(distanceM, options);
  }

  getTacticalCombatCameraTelemetry() {
    return this.tacticalCombatCamera.getTacticalCameraTelemetry();
  }

  addCameraTrauma(amount = 0.35, opts = {}) {
    this.cameraController.addTrauma(amount, opts);
    this._traumaBloomKick = Math.min(0.10, this._traumaBloomKick + amount * 0.12);
  }

  triggerHitStop(durationSec = 0.055) {
    this._hitStopRemaining = Math.max(this._hitStopRemaining, durationSec);
  }

  // Tactical 3D overlays, Action Kinematics, Slash Ribbons, Fishing & Spell VFX delegations
  drawMovementPath3D(pointsArray, maxMoveDist) {
    this.vfx.drawMovementPath3D(pointsArray, maxMoveDist);
  }

  clearMovementPath3D() {
    this.vfx.clearMovementPath3D();
  }

  hideMovementPath3D() {
    this.vfx.hideMovementPath3D();
  }

  drawAoeIndicator3D(centerPos, radius, colorHex) {
    this.vfx.drawAoeIndicator3D(centerPos, radius, colorHex);
  }

  hideAoeIndicator3D() {
    this.vfx.hideAoeIndicator3D();
  }

  spawnSpellVfx(kind, fromPos, toPos, onImpact, options) {
    return this.vfx.spawnSpellVfx(kind, fromPos, toPos, onImpact, options);
  }

  spawnWeaponSlash(actorOrOrigin, style, options) {
    return this.vfx.spawnWeaponSlash(actorOrOrigin, style, options);
  }

  playActionChoreography(actorGroup, actionId, options) {
    return this.vfx.playAction(actorGroup, actionId, options);
  }

  castFishingLine(config) {
    return this.vfx.castFishingLine(config);
  }

  triggerFishingBite(intensity) {
    this.vfx.triggerFishingBite(intensity);
  }

  clearFishingLine() {
    this.vfx.clearFishingLine();
  }

  roll3DDiceMesh(targetNumber, options) {
    return this.vfx.roll3DDiceMesh(targetNumber, options);
  }

  /**
   * Casts a 3D ray from viewport coordinates (clientX, clientY) against interactableMeshes
   * and terrainMeshes, returning exact 3D hit point on bridges, cliffs, balconies, and characters.
   */
  raycastWorld(clientX, clientY, interactableMeshes = [], terrainMeshes = []) {
    const rect = this.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    this._ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this._ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this._ndc, this.camera);

    const interactList = Array.isArray(interactableMeshes)
      ? interactableMeshes.filter(Boolean)
      : [];
    const terrainList = Array.isArray(terrainMeshes)
      ? terrainMeshes.filter(Boolean)
      : [];

    const interactHits =
      interactList.length > 0 ? this.raycaster.intersectObjects(interactList, true) : [];
    const terrainHits =
      terrainList.length > 0 ? this.raycaster.intersectObjects(terrainList, true) : [];

    const firstInteract = interactHits.length > 0 ? interactHits[0] : null;
    const firstTerrain = terrainHits.length > 0 ? terrainHits[0] : null;

    if (!firstInteract && !firstTerrain) return null;

    let chosenHit = null;
    let isTerrain = false;

    if (firstInteract && firstTerrain) {
      if (firstInteract.distance <= firstTerrain.distance + 0.12) {
        chosenHit = firstInteract;
        isTerrain = false;
      } else {
        chosenHit = firstTerrain;
        isTerrain = true;
      }
    } else if (firstInteract) {
      chosenHit = firstInteract;
      isTerrain = false;
    } else {
      chosenHit = firstTerrain;
      isTerrain = true;
    }

    const normal = new THREE.Vector3(0, 1, 0);
    if (chosenHit.face && chosenHit.object) {
      normal.copy(chosenHit.face.normal).transformDirection(chosenHit.object.matrixWorld).normalize();
    }

    let entity = null;
    if (!isTerrain) {
      let cur = chosenHit.object;
      while (cur) {
        const ud = cur.userData;
        if (ud) {
          if (ud.entity !== undefined) {
            entity = ud.entity;
            break;
          }
          if (ud.character !== undefined) {
            entity = ud.character;
            break;
          }
          if (ud.interactable !== undefined) {
            entity = ud.interactable;
            break;
          }
          if (ud.entityId !== undefined || ud.id !== undefined) {
            entity = ud.entityId ?? ud.id;
            break;
          }
        }
        cur = cur.parent;
      }
      if (entity === null) {
        entity = chosenHit.object;
      }
    }

    return {
      point: chosenHit.point.clone(),
      normal,
      entity,
      isTerrain,
      object: chosenHit.object,
      distance: chosenHit.distance,
    };
  }

  /**
   * Advances camera damping + trauma shake, shadow frustum tracking,
   * animated water/lantern shader uniforms, and 3D combat/spell VFX.
   */
  update(dt) {
    const rawClampedDt = Math.min(0.1, Math.max(0.0001, dt ?? 1 / 60));

    // Camera always updates at full frame rate so trauma vibration feels crisp during Hit-Stop.
    // Single final camera position commit per frame (eliminates duplicate tactical overwrites).
    const commitsBefore = this.cameraController.getCameraCommitCount();
    const tacticalOwnsCamera = Boolean(this.tacticalCombatCamera?.ownsCameraTransform?.());
    const perspective = !tacticalOwnsCamera && !this.cameraController.inDialogue && this.perspectiveRig;
    this._cameraUpdateOptions.deferCameraCommit = tacticalOwnsCamera || Boolean(perspective);
    this._cameraUpdateOptions.deferProjection = Boolean(perspective);
    this.cameraController.update(rawClampedDt, this._cameraUpdateOptions);
    if (perspective) perspective.update(rawClampedDt);
    this._renderHands = perspective || null;
    if (this.tacticalCombatCamera?.isActiveOrTransitioning()) {
      this.tacticalCombatCamera.update(rawClampedDt);
    }
    this._lastFrameCameraCommitCount =
      this.cameraController.getCameraCommitCount() - commitsBefore;

    let worldDt = rawClampedDt;
    if (this._hitStopRemaining > 0) {
      this._hitStopRemaining = Math.max(0, this._hitStopRemaining - rawClampedDt);
      worldDt = rawClampedDt * 0.10;
    }
    this._elapsedSec += worldDt;

    if (this._traumaBloomKick > 0) {
      this._traumaBloomKick = Math.max(0, this._traumaBloomKick - rawClampedDt * 0.85);
    }

    // Detect >120m single-frame camera tour / teleport jump
    let singleFrameCameraJump = false;
    if (this.cameraController && this._lastCameraJumpProbeXZ) {
      const probePt = this.cameraController.target || this.cameraController.currentTarget;
      if (
        Number.isFinite(this._lastCameraJumpProbeXZ.x) &&
        Number.isFinite(this._lastCameraJumpProbeXZ.z)
      ) {
        const stepM = Math.hypot(
          probePt.x - this._lastCameraJumpProbeXZ.x,
          probePt.z - this._lastCameraJumpProbeXZ.z
        );
        if (stepM > TELEPORT_MOOD_SNAP_DISTANCE_M) {
          singleFrameCameraJump = true;
          this._lastCameraJumpMeters = stepM;
          this._pendingCameraJumpSnapFrames = Math.max(this._pendingCameraJumpSnapFrames, 2);
          if (this.atmosphere && typeof this.atmosphere.notifyCameraTeleportSnap === 'function') {
            this.atmosphere.notifyCameraTeleportSnap(probePt);
          }
        }
      }
      this._lastCameraJumpProbeXZ.x = probePt.x;
      this._lastCameraJumpProbeXZ.z = probePt.z;
    }

    const snapNow = singleFrameCameraJump || this._pendingCameraJumpSnapFrames > 0;
    // Spatial mood grading + View-distance/Griffon-flight Rayleigh aerial perspective & smooth camera.far (>= 3800m)
    this.applySpatialMoodGrading(rawClampedDt, snapNow, false);
    this.updateAerialFogAndCameraFar(rawClampedDt, snapNow);
    this.updateShadowFrustumTracking(snapNow);

    // Advance V17 diurnal height-fog, sky-ground hemisphere bounce, shoreline surf & sun-glint water uniforms
    if (this.vfx?.spellDirector?.pointLightRig && !this._manualSpellEnclosureOverride) {
      const autoEnc =
        this._activeSubterraneanStratumIndex > 0 ||
        (this.cameraController?.currentTarget?.y ?? 0) < this._undergroundThresholdY
          ? 'subterranean_cavern'
          : this.tacticalCombatCamera?.isInCombat && this.tacticalCombatCamera?._cutawayMeshRecords?.size > 0
            ? 'indoor_hall'
            : 'open_field';
      if (this.vfx.spellDirector.pointLightRig.enclosureMode !== autoEnc) {
        this.vfx.spellDirector.pointLightRig.setEnclosureMode(autoEnc);
      }
    }
    this._updateDiurnalHeightFogAndShaderBounce(false);
    updateShaderUniforms(this._elapsedSec, this._shaderEnvState);
    this._updateRouteCFluids(worldDt);
    this.vfx.update(worldDt, this._elapsedSec);
  }

  /**
   * Resolves the hysteresis-stabilized multi-tier shadow frustum entry for a given camera distance.
   */
  _resolveAdaptiveShadowTier(distance, immediate = false) {
    const d = Number.isFinite(distance) ? distance : 24.0;
    const maxIdx = SHADOW_ZOOM_TIERS.length - 1;

    if (immediate || !Number.isInteger(this.shadowTierIndex)) {
      for (let i = 0; i <= maxIdx; i++) {
        if (d <= SHADOW_ZOOM_TIERS[i].maxDistance) {
          this.shadowTierIndex = i;
          return SHADOW_ZOOM_TIERS[i];
        }
      }
      this.shadowTierIndex = maxIdx;
      return SHADOW_ZOOM_TIERS[maxIdx];
    }

    let idx = THREE.MathUtils.clamp(this.shadowTierIndex, 0, maxIdx);
    while (idx < maxIdx && d > SHADOW_ZOOM_TIERS[idx].maxDistance + SHADOW_TIER_HYSTERESIS_M) {
      idx += 1;
    }
    while (idx > 0 && d < SHADOW_ZOOM_TIERS[idx - 1].maxDistance - SHADOW_TIER_HYSTERESIS_M) {
      idx -= 1;
    }
    this.shadowTierIndex = idx;
    return SHADOW_ZOOM_TIERS[idx];
  }

  /**
   * Adapts physical Rayleigh aerial fog density (`scene.fog.density`) and `camera.far` (`2200m..3300m`)
   * according to both `renderDistanceViewMeters` (16..64 chunks = 256m..1024m+) and high-altitude
   * Royal Capital bird's-eye camera zoom (`distance > 40m`), keeping near/midground razor-sharp
   * while veiling 600m..1000m stepped voxel mountains in a translucent pale-blue Rayleigh haze.
   */
  updateAerialFogAndCameraFar(dt = 1 / 60, immediate = false) {
    if (!this.cameraController || !this.camera) return;

    const dist = Math.max(
      0.1,
      this.cameraController.currentDistance || this.cameraController.distance || 24.0
    );
    const camTarget = this.cameraController.currentTarget;
    const camPosY = this.camera.position?.y ?? 20.0;
    const hasSubterraneanStratum =
      this._activeSubterraneanStratumIndex > 0 && Boolean(this._activeSubterraneanProfile);
    if (hasSubterraneanStratum) {
      const subFog = THREE.MathUtils.clamp(this._activeSubterraneanFogDensity, 0.0045, 0.0075);
      if (this.scene?.fog) {
        this.scene.fog.color.set(this._activeSubterraneanProfile.fogColorHex);
        this.scene.fog.density = subFog;
        this._lastAppliedFogDensity = subFog;
        this._shaderEnvState.fogColor = this.scene.fog.color;
        this._shaderEnvState.fogDensity = subFog;
      }
      const desiredSubFar = Math.max(1200, Math.min(2600, this._baseCameraFar || 2200));
      if (Math.abs(this.camera.far - desiredSubFar) >= 0.5) {
        this.camera.far = desiredSubFar;
        this.camera.updateProjectionMatrix();
      }
      this._lastAppliedCameraFar = this.camera.far;
      return;
    }
    const underground = camTarget.y < this._undergroundThresholdY;
    const startDist = 36.0;
    const maxDist = Math.max(startDist + 1.0, this.cameraController.maxDistance || 125.0);

    const mood = this._regionalMoodState;
    const isFlight = Boolean(mood?.isAerialFlight);
    const flightAlt = Math.max(
      mood?.aerialAltitudeM ?? 0.0,
      Math.max(0.0, camTarget.y),
      Math.max(0.0, camPosY - 14.0)
    );
    const altitudeT = THREE.MathUtils.clamp((flightAlt - 12.0) / 72.0, 0.0, 1.0);
    const zoomT =
      !underground && dist > startDist
        ? THREE.MathUtils.clamp((dist - startDist) / (maxDist - startDist), 0.0, 1.0)
        : 0.0;
    const landPreset =
      PEACEFUL_LANDFORM_MOOD_PRESETS[mood?.landformCategory || 'plains'] ||
      PEACEFUL_LANDFORM_MOOD_PRESETS.plains;
    const landformPanoramaT = landPreset.panoramaFarFloorM > 0 ? 0.65 : 0.0;
    const panoramaT = underground
      ? 0.0
      : THREE.MathUtils.clamp(
          Math.max(isFlight ? 1.0 : 0.0, altitudeT, zoomT, landformPanoramaT),
          0.0,
          1.0
        );

    // 1. View-Distance, Mountain-Sea Vista & Griffon High-Altitude Smooth Far Plane (automatically covers >= 3800m)
    const targetBaseFar = Math.max(
      computeBaseCameraFarForViewMeters(this.renderDistanceViewMeters),
      this._explicitCameraFarFloor
    );
    this._baseCameraFar = targetBaseFar;

    let targetFar = targetBaseFar;
    if (!underground && panoramaT > 1e-3) {
      const minAerialFar = Math.max(
        landPreset.panoramaFarFloorM || 3800.0,
        THREE.MathUtils.lerp(3800.0, 4550.0, panoramaT)
      );
      const expandedBaseFar = targetBaseFar * (1.0 + 0.16 * panoramaT);
      targetFar = Math.max(minAerialFar, expandedBaseFar);
    }

    if (
      immediate ||
      typeof dt !== 'number' ||
      dt <= 0 ||
      !Number.isFinite(this._smoothedCameraFar) ||
      this._smoothedCameraFar <= 0
    ) {
      this._smoothedCameraFar = targetFar;
    } else {
      this._smoothedCameraFar = damp(this._smoothedCameraFar, targetFar, 7.5, Math.min(0.25, dt));
    }

    const desiredFar = Math.round(this._smoothedCameraFar);
    if (Math.abs(this.camera.far - desiredFar) >= 0.5) {
      this.camera.far = desiredFar;
      this.camera.updateProjectionMatrix();
    }
    this._lastAppliedCameraFar = this.camera.far;

    // 2. View-Distance-Adaptive Rayleigh FogExp2 Transmittance + High-Altitude / Landform Attenuation
    const fog = this.scene?.fog;
    if (fog && typeof fog.density === 'number') {
      const viewFogScale = computeRayleighFogScaleForViewMeters(this.renderDistanceViewMeters);
      let zoomAttenuation = 1.0;
      if (!underground && dist > startDist) {
        zoomAttenuation = THREE.MathUtils.clamp(Math.pow(startDist / dist, 1.08), 0.30, 1.0);
      }
      if (!underground && (isFlight || altitudeT > 0.05)) {
        const flightAtten = THREE.MathUtils.lerp(1.0, 0.38, Math.max(isFlight ? 0.72 : 0.0, altitudeT));
        zoomAttenuation = Math.min(zoomAttenuation, flightAtten);
      }

      const landFogScale = mood
        ? 1.0 +
          (mood.currentOceanWeight || 0) * (PEACEFUL_LANDFORM_MOOD_PRESETS.ocean_coast.fogDensityScale - 1.0) +
          (mood.currentAlpineWeight || 0) * (PEACEFUL_LANDFORM_MOOD_PRESETS.alpine_plateau.fogDensityScale - 1.0) +
          (mood.currentVolcanoWeight || 0) * (PEACEFUL_LANDFORM_MOOD_PRESETS.volcanic_caldera.fogDensityScale - 1.0)
        : 1.0;
      const hostileProf = resolveHostileMoodProfile(mood?.profileId || mood?.factionId);
      const hostileFogScale = mood
        ? THREE.MathUtils.lerp(1.0, hostileProf.fogDensityMul || 1.18, mood.currentHostileWeight || 0)
        : 1.0;
      const combinedScale = viewFogScale * zoomAttenuation * landFogScale * hostileFogScale;

      if (Math.abs(fog.density - this._lastAppliedFogDensity) > 1e-7) {
        this._weatherBaseFogDensity = THREE.MathUtils.clamp(
          fog.density / Math.max(1e-4, combinedScale),
          0.00018,
          0.012
        );
        this._baseFogDensity = this._weatherBaseFogDensity;
      }

      const effectiveFogDensity = THREE.MathUtils.clamp(
        this._weatherBaseFogDensity * combinedScale,
        0.00015,
        0.012
      );
      this.viewDistanceFogScale = viewFogScale;
      this.aerialFogAttenuation = zoomAttenuation;
      fog.density = effectiveFogDensity;
      this._lastAppliedFogDensity = effectiveFogDensity;
      this._shaderEnvState.fogColor = fog.color;
      this._shaderEnvState.fogDensity = effectiveFogDensity;
    }
  }

  /**
   * Synchronizes zoom- and render-distance-adaptive `shadowHalfExtent`, `sunLight.target.position`,
   * `sunLight.position`, and `sunLight.shadow.matrix` to `cameraController.currentTarget`, quantizing
   * the shadow center onto the exact Light-View-Space texel grid to eliminate pan shimmer while casting
   * knife-sharp shadows through battlements, Gothic flying buttresses, and Guild Hall eaves.
   */
  updateShadowFrustumTracking(immediateTier = false) {
    if (!this.sunLight || !this.cameraController) return;

    const camTarget = this.cameraController.currentTarget;
    this._sunFocusSmoothed.copy(camTarget);

    const hasSubterraneanStratum =
      this._activeSubterraneanStratumIndex > 0 && Boolean(this._activeSubterraneanProfile);
    const underground = hasSubterraneanStratum || camTarget.y < this._undergroundThresholdY;
    const shadowCam = this.sunLight.shadow.camera;

    const zoomDist = this.cameraController.currentDistance || this.cameraController.distance || 24.0;
    let desiredHalfExtent = this._fixedShadowHalfExtent;
    if (hasSubterraneanStratum) {
      desiredHalfExtent = 46.0;
    } else if (underground) {
      desiredHalfExtent = 42.0;
    } else if (this.adaptiveShadowFrustum) {
      const tierEntry = this._resolveAdaptiveShadowTier(zoomDist, immediateTier);
      const viewShadowScale = this._computeViewDistanceShadowScale();
      desiredHalfExtent = Math.round(tierEntry.halfExtent * viewShadowScale * 10) / 10;
    }

    const subStandoff = 54.0;
    const desiredStandoff = hasSubterraneanStratum
      ? subStandoff
      : underground
        ? this._undergroundShadowDistance
        : this._computeSurfaceShadowStandoff(desiredHalfExtent);
    const modeChanged = underground !== this._isUndergroundShadowMode;
    const extentChanged =
      Math.abs(shadowCam.right - desiredHalfExtent) > 1e-4 ||
      (!underground && Math.abs(this._surfaceShadowDistance - desiredStandoff) >= 1.0);

    if (modeChanged || extentChanged) {
      shadowCam.left = -desiredHalfExtent;
      shadowCam.right = desiredHalfExtent;
      shadowCam.top = desiredHalfExtent;
      shadowCam.bottom = -desiredHalfExtent;

      if (underground) {
        if (modeChanged) {
          this._savedSurfaceSunIntensity = this.sunLight.intensity;
          this._savedSurfaceSunColor.copy(this.sunLight.color);
          this._isUndergroundShadowMode = true;
        }
        shadowCam.near = 1.5;
        shadowCam.far = hasSubterraneanStratum ? 132.0 : 68.0;
        this.sunLight.shadow.bias = hasSubterraneanStratum ? -0.00012 : -0.00022;
        this.sunLight.shadow.normalBias = this.isSoftwareRenderer ? 0.022 : 0.015;
      } else {
        if (modeChanged) {
          this._isUndergroundShadowMode = false;
          this.sunLight.intensity = this._savedSurfaceSunIntensity;
          this.sunLight.color.copy(this._savedSurfaceSunColor);
        }
        this._surfaceShadowDistance = desiredStandoff;
        shadowCam.near = 2.5;
        shadowCam.far = Math.max(268.0, Math.round(this._surfaceShadowDistance * 2.02));
        const extentScale = desiredHalfExtent / 42.0;
        this.sunLight.shadow.bias =
          -0.000085 * THREE.MathUtils.clamp(1.0 + (extentScale - 1.0) * 0.22, 1.0, 1.45);
        const baseNormalBias = this.isSoftwareRenderer ? 0.022 : 0.014;
        this.sunLight.shadow.normalBias =
          baseNormalBias * THREE.MathUtils.clamp(extentScale * 0.90, 0.95, 2.10);
      }
      shadowCam.updateProjectionMatrix();
    }

    const dir = this._shadowLightDir;
    if (hasSubterraneanStratum) {
      dir.copy(this._activeSubterraneanSkylightDir);
      this.sunLight.intensity = this._activeSubterraneanProfile.skylightIntensity;
      this.sunLight.color.set(this._activeSubterraneanProfile.skylightColorHex);
    } else if (underground) {
      dir.copy(this._undergroundLightDir);
      if (this.sunLight.intensity > 1.08) {
        this._savedSurfaceSunIntensity = this.sunLight.intensity;
      }
      this.sunLight.intensity = Math.min(this._savedSurfaceSunIntensity, 1.08);
      this.sunLight.color.copy(this._savedSurfaceSunColor).lerp(this._undergroundVaultTint, 0.38);
    } else {
      this._savedSurfaceSunIntensity = this.sunLight.intensity;
      this._savedSurfaceSunColor.copy(this.sunLight.color);
      if (this._sunOffset.lengthSq() > 1e-6) {
        dir.copy(this._sunOffset).normalize();
      } else {
        dir.copy(this._goldenSunOffset).normalize();
      }
    }

    // Orthonormal Light-View basis (right = X_light, up = Y_light, dir = Z_light) matching shadowCamera.lookAt
    const upRef = Math.abs(dir.y) > 0.995 ? this._shadowFallbackUp : this._shadowWorldUp;
    shadowCam.up.copy(upRef);
    const right = this._shadowLightRight.crossVectors(upRef, dir).normalize();
    const up = this._shadowLightUp.crossVectors(dir, right).normalize();

    const mapW = Math.max(1, this.sunLight.shadow.mapSize.x || this.shadowMapWidth || 1024);
    const frustumHalf = Math.abs(shadowCam.right) || desiredHalfExtent || 42.0;
    const texelSize = (frustumHalf * 2.0) / mapW;
    this.shadowHalfExtent = frustumHalf;
    this.shadowFrustumSize = frustumHalf;
    this.shadowMapWidth = mapW;
    this.shadowTexelSize = texelSize;

    // Quantize focus coordinates in Light-View space so world static vertices retain invariant sub-texel phase
    const uSnap = Math.round(camTarget.dot(right) / texelSize) * texelSize;
    const vSnap = Math.round(camTarget.dot(up) / texelSize) * texelSize;
    const wSnap = Math.round(camTarget.dot(dir) / texelSize) * texelSize;

    const snappedTarget = this._shadowSnappedTarget
      .set(0, 0, 0)
      .addScaledVector(right, uSnap)
      .addScaledVector(up, vSnap)
      .addScaledVector(dir, wSnap);

    const standoff = hasSubterraneanStratum
      ? subStandoff
      : underground
        ? this._undergroundShadowDistance
        : this._surfaceShadowDistance;
    this.sunLight.target.position.copy(snappedTarget);
    this.sunLight.position.copy(snappedTarget).addScaledVector(dir, standoff);

    this.sunLight.target.updateMatrixWorld(true);
    this.sunLight.updateMatrixWorld(true);
    // Changing the lookup matrix without updating its depth map makes stationary
    // geometry swim. Commit both in _evaluateDirtyShadowUpdate, immediately before draw.

    this._shaderSunDir.copy(dir);

    // Keep Non-Shadow-Casting Backlight Sky-Fill DirectionalLight aimed directly at backlit cliff/wall faces
    if (this.skyBackFillLight && this._skyBackFillDir) {
      const horizLen = Math.hypot(dir.x, dir.z);
      if (horizLen > 1e-4) {
        this._skyBackFillDir.set(-dir.x / horizLen, 0.24, -dir.z / horizLen).normalize();
      } else {
        this._skyBackFillDir.set(-0.68, 0.24, -0.68).normalize();
      }
      this.skyBackFillLight.target.position.copy(snappedTarget);
      this.skyBackFillLight.position.copy(snappedTarget).addScaledVector(this._skyBackFillDir, 84.0);
      this.skyBackFillLight.target.updateMatrixWorld(true);
      this.skyBackFillLight.updateMatrixWorld(true);
    }
  }

  /**
   * Evaluates dirty-triggered shadow map update policy with zero per-frame allocations.
   * Sets `renderer.shadowMap.autoUpdate = false` and raises `renderer.shadowMap.needsUpdate = true`
   * ONLY when sun direction, camera position/target, player anchor, frustum, or explicit dirty flag changes.
   */
  _commitSunShadow() {
    const shadow = this.sunLight.shadow;
    if (!this._isUndergroundShadowMode) {
      const slope = 1 - Math.abs(this._shadowLightDir.y);
      const texel = this.shadowTexelSize;
      shadow.normalBias = THREE.MathUtils.clamp(texel * (.27 + .23 * slope), .009, .049);
      shadow.bias = -THREE.MathUtils.clamp(texel * (.23 + .16 * slope) /
        (shadow.camera.far - shadow.camera.near), .000025, .00019);
    }
    shadow.updateMatrices(this.sunLight);
  }

  _evaluateDirtyShadowUpdate() {
    const shadowMap = this.renderer?.shadowMap;
    if (!shadowMap) return false;
    const preset = this.renderBudget.getPreset();
    if (!preset.shadowEnabled || !this.sunLight?.castShadow || this.shadowMapWidth <= 0) {
      shadowMap.enabled = false;
      shadowMap.autoUpdate = false;
      shadowMap.needsUpdate = false;
      return false;
    }

    shadowMap.enabled = true;
    if (preset.shadowUpdatePolicy === 'always') {
      shadowMap.autoUpdate = true;
      this._commitSunShadow();
      shadowMap.needsUpdate = true;
      return true;
    }

    shadowMap.autoUpdate = false;

    const sunDir = this._shadowLightDir || this._shaderSunDir;
    const camPos = this.camera?.position;
    const camTarget = this.cameraController?.currentTarget;
    const sub = this._shadowSubjectAnchor;
    const hasSub = Boolean(this._hasShadowSubjectAnchor);

    const shouldUpdate = this.renderBudget.shadowTracker.evaluateAndCommit(
      sunDir ? sunDir.x : 0,
      sunDir ? sunDir.y : 1,
      sunDir ? sunDir.z : 0,
      camPos ? camPos.x : 0,
      camPos ? camPos.y : 0,
      camPos ? camPos.z : 0,
      camTarget ? camTarget.x : 0,
      camTarget ? camTarget.y : 0,
      camTarget ? camTarget.z : 0,
      hasSub,
      hasSub && sub ? sub.x : 0,
      hasSub && sub ? sub.y : 0,
      hasSub && sub ? sub.z : 0,
      this.shadowHalfExtent || 42.0,
      this.shadowMapWidth || preset.shadowMapSize,
      Boolean(this._isUndergroundShadowMode || this._activeSubterraneanStratumIndex > 0),
      this._frameDtAvg > .024 ? 3 : this._frameDtAvg > .018 || preset.shadowMapSize <= 1024 ? 2 : 1
    );

    if (shouldUpdate) this._commitSunShadow();
    shadowMap.needsUpdate = shouldUpdate;
    return shouldUpdate;
  }

  /**
   * Updates (if dt is provided), synchronizes continent-wide texel-snapped shadow camera matrices,
   * evaluates dirty-triggered shadow map invalidation, preserves manual multi-pass renderer.info
   * stats for FrameProbe, and renders the 3D scene within active RenderBudget constraints.
   */
  render(dt) {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let sampleDt = typeof dt === 'number' && dt > 0 ? dt : 1 / 60;
    if (this._lastRenderWallMs > 0) {
      const wallDt = (nowMs - this._lastRenderWallMs) / 1000;
      if (wallDt > 0.25) {
        sampleDt = 1 / 60;
      } else if (wallDt >= 0.002) {
        sampleDt = Math.max(wallDt, typeof dt === 'number' ? dt : 0);
      }
    }
    this._lastRenderWallMs = nowMs;
    this._frameDtAvg = this._frameDtAvg * 0.88 + sampleDt * 0.12;

    if (typeof dt === 'number') {
      this.update(dt);
    } else {
      this.applySpatialMoodGrading(sampleDt, false, false);
      this.updateAerialFogAndCameraFar(sampleDt, false);
      this.updateShadowFrustumTracking();
      this._updateDiurnalHeightFogAndShaderBounce(false);
      updateShaderUniforms(this._elapsedSec, this._shaderEnvState);
    }

    if (this._activeSubterraneanStratumIndex > 0 && this._activeSubterraneanProfile) {
      this._enforceActiveSubterraneanStratumLights();
    }

    // Reset per-frame budget counters and apply dirty-triggered shadow update policy
    const sky = this._atmosphericPerspectiveState;
    const glow = this._isUndergroundShadowMode ? .84 :
      Math.min(1, sky.nightWeight + .78 * sky.duskWeight + .42 * sky.dawnWeight);
    this.warmLights.beginFrame(this.cameraController.currentTarget, this.camera.position,
      glow, this._elapsedSec, Math.min(sampleDt, .1));
    this.renderBudget.beginFrame();
    this._evaluateDirtyShadowUpdate();

    // Preserve renderer.info.autoReset = false & manual reset before render pass so FrameProbe
    // captures complete multi-pass draw/triangle statistics (shadow + scene + optional composer).
    if (this.renderer.info) {
      this.renderer.info.autoReset = false;
      this.renderer.info.reset?.();
    }

    const useComposer =
      this.renderBudget.getPreset().bloomEnabled &&
      this.bloomPass?.enabled !== false &&
      typeof this.composer?.render === 'function';

    if (useComposer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
    this._renderHands?.renderViewmodel(this.renderer);
  }

  setSpellLightEnclosureMode(mode = null) {
    if (!mode || mode === 'auto') {
      this._manualSpellEnclosureOverride = false;
      return this.vfx?.spellDirector?.pointLightRig?.enclosureMode || 'open_field';
    }
    this._manualSpellEnclosureOverride = true;
    return this.vfx?.spellDirector?.setEnvironmentEnclosureMode(mode) || mode;
  }

  dispose() {
    if (typeof window !== 'undefined' && this._onWindowResize) {
      window.removeEventListener('resize', this._onWindowResize);
    }
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
    }
    this.atmosphere = null;
    if (this.scene && this._envRenderTarget && this.scene.environment === this._envRenderTarget.texture) {
      this.scene.environment = null;
    }
    this._envRenderTarget?.dispose?.();
    this._envRenderTarget = null;
    this._pmremGenerator?.dispose?.();
    this._pmremGenerator = null;
    this._hasProceduralEnvironmentProbe = false;
    this.cutawayController?.restoreAll?.(true);
    this.cutawayController = null;
    this.cameraCollision = null;
    this.tacticalCombatCamera?.dispose?.();
    this.cameraController.dispose();
    this.vfx.dispose();
    this._disposeRouteCFluidAssets();
    this._disposePostProcessingPipeline();
    if (this._injectedComposerBundle) {
      this._injectedComposerBundle.bloomPass?.dispose?.();
      this._injectedComposerBundle.outputPass?.dispose?.();
      this._injectedComposerBundle.renderPass?.dispose?.();
      this._injectedComposerBundle.composer?.dispose?.();
      this._injectedComposerBundle = null;
    }
    this._disposeSunShadowMap();
    this.renderer.dispose?.();
    if (this.domElement && this.container && this.domElement.parentElement === this.container) {
      this.container.removeChild(this.domElement);
    }
  }
}
