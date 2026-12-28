/**
 * @file src/dev/showcase/turn24/turn24CueDriver.js
 * CreaturePoseCrossfader (smooth 0.22s quaternion-slerp cross-fader) and
 * ExtendedCreatureCueDriver (scale-aware procedural life/social/combat choreography).
 */

import * as THREE from 'three';
import {
  CUE_SPEC_REGISTRY,
  DEFAULT_CROSSFADE_SEC,
  clamp,
  extractSubjectTokens,
  measureGroupDimensions,
  normalizeToken,
  shouldTrackBoneNode,
  smoothstep01,
} from './turn24CueSpecs.js';
import {
  MOTION_LIBRARY_STRICT_DIGNITY_TIERS,
  _motionLibraryRuntime,
  evaluateMotionLibraryTemplate,
  resolveArchetypeBendSign,
  resolveCanonicalTemplateId,
  resolveMotionLibraryClade,
} from './turn24MotionLibraryRules.js';
import {
  getCueTiming,
  resolveCreatureClade,
} from './turn24CladeCatalog.js';

/**
 * Smooth quaternion-slerp + vector-lerp cross-fader operating directly on a
 * creature's live scene-graph bone transforms without touching source descriptors.
 */
export class CreaturePoseCrossfader {
  constructor(rootGroup, defaultDurationSec = DEFAULT_CROSSFADE_SEC) {
    this.rootGroup = rootGroup;
    this.defaultDurationSec = Math.max(0.05, Number(defaultDurationSec) || DEFAULT_CROSSFADE_SEC);
    this.restPoses = new Map();
    this._fromPoses = new Map();
    this._targetPos = new THREE.Vector3();
    this._targetQuat = new THREE.Quaternion();
    this._targetScale = new THREE.Vector3();
    this._duration = 0;
    this._elapsed = 0;
    this._active = false;
    this.v2BypassActive = false;
    this.v2BypassSkipCount = 0;
    this._disposed = false;
    this.captureRestPose();
  }

  setV2Bypass(active) {
    this.v2BypassActive = Boolean(active);
    if (this.v2BypassActive) {
      this._active = false;
      this._fromPoses.clear();
    }
    return this.v2BypassActive;
  }

  isV2Bypassed() {
    return this.v2BypassActive;
  }

  captureRestPose() {
    this.restPoses.clear();
    if (!this.rootGroup) return;
    this.rootGroup.traverse((node) => {
      if (!shouldTrackBoneNode(node, this.rootGroup)) return;
      this.restPoses.set(node, {
        position: node.position.clone(),
        quaternion: node.quaternion.clone(),
        scale: node.scale.clone(),
      });
    });
  }

  restoreRestPose() {
    if (this._disposed) return;
    for (const [node, rest] of this.restPoses.entries()) {
      node.position.copy(rest.position);
      node.quaternion.copy(rest.quaternion);
      node.scale.copy(rest.scale);
    }
  }

  beginTransition(durationSec = this.defaultDurationSec, options = null) {
    if (
      this.v2BypassActive ||
      options?.isV2Migrated === true ||
      options?.route === 'v2' ||
      options?.skipLegacyCrossfade === true
    ) {
      this._active = false;
      this._fromPoses.clear();
      this.v2BypassSkipCount += 1;
      return false;
    }
    if (this._disposed || this.restPoses.size === 0) return;
    this._fromPoses.clear();
    for (const node of this.restPoses.keys()) {
      this._fromPoses.set(node, {
        position: node.position.clone(),
        quaternion: node.quaternion.clone(),
        scale: node.scale.clone(),
      });
    }
    this._duration = clamp(Number(durationSec) || this.defaultDurationSec, 0.05, 1.0);
    this._elapsed = 0;
    this._active = true;
  }

  isBlending() {
    return this._active && !this._disposed;
  }

  getProgress() {
    if (!this._active || this._duration <= 0) return 1;
    return clamp(this._elapsed / this._duration, 0, 1);
  }

  /**
   * Call immediately AFTER the new clip (and stabilizer) has written its target pose.
   */
  applyBlend(dt, options = null) {
    if (
      this.v2BypassActive ||
      options?.isV2Migrated === true ||
      options?.route === 'v2' ||
      options?.skipLegacyCrossfade === true
    ) {
      this._active = false;
      this._fromPoses.clear();
      this.v2BypassSkipCount += 1;
      return false;
    }
    if (this._disposed || !this._active) return false;
    const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
    this._elapsed = Math.min(this._duration, this._elapsed + safeDt);
    const u = this._duration > 0 ? clamp(this._elapsed / this._duration, 0, 1) : 1;
    const w = u * u * (3 - 2 * u);

    for (const [node, from] of this._fromPoses.entries()) {
      this._targetPos.copy(node.position);
      this._targetQuat.copy(node.quaternion);
      this._targetScale.copy(node.scale);
      node.position.lerpVectors(from.position, this._targetPos, w);
      node.quaternion.slerpQuaternions(from.quaternion, this._targetQuat, w);
      node.scale.lerpVectors(from.scale, this._targetScale, w);
    }

    if (u >= 1) {
      this._active = false;
      this._fromPoses.clear();
    }
    return true;
  }

  dispose() {
    this._disposed = true;
    this._active = false;
    this.v2BypassActive = false;
    this.restPoses.clear();
    this._fromPoses.clear();
    this.rootGroup = null;
  }
}

/**
 * Scale-aware 17-clade procedural bone-rig driver for all Turn-24 extended
 * emergent cues and curated legacy overrides (`preen`, `sleep`, clade attacks).
 * Strictly height/length-normalized (`bodyHeightM`, `bodyLengthM`), mass-tempo
 * scaled, and articulates quadruped lower legs, 4-segment avian wings, arachnid
 * 8-leg rigs, frog vocal sacs, and slime gel cores.
 */
export class ExtendedCreatureCueDriver {
  constructor(rootGroup, crossfader = null, subject = null) {
    this.rootGroup = rootGroup;
    this.crossfader = crossfader;
    this.subject = subject;
    this.clade = resolveCreatureClade(subject);
    const { archetype } = extractSubjectTokens(subject);
    this.archetype = archetype || '';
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

    this.bones = {
      root: null,
      pelvis: null,
      spine: null,
      torso: null,
      core: null,
      crest: null,
      necks: [],
      head: null,
      jaw: null,
      vocalSac: null,
      earL: null,
      earR: null,
      armLU: null,
      armLL: null,
      armRU: null,
      armRL: null,
      legFL: null,
      legFLL: null,
      legFR: null,
      legFRL: null,
      legBL: null,
      legBLL: null,
      legBR: null,
      legBRL: null,
      legLU: null,
      legLL: null,
      legRU: null,
      legRL: null,
      footL: null,
      footR: null,
      pincerL: null,
      pincerR: null,
      finL: null,
      finR: null,
      arachnidL: [],
      arachnidR: [],
      tails: [],
      wingL: { shoulder: null, inner: null, wrist: null, tip: null, extra: [] },
      wingR: { shoulder: null, inner: null, wrist: null, tip: null, extra: [] },
    };
    this._lastTemplateSample = null;
    this.wingBindFolded = false;
    this._deltaEuler = new THREE.Euler(0, 0, 0, 'XYZ');
    this._deltaQuat = new THREE.Quaternion();
    this.v2BypassActive = false;
    this.v2BypassSkipCount = 0;
    this._indexBones();
  }

  setV2Bypass(active) {
    this.v2BypassActive = Boolean(active);
    return this.v2BypassActive;
  }

  isV2Bypassed() {
    return this.v2BypassActive;
  }

  _indexBones() {
    if (!this.rootGroup) return;
    const arachL = new Map();
    const arachR = new Map();
    let wingAxisX = 0;
    let wingAxisZ = 0;
    let wingSamples = 0;

    this.rootGroup.traverse((node) => {
      if (!shouldTrackBoneNode(node, this.rootGroup)) return;
      const n = String(node.name || '').toLowerCase();
      if (n === 'root' && !this.bones.root) this.bones.root = node;
      else if ((n === 'pelvis' || n === 'hips') && !this.bones.pelvis) this.bones.pelvis = node;
      else if (n === 'spine' && !this.bones.spine) this.bones.spine = node;
      else if ((n === 'torso' || n === 'chest' || n === 'body') && !this.bones.torso) this.bones.torso = node;
      else if (n === 'core' && !this.bones.core) this.bones.core = node;
      else if (n === 'crest' && !this.bones.crest) this.bones.crest = node;
      else if (n === 'neck' || n.indexOf('neck_') === 0) this.bones.necks.push(node);
      else if ((n === 'head' || n === 'head_0') && !this.bones.head) this.bones.head = node;
      else if ((n === 'jaw' || n === 'beak_lower') && !this.bones.jaw) this.bones.jaw = node;
      else if (n === 'vocal_sac' && !this.bones.vocalSac) this.bones.vocalSac = node;
      else if (n === 'ear_l' || n === 'earl') this.bones.earL = node;
      else if (n === 'ear_r' || n === 'earr') this.bones.earR = node;
      else if (n === 'arm_l_upper' || n === 'upperarm.l' || n === 'arm_l') this.bones.armLU = node;
      else if (n === 'arm_l_lower' || n === 'forearm.l') this.bones.armLL = node;
      else if (n === 'arm_r_upper' || n === 'upperarm.r' || n === 'arm_r') this.bones.armRU = node;
      else if (n === 'arm_r_lower' || n === 'forearm.r') this.bones.armRL = node;
      else if (n === 'leg_fl_upper' || n === 'leg_fl' || n === 'limb_fl') this.bones.legFL = node;
      else if (n === 'leg_fl_lower') this.bones.legFLL = node;
      else if (n === 'leg_fr_upper' || n === 'leg_fr' || n === 'limb_fr') this.bones.legFR = node;
      else if (n === 'leg_fr_lower') this.bones.legFRL = node;
      else if (n === 'leg_bl_upper' || n === 'leg_bl' || n === 'limb_bl') this.bones.legBL = node;
      else if (n === 'leg_bl_lower') this.bones.legBLL = node;
      else if (n === 'leg_br_upper' || n === 'leg_br' || n === 'limb_br') this.bones.legBR = node;
      else if (n === 'leg_br_lower') this.bones.legBRL = node;
      else if (n === 'leg_l_upper' || n === 'thigh.l' || n === 'leg_l') this.bones.legLU = node;
      else if (n === 'leg_l_lower' || n === 'shin.l') this.bones.legLL = node;
      else if (n === 'leg_r_upper' || n === 'thigh.r' || n === 'leg_r') this.bones.legRU = node;
      else if (n === 'leg_r_lower' || n === 'shin.r') this.bones.legRL = node;
      else if (n === 'foot_l' || n === 'foot.l') this.bones.footL = node;
      else if (n === 'foot_r' || n === 'foot.r') this.bones.footR = node;
      else if (n === 'pincer_l') this.bones.pincerL = node;
      else if (n === 'pincer_r') this.bones.pincerR = node;
      else if (n === 'fin_l') this.bones.finL = node;
      else if (n === 'fin_r') this.bones.finR = node;
      else if (n === 'tail' || n.indexOf('tail_') === 0) this.bones.tails.push(node);
      else if (n.indexOf('wing_l') === 0 || n === 'wingl') {
        if (n.indexOf('shoulder') >= 0 || n === 'wingl' || n === 'wing_l') this.bones.wingL.shoulder = node;
        else if (n.indexOf('inner') >= 0) {
          this.bones.wingL.inner = node;
          wingAxisX += Math.abs(node.position.x);
          wingAxisZ += Math.abs(node.position.z);
          wingSamples += 1;
        } else if (n.indexOf('wrist') >= 0) {
          this.bones.wingL.wrist = node;
          wingAxisX += Math.abs(node.position.x);
          wingAxisZ += Math.abs(node.position.z);
          wingSamples += 1;
        } else if (n.indexOf('tip') >= 0) this.bones.wingL.tip = node;
        else this.bones.wingL.extra.push(node);
      } else if (n.indexOf('wing_r') === 0 || n === 'wingr') {
        if (n.indexOf('shoulder') >= 0 || n === 'wingr' || n === 'wing_r') this.bones.wingR.shoulder = node;
        else if (n.indexOf('inner') >= 0) {
          this.bones.wingR.inner = node;
          wingAxisX += Math.abs(node.position.x);
          wingAxisZ += Math.abs(node.position.z);
          wingSamples += 1;
        } else if (n.indexOf('wrist') >= 0) {
          this.bones.wingR.wrist = node;
          wingAxisX += Math.abs(node.position.x);
          wingAxisZ += Math.abs(node.position.z);
          wingSamples += 1;
        } else if (n.indexOf('tip') >= 0) this.bones.wingR.tip = node;
        else this.bones.wingR.extra.push(node);
      } else {
        const m = /^leg_([lr])_(\d+)_(upper|lower)$/.exec(n);
        if (m) {
          const map = m[1] === 'l' ? arachL : arachR;
          const idx = Number(m[2]);
          const rec = map.get(idx) || { index: idx, upper: null, lower: null };
          rec[m[3]] = node;
          map.set(idx, rec);
        }
      }
    });

    if (!this.bones.torso && this.bones.spine) {
      this.bones.torso = this.bones.spine;
    }
    this.bones.arachnidL = Array.from(arachL.values()).sort((a, b) => a.index - b.index);
    this.bones.arachnidR = Array.from(arachR.values()).sort((a, b) => a.index - b.index);
    this.wingBindFolded = wingSamples > 0 && wingAxisZ > wingAxisX * 1.15;
  }

  getCueTiming(cueKey) {
    return getCueTiming(cueKey, this.massScale);
  }

  _rotateOffset(node, rx, ry, rz) {
    if (!node) return;
    const rest = this.crossfader?.restPoses?.get(node);
    this._deltaEuler.set(rx, ry, rz, 'XYZ');
    this._deltaQuat.setFromEuler(this._deltaEuler);
    if (rest) {
      node.quaternion.copy(rest.quaternion).multiply(this._deltaQuat);
    } else {
      node.quaternion.multiply(this._deltaQuat);
    }
  }

  _positionOffset(node, dx, dy, dz) {
    if (!node) return;
    const rest = this.crossfader?.restPoses?.get(node);
    if (rest) {
      node.position.set(rest.position.x + dx, rest.position.y + dy, rest.position.z + dz);
    } else {
      node.position.x += dx;
      node.position.y += dy;
      node.position.z += dz;
    }
  }

  _scaleMultiply(node, sx, sy, sz) {
    if (!node) return;
    const rest = this.crossfader?.restPoses?.get(node);
    if (rest) {
      node.scale.set(rest.scale.x * sx, rest.scale.y * sy, rest.scale.z * sz);
    } else {
      node.scale.set(sx, sy, sz);
    }
  }

  _attackEnvelope(tSec, timing) {
    const cycle = Math.max(0.25, timing.cycleSec);
    const localT = ((tSec % cycle) + cycle) % cycle;
    const wEnd = timing.windupSec;
    const sEnd = wEnd + timing.strikeSec;
    const rEnd = sEnd + timing.recoverySec;
    if (localT < wEnd) {
      const u = smoothstep01(localT / Math.max(0.01, wEnd));
      return { stage: 'windup', u, wind: u, strike: 0, recover: 0 };
    }
    if (localT < sEnd) {
      const u = smoothstep01((localT - wEnd) / Math.max(0.01, timing.strikeSec));
      return { stage: 'strike', u, wind: 1 - u, strike: u, recover: 0 };
    }
    if (localT < rEnd) {
      const u = smoothstep01((localT - sEnd) / Math.max(0.01, timing.recoverySec));
      return { stage: 'recovery', u, wind: 0, strike: 1 - u, recover: u };
    }
    return { stage: 'rest', u: 0, wind: 0, strike: 0, recover: 0 };
  }

  _applyWingChain(wing, sideSign, {
    shoulderRx = 0,
    shoulderRy = 0,
    shoulderRz = 0,
    innerRz = 0,
    innerRy = 0,
    wristRz = 0,
    tipRz = 0,
  }) {
    if (!wing) return;
    // sideSign: -1 for LEFT (-X), +1 for RIGHT (+X)
    if (wing.shoulder) this._rotateOffset(wing.shoulder, shoulderRx, shoulderRy, shoulderRz);
    if (wing.inner) this._rotateOffset(wing.inner, 0, innerRy, innerRz);
    if (wing.wrist) this._rotateOffset(wing.wrist, 0, 0, wristRz);
    if (wing.tip) this._rotateOffset(wing.tip, 0, 0, tipRz);
    for (let i = 0; i < wing.extra.length; i += 1) {
      this._rotateOffset(wing.extra[i], 0, 0, shoulderRz * 0.5);
    }
  }

  getLastTemplateSample() {
    return this._lastTemplateSample;
  }

  _applyMotionLibraryTemplate(templateKey, timeSec = 0) {
    const mlClade = resolveMotionLibraryClade(this.subject);
    if (mlClade && mlClade.hardBanSet.has(normalizeToken(templateKey))) {
      return false;
    }
    const aid = mlClade?.archetype || (this.isAvian ? 'avian_percher_and_raptor' : '');
    const bsign = this.isAvian ? -1 : resolveArchetypeBendSign(aid);
    const sample = evaluateMotionLibraryTemplate(templateKey, timeSec, {
      archetypeId: aid,
      bendSign: bsign,
      intensity: 1.0,
    });
    if (!sample) return false;
    if (this.crossfader) {
      this.crossfader.restoreRestPose();
    }
    this._lastTemplateSample = sample;

    const r = sample.jointEulersRad;
    const tr = sample.jointTranslations;
    const sc = sample.jointScales;
    const H = this.bodyHeightM;
    const baseNode = this.bones.pelvis || this.bones.torso || this.bones.root;

    if (baseNode && tr.pelvis) {
      const clampedDy = Math.max(-0.175 * H, tr.pelvis.ty || 0);
      this._positionOffset(baseNode, tr.pelvis.tx || 0, clampedDy, tr.pelvis.tz || 0);
    }
    if (baseNode && r.pelvis) {
      this._rotateOffset(baseNode, r.pelvis.rx, r.pelvis.ry, r.pelvis.rz);
    }
    if (this.bones.spine && r.spine) {
      this._rotateOffset(this.bones.spine, r.spine.rx, r.spine.ry, r.spine.rz);
    }
    const torsoNode = this.bones.torso || (!this.bones.spine ? null : this.bones.spine);
    if (torsoNode && r.torso) {
      if (torsoNode === baseNode && r.pelvis) {
        this._rotateOffset(torsoNode, r.pelvis.rx + r.torso.rx, r.pelvis.ry + r.torso.ry, r.pelvis.rz + r.torso.rz);
      } else {
        this._rotateOffset(torsoNode, r.torso.rx, r.torso.ry, r.torso.rz);
      }
    }
    if (r.neck && this.bones.necks.length > 0) {
      const invN = 1 / this.bones.necks.length;
      for (let i = 0; i < this.bones.necks.length; i += 1) {
        this._rotateOffset(this.bones.necks[i], r.neck.rx * invN, r.neck.ry * invN, r.neck.rz * invN);
      }
    }
    if (this.bones.head && (r.head || (r.neck && this.bones.necks.length === 0))) {
      const hx = (r.head?.rx || 0) + (this.bones.necks.length === 0 ? (r.neck?.rx || 0) * 0.5 : 0);
      const hy = (r.head?.ry || 0) + (this.bones.necks.length === 0 ? (r.neck?.ry || 0) * 0.5 : 0);
      const hz = (r.head?.rz || 0) + (this.bones.necks.length === 0 ? (r.neck?.rz || 0) * 0.5 : 0);
      this._rotateOffset(this.bones.head, hx, hy, hz);
    }
    if (this.bones.jaw && r.jaw) {
      this._rotateOffset(this.bones.jaw, r.jaw.rx, r.jaw.ry, r.jaw.rz);
    }
    if (r.ear) {
      if (this.bones.earL) this._rotateOffset(this.bones.earL, r.ear.rx, r.ear.ry, r.ear.rz);
      if (this.bones.earR) this._rotateOffset(this.bones.earR, r.ear.rx, -r.ear.ry, -r.ear.rz);
    }

    const armLRot = r.arm_L || r.pincer_L || r.fin_L;
    const armRRot = r.arm_R || r.pincer_R || r.fin_R;
    if (this.bones.armLU && armLRot) this._rotateOffset(this.bones.armLU, armLRot.rx, armLRot.ry, armLRot.rz);
    if (this.bones.armRU && armRRot) this._rotateOffset(this.bones.armRU, armRRot.rx, armRRot.ry, armRRot.rz);
    if (this.bones.armLL && r.forearm_L) this._rotateOffset(this.bones.armLL, r.forearm_L.rx, r.forearm_L.ry, r.forearm_L.rz);
    if (this.bones.armRL && r.forearm_R) this._rotateOffset(this.bones.armRL, r.forearm_R.rx, r.forearm_R.ry, r.forearm_R.rz);
    if (this.bones.pincerL && r.pincer_L) this._rotateOffset(this.bones.pincerL, r.pincer_L.rx, r.pincer_L.ry, r.pincer_L.rz);
    if (this.bones.pincerR && r.pincer_R) this._rotateOffset(this.bones.pincerR, r.pincer_R.rx, r.pincer_R.ry, r.pincer_R.rz);
    if (this.bones.finL && r.fin_L) this._rotateOffset(this.bones.finL, r.fin_L.rx, r.fin_L.ry, r.fin_L.rz);
    if (this.bones.finR && r.fin_R) this._rotateOffset(this.bones.finR, r.fin_R.rx, r.fin_R.ry, r.fin_R.rz);

    const isQuadrupedRig = Boolean(this.bones.legFL && this.bones.legBL);
    if (!isQuadrupedRig) {
      if (this.bones.legLU && r.leg_L) this._rotateOffset(this.bones.legLU, r.leg_L.rx, r.leg_L.ry, r.leg_L.rz);
      if (this.bones.legRU && r.leg_R) this._rotateOffset(this.bones.legRU, r.leg_R.rx, r.leg_R.ry, r.leg_R.rz);
      if (this.bones.legLL && r.knee_L) this._rotateOffset(this.bones.legLL, r.knee_L.rx, r.knee_L.ry, r.knee_L.rz);
      if (this.bones.legRL && r.knee_R) this._rotateOffset(this.bones.legRL, r.knee_R.rx, r.knee_R.ry, r.knee_R.rz);
      if (this.bones.footL && r.foot_L) this._rotateOffset(this.bones.footL, r.foot_L.rx, r.foot_L.ry, r.foot_L.rz);
      if (this.bones.footR && r.foot_R) this._rotateOffset(this.bones.footR, r.foot_R.rx, r.foot_R.ry, r.foot_R.rz);
    } else {
      // NEVER copy biped leg_L/leg_R channels onto quadruped FL+BL in lockstep pacing!
      const hasQuadChannels = Boolean(r.leg_FL || r.leg_FR || r.leg_BL || r.leg_BR);
      if (hasQuadChannels) {
        if (this.bones.legFL && r.leg_FL) this._rotateOffset(this.bones.legFL, r.leg_FL.rx, r.leg_FL.ry, r.leg_FL.rz);
        if (this.bones.legFR && r.leg_FR) this._rotateOffset(this.bones.legFR, r.leg_FR.rx, r.leg_FR.ry, r.leg_FR.rz);
        if (this.bones.legBL && r.leg_BL) this._rotateOffset(this.bones.legBL, r.leg_BL.rx, r.leg_BL.ry, r.leg_BL.rz);
        if (this.bones.legBR && r.leg_BR) this._rotateOffset(this.bones.legBR, r.leg_BR.rx, r.leg_BR.ry, r.leg_BR.rz);
      }
      if (r.knee_FL && this.bones.legFLL) this._rotateOffset(this.bones.legFLL, Math.abs(r.knee_FL.rx), 0, 0);
      if (r.knee_FR && this.bones.legFRL) this._rotateOffset(this.bones.legFRL, Math.abs(r.knee_FR.rx), 0, 0);
      if (r.knee_BL && this.bones.legBLL) this._rotateOffset(this.bones.legBLL, -Math.abs(r.knee_BL.rx), 0, 0);
      if (r.knee_BR && this.bones.legBRL) this._rotateOffset(this.bones.legBRL, -Math.abs(r.knee_BR.rx), 0, 0);
    }

    if (r.wing_L || r.wing_elbow_L || r.wing_wrist_L) {
      this._applyWingChain(this.bones.wingL, -1, {
        shoulderRx: r.wing_L?.rx || 0,
        shoulderRy: r.wing_L?.ry || 0,
        shoulderRz: r.wing_L?.rz || 0,
        innerRz: r.wing_elbow_L?.rz ?? (r.wing_L?.rz || 0) * 0.45,
        innerRy: r.wing_elbow_L?.ry || 0,
        wristRz: r.wing_wrist_L?.rz ?? (r.wing_L?.rz || 0) * 0.25,
        tipRz: (r.wing_wrist_L?.rz ?? 0) * 0.5,
      });
    }
    if (r.wing_R || r.wing_elbow_R || r.wing_wrist_R) {
      this._applyWingChain(this.bones.wingR, 1, {
        shoulderRx: r.wing_R?.rx || 0,
        shoulderRy: r.wing_R?.ry || 0,
        shoulderRz: r.wing_R?.rz || 0,
        innerRz: r.wing_elbow_R?.rz ?? (r.wing_R?.rz || 0) * 0.45,
        innerRy: r.wing_elbow_R?.ry || 0,
        wristRz: r.wing_wrist_R?.rz ?? (r.wing_R?.rz || 0) * 0.25,
        tipRz: (r.wing_wrist_R?.rz ?? 0) * 0.5,
      });
    }

    for (let i = 0; i < this.bones.tails.length; i += 1) {
      const trRot = r[`tail_${i}`] || (i > 0 ? r.tail_1 || r.tail_0 : r.tail_0);
      if (trRot) {
        this._rotateOffset(this.bones.tails[i], trRot.rx, trRot.ry, trRot.rz);
      }
    }

    if (this.bones.core) {
      if (tr.core) this._positionOffset(this.bones.core, tr.core.tx || 0, tr.core.ty || 0, tr.core.tz || 0);
      if (r.core) this._rotateOffset(this.bones.core, r.core.rx, r.core.ry, r.core.rz);
      if (sc.core) this._scaleMultiply(this.bones.core, sc.core.sx, sc.core.sy, sc.core.sz);
    } else if (torsoNode && sc.core) {
      this._scaleMultiply(torsoNode, sc.core.sx, sc.core.sy, sc.core.sz);
    }

    return true;
  }

  apply(cueKey, timeSec = 0, options = null) {
    if (
      this.v2BypassActive ||
      options?.isV2Migrated === true ||
      options?.route === 'v2' ||
      options?.skipLegacyCueDriver === true
    ) {
      this.v2BypassSkipCount += 1;
      return false;
    }
    this._lastTemplateSample = null;
    if (_motionLibraryRuntime?.templateMap?.has(normalizeToken(cueKey))) {
      return this._applyMotionLibraryTemplate(cueKey, timeSec);
    }
    const mlClade = resolveMotionLibraryClade(this.subject);
    if (mlClade && MOTION_LIBRARY_STRICT_DIGNITY_TIERS.has(mlClade.dignityTier)) {
      const canon = resolveCanonicalTemplateId(cueKey);
      if (mlClade.hardBanSet.has(normalizeToken(cueKey)) || mlClade.hardBanSet.has(canon)) {
        return false;
      }
    }
    const spec = CUE_SPEC_REGISTRY[cueKey];
    if (!spec) return false;
    if (this.crossfader) {
      this.crossfader.restoreRestPose();
    }

    const H = this.bodyHeightM;
    const L = this.bodyLengthM;
    const t = Number.isFinite(timeSec) && timeSec >= 0 ? timeSec : 0;
    const timing = this.getCueTiming(cueKey);
    const ph = t * timing.freq;
    const s = Math.sin(ph);
    const c = Math.cos(ph);
    const s2 = Math.sin(ph * 2);

    // Height/length-normalized pose accumulators
    let rootDx = 0;
    let rootDy = 0;
    let rootDz = 0;
    let rootRx = 0;
    let rootRy = 0;
    let rootRz = 0;
    let torsoRx = 0;
    let torsoRy = 0;
    let torsoRz = 0;
    let torsoSx = 1;
    let torsoSy = 1;
    let torsoSz = 1;
    let headPitch = 0;
    let headYaw = 0;
    let headRoll = 0;
    let neckPitchExtra = 0;
    let neckYawExtra = 0;
    let jawOpen = 0;
    let jawYaw = 0;
    let earPitch = 0;
    let earRoll = 0;
    let tailPitch = 0;
    let tailWag = 0;
    let tailCurl = 0;
    let sacScale = 1;
    let coreDx = 0;
    let coreDy = 0;
    let coreDz = 0;
    let coreRy = 0;
    let crestRz = 0;

    // Biped arms (note: elbow <= 0 bends forward anatomically)
    let armLUx = 0;
    let armLUy = 0;
    let armLUz = 0;
    let armLLx = 0;
    let armRUx = 0;
    let armRUy = 0;
    let armRUz = 0;
    let armRLx = 0;

    // Biped legs (avian knee <= 0, human knee >= 0)
    const bipedKneeSign = this.isAvian ? -1 : 1;
    let legLUx = 0;
    let legLUz = 0;
    let legLLx = 0;
    let legRUx = 0;
    let legRUz = 0;
    let legRLx = 0;

    // Quadruped legs (front carpus >= 0, hind hock <= 0)
    let legFLx = 0;
    let legFLLx = 0;
    let legFLz = 0;
    let legFRx = 0;
    let legFRLx = 0;
    let legFRz = 0;
    let legBLx = 0;
    let legBLLx = 0;
    let legBRx = 0;
    let legBRLx = 0;

    // Wings (separate L/R control for asymmetric preening & flapping)
    const wingLPose = { shoulderRx: 0, shoulderRy: 0, shoulderRz: 0, innerRz: 0, innerRy: 0, wristRz: 0, tipRz: 0 };
    const wingRPose = { shoulderRx: 0, shoulderRy: 0, shoulderRz: 0, innerRz: 0, innerRy: 0, wristRz: 0, tipRz: 0 };

    // Arachnid leg wave profile
    let arachMode = 'idle';

    // --- 1. Birds / Poultry / Raptors ---
    if (cueKey === 'preen') {
      const cycleLen = 3.4 * clamp(0.85 + 0.15 * this.massScale, 0.85, 1.25);
      const cycleIdx = Math.floor(t / cycleLen);
      const u = (t % cycleLen) / cycleLen;
      const side = cycleIdx % 2 === 0 ? -1 : 1; // -1 = LEFT wing (-X), +1 = RIGHT wing (+X)
      let lift = 0;
      let reach = 0;
      let nibble = 0;
      let fluff = 0;
      if (u < 0.22) {
        lift = smoothstep01(u / 0.22);
        reach = smoothstep01(Math.max(0, (u - 0.08) / 0.14)) * 0.5;
      } else if (u < 0.68) {
        const g = (u - 0.22) / 0.46;
        lift = 0.88 + 0.12 * Math.sin(g * Math.PI * 2);
        reach = 1.0;
        nibble = 0.5 + 0.5 * Math.sin(g * Math.PI * 10);
      } else if (u < 0.86) {
        const f = (u - 0.68) / 0.18;
        lift = (1 - smoothstep01(f)) * 0.65;
        reach = 1 - smoothstep01(f);
        fluff = Math.sin(f * Math.PI) * Math.sin(f * Math.PI * 6);
      } else {
        lift = 0;
        reach = 0;
      }

      // Lift and unfold the active wing clearly (>= 25 deg shoulder + inner/wrist unfold!)
      const activeWing = side < 0 ? wingLPose : wingRPose;
      const idleWing = side < 0 ? wingRPose : wingLPose;
      // Left wing (-1): rz < 0 lifts UP, ry > 0 opens OUTWARD from -Z body; Right (+1): opposite
      activeWing.shoulderRz = side * (0.58 * lift) + side * 0.14 * Math.abs(fluff);
      activeWing.shoulderRy = -side * (this.wingBindFolded ? 0.62 : 0.34) * lift;
      activeWing.innerRz = side * 0.28 * lift;
      activeWing.innerRy = -side * 0.22 * lift;
      activeWing.wristRz = -side * 0.34 * lift;
      activeWing.tipRz = side * 0.24 * lift;
      idleWing.shoulderRz = -side * 0.16 * Math.abs(fluff);

      torsoRx = 0.08 * reach;
      torsoRy = side * 0.12 * reach;
      torsoRz = -side * 0.09 * reach + 0.12 * fluff;
      torsoSx = 1 + 0.06 * Math.abs(fluff);
      torsoSz = 1 + 0.06 * Math.abs(fluff);

      // Head and neck pitch down & turn BACK toward the raised wing (side=-1 -> ry<0 turns left!)
      const sweep = Math.sin(u * Math.PI * 8) * 0.16 * reach;
      neckPitchExtra = (0.42 + 0.12 * nibble) * reach;
      neckYawExtra = side * (0.64 * reach) + sweep;
      headPitch = (0.48 + 0.18 * nibble) * reach;
      headYaw = side * (0.52 * reach) - sweep * 0.6;
      headRoll = side * 0.26 * reach;
      jawOpen = (0.14 + 0.24 * nibble) * reach; // crisp beak nibbling >= 14 deg
      tailPitch = -0.14 * reach;
      tailWag = 0.24 * fluff;
    } else if (cueKey === 'ground_peck') {
      const peckWave = Math.pow(Math.max(0, Math.sin(ph)), 2.4);
      const doubleTap = Math.max(0, Math.sin(ph * 3.0)) * peckWave;
      rootDy = -0.05 * H * peckWave;
      torsoRx = 0.38 * peckWave;
      neckPitchExtra = 0.42 * peckWave + 0.18 * doubleTap;
      headPitch = 0.44 * peckWave + 0.24 * doubleTap;
      headYaw = 0.22 * Math.sin(ph * 0.5);
      jawOpen = 0.28 * doubleTap;
      tailPitch = -0.32 * peckWave;
    } else if (cueKey === 'rooster_crow') {
      const swell = smoothstep01(Math.max(0, Math.sin(ph)));
      const trill = Math.sin(ph * 14) * swell;
      torsoRx = -0.22 * swell;
      torsoSx = 1 + 0.08 * swell;
      torsoSz = 1 + 0.06 * swell;
      neckPitchExtra = -0.32 * swell;
      headPitch = -0.36 * swell + 0.05 * trill;
      jawOpen = 0.44 * swell + 0.06 * Math.abs(trill);
      wingLPose.shoulderRz = -0.45 * swell;
      wingRPose.shoulderRz = 0.45 * swell;
      wingLPose.shoulderRy = 0.28 * swell;
      wingRPose.shoulderRy = -0.28 * swell;
      tailPitch = 0.24 * swell;
    } else if (cueKey === 'wing_fan_display') {
      const fan = 0.5 + 0.5 * Math.sin(ph);
      torsoRx = -0.16 * fan;
      wingLPose.shoulderRz = -0.68 * fan;
      wingLPose.shoulderRy = (this.wingBindFolded ? 0.85 : 0.28) * fan;
      wingLPose.innerRz = -0.24 * fan;
      wingLPose.wristRz = 0.22 * fan;
      wingLPose.tipRz = -0.18 * fan;
      wingRPose.shoulderRz = 0.68 * fan;
      wingRPose.shoulderRy = -(this.wingBindFolded ? 0.85 : 0.28) * fan;
      wingRPose.innerRz = 0.24 * fan;
      wingRPose.wristRz = -0.22 * fan;
      wingRPose.tipRz = 0.18 * fan;
      headPitch = -0.14 * fan;
      headYaw = 0.36 * Math.cos(ph * 0.6);
      tailPitch = 0.34 * fan;
      tailWag = 0.18 * Math.sin(ph * 2);
    } else if (cueKey === 'ruffle_feathers') {
      const burst = Math.pow(Math.max(0, Math.sin(ph)), 2.0);
      const shiv = Math.sin(ph * 11) * burst;
      torsoSx = 1 + 0.12 * burst;
      torsoSy = 1 - 0.04 * burst;
      torsoSz = 1 + 0.12 * burst;
      torsoRz = 0.18 * shiv;
      headRoll = 0.24 * shiv;
      wingLPose.shoulderRz = -0.32 * burst + 0.14 * shiv;
      wingRPose.shoulderRz = 0.32 * burst + 0.14 * shiv;
      tailWag = 0.36 * shiv;
    } else if (cueKey === 'head_tuck_sleep') {
      rootDy = -0.11 * H + 0.008 * H * s;
      torsoRx = 0.12;
      torsoSx = 1 + 0.03 * s;
      torsoSz = 1 + 0.03 * s;
      neckPitchExtra = 0.34;
      neckYawExtra = -0.66;
      headPitch = 0.32 + 0.03 * s;
      headYaw = -0.52;
      headRoll = -0.24;
      legLUx = -0.38;
      legRUx = -0.38;
      legLLx = -0.52;
      legRLx = -0.52;
      tailPitch = -0.12;
    } else if (cueKey === 'beak_peck_spur') {
      const env = this._attackEnvelope(t, timing);
      rootDy = (-0.06 * env.wind + 0.15 * env.strike) * H;
      rootDz = (-0.06 * env.wind + 0.14 * env.strike) * L;
      torsoRx = -0.24 * env.wind + 0.32 * env.strike;
      headPitch = -0.24 * env.wind + 0.56 * env.strike;
      jawOpen = 0.34 * env.strike;
      wingLPose.shoulderRz = -(0.55 * env.wind + 0.72 * env.strike);
      wingRPose.shoulderRz = 0.55 * env.wind + 0.72 * env.strike;
      wingLPose.shoulderRy = (this.wingBindFolded ? 0.65 : 0.2) * (env.wind + env.strike);
      wingRPose.shoulderRy = -(this.wingBindFolded ? 0.65 : 0.2) * (env.wind + env.strike);
      legLUx = -0.55 * env.strike;
      legRUx = -0.35 * env.strike;
      legLLx = -0.45 * env.wind - 0.2 * env.strike;
      legRLx = -0.45 * env.wind - 0.2 * env.strike;
    } else if (cueKey === 'raptor_talon_dive') {
      const env = this._attackEnvelope(t, timing);
      rootDy = (0.14 * env.wind + 0.06 * env.strike) * H;
      rootDz = (-0.08 * env.wind + 0.20 * env.strike) * L;
      rootRx = -0.28 * env.wind + 0.42 * env.strike;
      torsoRx = -0.14 * env.wind + 0.26 * env.strike;
      headPitch = -0.26 * env.wind + 0.18 * env.strike;
      jawOpen = 0.42 * env.strike;
      const spread = 0.75 * env.wind + 0.95 * env.strike;
      wingLPose.shoulderRz = -0.82 * spread;
      wingLPose.shoulderRy = (this.wingBindFolded ? 0.85 : 0.24) * spread;
      wingLPose.innerRz = -0.22 * spread;
      wingLPose.wristRz = 0.18 * spread;
      wingRPose.shoulderRz = 0.82 * spread;
      wingRPose.shoulderRy = -(this.wingBindFolded ? 0.85 : 0.24) * spread;
      wingRPose.innerRz = 0.22 * spread;
      wingRPose.wristRz = -0.18 * spread;
      legLUx = -0.78 * env.strike;
      legRUx = -0.72 * env.strike;
      legLLx = -0.52 * env.wind - 0.18 * env.strike;
      legRLx = -0.52 * env.wind - 0.18 * env.strike;

    // --- 2. Goblins ---
    } else if (cueKey === 'loot_rummage') {
      rootDy = -0.11 * H + 0.015 * H * Math.abs(s);
      torsoRx = 0.42 + 0.08 * s;
      torsoRy = 0.18 * c;
      headPitch = 0.24 - 0.18 * Math.max(0, Math.sin(ph * 0.45));
      headYaw = 0.48 * Math.sin(ph * 0.65);
      earPitch = 0.22 * Math.sin(ph * 1.4);
      armLUx = -0.72 + 0.26 * s;
      armRUx = -0.72 - 0.26 * s;
      armLLx = -0.72 - 0.22 * c;
      armRLx = -0.72 + 0.22 * c;
      legLUx = -0.32;
      legRUx = -0.32;
      legLLx = 0.58 * bipedKneeSign;
      legRLx = 0.58 * bipedKneeSign;
    } else if (cueKey === 'cackle_taunt') {
      const laugh = Math.abs(Math.sin(ph * 2.2));
      rootDy = 0.025 * H * laugh;
      torsoRx = -0.16 - 0.08 * laugh;
      torsoRy = 0.22 * s;
      headPitch = -0.28 - 0.12 * laugh;
      headYaw = 0.26 * c;
      jawOpen = 0.22 + 0.26 * laugh;
      earPitch = 0.24 * laugh;
      armRUx = -1.15 + 0.25 * laugh;
      armRLx = -0.38;
      armLUx = -0.55 + 0.22 * s2;
      armLLx = -0.95;
      armLUz = 0.24;
    } else if (cueKey === 'bicker_quarrel') {
      const shove = Math.sin(ph * 1.8);
      rootDz = 0.06 * L * Math.max(0, shove);
      torsoRx = 0.16 + 0.12 * shove;
      torsoRy = 0.28 * shove;
      headPitch = -0.1 + 0.14 * shove;
      headYaw = 0.32 * c;
      jawOpen = 0.36 * Math.abs(shove);
      earPitch = -0.28;
      armLUx = -0.75 + 0.55 * shove;
      armRUx = -0.75 - 0.55 * shove;
      armLLx = -0.65;
      armRLx = -0.65;
      armLUz = 0.22;
      armRUz = -0.22;
    } else if (cueKey === 'cower_beg') {
      const tremble = Math.sin(ph * 4.5);
      rootDy = -0.13 * H;
      torsoRx = 0.34;
      torsoRz = 0.07 * tremble;
      headPitch = 0.26;
      headYaw = 0.28 * tremble;
      earPitch = -0.48;
      armLUx = -1.25;
      armRUx = -1.25;
      armLUz = 0.22;
      armRUz = -0.22;
      armLLx = -1.25;
      armRLx = -1.25;
      legLUx = -0.42;
      legRUx = -0.42;
      legLLx = 0.72 * bipedKneeSign;
      legRLx = 0.72 * bipedKneeSign;
    } else if (cueKey === 'nimble_stab') {
      const env = this._attackEnvelope(t, timing);
      rootDy = (-0.09 * env.wind - 0.05 * env.strike) * H;
      rootDz = (-0.06 * env.wind + 0.18 * env.strike) * L;
      rootRy = -0.36 * env.wind + 0.44 * env.strike;
      torsoRx = 0.24 * env.wind + 0.38 * env.strike;
      torsoRy = -0.24 * env.wind + 0.34 * env.strike;
      headPitch = -0.14 * env.wind - 0.08 * env.strike;
      jawOpen = 0.18 * env.strike;
      armRUx = 0.45 * env.wind - 1.32 * env.strike;
      armRLx = -1.05 * env.wind - 0.18 * env.strike;
      armLUx = -0.42 * env.wind + 0.48 * env.strike;
      armLLx = -0.65 * env.wind - 0.42 * env.strike;
      legLUx = -0.38 * env.strike;
      legRUx = 0.34 * env.strike;
      legLLx = 0.45 * env.wind + 0.28 * env.strike;
      legRLx = 0.32 * env.wind;

    // --- 3. Skeletons ---
    } else if (cueKey === 'bone_rattle_idle') {
      const burst = Math.pow(Math.max(0, Math.sin(ph)), 4.0);
      const rattle = Math.sin(ph * 13) * burst;
      torsoRz = 0.08 * rattle;
      torsoRy = 0.06 * rattle;
      headYaw = 0.14 * rattle + 0.08 * Math.sin(ph * 0.5);
      headRoll = 0.12 * rattle;
      jawOpen = 0.14 * Math.abs(rattle);
      armLUz = 0.08 * Math.abs(rattle);
      armRUz = -0.08 * Math.abs(rattle);
      armLLx = -0.16;
      armRLx = -0.16;
    } else if (cueKey === 'jaw_clatter') {
      const chatter = Math.max(0, Math.sin(ph * 5.0)) * (0.4 + 0.6 * Math.max(0, Math.sin(ph)));
      headPitch = -0.08 + 0.06 * chatter;
      headYaw = 0.18 * Math.sin(ph * 0.7);
      headRoll = 0.1 * Math.cos(ph * 0.7);
      jawOpen = 0.34 * chatter;
      armLLx = -0.22;
      armRLx = -0.22;
    } else if (cueKey === 'guard_stand') {
      headYaw = 0.32 * Math.sin(ph * 0.8);
      headPitch = -0.04;
      torsoRy = 0.08 * Math.sin(ph * 0.8);
      armRUx = -0.52;
      armRLx = -0.78;
      armLUx = -0.24;
      armLLx = -0.45;
      armLUz = 0.1;
    } else if (cueKey === 'dormant_slump') {
      rootDy = -0.09 * H;
      torsoRx = 0.36;
      torsoRz = 0.06;
      headPitch = 0.62;
      headRoll = 0.18;
      jawOpen = 0.12;
      armLUx = 0.18;
      armRUx = 0.18;
      armLLx = -0.08;
      armRLx = -0.08;
      legLUx = -0.18;
      legRUx = -0.18;
      legLLx = 0.34;
      legRLx = 0.34;
    } else if (cueKey === 'rigid_hack') {
      const env = this._attackEnvelope(t, timing);
      rootDz = (-0.04 * env.wind + 0.10 * env.strike) * L;
      torsoRx = -0.12 * env.wind + 0.24 * env.strike;
      torsoRy = -0.28 * env.wind + 0.32 * env.strike;
      headPitch = -0.06 * env.wind + 0.10 * env.strike;
      jawOpen = 0.04; // rigid skull, never organic biting!
      armRUx = -1.78 * env.wind + 0.62 * env.strike;
      armRLx = -0.42 * env.wind - 0.14 * env.strike;
      armLUx = -0.35 * env.wind + 0.22 * env.strike;
      armLLx = -0.55;

    // --- 4. Boarfolk / Pigs ---
    } else if (cueKey === 'snout_root_soil') {
      const scoop = Math.sin(ph * 2.0);
      torsoRx = 0.22;
      neckPitchExtra = 0.38;
      headPitch = 0.44 - 0.18 * scoop;
      headYaw = 0.26 * c;
      jawOpen = 0.12 * Math.max(0, scoop);
      tailWag = 0.28 * s2;
      earPitch = 0.14 * s;
    } else if (cueKey === 'mud_wallow_roll') {
      rootDy = -0.14 * H + 0.015 * H * Math.abs(s);
      rootRz = 0.56 * s;
      torsoRz = 0.24 * s;
      headRoll = 0.34 * s;
      headPitch = -0.12;
      earPitch = 0.22 * c;
      tailWag = 0.42 * s2;
      legFLx = -0.45 + 0.35 * s2;
      legFRx = -0.45 - 0.35 * s2;
      legFLLx = 0.65;
      legFRLx = 0.65;
      legBLx = 0.45 - 0.32 * s2;
      legBRx = 0.45 + 0.32 * s2;
      legBLLx = -0.55;
      legBRLx = -0.55;
    } else if (cueKey === 'tusk_scrape') {
      const paw = Math.max(0, s);
      torsoRx = 0.14;
      neckPitchExtra = 0.28;
      headPitch = 0.32;
      headYaw = 0.34 * c;
      legFRx = -0.55 * paw + 0.24 * Math.max(0, -s);
      legFRLx = 0.72 * paw;
      earPitch = -0.22;
      tailWag = 0.22 * s;
    } else if (cueKey === 'war_dance') {
      const stomp = Math.sin(ph * 2.0);
      rootDy = 0.06 * H * Math.abs(stomp);
      rootRy = 0.26 * s;
      torsoRx = 0.12 + 0.08 * Math.abs(stomp);
      headPitch = -0.16 * Math.abs(stomp);
      jawOpen = 0.28 * Math.max(0, stomp);
      armLUx = -1.15 + 0.45 * stomp;
      armRUx = -1.15 - 0.45 * stomp;
      armLLx = -0.75;
      armRLx = -0.75;
      legLUx = 0.42 * stomp;
      legRUx = -0.42 * stomp;
      legLLx = Math.max(0, -stomp) * 0.58 * bipedKneeSign;
      legRLx = Math.max(0, stomp) * 0.58 * bipedKneeSign;
    } else if (cueKey === 'tusk_gore') {
      const env = this._attackEnvelope(t, timing);
      rootDz = (-0.06 * env.wind + 0.15 * env.strike) * L;
      torsoRx = 0.22 * env.wind - 0.18 * env.strike;
      neckPitchExtra = 0.34 * env.wind - 0.28 * env.strike;
      headPitch = 0.46 * env.wind - 0.48 * env.strike;
      headRoll = 0.28 * env.strike;
      jawOpen = 0.16 * env.strike;
      legFLx = 0.22 * env.wind - 0.32 * env.strike;
      legFRx = 0.22 * env.wind - 0.26 * env.strike;
      legFLLx = 0.28 * env.strike;
    } else if (cueKey === 'bull_charge') {
      const env = this._attackEnvelope(t, timing);
      const stride = Math.sin(t * 14) * env.strike;
      rootDy = (-0.05 * env.wind + 0.05 * Math.abs(stride)) * H;
      rootDz = (-0.08 * env.wind + 0.22 * env.strike) * L;
      torsoRx = 0.24 * (env.wind + env.strike);
      neckPitchExtra = 0.42 * (env.wind + env.strike);
      headPitch = 0.38 * env.wind + 0.22 * env.strike;
      legFLx = 0.48 * stride;
      legFRx = -0.48 * stride;
      legFLLx = Math.max(0, -stride) * 0.65;
      legFRLx = Math.max(0, stride) * 0.65;
      legBLx = -0.48 * stride;
      legBRx = 0.48 * stride;
      legBLLx = -Math.max(0, stride) * 0.55;
      legBRLx = -Math.max(0, -stride) * 0.55;

    // --- 5. Wolves / Dogs ---
    } else if (cueKey === 'pack_howl') {
      const howl = 0.55 + 0.45 * Math.sin(ph);
      torsoRx = -0.18 * howl;
      torsoSx = 1 + 0.05 * howl;
      neckPitchExtra = -0.42 * howl;
      headPitch = -0.54 * howl - 0.06 * Math.sin(ph * 5);
      jawOpen = 0.48 * howl;
      earPitch = -0.32 * howl;
      tailPitch = -0.18;
    } else if (cueKey === 'snarl_warning') {
      const growl = Math.sin(ph * 4.0);
      rootDy = -0.08 * H;
      torsoRx = 0.14;
      neckPitchExtra = 0.24;
      headPitch = 0.14 + 0.04 * growl;
      headYaw = 0.14 * s;
      jawOpen = 0.28 + 0.08 * Math.abs(growl);
      earPitch = -0.52;
      tailPitch = 0.24;
      tailWag = 0.12 * growl;
    } else if (cueKey === 'shake_coat') {
      const env = Math.pow(Math.max(0, Math.sin(ph)), 1.4);
      const fast = Math.sin(ph * 9.5) * env;
      const lag1 = Math.sin(ph * 9.5 - 0.7) * env;
      const lag2 = Math.sin(ph * 9.5 - 1.4) * env;
      rootRz = 0.24 * lag1;
      torsoRz = 0.34 * lag1;
      headRoll = 0.48 * fast;
      headYaw = 0.26 * fast;
      earRoll = 0.42 * fast;
      tailWag = 0.56 * lag2;
    } else if (cueKey === 'play_bow') {
      rootDy = -0.06 * H;
      rootRx = 0.24;
      torsoRx = 0.28;
      neckPitchExtra = -0.22;
      headPitch = -0.26 + 0.08 * s;
      headRoll = 0.18 * Math.sin(ph * 0.5);
      jawOpen = 0.24 + 0.06 * Math.abs(s);
      earPitch = 0.28;
      legFLx = -0.62;
      legFRx = -0.62;
      legFLLx = 0.36;
      legFRLx = 0.36;
      legBLx = 0.16;
      legBRx = 0.16;
      tailPitch = 0.55;
      tailWag = 0.68 * s;
    } else if (cueKey === 'sniff_ground') {
      torsoRx = 0.18;
      neckPitchExtra = 0.46;
      headPitch = 0.38 + 0.09 * Math.sin(ph * 3.0);
      headYaw = 0.42 * s;
      earPitch = 0.16;
      tailPitch = 0.18;
      tailWag = 0.22 * s2;
    } else if (cueKey === 'curl_sleep') {
      rootDy = -0.15 * H + 0.009 * H * s;
      rootRz = 0.18;
      torsoRy = 0.36;
      torsoSx = 1 + 0.03 * s;
      torsoSz = 1 + 0.03 * s;
      neckYawExtra = 0.42;
      neckPitchExtra = 0.24;
      headYaw = 0.48;
      headPitch = 0.34 + 0.03 * s;
      headRoll = 0.26;
      earPitch = -0.28;
      tailCurl = 0.52;
      legFLx = -0.58;
      legFRx = -0.44;
      legFLLx = 0.92;
      legFRLx = 0.85;
      legBLx = 0.54;
      legBRx = 0.48;
      legBLLx = -0.78;
      legBRLx = -0.72;
    } else if (cueKey === 'canid_lunge_bite') {
      const env = this._attackEnvelope(t, timing);
      const shake = env.stage === 'recovery' ? Math.sin(env.u * Math.PI * 4) * (1 - env.u) : 0;
      rootDy = (-0.10 * env.wind + 0.06 * env.strike) * H;
      rootDz = (-0.08 * env.wind + 0.18 * env.strike) * L;
      torsoRx = 0.18 * env.wind - 0.14 * env.strike;
      neckPitchExtra = 0.22 * env.wind - 0.16 * env.strike;
      headPitch = -0.18 * env.wind + 0.12 * env.strike;
      headYaw = 0.42 * shake;
      jawOpen = 0.56 * env.wind + 0.08 * env.strike;
      earPitch = -0.46 * (env.wind + env.strike);
      legFLx = 0.32 * env.wind - 0.56 * env.strike;
      legFRx = 0.28 * env.wind - 0.52 * env.strike;
      legFLLx = 0.52 * env.wind + 0.22 * env.strike;
      legFRLx = 0.48 * env.wind + 0.20 * env.strike;
      legBLx = -0.34 * env.wind + 0.42 * env.strike;
      legBRx = -0.34 * env.wind + 0.42 * env.strike;
      legBLLx = -0.48 * env.wind;
      legBRLx = -0.48 * env.wind;

    // --- 6. Cats ---
    } else if (cueKey === 'paw_lick_groom') {
      const lick = 0.5 + 0.5 * Math.sin(ph * 2.0);
      rootDy = -0.05 * H;
      rootRx = -0.14;
      torsoRx = 0.18;
      neckPitchExtra = 0.24;
      headPitch = 0.32 + 0.14 * lick;
      headYaw = 0.24;
      headRoll = -0.18;
      jawOpen = 0.14 * lick;
      legFRx = -0.96 + 0.14 * lick;
      legFRLx = 0.88 - 0.12 * lick;
      tailCurl = 0.34;
    } else if (cueKey === 'hiss_arch_back') {
      rootDy = 0.03 * H;
      rootRx = -0.22;
      torsoRx = 0.36;
      torsoSx = 1.08;
      torsoSz = 1.06;
      neckPitchExtra = 0.16;
      headPitch = -0.14;
      jawOpen = 0.44 + 0.06 * Math.abs(s);
      earPitch = -0.58;
      tailPitch = 0.82;
      tailWag = 0.14 * s;
    } else if (cueKey === 'loaf_settle') {
      rootDy = -0.14 * H + 0.007 * H * s;
      torsoSx = 1 + 0.025 * s;
      torsoSz = 1 + 0.025 * s;
      headPitch = 0.08 + 0.04 * s;
      headYaw = 0.14 * Math.sin(ph * 0.5);
      legFLx = 0.52;
      legFRx = 0.52;
      legFLLx = 0.96;
      legFRLx = 0.96;
      legBLx = 0.58;
      legBRx = 0.58;
      legBLLx = -0.82;
      legBRLx = -0.82;
      tailCurl = 0.48;
    } else if (cueKey === 'sunbeam_bask') {
      const stretch = smoothstep01(0.5 + 0.5 * Math.sin(ph));
      rootDy = (-0.08 - 0.06 * (1 - stretch)) * H;
      torsoRx = 0.24 * stretch - 0.08 * (1 - stretch);
      neckPitchExtra = -0.18 * stretch + 0.16 * (1 - stretch);
      headPitch = -0.22 * stretch + 0.14 * (1 - stretch);
      headRoll = 0.22 * (1 - stretch);
      jawOpen = 0.32 * Math.max(0, stretch - 0.5) * 2;
      legFLx = -0.68 * stretch - 0.22 * (1 - stretch);
      legFRx = -0.68 * stretch - 0.22 * (1 - stretch);
      tailPitch = 0.32 * stretch;
      tailWag = 0.16 * c;
    } else if (cueKey === 'feline_pounce_rake') {
      const env = this._attackEnvelope(t, timing);
      const rake = Math.sin(env.u * Math.PI * 3) * env.strike;
      rootDy = (-0.11 * env.wind + 0.13 * env.strike) * H;
      rootDz = (-0.06 * env.wind + 0.16 * env.strike) * L;
      torsoRx = 0.22 * env.wind - 0.18 * env.strike;
      headPitch = -0.18 * env.wind;
      jawOpen = 0.32 * env.strike;
      earPitch = -0.45 * (env.wind + env.strike);
      legFLx = -0.85 * env.strike + 0.35 * rake;
      legFRx = -0.85 * env.strike - 0.35 * rake;
      legFLLx = 0.52 * env.strike;
      legFRLx = 0.52 * env.strike;
      legBLx = -0.42 * env.wind + 0.48 * env.strike;
      legBRx = -0.42 * env.wind + 0.48 * env.strike;
      legBLLx = -0.62 * env.wind;
      legBRLx = -0.62 * env.wind;

    // --- 7. Sheep / Goats / Deer ---
    } else if (cueKey === 'graze_chew') {
      const dip = 0.65 + 0.35 * Math.sin(ph * 0.6);
      const chew = Math.sin(ph * 3.2);
      torsoRx = 0.16 * dip;
      neckPitchExtra = 0.54 * dip;
      headPitch = 0.42 * dip + 0.08 * chew;
      headYaw = 0.18 * Math.sin(ph * 0.4);
      jawOpen = 0.12 * Math.abs(chew);
      tailWag = 0.16 * s;
    } else if (cueKey === 'ruminate_cud') {
      const cud = Math.sin(ph * 2.2);
      headPitch = 0.06 + 0.03 * cud;
      jawOpen = 0.07 * Math.abs(cud); // closed-mouth cud chew
      jawYaw = 0.10 * cud;
      earPitch = 0.14 * Math.sin(ph * 0.5);
      tailWag = 0.14 * Math.sin(ph * 0.8);
    } else if (cueKey === 'hoof_paw_ground') {
      const scrape = Math.max(0, s);
      torsoRx = 0.08 * scrape;
      headPitch = 0.18 - 0.14 * scrape;
      legFRx = -0.58 * scrape + 0.24 * Math.max(0, -s);
      legFRLx = 0.78 * scrape;
      earPitch = 0.2;
      tailWag = 0.22 * s;
    } else if (cueKey === 'freeze_alert') {
      const scan = Math.sin(ph * 0.8);
      neckPitchExtra = -0.28;
      headPitch = -0.18;
      headYaw = 0.26 * (Math.abs(scan) > 0.6 ? Math.sign(scan) : 0);
      earPitch = 0.42;
      earRoll = 0.16 * scan;
    } else if (cueKey === 'horn_headbutt' || cueKey === 'horn_butt') {
      const env = this._attackEnvelope(t, timing);
      rootDy = (-0.09 * env.wind + 0.03 * env.strike) * H;
      rootDz = (-0.10 * env.wind + 0.30 * env.strike) * L;
      torsoRx = 0.26 * env.wind + 0.22 * env.strike;
      neckPitchExtra = 0.56 * env.wind + 0.28 * env.strike;
      headPitch = 0.58 * env.wind + 0.20 * env.strike;
      jawOpen = 0.0; // STRICTLY closed jaw - never bites!
      earPitch = -0.32 * (env.wind + env.strike);
      legFLx = 0.25 * env.wind - 0.34 * env.strike;
      legFRx = 0.25 * env.wind - 0.34 * env.strike;
      legBLx = -0.22 * env.wind + 0.30 * env.strike;
      legBRx = -0.22 * env.wind + 0.30 * env.strike;
      tailPitch = -0.25 * env.wind;
    } else if (cueKey === 'antler_gore') {
      const env = this._attackEnvelope(t, timing);
      rootDz = (-0.06 * env.wind + 0.16 * env.strike) * L;
      torsoRx = 0.20 * env.wind - 0.12 * env.strike;
      neckPitchExtra = 0.48 * env.wind - 0.22 * env.strike;
      headPitch = 0.46 * env.wind - 0.34 * env.strike;
      headYaw = -0.42 * env.wind + 0.58 * env.strike;
      headRoll = 0.24 * env.strike;
      jawOpen = 0.0; // STRICTLY closed jaw - never bites!
      legFLx = 0.22 * env.wind - 0.32 * env.strike;
      legFRx = 0.22 * env.wind - 0.28 * env.strike;
    } else if (cueKey === 'rear_kick' || cueKey === 'rear_double_kick' || cueKey === 'hoof_kick') {
      const env = this._attackEnvelope(t, timing);
      const dbl = cueKey === 'rear_double_kick' || cueKey === 'hoof_kick' ? 1.0 : 0.72;
      rootDy = (-0.05 * env.wind + 0.04 * env.strike) * H;
      rootDz = (-0.12 * env.wind + 0.16 * env.strike) * L;
      rootRx = 0.22 * env.wind + 0.28 * env.strike;
      torsoRx = 0.16 * env.wind + 0.14 * env.strike;
      headPitch = 0.25 * env.wind + 0.14 * env.strike;
      headYaw = -0.28 * env.strike;
      jawOpen = 0.0;
      legFLx = -0.18 * env.wind;
      legFRx = -0.18 * env.wind;
      legBLx = -0.42 * env.wind + 0.96 * env.strike;
      legBLLx = -0.64 * env.wind - 0.12 * env.strike;
      legBRx = (-0.42 * env.wind + 0.96 * env.strike) * dbl;
      legBRLx = (-0.64 * env.wind - 0.12 * env.strike) * dbl;
      tailPitch = 0.45 * env.strike;
      tailWag = 0.35 * env.strike;

    // --- 8. Bears ---
    } else if (cueKey === 'bipedal_stand_roar') {
      const rear = smoothstep01(0.5 + 0.5 * Math.sin(ph));
      rootDy = 0.12 * H * rear;
      rootRx = -0.76 * rear;
      torsoRx = -0.18 * rear;
      headPitch = 0.42 * rear; // compensate pitch to look forward/up while roaring
      jawOpen = 0.56 * rear;
      legFLx = -0.48 * rear;
      legFRx = -0.48 * rear;
      legFLz = 0.28 * rear;
      legFRz = -0.28 * rear;
      legFLLx = 0.62 * rear;
      legFRLx = 0.62 * rear;
      legBLx = 0.62 * rear;
      legBRx = 0.62 * rear;
      legBLLx = -0.35 * rear;
      legBRLx = -0.35 * rear;
    } else if (cueKey === 'back_scratch_tree') {
      rootDy = -0.04 * H + 0.03 * H * s;
      torsoRz = 0.24 * c;
      torsoRy = 0.22 * s;
      headPitch = -0.18;
      headRoll = 0.22 * c;
      earPitch = 0.14;
      legFLx = -0.18 * s;
      legFRx = 0.18 * s;
    } else if (cueKey === 'salmon_scoop') {
      const scoop = Math.pow(Math.max(0, Math.sin(ph)), 2.2);
      rootDy = -0.07 * H;
      torsoRx = 0.24;
      torsoRy = -0.22 + 0.44 * scoop;
      headPitch = 0.34 - 0.22 * scoop;
      jawOpen = 0.32 * scoop;
      legFRx = -0.95 * scoop - 0.25;
      legFRLx = 0.45 * (1 - scoop) + 0.15;
    } else if (cueKey === 'bear_maul') {
      // Heavy 0.58s windup before devastating forepaw slam
      const env = this._attackEnvelope(t, timing);
      rootDy = (0.09 * env.wind - 0.06 * env.strike) * H;
      rootDz = (-0.05 * env.wind + 0.12 * env.strike) * L;
      rootRx = -0.48 * env.wind + 0.16 * env.strike;
      torsoRy = -0.34 * env.wind + 0.42 * env.strike;
      headPitch = 0.22 * env.wind - 0.08 * env.strike;
      jawOpen = 0.52 * env.wind + 0.36 * env.strike;
      legFRx = -1.24 * env.wind + 0.56 * env.strike;
      legFRLx = 0.72 * env.wind + 0.18 * env.strike;
      legFLx = -0.42 * env.wind;
      legFLLx = 0.48 * env.wind;
      legBLx = 0.36 * env.wind;
      legBRx = 0.36 * env.wind;

    // --- 9. Horses / Cattle ---
    } else if (cueKey === 'tail_swish') {
      const snap = Math.pow(Math.abs(Math.sin(ph)), 1.8) * Math.sign(Math.sin(ph));
      tailPitch = 0.16 * Math.abs(snap);
      tailWag = 0.78 * snap;
      earPitch = 0.18 * Math.sin(ph * 1.3);
      headYaw = 0.10 * Math.sin(ph * 0.4);
    } else if (cueKey === 'standing_doze') {
      const nod = Math.pow(Math.max(0, s), 2.4);
      neckPitchExtra = 0.28 + 0.12 * nod;
      headPitch = 0.26 + 0.18 * nod;
      earPitch = -0.26;
      torsoSx = 1 + 0.018 * s;
      torsoSz = 1 + 0.018 * s;
    } else if (cueKey === 'horn_sweep_charge') {
      // Low horned sweep on all 4 planted/driving hooves - NEVER rears like a bear!
      const env = this._attackEnvelope(t, timing);
      rootDy = (-0.04 * env.wind - 0.03 * env.strike) * H;
      rootDz = (-0.06 * env.wind + 0.16 * env.strike) * L;
      rootRx = 0.14 * env.wind + 0.16 * env.strike; // leans FORWARD, never rears back!
      torsoRx = 0.14 * (env.wind + env.strike);
      neckPitchExtra = 0.52 * env.wind + 0.22 * env.strike;
      headPitch = 0.48 * env.wind - 0.20 * env.strike;
      headYaw = -0.52 * env.wind + 0.68 * env.strike;
      headRoll = 0.28 * env.strike;
      jawOpen = 0.0; // strictly closed jaw!
      earPitch = -0.35 * (env.wind + env.strike);
      legFLx = 0.20 * env.wind - 0.26 * env.strike;
      legFRx = 0.20 * env.wind - 0.22 * env.strike;
      legBLx = -0.18 * env.wind + 0.28 * env.strike;
      legBRx = -0.18 * env.wind + 0.28 * env.strike;

    // --- 10. Spiders / Frogs / Slimes / Lizardfolk / Ogres / Humanoids ---
    } else if (cueKey === 'web_weave') {
      arachMode = 'weave';
      rootDy = 0.03 * H * s;
      torsoRx = 0.12 * c;
      tailPitch = -0.22 + 0.18 * s2;
      tailWag = 0.26 * s;
      armLUx = -0.35 + 0.28 * s;
      armRUx = -0.35 - 0.28 * s;
    } else if (cueKey === 'rear_fang_threat') {
      arachMode = 'threat';
      const threat = 0.6 + 0.4 * Math.sin(ph);
      rootDy = 0.06 * H * threat;
      torsoRx = -0.34 * threat;
      headPitch = -0.16 * threat;
      jawOpen = 0.42 * threat;
      armLUx = -0.78 * threat;
      armRUx = -0.78 * threat;
      armLUz = 0.42 * threat;
      armRUz = -0.42 * threat;
      tailPitch = 0.18 * threat;
    } else if (cueKey === 'venom_fang_strike' || cueKey === 'spider_fang_stab') {
      const env = this._attackEnvelope(t, timing);
      arachMode = env.stage === 'windup' ? 'threat' : 'strike';
      rootDy = (0.14 * env.wind - 0.08 * env.strike) * H;
      rootDz = (-0.09 * env.wind + 0.28 * env.strike) * L;
      rootRy = 0.45 * env.wind - 0.52 * env.strike;
      torsoRx = -0.42 * env.wind + 0.48 * env.strike;
      headPitch = -0.24 * env.wind + 0.46 * env.strike;
      jawOpen = 0.48 * env.wind + 0.18 * env.strike;
      armLUx = -0.84 * env.wind + 0.42 * env.strike;
      armRUx = -0.84 * env.wind + 0.42 * env.strike;
      armLUz = 0.44 * env.wind;
      armRUz = -0.44 * env.wind;
      tailPitch = -0.36 * env.wind + 0.26 * env.strike;
    } else if (cueKey === 'throat_sac_croak') {
      const croak = Math.pow(Math.max(0, Math.sin(ph)), 1.6);
      torsoRx = -0.12 * croak;
      torsoSx = 1 + 0.09 * croak;
      torsoSz = 1 + 0.07 * croak;
      headPitch = -0.22 * croak;
      jawOpen = 0.12 * croak;
      sacScale = 1 + 0.62 * croak;
    } else if (cueKey === 'tongue_snap_lunge' || cueKey === 'tongue_snap') {
      // Strictly height-scaled so 0.12m frog NEVER sinks underground!
      const env = this._attackEnvelope(t, timing);
      rootDy = (-0.08 * env.wind + 0.14 * env.strike) * H;
      rootDz = (-0.05 * env.wind + 0.16 * env.strike) * L;
      torsoRx = 0.14 * env.wind - 0.22 * env.strike;
      headPitch = -0.16 * env.wind + 0.24 * env.strike;
      jawOpen = 0.56 * env.strike;
      sacScale = 1 + 0.25 * env.wind;
      legBLx = -0.42 * env.wind + 0.55 * env.strike;
      legBRx = -0.42 * env.wind + 0.55 * env.strike;
      legBLLx = -0.48 * env.wind;
      legBRLx = -0.48 * env.wind;
    } else if (cueKey === 'gel_breathe_pulse') {
      const heave = 0.5 + 0.5 * s;
      torsoSy = 1 + 0.14 * s;
      const inv = 1 / Math.sqrt(torsoSy);
      torsoSx = inv;
      torsoSz = inv;
      rootDy = 0.035 * H * heave;
      torsoRx = 0.06 * Math.sin(ph - 0.35);
      torsoRz = 0.07 * c;
      coreDy = 0.04 * H * Math.sin(ph - 0.5);
      crestRz = 0.16 * c;
    } else if (cueKey === 'core_swirl_idle') {
      torsoSy = 1 + 0.06 * s;
      torsoSx = 1 - 0.03 * s;
      torsoSz = 1 - 0.03 * s;
      torsoRz = 0.07 * c;
      coreDx = 0.05 * this.bodyWidthM * c;
      coreDz = 0.05 * this.bodyWidthM * s;
      coreDy = 0.03 * H * s2;
      coreRy = ph * 0.9;
      crestRz = 0.22 * s;
    } else if (cueKey === 'gel_wobble_slam' || cueKey === 'slime_body_slam') {
      const env = this._attackEnvelope(t, timing);
      const squash = env.wind * 0.26 + (env.stage === 'recovery' ? Math.sin(env.u * Math.PI) * 0.22 : 0);
      const stretch = env.strike * 0.30;
      torsoSy = clamp(1 - squash + stretch, 0.72, 1.32);
      const inv = 1 / Math.sqrt(torsoSy);
      torsoSx = inv;
      torsoSz = inv;
      rootDy = Math.max(0, 0.26 * env.strike - 0.08 * env.wind) * H; // NEVER sinks underground!
      rootDz = (-0.06 * env.wind + 0.24 * env.strike) * L;
      torsoRx = -0.34 * env.wind + 0.52 * env.strike;
      coreDz = -0.05 * L * env.strike;
      coreDy = 0.06 * H * env.strike;
      crestRz = 0.28 * (env.wind - env.strike);
    } else if (cueKey === 'sun_bask_flat') {
      rootDy = -0.10 * H + 0.008 * H * s;
      torsoRx = 0.12;
      torsoSx = 1.06 + 0.02 * s;
      torsoSy = 0.94;
      headPitch = -0.16;
      headRoll = 0.14 * Math.sin(ph * 0.5);
      tailWag = 0.14 * s;
    } else if (cueKey === 'tail_whip_sweep' || cueKey === 'tail_whip') {
      const env = this._attackEnvelope(t, timing);
      rootDz = 0.14 * L * env.strike;
      rootRy = -0.54 * env.wind + 0.72 * env.strike;
      torsoRy = -0.34 * env.wind + 0.44 * env.strike;
      headYaw = 0.45 * env.wind - 0.36 * env.strike;
      tailWag = -0.86 * env.wind + 1.12 * env.strike;
      armLUx = -0.38 * env.strike;
      armRUx = 0.38 * env.strike;
      armLLx = -0.45;
      armRLx = -0.45;
    } else if (cueKey === 'chest_beat_roar') {
      const beat = Math.sin(ph * 2.4);
      rootDy = 0.02 * H * Math.abs(beat);
      torsoRx = -0.14;
      torsoSx = 1.05;
      headPitch = -0.26;
      jawOpen = 0.52 + 0.10 * Math.abs(beat);
      armLUx = -0.92 + 0.34 * beat;
      armRUx = -0.92 - 0.34 * beat;
      armLUz = 0.38;
      armRUz = -0.38;
      armLLx = -1.25 - 0.25 * beat;
      armRLx = -1.25 + 0.25 * beat;
    } else if (cueKey === 'colossal_overhead_smash' || cueKey === 'club_overhead') {
      // Heavy windup overhead smash (matches CreatureActions club_overhead)
      const env = this._attackEnvelope(t, timing);
      rootDy = (0.06 * env.wind - 0.11 * env.strike) * H;
      rootDz = (-0.06 * env.wind + 0.20 * env.strike) * L;
      torsoRx = -0.34 * env.wind + 0.54 * env.strike;
      headPitch = -0.30 * env.wind + 0.30 * env.strike;
      jawOpen = cueKey === 'club_overhead' ? 0.0 : 0.48 * env.wind + 0.28 * env.strike;
      armLUx = -1.92 * env.wind + 0.92 * env.strike;
      armRUx = -1.92 * env.wind + 0.92 * env.strike;
      armLUz = 0.22 * env.wind;
      armRUz = -0.22 * env.wind;
      armLLx = -0.52 * env.wind - 0.18 * env.strike;
      armRLx = -0.52 * env.wind - 0.18 * env.strike;
      legLUx = -0.24 * env.strike;
      legRUx = -0.20 * env.strike;
      legLLx = 0.42 * env.strike * bipedKneeSign;
      legRLx = 0.34 * env.strike * bipedKneeSign;
    } else if (cueKey === 'shield_bash') {
      // Heavy bracing off-hand forward bash (matches CreatureActions shield_bash)
      const env = this._attackEnvelope(t, timing);
      rootDy = (-0.06 * env.wind) * H;
      rootDz = (-0.05 * env.wind + 0.24 * env.strike) * L;
      rootRy = -0.44 * env.wind + 0.54 * env.strike;
      rootRz = -0.18 * env.strike;
      torsoRy = -0.30 * env.wind + 0.40 * env.strike;
      headPitch = 0.22 * env.wind + 0.14 * env.strike;
      headYaw = 0.24 * env.wind - 0.28 * env.strike;
      jawOpen = 0.0;
      armLUx = -0.72 * env.wind - 0.48 * env.strike;
      armLUz = 0.26 * env.wind - 0.16 * env.strike;
      armLLx = -0.55 * (env.wind + env.strike);
      armRUx = 0.25 * env.wind - 0.35 * env.strike;
      armRLx = -0.48 * (env.wind + env.strike);
      legLUx = -0.32 * env.strike;
      legRUx = 0.24 * env.strike;
      legLLx = 0.36 * env.strike * bipedKneeSign;
      legRLx = 0.22 * env.wind * bipedKneeSign;
    } else if (cueKey === 'heroic_slash') {
      const env = this._attackEnvelope(t, timing);
      rootDz = (-0.05 * env.wind + 0.12 * env.strike) * L;
      torsoRy = -0.42 * env.wind + 0.48 * env.strike;
      torsoRx = -0.10 * env.wind + 0.18 * env.strike;
      armRUx = -1.45 * env.wind + 0.65 * env.strike;
      armRUz = -0.45 * env.wind + 0.25 * env.strike;
      armRLx = -0.72 * env.wind - 0.18 * env.strike;
      armLUx = -0.45;
      armLLx = -0.68;

    // --- 10B. Dragon / Construct / Plant / Aquatic / Ungulate Species-Authentic Cues ---
    } else if (cueKey === 'wing_mantle') {
      const swell = 0.5 + 0.5 * s;
      torsoRx = -0.22 - 0.06 * swell;
      headPitch = -0.24 + 0.08 * c;
      headYaw = 0.18 * s;
      jawOpen = 0.18 * swell;
      tailPitch = 0.28;
      tailWag = 0.22 * c;
      wingLPose.shoulderRz = -0.92 - 0.18 * swell;
      wingRPose.shoulderRz = 0.92 + 0.18 * swell;
      wingLPose.innerRz = -0.32 * swell;
      wingRPose.innerRz = 0.32 * swell;
      wingLPose.wristRz = 0.24;
      wingRPose.wristRz = -0.24;
    } else if (cueKey === 'smoke_exhale') {
      const inhale = Math.max(0, s);
      const exhale = Math.max(0, -s);
      torsoRx = -0.10 * inhale + 0.08 * exhale;
      torsoSx = 1 + 0.06 * inhale;
      torsoSz = 1 + 0.05 * inhale;
      headPitch = -0.16 * inhale + 0.14 * exhale;
      jawOpen = 0.16 * exhale;
      tailWag = 0.10 * c;
    } else if (cueKey === 'neck_coil_intimidate') {
      torsoRx = -0.16;
      torsoRy = 0.18 * s;
      neckPitchExtra = -0.34 + 0.12 * c;
      neckYawExtra = 0.36 * s;
      headPitch = 0.28;
      headYaw = -0.22 * s;
      jawOpen = 0.26 + 0.12 * Math.abs(s);
      tailWag = -0.32 * s;
    } else if (cueKey === 'roost_fold') {
      rootDy = -0.14 * H + 0.008 * H * s;
      torsoRx = 0.10;
      headPitch = 0.24 + 0.04 * s;
      headYaw = 0.14;
      tailCurl = 0.45;
      wingLPose.shoulderRz = 0.22;
      wingRPose.shoulderRz = -0.22;
      wingLPose.wristRz = -0.45;
      wingRPose.wristRz = 0.45;
    } else if (cueKey === 'tail_lash') {
      const env = this._attackEnvelope(t, timing);
      rootRy = 0.44 * env.wind - 0.58 * env.strike;
      torsoRy = 0.36 * env.wind - 0.54 * env.strike;
      headYaw = -0.32 * env.wind + 0.42 * env.strike;
      tailWag = 0.92 * env.wind - 1.32 * env.strike;
      tailPitch = 0.18 * env.strike;
      wingLPose.shoulderRz = -0.48 * env.strike;
      wingRPose.shoulderRz = 0.48 * env.strike;
    } else if (cueKey === 'draconic_breath_charge') {
      const env = this._attackEnvelope(t, timing);
      torsoRx = -0.32 * env.wind + 0.26 * env.strike;
      torsoSx = 1 + 0.08 * env.wind;
      headPitch = -0.42 * env.wind + 0.18 * env.strike;
      jawOpen = 0.34 * env.wind + 0.72 * env.strike;
      wingLPose.shoulderRz = -0.82 * env.wind - 0.35 * env.strike;
      wingRPose.shoulderRz = 0.82 * env.wind + 0.35 * env.strike;
    } else if (cueKey === 'core_hum_idle') {
      const pulse = Math.sin(ph * 1.5);
      torsoSx = 1 + 0.03 * pulse;
      torsoSz = 1 + 0.03 * pulse;
      coreDy = 0.03 * H * pulse;
      coreRy = ph * 0.4;
      headPitch = 0.03 * pulse;
    } else if (cueKey === 'hydraulic_brace') {
      const brace = 0.5 + 0.5 * s;
      const recoil = Math.sin(ph * 2);
      rootDy = (-0.035 - 0.015 * brace) * H;
      torsoRx = 0.12 + 0.05 * brace;
      torsoRy = -0.05 + 0.04 * c;
      headPitch = -0.06 - 0.03 * brace;
      armLUx = -0.82 - 0.12 * brace;
      armRUx = -0.64 - 0.10 * brace;
      armLUz = 0.26 + 0.05 * brace;
      armRUz = -0.26 - 0.05 * brace;
      armLLx = -1.08 - 0.12 * brace;
      armRLx = -0.94 - 0.10 * brace;
      legLUx = -0.20 - 0.05 * brace;
      legRUx = -0.20 - 0.05 * brace;
      legLLx = (0.36 + 0.08 * brace) * bipedKneeSign;
      legRLx = (0.36 + 0.08 * brace) * bipedKneeSign;
      coreDy = 0.025 * H * recoil;
    } else if (cueKey === 'gear_vent_steam') {
      const vent = Math.pow(Math.max(0, Math.sin(ph * 1.8)), 3);
      torsoRx = -0.10 * vent;
      torsoSx = 1 + 0.05 * vent;
      headPitch = -0.14 * vent;
      armLUz = 0.22 * vent;
      armRUz = -0.22 * vent;
    } else if (cueKey === 'seismic_slam') {
      const env = this._attackEnvelope(t, timing);
      rootDy = (0.04 * env.wind - 0.14 * env.strike) * H;
      torsoRx = -0.26 * env.wind + 0.48 * env.strike;
      armLUx = -2.05 * env.wind + 0.84 * env.strike;
      armRUx = -2.05 * env.wind + 0.84 * env.strike;
      armLLx = -0.52 * env.wind - 0.24 * env.strike;
      armRLx = -0.52 * env.wind - 0.24 * env.strike;
      legLUx = -0.24 * env.strike;
      legRUx = -0.24 * env.strike;
      legLLx = 0.42 * env.strike * bipedKneeSign;
      legRLx = 0.42 * env.strike * bipedKneeSign;
    } else if (cueKey === 'root_anchor_sway') {
      torsoRz = 0.10 * s;
      torsoRy = 0.08 * c;
      headRoll = 0.14 * Math.sin(ph - 0.5);
      armLUz = 0.18 + 0.08 * s;
      armRUz = -0.18 + 0.08 * s;
    } else if (cueKey === 'canopy_rustle') {
      const rustle = Math.sin(ph * 3.8);
      torsoRz = 0.08 * rustle;
      headRoll = 0.18 * rustle;
      headYaw = 0.14 * c;
      armLUx = -0.45 + 0.14 * rustle;
      armRUx = -0.45 - 0.14 * rustle;
    } else if (cueKey === 'spore_shriek_pulse') {
      const shriek = Math.pow(Math.max(0, Math.sin(ph * 1.6)), 2);
      torsoRx = -0.22 * shriek;
      torsoSx = 1 + 0.07 * shriek;
      headPitch = -0.34 * shriek;
      jawOpen = 0.68 * shriek;
      armLUx = -1.15 * shriek;
      armRUx = -1.15 * shriek;
      armLUz = 0.42 * shriek;
      armRUz = -0.42 * shriek;
    } else if (cueKey === 'root_tendril_slam') {
      const env = this._attackEnvelope(t, timing);
      torsoRx = -0.22 * env.wind + 0.44 * env.strike;
      torsoRy = -0.26 * env.wind + 0.34 * env.strike;
      armLUx = -1.65 * env.wind + 0.72 * env.strike;
      armRUx = -1.45 * env.wind + 0.64 * env.strike;
      armLLx = -0.42 * env.wind - 0.18 * env.strike;
      armRLx = -0.42 * env.wind - 0.18 * env.strike;
    } else if (cueKey === 'fin_hover_idle') {
      rootDy = 0.03 * H * s;
      torsoRz = 0.06 * c;
      tailWag = 0.24 * s;
      armLUz = 0.22 * s;
      armRUz = -0.22 * s;
    } else if (cueKey === 'tail_burst_dart') {
      rootDz = 0.10 * L * Math.max(0, s);
      torsoRy = 0.18 * s2;
      tailWag = 0.88 * s2;
    } else if (cueKey === 'breach_roll') {
      const arc = Math.max(0, s);
      rootDy = 0.16 * H * arc;
      rootRx = -0.36 * Math.cos(ph);
      rootRz = 0.48 * arc;
      tailWag = 0.55 * c;
    } else if (cueKey === 'jaw_snap_lunge') {
      const env = this._attackEnvelope(t, timing);
      rootDz = (-0.05 * env.wind + 0.16 * env.strike) * L;
      headPitch = -0.18 * env.wind + 0.22 * env.strike;
      jawOpen = 0.68 * env.wind + 0.12 * env.strike;
      tailWag = 0.72 * env.strike;
    } else if (cueKey === 'grazing_alert') {
      const alertPhase = s > 0.25 ? 1 : 0;
      torsoRx = alertPhase ? -0.12 : 0.32;
      headPitch = alertPhase ? -0.24 : 0.56 + 0.08 * s2;
      headYaw = alertPhase ? 0.28 * c : 0.06 * s;
      earPitch = alertPhase ? 0.42 : -0.12;
      jawOpen = alertPhase ? 0 : 0.14 * Math.abs(s2);
    } else if (cueKey === 'stotting_flee') {
      const arc = Math.max(0, s);
      rootDy = 0.22 * H * arc;
      rootDz = 0.10 * L * arc;
      torsoRx = -0.24 * arc + 0.16 * (1 - arc);
      legFLx = -0.45 * arc + 0.25 * (1 - arc);
      legFRx = -0.45 * arc + 0.25 * (1 - arc);
      legBLx = 0.52 * arc - 0.25 * (1 - arc);
      legBRx = 0.52 * arc - 0.25 * (1 - arc);
      tailPitch = 0.62;

    // --- 11. Base 5 Turn-24 Extended Emergent Actions (Now Height-Normalized!) ---
    } else if (cueKey === 'doze') {
      const nodCatch = Math.pow(Math.max(0, s), 2.2);
      rootDy = (-0.06 + 0.008 * s) * H;
      torsoRx = 0.14 + 0.04 * s;
      torsoRz = 0.05 * c;
      headPitch = 0.34 + 0.24 * nodCatch;
      headYaw = 0.08 * c;
      headRoll = 0.1 * Math.sin(ph * 0.5);
      earPitch = -0.22;
      tailWag = 0.04 * s;
      armLUx = 0.14;
      armRUx = 0.14;
      armLLx = -0.18;
      armRLx = -0.18;
      torsoSx = 1 + 0.018 * s;
      torsoSz = 1 + 0.018 * s;
    } else if (cueKey === 'sleep') {
      rootDy = (-0.15 + 0.01 * s) * H;
      rootRx = 0.12;
      rootRz = 0.22;
      torsoRx = 0.18;
      torsoRz = 0.12;
      headPitch = 0.44 + 0.03 * s;
      headRoll = 0.28;
      earPitch = -0.34;
      tailWag = 0.02 * s;
      armLUx = 0.32;
      armRUx = 0.32;
      armLLx = -0.45;
      armRLx = -0.45;
      legLUx = -0.42;
      legRUx = -0.42;
      legLLx = 0.68 * bipedKneeSign;
      legRLx = 0.68 * bipedKneeSign;
      legFLx = -0.62;
      legFRx = -0.62;
      legFLLx = 0.85;
      legFRLx = 0.85;
      legBLx = 0.55;
      legBRx = 0.55;
      legBLLx = -0.72;
      legBRLx = -0.72;
      torsoSx = 1 + 0.03 * s;
      torsoSz = 1 + 0.03 * s;
    } else if (cueKey === 'dance') {
      rootDx = 0.04 * this.bodyWidthM * s;
      rootDy = 0.07 * H * Math.abs(s2);
      rootRy = 0.34 * s;
      rootRz = 0.14 * c;
      torsoRx = -0.06 * c;
      torsoRy = 0.26 * s;
      torsoRz = 0.12 * c;
      headPitch = -0.14 * Math.abs(s2);
      headYaw = 0.28 * c;
      headRoll = 0.14 * s;
      jawOpen = 0.22 * Math.max(0, s2);
      armLUx = -0.95 + 0.55 * s;
      armRUx = -0.95 - 0.55 * s;
      armLUz = 0.38 + 0.18 * Math.abs(c);
      armRUz = -0.38 - 0.18 * Math.abs(c);
      armLLx = -0.65 - 0.3 * Math.abs(s);
      armRLx = -0.65 - 0.3 * Math.abs(c);
      legLUx = 0.44 * s2;
      legRUx = -0.44 * s2;
      legLLx = Math.max(0, -s2) * 0.56 * bipedKneeSign;
      legRLx = Math.max(0, s2) * 0.56 * bipedKneeSign;
      legFLx = 0.44 * s2;
      legFRx = -0.44 * s2;
      legFLLx = Math.max(0, -s2) * 0.55;
      legFRLx = Math.max(0, s2) * 0.55;
      legBLx = -0.38 * s2;
      legBRx = 0.38 * s2;
      legBLLx = -Math.max(0, s2) * 0.45;
      legBRLx = -Math.max(0, -s2) * 0.45;
      tailWag = 0.44 * s2;
      earPitch = 0.25 * Math.abs(s);
      wingLPose.shoulderRz = -0.38 * Math.abs(s2);
      wingRPose.shoulderRz = 0.38 * Math.abs(s2);
    } else if (cueKey === 'tantrum') {
      const stomp = Math.sin(ph * 2.4);
      rootDx = 0.03 * this.bodyWidthM * stomp;
      rootDy = 0.06 * H * Math.abs(stomp);
      rootDz = 0.03 * L * c;
      rootRx = 0.14 * stomp;
      rootRy = 0.26 * s;
      rootRz = 0.16 * stomp;
      torsoRx = 0.2 + 0.12 * stomp;
      torsoRy = 0.22 * stomp;
      headPitch = -0.22 + 0.1 * stomp;
      headYaw = 0.44 * stomp;
      jawOpen = 0.54 * Math.abs(stomp);
      armLUx = -0.75 + 0.85 * stomp;
      armRUx = -0.75 - 0.85 * stomp;
      armLUz = 0.28;
      armRUz = -0.28;
      armLLx = -0.5;
      armRLx = -0.5;
      legLUx = 0.62 * stomp;
      legRUx = -0.62 * stomp;
      legLLx = Math.max(0, -stomp) * 0.62 * bipedKneeSign;
      legRLx = Math.max(0, stomp) * 0.62 * bipedKneeSign;
      legFLx = 0.64 * stomp;
      legFRx = -0.64 * stomp;
      legFLLx = Math.max(0, -stomp) * 0.65;
      legFRLx = Math.max(0, stomp) * 0.65;
      legBLx = -0.52 * stomp;
      legBRx = 0.52 * stomp;
      legBLLx = -Math.max(0, stomp) * 0.52;
      legBRLx = -Math.max(0, -stomp) * 0.52;
      earPitch = -0.36;
      tailWag = 0.52 * stomp;
      wingLPose.shoulderRz = -0.52 * Math.abs(stomp);
      wingRPose.shoulderRz = 0.52 * Math.abs(stomp);
    } else if (cueKey === 'flee_panic') {
      const panicWave = Math.sin(ph * 2.2);
      rootDx = 0.03 * this.bodyWidthM * panicWave;
      rootDy = 0.09 * H * Math.abs(s);
      rootDz = 0.09 * L * s;
      rootRx = 0.22;
      rootRy = 0.14 * panicWave;
      rootRz = 0.11 * s;
      torsoRx = 0.24;
      torsoRy = 0.16 * s;
      headPitch = -0.14;
      headYaw = 0.56 * s;
      jawOpen = 0.36 * Math.abs(s);
      armLUx = -1.15 + 0.45 * s;
      armRUx = -1.15 - 0.45 * s;
      armLUz = 0.45;
      armRUz = -0.45;
      armLLx = -0.55;
      armRLx = -0.55;
      legLUx = 0.85 * s;
      legRUx = -0.85 * s;
      legLLx = Math.max(0, -s) * 0.68 * bipedKneeSign;
      legRLx = Math.max(0, s) * 0.68 * bipedKneeSign;
      legFLx = 0.88 * s;
      legFRx = -0.88 * s;
      legFLLx = Math.max(0, -s) * 0.72;
      legFRLx = Math.max(0, s) * 0.72;
      legBLx = -0.78 * s;
      legBRx = 0.78 * s;
      legBLLx = -Math.max(0, s) * 0.62;
      legBRLx = -Math.max(0, -s) * 0.62;
      earPitch = -0.42;
      tailPitch = -0.3;
      tailWag = 0.18 * panicWave;
      wingLPose.shoulderRz = -0.72 * Math.abs(s);
      wingRPose.shoulderRz = 0.72 * Math.abs(s);
    }

    // Clamp root vertical drop strictly by bodyHeightM
    rootDy = Math.max(-0.175 * H, rootDy);

    // Apply transforms to scene graph bones
    const baseNode = this.bones.pelvis || this.bones.torso || this.bones.root;
    if (baseNode) {
      this._positionOffset(baseNode, rootDx, rootDy, rootDz);
      this._rotateOffset(baseNode, rootRx, rootRy, rootRz);
    }
    if (this.bones.torso) {
      if (this.bones.torso === baseNode) {
        this._rotateOffset(this.bones.torso, rootRx + torsoRx, rootRy + torsoRy, rootRz + torsoRz);
      } else {
        this._rotateOffset(this.bones.torso, torsoRx, torsoRy, torsoRz);
      }
      if (torsoSx !== 1 || torsoSy !== 1 || torsoSz !== 1) {
        this._scaleMultiply(this.bones.torso, torsoSx, torsoSy, torsoSz);
      }
    }
    if (this.bones.core) {
      this._positionOffset(this.bones.core, coreDx, coreDy, coreDz);
      this._rotateOffset(this.bones.core, 0, coreRy, 0);
    }
    if (this.bones.crest && crestRz !== 0) {
      this._rotateOffset(this.bones.crest, 0, 0, crestRz);
    }

    const neckCount = this.bones.necks.length;
    for (let i = 0; i < neckCount; i += 1) {
      const share = 0.45 / neckCount;
      const extraShare = 1 / neckCount;
      this._rotateOffset(
        this.bones.necks[i],
        headPitch * share + neckPitchExtra * extraShare,
        headYaw * share + neckYawExtra * extraShare,
        headRoll * share
      );
    }
    if (this.bones.head) {
      const share = neckCount > 0 ? 0.55 : 1.0;
      this._rotateOffset(
        this.bones.head,
        headPitch * share + (neckCount === 0 ? neckPitchExtra : 0),
        headYaw * share + (neckCount === 0 ? neckYawExtra : 0),
        headRoll * share
      );
    }
    if (this.bones.jaw) {
      this._rotateOffset(this.bones.jaw, jawOpen, jawYaw, 0);
    }
    if (this.bones.vocalSac && sacScale !== 1) {
      this._scaleMultiply(this.bones.vocalSac, sacScale, sacScale * 0.92, sacScale);
    }
    if (this.bones.earL) {
      this._rotateOffset(this.bones.earL, earPitch, 0, earPitch * 0.4 + earRoll);
    }
    if (this.bones.earR) {
      this._rotateOffset(this.bones.earR, earPitch, 0, -earPitch * 0.4 + earRoll);
    }

    // Biped arms
    if (this.bones.armLU) this._rotateOffset(this.bones.armLU, armLUx, armLUy, armLUz);
    if (this.bones.armRU) this._rotateOffset(this.bones.armRU, armRUx, armRUy, armRUz);
    if (this.bones.armLL) this._rotateOffset(this.bones.armLL, Math.min(0.02, armLLx), 0, 0);
    if (this.bones.armRL) this._rotateOffset(this.bones.armRL, Math.min(0.02, armRLx), 0, 0);

    // Biped / Avian legs
    if (this.bones.legLU) this._rotateOffset(this.bones.legLU, legLUx, 0, legLUz);
    if (this.bones.legRU) this._rotateOffset(this.bones.legRU, legRUx, 0, legRUz);
    if (this.bones.legLL) this._rotateOffset(this.bones.legLL, legLLx, 0, 0);
    if (this.bones.legRL) this._rotateOffset(this.bones.legRL, legRLx, 0, 0);

    // Quadruped legs (upper + lower!)
    if (this.bones.legFL) this._rotateOffset(this.bones.legFL, legFLx, 0, legFLz);
    if (this.bones.legFLL) this._rotateOffset(this.bones.legFLL, Math.max(-0.02, legFLLx), 0, 0);
    if (this.bones.legFR) this._rotateOffset(this.bones.legFR, legFRx, 0, legFRz);
    if (this.bones.legFRL) this._rotateOffset(this.bones.legFRL, Math.max(-0.02, legFRLx), 0, 0);
    if (this.bones.legBL) this._rotateOffset(this.bones.legBL, legBLx, 0, 0);
    if (this.bones.legBLL) this._rotateOffset(this.bones.legBLL, Math.min(0.02, legBLLx), 0, 0);
    if (this.bones.legBR) this._rotateOffset(this.bones.legBR, legBRx, 0, 0);
    if (this.bones.legBRL) this._rotateOffset(this.bones.legBRL, Math.min(0.02, legBRLx), 0, 0);

    // Arachnid 8-leg articulation
    const applyArachnidSide = (list, sideSign) => {
      for (let i = 0; i < list.length; i += 1) {
        const pair = list[i];
        const phase = ph + i * 1.15 + (sideSign > 0 ? Math.PI * 0.5 : 0);
        let liftZ = 0;
        let sweepY = 0;
        let lowerZ = 0;
        if (arachMode === 'weave') {
          liftZ = sideSign * (0.24 * Math.max(0, Math.sin(phase)));
          sweepY = sideSign * (0.18 * Math.cos(phase));
          lowerZ = -sideSign * (0.28 * Math.max(0, Math.sin(phase)));
        } else if (arachMode === 'threat') {
          if (i === 0 || i === 1) {
            const gain = i === 0 ? 1.0 : 0.65;
            liftZ = sideSign * (0.72 + 0.14 * Math.sin(phase)) * gain;
            sweepY = -sideSign * 0.34 * gain;
            lowerZ = -sideSign * 0.35 * gain;
          }
        } else if (arachMode === 'strike') {
          if (i === 0) {
            liftZ = sideSign * 0.22;
            sweepY = -sideSign * 0.45;
          }
        } else if (cueKey === 'sleep' || cueKey === 'doze') {
          liftZ = -sideSign * 0.22;
          lowerZ = sideSign * 0.42;
        }
        if (pair.upper) this._rotateOffset(pair.upper, 0, sweepY, liftZ);
        if (pair.lower) this._rotateOffset(pair.lower, 0, 0, lowerZ);
      }
    };
    applyArachnidSide(this.bones.arachnidL, -1);
    applyArachnidSide(this.bones.arachnidR, 1);

    // Tail chain
    for (let i = 0; i < this.bones.tails.length; i += 1) {
      const gain = 0.55 + i * 0.26;
      this._rotateOffset(
        this.bones.tails[i],
        tailPitch * (i === 0 ? 1.0 : 0.45),
        tailWag * gain + tailCurl * (0.45 + i * 0.2),
        0
      );
    }

    // 4-segment wings
    this._applyWingChain(this.bones.wingL, -1, wingLPose);
    this._applyWingChain(this.bones.wingR, 1, wingRPose);

    return true;
  }

  dispose() {
    this.v2BypassActive = false;
    this.rootGroup = null;
    this.crossfader = null;
    this.subject = null;
  }
}
