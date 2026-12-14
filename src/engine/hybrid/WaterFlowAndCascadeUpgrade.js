/**
 * @file src/engine/hybrid/WaterFlowAndCascadeUpgrade.js
 * Wave 7 Track A (W7-A) — Route C Continuous Flow-Map Water & Curved Cascade Ribbon.
 *
 * Implements V20 Dimension 3.4.2 & Blueprint Section 9.4 continuous fluid rendering:
 * - `createFlowWaterMaterial(options)`: Three.js `ShaderMaterial` tagged `FLUID_WATER`
 *   with Vlachos dual-phase UV Flow Map scrolling, shore depth foam & Beer-Lambert
 *   refraction/transmittance blend, Fresnel sky reflection, and directional specular
 *   sparkle — strictly adhering to `ShaderQuality` tier presets (`LOW`/`MEDIUM`/`HIGH`)
 *   and WP-01-03 anti-whiteout highlight clamp ceilings.
 * - `createCascadeRibbonMesh(options)`: Parabolic curved waterfall ribbon `BufferGeometry`
 *   with dual-phase rushing curtain shader + base splash mist `THREE.Sprite` group using
 *   procedural soft alpha `DataTexture` (zero CSS blur, headless Node compatible).
 * - Full deterministic `update(dt, time, windVec, sunDir)` and idempotent `dispose()`.
 */

import * as THREE from 'three';
import {
  SHADER_QUALITY_TIERS,
  normalizeShaderQualityTier,
  resolveShaderQualityConfig,
  buildStaticShaderDefines,
  preprocessGlslWithDefines,
} from '../ShaderQuality.js';
import {
  RENDER_DOMAINS,
  tagRenderDomain,
  createDisposalRegistry,
} from './RenderDomainPolicy.js';

/**
 * Water body artistic presets aligned with V20 Dimension 3.4.2 table.
 */
export const WATER_BODY_PRESETS = Object.freeze({
  mountain_stream: Object.freeze({
    shallowColor: 0x4ca8a3,
    midColor: 0x25747c,
    deepColor: 0x164253,
    bedRefractColor: 0x6b604e,
    foamColor: 0xe6f4f7,
    skyReflectColor: 0x89b7db,
    beerExtinction: [1.25, 0.48, 0.34],
    flowSpeed: 1.45,
    flowStrength: 0.42,
    shoreFoamDepthM: 0.42,
    opacity: 0.90,
  }),
  emerald_lake: Object.freeze({
    shallowColor: 0x4f9d8c,
    midColor: 0x266c69,
    deepColor: 0x143b42,
    bedRefractColor: 0x4c5d49,
    foamColor: 0xdff2ec,
    skyReflectColor: 0x90b9c8,
    beerExtinction: [1.15, 0.42, 0.46],
    flowSpeed: 0.42,
    flowStrength: 0.22,
    shoreFoamDepthM: 0.28,
    opacity: 0.88,
  }),
  copper_underground: Object.freeze({
    shallowColor: 0x4a6b78,
    midColor: 0x294452,
    deepColor: 0x152530,
    bedRefractColor: 0x3b3d42,
    foamColor: 0xcbd9e0,
    skyReflectColor: 0x526b7a,
    beerExtinction: [1.55, 0.88, 0.62],
    flowSpeed: 0.68,
    flowStrength: 0.30,
    shoreFoamDepthM: 0.30,
    opacity: 0.93,
  }),
  morningstar_river: Object.freeze({
    shallowColor: 0x5d9984,
    midColor: 0x336d68,
    deepColor: 0x1c454a,
    bedRefractColor: 0x6e5c45,
    foamColor: 0xe8f3ed,
    skyReflectColor: 0x8db6d6,
    beerExtinction: [1.45, 0.62, 0.48],
    flowSpeed: 0.92,
    flowStrength: 0.34,
    shoreFoamDepthM: 0.36,
    opacity: 0.91,
  }),
  pelagic_ocean: Object.freeze({
    shallowColor: 0x2f8799,
    midColor: 0x17546e,
    deepColor: 0x0b2c44,
    bedRefractColor: 0x455863,
    foamColor: 0xe4f3f8,
    skyReflectColor: 0x7caad4,
    beerExtinction: [1.65, 0.56, 0.28],
    flowSpeed: 0.82,
    flowStrength: 0.32,
    shoreFoamDepthM: 0.50,
    opacity: 0.94,
  }),
  arcane_tainted: Object.freeze({
    shallowColor: 0x33476b,
    midColor: 0x202c4d,
    deepColor: 0x11172e,
    bedRefractColor: 0x2a243b,
    foamColor: 0xb7c9eb,
    skyReflectColor: 0x5d6fa6,
    beerExtinction: [1.80, 1.05, 0.52],
    flowSpeed: 0.74,
    flowStrength: 0.36,
    shoreFoamDepthM: 0.34,
    opacity: 0.93,
  }),
});

function clamp(v, lo, hi) {
  if (!Number.isFinite(v)) return lo;
  return v < lo ? lo : v > hi ? hi : v;
}

function safeVec2(v, fallbackX = 0, fallbackY = 1) {
  if (!v || typeof v !== 'object') return [fallbackX, fallbackY];
  const x = Number.isFinite(v.x) ? v.x : fallbackX;
  const y = Number.isFinite(v.z) ? v.z : Number.isFinite(v.y) ? v.y : fallbackY;
  return [x, y];
}

function safeNormalizedVec3(v, fx = 0.45, fy = 0.78, fz = 0.43) {
  let x = v && Number.isFinite(v.x) ? v.x : fx;
  let y = v && Number.isFinite(v.y) ? v.y : fy;
  let z = v && Number.isFinite(v.z) ? v.z : fz;
  const len = Math.hypot(x, y, z);
  if (len < 1e-6) return [fx, fy, fz];
  return [x / len, y / len, z / len];
}

/**
 * Generates a deterministic procedural RGBA Flow Map DataTexture.
 * Channel layout (V20 Dimension 3.4.2 A):
 * - R: flowX mapped from [-1, 1] to [0, 255]
 * - G: flowZ mapped from [-1, 1] to [0, 255]
 * - B: flow speed in [0, 255]
 * - A: turbulence / foam propensity in [0, 255]
 */
export function createProceduralFlowMapTexture(options = {}) {
  const size = Math.max(8, Math.min(128, Math.round(options.size || 32)));
  const [rawDirX, rawDirZ] = safeVec2(options.flowDir, 0.0, 1.0);
  const dLen = Math.hypot(rawDirX, rawDirZ) || 1.0;
  const dirX = rawDirX / dLen;
  const dirZ = rawDirZ / dLen;
  const curl = clamp(options.curlStrength ?? 0.24, 0.0, 0.85);
  const data = new Uint8Array(size * size * 4);

  for (let iy = 0; iy < size; iy += 1) {
    const v = iy / size;
    for (let ix = 0; ix < size; ix += 1) {
      const u = ix / size;
      // Smooth periodic eddy perturbation
      const angle = u * Math.PI * 2.0;
      const angle2 = v * Math.PI * 2.0;
      const swirlX = Math.sin(angle2 * 2.0 + Math.cos(angle)) * curl;
      const swirlZ = Math.cos(angle * 2.0 + Math.sin(angle2)) * curl;

      let fx = dirX + swirlX;
      let fz = dirZ + swirlZ;
      const len = Math.hypot(fx, fz) || 1.0;
      fx /= len;
      fz /= len;

      // Speed slightly faster in mid-channel, slower & more turbulent near edges
      const edgeDist = Math.min(u, 1.0 - u, v, 1.0 - v) * 2.0;
      const speed = clamp(0.55 + 0.40 * Math.sin(edgeDist * Math.PI * 0.5), 0.15, 1.0);
      const turb = clamp(0.28 + 0.55 * (1.0 - edgeDist) + 0.17 * Math.abs(Math.sin(angle * 3.0 + angle2 * 2.0)), 0.0, 1.0);

      const p = (iy * size + ix) * 4;
      data[p] = Math.round(clamp(fx * 0.5 + 0.5, 0, 1) * 255);
      data[p + 1] = Math.round(clamp(fz * 0.5 + 0.5, 0, 1) * 255);
      data[p + 2] = Math.round(speed * 255);
      data[p + 3] = Math.round(turb * 255);
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a soft radial alpha mist DataTexture (pure GPU texture, zero CSS blur).
 */
function createProceduralMistSpriteTexture(size = 32) {
  const s = Math.max(8, Math.min(64, size));
  const data = new Uint8Array(s * s * 4);
  const half = (s - 1) * 0.5;
  for (let y = 0; y < s; y += 1) {
    for (let x = 0; x < s; x += 1) {
      const dx = (x - half) / Math.max(1, half);
      const dy = (y - half) / Math.max(1, half);
      const r = Math.hypot(dx, dy);
      const falloff = clamp(1.0 - r, 0.0, 1.0);
      const smooth = falloff * falloff * (3.0 - 2.0 * falloff);
      // Subtle cloudy radial wobble
      const ang = Math.atan2(dy, dx);
      const wisp = 0.85 + 0.15 * Math.sin(ang * 3.0 + r * 4.0);
      const alpha = Math.round(clamp(smooth * wisp, 0.0, 1.0) * 255);
      const idx = (y * s + x) * 4;
      data[idx] = 236;
      data[idx + 1] = 246;
      data[idx + 2] = 250;
      data[idx + 3] = alpha;
    }
  }
  const tex = new THREE.DataTexture(data, s, s, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/* ============================================================================
 * FLOW WATER SHADER SOURCES (STATIC #ifdef TIERED)
 * ========================================================================== */

const FLOW_WATER_VERTEX_GLSL = /* glsl */ `
attribute float aWaterDepth;

uniform float uTime;
uniform float uFlowSpeed;
uniform float uWaveAmplitude;
uniform vec2 uWindVec;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vUv;
varying float vDepthM;

void main() {
  vUv = uv;
  float depthM = aWaterDepth > 0.01 ? aWaterDepth : 1.15;
  vDepthM = depthM;

  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vec3 wNormal = normalize(mat3(modelMatrix) * normal);

  float shoalDamp = 0.25 + 0.75 * smoothstep(0.08, 0.55, depthM);
  float amp = uWaveAmplitude * shoalDamp * smoothstep(0.45, 0.90, abs(wNormal.y));
  vec2 waveDir = normalize(uWindVec + vec2(0.001, 0.45));
  vec2 orthoDir = vec2(-waveDir.y, waveDir.x);
  float t = uTime * uFlowSpeed;

#ifdef FLOW_WATER_DUAL_PHASE
  float ph1 = dot(worldPos.xz, waveDir) * 1.65 - t * 2.05;
  float ph2 = dot(worldPos.xz, orthoDir) * 2.30 - t * 1.45;
  float h = (sin(ph1) * 0.60 + cos(ph2) * 0.40) * amp;
  vec2 grad = (waveDir * (cos(ph1) * 1.65 * 0.60) - orthoDir * (sin(ph2) * 2.30 * 0.40)) * amp;
  worldPos.y += h;
  wNormal = normalize(wNormal + vec3(-grad.x * 1.15, 0.0, -grad.y * 1.15));
#else
  float ph1 = dot(worldPos.xz, waveDir) * 1.35 - t * 1.60;
  worldPos.y += sin(ph1) * amp * 0.75;
#endif

  vWorldPos = worldPos.xyz;
  vWorldNormal = wNormal;
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

const FLOW_WATER_FRAGMENT_GLSL = /* glsl */ `
uniform sampler2D uFlowMap;
uniform float uTime;
uniform float uFlowSpeed;
uniform float uFlowCycleRate;
uniform float uFlowStrength;
uniform float uFlowMapScale;
uniform float uDetailScale;
uniform float uFlowPhaseA;
uniform float uFlowPhaseB;
uniform float uFlowPhaseBlend;
uniform vec2 uWindVec;
uniform float uWindFlowInfluence;

uniform vec3 uShallowColor;
uniform vec3 uMidColor;
uniform vec3 uDeepColor;
uniform vec3 uBedRefractColor;
uniform vec3 uFoamColor;
uniform vec3 uSkyReflectColor;
uniform vec3 uSunColor;
uniform vec3 uSunDir;
uniform vec3 uBeerExtinction;
uniform float uShoreFoamDepthM;
uniform float uOpacity;

// Anti-whiteout highlight clamp ceilings from ShaderQuality presets
uniform float uMaxFresnel;
uniform float uFresnelPower;
uniform float uMaxSpecularHdr;
uniform float uMaxFoamMix;
uniform float uMaxFoamLuminance;
uniform float uMaxCombinedHdr;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vUv;
varying float vDepthM;

float fwHash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float fwNoise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(fwHash21(i), fwHash21(i + vec2(1.0, 0.0)), f.x),
    mix(fwHash21(i + vec2(0.0, 1.0)), fwHash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 toCam = cameraPosition - vWorldPos;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 1e-5);
  vec3 L = normalize(uSunDir);
  float depthM = clamp(vDepthM, 0.04, 5.5);

  vec4 flowSample = texture2D(uFlowMap, vWorldPos.xz * uFlowMapScale + vUv * 0.15);
  vec2 flowDir = (flowSample.rg * 2.0 - 1.0) * max(0.18, flowSample.b) + uWindVec * uWindFlowInfluence;
  float turbulence = flowSample.a;

  float ripple = 0.5;
  vec3 shadeN = N;

#ifdef FLOW_WATER_DUAL_PHASE
  // Dual-phase Vlachos UV flow scrolling (prevents UV stretching over time)
  vec2 baseUv = vWorldPos.xz * uDetailScale;
  vec2 uv0 = baseUv - flowDir * uFlowPhaseA * uFlowStrength;
  vec2 uv1 = baseUv - flowDir * uFlowPhaseB * uFlowStrength;
  float n0 = fwNoise2(uv0 * 2.4) * 0.65 + fwNoise2(uv0 * 5.2 + 1.7) * 0.35;
  float n1 = fwNoise2(uv1 * 2.4 + 3.1) * 0.65 + fwNoise2(uv1 * 5.2 - 2.3) * 0.35;
  ripple = mix(n0, n1, uFlowPhaseBlend);

  float distFade = 1.0 - smoothstep(30.0, 82.0, camDist);
  vec2 gradN = vec2(n0 - n1, ripple - 0.5) * (0.20 * distFade);
  shadeN = normalize(N + vec3(gradN.x, 0.0, gradN.y));
#else
  vec2 uv0 = vWorldPos.xz * uDetailScale - flowDir * uTime * 0.25;
  ripple = fwNoise2(uv0 * 2.1);
#endif

  // Beer-Lambert depth absorption & shallow bed refraction blend
  vec3 transmittance = exp(-uBeerExtinction * depthM);
  float midT = smoothstep(0.25, 1.55, depthM);
  float deepT = smoothstep(1.20, 3.60, depthM);
  vec3 waterBody = mix(mix(uShallowColor, uMidColor, midT), uDeepColor, deepT);

#ifdef FLOW_WATER_REFRACTION_BLEND
  float refractWeight = clamp(transmittance.g * 0.58, 0.0, 0.65);
  vec3 bedCol = uBedRefractColor * (0.86 + 0.28 * ripple);
  #ifdef FLOW_WATER_CAUSTICS
  float caustDist = 1.0 - smoothstep(12.0, 34.0, camDist);
  float caust = pow(clamp(1.0 - abs(ripple * 2.0 - 1.0), 0.0, 1.0), 3.0) * caustDist * max(L.y, 0.0);
  bedCol += uSunColor * (caust * 0.24);
  #endif
  vec3 col = mix(waterBody, bedCol, refractWeight);
#else
  vec3 col = waterBody;
#endif

  // Clamped Schlick Fresnel sky reflection
  float NdotV = clamp(dot(shadeN, V), 0.02, 1.0);
  float rawFresnel = 0.03 + 0.97 * pow(1.0 - NdotV, uFresnelPower);
  float fresnel = min(rawFresnel, uMaxFresnel);
  col = mix(col, uSkyReflectColor, fresnel * 0.72);

  // Directional sun specular sparkle (clamped below bloom whiteout ceiling)
  vec3 H = normalize(L + V);
  float NdotH = max(dot(shadeN, H), 0.0);
  float sunVis = smoothstep(-0.04, 0.24, L.y);
  float sparkle = smoothstep(0.52, 0.90, ripple);
  float spec = pow(NdotH, 72.0) * (0.45 + 0.55 * sparkle) * sunVis;
  col += uSunColor * min(spec * 0.85, uMaxSpecularHdr);

#ifdef FLOW_WATER_SHORE_FOAM
  // Shore depth foam modulated by local turbulence & flowing noise (no uniform hard stripe)
  float shoreProx = 1.0 - smoothstep(0.06, max(0.12, uShoreFoamDepthM), depthM);
  float foamWave = smoothstep(0.42, 0.78, ripple * 0.65 + turbulence * 0.55);
  float foamMask = min(shoreProx * foamWave * 1.15, uMaxFoamMix);
  vec3 safeFoam = min(uFoamColor, vec3(uMaxFoamLuminance));
  col = mix(col, safeFoam, foamMask);
#endif

  // Final HDR ceiling clamp
  col = min(col, vec3(uMaxCombinedHdr));
  float alpha = clamp(mix(0.68, uOpacity, smoothstep(0.08, 0.95, depthM)), 0.45, 0.98);
  gl_FragColor = vec4(col, alpha);
}
`;

/**
 * Builds a Route C `FLUID_WATER` custom ShaderMaterial implementing dual-phase UV
 * Flow Map scrolling, shore depth foam/refraction blend, Fresnel sky reflection,
 * and directional specular sparkle, scaled by `ShaderQuality`.
 */
export function createFlowWaterMaterial(options = {}) {
  const tier = normalizeShaderQualityTier(options.tier ?? options.qualityTier ?? SHADER_QUALITY_TIERS.MEDIUM);
  const resolved = resolveShaderQualityConfig(tier, options.featureOverrides || null);
  const sc = resolved.water.specularClamp;
  const preset =
    WATER_BODY_PRESETS[options.waterPreset || options.preset] || WATER_BODY_PRESETS.morningstar_river;

  const extraDefines = {};
  if (tier !== SHADER_QUALITY_TIERS.LOW) {
    extraDefines.FLOW_WATER_DUAL_PHASE = 1;
    extraDefines.FLOW_WATER_SHORE_FOAM = 1;
    extraDefines.FLOW_WATER_REFRACTION_BLEND = 1;
  }
  if (tier === SHADER_QUALITY_TIERS.HIGH || resolved.features.voronoiCaustics) {
    extraDefines.FLOW_WATER_CAUSTICS = 1;
  }
  const defines = buildStaticShaderDefines(tier, resolved.features, extraDefines);

  const preprocessedVertex = preprocessGlslWithDefines(FLOW_WATER_VERTEX_GLSL, defines);
  const preprocessedFragment = preprocessGlslWithDefines(FLOW_WATER_FRAGMENT_GLSL, defines);

  const ownedTextures = [];
  let flowMap = options.flowMap || null;
  if (!flowMap) {
    flowMap = createProceduralFlowMapTexture({
      size: options.flowMapSize || 32,
      flowDir: options.flowDir || { x: 0.0, z: 1.0 },
      curlStrength: options.curlStrength ?? 0.24,
    });
    ownedTextures.push(flowMap);
  }

  const [sunX, sunY, sunZ] = safeNormalizedVec3(options.sunDir, 0.46, 0.76, 0.45);
  const [windX, windZ] = safeVec2(options.windVec, 0.25, 0.65);

  const flowCycleRate = clamp(options.flowCycleRate ?? 0.45 * preset.flowSpeed, 0.05, 4.0);

  const uniforms = {
    uFlowMap: { value: flowMap },
    uTime: { value: 0.0 },
    uFlowSpeed: { value: clamp(options.flowSpeed ?? preset.flowSpeed, 0.05, 6.0) },
    uFlowCycleRate: { value: flowCycleRate },
    uFlowStrength: { value: clamp(options.flowStrength ?? preset.flowStrength, 0.05, 1.5) },
    uFlowMapScale: { value: clamp(options.flowMapScale ?? 0.045, 0.002, 1.0) },
    uDetailScale: { value: clamp(options.detailScale ?? 0.35, 0.02, 4.0) },
    uFlowPhaseA: { value: 0.0 },
    uFlowPhaseB: { value: 0.5 },
    uFlowPhaseBlend: { value: 1.0 },
    uWaveAmplitude: { value: clamp(options.waveAmplitude ?? (tier === SHADER_QUALITY_TIERS.LOW ? 0.014 : 0.024), 0.0, 0.2) },
    uWindVec: { value: new THREE.Vector2(windX, windZ) },
    uWindFlowInfluence: { value: clamp(options.windFlowInfluence ?? 0.18, 0.0, 1.0) },

    uShallowColor: { value: new THREE.Color(options.shallowColor ?? preset.shallowColor) },
    uMidColor: { value: new THREE.Color(options.midColor ?? preset.midColor) },
    uDeepColor: { value: new THREE.Color(options.deepColor ?? preset.deepColor) },
    uBedRefractColor: { value: new THREE.Color(options.bedRefractColor ?? preset.bedRefractColor) },
    uFoamColor: { value: new THREE.Color(options.foamColor ?? preset.foamColor) },
    uSkyReflectColor: { value: new THREE.Color(options.skyReflectColor ?? preset.skyReflectColor) },
    uSunColor: { value: new THREE.Color(options.sunColor ?? 0xfff4d6) },
    uSunDir: { value: new THREE.Vector3(sunX, sunY, sunZ) },
    uBeerExtinction: {
      value: new THREE.Vector3(
        preset.beerExtinction[0],
        preset.beerExtinction[1],
        preset.beerExtinction[2]
      ),
    },
    uShoreFoamDepthM: { value: clamp(options.shoreFoamDepthM ?? preset.shoreFoamDepthM, 0.08, 2.0) },
    uOpacity: { value: clamp(options.opacity ?? preset.opacity, 0.3, 1.0) },

    uMaxFresnel: { value: sc.maxFresnel },
    uFresnelPower: { value: sc.fresnelPower },
    uMaxSpecularHdr: { value: sc.maxSpecularHdr },
    uMaxFoamMix: { value: sc.maxFoamMix },
    uMaxFoamLuminance: { value: sc.maxFoamLuminance },
    uMaxCombinedHdr: { value: sc.maxCombinedHdr },
  };

  const material = new THREE.ShaderMaterial({
    name: `RouteC_FlowWater_${tier}`,
    uniforms,
    vertexShader: preprocessedVertex,
    fragmentShader: preprocessedFragment,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
  });

  // Freeze static defines per WP-01-03 zero compile-thrash redline
  material.defines = Object.freeze({ ...defines });
  material.customProgramCacheKey = () => `routec-flow-water-${tier}-${resolved.featureMaskHex}`;
  material.userData = {
    renderDomain: RENDER_DOMAINS.FLUID_WATER,
    routeCVersion: 'route_c_v1',
    shaderQualityTier: tier,
    waterPreset: options.waterPreset || options.preset || 'morningstar_river',
    disposable: true,
    hybridDisposal: {
      domain: RENDER_DOMAINS.FLUID_WATER,
      trackedTextures: ownedTextures.length,
      disposed: false,
    },
  };

  let elapsedSec = 0.0;
  let disposed = false;

  /**
   * Deterministically updates flow-map dual-phase scrolling, wind, and sun uniforms.
   */
  material.update = function updateFlowWater(dt = 0, time = undefined, windVec = null, sunDir = null) {
    if (disposed) return null;
    const safeDt = Number.isFinite(dt) && dt >= 0 ? Math.min(dt, 0.25) : 0;
    elapsedSec = Number.isFinite(time) ? time : elapsedSec + safeDt;

    const cycle = elapsedSec * uniforms.uFlowCycleRate.value;
    const phaseA = cycle - Math.floor(cycle);
    const phaseB = (cycle + 0.5) - Math.floor(cycle + 0.5);
    const phaseBlend = Math.abs(2.0 * phaseA - 1.0);

    uniforms.uTime.value = elapsedSec;
    uniforms.uFlowPhaseA.value = phaseA;
    uniforms.uFlowPhaseB.value = phaseB;
    uniforms.uFlowPhaseBlend.value = phaseBlend;

    if (windVec && typeof windVec === 'object') {
      const [wx, wz] = safeVec2(windVec, uniforms.uWindVec.value.x, uniforms.uWindVec.value.y);
      uniforms.uWindVec.value.set(clamp(wx, -30, 30), clamp(wz, -30, 30));
    }
    if (sunDir && typeof sunDir === 'object') {
      const [sx, sy, sz] = safeNormalizedVec3(sunDir, 0.46, 0.76, 0.45);
      uniforms.uSunDir.value.set(sx, sy, sz);
    }

    return { time: elapsedSec, phaseA, phaseB, phaseBlend };
  };

  const nativeDispose = material.dispose.bind(material);
  material.dispose = function disposeFlowWater() {
    if (disposed) return;
    disposed = true;
    for (const tex of ownedTextures) {
      tex.dispose();
    }
    ownedTextures.length = 0;
    nativeDispose();
    if (material.userData?.hybridDisposal) {
      material.userData.hybridDisposal.disposed = true;
    }
  };

  material.tier = tier;
  material.renderDomain = RENDER_DOMAINS.FLUID_WATER;
  return material;
}

/* ============================================================================
 * CURVED WATERFALL CASCADE RIBBON + BASE SPLASH MIST SPRITES
 * ========================================================================== */

const CASCADE_RIBBON_VERTEX_GLSL = /* glsl */ `
uniform float uTime;
uniform float uFlowSpeed;
uniform vec2 uWindVec;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

void main() {
  vUv = uv;
  vec3 pos = position;
  // Subtle wind sway proportional to fall distance (uv.y = 0 at crest, 1 at plunge base)
  float dropFactor = uv.y * uv.y;
  float flutter = sin(uv.y * 8.0 - uTime * uFlowSpeed * 4.5 + uv.x * 5.0) * 0.04 * dropFactor;
  pos.x += (uWindVec.x * 0.035 + flutter) * dropFactor;
  pos.z += (uWindVec.y * 0.035 + flutter * 0.6) * dropFactor;

  vec4 worldPos = modelMatrix * vec4(pos, 1.0);
  vWorldPos = worldPos.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

const CASCADE_RIBBON_FRAGMENT_GLSL = /* glsl */ `
uniform float uTime;
uniform float uFlowSpeed;
uniform vec3 uWaterColor;
uniform vec3 uFoamColor;
uniform vec3 uSunColor;
uniform vec3 uSunDir;
uniform float uMaxFoamLuminance;
uniform float uMaxOpacity;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

float cfHash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float cfNoise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(cfHash21(i), cfHash21(i + vec2(1.0, 0.0)), f.x),
    mix(cfHash21(i + vec2(0.0, 1.0)), cfHash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  float t = uTime * uFlowSpeed;
  // Accelerate flow from crest (vUv.y=0) toward plunge pool (vUv.y=1)
  float accelV = vUv.y * (0.85 + 0.65 * vUv.y);
  float strandA = cfNoise2(vec2(vUv.x * 7.5, accelV * 5.2 - t * 2.4));

#ifdef CASCADE_MULTI_STRAND
  float strandB = cfNoise2(vec2(vUv.x * 13.0 + 2.3, accelV * 9.0 - t * 3.6));
  float streams = strandA * 0.62 + strandB * 0.38;
#else
  float streams = strandA;
#endif

  // Crest lip foam & plunge pool impact aeration
  float crestFoam = 1.0 - smoothstep(0.0, 0.18, vUv.y);
  float plungeFoam = smoothstep(0.72, 1.0, vUv.y);
  float streakFoam = smoothstep(0.46, 0.84, streams);
  float foamFactor = clamp(streakFoam * 0.62 + crestFoam * 0.45 + plungeFoam * 0.68, 0.0, 0.88);

  vec3 N = normalize(vWorldNormal);
  vec3 L = normalize(uSunDir);
  float ndl = 0.55 + 0.45 * max(dot(N, L), 0.0);

  vec3 safeFoam = min(uFoamColor, vec3(uMaxFoamLuminance));
  vec3 col = mix(uWaterColor, safeFoam, foamFactor) * ndl;
  col += uSunColor * (pow(max(dot(N, L), 0.0), 16.0) * 0.14);

  // Soft lateral edge feathering so waterfall splits organically rather than hard polygon edges
  float edgeFeather = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
  float alpha = clamp((0.62 + 0.34 * foamFactor) * edgeFeather, 0.0, uMaxOpacity);
  gl_FragColor = vec4(col, alpha);
}
`;

function buildParabolicCascadeGeometry(widthM, heightM, archOutM, widthSegs, heightSegs) {
  const geo = new THREE.BufferGeometry();
  const cols = widthSegs + 1;
  const rows = heightSegs + 1;
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);
  const indices = [];

  for (let r = 0; r < rows; r += 1) {
    const v = r / heightSegs; // 0 = crest top, 1 = plunge base
    const y = -v * heightM;
    // Parabolic forward throw (x = lateral, z = forward cascade curve)
    const zCurve = archOutM * Math.sqrt(Math.max(0.0, v));
    // Slight widening toward plunge base
    const rowHalfW = widthM * 0.5 * (0.94 + 0.18 * v);

    for (let c = 0; c < cols; c += 1) {
      const u = c / widthSegs;
      const x = (u - 0.5) * 2.0 * rowHalfW;
      // Subtle convex arch across ribbon width
      const zArch = (1.0 - Math.pow((u - 0.5) * 2.0, 2)) * 0.12 * archOutM;
      const idx = r * cols + c;
      positions[idx * 3] = x;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = zCurve + zArch;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  for (let r = 0; r < heightSegs; r += 1) {
    for (let c = 0; c < widthSegs; c += 1) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      indices.push(a, d, b);
      indices.push(b, d, e);
    }
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a curved parabolic waterfall cascade ribbon mesh plus animated base splash
 * mist sprites, tagged `RENDER_DOMAINS.FLUID_WATER` and scaled by `ShaderQuality`.
 */
export function createCascadeRibbonMesh(options = {}) {
  const tier = normalizeShaderQualityTier(options.tier ?? options.qualityTier ?? SHADER_QUALITY_TIERS.MEDIUM);
  const resolved = resolveShaderQualityConfig(tier, options.featureOverrides || null);
  const wf = resolved.effects.waterfall;

  const widthM = clamp(options.widthM ?? options.width ?? 2.8, 0.4, 24.0);
  const heightM = clamp(options.heightM ?? options.height ?? 6.5, 0.8, 48.0);
  const archOutM = clamp(options.archOutM ?? Math.min(2.2, heightM * 0.28), 0.15, 8.0);

  const widthSegs =
    options.widthSegs ?? (tier === SHADER_QUALITY_TIERS.LOW ? 4 : tier === SHADER_QUALITY_TIERS.MEDIUM ? 8 : 12);
  const heightSegs =
    options.heightSegs ?? (tier === SHADER_QUALITY_TIERS.LOW ? 8 : tier === SHADER_QUALITY_TIERS.MEDIUM ? 14 : 20);

  const registry = createDisposalRegistry(RENDER_DOMAINS.FLUID_WATER);

  const extraDefines = {};
  if (tier !== SHADER_QUALITY_TIERS.LOW) {
    extraDefines.CASCADE_MULTI_STRAND = 1;
  }
  const defines = buildStaticShaderDefines(tier, resolved.features, extraDefines);
  const [sunX, sunY, sunZ] = safeNormalizedVec3(options.sunDir, 0.46, 0.76, 0.45);
  const [windX, windZ] = safeVec2(options.windVec, 0.15, 0.35);

  const uniforms = {
    uTime: { value: 0.0 },
    uFlowSpeed: { value: clamp(options.flowSpeed ?? 1.35, 0.1, 6.0) },
    uWindVec: { value: new THREE.Vector2(windX, windZ) },
    uWaterColor: { value: new THREE.Color(options.waterColor ?? 0x3b8ea5) },
    uFoamColor: { value: new THREE.Color(options.foamColor ?? 0xe8f6fa) },
    uSunColor: { value: new THREE.Color(options.sunColor ?? 0xfff5db) },
    uSunDir: { value: new THREE.Vector3(sunX, sunY, sunZ) },
    uMaxFoamLuminance: { value: wf.maxFoamLuminance },
    uMaxOpacity: { value: wf.maxOpacity },
  };

  const ribbonGeo = registry.trackGeometry(
    buildParabolicCascadeGeometry(widthM, heightM, archOutM, widthSegs, heightSegs)
  );
  const ribbonMat = registry.trackMaterial(
    new THREE.ShaderMaterial({
      name: `RouteC_CascadeRibbon_${tier}`,
      uniforms,
      vertexShader: preprocessGlslWithDefines(CASCADE_RIBBON_VERTEX_GLSL, defines),
      fragmentShader: preprocessGlslWithDefines(CASCADE_RIBBON_FRAGMENT_GLSL, defines),
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
    })
  );
  ribbonMat.defines = Object.freeze({ ...defines });
  ribbonMat.customProgramCacheKey = () => `routec-cascade-ribbon-${tier}-${resolved.featureMaskHex}`;

  const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
  ribbonMesh.name = 'CascadeRibbonMesh';

  // Base splash mist sprites (pure GPU radial DataTexture, zero CSS blur)
  const splashMistGroup = new THREE.Group();
  splashMistGroup.name = 'CascadeSplashMistGroup';
  const mistTex = registry.trackTexture(createProceduralMistSpriteTexture(32));
  const mistBaseOpacity = tier === SHADER_QUALITY_TIERS.LOW ? 0.24 : tier === SHADER_QUALITY_TIERS.MEDIUM ? 0.42 : 0.52;
  const mistMat = registry.trackMaterial(
    new THREE.SpriteMaterial({
      map: mistTex,
      color: options.mistColor ?? 0xe5f4f8,
      transparent: true,
      opacity: mistBaseOpacity,
      depthWrite: false,
    })
  );

  const spriteCount =
    options.mistSpriteCount ??
    (tier === SHADER_QUALITY_TIERS.LOW ? 2 : tier === SHADER_QUALITY_TIERS.MEDIUM ? 4 : 6);
  const splashSprites = [];
  for (let i = 0; i < spriteCount; i += 1) {
    const sprite = new THREE.Sprite(mistMat);
    sprite.name = `CascadeSplashMist_${i}`;
    const u = spriteCount > 1 ? i / (spriteCount - 1) - 0.5 : 0;
    const baseScale = widthM * (0.42 + 0.16 * Math.sin(i * 1.7 + 0.5));
    const baseX = u * widthM * 0.85;
    const baseY = -heightM + 0.35;
    const baseZ = archOutM + 0.22;
    sprite.position.set(baseX, baseY, baseZ);
    sprite.scale.set(baseScale, baseScale * 0.72, 1);
    sprite.userData.mistMeta = { baseX, baseY, baseZ, baseScale, phase: i * 1.15 };
    splashMistGroup.add(sprite);
    splashSprites.push(sprite);
  }

  const group = new THREE.Group();
  group.name = options.name || `RouteC_Cascade_${tier}`;
  group.add(ribbonMesh);
  group.add(splashMistGroup);

  tagRenderDomain(group, RENDER_DOMAINS.FLUID_WATER, {
    metadata: { tier, widthM, heightM, spriteCount },
  });

  let elapsedSec = 0.0;
  let disposed = false;

  function update(dt = 0, time = undefined, windVec = null, sunDir = null) {
    if (disposed) return null;
    const safeDt = Number.isFinite(dt) && dt >= 0 ? Math.min(dt, 0.25) : 0;
    elapsedSec = Number.isFinite(time) ? time : elapsedSec + safeDt;

    uniforms.uTime.value = elapsedSec;
    if (windVec && typeof windVec === 'object') {
      const [wx, wz] = safeVec2(windVec, uniforms.uWindVec.value.x, uniforms.uWindVec.value.y);
      uniforms.uWindVec.value.set(clamp(wx, -30, 30), clamp(wz, -30, 30));
    }
    if (sunDir && typeof sunDir === 'object') {
      const [sx, sy, sz] = safeNormalizedVec3(sunDir, 0.46, 0.76, 0.45);
      uniforms.uSunDir.value.set(sx, sy, sz);
    }

    // Deterministic splash mist billow animation
    const wx = uniforms.uWindVec.value.x;
    const wz = uniforms.uWindVec.value.y;
    for (let i = 0; i < splashSprites.length; i += 1) {
      const sp = splashSprites[i];
      const m = sp.userData.mistMeta;
      const cycle = ((elapsedSec * 0.85 + m.phase) % 1.0 + 1.0) % 1.0;
      const puff = Math.sin(cycle * Math.PI);
      sp.position.set(
        m.baseX + wx * 0.08 * cycle + Math.sin(elapsedSec * 1.7 + m.phase) * 0.12,
        m.baseY + cycle * 0.55,
        m.baseZ + wz * 0.08 * cycle + cycle * 0.22
      );
      const sc = m.baseScale * (0.78 + 0.45 * puff);
      sp.scale.set(sc, sc * 0.72, 1);
    }

    return { time: elapsedSec, spriteCount: splashSprites.length };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (group.parent) {
      group.parent.remove(group);
    }
    registry.dispose();
    if (group.userData?.hybridDisposal) {
      group.userData.hybridDisposal.disposed = true;
    }
  }

  group.ribbonMesh = ribbonMesh;
  group.splashMistGroup = splashMistGroup;
  group.splashSprites = splashSprites;
  group.material = ribbonMat;
  group.mistMaterial = mistMat;
  group.uniforms = uniforms;
  group.tier = tier;
  group.update = update;
  group.dispose = dispose;

  return group;
}
