/**
 * @file src/engine/hybrid/HeightFogAndAtmosphereUpgrade.js
 * Wave 7 Track A (W7-A) — Route C 3-Tier Analytic Height Fog, Sun Shafts & Instanced GPU Weather.
 *
 * Implements V20 Dimension 3.4.3 & Blueprint Section 9.4 continuous atmospheric media:
 * - 3-tier analytic height fog uniforms (ground mist, valley band, distant horizon aerial
 *   scatter + Mie sun forward scatter) with exact CPU/GLSL parity helper.
 * - Volumetric sun-shaft cone/billboard rig (tier-gated: hidden on LOW, 3 on MEDIUM, 6 on HIGH).
 * - Instanced GPU weather particle field (`THREE.InstancedMesh`) supporting 5 weather modes:
 *   `rain`, `snow`, `ember_ash`, `pollen`, `autumn_leaves` (plus `none`), wrapping seamlessly
 *   in a GPU vertex shader around `uFocusPos` with zero per-frame CPU particle allocation.
 * - Tagged `RENDER_DOMAINS.ATMOSPHERE_FOG`, zero CSS blur, deterministic update, full `dispose()`.
 */

import * as THREE from 'three';
import {
  SHADER_QUALITY_TIERS,
  normalizeShaderQualityTier,
  resolveShaderQualityConfig,
} from '../ShaderQuality.js';
import {
  RENDER_DOMAINS,
  tagRenderDomain,
  createDisposalRegistry,
} from './RenderDomainPolicy.js';

export const WEATHER_PARTICLE_MODES = Object.freeze({
  NONE: 'none',
  RAIN: 'rain',
  SNOW: 'snow',
  EMBER_ASH: 'ember_ash',
  POLLEN: 'pollen',
  AUTUMN_LEAVES: 'autumn_leaves',
});

export const WEATHER_PARTICLE_MODE_LIST = Object.freeze(Object.values(WEATHER_PARTICLE_MODES));

const WEATHER_MODE_ALIASES = Object.freeze({
  none: WEATHER_PARTICLE_MODES.NONE,
  clear: WEATHER_PARTICLE_MODES.NONE,
  rain: WEATHER_PARTICLE_MODES.RAIN,
  storm: WEATHER_PARTICLE_MODES.RAIN,
  downpour: WEATHER_PARTICLE_MODES.RAIN,
  snow: WEATHER_PARTICLE_MODES.SNOW,
  blizzard: WEATHER_PARTICLE_MODES.SNOW,
  ember_ash: WEATHER_PARTICLE_MODES.EMBER_ASH,
  ash: WEATHER_PARTICLE_MODES.EMBER_ASH,
  ember: WEATHER_PARTICLE_MODES.EMBER_ASH,
  volcanic_ash_rain: WEATHER_PARTICLE_MODES.EMBER_ASH,
  pollen: WEATHER_PARTICLE_MODES.POLLEN,
  spores: WEATHER_PARTICLE_MODES.POLLEN,
  autumn_leaves: WEATHER_PARTICLE_MODES.AUTUMN_LEAVES,
  leaves: WEATHER_PARTICLE_MODES.AUTUMN_LEAVES,
});

const WEATHER_MODE_PROFILES = Object.freeze({
  [WEATHER_PARTICLE_MODES.NONE]: Object.freeze({
    code: 0,
    colorA: 0xffffff,
    colorB: 0xffffff,
    fallSpeed: 0.0,
    driftAmp: 0.0,
    quadWidth: 0.01,
    quadHeight: 0.01,
    opacity: 0.0,
    buoyant: false,
  }),
  [WEATHER_PARTICLE_MODES.RAIN]: Object.freeze({
    code: 1,
    colorA: 0xc2d8eb,
    colorB: 0x9bb8d4,
    fallSpeed: 15.5,
    driftAmp: 0.35,
    quadWidth: 0.022,
    quadHeight: 0.56,
    opacity: 0.58,
    buoyant: false,
  }),
  [WEATHER_PARTICLE_MODES.SNOW]: Object.freeze({
    code: 2,
    colorA: 0xf4f8fc,
    colorB: 0xdbe7f2,
    fallSpeed: 2.1,
    driftAmp: 1.45,
    quadWidth: 0.095,
    quadHeight: 0.095,
    opacity: 0.82,
    buoyant: false,
  }),
  [WEATHER_PARTICLE_MODES.EMBER_ASH]: Object.freeze({
    code: 3,
    colorA: 0xff7b2e,
    colorB: 0x5c5350,
    fallSpeed: -1.35, // gently rising embers/cinders
    driftAmp: 1.65,
    quadWidth: 0.075,
    quadHeight: 0.075,
    opacity: 0.86,
    buoyant: true,
  }),
  [WEATHER_PARTICLE_MODES.POLLEN]: Object.freeze({
    code: 4,
    colorA: 0xf7e79c,
    colorB: 0xd6f0b6,
    fallSpeed: -0.25,
    driftAmp: 1.85,
    quadWidth: 0.068,
    quadHeight: 0.068,
    opacity: 0.68,
    buoyant: true,
  }),
  [WEATHER_PARTICLE_MODES.AUTUMN_LEAVES]: Object.freeze({
    code: 5,
    colorA: 0xc95228,
    colorB: 0xd99b26,
    fallSpeed: 2.6,
    driftAmp: 2.15,
    quadWidth: 0.145,
    quadHeight: 0.095,
    opacity: 0.90,
    buoyant: false,
  }),
});

/**
 * 3-tier regional height fog presets calibrated to the 4 polities + subterranean strata.
 */
export const REGION_FOG_PRESETS = Object.freeze({
  morningstar_valley: Object.freeze({
    groundMistColor: 0xd9e3ec,
    groundMistDensity: 0.014,
    groundMistBaseY: 1.5,
    groundMistFalloff: 0.16,
    valleyBandColor: 0xb5cae0,
    valleyBandDensity: 0.0085,
    valleyBandCenterY: 12.0,
    valleyBandHalfHeight: 7.5,
    horizonScatterColor: 0x89aed2,
    horizonScatterDensity: 0.0032,
    horizonStartM: 42.0,
    horizonEndM: 280.0,
    sunScatterColor: 0xffe4b5,
    sunScatterPower: 6.0,
  }),
  copperanvil_forge: Object.freeze({
    groundMistColor: 0x5b524d,
    groundMistDensity: 0.018,
    groundMistBaseY: 0.0,
    groundMistFalloff: 0.12,
    valleyBandColor: 0x736258,
    valleyBandDensity: 0.011,
    valleyBandCenterY: 14.0,
    valleyBandHalfHeight: 9.0,
    horizonScatterColor: 0x6b7078,
    horizonScatterDensity: 0.0040,
    horizonStartM: 36.0,
    horizonEndM: 240.0,
    sunScatterColor: 0xffb36b,
    sunScatterPower: 5.0,
  }),
  emeraldbough_glade: Object.freeze({
    groundMistColor: 0xc8e0d8,
    groundMistDensity: 0.017,
    groundMistBaseY: 2.0,
    groundMistFalloff: 0.18,
    valleyBandColor: 0x9fc2bd,
    valleyBandDensity: 0.0095,
    valleyBandCenterY: 10.5,
    valleyBandHalfHeight: 6.5,
    horizonScatterColor: 0x7ca7b0,
    horizonScatterDensity: 0.0035,
    horizonStartM: 38.0,
    horizonEndM: 260.0,
    sunScatterColor: 0xf7eec2,
    sunScatterPower: 6.5,
  }),
  ironthorn_frostpass: Object.freeze({
    groundMistColor: 0xc7d6e6,
    groundMistDensity: 0.020,
    groundMistBaseY: 3.0,
    groundMistFalloff: 0.14,
    valleyBandColor: 0x9bb2c9,
    valleyBandDensity: 0.012,
    valleyBandCenterY: 16.0,
    valleyBandHalfHeight: 8.5,
    horizonScatterColor: 0x7b93ad,
    horizonScatterDensity: 0.0044,
    horizonStartM: 32.0,
    horizonEndM: 220.0,
    sunScatterColor: 0xdcebf7,
    sunScatterPower: 7.0,
  }),
  subterranean_mist: Object.freeze({
    groundMistColor: 0x1d3138,
    groundMistDensity: 0.024,
    groundMistBaseY: -2.0,
    groundMistFalloff: 0.20,
    valleyBandColor: 0x182832,
    valleyBandDensity: 0.014,
    valleyBandCenterY: 6.0,
    valleyBandHalfHeight: 5.0,
    horizonScatterColor: 0x142129,
    horizonScatterDensity: 0.0062,
    horizonStartM: 20.0,
    horizonEndM: 120.0,
    sunScatterColor: 0x4b707a,
    sunScatterPower: 4.0,
  }),
});

/**
 * Reusable GLSL fragment chunk for I7 integration into terrain/water/world shaders.
 */
export const HEIGHT_FOG_GLSL_CHUNK = /* glsl */ `
uniform vec3 uGroundMistColor;
uniform float uGroundMistDensity;
uniform float uGroundMistBaseY;
uniform float uGroundMistFalloff;
uniform vec3 uValleyBandColor;
uniform float uValleyBandDensity;
uniform float uValleyBandCenterY;
uniform float uValleyBandHalfHeight;
uniform vec3 uHorizonScatterColor;
uniform float uHorizonScatterDensity;
uniform float uHorizonStartM;
uniform float uHorizonEndM;
uniform vec3 uSunScatterColor;
uniform float uSunScatterPower;
uniform vec3 uSunDir;
uniform float uFogEnabled;

vec3 applyRouteCHeightFog(vec3 baseColor, vec3 worldPos, vec3 camPos) {
  if (uFogEnabled < 0.5) return baseColor;
  vec3 ray = worldPos - camPos;
  float dist = length(ray);
  vec3 viewDir = ray / max(dist, 1e-5);
  float midY = 0.5 * (camPos.y + worldPos.y);

  // Tier 1: Exponential ground mist
  float groundH = max(0.0, midY - uGroundMistBaseY);
  float rhoGround = uGroundMistDensity * exp(-uGroundMistFalloff * groundH);
  float groundFog = 1.0 - exp(-rhoGround * dist);

  // Tier 2: Gaussian valley band shelf
  float bandNorm = (midY - uValleyBandCenterY) / max(0.5, uValleyBandHalfHeight);
  float rhoValley = uValleyBandDensity * exp(-bandNorm * bandNorm);
  float valleyFog = 1.0 - exp(-rhoValley * dist);

  // Tier 3: Distant horizon aerial perspective + Mie sun forward scatter
  float horT = smoothstep(uHorizonStartM, max(uHorizonStartM + 1.0, uHorizonEndM), dist);
  float horizonFog = clamp(horT * (1.0 - exp(-uHorizonScatterDensity * dist * 1.45)), 0.0, 0.96);
  float sunAlign = pow(max(dot(viewDir, normalize(uSunDir)), 0.0), max(1.0, uSunScatterPower));
  vec3 horizonCol = mix(uHorizonScatterColor, uSunScatterColor, clamp(sunAlign * 0.45, 0.0, 0.45));

  vec3 col = mix(baseColor, uGroundMistColor, clamp(groundFog, 0.0, 0.88));
  col = mix(col, uValleyBandColor, clamp(valleyFog, 0.0, 0.82));
  col = mix(col, horizonCol, horizonFog);
  return col;
}
`;

function clamp(v, lo, hi) {
  if (!Number.isFinite(v)) return lo;
  return v < lo ? lo : v > hi ? hi : v;
}

function createMulberry32(seed) {
  let a = (Number.isFinite(seed) ? Math.floor(seed) : 9001) >>> 0;
  return function nextRand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function safeNormalizedVec3(v, fx = 0.45, fy = 0.78, fz = 0.43) {
  const x = v && Number.isFinite(v.x) ? v.x : fx;
  const y = v && Number.isFinite(v.y) ? v.y : fy;
  const z = v && Number.isFinite(v.z) ? v.z : fz;
  const len = Math.hypot(x, y, z);
  if (len < 1e-6) return [fx, fy, fz];
  return [x / len, y / len, z / len];
}

export function normalizeWeatherParticleMode(mode) {
  if (typeof mode !== 'string') return WEATHER_PARTICLE_MODES.NONE;
  const k = mode.trim().toLowerCase();
  return WEATHER_MODE_ALIASES[k] || WEATHER_PARTICLE_MODES.NONE;
}

/**
 * Deterministic CPU analytic evaluator matching `HEIGHT_FOG_GLSL_CHUNK`.
 */
export function evaluateAnalyticHeightFog(cameraPos, targetPos, uniforms) {
  const cx = cameraPos?.x ?? 0;
  const cy = cameraPos?.y ?? 2;
  const cz = cameraPos?.z ?? 0;
  const tx = targetPos?.x ?? 0;
  const ty = targetPos?.y ?? 0;
  const tz = targetPos?.z ?? 0;

  const dx = tx - cx;
  const dy = ty - cy;
  const dz = tz - cz;
  const dist = Math.hypot(dx, dy, dz);
  if (!uniforms || uniforms.uFogEnabled?.value < 0.5 || dist < 1e-5) {
    return { groundFog: 0, valleyFog: 0, horizonFog: 0, combinedFactor: 0 };
  }

  const midY = 0.5 * (cy + ty);
  const groundH = Math.max(0, midY - (uniforms.uGroundMistBaseY?.value ?? 1.5));
  const rhoGround =
    (uniforms.uGroundMistDensity?.value ?? 0.014) *
    Math.exp(-(uniforms.uGroundMistFalloff?.value ?? 0.16) * groundH);
  const groundFog = clamp(1.0 - Math.exp(-rhoGround * dist), 0.0, 0.88);

  const bandNorm =
    (midY - (uniforms.uValleyBandCenterY?.value ?? 12.0)) /
    Math.max(0.5, uniforms.uValleyBandHalfHeight?.value ?? 7.5);
  const rhoValley =
    (uniforms.uValleyBandDensity?.value ?? 0.0085) * Math.exp(-bandNorm * bandNorm);
  const valleyFog = clamp(1.0 - Math.exp(-rhoValley * dist), 0.0, 0.82);

  const startM = uniforms.uHorizonStartM?.value ?? 42.0;
  const endM = Math.max(startM + 1.0, uniforms.uHorizonEndM?.value ?? 280.0);
  const ht = clamp((dist - startM) / (endM - startM), 0.0, 1.0);
  const horSmooth = ht * ht * (3.0 - 2.0 * ht);
  const horizonFog = clamp(
    horSmooth * (1.0 - Math.exp(-(uniforms.uHorizonScatterDensity?.value ?? 0.0032) * dist * 1.45)),
    0.0,
    0.96
  );

  const transmittance = (1.0 - groundFog) * (1.0 - valleyFog) * (1.0 - horizonFog);
  const combinedFactor = clamp(1.0 - transmittance, 0.0, 1.0);
  return { groundFog, valleyFog, horizonFog, combinedFactor };
}

/* ============================================================================
 * SUN SHAFT SHADER & GPU INSTANCED WEATHER SHADER (ZERO CSS BLUR)
 * ========================================================================== */

const SUN_SHAFT_VERTEX_GLSL = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;

void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const SUN_SHAFT_FRAGMENT_GLSL = /* glsl */ `
uniform vec3 uShaftColor;
uniform float uShaftOpacity;
uniform float uTime;

varying vec2 vUv;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;

void main() {
  vec3 V = normalize(cameraPosition - vWorldPos);
  // Soft volumetric grazing attenuation along cone edge (pure analytic GPU fade)
  float edgeSoft = pow(abs(dot(normalize(vWorldNormal), V)), 1.65);
  float verticalFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
  float shimmer = 0.88 + 0.12 * sin(uTime * 0.9 + vUv.x * 12.566);
  float alpha = clamp(edgeSoft * verticalFade * shimmer * uShaftOpacity, 0.0, 0.42);
  gl_FragColor = vec4(uShaftColor, alpha);
}
`;

const GPU_WEATHER_VERTEX_GLSL = /* glsl */ `
attribute vec4 aParticleSeed;

uniform float uTime;
uniform vec3 uFocusPos;
uniform vec3 uVolumeExtent;
uniform vec3 uWindVec;
uniform float uFallSpeed;
uniform float uDriftAmp;
uniform float uQuadWidth;
uniform float uQuadHeight;
uniform float uWeatherModeCode;

varying vec2 vUv;
varying float vMixFactor;
varying float vFade;

void main() {
  vUv = uv;
  vMixFactor = aParticleSeed.w;

  // Deterministic wrapping box around player focus position (zero CPU particle loops!)
  vec3 baseNorm = aParticleSeed.xyz;
  float phase = aParticleSeed.w * 6.2831853;

  vec3 rawPos = baseNorm * uVolumeExtent;
  rawPos.y -= uTime * uFallSpeed * (0.78 + 0.44 * aParticleSeed.w);
  rawPos.x += uWindVec.x * uTime * 0.85 + sin(uTime * 1.8 + phase) * uDriftAmp;
  rawPos.z += uWindVec.z * uTime * 0.85 + cos(uTime * 1.5 + phase * 1.3) * uDriftAmp;

  // Wrap smoothly into centered box around uFocusPos
  vec3 rel = mod(rawPos - uFocusPos + uVolumeExtent * 0.5, uVolumeExtent) - uVolumeExtent * 0.5;
  vec3 worldCenter = uFocusPos + rel;

  // Smooth fade near volume outer boundaries so particles never pop
  vec3 edgeDist = 1.0 - abs(rel) / max(uVolumeExtent * 0.5, vec3(0.1));
  vFade = clamp(min(edgeDist.x, min(edgeDist.y, edgeDist.z)) * 4.5, 0.0, 1.0);

  // Camera-facing billboard basis with velocity/wind slant for rain or tumble for leaves
  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

  vec2 localPt = position.xy;
  if (uWeatherModeCode > 4.5) {
    // Autumn leaves gentle 2D tumble
    float ang = uTime * 2.4 + phase;
    float cs = cos(ang);
    float sn = sin(ang);
    localPt = vec2(localPt.x * cs - localPt.y * sn, localPt.x * sn + localPt.y * cs);
  }

  vec3 offset = camRight * (localPt.x * uQuadWidth) + camUp * (localPt.y * uQuadHeight);
  if (uWeatherModeCode > 0.5 && uWeatherModeCode < 1.5) {
    // Rain streaks lean subtly with horizontal wind
    offset += vec3(uWindVec.x, 0.0, uWindVec.z) * (localPt.y * 0.035);
  }

  vec4 worldPos = vec4(worldCenter + offset, 1.0);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

const GPU_WEATHER_FRAGMENT_GLSL = /* glsl */ `
uniform vec3 uParticleColorA;
uniform vec3 uParticleColorB;
uniform float uParticleOpacity;
uniform float uWeatherIntensity;
uniform float uWeatherModeCode;

varying vec2 vUv;
varying float vMixFactor;
varying float vFade;

void main() {
  vec2 centered = vUv * 2.0 - 1.0;
  float mask = 1.0;

  if (uWeatherModeCode > 0.5 && uWeatherModeCode < 1.5) {
    // Rain: sharp tapered vertical streak
    float rx = 1.0 - smoothstep(0.15, 0.95, abs(centered.x));
    float ry = 1.0 - smoothstep(0.35, 1.0, abs(centered.y));
    mask = rx * ry;
  } else if (uWeatherModeCode > 4.5) {
    // Autumn leaf diamond silhouette
    float d = abs(centered.x) * 0.9 + abs(centered.y) * 1.1;
    mask = 1.0 - smoothstep(0.65, 0.98, d);
  } else {
    // Snow / ember / pollen soft circular disc
    float r = length(centered);
    mask = 1.0 - smoothstep(0.30, 0.98, r);
  }

  float alpha = clamp(mask * vFade * uParticleOpacity * uWeatherIntensity, 0.0, 0.95);
  if (alpha < 0.01) discard;

  vec3 col = mix(uParticleColorA, uParticleColorB, vMixFactor);
  gl_FragColor = vec4(col, alpha);
}
`;

function getTierInstanceCount(tier) {
  if (tier === SHADER_QUALITY_TIERS.LOW) return 160;
  if (tier === SHADER_QUALITY_TIERS.HIGH) return 900;
  return 420;
}

function getTierSunShaftCount(tier) {
  if (tier === SHADER_QUALITY_TIERS.LOW) return 0;
  if (tier === SHADER_QUALITY_TIERS.HIGH) return 6;
  return 3;
}

/**
 * Route C 3-Tier Height Fog, Sun-Shaft Rig, and Instanced GPU Weather Controller.
 */
export class HeightFogAtmosphereController {
  constructor(options = {}) {
    this.tier = normalizeShaderQualityTier(options.tier ?? options.qualityTier ?? SHADER_QUALITY_TIERS.MEDIUM);
    this.resolvedQuality = resolveShaderQualityConfig(this.tier);
    this.weatherMode = normalizeWeatherParticleMode(options.weatherMode ?? WEATHER_PARTICLE_MODES.NONE);
    this.weatherIntensity = clamp(options.weatherIntensity ?? 1.0, 0.0, 1.0);
    this.regionPreset = options.regionPreset && REGION_FOG_PRESETS[options.regionPreset]
      ? options.regionPreset
      : 'morningstar_valley';

    this._rng = createMulberry32(options.seed ?? 4207);
    this._registry = createDisposalRegistry(RENDER_DOMAINS.ATMOSPHERE_FOG);
    this._disposed = false;
    this._elapsedSec = 0.0;
    this._maxInstances = 900;
    this._maxSunShafts = 6;

    const fogInit = REGION_FOG_PRESETS[this.regionPreset];
    const [sx, sy, sz] = safeNormalizedVec3(options.sunDir, 0.45, 0.72, 0.52);

    // 1. 3-tier analytic height fog shared uniform block
    this.uniforms = {
      uGroundMistColor: { value: new THREE.Color(fogInit.groundMistColor) },
      uGroundMistDensity: { value: fogInit.groundMistDensity },
      uGroundMistBaseY: { value: fogInit.groundMistBaseY },
      uGroundMistFalloff: { value: fogInit.groundMistFalloff },

      uValleyBandColor: { value: new THREE.Color(fogInit.valleyBandColor) },
      uValleyBandDensity: { value: fogInit.valleyBandDensity },
      uValleyBandCenterY: { value: fogInit.valleyBandCenterY },
      uValleyBandHalfHeight: { value: fogInit.valleyBandHalfHeight },

      uHorizonScatterColor: { value: new THREE.Color(fogInit.horizonScatterColor) },
      uHorizonScatterDensity: { value: fogInit.horizonScatterDensity },
      uHorizonStartM: { value: fogInit.horizonStartM },
      uHorizonEndM: { value: fogInit.horizonEndM },
      uSunScatterColor: { value: new THREE.Color(fogInit.sunScatterColor) },
      uSunScatterPower: { value: fogInit.sunScatterPower },

      uSunDir: { value: new THREE.Vector3(sx, sy, sz) },
      uWindVec: { value: new THREE.Vector3(0.4, 0.0, 0.25) },
      uTime: { value: 0.0 },
      uFogEnabled: { value: options.fogEnabled === false ? 0.0 : 1.0 },
      uQualityLevel: { value: this.resolvedQuality.level },
    };

    this.root = new THREE.Group();
    this.root.name = 'RouteC_HeightFogAndAtmosphere';

    this._buildSunShaftRig();
    this._buildWeatherField();

    this.setQualityTier(this.tier);
    this.setWeatherMode(this.weatherMode, this.weatherIntensity);

    tagRenderDomain(this.root, RENDER_DOMAINS.ATMOSPHERE_FOG, {
      metadata: {
        tier: this.tier,
        regionPreset: this.regionPreset,
        weatherMode: this.weatherMode,
      },
    });
    this.root.dispose = () => this.dispose();

    if (options.parentScene && typeof options.parentScene.add === 'function') {
      options.parentScene.add(this.root);
    }
  }

  _buildSunShaftRig() {
    this.sunShaftGroup = new THREE.Group();
    this.sunShaftGroup.name = 'SunShaftRig';

    this._frameState = { time: 0, shaftOpacity: 0, activeWeatherInstances: 0 };
    this._shaftUniforms = {
      uShaftColor: { value: new THREE.Color(0xffe8bd) },
      uShaftOpacity: { value: 0.16 },
      uTime: { value: 0.0 },
    };

    const shaftGeo = this._registry.trackGeometry(new THREE.ConeGeometry(3.2, 22.0, 10, 1, true));
    const shaftMat = this._registry.trackMaterial(
      new THREE.ShaderMaterial({
        name: 'RouteC_SunShaftMaterial',
        uniforms: this._shaftUniforms,
        vertexShader: SUN_SHAFT_VERTEX_GLSL,
        fragmentShader: SUN_SHAFT_FRAGMENT_GLSL,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );

    this.sunShaftMaterial = shaftMat;
    this.sunShaftMeshes = [];

    for (let i = 0; i < this._maxSunShafts; i += 1) {
      const m = new THREE.Mesh(shaftGeo, shaftMat);
      m.name = `SunShaft_${i}`;
      const angle = (i / this._maxSunShafts) * Math.PI * 2.0;
      const radius = 12.0 + (i % 3) * 7.5;
      m.position.set(Math.cos(angle) * radius, 12.0, Math.sin(angle) * radius);
      m.userData.baseOffset = { x: Math.cos(angle) * radius, y: 12.0, z: Math.sin(angle) * radius };
      this.sunShaftGroup.add(m);
      this.sunShaftMeshes.push(m);
    }

    this.root.add(this.sunShaftGroup);
  }

  _buildWeatherField() {
    const quadGeo = this._registry.trackGeometry(new THREE.PlaneGeometry(1, 1));
    const seedArray = new Float32Array(this._maxInstances * 4);
    for (let i = 0; i < this._maxInstances; i += 1) {
      seedArray[i * 4] = this._rng();
      seedArray[i * 4 + 1] = this._rng();
      seedArray[i * 4 + 2] = this._rng();
      seedArray[i * 4 + 3] = this._rng();
    }
    quadGeo.setAttribute('aParticleSeed', new THREE.InstancedBufferAttribute(seedArray, 4));

    const wp = WEATHER_MODE_PROFILES[this.weatherMode];
    this._weatherUniforms = {
      uTime: { value: 0.0 },
      uFocusPos: { value: new THREE.Vector3(0, 2, 0) },
      uVolumeExtent: { value: new THREE.Vector3(34, 22, 34) },
      uWindVec: { value: new THREE.Vector3(0.4, 0.0, 0.25) },
      uFallSpeed: { value: wp.fallSpeed },
      uDriftAmp: { value: wp.driftAmp },
      uQuadWidth: { value: wp.quadWidth },
      uQuadHeight: { value: wp.quadHeight },
      uWeatherModeCode: { value: wp.code },
      uParticleColorA: { value: new THREE.Color(wp.colorA) },
      uParticleColorB: { value: new THREE.Color(wp.colorB) },
      uParticleOpacity: { value: wp.opacity },
      uWeatherIntensity: { value: this.weatherIntensity },
    };

    const weatherMat = this._registry.trackMaterial(
      new THREE.ShaderMaterial({
        name: 'RouteC_GPUWeatherField',
        uniforms: this._weatherUniforms,
        vertexShader: GPU_WEATHER_VERTEX_GLSL,
        fragmentShader: GPU_WEATHER_FRAGMENT_GLSL,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );

    this.weatherMaterial = weatherMat;
    this.weatherFieldMesh = new THREE.InstancedMesh(quadGeo, weatherMat, this._maxInstances);
    this.weatherFieldMesh.name = 'GPUWeatherParticleField';
    this.weatherFieldMesh.frustumCulled = false;

    const identity = new THREE.Matrix4();
    for (let i = 0; i < this._maxInstances; i += 1) {
      this.weatherFieldMesh.setMatrixAt(i, identity);
    }
    this.weatherFieldMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.weatherFieldMesh);
  }

  /**
   * Switches active ShaderQuality tier (`LOW`, `MEDIUM`, `HIGH`), updating fog quality
   * level, active sun-shaft count, and GPU weather instance count without GPU leaks.
   */
  setQualityTier(tier) {
    if (this._disposed) return this;
    this.tier = normalizeShaderQualityTier(tier);
    this.resolvedQuality = resolveShaderQualityConfig(this.tier);
    this.uniforms.uQualityLevel.value = this.resolvedQuality.level;

    const activeShafts = getTierSunShaftCount(this.tier);
    this.sunShaftGroup.visible = activeShafts > 0;
    for (let i = 0; i < this.sunShaftMeshes.length; i += 1) {
      this.sunShaftMeshes[i].visible = i < activeShafts;
    }

    const activeInstances = getTierInstanceCount(this.tier);
    this.weatherFieldMesh.count = activeInstances;

    if (this.root.userData?.renderDomainMeta) {
      this.root.userData.renderDomainMeta.tier = this.tier;
    }
    return this;
  }

  /**
   * Switches active GPU weather particle field preset (`none`, `rain`, `snow`,
   * `ember_ash`, `pollen`, `autumn_leaves`).
   */
  setWeatherMode(mode, intensity = 1.0) {
    if (this._disposed) return this;
    this.weatherMode = normalizeWeatherParticleMode(mode);
    this.weatherIntensity = clamp(Number.isFinite(intensity) ? intensity : 1.0, 0.0, 1.0);
    const wp = WEATHER_MODE_PROFILES[this.weatherMode];

    this._weatherUniforms.uWeatherModeCode.value = wp.code;
    this._weatherUniforms.uFallSpeed.value = wp.fallSpeed;
    this._weatherUniforms.uDriftAmp.value = wp.driftAmp;
    this._weatherUniforms.uQuadWidth.value = wp.quadWidth;
    this._weatherUniforms.uQuadHeight.value = wp.quadHeight;
    this._weatherUniforms.uParticleColorA.value.setHex(wp.colorA);
    this._weatherUniforms.uParticleColorB.value.setHex(wp.colorB);
    this._weatherUniforms.uParticleOpacity.value = wp.opacity;
    this._weatherUniforms.uWeatherIntensity.value = this.weatherIntensity;

    this.weatherFieldMesh.visible = this.weatherMode !== WEATHER_PARTICLE_MODES.NONE && this.weatherIntensity > 0.01;
    return this;
  }

  /**
   * Applies one of the canonical regional 3-tier height fog presets.
   */
  setRegionFogPreset(presetId) {
    if (this._disposed) return this;
    const key = presetId && REGION_FOG_PRESETS[presetId] ? presetId : 'morningstar_valley';
    this.regionPreset = key;
    const p = REGION_FOG_PRESETS[key];

    this.uniforms.uGroundMistColor.value.setHex(p.groundMistColor);
    this.uniforms.uGroundMistDensity.value = p.groundMistDensity;
    this.uniforms.uGroundMistBaseY.value = p.groundMistBaseY;
    this.uniforms.uGroundMistFalloff.value = p.groundMistFalloff;

    this.uniforms.uValleyBandColor.value.setHex(p.valleyBandColor);
    this.uniforms.uValleyBandDensity.value = p.valleyBandDensity;
    this.uniforms.uValleyBandCenterY.value = p.valleyBandCenterY;
    this.uniforms.uValleyBandHalfHeight.value = p.valleyBandHalfHeight;

    this.uniforms.uHorizonScatterColor.value.setHex(p.horizonScatterColor);
    this.uniforms.uHorizonScatterDensity.value = p.horizonScatterDensity;
    this.uniforms.uHorizonStartM.value = p.horizonStartM;
    this.uniforms.uHorizonEndM.value = p.horizonEndM;
    this.uniforms.uSunScatterColor.value.setHex(p.sunScatterColor);
    this.uniforms.uSunScatterPower.value = p.sunScatterPower;

    return this;
  }

  getFogUniforms() {
    return this.uniforms;
  }

  evaluateHeightFogFactor(cameraPos, targetPos) {
    return evaluateAnalyticHeightFog(cameraPos, targetPos, this.uniforms);
  }

  /**
   * Deterministically updates height fog, sun shafts, and GPU weather field uniforms.
   */
  update(dt = 0, time = undefined, state = {}) {
    if (this._disposed) return null;
    const safeDt = Number.isFinite(dt) && dt >= 0 ? Math.min(dt, 0.25) : 0;
    this._elapsedSec = Number.isFinite(time) ? time : this._elapsedSec + safeDt;

    this.uniforms.uTime.value = this._elapsedSec;
    this._shaftUniforms.uTime.value = this._elapsedSec;
    this._weatherUniforms.uTime.value = this._elapsedSec;

    if (state.focusPos && typeof state.focusPos === 'object') {
      const fx = Number.isFinite(state.focusPos.x) ? state.focusPos.x : 0;
      const fy = Number.isFinite(state.focusPos.y) ? state.focusPos.y : 2;
      const fz = Number.isFinite(state.focusPos.z) ? state.focusPos.z : 0;
      this._weatherUniforms.uFocusPos.value.set(fx, fy, fz);
      this.sunShaftGroup.position.set(fx, fy, fz);
    }

    if (state.windVec && typeof state.windVec === 'object') {
      const wx = clamp(Number.isFinite(state.windVec.x) ? state.windVec.x : 0, -30, 30);
      const wy = clamp(Number.isFinite(state.windVec.y) ? state.windVec.y : 0, -15, 15);
      const wz = clamp(Number.isFinite(state.windVec.z) ? state.windVec.z : 0, -30, 30);
      this.uniforms.uWindVec.value.set(wx, wy, wz);
      this._weatherUniforms.uWindVec.value.set(wx, wy, wz);
    }

    if (state.sunDir && typeof state.sunDir === 'object') {
      const dir = this.uniforms.uSunDir.value.copy(state.sunDir);
      if (!(dir.lengthSq() > 1e-12) || !Number.isFinite(dir.lengthSq())) dir.set(.45, .72, .52);
      dir.normalize();
    }

    if (state.sunColor !== undefined) {
      this._shaftUniforms.uShaftColor.value.set(state.sunColor);
    }

    if (Number.isFinite(state.weatherIntensity)) {
      this.weatherIntensity = clamp(state.weatherIntensity, 0.0, 1.0);
      this._weatherUniforms.uWeatherIntensity.value = this.weatherIntensity;
      this.weatherFieldMesh.visible =
        this.weatherMode !== WEATHER_PARTICLE_MODES.NONE && this.weatherIntensity > 0.01;
    }

    if (Number.isFinite(state.fogDensityScale)) {
      const scale = clamp(state.fogDensityScale, 0.0, 3.0);
      const preset = REGION_FOG_PRESETS[this.regionPreset];
      this.uniforms.uGroundMistDensity.value = preset.groundMistDensity * scale;
      this.uniforms.uValleyBandDensity.value = preset.valleyBandDensity * scale;
      this.uniforms.uHorizonScatterDensity.value = preset.horizonScatterDensity * scale;
    }

    // Orient sun shafts along sun direction & modulate visibility by sun elevation + cloud cover
    const sunDir = this.uniforms.uSunDir.value;
    const cloudCover = clamp(Number.isFinite(state.cloudCover) ? state.cloudCover : 0.25, 0.0, 1.0);
    const sunElevFactor = clamp((sunDir.y - 0.06) / 0.42, 0.0, 1.0);
    const activeShaftCount = getTierSunShaftCount(this.tier);
    const shaftOpacity =
      activeShaftCount > 0 ? clamp(sunElevFactor * (1.0 - cloudCover * 0.75) * 0.22, 0.0, 0.24) : 0.0;
    this._shaftUniforms.uShaftOpacity.value = shaftOpacity;
    this.sunShaftGroup.visible = activeShaftCount > 0 && shaftOpacity > 0.005;

    if (this.sunShaftGroup.visible) {
      const tiltX = clamp(-sunDir.z * 0.65, -0.75, 0.75);
      const tiltZ = clamp(sunDir.x * 0.65, -0.75, 0.75);
      for (let i = 0; i < activeShaftCount; i += 1) {
        const mesh = this.sunShaftMeshes[i];
        mesh.rotation.set(tiltX, 0, tiltZ);
      }
    }

    const frame = this._frameState;
    frame.time = this._elapsedSec;
    frame.shaftOpacity = shaftOpacity;
    frame.activeWeatherInstances = this.weatherFieldMesh.visible ? this.weatherFieldMesh.count : 0;
    return frame;
  }

  getState() {
    return {
      tier: this.tier,
      weatherMode: this.weatherMode,
      weatherIntensity: this.weatherIntensity,
      regionPreset: this.regionPreset,
      activeWeatherInstances: this.weatherFieldMesh.visible ? this.weatherFieldMesh.count : 0,
      activeSunShafts: this.sunShaftGroup.visible ? getTierSunShaftCount(this.tier) : 0,
      disposed: this._disposed,
    };
  }

  /**
   * Disposes all GPU geometries, materials, and instanced weather buffers cleanly. Idempotent.
   */
  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    if (this.root.parent) {
      this.root.parent.remove(this.root);
    }
    this._registry.dispose();
    if (this.root.userData?.hybridDisposal) {
      this.root.userData.hybridDisposal.disposed = true;
    }
  }
}

export function createHeightFogAtmosphereController(options = {}) {
  return new HeightFogAtmosphereController(options);
}
