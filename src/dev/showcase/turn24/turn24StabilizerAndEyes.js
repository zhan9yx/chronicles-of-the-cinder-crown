/**
 * @file src/dev/showcase/turn24/turn24StabilizerAndEyes.js
 * ShowcaseAnatomicalStabilizer, LivingEyeController, Option B baked-cornea
 * reconciliation, and creature eye sampling helpers.
 */

import * as THREE from 'three';
import {
  ACTIVE_WING_CLIPS,
  AIRBORNE_CLIPS,
  DOZE_EYE_CLIPS,
  EYE_LOD_SWITCH_DISTANCE_M,
  EYE_SCHEMES,
  FEAR_EYE_CLIPS,
  HOSTILE_EYE_CLIPS,
  LIGHT_PRESET_AMBIENT,
  PUPIL_SHAPES,
  RESTING_STANCE_CLIPS,
  SLEEP_EYE_CLIPS,
  clamp,
  deterministicHash,
  extractSubjectTokens,
  hasWordToken,
  measureGroupDimensions,
  normalizeToken,
  shouldTrackBoneNode,
} from './turn24CueSpecs.js';
import {
  MOTION_LIBRARY_FLIGHT_TEMPLATES,
  _motionLibraryRuntime,
  clampMotionLibraryJointDeg,
  resolveMotionLibraryClade,
} from './turn24MotionLibraryRules.js';
import {
  COMPOUND_EYE_TOKENS,
  EYELESS_TOKENS,
  GLOWING_CORE_TOKENS,
  HORIZONTAL_RECT_TOKENS,
  NOCTURNAL_TOKENS,
  VERTICAL_SLIT_TOKENS,
  resolveCreatureClade,
} from './turn24CladeCatalog.js';

export function resolveCreaturePupilShape(subject) {
  const { tokenStr, words, archetype } = extractSubjectTokens(subject);
  if (hasWordToken(tokenStr, words, GLOWING_CORE_TOKENS) || archetype === 'slime_elemental') {
    return PUPIL_SHAPES.GLOWING_CORE;
  }
  if (
    hasWordToken(tokenStr, words, COMPOUND_EYE_TOKENS) ||
    archetype === 'arachnid' ||
    archetype === 'crustacean_arachnid'
  ) {
    return PUPIL_SHAPES.COMPOUND;
  }
  if (hasWordToken(tokenStr, words, VERTICAL_SLIT_TOKENS)) {
    return PUPIL_SHAPES.VERTICAL_SLIT;
  }
  if (hasWordToken(tokenStr, words, HORIZONTAL_RECT_TOKENS)) {
    return PUPIL_SHAPES.HORIZONTAL_RECT;
  }
  return PUPIL_SHAPES.ROUND;
}

export function isNocturnalCreature(subject) {
  const { tokenStr, words } = extractSubjectTokens(subject);
  return hasWordToken(tokenStr, words, NOCTURNAL_TOKENS);
}

/**
 * Deterministic procedural eye state mirror of `ActionVocabulary::sample_eye_state`,
 * expanded to respond to all 17-clade sleep/doze/hostile/fear cues.
 */
export function sampleCreatureEyeState({
  familyId = '',
  subject = null,
  primitive = 'idle',
  ambientLight01 = 0.85,
  alertness01 = 0.2,
  timeSec = 0,
  seed = 1,
  forceMood = null,
} = {}) {
  const src = subject || familyId;
  const { tokenStr, words } = extractSubjectTokens(src);
  const prim = normalizeToken(primitive);
  const light = Number.isFinite(ambientLight01) ? clamp(ambientLight01, 0, 1) : 0.85;
  const alert = Number.isFinite(alertness01) ? clamp(alertness01, 0, 1) : 0.2;
  const t = Number.isFinite(timeSec) && timeSec >= 0 ? timeSec : 0;
  const safeSeed = (Number(seed) || 1) >>> 0;

  const pupilShape = resolveCreaturePupilShape(src);
  const nocturnal = isNocturnalCreature(src);

  const basePeriod = 2.8 + ((safeSeed % 17) / 16) * 1.4;
  const cycleIndex = Math.floor(t / Math.max(0.5, basePeriod));
  const jitterHash = ((safeSeed ^ Math.imul(cycleIndex + 1, 2654435761)) >>> 0) % 1000;
  const cyclePeriod = clamp(basePeriod + (jitterHash / 1000 - 0.5) * 0.9, 2.8, 4.8);
  const phaseOffset = (((safeSeed * 37) >>> 0) % 255) / 255 * cyclePeriod;
  const cyclePos = (t + phaseOffset) % cyclePeriod;
  let naturalBlink = 0;
  if (pupilShape !== PUPIL_SHAPES.GLOWING_CORE && pupilShape !== PUPIL_SHAPES.COMPOUND) {
    if (cyclePos < 0.065) {
      naturalBlink = cyclePos / 0.065;
    } else if (cyclePos < 0.145) {
      naturalBlink = 1 - (cyclePos - 0.065) / 0.08;
    }
  }

  const isSleep = SLEEP_EYE_CLIPS.has(prim);
  const isDoze = DOZE_EYE_CLIPS.has(prim);
  const isHostile =
    forceMood === 'hostile_crimson' ||
    HOSTILE_EYE_CLIPS.has(prim) ||
    prim.indexOf('attack') === 0;
  const isFear = FEAR_EYE_CLIPS.has(prim);

  let blinkClosed = naturalBlink;
  if (isSleep) {
    blinkClosed = 1.0;
  } else if (isDoze) {
    const droop = clamp(0.62 + 0.24 * Math.abs(Math.sin(t * 0.9)), 0.55, 0.9);
    blinkClosed = Math.max(naturalBlink, droop);
  }
  blinkClosed = clamp(blinkClosed, 0, 1);

  const darkness = 1 - light;
  const baseDilation = nocturnal ? 0.3 + 0.66 * darkness : 0.36 + 0.44 * darkness;

  let mood = 'Calm';
  let pupilDilation = baseDilation;
  let irisTintRgb = [0.84, 0.78, 0.46];
  let baseNightGlow = 0;

  if (isSleep) {
    mood = 'Sleeping';
    pupilDilation = 0.28;
    irisTintRgb = [0.42, 0.46, 0.5];
  } else if (isDoze) {
    mood = 'Drowsy';
    pupilDilation = clamp(baseDilation * 0.8, 0.25, 0.75);
    irisTintRgb = [0.62, 0.6, 0.52];
  } else if (isHostile) {
    mood = 'HostileCrimson';
    pupilDilation = clamp(baseDilation + 0.18, 0.45, 0.98);
    irisTintRgb = [0.96, 0.18, 0.12];
    baseNightGlow = nocturnal || darkness > 0.5 ? 0.58 + 0.34 * darkness : 0.42;
  } else if (isFear) {
    mood = 'FearConstricted';
    pupilDilation = 0.24;
    irisTintRgb = [0.94, 0.86, 0.48];
    baseNightGlow = 0.1 * darkness;
  } else if (darkness > 0.55) {
    mood = 'Nocturnal';
    pupilDilation = clamp(baseDilation, 0.62, 0.96);
    if (hasWordToken(tokenStr, words, ['vampire', 'werewolf', 'warg'])) {
      irisTintRgb = [0.94, 0.24, 0.18];
    } else if (nocturnal || pupilShape === PUPIL_SHAPES.VERTICAL_SLIT) {
      irisTintRgb = [0.94, 0.8, 0.28];
    } else {
      irisTintRgb = [0.74, 0.84, 0.9];
    }
    if (nocturnal || pupilShape === PUPIL_SHAPES.VERTICAL_SLIT) {
      baseNightGlow = 0.62 * clamp((darkness - 0.45) * 2.0, 0, 1);
    } else if (pupilShape === PUPIL_SHAPES.GLOWING_CORE) {
      baseNightGlow = 0.78;
    } else {
      baseNightGlow = 0.16 * darkness;
    }
  } else if (alert > 0.65) {
    mood = 'Alert';
    pupilDilation = clamp(baseDilation + 0.1, 0.35, 0.88);
    irisTintRgb = [0.95, 0.72, 0.24];
    baseNightGlow = 0.08;
  } else {
    mood = 'Calm';
    pupilDilation = clamp(baseDilation, 0.28, 0.82);
    if (pupilShape === PUPIL_SHAPES.GLOWING_CORE) {
      irisTintRgb = [0.95, 0.68, 0.26];
      baseNightGlow = 0.55;
    } else if (pupilShape === PUPIL_SHAPES.VERTICAL_SLIT) {
      irisTintRgb = [0.9, 0.72, 0.22];
    } else if (pupilShape === PUPIL_SHAPES.HORIZONTAL_RECT) {
      irisTintRgb = [0.76, 0.6, 0.34];
    } else {
      irisTintRgb = [0.78, 0.74, 0.56];
    }
  }

  const openFactor = clamp(1 - blinkClosed, 0, 1);
  return Object.freeze({
    pupilShape,
    mood,
    blinkClosed: Math.round(blinkClosed * 1000) / 1000,
    pupilDilation: Math.round(pupilDilation * 1000) / 1000,
    irisTintRgb: Object.freeze(irisTintRgb),
    catchlightGain: Math.round(0.95 * openFactor * 1000) / 1000,
    nightGlow: Math.round(baseNightGlow * openFactor * 1000) / 1000,
  });
}

function classifyBoneRole(nameLower) {
  if (nameLower === 'root') return 'root';
  if (nameLower === 'pelvis' || nameLower === 'hips') return 'pelvis';
  if (nameLower === 'torso' || nameLower === 'spine' || nameLower === 'chest') return 'torso';
  if (nameLower === 'neck' || nameLower.indexOf('neck_') === 0) return 'neck';
  if (nameLower === 'head' || nameLower === 'head_0') return 'head';
  if (nameLower === 'jaw') return 'jaw';
  if (nameLower === 'vocal_sac') return 'vocal_sac';
  if (nameLower === 'core') return 'core';
  if (nameLower === 'crest' || nameLower.indexOf('crest_') === 0) return 'crest';
  if (nameLower === 'ear_l' || nameLower === 'earl') return 'ear_l';
  if (nameLower === 'ear_r' || nameLower === 'earr') return 'ear_r';
  if (nameLower.indexOf('horn_') === 0 || nameLower.indexOf('antler_') === 0) return 'horn';
  if (nameLower === 'tail' || nameLower.indexOf('tail_') === 0) return 'tail';
  if (nameLower === 'arm_l_lower' || nameLower === 'forearm.l') return 'arm_l_lower';
  if (nameLower === 'arm_r_lower' || nameLower === 'forearm.r') return 'arm_r_lower';
  if (nameLower === 'arm_l_upper' || nameLower === 'upperarm.l' || nameLower === 'arm_l') return 'arm_l_upper';
  if (nameLower === 'arm_r_upper' || nameLower === 'upperarm.r' || nameLower === 'arm_r') return 'arm_r_upper';
  if (nameLower === 'leg_fl_lower') return 'leg_fl_lower';
  if (nameLower === 'leg_fr_lower') return 'leg_fr_lower';
  if (nameLower === 'leg_bl_lower') return 'leg_bl_lower';
  if (nameLower === 'leg_br_lower') return 'leg_br_lower';
  if (nameLower === 'leg_fl_upper' || nameLower === 'leg_fl' || nameLower === 'limb_fl') return 'leg_fl_upper';
  if (nameLower === 'leg_fr_upper' || nameLower === 'leg_fr' || nameLower === 'limb_fr') return 'leg_fr_upper';
  if (nameLower === 'leg_bl_upper' || nameLower === 'leg_bl' || nameLower === 'limb_bl') return 'leg_bl_upper';
  if (nameLower === 'leg_br_upper' || nameLower === 'leg_br' || nameLower === 'limb_br') return 'leg_br_upper';
  if (/^leg_[lr]_\d+_lower$/.test(nameLower)) return 'arachnid_leg_lower';
  if (/^leg_[lr]_\d+_upper$/.test(nameLower)) return 'arachnid_leg_upper';
  if (nameLower === 'leg_l_lower' || nameLower === 'shin.l') return 'leg_l_lower';
  if (nameLower === 'leg_r_lower' || nameLower === 'shin.r') return 'leg_r_lower';
  if (nameLower === 'leg_l_upper' || nameLower === 'thigh.l' || nameLower === 'leg_l') return 'leg_l_upper';
  if (nameLower === 'leg_r_upper' || nameLower === 'thigh.r' || nameLower === 'leg_r') return 'leg_r_upper';
  if (nameLower.indexOf('foot_') === 0 || nameLower.indexOf('paw_') === 0 || nameLower.indexOf('hoof_') === 0) return 'foot';
  if (nameLower.indexOf('wing_l_shoulder') === 0 || nameLower === 'wingl') return 'wing_l_shoulder';
  if (nameLower.indexOf('wing_r_shoulder') === 0 || nameLower === 'wingr') return 'wing_r_shoulder';
  if (nameLower.indexOf('wing_l_inner') === 0) return 'wing_l_inner';
  if (nameLower.indexOf('wing_r_inner') === 0) return 'wing_r_inner';
  if (nameLower.indexOf('wing_l_wrist') === 0) return 'wing_l_wrist';
  if (nameLower.indexOf('wing_r_wrist') === 0) return 'wing_r_wrist';
  if (nameLower.indexOf('wing_l_tip') === 0) return 'wing_l_tip';
  if (nameLower.indexOf('wing_r_tip') === 0) return 'wing_r_tip';
  if (nameLower.indexOf('wing_l') === 0) return 'wing_l_other';
  if (nameLower.indexOf('wing_r') === 0) return 'wing_r_other';
  return 'other';
}

function isStanceLegRole(role) {
  return (
    role === 'leg_l_upper' ||
    role === 'leg_l_lower' ||
    role === 'leg_r_upper' ||
    role === 'leg_r_lower' ||
    role === 'leg_fl_upper' ||
    role === 'leg_fl_lower' ||
    role === 'leg_fr_upper' ||
    role === 'leg_fr_lower' ||
    role === 'leg_bl_upper' ||
    role === 'leg_bl_lower' ||
    role === 'leg_br_upper' ||
    role === 'leg_br_lower' ||
    role === 'arachnid_leg_upper' ||
    role === 'arachnid_leg_lower' ||
    role === 'foot'
  );
}

/**
 * Post-sample anatomical stabilizer running immediately after legacy clip
 * evaluation (and after ExtendedCreatureCueDriver) inside assetViewerApp.js:
 *  - Eliminates idle leg jitter ("一直在抖腿") across all 371+ creatures
 *  - Enforces bind-consistent anatomical polarity on elbows, avian knees,
 *    quadruped front carpus, quadruped hind hocks, and biped knees
 *  - Clamps over-folded bird wing wrists in grounded states
 *  - Enforces height-normalized root floor guard (>= -0.18 * bodyHeightM)
 */
export class ShowcaseAnatomicalStabilizer {
  constructor(rootGroup, subject = null) {
    this.rootGroup = rootGroup;
    this.subject = subject;
    const { archetype } = extractSubjectTokens(subject);
    this.archetype = archetype || '';
    this.clade = resolveCreatureClade(subject);
    this.isAvian =
      this.archetype === 'avian' ||
      this.archetype === 'avian_winged' ||
      this.archetype === 'winged_drake' ||
      this.clade === 'poultry_waterfowl' ||
      this.clade === 'bird_raptor';
    this.hasFittedGait = Boolean(subject && typeof subject === 'object' && (subject.fitted || subject.handle?.fitted));

    const dims = measureGroupDimensions(rootGroup);
    this.bodyHeightM = dims.bodyHeightM;
    this.bodyLengthM = dims.bodyLengthM;
    this.bodyWidthM = dims.bodyWidthM;
    this.massScale = dims.massScale;

    this.bones = [];
    this.byNode = new Map();
    this.rootNode = null;
    this.pelvisNode = null;
    this.torsoNode = null;
    this.legsAttachToTorso = false;
    this.wingBindFolded = false;
    this._lastClipKey = '';
    this._seenNegativeHindFlex = new Map();
    this._tmpEuler = new THREE.Euler(0, 0, 0, 'XYZ');
    this.v2BypassActive = false;
    this.v2BypassSkipCount = 0;
    this._disposed = false;

    this._captureBindState();
  }

  setV2Bypass(active) {
    this.v2BypassActive = Boolean(active);
    return this.v2BypassActive;
  }

  isV2Bypassed() {
    return this.v2BypassActive;
  }

  _inferBendSign(node, role) {
    if (role === 'arm_l_lower' || role === 'arm_r_lower') return -1;
    if (role === 'leg_bl_lower' || role === 'leg_br_lower') return -1;
    if (role === 'leg_fl_lower' || role === 'leg_fr_lower') return 1;
    if (role === 'leg_l_lower' || role === 'leg_r_lower') {
      if (this.isAvian) return -1;
      // Inspect 3D bind-pose upper -> lower -> foot vectors to detect digitigrade vs plantigrade knees
      let footChild = null;
      for (let i = 0; i < node.children.length; i += 1) {
        const ch = node.children[i];
        if (!ch.isMesh && ch.name) {
          footChild = ch;
          break;
        }
      }
      if (footChild) {
        const vUp = node.position;
        const vLo = footChild.position;
        const crossX = vUp.y * vLo.z - vUp.z * vLo.y;
        if (crossX < -0.0015) return -1;
      }
      return 1;
    }
    return 0;
  }

  _captureBindState() {
    if (!this.rootGroup) return;
    let wingAxisX = 0;
    let wingAxisZ = 0;
    let wingSamples = 0;

    this.rootGroup.traverse((node) => {
      if (!shouldTrackBoneNode(node, this.rootGroup)) return;
      const nameLower = String(node.name || '').toLowerCase();
      const role = classifyBoneRole(nameLower);
      const bendSign = this._inferBendSign(node, role);
      const restEuler = new THREE.Euler().setFromQuaternion(node.quaternion, 'XYZ');
      const rec = {
        node,
        name: node.name,
        nameLower,
        role,
        bendSign,
        restPos: node.position.clone(),
        restQuat: node.quaternion.clone(),
        restEuler,
        restScale: node.scale.clone(),
      };
      this.bones.push(rec);
      this.byNode.set(node, rec);

      if (role === 'root' && !this.rootNode) this.rootNode = rec;
      else if (role === 'pelvis' && !this.pelvisNode) this.pelvisNode = rec;
      else if (role === 'torso' && !this.torsoNode) this.torsoNode = rec;

      if (
        role === 'wing_l_inner' ||
        role === 'wing_l_wrist' ||
        role === 'wing_r_inner' ||
        role === 'wing_r_wrist'
      ) {
        wingAxisX += Math.abs(node.position.x);
        wingAxisZ += Math.abs(node.position.z);
        wingSamples += 1;
      }
    });

    this.wingBindFolded = wingSamples > 0 && wingAxisZ > wingAxisX * 1.15;

    if (this.torsoNode) {
      for (let i = 0; i < this.bones.length; i += 1) {
        const rec = this.bones[i];
        if (
          (rec.role === 'leg_l_upper' ||
            rec.role === 'leg_r_upper' ||
            rec.role === 'leg_fl_upper' ||
            rec.role === 'leg_bl_upper') &&
          rec.node.parent === this.torsoNode.node
        ) {
          this.legsAttachToTorso = true;
          break;
        }
      }
    }
  }

  getMetrics() {
    const jointPolarities = {};
    for (let i = 0; i < this.bones.length; i += 1) {
      const b = this.bones[i];
      if (b.bendSign !== 0) {
        jointPolarities[b.name] = b.bendSign;
      }
    }
    return {
      bodyHeightM: this.bodyHeightM,
      bodyLengthM: this.bodyLengthM,
      bodyWidthM: this.bodyWidthM,
      massScale: this.massScale,
      archetype: this.archetype,
      clade: this.clade,
      wingBindFolded: this.wingBindFolded,
      legsAttachToTorso: this.legsAttachToTorso,
      jointPolarities,
    };
  }

  stabilize(clipKey = 'idle', _dt = 0, _elapsed = 0, options = null) {
    if (this._disposed || this.bones.length === 0) return;
    if (
      this.v2BypassActive ||
      options?.isV2Migrated === true ||
      options?.route === 'v2' ||
      options?.skipLegacyStabilizer === true
    ) {
      this.v2BypassSkipCount += 1;
      return { skipped: true, reason: 'v2_authoritative_pose', route: 'v2', boneWrites: 0 };
    }
    const key = normalizeToken(clipKey || 'idle');
    if (key !== this._lastClipKey) {
      this._lastClipKey = key;
      this._seenNegativeHindFlex.clear();
    }

    const isIdle = key === 'idle';
    const isRestingStance = RESTING_STANCE_CLIPS.has(key);
    const isGroundedWing = !ACTIVE_WING_CLIPS.has(key);
    const isAirborne = AIRBORNE_CLIPS.has(key);

    // 1. Stabilize idle / resting-stance pelvis/torso jitter & plant stance legs cleanly
    if (isRestingStance) {
      if (isIdle) {
        // Keep leg-bearing base calm so planted legs never tremble
        const baseRec = this.pelvisNode || (this.legsAttachToTorso ? this.torsoNode : null);
        if (baseRec) {
          const maxBreatheY = Math.min(0.008, this.bodyHeightM * 0.008);
          const dy = clamp(baseRec.node.position.y - baseRec.restPos.y, -maxBreatheY * 0.4, maxBreatheY);
          baseRec.node.position.set(baseRec.restPos.x, baseRec.restPos.y + dy, baseRec.restPos.z);
          this._tmpEuler.setFromQuaternion(baseRec.node.quaternion, 'XYZ');
          baseRec.node.rotation.set(
            baseRec.restEuler.x + clamp(this._tmpEuler.x - baseRec.restEuler.x, -0.018, 0.018),
            baseRec.restEuler.y + clamp(this._tmpEuler.y - baseRec.restEuler.y, -0.025, 0.025),
            baseRec.restEuler.z + clamp(this._tmpEuler.z - baseRec.restEuler.z, -0.015, 0.015)
          );
        }
        if (this.rootNode) {
          this.rootNode.node.position.copy(this.rootNode.restPos);
        }
      }

      for (let i = 0; i < this.bones.length; i += 1) {
        const rec = this.bones[i];
        if (!isStanceLegRole(rec.role)) continue;
        rec.node.quaternion.copy(rec.restQuat);
        rec.node.position.copy(rec.restPos);
      }
    }

    const mlClade = resolveMotionLibraryClade(this.subject);
    const mlArchId = mlClade?.archetype || (this.isAvian ? 'avian_percher_and_raptor' : '');
    const isFlight = MOTION_LIBRARY_FLIGHT_TEMPLATES.has(key);
    const rad2deg = 180 / Math.PI;
    const deg2rad = Math.PI / 180;

    // 2. Enforce anatomical joint bend polarity, Wave-7 ROM clamping, & grounded bird wing-wrist clamp
    for (let i = 0; i < this.bones.length; i += 1) {
      const rec = this.bones[i];

      if (rec.bendSign !== 0) {
        this._tmpEuler.setFromQuaternion(rec.node.quaternion, 'XYZ');
        const rawRx = this._tmpEuler.x;
        let rx = rawRx;

        if (rec.role === 'arm_l_lower' || rec.role === 'arm_r_lower') {
          // Biped elbows bend forward (rx <= 0), NEVER backward
          if (rx > 0) {
            rx = -Math.min(0.88, rx * 0.65);
          }
          rx = clamp(rx, -2.25, 0.0);
        } else if ((rec.role === 'leg_l_lower' || rec.role === 'leg_r_lower') && rec.bendSign < 0) {
          // Avian intertarsal knee / digitigrade knee bends backward-heel (rx <= 0)
          if (rx > 0) {
            rx = -Math.min(0.95, rx * 0.78);
          }
          rx = clamp(rx, -1.65, 0.0);
        } else if (rec.role === 'leg_bl_lower' || rec.role === 'leg_br_lower') {
          // Quadruped hind hock (rx <= 0) - eliminate +77 deg forward whiplash!
          if (rawRx < -0.1) {
            this._seenNegativeHindFlex.set(rec.name, true);
          }
          const clampPositiveOnly =
            this._seenNegativeHindFlex.get(rec.name) ||
            (this.hasFittedGait && (this.clade === 'horse_cattle' || this.clade === 'deer'));
          if (rx > 0) {
            rx = clampPositiveOnly ? 0.0 : -Math.min(0.92, rx * 0.72);
          }
          rx = clamp(rx, -1.55, 0.0);
        } else if (rec.role === 'leg_fl_lower' || rec.role === 'leg_fr_lower') {
          // Quadruped front carpus folds cleanly backward (rx >= 0)
          if (rx < 0) {
            rx = Math.min(0.95, -rx * 0.72);
          }
          rx = clamp(rx, 0.0, 1.85);
        } else if ((rec.role === 'leg_l_lower' || rec.role === 'leg_r_lower') && rec.bendSign > 0) {
          // Plantigrade biped knee bends backward (rx >= 0), never snaps forward
          if (rx < 0) {
            rx = 0.0;
          }
          rx = clamp(rx, 0.0, 1.95);
        }

        if (rx !== rawRx) {
          rec.node.rotation.set(rx, this._tmpEuler.y, this._tmpEuler.z);
        }
      }

      if (_motionLibraryRuntime?.romJoints && Object.keys(_motionLibraryRuntime.romJoints).length > 0) {
        this._tmpEuler.setFromQuaternion(rec.node.quaternion, 'XYZ');
        const dRxDeg = (this._tmpEuler.x - rec.restEuler.x) * rad2deg;
        const dRyDeg = (this._tmpEuler.y - rec.restEuler.y) * rad2deg;
        const dRzDeg = (this._tmpEuler.z - rec.restEuler.z) * rad2deg;
        const clampedDeg = clampMotionLibraryJointDeg(rec.name, dRxDeg, dRyDeg, dRzDeg, {
          archetypeId: mlArchId,
          isFlight,
          bendSign: rec.bendSign,
        });
        if (
          Math.abs(clampedDeg.rx - dRxDeg) > 0.01 ||
          Math.abs(clampedDeg.ry - dRyDeg) > 0.01 ||
          Math.abs(clampedDeg.rz - dRzDeg) > 0.01
        ) {
          rec.node.rotation.set(
            rec.restEuler.x + clampedDeg.rx * deg2rad,
            rec.restEuler.y + clampedDeg.ry * deg2rad,
            rec.restEuler.z + clampedDeg.rz * deg2rad
          );
        }
      }

      if (isGroundedWing && this.isAvian) {
        if (rec.role === 'wing_l_wrist' || rec.role === 'wing_r_wrist') {
          this._tmpEuler.setFromQuaternion(rec.node.quaternion, 'XYZ');
          const maxWristZ = this.wingBindFolded ? 0.32 : 0.85;
          const clampedZ = clamp(this._tmpEuler.z, -maxWristZ, maxWristZ);
          if (clampedZ !== this._tmpEuler.z) {
            rec.node.rotation.set(this._tmpEuler.x, this._tmpEuler.y, clampedZ);
          }
        } else if (this.wingBindFolded && (rec.role === 'wing_l_shoulder' || rec.role === 'wing_r_shoulder')) {
          this._tmpEuler.setFromQuaternion(rec.node.quaternion, 'XYZ');
          const clampedZ = clamp(this._tmpEuler.z, -0.38, 0.38);
          if (clampedZ !== this._tmpEuler.z) {
            rec.node.rotation.set(this._tmpEuler.x, this._tmpEuler.y, clampedZ);
          }
        }
      }
    }

    // 3. Height-normalized root floor guard (>= -0.18 * bodyHeightM)
    const minDropY = -0.18 * this.bodyHeightM;
    const maxRiseY = (isAirborne ? 1.25 : 0.65) * this.bodyHeightM;
    const primaryRec = this.pelvisNode || this.torsoNode || this.rootNode;
    const rootDy = this.rootNode && this.rootNode !== primaryRec
      ? this.rootNode.node.position.y - this.rootNode.restPos.y
      : 0;
    if (this.rootNode && this.rootNode !== primaryRec && rootDy < minDropY) {
      this.rootNode.node.position.y = this.rootNode.restPos.y + minDropY;
    }
    if (primaryRec) {
      const currentRootDy = this.rootNode && this.rootNode !== primaryRec
        ? this.rootNode.node.position.y - this.rootNode.restPos.y
        : 0;
      const primDy = primaryRec.node.position.y - primaryRec.restPos.y;
      const totalDy = currentRootDy + primDy;
      if (totalDy < minDropY) {
        primaryRec.node.position.y = primaryRec.restPos.y + (minDropY - currentRootDy);
      } else if (totalDy > maxRiseY) {
        primaryRec.node.position.y = primaryRec.restPos.y + (maxRiseY - currentRootDy);
      }
    }
  }

  dispose() {
    this._disposed = true;
    this.v2BypassActive = false;
    this.bones.length = 0;
    this.byNode.clear();
    this._seenNegativeHindFlex.clear();
    this.rootNode = null;
    this.pelvisNode = null;
    this.torsoNode = null;
    this.rootGroup = null;
    this.subject = null;
  }
}

const OPTION_B_SIDES = new Set(['L', 'R', 'C']);
const OPTION_B_MAX_SOCKETS = 8;
const OPTION_B_HEX_RE = /^#[0-9a-f]{6}$/i;
const OPTION_B_PUPIL_SHAPES = new Set(Object.values(PUPIL_SHAPES));
const OPTION_B_AXIS_ROTATION = Object.freeze({
  z: Object.freeze([0, 0, 0]),
  '-z': Object.freeze([0, Math.PI, 0]),
  x: Object.freeze([0, Math.PI / 2, 0]),
  '-x': Object.freeze([0, -Math.PI / 2, 0]),
  y: Object.freeze([-Math.PI / 2, 0, 0]),
  '-y': Object.freeze([Math.PI / 2, 0, 0]),
});
const OPTION_B_AXIS_DIR = Object.freeze({
  z: Object.freeze([0, 0, 1]),
  '-z': Object.freeze([0, 0, -1]),
  x: Object.freeze([1, 0, 0]),
  '-x': Object.freeze([-1, 0, 0]),
  y: Object.freeze([0, 1, 0]),
  '-y': Object.freeze([0, -1, 0]),
});

function axisFromNormal(nx, ny, nz) {
  const ax = Math.abs(nx);
  const ay = Math.abs(ny);
  const az = Math.abs(nz);
  if (ax >= ay && ax >= az) return nx < 0 ? '-x' : 'x';
  if (ay >= ax && ay >= az) return ny < 0 ? '-y' : 'y';
  return nz < 0 ? '-z' : 'z';
}

function resolveOwningBoneForCornea(mesh) {
  let cur = mesh?.parent || null;
  while (cur) {
    if (typeof cur.name === 'string' && cur.name.length > 0) return cur;
    cur = cur.parent || null;
  }
  return mesh?.parent || null;
}

function getMeshToBoneMatrix(mesh, bone) {
  const m = new THREE.Matrix4();
  const chain = [];
  let cur = mesh;
  while (cur && cur !== bone) {
    chain.push(cur);
    cur = cur.parent;
  }
  for (let i = chain.length - 1; i >= 0; i -= 1) {
    if (typeof chain[i].updateMatrix === 'function') chain[i].updateMatrix();
    if (chain[i].matrix) m.multiply(chain[i].matrix);
  }
  return m;
}

/**
 * Extract per-eye connected clusters (local bbox, center, area-weighted outward normal,
 * dominant orthogonal axis) from explicit baked `eye_cornea` mesh nodes in each owning bone's
 * local frame.
 */
export function extractBakedCorneaClusters(explicitNodes, runtimeVs = null) {
  if (!Array.isArray(explicitNodes) || explicitNodes.length === 0) return [];
  const step = Number.isFinite(runtimeVs) && runtimeVs > 0 ? runtimeVs : 0.01;
  const invStep = 1 / step;
  const clusters = [];
  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const triCross = new THREE.Vector3();
  const triN = new THREE.Vector3();
  const normalMat = new THREE.Matrix3();

  for (let nIdx = 0; nIdx < explicitNodes.length; nIdx += 1) {
    const node = explicitNodes[nIdx];
    const geo = node?.geometry;
    const pos = geo?.getAttribute?.('position');
    if (!pos || pos.count < 3) continue;
    const nrm = geo.getAttribute?.('normal') || null;
    const idx = geo.index || null;
    const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
    if (triCount <= 0) continue;

    const bone = resolveOwningBoneForCornea(node);
    const boneName = bone?.name || '';
    const mat = getMeshToBoneMatrix(node, bone);
    const isIdentity =
      Math.abs(mat.elements[0] - 1) < 1e-6 &&
      Math.abs(mat.elements[5] - 1) < 1e-6 &&
      Math.abs(mat.elements[10] - 1) < 1e-6 &&
      Math.abs(mat.elements[12]) < 1e-6 &&
      Math.abs(mat.elements[13]) < 1e-6 &&
      Math.abs(mat.elements[14]) < 1e-6;
    if (!isIdentity) normalMat.getNormalMatrix(mat);

    const cellMap = new Map();
    const cellCoords = new Map();

    for (let t = 0; t < triCount; t += 1) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      v0.fromBufferAttribute(pos, i0);
      v1.fromBufferAttribute(pos, i1);
      v2.fromBufferAttribute(pos, i2);
      if (!isIdentity) {
        v0.applyMatrix4(mat);
        v1.applyMatrix4(mat);
        v2.applyMatrix4(mat);
      }
      if (
        !Number.isFinite(v0.x) || !Number.isFinite(v0.y) || !Number.isFinite(v0.z) ||
        !Number.isFinite(v1.x) || !Number.isFinite(v1.y) || !Number.isFinite(v1.z) ||
        !Number.isFinite(v2.x) || !Number.isFinite(v2.y) || !Number.isFinite(v2.z)
      ) {
        continue;
      }

      e1.subVectors(v1, v0);
      e2.subVectors(v2, v0);
      triCross.crossVectors(e1, e2);
      const area = triCross.length() * 0.5;
      if (!(area > 1e-12)) continue;

      if (nrm) {
        triN.set(
          nrm.getX(i0) + nrm.getX(i1) + nrm.getX(i2),
          nrm.getY(i0) + nrm.getY(i1) + nrm.getY(i2),
          nrm.getZ(i0) + nrm.getZ(i1) + nrm.getZ(i2)
        );
        if (!isIdentity) triN.applyMatrix3(normalMat);
        if (triN.lengthSq() > 1e-12) triN.normalize();
        else triN.copy(triCross).normalize();
      } else {
        triN.copy(triCross).normalize();
      }

      const cx = (v0.x + v1.x + v2.x) / 3;
      const cy = (v0.y + v1.y + v2.y) / 3;
      const cz = (v0.z + v1.z + v2.z) / 3;
      const ix = Math.round(cx * invStep);
      const iy = Math.round(cy * invStep);
      const iz = Math.round(cz * invStep);
      const key = `${ix},${iy},${iz}`;
      let cell = cellMap.get(key);
      if (!cell) {
        cell = {
          minX: Infinity, minY: Infinity, minZ: Infinity,
          maxX: -Infinity, maxY: -Infinity, maxZ: -Infinity,
          ax: 0, ay: 0, az: 0,
          triCount: 0,
        };
        cellMap.set(key, cell);
        cellCoords.set(key, [ix, iy, iz]);
      }
      const verts = [v0, v1, v2];
      for (let k = 0; k < 3; k += 1) {
        const vv = verts[k];
        if (vv.x < cell.minX) cell.minX = vv.x;
        if (vv.x > cell.maxX) cell.maxX = vv.x;
        if (vv.y < cell.minY) cell.minY = vv.y;
        if (vv.y > cell.maxY) cell.maxY = vv.y;
        if (vv.z < cell.minZ) cell.minZ = vv.z;
        if (vv.z > cell.maxZ) cell.maxZ = vv.z;
      }
      cell.ax += triN.x * area;
      cell.ay += triN.y * area;
      cell.az += triN.z * area;
      cell.triCount += 1;
    }

    const visited = new Set();
    for (const startKey of cellMap.keys()) {
      if (visited.has(startKey)) continue;
      const queue = [startKey];
      visited.add(startKey);
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      let ax = 0, ay = 0, az = 0;
      let triTotal = 0;

      for (let q = 0; q < queue.length; q += 1) {
        const curKey = queue[q];
        const cell = cellMap.get(curKey);
        if (cell.minX < minX) minX = cell.minX;
        if (cell.maxX > maxX) maxX = cell.maxX;
        if (cell.minY < minY) minY = cell.minY;
        if (cell.maxY > maxY) maxY = cell.maxY;
        if (cell.minZ < minZ) minZ = cell.minZ;
        if (cell.maxZ > maxZ) maxZ = cell.maxZ;
        ax += cell.ax;
        ay += cell.ay;
        az += cell.az;
        triTotal += cell.triCount;

        const [cx0, cy0, cz0] = cellCoords.get(curKey);
        for (let dx = -1; dx <= 1; dx += 1) {
          for (let dy = -1; dy <= 1; dy += 1) {
            for (let dz = -1; dz <= 1; dz += 1) {
              if (dx === 0 && dy === 0 && dz === 0) continue;
              const nKey = `${cx0 + dx},${cy0 + dy},${cz0 + dz}`;
              if (!visited.has(nKey) && cellMap.has(nKey)) {
                visited.add(nKey);
                queue.push(nKey);
              }
            }
          }
        }
      }

      if (triTotal <= 0) continue;
      const len = Math.hypot(ax, ay, az) || 1;
      const ux = ax / len;
      const uy = ay / len;
      const uz = az / len;
      const center = [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5];
      const side = center[0] < -step * 0.25 ? 'L' : center[0] > step * 0.25 ? 'R' : 'C';
      clusters.push({
        node,
        boneName,
        side,
        min: [minX, minY, minZ],
        max: [maxX, maxY, maxZ],
        center,
        areaNormal: [ax, ay, az],
        unitNormal: [ux, uy, uz],
        dominantAxis: axisFromNormal(ux, uy, uz),
        triCount: triTotal,
      });
    }
  }
  return clusters;
}

/**
 * Reconcile validated Option B `eyeSockets[]` against extracted baked `eye_cornea` clusters
 * at runtime `voxelSize`, snapping stale voxelSize, drifting centers, mismatched facing axes,
 * and oversized eyelid-spanning bounds tightly to the actual baked cornea opening.
 */
export function reconcileEyeSocketsWithBakedCornea(sockets, clusters, runtimeVs = null) {
  if (!Array.isArray(sockets) || sockets.length === 0 || !Array.isArray(clusters) || clusters.length === 0) {
    return {
      sockets: Array.isArray(sockets) ? [...sockets] : [],
      matchedPairs: [],
      fullyCoveredNodes: new Set(),
      reconciledCount: 0,
      adjustments: [],
    };
  }

  const usedClusterIdx = new Set();
  const matchedPairs = [];
  const resolvedSockets = [];
  const adjustments = [];
  let reconciledCount = 0;

  for (let i = 0; i < sockets.length; i += 1) {
    const s = sockets[i];
    let bestIdx = -1;
    let bestScore = Infinity;

    for (let cIdx = 0; cIdx < clusters.length; cIdx += 1) {
      if (usedClusterIdx.has(cIdx)) continue;
      const c = clusters[cIdx];
      if (c.boneName && s.bone && c.boneName !== s.bone) continue;
      const dist = Math.hypot(
        s.center[0] - c.center[0],
        s.center[1] - c.center[1],
        s.center[2] - c.center[2]
      );
      const sameSide = c.side === s.side || s.side === 'C' || c.side === 'C';
      // Prefer exact L/R side match even when stale voxelSize shifted socket center by 10cm.
      const score = sameSide ? dist : dist + 100;
      if (score < bestScore) {
        bestScore = score;
        bestIdx = cIdx;
      }
    }

    if (bestIdx < 0) {
      resolvedSockets.push(s);
      continue;
    }

    usedClusterIdx.add(bestIdx);
    const c = clusters[bestIdx];
    const vs = Number.isFinite(runtimeVs) && runtimeVs > 0 ? runtimeVs : s.voxelSize;
    const sockDir = OPTION_B_AXIS_DIR[s.axis] || [0, 0, 1];
    const align =
      sockDir[0] * c.unitNormal[0] +
      sockDir[1] * c.unitNormal[1] +
      sockDir[2] * c.unitNormal[2];
    const resolvedAxis = align < 0.35 ? c.dominantAxis : s.axis;
    const axIdx = resolvedAxis.endsWith('x') ? 0 : resolvedAxis.endsWith('y') ? 1 : 2;
    const axSign = resolvedAxis.startsWith('-') ? -1 : 1;

    const volMin = [c.min[0], c.min[1], c.min[2]];
    const volMax = [c.max[0], c.max[1], c.max[2]];
    // Flat single-face baked corneas (e.g. lateral 2x2 eyes where inner faces are culled)
    // have zero thickness along the facing axis; extend 1 voxel inward from the exposed front face.
    if (volMax[axIdx] - volMin[axIdx] < vs * 0.5) {
      if (axSign > 0) volMin[axIdx] = volMax[axIdx] - vs;
      else volMax[axIdx] = volMin[axIdx] + vs;
    }
    for (let k = 0; k < 3; k += 1) {
      if (k === axIdx) continue;
      if (volMax[k] - volMin[k] < vs * 0.5) {
        const mid = (volMin[k] + volMax[k]) * 0.5;
        volMin[k] = mid - vs * 0.5;
        volMax[k] = mid + vs * 0.5;
      }
    }
    const volCenter = [
      (volMin[0] + volMax[0]) * 0.5,
      (volMin[1] + volMax[1]) * 0.5,
      (volMin[2] + volMax[2]) * 0.5,
    ];

    const sockSpan = [
      s.bounds.max[0] - s.bounds.min[0],
      s.bounds.max[1] - s.bounds.min[1],
      s.bounds.max[2] - s.bounds.min[2],
    ];
    const volSpan = [
      volMax[0] - volMin[0],
      volMax[1] - volMin[1],
      volMax[2] - volMin[2],
    ];

    const vsMismatch = Math.abs(s.voxelSize - vs) > 1e-5;
    const facingMismatch = resolvedAxis !== s.axis;
    const centerDrift = Math.hypot(
      s.center[0] - volCenter[0],
      s.center[1] - volCenter[1],
      s.center[2] - volCenter[2]
    );
    const oversized =
      sockSpan[0] > volSpan[0] + vs * 0.51 ||
      sockSpan[1] > volSpan[1] + vs * 0.51 ||
      sockSpan[2] > volSpan[2] + vs * 0.51;
    const undersized =
      sockSpan[0] < volSpan[0] - vs * 0.51 ||
      sockSpan[1] < volSpan[1] - vs * 0.51 ||
      sockSpan[2] < volSpan[2] - vs * 0.51;
    const sockFront = axSign > 0
      ? s.center[axIdx] + sockSpan[axIdx] * 0.5
      : s.center[axIdx] - sockSpan[axIdx] * 0.5;
    const volFront = axSign > 0 ? volMax[axIdx] : volMin[axIdx];
    const frontDrift = Math.abs(sockFront - volFront);

    const needsReconcile =
      vsMismatch ||
      facingMismatch ||
      centerDrift > vs * 0.5 ||
      oversized ||
      undersized ||
      frontDrift > vs * 0.25;

    let finalSocket = s;
    if (needsReconcile) {
      reconciledCount += 1;
      finalSocket = Object.freeze({
        ...s,
        center: Object.freeze(volCenter),
        bounds: Object.freeze({
          min: Object.freeze(volMin),
          max: Object.freeze(volMax),
        }),
        axis: resolvedAxis,
        voxelSize: vs,
        reconciledFromBaked: true,
      });
      adjustments.push({
        side: s.side,
        bone: s.bone,
        vsMismatch,
        facingMismatch,
        centerDriftVoxels: +(centerDrift / vs).toFixed(3),
        oversized,
        undersized,
        frontDriftVoxels: +(frontDrift / vs).toFixed(3),
        origAxis: s.axis,
        resolvedAxis,
        origVs: s.voxelSize,
        resolvedVs: vs,
      });
    }

    resolvedSockets.push(finalSocket);
    matchedPairs.push({ socketIndex: i, socket: finalSocket, cluster: c });
  }

  const totalByNode = new Map();
  const matchedByNode = new Map();
  for (let i = 0; i < clusters.length; i += 1) {
    const node = clusters[i].node;
    totalByNode.set(node, (totalByNode.get(node) || 0) + 1);
  }
  for (let i = 0; i < matchedPairs.length; i += 1) {
    const node = matchedPairs[i].cluster.node;
    matchedByNode.set(node, (matchedByNode.get(node) || 0) + 1);
  }
  const fullyCoveredNodes = new Set();
  for (const [node, total] of totalByNode.entries()) {
    if ((matchedByNode.get(node) || 0) >= total && total > 0) {
      fullyCoveredNodes.add(node);
    }
  }

  return {
    sockets: resolvedSockets,
    matchedPairs,
    fullyCoveredNodes,
    reconciledCount,
    adjustments,
  };
}

// Socket colors arrive as numeric 0xRRGGBB or '#rrggbb' strings; both normalize to '#rrggbb'.
function readOptionBHex(v) {
  if (Number.isInteger(v) && v >= 0 && v <= 0xffffff) return `#${v.toString(16).padStart(6, '0')}`;
  return typeof v === 'string' && OPTION_B_HEX_RE.test(v) ? v.toLowerCase() : null;
}

function readOptionBVec3(v) {
  return Array.isArray(v) && v.length === 3 && v.every(Number.isFinite) ? Object.freeze([v[0], v[1], v[2]]) : null;
}

// Option B facings must be orthogonal grid axes; oblique facings are rejected, not rounded.
function snapOptionBFacing(facing) {
  const len = Math.hypot(facing[0], facing[1], facing[2]);
  if (!(len > 1e-9)) return null;
  for (let i = 0; i < 3; i += 1) {
    if (Math.abs(facing[i]) >= 0.999 * len) {
      return (facing[i] < 0 ? '-' : '') + 'xyz'[i];
    }
  }
  return null;
}

/**
 * Read and validate Option B `eyeSockets[]` pure-data sidecars (Skill 11 eye standard).
 * Coordinates are meters in the local frame of `bone`. Invalid sockets are dropped.
 * @returns {ReadonlyArray<object>}
 */
export function readOptionBEyeSockets(subject = {}) {
  const raw = subject?.handle?.eyeSockets ?? subject?.entry?.eyeSockets ?? subject?.eyeSockets;
  if (!Array.isArray(raw) || raw.length === 0) return Object.freeze([]);
  const out = [];
  for (const s of raw) {
    if (out.length >= OPTION_B_MAX_SOCKETS) break;
    if (!s || typeof s !== 'object') continue;
    const center = readOptionBVec3(s.center);
    const min = readOptionBVec3(s.bounds?.min);
    const max = readOptionBVec3(s.bounds?.max);
    const facing = readOptionBVec3(s.facing);
    const axis = facing ? snapOptionBFacing(facing) : null;
    if (!center || !min || !max || !axis) continue;
    if (!OPTION_B_SIDES.has(s.side) || typeof s.bone !== 'string' || s.bone.length === 0) continue;
    if (!(Number.isFinite(s.voxelSize) && s.voxelSize > 0)) continue;
    if (!(max[0] > min[0] && max[1] > min[1] && max[2] > min[2])) continue;
    out.push(
      Object.freeze({
        side: s.side,
        bone: s.bone,
        center,
        bounds: Object.freeze({ min, max }),
        axis,
        voxelSize: s.voxelSize,
        pupilShape: OPTION_B_PUPIL_SHAPES.has(s.pupilShape) ? s.pupilShape : null,
        irisHex: readOptionBHex(s.irisHex),
        eyelidHex: readOptionBHex(s.eyelidHex),
        nocturnal: s.nocturnal === true,
      })
    );
  }
  return Object.freeze(out);
}

// Strictly bounded integer micro-voxel pupil aperture [cols, rows] (ALWAYS <= 60% of eye face span;
// eliminates the old 100%-spanning pure-black line bar across VerticalSlit and HorizontalRect eyes).
export function computeBoundedPupilMicro(shape, dilation, microCols, microRows) {
  const d = clamp(Number.isFinite(dilation) ? dilation : 0.5, 0, 1);
  const maxC = Math.max(1, Math.floor(microCols * 0.6));
  const maxR = Math.max(1, Math.floor(microRows * 0.6));
  if (shape === PUPIL_SHAPES.VERTICAL_SLIT) {
    const pc = clamp(Math.round(1 + d * d * (maxC - 1)), 1, maxC);
    const pr = clamp(Math.round(Math.max(1, maxR * (0.72 + 0.28 * d))), 1, maxR);
    return [pc, pr];
  }
  if (shape === PUPIL_SHAPES.HORIZONTAL_RECT) {
    const pc = clamp(Math.round(Math.max(1, maxC * (0.72 + 0.28 * d))), 1, maxC);
    const pr = clamp(Math.round(1 + d * d * (maxR - 1)), 1, maxR);
    return [pc, pr];
  }
  const side = Math.min(maxC, maxR);
  const sq = clamp(Math.round(1 + d * (side - 1)), 1, side);
  return [sq, sq];
}

// Grid-aligned center offset for an integer span inside a grid of `total` cells of size `cell`.
function optionBGridCenter(total, count, cell) {
  const lead = Math.floor((total - count) / 2);
  return -(total * cell) / 2 + (lead + count / 2) * cell;
}

// Pick luminous nocturnal iris rim hue: emerald if iris is green-dominant, otherwise rich nocturnal amber-gold.
function resolveNocturnalRimHex(irisColor) {
  if (irisColor && irisColor.g > irisColor.r * 1.15 && irisColor.g > irisColor.b * 1.05) {
    return '#48ee8c';
  }
  return '#fac848';
}

/**
 * Living procedural creature eye controller (Approved Option 2 Near LOD0 + Option 1 Far LOD1):
 * - Mounts ONLY when the asset provides validated `eyeSockets[]` sidecars or explicit
 *   `eye_cornea` voxel buffers (`material.name` / `userData.materialKey`); otherwise it
 *   stays unmounted and adds 0 meshes
 * - Distance-adaptive LOD switching (ZERO Option 3):
 *   - Near (LOD0, distance < 4.5m): Option 2 (Rev C3 crisp stylized RPG voxel eye) flush
 *     recessed inside the 1v orbital socket along exact `socket.facing` (`±X` side-eyed,
 *     `+Z` front-eyed) with clean upper-down flush `eyelid_skin` shutter + dark lash crease,
 *     vivid luminous nocturnal amber-gold/emerald iris rim + bright catchlight in Night mode
 *   - Far (LOD1, distance >= 4.5m): Option 1 (Refined luminous micro-iris + strictly bounded
 *     dark pupil <= 60% height/width) for crisp readability from afar
 * - Supports `Compound` arthropod faceted ommatidia sockets (zero silent `null` drops)
 * - NEVER synthesizes `SphereGeometry` / `CircleGeometry` eyeballs or protruding slabs
 * - Strict idempotent GPU disposal of every geometry and material it created
 */
export class LivingEyeController {
  constructor(rootGroup, subject = {}) {
    this.rootGroup = rootGroup;
    this.subject = subject;
    const { tokenStr, words, archetype } = extractSubjectTokens(subject);
    this.familyToken = tokenStr || 'creature';
    this._familyWords = words;
    this.archetype = archetype;
    this.seed = deterministicHash(this.familyToken);
    this.pupilShape = resolveCreaturePupilShape(subject);
    this.eyeSockets = readOptionBEyeSockets(subject);
    this.nocturnal = isNocturnalCreature(subject) || this.eyeSockets.some((s) => s.nocturnal);

    this.mounted = false;
    this.optionB = false;
    this.eyeScheme = 'option2_near_option1_far';
    this.explicitNodes = [];
    this._hiddenExplicitNodes = [];
    this.reconciledSockets = [];
    this.reconciliationReport = null;
    this.mountedRoots = [];
    this.eyeAssemblies = [];
    this._geos = [];
    this._mats = [];

    this._clock = 0;
    this._ambientOverride = 'auto';
    this._hostileOverride = false;
    this._lodOverride = 'auto';
    this._activeLod = 0;
    this._lastDistanceM = 1.8;
    this._lightPresetId = 'daylight_workshop';
    this._tmpWorldPos = new THREE.Vector3();
    this._lastState = sampleCreatureEyeState({
      subject,
      primitive: 'idle',
      ambientLight01: 0.9,
      timeSec: 0,
      seed: this.seed,
    });
    this._disposed = false;

    this._mount();
  }

  _mount() {
    if (!this.rootGroup) return;
    if (hasWordToken(this.familyToken, this._familyWords, EYELESS_TOKENS) && this.archetype === 'slime_elemental') {
      return;
    }

    const foundExplicit = [];
    this.rootGroup.traverse((node) => {
      if (node.userData && node.userData.isTurn24EyeNode) return;
      if (!node.isMesh) return;
      const matName = String(node.material?.name || '').toLowerCase();
      const matKey = String(node.userData?.materialKey || '').toLowerCase();
      if (matName === 'eye_cornea' || matKey === 'eye_cornea') {
        foundExplicit.push(node);
      }
    });
    for (let i = 0; i < foundExplicit.length; i += 1) {
      const mat = foundExplicit[i].material;
      if (mat && Number.isFinite(mat.roughness) && mat.roughness > 0.08) mat.roughness = 0.06;
    }
    this.explicitNodes = foundExplicit;

    const runtimeVs =
      this.subject?.handle?.stats?.voxelSizeMeters ??
      this.subject?.voxelSizeMeters ??
      this.subject?.entry?.voxelSizeMeters ??
      null;

    let socketsToMount = this.eyeSockets;
    let coveredExplicitNodes = null;
    if (foundExplicit.length > 0 && this.eyeSockets.length > 0) {
      const clusters = extractBakedCorneaClusters(foundExplicit, runtimeVs);
      const reconciled = reconcileEyeSocketsWithBakedCornea(this.eyeSockets, clusters, runtimeVs);
      socketsToMount = reconciled.sockets;
      coveredExplicitNodes = reconciled.fullyCoveredNodes;
      this.reconciledSockets = Object.freeze(socketsToMount);
      this.reconciliationReport = Object.freeze({
        bakedClusterCount: clusters.length,
        reconciledCount: reconciled.reconciledCount,
        hiddenExplicitCount: 0,
        adjustments: Object.freeze(reconciled.adjustments),
      });
    } else {
      this.reconciledSockets = Object.freeze([...this.eyeSockets]);
    }

    const mountedByBone = new Map();
    for (let i = 0; i < socketsToMount.length; i += 1) {
      const ok = this._mountOptionBSocket(socketsToMount[i], i);
      if (ok) {
        const bName = socketsToMount[i].bone;
        mountedByBone.set(bName, (mountedByBone.get(bName) || 0) + 1);
      }
    }
    this.optionB = this.eyeAssemblies.length > 0;

    // Suppress baked eye_cornea meshes that were replaced by procedural Option 2 assemblies
    // so creatures NEVER show two pairs of eyes simultaneously.
    if (this.optionB && coveredExplicitNodes && coveredExplicitNodes.size > 0) {
      for (const node of coveredExplicitNodes) {
        const ownerBone = resolveOwningBoneForCornea(node);
        const ownerName = ownerBone?.name || '';
        if (ownerName && !(mountedByBone.get(ownerName) > 0)) continue;
        this._hiddenExplicitNodes.push({ node, prevVisible: node.visible });
        node.visible = false;
      }
      if (this.reconciliationReport) {
        this.reconciliationReport = Object.freeze({
          ...this.reconciliationReport,
          hiddenExplicitCount: this._hiddenExplicitNodes.length,
        });
      }
    }

    if (foundExplicit.length > 0 || this.optionB) {
      this.mounted = true;
      this.update(0, { primitive: 'idle', lightPresetId: this._lightPresetId, paused: false });
    }
  }

  _mountOptionBSocket(socket, index) {
    const bone = this.rootGroup.getObjectByName(socket.bone);
    if (!bone) return false;
    const vs = socket.voxelSize;
    const pv = vs / 2;
    const { min, max } = socket.bounds;
    const dx = max[0] - min[0];
    const dy = max[1] - min[1];
    const dz = max[2] - min[2];
    const ax = socket.axis.replace('-', '');
    const [width, height, depth] = ax === 'x' ? [dz, dy, dx] : ax === 'y' ? [dx, dz, dy] : [dx, dy, dz];
    const cols = Math.max(1, Math.round(width / vs));
    const rows = Math.max(1, Math.round(height / vs));

    if (!this._voxelGeo) {
      this._voxelGeo = new THREE.BoxGeometry(1, 1, 1);
      this._geos.push(this._voxelGeo);
    }

    const irisColor = socket.irisHex ? new THREE.Color(socket.irisHex) : new THREE.Color('#d8a030');
    const nocturnalRimHex = resolveNocturnalRimHex(irisColor);
    const nocturnalRimColor = new THREE.Color(nocturnalRimHex);
    const limbalColor = irisColor.clone().multiplyScalar(0.45);
    const lidBaseHex = socket.eyelidHex ?? '#5a4636';
    const lashColor = new THREE.Color(lidBaseHex).multiplyScalar(0.32);
    const backingColor = new THREE.Color(lidBaseHex).multiplyScalar(0.42);

    const backingMat = new THREE.MeshStandardMaterial({
      name: 'eye_socket_backing',
      color: backingColor,
      roughness: 0.88,
      metalness: 0,
      flatShading: true,
    });
    const lidMat = new THREE.MeshStandardMaterial({
      name: 'eyelid_skin',
      color: lidBaseHex,
      roughness: 0.82,
      metalness: 0,
      flatShading: true,
    });
    const lashMat = new THREE.MeshStandardMaterial({
      name: 'eyelid_lash_crease',
      color: lashColor,
      roughness: 0.88,
      metalness: 0,
      flatShading: true,
    });
    const scleraMat = new THREE.MeshStandardMaterial({
      name: 'eye_sclera_corner',
      color: '#ede6d8',
      roughness: 0.22,
      metalness: 0,
      flatShading: true,
    });
    const irisMat = new THREE.MeshStandardMaterial({
      name: 'eye_iris_base',
      color: irisColor,
      roughness: 0.14,
      metalness: 0.02,
      emissive: irisColor,
      emissiveIntensity: 0,
      flatShading: true,
    });
    const irisRimMat = new THREE.MeshStandardMaterial({
      name: 'eye_nocturnal_iris_rim',
      color: irisColor.clone().lerp(nocturnalRimColor, 0.35),
      roughness: 0.10,
      metalness: 0.02,
      emissive: nocturnalRimColor,
      emissiveIntensity: 0,
      flatShading: true,
    });
    const limbalMat = new THREE.MeshStandardMaterial({
      name: 'eye_limbal_ring',
      color: limbalColor,
      roughness: 0.24,
      metalness: 0.02,
      flatShading: true,
    });
    const pupilMat = new THREE.MeshStandardMaterial({
      name: 'eye_pupil_aperture',
      color: '#120e0c',
      roughness: 0.06,
      metalness: 0.02,
      emissive: '#000000',
      emissiveIntensity: 0,
      flatShading: true,
    });
    const catchMat = new THREE.MeshBasicMaterial({ name: 'eye_catchlight', color: '#fffdf2' });
    const compoundDarkMat = new THREE.MeshStandardMaterial({
      name: 'eye_compound_facet_dark',
      color: irisColor.clone().multiplyScalar(0.55),
      roughness: 0.14,
      metalness: 0.18,
      emissive: irisColor,
      emissiveIntensity: 0.05,
      flatShading: true,
    });
    const compoundBrightMat = new THREE.MeshStandardMaterial({
      name: 'eye_compound_facet_bright',
      color: irisColor.clone().lerp(new THREE.Color('#ffffff'), 0.22),
      roughness: 0.08,
      metalness: 0.24,
      emissive: irisColor,
      emissiveIntensity: 0.12,
      flatShading: true,
    });

    this._mats.push(
      backingMat,
      lidMat,
      lashMat,
      scleraMat,
      irisMat,
      irisRimMat,
      limbalMat,
      pupilMat,
      catchMat,
      compoundDarkMat,
      compoundBrightMat
    );

    const makeVoxel = (mat, name) => {
      const mesh = new THREE.Mesh(this._voxelGeo, mat);
      mesh.name = name;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.userData.isTurn24EyeNode = true;
      return mesh;
    };

    const group = new THREE.Group();
    group.name = `Turn24OptionBEye_${socket.side}${index}`;
    group.userData.isTurn24EyeNode = true;
    group.position.set(socket.center[0], socket.center[1], socket.center[2]);
    const rot = OPTION_B_AXIS_ROTATION[socket.axis];
    group.rotation.set(rot[0], rot[1], rot[2]);

    // Solid recessed orbital backing seals the cavity whenever baked eye_cornea is hidden
    const backing = makeVoxel(backingMat, `${group.name}_backing`);
    const backDepth = Math.max(pv * 0.4, depth - pv * 0.48);
    backing.scale.set(cols * vs, rows * vs, backDepth);
    backing.position.set(0, 0, -depth * 0.5 + backDepth * 0.5);

    // Shared flush eyelid shutter + Rev C3 lash crease
    const lid = makeVoxel(lidMat, `${group.name}_eyelid`);
    const lashBar = makeVoxel(lashMat, `${group.name}_lash_bar`);
    // Shared bounded pupil & primary specular catchlight (kept directly referenced for API compatibility)
    const pupil = makeVoxel(pupilMat, `${group.name}_pupil`);
    const catchlight = makeVoxel(catchMat, `${group.name}_catchlight`);

    // LOD0 Near subtree: Option 2 (Rev C3 crisp stylized RPG voxel eye + luminous nocturnal iris rim)
    const nearGroup = new THREE.Group();
    nearGroup.name = `${group.name}_lod0_option2_near`;
    nearGroup.userData.isTurn24EyeNode = true;
    const scleraOuter = makeVoxel(scleraMat, `${group.name}_sclera_outer`);
    const irisBase = makeVoxel(irisMat, `${group.name}_iris_base`);
    const irisRim = makeVoxel(irisRimMat, `${group.name}_iris_rim`);
    nearGroup.add(irisBase, scleraOuter, irisRim);

    // LOD1 Far subtree: Option 1 (Refined luminous micro-iris + outer limbal ring + bounded pupil)
    const farGroup = new THREE.Group();
    farGroup.name = `${group.name}_lod1_option1_far`;
    farGroup.userData.isTurn24EyeNode = true;
    const farLimbal = makeVoxel(limbalMat, `${group.name}_far_limbal`);
    const farIris = makeVoxel(irisRimMat, `${group.name}_far_iris`);
    farGroup.add(farLimbal, farIris);
    farGroup.visible = false;

    // Compound arthropod ommatidia subtree (2x2 faceted chitin grid, flush recessed)
    const compoundGroup = new THREE.Group();
    compoundGroup.name = `${group.name}_compound_facets`;
    compoundGroup.userData.isTurn24EyeNode = true;
    const compoundFacets = [];
    for (let r = 0; r < 2; r += 1) {
      for (let c = 0; c < 2; c += 1) {
        const fMat = (r + c) % 2 === 0 ? compoundDarkMat : compoundBrightMat;
        const fm = makeVoxel(fMat, `${group.name}_facet_${c}_${r}`);
        compoundFacets.push(fm);
        compoundGroup.add(fm);
      }
    }
    compoundGroup.visible = false;

    group.add(backing, nearGroup, farGroup, compoundGroup, pupil, catchlight, lid, lashBar);
    bone.add(group);
    this.mountedRoots.push(group);

    this.eyeAssemblies.push({
      socket,
      group,
      backing,
      nearGroup,
      farGroup,
      compoundGroup,
      compoundFacets,
      scleraOuter,
      irisBase,
      irisRim,
      farLimbal,
      farIris,
      lid,
      lashBar,
      pupil,
      catchlight,
      backingMat,
      lidMat,
      lashMat,
      scleraMat,
      irisMat,
      irisRimMat,
      limbalMat,
      pupilMat,
      catchMat,
      compoundDarkMat,
      compoundBrightMat,
      irisColor,
      nocturnalRimColor,
      vs,
      pv,
      cols,
      rows,
      depth,
      microCols: cols * 2,
      microRows: rows * 2,
      front: depth / 2,
      lodLevel: 0,
      lodMode: EYE_SCHEMES.OPTION2_NEAR,
      pupilWidthRatio: 0,
      pupilHeightRatio: 0,
      flushRecessed: true,
    });
    return true;
  }

  _resolveLodForAssembly(a, options = {}) {
    if (this._lodOverride === 'near' || this._lodOverride === 0) return 0;
    if (this._lodOverride === 'far' || this._lodOverride === 1) return 1;
    let dist = Number.isFinite(options.distanceM) ? options.distanceM : null;
    if (dist === null && options.camera && options.camera.position) {
      a.group.getWorldPosition(this._tmpWorldPos);
      dist = options.camera.position.distanceTo(this._tmpWorldPos);
    }
    if (dist === null) dist = this._lastDistanceM;
    else this._lastDistanceM = dist;
    return dist >= EYE_LOD_SWITCH_DISTANCE_M ? 1 : 0;
  }

  _updateOptionBAssembly(a, state, options = {}) {
    const { vs, pv, cols, rows, microCols, microRows, front } = a;
    const W = cols * vs;
    const H = rows * vs;
    const shape = a.socket.pupilShape ?? state.pupilShape ?? this.pupilShape;
    const isCompound = shape === PUPIL_SHAPES.COMPOUND;
    const lod = this._resolveLodForAssembly(a, options);
    a.lodLevel = lod;
    a.lodMode = lod === 1 ? EYE_SCHEMES.OPTION1_FAR : EYE_SCHEMES.OPTION2_NEAR;
    this._activeLod = lod;

    // Strictly flush recessed Z coordinates inside the 1v orbital socket (ZERO floating protruding slab!)
    const zBack = front - pv * 0.42;
    const zIris = front - pv * 0.34;
    const zRim = front - pv * 0.25;
    const zPupil = front - pv * 0.16;
    const zCatch = front - pv * 0.08;
    const zLid = front - pv * 0.22;
    const zLash = front - pv * 0.04;

    // Clean upper-down flush eyelid_skin shutter (integer whole-voxel rows from top)
    const closedRows = isCompound ? 0 : Math.min(rows, Math.round(clamp(state.blinkClosed, 0, 1) * rows));
    a.lid.visible = closedRows > 0;
    if (closedRows > 0) {
      a.lid.scale.set(W, closedRows * vs, pv * 0.44);
      a.lid.position.set(0, H * 0.5 - (closedRows * vs) * 0.5, zLid);
    } else {
      // Keep hidden shutter strictly retracted flush inside socket bounds
      a.lid.scale.set(W, 0.0001, pv * 0.44);
      a.lid.position.set(0, H * 0.5, zLid);
    }

    // Rev C3 signature crisp horizontal lash crease on Half-Blink or Closed-Blink (Option 2 Near)
    const showLash = !isCompound && lod === 0 && closedRows > 0;
    a.lashBar.visible = showLash;
    if (showLash) {
      const lashY = closedRows >= rows ? 0 : H * 0.5 - closedRows * vs + pv * 0.12;
      a.lashBar.scale.set(W, pv * 0.24, pv * 0.08);
      a.lashBar.position.set(0, lashY, zLash);
    }

    // Strictly bounded pupil aperture (<= 60% height & width — ZERO 100%-spanning black bar!)
    const [pc, pr] = computeBoundedPupilMicro(shape, state.pupilDilation, microCols, microRows);
    a.pupilWidthRatio = pc / microCols;
    a.pupilHeightRatio = pr / microRows;

    const darkNight = this.getEffectiveAmbientLight() < 0.45;
    const isNightEye = darkNight || state.mood === 'Nocturnal';
    const openFactor = clamp(1 - state.blinkClosed, 0, 1);
    const isFullyClosed = closedRows >= rows;

    // Toggle LOD subtrees cleanly: Compound vs LOD0 (Option 2 Near) vs LOD1 (Option 1 Far)
    a.compoundGroup.visible = isCompound;
    a.nearGroup.visible = !isCompound && lod === 0 && !isFullyClosed;
    a.farGroup.visible = !isCompound && lod === 1 && !isFullyClosed;

    if (isCompound) {
      // Faceted ommatidia micro-voxel grid flush inside the socket
      a.pupil.visible = false;
      const fw = W * 0.5;
      const fh = H * 0.5;
      for (let i = 0; i < a.compoundFacets.length; i += 1) {
        const fc = i % 2;
        const fr = Math.floor(i / 2);
        const fm = a.compoundFacets[i];
        fm.scale.set(fw * 0.96, fh * 0.96, pv * 0.34);
        fm.position.set(-W * 0.25 + fc * fw, H * 0.25 - fr * fh, zRim);
      }
      const glow = Math.max(state.nightGlow, this._hostileOverride ? 0.55 : 0.08);
      if (this._hostileOverride) {
        const [ir, ig, ib] = state.irisTintRgb;
        a.compoundBrightMat.emissive.setRGB(ir, ig, ib);
        a.compoundDarkMat.emissive.setRGB(ir, ig, ib);
      } else {
        a.compoundBrightMat.emissive.copy(a.irisColor);
        a.compoundDarkMat.emissive.copy(a.irisColor);
      }
      a.compoundBrightMat.emissiveIntensity = glow;
      a.compoundDarkMat.emissiveIntensity = glow * 0.45;
    } else if (lod === 0) {
      // Option 2 Near (Rev C3 crisp stylized RPG voxel eye)
      a.pupil.visible = !isFullyClosed;
      a.irisBase.scale.set(W, H, pv * 0.22);
      a.irisBase.position.set(0, 0, zBack);

      // Soft warm sclera corner accent on outer corner (Rev C3 readability)
      const isSideFaced = a.socket.axis === 'x' || a.socket.axis === '-x';
      const outerSign = isSideFaced
        ? (a.socket.axis === 'x' ? 1 : -1)
        : (a.socket.side === 'L' ? -1 : 1);
      const scleraW = Math.max(pv, W * 0.24);
      a.scleraOuter.visible = shape !== PUPIL_SHAPES.GLOWING_CORE;
      a.scleraOuter.scale.set(scleraW, H, pv * 0.24);
      a.scleraOuter.position.set(outerSign * (W * 0.5 - scleraW * 0.5), 0, zIris);

      // Luminous iris rim surrounding the bounded dilated pupil (Fixes Cat Night-Eye flatness!)
      const rimW = Math.min(W, (pc + 2) * pv);
      const rimH = Math.min(H, (pr + 2) * pv);
      a.irisRim.scale.set(rimW, rimH, pv * 0.24);
      a.irisRim.position.set(0, 0, zRim);
    } else {
      // Option 1 Far (Refined luminous micro-iris + bounded dark pupil <= 60%)
      a.pupil.visible = !isFullyClosed;
      a.farLimbal.scale.set(W, H, pv * 0.22);
      a.farLimbal.position.set(0, 0, zBack);
      const innerW = Math.max(pv * 2, W - pv * 0.6);
      const innerH = Math.max(pv * 2, H - pv * 0.6);
      a.farIris.scale.set(innerW, innerH, pv * 0.24);
      a.farIris.position.set(0, 0, zRim);
    }

    // Bounded dark pupil flush inside the iris rim
    if (a.pupil.visible) {
      a.pupil.scale.set(pc * pv, pr * pv, pv * 0.20);
      a.pupil.position.set(optionBGridCenter(microCols, pc, pv), optionBGridCenter(microRows, pr, pv), zPupil);
    }

    // Crisp specular catchlight flush inside cornea (bright white-gold in night mode too!)
    const catchCol = a.socket.side === 'R' ? Math.min(1, microCols - 1) : Math.max(0, microCols - 2);
    const catchRow = Math.min(1, microRows - 1);
    a.catchlight.visible = !isFullyClosed && state.catchlightGain > 0.15 && catchRow >= closedRows * 2;
    a.catchlight.scale.set(pv, pv, pv * 0.14);
    a.catchlight.position.set(
      -(microCols * pv) / 2 + (catchCol + 0.5) * pv,
      (microRows * pv) / 2 - (catchRow + 0.5) * pv,
      zCatch
    );

    // Night-Eye Luminous Rim & Hostile Mood Tint (Cat Night-Eye Fix!)
    let rimGlow = 0;
    let pupilGlow = 0;
    if (this._hostileOverride) {
      const [ir, ig, ib] = state.irisTintRgb;
      a.irisRimMat.emissive.setRGB(ir, ig, ib);
      a.irisMat.emissive.setRGB(ir, ig, ib);
      a.pupilMat.emissive.setRGB(ir, ig, ib);
      rimGlow = 0.72 * openFactor;
      pupilGlow = 0.55 * openFactor;
    } else if (isNightEye && (a.socket.nocturnal || this.nocturnal || shape === PUPIL_SHAPES.VERTICAL_SLIT)) {
      // Bright glowing nocturnal amber-gold / emerald iris rim matching Option 1's rich look!
      a.irisRimMat.emissive.copy(a.nocturnalRimColor);
      a.irisMat.emissive.copy(a.nocturnalRimColor);
      a.pupilMat.emissive.copy(a.nocturnalRimColor);
      rimGlow = Math.max(0.78, state.nightGlow * 1.35) * openFactor;
      pupilGlow = Math.max(0.24, state.nightGlow * 0.42) * openFactor;
      a.scleraMat.color.set('#b8a57a');
    } else if (isNightEye) {
      a.irisRimMat.emissive.copy(a.irisColor);
      a.irisMat.emissive.copy(a.irisColor);
      a.pupilMat.emissive.copy(a.irisColor);
      rimGlow = Math.max(0.32, state.nightGlow * 0.85) * openFactor;
      pupilGlow = Math.max(0.10, state.nightGlow * 0.30) * openFactor;
      a.scleraMat.color.set('#cfc6b4');
    } else if (shape === PUPIL_SHAPES.GLOWING_CORE) {
      a.irisRimMat.emissive.copy(a.irisColor);
      a.irisMat.emissive.copy(a.irisColor);
      a.pupilMat.emissive.copy(a.irisColor);
      rimGlow = 0.58 * openFactor;
      pupilGlow = 0.42 * openFactor;
      a.scleraMat.color.set('#ede6d8');
    } else {
      a.irisRimMat.emissive.copy(a.irisColor);
      a.irisMat.emissive.copy(a.irisColor);
      a.pupilMat.emissive.setRGB(0, 0, 0);
      rimGlow = Math.max(0.08, state.nightGlow * 0.5) * openFactor;
      pupilGlow = 0;
      a.scleraMat.color.set('#ede6d8');
    }

    a.irisRimMat.emissiveIntensity = rimGlow;
    a.irisMat.emissiveIntensity = rimGlow * 0.65;
    a.pupilMat.emissiveIntensity = pupilGlow;
  }

  setEyeLodOverride(mode) {
    if (mode === 'near' || mode === 0 || mode === EYE_SCHEMES.OPTION2_NEAR) {
      this._lodOverride = 'near';
    } else if (mode === 'far' || mode === 1 || mode === EYE_SCHEMES.OPTION1_FAR) {
      this._lodOverride = 'far';
    } else {
      this._lodOverride = 'auto';
    }
    this.update(0, { lightPresetId: this._lightPresetId, paused: true });
  }

  getEyeLod() {
    return this._activeLod;
  }

  getEyeScheme() {
    return this._activeLod === 1 ? EYE_SCHEMES.OPTION1_FAR : EYE_SCHEMES.OPTION2_NEAR;
  }

  setLightPresetId(presetId) {
    this._lightPresetId = String(presetId || 'daylight_workshop');
    if (this._ambientOverride === 'auto') {
      this.update(0, { lightPresetId: this._lightPresetId, paused: true });
    }
  }

  setAmbientOverride(mode) {
    this._ambientOverride = mode === 'day' || mode === 'night' ? mode : 'auto';
    this.update(0, { lightPresetId: this._lightPresetId, paused: true });
  }

  getAmbientMode() {
    if (this._ambientOverride === 'day' || this._ambientOverride === 'night') {
      return this._ambientOverride;
    }
    return this.getEffectiveAmbientLight() < 0.45 ? 'night' : 'day';
  }

  getEffectiveAmbientLight() {
    if (this._ambientOverride === 'day') return 0.92;
    if (this._ambientOverride === 'night') return 0.1;
    return LIGHT_PRESET_AMBIENT[this._lightPresetId] ?? 0.85;
  }

  setHostileMood(enabled) {
    this._hostileOverride = Boolean(enabled);
    this.update(0, { lightPresetId: this._lightPresetId, paused: true });
  }

  isHostileMood() {
    return this._hostileOverride;
  }

  triggerBlink(durationSec = 0.22) {
    if (this._disposed) return false;
    this._manualBlinkRemaining = Math.max(0.08, Math.min(0.6, Number(durationSec) || 0.22));
    this._manualBlinkDuration = this._manualBlinkRemaining;
    this.update(0, { lightPresetId: this._lightPresetId, paused: true });
    return true;
  }

  getState() {
    return this._lastState;
  }

  update(dt = 0, options = {}) {
    if (this._disposed) return this._lastState;
    if (options.lightPresetId) {
      this._lightPresetId = String(options.lightPresetId);
    }
    const safeDt = !options.paused && Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
    if (safeDt > 0) {
      this._clock += safeDt;
    }

    const baseState = sampleCreatureEyeState({
      subject: this.subject,
      primitive: options.primitive || 'idle',
      ambientLight01: this.getEffectiveAmbientLight(),
      alertness01: options.alertness01 ?? (this._hostileOverride ? 0.95 : 0.25),
      timeSec: this._clock,
      seed: this.seed,
      forceMood: this._hostileOverride ? 'hostile_crimson' : null,
    });

    let state = baseState;
    if (this._manualBlinkRemaining > 0) {
      const dur = this._manualBlinkDuration || 0.22;
      const progress =
        safeDt === 0 && this._manualBlinkRemaining === dur
          ? 0.5
          : clamp(1 - this._manualBlinkRemaining / dur, 0, 1);
      const pulse = Math.sin(progress * Math.PI);
      const mergedBlink = Math.max(baseState.blinkClosed, clamp(pulse, 0, 1));
      if (safeDt > 0) {
        this._manualBlinkRemaining = Math.max(0, this._manualBlinkRemaining - safeDt);
      }
      if (mergedBlink !== baseState.blinkClosed) {
        state = Object.freeze({
          ...baseState,
          blinkClosed: Math.round(mergedBlink * 1000) / 1000,
          catchlightGain: mergedBlink > 0.7 ? 0 : baseState.catchlightGain,
        });
      }
    }
    this._lastState = state;

    if (!this.mounted) return state;

    if (this.explicitNodes.length > 0) {
      const [ir, ig, ib] = state.irisTintRgb;
      const hostileBoost = this._hostileOverride ? 0.55 : 0;
      const intensity = Math.max(state.nightGlow * 1.1, hostileBoost);
      for (let i = 0; i < this.explicitNodes.length; i += 1) {
        const node = this.explicitNodes[i];
        if (!node.visible) continue;
        if (node.material && node.material.emissive) {
          node.material.emissive.setRGB(ir, ig, ib);
          node.material.emissiveIntensity = intensity;
        }
      }
    }
    for (let i = 0; i < this.eyeAssemblies.length; i += 1) {
      this._updateOptionBAssembly(this.eyeAssemblies[i], state, options);
    }

    return state;
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    for (let i = 0; i < this._hiddenExplicitNodes.length; i += 1) {
      const rec = this._hiddenExplicitNodes[i];
      if (rec?.node) rec.node.visible = rec.prevVisible;
    }
    this._hiddenExplicitNodes.length = 0;
    for (let i = 0; i < this.mountedRoots.length; i += 1) {
      this.mountedRoots[i].removeFromParent();
    }
    this.mountedRoots.length = 0;
    this.eyeAssemblies.length = 0;
    this.explicitNodes.length = 0;
    for (let i = 0; i < this._geos.length; i += 1) {
      this._geos[i].dispose();
    }
    this._geos.length = 0;
    for (let i = 0; i < this._mats.length; i += 1) {
      this._mats[i].dispose();
    }
    this._mats.length = 0;
    this._voxelGeo = null;
    this._irisMat = null;
    this._pupilMat = null;
    this._catchMat = null;
    this.mounted = false;
    this.optionB = false;
    this.rootGroup = null;
  }
}

export function attachLivingEyeController(rootGroup, subject = {}) {
  return new LivingEyeController(rootGroup, subject);
}
