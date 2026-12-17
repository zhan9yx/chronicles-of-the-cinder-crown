import * as THREE from 'three';
import {
  DEFAULT_SHADER_QUALITY_TIER,
  buildMaterialCacheKey,
} from '../../engine/ShaderQuality.js';
import { MaterialChannels } from './MaterialChannels.js';

export const SPECIAL_CHANNELS = Object.freeze([
  'opaque_voxel', 'metallic_forged', 'iridescent_scale', 'emissive_rune',
  'translucent_gel', 'translucent_crystal', 'glass_window', 'cloth_wind', 'water_surface',
]);

const DISPOSED_RESULT = Object.freeze({ ok: false, reason: 'disposed' });
const EMPTY_LIST = Object.freeze([]);
const SPECIAL_CLOTH_PROGRAM_KEY = buildMaterialCacheKey(DEFAULT_SHADER_QUALITY_TIER, 0, 'special_cloth_wind');

function deepFreeze(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  Object.freeze(obj);
  for (const value of Object.values(obj)) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
      deepFreeze(value);
    }
  }
  return obj;
}

const CHANNEL_CAPABILITIES = deepFreeze({
  opaque_voxel: {
    channel: 'opaque_voxel',
    opticalModel: 'matte_pbr',
    transparent: false,
    renderOrder: 0,
    depthWrite: true,
    castShadow: true,
    side: 'front',
    forceSinglePass: true,
    sharedExposurePolicy: true,
    allowRawVoxel: true,
    requiresAnchor: false,
    anchorAttribute: null,
    requiredAttributes: { position: 3, normal: 3 },
    synthesizedAttributes: [],
    missingAttributeFallback: 'opaque_voxel',
    preserveTransparentOnDegrade: false,
    tiers: {
      LOW: { mode: 'static', motion: false, wetness: false, secondaryEffect: false },
      MEDIUM: { mode: 'static', motion: false, wetness: false, secondaryEffect: false },
      HIGH: { mode: 'static', motion: false, wetness: false, secondaryEffect: false },
    },
  },
  metallic_forged: {
    channel: 'metallic_forged',
    opticalModel: 'metallic_pbr',
    transparent: false,
    renderOrder: 0,
    depthWrite: true,
    castShadow: true,
    side: 'front',
    forceSinglePass: true,
    sharedExposurePolicy: true,
    allowRawVoxel: true,
    requiresAnchor: false,
    anchorAttribute: null,
    requiredAttributes: { position: 3, normal: 3 },
    synthesizedAttributes: [],
    missingAttributeFallback: 'opaque_voxel',
    preserveTransparentOnDegrade: false,
    tiers: {
      LOW: { mode: 'static', motion: false, wetness: false, secondaryEffect: false },
      MEDIUM: { mode: 'static', motion: false, wetness: false, secondaryEffect: true },
      HIGH: { mode: 'static', motion: false, wetness: false, secondaryEffect: true },
    },
  },
  iridescent_scale: {
    channel: 'iridescent_scale',
    opticalModel: 'iridescent_film',
    transparent: false,
    renderOrder: 0,
    depthWrite: true,
    castShadow: true,
    side: 'front',
    forceSinglePass: true,
    sharedExposurePolicy: true,
    allowRawVoxel: true,
    requiresAnchor: false,
    anchorAttribute: null,
    requiredAttributes: { position: 3, normal: 3 },
    synthesizedAttributes: [],
    missingAttributeFallback: 'opaque_voxel',
    preserveTransparentOnDegrade: false,
    tiers: {
      LOW: { mode: 'reduced_rim', motion: false, wetness: false, secondaryEffect: false },
      MEDIUM: { mode: 'film_rim', motion: false, wetness: false, secondaryEffect: true },
      HIGH: { mode: 'film_rim', motion: false, wetness: false, secondaryEffect: true },
    },
  },
  emissive_rune: {
    channel: 'emissive_rune',
    opticalModel: 'emissive_pulse',
    transparent: false,
    renderOrder: 0,
    depthWrite: true,
    castShadow: true,
    side: 'front',
    forceSinglePass: true,
    sharedExposurePolicy: true,
    allowRawVoxel: true,
    requiresAnchor: false,
    anchorAttribute: null,
    requiredAttributes: { position: 3, normal: 3 },
    synthesizedAttributes: [],
    missingAttributeFallback: 'opaque_voxel',
    preserveTransparentOnDegrade: false,
    tiers: {
      LOW: { mode: 'steady_emissive', motion: false, wetness: false, secondaryEffect: false },
      MEDIUM: { mode: 'pulse_emissive', motion: true, wetness: false, secondaryEffect: true },
      HIGH: { mode: 'pulse_emissive', motion: true, wetness: false, secondaryEffect: true },
    },
  },
  translucent_gel: {
    channel: 'translucent_gel',
    opticalModel: 'translucent_gel',
    transparent: true,
    renderOrder: 2,
    depthWrite: false,
    castShadow: false,
    side: 'front',
    forceSinglePass: true,
    sharedExposurePolicy: true,
    allowRawVoxel: true,
    requiresAnchor: true,
    anchorAttribute: 'aGel',
    requiredAttributes: { position: 3, normal: 3, aGel: 3 },
    synthesizedAttributes: ['aGel'],
    missingAttributeFallback: 'opaque_voxel',
    preserveTransparentOnDegrade: false,
    tiers: {
      LOW: { mode: 'static_gel', motion: false, wetness: false, secondaryEffect: false },
      MEDIUM: { mode: 'wobble_gel', motion: true, wetness: false, secondaryEffect: true },
      HIGH: { mode: 'wobble_gel', motion: true, wetness: false, secondaryEffect: true },
    },
  },
  translucent_crystal: {
    channel: 'translucent_crystal',
    opticalModel: 'translucent_crystal',
    transparent: true,
    renderOrder: 1,
    depthWrite: true,
    castShadow: false,
    side: 'front',
    forceSinglePass: true,
    sharedExposurePolicy: true,
    allowRawVoxel: true,
    requiresAnchor: false,
    anchorAttribute: null,
    requiredAttributes: { position: 3, normal: 3 },
    synthesizedAttributes: [],
    missingAttributeFallback: 'opaque_voxel',
    preserveTransparentOnDegrade: false,
    tiers: {
      LOW: { mode: 'fresnel_crystal', motion: false, wetness: false, secondaryEffect: false },
      MEDIUM: { mode: 'specular_crystal', motion: false, wetness: false, secondaryEffect: true },
      HIGH: { mode: 'specular_crystal', motion: false, wetness: false, secondaryEffect: true },
    },
  },
  glass_window: {
    channel: 'glass_window',
    opticalModel: 'emissive_glass',
    transparent: true,
    renderOrder: 1,
    depthWrite: false,
    castShadow: false,
    side: 'double',
    forceSinglePass: true,
    sharedExposurePolicy: true,
    allowRawVoxel: true,
    requiresAnchor: false,
    anchorAttribute: null,
    requiredAttributes: { position: 3, normal: 3 },
    synthesizedAttributes: [],
    missingAttributeFallback: 'opaque_voxel',
    preserveTransparentOnDegrade: false,
    tiers: {
      LOW: { mode: 'tinted_glass', motion: false, wetness: false, secondaryEffect: true },
      MEDIUM: { mode: 'tinted_glass', motion: false, wetness: false, secondaryEffect: true },
      HIGH: { mode: 'tinted_glass', motion: false, wetness: false, secondaryEffect: true },
    },
  },
  cloth_wind: {
    channel: 'cloth_wind',
    opticalModel: 'cloth_sheet',
    transparent: false,
    renderOrder: 0,
    depthWrite: true,
    castShadow: true,
    side: 'double',
    forceSinglePass: true,
    sharedExposurePolicy: true,
    allowRawVoxel: false,
    requiresAnchor: true,
    anchorAttribute: 'aFlow',
    requiredAttributes: { position: 3, normal: 3, uv: 2, aFlow: 4 },
    synthesizedAttributes: [],
    missingAttributeFallback: 'opaque_voxel',
    preserveTransparentOnDegrade: false,
    tiers: {
      LOW: { mode: 'primary_wind_only', motion: true, wetness: true, secondaryEffect: false },
      MEDIUM: { mode: 'wind_sheet', motion: true, wetness: true, secondaryEffect: true },
      HIGH: { mode: 'wind_sheet', motion: true, wetness: true, secondaryEffect: true },
    },
  },
  water_surface: {
    channel: 'water_surface',
    opticalModel: 'fixture_water',
    transparent: true,
    renderOrder: 2,
    depthWrite: false,
    castShadow: false,
    side: 'double',
    forceSinglePass: true,
    sharedExposurePolicy: true,
    allowRawVoxel: false,
    requiresAnchor: true,
    anchorAttribute: 'aFlow',
    requiredAttributes: { position: 3, normal: 3, uv: 2, aFlow: 4 },
    synthesizedAttributes: [],
    // Missing aFlow leaves FixtureWaterMaterial displacement limit at zero (static)
    // while keeping transparent render-order semantics for direct bind() callers.
    missingAttributeFallback: 'water_surface',
    preserveTransparentOnDegrade: true,
    tiers: {
      LOW: { mode: 'simplified_stylized', motion: true, wetness: false, secondaryEffect: false },
      MEDIUM: { mode: 'bounded_clamped_surface', motion: true, wetness: false, secondaryEffect: true },
      HIGH: { mode: 'multi_layer_voronoi_clamped', motion: true, wetness: false, secondaryEffect: true },
    },
  },
});

const aliases = new Map([
  ['metallic_forged', 'forged_metal metal blade_steel brass iron'],
  ['iridescent_scale', 'carapace_irid silk_irid'],
  ['emissive_rune', 'emissive_eye emissive_core emissive_glow emissive_gem emissive_lamp glow'],
  ['translucent_gel', 'slime_gel ooze_gel gel'],
  ['translucent_crystal', 'ice_crystal amber_gem stained_glass frost_web crystal'],
  ['glass_window', 'emissive_glass glass'],
  ['cloth_wind', 'cloth_wearable'],
  ['water_surface', 'water water_surface_jet'],
].flatMap(([key, names]) => names.split(' ').map(name => [name, key])));

export function resolveMaterialChannel(materialKey) {
  const key = String(materialKey).trim().toLowerCase();
  return SPECIAL_CHANNELS.includes(key) ? key : aliases.get(key) ?? 'opaque_voxel';
}

// Raw voxel buffers have no sheet anchors, UV flow or per-instance colors.
export function voxelSurfaceChannel(key) {
  const name = resolveMaterialChannel(key);
  return CHANNEL_CAPABILITIES[name].allowRawVoxel && name !== 'opaque_voxel' ? name : null;
}

// Use the standard lighting, fog, tone mapping and output transform for every solid.
const effects = {
  iridescent_scale: `
    float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.2);
    vec3 film = 0.5 + 0.5*cos(6.28318*(rim*0.85+vec3(0.,0.33,0.67)));
    float filmWeight = uQualityLevel > 0.5 ? 0.42 : 0.18;
    outgoingLight += film * diffuseColor.rgb * rim * filmWeight * uExposureMax;`,
  emissive_rune: `
    float pulse = uQualityLevel > 0.5 ? (0.92 + 0.08*sin(uTime*2.8+vPhase)) : 0.92;
    outgoingLight += diffuseColor.rgb * 1.85 * pulse * uExposureMax;`,
  translucent_gel: `
    float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.8);
    float rimWeight = uQualityLevel > 0.5 ? 1.0 : 0.45;
    outgoingLight += (diffuseColor.rgb * 0.25 + vec3(0.52,0.78,0.91) * rim * rimWeight) * uExposureMax;
    diffuseColor.a = clamp(0.42 + 0.46*rim, 0.36, 0.88);`,
  translucent_crystal: `
    vec3 viewRay = normalize(vViewPosition);
    float rim = pow(1.0 - saturate(dot(normal, viewRay)), 3.4);
    vec3 sunView = normalize(mat3(viewMatrix) * uSunDir);
    vec3 halfSum = viewRay + sunView;
    vec3 halfRay = halfSum / max(length(halfSum), 1e-6);
    float specWeight = uQualityLevel > 0.5 ? 1.15 : 0.0;
    outgoingLight = mix(outgoingLight,vec3(0.86,0.94,1.),rim*0.75)
                  + vec3(specWeight * pow(saturate(dot(normal,halfRay)),128.0)) * uExposureMax;
    diffuseColor.a = mix(0.56,0.95,rim);`,
};

const gelVertex = `
  float h = clamp((position.y - aGel.x) / max(0.001,aGel.y),0.,1.);
  float ph = uTime * 3.4 + vPhase;
  float gelAmp = uQualityLevel > 0.5 ? 1. : 0.;
  float sy = 1. + 0.075*gelAmp*h*sin(ph);
  transformed.y = aGel.x + (position.y-aGel.x)*sy;
  transformed.xz *= inversesqrt(sy);
  transformed.xz += 0.025*gelAmp*h*vec2(sin(ph+position.y*8.),cos(ph+position.y*8.));`;

function surface(key, uniforms) {
  const gel = key === 'translucent_gel';
  const crystal = key === 'translucent_crystal';
  const forged = key === 'metallic_forged';
  const irid = key === 'iridescent_scale';
  const mat = new THREE.MeshStandardMaterial({
    vertexColors:true, transparent:gel || crystal, depthWrite:!gel,
    opacity:gel ? 0.42 : crystal ? 0.56 : 1,
    roughness:forged ? 0.26 : irid ? 0.36 : gel || crystal ? 0.13 : 0.87,
    metalness:forged ? 0.86 : irid ? 0.28 : 0,
  });
  if (effects[key]) {
    mat.customProgramCacheKey = () => key;
    mat.userData.shaderCacheKey = key;
    mat.onBeforeCompile = shader => {
      shader.uniforms.uTime = uniforms.uTime;
      shader.uniforms.uQualityLevel = uniforms.uQualityLevel;
      shader.uniforms.uExposureMax = uniforms.uExposureMax;
      shader.uniforms.uSunDir = uniforms.uSunDir;
      const shared = 'uniform float uTime; uniform float uQualityLevel; uniform float uExposureMax; uniform vec3 uSunDir; varying float vPhase;\n';
      shader.vertexShader = shared + (gel ? 'attribute vec3 aGel;\n' : '') +
        shader.vertexShader.replace('#include <begin_vertex>', `
          #include <begin_vertex>
          vec4 origin = vec4(0.,0.,0.,1.);
          #ifdef USE_INSTANCING
            origin = instanceMatrix * origin;
          #endif
          vPhase = dot((modelMatrix * origin).xz, vec2(1.7,2.3)) ${gel ? '+ aGel.z' : ''};
          ${gel ? gelVertex : ''}`);
      shader.fragmentShader = shared + shader.fragmentShader.replace('#include <opaque_fragment>',
        effects[key] + '\n#include <opaque_fragment>');
    };
  } else {
    mat.userData.shaderCacheKey = buildMaterialCacheKey(DEFAULT_SHADER_QUALITY_TIER, 0, key);
  }
  return mat;
}

// Regular meshes carry per-vertex cloth motion. Instanced flags keep the legacy aFlow layout.
function cloth(uniforms) {
  const mat = new THREE.ShaderMaterial({
    uniforms, clipping:true, side:THREE.DoubleSide, vertexColors:true,
    vertexShader:`
      #include <clipping_planes_pars_vertex>
      uniform float uTime;
      uniform vec3 uFocus;
      uniform float uWindScale;
      uniform float uQualityLevel;
      attribute vec4 aFlow;
      varying vec3 vTint, vWorld;
      void main() {
        vec3 p = position;
        mat4 world = modelMatrix;
        vTint = color;
        #ifdef USE_INSTANCING
          world = modelMatrix * instanceMatrix;
          #ifdef USE_INSTANCING_COLOR
            vTint *= instanceColor;
          #endif
          float d = distance(world[3].xyz,uFocus);
          float t = (d < 35. ? uTime : d < 95. ? floor(uTime*12.)/12. : 0.) + aFlow.w;
          float w = aFlow.y > 0.5 ? uv.x : 1.-uv.y;
          float detail = uQualityLevel > 0.5 ? 0.28*sin(t*6.7-uv.y*9.) : 0.;
          p.z += aFlow.z*uWindScale*w*w*(sin(t*3.1+uv.x*5.2+uv.y)+detail);
        #else
          float w = pow(smoothstep(0.06,0.95,1.-uv.y),1.6) * aFlow.x;
          float kick = max(0.,mix(sin(aFlow.z),sin(aFlow.w),uv.x));
          p.z += w*(0.022*uWindScale*sin(uTime*3.1+uv.x*5.2) - w*(0.02*aFlow.y+0.12*kick));
        #endif
        vWorld = (world*vec4(p,1.)).xyz;
        vec4 mvPosition = viewMatrix*vec4(vWorld,1.);
        gl_Position = projectionMatrix*mvPosition;
        #include <clipping_planes_vertex>
      }`,
    fragmentShader:`
      #include <clipping_planes_pars_fragment>
      uniform vec3 uSunDir;
      uniform float uWetness;
      uniform float uQualityLevel;
      varying vec3 vTint, vWorld;
      void main() {
        #include <clipping_planes_fragment>
        vec3 n = normalize(cross(dFdx(vWorld),dFdy(vWorld)));
        float light = 0.48+0.52*abs(dot(n,normalize(uSunDir)));
        float wet = clamp(uWetness,0.,1.);
        vec3 albedo = vTint*mix(1.,0.68,wet);
        vec3 toCam = cameraPosition-vWorld;
        float sheen = uQualityLevel > 0.5
          ? wet*0.14*pow(1.-abs(dot(n,toCam/max(length(toCam),1e-6))),2.)
          : 0.;
        gl_FragColor = vec4(albedo*light+vec3(sheen),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  mat.customProgramCacheKey = () => SPECIAL_CLOTH_PROGRAM_KEY;
  mat.userData.shaderCacheKey = SPECIAL_CLOTH_PROGRAM_KEY;
  return mat;
}

function readGeometryAttribute(geometry, name) {
  if (!geometry) return null;
  if (typeof geometry.getAttribute === 'function') return geometry.getAttribute(name) ?? null;
  return geometry.attributes?.[name] ?? null;
}

const inherited = new Set(['opaque_voxel', 'glass_window', 'water_surface']);

export class SpecialMaterialChannels {
  constructor({base} = {}) {
    this.base = base ?? new MaterialChannels();
    this.ownsBase = !base;
    this.materials = new Map();
    this.owned = new Set();
    this.disposed = false;
  }

  getCapabilities(key) {
    if (key === undefined) return CHANNEL_CAPABILITIES;
    return CHANNEL_CAPABILITIES[resolveMaterialChannel(key)];
  }

  getQualityPolicy() {
    return this.base.getQualityPolicy();
  }

  inspectBinding(meshOrGeometry, key, tier = this.base.tier) {
    const requested = resolveMaterialChannel(key);
    const cap = CHANNEL_CAPABILITIES[requested];
    const activeTier = Object.prototype.hasOwnProperty.call(cap.tiers, tier) ? tier : this.base.tier;
    const isMesh = Boolean(meshOrGeometry?.isMesh);
    const geometry = isMesh ? meshOrGeometry.geometry : meshOrGeometry;
    const isInstanced = Boolean(meshOrGeometry?.isInstancedMesh);
    const instanceCount = isInstanced ? (meshOrGeometry.count ?? 0) : 0;
    const gaps = [];
    const synthesized = [];

    if (!geometry || !geometry.attributes) {
      gaps.push(Object.freeze({ reason: 'missing_geometry', attribute: null }));
    } else {
      const posAttr = readGeometryAttribute(geometry, 'position');
      const posCount = posAttr?.count ?? 0;
      const hasValidPos = Boolean(posAttr && posAttr.itemSize === 3 && posCount > 0);
      for (const [attrName, expectedSize] of Object.entries(cap.requiredAttributes)) {
        const attr = readGeometryAttribute(geometry, attrName);
        if (!attr) {
          if (hasValidPos && cap.synthesizedAttributes.includes(attrName)) {
            synthesized.push(attrName);
          } else {
            gaps.push(Object.freeze({
              reason: attrName === cap.anchorAttribute ? 'missing_anchor' : 'missing_attribute',
              attribute: attrName,
            }));
          }
          continue;
        }
        const badSize = attr.itemSize !== expectedSize;
        const badCount = attr.isInstancedBufferAttribute
          ? (!isInstanced || attr.count < instanceCount)
          : (hasValidPos && attr.count !== posCount);
        if (badSize || badCount) {
          gaps.push(Object.freeze({
            reason: attrName === cap.anchorAttribute ? 'invalid_anchor' : 'invalid_attribute',
            attribute: attrName,
          }));
        }
      }
    }

    const degraded = gaps.length > 0;
    const resolved = degraded ? cap.missingAttributeFallback : requested;
    const resolvedCap = CHANNEL_CAPABILITIES[resolved];
    const tierSpec = resolvedCap.tiers[activeTier];
    return Object.freeze({
      ok: !degraded,
      requested,
      resolved,
      degraded,
      motionEnabled: !degraded && tierSpec.motion,
      tier: activeTier,
      mode: degraded ? 'static_fallback' : tierSpec.mode,
      renderOrder: cap.preserveTransparentOnDegrade ? cap.renderOrder : resolvedCap.renderOrder,
      synthesized: synthesized.length ? Object.freeze(synthesized) : EMPTY_LIST,
      gaps: gaps.length ? Object.freeze(gaps) : EMPTY_LIST,
    });
  }

  get(key) {
    if (this.disposed) throw new Error('Material channels disposed');
    const name = resolveMaterialChannel(key);
    if (this.materials.has(name)) return this.materials.get(name);
    let material;
    if (inherited.has(name)) {
      material = this.base.get(name);
    } else {
      material = name === 'cloth_wind' ? cloth(this.base.uniforms) : surface(name, this.base.uniforms);
      material.name = name;
      material.forceSinglePass = true;
      this.owned.add(material);
    }
    this.materials.set(name, material);
    return material;
  }

  bind(mesh, key) {
    if (this.disposed) throw new Error('Material channels disposed');
    const report = this.inspectBinding(mesh, key);
    const material = this.get(report.resolved);
    mesh.material = material;
    mesh.renderOrder = report.renderOrder;
    mesh.castShadow = !material.transparent;
    mesh.receiveShadow = true;
    if (report.resolved === 'translucent_gel' && report.synthesized.includes('aGel')) {
      const g = mesh.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      const {min,max} = g.boundingBox;
      const attr = new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3);
      for (let i = 0; i < attr.count; i++) attr.setXYZ(i, min.y, max.y-min.y, g.userData.phase ?? 0);
      g.setAttribute('aGel', attr);
    }
    if (mesh.userData && !Object.isFrozen(mesh.userData)) {
      mesh.userData.materialBinding = report;
    }
    return report;
  }

  applySurfaceFrame(value) {
    if (this.disposed) return DISPOSED_RESULT;
    return this.base.applySurfaceFrame(value);
  }

  update(seconds, hour = 12, focus) {
    if (!this.disposed) this.base.update(seconds, hour, focus);
  }

  stats() {
    const channels = this.materials.size;
    const owned = this.ownsBase ? channels : this.owned.size;
    return {channels, owned, borrowed:channels-owned};
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    for (const m of this.owned) m.dispose();
    this.owned.clear();
    this.materials.clear();
    if (this.ownsBase) this.base.dispose();
  }
}

// The returned geometry owns its attributes, including when a prototype is reused.
export function copyVoxelGeometry(buffer) {
  if (buffer.isBufferGeometry) return buffer.clone();
  const geometry = new THREE.BufferGeometry();
  for (const [name, data] of [['position', buffer.positions], ['normal', buffer.normals], ['color', buffer.colors]]) {
    if (data) geometry.setAttribute(name, new THREE.Float32BufferAttribute(data, 3));
  }
  if (buffer.indices) geometry.setIndex(Array.isArray(buffer.indices) ? buffer.indices :
    new THREE.BufferAttribute(buffer.indices.slice(), 1));
  if (!buffer.normals) geometry.computeVertexNormals();
  return geometry;
}
