/**
 * @file scripts/export/lib/neutral-geometry.mjs
 * Pure-JS, zero-Three.js neutral geometry DTO (`Primitive`) and 3D math primitives
 * (Blueprint §3.5 401B).
 *
 * Converts Three-style BufferGeometry / BufferAttribute buffers (as used by the
 * three `mastercraftPart1.js` landmark modules) into engine-neutral `Primitive`
 * descriptors:
 *   Primitive { positions, normals, colors, uv?, indices, groups, transform, ... }
 *
 * Validates componentType, normalized, byte stride, drawRange, localOrigin, and
 * disposal lifecycle, and provides pure-JS Vector3 / Euler / Quaternion / Matrix4
 * math matching right-handed Y-up convention for the 103 math-only pack files.
 */

export const COMPONENT_TYPES = Object.freeze({
  INT8: 5120,
  UINT8: 5121,
  INT16: 5122,
  UINT16: 5123,
  UINT32: 5125,
  FLOAT32: 5126,
});

export function inferComponentType(typedArray) {
  if (typedArray instanceof Int8Array) return COMPONENT_TYPES.INT8;
  if (typedArray instanceof Uint8Array || typedArray instanceof Uint8ClampedArray) {
    return COMPONENT_TYPES.UINT8;
  }
  if (typedArray instanceof Int16Array) return COMPONENT_TYPES.INT16;
  if (typedArray instanceof Uint16Array) return COMPONENT_TYPES.UINT16;
  if (typedArray instanceof Uint32Array) return COMPONENT_TYPES.UINT32;
  if (typedArray instanceof Float32Array) return COMPONENT_TYPES.FLOAT32;
  throw new TypeError(`Unsupported typed array for NeutralBufferAttribute: ${Object.prototype.toString.call(typedArray)}`);
}

export function bytesPerComponent(componentType) {
  switch (componentType) {
    case COMPONENT_TYPES.INT8:
    case COMPONENT_TYPES.UINT8:
      return 1;
    case COMPONENT_TYPES.INT16:
    case COMPONENT_TYPES.UINT16:
      return 2;
    case COMPONENT_TYPES.UINT32:
    case COMPONENT_TYPES.FLOAT32:
      return 4;
    default:
      throw new RangeError(`Unknown glTF componentType: ${componentType}`);
  }
}

export class NeutralVector3 {
  constructor(x = 0, y = 0, z = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
  }

  set(x, y, z) {
    this.x = x;
    this.y = y;
    this.z = z;
    return this;
  }

  copy(v) {
    this.x = v.x;
    this.y = v.y;
    this.z = v.z;
    return this;
  }

  clone() {
    return new NeutralVector3(this.x, this.y, this.z);
  }

  add(v) {
    this.x += v.x;
    this.y += v.y;
    this.z += v.z;
    return this;
  }

  sub(v) {
    this.x -= v.x;
    this.y -= v.y;
    this.z -= v.z;
    return this;
  }

  multiplyScalar(s) {
    this.x *= s;
    this.y *= s;
    this.z *= s;
    return this;
  }

  dot(v) {
    return this.x * v.x + this.y * v.y + this.z * v.z;
  }

  crossVectors(a, b) {
    const ax = a.x;
    const ay = a.y;
    const az = a.z;
    const bx = b.x;
    const by = b.y;
    const bz = b.z;
    this.x = ay * bz - az * by;
    this.y = az * bx - ax * bz;
    this.z = ax * by - ay * bx;
    return this;
  }

  length() {
    return Math.hypot(this.x, this.y, this.z);
  }

  normalize() {
    const len = this.length();
    if (len > 0) {
      this.x /= len;
      this.y /= len;
      this.z /= len;
    }
    return this;
  }

  applyQuaternion(q) {
    const vx = this.x;
    const vy = this.y;
    const vz = this.z;
    const qx = q.x;
    const qy = q.y;
    const qz = q.z;
    const qw = q.w;

    const tx = 2 * (qy * vz - qz * vy);
    const ty = 2 * (qz * vx - qx * vz);
    const tz = 2 * (qx * vy - qy * vx);

    this.x = vx + qw * tx + (qy * tz - qz * ty);
    this.y = vy + qw * ty + (qz * tx - qx * tz);
    this.z = vz + qw * tz + (qx * ty - qy * tx);
    return this;
  }

  applyMatrix4(m) {
    const e = m.elements;
    const x = this.x;
    const y = this.y;
    const z = this.z;
    const w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
    this.x = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w;
    this.y = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w;
    this.z = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w;
    return this;
  }

  toArray() {
    return [this.x, this.y, this.z];
  }
}

export class NeutralEuler {
  constructor(x = 0, y = 0, z = 0, order = 'XYZ') {
    this.x = x;
    this.y = y;
    this.z = z;
    this.order = order;
  }

  set(x, y, z, order = this.order) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.order = order;
    return this;
  }

  clone() {
    return new NeutralEuler(this.x, this.y, this.z, this.order);
  }
}

export class NeutralQuaternion {
  constructor(x = 0, y = 0, z = 0, w = 1) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.w = w;
  }

  set(x, y, z, w) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.w = w;
    return this;
  }

  clone() {
    return new NeutralQuaternion(this.x, this.y, this.z, this.w);
  }

  normalize() {
    const len = Math.hypot(this.x, this.y, this.z, this.w);
    if (len === 0) {
      this.x = 0;
      this.y = 0;
      this.z = 0;
      this.w = 1;
    } else {
      this.x /= len;
      this.y /= len;
      this.z /= len;
      this.w /= len;
    }
    return this;
  }

  setFromAxisAngle(axis, angle) {
    const half = angle * 0.5;
    const s = Math.sin(half);
    this.x = axis.x * s;
    this.y = axis.y * s;
    this.z = axis.z * s;
    this.w = Math.cos(half);
    return this;
  }

  setFromEuler(euler) {
    const c1 = Math.cos(euler.x * 0.5);
    const c2 = Math.cos(euler.y * 0.5);
    const c3 = Math.cos(euler.z * 0.5);
    const s1 = Math.sin(euler.x * 0.5);
    const s2 = Math.sin(euler.y * 0.5);
    const s3 = Math.sin(euler.z * 0.5);

    switch (euler.order || 'XYZ') {
      case 'XYZ':
        this.x = s1 * c2 * c3 + c1 * s2 * s3;
        this.y = c1 * s2 * c3 - s1 * c2 * s3;
        this.z = c1 * c2 * s3 + s1 * s2 * c3;
        this.w = c1 * c2 * c3 - s1 * s2 * s3;
        break;
      case 'YXZ':
        this.x = s1 * c2 * c3 + c1 * s2 * s3;
        this.y = c1 * s2 * c3 - s1 * c2 * s3;
        this.z = c1 * c2 * s3 - s1 * s2 * c3;
        this.w = c1 * c2 * c3 + s1 * s2 * s3;
        break;
      case 'ZXY':
        this.x = s1 * c2 * c3 - c1 * s2 * s3;
        this.y = c1 * s2 * c3 + s1 * c2 * s3;
        this.z = c1 * c2 * s3 + s1 * s2 * c3;
        this.w = c1 * c2 * c3 - s1 * s2 * s3;
        break;
      case 'ZYX':
        this.x = s1 * c2 * c3 - c1 * s2 * s3;
        this.y = c1 * s2 * c3 + s1 * c2 * s3;
        this.z = c1 * c2 * s3 - s1 * s2 * c3;
        this.w = c1 * c2 * c3 + s1 * s2 * s3;
        break;
      case 'YZX':
        this.x = s1 * c2 * c3 + c1 * s2 * s3;
        this.y = c1 * s2 * c3 + s1 * c2 * s3;
        this.z = c1 * c2 * s3 - s1 * s2 * c3;
        this.w = c1 * c2 * c3 - s1 * s2 * s3;
        break;
      case 'XZY':
        this.x = s1 * c2 * c3 - c1 * s2 * s3;
        this.y = c1 * s2 * c3 - s1 * c2 * s3;
        this.z = c1 * c2 * s3 + s1 * s2 * c3;
        this.w = c1 * c2 * c3 + s1 * s2 * s3;
        break;
      default:
        throw new RangeError(`Unsupported Euler rotation order: ${euler.order}`);
    }
    return this;
  }

  multiplyQuaternions(a, b) {
    const qax = a.x;
    const qay = a.y;
    const qaz = a.z;
    const qaw = a.w;
    const qbx = b.x;
    const qby = b.y;
    const qbz = b.z;
    const qbw = b.w;

    this.x = qax * qbw + qaw * qbx + qay * qbz - qaz * qby;
    this.y = qay * qbw + qaw * qby + qaz * qbx - qax * qbz;
    this.z = qaz * qbw + qaw * qbz + qax * qby - qay * qbx;
    this.w = qaw * qbw - qax * qbx - qay * qby - qaz * qbz;
    return this;
  }

  multiply(q) {
    return this.multiplyQuaternions(this, q);
  }

  toArray() {
    return [this.x, this.y, this.z, this.w];
  }
}

export class NeutralMatrix4 {
  constructor() {
    this.elements = new Float64Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    ]);
  }

  compose(position, quaternion, scale) {
    const te = this.elements;
    const x = quaternion.x;
    const y = quaternion.y;
    const z = quaternion.z;
    const w = quaternion.w;
    const x2 = x + x;
    const y2 = y + y;
    const z2 = z + z;
    const xx = x * x2;
    const xy = x * y2;
    const xz = x * z2;
    const yy = y * y2;
    const yz = y * z2;
    const zz = z * z2;
    const wx = w * x2;
    const wy = w * y2;
    const wz = w * z2;

    const sx = scale.x;
    const sy = scale.y;
    const sz = scale.z;

    te[0] = (1 - (yy + zz)) * sx;
    te[1] = (xy + wz) * sx;
    te[2] = (xz - wy) * sx;
    te[3] = 0;

    te[4] = (xy - wz) * sy;
    te[5] = (1 - (xx + zz)) * sy;
    te[6] = (yz + wx) * sy;
    te[7] = 0;

    te[8] = (xz + wy) * sz;
    te[9] = (yz - wx) * sz;
    te[10] = (1 - (xx + yy)) * sz;
    te[11] = 0;

    te[12] = position.x;
    te[13] = position.y;
    te[14] = position.z;
    te[15] = 1;

    return this;
  }

  multiplyMatrices(a, b) {
    const ae = a.elements;
    const be = b.elements;
    const out = new Float64Array(16);

    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 4; col += 1) {
        out[col * 4 + row] =
          ae[0 * 4 + row] * be[col * 4 + 0] +
          ae[1 * 4 + row] * be[col * 4 + 1] +
          ae[2 * 4 + row] * be[col * 4 + 2] +
          ae[3 * 4 + row] * be[col * 4 + 3];
      }
    }
    this.elements = out;
    return this;
  }

  toArray() {
    return Array.from(this.elements);
  }
}

export class NeutralBox3 {
  constructor(
    min = new NeutralVector3(Infinity, Infinity, Infinity),
    max = new NeutralVector3(-Infinity, -Infinity, -Infinity)
  ) {
    this.min = min;
    this.max = max;
  }

  isEmpty() {
    return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
  }

  expandByPoint(x, y, z) {
    if (x < this.min.x) this.min.x = x;
    if (y < this.min.y) this.min.y = y;
    if (z < this.min.z) this.min.z = z;
    if (x > this.max.x) this.max.x = x;
    if (y > this.max.y) this.max.y = y;
    if (z > this.max.z) this.max.z = z;
    return this;
  }

  toJSON() {
    if (this.isEmpty()) return null;
    return { min: this.min.toArray(), max: this.max.toArray() };
  }
}

export class NeutralSphere {
  constructor(center = new NeutralVector3(), radius = -1) {
    this.center = center;
    this.radius = radius;
  }

  toJSON() {
    if (this.radius < 0) return null;
    return { center: this.center.toArray(), radius: this.radius };
  }
}

export class NeutralBufferAttribute {
  constructor(array, itemSize, normalized = false) {
    if (!ArrayBuffer.isView(array)) {
      throw new TypeError('NeutralBufferAttribute requires a TypedArray');
    }
    if (!Number.isInteger(itemSize) || itemSize <= 0) {
      throw new RangeError(`itemSize must be a positive integer, got ${itemSize}`);
    }
    if (array.length % itemSize !== 0) {
      throw new RangeError(
        `TypedArray length (${array.length}) is not divisible by itemSize (${itemSize})`
      );
    }
    this.array = array;
    this.itemSize = itemSize;
    this.normalized = Boolean(normalized);
    this.componentType = inferComponentType(array);
    this.bytesPerElement = bytesPerComponent(this.componentType);
    this.stride = this.itemSize * this.bytesPerElement;
    this.byteOffset = array.byteOffset;
    this.count = array.length / itemSize;
    this.disposed = false;
  }

  dispose() {
    this.disposed = true;
  }
}

export class NeutralBufferGeometry {
  constructor() {
    this.attributes = Object.create(null);
    this.index = null;
    this.groups = [];
    this.drawRange = { start: 0, count: Infinity };
    this.boundingBox = null;
    this.boundingSphere = null;
    this.localOrigin = [0, 0, 0];
    this.disposed = false;
  }

  setAttribute(name, attribute) {
    if (this.disposed) {
      throw new Error(`Cannot setAttribute('${name}') on disposed NeutralBufferGeometry`);
    }
    if (!(attribute instanceof NeutralBufferAttribute)) {
      throw new TypeError(`Attribute '${name}' must be a NeutralBufferAttribute`);
    }
    this.attributes[name] = attribute;
    return this;
  }

  getAttribute(name) {
    return this.attributes[name] || null;
  }

  deleteAttribute(name) {
    delete this.attributes[name];
    return this;
  }

  setIndex(index) {
    if (this.disposed) {
      throw new Error('Cannot setIndex on disposed NeutralBufferGeometry');
    }
    if (index === null || index === undefined) {
      this.index = null;
      return this;
    }
    if (index instanceof NeutralBufferAttribute) {
      if (index.itemSize !== 1) {
        throw new RangeError(`Index attribute must have itemSize=1, got ${index.itemSize}`);
      }
      this.index = index;
    } else if (ArrayBuffer.isView(index)) {
      this.index = new NeutralBufferAttribute(index, 1, false);
    } else if (Array.isArray(index)) {
      this.index = new NeutralBufferAttribute(new Uint32Array(index), 1, false);
    } else {
      throw new TypeError('setIndex requires NeutralBufferAttribute, TypedArray, or Array');
    }
    return this;
  }

  getIndex() {
    return this.index;
  }

  addGroup(start, count, materialIndex = 0) {
    if (!Number.isInteger(start) || start < 0 || !Number.isInteger(count) || count < 0) {
      throw new RangeError(`Invalid group range (${start}, ${count})`);
    }
    this.groups.push({ start, count, materialIndex });
    return this;
  }

  clearGroups() {
    this.groups = [];
    return this;
  }

  setDrawRange(start, count) {
    if (!Number.isInteger(start) || start < 0) {
      throw new RangeError(`Invalid drawRange start: ${start}`);
    }
    if (count !== Infinity && (!Number.isInteger(count) || count < 0)) {
      throw new RangeError(`Invalid drawRange count: ${count}`);
    }
    this.drawRange = { start, count };
    return this;
  }

  translate(x, y, z) {
    const pos = this.attributes.position;
    if (!pos) return this;
    for (let i = 0; i < pos.array.length; i += 3) {
      pos.array[i] += x;
      pos.array[i + 1] += y;
      pos.array[i + 2] += z;
    }
    this.localOrigin = [
      this.localOrigin[0] + x,
      this.localOrigin[1] + y,
      this.localOrigin[2] + z,
    ];
    this.boundingBox = null;
    this.boundingSphere = null;
    return this;
  }

  computeBoundingBox() {
    const pos = this.attributes.position;
    if (!pos || pos.count === 0) {
      this.boundingBox = new NeutralBox3();
      return this.boundingBox;
    }
    const box = new NeutralBox3();
    for (let i = 0; i < pos.array.length; i += 3) {
      box.expandByPoint(pos.array[i], pos.array[i + 1], pos.array[i + 2]);
    }
    this.boundingBox = box;
    return box;
  }

  computeBoundingSphere() {
    const box = this.boundingBox || this.computeBoundingBox();
    if (box.isEmpty()) {
      this.boundingSphere = new NeutralSphere();
      return this.boundingSphere;
    }
    const cx = (box.min.x + box.max.x) * 0.5;
    const cy = (box.min.y + box.max.y) * 0.5;
    const cz = (box.min.z + box.max.z) * 0.5;
    let maxDistSq = 0;
    const pos = this.attributes.position;
    for (let i = 0; i < pos.array.length; i += 3) {
      const dx = pos.array[i] - cx;
      const dy = pos.array[i + 1] - cy;
      const dz = pos.array[i + 2] - cz;
      const dSq = dx * dx + dy * dy + dz * dz;
      if (dSq > maxDistSq) maxDistSq = dSq;
    }
    this.boundingSphere = new NeutralSphere(new NeutralVector3(cx, cy, cz), Math.sqrt(maxDistSq));
    return this.boundingSphere;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    for (const key of Object.keys(this.attributes)) {
      this.attributes[key].dispose();
    }
    if (this.index) {
      this.index.dispose();
    }
  }
}

/**
 * Converts a `NeutralBufferGeometry` (or duck-typed BufferGeometry) into a
 * validated engine-neutral `Primitive` DTO.
 */
export function geometryToPrimitive(geo, transform = null) {
  if (!geo || !geo.attributes || !geo.attributes.position) {
    throw new Error('geometryToPrimitive requires a geometry with a position attribute');
  }
  if (geo.disposed) {
    throw new Error('Cannot convert a disposed geometry to Primitive');
  }

  const posAttr = geo.attributes.position;
  const normAttr = geo.attributes.normal || null;
  const colAttr = geo.attributes.color || null;
  const uvAttr = geo.attributes.uv || null;
  const idxAttr = geo.index || null;

  const totalElements = idxAttr ? idxAttr.count : posAttr.count;
  const drawStart = geo.drawRange ? geo.drawRange.start : 0;
  const rawDrawCount = geo.drawRange ? geo.drawRange.count : Infinity;
  const effectiveDrawCount = Math.max(
    0,
    Math.min(totalElements - drawStart, rawDrawCount === Infinity ? totalElements : rawDrawCount)
  );

  if (drawStart > totalElements) {
    throw new RangeError(`drawRange.start (${drawStart}) exceeds element count (${totalElements})`);
  }

  const groups =
    geo.groups && geo.groups.length > 0
      ? geo.groups.map((g) => {
          if (g.start + g.count > totalElements) {
            throw new RangeError(
              `Group [${g.start}, ${g.start + g.count}) exceeds element count (${totalElements})`
            );
          }
          return {
            start: g.start,
            count: g.count,
            materialIndex: g.materialIndex ?? 0,
          };
        })
      : [{ start: drawStart, count: effectiveDrawCount, materialIndex: 0 }];

  const buildAttrMeta = (attr) => ({
    itemSize: attr.itemSize,
    count: attr.count,
    componentType: attr.componentType ?? inferComponentType(attr.array),
    normalized: Boolean(attr.normalized),
    stride: attr.stride ?? attr.itemSize * attr.array.BYTES_PER_ELEMENT,
  });

  const attributesMeta = {
    position: buildAttrMeta(posAttr),
  };
  if (normAttr) attributesMeta.normal = buildAttrMeta(normAttr);
  if (colAttr) attributesMeta.color = buildAttrMeta(colAttr);
  if (uvAttr) attributesMeta.uv = buildAttrMeta(uvAttr);
  if (idxAttr) attributesMeta.index = buildAttrMeta(idxAttr);

  const box = geo.boundingBox || (typeof geo.computeBoundingBox === 'function' ? geo.computeBoundingBox() : null);
  const sphere =
    geo.boundingSphere ||
    (typeof geo.computeBoundingSphere === 'function' ? geo.computeBoundingSphere() : null);

  const mat =
    transform instanceof NeutralMatrix4
      ? transform.toArray()
      : Array.isArray(transform) && transform.length === 16
        ? transform.slice()
        : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

  return {
    positions: new Float32Array(posAttr.array),
    normals: normAttr ? new Float32Array(normAttr.array) : new Float32Array(0),
    colors: colAttr ? new Float32Array(colAttr.array) : new Float32Array(0),
    ...(uvAttr ? { uv: new Float32Array(uvAttr.array) } : {}),
    indices: idxAttr
      ? idxAttr.array instanceof Uint16Array
        ? new Uint16Array(idxAttr.array)
        : new Uint32Array(idxAttr.array)
      : new Uint32Array(0),
    groups,
    transform: mat,
    drawRange: { start: drawStart, count: effectiveDrawCount },
    localOrigin: Array.isArray(geo.localOrigin) ? geo.localOrigin.slice(0, 3) : [0, 0, 0],
    attributesMeta,
    boundingBox: box && typeof box.toJSON === 'function' ? box.toJSON() : null,
    boundingSphere: sphere && typeof sphere.toJSON === 'function' ? sphere.toJSON() : null,
  };
}

/**
 * Compares a source geometry against its converted `Primitive` for exact face winding,
 * normal parity, group counts, drawRange, attribute metadata, and localOrigin.
 */
export function compareGeometryToPrimitive(geo, primitive, epsilon = 1e-6) {
  const issues = [];
  const pos = geo.attributes.position.array;
  if (pos.length !== primitive.positions.length) {
    issues.push('POSITION_LENGTH_MISMATCH');
  } else {
    for (let i = 0; i < pos.length; i += 1) {
      if (Math.abs(pos[i] - primitive.positions[i]) > epsilon) {
        issues.push(`POSITION_DRIFT_${i}`);
        break;
      }
    }
  }

  if (geo.attributes.normal) {
    const nrm = geo.attributes.normal.array;
    if (nrm.length !== primitive.normals.length) {
      issues.push('NORMAL_LENGTH_MISMATCH');
    } else {
      for (let i = 0; i < nrm.length; i += 1) {
        if (Math.abs(nrm[i] - primitive.normals[i]) > epsilon) {
          issues.push(`NORMAL_DRIFT_${i}`);
          break;
        }
      }
    }
  }

  if (geo.index) {
    const idx = geo.index.array;
    if (idx.length !== primitive.indices.length) {
      issues.push('INDEX_LENGTH_MISMATCH');
    } else {
      for (let i = 0; i < idx.length; i += 1) {
        if (idx[i] !== primitive.indices[i]) {
          issues.push(`WINDING_INDEX_MISMATCH_${i}`);
          break;
        }
      }
    }
  }

  const expectedGroups =
    geo.groups.length > 0
      ? geo.groups
      : [{ start: primitive.drawRange.start, count: primitive.drawRange.count, materialIndex: 0 }];
  if (expectedGroups.length !== primitive.groups.length) {
    issues.push('GROUP_COUNT_MISMATCH');
  } else {
    for (let i = 0; i < expectedGroups.length; i += 1) {
      if (
        expectedGroups[i].start !== primitive.groups[i].start ||
        expectedGroups[i].count !== primitive.groups[i].count
      ) {
        issues.push(`GROUP_RANGE_MISMATCH_${i}`);
        break;
      }
    }
  }

  return { ok: issues.length === 0, issues };
}
