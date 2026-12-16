import { BufferAttribute, BufferGeometry, Mesh, Vector3 } from 'three';
import { DEFAULT_SHADER_QUALITY_TIER, SHADER_QUALITY_TIERS } from '../../engine/ShaderQuality.js';

const streams = [
  ['positions', 'position', 3], ['normals', 'normal', 3], ['uv', 'uv', 2], ['flow', 'aFlow', 4],
];
const roles = new Set(['pool', 'jet', 'pour', 'cascade']);
const finite = n => Number.isFinite(n) && Number.isFinite(Math.fround(n));
const validFocus = v => v?.isVector3 && finite(v.x) && finite(v.y) && finite(v.z);

// Validate the entire handoff before asking the registry for a single material.
function collect(parts) {
  const groups = new Map();
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  for (const [index, part] of parts.entries()) {
    const fail = field => { throw new TypeError('Water part ' + index + ': ' + field); };
    if (!roles.has(part?.role)) fail('role');
    const { role, positions, normals, flow, indices } = part;
    const count = positions?.length / 3;
    if (!Number.isInteger(count) || count < 3) fail('positions');
    for (const [key, , size] of streams) {
      const data = part[key];
      if (!(data instanceof Float32Array) || data.length !== count * size || !data.every(Number.isFinite)) fail(key);
    }
    let padding = 0;
    for (let i = 0; i < count; ++i) {
      const j = i * 4;
      if (!a.fromArray(normals, i * 3).lengthSq()) fail('zero normal at ' + i);
      if (flow[j] < 0 || flow[j] > 1 || flow[j+1] < 0 || flow[j+2] < 0 || flow[j+3] < 0) fail('flow at ' + i);
      padding = Math.max(padding, flow[j+2]);
    }
    if (!(indices instanceof Uint32Array) || !indices.length || indices.length % 3) fail('indices');
    for (let i = 0; i < indices.length; i += 3) {
      const x = indices[i], y = indices[i+1], z = indices[i+2];
      if (x >= count || y >= count || z >= count) fail('index at triangle ' + i / 3);
      a.fromArray(positions, x * 3);
      b.fromArray(positions, y * 3).sub(a);
      c.fromArray(positions, z * 3).sub(a);
      if (!b.cross(c).lengthSq()) fail('degenerate triangle ' + i / 3);
    }
    if (!groups.has(role)) groups.set(role, { parts: [], vertices: 0, indices: 0, padding: 0 });
    const group = groups.get(role);
    group.parts.push(part);
    group.vertices += count;
    group.indices += indices.length;
    if (group.vertices > 0xffffffff || group.indices > 0x7fffffff) fail('batch size');
    group.padding = Math.max(group.padding, padding);
  }
  return groups;
}

function merge(geometry, group) {
  for (const [key, name, size] of streams) {
    const data = new Float32Array(group.vertices * size);
    let offset = 0;
    for (const part of group.parts) {
      data.set(part[key], offset);
      offset += part[key].length;
    }
    geometry.setAttribute(name, new BufferAttribute(data, size));
  }
  const indices = new Uint32Array(group.indices);
  let base = 0, offset = 0;
  for (const part of group.parts) {
    for (const index of part.indices) indices[offset++] = base + index;
    base += part.positions.length / 3;
  }
  geometry.setIndex(new BufferAttribute(indices, 1));
  // GPU displacement is invisible to Three's CPU frustum tests.
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  geometry.boundingBox.expandByScalar(group.padding);
  geometry.boundingSphere.radius += group.padding;
}

function release(meshes, geometries) {
  const errors = [];
  for (const mesh of meshes) {
    try { mesh.removeFromParent(); } catch (error) { errors.push(error); }
  }
  for (const geometry of geometries) {
    try { geometry.dispose(); } catch (error) { errors.push(error); }
  }
  return errors;
}

function validFrame(frame) {
  const p = frame?.focus;
  return finite(frame?.seconds) && frame.seconds >= 0 && typeof frame.visible === 'boolean' &&
    Array.isArray(p) && p.length === 3 && finite(p[0]) && finite(p[1]) && finite(p[2]);
}

/** Merge in fixture-local space. Materials and their clock cells are world
 * property. The binding owns only its meshes and their copied buffers. */
export function bindWaterBatch(root, parts, { materialFor, tier = DEFAULT_SHADER_QUALITY_TIER }) {
  if (!root?.isObject3D || typeof root.add !== 'function' || typeof root.remove !== 'function' ||
      !Array.isArray(parts) || typeof materialFor !== 'function' || typeof tier !== 'string' ||
      !Object.hasOwn(SHADER_QUALITY_TIERS, tier)) throw new TypeError('Invalid water batch');
  const groups = collect(parts);
  const meshes = [], geometries = [];
  const clocks = new Map(), targets = new Map();
  let disposed = false;
  try {
    for (const [role, group] of groups) {
      const material = materialFor(role, tier);
      if (!material?.isMaterial) throw new TypeError('Invalid water material for ' + role);
      const { uTime, uFocus } = material.uniforms ?? {};
      if (uTime !== undefined) {
        if (!finite(uTime?.value)) throw new TypeError('Invalid uTime');
        clocks.set(uTime, 0);
      }
      if (uFocus !== undefined) {
        if (!validFocus(uFocus?.value)) throw new TypeError('Invalid uFocus');
        targets.set(uFocus, new Vector3());
      }
      const geometry = new BufferGeometry();
      geometries.push(geometry);
      merge(geometry, group);
      const mesh = new Mesh(geometry, material);
      mesh.name = 'fixture_water_' + role;
      mesh.userData.role = role;
      meshes.push(mesh);
    }
    for (const mesh of meshes) root.add(mesh);
    if (meshes.some(mesh => mesh.parent !== root)) throw new Error('Water mesh attachment failed');
  } catch (error) {
    const errors = release(meshes, geometries);
    if (errors.length) throw new AggregateError([error, ...errors], 'Water assembly and cleanup failed');
    throw error;
  }

  const visibility = new Array(meshes.length);
  function update(frame) {
    if (disposed) return { ok: false, reason: 'disposed' };
    if (!validFrame(frame)) return { ok: false, reason: 'invalid-frame' };
    // A shared clock may occur in every role. Snapshot each cell once so a
    // rejected write cannot leave the other roles on a different frame.
    for (const clock of clocks.keys()) {
      if (!finite(clock.value)) return { ok: false, reason: 'invalid-uniform' };
      clocks.set(clock, clock.value);
    }
    for (const [target, before] of targets) {
      if (!validFocus(target.value)) return { ok: false, reason: 'invalid-uniform' };
      before.copy(target.value);
    }
    for (let i = 0; i < meshes.length; i++) visibility[i] = meshes[i].visible;
    try {
      for (const clock of clocks.keys()) clock.value = frame.seconds;
      for (const target of targets.keys()) target.value.fromArray(frame.focus);
      for (const mesh of meshes) mesh.visible = frame.visible;
    } catch {
      for (const [clock, before] of clocks) if (clock.value !== before) clock.value = before;
      for (const [target, before] of targets) {
        // A vector can have a single read-only component. Avoid writing it
        // again when restoring earlier components of a partial fromArray.
        for (const axis of ['x', 'y', 'z']) {
          if (target.value[axis] !== before[axis]) target.value[axis] = before[axis];
        }
      }
      for (let i = 0; i < meshes.length; i++) {
        if (meshes[i].visible !== visibility[i]) meshes[i].visible = visibility[i];
      }
      return { ok: false, reason: 'frame-write' };
    }
    return { ok: true };
  }

  function dispose() {
    if (disposed) return { ok: true };
    disposed = true;
    clocks.clear();
    targets.clear();
    const errors = release(meshes, geometries);
    return errors.length ? { ok: false, reason: 'cleanup', errors } : { ok: true };
  }
  return { meshes: Object.freeze(meshes), update, dispose };
}
