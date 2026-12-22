/**
 * @file scripts/export/lib/body-cage.mjs
 * Export-Time Parametric Humanoid Body Cage & Surface Deformation Bridge (WP-AC18 + 313A).
 *
 * Preserves 100% backward-compatible 313A synthetic rest-body cage APIs
 * (`BODY_PROFILES`, `buildRestBody`, `deformByBodyCage`, `recomputeNormalsAndTangents`)
 * while bridging the authoritative WP-AC13 `src/avatar/HumanoidBodyCage.js` &
 * `data/characters/body_profiles.json` parametric body cage across:
 *   - Petite (0.88), Standard (1.00), Stout, and Tall (1.14) builds
 *   - All 17 playable races on the shared `avatar20_face5_v2` 20+5 skeleton
 *   - Concentric shell clearance envelopes (L1..L4)
 *   - Measured signed clearance & parametric cage-to-cage remapping
 *
 * Zero `three` imports. Pure deterministic Node ESM.
 */

import {
  BODY_BUILD_IDS,
  CANONICAL_BASE_SOCKETS,
  CANONICAL_BODY_BONES,
  CANONICAL_BODY_REGION_IDS,
  CANONICAL_EXTENSION_ANCHORS,
  CANONICAL_FACIAL_BONES,
  CONCENTRIC_SHELL_LAYERS,
  CULLABLE_BODY_REGIONS,
  HEIGHT_SCALE_MAX,
  HEIGHT_SCALE_MIN,
  PLAYABLE_RACE_IDS,
  PROTECTED_BODY_REGIONS,
  REFERENCE_STATURE_METERS,
  RIG_VERSION,
  SCALE_TIERS,
  STANDARD_HUMANOID_LANDMARKS,
  VOXEL_SIZE_METERS,
  buildBodyCage,
  classifyPointToBodyRegion,
  computeScaledLandmarks,
  getBodyProfilesCatalog,
  getBuildPreset,
  getRaceBodyProfile,
  resolveBodyMaskCulling,
  resolveBodyProfile,
  resolveShellLayer,
  sampleConcentricGarmentShell,
  sampleTorsoProfile,
} from '../../../src/avatar/HumanoidBodyCage.js';

export {
  BODY_BUILD_IDS,
  CANONICAL_BASE_SOCKETS,
  CANONICAL_BODY_BONES,
  CANONICAL_BODY_REGION_IDS,
  CANONICAL_EXTENSION_ANCHORS,
  CANONICAL_FACIAL_BONES,
  CONCENTRIC_SHELL_LAYERS,
  CULLABLE_BODY_REGIONS,
  HEIGHT_SCALE_MAX,
  HEIGHT_SCALE_MIN,
  PLAYABLE_RACE_IDS,
  PROTECTED_BODY_REGIONS,
  REFERENCE_STATURE_METERS,
  RIG_VERSION,
  SCALE_TIERS,
  STANDARD_HUMANOID_LANDMARKS,
  VOXEL_SIZE_METERS,
  buildBodyCage,
  classifyPointToBodyRegion,
  computeScaledLandmarks,
  getBodyProfilesCatalog,
  getBuildPreset,
  getRaceBodyProfile,
  resolveBodyMaskCulling,
  resolveBodyProfile,
  resolveShellLayer,
  sampleConcentricGarmentShell,
  sampleTorsoProfile,
};

// ============================================================================
// 1. 313A Legacy Synthetic Rest-Body Cage API (Bit-Exact Backward Compatibility)
// ============================================================================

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

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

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

// ============================================================================
// 2. WP-AC18 Parametric Export Body Cage Bridge (HumanoidBodyCage + 17 Races)
// ============================================================================

export const DEFAULT_REFERENCE_RACE_ID = 'c2_rc_race_steppe_nomad_human';

export const STATURE_TIER_PRESETS = Object.freeze([
  Object.freeze({
    tierId: 'petite_088',
    buildId: 'petite',
    heroPresetId: 'hero_body_petite_088',
    archetype: 'petite',
    heightScale: 0.88,
    heightPermille: 880,
  }),
  Object.freeze({
    tierId: 'standard_100',
    buildId: 'standard',
    heroPresetId: 'hero_body_standard_100',
    archetype: 'standard',
    heightScale: 1.0,
    heightPermille: 1000,
  }),
  Object.freeze({
    tierId: 'tall_114',
    buildId: 'tall',
    heroPresetId: 'hero_body_stout_114',
    archetype: 'stout',
    heightScale: 1.14,
    heightPermille: 1140,
  }),
]);

const LAYER_NAME_TO_NUMBER = Object.freeze({
  UnderLayer: 1,
  underlayer: 1,
  L1: 1,
  OuterGarment: 2,
  outerwear: 2,
  inner_tunic_outer_garment: 2,
  L2: 2,
  HeavyArmor: 3,
  heavy_armor: 3,
  outer_coat_armor: 3,
  L3: 3,
  OverDrape: 4,
  drape_and_backpiece: 4,
  cloak_accessories: 4,
  L4: 4,
});

/**
 * Resolves a numeric (1..4), token ('L1'..'L4'), or legacy named layer
 * ('UnderLayer'..'OverDrape') into the canonical concentric shell clearance band.
 */
export function resolveLayerClearanceBand(layerInput = 2) {
  if (typeof layerInput === 'number' && CONCENTRIC_SHELL_LAYERS[layerInput]) {
    const c = CONCENTRIC_SHELL_LAYERS[layerInput];
    return Object.freeze({
      layer: c.layer,
      token: c.token,
      name: c.name,
      minM: c.minClearanceM,
      maxM: c.maxClearanceM,
      defaultM: c.defaultClearanceM,
      recommendedVoxelOffset: c.recommendedVoxelOffset,
    });
  }
  if (typeof layerInput === 'string') {
    const trimmed = layerInput.trim();
    const mapped =
      LAYER_NAME_TO_NUMBER[trimmed] ??
      LAYER_NAME_TO_NUMBER[trimmed.toUpperCase()] ??
      LAYER_NAME_TO_NUMBER[trimmed.toLowerCase()];
    if (mapped && CONCENTRIC_SHELL_LAYERS[mapped]) {
      return resolveLayerClearanceBand(mapped);
    }
  }
  return resolveLayerClearanceBand(resolveShellLayer(layerInput).layer);
}

function computeWorldJointPositions(skeletonBind) {
  const world = {};
  const resolveBone = (boneId, stack = new Set()) => {
    if (world[boneId]) return world[boneId];
    const node = skeletonBind[boneId];
    if (!node) return [0, 0, 0];
    if (stack.has(boneId)) return [...node.pos];
    stack.add(boneId);
    const parentPos = node.parent ? resolveBone(node.parent, stack) : [0, 0, 0];
    const pos = [
      round5(parentPos[0] + node.pos[0]),
      round5(parentPos[1] + node.pos[1]),
      round5(parentPos[2] + node.pos[2]),
    ];
    world[boneId] = pos;
    return pos;
  };
  for (const boneId of Object.keys(skeletonBind)) {
    resolveBone(boneId);
  }
  return world;
}

function buildExtendedCapsules(baseCage) {
  const lm = baseCage.landmarks;
  const s = baseCage.bodyProfile.scales;
  const limbScale = Math.max(0.72, Math.min(1.32, 0.6 + 0.4 * s.muscle));
  const legScale = Math.max(0.72, Math.min(1.32, 0.55 + 0.45 * s.hipX));

  return {
    ...baseCage.collisionCapsules,
    'upperArm.L': {
      bone: 'upperArm.L',
      p0: [-lm.arm.shoulder[0], lm.arm.shoulder[1], lm.arm.shoulder[2]],
      p1: [-lm.arm.elbow[0], lm.arm.elbow[1], lm.arm.elbow[2]],
      radiusM: round4(0.048 * limbScale),
    },
    'upperArm.R': {
      bone: 'upperArm.R',
      p0: [lm.arm.shoulder[0], lm.arm.shoulder[1], lm.arm.shoulder[2]],
      p1: [lm.arm.elbow[0], lm.arm.elbow[1], lm.arm.elbow[2]],
      radiusM: round4(0.048 * limbScale),
    },
    'forearm.L': {
      bone: 'forearm.L',
      p0: [-lm.arm.elbow[0], lm.arm.elbow[1], lm.arm.elbow[2]],
      p1: [-lm.arm.wrist[0], lm.arm.wrist[1], lm.arm.wrist[2]],
      radiusM: round4(0.036 * limbScale),
    },
    'forearm.R': {
      bone: 'forearm.R',
      p0: [lm.arm.elbow[0], lm.arm.elbow[1], lm.arm.elbow[2]],
      p1: [lm.arm.wrist[0], lm.arm.wrist[1], lm.arm.wrist[2]],
      radiusM: round4(0.036 * limbScale),
    },
    'shin.L': {
      bone: 'shin.L',
      p0: [-lm.leg.knee[0], lm.leg.knee[1], lm.leg.knee[2]],
      p1: [-lm.leg.ankle[0], lm.leg.ankle[1], lm.leg.ankle[2]],
      radiusM: round4(0.056 * legScale),
    },
    'shin.R': {
      bone: 'shin.R',
      p0: [lm.leg.knee[0], lm.leg.knee[1], lm.leg.knee[2]],
      p1: [lm.leg.ankle[0], lm.leg.ankle[1], lm.leg.ankle[2]],
      radiusM: round4(0.056 * legScale),
    },
    'foot.L': {
      bone: 'foot.L',
      p0: [-lm.leg.ankle[0], 0.045, -0.05 * s.depthZ],
      p1: [-lm.leg.ankle[0], 0.045, 0.13 * s.depthZ],
      radiusM: round4(0.046 * legScale),
    },
    'foot.R': {
      bone: 'foot.R',
      p0: [lm.leg.ankle[0], 0.045, -0.05 * s.depthZ],
      p1: [lm.leg.ankle[0], 0.045, 0.13 * s.depthZ],
      radiusM: round4(0.046 * legScale),
    },
  };
}

function buildConcentricShellEnvelopes(baseCage) {
  const envelopes = {};
  const lm = baseCage.landmarks;
  const s = baseCage.bodyProfile.scales;
  for (const layerNum of [1, 2, 3, 4]) {
    const spec = CONCENTRIC_SHELL_LAYERS[layerNum];
    const rings = baseCage.torsoRings.map((ring) => {
      const layerRing = ring.layers[spec.token];
      return Object.freeze({
        t: ring.t,
        yM: ring.yM,
        cx: layerRing.cx,
        cz: layerRing.cz,
        rx: layerRing.rx,
        rzF: layerRing.rzF,
        rzB: layerRing.rzB,
        clearanceM: layerRing.clearanceM,
      });
    });
    envelopes[spec.token] = Object.freeze({
      layer: layerNum,
      token: spec.token,
      name: spec.name,
      minClearanceM: spec.minClearanceM,
      maxClearanceM: spec.maxClearanceM,
      defaultClearanceM: spec.defaultClearanceM,
      recommendedVoxelOffset: spec.recommendedVoxelOffset,
      torsoRings: Object.freeze(rings),
      headRadiusXM: round5(0.098 * s.headXZ + spec.defaultClearanceM),
      headRadiusZM: round5(0.106 * s.headXZ + spec.defaultClearanceM),
      headCenterYM: round5((lm.chinY + lm.headCrownY) * 0.5),
      neckRadiusM: round5(0.055 * s.neckXZ + spec.defaultClearanceM),
    });
  }
  return Object.freeze(envelopes);
}

function normalizeExportCageInput(input) {
  if (typeof input === 'string') {
    const key = input.trim();
    if (key === 'short') return { buildId: 'petite', heightScale: 0.88 };
    if (key === 'lean') return { buildId: 'standard', heightScale: 1.02, shoulderPermille: 940, waistPermille: 880, hipPermille: 900, musclePermille: 880 };
    if (getBuildPreset(key)) return { buildId: key };
    if (getRaceBodyProfile(key)) return { raceId: key };
    return { profileId: key };
  }
  if (typeof input === 'number' && Number.isFinite(input)) {
    const buildId = input <= 0.92 ? 'petite' : input >= 1.1 ? 'tall' : 'standard';
    return { buildId, heightScale: input };
  }
  return input && typeof input === 'object' ? { ...input } : {};
}

/**
 * Builds the full export-time parametric body cage backed by
 * `src/avatar/HumanoidBodyCage.js` and `data/characters/body_profiles.json`.
 *
 * Accepts:
 * - build preset string: `'petite'`, `'standard'`, `'stout'`, `'tall'`, `'hero_body_petite_088'`, etc.
 * - numeric stature scale: `0.88`, `1.0`, `1.14`
 * - any of the 17 playable `raceId` or `rigProfileId` strings
 * - full options object `{ raceId, buildId, heightScale, heightPermille, shoulderPermille, waistPermille, hipPermille, musclePermille }`
 */
export function buildExportBodyCage(input = 'standard') {
  const normalized = normalizeExportCageInput(input);
  const baseCage = buildBodyCage(normalized);
  const worldJoints = computeWorldJointPositions(baseCage.skeletonBind);
  const pivots = {};
  for (const bone of PROTECTED_PIVOT_BONES) {
    pivots[bone] = worldJoints[bone] ? [...worldJoints[bone]] : [0, 0, 0];
  }
  const extendedCapsules = buildExtendedCapsules(baseCage);
  const shellEnvelopes = buildConcentricShellEnvelopes(baseCage);

  return Object.freeze({
    ...baseCage,
    profileId: baseCage.bodyProfile.profileId,
    raceId: baseCage.bodyProfile.raceId,
    rigProfileId: baseCage.bodyProfile.rigProfileId,
    buildId: baseCage.bodyProfile.buildId,
    archetype: baseCage.bodyProfile.archetype,
    heightScale: baseCage.bodyProfile.heightScale,
    heightPermille: baseCage.bodyProfile.heightPermille,
    statureM: baseCage.bodyProfile.statureM,
    bindSpace: 'skeleton_local',
    worldJoints: Object.freeze(worldJoints),
    pivots: Object.freeze(pivots),
    extendedCapsules: Object.freeze(extendedCapsules),
    shellEnvelopes,
  });
}

export function buildReferenceBodyCage(raceId = DEFAULT_REFERENCE_RACE_ID) {
  return buildExportBodyCage({ raceId, buildId: 'standard', heightScale: 1.0 });
}

export function buildStatureTierBodyCages(raceId = DEFAULT_REFERENCE_RACE_ID, tiers = SCALE_TIERS) {
  const list = Array.isArray(tiers) && tiers.length > 0 ? tiers : SCALE_TIERS;
  return list.map((heightScale) => {
    const preset = STATURE_TIER_PRESETS.find((t) => Math.abs(t.heightScale - heightScale) < 0.005);
    return buildExportBodyCage({
      raceId,
      buildId: preset?.buildId || (heightScale <= 0.92 ? 'petite' : heightScale >= 1.1 ? 'tall' : 'standard'),
      heightScale,
    });
  });
}

export function buildAllRaceBodyCages({ statureTiers = [1.0] } = {}) {
  const cages = [];
  for (const raceId of PLAYABLE_RACE_IDS) {
    for (const heightScale of statureTiers) {
      cages.push(
        buildExportBodyCage({
          raceId,
          heightScale,
        }),
      );
    }
  }
  return cages;
}

function pointToSegmentDistSq(pt, a, b) {
  const abx = b[0] - a[0];
  const aby = b[1] - a[1];
  const abz = b[2] - a[2];
  const apx = pt[0] - a[0];
  const apy = pt[1] - a[1];
  const apz = pt[2] - a[2];
  const abLenSq = abx * abx + aby * aby + abz * abz;
  let t = 0;
  if (abLenSq > 1e-12) {
    t = Math.max(0, Math.min(1, (apx * abx + apy * aby + apz * abz) / abLenSq));
  }
  const cx = a[0] + abx * t;
  const cy = a[1] + aby * t;
  const cz = a[2] + abz * t;
  const dx = pt[0] - cx;
  const dy = pt[1] - cy;
  const dz = pt[2] - cz;
  return {
    dist: Math.hypot(dx, dy, dz),
    closest: [cx, cy, cz],
  };
}

function superellipseSignedRadialDistance(x, z, cx, cz, rx, rzF, rzB, expF, expB) {
  const dx = x - cx;
  const dz = z - cz;
  const rz = dz >= 0 ? rzF : rzB;
  const exp = dz >= 0 ? expF : expB;
  const rPt = Math.hypot(dx, dz);
  if (rPt < 1e-9) {
    return { signedDistM: -Math.min(rx, rz), normalXZ: [0, 1], surfaceR: Math.min(rx, rz) };
  }
  const nx = Math.abs(dx) / Math.max(1e-6, rx);
  const nz = Math.abs(dz) / Math.max(1e-6, rz);
  const u = Math.pow(nx, exp) + Math.pow(nz, exp);
  const rNorm = Math.pow(Math.max(1e-12, u), 1 / exp);
  const surfaceR = rPt / rNorm;
  return {
    signedDistM: rPt - surfaceR,
    normalXZ: [dx / rPt, dz / rPt],
    surfaceR,
  };
}

/**
 * Evaluates ACTUAL measured signed distance (in meters) from a 3D point `(x, y, z)`
 * to the parametric body cage surface. Negative values indicate real penetration;
 * positive values indicate real clearance. Never returns clamped expected clearance.
 */
export function evaluateSignedClearance(pointM, bodyCageInput, layer = 2) {
  const cage = bodyCageInput?.landmarks ? bodyCageInput : buildExportBodyCage(bodyCageInput);
  const band = resolveLayerClearanceBand(layer);
  const [x, y, z] = pointM;
  const lm = cage.landmarks;
  const s = cage.bodyProfile.scales;
  const region = classifyPointToBodyRegion(x, y, z, cage);

  let signedDistanceM = Infinity;
  let normal = [0, 0, 1];
  let surfaceKind = 'capsule';

  // 1. Head ellipsoid check
  if (y >= lm.chinY - 0.01) {
    const headCy = (lm.chinY + lm.headCrownY) * 0.5;
    const headCz = -0.005 * s.headXZ;
    const rx = 0.095 * s.headXZ;
    const ry = Math.max(0.08, (lm.headCrownY - lm.chinY) * 0.5);
    const rz = 0.104 * s.headXZ;
    const dx = x;
    const dy = y - headCy;
    const dz = z - headCz;
    const pLen = Math.hypot(dx, dy, dz);
    if (pLen < 1e-9) {
      signedDistanceM = -Math.min(rx, ry, rz);
      normal = [0, 1, 0];
    } else {
      const rNorm = Math.hypot(dx / rx, dy / ry, dz / rz);
      const surfDist = pLen / Math.max(1e-9, rNorm);
      signedDistanceM = pLen - surfDist;
      normal = [dx / pLen, dy / pLen, dz / pLen];
    }
    surfaceKind = 'head_ellipsoid';
  } else if (y > lm.clavicleY) {
    // 2. Neck cylinder
    const neckCz = -0.005 * s.neckXZ;
    const neckR = 0.055 * s.neckXZ;
    const r = Math.hypot(x, z - neckCz);
    signedDistanceM = r - neckR;
    normal = r > 1e-9 ? [x / r, 0, (z - neckCz) / r] : [0, 0, 1];
    surfaceKind = 'neck_cylinder';
  } else if (y >= lm.crotchY && Math.abs(x) <= lm.arm.shoulder[0] * 1.05) {
    // 3. Torso superellipse ring
    const prof = sampleTorsoProfile(y, cage.bodyProfile);
    if (prof) {
      const res = superellipseSignedRadialDistance(
        x,
        z,
        prof.cx,
        prof.cz,
        prof.rx,
        prof.rzF,
        prof.rzB,
        prof.expF,
        prof.expB,
      );
      signedDistanceM = res.signedDistM;
      normal = [res.normalXZ[0], 0, res.normalXZ[1]];
      surfaceKind = 'torso_superellipse';
    }
  }

  // 4. Limb/pelvis capsule minimum distance check (also catches arm/leg proximity)
  const capsules = cage.extendedCapsules || cage.collisionCapsules;
  const checkCapsuleKeys =
    y < lm.crotchY
      ? ['thigh.L', 'thigh.R', 'shin.L', 'shin.R', 'foot.L', 'foot.R']
      : Math.abs(x) > lm.arm.shoulder[0] * 0.85
        ? ['shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']
        : [];

  for (const key of checkCapsuleKeys) {
    const cap = capsules[key];
    if (!cap) continue;
    const seg = pointToSegmentDistSq(pointM, cap.p0, cap.p1);
    const d = seg.dist - cap.radiusM;
    if (d < signedDistanceM) {
      signedDistanceM = d;
      const dx = x - seg.closest[0];
      const dy = y - seg.closest[1];
      const dz = z - seg.closest[2];
      const len = Math.hypot(dx, dy, dz);
      normal = len > 1e-9 ? [dx / len, dy / len, dz / len] : [0, 0, 1];
      surfaceKind = `capsule:${key}`;
    }
  }

  if (!Number.isFinite(signedDistanceM)) {
    signedDistanceM = 0;
  }

  const roundedDist = round5(signedDistanceM);
  const penetrationM = roundedDist < 0 ? round5(-roundedDist) : 0;
  const inBand = roundedDist >= band.minM - 1e-4 && roundedDist <= band.maxM + 1e-4;

  return {
    region,
    surfaceKind,
    signedDistanceM: roundedDist,
    penetrationM,
    normal: normal.map(round5),
    layer: band.layer,
    layerToken: band.token,
    bandMinM: band.minM,
    bandMaxM: band.maxM,
    inBand,
  };
}

/**
 * Remaps a 3D meter-space point from a reference BodyCage (1.00) to a target BodyCage
 * (`0.88`, `1.00`, `1.14`, or any of the 17 races), preserving normal clearance `d`
 * on torso/limb regions (`p' = surface(target) + d * n'`) and keeping rigid segments
 * shear-free around their target landmark/pivot.
 */
export function remapPointBetweenBodyCages(pointM, refCage, targetCage, options = {}) {
  const [x, y, z] = pointM;
  const refLm = refCage.landmarks;
  const tgtLm = targetCage.landmarks;
  const refS = refCage.bodyProfile.scales;
  const tgtS = targetCage.bodyProfile.scales;
  const rigidity = options.rigidity || 'soft';
  const clearanceOffsetM = Number.isFinite(options.clearanceOffsetM) ? options.clearanceOffsetM : 0;

  if (y >= refLm.chinY) {
    // Head zone: anchor around head center
    const refCy = (refLm.chinY + refLm.headCrownY) * 0.5;
    const tgtCy = (tgtLm.chinY + tgtLm.headCrownY) * 0.5;
    if (rigidity === 'rigid') {
      const uniformHead = (tgtS.headXZ + tgtS.headY) * 0.5 / Math.max(1e-6, (refS.headXZ + refS.headY) * 0.5);
      return [
        round5(x * uniformHead),
        round5(tgtCy + (y - refCy) * uniformHead),
        round5(z * uniformHead),
      ];
    }
    const sx = tgtS.headXZ / Math.max(1e-6, refS.headXZ);
    const sy = tgtS.headY / Math.max(1e-6, refS.headY);
    return [round5(x * sx), round5(tgtCy + (y - refCy) * sy), round5(z * sx)];
  }

  if (y > refLm.clavicleY) {
    // Neck zone
    const t = (y - refLm.clavicleY) / Math.max(1e-6, refLm.chinY - refLm.clavicleY);
    const ty = tgtLm.clavicleY + t * (tgtLm.chinY - tgtLm.clavicleY);
    const sr = tgtS.neckXZ / Math.max(1e-6, refS.neckXZ);
    return [round5(x * sr), round5(ty), round5(z * sr)];
  }

  if (y >= refLm.crotchY) {
    // Torso / arm zone
    const t = (y - refLm.crotchY) / Math.max(1e-6, refLm.clavicleY - refLm.crotchY);
    const ty = tgtLm.crotchY + t * (tgtLm.clavicleY - tgtLm.crotchY);
    const refProf = sampleTorsoProfile(y, refCage.bodyProfile);
    const tgtProf = sampleTorsoProfile(ty, targetCage.bodyProfile);
    if (refProf && tgtProf) {
      const refEval = superellipseSignedRadialDistance(
        x,
        z,
        refProf.cx,
        refProf.cz,
        refProf.rx,
        refProf.rzF,
        refProf.rzB,
        refProf.expF,
        refProf.expB,
      );
      const tgtEval = superellipseSignedRadialDistance(
        tgtProf.cx + refEval.normalXZ[0] * Math.max(0.05, tgtProf.rx),
        tgtProf.cz + refEval.normalXZ[1] * Math.max(0.05, tgtProf.rzF),
        tgtProf.cx,
        tgtProf.cz,
        tgtProf.rx,
        tgtProf.rzF,
        tgtProf.rzB,
        tgtProf.expF,
        tgtProf.expB,
      );
      const preservedClearance = refEval.signedDistM + clearanceOffsetM;
      const targetR = Math.max(0.01, tgtEval.surfaceR + preservedClearance);
      return [
        round5(tgtProf.cx + refEval.normalXZ[0] * targetR),
        round5(ty),
        round5(tgtProf.cz + refEval.normalXZ[1] * targetR),
      ];
    }
    const sx = tgtS.shoulderX / Math.max(1e-6, refS.shoulderX);
    const sz = tgtS.depthZ / Math.max(1e-6, refS.depthZ);
    return [round5(x * sx), round5(ty), round5(z * sz)];
  }

  // Leg / foot zone [0..crotchY]
  const t = y / Math.max(1e-6, refLm.crotchY);
  const ty = t * tgtLm.crotchY;
  const sx = tgtS.hipX / Math.max(1e-6, refS.hipX);
  const sz = tgtS.depthZ / Math.max(1e-6, refS.depthZ);
  return [round5(x * sx), round5(ty), round5(z * sz)];
}
