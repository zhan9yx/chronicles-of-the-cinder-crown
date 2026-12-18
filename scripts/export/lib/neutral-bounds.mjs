/**
 * @file scripts/export/lib/neutral-bounds.mjs
 * Session 0 M4 Wave W401 Seat 401A: Engine-Neutral Pure-Data Local/World AABB Bounds Adapter.
 *
 * Replaces Three.js Box3 with pure-data local/world AABB transforms and strict empty-bounds
 * rejection (empty bounds NEVER report zero-size success). Compares legacy vs neutral
 * position, rotation, bounds, sockets, and pivot per ID.
 */

export class NeutralBoundsError extends Error {
  constructor(code, message, detail = {}) {
    super(message);
    this.name = 'NeutralBoundsError';
    this.code = code;
    this.detail = detail;
  }
}

function round6(n) {
  return Math.round(n * 1e6) / 1e6;
}

export function createEmptyBounds() {
  return {
    empty: true,
    min: [Infinity, Infinity, Infinity],
    max: [-Infinity, -Infinity, -Infinity],
  };
}

export function expandByPoint(bounds, pt) {
  if (!Array.isArray(pt) || pt.length !== 3 || !pt.every(Number.isFinite)) {
    throw new NeutralBoundsError('INVALID_POINT', 'point must be a finite [x,y,z] triple');
  }
  const min = [
    Math.min(bounds.min[0], pt[0]),
    Math.min(bounds.min[1], pt[1]),
    Math.min(bounds.min[2], pt[2]),
  ];
  const max = [
    Math.max(bounds.max[0], pt[0]),
    Math.max(bounds.max[1], pt[1]),
    Math.max(bounds.max[2], pt[2]),
  ];
  return { empty: false, min, max };
}

export function fromPoints(points) {
  let b = createEmptyBounds();
  if (!Array.isArray(points) || points.length === 0) {
    return b;
  }
  for (const pt of points) {
    b = expandByPoint(b, pt);
  }
  return b;
}

export function expandByBounds(a, b) {
  if (a.empty) return b.empty ? createEmptyBounds() : { empty: false, min: [...b.min], max: [...b.max] };
  if (b.empty) return { empty: false, min: [...a.min], max: [...a.max] };
  return {
    empty: false,
    min: [
      Math.min(a.min[0], b.min[0]),
      Math.min(a.min[1], b.min[1]),
      Math.min(a.min[2], b.min[2]),
    ],
    max: [
      Math.max(a.max[0], b.max[0]),
      Math.max(a.max[1], b.max[1]),
      Math.max(a.max[2], b.max[2]),
    ],
  };
}

function rotateEulerXYZ(v, euler) {
  const [rx, ry, rz] = euler;
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);

  // Rotate X
  const y1 = v[1] * cx - v[2] * sx;
  const z1 = v[1] * sx + v[2] * cx;
  const x1 = v[0];
  // Rotate Y
  const x2 = x1 * cy + z1 * sy;
  const z2 = -x1 * sy + z1 * cy;
  const y2 = y1;
  // Rotate Z
  const x3 = x2 * cz - y2 * sz;
  const y3 = x2 * sz + y2 * cz;
  const z3 = z2;
  return [x3, y3, z3];
}

export function transformPoint(pt, transform = {}) {
  const pos = transform.position || [0, 0, 0];
  const rot = transform.rotation || [0, 0, 0];
  const scl = transform.scale || [1, 1, 1];
  const piv = transform.pivot || [0, 0, 0];

  const shifted = [
    (pt[0] - piv[0]) * scl[0],
    (pt[1] - piv[1]) * scl[1],
    (pt[2] - piv[2]) * scl[2],
  ];
  const rotated = rotateEulerXYZ(shifted, rot);
  return [
    round6(rotated[0] + piv[0] + pos[0]),
    round6(rotated[1] + piv[1] + pos[1]),
    round6(rotated[2] + piv[2] + pos[2]),
  ];
}

/**
 * Transforms a local AABB into world space by transforming all 8 corners.
 * Throws EMPTY_BOUNDS if the input bounds are empty.
 */
export function transformBounds(localBounds, transform = {}, assetId = 'unknown') {
  if (!localBounds || localBounds.empty) {
    throw new NeutralBoundsError(
      'EMPTY_BOUNDS',
      `cannot transform empty bounds for '${assetId}'; empty bounds must not report zero-size success`,
      { assetId },
    );
  }
  const [minX, minY, minZ] = localBounds.min;
  const [maxX, maxY, maxZ] = localBounds.max;
  const corners = [
    [minX, minY, minZ],
    [minX, minY, maxZ],
    [minX, maxY, minZ],
    [minX, maxY, maxZ],
    [maxX, minY, minZ],
    [maxX, minY, maxZ],
    [maxX, maxY, minZ],
    [maxX, maxY, maxZ],
  ];
  let out = createEmptyBounds();
  for (const c of corners) {
    out = expandByPoint(out, transformPoint(c, transform));
  }
  return finalizeBounds(out, assetId);
}

/**
 * Finalizes bounds into deterministic `{ min, max, size, center }`.
 * Strictly rejects empty or non-finite bounds (never reports zero-size success).
 */
export function finalizeBounds(bounds, assetId = 'unknown') {
  if (!bounds || bounds.empty) {
    throw new NeutralBoundsError(
      'EMPTY_BOUNDS',
      `bounds for '${assetId}' are empty; empty box cannot report zero-size success`,
      { assetId },
    );
  }
  for (let i = 0; i < 3; i += 1) {
    if (!Number.isFinite(bounds.min[i]) || !Number.isFinite(bounds.max[i]) || bounds.min[i] > bounds.max[i]) {
      throw new NeutralBoundsError(
        'INVALID_BOUNDS',
        `bounds for '${assetId}' are non-finite or inverted on axis ${i}`,
        { assetId },
      );
    }
  }
  const min = bounds.min.map(round6);
  const max = bounds.max.map(round6);
  const size = [
    round6(max[0] - min[0]),
    round6(max[1] - min[1]),
    round6(max[2] - min[2]),
  ];
  const center = [
    round6((min[0] + max[0]) * 0.5),
    round6((min[1] + max[1]) * 0.5),
    round6((min[2] + max[2]) * 0.5),
  ];
  return { empty: false, min, max, size, center };
}

function maxVecDelta(a, b) {
  let m = 0;
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    m = Math.max(m, Math.abs((a[i] ?? 0) - (b[i] ?? 0)));
  }
  return round6(m);
}

/**
 * Compares legacy (Box3) and neutral pure-data records across position, rotation,
 * bounds, sockets, and pivot, returning a structured per-ID diff.
 */
export function compareLegacyAndNeutral(legacy, neutral, tol = 1e-4) {
  const posDelta = maxVecDelta(legacy.position, neutral.position);
  const rotDelta = maxVecDelta(legacy.rotation, neutral.rotation);
  const minDelta = maxVecDelta(legacy.bounds.min, neutral.bounds.min);
  const maxDelta = maxVecDelta(legacy.bounds.max, neutral.bounds.max);
  const boundsDelta = round6(Math.max(minDelta, maxDelta));
  const pivotDelta = maxVecDelta(legacy.pivot, neutral.pivot);

  const socketKeys = [...new Set([...Object.keys(legacy.sockets || {}), ...Object.keys(neutral.sockets || {})])].sort();
  let socketDelta = 0;
  for (const k of socketKeys) {
    const ls = legacy.sockets?.[k];
    const ns = neutral.sockets?.[k];
    if (!ls || !ns) {
      socketDelta = Infinity;
    } else {
      socketDelta = Math.max(socketDelta, maxVecDelta(ls, ns));
    }
  }
  socketDelta = Number.isFinite(socketDelta) ? round6(socketDelta) : socketDelta;

  const diffs = [];
  if (posDelta > tol) diffs.push(`position_delta:${posDelta}`);
  if (rotDelta > tol) diffs.push(`rotation_delta:${rotDelta}`);
  if (boundsDelta > tol) diffs.push(`bounds_delta:${boundsDelta}`);
  if (pivotDelta > tol) diffs.push(`pivot_delta:${pivotDelta}`);
  if (socketDelta > tol) diffs.push(`socket_delta:${socketDelta}`);

  return {
    id: legacy.id,
    match: diffs.length === 0,
    maxPositionDelta: posDelta,
    maxRotationDelta: rotDelta,
    maxBoundsDelta: boundsDelta,
    maxSocketDelta: socketDelta,
    maxPivotDelta: pivotDelta,
    diffs,
  };
}
