#!/usr/bin/env node
/**
 * @file scripts/engineering/check-motion-quality.mjs
 * Automated Creature Motion Quality CI / Intake Gate (Turn 25).
 *
 * Measures real articulated creatures at 30 Hz over 2.0-3.0s across 8 defect families:
 *   1. Idle stability: idle_leg_jitter_range (<= 4.0 deg), idle_leg_jitter_velocity (<= 25 deg/s),
 *      idle_knee_sign_flip (0), idle_root_float_sink (<= 3.0 mm)
 *   2. Anatomical polarity: knee_whiplash_inversion, avian_humanoid_preset_misuse,
 *      elbow_backward_bend (<= +3.0 deg)
 *   3. Preen authenticity: preen_dead_wings_or_identical_idle (wingDiff >= 10 deg && headNeckDiff >= 15 deg)
 *   4. Wing articulation: wing_overfold_clip (idle wrist |rz| <= 45 deg, fly_flap range >= 25 deg)
 *   5. Attack scale & charge legs: attack_scale_overflow (normalized lunge <= 1.25*L,
 *      zero underground sink >= -0.20*H, attack_charge leg motion >= 15 deg)
 *   6. Cross-clade attack differentiation: attack_template_collapse (pairwise cosine < 0.90 across
 *      clades, ogre windup >= 1.45x goblin)
 *   7. Species-preset consistency: heavy_preset_species_mismatch (no HeavyStrike on horned ungulates)
 *   8. Cross-engine parity: godot_rust_activity_parity (100% of ActivityMatrix 127 activities in
 *      action_vocab.rs with 0 Additive leaks, and 100% of 45 primitives + 25 clade cues + 16 attack
 *      styles in creature_animator.gd)
 *
 * Modes:
 *   node scripts/engineering/check-motion-quality.mjs --self-check
 *   node scripts/engineering/check-motion-quality.mjs --parity-only [--json]
 *   node scripts/engineering/check-motion-quality.mjs --sample [--json]
 *   node scripts/engineering/check-motion-quality.mjs --entry <id> [--entry <id2>] [--json]
 *   node scripts/engineering/check-motion-quality.mjs --all [--json]
 */

import fs from 'node:fs';
import { register as registerEsmLoader } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { activityMatrix } from '../../src/ai/ecology/families/ActivityMatrix.js';
import {
  SPECIES_SKILL_CLIPS,
  isRevampActionClip,
  isSpeciesSkillClip,
  sampleCreaturePose,
  sampleSkillVfxEvent,
} from '../../src/core/creature_motion/CreatureActions.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const MATH_SHIM_URL = pathToFileURL(path.join(REPO_ROOT, 'scripts/export/lib/math-shim.mjs')).href;

let headlessThreeReady = null;

function invertMatrix4Elements(te) {
  const n11 = te[0]; const n21 = te[1]; const n31 = te[2]; const n41 = te[3];
  const n12 = te[4]; const n22 = te[5]; const n32 = te[6]; const n42 = te[7];
  const n13 = te[8]; const n23 = te[9]; const n33 = te[10]; const n43 = te[11];
  const n14 = te[12]; const n24 = te[13]; const n34 = te[14]; const n44 = te[15];

  const t11 = n23 * n34 * n42 - n24 * n33 * n42 + n24 * n32 * n43 - n22 * n34 * n43 - n23 * n32 * n44 + n22 * n33 * n44;
  const t12 = n14 * n33 * n42 - n13 * n34 * n42 - n14 * n32 * n43 + n12 * n34 * n43 + n13 * n32 * n44 - n12 * n33 * n44;
  const t13 = n13 * n24 * n42 - n14 * n23 * n42 + n14 * n22 * n43 - n12 * n24 * n43 - n13 * n22 * n44 + n12 * n23 * n44;
  const t14 = n14 * n23 * n32 - n13 * n24 * n32 - n14 * n22 * n33 + n12 * n24 * n33 + n13 * n22 * n34 - n12 * n23 * n34;

  const det = n11 * t11 + n21 * t12 + n31 * t13 + n41 * t14;
  if (det === 0) {
    for (let i = 0; i < 16; i += 1) te[i] = 0;
    return te;
  }
  const detInv = 1 / det;

  te[0] = t11 * detInv;
  te[1] = (n24 * n33 * n41 - n23 * n34 * n41 - n24 * n31 * n43 + n21 * n34 * n43 + n23 * n31 * n44 - n21 * n33 * n44) * detInv;
  te[2] = (n22 * n34 * n41 - n24 * n32 * n41 + n24 * n31 * n42 - n21 * n34 * n42 - n22 * n31 * n44 + n21 * n32 * n44) * detInv;
  te[3] = (n23 * n32 * n41 - n22 * n33 * n41 - n23 * n31 * n42 + n21 * n33 * n42 + n22 * n31 * n43 - n21 * n32 * n43) * detInv;

  te[4] = t12 * detInv;
  te[5] = (n13 * n34 * n41 - n14 * n33 * n41 + n14 * n31 * n43 - n11 * n34 * n43 - n13 * n31 * n44 + n11 * n33 * n44) * detInv;
  te[6] = (n14 * n32 * n41 - n12 * n34 * n41 - n14 * n31 * n42 + n11 * n34 * n42 + n12 * n31 * n44 - n11 * n32 * n44) * detInv;
  te[7] = (n12 * n33 * n41 - n13 * n32 * n41 + n13 * n31 * n42 - n11 * n33 * n42 - n12 * n31 * n43 + n11 * n32 * n43) * detInv;

  te[8] = t13 * detInv;
  te[9] = (n14 * n23 * n41 - n13 * n24 * n41 - n14 * n21 * n43 + n11 * n24 * n43 + n13 * n21 * n44 - n11 * n23 * n44) * detInv;
  te[10] = (n12 * n24 * n41 - n14 * n22 * n41 + n14 * n21 * n42 - n11 * n24 * n42 - n12 * n21 * n44 + n11 * n22 * n44) * detInv;
  te[11] = (n13 * n22 * n41 - n12 * n23 * n41 - n13 * n21 * n42 + n11 * n23 * n42 + n12 * n21 * n43 - n11 * n22 * n43) * detInv;

  te[12] = t14 * detInv;
  te[13] = (n13 * n24 * n31 - n14 * n23 * n31 + n14 * n21 * n33 - n11 * n24 * n33 - n13 * n21 * n34 + n11 * n23 * n34) * detInv;
  te[14] = (n14 * n22 * n31 - n12 * n24 * n31 - n14 * n21 * n32 + n11 * n24 * n32 + n12 * n21 * n34 - n11 * n22 * n34) * detInv;
  te[15] = (n12 * n23 * n31 - n13 * n22 * n31 + n13 * n21 * n32 - n11 * n23 * n32 - n12 * n21 * n33 + n11 * n22 * n33) * detInv;
  return te;
}

/**
 * Patches missing Three.js math methods (notably `Vector3.prototype.transformDirection`
 * and `Matrix4.prototype.invert`, whose absence in `scripts/export/lib/math-shim.mjs`
 * caused 55 creatures to crash in Session QA Wave 2 inside `FittedMotion.js`).
 */
export function patchThreeMathShim(threeMod) {
  if (!threeMod || typeof threeMod !== 'object') {
    return { patched: [] };
  }
  const patched = [];
  const V3 = threeMod.Vector3;
  const M4 = threeMod.Matrix4;

  if (V3 && V3.prototype) {
    if (typeof V3.prototype.transformDirection !== 'function') {
      V3.prototype.transformDirection = function transformDirection(m) {
        const e = Array.isArray(m) ? m : m?.elements;
        if (!e || e.length < 16) return this;
        const x = this.x;
        const y = this.y;
        const z = this.z;
        this.x = e[0] * x + e[4] * y + e[8] * z;
        this.y = e[1] * x + e[5] * y + e[9] * z;
        this.z = e[2] * x + e[6] * y + e[10] * z;
        return typeof this.normalize === 'function' ? this.normalize() : this;
      };
      patched.push('Vector3.prototype.transformDirection');
    }
    if (typeof V3.prototype.applyMatrix3 !== 'function') {
      V3.prototype.applyMatrix3 = function applyMatrix3(m) {
        const e = Array.isArray(m) ? m : m?.elements;
        if (!e || e.length < 9) return this;
        const x = this.x;
        const y = this.y;
        const z = this.z;
        this.x = e[0] * x + e[3] * y + e[6] * z;
        this.y = e[1] * x + e[4] * y + e[7] * z;
        this.z = e[2] * x + e[5] * y + e[8] * z;
        return this;
      };
      patched.push('Vector3.prototype.applyMatrix3');
    }
    if (typeof V3.prototype.setFromMatrixColumn !== 'function') {
      V3.prototype.setFromMatrixColumn = function setFromMatrixColumn(m, index) {
        const e = Array.isArray(m) ? m : m?.elements;
        if (!e || e.length < 16) return this;
        const offset = index * 4;
        this.x = e[offset];
        this.y = e[offset + 1];
        this.z = e[offset + 2];
        return this;
      };
      patched.push('Vector3.prototype.setFromMatrixColumn');
    }
    if (typeof V3.prototype.projectOnPlane !== 'function') {
      V3.prototype.projectOnPlane = function projectOnPlane(planeNormal) {
        const nx = planeNormal?.x ?? 0;
        const ny = planeNormal?.y ?? 0;
        const nz = planeNormal?.z ?? 0;
        const dot = this.x * nx + this.y * ny + this.z * nz;
        this.x -= nx * dot;
        this.y -= ny * dot;
        this.z -= nz * dot;
        return this;
      };
      patched.push('Vector3.prototype.projectOnPlane');
    }
    if (typeof V3.prototype.angleTo !== 'function') {
      V3.prototype.angleTo = function angleTo(v) {
        const denom = Math.sqrt(this.lengthSq() * v.lengthSq());
        if (denom === 0) return Math.PI / 2;
        const theta = Math.max(-1, Math.min(1, this.dot(v) / denom));
        return Math.acos(theta);
      };
      patched.push('Vector3.prototype.angleTo');
    }
  }

  if (M4 && M4.prototype) {
    if (typeof M4.prototype.invert !== 'function') {
      M4.prototype.invert = function invert() {
        invertMatrix4Elements(this.elements);
        return this;
      };
      patched.push('Matrix4.prototype.invert');
    }
    if (typeof M4.prototype.extractBasis !== 'function') {
      M4.prototype.extractBasis = function extractBasis(xAxis, yAxis, zAxis) {
        const te = this.elements;
        if (xAxis) xAxis.set(te[0], te[1], te[2]);
        if (yAxis) yAxis.set(te[4], te[5], te[6]);
        if (zAxis) zAxis.set(te[8], te[9], te[10]);
        return this;
      };
      patched.push('Matrix4.prototype.extractBasis');
    }
    if (typeof M4.prototype.makeBasis !== 'function') {
      M4.prototype.makeBasis = function makeBasis(xAxis, yAxis, zAxis) {
        const te = this.elements;
        te[0] = xAxis.x; te[4] = yAxis.x; te[8] = zAxis.x; te[12] = 0;
        te[1] = xAxis.y; te[5] = yAxis.y; te[9] = zAxis.y; te[13] = 0;
        te[2] = xAxis.z; te[6] = yAxis.z; te[10] = zAxis.z; te[14] = 0;
        te[3] = 0; te[7] = 0; te[11] = 0; te[15] = 1;
        return this;
      };
      patched.push('Matrix4.prototype.makeBasis');
    }
    if (typeof M4.prototype.getMaxScaleOnAxis !== 'function') {
      M4.prototype.getMaxScaleOnAxis = function getMaxScaleOnAxis() {
        const te = this.elements;
        const sx = te[0] * te[0] + te[1] * te[1] + te[2] * te[2];
        const sy = te[4] * te[4] + te[5] * te[5] + te[6] * te[6];
        const sz = te[8] * te[8] + te[9] * te[9] + te[10] * te[10];
        return Math.sqrt(Math.max(sx, sy, sz));
      };
      patched.push('Matrix4.prototype.getMaxScaleOnAxis');
    }
  }

  return { patched };
}

function buildHeadlessThreeModuleSource() {
  return `
import * as MathShim from ${JSON.stringify(MATH_SHIM_URL)};

export const MathUtils = MathShim.MathUtils;
export const Vector3 = MathShim.Vector3;
export const Euler = MathShim.Euler;
export const Quaternion = MathShim.Quaternion;
export const Matrix4 = MathShim.Matrix4;
export const Box3 = MathShim.Box3;
export const Color = MathShim.Color;

if (typeof Vector3.prototype.transformDirection !== 'function') {
  Vector3.prototype.transformDirection = function transformDirection(m) {
    const e = Array.isArray(m) ? m : m?.elements;
    if (!e || e.length < 16) return this;
    const x = this.x, y = this.y, z = this.z;
    this.x = e[0] * x + e[4] * y + e[8] * z;
    this.y = e[1] * x + e[5] * y + e[9] * z;
    this.z = e[2] * x + e[6] * y + e[10] * z;
    return this.normalize();
  };
}
if (typeof Vector3.prototype.applyMatrix3 !== 'function') {
  Vector3.prototype.applyMatrix3 = function applyMatrix3(m) {
    const e = Array.isArray(m) ? m : m?.elements;
    if (!e || e.length < 9) return this;
    const x = this.x, y = this.y, z = this.z;
    this.x = e[0] * x + e[3] * y + e[6] * z;
    this.y = e[1] * x + e[4] * y + e[7] * z;
    this.z = e[2] * x + e[5] * y + e[8] * z;
    return this;
  };
}
if (typeof Vector3.prototype.setFromMatrixColumn !== 'function') {
  Vector3.prototype.setFromMatrixColumn = function setFromMatrixColumn(m, index) {
    const e = Array.isArray(m) ? m : m?.elements;
    if (!e || e.length < 16) return this;
    const o = index * 4;
    this.x = e[o]; this.y = e[o + 1]; this.z = e[o + 2];
    return this;
  };
}
if (typeof Vector3.prototype.projectOnPlane !== 'function') {
  Vector3.prototype.projectOnPlane = function projectOnPlane(n) {
    const d = this.x * n.x + this.y * n.y + this.z * n.z;
    this.x -= n.x * d; this.y -= n.y * d; this.z -= n.z * d;
    return this;
  };
}
if (typeof Vector3.prototype.angleTo !== 'function') {
  Vector3.prototype.angleTo = function angleTo(v) {
    const denom = Math.sqrt(this.lengthSq() * v.lengthSq());
    if (denom === 0) return Math.PI / 2;
    return Math.acos(Math.max(-1, Math.min(1, this.dot(v) / denom)));
  };
}
if (typeof Matrix4.prototype.invert !== 'function') {
  Matrix4.prototype.invert = function invert() {
    const te = this.elements;
    const n11 = te[0], n21 = te[1], n31 = te[2], n41 = te[3];
    const n12 = te[4], n22 = te[5], n32 = te[6], n42 = te[7];
    const n13 = te[8], n23 = te[9], n33 = te[10], n43 = te[11];
    const n14 = te[12], n24 = te[13], n34 = te[14], n44 = te[15];
    const t11 = n23 * n34 * n42 - n24 * n33 * n42 + n24 * n32 * n43 - n22 * n34 * n43 - n23 * n32 * n44 + n22 * n33 * n44;
    const t12 = n14 * n33 * n42 - n13 * n34 * n42 - n14 * n32 * n43 + n12 * n34 * n43 + n13 * n32 * n44 - n12 * n33 * n44;
    const t13 = n13 * n24 * n42 - n14 * n23 * n42 + n14 * n22 * n43 - n12 * n24 * n43 - n13 * n22 * n44 + n12 * n23 * n44;
    const t14 = n14 * n23 * n32 - n13 * n24 * n32 - n14 * n22 * n33 + n12 * n24 * n33 + n13 * n22 * n34 - n12 * n23 * n34;
    const det = n11 * t11 + n21 * t12 + n31 * t13 + n41 * t14;
    if (det === 0) { te.fill(0); return this; }
    const d = 1 / det;
    te[0] = t11 * d;
    te[1] = (n24 * n33 * n41 - n23 * n34 * n41 - n24 * n31 * n43 + n21 * n34 * n43 + n23 * n31 * n44 - n21 * n33 * n44) * d;
    te[2] = (n22 * n34 * n41 - n24 * n32 * n41 + n24 * n31 * n42 - n21 * n34 * n42 - n22 * n31 * n44 + n21 * n32 * n44) * d;
    te[3] = (n23 * n32 * n41 - n22 * n33 * n41 - n23 * n31 * n42 + n21 * n33 * n42 + n22 * n31 * n43 - n21 * n32 * n43) * d;
    te[4] = t12 * d;
    te[5] = (n13 * n34 * n41 - n14 * n33 * n41 + n14 * n31 * n43 - n11 * n34 * n43 - n13 * n31 * n44 + n11 * n33 * n44) * d;
    te[6] = (n14 * n32 * n41 - n12 * n34 * n41 - n14 * n31 * n42 + n11 * n34 * n42 + n12 * n31 * n44 - n11 * n32 * n44) * d;
    te[7] = (n12 * n33 * n41 - n13 * n32 * n41 + n13 * n31 * n42 - n11 * n33 * n42 - n12 * n31 * n43 + n11 * n32 * n43) * d;
    te[8] = t13 * d;
    te[9] = (n14 * n23 * n41 - n13 * n24 * n41 - n14 * n21 * n43 + n11 * n24 * n43 + n13 * n21 * n44 - n11 * n23 * n44) * d;
    te[10] = (n12 * n24 * n41 - n14 * n22 * n41 + n14 * n21 * n42 - n11 * n24 * n42 - n12 * n21 * n44 + n11 * n22 * n44) * d;
    te[11] = (n13 * n22 * n41 - n12 * n23 * n41 - n13 * n21 * n42 + n11 * n23 * n42 + n12 * n21 * n43 - n11 * n22 * n43) * d;
    te[12] = t14 * d;
    te[13] = (n13 * n24 * n31 - n14 * n23 * n31 + n14 * n21 * n33 - n11 * n24 * n33 - n13 * n21 * n34 + n11 * n23 * n34) * d;
    te[14] = (n14 * n22 * n31 - n12 * n24 * n31 - n14 * n21 * n32 + n11 * n24 * n32 + n12 * n21 * n34 - n11 * n22 * n34) * d;
    te[15] = (n12 * n23 * n31 - n13 * n22 * n31 + n13 * n21 * n32 - n11 * n23 * n32 - n12 * n21 * n33 + n11 * n22 * n33) * d;
    return this;
  };
}
if (typeof Matrix4.prototype.extractBasis !== 'function') {
  Matrix4.prototype.extractBasis = function extractBasis(xAxis, yAxis, zAxis) {
    const te = this.elements;
    if (xAxis) xAxis.set(te[0], te[1], te[2]);
    if (yAxis) yAxis.set(te[4], te[5], te[6]);
    if (zAxis) zAxis.set(te[8], te[9], te[10]);
    return this;
  };
}

export const FrontSide = 0;
export const BackSide = 1;
export const DoubleSide = 2;
export const SRGBColorSpace = 'srgb';
export const LinearSRGBColorSpace = 'srgb-linear';
export const NoToneMapping = 0;
export const ACESFilmicToneMapping = 4;
export const ClampToEdgeWrapping = 1001;
export const RepeatWrapping = 1000;
export const NearestFilter = 1003;
export const LinearFilter = 1006;
export const RGBAFormat = 1023;
export const UnsignedByteType = 1009;
export const FloatType = 1015;
export const NormalBlending = 1;
export const AdditiveBlending = 2;

export class Vector2 {
  constructor(x = 0, y = 0) { this.x = x; this.y = y; }
  set(x, y) { this.x = x; this.y = y; return this; }
  clone() { return new Vector2(this.x, this.y); }
  copy(v) { this.x = v.x; this.y = v.y; return this; }
}
export class Vector4 {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
  clone() { return new Vector4(this.x, this.y, this.z, this.w); }
}
export class Matrix3 {
  constructor() { this.elements = [1, 0, 0, 0, 1, 0, 0, 0, 1]; }
  identity() { this.elements = [1, 0, 0, 0, 1, 0, 0, 0, 1]; return this; }
}
export class Sphere {
  constructor(center = new Vector3(), radius = -1) { this.center = center; this.radius = radius; }
  set(center, radius) { this.center.copy(center); this.radius = radius; return this; }
  clone() { return new Sphere(this.center.clone(), this.radius); }
  applyMatrix4(m) { this.center.applyMatrix4(m); return this; }
}
export class BufferAttribute {
  constructor(array, itemSize, normalized = false) {
    this.array = array;
    this.itemSize = itemSize;
    this.normalized = normalized;
    this.count = array ? Math.floor(array.length / itemSize) : 0;
    this.needsUpdate = false;
  }
  getX(i) { return this.array[i * this.itemSize]; }
  getY(i) { return this.array[i * this.itemSize + 1]; }
  getZ(i) { return this.array[i * this.itemSize + 2]; }
  setXYZ(i, x, y, z) {
    const o = i * this.itemSize;
    this.array[o] = x; this.array[o + 1] = y; this.array[o + 2] = z;
    return this;
  }
  clone() {
    const Ctor = this.array?.constructor || Float32Array;
    return new BufferAttribute(new Ctor(this.array), this.itemSize, this.normalized);
  }
}
export class Float32BufferAttribute extends BufferAttribute {
  constructor(array, itemSize, normalized = false) {
    super(array instanceof Float32Array ? array : new Float32Array(array || 0), itemSize, normalized);
  }
}
export class Uint16BufferAttribute extends BufferAttribute {
  constructor(array, itemSize, normalized = false) {
    super(array instanceof Uint16Array ? array : new Uint16Array(array || 0), itemSize, normalized);
  }
}
export class Uint32BufferAttribute extends BufferAttribute {
  constructor(array, itemSize, normalized = false) {
    super(array instanceof Uint32Array ? array : new Uint32Array(array || 0), itemSize, normalized);
  }
}
export class Uint8BufferAttribute extends BufferAttribute {
  constructor(array, itemSize, normalized = false) {
    super(array instanceof Uint8Array ? array : new Uint8Array(array || 0), itemSize, normalized);
  }
}
export class BufferGeometry {
  constructor() {
    this.isBufferGeometry = true;
    this.attributes = {};
    this.index = null;
    this.boundingBox = null;
    this.boundingSphere = null;
    this.userData = {};
    this.groups = [];
  }
  setAttribute(name, attr) { this.attributes[name] = attr; return this; }
  getAttribute(name) { return this.attributes[name]; }
  deleteAttribute(name) { delete this.attributes[name]; return this; }
  setIndex(index) {
    this.index = Array.isArray(index) ? new Uint32BufferAttribute(index, 1) : index;
    return this;
  }
  getIndex() { return this.index; }
  computeBoundingBox() {
    const pos = this.attributes.position;
    this.boundingBox = new Box3();
    if (pos && pos.array) {
      for (let i = 0; i < pos.count; i += 1) {
        this.boundingBox.expandByPoint(new Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)));
      }
    }
    return this.boundingBox;
  }
  computeBoundingSphere() {
    if (!this.boundingBox) this.computeBoundingBox();
    const center = new Vector3();
    if (!this.boundingBox.isEmpty()) this.boundingBox.getCenter(center);
    const size = new Vector3();
    if (!this.boundingBox.isEmpty()) this.boundingBox.getSize(size);
    this.boundingSphere = new Sphere(center, size.length() * 0.5);
    return this.boundingSphere;
  }
  computeVertexNormals() { return this; }
  translate(x, y, z) {
    const pos = this.attributes.position;
    if (pos) {
      for (let i = 0; i < pos.count; i += 1) pos.setXYZ(i, pos.getX(i) + x, pos.getY(i) + y, pos.getZ(i) + z);
    }
    return this;
  }
  scale(x, y, z) {
    const pos = this.attributes.position;
    if (pos) {
      for (let i = 0; i < pos.count; i += 1) pos.setXYZ(i, pos.getX(i) * x, pos.getY(i) * y, pos.getZ(i) * z);
    }
    return this;
  }
  clone() {
    const g = new BufferGeometry();
    for (const [k, v] of Object.entries(this.attributes)) g.attributes[k] = v.clone();
    if (this.index) g.index = this.index.clone();
    return g;
  }
  dispose() {}
}
export class BoxGeometry extends BufferGeometry {
  constructor(w = 1, h = 1, d = 1) {
    super();
    const hw = w / 2, hh = h / 2, hd = d / 2;
    this.setAttribute('position', new Float32BufferAttribute([-hw,-hh,-hd, hw,-hh,-hd, hw,hh,-hd, -hw,hh,-hd, -hw,-hh,hd, hw,-hh,hd, hw,hh,hd, -hw,hh,hd], 3));
  }
}
export class PlaneGeometry extends BufferGeometry {
  constructor(w = 1, h = 1) {
    super();
    const hw = w / 2, hh = h / 2;
    this.setAttribute('position', new Float32BufferAttribute([-hw,-hh,0, hw,-hh,0, hw,hh,0, -hw,hh,0], 3));
  }
}
export class CylinderGeometry extends BufferGeometry {
  constructor(rt = 1, rb = 1, h = 1) {
    super();
    const r = Math.max(rt, rb), hh = h / 2;
    this.setAttribute('position', new Float32BufferAttribute([-r,-hh,-r, r,hh,r], 3));
  }
}
export class SphereGeometry extends BufferGeometry {
  constructor(r = 1) {
    super();
    this.setAttribute('position', new Float32BufferAttribute([-r,-r,-r, r,r,r], 3));
  }
}
export class EdgesGeometry extends BufferGeometry {}

export class Texture {
  constructor(image = null) {
    this.image = image;
    this.colorSpace = SRGBColorSpace;
    this.wrapS = ClampToEdgeWrapping;
    this.wrapT = ClampToEdgeWrapping;
    this.magFilter = LinearFilter;
    this.minFilter = LinearFilter;
    this.needsUpdate = false;
  }
  clone() { return new Texture(this.image); }
  dispose() {}
}
export class DataTexture extends Texture {
  constructor(data, width, height) { super({ data, width, height }); }
}
export class CanvasTexture extends Texture {}

export class Material {
  constructor(params = {}) {
    this.isMaterial = true;
    this.color = new Color(params.color ?? 0xffffff);
    this.emissive = new Color(params.emissive ?? 0x000000);
    this.opacity = params.opacity ?? 1;
    this.transparent = Boolean(params.transparent);
    this.side = params.side ?? FrontSide;
    this.vertexColors = Boolean(params.vertexColors);
    this.roughness = params.roughness ?? 0.8;
    this.metalness = params.metalness ?? 0;
    this.userData = {};
    Object.assign(this, params);
    if (!(this.color instanceof Color)) this.color = new Color(this.color);
    if (!(this.emissive instanceof Color)) this.emissive = new Color(this.emissive);
  }
  clone() { return new this.constructor({ ...this }); }
  dispose() {}
}
export class MeshStandardMaterial extends Material {}
export class MeshLambertMaterial extends Material {}
export class MeshBasicMaterial extends Material {}
export class MeshPhysicalMaterial extends Material {}
export class MeshPhongMaterial extends Material {}
export class ShaderMaterial extends Material {}
export class LineBasicMaterial extends Material {}
export class PointsMaterial extends Material {}
export class SpriteMaterial extends Material {}

export class Object3D {
  constructor() {
    this.isObject3D = true;
    this.name = '';
    this.type = 'Object3D';
    this.parent = null;
    this.children = [];
    this.position = new Vector3();
    this.rotation = new Euler();
    this.quaternion = new Quaternion();
    this.scale = new Vector3(1, 1, 1);
    this.matrix = new Matrix4();
    this.matrixWorld = new Matrix4();
    this.matrixAutoUpdate = true;
    this.visible = true;
    this.castShadow = false;
    this.receiveShadow = false;
    this.frustumCulled = true;
    this.renderOrder = 0;
    this.userData = {};
  }
  add(...objects) {
    for (const obj of objects) {
      if (!obj || obj === this) continue;
      if (obj.parent) obj.parent.remove(obj);
      obj.parent = this;
      this.children.push(obj);
    }
    return this;
  }
  remove(...objects) {
    for (const obj of objects) {
      const idx = this.children.indexOf(obj);
      if (idx !== -1) {
        obj.parent = null;
        this.children.splice(idx, 1);
      }
    }
    return this;
  }
  clear() {
    for (const c of this.children) c.parent = null;
    this.children.length = 0;
    return this;
  }
  traverse(cb) {
    cb(this);
    for (const c of this.children) c.traverse(cb);
  }
  getObjectByName(name) {
    if (this.name === name) return this;
    for (const c of this.children) {
      const found = c.getObjectByName(name);
      if (found) return found;
    }
    return undefined;
  }
  updateMatrix() {
    this.quaternion.setFromEuler(this.rotation);
    this.matrix.compose(this.position, this.quaternion, this.scale);
  }
  updateMatrixWorld(force = false) {
    if (this.matrixAutoUpdate) this.updateMatrix();
    if (!this.parent) this.matrixWorld.copy(this.matrix);
    else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
    for (const c of this.children) c.updateMatrixWorld(force);
  }
  updateWorldMatrix(updateParents, updateChildren) {
    if (updateParents && this.parent) this.parent.updateWorldMatrix(true, false);
    if (this.matrixAutoUpdate) this.updateMatrix();
    if (!this.parent) this.matrixWorld.copy(this.matrix);
    else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
    if (updateChildren) {
      for (const c of this.children) c.updateWorldMatrix(false, true);
    }
  }
  getWorldPosition(target = new Vector3()) {
    this.updateWorldMatrix(true, false);
    return target.setFromMatrixPosition(this.matrixWorld);
  }
  clone(recursive = true) {
    const o = new this.constructor();
    o.name = this.name;
    o.position.copy(this.position);
    o.rotation.copy(this.rotation);
    o.quaternion.copy(this.quaternion);
    o.scale.copy(this.scale);
    o.visible = this.visible;
    o.userData = { ...this.userData };
    if (recursive) {
      for (const c of this.children) o.add(c.clone(true));
    }
    return o;
  }
}
export class Group extends Object3D {
  constructor() { super(); this.isGroup = true; this.type = 'Group'; }
}
export class Bone extends Object3D {
  constructor() { super(); this.isBone = true; this.type = 'Bone'; }
}
export class Mesh extends Object3D {
  constructor(geometry = new BufferGeometry(), material = new MeshStandardMaterial()) {
    super();
    this.isMesh = true;
    this.type = 'Mesh';
    this.geometry = geometry;
    this.material = material;
  }
  clone(recursive = true) {
    const m = new Mesh(this.geometry, this.material);
    m.name = this.name;
    m.position.copy(this.position);
    m.rotation.copy(this.rotation);
    m.scale.copy(this.scale);
    m.visible = this.visible;
    m.userData = { ...this.userData };
    if (recursive) {
      for (const c of this.children) m.add(c.clone(true));
    }
    return m;
  }
}
export class InstancedMesh extends Mesh {
  constructor(geometry, material, count = 0) {
    super(geometry, material);
    this.isInstancedMesh = true;
    this.count = count;
    this.instanceMatrix = new BufferAttribute(new Float32Array(count * 16), 16);
  }
  setMatrixAt(i, matrix) { matrix.toArray(this.instanceMatrix.array, i * 16); }
  getMatrixAt(i, matrix) { matrix.fromArray(this.instanceMatrix.array, i * 16); }
}
export class Line extends Object3D {
  constructor(geometry = new BufferGeometry(), material = new LineBasicMaterial()) {
    super(); this.isLine = true; this.geometry = geometry; this.material = material;
  }
}
export class LineSegments extends Line {
  constructor(geometry, material) { super(geometry, material); this.isLineSegments = true; }
}
export class Points extends Object3D {
  constructor(geometry = new BufferGeometry(), material = new PointsMaterial()) {
    super(); this.isPoints = true; this.geometry = geometry; this.material = material;
  }
}
export class Sprite extends Object3D {
  constructor(material = new SpriteMaterial()) {
    super(); this.isSprite = true; this.material = material;
  }
}
`;
}

/**
 * Ensures `'three'` can be imported in headless Node environments (worktrees or
 * CI sandboxes without `node_modules/three`, or when `three-shim-loader.mjs` is
 * already active) and guarantees `Vector3.prototype.transformDirection` and
 * `Matrix4.prototype.invert` are present.
 */
export async function ensureHeadlessThreeRuntime() {
  if (headlessThreeReady) return headlessThreeReady;
  headlessThreeReady = (async () => {
    try {
      const existing = await import('three');
      const { patched } = patchThreeMathShim(existing);
      if (typeof existing.Object3D === 'function') {
        return { mode: 'existing', patched, three: existing };
      }
      // `three-shim-loader.mjs` resolved `three` to math-shim only; math is now patched.
      return { mode: 'math-shim-patched', patched, three: existing };
    } catch (err) {
      if (typeof registerEsmLoader !== 'function') {
        throw err;
      }
      const shimDataUrl = `data:text/javascript;base64,${Buffer.from(buildHeadlessThreeModuleSource(), 'utf8').toString('base64')}`;
      const hookSource = `
        export async function resolve(specifier, context, nextResolve) {
          if (specifier === 'three') {
            return { url: ${JSON.stringify(shimDataUrl)}, shortCircuit: true };
          }
          return nextResolve(specifier, context);
        }
      `;
      const hookUrl = `data:text/javascript;base64,${Buffer.from(hookSource, 'utf8').toString('base64')}`;
      registerEsmLoader(hookUrl);
      const loaded = await import('three');
      const { patched } = patchThreeMathShim(loaded);
      return { mode: 'headless-shim', patched, three: loaded };
    }
  })();
  return headlessThreeReady;
}

const RAD2DEG = 180 / Math.PI;
const SAMPLE_HZ = 30;
const SAMPLE_DT = 1 / SAMPLE_HZ;

export const THRESHOLDS = Object.freeze({
  idleLegJitterRangeDeg: 4.0,
  idleLegJitterVelocityDps: 25.0,
  idleKneeSignFlipMax: 0,
  idleRootFloatSinkMm: 3.0,
  elbowBackwardBendDeg: 3.0,
  preenMinWingDiffDeg: 10.0,
  preenMinHeadNeckDiffDeg: 15.0,
  wingIdleWristMaxAbsDeg: 45.0,
  flyFlapMinRangeDeg: 25.0,
  attackMaxLungeLengthFrac: 1.25,
  attackMinSinkHeightFrac: -0.20,
  attackGroundedMaxLiftHeightFrac: 0.20,
  attackGroundedMaxPelvisPitchDeg: 42.0,
  walkMaxRootSinkHeightFrac: -0.20,
  walkMaxRootFloatHeightFrac: 0.22,
  attackChargeMinLegRangeDeg: 15.0,
  attackTemplateMaxCosine: 0.90,
  ogreToGoblinMinWindupRatio: 1.45,
  // Rule 9: Anti-Glitch flee smoothness & amphibian anatomy gate
  fleeSampleHz: 60,
  fleeSampleDurationSec: 2.0,
  fleeMaxAxialAngVelRadS: 14.0,
  fleeMaxLimbAngVelRadS: 22.0,
  fleeMaxTorsoRollP2pRad: 0.35,
  fleeMaxTorsoYawP2pRad: 0.45,
  fleeMaxSignFlipRateHz: 7.0,
  fleeMaxNonMainDetachM: 1e-3,
  nonSlimeMaxScaleDrift: 0.02,
  amphibianTongueRetractedMaxScale: 0.01,
  amphibianTongueExtendedMinScaleZ: 1.5,
});

const FLEE_SAMPLE_HZ = THRESHOLDS.fleeSampleHz;
const FLEE_SAMPLE_DT = 1 / FLEE_SAMPLE_HZ;
const FLEE_AUDIT_CLIPS = Object.freeze([
  'flee',
  'flee_panic',
  'cower_scurry_flee',
  'stotting_flee',
  'rout',
]);
const VOCAL_SAC_JOINT_RE = /^(?:throat_sac|vocal_sac|venom_sac|cheek_sac|cheek_sac_[lr])$/i;
const TONGUE_JOINT_RE = /^tongue(?:_\w+)?$/i;
const LEGACY_SPASTIC_FLEE_PATTERNS = Object.freeze([
  Object.freeze({ id: 'godot_panic_wave_2_5x', re: /sin\s*\(\s*ph\s*\*\s*2\.5\s*\)/ }),
  Object.freeze({ id: 'flee_spastic_8_2_tempo', re: /(?:flee_panic|flee|rout)[^\n]*:\s*\r?\n\s*return\s+8\.2\s*\*\s*tempo_scale/ }),
]);

const EXCLUDED_NON_LOCOMOTION_PACKS = new Set([
  'pack_c7_race_facial_expressions',
]);
const GROUNDED_MELEE_ATTACK_STYLES = new Set([
  'club_overhead',
  'shield_bash',
  'nimble_stab',
  'spider_fang_stab',
]);

export const BENCHMARK_SAMPLE_IDS = Object.freeze([
  'c2_fauna_northern_grey_wolf',
  'c2_fauna_mountain_brown_bear',
  'c5_fau_forest_spotted_deer',
  'c4_wildlife_cattle',
  'c2_fauna_bramble_wild_boar',
  'c4_wildlife_duck',
  'c5_fau_wetland_grey_crane',
  'c2_fauna_tree_sparrow',
  'c2_fauna_pond_green_frog',
  'cfam_goblin_camp_scavenger',
  'cfam_ogre_crag_brute',
  'cfam_spider_cave_weaver',
]);

const CREATURE_BASE_CLASSES = new Set([
  'NaturalFaunaSizeTierArchetypeBase',
  'IsekaiMonsterEcologyArchetypeBase',
  'TameablePetArchetypeBase',
  'ArticulatedCreatureSculptBase',
  'RaceAndSubraceBase',
  'ClassAndSubclassBase',
  'HiredNpcStaffContractBase',
]);

const HORNED_UNGULATE_RE = /(?:cattle|buffalo|bison|deer|stag|moose|goat|sheep|boar|piglet|rhino|antelope)|(?:^|_)(?:ox|cow|bull|ram|elk|pig)(?:_|$)/i;
const AVIAN_SPECIES_RE = /(?:bird|sparrow|chicken|rooster|duck|goose|crane|eagle|hawk|falcon|crow|raven|pigeon|dove|swan|parakeet|harpy|cockatrice)|(?:^|_)(?:hen|owl|roc)(?:_|$)/i;

const USAGE = [
  'Usage: node scripts/engineering/check-motion-quality.mjs [options]',
  '  --self-check         Run synthetic pass + fail fixtures and parity verification',
  '  --parity-only        Verify 100% ActivityMatrix (127 activities / 45 primitives) Rust + Godot parity',
  '  --sample             Audit 12 representative benchmark species at 30 Hz',
  '  --entry <id>         Audit one or more exact catalog entry IDs (repeatable)',
  '  --all                Audit all enabled articulated creatures across the catalog',
  '  --strict-flee-parity Fail parity check if Godot/Rust still contain legacy spastic flee patterns',
  '  --lod <0|1>          LOD level for catalog builds (default: 1)',
  '  --json               Emit machine-readable JSON to stdout',
  '  --help               Print usage and exit 0',
].join('\n');

function round2(v) {
  return Number.isFinite(v) ? Math.round(v * 100) / 100 : 0;
}

function round3(v) {
  return Number.isFinite(v) ? Math.round(v * 1000) / 1000 : 0;
}

function inferCladeBucket(id, archetype) {
  const s = String(id || '').toLowerCase();
  if (/(?:wolf|fox|hound|dog|warg|coyote|jackal|hyena|fenrir)/.test(s)) return 'canid';
  if (/(?:lion|tiger|leopard|panther|lynx|cougar|cheetah|sabertooth|caracal|serval|jaguar|ocelot|puma|feline)/.test(s) || /(?:^|_)cat(?:_|$)/.test(s)) return 'feline';
  if (/(?:bear|strigibear|owlbear)/.test(s)) return 'ursine';
  if (/(?:deer|stag|elk|moose|reindeer)/.test(s)) return 'cervid';
  if (/(?:boar|piglet|warthog)/.test(s) || /(?:^|_)pig(?:_|$)/.test(s)) return 'suine';
  if (/(?:cattle|buffalo|bison|sheep|goat|rhino|ibex|yak|oryx|aurochs|mammoth)/.test(s) || /(?:^|_)(?:cow|ox|bull|ram)(?:_|$)/.test(s)) return 'bovid_caprine';
  if (/(?:horse|donkey|pony|mule|zebra)/.test(s)) return 'equine';
  if (!/mandrake|albatross|strigid|phoenix|owl|roc|bat|hawk|eagle|falcon|bird|gryphon|griffin/.test(s) && /(?:wyvern|drake|dragon|basilisk|hydra)/.test(s)) return 'drake_reptile';
  if (/(?:duck|crane|sparrow|chicken|goose|owl|eagle|hawk|falcon|bird|albatross|strigid|phoenix|harpy|griffin|gryphon)/.test(s) || /(?:^|_)(?:hen|roc|bat)(?:_|$)/.test(s) || archetype === 'avian' || archetype === 'avian_winged') return 'avian';
  if (/(?:frog|toad|bullfrog|salamander|newt|axolotl|amphibian)/.test(s) || /(?:^|_)olm(?:_|$)/.test(s)) return 'amphibian';
  if (/(?:spider|crab|scorpion|mantis|beetle|scarab|lobster|crayfish|centipede|millipede)/.test(s) || archetype === 'arachnid' || archetype === 'crustacean_arachnid') return 'arachnid';
  if (/(?:ogre|troll|cyclops|colossus|giant|treant|golem|automaton|juggernaut)/.test(s)) return 'brute_colossus';
  if (/(?:goblin|kobold|orc|boarfolk|bandit|human|elf|dwarf|skeleton)/.test(s) || archetype === 'biped') return 'humanoid';
  if (/(?:slime|ghost|elemental|ooze)/.test(s) || archetype === 'floating_ethereal' || archetype === 'slime_elemental') return 'slime_ethereal';
  return archetype || 'other';
}

function normalizeJointArray(joints) {
  if (!joints) return [];
  if (Array.isArray(joints)) return joints;
  return Object.values(joints).filter((j) => j && typeof j === 'object' && typeof j.name === 'string');
}

function cosineSimilarity(a, b) {
  const n = Math.min(a.length, b.length);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < n; i += 1) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na <= 1e-12 || nb <= 1e-12) return 0;
  return dot / Math.sqrt(na * nb);
}

/**
 * Evaluates all 7 dynamic motion quality rule families on a single built creature handle
 * at 30 Hz over 2.0-3.0s without mutating repo state.
 */
export function evaluateCreatureHandle(entryId, handle, opts = {}) {
  const joints = normalizeJointArray(handle.joints);
  const archetype = String(handle.archetype || handle.motionProfile?.archetype || '');
  const preset = handle.motionFit?.preset ?? null;
  const heightM = Math.max(0.05, Number(handle.bounds?.max?.y ?? 1.0) - Number(handle.bounds?.min?.y ?? 0.0));
  const lengthM = Math.max(0.05, Number(handle.bounds?.max?.z ?? 1.0) - Number(handle.bounds?.min?.z ?? 0.0));
  // W500A / W6-3: Upright bipeds (H / L > 1.8) have narrow sagittal chest depth along Z (~0.15-0.25 H);
  // normalize horizontal lunge reference to standing stature/stride scale without altering quadrupeds or other clades.
  const lungeRefM = archetype === 'biped' && heightM / lengthM > 1.8
    ? Math.max(lengthM, 0.45 * heightM)
    : lengthM;
  const windupSec = Number(handle.motionProfile?.windup ?? 0.40);
  const available = new Set(Array.isArray(handle.availableActions) ? handle.availableActions : []);
  const clade = inferCladeBucket(entryId, archetype);

  const mainJoint =
    joints.find((j) => j.main) ||
    joints.find((j) => /^(pelvis|torso|body|spine_0|core)$/.test(j.name)) ||
    null;
  const legJoints = joints.filter((j) => /^leg_/.test(j.name));
  const legLowers = legJoints.filter((j) => j.name.endsWith('_lower'));
  const armLowers = joints.filter((j) => /^arm_[LR]_lower$/.test(j.name));
  const wingAll = joints.filter((j) => /^wing_/.test(j.name));
  const wingWrists = joints.filter((j) => /^wing_[LR]_(?:wrist|outer)$/.test(j.name));
  const headNeck = joints.filter((j) => /^(?:head|neck)/.test(j.name));
  const torsoJoints = joints.filter((j) => /^(?:torso|chest|pelvis|body)$/.test(j.name));
  const jawJoint = joints.find((j) => j.name === 'jaw' || j.name === 'beak_lower') || null;
  const tailJoints = joints.filter((j) => /^tail_/.test(j.name));
  const axialJoints = joints.filter((j) => /^(?:torso|chest|pelvis|body|head|neck)/.test(j.name));
  const limbJoints = joints.filter((j) => /^(?:leg|arm|wing|claw|pincer)_/.test(j.name));
  const scaleBodyJoints = joints.filter((j) => /^(?:root|pelvis|torso|chest|body|spine)/.test(j.name));
  const tongueJoints = joints.filter((j) => TONGUE_JOINT_RE.test(j.name));
  const vocalSacJoints = joints.filter((j) => VOCAL_SAC_JOINT_RE.test(j.name));
  const isSlimeOrGel =
    preset === 'gel' ||
    clade === 'slime_ethereal' ||
    /(?:slime|ooze|jelly)/i.test(entryId);
  const isAmphibianRig =
    clade === 'amphibian' ||
    preset === 'amphibian' ||
    /(?:frog|toad|bullfrog|amphibian)/i.test(entryId);

  const issues = [];
  const pushIssue = (rule, detail, value, limit) => {
    issues.push({
      entryId,
      rule,
      severity: 'error',
      detail,
      value,
      limit,
    });
  };

  // Rule 2b: avian_humanoid_preset_misuse
  const isAvian = archetype === 'avian' || archetype === 'avian_winged' || AVIAN_SPECIES_RE.test(entryId);
  if (isAvian && preset === 'humanoid') {
    pushIssue(
      'avian_humanoid_preset_misuse',
      'Avian/winged biped must not use humanoid motionFit preset (causes forward human knee inversion)',
      preset,
      'avian|digitigrade_biped'
    );
  }

  // Rule 7: heavy_preset_species_mismatch
  if (preset === 'heavy' && HORNED_UNGULATE_RE.test(entryId)) {
    pushIssue(
      'heavy_preset_species_mismatch',
      'Horned or tusked ungulate must not use HeavyStrike (preset: heavy) bear paw-swipe solver',
      preset,
      'ungulate'
    );
  }

  // Rule 1 & Rule 4a: Sample idle at 30 Hz for 2.5s (76 frames)
  const idleFrames = opts.idleFrames ?? 76;
  const idleMin = new Map();
  const idleMax = new Map();
  const idlePrev = new Map();
  const idleVelMax = new Map();
  const idleKneeSigns = new Map();
  let idleMainYPeakMm = 0;
  let idleWingWristMaxAbsDeg = 0;
  const idleWingMean = new Map();
  const idleHeadMean = new Map();

  for (let f = 0; f < idleFrames; f += 1) {
    const t = f * SAMPLE_DT;
    handle.animate(t, 'idle', { distance: 5 });
    if (mainJoint && legJoints.length > 0 && archetype !== 'floating_ethereal' && archetype !== 'slime_elemental') {
      const dyMm = Math.abs((mainJoint.position.y - mainJoint.pivotLocal.y) * 1000);
      if (dyMm > idleMainYPeakMm) idleMainYPeakMm = dyMm;
    }
    for (const j of legJoints) {
      const deg = j.rotation.x * RAD2DEG;
      idleMin.set(j.name, Math.min(idleMin.get(j.name) ?? Infinity, deg));
      idleMax.set(j.name, Math.max(idleMax.get(j.name) ?? -Infinity, deg));
      if (idlePrev.has(j.name)) {
        const vel = Math.abs(deg - idlePrev.get(j.name)) / SAMPLE_DT;
        idleVelMax.set(j.name, Math.max(idleVelMax.get(j.name) ?? 0, vel));
      }
      idlePrev.set(j.name, deg);
      if (j.name.endsWith('_lower') && Math.abs(deg) > 1.0) {
        if (!idleKneeSigns.has(j.name)) idleKneeSigns.set(j.name, new Set());
        idleKneeSigns.get(j.name).add(Math.sign(deg));
      }
    }
    for (const w of wingWrists) {
      idleWingWristMaxAbsDeg = Math.max(idleWingWristMaxAbsDeg, Math.abs(w.rotation.z * RAD2DEG));
    }
    for (const w of wingAll) {
      idleWingMean.set(w.name, (idleWingMean.get(w.name) ?? 0) + (w.rotation.z * RAD2DEG) / idleFrames);
    }
    for (const hn of headNeck) {
      const cur = idleHeadMean.get(hn.name) ?? [0, 0, 0];
      cur[0] += (hn.rotation.x * RAD2DEG) / idleFrames;
      cur[1] += (hn.rotation.y * RAD2DEG) / idleFrames;
      cur[2] += (hn.rotation.z * RAD2DEG) / idleFrames;
      idleHeadMean.set(hn.name, cur);
    }
  }

  let maxIdleLegRangeDeg = 0;
  let maxIdleLegVelDps = 0;
  let idleKneeSignFlipCount = 0;
  for (const j of legJoints) {
    const r = (idleMax.get(j.name) ?? 0) - (idleMin.get(j.name) ?? 0);
    if (r > maxIdleLegRangeDeg) maxIdleLegRangeDeg = r;
    const v = idleVelMax.get(j.name) ?? 0;
    if (v > maxIdleLegVelDps) maxIdleLegVelDps = v;
    if ((idleKneeSigns.get(j.name)?.size ?? 0) > 1) idleKneeSignFlipCount += 1;
  }

  if (maxIdleLegRangeDeg > THRESHOLDS.idleLegJitterRangeDeg) {
    pushIssue(
      'idle_leg_jitter_range',
      `Grounded idle leg oscillation ${round2(maxIdleLegRangeDeg)} deg exceeds ${THRESHOLDS.idleLegJitterRangeDeg} deg`,
      round2(maxIdleLegRangeDeg),
      THRESHOLDS.idleLegJitterRangeDeg
    );
  }
  if (maxIdleLegVelDps > THRESHOLDS.idleLegJitterVelocityDps) {
    pushIssue(
      'idle_leg_jitter_velocity',
      `Grounded idle leg angular velocity ${round2(maxIdleLegVelDps)} deg/s exceeds ${THRESHOLDS.idleLegJitterVelocityDps} deg/s`,
      round2(maxIdleLegVelDps),
      THRESHOLDS.idleLegJitterVelocityDps
    );
  }
  if (idleKneeSignFlipCount > THRESHOLDS.idleKneeSignFlipMax) {
    pushIssue(
      'idle_knee_sign_flip',
      `Idle knee flipped sign on ${idleKneeSignFlipCount} lower-leg joint(s)`,
      idleKneeSignFlipCount,
      THRESHOLDS.idleKneeSignFlipMax
    );
  }
  if (idleMainYPeakMm > THRESHOLDS.idleRootFloatSinkMm) {
    pushIssue(
      'idle_root_float_sink',
      `Grounded idle pelvis/main vertical bob ${round2(idleMainYPeakMm)} mm exceeds ${THRESHOLDS.idleRootFloatSinkMm} mm`,
      round2(idleMainYPeakMm),
      THRESHOLDS.idleRootFloatSinkMm
    );
  }

  // Rule 2a & 2c: Walk / Run knee whiplash inversion + elbow backward bend + walk y=0 sink/float bounds
  const walkFrames = opts.walkFrames ?? 61;
  const walkKneeSigns = new Map();
  let maxElbowBackwardDeg = -Infinity;
  let minWalkRootDyFrac = 0;
  let maxWalkRootDyFrac = 0;
  const isGroundedLocomotor =
    mainJoint &&
    legJoints.length > 0 &&
    archetype !== 'floating_ethereal' &&
    archetype !== 'slime_elemental' &&
    archetype !== 'aquatic' &&
    archetype !== 'serpentine' &&
    archetype !== 'serpentine_aquatic';
  for (const clip of ['walk', 'run']) {
    for (let f = 0; f < walkFrames; f += 1) {
      handle.animate(f * SAMPLE_DT, clip, { distance: 5 });
      for (const a of armLowers) {
        maxElbowBackwardDeg = Math.max(maxElbowBackwardDeg, a.rotation.x * RAD2DEG);
      }
      if (clip === 'walk') {
        if (isGroundedLocomotor) {
          const dyFrac = (mainJoint.position.y - mainJoint.pivotLocal.y) / heightM;
          if (dyFrac < minWalkRootDyFrac) minWalkRootDyFrac = dyFrac;
          if (dyFrac > maxWalkRootDyFrac) maxWalkRootDyFrac = dyFrac;
        }
        for (const l of legLowers) {
          const deg = l.rotation.x * RAD2DEG;
          if (Math.abs(deg) > 2.5) {
            if (!walkKneeSigns.has(l.name)) walkKneeSigns.set(l.name, new Set());
            walkKneeSigns.get(l.name).add(Math.sign(deg));
          }
        }
      }
    }
  }
  const kneeInversionCount = [...walkKneeSigns.values()].filter((s) => s.size > 1).length;
  if (kneeInversionCount > 0) {
    pushIssue(
      'knee_whiplash_inversion',
      `Walk cycle inverted knee bend polarity on ${kneeInversionCount} lower-leg joint(s)`,
      kneeInversionCount,
      0
    );
  }
  if (isGroundedLocomotor && minWalkRootDyFrac < THRESHOLDS.walkMaxRootSinkHeightFrac) {
    pushIssue(
      'walk_root_ground_sink',
      `Walk pelvis/main sank ${round2(minWalkRootDyFrac * 100)}% of body height below ${THRESHOLDS.walkMaxRootSinkHeightFrac * 100}% H`,
      round3(minWalkRootDyFrac),
      THRESHOLDS.walkMaxRootSinkHeightFrac
    );
  }
  if (isGroundedLocomotor && !isAvian && preset !== 'amphibian' && maxWalkRootDyFrac > THRESHOLDS.walkMaxRootFloatHeightFrac) {
    pushIssue(
      'walk_root_ground_float',
      `Walk pelvis/main floated +${round2(maxWalkRootDyFrac * 100)}% of body height above +${THRESHOLDS.walkMaxRootFloatHeightFrac * 100}% H`,
      round3(maxWalkRootDyFrac),
      THRESHOLDS.walkMaxRootFloatHeightFrac
    );
  }
  if (armLowers.length > 0 && maxElbowBackwardDeg > THRESHOLDS.elbowBackwardBendDeg) {
    pushIssue(
      'elbow_backward_bend',
      `Forearm elbow bent backward to +${round2(maxElbowBackwardDeg)} deg (limit <= +${THRESHOLDS.elbowBackwardBendDeg} deg)`,
      round2(maxElbowBackwardDeg),
      THRESHOLDS.elbowBackwardBendDeg
    );
  }

  // Rule 3 & Rule 4: Preen authenticity + Wing overfold clip / fly_flap range
  let preenWingDiffDeg = null;
  let preenHeadNeckDiffDeg = null;
  let flyFlapRangeDeg = null;
  if (wingAll.length > 0) {
    if (wingWrists.length > 0 && idleWingWristMaxAbsDeg > THRESHOLDS.wingIdleWristMaxAbsDeg) {
      pushIssue(
        'wing_overfold_clip',
        `Idle wing wrist fold |rz|=${round2(idleWingWristMaxAbsDeg)} deg exceeds ${THRESHOLDS.wingIdleWristMaxAbsDeg} deg`,
        round2(idleWingWristMaxAbsDeg),
        THRESHOLDS.wingIdleWristMaxAbsDeg
      );
    }

    let maxW = 0;
    let maxH = 0;
    for (let f = 0; f < 61; f += 1) {
      handle.animate(f * SAMPLE_DT, 'preen', { distance: 5 });
      for (const w of wingAll) {
        maxW = Math.max(maxW, Math.abs(w.rotation.z * RAD2DEG - (idleWingMean.get(w.name) ?? 0)));
      }
      for (const hn of headNeck) {
        const base = idleHeadMean.get(hn.name) ?? [0, 0, 0];
        const d = Math.hypot(
          hn.rotation.x * RAD2DEG - base[0],
          hn.rotation.y * RAD2DEG - base[1],
          hn.rotation.z * RAD2DEG - base[2]
        );
        if (d > maxH) maxH = d;
      }
    }
    preenWingDiffDeg = round2(maxW);
    preenHeadNeckDiffDeg = round2(maxH);
    if (maxW < THRESHOLDS.preenMinWingDiffDeg || maxH < THRESHOLDS.preenMinHeadNeckDiffDeg) {
      pushIssue(
        'preen_dead_wings_or_identical_idle',
        `Preen motion too close to idle (wingDiff=${preenWingDiffDeg} deg, headNeckDiff=${preenHeadNeckDiffDeg} deg)`,
        { wingDiffDeg: preenWingDiffDeg, headNeckDiffDeg: preenHeadNeckDiffDeg },
        { wingDiffDeg: THRESHOLDS.preenMinWingDiffDeg, headNeckDiffDeg: THRESHOLDS.preenMinHeadNeckDiffDeg }
      );
    }

    if (available.has('fly_flap')) {
      let wMin = Infinity;
      let wMax = -Infinity;
      for (let f = 0; f < 61; f += 1) {
        handle.animate(f * SAMPLE_DT, 'fly_flap', { distance: 5 });
        for (const w of wingAll) {
          const deg = w.rotation.z * RAD2DEG;
          if (deg < wMin) wMin = deg;
          if (deg > wMax) wMax = deg;
        }
      }
      flyFlapRangeDeg = Number.isFinite(wMin) ? round2(wMax - wMin) : 0;
      if (flyFlapRangeDeg < THRESHOLDS.flyFlapMinRangeDeg) {
        pushIssue(
          'wing_overfold_clip',
          `fly_flap wing angular range ${flyFlapRangeDeg} deg below ${THRESHOLDS.flyFlapMinRangeDeg} deg`,
          flyFlapRangeDeg,
          THRESHOLDS.flyFlapMinRangeDeg
        );
      }
    }
  }

  // Rule 5 & Attack Signature Extraction (Rule 6)
  const attackClips = ['attack'];
  if (available.has('attack_pounce')) attackClips.push('attack_pounce');
  if (available.has('attack_charge')) attackClips.push('attack_charge');
  if (available.has('attack_bite')) attackClips.push('attack_bite');

  let minAttackDropFrac = 0;
  let maxAttackLiftFrac = 0;
  let maxAttackPelvisPitchDeg = 0;
  let maxAttackLungeFrac = 0;
  let attackChargeLegRangeDeg = null;
  const attackSignature = [];
  const attackStyle = String(handle.motionProfile?.attackStyle || '');
  const hasSeparateUpperTorso = torsoJoints.some((j) => j !== mainJoint && /^(?:torso|chest)$/.test(j.name));
  const checkGroundedMeleeCollapse =
    isGroundedLocomotor &&
    preset !== 'gel' &&
    preset !== 'aquatic' &&
    GROUNDED_MELEE_ATTACK_STYLES.has(attackStyle);

  for (const clip of attackClips) {
    let chgMin = Infinity;
    let chgMax = -Infinity;
    const frames = 61;
    for (let f = 0; f < frames; f += 1) {
      const t = f * SAMPLE_DT;
      handle.animate(t, clip, { distance: 5, actionElapsed: t });
      if (mainJoint) {
        const dy = mainJoint.position.y - mainJoint.pivotLocal.y;
        const dz = mainJoint.position.z - mainJoint.pivotLocal.z;
        minAttackDropFrac = Math.min(minAttackDropFrac, dy / heightM);
        if (clip === 'attack') {
          maxAttackLiftFrac = Math.max(maxAttackLiftFrac, dy / heightM);
          const pitchDeg = Math.abs((mainJoint.rotation?.x || 0) * RAD2DEG);
          if (pitchDeg > maxAttackPelvisPitchDeg) maxAttackPelvisPitchDeg = pitchDeg;
        }
        maxAttackLungeFrac = Math.max(maxAttackLungeFrac, Math.abs(dz) / lungeRefM);
      }
      if (clip === 'attack_charge') {
        for (const l of legJoints) {
          const deg = l.rotation.x * RAD2DEG;
          if (deg < chgMin) chgMin = deg;
          if (deg > chgMax) chgMax = deg;
        }
      }
      // Sample compact 12-frame kinematic attack signature for cross-clade template collapse check
      if (clip === 'attack' && f % 5 === 0 && attackSignature.length < 12 * 13) {
        const dyNorm = mainJoint ? (mainJoint.position.y - mainJoint.pivotLocal.y) / heightM : 0;
        const dzNorm = mainJoint ? (mainJoint.position.z - mainJoint.pivotLocal.z) / lengthM : 0;
        const tRx = torsoJoints.reduce((s, j) => s + j.rotation.x, 0);
        const tRy = torsoJoints.reduce((s, j) => s + j.rotation.y, 0);
        const hRx = headNeck.reduce((s, j) => s + j.rotation.x, 0);
        const hRy = headNeck.reduce((s, j) => s + j.rotation.y, 0);
        const jRx = jawJoint ? jawJoint.rotation.x : 0;
        const legRx = legJoints.length ? legJoints[0].rotation.x : 0;
        const tailRy = tailJoints.length ? tailJoints[0].rotation.y : 0;
        const wingRz = wingAll.length ? wingAll[0].rotation.z : 0;
        const armRx = armLowers.length ? armLowers[0].rotation.x : 0;
        const tongueExt = tongueJoints.length ? Math.min(2.0, Math.max(0, (tongueJoints[0].scale?.z ?? 0) - 0.5) * 0.35) : 0;
        const sacPuff = vocalSacJoints.length ? Math.min(2.0, Math.max(0, Math.max(vocalSacJoints[0].scale?.x ?? 1, vocalSacJoints[0].scale?.y ?? 1) - 1) * 1.5) : 0;
        attackSignature.push(dyNorm, dzNorm, tRx, tRy, hRx, hRy, jRx, legRx, tailRy, wingRz, armRx, tongueExt, sacPuff);
      }
    }
    if (clip === 'attack_charge' && legJoints.length > 0) {
      attackChargeLegRangeDeg = Number.isFinite(chgMin) ? round2(chgMax - chgMin) : 0;
      if (attackChargeLegRangeDeg < THRESHOLDS.attackChargeMinLegRangeDeg) {
        pushIssue(
          'attack_scale_overflow',
          `attack_charge has frozen legs (${attackChargeLegRangeDeg} deg < ${THRESHOLDS.attackChargeMinLegRangeDeg} deg)`,
          attackChargeLegRangeDeg,
          THRESHOLDS.attackChargeMinLegRangeDeg
        );
      }
    }
  }

  if (minAttackDropFrac < THRESHOLDS.attackMinSinkHeightFrac) {
    pushIssue(
      'attack_scale_overflow',
      `Attack vertical drop ${round2(minAttackDropFrac * 100)}% of body height sinks below ${THRESHOLDS.attackMinSinkHeightFrac * 100}% H`,
      round3(minAttackDropFrac),
      THRESHOLDS.attackMinSinkHeightFrac
    );
  }
  if (checkGroundedMeleeCollapse && maxAttackLiftFrac > THRESHOLDS.attackGroundedMaxLiftHeightFrac) {
    pushIssue(
      'attack_grounded_collapse',
      `Grounded melee attack (${attackStyle}) lifted pelvis +${round2(maxAttackLiftFrac * 100)}% H above +${THRESHOLDS.attackGroundedMaxLiftHeightFrac * 100}% H`,
      round3(maxAttackLiftFrac),
      THRESHOLDS.attackGroundedMaxLiftHeightFrac
    );
  }
  if (checkGroundedMeleeCollapse && hasSeparateUpperTorso && maxAttackPelvisPitchDeg > THRESHOLDS.attackGroundedMaxPelvisPitchDeg) {
    pushIssue(
      'attack_grounded_collapse',
      `Grounded melee attack (${attackStyle}) pitched pelvis ${round2(maxAttackPelvisPitchDeg)} deg above ${THRESHOLDS.attackGroundedMaxPelvisPitchDeg} deg`,
      round2(maxAttackPelvisPitchDeg),
      THRESHOLDS.attackGroundedMaxPelvisPitchDeg
    );
  }
  if (maxAttackLungeFrac > THRESHOLDS.attackMaxLungeLengthFrac) {
    pushIssue(
      'attack_scale_overflow',
      `Attack horizontal lunge ${round2(maxAttackLungeFrac * 100)}% of body length exceeds ${THRESHOLDS.attackMaxLungeLengthFrac * 100}% L`,
      round3(maxAttackLungeFrac),
      THRESHOLDS.attackMaxLungeLengthFrac
    );
  }

  // Rule 9: Anti-Glitch flee smoothness (60 Hz over 2.0s) & Amphibian anatomy invariants
  const fleeFrames = opts.fleeFrames ?? Math.round(THRESHOLDS.fleeSampleDurationSec * FLEE_SAMPLE_HZ);
  const fleeDurSec = Math.max(FLEE_SAMPLE_DT, (fleeFrames - 1) * FLEE_SAMPLE_DT);
  let maxFleeAxialAngVelRadS = 0;
  let maxFleeLimbAngVelRadS = 0;
  let maxFleeTorsoRollP2pRad = 0;
  let maxFleeTorsoYawP2pRad = 0;
  let maxFleeSignFlipRateHz = 0;
  let maxFleeNonMainDetachM = 0;
  let fleeMainOutOfBounds = false;
  let maxNonSlimeScaleDrift = 0;
  let maxTongueRetractedScale = 0;
  let maxTongueExtendedScaleZ = 0;
  let maxVocalSacCroakScale = vocalSacJoints.length ? 1 : null;

  const measureNonSlimeScale = () => {
    if (isSlimeOrGel) return;
    for (const j of scaleBodyJoints) {
      const sc = j.scale;
      if (!sc) continue;
      const drift = Math.max(
        Math.abs((sc.x ?? 1) - 1),
        Math.abs((sc.y ?? 1) - 1),
        Math.abs((sc.z ?? 1) - 1),
      );
      if (drift > maxNonSlimeScaleDrift) maxNonSlimeScaleDrift = drift;
    }
  };

  for (const clip of FLEE_AUDIT_CLIPS) {
    const prevRot = new Map();
    const rollMin = new Map();
    const rollMax = new Map();
    const yawMin = new Map();
    const yawMax = new Map();
    const prevRollSign = new Map();
    const prevYawSign = new Map();
    const rollFlips = new Map();
    const yawFlips = new Map();

    for (let f = 0; f < fleeFrames; f += 1) {
      const t = f * FLEE_SAMPLE_DT;
      handle.animate(t, clip, { distance: 5, actionElapsed: t });
      measureNonSlimeScale();

      for (const j of axialJoints) {
        const cur = [j.rotation?.x ?? 0, j.rotation?.y ?? 0, j.rotation?.z ?? 0];
        if (prevRot.has(j.name)) {
          const prev = prevRot.get(j.name);
          const v = Math.max(
            Math.abs(cur[0] - prev[0]),
            Math.abs(cur[1] - prev[1]),
            Math.abs(cur[2] - prev[2]),
          ) / FLEE_SAMPLE_DT;
          if (v > maxFleeAxialAngVelRadS) maxFleeAxialAngVelRadS = v;
        }
        prevRot.set(j.name, cur);
      }

      for (const j of limbJoints) {
        const cur = [j.rotation?.x ?? 0, j.rotation?.y ?? 0, j.rotation?.z ?? 0];
        if (prevRot.has(j.name)) {
          const prev = prevRot.get(j.name);
          const v = Math.max(
            Math.abs(cur[0] - prev[0]),
            Math.abs(cur[1] - prev[1]),
            Math.abs(cur[2] - prev[2]),
          ) / FLEE_SAMPLE_DT;
          if (v > maxFleeLimbAngVelRadS) maxFleeLimbAngVelRadS = v;
        }
        prevRot.set(j.name, cur);
      }

      for (const j of torsoJoints) {
        const ry = j.rotation?.y ?? 0;
        const rz = j.rotation?.z ?? 0;
        rollMin.set(j.name, Math.min(rollMin.get(j.name) ?? Infinity, rz));
        rollMax.set(j.name, Math.max(rollMax.get(j.name) ?? -Infinity, rz));
        yawMin.set(j.name, Math.min(yawMin.get(j.name) ?? Infinity, ry));
        yawMax.set(j.name, Math.max(yawMax.get(j.name) ?? -Infinity, ry));
        if (f > 0) {
          const prev = prevRot.get(j.name);
          // Note: prevRot already updated above for axialJoints; store dedicated per-axis prev in rollPrev/yawPrev below
          void prev;
        }
      }

      for (const j of joints) {
        if (!j || j.name === 'root') continue;
        if (!j.main && j.pivotLocal && !VOCAL_SAC_JOINT_RE.test(j.name)) {
          const d = Math.hypot(
            (j.position?.x ?? j.pivotLocal.x) - j.pivotLocal.x,
            (j.position?.y ?? j.pivotLocal.y) - j.pivotLocal.y,
            (j.position?.z ?? j.pivotLocal.z) - j.pivotLocal.z,
          );
          if (d > maxFleeNonMainDetachM) maxFleeNonMainDetachM = d;
        }
        if (j.main && j.pivotLocal) {
          const dy = (j.position?.y ?? j.pivotLocal.y) - j.pivotLocal.y;
          const dz = (j.position?.z ?? j.pivotLocal.z) - j.pivotLocal.z;
          if (!Number.isFinite(dy) || !Number.isFinite(dz) || dy / heightM < -0.20 || Math.abs(dz) / lungeRefM > 1.25) {
            fleeMainOutOfBounds = true;
          }
        }
      }

      for (const tg of tongueJoints) {
        if (!tg.scale) continue;
        const m = Math.max(tg.scale.x ?? 1, tg.scale.y ?? 1, tg.scale.z ?? 1);
        if (m > maxTongueRetractedScale) maxTongueRetractedScale = m;
      }
    }

    // Second concise pass over torsoJoints for exact roll/yaw angular velocity sign-flip rate
    const prevTorsoYaw = new Map();
    const prevTorsoRoll = new Map();
    for (let f = 0; f < fleeFrames; f += 1) {
      const t = f * FLEE_SAMPLE_DT;
      handle.animate(t, clip, { distance: 5, actionElapsed: t });
      for (const j of torsoJoints) {
        const ry = j.rotation?.y ?? 0;
        const rz = j.rotation?.z ?? 0;
        if (prevTorsoRoll.has(j.name)) {
          const vr = (rz - prevTorsoRoll.get(j.name)) / FLEE_SAMPLE_DT;
          if (Math.abs(vr) > 0.15) {
            const sgn = Math.sign(vr);
            if (prevRollSign.has(j.name) && prevRollSign.get(j.name) !== sgn) {
              rollFlips.set(j.name, (rollFlips.get(j.name) ?? 0) + 1);
            }
            prevRollSign.set(j.name, sgn);
          }
        }
        if (prevTorsoYaw.has(j.name)) {
          const vy = (ry - prevTorsoYaw.get(j.name)) / FLEE_SAMPLE_DT;
          if (Math.abs(vy) > 0.15) {
            const sgn = Math.sign(vy);
            if (prevYawSign.has(j.name) && prevYawSign.get(j.name) !== sgn) {
              yawFlips.set(j.name, (yawFlips.get(j.name) ?? 0) + 1);
            }
            prevYawSign.set(j.name, sgn);
          }
        }
        prevTorsoRoll.set(j.name, rz);
        prevTorsoYaw.set(j.name, ry);
      }
    }

    for (const j of torsoJoints) {
      const rP2p = (rollMax.get(j.name) ?? 0) - (rollMin.get(j.name) ?? 0);
      const yP2p = (yawMax.get(j.name) ?? 0) - (yawMin.get(j.name) ?? 0);
      if (rP2p > maxFleeTorsoRollP2pRad) maxFleeTorsoRollP2pRad = rP2p;
      if (yP2p > maxFleeTorsoYawP2pRad) maxFleeTorsoYawP2pRad = yP2p;
      const rRate = (rollFlips.get(j.name) ?? 0) / fleeDurSec;
      const yRate = (yawFlips.get(j.name) ?? 0) / fleeDurSec;
      if (rRate > maxFleeSignFlipRateHz) maxFleeSignFlipRateHz = rRate;
      if (yRate > maxFleeSignFlipRateHz) maxFleeSignFlipRateHz = yRate;
    }
  }

  // Non-slime scale thrashing across croak & attack + amphibian tongue/vocal_sac invariants
  for (const clip of ['idle', 'croak', 'attack']) {
    const frames = 45;
    for (let f = 0; f < frames; f += 1) {
      const t = f * SAMPLE_DT;
      handle.animate(t, clip, { distance: 5, actionElapsed: t });
      measureNonSlimeScale();
      if (clip === 'croak') {
        for (const sac of vocalSacJoints) {
          if (sac.scale) {
            maxVocalSacCroakScale = Math.max(
              maxVocalSacCroakScale ?? 1,
              sac.scale.x ?? 1,
              sac.scale.y ?? 1,
              sac.scale.z ?? 1,
            );
          }
        }
      }
      if (clip === 'idle' || clip === 'croak') {
        for (const tg of tongueJoints) {
          if (!tg.scale) continue;
          const m = Math.max(tg.scale.x ?? 1, tg.scale.y ?? 1, tg.scale.z ?? 1);
          if (m > maxTongueRetractedScale) maxTongueRetractedScale = m;
        }
      }
      if (clip === 'attack' && (isAmphibianRig || tongueJoints.length > 0)) {
        for (const tg of tongueJoints) {
          if (!tg.scale) continue;
          if ((tg.scale.z ?? 0) > maxTongueExtendedScaleZ) maxTongueExtendedScaleZ = tg.scale.z ?? 0;
        }
      }
    }
  }
  if (tongueJoints.length > 0) {
    for (let f = 0; f < 45; f += 1) {
      const t = f * SAMPLE_DT;
      handle.animate(t, 'tongue_lash', { distance: 5, actionElapsed: t });
      measureNonSlimeScale();
      for (const tg of tongueJoints) {
        if (!tg.scale) continue;
        if ((tg.scale.z ?? 0) > maxTongueExtendedScaleZ) maxTongueExtendedScaleZ = tg.scale.z ?? 0;
      }
    }
  }

  if (
    maxFleeAxialAngVelRadS > THRESHOLDS.fleeMaxAxialAngVelRadS ||
    maxFleeLimbAngVelRadS > THRESHOLDS.fleeMaxLimbAngVelRadS
  ) {
    pushIssue(
      'flee_spastic_angular_velocity',
      `Flee angular velocity exceeded smooth bounds (axial=${round2(maxFleeAxialAngVelRadS)} rad/s <= ${THRESHOLDS.fleeMaxAxialAngVelRadS}, limb=${round2(maxFleeLimbAngVelRadS)} rad/s <= ${THRESHOLDS.fleeMaxLimbAngVelRadS})`,
      { axialRadS: round2(maxFleeAxialAngVelRadS), limbRadS: round2(maxFleeLimbAngVelRadS) },
      { axialRadS: THRESHOLDS.fleeMaxAxialAngVelRadS, limbRadS: THRESHOLDS.fleeMaxLimbAngVelRadS }
    );
  }
  if (
    maxFleeTorsoRollP2pRad > THRESHOLDS.fleeMaxTorsoRollP2pRad ||
    maxFleeTorsoYawP2pRad > THRESHOLDS.fleeMaxTorsoYawP2pRad
  ) {
    pushIssue(
      'flee_torso_roll_yaw_excess',
      `Flee torso oscillation exceeded bounds (rollP2p=${round3(maxFleeTorsoRollP2pRad)} <= ${THRESHOLDS.fleeMaxTorsoRollP2pRad}, yawP2p=${round3(maxFleeTorsoYawP2pRad)} <= ${THRESHOLDS.fleeMaxTorsoYawP2pRad})`,
      { rollP2pRad: round3(maxFleeTorsoRollP2pRad), yawP2pRad: round3(maxFleeTorsoYawP2pRad) },
      { rollP2pRad: THRESHOLDS.fleeMaxTorsoRollP2pRad, yawP2pRad: THRESHOLDS.fleeMaxTorsoYawP2pRad }
    );
  }
  if (maxFleeSignFlipRateHz > THRESHOLDS.fleeMaxSignFlipRateHz) {
    pushIssue(
      'flee_high_freq_jitter',
      `Flee torso roll/yaw angular velocity sign-flip rate ${round2(maxFleeSignFlipRateHz)} Hz exceeds ${THRESHOLDS.fleeMaxSignFlipRateHz} Hz`,
      round2(maxFleeSignFlipRateHz),
      THRESHOLDS.fleeMaxSignFlipRateHz
    );
  }
  if (maxFleeNonMainDetachM > THRESHOLDS.fleeMaxNonMainDetachM || fleeMainOutOfBounds) {
    pushIssue(
      'flee_bone_detachment',
      `Flee detached socket or drove main bone out of bounds (nonMainDetach=${round3(maxFleeNonMainDetachM)}m, mainOob=${fleeMainOutOfBounds})`,
      { nonMainDetachM: round3(maxFleeNonMainDetachM), mainOutOfBounds: fleeMainOutOfBounds },
      THRESHOLDS.fleeMaxNonMainDetachM
    );
  }
  if (!isSlimeOrGel && maxNonSlimeScaleDrift > THRESHOLDS.nonSlimeMaxScaleDrift) {
    pushIssue(
      'non_slime_scale_thrashing',
      `Non-slime body/torso/pelvis/root scale drifted by ${round3(maxNonSlimeScaleDrift)} (> ${THRESHOLDS.nonSlimeMaxScaleDrift})`,
      round3(maxNonSlimeScaleDrift),
      THRESHOLDS.nonSlimeMaxScaleDrift
    );
  }
  if (
    tongueJoints.length > 0 &&
    (maxTongueRetractedScale > THRESHOLDS.amphibianTongueRetractedMaxScale ||
      maxTongueExtendedScaleZ < THRESHOLDS.amphibianTongueExtendedMinScaleZ)
  ) {
    pushIssue(
      'amphibian_tongue_invariant_violation',
      `Amphibian tongue invariant failed (retractedMax=${round3(maxTongueRetractedScale)} <= ${THRESHOLDS.amphibianTongueRetractedMaxScale}, extendedMaxZ=${round2(maxTongueExtendedScaleZ)} >= ${THRESHOLDS.amphibianTongueExtendedMinScaleZ})`,
      { retractedMax: round3(maxTongueRetractedScale), extendedMaxZ: round2(maxTongueExtendedScaleZ) },
      { retractedMax: THRESHOLDS.amphibianTongueRetractedMaxScale, extendedMaxZ: THRESHOLDS.amphibianTongueExtendedMinScaleZ }
    );
  }

  return {
    entryId,
    clade,
    archetype,
    preset,
    heightM: round3(heightM),
    lengthM: round3(lengthM),
    windupSec: round3(windupSec),
    metrics: {
      idleLegJitterRangeDeg: round2(maxIdleLegRangeDeg),
      idleLegJitterVelocityDps: round2(maxIdleLegVelDps),
      idleKneeSignFlipCount,
      idleRootFloatSinkMm: round2(idleMainYPeakMm),
      kneeInversionCount,
      elbowBackwardBendDeg: armLowers.length ? round2(maxElbowBackwardDeg) : null,
      preenWingDiffDeg,
      preenHeadNeckDiffDeg,
      idleWingWristMaxAbsDeg: wingWrists.length ? round2(idleWingWristMaxAbsDeg) : null,
      flyFlapRangeDeg,
      minWalkRootDyFrac: round3(minWalkRootDyFrac),
      maxWalkRootDyFrac: round3(maxWalkRootDyFrac),
      minAttackDropFrac: round3(minAttackDropFrac),
      maxAttackLiftFrac: round3(maxAttackLiftFrac),
      maxAttackPelvisPitchDeg: round2(maxAttackPelvisPitchDeg),
      maxAttackLungeFrac: round3(maxAttackLungeFrac),
      attackChargeLegRangeDeg,
      fleeMaxAxialAngVelRadS: round2(maxFleeAxialAngVelRadS),
      fleeMaxLimbAngVelRadS: round2(maxFleeLimbAngVelRadS),
      fleeMaxTorsoRollP2pRad: round3(maxFleeTorsoRollP2pRad),
      fleeMaxTorsoYawP2pRad: round3(maxFleeTorsoYawP2pRad),
      fleeMaxSignFlipRateHz: round2(maxFleeSignFlipRateHz),
      fleeMaxNonMainDetachM: round3(maxFleeNonMainDetachM),
      nonSlimeMaxScaleDrift: round3(maxNonSlimeScaleDrift),
      tongueRetractedMaxScale: tongueJoints.length ? round3(maxTongueRetractedScale) : null,
      tongueExtendedMaxScaleZ: tongueJoints.length ? round2(maxTongueExtendedScaleZ) : null,
      vocalSacCroakMaxScale: maxVocalSacCroakScale != null ? round2(maxVocalSacCroakScale) : null,
    },
    attackSignature,
    issues,
  };
}

/**
 * Evaluates cross-species Rule 6 (`attack_template_collapse`):
 *  - Pairwise cosine similarity across distinct clades must be < 0.90
 *  - Ogre windup duration must be >= 1.45x goblin windup duration
 */
export function evaluateCohortChecks(results) {
  const issues = [];
  const collapsedPairs = [];

  for (let i = 0; i < results.length; i += 1) {
    for (let j = i + 1; j < results.length; j += 1) {
      const a = results[i];
      const b = results[j];
      if (!a.attackSignature?.length || !b.attackSignature?.length) continue;
      if (a.clade === b.clade) continue;
      const sim = cosineSimilarity(a.attackSignature, b.attackSignature);
      if (sim >= THRESHOLDS.attackTemplateMaxCosine) {
        collapsedPairs.push({
          a: a.entryId,
          cladeA: a.clade,
          b: b.entryId,
          cladeB: b.clade,
          cosine: round3(sim),
        });
      }
    }
  }

  if (collapsedPairs.length > 0) {
    issues.push({
      entryId: 'cohort',
      rule: 'attack_template_collapse',
      severity: 'error',
      detail: `${collapsedPairs.length} cross-clade pair(s) share near-identical attack kinematics (cosine >= ${THRESHOLDS.attackTemplateMaxCosine})`,
      value: collapsedPairs.slice(0, 6),
      limit: THRESHOLDS.attackTemplateMaxCosine,
    });
  }

  const ogre = results.find((r) => /ogre/.test(r.entryId));
  const goblin = results.find((r) => /goblin/.test(r.entryId));
  let ogreGoblinWindupRatio = null;
  if (ogre && goblin && goblin.windupSec > 0) {
    ogreGoblinWindupRatio = round3(ogre.windupSec / goblin.windupSec);
    if (ogreGoblinWindupRatio < THRESHOLDS.ogreToGoblinMinWindupRatio) {
      issues.push({
        entryId: `${ogre.entryId}_vs_${goblin.entryId}`,
        rule: 'attack_template_collapse',
        severity: 'error',
        detail: `Ogre/goblin attack windup ratio ${ogreGoblinWindupRatio}x (${ogre.windupSec}s / ${goblin.windupSec}s) is below ${THRESHOLDS.ogreToGoblinMinWindupRatio}x`,
        value: ogreGoblinWindupRatio,
        limit: THRESHOLDS.ogreToGoblinMinWindupRatio,
      });
    }
  }

  return {
    collapsedPairCount: collapsedPairs.length,
    collapsedPairs: collapsedPairs.slice(0, 12),
    ogreGoblinWindupRatio,
    issues,
  };
}

/**
 * Rule 8 (`godot_rust_activity_parity`): Static parser verification that:
 *   - 100% of ActivityMatrix's 127 activities resolve in rust/seed_core/src/action_vocab.rs
 *     with ZERO mapping to generic ActionChannel::Additive
 *   - 100% of ActivityMatrix's 45 primitives (+ 25 clade cues + 16 attack styles) exist in
 *     godot/scripts/creature_animator.gd
 */
export function checkGodotRustActivityParity(repoRoot = REPO_ROOT) {
  const rows = Array.isArray(activityMatrix) ? activityMatrix : Object.values(activityMatrix);
  const matrixActivities = new Set();
  const matrixPrimitives = new Set();
  for (const row of rows) {
    for (const item of [...(row.routines || []), ...(row.reactions || [])]) {
      if (item.activity) matrixActivities.add(item.activity);
      if (item.primitive) matrixPrimitives.add(item.primitive);
    }
  }

  const rustPath = path.join(repoRoot, 'rust/seed_core/src/action_vocab.rs');
  const godotPath = path.join(repoRoot, 'godot/scripts/creature_animator.gd');
  const rustSrc = fs.readFileSync(rustPath, 'utf8');
  const godotSrc = fs.readFileSync(godotPath, 'utf8');

  // Parse lookup_primitive() match arms in rust/seed_core/src/action_vocab.rs
  const lookupStart = rustSrc.indexOf('fn lookup_primitive(');
  const lookupEnd = rustSrc.indexOf('fn apply_family_channel_override(');
  const lookupBody =
    lookupStart >= 0 && lookupEnd > lookupStart ? rustSrc.slice(lookupStart, lookupEnd) : rustSrc;

  const rustMatchedKeys = new Map();
  const armRe = /((?:"[a-z0-9_]+"(?:\s*\|\s*"[a-z0-9_]+")*))\s*=>\s*([\s\S]*?)(?=\n\s*(?:"|_ =>))/g;
  let match;
  while ((match = armRe.exec(lookupBody)) !== null) {
    const keysStr = match[1];
    const bodyStr = match[2];
    const isAdditive = /ActionChannel::Additive\b/.test(bodyStr);
    for (const km of keysStr.matchAll(/"([a-z0-9_]+)"/g)) {
      rustMatchedKeys.set(km[1], { isAdditive });
    }
  }

  const missingInRust = [];
  const additiveLeaksInRust = [];
  for (const act of [...matrixActivities].sort()) {
    const info = rustMatchedKeys.get(act);
    if (!info) {
      missingInRust.push(act);
    } else if (info.isAdditive) {
      additiveLeaksInRust.push(act);
    }
  }

  // Parse explicit match arms in godot/scripts/creature_animator.gd
  const evalStart = godotSrc.indexOf('func _evaluate_pose(');
  const evalEnd = godotSrc.indexOf('func _apply_pose_to_target(');
  const godotEvalBody =
    evalStart >= 0 && evalEnd > evalStart ? godotSrc.slice(evalStart, evalEnd) : godotSrc;

  const godotMatchedKeys = new Set();
  for (const line of godotEvalBody.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (/^"[a-z0-9_]+"(?:\s*,\s*"[a-z0-9_]+")*\s*:$/.test(trimmed)) {
      for (const km of trimmed.matchAll(/"([a-z0-9_]+)"/g)) {
        godotMatchedKeys.add(km[1]);
      }
    }
  }

  const missingInGodot = [];
  for (const prim of [...matrixPrimitives].sort()) {
    if (!godotMatchedKeys.has(prim)) {
      missingInGodot.push(prim);
    }
  }

  const expectedCladeCues = [
    'preen', 'play_bow', 'hiss_arch_back', 'rooster_crow', 'pack_howl',
    'ruminate_cud', 'snout_root_soil', 'dust_bathe', 'bipedal_stand_roar',
    'antler_display', 'throat_sac_croak', 'web_weave', 'bone_rattle_idle',
    'bicker_quarrel', 'cackle_taunt', 'chest_beat_roar', 'tail_swish',
    'sun_bask', 'paw_lick_groom', 'hoof_paw_ground', 'doze', 'sleep',
    'dance', 'tantrum', 'flee_panic',
  ];
  const expectedAttackStyles = [
    'antler_gore', 'horn_butt', 'hoof_kick', 'bear_maul', 'canid_lunge_bite',
    'feline_pounce_rake', 'tusk_gore', 'beak_peck_spur', 'raptor_talon_dive',
    'spider_fang_stab', 'tongue_snap', 'slime_body_slam', 'tail_whip',
    'club_overhead', 'nimble_stab', 'shield_bash',
  ];

  const missingCladeCuesInRust = expectedCladeCues.filter((k) => !rustMatchedKeys.has(k));
  const missingCladeCuesInGodot = expectedCladeCues.filter((k) => !godotMatchedKeys.has(k));
  const missingAttackStylesInRust = expectedAttackStyles.filter((k) => !rustMatchedKeys.has(`attack_${k}`));
  const missingAttackStylesInGodot = expectedAttackStyles.filter((k) => !godotMatchedKeys.has(k));

  const issues = [];
  if (missingInRust.length > 0) {
    issues.push({
      entryId: 'rust/seed_core/src/action_vocab.rs',
      rule: 'godot_rust_activity_parity',
      severity: 'error',
      detail: `${missingInRust.length}/${matrixActivities.size} ActivityMatrix activities missing from action_vocab.rs`,
      value: missingInRust,
      limit: 0,
    });
  }
  if (additiveLeaksInRust.length > 0) {
    issues.push({
      entryId: 'rust/seed_core/src/action_vocab.rs',
      rule: 'godot_rust_activity_parity',
      severity: 'error',
      detail: `${additiveLeaksInRust.length} ActivityMatrix activities leak to generic ActionChannel::Additive`,
      value: additiveLeaksInRust,
      limit: 0,
    });
  }
  if (missingInGodot.length > 0) {
    issues.push({
      entryId: 'godot/scripts/creature_animator.gd',
      rule: 'godot_rust_activity_parity',
      severity: 'error',
      detail: `${missingInGodot.length}/${matrixPrimitives.size} ActivityMatrix primitives missing from creature_animator.gd`,
      value: missingInGodot,
      limit: 0,
    });
  }
  if (missingCladeCuesInRust.length > 0 || missingCladeCuesInGodot.length > 0) {
    issues.push({
      entryId: 'clade_life_cues',
      rule: 'godot_rust_activity_parity',
      severity: 'error',
      detail: `Missing clade cues (rust=${missingCladeCuesInRust.length}, godot=${missingCladeCuesInGodot.length})`,
      value: { rust: missingCladeCuesInRust, godot: missingCladeCuesInGodot },
      limit: 0,
    });
  }
  if (missingAttackStylesInRust.length > 0 || missingAttackStylesInGodot.length > 0) {
    issues.push({
      entryId: 'attack_styles',
      rule: 'godot_rust_activity_parity',
      severity: 'error',
      detail: `Missing AttackStyle curves (rust=${missingAttackStylesInRust.length}, godot=${missingAttackStylesInGodot.length})`,
      value: { rust: missingAttackStylesInRust, godot: missingAttackStylesInGodot },
      limit: 0,
    });
  }

  return {
    ok: issues.length === 0,
    familyCount: rows.length,
    activityCount: matrixActivities.size,
    rustActivityResolvedCount: matrixActivities.size - missingInRust.length,
    rustAdditiveLeakCount: additiveLeaksInRust.length,
    primitiveCount: matrixPrimitives.size,
    godotPrimitiveResolvedCount: matrixPrimitives.size - missingInGodot.length,
    cladeCueCount: expectedCladeCues.length,
    attackStyleCount: expectedAttackStyles.length,
    issues,
  };
}

/**
 * Scans a source file string for legacy spastic flee patterns (`sin(ph * 2.5)`, `8.2 * tempo_scale`).
 */
export function scanLegacySpasticFleeSource(sourceText, fileLabel = 'source') {
  const hits = [];
  const text = String(sourceText || '');
  for (const pat of LEGACY_SPASTIC_FLEE_PATTERNS) {
    if (pat.re.test(text)) {
      hits.push({ file: fileLabel, pattern: pat.id });
    }
  }
  return { ok: hits.length === 0, hits };
}

/**
 * Rule 9b: Cross-engine source audit verifying Godot `creature_animator.gd` and Rust `motion_v2`
 * do not contain legacy spastic `sin(ph * 2.5)` / `8.2 * tempo_scale` flee thrashing.
 */
export function checkCrossEngineFleeParity(repoRoot = REPO_ROOT) {
  const hits = [];
  const godotRel = 'godot/scripts/creature_animator.gd';
  const godotAbs = path.join(repoRoot, godotRel);
  if (fs.existsSync(godotAbs)) {
    const res = scanLegacySpasticFleeSource(fs.readFileSync(godotAbs, 'utf8'), godotRel);
    hits.push(...res.hits);
  }
  const rustDir = path.join(repoRoot, 'rust/seed_core/src/motion_v2');
  if (fs.existsSync(rustDir)) {
    for (const ent of fs.readdirSync(rustDir, { withFileTypes: true })) {
      if (ent.isFile() && ent.name.endsWith('.rs')) {
        const rel = path.join('rust/seed_core/src/motion_v2', ent.name);
        const res = scanLegacySpasticFleeSource(fs.readFileSync(path.join(rustDir, ent.name), 'utf8'), rel);
        hits.push(...res.hits);
      }
    }
  }
  return {
    ok: hits.length === 0,
    legacyPatternCount: hits.length,
    legacyPatterns: hits,
  };
}

function makeSyntheticJoint(name, main = false, pivotY = 0) {
  return {
    name,
    main,
    pivotLocal: { x: 0, y: pivotY, z: 0 },
    position: { x: 0, y: pivotY, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
  };
}

function makeSyntheticCreature({
  id,
  archetype,
  preset = null,
  heightM = 1.6,
  lengthM = 1.0,
  windup = 0.4,
  availableActions = ['idle', 'walk', 'run', 'attack', 'attack_charge', 'fly_flap'],
  hasWings = false,
  hasArms = true,
  hasAmphibianOrgans = false,
  animateFn,
}) {
  const joints = [
    makeSyntheticJoint('pelvis', true, heightM * 0.5),
    makeSyntheticJoint('torso', false, heightM * 0.2),
    makeSyntheticJoint('neck_0', false, heightM * 0.15),
    makeSyntheticJoint('head', false, heightM * 0.12),
    makeSyntheticJoint('jaw', false, -0.04),
    makeSyntheticJoint('leg_L_upper', false, -0.05),
    makeSyntheticJoint('leg_L_lower', false, -heightM * 0.22),
    makeSyntheticJoint('leg_R_upper', false, -0.05),
    makeSyntheticJoint('leg_R_lower', false, -heightM * 0.22),
    makeSyntheticJoint('tail_0', false, 0.0),
  ];
  if (hasArms) {
    joints.push(
      makeSyntheticJoint('arm_L_upper', false, 0.05),
      makeSyntheticJoint('arm_L_lower', false, -0.25),
      makeSyntheticJoint('arm_R_upper', false, 0.05),
      makeSyntheticJoint('arm_R_lower', false, -0.25)
    );
  }
  if (hasWings) {
    joints.push(
      makeSyntheticJoint('wing_L_shoulder', false, 0.05),
      makeSyntheticJoint('wing_L_wrist', false, 0.0),
      makeSyntheticJoint('wing_R_shoulder', false, 0.05),
      makeSyntheticJoint('wing_R_wrist', false, 0.0)
    );
  }
  if (hasAmphibianOrgans) {
    joints.push(
      makeSyntheticJoint('vocal_sac', false, -0.02),
      makeSyntheticJoint('tongue', false, 0.0),
    );
  }
  const byName = Object.fromEntries(joints.map((j) => [j.name, j]));
  return {
    assetId: id,
    archetype,
    motionFit: preset ? { preset } : null,
    motionProfile: { archetype, windup },
    bounds: { min: { x: -0.3, y: 0, z: -lengthM / 2 }, max: { x: 0.3, y: heightM, z: lengthM / 2 } },
    availableActions,
    joints: byName,
    animate(t, clip, params) {
      for (const j of joints) {
        j.position.x = j.pivotLocal.x;
        j.position.y = j.pivotLocal.y;
        j.position.z = j.pivotLocal.z;
        j.rotation.x = 0;
        j.rotation.y = 0;
        j.rotation.z = 0;
        j.scale.x = 1;
        j.scale.y = 1;
        j.scale.z = 1;
      }
      animateFn(byName, t, clip, params);
    },
    dispose() {},
  };
}

/**
 * Deterministic in-memory self-check exercising BOTH clean pass fixtures AND bad fail fixtures
 * for every single one of the 8 rule families (zero catalog build required).
 */
export function runSelfCheck() {
  const checks = [];

  // 1. Clean passing avian fixture (zero idle jitter, -X avian knee, real preen, clean wings, safe attack)
  const cleanBird = makeSyntheticCreature({
    id: 'fixture_clean_sparrow',
    archetype: 'avian_winged',
    preset: 'avian',
    heightM: 0.25,
    lengthM: 0.32,
    windup: 0.22,
    hasWings: true,
    hasArms: false,
    availableActions: ['idle', 'walk', 'run', 'attack', 'attack_charge', 'fly_flap', 'preen'],
    animateFn(j, t, clip) {
      const s = Math.sin(t * 6.0);
      if (clip === 'idle') {
        j.torso.rotation.x = 0.03 * Math.sin(t * 2.5);
        j.wing_L_wrist.rotation.z = -0.25;
        j.wing_R_wrist.rotation.z = 0.25;
      } else if (clip === 'walk' || clip === 'run') {
        j.leg_L_upper.rotation.x = 0.45 * s;
        j.leg_L_lower.rotation.x = -0.55 * Math.max(0, -s);
        j.leg_R_upper.rotation.x = -0.45 * s;
        j.leg_R_lower.rotation.x = -0.55 * Math.max(0, s);
      } else if (clip === 'preen') {
        j.wing_L_shoulder.rotation.z = -0.62;
        j.wing_L_wrist.rotation.z = -0.45;
        j.neck_0.rotation.y = -0.45;
        j.head.rotation.x = 0.42;
        j.head.rotation.y = -0.38;
        j.jaw.rotation.x = 0.22 * Math.abs(Math.sin(t * 14.0));
      } else if (clip === 'fly_flap') {
        j.wing_L_shoulder.rotation.z = -0.75 * Math.sin(t * 9.0);
        j.wing_R_shoulder.rotation.z = 0.75 * Math.sin(t * 9.0);
      } else if (clip === 'attack') {
        j.pelvis.position.y += 0.02 * Math.sin(t * 7.0);
        j.pelvis.position.z += 0.07 * Math.max(0, Math.sin(t * 7.0));
        j.head.rotation.x = 0.65 * Math.sin(t * 7.0);
      } else if (clip === 'attack_charge') {
        j.leg_L_upper.rotation.x = 0.65 * s;
        j.leg_R_upper.rotation.x = -0.65 * s;
        j.pelvis.position.z += 0.08 * Math.max(0, s);
      }
    },
  });

  // 2. Clean passing goblin & ogre pair (distinct attack curves + ogre windup >= 1.45x goblin)
  const cleanGoblin = makeSyntheticCreature({
    id: 'fixture_clean_goblin',
    archetype: 'biped',
    preset: 'humanoid',
    heightM: 1.05,
    lengthM: 0.55,
    windup: 0.26,
    hasWings: false,
    hasArms: true,
    animateFn(j, t, clip) {
      const s = Math.sin(t * 6.5);
      if (clip === 'idle') {
        j.torso.rotation.x = 0.025 * Math.sin(t * 2.4);
        j.arm_L_lower.rotation.x = -0.20;
        j.arm_R_lower.rotation.x = -0.20;
      } else if (clip === 'walk' || clip === 'run') {
        j.leg_L_upper.rotation.x = 0.48 * s;
        j.leg_L_lower.rotation.x = 0.62 * Math.max(0, -s);
        j.leg_R_upper.rotation.x = -0.48 * s;
        j.leg_R_lower.rotation.x = 0.62 * Math.max(0, s);
        j.arm_L_lower.rotation.x = -0.42;
        j.arm_R_lower.rotation.x = -0.42;
      } else if (clip === 'attack') {
        j.torso.rotation.y = 0.55 * Math.sin(t * 6.0);
        j.pelvis.position.z += 0.16 * Math.max(0, Math.sin(t * 6.0));
        j.arm_R_lower.rotation.x = -0.85;
      } else if (clip === 'attack_charge') {
        j.leg_L_upper.rotation.x = 0.70 * s;
        j.leg_R_upper.rotation.x = -0.70 * s;
      }
    },
  });

  const cleanOgre = makeSyntheticCreature({
    id: 'fixture_clean_ogre',
    archetype: 'biped',
    preset: 'humanoid',
    heightM: 3.20,
    lengthM: 1.75,
    windup: 0.92,
    hasWings: false,
    hasArms: true,
    animateFn(j, t, clip) {
      const s = Math.sin(t * 3.8);
      if (clip === 'idle') {
        j.torso.rotation.x = 0.02 * Math.sin(t * 1.9);
        j.arm_L_lower.rotation.x = -0.25;
        j.arm_R_lower.rotation.x = -0.25;
      } else if (clip === 'walk' || clip === 'run') {
        j.leg_L_upper.rotation.x = 0.42 * s;
        j.leg_L_lower.rotation.x = 0.52 * Math.max(0, -s);
        j.leg_R_upper.rotation.x = -0.42 * s;
        j.leg_R_lower.rotation.x = 0.52 * Math.max(0, s);
        j.arm_L_lower.rotation.x = -0.35;
        j.arm_R_lower.rotation.x = -0.35;
      } else if (clip === 'attack') {
        j.torso.rotation.x = -0.45 * Math.cos(t * 3.0);
        j.jaw.rotation.x = 0.55 * Math.abs(Math.sin(t * 3.0));
        j.arm_L_lower.rotation.x = -0.60;
        j.arm_R_lower.rotation.x = -0.60;
      } else if (clip === 'attack_charge') {
        j.leg_L_upper.rotation.x = 0.58 * s;
        j.leg_R_upper.rotation.x = -0.58 * s;
      }
    },
  });

  const passBirdRes = evaluateCreatureHandle(cleanBird.assetId, cleanBird);
  const passGobRes = evaluateCreatureHandle(cleanGoblin.assetId, cleanGoblin);
  const passOgreRes = evaluateCreatureHandle(cleanOgre.assetId, cleanOgre);
  const passCohort = evaluateCohortChecks([passBirdRes, passGobRes, passOgreRes]);
  checks.push({
    name: 'synthetic_pass_fixtures',
    ok:
      passBirdRes.issues.length === 0 &&
      passGobRes.issues.length === 0 &&
      passOgreRes.issues.length === 0 &&
      passCohort.issues.length === 0,
    detail: {
      birdIssues: passBirdRes.issues.length,
      goblinIssues: passGobRes.issues.length,
      ogreIssues: passOgreRes.issues.length,
      cohortIssues: passCohort.issues.length,
      ogreGoblinWindupRatio: passCohort.ogreGoblinWindupRatio,
    },
  });

  // 3. Synthetic FAIL fixture triggering Rules 1, 2, 3, 4, 5 simultaneously
  const badAvian = makeSyntheticCreature({
    id: 'fixture_bad_duck_cattle',
    archetype: 'avian',
    preset: 'humanoid',
    heightM: 0.14,
    lengthM: 0.20,
    windup: 0.40,
    hasWings: true,
    hasArms: true,
    availableActions: ['idle', 'walk', 'run', 'attack', 'attack_charge', 'fly_flap', 'preen'],
    animateFn(j, t, clip) {
      if (clip === 'idle' || clip === 'preen') {
        // Jittering pelvis + flipping knee + overfolded wrist + dead preen identical to idle
        j.pelvis.position.y += 0.015 * Math.sin(t * 14.0);
        j.leg_L_lower.rotation.x = 0.35 * Math.sin(t * 14.0);
        j.wing_L_wrist.rotation.z = -2.48;
      } else if (clip === 'walk' || clip === 'run') {
        j.leg_L_lower.rotation.x = 0.5 * Math.sin(t * 8.0);
        j.arm_R_lower.rotation.x = 0.35; // backward elbow bend!
      } else if (clip === 'fly_flap') {
        j.wing_L_shoulder.rotation.z = 0.05 * Math.sin(t * 5.0);
      } else if (clip === 'attack') {
        j.pelvis.position.y -= 0.11; // underground sink (-78% H)!
        j.pelvis.position.z += 0.50; // lunge overflow (250% L)!
      } else if (clip === 'attack_charge') {
        // Frozen 0 deg legs!
        j.pelvis.position.z += 0.40;
      }
    },
  });

  const badCattle = makeSyntheticCreature({
    id: 'fixture_bad_cattle',
    archetype: 'quadruped',
    preset: 'heavy',
    heightM: 1.4,
    lengthM: 2.2,
    windup: 0.40,
    hasWings: false,
    hasArms: false,
    animateFn(j, t, clip) {
      if (clip === 'attack') {
        j.torso.rotation.x = -0.30 * Math.sin(t * 5.0);
        j.pelvis.position.z += 0.30 * Math.max(0, Math.sin(t * 5.0));
      } else if (clip === 'attack_charge') {
        j.leg_L_upper.rotation.x = 0.5 * Math.sin(t * 6.0);
      }
    },
  });

  const badGoblin = makeSyntheticCreature({
    id: 'fixture_bad_goblin',
    archetype: 'biped',
    preset: 'humanoid',
    heightM: 1.0,
    lengthM: 0.5,
    windup: 0.40,
    animateFn(j, t, clip) {
      if (clip === 'attack') {
        j.torso.rotation.x = -0.30 * Math.sin(t * 5.0);
        j.pelvis.position.z += 0.07 * Math.max(0, Math.sin(t * 5.0));
      } else if (clip === 'attack_charge') {
        j.leg_L_upper.rotation.x = 0.5 * Math.sin(t * 6.0);
      }
    },
  });
  const badOgre = makeSyntheticCreature({
    id: 'fixture_bad_ogre',
    archetype: 'biped',
    preset: 'humanoid',
    heightM: 3.1,
    lengthM: 1.7,
    windup: 0.42, // Ratio 1.05x < 1.45x!
    animateFn(j, t, clip) {
      if (clip === 'attack') {
        j.torso.rotation.x = -0.30 * Math.sin(t * 5.0);
        j.pelvis.position.z += 0.24 * Math.max(0, Math.sin(t * 5.0));
      } else if (clip === 'attack_charge') {
        j.leg_L_upper.rotation.x = 0.5 * Math.sin(t * 6.0);
      }
    },
  });

  const failAvianRes = evaluateCreatureHandle(badAvian.assetId, badAvian);
  const failCattleRes = evaluateCreatureHandle(badCattle.assetId, badCattle);
  const failGobRes = evaluateCreatureHandle(badGoblin.assetId, badGoblin);
  const failOgreRes = evaluateCreatureHandle(badOgre.assetId, badOgre);
  const failCohort = evaluateCohortChecks([failCattleRes, failGobRes, failOgreRes]);

  const caughtRules = new Set([
    ...failAvianRes.issues.map((i) => i.rule),
    ...failCattleRes.issues.map((i) => i.rule),
    ...failCohort.issues.map((i) => i.rule),
  ]);
  const expectedFailRules = [
    'idle_leg_jitter_range',
    'idle_leg_jitter_velocity',
    'idle_knee_sign_flip',
    'idle_root_float_sink',
    'knee_whiplash_inversion',
    'avian_humanoid_preset_misuse',
    'elbow_backward_bend',
    'preen_dead_wings_or_identical_idle',
    'wing_overfold_clip',
    'attack_scale_overflow',
    'attack_template_collapse',
    'heavy_preset_species_mismatch',
  ];
  const missedRules = expectedFailRules.filter((r) => !caughtRules.has(r));
  checks.push({
    name: 'synthetic_fail_fixtures_catch_all_rules',
    ok: missedRules.length === 0,
    detail: {
      caughtRuleCount: caughtRules.size,
      expectedCount: expectedFailRules.length,
      missedRules,
    },
  });

  // 4. Rule 8: Real Rust + Godot + ActivityMatrix parity check
  const parity = checkGodotRustActivityParity();
  checks.push({
    name: 'godot_rust_activity_parity',
    ok: parity.ok,
    detail: parity,
  });

  // 5. Session QA Wave 2 regression guard: Vector3.transformDirection + Matrix4.invert shim
  const shimCheck = (() => {
    class MockVec3 {
      constructor(x = 0, y = 0, z = 0) {
        this.x = x;
        this.y = y;
        this.z = z;
      }
      normalize() {
        const len = Math.hypot(this.x, this.y, this.z) || 1;
        this.x /= len;
        this.y /= len;
        this.z /= len;
        return this;
      }
    }
    class MockMat4 {
      constructor(elements = null) {
        this.elements = elements ? [...elements] : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
      }
    }
    const { patched } = patchThreeMathShim({ Vector3: MockVec3, Matrix4: MockMat4 });
    // 90 deg rotation around Z + translation (2, 3, 4) in column-major order
    const rotZ90 = new MockMat4([
      0, 1, 0, 0,
      -1, 0, 0, 0,
      0, 0, 1, 0,
      2, 3, 4, 1,
    ]);
    const inv = new MockMat4([...rotZ90.elements]).invert();
    const n = new MockVec3(0, 1, 0).transformDirection(inv);
    // Inverse of +90deg Z rotation maps +Y back to +X (1, 0, 0), ignoring translation
    const ok =
      patched.includes('Vector3.prototype.transformDirection') &&
      patched.includes('Matrix4.prototype.invert') &&
      Math.abs(n.x - 1) < 1e-6 &&
      Math.abs(n.y) < 1e-6 &&
      Math.abs(n.z) < 1e-6;
    return { ok, patched, transformed: [round3(n.x), round3(n.y), round3(n.z)] };
  })();
  checks.push({
    name: 'headless_three_shim_transform_direction',
    ok: shimCheck.ok,
    detail: shimCheck,
  });

  // 6. Rule 9: Anti-glitch flee smoothness & amphibian anatomy pass/fail fixtures + source scanner check
  const cleanFrog = makeSyntheticCreature({
    id: 'fixture_clean_frog',
    archetype: 'quadruped',
    preset: 'amphibian',
    heightM: 0.22,
    lengthM: 0.26,
    windup: 0.22,
    hasWings: false,
    hasArms: false,
    hasAmphibianOrgans: true,
    availableActions: ['idle', 'walk', 'run', 'attack', 'croak', 'tongue_lash', 'flee'],
    animateFn(j, t, clip) {
      const phi = 2 * Math.PI * 1.65 * t;
      const u = (t % 1.0 + 1.0) % 1.0;
      // Default retracted tongue on every non-tongue clip
      j.tongue.scale.x = 0.001;
      j.tongue.scale.y = 0.001;
      j.tongue.scale.z = 0.001;
      if (clip === 'idle') {
        const p = 0.14 + 0.04 * Math.sin(2 * Math.PI * 1.2 * t);
        j.vocal_sac.scale.x = 1 + 0.58 * p;
        j.vocal_sac.scale.y = 1 + 0.52 * p;
        j.vocal_sac.scale.z = 1 + 0.52 * p;
      } else if (clip === 'croak') {
        const s = Math.sin(Math.PI * u);
        const p = s * s;
        j.vocal_sac.scale.x = 1 + 0.58 * p;
        j.vocal_sac.scale.y = 1 + 0.52 * p;
        j.vocal_sac.scale.z = 1 + 0.52 * p;
        j.vocal_sac.position.y = j.vocal_sac.pivotLocal.y - 0.08 * 0.22 * p;
        j.head.rotation.x = -0.18 * p;
        j.jaw.rotation.x = 0;
      } else if (clip === 'attack' || clip === 'tongue_lash') {
        if (u >= 0.18 && u < 0.78) {
          j.jaw.rotation.x = 0.72;
          j.tongue.scale.x = 1.0;
          j.tongue.scale.y = 0.88;
          j.tongue.scale.z = 5.0 * Math.sin(Math.PI * (u - 0.18) / 0.60);
        }
      } else if (FLEE_AUDIT_CLIPS.includes(clip)) {
        const arc = Math.pow(Math.max(0, Math.sin(Math.PI * ((t * 1.65) % 1))), 1.6);
        j.pelvis.position.y += 0.18 * 0.22 * arc;
        j.pelvis.rotation.x = -0.16 * arc;
        j.torso.rotation.y = 0.04 * Math.sin(phi * 0.5);
        j.torso.rotation.z = 0.04 * Math.sin(phi * 0.5);
        j.leg_L_upper.rotation.x = 0.40 * arc;
        j.leg_R_upper.rotation.x = 0.40 * arc;
      }
    },
  });

  const badSpasticFrog = makeSyntheticCreature({
    id: 'fixture_bad_spastic_flee_frog',
    archetype: 'quadruped',
    preset: 'amphibian',
    heightM: 0.22,
    lengthM: 0.26,
    windup: 0.22,
    hasWings: false,
    hasArms: false,
    hasAmphibianOrgans: true,
    availableActions: ['idle', 'walk', 'run', 'attack', 'croak', 'tongue_lash', 'flee'],
    animateFn(j, t, clip) {
      if (clip === 'idle' || clip === 'croak') {
        // Bad bloated torso + stuck-out tongue!
        j.torso.scale.x = 1.35;
        j.torso.scale.y = 1.35;
        j.tongue.scale.z = 1.2;
      } else if (clip === 'attack' || clip === 'tongue_lash') {
        // Tongue fails to extend
        j.tongue.scale.z = 0.2;
      } else if (FLEE_AUDIT_CLIPS.includes(clip)) {
        // Spastic 2.5x high-frequency thrashing + excessive roll/yaw + detached non-main limb!
        const panic = Math.sin(2 * Math.PI * 6.5 * t);
        j.torso.rotation.z = 0.45 * panic;
        j.torso.rotation.y = 0.55 * panic;
        j.leg_L_upper.rotation.x = 1.2 * panic;
        j.leg_L_upper.position.y = j.leg_L_upper.pivotLocal.y + 0.08;
      }
    },
  });

  const passFrogRes = evaluateCreatureHandle(cleanFrog.assetId, cleanFrog);
  const failFrogRes = evaluateCreatureHandle(badSpasticFrog.assetId, badSpasticFrog);
  const failFrogRules = new Set(failFrogRes.issues.map((i) => i.rule));
  const expectedRule9Fail = [
    'flee_spastic_angular_velocity',
    'flee_torso_roll_yaw_excess',
    'flee_high_freq_jitter',
    'flee_bone_detachment',
    'non_slime_scale_thrashing',
    'amphibian_tongue_invariant_violation',
  ];
  const missedRule9 = expectedRule9Fail.filter((r) => !failFrogRules.has(r));
  const cleanSrcScan = scanLegacySpasticFleeSource('var arc: float = pow(maxf(0.0, sin(PI * u)), 1.6)', 'clean.gd');
  const badSrcScan = scanLegacySpasticFleeSource('var panic_wave = sin(ph * 2.5)\n"flee_panic", "rout":\n\treturn 8.2 * tempo_scale', 'bad.src');
  const fleeSourceParity = checkCrossEngineFleeParity();

  checks.push({
    name: 'rule9_anti_glitch_flee_and_amphibian_fixtures',
    ok:
      passFrogRes.issues.length === 0 &&
      missedRule9.length === 0 &&
      cleanSrcScan.ok &&
      badSrcScan.hits.length === 2,
    detail: {
      passFrogIssues: passFrogRes.issues.length,
      failFrogCaught: [...failFrogRules],
      missedRule9,
      sourceScannerCleanOk: cleanSrcScan.ok,
      sourceScannerCaught: badSrcScan.hits.map((h) => h.pattern),
      liveCrossEngineFleeParity: fleeSourceParity,
    },
  });

  // 7. Track #8 Wave 2: All 14 SPECIES_SKILL_CLIPS + VFX hooks + zero non-slime torso bloat + bounded smoothness
  const skillCheck = (() => {
    const expectedSkills = [
      'venom_sting',
      'venom_spit',
      'poison_spray',
      'silk_shoot',
      'web_weave',
      'sniff_treasure',
      'circle_play',
      'stalk_chase',
      'groom_stretch',
      'flock_dart',
      'perch_peck',
      'breath_channel',
      'pack_howl',
      'spore_burst',
    ];
    const vfxSkills = [
      'venom_sting',
      'venom_spit',
      'poison_spray',
      'silk_shoot',
      'web_weave',
      'breath_channel',
      'spore_burst',
    ];
    const actualKeys = Object.keys(SPECIES_SKILL_CLIPS);
    const missingSkills = expectedSkills.filter((k) => !isSpeciesSkillClip(k) || !isRevampActionClip(k));
    const vfxFailures = [];
    const scaleViolations = [];
    const finiteViolations = [];

    const makeSkillRig = (archetype, withWings = false, withVocalSac = false) => {
      const joints = [
        makeSyntheticJoint('pelvis', true, 0.55),
        makeSyntheticJoint('torso', false, 0.20),
        makeSyntheticJoint('neck_0', false, 0.14),
        makeSyntheticJoint('head', false, 0.10),
        makeSyntheticJoint('jaw', false, -0.04),
        makeSyntheticJoint('tail_0', false, 0.0),
        makeSyntheticJoint('leg_FL_upper', false, -0.04),
        makeSyntheticJoint('leg_FL_lower', false, -0.22),
        makeSyntheticJoint('leg_FR_upper', false, -0.04),
        makeSyntheticJoint('leg_FR_lower', false, -0.22),
        makeSyntheticJoint('leg_BL_upper', false, -0.04),
        makeSyntheticJoint('leg_BL_lower', false, -0.22),
        makeSyntheticJoint('leg_BR_upper', false, -0.04),
        makeSyntheticJoint('leg_BR_lower', false, -0.22),
      ];
      if (withWings) {
        joints.push(
          makeSyntheticJoint('wing_L_shoulder', false, 0.12),
          makeSyntheticJoint('wing_R_shoulder', false, 0.12),
        );
      }
      if (withVocalSac) {
        joints.push(
          makeSyntheticJoint('throat_sac', false, -0.04),
          makeSyntheticJoint('tongue', false, -0.02),
        );
      }
      return { joints, archetype };
    };

    for (const key of expectedSkills) {
      const spec = SPECIES_SKILL_CLIPS[key];
      const dur = spec?.duration ?? 1.5;
      const arch = spec?.archetypes?.[0] ?? 'quadruped';
      const rig = makeSkillRig(
        arch,
        arch === 'avian_winged' || key === 'venom_sting' || key === 'breath_channel',
        key === 'venom_spit' || key === 'poison_spray' || key === 'spore_burst',
      );
      let sawActive = false;
      let peakIntensity = 0;
      for (let i = 0; i <= 20; i += 1) {
        const t = (i / 20) * dur;
        const snap = sampleCreaturePose(key, t, rig, { archetype: arch });
        if (!snap.ok || !snap.finite) {
          finiteViolations.push(`${key}@${round3(t)}`);
        }
        const torsoScale = snap.joints?.torso;
        const pelvisScale = snap.joints?.pelvis;
        const maxDrift = Math.max(
          Math.abs((torsoScale?.sx ?? 1) - 1),
          Math.abs((torsoScale?.sy ?? 1) - 1),
          Math.abs((torsoScale?.sz ?? 1) - 1),
          Math.abs((pelvisScale?.sx ?? 1) - 1),
          Math.abs((pelvisScale?.sy ?? 1) - 1),
          Math.abs((pelvisScale?.sz ?? 1) - 1),
        );
        if (maxDrift > 1e-4) {
          scaleViolations.push(`${key}@${round3(t)}:${round3(maxDrift)}`);
        }
        const ev = sampleSkillVfxEvent(key, t, dur);
        if (ev.active && ev.vfxEvent === key) {
          sawActive = true;
          peakIntensity = Math.max(peakIntensity, ev.intensity);
        }
      }
      const expectsVfx = vfxSkills.includes(key);
      if (expectsVfx && (!sawActive || peakIntensity < 0.75)) {
        vfxFailures.push(`${key}:active=${sawActive},peak=${round3(peakIntensity)}`);
      }
      if (expectsVfx) {
        const earlyEv = sampleSkillVfxEvent(key, 0.02 * dur, dur);
        const lateEv = sampleSkillVfxEvent(key, 0.98 * dur, dur);
        if (earlyEv.active || lateEv.active) {
          vfxFailures.push(`${key}:window_leak`);
        }
      }
    }

    // Bounded smoothness on circle_play (canine) and flock_dart (aquatic + avian) at 60 Hz
    const smoothnessTargets = [
      { key: 'circle_play', arch: 'quadruped', withWings: false },
      { key: 'flock_dart', arch: 'aquatic', withWings: false },
      { key: 'flock_dart', arch: 'avian_winged', withWings: true },
    ];
    const smoothnessMetrics = [];
    let smoothnessOk = true;
    const dt = 1 / 60;
    for (const target of smoothnessTargets) {
      const rig = makeSkillRig(target.arch, target.withWings, false);
      let prevTorso = null;
      let maxTorsoVel = 0;
      let maxAbsRoll = 0;
      for (let i = 0; i < 90; i += 1) {
        const snap = sampleCreaturePose(target.key, i * dt, rig, { archetype: target.arch });
        const cur = snap.joints?.torso;
        const pelv = snap.joints?.pelvis;
        if (cur && pelv) {
          maxAbsRoll = Math.max(maxAbsRoll, Math.abs(cur.rz + pelv.rz));
          if (prevTorso) {
            const vel = Math.hypot(cur.rx - prevTorso.rx, cur.ry - prevTorso.ry, cur.rz - prevTorso.rz) / dt;
            maxTorsoVel = Math.max(maxTorsoVel, vel);
          }
          prevTorso = cur;
        }
      }
      if (maxTorsoVel > 12.0 || maxAbsRoll > 0.35) smoothnessOk = false;
      smoothnessMetrics.push({
        key: target.key,
        arch: target.arch,
        maxTorsoVel: round3(maxTorsoVel),
        maxAbsRoll: round3(maxAbsRoll),
      });
    }

    // Cross-engine presence check across Rust evaluator.rs and Godot creature_animator.gd
    const rustEvalPath = path.join(REPO_ROOT, 'rust/seed_core/src/motion_v2/evaluator.rs');
    const godotAnimPath = path.join(REPO_ROOT, 'godot/scripts/creature_animator.gd');
    const rustSrc = fs.existsSync(rustEvalPath) ? fs.readFileSync(rustEvalPath, 'utf8') : '';
    const godotSrc = fs.existsSync(godotAnimPath) ? fs.readFileSync(godotAnimPath, 'utf8') : '';
    const missingRust = expectedSkills.filter((k) => !rustSrc.includes(`"${k}"`));
    const missingGodot = expectedSkills.filter((k) => !godotSrc.includes(`"${k}"`));
    const hasGodotSignal = godotSrc.includes('signal vfx_event_triggered');
    const hasRustSkillFn = rustSrc.includes('pub fn evaluate_species_skill_pose') && rustSrc.includes('pub fn sample_skill_vfx_event');

    const ok =
      actualKeys.length === 14 &&
      missingSkills.length === 0 &&
      vfxFailures.length === 0 &&
      scaleViolations.length === 0 &&
      finiteViolations.length === 0 &&
      smoothnessOk &&
      missingRust.length === 0 &&
      missingGodot.length === 0 &&
      hasGodotSignal &&
      hasRustSkillFn;

    return {
      ok,
      count: actualKeys.length,
      missingSkills,
      vfxFailures,
      scaleViolations,
      finiteViolations,
      smoothnessOk,
      smoothnessMetrics,
      missingRust,
      missingGodot,
      hasGodotSignal,
      hasRustSkillFn,
    };
  })();

  checks.push({
    name: 'species_skills_14_and_vfx_hooks',
    ok: skillCheck.ok,
    detail: skillCheck,
  });

  const allOk = checks.every((c) => c.ok);
  return {
    mode: 'self-check',
    ok: allOk,
    passed: checks.filter((c) => c.ok).length,
    total: checks.length,
    checks,
  };
}

export async function loadEnabledCatalogMap() {
  await ensureHeadlessThreeRuntime();
  const { packSources, readDescriptor } = await import('../../src/core/asset_runtime/PackSources.js');
  const { compileAssetRoutes } = await import('../../src/core/asset_runtime/AssetRoutes.js');
  const descriptors = [];
  for (const record of packSources()) {
    if (record.enabled === false) continue;
    descriptors.push(await readDescriptor(record));
  }
  const routes = compileAssetRoutes(descriptors);
  const refs = new Map(routes.select('world').map((row) => [row.assetId, row.packId]));
  const byId = new Map();
  for (const desc of descriptors) {
    for (const entry of desc.entries || []) {
      if (refs.get(entry.id) === desc.packId) {
        byId.set(entry.id, { ...entry, packId: desc.packId, domain: desc.domain });
      }
    }
  }
  return byId;
}

export async function auditCatalogEntries(entryIds, lodLevel, includeParity = true, strictFleeParity = false) {
  const byId = await loadEnabledCatalogMap();
  const targetEntries = [];
  const missingIds = [];
  let excludedNonLocomotionCount = 0;

  if (entryIds === 'ALL') {
    for (const entry of byId.values()) {
      if (EXCLUDED_NON_LOCOMOTION_PACKS.has(entry.packId)) {
        excludedNonLocomotionCount += 1;
        continue;
      }
      if (CREATURE_BASE_CLASSES.has(entry.baseClass) && typeof entry.buildVisual === 'function') {
        targetEntries.push(entry);
      }
    }
    targetEntries.sort((a, b) => a.id.localeCompare(b.id));
  } else {
    for (const id of entryIds) {
      const found = byId.get(id);
      if (!found) missingIds.push(id);
      else targetEntries.push(found);
    }
  }

  const results = [];
  const buildErrors = [];
  let skippedNonArticulatedCount = 0;
  for (const entry of targetEntries) {
    let handle = null;
    try {
      handle = entry.buildVisual({ lodLevel, instanceId: `motion_gate_${entry.id}` });
      if (!handle || !handle.joints || typeof handle.animate !== 'function' || handle.archetype === 'wagon') {
        skippedNonArticulatedCount += 1;
        continue;
      }
      results.push(evaluateCreatureHandle(entry.id, handle));
    } catch (err) {
      buildErrors.push({
        entryId: entry.id,
        error: err instanceof Error ? err.message : String(err),
      });
    } finally {
      handle?.dispose?.();
    }
  }

  const cohort = evaluateCohortChecks(results);
  const parity = includeParity ? checkGodotRustActivityParity() : null;
  const fleeSourceParity = includeParity ? checkCrossEngineFleeParity() : null;
  if (strictFleeParity && fleeSourceParity && !fleeSourceParity.ok && parity) {
    parity.issues.push({
      entryId: 'cross_engine_flee_parity',
      rule: 'flee_legacy_spastic_source',
      severity: 'error',
      detail: `${fleeSourceParity.legacyPatternCount} legacy spastic flee pattern(s) remain in Godot/Rust`,
      value: fleeSourceParity.legacyPatterns,
      limit: 0,
    });
    parity.ok = false;
  }

  const byRule = {};
  const allIssues = [];
  for (const r of results) {
    for (const issue of r.issues) {
      byRule[issue.rule] = (byRule[issue.rule] || 0) + 1;
      allIssues.push(issue);
    }
  }
  for (const issue of cohort.issues) {
    byRule[issue.rule] = (byRule[issue.rule] || 0) + 1;
    allIssues.push(issue);
  }
  if (parity) {
    for (const issue of parity.issues) {
      byRule[issue.rule] = (byRule[issue.rule] || 0) + 1;
      allIssues.push(issue);
    }
  }

  const cleanCount = results.filter((r) => r.issues.length === 0).length;
  const failingCount = results.length - cleanCount;
  const ok =
    missingIds.length === 0 &&
    buildErrors.length === 0 &&
    allIssues.length === 0;

  return {
    ok,
    lodLevel,
    evaluatedCount: results.length,
    excludedNonLocomotionCount,
    skippedNonArticulatedCount,
    cleanCount,
    failingCount,
    missingIds,
    buildErrors,
    issueCount: allIssues.length,
    byRule,
    cohort: {
      collapsedPairCount: cohort.collapsedPairCount,
      collapsedPairs: cohort.collapsedPairs,
      ogreGoblinWindupRatio: cohort.ogreGoblinWindupRatio,
    },
    parity,
    fleeSourceParity,
    entries: results.map(({ attackSignature, ...rest }) => rest),
  };
}

function formatTextReport(report) {
  if (report.mode === 'self-check') {
    const lines = [
      `[check-motion-quality] self-check ok=${report.ok} (${report.passed}/${report.total})`,
    ];
    for (const c of report.checks) {
      lines.push(`  - ${c.ok ? 'PASS' : 'FAIL'} ${c.name}`);
    }
    return lines.join('\n');
  }
  if (report.mode === 'parity-only') {
    const p = report.parity;
    return [
      `[check-motion-quality] parity-only ok=${p.ok}`,
      `  - families: ${p.familyCount}`,
      `  - Rust ActivityMatrix parity: ${p.rustActivityResolvedCount}/${p.activityCount} (Additive leaks: ${p.rustAdditiveLeakCount})`,
      `  - Godot primitive parity: ${p.godotPrimitiveResolvedCount}/${p.primitiveCount}`,
      `  - Clade life cues: ${p.cladeCueCount}, Attack styles: ${p.attackStyleCount}`,
      ...(p.issues.length ? p.issues.map((i) => `  - ERROR [${i.rule}] ${i.detail}`) : []),
    ].join('\n');
  }
  const lines = [
    `[check-motion-quality] ok=${report.ok} evaluated=${report.evaluatedCount} clean=${report.cleanCount} failing=${report.failingCount} issues=${report.issueCount}`,
  ];
  if (report.cohort?.ogreGoblinWindupRatio != null) {
    lines.push(
      `  - cohort: ogre/goblin windup ratio=${report.cohort.ogreGoblinWindupRatio}x, collapsedCrossCladePairs=${report.cohort.collapsedPairCount}`
    );
  }
  if (report.parity) {
    lines.push(
      `  - parity: ok=${report.parity.ok} (rust=${report.parity.rustActivityResolvedCount}/${report.parity.activityCount}, additiveLeaks=${report.parity.rustAdditiveLeakCount}, godot=${report.parity.godotPrimitiveResolvedCount}/${report.parity.primitiveCount})`
    );
  }
  for (const [rule, count] of Object.entries(report.byRule || {}).sort((a, b) => b[1] - a[1])) {
    lines.push(`  - ${rule}: ${count}`);
  }
  return lines.join('\n');
}

async function main() {
  let parsed;
  try {
    parsed = parseArgs({
      args: process.argv.slice(2),
      options: {
        'self-check': { type: 'boolean', default: false },
        'parity-only': { type: 'boolean', default: false },
        sample: { type: 'boolean', default: false },
        all: { type: 'boolean', default: false },
        'strict-flee-parity': { type: 'boolean', default: false },
        entry: { type: 'string', multiple: true, default: [] },
        lod: { type: 'string', default: '1' },
        json: { type: 'boolean', default: false },
        help: { type: 'boolean', default: false },
      },
      allowPositionals: false,
    });
  } catch (err) {
    process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n${USAGE}\n`);
    process.exitCode = 2;
    return;
  }

  const opts = parsed.values;
  if (opts.help) {
    process.stdout.write(`${USAGE}\n`);
    return;
  }

  const activeModes = [
    opts['self-check'] ? 'self-check' : null,
    opts['parity-only'] ? 'parity-only' : null,
    opts.sample ? 'sample' : null,
    opts.all ? 'all' : null,
    opts.entry.length > 0 ? 'entry' : null,
  ].filter(Boolean);

  if (activeModes.length !== 1) {
    process.stderr.write(`Select exactly one mode flag.\n${USAGE}\n`);
    process.exitCode = 2;
    return;
  }

  const mode = activeModes[0];
  let report;
  if (mode === 'self-check') {
    report = runSelfCheck();
  } else if (mode === 'parity-only') {
    const parity = checkGodotRustActivityParity();
    report = { mode: 'parity-only', ok: parity.ok, parity };
  } else {
    const lodLevel = opts.lod === '0' ? 0 : 1;
    const ids = mode === 'all' ? 'ALL' : mode === 'sample' ? [...BENCHMARK_SAMPLE_IDS] : opts.entry;
    report = { mode, ...(await auditCatalogEntries(ids, lodLevel, true, opts['strict-flee-parity'])) };
  }

  if (opts.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    process.stdout.write(`${formatTextReport(report)}\n`);
  }

  if (!report.ok) {
    process.exitCode = 1;
  }
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isCli) {
  main();
}
