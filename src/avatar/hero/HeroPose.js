import { Euler, Matrix4 } from 'three';

export const HERO_POSES = Object.freeze(['neutral', 'raise', 'step', 'stride']);

function controls(pose) {
  if (pose === 'neutral') return [0, 0];
  if (pose === 'raise') return [1, 0];
  if (pose === 'step') return [0, 1];
  if (pose === 'stride') return [0.55, -0.86];
  if (pose && typeof pose === 'object') {
    const { raise = 0, step = 0 } = pose;
    if (Number.isFinite(raise) && raise >= 0 && raise <= 1 &&
        Number.isFinite(step) && Math.abs(step) <= 1) return [raise, step];
  }
  throw new RangeError('Unknown hero pose or invalid motion amplitude');
}

// Bind positions in this cage are absolute. The exported matrices therefore
// include the inverse bind, and act directly on absolute metre-space vertices.
export function heroPose(cage, pose = 'neutral') {
  const [raise, step] = controls(pose);
  const rotations = new Map();
  for (const [side, sign] of [['L', -1], ['R', 1]]) {
    const swing = sign * step;
    const lift = Math.max(0, swing);
    const reach = raise * (sign > 0 ? 1 : 0.48);
    rotations.set('upperArm.' + side, [0.24 * swing - 0.15 * reach, 0, sign * (1.29 * reach + 0.08 * Math.abs(step))]);
    rotations.set('forearm.' + side, [-0.13 * reach, 0, sign * 0.14 * reach]);
    rotations.set('thigh.' + side, [-0.57 * lift, 0, 0]);
    rotations.set('shin.' + side, [0.47 * lift, 0, 0]);
    rotations.set('foot.' + side, [0.10 * lift, 0, 0]);
  }
  const result = Object.create(null);
  for (const { id, position: [x, y, z], parent } of cage.bones) {
    const m = new Matrix4();
    if (parent) {
      if (!result[parent]) throw new Error('Missing hero joint parent: ' + parent);
      m.fromArray(result[parent]);
    }
    const angles = rotations.get(id);
    if (angles) {
      m.multiply(new Matrix4().makeTranslation(x, y, z))
        .multiply(new Matrix4().makeRotationFromEuler(new Euler(...angles, 'ZXY')))
        .multiply(new Matrix4().makeTranslation(-x, -y, -z));
    }
    result[id] = m.toArray();
  }
  return result;
}

export function transformCell(cell, matrices) {
  const m = matrices[cell.bone];
  const x = (cell.x + 0.5) * 0.01, y = (cell.y + 0.5 + (cell.dy ?? 0)) * 0.01, z = (cell.z + 0.5) * 0.01;
  return [0, 1, 2].map(i => m[i] * x + m[i + 4] * y + m[i + 8] * z + m[i + 12]);
}
