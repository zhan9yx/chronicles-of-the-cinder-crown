/**
 * Cache bone-local surface geometry for floor contact. Bounds reject bones whose
 * vertices cannot be below the best support point at the current orientation.
 */
export function compileSupportMesh(boneName, buffers) {
  if (!Array.isArray(buffers) || buffers.length === 0) return null;
  const positions = [];
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const buffer of buffers) {
    let points = buffer?.positions;
    if (!points || points.length < 3) continue;
    const m = buffer.localMatrix;
    if (m) {
      const transformed = new Float32Array(points.length);
      for (let i = 0; i + 2 < points.length; i += 3) {
        const x = points[i], y = points[i + 1], z = points[i + 2];
        transformed[i] = m[0] * x + m[4] * y + m[8] * z + m[12];
        transformed[i + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
        transformed[i + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
      }
      points = transformed;
    }
    for (let i = 0; i + 2 < points.length; i += 3) {
      for (let axis = 0; axis < 3; axis += 1) {
        const value = points[i + axis];
        if (!Number.isFinite(value)) continue;
        min[axis] = Math.min(min[axis], value);
        max[axis] = Math.max(max[axis], value);
      }
    }
    positions.push(points);
  }
  return min.every(Number.isFinite)
    ? Object.freeze({ boneName, positions: Object.freeze(positions), min: Object.freeze(min), max: Object.freeze(max) })
    : null;
}

export function findLowestSupportPoint(meshes, fk, maxYM = Infinity) {
  let lowestY = maxYM;
  let boneName = null;
  let supportPoints = null;
  let supportIndex = 0;
  for (const mesh of meshes) {
    const boneY = fk.worldPos[mesh.boneName]?.[1];
    const q = fk.worldRot[mesh.boneName];
    if (!Number.isFinite(boneY) || !q) continue;
    const [qx, qy, qz, qw] = q;
    // World Y expressed in the local bone's coordinate system.
    const dx = 2 * (qy * qx + qw * qz);
    const dy = 1 - 2 * (qx * qx + qz * qz);
    const dz = 2 * (qy * qz - qw * qx);
    const lowerBoundY = boneY +
      dx * (dx >= 0 ? mesh.min[0] : mesh.max[0]) +
      dy * (dy >= 0 ? mesh.min[1] : mesh.max[1]) +
      dz * (dz >= 0 ? mesh.min[2] : mesh.max[2]);
    if (lowerBoundY >= lowestY) continue;

    for (const points of mesh.positions) {
      for (let i = 0; i + 2 < points.length; i += 3) {
        const y = boneY + dx * points[i] + dy * points[i + 1] + dz * points[i + 2];
        if (y >= lowestY || !Number.isFinite(y)) continue;
        lowestY = y;
        boneName = mesh.boneName;
        supportPoints = points;
        supportIndex = i;
      }
    }
  }
  return supportPoints && {
    boneName,
    localM: [supportPoints[supportIndex], supportPoints[supportIndex + 1], supportPoints[supportIndex + 2]],
    y: lowestY,
  };
}
