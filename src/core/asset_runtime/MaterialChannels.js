import * as THREE from 'three';
import { fixtureWaterMaterial } from '../../engine/shaders/FixtureWaterMaterial.js';
import {
  DEFAULT_SHADER_QUALITY_TIER,
  SHADER_QUALITY_TIERS,
  buildMaterialCacheKey,
  resolveShaderQualityConfig,
} from '../../engine/ShaderQuality.js';
import { readSurfaceFrame, sameSurfaceFrame } from './SurfaceFrame.js';

const FLOAT32_MAX = 3.4e38;
const DISPOSED_RESULT = Object.freeze({ ok: false, reason: 'disposed' });
const APPLIED_RESULT = Object.freeze({ ok: true, applied: true });
const UNCHANGED_RESULT = Object.freeze({ ok: true, applied: false });
const CLOTH_PROGRAM_KEY = buildMaterialCacheKey(DEFAULT_SHADER_QUALITY_TIER, 0, 'cloth_wind');

const QUALITY_POLICIES = Object.freeze(
  Object.fromEntries(
    Object.values(SHADER_QUALITY_TIERS).map((tier) => {
      const cfg = resolveShaderQualityConfig(tier);
      const [minExp, maxExp] = cfg.effects.bloom.exposureClamp;
      return [
        tier,
        Object.freeze({
          tier: cfg.tier,
          level: cfg.level,
          performanceTier: cfg.performanceTier,
          featureMask: cfg.featureMask,
          exposureClamp: Object.freeze([minExp, maxExp]),
          exposureMax: maxExp,
          bloomCeiling: cfg.water.specularClamp.bloomSafeCeiling,
        }),
      ];
    })
  )
);

const clampF32 = (v) => (v < -FLOAT32_MAX ? -FLOAT32_MAX : v > FLOAT32_MAX ? FLOAT32_MAX : v);

function windStrengthFrom(wind) {
  const speed = Math.hypot(wind.x, wind.z);
  if (speed === 0) return 0;
  return Number.isFinite(speed) ? speed / (speed + 3) : 1;
}

function glowFromNoonDistance(noonDistance) {
  return 1.45 * THREE.MathUtils.smoothstep(noonDistance, 5.5, 7.5);
}

// The instance origin determines cadence for the entire sheet, including both sides of a seam.
const surfaceVertex = /* glsl */ `
  #include <clipping_planes_pars_vertex>
  uniform float uTime;
  uniform vec3 uFocus;
  uniform float uWindScale;
  uniform float uQualityLevel;
  attribute vec4 aFlow;
  varying vec2 vUv;
  varying vec3 vTint, vWorld, vNormalWorld;
  varying float vTime, vKind;
  void main() {
    mat4 world = modelMatrix * instanceMatrix;
    float dist = distance(world[3].xyz, uFocus);
    float t = dist < 35.0 ? uTime : (dist < 95.0 ? floor(uTime * 12.0) / 12.0 : 0.0);
    vTime = t + aFlow.w;
    vKind = aFlow.x;
    vUv = uv;
    vTint = instanceColor;
    vec3 p = position;
    #ifdef WIND_SHEET
      float freeEdge = aFlow.y > 0.5 ? uv.x : 1.0 - uv.y;
      float detail = uQualityLevel > 0.5 ? 0.28 * sin(vTime * 6.7 - uv.y * 9.0) : 0.0;
      float flutter = sin(vTime * 3.1 + uv.x * 5.2 + uv.y) + detail;
      p.z += aFlow.z * uWindScale * freeEdge * freeEdge * flutter;
    #endif
    vWorld = (world * vec4(p, 1.0)).xyz;
    vNormalWorld = normalize(mat3(world) * normal);
    vec4 mvPosition = viewMatrix * vec4(vWorld, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
  }
`;

const surfaceFragment = /* glsl */ `
  #include <clipping_planes_pars_fragment>
  uniform vec3 uSunDir;
  uniform float uWetness;
  uniform float uQualityLevel;
  varying vec2 vUv;
  varying vec3 vTint, vWorld, vNormalWorld;
  varying float vTime, vKind;
  void main() {
    #include <clipping_planes_fragment>
    vec3 n = normalize(vNormalWorld);
    #ifdef WIND_SHEET
      vec3 folded = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
      float light = 0.48 + 0.52 * abs(dot(folded, normalize(uSunDir)));
      float wet = clamp(uWetness, 0.0, 1.0);
      vec3 albedo = vTint * mix(1.0, 0.68, wet);
      vec3 toCam = cameraPosition - vWorld;
      float sheen = uQualityLevel > 0.5
        ? wet * 0.14 * pow(1.0 - abs(dot(folded, toCam / max(length(toCam), 1e-6))), 2.0)
        : 0.0;
      gl_FragColor = vec4(albedo * light + vec3(sheen), 1.0);
    #endif
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** One registry per world. Borrowed materials live until the world releases this registry. */
export class MaterialChannels {
  constructor() {
    const policy = QUALITY_POLICIES[DEFAULT_SHADER_QUALITY_TIER];
    this.uniforms = {
      uTime: { value: 0 },
      uFocus: { value: new THREE.Vector3() },
      uSunDir: { value: new THREE.Vector3(0.54, 0.64, 0.55) },
      uWind: { value: new THREE.Vector2(0, 0) },
      uWindScale: { value: 1 },
      uRain01: { value: 0 },
      uShelter01: { value: 0 },
      uWetness: { value: 0 },
      uAmbientC: { value: 20 },
      uHeatC: { value: 0 },
      uQualityLevel: { value: policy.level },
      uExposureMax: { value: 1 },
      uBloomCeiling: { value: policy.bloomCeiling },
    };
    this.materials = new Map();
    this.disposed = false;
    this.glow = 0;
    this.tier = DEFAULT_SHADER_QUALITY_TIER;
    this.surfaceFrame = null;
    this._qualityPolicy = policy;
  }

  getQualityPolicy() {
    return this._qualityPolicy;
  }

  get(name) {
    if (this.disposed) throw Error('Material channels disposed');
    if (this.materials.has(name)) return this.materials.get(name);
    let m;
    switch (name) {
      case 'opaque_voxel':
        m = new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.87});
        break;
      case 'emissive_glow':
        m = new THREE.MeshBasicMaterial({color:0xffca76});
        break;
      case 'glass_window':
        m = new THREE.MeshStandardMaterial({color:0xc5def8, vertexColors:true, transparent:true, opacity:0.58,
          emissive:0xff963d, emissiveIntensity:this.glow, roughness:0.25, depthWrite:false, side:THREE.DoubleSide});
        break;
      case 'water_surface':
        return this.fixture('pool', this.tier);
      case 'cloth_wind':
        m = new THREE.ShaderMaterial({clipping:true, uniforms:this.uniforms, defines:{WIND_SHEET:1},
          vertexShader:surfaceVertex, fragmentShader:surfaceFragment, side:THREE.DoubleSide});
        m.customProgramCacheKey = () => CLOTH_PROGRAM_KEY;
        break;
      default: throw RangeError('Unknown material channel '+name);
    }
    m.name = name;
    m.forceSinglePass = true;
    m.userData.shaderCacheKey = buildMaterialCacheKey(DEFAULT_SHADER_QUALITY_TIER, 0, name);
    this.materials.set(name,m);
    return m;
  }

  fixture(role,tier,tint=0x429aab) {
    if (this.disposed) throw Error('Material channels disposed');
    const targetTier = tier === undefined ? this.tier : tier;
    const key='water_surface/'+role+'/'+targetTier+'/'+tint;
    if (!this.materials.has(key)) {
      const m=fixtureWaterMaterial({role,tier:targetTier,uniforms:{...this.uniforms,uWaterColor:{value:new THREE.Color(tint)}}});
      const programKey = buildMaterialCacheKey(targetTier, m.userData.shaderFeatureMask ?? 0, 'water_surface_' + role);
      m.userData.shaderCacheKey = programKey;
      m.customProgramCacheKey = () => programKey;
      if (role==='pool') m.name='water_surface';
      this.materials.set(key,m);
    }
    return this.materials.get(key);
  }

  /** Apply a validated pure-data SurfaceFrame to existing shared uniform cells only. */
  applySurfaceFrame(value) {
    if (this.disposed) return DISPOSED_RESULT;
    const parsed = readSurfaceFrame(value);
    if (parsed.ok === false) return parsed;
    if (this.surfaceFrame !== null && sameSurfaceFrame(this.surfaceFrame, parsed)) {
      return UNCHANGED_RESULT;
    }
    const policy = QUALITY_POLICIES[parsed.tier];
    this.tier = parsed.tier;
    this._qualityPolicy = policy;
    const u = this.uniforms;
    u.uTime.value = parsed.seconds;
    u.uSunDir.value.set(parsed.sunDirection.x, parsed.sunDirection.y, parsed.sunDirection.z);
    u.uWind.value.set(clampF32(parsed.wind.x), clampF32(parsed.wind.z));
    u.uWindScale.value = windStrengthFrom(parsed.wind);
    u.uRain01.value = parsed.rain01;
    u.uShelter01.value = parsed.shelter01;
    // sampleEnvironment already damps rain01 by (1 - shelter01); avoid double-damping.
    u.uWetness.value = parsed.rain01;
    u.uAmbientC.value = clampF32(parsed.ambientC);
    u.uHeatC.value = clampF32(parsed.heatC);
    u.uQualityLevel.value = policy.level;
    u.uExposureMax.value = policy.exposureMax;
    u.uBloomCeiling.value = policy.bloomCeiling;
    const noonDistance = (Math.acos(THREE.MathUtils.clamp(parsed.sunDirection.y, -1, 1)) / Math.PI) * 12;
    this.glow = glowFromNoonDistance(noonDistance);
    const glass = this.materials.get('glass_window');
    if (glass) glass.emissiveIntensity = this.glow;
    this.surfaceFrame = parsed;
    return APPLIED_RESULT;
  }

  update(seconds, hour, focus) {
    if (this.disposed) return;
    this.surfaceFrame = null;
    this.uniforms.uTime.value = seconds;
    if (focus) this.uniforms.uFocus.value.set(focus.x,focus.y??0,focus.z);
    const noonDistance = Math.abs(((hour%24+24)%24)-12);
    this.glow = glowFromNoonDistance(noonDistance);
    const glass = this.materials.get('glass_window');
    if (glass) glass.emissiveIntensity = this.glow;
  }

  dispose() {
    for (const m of this.materials.values()) m.dispose();
    this.materials.clear();
    this.surfaceFrame = null;
    this.disposed = true;
  }
}
