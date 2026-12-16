import {
  Box3, BufferAttribute, BufferGeometry, DynamicDrawUsage, Matrix4, Mesh, Color, ShaderMaterial,
  Vector3,
} from 'three';
import {
  mealThermalProfile,
  projectMealTemperature,
  sampleMealTemperature,
  startMealTemperature,
} from '../../domain/dining/ThermalStatus.js';

// Measure in the vessel's frame. Camera fitting, parent scale and turntable
// rotation must not displace the emitter, even on asymmetric trays.
function localBounds(root) {
  root.updateWorldMatrix(true, true);
  const inverse = new Matrix4().copy(root.matrixWorld).invert();
  const local = new Matrix4(), bounds = new Box3(), part = new Box3();
  root.traverseVisible(node => {
    const geo = node.geometry;
    if (!geo?.attributes?.position || node.userData?.thermalVisual) return;
    if (!geo.boundingBox) geo.computeBoundingBox();
    local.multiplyMatrices(inverse, node.matrixWorld);
    bounds.union(part.copy(geo.boundingBox).applyMatrix4(local));
  });
  return bounds;
}

// One batch of soft particles per vessel. Project the radii in view space so
// the vapour neither tilts with a turntable nor reveals solid cube edges.
const columns = 5, puffs = 6, vertices = columns * puffs * 4;
const faces = [0,1,2,2,1,3];
const vertexShader = `
attribute vec3 plume;
varying vec2 vLocal;
varying float vDensity;
void main() {
  vLocal = uv * 2.0 - 1.0;
  vDensity = plume.z;
  vec4 centre = modelViewMatrix * vec4(position, 1.0);
  centre.xy += vLocal * plume.xy * vec2(length(modelViewMatrix[0].xyz), length(modelViewMatrix[1].xyz));
  gl_Position = projectionMatrix * centre;
}`;
const fragmentShader = `
uniform vec3 tint;
varying vec2 vLocal;
varying float vDensity;
void main() {
  float falloff = max(0.0, 1.0 - dot(vLocal, vLocal));
  gl_FragColor = vec4(tint, vDensity * falloff * falloff);
  #include <colorspace_fragment>
}`;

export function createThermalVisual({root, kind, originY, surfaceFraction = 1}) {
  if (!root?.isObject3D || !root.updateWorldMatrix || !['warm','chilled'].includes(kind)) return null;
  const bounds = localBounds(root);
  if (bounds.isEmpty()) return null;
  const size = bounds.getSize(new Vector3()), center = bounds.getCenter(new Vector3());
  const radius = Math.min(size.x, size.z) * 0.5;
  if (!Number.isFinite(radius) || radius <= 0) return null;
  const warm = kind === 'warm';
  const positions = new BufferAttribute(new Float32Array(vertices * 3), 3).setUsage(DynamicDrawUsage);
  const plume = new BufferAttribute(new Float32Array(vertices * 3), 3).setUsage(DynamicDrawUsage);
  const uv = new BufferAttribute(new Float32Array(vertices * 2), 2);
  for (let i=0; i<vertices; i++) uv.setXY(i,i&1,(i>>1)&1);
  const indices = [];
  for (let base = 0; base < vertices; base += 4) {
    for (const index of faces) indices.push(base + index);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', positions);
  geometry.setAttribute('plume', plume);
  geometry.setAttribute('uv', uv);
  geometry.setIndex(indices);
  const material = new ShaderMaterial({vertexShader,fragmentShader,
    uniforms:{tint:{value:new Color(warm ? 0xfff5dc : 0xbdeaff)}},
    transparent:true,depthWrite:false,toneMapped:false});
  const node = new Mesh(geometry, material);
  node.name = warm ? 'meal_steam' : 'meal_cold_mist';
  node.userData.thermalVisual = true;
  node.visible = false;
  node.raycast = () => {};
  node.position.set(center.x, originY ?? (bounds.min.y + size.y * surfaceFraction), center.z);
  root.add(node);
  let disposed = false;
  function update(state, seconds) {
    if (disposed) return;
    const effect = state?.effect ?? null;
    const intensity = Number.isFinite(state?.intensity) ? state.intensity : 0;
    node.visible = effect === (warm ? 'steam' : 'mist') && intensity > 0;
    if (!node.visible) return;
    const t = Number.isFinite(seconds) ? seconds : 0;
    for (let c = 0; c < columns; c++) {
      const phase = c * 2.4;
      for (let p = 0; p < puffs; p++) {
        const age = (p / puffs + c * 0.339 + t * (0.38 + c * 0.046)) % 1;
        const bloom = Math.sin(Math.PI * age);
        const angle = phase + 0.23 * Math.sin(3 * age + t);
        const spread = warm ? 0.34 + age * 0.15 : 0.36 + 0.89 * age;
        const x = Math.cos(angle) * size.x * 0.5 * spread
          + radius * (warm ? 0.17 * Math.sin(6 * age + phase + t) * age : 0);
        const z = Math.sin(angle) * radius * spread;
        const y = warm ? radius * age * (1.08 + 0.21 * Math.cos(phase)) :
          radius * (0.06 + 0.12 * bloom - 0.51 * age ** 3);
        const w = radius * (0.04 + 0.07 * bloom + 0.044 * age) * (warm ? 0.75 : 1.4);
        const h = w * (warm ? 1.44 : 0.31);
        const alpha = intensity * bloom * (warm ? 0.44 : 0.41) * (1 - age * 0.52);
        for (let i = 0; i < 4; i++) {
          const k = (c * puffs + p) * 4 + i;
          positions.setXYZ(k,x,y,z);
          plume.setXYZ(k,w*2,h*2,alpha);
        }
      }
    }
    positions.needsUpdate = plume.needsUpdate = true;
    // Fixed conservative bounds avoid a per-frame fit and first-frame frustum clipping.
    if (!geometry.boundingSphere) {
      geometry.computeBoundingSphere();
      geometry.boundingSphere.center.set(0, 0, 0);
      geometry.boundingSphere.radius = 2 * Math.max(size.x, size.z);
    }
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    node.removeFromParent();
    geometry.dispose();
    material.dispose();
  }
  return {node, update, dispose};
}

// Isolated, seekable preview. Production hands the same renderer an authoritative
// projection instead. No preview command can write to a dish, a buff or inventory.
export function createThermalPreview({root, assetId}) {
  const entry = {id:assetId};
  const profile = mealThermalProfile(entry);
  if (!profile) return null;
  const status = startMealTemperature(entry, 0);
  // The fork on the iron plate and the mint on the parfait sit above the food.
  const surfaceFraction = assetId === 'c2_dish_ironplate_spicy_salamander_loin' ? 0.58 :
    assetId === 'c2_dish_goblet_chilled_slime_berry_parfait' ? 0.78 : 0.9;
  const visual = createThermalVisual({root, kind:profile.kind, surfaceFraction});
  if (!visual) return null;
  return {...profile, dispose:visual.dispose, sample({elapsedSec, ambientC, projection} = {}) {
    const state = projection !== undefined
      ? projectMealTemperature(projection, ambientC)
      : sampleMealTemperature(status, elapsedSec, ambientC);
    visual.update(state, elapsedSec);
    return state;
  }};
}
