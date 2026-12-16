import * as THREE from 'three';
import { ResourceScope } from '../../core/ResourceScope.js';
import { sampleHearthParticles } from './HearthParticles.js';

const kinds = ['flame', 'ember', 'smoke'];
// Three banks of (mat4 + two floats) reserve at most 13.5 MiB of instance data.
const MAX_CAPACITY = 65536;

const vertexShader = /* glsl */ `
  #include <clipping_planes_pars_vertex>
  attribute float aPhase;
  attribute float aOpacity;
  varying vec2 vUv;
  varying float vPhase, vOpacity;
  void main() {
    vUv = uv;
    vPhase = aPhase;
    vOpacity = aOpacity;
    mat4 basis = modelViewMatrix * instanceMatrix;
    vec4 mvPosition = basis[3];
    // Billboard about the local anchor. Retain projected up and handle
    // a camera looking straight down the chimney without normalizing zero.
    vec2 up = basis[1].xy;
    up = dot(up, up) > 1e-10 ? normalize(up) : vec2(0.0, 1.0);
    vec2 right = vec2(up.y, -up.x);
    float width = max(length(basis[0].xyz), length(basis[2].xyz));
    mvPosition.xy += right * position.x * width + up * position.y * length(basis[1].xyz);
    gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
  }
`;

const fragmentShader = /* glsl */ `
  #include <clipping_planes_pars_fragment>
  varying vec2 vUv;
  varying float vPhase, vOpacity;
  void main() {
    #include <clipping_planes_fragment>
    vec2 q = vUv * 2.0 - 1.0;
    float cycle = 6.2831853 * vPhase;
    float alpha;
    vec3 tint;
    #ifdef HEARTH_FLAME
      float h = vUv.y;
      q.x += 0.19 * h * sin(cycle + h * 6.0);
      float r = length(vec2(q.x / (1.0 - 0.78 * h), (h - 0.34) * 1.48));
      alpha = (1.0 - smoothstep(0.34, 1.0, r)) * (1.0 - h * h);
      tint = mix(vec3(1.0, 0.075, 0.009), vec3(1.0, 0.76, 0.27),
        1.0 - smoothstep(0.1, 0.88, r + 0.55 * h));
    #elif defined(HEARTH_EMBER)
      alpha = 1.0 - smoothstep(0.16, 1.0, dot(q, q));
      tint = vec3(1.0, 0.16 + 0.32 * alpha, 0.038);
    #else
      vec2 eddy = sin(q.yx * 5.0 + cycle + 1.3 * sin(3.0 * q));
      float r = length(q + 0.105 * eddy);
      alpha = 1.0 - smoothstep(0.06, 0.98, r);
      tint = mix(vec3(0.17, 0.15, 0.14), vec3(0.51, 0.52, 0.53), vUv.y);
    #endif
    gl_FragColor = vec4(tint, alpha * vOpacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function makeMesh(scope, kind, capacity, materialFor) {
  const material = materialFor(kind, {
    name:'hearth_' + kind, defines:{['HEARTH_' + kind.toUpperCase()]:1},
    vertexShader, fragmentShader, clipping:true, transparent:true, depthWrite:false,
    blending:kind === 'smoke' ? THREE.NormalBlending : THREE.AdditiveBlending,
  });
  if (!material?.isMaterial || typeof material.dispose !== 'function') {
    throw TypeError('Invalid hearth material for ' + kind);
  }
  const geometry = new THREE.PlaneGeometry(1, 1);
  scope.trackGeometry(geometry);
  if (kind !== 'ember') geometry.translate(0, 0.5, 0);
  // Enclose the rotated billboard for any camera direction, including the
  // bottom-pivoted tongue and plume, before computing live instance bounds.
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Math.sqrt(1.25));
  for (const key of ['aPhase', 'aOpacity']) {
    const attribute = new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1);
    geometry.setAttribute(key, attribute.setUsage(THREE.DynamicDrawUsage));
  }
  const mesh = new THREE.InstancedMesh(geometry, material, capacity);
  scope.track(mesh, {disposeFn:node => {
    try { node.removeFromParent(); }
    finally { node.dispose(); }
  }});
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.name = 'hearth_' + kind;
  mesh.userData = {isVfx:true, kind};
  mesh.visible = false;
  mesh.count = 0;
  return mesh;
}

function upload(attribute, count) {
  attribute.clearUpdateRanges();
  attribute.addUpdateRange(0, count * attribute.itemSize);
  attribute.needsUpdate = true;
}

function clear(meshes) {
  for (const mesh of meshes) {
    mesh.count = 0;
    mesh.visible = false;
    mesh.boundingSphere?.makeEmpty();
    mesh.boundingBox = null;
  }
}

/**
 * materialFor(kind, shaderParameters) borrows a cached THREE.ShaderMaterial
 * per kind, e.g. the owner constructs new THREE.ShaderMaterial(shaderParameters)
 * on cache miss. Only instance buffers, geometries and child nodes belong here.
 * Each update replaces the full set of visible hearth projections in local metres.
 */
export function bindHearthBatch(root, {capacity, materialFor}) {
  if (!root?.isObject3D || typeof root.add !== 'function' || typeof root.remove !== 'function' ||
      typeof materialFor !== 'function') throw TypeError('Invalid hearth binding');
  if (!Number.isSafeInteger(capacity) || capacity < 1 || capacity > MAX_CAPACITY) {
    throw RangeError('Invalid hearth capacity');
  }
  const scope = new ResourceScope('hearth');
  const matrix = new THREE.Matrix4();
  const byKind = {};
  const meshes = [];
  try {
    for (const kind of kinds) {
      const mesh = makeMesh(scope, kind, capacity, materialFor);
      byKind[kind] = mesh;
      meshes.push(mesh);
    }
    for (const mesh of meshes) root.add(mesh);
  } catch (error) {
    scope.dispose();
    throw error;
  }

  let disposed = false;
  return {
    meshes:Object.freeze(meshes),
    update(frame) {
      if (disposed) return {ok:false, reason:'disposed'};
      if (!Array.isArray(frame?.hearths)) return {ok:false, reason:'hearths'};
      const {seconds, wind, seed, budget, tier, cameraDistanceM, inFrustum} = frame;
      if (!Number.isSafeInteger(budget)) return {ok:false, reason:'budget'};
      // Stage all projections, including those clipped by capacity. A rejected
      // packet must leave the previous complete frame intact.
      const samples = sampleHearthParticles(frame.hearths, {
        seconds, wind, seed, budget:Math.min(capacity, budget), tier, cameraDistanceM, inFrustum,
      });
      if (!Array.isArray(samples)) return samples;
      clear(meshes);
      try {
        for (const {kind, position, size, opacity, phase} of samples) {
          const mesh = byKind[kind];
          const index = mesh.count++;
          matrix.makeScale(size, kind === 'flame' ? size * 1.65 : size, size);
          matrix.setPosition(position[0], position[1], position[2]);
          mesh.setMatrixAt(index, matrix);
          const {aOpacity, aPhase} = mesh.geometry.attributes;
          aOpacity.setX(index, opacity);
          aPhase.setX(index, phase);
        }
        for (const mesh of meshes) {
          if (!mesh.count) continue;
          mesh.computeBoundingSphere();
          upload(mesh.instanceMatrix, mesh.count);
          upload(mesh.geometry.attributes.aOpacity, mesh.count);
          upload(mesh.geometry.attributes.aPhase, mesh.count);
          mesh.visible = true;
        }
        return {ok:true, count:samples.length};
      } catch {
        clear(meshes);
        return {ok:false, reason:'instance_update'};
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      clear(meshes);
      scope.dispose();
    },
  };
}
