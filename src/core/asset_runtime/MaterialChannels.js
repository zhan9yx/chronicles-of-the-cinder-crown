import * as THREE from 'three';
import { fixtureWaterMaterial } from '../../engine/shaders/FixtureWaterMaterial.js';

// The instance origin determines cadence for the entire sheet, including both sides of a seam.
const surfaceVertex = /* glsl */ `
  #include <clipping_planes_pars_vertex>
  uniform float uTime;
  uniform vec3 uFocus;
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
      float flutter = sin(vTime * 3.1 + uv.x * 5.2 + uv.y)
                    + 0.28 * sin(vTime * 6.7 - uv.y * 9.0);
      p.z += aFlow.z * freeEdge * freeEdge * flutter;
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
  varying vec2 vUv;
  varying vec3 vTint, vWorld, vNormalWorld;
  varying float vTime, vKind;
  void main() {
    #include <clipping_planes_fragment>
    vec3 n = normalize(vNormalWorld);
    #ifdef WIND_SHEET
      vec3 folded = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
      float light = 0.48 + 0.52 * abs(dot(folded, normalize(vec3(0.4, 0.8, 0.7))));
      gl_FragColor = vec4(vTint * light, 1.0);
    #endif
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** One registry per world. Borrowed materials live until the world releases this registry. */
export class MaterialChannels {
  constructor() {
    this.uniforms = {uTime:{value:0}, uFocus:{value:new THREE.Vector3()}};
    this.materials = new Map();
    this.disposed = false;
    this.glow = 0;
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
        return this.fixture('pool','MEDIUM');
      case 'cloth_wind':
        m = new THREE.ShaderMaterial({clipping:true, uniforms:this.uniforms, defines:{WIND_SHEET:1},
          vertexShader:surfaceVertex, fragmentShader:surfaceFragment, side:THREE.DoubleSide});
        break;
      default: throw RangeError('Unknown material channel '+name);
    }
    m.name = name;
    m.forceSinglePass = true;
    this.materials.set(name,m);
    return m;
  }

  fixture(role,tier,tint=0x429aab) {
    if (this.disposed) throw Error('Material channels disposed');
    const key='water_surface/'+role+'/'+tier+'/'+tint;
    if (!this.materials.has(key)) {
      const m=fixtureWaterMaterial({role,tier,uniforms:{...this.uniforms,uWaterColor:{value:new THREE.Color(tint)}}});
      if (role==='pool') m.name='water_surface';
      this.materials.set(key,m);
    }
    return this.materials.get(key);
  }

  update(seconds, hour, focus) {
    this.uniforms.uTime.value = seconds;
    if (focus) this.uniforms.uFocus.value.set(focus.x,focus.y??0,focus.z);
    const noonDistance = Math.abs(((hour%24+24)%24)-12);
    this.glow = 1.45 * THREE.MathUtils.smoothstep(noonDistance,5.5,7.5);
    const glass = this.materials.get('glass_window');
    if (glass) glass.emissiveIntensity = this.glow;
  }

  dispose() {
    for (const m of this.materials.values()) m.dispose();
    this.materials.clear();
    this.disposed = true;
  }
}
