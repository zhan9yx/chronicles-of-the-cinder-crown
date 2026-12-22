/**
 * @file src/core/creature_motion/GaitLibrary.js
 * WP-AC10: True 4-hoof quadruped & biped locomotion kinematics aligned 100% with
 * `data/motion_library/v2/rig_topologies.json` (`{ fore: +1, hind: -1 }`) and
 * `data/motion_library/v2/gait_profiles.json`.
 *
 * Pure engine-neutral module (zero `three` imports). Mirrors
 * `rust/seed_core/src/motion_v2/gait.rs` formula-for-formula so JS and Rust
 * agree within <= 0.5 deg and <= 1 mm.
 */

import gaitProfilesDoc from '../../../data/motion_library/v2/gait_profiles.json' with { type: 'json' };
import {
  GRAVITY_MPS2,
  PRESENTATION_MODES,
  createStrideClock,
  strideIncrement,
} from './StrideClock.js';

const TAU = 2 * Math.PI;
const DEG2RAD = Math.PI / 180;

export const GAIT_PROFILES = Object.freeze(gaitProfilesDoc);

/**
 * Authoritative quadruped lower-joint bendSign polarity from `rig_topologies.json`:
 * - Foreleg carpus (`FL`, `FR`): `+1` (`poleLocal = [0, 0, +1]`, `rx >= 0`, folds backward under chest).
 * - Hindleg hock (`BL`, `BR`): `-1` (`poleLocal = [0, 0, -1]`, `rx <= 0`, folds forward toward belly).
 */
export const QUADRUPED_BEND_SIGN = Object.freeze({
  FL: 1,
  FR: 1,
  BL: -1,
  BR: -1,
});

const VALID_LEGACY_PRESETS = new Set(['ungulate', 'canid', 'plantigrade', 'heavy', 'arachnid', 'amphibian']);
const QUADRUPED_CONTACTS = new Set(['FL', 'FR', 'BL', 'BR']);
const QUADRUPED_TOPOLOGIES = new Set(['equine', 'ruminant', 'canid_felid', 'swine_bear', 'winged_drake']);

const PROFILE_BY_ID = new Map();
const PROFILE_BY_ALIAS = new Map();
for (const profile of gaitProfilesDoc.speciesProfiles) {
  const idLower = profile.id.toLowerCase();
  PROFILE_BY_ID.set(idLower, profile);
  PROFILE_BY_ALIAS.set(idLower, profile);
  for (const alias of profile.aliases ?? []) {
    PROFILE_BY_ALIAS.set(String(alias).toLowerCase(), profile);
  }
}

const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const ease = (x) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

/** Shortest signed circular distance between two normalized phases in [0, 1). */
export function circularPhaseDistance(a, b) {
  const d = ((b - a) % 1 + 1) % 1;
  return Math.min(d, 1 - d);
}

/** Interpolate along the shortest circular arc between normalized phases `a` and `b`. */
export function circularPhaseMix(a, b, t) {
  const delta = b - a;
  const shortest = delta - Math.round(delta);
  const raw = a + shortest * clamp(t, 0, 1);
  return raw - Math.floor(raw);
}

/**
 * Resolve canonical `bendSign` strictly obeying `rig_topologies.json`:
 * - Quadruped `FL`/`FR`: `+1`
 * - Quadruped `BL`/`BR`: `-1`
 * - Avian `L`/`R`: `-1`
 * - Humanoid `L`/`R`: `+1`
 */
export function canonicalBendSign(topologyOrPreset, contactId) {
  const key = String(topologyOrPreset ?? '').toLowerCase();
  if (QUADRUPED_CONTACTS.has(contactId)) {
    return QUADRUPED_BEND_SIGN[contactId];
  }
  if (key === 'avian' || key === 'digitigrade_biped') {
    if (contactId === 'L' || contactId === 'R') return -1;
  }
  if (key === 'humanoid') {
    if (contactId === 'L' || contactId === 'R') return 1;
  }
  throw new TypeError(`Invalid contact '${contactId}' for topology/preset '${topologyOrPreset}'`);
}

/**
 * Resolve a species locomotion profile from `data/motion_library/v2/gait_profiles.json`.
 */
export function resolveSpeciesGaitProfile({
  species = null,
  profileId = null,
  topology = null,
  preset = null,
} = {}) {
  for (const candidate of [species, profileId]) {
    if (typeof candidate === 'string' && candidate.trim()) {
      const found = PROFILE_BY_ALIAS.get(candidate.trim().toLowerCase());
      if (found) return found;
    }
  }
  if (typeof topology === 'string' && topology.trim()) {
    const topoKey = topology.trim().toLowerCase();
    const mapped = gaitProfilesDoc.topologyDefaultProfile[topoKey];
    if (mapped && PROFILE_BY_ID.has(mapped)) return PROFILE_BY_ID.get(mapped);
  }
  if (typeof preset === 'string' && preset.trim()) {
    const presetKey = preset.trim().toLowerCase();
    const mapped =
      gaitProfilesDoc.legacyPresetDefaultProfile[presetKey] ??
      (presetKey === 'amphibian' ? 'canid' : presetKey === 'arachnid' ? 'swine_bear' : null);
    if (mapped && PROFILE_BY_ID.has(mapped)) return PROFILE_BY_ID.get(mapped);
  }
  return PROFILE_BY_ID.get('horse');
}

function resolveGaitSpec(profile, requestedGait) {
  const key = String(requestedGait ?? 'walk').toLowerCase();
  if (Object.hasOwn(profile.gaits, key)) return profile.gaits[key];
  const isQuad = QUADRUPED_TOPOLOGIES.has(profile.topology);
  if (isQuad) {
    if (key === 'run' || key === 'bound' || key === 'canter') {
      return profile.gaits.gallop ?? profile.gaits.walk;
    }
    return profile.gaits.walk;
  }
  if (key === 'trot' || key === 'canter' || key === 'gallop' || key === 'bound') {
    return profile.gaits.run ?? profile.gaits.walk;
  }
  return profile.gaits.walk;
}

function blendedTouchdown(spec, contactId, leadBlend) {
  const r = spec.phaseOffsetsRightLead[contactId];
  const l = spec.phaseOffsetsLeftLead[contactId];
  if (r === undefined || l === undefined) {
    throw new TypeError(`Missing phase offset for contact '${contactId}'`);
  }
  return circularPhaseMix(r, l, leadBlend);
}

function footfall(phase, start, duty) {
  const q = phase - start - Math.floor(phase - start);
  const stance = q < duty;
  const weight = stance ? ease(Math.min(q, duty - q) / 0.075) : 0;
  const u = stance ? q / duty : (q - duty) / (1 - duty);
  // Swing returns along a cubic with continuous velocity at toe-off and touchdown.
  const arc = stance ? 2 * u - 1 : 1 + (2 * ((1 - duty) * u - ease(u))) / duty;
  return {
    localPhase: q,
    stance,
    weight,
    arc,
    flex: stance ? 0 : Math.sin(Math.PI * u),
    sinceLift: q - duty,
    untilLand: 1 - q,
  };
}

/**
 * Precompute non-horizontal terrain compensation (uphill, downhill, side-slope).
 * Mirrors `SlopeCompensation::compute` in `rust/seed_core/src/motion_v2/gait.rs`.
 */
export function computeSlopeCompensation(profile, slope = null) {
  const rawN = slope?.groundNormalLocal ?? slope?.normal ?? [0, 1, 0];
  if (
    !Array.isArray(rawN) ||
    rawN.length !== 3 ||
    !rawN.every(Number.isFinite)
  ) {
    throw new TypeError('Invalid slope groundNormalLocal');
  }
  const len = Math.hypot(rawN[0], rawN[1], rawN[2]);
  if (len < 1e-6 || rawN[1] <= 0.1) {
    throw new RangeError('Slope normal must point upward with non-zero length');
  }
  const unit = [rawN[0] / len, rawN[1] / len, rawN[2] / len];
  const tuning = profile.slopeTuning;
  const maxRad = tuning.maxWalkableSlopeDeg * DEG2RAD;
  const slopePitchRad = clamp(Math.atan2(-unit[2], unit[1]), -maxRad, maxRad);
  const slopeRollRad = clamp(Math.atan2(-unit[0], unit[1]), -maxRad, maxRad);

  const pelvisPitchOffsetRad = -slopePitchRad * tuning.pitchAlignmentGain;
  const pelvisRollOffsetRad = slopeRollRad * tuning.rollAlignmentGain;

  const uphill = Math.sin(Math.max(0, slopePitchRad));
  const downhill = Math.sin(Math.max(0, -slopePitchRad));
  const strideLengthScale = clamp(
    1 - tuning.uphillStrideCompression * uphill - tuning.downhillStrideCompression * downhill,
    0.65,
    1.0
  );

  const ny = Math.max(0.35, unit[1]);
  const pitchGap = Math.max(
    0,
    profile.wheelbaseHalfM * (Math.abs(-unit[2] / ny) - Math.sin(Math.abs(pelvisPitchOffsetRad)))
  );
  const rollGap = Math.max(
    0,
    profile.stanceHalfWidthM * (Math.abs(-unit[0] / ny) - Math.sin(Math.abs(pelvisRollOffsetRad)))
  );
  const maxDrop = profile.legLengthM * 0.28;
  const pelvisSlopeDropM = Math.min(maxDrop, pitchGap + rollGap);

  return {
    slopePitchRad,
    slopeRollRad,
    pelvisPitchOffsetRad,
    pelvisRollOffsetRad,
    strideLengthScale,
    pelvisSlopeDropM,
    normalLocal: unit,
    groundYOffset(localX, localZ) {
      return -(unit[0] * localX + unit[2] * localZ) / ny;
    },
  };
}

/**
 * Right-handed Euler XYZ to unit local quaternion `[x, y, z, w]` (`q_x * q_y * q_z`),
 * matching `rust/seed_core/src/motion_v2/gait.rs` (`euler_xyz_to_quat`).
 */
export function eulerXyzToQuaternion(rx, ry, rz) {
  const sx = Math.sin(0.5 * rx);
  const cx = Math.cos(0.5 * rx);
  const sy = Math.sin(0.5 * ry);
  const cy = Math.cos(0.5 * ry);
  const sz = Math.sin(0.5 * rz);
  const cz = Math.cos(0.5 * rz);

  const x = sx * cy * cz + cx * sy * sz;
  const y = cx * sy * cz - sx * cy * sz;
  const z = cx * cy * sz + sx * sy * cz;
  const w = cx * cy * cz - sx * sy * sz;
  const norm = Math.hypot(x, y, z, w);
  if (norm <= 1e-12) return [0, 0, 0, 1];
  return [x / norm, y / norm, z / norm, w / norm];
}

function canonicalLimbBoneNames(topology, contactId, embeddedSole) {
  if (topology === 'humanoid') {
    const side = contactId === 'L' ? 'L' : 'R';
    return [`thigh.${side}`, `shin.${side}`, embeddedSole ? null : `foot.${side}`];
  }
  return [
    `leg_${contactId}_upper`,
    `leg_${contactId}_lower`,
    embeddedSole ? null : `foot_${contactId}`,
  ];
}

/**
 * Authoritative Motion v2 gait pose evaluator mirroring `evaluate_gait_sample` in Rust.
 */
export function evaluateGaitSample(profile, input = {}) {
  const {
    gait = 'walk',
    previousGait = null,
    gaitBlend = 1,
    phase = 0,
    speedMps = 0,
    strideLengthM = null,
    legLengthM = null,
    bodyHeightM = null,
    lead = 'R',
    leadBlend = null,
    driveOverride = null,
    slope = null,
    embeddedSole = false,
  } = input;

  if (!Number.isFinite(phase) || phase < 0 || phase > 1 || !Number.isFinite(speedMps)) {
    throw new RangeError('Invalid gait phase or speed');
  }
  if (lead !== 'L' && lead !== 'R') {
    throw new TypeError('Invalid lead (expected L or R)');
  }
  if (strideLengthM != null && (!Number.isFinite(strideLengthM) || strideLengthM <= 0)) {
    throw new RangeError('Invalid strideLengthM');
  }
  if (legLengthM != null && (!Number.isFinite(legLengthM) || legLengthM <= 0)) {
    throw new RangeError('Invalid legLengthM');
  }
  if (bodyHeightM != null && (!Number.isFinite(bodyHeightM) || bodyHeightM <= 0)) {
    throw new RangeError('Invalid bodyHeightM');
  }

  const curSpec = resolveGaitSpec(profile, gait);
  const prevSpec = previousGait ? resolveGaitSpec(profile, previousGait) : curSpec;
  const gBlend = clamp(gaitBlend, 0, 1);
  const lBlend = clamp(leadBlend ?? (lead === 'L' ? 1 : 0), 0, 1);

  const slopeComp = computeSlopeCompensation(profile, slope);
  const effHeightM = bodyHeightM ?? profile.bodyHeightM;
  const legM = legLengthM ?? profile.legLengthM;
  const baseStrideM =
    strideLengthM ?? mix(prevSpec.strideLengthM, curSpec.strideLengthM, gBlend);
  const effectiveStrideLengthM = Math.max(0.05, baseStrideM * slopeComp.strideLengthScale);

  const duty = mix(prevSpec.dutyFactor, curSpec.dutyFactor, gBlend);
  const tuckGain = mix(prevSpec.tuckGain, curSpec.tuckGain, gBlend);
  const foreTuckScale = mix(prevSpec.foreTuckScale, curSpec.foreTuckScale, gBlend);
  const hindTuckScale = mix(prevSpec.hindTuckScale, curSpec.hindTuckScale, gBlend);
  const spineFlexRad = mix(prevSpec.spineFlexRad, curSpec.spineFlexRad, gBlend);
  const spineWaveOffset = mix(prevSpec.spineWavePhaseOffset, curSpec.spineWavePhaseOffset, gBlend);
  const lateralTransferRad = mix(prevSpec.lateralTransferRad, curSpec.lateralTransferRad, gBlend);
  const pelvisRollRad = mix(prevSpec.pelvisRollRad, curSpec.pelvisRollRad, gBlend);
  const swingClearanceM = mix(prevSpec.swingClearanceM, curSpec.swingClearanceM, gBlend);
  const stanceDipRatio = mix(prevSpec.stanceDipHeightRatio, curSpec.stanceDipHeightRatio, gBlend);
  const suspensionLiftScale = mix(
    prevSpec.suspensionLiftScale,
    curSpec.suspensionLiftScale,
    gBlend
  );

  const frequency = Math.abs(speedMps) / effectiveStrideLengthM;
  const drive =
    driveOverride != null ? clamp(driveOverride, 0, 1) : frequency > 0 ? ease(frequency / 0.6) : 0;
  const moving = drive > 1e-6;
  const directionSign = speedMps < -1e-9 ? -1 : 1;
  const isQuadruped = QUADRUPED_TOPOLOGIES.has(profile.topology);

  const rotationsEulerRad = {};
  const feet = [];
  let minSinceLift = 1;
  let minUntilLand = 1;
  let totalLoad = 0;

  for (const contactId of profile.contacts) {
    const bendSign = canonicalBendSign(profile.topology, contactId);
    const flexRange = contactId.startsWith('F')
      ? profile.flexionLimits.fore
      : profile.flexionLimits.hind;

    const prevStart = blendedTouchdown(prevSpec, contactId, lBlend);
    const curStart = blendedTouchdown(curSpec, contactId, lBlend);
    const start = circularPhaseMix(prevStart, curStart, gBlend);

    const ff = footfall(phase, start, duty);
    minSinceLift = Math.min(minSinceLift, ff.sinceLift);
    minUntilLand = Math.min(minUntilLand, ff.untilLand);

    const stance = !moving || ff.stance;
    const weight = moving ? ff.weight : 1;
    totalLoad += weight;

    const isFore = contactId.startsWith('F');
    const isLeft = contactId.endsWith('L');
    const sideSign = isLeft ? -1 : 1;
    const pairSign = isQuadruped ? (isFore ? 1 : -1) : 0;

    const hipX = sideSign * profile.stanceHalfWidthM;
    const hipZ = pairSign * profile.wheelbaseHalfM;
    const halfStanceSpan = 0.5 * effectiveStrideLengthM * duty * drive;
    const footZ = hipZ - directionSign * halfStanceSpan * ff.arc;
    const groundYOffsetM = slopeComp.groundYOffset(hipX, footZ);
    const footSwingLift = stance ? 0 : drive * swingClearanceM * ff.flex;

    const hipElevFromPelvis =
      hipZ * Math.sin(-slopeComp.pelvisPitchOffsetRad) +
      hipX * Math.sin(slopeComp.pelvisRollOffsetRad);
    const compressionM = slopeComp.pelvisSlopeDropM + groundYOffsetM - hipElevFromPelvis;
    const slopeFlexMag = clamp(compressionM / legM, 0, 0.55) * 1.15;

    const ratio = effectiveStrideLengthM / legM;
    const reach = drive * Math.asin(Math.min(0.52, (ratio * duty) / 2));
    const tuckScale = isFore ? foreTuckScale : hindTuckScale;
    const swingBendMag = drive * tuckGain * ff.flex * tuckScale;
    const bend = clamp(bendSign * (swingBendMag + slopeFlexMag), flexRange[0], flexRange[1]);

    const upperPitch =
      directionSign * reach * ff.arc - 0.49 * bend - slopeComp.pelvisPitchOffsetRad;
    const upperRoll = -0.5 * slopeComp.pelvisRollOffsetRad;
    const upperEulerRad = [upperPitch, 0, upperRoll];
    const lowerEulerRad = [bend, 0, 0];

    const [upperBone, lowerBone, footBone] = canonicalLimbBoneNames(
      profile.topology,
      contactId,
      embeddedSole
    );
    rotationsEulerRad[upperBone] = upperEulerRad;
    rotationsEulerRad[lowerBone] = lowerEulerRad;

    let footEulerRad = null;
    if (footBone) {
      const slopeBlend = profile.slopeTuning.footSlopeNormalBlend * weight;
      const footRx =
        -slopeComp.slopePitchRad * slopeBlend -
        (slopeComp.pelvisPitchOffsetRad + upperPitch + bend);
      const footRz =
        slopeComp.slopeRollRad * slopeBlend - (slopeComp.pelvisRollOffsetRad + upperRoll);
      footEulerRad = [footRx, 0, footRz];
      rotationsEulerRad[footBone] = footEulerRad;
    }

    feet.push({
      contactId,
      upperBone,
      lowerBone,
      footBone,
      bendSign,
      touchdownPhase: start,
      localPhase: ff.localPhase,
      stance,
      weight,
      upperEulerRad,
      lowerEulerRad,
      footEulerRad,
      nominalLocalFootM: [hipX, groundYOffsetM + footSwingLift, footZ],
      swingClearanceM: footSwingLift,
      groundYOffsetM,
    });
  }

  // Restrained sagittal spine pitch wave (guarantees sheep <= 22 deg).
  const wave = Math.cos(TAU * (phase - spineWaveOffset));
  const rawFlexion = drive * spineFlexRad * wave;
  let pelvisGaitRx = -0.55 * rawFlexion;
  let spineGaitRx = 0.35 * rawFlexion;
  let torsoGaitRx = rawFlexion;

  const rawCumSpine = Math.abs(pelvisGaitRx) + Math.abs(spineGaitRx) + Math.abs(torsoGaitRx);
  if (rawCumSpine > profile.maxSpinePitchRad && rawCumSpine > 1e-9) {
    const scale = profile.maxSpinePitchRad / rawCumSpine;
    pelvisGaitRx *= scale;
    spineGaitRx *= scale;
    torsoGaitRx *= scale;
  }
  const cumulativeSpinePitchRad =
    Math.abs(pelvisGaitRx) + Math.abs(spineGaitRx) + Math.abs(torsoGaitRx);

  const transfer = drive * Math.sin(TAU * phase) * lateralTransferRad;
  const roll = drive * Math.sin(TAU * (phase + 0.125)) * pelvisRollRad;

  rotationsEulerRad.pelvis = [
    pelvisGaitRx + slopeComp.pelvisPitchOffsetRad,
    transfer,
    -0.4 * roll + slopeComp.pelvisRollOffsetRad,
  ];
  rotationsEulerRad.spine = [spineGaitRx, -0.35 * transfer, 0.35 * roll];
  const upperTrunkBone = profile.topology === 'humanoid' ? 'chest' : 'torso';
  rotationsEulerRad[upperTrunkBone] = [torsoGaitRx, -transfer, roll];

  const headCounterRx =
    -0.35 * (pelvisGaitRx + spineGaitRx + torsoGaitRx) +
    drive * profile.headInertiaScale * Math.sin(TAU * phase);
  rotationsEulerRad.neck = [0.5 * headCounterRx, 0, 0];
  rotationsEulerRad.head = [0.5 * headCounterRx, 0, 0];

  // Height-normalized vertical pelvis bounce (strictly capped; destroys +0.44m sheep launch bug).
  const inSuspension = moving && minSinceLift > 0 && minUntilLand > 0;
  const rawBallistic = inSuspension
    ? (0.5 * GRAVITY_MPS2 * minSinceLift * minUntilLand * drive * suspensionLiftScale) /
      Math.max(0.6, frequency) ** 2
    : 0;
  const avgLoad = totalLoad / Math.max(1, profile.contacts.length);
  const rawDip = moving
    ? -stanceDipRatio * effHeightM * drive * Math.max(0, avgLoad - 0.5) * 1.4
    : 0;

  const maxTotalBounceM = profile.maxPelvisBounceHeightRatio * effHeightM;
  const maxUpM = maxTotalBounceM * 0.72;
  const maxDownM = maxTotalBounceM * 0.28;
  const pelvisDy =
    Math.min(rawBallistic, maxUpM) + Math.max(rawDip, -maxDownM) - slopeComp.pelvisSlopeDropM;

  return {
    profileId: profile.id,
    topology: profile.topology,
    gait,
    lead,
    phase,
    dutyFactor: duty,
    effectiveStrideLengthM,
    strideFrequencyHz: frequency,
    drive,
    inSuspension,
    pelvisDeltaM: [0, pelvisDy, 0],
    rotationsEulerRad,
    feet,
    cumulativeSpinePitchRad,
    slopeCompensation: slopeComp,
  };
}

/**
 * Stateful per-tick locomotion step combining `createStrideClock`, `evaluateGaitSample`,
 * and real foot-lock tracking across `in_place`, `treadmill`, and `real_move`.
 */
export function stepSpeciesLocomotion(
  profile,
  clock,
  stepInput = {},
  slope = null,
  embeddedSole = false
) {
  const slopeComp = computeSlopeCompensation(profile, slope);
  const isQuadruped = QUADRUPED_TOPOLOGIES.has(profile.topology);
  const currentState = clock.getState();
  const activeSpec = resolveGaitSpec(profile, stepInput.forcedGait ?? currentState.activeGait);
  const rawStrideM =
    Number.isFinite(stepInput.strideLengthM) && stepInput.strideLengthM > 0
      ? stepInput.strideLengthM
      : activeSpec.strideLengthM;
  const slopeAdjustedStrideM = Math.max(0.05, rawStrideM * slopeComp.strideLengthScale);

  const clockOut = clock.step({
    ...stepInput,
    isQuadruped,
    legLengthM: profile.legLengthM,
    strideLengthM: slopeAdjustedStrideM,
  });

  const sample = evaluateGaitSample(profile, {
    gait: clockOut.activeGait,
    previousGait: clockOut.previousGait,
    gaitBlend: clockOut.gaitBlend,
    phase: clockOut.phase,
    speedMps: clockOut.effectiveSpeedMps,
    strideLengthM: rawStrideM,
    legLengthM: profile.legLengthM,
    bodyHeightM: profile.bodyHeightM,
    lead: clockOut.activeLead,
    leadBlend: clockOut.leadBlend,
    driveOverride: clockOut.drive,
    slope,
    embeddedSole,
  });

  const footWorldTargets = {};
  const footLocalTargets = {};
  let maxStanceSlipM = 0;
  const reachSpanM = Math.max(profile.legLengthM * 2.2, sample.effectiveStrideLengthM);
  const mode = stepInput.presentationMode ?? PRESENTATION_MODES.TREADMILL;
  const actorWorldPosM = stepInput.actorWorldPosM ?? [0, 0, 0];
  const actorYawRad = stepInput.actorYawRad ?? 0;

  for (const foot of sample.feet) {
    const lock = clock.updateFootLock({
      contactId: foot.contactId,
      stance: foot.stance,
      nominalLocalM: foot.nominalLocalFootM,
      actorWorldPosM,
      actorYawRad,
      presentationMode: mode,
      maxReachSpanM: reachSpanM,
    });
    if (foot.stance) {
      maxStanceSlipM = Math.max(maxStanceSlipM, lock.slipM);
    }
    footWorldTargets[foot.contactId] = lock.worldTargetM;
    footLocalTargets[foot.contactId] = lock.localTargetM;
  }

  return {
    clock: clockOut,
    sample,
    footWorldTargets,
    footLocalTargets,
    maxStanceSlipM,
  };
}

/**
 * Create a species-tuned `StrideClock` directly from a resolved gait profile.
 */
export function createSpeciesStrideClock(profile, initialLead = 'R') {
  return createStrideClock({
    tuning: profile.clockTuning,
    transitions: profile.froudeTransitions,
    initialLead,
  });
}

/**
 * Legacy-compatible quadruped gait sampler consumed by `FittedMotion.js` and
 * `tests/species-gaits.test.js`, upgraded to enforce:
 * - Unified `rig_topologies.json` polarity (`fore = +1`, `hind = -1`)
 * - Species-calibrated `gait_profiles.json` duty factors, offsets, spine cap & bounce cap
 * - Independent 4-hoof (`FL`, `FR`, `BL`, `BR`) evaluation with zero lockstep
 */
export function sampleGait({
  fit,
  clip,
  phase,
  speedMps,
  strideM,
  legM,
  lead = 'L',
  species = null,
  profileId = null,
  bodyHeightM = null,
  slope = null,
  driveOverride = null,
  leadBlend = null,
}) {
  if (
    !VALID_LEGACY_PRESETS.has(fit?.preset) ||
    !Array.isArray(fit.contacts) ||
    fit.contacts.length !== 4 ||
    !['L', 'R'].includes(lead)
  ) {
    throw new TypeError('Invalid quadruped fit or lead');
  }
  if (![phase, speedMps].every(Number.isFinite) || phase < 0 || phase > 1) {
    throw new RangeError('Invalid gait phase or speed');
  }
  if (legM != null && (!Number.isFinite(legM) || legM <= 0)) {
    throw new RangeError('Invalid gait leg length');
  }

  const profile = resolveSpeciesGaitProfile({
    species: species ?? fit.species ?? null,
    profileId: profileId ?? fit.profileId ?? null,
    preset: fit.preset,
  });

  const frequency = Math.abs(strideIncrement(speedMps, strideM, clip));
  const moving = frequency > 0;
  const clipLower = String(clip).toLowerCase();

  // Dedicated alternating-tetrapod scuttling gait for arched arachnid/insect legs:
  // Horizontal stride via yaw (ry), strictly upward swing lift via roll (sideSign * rz >= 0),
  // and positive femur/tibia arch flex (rx >= 0) so feet never plunge below y=0 or invert knees.
  if (fit.preset === 'arachnid') {
    const drive = driveOverride != null ? clamp(driveOverride, 0, 1) : moving ? ease(frequency / 0.55) : 0;
    const isRun = clipLower === 'run' || clipLower === 'gallop';
    const duty = isRun ? 0.56 : 0.64;
    const rotation = {};
    const feet = [];
    const seen = new Set();
    const phaseMap = { FL: 0.0, BR: 0.0, FR: 0.5, BL: 0.5 };
    for (const contact of fit.contacts) {
      const { id, chain } = contact;
      if (!QUADRUPED_CONTACTS.has(id) || seen.has(id) || !Array.isArray(chain) || chain.length < 2) {
        throw new TypeError('Invalid leg contact');
      }
      seen.add(id);
      const ff = footfall(phase, phaseMap[id], duty);
      const stance = !moving || ff.stance;
      const weight = moving ? ff.weight : 1;
      feet.push({ id, stance, weight });
      const isLeft = id[1] === 'L';
      const sideSign = isLeft ? -1 : 1;
      const yawAmp = (isRun ? 0.28 : 0.20) * drive;
      const liftAmp = (isRun ? 0.26 : 0.18) * drive;
      const archAmp = (isRun ? 0.24 : 0.16) * drive;
      const yaw = sideSign * yawAmp * ff.arc;
      const rollUp = sideSign * liftAmp * Math.max(0, ff.flex);
      const archFlex = archAmp * Math.max(0, ff.flex);
      rotation[chain[0]] = [0, yaw, rollUp];
      rotation[chain[1]] = [archFlex, 0, 0];
      if (chain.length > 2) {
        rotation[chain.at(-1)] = [0, 0, -0.35 * rollUp];
      }
    }
    const sway = drive * 0.04 * Math.sin(TAU * phase);
    const bobRoll = drive * 0.03 * Math.cos(TAU * phase);
    rotation.pelvis = [0, sway, bobRoll];
    rotation.torso = [0, -0.6 * sway, -0.5 * bobRoll];
    return { pose: { mainDelta: [0, 0, 0], rotation }, feet };
  }

  let activeGait = 'walk';
  let previousGait = null;
  let gaitBlend = 1;
  if (clipLower === 'trot' || clipLower === 'trot_diagonal' || clipLower === 'quadruped_trot') {
    activeGait = 'trot';
  } else if (clipLower === 'canter' || clipLower === 'canter_gallop') {
    activeGait = 'canter';
  } else if (
    clipLower === 'gallop' ||
    clipLower === 'quadruped_gallop_transverse' ||
    clipLower === 'quadruped_gallop_rotary' ||
    clipLower === 'rotary_gallop'
  ) {
    activeGait = 'gallop';
  } else if (clipLower === 'bound' || clipLower === 'gallop_bound' || clipLower === 'sheep_bound') {
    activeGait = Object.hasOwn(profile.gaits, 'bound') ? 'bound' : 'gallop';
  } else if (clipLower === 'run') {
    previousGait = 'trot';
    activeGait = 'gallop';
    gaitBlend = ease((frequency - 1.2) / 0.7);
  } else {
    activeGait = 'walk';
  }

  const curSpec = resolveGaitSpec(profile, activeGait);
  const prevSpec = previousGait ? resolveGaitSpec(profile, previousGait) : curSpec;
  const slopeComp = computeSlopeCompensation(profile, slope);
  const effectiveStrideM = Math.max(0.05, strideM * slopeComp.strideLengthScale);
  const duty = mix(prevSpec.dutyFactor, curSpec.dutyFactor, gaitBlend);
  const drive =
    driveOverride != null
      ? clamp(driveOverride, 0, 1)
      : moving
        ? ease(frequency / 0.6)
        : 0;
  const lBlend = clamp(leadBlend ?? (lead === 'L' ? 1 : 0), 0, 1);
  const tuckGain = mix(prevSpec.tuckGain, curSpec.tuckGain, gaitBlend);
  const foreTuckScale = mix(prevSpec.foreTuckScale, curSpec.foreTuckScale, gaitBlend);
  const hindTuckScale = mix(prevSpec.hindTuckScale, curSpec.hindTuckScale, gaitBlend);
  const spineFlexRad = mix(prevSpec.spineFlexRad, curSpec.spineFlexRad, gaitBlend);
  const spineWaveOffset = mix(prevSpec.spineWavePhaseOffset, curSpec.spineWavePhaseOffset, gaitBlend);
  const lateralTransferRad = mix(prevSpec.lateralTransferRad, curSpec.lateralTransferRad, gaitBlend);
  const pelvisRollRad = mix(prevSpec.pelvisRollRad, curSpec.pelvisRollRad, gaitBlend);
  const suspensionLiftScale = mix(
    prevSpec.suspensionLiftScale,
    curSpec.suspensionLiftScale,
    gaitBlend
  );

  const rotation = {};
  const feet = [];
  const seen = new Set();
  let minSinceLift = 1;
  let minUntilLand = 1;
  const effHeightM = bodyHeightM ?? profile.bodyHeightM;
  const slow = activeGait === 'walk';

  for (const contact of fit.contacts) {
    const { id, chain, at } = contact;
    if (!QUADRUPED_CONTACTS.has(id) || seen.has(id) || !Array.isArray(chain) || chain.length < 2) {
      throw new TypeError('Invalid leg contact');
    }
    seen.add(id);

    const prevStart = blendedTouchdown(prevSpec, id, lBlend);
    const curStart = blendedTouchdown(curSpec, id, lBlend);
    const start = circularPhaseMix(prevStart, curStart, gaitBlend);
    const ff = footfall(phase, start, duty);
    minSinceLift = Math.min(minSinceLift, ff.sinceLift);
    minUntilLand = Math.min(minUntilLand, ff.untilLand);

    const stance = !moving || ff.stance;
    const weight = moving ? ff.weight : 1;
    feet.push({ id, stance, weight });

    const span = legM && chain.length > 2 && at ? legM - Math.hypot(...at) : legM;
    const ratio = span > 0 ? effectiveStrideM / span : slow ? 1.2 : 2.15;
    const reach = drive * Math.asin(Math.min(0.52, (ratio * duty) / 2));

    // Strictly enforce unified rig_topologies.json polarity: fore = +1, hind = -1.
    const bendSign = QUADRUPED_BEND_SIGN[id];
    const flexRange = id[0] === 'F' ? profile.flexionLimits.fore : profile.flexionLimits.hind;
    const isLeft = id[1] === 'L';
    const hipX = (isLeft ? -1 : 1) * profile.stanceHalfWidthM;
    const hipZ = (id[0] === 'F' ? 1 : -1) * profile.wheelbaseHalfM;
    const footZ = hipZ - 0.5 * effectiveStrideM * duty * drive * ff.arc;
    const groundYOffset = slopeComp.groundYOffset(hipX, footZ);
    const hipElevFromPelvis =
      hipZ * Math.sin(-slopeComp.pelvisPitchOffsetRad) +
      hipX * Math.sin(slopeComp.pelvisRollOffsetRad);
    const legRef = span > 0 ? span : profile.legLengthM;
    const compressionM = slopeComp.pelvisSlopeDropM + groundYOffset - hipElevFromPelvis;
    const slopeFlexMag = clamp(compressionM / legRef, 0, 0.55) * 1.15;

    const tuckScale = id[0] === 'F' ? Math.min(foreTuckScale, 0.78) : Math.min(hindTuckScale, 0.85);
    const rawBend = bendSign * (drive * tuckGain * ff.flex * tuckScale + slopeFlexMag);
    const maxForeBend = Math.min(flexRange[1], slow ? 0.72 : 0.96);
    const minHindBend = Math.max(flexRange[0], slow ? -0.78 : -1.02);
    const bend = id[0] === 'F' ? clamp(rawBend, Math.max(0, flexRange[0]), maxForeBend) : clamp(rawBend, minHindBend, Math.min(0, flexRange[1]));

    const rawPitch = reach * ff.arc - (id[0] === 'F' ? 0.36 : 0.44) * bend - slopeComp.pelvisPitchOffsetRad;
    // Cap hind-hip backward pitch so proximal thighs never tear open hip/pelvis sockets.
    const pitch = id[0] === 'B' ? clamp(rawPitch, -0.52, 0.44) : clamp(rawPitch, -0.54, 0.48);
    const upperRoll = -0.5 * slopeComp.pelvisRollOffsetRad;
    rotation[chain[0]] = [pitch, 0, upperRoll];
    rotation[chain[1]] = [bend, 0, 0];
    if (chain.length > 2) {
      const slopeBlend = profile.slopeTuning.footSlopeNormalBlend * weight;
      const footRx =
        -slopeComp.slopePitchRad * slopeBlend -
        (slopeComp.pelvisPitchOffsetRad + pitch + bend);
      const footRz =
        slopeComp.slopeRollRad * slopeBlend - (slopeComp.pelvisRollOffsetRad + upperRoll);
      rotation[chain.at(-1)] = [footRx, 0, footRz];
    }
  }

  const wave = Math.cos(TAU * (phase - spineWaveOffset));
  const rawFlexion = drive * spineFlexRad * wave;
  let pelvisGaitRx = -0.55 * rawFlexion;
  let spineGaitRx = 0.35 * rawFlexion;
  let torsoGaitRx = rawFlexion;
  const rawCumSpine = Math.abs(pelvisGaitRx) + Math.abs(spineGaitRx) + Math.abs(torsoGaitRx);
  if (rawCumSpine > profile.maxSpinePitchRad && rawCumSpine > 1e-9) {
    const scale = profile.maxSpinePitchRad / rawCumSpine;
    pelvisGaitRx *= scale;
    spineGaitRx *= scale;
    torsoGaitRx *= scale;
  }

  const transfer = drive * Math.sin(TAU * phase) * lateralTransferRad;
  const roll = drive * Math.sin(TAU * (phase + 0.125)) * pelvisRollRad;
  rotation.pelvis = [
    pelvisGaitRx + slopeComp.pelvisPitchOffsetRad,
    transfer,
    -0.4 * roll + slopeComp.pelvisRollOffsetRad,
  ];
  rotation.spine = [spineGaitRx, -0.35 * transfer, 0.35 * roll];
  rotation.torso = [torsoGaitRx, -transfer, roll];

  const inSuspension = moving && minSinceLift > 0 && minUntilLand > 0;
  const rawLift = inSuspension
    ? (0.5 * GRAVITY_MPS2 * minSinceLift * minUntilLand * drive * suspensionLiftScale) /
      Math.max(0.6, frequency) ** 2
    : 0;
  const maxUpM = Math.min(
    profile.maxPelvisBounceHeightRatio * effHeightM * 0.72,
    fit.preset === 'heavy' ? 0.055 : 0.14
  );
  const lift = Math.min(rawLift, maxUpM) - slopeComp.pelvisSlopeDropM;

  return { pose: { mainDelta: [0, lift, 0], rotation }, feet };
}
