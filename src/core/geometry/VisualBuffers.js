// Work on one node at a time. The renderer walks the rig, applies pivots and
// binds surfaces. Kernel children and legacy subMeshes can alias the same buffers.
function localParts(handle) {
  const node = handle?.isBone ? handle : handle?.object3D ?? handle;
  if (!node || handle.disposed || node.disposed) throw TypeError('Missing or disposed visual');
  const buffers = node.buffers ?? handle.buffers;
  if (buffers != null && !Array.isArray(buffers)) throw TypeError('Invalid visual buffers');
  if (buffers?.length) return buffers;
  if (node.isBone) return []; // A pivot may have no surface of its own.
  const parts = node.subMeshes ?? node.mesh?.subMeshes ?? handle.mesh?.subMeshes;
  if (parts != null && !Array.isArray(parts)) throw TypeError('Invalid subMeshes');
  if (parts?.length) return parts;
  if (node.geometry || node.geometryData || node.positions || node.attributes) return [node];
  if (node.children?.length) return [];
  throw RangeError('Empty visual geometry');
}

function attribute(source, name, size) {
  const data = source?.array ?? source;
  if (!(Array.isArray(data) || ArrayBuffer.isView(data)) ||
      !data.length || data.length % size ||
      (source.itemSize != null && source.itemSize !== size) ||
      (source.count != null && source.count !== data.length / size))
    throw TypeError('Invalid ' + name + ' attribute');
  return data;
}

function floats(data, name) {
  const result = new Float32Array(data.length);
  for (let i = 0; i < data.length; i++) {
    const value = data[i];
    if (!Number.isFinite(value) || !Number.isFinite(Math.fround(value)))
      throw RangeError('Non-finite ' + name);
    result[i] = value;
  }
  return result;
}

function linearColors(source, count, srgb) {
  if (source == null) return null; // Preserve the renderer's uncolored material path.
  const stride = (source.array ?? source).length === count * 4 ? 4 : 3;
  const data = attribute(source, 'color', stride);
  if (data.length !== count * stride) throw RangeError('Color count mismatch');
  const colors = floats(data, 'color');
  const bytes = data instanceof Uint8Array || data instanceof Uint8ClampedArray;
  if (!srgb && !bytes) return colors;
  for (let i = 0; i < colors.length; i++) {
    const c = bytes ? colors[i] / 255 : colors[i];
    if (!srgb || i % stride === 3) colors[i] = c;
    else {
      if (c < 0 || c > 1) throw RangeError('Expected normalized sRGB');
      colors[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }
  }
  return colors;
}

function triangleIndices(source, count, mirrored) {
  const data = source == null ? null : attribute(source, 'index', 1);
  const length = data?.length ?? count;
  if (length % 3) throw RangeError('Incomplete triangle');
  // Match the kernel and keep 0xffff free for primitive restart.
  const result = count > 65535 ? new Uint32Array(length) : new Uint16Array(length);
  for (let i = 0; i < length; i++) {
    const index = data ? data[i] : i;
    if (!Number.isInteger(index) || index < 0 || index >= count)
      throw RangeError('Invalid vertex index');
    result[i] = index;
  }
  if (mirrored) for (let i = 0; i < length; i += 3) reverseFace(result, i);
  return result;
}

function reverseFace(indices, i) {
  const b = indices[i + 1];
  indices[i + 1] = indices[i + 2];
  indices[i + 2] = b;
}

// Follow authored outward normals even on legacy faces with reversed winding.
// Without a normal channel, accumulate area-weighted normals after indexing.
function orient(positions, indices, normals) {
  const sums = normals ? null : new Float64Array(positions.length);
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3, b = indices[i + 1] * 3, c = indices[i + 2] * 3;
    const ux = positions[b] - positions[a], vx = positions[c] - positions[a];
    const uy = positions[b + 1] - positions[a + 1], vy = positions[c + 1] - positions[a + 1];
    const uz = positions[b + 2] - positions[a + 2], vz = positions[c + 2] - positions[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    if (normals) {
      if (x * normals[a] + y * normals[a + 1] + z * normals[a + 2] < 0)
        reverseFace(indices, i);
    } else {
      for (const k of [a, b, c]) {
        sums[k] += x;
        sums[k + 1] += y;
        sums[k + 2] += z;
      }
    }
  }
  if (normals) return normals;
  const result = new Float32Array(positions.length);
  for (let i = 0; i < sums.length; i += 3) {
    const length = Math.hypot(sums[i], sums[i + 1], sums[i + 2]);
    if (length) for (let j = i; j < i + 3; j++) result[j] = sums[j] / length;
  }
  return result;
}

function convert(part, mirrored, srgb) {
  const raw = part?.geometry ?? part?.geometryData ?? part;
  const materialKey = part?.materialKey ?? part?.sharedMaterialKey ?? raw?.materialKey ?? part?.material?.key ?? '';
  if (typeof materialKey !== 'string' || part?.disposed || raw?.disposed) throw TypeError('Invalid mesh part');
  const attrs = raw?.attributes;
  const positions = floats(attribute(raw?.positions ?? attrs?.position, 'position', 3), 'position');
  const count = positions.length / 3;
  if (count < 3) throw RangeError('Too few vertices');
  const normal = raw.normals ?? attrs?.normal;
  const supplied = normal == null ? null : floats(attribute(normal, 'normal', 3), 'normal');
  if (supplied && supplied.length !== positions.length) throw RangeError('Normal count mismatch');
  const indices = triangleIndices(raw.indices ?? raw.index, count, mirrored);
  const colors = linearColors(raw.colors ?? attrs?.color, count, srgb);
  const min = {x:Infinity, y:Infinity, z:Infinity};
  const max = {x:-Infinity, y:-Infinity, z:-Infinity};
  for (let i = 0; i < positions.length; i += 3) {
    if (mirrored) {
      positions[i] = -positions[i] || 0;
      if (supplied) supplied[i] = -supplied[i] || 0;
    }
    min.x = Math.min(min.x, positions[i]);
    min.y = Math.min(min.y, positions[i + 1]);
    min.z = Math.min(min.z, positions[i + 2]);
    max.x = Math.max(max.x, positions[i]);
    max.y = Math.max(max.y, positions[i + 1]);
    max.z = Math.max(max.z, positions[i + 2]);
  }
  const normals = orient(positions, indices, supplied);
  return {materialKey, positions, normals, colors, indices, bounds:{min, max}};
}

/**
 * Shared raw conversion for world, furnishings, gallery and lighting preview.
 * Specify 'srgb' for kernel palette colors or 'linear' (Three 'srgb-linear')
 * for already decoded data. Output is linear RGB with optional straight alpha.
 * Mirroring reflects local X. All arrays and bounds belong to the caller.
 */
export function visualBuffers(handle, {mirrored = false, colorSpace} = {}) {
  if (typeof mirrored !== 'boolean' || !['srgb', 'linear', 'srgb-linear'].includes(colorSpace))
    throw TypeError('Expected boolean mirrored and explicit input colorSpace');
  return Array.from(localParts(handle), part => convert(part, mirrored, colorSpace === 'srgb'));
}
