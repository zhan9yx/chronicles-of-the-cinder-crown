/**
 * @file src/avatar/HumanoidBodyCage.js
 * Universal Parametric Humanoid Body Cage, Height/Build Morphs (0.88..1.14),
 * 18-Zone BodyMask with Permanent HEAD/NECK/HAND_L/HAND_R Protection,
 * 4-Layer Concentric Garment Shell Cage, and Per-Instance Linear Palette Isolation.
 *
 * Zero `three` imports. 100% pure deterministic ESM consumable by both JS showcase
 * and offline Godot/Rust export pipelines.
 */

import bodyProfilesData from '../../data/characters/body_profiles.json' with { type: 'json' };
import rigProfilesData from '../../data/characters/rig_profiles.json' with { type: 'json' };
import slotMappingData from '../../data/characters/slot_mapping.json' with { type: 'json' };

export const VOXEL_SIZE_METERS = 0.010;
export const RIG_VERSION = rigProfilesData.rigVersion;
export const REFERENCE_STATURE_METERS = 1.76;
export const FOOT_PLANE_Y = 0.0;

export const HEIGHT_SCALE_MIN = 0.88;
export const HEIGHT_SCALE_MAX = 1.14;
export const HEIGHT_PERMILLE_MIN = 880;
export const HEIGHT_PERMILLE_MAX = 1140;

export const SCALE_TIERS = Object.freeze([0.88, 1.0, 1.14]);
export const BODY_BUILD_IDS = Object.freeze(Object.keys(bodyProfilesData.builds));
export const PLAYABLE_RACE_IDS = Object.freeze(Object.keys(bodyProfilesData.raceProfiles));

export const PROTECTED_BODY_REGIONS = Object.freeze([
  ...rigProfilesData.bodyMaskRegions.permanentlyProtected,
]);

export const CULLABLE_BODY_REGIONS = Object.freeze([
  ...rigProfilesData.bodyMaskRegions.cullable,
]);

export const CANONICAL_BODY_REGION_IDS = Object.freeze(
  rigProfilesData.bodyMaskRegions.regions.map((r) => r.id)
);

export const CANONICAL_BODY_BONES = Object.freeze(
  rigProfilesData.canonicalBones.body.map((b) => Object.freeze({
    id: b.id,
    parent: b.parent,
    group: b.group,
    restPosM: Object.freeze([...b.restPosM]),
    protectedPivot: Boolean(b.protectedPivot),
  }))
);

export const CANONICAL_FACIAL_BONES = Object.freeze(
  rigProfilesData.canonicalBones.facial.map((b) => Object.freeze({
    id: b.id,
    parent: b.parent,
    group: b.group,
    restPosM: Object.freeze([...b.restPosM]),
    protectedPivot: Boolean(b.protectedPivot),
  }))
);

export const CANONICAL_BASE_SOCKETS = Object.freeze(
  rigProfilesData.sockets.base.map((s) => Object.freeze({
    id: s.id,
    bone: s.bone,
    pos: Object.freeze([...s.pos]),
    rot: Object.freeze([...s.rot]),
    inheritScale: Boolean(s.inheritScale),
  }))
);

export const CANONICAL_EXTENSION_ANCHORS = Object.freeze(
  rigProfilesData.sockets.extensions.map((s) => Object.freeze({
    id: s.id,
    bone: s.bone,
    pos: Object.freeze([...s.pos]),
    rot: Object.freeze([...s.rot]),
    inheritScale: Boolean(s.inheritScale),
    pureDataExtension: Boolean(s.pureDataExtension),
  }))
);

export const CONCENTRIC_SHELL_LAYERS = Object.freeze({
  1: Object.freeze({
    layer: 1,
    token: 'L1',
    name: slotMappingData.shellLayers['1'].name,
    minClearanceM: slotMappingData.shellLayers['1'].minClearanceM,
    maxClearanceM: slotMappingData.shellLayers['1'].maxClearanceM,
    defaultClearanceM: slotMappingData.shellLayers['1'].defaultClearanceM,
    recommendedVoxelOffset: slotMappingData.shellLayers['1'].recommendedVoxelOffset,
  }),
  2: Object.freeze({
    layer: 2,
    token: 'L2',
    name: slotMappingData.shellLayers['2'].name,
    minClearanceM: slotMappingData.shellLayers['2'].minClearanceM,
    maxClearanceM: slotMappingData.shellLayers['2'].maxClearanceM,
    defaultClearanceM: slotMappingData.shellLayers['2'].defaultClearanceM,
    recommendedVoxelOffset: slotMappingData.shellLayers['2'].recommendedVoxelOffset,
  }),
  3: Object.freeze({
    layer: 3,
    token: 'L3',
    name: slotMappingData.shellLayers['3'].name,
    minClearanceM: slotMappingData.shellLayers['3'].minClearanceM,
    maxClearanceM: slotMappingData.shellLayers['3'].maxClearanceM,
    defaultClearanceM: slotMappingData.shellLayers['3'].defaultClearanceM,
    recommendedVoxelOffset: slotMappingData.shellLayers['3'].recommendedVoxelOffset,
  }),
  4: Object.freeze({
    layer: 4,
    token: 'L4',
    name: slotMappingData.shellLayers['4'].name,
    minClearanceM: slotMappingData.shellLayers['4'].minClearanceM,
    maxClearanceM: slotMappingData.shellLayers['4'].maxClearanceM,
    defaultClearanceM: slotMappingData.shellLayers['4'].defaultClearanceM,
    recommendedVoxelOffset: slotMappingData.shellLayers['4'].recommendedVoxelOffset,
  }),
});

export const PER_INSTANCE_PALETTE_CHANNEL_KEYS = Object.freeze([
  'skin_base',
  'skin_warm',
  'skin_shadow',
  'hair_base',
  'hair_highlight',
  'iris_dark',
  'iris_bright',
  'brow',
  'beard',
  'tattoo',
  'scar',
  'fabric_primary',
  'fabric_trim',
  'leather',
  'metal',
]);

/**
 * Approved canonical landmark geometry for the 1.76 m Standard humanoid (~7.1 heads tall).
 */
export const STANDARD_HUMANOID_LANDMARKS = Object.freeze({
  statureM: 1.76,
  soleY: 0.0,
  ankleY: 0.095,
  calfPeakY: 0.31,
  kneeY: 0.475,
  crotchY: 0.835,
  pelvisY: 0.9,
  waistY: 1.025,
  chestPeakY: 1.28,
  shoulderY: 1.338,
  clavicleY: 1.434,
  neckBaseY: 1.425,
  chinY: 1.498,
  eyeCenterY: 1.608,
  headCrownY: 1.738,
  hairCrownY: 1.768,
  faceFrontZ: 0.1,
  arm: Object.freeze({
    shoulder: Object.freeze([0.198, 1.318, -0.01]),
    midUpper: Object.freeze([0.238, 1.195, -0.03]),
    elbow: Object.freeze([0.264, 1.068, -0.048]),
    midFore: Object.freeze([0.278, 0.96, 0.006]),
    wrist: Object.freeze([0.286, 0.856, 0.064]),
    palmMid: Object.freeze([0.286, 0.816, 0.072]),
  }),
  leg: Object.freeze({
    hip: Object.freeze([0.092, 0.845, 0.004]),
    midThigh: Object.freeze([0.097, 0.66, 0.014]),
    knee: Object.freeze([0.102, 0.475, 0.008]),
    calf: Object.freeze([0.104, 0.31, -0.026]),
    ankle: Object.freeze([0.106, 0.095, -0.016]),
  }),
});

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function round5(n) {
  return Math.round(n * 100000) / 100000;
}

function deepFreeze(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key], seen);
  }
  return Object.freeze(value);
}

const RACE_BY_RIG_PROFILE_ID = new Map(
  Object.values(bodyProfilesData.raceProfiles).map((rp) => [rp.rigProfileId, rp])
);

export function getBodyProfilesCatalog() {
  return bodyProfilesData;
}

export function getRaceBodyProfile(raceIdOrRigProfileId) {
  if (!raceIdOrRigProfileId) return null;
  if (Object.prototype.hasOwnProperty.call(bodyProfilesData.raceProfiles, raceIdOrRigProfileId)) {
    return bodyProfilesData.raceProfiles[raceIdOrRigProfileId];
  }
  return RACE_BY_RIG_PROFILE_ID.get(raceIdOrRigProfileId) || null;
}

export function getBuildPreset(buildId) {
  if (!buildId) return null;
  if (Object.prototype.hasOwnProperty.call(bodyProfilesData.builds, buildId)) {
    return bodyProfilesData.builds[buildId];
  }
  if (Object.prototype.hasOwnProperty.call(bodyProfilesData.heroScalePresets, buildId)) {
    return bodyProfilesData.heroScalePresets[buildId];
  }
  return null;
}

/**
 * Resolves a validated, quantized parametric body profile combining race bounds,
 * build archetype (Petite / Standard / Stout / Tall), and continuous heightScale [0.88..1.14].
 * All 17 races map onto the exact shared 20+5 bone skeleton (`avatar20_face5_v2`).
 */
export function resolveBodyProfile(input = {}) {
  const opts = input && typeof input === 'object' ? input : {};
  const nested = opts.bodyProfile && typeof opts.bodyProfile === 'object' ? opts.bodyProfile : {};

  const raceEntry =
    getRaceBodyProfile(opts.raceId) ||
    getRaceBodyProfile(nested.raceId) ||
    getRaceBodyProfile(opts.rigProfileId) ||
    getRaceBodyProfile(nested.profileId) ||
    bodyProfilesData.raceProfiles.c2_rc_race_steppe_nomad_human;

  const buildKey = opts.buildId || nested.buildId || opts.archetype || nested.archetype || null;
  const buildPreset = getBuildPreset(buildKey) || getBuildPreset(opts.profileId) || getBuildPreset(nested.profileId);

  const bounds = raceEntry.morphBounds;
  const defaults = raceEntry.defaultBodyProfile;

  let rawHeightPermille =
    opts.heightPermille ??
    nested.heightPermille ??
    (Number.isFinite(opts.heightScale) ? Math.round(opts.heightScale * 1000) : null) ??
    (Number.isFinite(nested.heightScale) ? Math.round(nested.heightScale * 1000) : null) ??
    (buildPreset ? buildPreset.heightPermille : null) ??
    defaults.heightPermille;

  const heightPermille = Math.round(
    clamp(
      Number(rawHeightPermille) || 1000,
      Math.max(HEIGHT_PERMILLE_MIN, bounds.heightPermilleRange[0]),
      Math.min(HEIGHT_PERMILLE_MAX, bounds.heightPermilleRange[1])
    )
  );
  const heightScale = round4(heightPermille / 1000);

  const clampMorph = (val, range, fallback) =>
    Math.round(clamp(Number.isFinite(val) ? val : fallback, range[0], range[1]));

  const shoulderPermille = clampMorph(
    opts.shoulderPermille ?? nested.shoulderPermille ?? (buildPreset ? buildPreset.shoulderPermille : defaults.shoulderPermille),
    bounds.shoulderPermilleRange,
    defaults.shoulderPermille
  );
  const waistPermille = clampMorph(
    opts.waistPermille ?? nested.waistPermille ?? (buildPreset ? buildPreset.waistPermille : defaults.waistPermille),
    bounds.waistPermilleRange,
    defaults.waistPermille
  );
  const hipPermille = clampMorph(
    opts.hipPermille ?? nested.hipPermille ?? (buildPreset ? buildPreset.hipPermille : defaults.hipPermille),
    bounds.hipPermilleRange,
    defaults.hipPermille
  );
  const musclePermille = clampMorph(
    opts.musclePermille ?? nested.musclePermille ?? (buildPreset ? buildPreset.musclePermille : defaults.musclePermille),
    bounds.musclePermilleRange,
    defaults.musclePermille
  );

  const archetype =
    (buildPreset && buildPreset.archetype) ||
    nested.archetype ||
    opts.archetype ||
    (heightScale <= 0.92 ? 'petite' : heightScale >= 1.08 || shoulderPermille >= 1120 ? 'stout' : raceEntry.defaultArchetype);

  const refBody = raceEntry.referenceBodyM;
  const raceStatureRatio = refBody.stature / REFERENCE_STATURE_METERS;
  const statureM = round4(refBody.stature * heightScale);
  const heightCm = Math.round(statureM * 100);

  // Piecewise vertical scales: exact uniform heightScale on standard 1.76m humans,
  // while authentically honoring Dwarf/Halfling/Gnome/Goliath leg-to-torso-to-head proportions!
  const isStandardSteppe = raceEntry.raceId === 'c2_rc_race_steppe_nomad_human';
  const refLegRatio = isStandardSteppe ? 1.0 : refBody.legLength / 0.87;
  const legScaleY = round5(refLegRatio * heightScale);
  const headScaleY = round5(refBody.headScale * Math.pow(raceStatureRatio, 0.56) * Math.pow(heightScale, 0.88));
  const neckScaleY = round5(clamp(raceStatureRatio * heightScale, 0.72, 1.25));

  const refLegsH = STANDARD_HUMANOID_LANDMARKS.crotchY; // 0.835
  const refTorsoH = STANDARD_HUMANOID_LANDMARKS.clavicleY - STANDARD_HUMANOID_LANDMARKS.crotchY; // 0.599
  const refNeckH = STANDARD_HUMANOID_LANDMARKS.chinY - STANDARD_HUMANOID_LANDMARKS.clavicleY; // 0.064
  const refHeadH = STANDARD_HUMANOID_LANDMARKS.headCrownY - STANDARD_HUMANOID_LANDMARKS.chinY; // 0.240

  const scaledLegsH = refLegsH * legScaleY;
  const scaledNeckH = Math.max(0.056, refNeckH * neckScaleY);
  const scaledHeadH = refHeadH * headScaleY;
  const targetCrownY = Math.max(scaledLegsH + scaledNeckH + scaledHeadH + 0.28, statureM - 0.022 * headScaleY);
  const torsoScaleY = round5(Math.max(0.55, (targetCrownY - scaledLegsH - scaledNeckH - scaledHeadH) / refTorsoH));

  const raceWidthRatio = refBody.shoulderWidth / 0.45;
  const raceDepthRatio = refBody.chestDepth / 0.25;
  const girthBase = Math.pow(heightScale, 0.45);
  const shoulderScale = round5(raceWidthRatio * (shoulderPermille / 1000) * girthBase);
  const waistScale = round5((refBody.waistWidth / 0.32) * (waistPermille / 1000) * girthBase);
  const hipScale = round5((refBody.hipWidth / 0.35) * (hipPermille / 1000) * girthBase);
  const muscleScale = round5((musclePermille / 1000) * girthBase);
  const rawDepthScale = raceDepthRatio * (0.55 + 0.45 * (musclePermille / 1000)) * girthBase;
  // Preserve >= 0.30m real 3D torso depth on adult medium humanoids (forbids flat cardboard profiles)
  const depthScale = round5(
    raceEntry.sizeTier === 'medium' && heightScale >= 0.94
      ? Math.max(0.985, rawDepthScale)
      : rawDepthScale
  );
  const armLengthScale = round5((refBody.armLength / 0.75) * heightScale);

  const profileId =
    opts.profileId ||
    nested.profileId ||
    (buildPreset && buildPreset.profileId) ||
    raceEntry.rigProfileId;

  const headRatio = round4(statureM / Math.max(0.12, scaledHeadH * 1.033));

  return deepFreeze({
    profileId,
    raceId: raceEntry.raceId,
    rigProfileId: raceEntry.rigProfileId,
    parentRaceId: raceEntry.parentRaceId,
    sharedSkeletonVersion: RIG_VERSION,
    sizeTier: raceEntry.sizeTier,
    archetype,
    buildId: buildPreset ? (buildPreset.buildId || buildKey || archetype) : archetype,
    heightPermille,
    heightScale,
    heightCm,
    statureM,
    headRatio,
    shoulderPermille,
    waistPermille,
    hipPermille,
    musclePermille,
    scales: {
      overallY: round5(raceStatureRatio * heightScale),
      legY: legScaleY,
      torsoY: torsoScaleY,
      neckY: neckScaleY,
      headY: headScaleY,
      headXZ: round5(refBody.headScale * Math.pow(raceStatureRatio, 0.38) * Math.pow(heightScale, 0.65)),
      shoulderX: shoulderScale,
      waistX: waistScale,
      hipX: hipScale,
      muscle: muscleScale,
      depthZ: depthScale,
      armLength: armLengthScale,
      // Keep neck strictly sculpted (<= 0.12m on standard/medium builds)
      neckXZ: round5(clamp(0.85 + 0.15 * shoulderScale, 0.78, 1.04)),
    },
    defaultFacePresetId: raceEntry.defaultFacePresetId,
    defaultEarHornAttachmentId: raceEntry.defaultEarHornAttachmentId,
    defaultEyePupilStyle: raceEntry.defaultEyePupilStyle,
    anatomicalTraits: [...raceEntry.anatomicalTraits],
    requiredAccommodations: [...raceEntry.requiredAccommodations],
    modularBaseline: raceEntry.modularBaseline,
  });
}

/**
 * Computes scaled anatomical landmarks preserving footPlaneY === 0 and exact joint alignment.
 */
export function computeScaledLandmarks(bodyProfileInput = null) {
  const profile = bodyProfileInput && bodyProfileInput.scales
    ? bodyProfileInput
    : resolveBodyProfile(bodyProfileInput || {});

  const ref = STANDARD_HUMANOID_LANDMARKS;
  const s = profile.scales;

  const mapLegY = (y) => round5(y * s.legY);
  const crotchY = mapLegY(ref.crotchY);
  const mapTorsoY = (y) => round5(crotchY + (y - ref.crotchY) * s.torsoY);
  const clavicleY = mapTorsoY(ref.clavicleY);
  const neckBaseY = round5(crotchY + (ref.neckBaseY - ref.crotchY) * s.torsoY);
  const neckHeight = Math.max(0.056, (ref.chinY - ref.clavicleY) * s.neckY);
  const chinY = round5(clavicleY + neckHeight);
  const mapHeadY = (y) => round5(chinY + (y - ref.chinY) * s.headY);

  const shoulderY = mapTorsoY(ref.shoulderY);
  const shoulderX = round5(ref.arm.shoulder[0] * s.shoulderX);
  const shoulderZ = round5(ref.arm.shoulder[2] * s.depthZ);

  const mapArmPt = (pt) => {
    const dx = (pt[0] - ref.arm.shoulder[0]) * s.armLength;
    const dy = (pt[1] - ref.arm.shoulder[1]) * s.armLength;
    const dz = (pt[2] - ref.arm.shoulder[2]) * s.armLength;
    return Object.freeze([
      round5(shoulderX + dx),
      round5(shoulderY + dy),
      round5(shoulderZ + dz),
    ]);
  };

  const mapLegPt = (pt) => Object.freeze([
    round5(pt[0] * s.hipX),
    mapLegY(pt[1]),
    round5(pt[2] * s.depthZ),
  ]);

  return deepFreeze({
    statureM: profile.statureM,
    soleY: 0.0,
    ankleY: mapLegY(ref.ankleY),
    calfPeakY: mapLegY(ref.calfPeakY),
    kneeY: mapLegY(ref.kneeY),
    crotchY,
    pelvisY: mapTorsoY(ref.pelvisY),
    waistY: mapTorsoY(ref.waistY),
    chestPeakY: mapTorsoY(ref.chestPeakY),
    shoulderY,
    clavicleY,
    neckBaseY,
    chinY,
    eyeCenterY: mapHeadY(ref.eyeCenterY),
    headCrownY: mapHeadY(ref.headCrownY),
    hairCrownY: mapHeadY(ref.hairCrownY),
    faceFrontZ: round5(ref.faceFrontZ * s.headXZ),
    arm: {
      shoulder: mapArmPt(ref.arm.shoulder),
      midUpper: mapArmPt(ref.arm.midUpper),
      elbow: mapArmPt(ref.arm.elbow),
      midFore: mapArmPt(ref.arm.midFore),
      wrist: mapArmPt(ref.arm.wrist),
      palmMid: mapArmPt(ref.arm.palmMid),
    },
    leg: {
      hip: mapLegPt(ref.leg.hip),
      midThigh: mapLegPt(ref.leg.midThigh),
      knee: mapLegPt(ref.leg.knee),
      calf: mapLegPt(ref.leg.calf),
      ankle: mapLegPt(ref.leg.ankle),
    },
  });
}

/**
 * Shared spinal S-curve torso profile function returning `{ cx, cz, rx, rzF, rzB, expF, expB }`
 * for any torso/pelvis height `yM` within `[landmarks.crotchY, landmarks.clavicleY + 0.002]`.
 *
 * Calibrated directly to the approved 1.76m Steppe Nomad anatomy core with >= 0.30m true 3D
 * front-to-back chest/glute depth and smooth sloped trapezius into a <= 0.12m sculpted neck.
 */
export function sampleTorsoProfile(yM, bodyProfileInput = null) {
  let refY = yM;
  let hipX = 1.0;
  let waistX = 1.0;
  let shoulderX = 1.0;
  let depthZ = 1.0;

  if (bodyProfileInput) {
    const profile = bodyProfileInput.scales ? bodyProfileInput : resolveBodyProfile(bodyProfileInput);
    const lm = computeScaledLandmarks(profile);
    if (yM < lm.crotchY - 1e-6 || yM > lm.clavicleY + 0.0025 * profile.scales.torsoY) {
      return null;
    }
    refY = STANDARD_HUMANOID_LANDMARKS.crotchY + (yM - lm.crotchY) / profile.scales.torsoY;
    hipX = profile.scales.hipX;
    waistX = profile.scales.waistX;
    shoulderX = profile.scales.shoulderX;
    depthZ = profile.scales.depthZ;
  }

  if (refY < 0.835 || refY > 1.436) return null;

  let rx;
  let rzF;
  let rzB;
  let cz;
  let expF;
  let expB;

  if (refY <= 0.96) {
    // Pelvis & sculpted glutes (rear glute curve peaks near y = 0.885m)
    const u = smoothstep(0.835, 0.96, refY);
    const gluteWave = Math.sin(clamp((refY - 0.825) / 0.145, 0, 1) * Math.PI);
    const widthMul = hipX * (1 - u) + (hipX * 0.65 + waistX * 0.35) * u;
    rx = (0.158 + Math.sin(u * Math.PI * 0.85) * 0.014 - u * 0.006) * widthMul;
    rzF = (0.102 + u * 0.004) * depthZ;
    rzB = (0.112 + gluteWave * 0.032) * depthZ;
    cz = (-0.002 + u * 0.008) * depthZ;
    expF = 2.35;
    expB = 2.15;
  } else if (refY <= 1.07) {
    // Tapered athletic waist + gentle inward lumbar lordosis S-curve
    const u = (refY - 0.96) / 0.11;
    const pinch = Math.sin(u * Math.PI);
    const widthMul = (hipX * 0.65 + waistX * 0.35) * (1 - pinch) + waistX * pinch;
    rx = (0.164 - pinch * 0.018) * widthMul;
    rzF = (0.106 + u * 0.008) * depthZ;
    rzB = (0.112 - pinch * 0.010) * depthZ;
    cz = (0.006 + pinch * 0.006) * depthZ;
    expF = 2.3;
    expB = 2.1;
  } else if (refY <= 1.335) {
    // Heroic V-tapered ribcage, pectoral projection & upper thoracic scapular curve (>= 0.30m depth)
    const u = (refY - 1.07) / 0.265;
    const su = smoothstep(0, 1, u);
    const pec = Math.sin(clamp((u - 0.12) / 0.84, 0, 1) * Math.PI);
    const scapula = Math.sin(clamp((u - 0.22) / 0.78, 0, 1) * Math.PI);
    const widthMul = waistX * (1 - su) + shoulderX * su;
    rx = (0.148 + su * 0.062) * widthMul;
    rzF = (0.114 + pec * 0.038) * depthZ;
    rzB = (0.110 + scapula * 0.034) * depthZ;
    cz = (0.008 - su * 0.018) * depthZ;
    expF = 2.45;
    expB = 2.15;
  } else {
    // Smooth continuous sloped trapezius -> clavicle shelf (ZERO shoulder bump trough)
    const u = clamp((refY - 1.330) / 0.104, 0, 1);
    const trapCurve = Math.pow(u, 1.18);
    const neckCapMul = clamp(0.85 + 0.15 * shoulderX, 0.78, 1.04);
    const widthMul = shoulderX * (1 - trapCurve) + neckCapMul * trapCurve;
    rx = 0.214 * (1 - trapCurve * 0.69) * widthMul;
    rzF = 0.132 * (1 - trapCurve * 0.50) * depthZ;
    rzB = 0.130 * (1 - trapCurve * 0.50) * depthZ;
    cz = -0.010 * depthZ;
    expF = 2.30 - u * 0.20;
    expB = 2.1;
  }

  return {
    cx: 0,
    cz: round5(cz),
    rx: round5(rx),
    rzF: round5(rzF),
    rzB: round5(rzB),
    expF: round4(expF),
    expB: round4(expB),
  };
}

/**
 * Resolves a concentric shell layer descriptor (`1..4` or `'L1'..'L4'`).
 */
export function resolveShellLayer(layerOrToken) {
  if (typeof layerOrToken === 'number' && CONCENTRIC_SHELL_LAYERS[layerOrToken]) {
    return CONCENTRIC_SHELL_LAYERS[layerOrToken];
  }
  if (typeof layerOrToken === 'string') {
    const clean = layerOrToken.trim().toUpperCase();
    const num = clean.startsWith('L') ? Number(clean.slice(1)) : Number(clean);
    if (CONCENTRIC_SHELL_LAYERS[num]) return CONCENTRIC_SHELL_LAYERS[num];
  }
  throw new RangeError(`Invalid concentric garment shell layer '${String(layerOrToken)}'; expected 1..4 or L1..L4`);
}

/**
 * Samples the 4-layer concentric garment cage at torso height `yM` for Layer `L1..L4`.
 * Strictly enforces nested clearances: base < L1 (8-15mm) < L2 (18-30mm) < L3 (32-50mm) < L4 (52-90mm).
 */
export function sampleConcentricGarmentShell(yM, layer = 1, bodyProfileInput = null, clearanceOverrideM = null) {
  const base = sampleTorsoProfile(yM, bodyProfileInput);
  if (!base) return null;
  const layerSpec = resolveShellLayer(layer);
  const clearanceM = Number.isFinite(clearanceOverrideM)
    ? clamp(clearanceOverrideM, layerSpec.minClearanceM, layerSpec.maxClearanceM)
    : layerSpec.defaultClearanceM;

  return {
    layer: layerSpec.layer,
    token: layerSpec.token,
    name: layerSpec.name,
    clearanceM: round5(clearanceM),
    minClearanceM: layerSpec.minClearanceM,
    maxClearanceM: layerSpec.maxClearanceM,
    cx: base.cx,
    cz: base.cz,
    rx: round5(base.rx + clearanceM),
    rzF: round5(base.rzF + clearanceM),
    rzB: round5(base.rzB + clearanceM),
    expF: base.expF,
    expB: base.expB,
  };
}

/**
 * Enforces permanent protection of HEAD, NECK, HAND_L, HAND_R during bodyMask culling.
 */
export function resolveBodyMaskCulling(requestedCullRegions = [], options = {}) {
  const req = Array.isArray(requestedCullRegions) ? requestedCullRegions : [];
  const validSet = new Set(CANONICAL_BODY_REGION_IDS);
  const protectedSet = new Set(PROTECTED_BODY_REGIONS);

  const blockedProtectedRegions = [];
  const unknownRegions = [];
  const culledSet = new Set();

  for (const rawId of req) {
    const id = String(rawId);
    if (!validSet.has(id)) {
      unknownRegions.push(id);
      continue;
    }
    if (protectedSet.has(id)) {
      blockedProtectedRegions.push(id);
      continue;
    }
    culledSet.add(id);
  }

  const ok = blockedProtectedRegions.length === 0 && unknownRegions.length === 0;
  if (options.strict && !ok) {
    throw new Error(
      `Invalid bodyMask cull request: protected=[${blockedProtectedRegions.join(',')}] unknown=[${unknownRegions.join(',')}]`
    );
  }

  const culledRegions = [...culledSet];
  const visibleRegions = CANONICAL_BODY_REGION_IDS.filter((r) => !culledSet.has(r));

  return deepFreeze({
    ok,
    visibleRegions,
    culledRegions,
    blockedProtectedRegions,
    unknownRegions,
    protectedRegions: PROTECTED_BODY_REGIONS,
  });
}

/**
 * Builds the 18-zone bodyMask table scaled cleanly to `bodyProfile`, preserving
 * permanent protection flags on HEAD, NECK, HAND_L, and HAND_R.
 */
export function buildScaledBodyMask(bodyProfileInput = null) {
  const profile = bodyProfileInput && bodyProfileInput.scales
    ? bodyProfileInput
    : resolveBodyProfile(bodyProfileInput || {});
  const s = profile.scales;
  const lm = computeScaledLandmarks(profile);
  const ref = STANDARD_HUMANOID_LANDMARKS;

  const mapY = (y) => {
    if (y <= ref.crotchY) return round4(y * s.legY);
    if (y <= ref.clavicleY) return round4(lm.crotchY + (y - ref.crotchY) * s.torsoY);
    if (y <= ref.chinY) {
      const u = (y - ref.clavicleY) / Math.max(1e-6, ref.chinY - ref.clavicleY);
      return round4(lm.clavicleY + u * (lm.chinY - lm.clavicleY));
    }
    return round4(lm.chinY + (y - ref.chinY) * s.headY);
  };

  const scaleXForRegion = (id) => {
    if (id === 'HEAD') return s.headXZ;
    if (id === 'NECK') return s.neckXZ;
    if (id === 'THIGH_L' || id === 'THIGH_R' || id === 'SHIN_L' || id === 'SHIN_R' || id === 'FOOT_L' || id === 'FOOT_R' || id === 'PELVIS') {
      return s.hipX;
    }
    if (id === 'ABDOMEN') return s.waistX;
    return s.shoulderX;
  };

  const mask = {};
  for (const reg of rigProfilesData.bodyMaskRegions.regions) {
    const sx = scaleXForRegion(reg.id);
    const sz = reg.id === 'HEAD' ? s.headXZ : reg.id === 'NECK' ? s.neckXZ : s.depthZ;
    const min = [
      round4(reg.boundsM.min[0] * sx),
      mapY(reg.boundsM.min[1]),
      round4(reg.boundsM.min[2] * sz),
    ];
    const max = [
      round4(reg.boundsM.max[0] * sx),
      mapY(reg.boundsM.max[1]),
      round4(reg.boundsM.max[2] * sz),
    ];
    mask[reg.id] = {
      id: reg.id,
      index: reg.index,
      bone: reg.bone,
      protected: PROTECTED_BODY_REGIONS.includes(reg.id),
      bounds: { min, max },
      adjacent: [...reg.adjacent],
    };
  }
  return deepFreeze(mask);
}

/**
 * Classifies a meter-space point `(xM, yM, zM)` into one of the 18 canonical body regions.
 */
export function classifyPointToBodyRegion(xM, yM, zM, bodyCageOrProfile = null) {
  const mask = bodyCageOrProfile && bodyCageOrProfile.bodyMask
    ? bodyCageOrProfile.bodyMask
    : buildScaledBodyMask(bodyCageOrProfile);

  // Check permanently protected regions first for unambiguous head/neck/hand boundaries
  const priorityOrder = [
    'HEAD',
    'NECK',
    'HAND_L',
    'HAND_R',
    ...CULLABLE_BODY_REGIONS,
  ];

  for (const id of priorityOrder) {
    const reg = mask[id];
    if (!reg) continue;
    const { min, max } = reg.bounds;
    if (xM >= min[0] && xM <= max[0] && yM >= min[1] && yM <= max[1] && zM >= min[2] && zM <= max[2]) {
      if (id === 'CHEST' && zM < -0.01) return 'BACK';
      return id;
    }
  }

  // Fallback to nearest region centroid
  let bestId = 'CHEST';
  let bestDistSq = Infinity;
  for (const id of CANONICAL_BODY_REGION_IDS) {
    const { min, max } = mask[id].bounds;
    const cx = (min[0] + max[0]) * 0.5;
    const cy = (min[1] + max[1]) * 0.5;
    const cz = (min[2] + max[2]) * 0.5;
    const d2 = (xM - cx) ** 2 + (yM - cy) ** 2 + (zM - cz) ** 2;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestId = id;
    }
  }
  return bestId;
}

/**
 * Builds the frozen 20+5 bone skeleton bind offsets scaled for `bodyProfile` with exact
 * pivot determinism (zero uncontrolled drift across builds).
 */
export function buildScaledSkeletonBind(bodyProfileInput = null) {
  const profile = bodyProfileInput && bodyProfileInput.scales
    ? bodyProfileInput
    : resolveBodyProfile(bodyProfileInput || {});
  const s = profile.scales;
  const bones = {};

  for (const b of [...CANONICAL_BODY_BONES, ...CANONICAL_FACIAL_BONES]) {
    let sx = 1.0;
    let sy = 1.0;
    let sz = 1.0;
    if (b.id === 'pelvis') {
      sy = s.legY;
    } else if (b.id === 'spine' || b.id === 'chest' || b.id === 'neck') {
      sy = s.torsoY;
      sz = s.depthZ;
    } else if (b.id === 'head') {
      sy = s.neckY;
      sz = s.headXZ;
    } else if (b.group === 'facial') {
      sx = s.headXZ;
      sy = s.headY;
      sz = s.headXZ;
    } else if (b.id === 'shoulder.L' || b.id === 'shoulder.R') {
      sx = s.shoulderX;
      sy = s.torsoY;
      sz = s.depthZ;
    } else if (b.group === 'arm_L' || b.group === 'arm_R') {
      sx = s.armLength;
      sy = s.armLength;
      sz = s.armLength;
    } else if (b.group === 'leg_L' || b.group === 'leg_R') {
      sx = s.hipX;
      sy = s.legY;
      sz = s.depthZ;
    }

    bones[b.id] = {
      parent: b.parent,
      group: b.group,
      protectedPivot: b.protectedPivot,
      pos: [
        round5(b.restPosM[0] * sx),
        round5(b.restPosM[1] * sy),
        round5(b.restPosM[2] * sz),
      ],
    };
  }

  return deepFreeze(bones);
}

/**
 * Builds the 9 canonical base sockets and 8 pure-data head/face extension anchors.
 */
export function buildScaledSocketsAndAnchors(bodyProfileInput = null) {
  const profile = bodyProfileInput && bodyProfileInput.scales
    ? bodyProfileInput
    : resolveBodyProfile(bodyProfileInput || {});
  const s = profile.scales;

  const scaleSocketPos = (sock) => {
    let sx = 1.0;
    let sy = 1.0;
    let sz = 1.0;
    if (sock.bone === 'head' || sock.bone === 'jaw') {
      sx = s.headXZ;
      sy = s.headY;
      sz = s.headXZ;
    } else if (sock.bone === 'pelvis') {
      sx = s.hipX;
      sy = s.torsoY;
      sz = s.depthZ;
    } else if (sock.bone === 'chest' || sock.bone === 'spine') {
      sx = s.shoulderX;
      sy = s.torsoY;
      sz = s.depthZ;
    } else if (sock.bone === 'hand.L' || sock.bone === 'hand.R') {
      sx = s.armLength;
      sy = s.armLength;
      sz = s.armLength;
    }
    return [
      round5(sock.pos[0] * sx),
      round5(sock.pos[1] * sy),
      round5(sock.pos[2] * sz),
    ];
  };

  const baseSockets = {};
  for (const sock of CANONICAL_BASE_SOCKETS) {
    baseSockets[sock.id] = {
      id: sock.id,
      bone: sock.bone,
      pos: scaleSocketPos(sock),
      rot: [...sock.rot],
      inheritScale: sock.inheritScale,
    };
  }

  const extensionAnchors = {};
  for (const ext of CANONICAL_EXTENSION_ANCHORS) {
    extensionAnchors[ext.id] = {
      id: ext.id,
      bone: ext.bone,
      pos: scaleSocketPos(ext),
      rot: [...ext.rot],
      inheritScale: ext.inheritScale,
      pureDataExtension: true,
    };
  }

  return deepFreeze({ baseSockets, extensionAnchors });
}

/**
 * Builds the complete pure-data HumanoidBodyCage (RestBody contract per Astra Plan Section 16.2):
 * skeleton bind, 9+8 sockets, 18-zone protected bodyMask, 4 concentric garment shell cages,
 * torso/limb sample rings, collision capsules, and seam rings.
 */
export function buildBodyCage(bodyProfileInput = {}) {
  const bodyProfile = bodyProfileInput && bodyProfileInput.scales
    ? bodyProfileInput
    : resolveBodyProfile(bodyProfileInput);
  const landmarks = computeScaledLandmarks(bodyProfile);
  const skeletonBind = buildScaledSkeletonBind(bodyProfile);
  const { baseSockets, extensionAnchors } = buildScaledSocketsAndAnchors(bodyProfile);
  const bodyMask = buildScaledBodyMask(bodyProfile);

  // Sample 9 torso height stations across [crotchY..clavicleY] for all 4 concentric shell layers
  const torsoSampleHeights = [];
  const stationCount = 9;
  for (let i = 0; i < stationCount; i += 1) {
    const t = i / (stationCount - 1);
    const yM = round4(landmarks.crotchY + (landmarks.clavicleY - landmarks.crotchY) * t);
    const base = sampleTorsoProfile(yM, bodyProfile);
    if (!base) continue;
    torsoSampleHeights.push({
      t: round4(t),
      yM,
      base,
      layers: {
        L1: sampleConcentricGarmentShell(yM, 1, bodyProfile),
        L2: sampleConcentricGarmentShell(yM, 2, bodyProfile),
        L3: sampleConcentricGarmentShell(yM, 3, bodyProfile),
        L4: sampleConcentricGarmentShell(yM, 4, bodyProfile),
      },
    });
  }

  const s = bodyProfile.scales;
  const chestProf = sampleTorsoProfile(landmarks.chestPeakY, bodyProfile);
  const waistProf = sampleTorsoProfile(landmarks.waistY, bodyProfile);
  const pelvisProf = sampleTorsoProfile(landmarks.pelvisY, bodyProfile);

  const collisionCapsules = {
    pelvis: {
      bone: 'pelvis',
      p0: [0, landmarks.crotchY, pelvisProf ? pelvisProf.cz : 0],
      p1: [0, landmarks.waistY, waistProf ? waistProf.cz : 0],
      radiusM: round4(pelvisProf ? Math.max(pelvisProf.rx, pelvisProf.rzB) : 0.16),
    },
    chest: {
      bone: 'chest',
      p0: [0, landmarks.waistY, waistProf ? waistProf.cz : 0],
      p1: [0, landmarks.shoulderY, chestProf ? chestProf.cz : -0.01],
      radiusM: round4(chestProf ? Math.max(chestProf.rx, chestProf.rzF) : 0.19),
    },
    upper_back: {
      bone: 'chest',
      p0: [0, landmarks.waistY + 0.04 * s.torsoY, -0.06 * s.depthZ],
      p1: [0, landmarks.clavicleY - 0.03 * s.torsoY, -0.08 * s.depthZ],
      radiusM: round4(chestProf ? chestProf.rzB : 0.14),
    },
    neck: {
      bone: 'neck',
      p0: [0, landmarks.neckBaseY, -0.012 * s.depthZ],
      p1: [0, landmarks.chinY, 0.002 * s.depthZ],
      radiusM: round4(0.058 * s.neckXZ),
    },
    head: {
      bone: 'head',
      p0: [0, landmarks.chinY + 0.04 * s.headY, 0],
      p1: [0, landmarks.headCrownY - 0.03 * s.headY, -0.006 * s.headXZ],
      radiusM: round4(0.104 * s.headXZ),
    },
    'shoulder.L': {
      bone: 'shoulder.L',
      p0: [-landmarks.arm.shoulder[0], landmarks.arm.shoulder[1], landmarks.arm.shoulder[2]],
      p1: [-landmarks.arm.midUpper[0], landmarks.arm.midUpper[1], landmarks.arm.midUpper[2]],
      radiusM: round4(0.056 * s.muscle),
    },
    'shoulder.R': {
      bone: 'shoulder.R',
      p0: [landmarks.arm.shoulder[0], landmarks.arm.shoulder[1], landmarks.arm.shoulder[2]],
      p1: [landmarks.arm.midUpper[0], landmarks.arm.midUpper[1], landmarks.arm.midUpper[2]],
      radiusM: round4(0.056 * s.muscle),
    },
    'thigh.L': {
      bone: 'thigh.L',
      p0: [-landmarks.leg.hip[0], landmarks.leg.hip[1], landmarks.leg.hip[2]],
      p1: [-landmarks.leg.knee[0], landmarks.leg.knee[1], landmarks.leg.knee[2]],
      radiusM: round4(0.082 * s.hipX),
    },
    'thigh.R': {
      bone: 'thigh.R',
      p0: [landmarks.leg.hip[0], landmarks.leg.hip[1], landmarks.leg.hip[2]],
      p1: [landmarks.leg.knee[0], landmarks.leg.knee[1], landmarks.leg.knee[2]],
      radiusM: round4(0.082 * s.hipX),
    },
  };

  const seamRings = {
    neckSeamRing: {
      yM: landmarks.chinY,
      centerZ: round5(0.002 * s.headXZ),
      radiusXM: round5(0.055 * s.neckXZ),
      radiusZM: round5(0.054 * s.neckXZ),
      radiusM: round5(0.055 * s.neckXZ),
    },
    waistSeamRing: {
      yM: landmarks.waistY,
      centerZ: waistProf ? waistProf.cz : 0.008,
      radiusXM: waistProf ? waistProf.rx : 0.148,
      radiusZM: waistProf ? round5((waistProf.rzF + waistProf.rzB) * 0.5) : 0.108,
    },
    wristSeamL: {
      center: [-landmarks.arm.wrist[0], landmarks.arm.wrist[1], landmarks.arm.wrist[2]],
      radiusM: round5(0.031 * s.muscle),
    },
    wristSeamR: {
      center: [landmarks.arm.wrist[0], landmarks.arm.wrist[1], landmarks.arm.wrist[2]],
      radiusM: round5(0.031 * s.muscle),
    },
    ankleSeamL: {
      center: [-landmarks.leg.ankle[0], landmarks.leg.ankle[1], landmarks.leg.ankle[2]],
      radiusM: round5(0.044 * s.hipX),
    },
    ankleSeamR: {
      center: [landmarks.leg.ankle[0], landmarks.leg.ankle[1], landmarks.leg.ankle[2]],
      radiusM: round5(0.044 * s.hipX),
    },
  };

  return deepFreeze({
    schemaVersion: 2,
    rigVersion: RIG_VERSION,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    bodyProfile,
    landmarks,
    skeletonBind,
    sockets: baseSockets,
    extensionAnchors,
    bodyMask,
    protectedRegions: PROTECTED_BODY_REGIONS,
    shellLayers: CONCENTRIC_SHELL_LAYERS,
    torsoRings: torsoSampleHeights,
    collisionCapsules,
    seamRings,
    fitInvariants: { ...rigProfilesData.fitInvariants },
  });
}

// ============================================================================
// Linear-Space Per-Instance Palette Isolation (Astra Plan Section 12.3)
// ============================================================================

export function srgbChannelToLinear(c) {
  const x = clamp(c, 0, 1);
  return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
}

export function linearChannelToSrgb(c) {
  const x = clamp(c, 0, 1);
  return x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
}

export function normalizeHexNumber(hexOrStr, fallback = 0xdca57c) {
  if (typeof hexOrStr === 'number' && Number.isFinite(hexOrStr)) {
    return (hexOrStr >>> 0) & 0x00ffffff;
  }
  if (typeof hexOrStr === 'string') {
    const clean = hexOrStr.trim().replace(/^#|^0x/i, '');
    if (/^[0-9a-f]{6}$/i.test(clean)) {
      return parseInt(clean, 16) >>> 0;
    }
  }
  return (fallback >>> 0) & 0x00ffffff;
}

export function hexNumberToString(hexNum) {
  return `#${((hexNum >>> 0) & 0x00ffffff).toString(16).padStart(6, '0')}`;
}

export function blendLinearHex(hexA, hexB, t) {
  const a = normalizeHexNumber(hexA);
  const b = normalizeHexNumber(hexB);
  const k = clamp(t, 0, 1);
  const lr = srgbChannelToLinear(((a >>> 16) & 0xff) / 255) * (1 - k) + srgbChannelToLinear(((b >>> 16) & 0xff) / 255) * k;
  const lg = srgbChannelToLinear(((a >>> 8) & 0xff) / 255) * (1 - k) + srgbChannelToLinear(((b >>> 8) & 0xff) / 255) * k;
  const lb = srgbChannelToLinear((a & 0xff) / 255) * (1 - k) + srgbChannelToLinear((b & 0xff) / 255) * k;
  const r = Math.round(linearChannelToSrgb(lr) * 255);
  const g = Math.round(linearChannelToSrgb(lg) * 255);
  const bl = Math.round(linearChannelToSrgb(lb) * 255);
  return ((r << 16) | (g << 8) | bl) >>> 0;
}

export function scaleLinearHex(hex, gain) {
  const a = normalizeHexNumber(hex);
  const lr = srgbChannelToLinear(((a >>> 16) & 0xff) / 255) * gain;
  const lg = srgbChannelToLinear(((a >>> 8) & 0xff) / 255) * gain;
  const lb = srgbChannelToLinear((a & 0xff) / 255) * gain;
  const r = Math.round(linearChannelToSrgb(lr) * 255);
  const g = Math.round(linearChannelToSrgb(lg) * 255);
  const bl = Math.round(linearChannelToSrgb(lb) * 255);
  return ((r << 16) | (g << 8) | bl) >>> 0;
}

/**
 * Computes a freshly allocated, frozen 15-channel per-instance palette block
 * (`C_final = C_palette * C_localDetail * AO`) so changing colors on one character
 * can never pollute any other actor instance.
 */
export function createPerInstancePaletteChannels(overrides = {}) {
  const skinBase = normalizeHexNumber(overrides.skinToneHex ?? overrides.skin_base, 0xdca57c);
  const hairBase = normalizeHexNumber(overrides.hairColorHex ?? overrides.hair_base, 0x201916);
  const irisBase = normalizeHexNumber(overrides.eyeIrisHex ?? overrides.iris_bright, 0xa16220);
  const browBase = normalizeHexNumber(overrides.eyebrowColorHex ?? overrides.brow, hairBase);
  const beardBase = normalizeHexNumber(overrides.beardColorHex ?? overrides.beard, hairBase);
  const tattooBase = normalizeHexNumber(overrides.tattooHex ?? overrides.tattoo, 0x2d4c68);
  const scarBase = normalizeHexNumber(overrides.scarHex ?? overrides.scar, blendLinearHex(skinBase, 0x8f5446, 0.42));
  const fabricPrimary = normalizeHexNumber(overrides.fabricPrimaryHex ?? overrides.fabric_primary, 0xc8b99e);
  const fabricTrim = normalizeHexNumber(overrides.fabricTrimHex ?? overrides.fabric_trim, 0x825e3c);
  const leather = normalizeHexNumber(overrides.leatherHex ?? overrides.leather, 0x52341e);
  const metal = normalizeHexNumber(overrides.metalHex ?? overrides.metal, 0xdfa840);

  return Object.freeze({
    skin_base: hexNumberToString(skinBase),
    skin_warm: hexNumberToString(normalizeHexNumber(overrides.skin_warm, scaleLinearHex(skinBase, 0.80))),
    skin_shadow: hexNumberToString(normalizeHexNumber(overrides.skin_shadow, scaleLinearHex(skinBase, 0.58))),
    hair_base: hexNumberToString(hairBase),
    hair_highlight: hexNumberToString(normalizeHexNumber(overrides.hair_highlight, scaleLinearHex(hairBase, 1.85))),
    iris_dark: hexNumberToString(normalizeHexNumber(overrides.iris_dark, scaleLinearHex(irisBase, 0.48))),
    iris_bright: hexNumberToString(irisBase),
    brow: hexNumberToString(browBase),
    beard: hexNumberToString(beardBase),
    tattoo: hexNumberToString(tattooBase),
    scar: hexNumberToString(scarBase),
    fabric_primary: hexNumberToString(fabricPrimary),
    fabric_trim: hexNumberToString(fabricTrim),
    leather: hexNumberToString(leather),
    metal: hexNumberToString(metal),
  });
}
