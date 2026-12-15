import * as THREE from 'three';
import { MaterialChannels } from './MaterialChannels.js';

export const SPECIAL_CHANNELS = Object.freeze([
  'opaque_voxel', 'metallic_forged', 'iridescent_scale', 'emissive_rune',
  'translucent_gel', 'translucent_crystal', 'glass_window', 'cloth_wind', 'water_surface',
]);

const aliases = new Map([
  ['metallic_forged', 'forged_metal metal blade_steel brass iron'],
  ['iridescent_scale', 'carapace_irid silk_irid'],
  ['emissive_rune', 'emissive_eye emissive_core emissive_glow emissive_gem glow'],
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
  const name=resolveMaterialChannel(key);
  return ['opaque_voxel','cloth_wind','water_surface'].includes(name) ? null : name;
}

// Use the standard lighting, fog, tone mapping and output transform for every solid.
const effects = {
  iridescent_scale: `
    float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.2);
    vec3 film = 0.5 + 0.5*cos(6.28318*(rim*0.85+vec3(0.,0.33,0.67)));
    outgoingLight += film * diffuseColor.rgb * rim * 0.42;`,
  emissive_rune: `
    outgoingLight += diffuseColor.rgb * 1.85 * (0.92 + 0.08*sin(uTime*2.8+vPhase));`,
  translucent_gel: `
    float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.8);
    outgoingLight += diffuseColor.rgb * 0.25 + vec3(0.52,0.78,0.91) * rim;
    diffuseColor.a = clamp(0.42 + 0.46*rim, 0.36, 0.88);`,
  translucent_crystal: `
    vec3 viewRay = normalize(vViewPosition);
    float rim = pow(1.0 - saturate(dot(normal, viewRay)), 3.4);
    vec3 halfRay = normalize(viewRay + normalize(vec3(0.35,0.75,0.6)));
    outgoingLight = mix(outgoingLight,vec3(0.86,0.94,1.),rim*0.75)
                  + vec3(1.15 * pow(saturate(dot(normal,halfRay)),128.0));
    diffuseColor.a = mix(0.56,0.95,rim);`,
};

const gelVertex = `
  float h = clamp((position.y - aGel.x) / max(0.001,aGel.y),0.,1.);
  float ph = uTime * 3.4 + vPhase;
  float sy = 1. + 0.075*h*sin(ph);
  transformed.y = aGel.x + (position.y-aGel.x)*sy;
  transformed.xz *= inversesqrt(sy);
  transformed.xz += 0.025*h*vec2(sin(ph+position.y*8.),cos(ph+position.y*8.));`;

function surface(key, time) {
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
    mat.onBeforeCompile = shader => {
      shader.uniforms.uTime = time;
      const shared = 'uniform float uTime; varying float vPhase;\n';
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
  }
  return mat;
}

// Regular meshes carry per-vertex cloth motion. Instanced flags keep the legacy aFlow layout.
function cloth(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms, clipping:true, side:THREE.DoubleSide, vertexColors:true,
    vertexShader:`
      #include <clipping_planes_pars_vertex>
      uniform float uTime;
      uniform vec3 uFocus;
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
          p.z += aFlow.z*w*w*(sin(t*3.1+uv.x*5.2+uv.y)+0.28*sin(t*6.7-uv.y*9.));
        #else
          float w = pow(smoothstep(0.06,0.95,1.-uv.y),1.6) * aFlow.x;
          float kick = max(0.,mix(sin(aFlow.z),sin(aFlow.w),uv.x));
          p.z += w*(0.022*sin(uTime*3.1+uv.x*5.2) - w*(0.02*aFlow.y+0.12*kick));
        #endif
        vWorld = (world*vec4(p,1.)).xyz;
        vec4 mvPosition = viewMatrix*vec4(vWorld,1.);
        gl_Position = projectionMatrix*mvPosition;
        #include <clipping_planes_vertex>
      }`,
    fragmentShader:`
      #include <clipping_planes_pars_fragment>
      varying vec3 vTint, vWorld;
      void main() {
        #include <clipping_planes_fragment>
        vec3 n = normalize(cross(dFdx(vWorld),dFdy(vWorld)));
        gl_FragColor = vec4(vTint*(0.48+0.52*abs(dot(n,normalize(vec3(0.4,0.8,0.7))))),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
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

  get(key) {
    if (this.disposed) throw new Error('Material channels disposed');
    const name = resolveMaterialChannel(key);
    if (this.materials.has(name)) return this.materials.get(name);
    let material;
    if (inherited.has(name)) {
      material = this.base.get(name);
    } else {
      material = name === 'cloth_wind' ? cloth(this.base.uniforms) : surface(name, this.base.uniforms.uTime);
      material.name = name;
      material.forceSinglePass = true;
      this.owned.add(material);
    }
    this.materials.set(name, material);
    return material;
  }

  bind(mesh, key) {
    const material = this.get(key);
    mesh.material = material;
    mesh.renderOrder = material.transparent ?
      (material.name === 'translucent_gel' || material.name === 'water_surface' ? 2 : 1) : 0;
    mesh.castShadow = !material.transparent;
    mesh.receiveShadow = true;
    if (material.name === 'translucent_gel' && !mesh.geometry.hasAttribute('aGel')) {
      const g = mesh.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      const {min,max} = g.boundingBox;
      const attr = new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3);
      for (let i = 0; i < attr.count; i++) attr.setXYZ(i, min.y, max.y-min.y, g.userData.phase ?? 0);
      g.setAttribute('aGel', attr);
    }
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
