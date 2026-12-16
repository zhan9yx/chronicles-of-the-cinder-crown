import { Color, DoubleSide, ShaderMaterial, Vector3 } from 'three';
import {
  buildStaticShaderDefines, DEFAULT_SHADER_QUALITY_TIER, resolveShaderQualityConfig, SHADER_QUALITY_TIERS,
} from '../ShaderQuality.js';

// Radians along the whole path and per second. Positive phase travels from
// source to receiver, even on the descending half of a jet.
const paths = {
  pool: [32, 5.4], jet: [24, 10], pour: [15, 12], cascade: [19, 8],
};

const vertexShader = /* glsl */ `
  #include <clipping_planes_pars_vertex>
  uniform float uTime;
  uniform vec3 uFocus;
  attribute vec4 aFlow;
  varying vec4 vFlow;
  varying vec2 vUv;
  varying vec3 vPosition, vNormal;
  varying float vTime, vFade, vHeight, vNormalScale;

  // Local metres throughout. Keep a common cadence across all the seams
  // of one fixture, independent of the number and order of the fragments.
  void main() {
    float rangeM = distance(modelMatrix[3].xyz, uFocus);
    float t = rangeM < 35.0 ? uTime : (rangeM < 95.0 ? floor(uTime * 12.0) / 12.0 : 0.0);
    vTime = t;
    vFade = clamp((FOAM_RANGE - rangeM) / (FOAM_RANGE * 0.35), 0.0, 1.0);
    vFlow = aFlow;
    vUv = uv;
    float limit = aFlow.z * smoothstep(0.0, EDGE_M, aFlow.y);
    #ifdef FIXTURE_POOL
      float wave = sin(dot(position.xz, vec2(5.3, 3.7)) - 2.1 * t);
      #ifdef WATER_DYNAMIC_RIPPLES
        float d = min(aFlow.w, 1.2);
        float response = smoothstep(0.0, 0.045, d) * (1.0 - smoothstep(0.1, 1.2, d));
        wave = mix(wave, sin(d * PATH_PHASE - t * PATH_RATE), 0.75 * response);
      #endif
    #else
      float s = aFlow.x;
      limit *= smoothstep(0.0, 0.1, s) * (1.0 - smoothstep(0.9, 1.0, s));
      float wave = sin(s * PATH_PHASE - t * PATH_RATE);
    #endif
    float offsetM = limit * wave;
    vec3 n = normalize(normal);
    vec3 local = position + n * offsetM;
    vec4 mvPosition = modelViewMatrix * vec4(local, 1.0);
    vPosition = mvPosition.xyz;
    // Inverse transpose takes the local normal to view space. Its reciprocal
    // length converts a normal height to metres perpendicular to that plane.
    vec3 transformedNormal = normalMatrix * n;
    vNormalScale = 1.0 / max(length(transformedNormal), 1e-7);
    vNormal = transformedNormal * vNormalScale;
    #ifdef WATER_CAPILLARY_NORMALS
      vHeight = offsetM * vNormalScale;
    #else
      vHeight = wave;
    #endif
    gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
  }
`;

const fragmentShader = /* glsl */ `
  #include <clipping_planes_pars_fragment>
  uniform vec3 uWaterColor, uSkyColor, uFoamColor, uSunColor, uSunDir;
  uniform float uThicknessM, uOpacity;
  varying vec4 vFlow;
  varying vec2 vUv;
  varying vec3 vPosition, vNormal;
  varying float vTime, vFade, vHeight, vNormalScale;

  #ifdef WATER_CAPILLARY_NORMALS
    // Surface gradient in view space, also valid for vertical sheets and
    // curved streams without requiring a UV tangent frame at the apex.
    vec3 perturb(vec3 n, float height) {
      vec3 dx = dFdx(vPosition), dy = dFdy(vPosition);
      vec3 r1 = cross(dy, n), r2 = cross(n, dx);
      float det = dot(dx, r1);
      vec3 gradient = dFdx(height) * r1 + dFdy(height) * r2;
      return normalize(n - sign(det) * gradient / max(abs(det), 1e-10));
    }
  #endif

  #ifdef FIXTURE_SPRAY
    // One ballistic bead per lane in the splash sheath. Bounded to the
    // bottom of the stream, with no particle allocations or extra pass.
    float droplets(vec2 point, float t) {
      float lane = floor(point.x);
      float age = fract(t * 2.6 + lane * 0.618034);
      float arc = 4.0 * age * (1.0 - age);
      vec2 centre = vec2(0.5 + 0.28 * sin(3.7 * lane) * age, 0.78 * arc);
      vec2 delta = (vec2(fract(point.x), point.y) - centre) * vec2(1.0, 2.0);
      float radius = 0.16 * arc;
      float aa = clamp(fwidth(length(delta)), 0.01, 0.18);
      return arc * (1.0 - smoothstep(radius - aa, radius + aa, length(delta)));
    }
  #endif

  void main() {
    vec4 diffuseColor = vec4(1.0);
    #include <clipping_planes_fragment>
    vec3 n = normalize(vNormal);
    float foam = 0.0;
    float sheen = 0.0;
    #ifdef WATER_CAPILLARY_NORMALS
      float edge = smoothstep(0.0, EDGE_M, vFlow.y);
      #ifdef FIXTURE_POOL
        float d = min(vFlow.w, 1.2);
        float crest = sin(d * PATH_PHASE - vTime * PATH_RATE);
        float ripple = crest * (1.0 - smoothstep(0.04, 0.7, d));
        // Narrow travelling rings separate the impact from the still rim.
        sheen = pow(max(0.0, crest), 5.0) * (1.0 - smoothstep(0.04, 0.62, d)) * edge;
        float detail = 0.0015 * ripple + 0.0007 * sin(dot(vUv, vec2(31.0, -19.0)) - 4.0 * vTime);
        foam = (1.0 - smoothstep(0.015, 0.14, d)) * (0.72 + 0.28 * crest);
      #else
        float phase = vFlow.x * PATH_PHASE - vTime * PATH_RATE;
        float strand = sin(phase * 2.0 + 1.3 * sin(vUv.x * 31.41593));
        float filament = sin(vUv.x * 62.83185 + 0.9 * strand + 0.4 * sin(phase));
        sheen = pow(max(0.0, filament), 4.0) * (0.6 + 0.4 * strand) * edge;
        float detail = strand * 0.0012 + filament * 0.00045;
        foam = smoothstep(0.81, 1.0, vFlow.x) * (0.58 + 0.24 * strand);
        #ifdef FIXTURE_SPRAY
          foam += droplets(vec2(clamp(vUv.x, 0.0, 1.0) * SPRAY_LANES, (1.0 - vFlow.x) * 5.0), vTime);
        #endif
      #endif
      foam *= vFade * edge;
      n = perturb(n, vHeight + detail * vNormalScale * edge * vFade);
      float thickness = uThicknessM * vNormalScale * mix(0.18, 1.0, edge);
    #endif
    if (!gl_FrontFacing) n = -n;
    vec3 eye = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(-vPosition);
    float facing = clamp(abs(dot(n, eye)), 0.0, 1.0);
    float fresnel = MAX_FRESNEL * pow(1.0 - facing, FRESNEL_POWER);
    vec3 light = normalize(mat3(viewMatrix) * uSunDir);
    float glint = pow(max(dot(reflect(-light, n), eye), 0.0), 48.0);
    vec3 water = uWaterColor;
    float opacity = uOpacity;
    #ifdef WATER_CAPILLARY_NORMALS
      float opticalPath = thickness / max(0.22, facing);
      vec3 transmission = exp(-vec3(1.42, 0.54, 0.33) * opticalPath);
      water *= transmission;
      opacity *= 1.0 - 0.55 * exp(-7.0 * opticalPath);
    #else
      // A pinned curtain can fill exactly the same pixels from straight on.
      // Reuse its travelling vertex phase even without fragment derivatives.
      water *= 1.0 + 0.08 * vHeight;
    #endif
    water = mix(water, uSkyColor, 0.12 + 0.88 * fresnel) + uSunColor * (0.24 * glint);
    water += uSkyColor * (0.19 * sheen * vFade);
    foam = min(foam, MAX_FOAM);
    water = mix(water, min(uFoamColor, vec3(FOAM_CEILING)), foam);
    diffuseColor.rgb = clamp(water, vec3(0.0), vec3(HDR_CEILING));
    diffuseColor.a *= min(MAX_OPACITY, opacity + 0.28 * fresnel + 0.3 * foam);
    gl_FragColor = diffuseColor;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// CPU counterpart of the local signed displacement, before parent transforms.
// The caller supplies the same frame time and fixture-origin distance as the GPU.
function sampler(pool, ripples, edgeM, phase, rate) {
  const smooth = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  return ([x, , z], [s, edge, limit, d], seconds, rangeM = 0) => {
    const t = rangeM < 35 ? seconds : rangeM < 95 ? Math.floor(seconds * 12) / 12 : 0;
    const scale = limit * smooth(0, edgeM, edge);
    if (!scale || (!pool && (s === 0 || s === 1))) return 0;
    if (!pool) return scale * smooth(0, 0.1, s) * (1 - smooth(0.9, 1, s)) * Math.sin(s * phase - t * rate);
    const wave = Math.sin(x * 5.3 + z * 3.7 - 2.1 * t);
    const weight = ripples ? 0.75 * smooth(0, 0.045, d) * (1 - smooth(0.1, 1.2, d)) : 0;
    return scale * (wave + weight * (Math.sin(Math.min(d, 1.2) * phase - t * rate) - wave));
  };
}

const finite = n => Number.isFinite(n) && Number.isFinite(Math.fround(n));

/** Inject the receiver's linear uWaterColor and optional optical thickness in
 * local metres. Keep the registry's uniform cells live across all borrowers. */
export function fixtureWaterMaterial({ role, tier = DEFAULT_SHADER_QUALITY_TIER, uniforms = {} }) {
  if (typeof role !== 'string' || !Object.hasOwn(paths, role) || typeof tier !== 'string' ||
      !Object.hasOwn(SHADER_QUALITY_TIERS, tier)) throw new TypeError('Invalid fixture role or tier');
  if (!uniforms || typeof uniforms !== 'object' || Array.isArray(uniforms)) throw new TypeError('Invalid uniforms');
  const config = resolveShaderQualityConfig(tier);
  const { water, effects: { waterfall } } = config;
  const clamp = water.specularClamp;
  const pool = role === 'pool';
  const edgeM = pool ? 0.065 : 0.012;
  const [phase, rate] = paths[role];
  const cells = {
    uTime: { value: 0 }, uFocus: { value: new Vector3() },
    uWaterColor: uniforms.uWaterShallowColor ?? uniforms.uShallowColor ?? { value: new Color(0x429aab) },
    uFoamColor: uniforms.uWaterFoamColor ?? { value: new Color(0xdff2f8) },
    uSkyColor: { value: new Color(0x9acae8) }, uSunColor: { value: new Color(0xfff2dc) },
    uSunDir: { value: new Vector3(0.54, 0.64, 0.55) },
    uOpacity: { value: 0.84 }, uThicknessM: { value: pool ? 0.19 : 0.04 },
  };
  for (const key of Object.keys(cells)) {
    if (Object.hasOwn(uniforms, key)) cells[key] = uniforms[key];
    const value = cells[key]?.value;
    const valid = key.endsWith('Color') ? value?.isColor && [value.r, value.g, value.b].every(finite)
      : key === 'uSunDir' || key === 'uFocus' ? value?.isVector3 && [value.x, value.y, value.z].every(finite)
      : finite(value);
    if (!valid) throw new TypeError('Invalid fixture uniform ' + key);
  }
  if (cells.uSunDir.value.lengthSq() === 0 || cells.uThicknessM.value <= 0 ||
      cells.uOpacity.value < 0 || cells.uOpacity.value > 1) throw new RangeError('Invalid fixture optics');
  // Three emits define values verbatim. Integer-looking float literals need a decimal.
  const defines = buildStaticShaderDefines(tier, config.features, {
    FIXTURE_POOL: pool, WATER_DYNAMIC_RIPPLES: pool && water.enableDynamicRipples,
    WATER_CAPILLARY_NORMALS: water.enableCapillaryNormals,
    FIXTURE_SPRAY: !pool && waterfall.enableSplashSheath,
    SPRAY_LANES: !pool && waterfall.enableSplashSheath && water.maxDynamicRipples.toFixed(1),
    EDGE_M: edgeM, PATH_PHASE: phase.toFixed(1), PATH_RATE: rate.toFixed(1),
    FOAM_RANGE: waterfall.maxRangeM.toFixed(1), MAX_OPACITY: waterfall.maxOpacity,
    MAX_FRESNEL: clamp.maxFresnel, FRESNEL_POWER: clamp.fresnelPower, HDR_CEILING: clamp.maxCombinedHdr,
    MAX_FOAM: Math.min(clamp.maxFoamMix, waterfall.maxFoamMix),
    FOAM_CEILING: Math.min(clamp.maxFoamLuminance, waterfall.maxFoamLuminance),
  });
  const material = new ShaderMaterial({
    name: 'fixture_water_' + role, vertexShader, fragmentShader, defines, uniforms: cells,
    side: DoubleSide, clipping: true, transparent: true, depthWrite: false, forceSinglePass: true,
  });
  material.userData = { shaderQualityTier: tier, shaderFeatureMask: config.featureMask, shaderRole: role };
  material.sampleDisplacement = sampler(pool, water.enableDynamicRipples, edgeM, phase, rate);
  return material;
}
