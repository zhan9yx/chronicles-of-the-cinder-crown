import { Euler, Matrix4 } from 'three';

export const HERO_POSES = Object.freeze(['neutral', 'raise', 'step', 'stride']);

function controls(pose) {
  if (pose === 'neutral') return { mode: 'static', raise: 0, step: 0 };
  if (pose === 'raise') return { mode: 'static', raise: 1, step: 0 };
  if (pose === 'step') return { mode: 'static', raise: 0, step: 1 };
  if (pose === 'stride') return { mode: 'static', raise: 0.55, step: -0.86 };
  if (pose && typeof pose === 'object') {
    if ('walkPhase' in pose) {
      const { walkPhase, amplitude = 1 } = pose;
      if (Number.isFinite(walkPhase) && Number.isFinite(amplitude) && amplitude >= 0 && amplitude <= 1) {
        return { mode: 'walk', walkPhase, amplitude };
      }
      throw new RangeError('Unknown hero pose or invalid motion amplitude');
    }
    const { raise = 0, step = 0 } = pose;
    if (Number.isFinite(raise) && raise >= 0 && raise <= 1 &&
        Number.isFinite(step) && Math.abs(step) <= 1) {
      return { mode: 'continuous', raise, step };
    }
  }
  throw new RangeError('Unknown hero pose or invalid motion amplitude');
}

// Smooth C-infinity dual-leg human gait cycle at periodic phase p in [0, 2*pi).
// Uses a gentle world-space pelvic forward tilt (+0.16 rad) paired with upright chest
// counter-pitch (-0.08 rad) and continuous local hip flexion in [-0.46, 0] rad so the
// trailing leg extends smoothly backward to +0.16 rad in world space while maintaining
// zero-penetration clearance across all segmented Hero-V3 garments.
function applyWalkGait(rotations, translations, p, amp) {
  if (amp <= 0) return;
  const s = Math.sin(p) * amp;
  const c = Math.cos(p) * amp;
  const bob = 0.014 * (1 - Math.cos(2 * p)) * 0.5 * amp;
  translations.set('pelvis', [0, bob, 0]);
  rotations.set('pelvis', [0.16 * amp, -0.045 * s, 0.012 * c]);
  rotations.set('chest', [-0.08 * amp, 0.012 * s, 0]);
  for (const [side, sign] of [['L', -1], ['R', 1]]) {
    const ph = sign > 0 ? p : p + Math.PI;
    const sp = Math.sin(ph);
    // Smooth periodic hip flexion/extension: local [-0.46, 0] -> world [-0.30, +0.16] rad
    const hipFlex01 = 0.5 + 0.5 * sp;
    const thighRx = -0.46 * hipFlex01 * amp;
    // Smooth swing-phase knee flexion + gentle stance cushion (C-infinity, >= 0.04 rad)
    const swingWave = 0.5 + 0.5 * Math.sin(ph + 0.35);
    const shinRx = (0.04 + 0.36 * swingWave * swingWave + 0.04 * (0.5 + 0.5 * Math.sin(2 * ph - 0.5))) * amp;
    // Smooth ankle flexion/push-off cycle
    const footRx = (0.06 * (0.5 - 0.5 * Math.sin(ph + 0.25)) + 0.04 * (0.5 + 0.5 * Math.sin(2 * ph - 0.5))) * amp;
    // Natural counter-phase shoulder swing with mild anatomical elbow bend (zero chicken-wing flap)
    const armForward = -sp * amp;
    rotations.set('upperArm.' + side, [-0.25 * armForward, 0, sign * 0.045 * amp]);
    rotations.set('forearm.' + side, [-(0.16 + 0.10 * armForward) * amp, 0, 0]);
    rotations.set('thigh.' + side, [thighRx, 0, 0]);
    rotations.set('shin.' + side, [shinRx, 0, 0]);
    rotations.set('foot.' + side, [footRx, 0, 0]);
  }
}

// Bind positions in this cage are absolute. The exported matrices therefore
// include the inverse bind, and act directly on absolute metre-space vertices.
export function heroPose(cage, pose = 'neutral') {
  const ctrl = controls(pose);
  const rotations = new Map();
  const translations = new Map();
  if (ctrl.mode === 'walk') {
    applyWalkGait(rotations, translations, ctrl.walkPhase, ctrl.amplitude);
  } else if (ctrl.mode === 'continuous' && ctrl.raise === 0) {
    // Smooth continuous fallback for callers driving { step: sin(t), raise: 0 } directly
    const s = ctrl.step;
    const s2 = s * s;
    const bob = 0.012 * (1 - s2);
    translations.set('pelvis', [0, bob, 0]);
    rotations.set('pelvis', [0.16 * s2, -0.045 * s, 0]);
    rotations.set('chest', [-0.08 * s2, 0.012 * s, 0]);
    for (const [side, sign] of [['L', -1], ['R', 1]]) {
      const swing = sign * s;
      const hipFlex01 = 0.5 + 0.5 * swing;
      const armForward = -swing;
      rotations.set('upperArm.' + side, [-0.25 * armForward, 0, sign * 0.045]);
      rotations.set('forearm.' + side, [-(0.14 + 0.10 * armForward) * (0.35 + 0.65 * s2), 0, 0]);
      rotations.set('thigh.' + side, [-0.46 * hipFlex01 * s2, 0, 0]);
      rotations.set('shin.' + side, [(0.04 + 0.36 * hipFlex01 * hipFlex01) * s2, 0, 0]);
      rotations.set('foot.' + side, [0.08 * (1 - hipFlex01) * s2, 0, 0]);
    }
  } else {
    const { raise, step } = ctrl;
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
  }
  const result = Object.create(null);
  for (const { id, position: [x, y, z], parent } of cage.bones) {
    const m = new Matrix4();
    if (parent) {
      if (!result[parent]) throw new Error('Missing hero joint parent: ' + parent);
      m.fromArray(result[parent]);
    }
    const tr = translations.get(id);
    if (tr) {
      m.multiply(new Matrix4().makeTranslation(tr[0], tr[1], tr[2]));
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
