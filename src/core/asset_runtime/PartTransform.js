import { Vector3, Quaternion } from 'three';

export function vector(coords, label) {
  if (!Array.isArray(coords) || coords.length !== 3 || !coords.every(Number.isFinite))
    throw TypeError('Invalid vector '+label);
  return new Vector3(...coords);
}

/** Rebase from a captured bind pose on every sample. Axes and pivots are parent-local metres. */
export function bindPart(root, {node,axis,pivot}, slide = false) {
  const target = root.getObjectByName(node);
  if (!node || !target || target === root) throw Error('Missing movable child '+node);
  const direction = vector(axis,node);
  if (direction.lengthSq() < 1e-10) throw RangeError('Zero axis '+node);
  direction.normalize();
  const base = target.position.clone();
  const start = target.quaternion.clone();
  const center = pivot ? vector(pivot,node) : base;
  const offset = base.clone().sub(center);
  const rotation = new Quaternion();
  return amount => {
    if (slide) target.position.copy(base).addScaledVector(direction,amount);
    else {
      rotation.setFromAxisAngle(direction,amount);
      target.quaternion.copy(rotation).multiply(start);
      target.position.copy(offset).applyQuaternion(rotation).add(center);
    }
    target.updateMatrix();
  };
}
