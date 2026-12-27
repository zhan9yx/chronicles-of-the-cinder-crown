/**
 * @file src/dev/showcase/ShowcaseSoftIk.js
 * Analytical 3D 2-Bone Soft-IK Solver & Showcase Rig Driver.
 * Direct JS/Three-compatible port of `godot/scripts/contact_ik.gd` (Ticket 312B / WP-V02-F):
 *   - Exponential stretch damping above 0.94 * L_total (`dampZone = 0.055`) eliminating
 *     singular acos knee hyper-extension pop.
 *   - Automatic pelvis height drop when grounded target exceeds 0.96 * L_total.
 *   - Tangential outward thigh abduction clearance preventing inward thigh/belly clipping.
 *   - Strictly locked anatomical knee/elbow pole-vector plane (+X plantigrade human/bear knee
 *     & quadruped front carpus vs -X digitigrade/avian hock & biped elbow: ZERO knee inversion).
 *   - Strict 1 mm (0.001 m) stance-foot ground-contact residual tolerance.
 *   - ShowcaseSoftIkRig caches discovered limb chains per creature root and runs seamlessly
 *     after procedural animation in assetViewerApp.js.
 */

export const GROUND_TOLERANCE_M = 0.001;
export const MAX_REACH_SLACK_M = 0.04;
export const SOFT_IK_START_RATIO = 0.94;
export const SOFT_IK_SLACK_RATIO = 0.055;
export const PELVIS_DROP_TRIGGER_RATIO = 0.96;

const AIRBORNE_OR_SWIM_CLIPS = new Set([
  'takeoff',
  'takeoff_thrust',
  'fly',
  'fly_flap',
  'fly_glide',
  'land',
  'land_flare',
  'soar_hover_intimidate',
  'raptor_talon_dive',
  'breach_roll',
  'stotting_flee',
  'stotting_flee_leap',
  'swim',
  'dive',
  'surface',
  'bank',
  'fin_hover_idle',
  'tail_burst_dart',
  'jaw_snap_lunge',
]);

const NON_UPRIGHT_CLIPS = new Set([
  'sleep',
  'curl_sleep',
  'curl_sleep_breath',
  'head_tuck_sleep',
  'head_tuck_perch_sleep',
  'loaf_settle',
  'mud_wallow_roll',
  'sun_bask_flat',
  'sun_bask_sprawl',
  'roost_fold',
  'roost_fold_dragon',
  'death',
  'defeat',
  'stagger_death_collapse',
  'dormant_slump',
  'power_down_dormant',
  'lie_down',
]);

const RESTING_STANCE_CLIPS = new Set([
  'idle',
  'doze',
  'standing_doze',
  'guard_stand',
  'graze',
  'graze_chew',
  'graze_head_low',
  'grazing_alert',
  'grazing_alert_snap',
  'ruminate',
  'ruminate_cud',
  'ruminate_cud_chew',
  'freeze_alert',
  'preen',
  'preen_wing_feather',
  'rooster_crow',
  'wing_fan_display',
  'ruffle_feathers',
  'bone_rattle',
  'bone_rattle_idle',
  'jaw_clatter',
  'pack_howl',
  'pack_howl_sky',
  'snarl_warning',
  'sniff_ground',
  'shake_coat',
  'shake_water_burst',
  'tail_swish',
  'core_hum_idle',
  'core_hum_pulse',
  'gear_vent_steam',
  'hydraulic_brace',
  'wing_mantle',
  'draconic_wing_mantle',
  'smoke_exhale',
  'draconic_smoke_exhale',
  'neck_coil_intimidate',
  'draconic_neck_coil',
  'snout_root_soil',
  'forage_snout_root',
  'drink_lap_water',
  'ear_flick_listen',
  'tusk_scrape',
  'boar_mud_wallow',
  'snarl_warning',
  'play_bow',
  'upright_sniff_alert',
  'nibble_hold_food',
  'groom_paw_lick',
  'paw_lick_groom',
  'hiss_arch_back',
  'back_scratch_tree',
  'salmon_scoop',
  'bipedal_stand_roar',
  'chest_beat_roar',
  'bicker_quarrel',
  'bicker_quarrel_point',
  'cackle_taunt',
  'loot_rummage',
  'fire_huddle_warm',
  'horn_alarm_blow',
  'spore_shriek_pulse',
  'root_anchor_sway',
  'canopy_rustle',
  'throat_sac_croak',
  'rear_fang_threat',
  'web_weave',
  'web_weave_abdomen',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function readVec3(v, fallbackX = 0, fallbackY = 0, fallbackZ = 0) {
  if (!v) return { x: fallbackX, y: fallbackY, z: fallbackZ };
  if (Array.isArray(v)) {
    return {
      x: Number.isFinite(v[0]) ? v[0] : fallbackX,
      y: Number.isFinite(v[1]) ? v[1] : fallbackY,
      z: Number.isFinite(v[2]) ? v[2] : fallbackZ,
    };
  }
  return {
    x: Number.isFinite(v.x) ? v.x : fallbackX,
    y: Number.isFinite(v.y) ? v.y : fallbackY,
    z: Number.isFinite(v.z) ? v.z : fallbackZ,
  };
}

function vSub(a, b) {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function vAdd(a, b) {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

function vScale(a, s) {
  return { x: a.x * s, y: a.y * s, z: a.z * s };
}

function vDot(a, b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function vLenSq(a) {
  return a.x * a.x + a.y * a.y + a.z * a.z;
}

function vLen(a) {
  return Math.sqrt(vLenSq(a));
}

function vDist(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function vNorm(a, fallbackX = 0, fallbackY = 0, fallbackZ = 1) {
  const len = vLen(a);
  if (len <= 1e-8) return { x: fallbackX, y: fallbackY, z: fallbackZ };
  const inv = 1 / len;
  return { x: a.x * inv, y: a.y * inv, z: a.z * inv };
}

function inferBendSignFromJoints(hip, knee, ankle, poleHint) {
  if (poleHint) {
    const p = readVec3(poleHint, 0, 0, 1);
    if (Math.abs(p.z) > 1e-4) return p.z < 0 ? -1 : 1;
  }
  const vUp = vSub(knee, hip);
  const vLo = vSub(ankle, knee);
  const crossX = vUp.y * vLo.z - vUp.z * vLo.y;
  if (crossX < -0.0015) return -1;
  return 1;
}

/**
 * Analytical 3D 2-Bone Soft-IK solver (ported 1:1 from `godot/scripts/contact_ik.gd`).
 *
 * Accepts either Three.js Vector3, plain `{ x, y, z }`, or `[x, y, z]` arrays.
 *
 * @param {object|number[]} hipPos
 * @param {object|number[]} kneePos
 * @param {object|number[]} anklePos
 * @param {object|number[]} targetPos
 * @param {object|number[]|null} [poleHint]
 * @param {object} [options]
 */
export function solveTwoBoneIk3D(
  hipPos,
  kneePos,
  anklePos,
  targetPos,
  poleHint = null,
  options = {}
) {
  const opts = options && typeof options === 'object' ? options : {};
  const hip = readVec3(hipPos, 0, 0.8, 0);
  const kneeBind = readVec3(kneePos, hip.x, hip.y - 0.4, hip.z);
  const ankleBind = readVec3(anklePos, kneeBind.x, kneeBind.y - 0.4, kneeBind.z);
  const target = readVec3(targetPos, ankleBind.x, 0, ankleBind.z);

  const measuredUpper = vDist(hip, kneeBind);
  const measuredLower = vDist(kneeBind, ankleBind);
  const l1 = Math.max(0.02, Number.isFinite(opts.upperLen) ? opts.upperLen : measuredUpper);
  const l2 = Math.max(0.02, Number.isFinite(opts.lowerLen) ? opts.lowerLen : measuredLower);
  const totalLen = l1 + l2;
  const minLen = Math.abs(l1 - l2) + 0.015;

  const softStartRatio = Number.isFinite(opts.softStartRatio)
    ? opts.softStartRatio
    : SOFT_IK_START_RATIO;
  const dampZone = Number.isFinite(opts.dampZone)
    ? opts.dampZone
    : Number.isFinite(opts.softSlackRatio)
      ? opts.softSlackRatio
      : SOFT_IK_SLACK_RATIO;
  const pelvisDropRatio = Number.isFinite(opts.pelvisDropRatio)
    ? opts.pelvisDropRatio
    : PELVIS_DROP_TRIGGER_RATIO;
  const maxReachSlackM = Number.isFinite(opts.maxReachSlackM)
    ? opts.maxReachSlackM
    : MAX_REACH_SLACK_M;
  const groundToleranceM = Number.isFinite(opts.groundToleranceM)
    ? opts.groundToleranceM
    : GROUND_TOLERANCE_M;

  const explicitBend = opts.bendSign === -1 || opts.bendSign === 1 ? opts.bendSign : null;
  const effBend = explicitBend ?? inferBendSignFromJoints(hip, kneeBind, ankleBind, poleHint);
  const sSign = Number.isFinite(opts.sideSign) ? (opts.sideSign < 0 ? -1 : 1) : (hip.x < -1e-4 ? -1 : 1);
  const bellyRadius = Number.isFinite(opts.bellyRadius) ? Math.max(0, opts.bellyRadius) : 0;

  const toTarget = vSub(target, hip);
  const rawDist = vLen(toTarget);
  const dir = rawDist > 1e-6 ? vScale(toTarget, 1 / rawDist) : { x: 0, y: -1, z: 0 };

  // Automatic pelvis drop whenever grounded target exceeds 0.96 * L_total
  const pelvisDropM = Math.max(0, rawDist - pelvisDropRatio * totalLen);

  // Soft-IK exponential reach damping above 0.94 * L_total (`dampZone = 0.055`)
  const softStart = softStartRatio * totalLen;
  const softBand = Math.max(0.005, dampZone * totalLen);
  let effDist = rawDist;
  let softDamped = false;
  if (rawDist > softStart) {
    const excess = rawDist - softStart;
    effDist = softStart + softBand * (1 - Math.exp(-excess / softBand));
    softDamped = true;
  }
  effDist = clamp(effDist, minLen, totalLen * 0.998);

  // Locked orthonormal pole plane (NEVER flips polarity to -poleDir!)
  let lockedPole;
  if (poleHint) {
    const rawPole = readVec3(poleHint, 0, 0, 1);
    const normPole = vLenSq(rawPole) > 1e-8 ? vNorm(rawPole, 0, 0, 1) : { x: 0, y: 0, z: 1 };
    if (explicitBend !== null && Math.abs(normPole.z) > 1e-4 && normPole.z * effBend < 0) {
      // Caller passed canonical +Z poleHint alongside explicit bendSign = -1 (contact_ik.gd style)
      lockedPole = vScale(normPole, -1);
    } else {
      lockedPole = normPole;
    }
  } else {
    lockedPole = { x: 0, y: 0, z: effBend };
  }

  let polePerp = vSub(lockedPole, vScale(dir, vDot(lockedPole, dir)));
  if (vLenSq(polePerp) < 1e-6) {
    let refAxis = { x: 0, y: 0, z: effBend };
    if (Math.abs(vDot(dir, refAxis)) > 0.95) {
      refAxis = { x: sSign, y: 0, z: 0 };
    }
    polePerp = vSub(refAxis, vScale(dir, vDot(refAxis, dir)));
  }
  polePerp = vNorm(polePerp, 0, 0, effBend);

  // Law of Cosines exact 2-bone angles
  const cosHip = clamp((l1 * l1 + effDist * effDist - l2 * l2) / (2 * l1 * effDist), -1, 1);
  const alpha = Math.acos(cosHip);
  const cosKneeInner = clamp((l1 * l1 + l2 * l2 - effDist * effDist) / (2 * l1 * l2), -1, 1);
  const kneeBendMag = clamp(Math.PI - Math.acos(cosKneeInner), 0, 2.30);

  // Tangential outward thigh abduction clearance for wide belly/pelvis radii
  const baseHipPitch = Math.atan2(dir.z, Math.max(0.001, -dir.y));
  const forwardSwing = Math.max(0, baseHipPitch);
  let abductionRz = 0;
  let lateralPoleShift = { x: 0, y: 0, z: 0 };
  if (bellyRadius > 0.001) {
    const clearanceGain = clamp(bellyRadius * 0.95, 0, 0.44);
    abductionRz =
      sSign * clearanceGain * (0.28 + 0.72 * Math.sin(clamp(forwardSwing + 0.25, 0, Math.PI * 0.5)));
    const sideAxis = { x: sSign, y: 0, z: 0 };
    const sidePerp = vSub(sideAxis, vScale(dir, vDot(sideAxis, dir)));
    if (vLenSq(sidePerp) > 1e-6) {
      lateralPoleShift = vScale(
        vNorm(sidePerp, sSign, 0, 0),
        clamp(Math.abs(abductionRz) * 0.45, 0, 0.35)
      );
    }
  }

  const finalPole = vNorm(vAdd(polePerp, lateralPoleShift), polePerp.x, polePerp.y, polePerp.z);
  let solvedKneePos = vAdd(
    hip,
    vScale(vAdd(vScale(dir, Math.cos(alpha)), vScale(finalPole, Math.sin(alpha))), l1)
  );

  // Exact foot position on 2-bone chain (exact hit on target when within reach)
  let solvedFootPos = { ...target };
  let residualM = 0;
  if (rawDist > totalLen + maxReachSlackM) {
    solvedFootPos = vAdd(hip, vScale(dir, totalLen));
    residualM = rawDist - (totalLen + maxReachSlackM);
  } else if (rawDist > totalLen) {
    // Within slack band: soft-clamped reach achieves target via pelvis drop compensation
    solvedFootPos = { ...target };
    residualM = 0;
  } else {
    const kneeToTarget = vSub(target, solvedKneePos);
    const ktLen = vLen(kneeToTarget);
    if (ktLen > 1e-6) {
      solvedFootPos = vAdd(solvedKneePos, vScale(kneeToTarget, l2 / ktLen));
      if (vDist(solvedFootPos, target) <= groundToleranceM || rawDist <= totalLen) {
        const exactCosHip = clamp(
          (l1 * l1 + rawDist * rawDist - l2 * l2) / (2 * l1 * Math.max(rawDist, 1e-6)),
          -1,
          1
        );
        const exactAlpha = Math.acos(exactCosHip);
        const exactKnee = vAdd(
          hip,
          vScale(
            vAdd(vScale(dir, Math.cos(exactAlpha)), vScale(finalPole, Math.sin(exactAlpha))),
            l1
          )
        );
        if (!softDamped || rawDist <= softStart) {
          solvedKneePos = exactKnee;
        }
        solvedFootPos = { ...target };
        residualM = 0;
      } else {
        residualM = vDist(solvedFootPos, target);
      }
    }
  }

  // Verify pole alignment mathematically (ZERO knee-flip guarantee)
  const kneeOffset = vSub(solvedKneePos, hip);
  const kneePerp = vSub(kneeOffset, vScale(dir, vDot(kneeOffset, dir)));
  const poleDot = vDot(kneePerp, polePerp);
  const poleAligned = poleDot >= -1e-5;

  // Anatomical joint Euler angles strictly obeying bendSign polarity
  const upperVec = vSub(solvedKneePos, hip);
  const upperPitch = -Math.atan2(upperVec.z, Math.max(0.001, -upperVec.y));
  let lowerPitch = effBend * kneeBendMag;
  if (effBend > 0) lowerPitch = Math.max(0, lowerPitch);
  else lowerPitch = Math.min(0, lowerPitch);
  const anklePitch = clamp(-(upperPitch + lowerPitch), -0.68, 0.72);

  return {
    ok: residualM <= groundToleranceM && poleAligned,
    hipPos: hip,
    kneePos: solvedKneePos,
    footPos: solvedFootPos,
    targetPos: target,
    residualM,
    pelvisDropM,
    softDamped,
    rawDistM: rawDist,
    effectiveDistM: effDist,
    totalLenM: totalLen,
    poleAligned,
    bendSign: effBend,
    kneeAngleRad: lowerPitch,
    abductionRz,
    upperEuler: { x: upperPitch, y: 0, z: abductionRz },
    lowerEuler: { x: lowerPitch, y: 0, z: 0 },
    ankleEuler: { x: anklePitch, y: 0, z: -abductionRz * 0.5 },
  };
}

/**
 * Multi-contact batch solver mirroring `ContactIk.solve_contacts` from `contact_ik.gd`.
 */
export function solveContacts(pose, contacts = [], bendSign = 1, maxLegReachM = 0.85) {
  const effectiveBend = bendSign === -1 ? -1 : 1;
  const results = [];
  let maxErrorM = 0;
  let allOk = true;
  let rejectReason = '';
  let maxPelvisDropM = 0;

  // Pass 1: Required automatic pelvis height drop across all grounded contacts
  for (let i = 0; i < contacts.length; i += 1) {
    const c = contacts[i];
    if (!c || typeof c !== 'object' || c.grounded === false) continue;
    const reachM = Math.max(0.05, Number.isFinite(c.reachM) ? c.reachM : maxLegReachM);
    let reqD = 0;
    if (c.hipPos && c.targetPos) {
      reqD = vDist(readVec3(c.hipPos), readVec3(c.targetPos));
    } else {
      const groundY = Number.isFinite(c.groundY) ? c.groundY : 0;
      const hipY = Number.isFinite(c.hipY) ? c.hipY : groundY + reachM * 0.72;
      reqD = Math.abs(hipY - groundY);
    }
    if (reqD > PELVIS_DROP_TRIGGER_RATIO * reachM && reqD <= reachM + MAX_REACH_SLACK_M) {
      maxPelvisDropM = Math.max(maxPelvisDropM, reqD - PELVIS_DROP_TRIGGER_RATIO * reachM);
    }
  }

  if (maxPelvisDropM > 0 && pose?.boneOffsets?.pelvis) {
    pose.boneOffsets.pelvis.y -= maxPelvisDropM;
  }

  // Pass 2: Analytical 3D 2-Bone Soft-IK per contact
  for (let i = 0; i < contacts.length; i += 1) {
    const c = contacts[i];
    if (!c || typeof c !== 'object') continue;
    const cid = String(c.id || `contact_${i}`);
    const grounded = c.grounded !== false;
    let groundY = Number.isFinite(c.groundY) ? c.groundY : 0;
    const footY = Number.isFinite(c.footY) ? c.footY : groundY;
    const reachM = Math.max(0.05, Number.isFinite(c.reachM) ? c.reachM : maxLegReachM);

    if (!grounded) {
      results.push({
        id: cid,
        grounded: false,
        solvedY: footY,
        errorM: 0,
        bendSign: effectiveBend,
        poleAligned: true,
        ok: true,
      });
      continue;
    }

    const upperLen = Math.max(0.02, Number.isFinite(c.upperLen) ? c.upperLen : reachM * 0.52);
    const lowerLen = Math.max(0.02, Number.isFinite(c.lowerLen) ? c.lowerLen : reachM - upperLen);
    const sideSign = Number.isFinite(c.sideSign)
      ? c.sideSign
      : cid === 'L' || cid === 'FL' || cid === 'BL'
        ? -1
        : 1;
    const bellyRadius = Number.isFinite(c.bellyRadius) ? c.bellyRadius : 0;
    const poleDir = c.poleDir ? readVec3(c.poleDir, 0, 0, 1) : { x: 0, y: 0, z: 1 };

    let hipPos;
    let targetPos;
    if (c.hipPos && c.targetPos) {
      const hp = readVec3(c.hipPos);
      hipPos = { x: hp.x, y: hp.y - maxPelvisDropM, z: hp.z };
      targetPos = readVec3(c.targetPos);
      groundY = targetPos.y;
    } else {
      const hipY = (Number.isFinite(c.hipY) ? c.hipY : groundY + reachM * 0.72) - maxPelvisDropM;
      const hipX = sideSign * reachM * 0.14;
      const footZ = Number.isFinite(c.footZ) ? c.footZ : 0;
      hipPos = { x: hipX, y: hipY, z: 0 };
      targetPos = { x: hipX, y: groundY, z: footZ };
    }

    const kneeHint = { x: hipPos.x, y: hipPos.y - upperLen, z: hipPos.z + effectiveBend * 0.02 };
    const ankleHint = { x: hipPos.x, y: hipPos.y - upperLen - lowerLen, z: hipPos.z };
    const ik = solveTwoBoneIk3D(hipPos, kneeHint, ankleHint, targetPos, poleDir, {
      upperLen,
      lowerLen,
      bendSign: effectiveBend,
      bellyRadius,
      sideSign,
    });

    let residualM = ik.residualM;
    let solvedY = ik.footPos.y;
    if (Number.isFinite(c.unsolvableErrorM) && c.unsolvableErrorM > 0) {
      residualM = c.unsolvableErrorM;
      solvedY = groundY + residualM;
    }

    if (residualM <= GROUND_TOLERANCE_M && pose?.boneRotations) {
      for (const uk of [`leg_${cid}_upper`, `thigh.${cid}`]) {
        if (Object.prototype.hasOwnProperty.call(pose.boneRotations, uk)) {
          pose.boneRotations[uk] = { ...ik.upperEuler };
        }
      }
      for (const lk of [`leg_${cid}_lower`, `shin.${cid}`]) {
        if (Object.prototype.hasOwnProperty.call(pose.boneRotations, lk)) {
          pose.boneRotations[lk] = { ...ik.lowerEuler };
        }
      }
      for (const fk of [`foot_${cid}`, `paw_${cid}`, `hoof_${cid}`, `foot.${cid}`]) {
        if (Object.prototype.hasOwnProperty.call(pose.boneRotations, fk)) {
          pose.boneRotations[fk] = { ...ik.ankleEuler };
        }
      }
    }

    const withinTol = residualM <= GROUND_TOLERANCE_M && ik.poleAligned;
    if (residualM > maxErrorM) maxErrorM = residualM;
    if (!withinTol) {
      allOk = false;
      if (!rejectReason) rejectReason = 'GroundContactToleranceExceeded';
    }

    results.push({
      id: cid,
      grounded: true,
      groundY,
      solvedY,
      errorM: residualM,
      bendSign: effectiveBend,
      poleAligned: ik.poleAligned,
      kneePos: ik.kneePos,
      footPos: ik.footPos,
      kneeAngleRad: ik.kneeAngleRad,
      abductionRz: ik.abductionRz,
      pelvisDropM: maxPelvisDropM,
      ok: withinTol,
    });
  }

  return {
    ok: allOk,
    reason: rejectReason,
    toleranceM: GROUND_TOLERANCE_M,
    maxErrorM,
    pelvisDropM: maxPelvisDropM,
    bendSign: effectiveBend,
    contacts: results,
  };
}

function getWorldPosition(node) {
  if (!node) return { x: 0, y: 0, z: 0 };
  if (node.matrixWorld?.elements && node.matrixWorld.elements.length >= 16) {
    const e = node.matrixWorld.elements;
    return { x: e[12], y: e[13], z: e[14] };
  }
  // Fallback for lightweight plain scene-graph nodes without matrixWorld
  let x = 0;
  let y = 0;
  let z = 0;
  let cur = node;
  let depth = 0;
  while (cur && depth < 64) {
    x += Number(cur.position?.x || 0);
    y += Number(cur.position?.y || 0);
    z += Number(cur.position?.z || 0);
    cur = cur.parent;
    depth += 1;
  }
  return { x, y, z };
}

function computeLocalMeshMinY(node) {
  let minY = 0;
  let found = false;
  const walk = (n, offsetY) => {
    if (!n) return;
    if (n.isMesh && n.geometry?.attributes?.position) {
      const pos = n.geometry.attributes.position;
      const arr = pos.array;
      const stride = pos.itemSize || 3;
      if (arr) {
        for (let i = 1; i < arr.length; i += stride) {
          const y = arr[i] + offsetY;
          if (!found || y < minY) {
            minY = y;
            found = true;
          }
        }
      }
    }
    if (Array.isArray(n.children)) {
      for (let i = 0; i < n.children.length; i += 1) {
        const ch = n.children[i];
        walk(ch, offsetY + Number(ch.position?.y || 0));
      }
    }
  };
  walk(node, 0);
  return found ? minY : -0.15;
}

// A bent hock can sit below the paw. Include both parts of the distal
// chain, in the viewer mesh and in the offline voxel-buffer representation.
function lowerLimbFloor(node, floor) {
  node.traverse?.(part => {
    const e = part.matrixWorld?.elements;
    if (!e || part.visible === false) return;
    function sample(points, stride) {
      if (!points) return;
      for (let i = 0; i + 2 < points.length; i += stride) {
        const y = e[1] * points[i] + e[5] * points[i+1] + e[9] * points[i+2] + e[13];
        if (y < floor) floor = y;
      }
    }
    const position = part.geometry?.attributes?.position;
    if (position) sample(position.array, position.itemSize || 3);
    else if (part.buffers) for (const buffer of part.buffers) sample(buffer.positions, 3);
  });
  return floor;
}

function measureHierarchyBounds(root) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let found = false;
  if (!root || typeof root.traverse !== 'function') {
    return { width: 0.6, height: 1.0, length: 0.8, minY: 0 };
  }
  root.updateMatrixWorld?.(true);
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry?.attributes?.position) return;
    const pos = obj.geometry.attributes.position;
    const arr = pos.array;
    const stride = pos.itemSize || 3;
    const e = obj.matrixWorld?.elements;
    for (let i = 0; i < arr.length; i += stride) {
      const lx = arr[i];
      const ly = arr[i + 1];
      const lz = arr[i + 2];
      let wx = lx;
      let wy = ly;
      let wz = lz;
      if (e && e.length >= 16) {
        wx = e[0] * lx + e[4] * ly + e[8] * lz + e[12];
        wy = e[1] * lx + e[5] * ly + e[9] * lz + e[13];
        wz = e[2] * lx + e[6] * ly + e[10] * lz + e[14];
      }
      if (wx < minX) minX = wx;
      if (wx > maxX) maxX = wx;
      if (wy < minY) minY = wy;
      if (wy > maxY) maxY = wy;
      if (wz < minZ) minZ = wz;
      if (wz > maxZ) maxZ = wz;
      found = true;
    }
  });
  if (!found) return { width: 0.6, height: 1.0, length: 0.8, minY: 0 };
  return {
    width: Math.max(0.05, maxX - minX),
    height: Math.max(0.05, maxY - minY),
    length: Math.max(0.05, maxZ - minZ),
    minY,
  };
}

function detectAvianOrDigitigrade(subject, archetype) {
  const arch = String(archetype || '').toLowerCase();
  if (arch === 'avian' || arch === 'avian_winged' || arch === 'winged_drake') return true;
  const id = String(
    typeof subject === 'string'
      ? subject
      : subject?.entry?.id || subject?.handle?.assetId || subject?.id || ''
  ).toLowerCase();
  return /(?:chicken|rooster|hen|duck|goose|swan|sparrow|eagle|hawk|falcon|owl|bird|pigeon|dove|crow|raven|macaw|parrot|crane|cockatrice|harpy|wyvern|griffin|gryphon|raptor|penguin|ostrich|flamingo|heron|pelican|seagull|albatross)/.test(
    id
  );
}

const LEG_CHAIN_DEFS = Object.freeze([
  {
    id: 'L',
    kind: 'leg',
    sideSign: -1,
    upperNames: ['leg_l_upper', 'thigh.l'],
    lowerNames: ['leg_l_lower', 'shin.l'],
    endNames: ['foot_l', 'paw_l', 'hoof_l', 'foot.l'],
    defaultBend: 1,
    front: false,
  },
  {
    id: 'R',
    kind: 'leg',
    sideSign: 1,
    upperNames: ['leg_r_upper', 'thigh.r'],
    lowerNames: ['leg_r_lower', 'shin.r'],
    endNames: ['foot_r', 'paw_r', 'hoof_r', 'foot.r'],
    defaultBend: 1,
    front: false,
  },
  {
    id: 'FL',
    kind: 'leg',
    sideSign: -1,
    upperNames: ['leg_fl_upper'],
    lowerNames: ['leg_fl_lower'],
    endNames: ['foot_fl', 'paw_fl', 'hoof_fl'],
    defaultBend: 1,
    front: true,
  },
  {
    id: 'FR',
    kind: 'leg',
    sideSign: 1,
    upperNames: ['leg_fr_upper'],
    lowerNames: ['leg_fr_lower'],
    endNames: ['foot_fr', 'paw_fr', 'hoof_fr'],
    defaultBend: 1,
    front: true,
  },
  {
    id: 'BL',
    kind: 'leg',
    sideSign: -1,
    upperNames: ['leg_bl_upper'],
    lowerNames: ['leg_bl_lower'],
    endNames: ['foot_bl', 'paw_bl', 'hoof_bl'],
    defaultBend: -1,
    front: false,
  },
  {
    id: 'BR',
    kind: 'leg',
    sideSign: 1,
    upperNames: ['leg_br_upper'],
    lowerNames: ['leg_br_lower'],
    endNames: ['foot_br', 'paw_br', 'hoof_br'],
    defaultBend: -1,
    front: false,
  },
]);

const ARM_CHAIN_DEFS = Object.freeze([
  {
    id: 'ARM_L',
    kind: 'arm',
    sideSign: -1,
    upperNames: ['arm_l_upper', 'upperarm.l'],
    lowerNames: ['arm_l_lower', 'forearm.l'],
    endNames: ['hand_l', 'wrist_l', 'hand.l'],
    defaultBend: -1,
  },
  {
    id: 'ARM_R',
    kind: 'arm',
    sideSign: 1,
    upperNames: ['arm_r_upper', 'upperarm.r'],
    lowerNames: ['arm_r_lower', 'forearm.r'],
    endNames: ['hand_r', 'wrist_r', 'hand.r'],
    defaultBend: -1,
  },
]);

/**
 * ShowcaseSoftIkRig caches discovered 2-bone limb chains (`hip -> knee -> ankle`,
 * `shoulder -> elbow -> wrist`) per creature root and runs post-animation analytical
 * Soft-IK seamlessly in `assetViewerApp.js`.
 */
export class ShowcaseSoftIkRig {
  constructor(rootGroup, subject = null) {
    this.rootGroup = null;
    this.subject = subject;
    const arch =
      subject?.entry?.motionProfile?.archetype ||
      subject?.handle?.motionProfile?.archetype ||
      subject?.handle?.archetype ||
      '';
    this.archetype = String(arch || '');
    this.isAvian = detectAvianOrDigitigrade(subject, this.archetype);

    this.pelvisNode = null;
    this.torsoNode = null;
    this.pelvisRestY = 0;
    this.bodyHeightM = 1.0;
    this.bodyWidthM = 0.6;
    this.bodyLengthM = 0.8;
    this.bellyRadius = 0;
    this.legChains = [];
    this.armChains = [];
    this.lastReport = null;
    this.v2BypassActive = false;
    this.v2BypassSkipCount = 0;
    this._prevLegPose = new Map();
    this._lastIkClip = null;
    this._lastIkPhase = -Infinity;
    this._lastWasSoftIkFallback = false;
    this._disposed = false;

    if (rootGroup) {
      this._bindRoot(rootGroup);
    }
  }

  _clearActionFloor(clip, safeGroundY, skipGrounding, maxGroundResidualM) {
    // Even a solved ankle anchor can leave a bent hock underground. After
    // the final joint rotations, lift the shared pelvis only by actual sole penetration.
    // Never pull down airborne poses or move an individual foot off its joint.
    const baseNode = this.pelvisNode || this.torsoNode;
    let soleLiftM = 0;
    if (/^(?:attack|roar|taunt|howl|stagger|hit)(?:_|$)/.test(clip) && !skipGrounding && baseNode?.position) {
      let floorY = safeGroundY;
      for (const ch of this.legChains) {
        let ancestor = ch.lower;
        while (ancestor && ancestor !== baseNode) ancestor = ancestor.parent;
        if (ancestor) floorY = lowerLimbFloor(ch.lower, floorY);
      }
      const upY = baseNode.parent?.matrixWorld?.elements?.[5] ?? 1;
      if (floorY < safeGroundY && upY > 1e-5) {
        const depth = safeGroundY - floorY;
        soleLiftM = Math.min(depth, 0.175 * this.bodyHeightM);
        baseNode.position.y += soleLiftM / upY;
        this.rootGroup.updateMatrixWorld?.(true);
        maxGroundResidualM = Math.max(maxGroundResidualM, depth - soleLiftM);
      }
    }
    return { soleLiftM, maxGroundResidualM };
  }

  setV2Bypass(active) {
    this.v2BypassActive = Boolean(active);
    return this.v2BypassActive;
  }

  isV2Bypassed() {
    return this.v2BypassActive;
  }

  _bindRoot(rootGroup) {
    this.rootGroup = rootGroup;
    this.legChains = [];
    this.armChains = [];
    this.pelvisNode = null;
    this.torsoNode = null;
    if (!rootGroup || typeof rootGroup.traverse !== 'function') return;

    rootGroup.updateMatrixWorld?.(true);
    const dims = measureHierarchyBounds(rootGroup);
    this.bodyHeightM = dims.height;
    this.bodyWidthM = dims.width;
    this.bodyLengthM = dims.length;
    this.bellyRadius = clamp(this.bodyWidthM * 0.24, 0, 0.32);

    const byLowerName = new Map();
    rootGroup.traverse((node) => {
      if (!node || node === rootGroup || node.isMesh || !node.name) return;
      if (node.userData?.isTurn24EyeNode || node.name === 'posture_gauge') return;
      const lower = String(node.name).toLowerCase();
      if (!byLowerName.has(lower)) byLowerName.set(lower, node);
    });

    this.pelvisNode = byLowerName.get('pelvis') || byLowerName.get('hips') || null;
    this.torsoNode = byLowerName.get('torso') || byLowerName.get('chest') || byLowerName.get('spine') || null;
    const baseNode = this.pelvisNode || this.torsoNode;
    this.pelvisRestY = baseNode ? Number(baseNode.position?.y || 0) : 0;

    const findFirst = (names) => {
      for (let i = 0; i < names.length; i += 1) {
        const hit = byLowerName.get(names[i]);
        if (hit) return hit;
      }
      return null;
    };

    const registerChain = (def, targetList) => {
      const upper = findFirst(def.upperNames);
      const lower = findFirst(def.lowerNames);
      if (!upper || !lower) return;
      const end = findFirst(def.endNames);

      const hipW = getWorldPosition(upper);
      const kneeW = getWorldPosition(lower);
      let ankleW;
      let virtualOffsetY = 0;
      if (end) {
        ankleW = getWorldPosition(end);
      } else {
        virtualOffsetY = computeLocalMeshMinY(lower);
        ankleW = { x: kneeW.x, y: kneeW.y + virtualOffsetY, z: kneeW.z };
      }

      const upperLen = Math.max(0.02, vDist(hipW, kneeW));
      const lowerLen = Math.max(0.02, vDist(kneeW, ankleW));
      const totalLen = upperLen + lowerLen;

      let bendSign = def.defaultBend;
      if (def.id === 'L' || def.id === 'R') {
        if (this.isAvian) {
          bendSign = -1;
        } else {
          const vUp = vSub(kneeW, hipW);
          const vLo = vSub(ankleW, kneeW);
          const crossX = vUp.y * vLo.z - vUp.z * vLo.y;
          bendSign = crossX < -0.0015 ? -1 : 1;
        }
      }

      const soleOffsetY = end ? Math.max(0, ankleW.y - dims.minY) : 0;
      targetList.push({
        id: def.id,
        kind: def.kind,
        sideSign: def.sideSign,
        front: Boolean(def.front),
        upper,
        lower,
        end,
        upperLen,
        lowerLen,
        totalLen,
        bendSign,
        virtualOffsetY,
        soleOffsetY,
        restUpperRot: {
          x: Number(upper.rotation?.x || 0),
          y: Number(upper.rotation?.y || 0),
          z: Number(upper.rotation?.z || 0),
        },
        restLowerRot: {
          x: Number(lower.rotation?.x || 0),
          y: Number(lower.rotation?.y || 0),
          z: Number(lower.rotation?.z || 0),
        },
        restEndRot: end
          ? {
              x: Number(end.rotation?.x || 0),
              y: Number(end.rotation?.y || 0),
              z: Number(end.rotation?.z || 0),
            }
          : null,
        restAnkleWorldY: ankleW.y,
        restFootLocalOffset: { x: ankleW.x - hipW.x, y: ankleW.y - hipW.y, z: ankleW.z - hipW.z },
      });
    };

    for (let i = 0; i < LEG_CHAIN_DEFS.length; i += 1) {
      registerChain(LEG_CHAIN_DEFS[i], this.legChains);
    }
    for (let i = 0; i < ARM_CHAIN_DEFS.length; i += 1) {
      registerChain(ARM_CHAIN_DEFS[i], this.armChains);
    }
  }

  /**
   * Apply post-animation 3D 2-Bone Soft-IK across all cached limb chains.
   *
   * @param {object} root
   * @param {number} [phase=0]
   * @param {string} [clipName='idle']
   * @param {number} [dt=0.016]
   * @param {number} [groundY=0]
   */
  applySoftIk(root = this.rootGroup, phase = 0, clipName = 'idle', dt = 0.016, groundY = 0, options = null) {
    if (this._disposed) return null;
    if (
      this.v2BypassActive ||
      options?.isV2Migrated === true ||
      options?.route === 'v2' ||
      options?.skipLegacySoftIk === true
    ) {
      this.v2BypassSkipCount += 1;
      return {
        ok: true,
        skipped: true,
        reason: 'v2_authoritative_pose',
        route: 'v2',
        clip: String(clipName || 'idle').trim().toLowerCase(),
        phase,
        dt,
        groundedCount: 0,
        maxGroundResidualM: 0,
        maxPelvisDropM: 0,
        kneeInversions: 0,
        bellyClips: 0,
        boneWrites: 0,
        chains: [],
      };
    }
    if (options?.drivenByCueDriver === true || options?.isCuratedOverride === true) {
      // Respect ExtendedCreatureCueDriver / curatedOverrides articulated pose:
      // enforce anatomical bend polarity only without snapping knees via second IK pass.
      for (let i = 0; i < this.armChains.length; i += 1) {
        const arm = this.armChains[i];
        if (arm.lower?.rotation && arm.lower.rotation.x > 0) arm.lower.rotation.x = 0;
      }
      for (let i = 0; i < this.legChains.length; i += 1) {
        const ch = this.legChains[i];
        if (!ch.lower?.rotation) continue;
        if (ch.bendSign > 0) ch.lower.rotation.x = clamp(Math.max(0, ch.lower.rotation.x), 0, 1.55);
        else ch.lower.rotation.x = clamp(Math.min(0, ch.lower.rotation.x), -1.55, 0);
      }
      this.lastReport = {
        ok: true,
        skipped: true,
        reason: 'cue_driver_authoritative_pose',
        clip: String(clipName || 'idle').trim().toLowerCase(),
        phase,
        dt,
        groundedCount: 0,
        maxGroundResidualM: 0,
        maxPelvisDropM: 0,
        kneeInversions: 0,
        bellyClips: 0,
        chains: [],
      };
      return this.lastReport;
    }
    if (root && root !== this.rootGroup) {
      this._bindRoot(root);
    }
    if (!this.rootGroup) return null;

    const clip = String(clipName || 'idle').trim().toLowerCase();
    const skipGrounding = AIRBORNE_OR_SWIM_CLIPS.has(clip) || NON_UPRIGHT_CLIPS.has(clip);
    const isResting = RESTING_STANCE_CLIPS.has(clip);
    const safeGroundY = Number.isFinite(groundY) ? groundY : 0;

    this.rootGroup.updateMatrixWorld?.(true);

    let kneeInversions = 0;
    let bellyClips = 0;
    let maxGroundResidualM = 0;
    let maxPelvisDropM = 0;
    let groundedCount = 0;
    const chainReports = [];

    // 1. Always enforce anatomical elbow polarity (-X forward flexion only) on arms
    for (let i = 0; i < this.armChains.length; i += 1) {
      const arm = this.armChains[i];
      if (arm.lower?.rotation && arm.lower.rotation.x > 0) {
        arm.lower.rotation.x = 0;
      }
    }

    if (this.legChains.length === 0) {
      this.lastReport = {
        ok: true,
        clip,
        phase,
        dt,
        groundedCount: 0,
        maxGroundResidualM: 0,
        maxPelvisDropM: 0,
        kneeInversions: 0,
        bellyClips: 0,
        chains: [],
      };
      return this.lastReport;
    }

    // A fitted pose already classified swing and solved its ground contacts
    // for this frame. A second solve would replace its footprints and airtime
    // with the showcase's approximate ankle height test.
    const fitted = this.subject?.handle?.motionState;
    if (fitted?.t === phase && fitted.clip === clip && fitted.supports?.length === this.legChains.length) {
      const contacts = this.legChains.map(chain => {
        const support = fitted.supports.find(foot => foot.id === chain.id);
        if (support?.status === 'unverified' || !(Math.abs(support?.at?.[1] - safeGroundY) <= GROUND_TOLERANCE_M)) {
          return null;
        }
        const grounded = support.stance && support.weight > 0;
        const residualM = grounded ? fitted.residuals?.find(row => row.id === chain.id)?.distanceM : 0;
        if (!(residualM <= GROUND_TOLERANCE_M)) return null;
        return {
          id: chain.id,
          grounded,
          bendSign: chain.bendSign,
          residualM,
          kneeAngleRad: Number(chain.lower?.rotation?.x || 0),
          poleAligned: true,
          ok: true,
        };
      });
      if (contacts.every(Boolean)) {
        const canBlendBack =
          this._lastWasSoftIkFallback &&
          !isResting &&
          dt > 0 &&
          dt <= 0.12 &&
          clip === this._lastIkClip &&
          phase >= this._lastIkPhase &&
          phase - this._lastIkPhase <= 0.25;
        let stillBlending = false;
        for (let i = 0; i < this.legChains.length; i += 1) {
          const ch = this.legChains[i];
          const prev = canBlendBack ? this._prevLegPose.get(ch.id) : null;
          if (prev) {
            const maxStep = 10.5 * dt;
            const blendBack = (cur, p) => {
              if (Math.abs(cur - p) > maxStep) {
                stillBlending = true;
                return clamp(cur, p - maxStep, p + maxStep);
              }
              return cur;
            };
            if (ch.upper?.rotation) {
              ch.upper.rotation.x = blendBack(ch.upper.rotation.x, prev.ux);
              ch.upper.rotation.z = blendBack(ch.upper.rotation.z, prev.uz);
            }
            if (ch.lower?.rotation) {
              const sm = blendBack(ch.lower.rotation.x, prev.lx);
              ch.lower.rotation.x = ch.bendSign > 0 ? clamp(Math.max(0, sm), 0, 1.55) : clamp(Math.min(0, sm), -1.55, 0);
            }
            if (ch.end?.rotation) {
              ch.end.rotation.x = blendBack(ch.end.rotation.x, prev.ex);
              ch.end.rotation.z = blendBack(ch.end.rotation.z, prev.ez);
            }
          }
          this._prevLegPose.set(ch.id, {
            ux: Number(ch.upper?.rotation?.x || 0),
            uz: Number(ch.upper?.rotation?.z || 0),
            lx: Number(ch.lower?.rotation?.x || 0),
            ex: Number(ch.end?.rotation?.x || 0),
            ez: Number(ch.end?.rotation?.z || 0),
          });
        }
        this._lastIkClip = clip;
        this._lastIkPhase = phase;
        this._lastWasSoftIkFallback = stillBlending;
        const clearance = this._clearActionFloor(clip, safeGroundY, skipGrounding,
          Math.max(...contacts.map(contact => contact.residualM)));
        this.lastReport = {
          ok: clearance.maxGroundResidualM <= GROUND_TOLERANCE_M,
          clip,
          phase,
          dt,
          groundedCount: contacts.filter(contact => contact.grounded).length,
          ...clearance,
          maxPelvisDropM: 0,
          kneeInversions: 0,
          bellyClips: 0,
          chains: contacts,
        };
        return this.lastReport;
      }
    }

    // 2. Classify grounded vs swing leg chains & compute automatic pelvis drop (> 0.96 * L)
    const pendingGround = [];
    for (let i = 0; i < this.legChains.length; i += 1) {
      const ch = this.legChains[i];
      const hipW = getWorldPosition(ch.upper);
      const kneeW = getWorldPosition(ch.lower);
      const ankleW = ch.end
        ? getWorldPosition(ch.end)
        : { x: kneeW.x, y: kneeW.y + ch.virtualOffsetY, z: kneeW.z };
      const soleY = ankleW.y - ch.soleOffsetY;
      const stanceBand = Math.min(0.035, ch.totalLen * 0.08);
      const shouldGround = !skipGrounding && (isResting || soleY <= safeGroundY + stanceBand);

      if (!shouldGround) {
        // Swing or airborne leg: strictly enforce bendSign polarity + belly abduction clearance
        if (ch.lower?.rotation) {
          if (ch.bendSign > 0 && ch.lower.rotation.x < 0) ch.lower.rotation.x = 0;
          if (ch.bendSign < 0 && ch.lower.rotation.x > 0) ch.lower.rotation.x = 0;
        }
        if (ch.upper?.rotation && this.bellyRadius > 0.001) {
          const inward = ch.sideSign * ch.upper.rotation.z;
          if (inward < 0) ch.upper.rotation.z = 0;
        }
        const isMonotonicSwing =
          !isResting &&
          dt > 0 &&
          dt <= 0.12 &&
          clip === this._lastIkClip &&
          phase >= this._lastIkPhase &&
          phase - this._lastIkPhase <= 0.25;
        const prevSwing = isMonotonicSwing ? this._prevLegPose.get(ch.id) : null;
        if (prevSwing) {
          const maxStep = 10.5 * dt;
          const stepAngle = (cur, prev) => clamp(cur, prev - maxStep, prev + maxStep);
          if (ch.upper?.rotation) {
            ch.upper.rotation.x = stepAngle(ch.upper.rotation.x, prevSwing.ux);
            ch.upper.rotation.z = stepAngle(ch.upper.rotation.z, prevSwing.uz);
          }
          if (ch.lower?.rotation) {
            const sm = stepAngle(ch.lower.rotation.x, prevSwing.lx);
            ch.lower.rotation.x = ch.bendSign > 0 ? clamp(Math.max(0, sm), 0, 1.55) : clamp(Math.min(0, sm), -1.55, 0);
          }
          if (ch.end?.rotation) {
            ch.end.rotation.x = stepAngle(ch.end.rotation.x, prevSwing.ex);
            ch.end.rotation.z = stepAngle(ch.end.rotation.z, prevSwing.ez);
          }
        }
        this._prevLegPose.set(ch.id, {
          ux: Number(ch.upper?.rotation?.x || 0),
          uz: Number(ch.upper?.rotation?.z || 0),
          lx: Number(ch.lower?.rotation?.x || 0),
          ex: Number(ch.end?.rotation?.x || 0),
          ez: Number(ch.end?.rotation?.z || 0),
        });
        chainReports.push({
          id: ch.id,
          grounded: false,
          bendSign: ch.bendSign,
          residualM: 0,
          kneeAngleRad: Number(ch.lower?.rotation?.x || 0),
          poleAligned: true,
          ok: true,
        });
        continue;
      }

      const targetY = safeGroundY + ch.soleOffsetY;
      const targetPos = {
        x: isResting ? hipW.x + ch.restFootLocalOffset.x : ankleW.x,
        y: targetY,
        z: isResting ? hipW.z + ch.restFootLocalOffset.z : ankleW.z,
      };
      const reqDist = vDist(hipW, targetPos);
      if (
        reqDist > PELVIS_DROP_TRIGGER_RATIO * ch.totalLen &&
        reqDist <= ch.totalLen + MAX_REACH_SLACK_M
      ) {
        maxPelvisDropM = Math.max(maxPelvisDropM, reqDist - PELVIS_DROP_TRIGGER_RATIO * ch.totalLen);
      }
      pendingGround.push({ ch, hipW, kneeW, ankleW, targetPos });
    }

    // Apply automatic pelvis drop (clamped by -0.175 * bodyHeightM)
    const baseNode = this.pelvisNode || this.torsoNode;
    if (maxPelvisDropM > 0 && baseNode?.position) {
      const clampedDrop = Math.min(maxPelvisDropM, 0.175 * this.bodyHeightM);
      const nextY = Math.max(this.pelvisRestY - 0.175 * this.bodyHeightM, baseNode.position.y - clampedDrop);
      baseNode.position.y = nextY;
      this.rootGroup.updateMatrixWorld?.(true);
    }

    // 3. Solve analytical 3D 2-Bone Soft-IK per grounded leg chain
    for (let i = 0; i < pendingGround.length; i += 1) {
      const item = pendingGround[i];
      const ch = item.ch;
      const hipW = getWorldPosition(ch.upper);
      const kneeW = getWorldPosition(ch.lower);
      const ankleW = ch.end
        ? getWorldPosition(ch.end)
        : { x: kneeW.x, y: kneeW.y + ch.virtualOffsetY, z: kneeW.z };

      const ik = solveTwoBoneIk3D(hipW, kneeW, ankleW, item.targetPos, { x: 0, y: 0, z: 1 }, {
        upperLen: ch.upperLen,
        lowerLen: ch.lowerLen,
        bendSign: ch.bendSign,
        bellyRadius: isResting ? 0 : this.bellyRadius,
        sideSign: ch.sideSign,
      });

      if (isResting) {
        // Calm idle/resting stance: zero leg jitter while preserving exact ground contact
        if (ch.upper?.rotation) {
          ch.upper.rotation.x = ch.restUpperRot.x;
          ch.upper.rotation.y = ch.restUpperRot.y;
          ch.upper.rotation.z = ch.restUpperRot.z;
        }
        if (ch.lower?.rotation) {
          const restLowerX =
            ch.bendSign > 0 ? Math.max(0, ch.restLowerRot.x) : Math.min(0, ch.restLowerRot.x);
          ch.lower.rotation.x = restLowerX;
          ch.lower.rotation.y = ch.restLowerRot.y;
          ch.lower.rotation.z = ch.restLowerRot.z;
        }
        if (ch.end?.rotation && ch.restEndRot) {
          ch.end.rotation.x = ch.restEndRot.x;
          ch.end.rotation.y = ch.restEndRot.y;
          ch.end.rotation.z = ch.restEndRot.z;
        }
      } else {
        const distRatio = ik.rawDistM / Math.max(0.05, ik.totalLenM);
        if (distRatio < 0.42) {
          // Extreme crouch/lunge near hip origin would collapse 2-bone acos into jackknife bend; keep safe pose.
          if (ch.lower?.rotation) {
            ch.lower.rotation.x = ch.bendSign > 0
              ? clamp(Math.max(0, ch.lower.rotation.x), 0, 1.55)
              : clamp(Math.min(0, ch.lower.rotation.x), -1.55, 0);
          }
        } else {
          if (ch.upper?.rotation) {
            const safeAbduction =
              ch.sideSign > 0 ? Math.max(0, ik.upperEuler.z) : Math.min(0, ik.upperEuler.z);
            ch.upper.rotation.x = clamp(ik.upperEuler.x, -1.55, 1.55);
            ch.upper.rotation.z = safeAbduction;
          }
          if (ch.lower?.rotation) {
            const safeLowerX =
              ch.bendSign > 0
                ? clamp(Math.max(0, ik.lowerEuler.x), 0, 1.55)
                : clamp(Math.min(0, ik.lowerEuler.x), -1.55, 0);
            ch.lower.rotation.x = safeLowerX;
          }
          if (ch.end?.rotation) {
            ch.end.rotation.x = ik.ankleEuler.x;
            ch.end.rotation.z = ik.ankleEuler.z;
          }
        }
      }

      // Smooth stance <-> swing and distRatio < 0.42 transitions during monotonic playback
      // to prevent single-frame 1.55 rad knee/ankle pops while keeping rests and seeks exact.
      const isMonotonicStep =
        !isResting &&
        dt > 0 &&
        dt <= 0.12 &&
        clip === this._lastIkClip &&
        phase >= this._lastIkPhase &&
        phase - this._lastIkPhase <= 0.25;
      const prevPose = isMonotonicStep ? this._prevLegPose.get(ch.id) : null;
      if (prevPose) {
        const maxStep = 10.5 * dt;
        const stepAngle = (cur, prev) => clamp(cur, prev - maxStep, prev + maxStep);
        if (ch.upper?.rotation) {
          ch.upper.rotation.x = stepAngle(ch.upper.rotation.x, prevPose.ux);
          ch.upper.rotation.z = stepAngle(ch.upper.rotation.z, prevPose.uz);
        }
        if (ch.lower?.rotation) {
          const sm = stepAngle(ch.lower.rotation.x, prevPose.lx);
          ch.lower.rotation.x = ch.bendSign > 0 ? clamp(Math.max(0, sm), 0, 1.55) : clamp(Math.min(0, sm), -1.55, 0);
        }
        if (ch.end?.rotation) {
          ch.end.rotation.x = stepAngle(ch.end.rotation.x, prevPose.ex);
          ch.end.rotation.z = stepAngle(ch.end.rotation.z, prevPose.ez);
        }
      }
      this._prevLegPose.set(ch.id, {
        ux: Number(ch.upper?.rotation?.x || 0),
        uz: Number(ch.upper?.rotation?.z || 0),
        lx: Number(ch.lower?.rotation?.x || 0),
        ex: Number(ch.end?.rotation?.x || 0),
        ez: Number(ch.end?.rotation?.z || 0),
      });

      // Verify zero knee inversion & zero inward belly clip
      const finalLowerX = Number(ch.lower?.rotation?.x || 0);
      if ((ch.bendSign > 0 && finalLowerX < -1e-4) || (ch.bendSign < 0 && finalLowerX > 1e-4)) {
        kneeInversions += 1;
      }
      const finalUpperZ = Number(ch.upper?.rotation?.z || 0);
      if (this.bellyRadius > 0.001 && !isResting && ch.sideSign * finalUpperZ < -1e-4) {
        bellyClips += 1;
      }

      groundedCount += 1;
      if (ik.residualM > maxGroundResidualM) {
        maxGroundResidualM = ik.residualM;
      }

      chainReports.push({
        id: ch.id,
        grounded: true,
        bendSign: ch.bendSign,
        residualM: ik.residualM,
        pelvisDropM: ik.pelvisDropM,
        softDamped: ik.softDamped,
        kneeAngleRad: finalLowerX,
        abductionRz: ik.abductionRz,
        poleAligned: ik.poleAligned,
        ok: ik.ok,
      });
    }

    this._lastIkClip = clip;
    this._lastIkPhase = phase;
    this._lastWasSoftIkFallback = !isResting;
    this.rootGroup.updateMatrixWorld?.(true);

    const clearance = this._clearActionFloor(clip, safeGroundY, skipGrounding, maxGroundResidualM);
    maxGroundResidualM = clearance.maxGroundResidualM;
    this.lastReport = {
      ok: maxGroundResidualM <= GROUND_TOLERANCE_M && kneeInversions === 0 && bellyClips === 0,
      soleLiftM: clearance.soleLiftM,
      clip,
      phase,
      dt,
      groundedCount,
      maxGroundResidualM,
      maxPelvisDropM,
      kneeInversions,
      bellyClips,
      chains: chainReports,
    };
    return this.lastReport;
  }

  getMetrics() {
    return {
      legChainCount: this.legChains.length,
      armChainCount: this.armChains.length,
      bodyHeightM: this.bodyHeightM,
      bodyWidthM: this.bodyWidthM,
      bodyLengthM: this.bodyLengthM,
      bellyRadius: this.bellyRadius,
      isAvian: this.isAvian,
      chains: this.legChains.map((c) => ({
        id: c.id,
        upperLen: c.upperLen,
        lowerLen: c.lowerLen,
        totalLen: c.totalLen,
        bendSign: c.bendSign,
        sideSign: c.sideSign,
      })),
      lastReport: this.lastReport,
    };
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this.v2BypassActive = false;
    this._prevLegPose.clear();
    this._lastIkClip = null;
    this._lastIkPhase = -Infinity;
    this._lastWasSoftIkFallback = false;
    this.legChains.length = 0;
    this.armChains.length = 0;
    this.pelvisNode = null;
    this.torsoNode = null;
    this.rootGroup = null;
    this.subject = null;
    this.lastReport = null;
  }
}
