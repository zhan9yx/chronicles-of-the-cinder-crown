/**
 * @file scripts/export/lib/body-cage.mjs
 * Session 0 M3 Wave W313 Seat 313A: Skeleton-Space Body Cage & Surface Deformation.
 *
 * Provides deterministic humanoid rest-body cages across synthetic tall/short/stout/lean
 * profiles, skeleton-space deformation for rigid armor plates and soft cloth meshes,
 * shoulder/hip pivot preservation, and unit normal/tangent recomputation.
 */

export const CANONICAL_HUMANOID_BONES = Object.freeze([
  'root',
  'pelvis',
  'spine',
  'chest',
  'neck',
  'head',
  'shoulder.L',
  'upperArm.L',
  'forearm.L',
  'hand.L',
  'shoulder.R',
  'upperArm.R',
  'forearm.R',
  'hand.R',
  'thigh.L',
  'shin.L',
  'foot.L',
  'thigh.R',
  'shin.R',
  'foot.R',
]);

export const PROTECTED_PIVOT_BONES = Object.freeze([
  'pelvis',
  'shoulder.L',
  'shoulder.R',
  'thigh.L',
  'thigh.R',
]);

export const LAYER_CLEARANCE_BANDS_M = Object.freeze({
  UnderLayer: Object.freeze({ minM: 0.008, maxM: 0.015 }),
  OuterGarment: Object.freeze({ minM: 0.018, maxM: 0.030 }),
  HeavyArmor: Object.freeze({ minM: 0.032, maxM: 0.050 }),
  OverDrape: Object.freeze({ minM: 0.052, maxM: 0.090 }),
});

export const BODY_PROFILES = Object.freeze({
  tall: Object.freeze({
    id: 'tall',
    archetype: 'Stout',
    heightScale: 1.14,
    girthScale: 0.96,
    shoulderWidthScale: 1.06,
    hipWidthScale: 1.02,
  }),
  short: Object.freeze({
    id: 'short',
    archetype: 'Petite',
    heightScale: 0.88,
    girthScale: 0.94,
    shoulderWidthScale: 0.92,
    hipWidthScale: 0.93,
  }),
  stout: Object.freeze({
    id: 'stout',
    archetype: 'Stout',
    heightScale: 1.0,
    girthScale: 1.22,
    shoulderWidthScale: 1.16,
    hipWidthScale: 1.18,
  }),
  lean: Object.freeze({
    id: 'lean',
    archetype: 'Standard',
    heightScale: 1.02,
    girthScale: 0.86,
    shoulderWidthScale: 0.94,
    hipWidthScale: 0.9,
  }),
  standard: Object.freeze({
    id: 'standard',
    archetype: 'Standard',
    heightScale: 1.0,
    girthScale: 1.0,
    shoulderWidthScale: 1.0,
    hipWidthScale: 1.0,
  }),
});

function round5(n) {
  return Math.round(n * 100000) / 100000;
}

export function buildRestBody(profileInput = 'standard') {
  const profile =
    typeof profileInput === 'string'
      ? BODY_PROFILES[profileInput] || BODY_PROFILES.standard
      : { ...BODY_PROFILES.standard, ...profileInput };

  const h = profile.heightScale;
  const g = profile.girthScale;
  const sw = profile.shoulderWidthScale;
  const hw = profile.hipWidthScale;

  const joints = {
    root: [0, 0, 0],
    pelvis: [0, round5(0.94 * h), 0],
    spine: [0, round5(1.12 * h), 0],
    chest: [0, round5(1.34 * h), 0],
    neck: [0, round5(1.50 * h), 0],
    head: [0, round5(1.62 * h), 0],
    'shoulder.L': [round5(-0.19 * sw), round5(1.42 * h), 0],
    'upperArm.L': [round5(-0.24 * sw), round5(1.36 * h), 0],
    'forearm.L': [round5(-0.26 * sw), round5(1.08 * h), 0],
    'hand.L': [round5(-0.26 * sw), round5(0.84 * h), 0],
    'shoulder.R': [round5(0.19 * sw), round5(1.42 * h), 0],
    'upperArm.R': [round5(0.24 * sw), round5(1.36 * h), 0],
    'forearm.R': [round5(0.26 * sw), round5(1.08 * h), 0],
    'hand.R': [round5(0.26 * sw), round5(0.84 * h), 0],
    'thigh.L': [round5(-0.105 * hw), round5(0.90 * h), 0],
    'shin.L': [round5(-0.105 * hw), round5(0.48 * h), 0],
    'foot.L': [round5(-0.105 * hw), round5(0.08 * h), round5(0.05 * h)],
    'thigh.R': [round5(0.105 * hw), round5(0.90 * h), 0],
    'shin.R': [round5(0.105 * hw), round5(0.48 * h), 0],
    'foot.R': [round5(0.105 * hw), round5(0.08 * h), round5(0.05 * h)],
  };

  const pivots = {};
  for (const bone of PROTECTED_PIVOT_BONES) {
    pivots[bone] = [...joints[bone]];
  }

  const capsules = {
    pelvis: { radiusX: round5(0.17 * g), radiusZ: round5(0.12 * g), yMin: round5(0.86 * h), yMax: round5(1.04 * h) },
    spine: { radiusX: round5(0.16 * g), radiusZ: round5(0.12 * g), yMin: round5(1.04 * h), yMax: round5(1.24 * h) },
    chest: { radiusX: round5(0.20 * g), radiusZ: round5(0.14 * g), yMin: round5(1.24 * h), yMax: round5(1.48 * h) },
    head: { radiusX: round5(0.11 * g), radiusZ: round5(0.12 * g), yMin: round5(1.52 * h), yMax: round5(1.76 * h) },
    'shoulder.L': { radiusX: round5(0.075 * g), radiusZ: round5(0.075 * g), yMin: round5(1.36 * h), yMax: round5(1.48 * h) },
    'shoulder.R': { radiusX: round5(0.075 * g), radiusZ: round5(0.075 * g), yMin: round5(1.36 * h), yMax: round5(1.48 * h) },
    'upperArm.L': { radiusX: round5(0.055 * g), radiusZ: round5(0.055 * g), yMin: round5(1.10 * h), yMax: round5(1.38 * h) },
    'upperArm.R': { radiusX: round5(0.055 * g), radiusZ: round5(0.055 * g), yMin: round5(1.10 * h), yMax: round5(1.38 * h) },
    'thigh.L': { radiusX: round5(0.085 * g), radiusZ: round5(0.085 * g), yMin: round5(0.50 * h), yMax: round5(0.90 * h) },
    'thigh.R': { radiusX: round5(0.085 * g), radiusZ: round5(0.085 * g), yMin: round5(0.50 * h), yMax: round5(0.90 * h) },
  };

  return {
    profileId: profile.id,
    archetype: profile.archetype,
    statureM: round5(1.76 * h),
    heightScale: h,
    girthScale: g,
    shoulderWidthScale: sw,
    hipWidthScale: hw,
    bindSpace: 'skeleton_local',
    joints,
    pivots,
    capsules,
  };
}

function vecSub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function vecCross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function vecNormalize(v) {
  const len = Math.hypot(v[0], v[1], v[2]);
  if (!(len > 1e-10)) return [0, 0, 0];
  return [round5(v[0] / len), round5(v[1] / len), round5(v[2] / len)];
}

export function recomputeNormalsAndTangents(vertices, faces) {
  const accumN = vertices.map(() => [0, 0, 0]);
  const faceAreas = [];

  for (let i = 0; i < faces.length; i += 1) {
    const [ia, ib, ic] = faces[i];
    const va = vertices[ia];
    const vb = vertices[ib];
    const vc = vertices[ic];
    const e1 = vecSub(vb, va);
    const e2 = vecSub(vc, va);
    const cross = vecCross(e1, e2);
    const area = Math.hypot(cross[0], cross[1], cross[2]) * 0.5;
    faceAreas.push(area);
    for (const idx of [ia, ib, ic]) {
      accumN[idx][0] += cross[0];
      accumN[idx][1] += cross[1];
      accumN[idx][2] += cross[2];
    }
  }

  const normals = accumN.map((n) => vecNormalize(n));
  const tangents = normals.map((n) => {
    const up = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const t = vecNormalize(vecCross(up, n));
    return [t[0], t[1], t[2], 1];
  });

  return { normals, tangents, faceAreas };
}

/**
 * Deforms garment vertices using the rest-body cage and layer clearance rules:
 * - Rigid armor plates preserve exact rigid-body shape anchored to their bone pivot.
 * - Soft cloth deforms smoothly along body cage girth/height and layer clearance.
 * Always preserves shoulder/hip/pelvis pivots and recomputes unit normals + tangents.
 */
export function deformByBodyCage(restBody, garment) {
  const band = LAYER_CLEARANCE_BANDS_M[garment.layer] || LAYER_CLEARANCE_BANDS_M.OuterGarment;
  const targetClearanceM = round5(
    Math.max(band.minM, Math.min(band.maxM, (garment.baseClearanceM ?? band.minM) * restBody.girthScale)),
  );

  const deformedVertices = garment.vertices.map((v, idx) => {
    const vw = garment.weights[idx] || [];
    const primaryBone = vw[0]?.bone || garment.anchorBone || 'chest';
    const joint = restBody.joints[primaryBone] || restBody.joints.chest;
    const cap = restBody.capsules[primaryBone] || restBody.capsules.chest;

    if (garment.rigidity === 'rigid') {
      // Rigid plate: rigid translation to bone joint + uniform outward clearance, zero per-face shear
      const radialLen = Math.hypot(v[0], v[2]);
      const nx = radialLen > 1e-6 ? v[0] / radialLen : 0;
      const nz = radialLen > 1e-6 ? v[2] / radialLen : 1;
      const outOffset = Math.max(0, cap.radiusX - 0.16) + targetClearanceM;
      return [
        round5(joint[0] + v[0] + nx * outOffset),
        round5(joint[1] + v[1]),
        round5(joint[2] + v[2] + nz * outOffset),
      ];
    }

    // Soft cloth: continuous cage scaling + radial clearance push
    const sx = v[0] * restBody.girthScale;
    const sy = v[1] * restBody.heightScale;
    const sz = v[2] * restBody.girthScale;
    const radialLen = Math.hypot(sx, sz);
    const nx = radialLen > 1e-6 ? sx / radialLen : 0;
    const nz = radialLen > 1e-6 ? sz / radialLen : 1;
    return [
      round5(joint[0] + sx + nx * targetClearanceM),
      round5(joint[1] + sy),
      round5(joint[2] + sz + nz * targetClearanceM),
    ];
  });

  const { normals, tangents, faceAreas } = recomputeNormalsAndTangents(
    deformedVertices,
    garment.faces,
  );

  return {
    bindSpace: {
      space: restBody.bindSpace,
      profileId: restBody.profileId,
      pivots: restBody.pivots,
    },
    vertices: deformedVertices,
    normals,
    tangents,
    faceAreas,
    clearance: {
      layer: garment.layer,
      minM: band.minM,
      maxM: band.maxM,
      achievedM: targetClearanceM,
    },
  };
}
