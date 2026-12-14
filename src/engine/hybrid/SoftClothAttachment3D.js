/**
 * @file src/engine/hybrid/SoftClothAttachment3D.js
 * Wave 7 Track A (W7-A) — Route C Constrained Verlet/Spring Soft Cloth Attachment.
 *
 * Implements V20 Dimension 3.3.3 & Blueprint Section 9.3 constrained ribbon cloth
 * simulation for capes, skirt hems, scarves, banners, and secondary hair strands.
 *
 * Key guarantees:
 * - Directly ingests Round C6 `pack_c6_route_c_cloaks_hair_expressions` `hybridRenderHints`
 *   (`softClothZones`, `anchorSockets`, `materialFinish`, dye colors) as well as flat explicit specs.
 * - Pinned top row(s), iterative distance & shear relaxation, directional wind field +
 *   character velocity drag + yaw turn inertia.
 * - Body capsule anti-clipping push-out ensuring capes/skirts/scarves NEVER penetrate torso/legs.
 * - Hard max-stretch clamp & safe dt substep clamping guaranteeing zero NaN/Infinity even on
 *   multi-second dt spikes or sudden sprint bursts.
 * - 3-tier automatic LOD step-down:
 *     `HIGH`   -> full Verlet grid simulation
 *     `MEDIUM` -> 2-row simplified simulation (mid + hem rows with row interpolation)
 *     `LOW`    -> rigid pendulum sway (zero Verlet iterations)
 * - Tagged `RENDER_DOMAINS.SOFT_CLOTH` with full idempotent `dispose()`.
 */

import * as THREE from 'three';
import {
  RENDER_DOMAINS,
  tagRenderDomain,
  createDisposalRegistry,
} from './RenderDomainPolicy.js';

export const CLOTH_LOD_TIERS = Object.freeze({
  HIGH: 'HIGH',
  MEDIUM: 'MEDIUM',
  LOW: 'LOW',
});

export const CLOTH_ZONE_KINDS = Object.freeze({
  CAPE: 'cape',
  SKIRT: 'skirt',
  SCARF: 'scarf',
  HAIR: 'hair',
  TASSEL: 'tassel',
  TABARD: 'tabard',
});

const DEFAULT_KIND_PRESETS = Object.freeze({
  [CLOTH_ZONE_KINDS.CAPE]: Object.freeze({
    cols: 6,
    rows: 8,
    width: 0.56,
    length: 0.86,
    flareRatio: 1.24,
    anchorBone: 'cape.root',
    hangDirZ: -1,
    offsetZ: -0.04,
    stiffness: 0.42,
    damping: 0.25,
    windScale: 0.72,
    gravityScale: 1.0,
  }),
  [CLOTH_ZONE_KINDS.SKIRT]: Object.freeze({
    cols: 7,
    rows: 6,
    width: 0.62,
    length: 0.56,
    flareRatio: 1.22,
    anchorBone: 'pelvis',
    hangDirZ: -1,
    offsetZ: -0.02,
    stiffness: 0.45,
    damping: 0.26,
    windScale: 0.68,
    gravityScale: 1.05,
  }),
  [CLOTH_ZONE_KINDS.SCARF]: Object.freeze({
    cols: 3,
    rows: 7,
    width: 0.16,
    length: 0.44,
    flareRatio: 1.05,
    anchorBone: 'neck',
    hangDirZ: 1,
    offsetZ: 0.05,
    stiffness: 0.30,
    damping: 0.21,
    windScale: 0.82,
    gravityScale: 0.92,
  }),
  [CLOTH_ZONE_KINDS.HAIR]: Object.freeze({
    cols: 3,
    rows: 6,
    width: 0.18,
    length: 0.36,
    flareRatio: 0.85,
    anchorBone: 'head',
    hangDirZ: -1,
    offsetZ: -0.05,
    stiffness: 0.36,
    damping: 0.22,
    windScale: 0.76,
    gravityScale: 0.95,
  }),
  [CLOTH_ZONE_KINDS.TASSEL]: Object.freeze({
    cols: 2,
    rows: 4,
    width: 0.06,
    length: 0.18,
    flareRatio: 1.0,
    anchorBone: 'head',
    hangDirZ: -1,
    offsetZ: -0.02,
    stiffness: 0.34,
    damping: 0.22,
    windScale: 0.66,
    gravityScale: 0.95,
  }),
  [CLOTH_ZONE_KINDS.TABARD]: Object.freeze({
    cols: 4,
    rows: 6,
    width: 0.24,
    length: 0.48,
    flareRatio: 1.06,
    anchorBone: 'pelvis',
    hangDirZ: 1,
    offsetZ: 0.04,
    stiffness: 0.44,
    damping: 0.26,
    windScale: 0.65,
    gravityScale: 1.05,
  }),
});

function clamp(v, lo, hi) {
  if (!Number.isFinite(v)) return lo;
  return v < lo ? lo : v > hi ? hi : v;
}

function safeNum(v, fallback) {
  return Number.isFinite(v) ? v : fallback;
}

function inferClothKind(zoneId, slot, anchorBone) {
  const s = `${zoneId || ''} ${slot || ''} ${anchorBone || ''}`.toLowerCase();
  if (s.includes('scarf') || s.includes('muffler')) return CLOTH_ZONE_KINDS.SCARF;
  if (s.includes('tabard')) return CLOTH_ZONE_KINDS.TABARD;
  if (s.includes('skirt') || s.includes('kilt') || s.includes('robe') || s.includes('pelvis')) {
    return CLOTH_ZONE_KINDS.SKIRT;
  }
  if (
    s.includes('ponytail') ||
    s.includes('braid') ||
    s.includes('hair') ||
    s.includes('plait') ||
    s.includes('fringe') ||
    s.includes('wolftail') ||
    s.includes('curtain') ||
    s.includes('bun') ||
    s.includes('locks')
  ) {
    return CLOTH_ZONE_KINDS.HAIR;
  }
  if (s.includes('tassel') || s.includes('cord') || s.includes('feather') || s.includes('strap') || s.includes('brim')) {
    return CLOTH_ZONE_KINDS.TASSEL;
  }
  return CLOTH_ZONE_KINDS.CAPE;
}

/**
 * Generates anatomically grounded local-space body anti-clipping capsules
 * matching the character's torso, pelvis, and thighs relative to the cloth anchor.
 */
export function buildDefaultBodyCapsules(kind, hangDirZ = -1) {
  if (kind === CLOTH_ZONE_KINDS.CAPE) {
    // Cape hangs behind back (-Z); torso & pelvis capsules sit forward (+Z) of anchor
    return [
      { id: 'torso', ax: 0, ay: -0.04, az: 0.145, bx: 0, by: -0.44, bz: 0.145, radius: 0.135 },
      { id: 'pelvis', ax: 0, ay: -0.44, az: 0.14, bx: 0, by: -0.62, bz: 0.14, radius: 0.125 },
      { id: 'thigh_L', ax: -0.095, ay: -0.58, az: 0.135, bx: -0.095, by: -0.92, bz: 0.135, radius: 0.085 },
      { id: 'thigh_R', ax: 0.095, ay: -0.58, az: 0.135, bx: 0.095, by: -0.92, bz: 0.135, radius: 0.085 },
    ];
  }
  if (kind === CLOTH_ZONE_KINDS.SKIRT || kind === CLOTH_ZONE_KINDS.TABARD) {
    const zSign = hangDirZ >= 0 ? -1 : 1;
    return [
      { id: 'pelvis', ax: 0, ay: -0.02, az: zSign * 0.12, bx: 0, by: -0.18, bz: zSign * 0.12, radius: 0.11 },
      { id: 'thigh_L', ax: -0.09, ay: -0.15, az: zSign * 0.11, bx: -0.09, by: -0.56, bz: zSign * 0.11, radius: 0.085 },
      { id: 'thigh_R', ax: 0.09, ay: -0.15, az: zSign * 0.11, bx: 0.09, by: -0.56, bz: zSign * 0.11, radius: 0.085 },
    ];
  }
  if (kind === CLOTH_ZONE_KINDS.SCARF) {
    // Front scarf tail hangs along +Z; chest sits at -Z relative to scarf anchor
    const zSign = hangDirZ >= 0 ? -1 : 1;
    return [
      { id: 'chest', ax: 0, ay: -0.04, az: zSign * 0.15, bx: 0, by: -0.42, bz: zSign * 0.15, radius: 0.125 },
    ];
  }
  // Hair / tassel behind head (-Z): skull & upper shoulders sit at +Z
  return [
    { id: 'skull', ax: 0, ay: 0.06, az: 0.13, bx: 0, by: -0.08, bz: 0.13, radius: 0.115 },
    { id: 'upper_back', ax: 0, ay: -0.14, az: 0.14, bx: 0, by: -0.42, bz: 0.14, radius: 0.12 },
  ];
}

/**
 * Normalizes either a full Round C6 wardrobe entry (`pack_c6_route_c_cloaks_hair_expressions`),
 * a `hybridRenderHints` object, a single `softClothZone`, or a flat explicit cloth spec
 * into a canonical SoftClothSim configuration.
 */
export function normalizeClothSpecFromHints(specOrEntry = {}, zoneIndex = 0) {
  const input = specOrEntry && typeof specOrEntry === 'object' ? specOrEntry : {};
  const resolvedZoneIdx = Number.isInteger(input.zoneIndex) && input.zoneIndex >= 0 ? input.zoneIndex : zoneIndex;
  const hints = input.hybridRenderHints || (Array.isArray(input.softClothZones) ? input : null);
  const zones = Array.isArray(hints?.softClothZones) ? hints.softClothZones : null;
  const zone = zones && zones.length > 0 ? zones[Math.min(resolvedZoneIdx, zones.length - 1)] : null;

  const zoneId = input.clothZone || input.zoneId || zone?.zoneId || input.id || 'cape_cloth';
  const anchorBone =
    input.anchorBone ||
    input.anchorBoneId ||
    zone?.anchorBoneId ||
    (Array.isArray(hints?.anchorSockets) && hints.anchorSockets[0]) ||
    'cape.root';
  const slot = input.slot || input.garmentMeta?.slot || '';
  const kind = input.kind || inferClothKind(zoneId, slot, anchorBone);
  const base = DEFAULT_KIND_PRESETS[kind] || DEFAULT_KIND_PRESETS[CLOTH_ZONE_KINDS.CAPE];

  // Determine front/back hang direction from zone name or preset
  let hangDirZ = Number.isFinite(input.hangDirZ) ? Math.sign(input.hangDirZ) || -1 : base.hangDirZ;
  if (typeof zoneId === 'string') {
    const lz = zoneId.toLowerCase();
    if (lz.includes('front') || lz.includes('chest') || lz.includes('forehead')) hangDirZ = 1;
    else if (lz.includes('back') || lz.includes('nape') || lz.includes('cloak') || lz.includes('cape')) hangDirZ = -1;
  }

  // Dimensions derived from explicit overrides, entry bounds, or kind defaults
  let width = safeNum(input.width, base.width);
  let length = safeNum(input.length, base.length);
  if (input.width === undefined && input.bounds?.max?.x !== undefined) {
    width = clamp((input.bounds.max.x - input.bounds.min.x) * 0.78, 0.08, 0.92);
  }
  if (input.length === undefined && input.bounds?.max?.y !== undefined) {
    length = clamp((input.bounds.max.y - input.bounds.min.y) * 0.86, 0.14, 1.15);
  }

  const cols = Math.max(2, Math.min(12, Math.round(safeNum(input.cols, base.cols))));
  const rows = Math.max(3, Math.min(14, Math.round(safeNum(input.rows, base.rows))));

  const stiffness = clamp(safeNum(input.stiffness ?? zone?.stiffness, base.stiffness), 0.05, 0.98);
  const rawDamping = safeNum(input.damping ?? zone?.damping, base.damping);
  const windScale = clamp(safeNum(input.windScale ?? zone?.windResponse, base.windScale), 0.0, 2.5);
  const gravityScale = clamp(safeNum(input.gravityScale, base.gravityScale), 0.1, 2.5);

  const rawRange =
    Array.isArray(input.swingWeightRange) && input.swingWeightRange.length >= 2
      ? input.swingWeightRange
      : Array.isArray(zone?.swingWeightRange) && zone.swingWeightRange.length >= 2
        ? zone.swingWeightRange
        : null;
  const swingWeightRange = rawRange
    ? [clamp(rawRange[0], 0, 1), clamp(rawRange[1], 0, 1)]
    : [0.15, 0.92];

  const colorPrimary = input.colorPrimary ?? input.defaultPrimaryHex ?? 0x585e66;
  const colorSecondary = input.colorSecondary ?? input.defaultSecondaryHex ?? 0xb5a689;

  const bodyCapsules = Array.isArray(input.bodyCapsules)
    ? input.bodyCapsules.map((c) => ({ ...c }))
    : buildDefaultBodyCapsules(kind, hangDirZ);

  return {
    id: input.id || zoneId,
    clothZone: zoneId,
    kind,
    anchorBone,
    cols,
    rows,
    pinnedRows: Math.max(1, Math.min(2, Math.round(safeNum(input.pinnedRows, 1)))),
    width,
    length,
    flareRatio: clamp(safeNum(input.flareRatio, base.flareRatio), 0.5, 1.8),
    hangDirZ,
    offsetZ: safeNum(input.offsetZ, base.offsetZ * (hangDirZ < 0 ? 1 : -1)),
    stiffness,
    damping: rawDamping,
    windScale,
    gravityScale,
    swingWeightRange,
    maxStretchRatio: clamp(safeNum(input.maxStretchRatio, 1.08), 1.01, 1.35),
    capsuleSafetyMargin: clamp(safeNum(input.capsuleSafetyMargin, 0.02), 0.005, 0.08),
    colorPrimary,
    colorSecondary,
    materialFinish: input.materialFinish || hints?.materialFinish || 'woven_wool_matte',
    initialLod: input.lod || CLOTH_LOD_TIERS.HIGH,
    bodyCapsules,
  };
}

/**
 * Constrained Verlet/Spring Ribbon Cloth Simulator with capsule anti-clipping,
 * max-stretch clamping, and automatic 3-tier LOD step-down.
 */
export class SoftClothSim {
  constructor(spec = {}) {
    this.spec = normalizeClothSpecFromHints(spec);
    this.cols = this.spec.cols;
    this.rows = this.spec.rows;
    this.count = this.cols * this.rows;
    this.pinnedRows = this.spec.pinnedRows;
    this.lod = this._normalizeLod(this.spec.initialLod);

    // Map drag damping (Round C6 uses 0.18..0.45 drag) or retention damping (>0.65) cleanly
    const d = this.spec.damping;
    this.velRetention =
      d > 0.65 ? clamp(d, 0.65, 0.99) : clamp(1.0 - clamp(d, 0.0, 0.65) * 0.24, 0.82, 0.985);

    // Particle state arrays (flat typed arrays for zero per-frame GC churn)
    this.pos = new Float32Array(this.count * 3);
    this.prev = new Float32Array(this.count * 3);
    this.rest = new Float32Array(this.count * 3);
    this.pinned = new Uint8Array(this.count);
    this.swingWeights = new Float32Array(this.count);

    this.restDy = this.spec.length / Math.max(1, this.rows - 1);
    this.constraints = [];
    this.bodyCapsules = this.spec.bodyCapsules.map((c) => ({ ...c }));

    this._timeSec = 0.0;
    this._pendulumAngleX = 0.0;
    this._pendulumAngleZ = 0.0;

    this._initGrid();
    this._initConstraints();
    // Enforce initial rest clearance outside body capsules
    this._solveBodyCollisions();
    this.prev.set(this.pos);
  }

  _normalizeLod(tier) {
    const k = String(tier || 'HIGH').trim().toUpperCase();
    if (k === 'LOW' || k === '0') return CLOTH_LOD_TIERS.LOW;
    if (k === 'MEDIUM' || k === 'STANDARD' || k === '1') return CLOTH_LOD_TIERS.MEDIUM;
    return CLOTH_LOD_TIERS.HIGH;
  }

  setLod(tier) {
    const next = this._normalizeLod(tier);
    if (next !== this.lod) {
      this.lod = next;
      // Sync prev = pos on LOD transitions to avoid velocity spikes
      this.prev.set(this.pos);
    }
    return this.lod;
  }

  _idx(c, r) {
    return r * this.cols + c;
  }

  _initGrid() {
    const { cols, rows, width, length, flareRatio, hangDirZ, offsetZ, swingWeightRange } = this.spec;
    const [minSwing, maxSwing] = swingWeightRange;

    for (let r = 0; r < rows; r += 1) {
      const v = rows > 1 ? r / (rows - 1) : 0;
      const rowWidth = width * (1.0 + (flareRatio - 1.0) * v);
      const y = -v * length;
      // Gentle drape curve outward away from back/chest
      const zDrape = offsetZ + hangDirZ * (0.025 + 0.055 * v);
      const isPinned = r < this.pinnedRows ? 1 : 0;
      const swingW = isPinned ? 0.0 : minSwing + (maxSwing - minSwing) * v;

      for (let c = 0; c < cols; c += 1) {
        const u = cols > 1 ? c / (cols - 1) - 0.5 : 0;
        const x = u * rowWidth;
        // Slight shoulder arch wrap around torso edges
        const zArch = -hangDirZ * (u * u * 0.06);
        const i = this._idx(c, r);
        const o = i * 3;
        this.rest[o] = x;
        this.rest[o + 1] = y;
        this.rest[o + 2] = zDrape + zArch;
        this.pos[o] = this.rest[o];
        this.pos[o + 1] = this.rest[o + 1];
        this.pos[o + 2] = this.rest[o + 2];
        this.prev[o] = this.rest[o];
        this.prev[o + 1] = this.rest[o + 1];
        this.prev[o + 2] = this.rest[o + 2];
        this.pinned[i] = isPinned;
        this.swingWeights[i] = swingW;
      }
    }
  }

  _addConstraint(iA, iB, stiffnessScale = 1.0) {
    const ax = this.rest[iA * 3];
    const ay = this.rest[iA * 3 + 1];
    const az = this.rest[iA * 3 + 2];
    const bx = this.rest[iB * 3];
    const by = this.rest[iB * 3 + 1];
    const bz = this.rest[iB * 3 + 2];
    const restLen = Math.hypot(bx - ax, by - ay, bz - az);
    if (restLen > 1e-6) {
      this.constraints.push({ a: iA, b: iB, restLen, stiffnessScale });
    }
  }

  _initConstraints() {
    this.constraints.length = 0;
    const { cols, rows } = this;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const cur = this._idx(c, r);
        if (c + 1 < cols) {
          this._addConstraint(cur, this._idx(c + 1, r), 1.0);
        }
        if (r + 1 < rows) {
          this._addConstraint(cur, this._idx(c, r + 1), 1.0);
        }
        // Shear diagonals preserve woven fabric structure
        if (c + 1 < cols && r + 1 < rows) {
          this._addConstraint(cur, this._idx(c + 1, r + 1), 0.55);
          this._addConstraint(this._idx(c + 1, r), this._idx(c, r + 1), 0.55);
        }
        // Vertical skip-1 bending resistance
        if (r + 2 < rows) {
          this._addConstraint(cur, this._idx(c, r + 2), 0.35);
        }
      }
    }
  }

  reset() {
    this.pos.set(this.rest);
    this._solveBodyCollisions();
    this.prev.set(this.pos);
    this._pendulumAngleX = 0.0;
    this._pendulumAngleZ = 0.0;
    return this;
  }

  /**
   * Advances the cloth simulation by `dt` seconds.
   * Safe against arbitrary dt spikes (clamped + substepped), NaN/Inf inputs,
   * sprint velocities, and high gust winds.
   */
  step(dt = 1 / 60, env = {}) {
    const rawDt = Number.isFinite(dt) && dt > 0 ? dt : 0;
    if (rawDt <= 0) return;

    // Auto LOD step-down if cameraDistanceM is supplied
    if (Number.isFinite(env.cameraDistanceM)) {
      const dist = env.cameraDistanceM;
      if (dist <= 8.0) this.setLod(CLOTH_LOD_TIERS.HIGH);
      else if (dist <= 18.0) this.setLod(CLOTH_LOD_TIERS.MEDIUM);
      else this.setLod(CLOTH_LOD_TIERS.LOW);
    }

    // Clamp extreme frame-hitch dt spikes to 50ms total and split into <=20ms substeps
    const totalDt = clamp(rawDt, 0.0, 0.05);
    const substeps = totalDt > 0.022 ? 2 : 1;
    const subDt = totalDt / substeps;

    const wind = env.windVec || env.wind || { x: 0, y: 0, z: 0 };
    const charVel = env.characterVelocity || env.velocity || { x: 0, y: 0, z: 0 };
    const angularVelY = clamp(safeNum(env.angularVelocityY, 0), -12.0, 12.0);

    const wx = clamp(safeNum(wind.x, 0), -30, 30);
    const wy = clamp(safeNum(wind.y, 0), -15, 15);
    const wz = clamp(safeNum(wind.z, 0), -30, 30);

    const cvx = clamp(safeNum(charVel.x, 0), -25, 25);
    const cvy = clamp(safeNum(charVel.y, 0), -25, 25);
    const cvz = clamp(safeNum(charVel.z, 0), -25, 25);

    for (let s = 0; s < substeps; s += 1) {
      this._timeSec += subDt;
      if (this.lod === CLOTH_LOD_TIERS.LOW) {
        this._stepRigidPendulum(subDt, wx, wz, cvx, cvz, angularVelY);
      } else if (this.lod === CLOTH_LOD_TIERS.MEDIUM) {
        this._stepMediumTwoRow(subDt, wx, wy, wz, cvx, cvy, cvz, angularVelY);
      } else {
        this._stepHighVerlet(subDt, wx, wy, wz, cvx, cvy, cvz, angularVelY);
      }
    }
  }

  _computeExternalAccel(c, r, wx, wy, wz, cvx, cvy, cvz, angularVelY) {
    const idx = this._idx(c, r);
    const sw = this.swingWeights[idx];
    const windFactor = this.spec.windScale * (0.45 + 0.55 * sw);
    const gravity = -9.81 * this.spec.gravityScale;

    // Spatial-temporal flutter wave traveling down cloth rows
    const phase = this._timeSec * 4.2 - r * 0.65 + c * 0.42;
    const windSpeed = Math.hypot(wx, wz);
    const moveSpeed = Math.hypot(cvx, cvz);
    const flutterAmp = Math.min(3.5, (0.35 + windSpeed * 0.22 + moveSpeed * 0.18) * windFactor);
    const flutterX = Math.sin(phase) * flutterAmp * 0.6;
    const flutterZ = Math.cos(phase * 1.17) * flutterAmp * 0.85;

    // Character motion produces aerodynamic drag opposite to velocity
    const dragGain = 1.65 * (0.5 + 0.5 * sw);
    const uNorm = this.cols > 1 ? c / (this.cols - 1) - 0.5 : 0;
    const turnCentrifugalZ = this.spec.hangDirZ * Math.min(6.0, Math.abs(angularVelY) * 1.15);
    const turnWhipX = -angularVelY * 0.9 * (r / Math.max(1, this.rows - 1));

    const ax = clamp(wx * windFactor * 1.6 - cvx * dragGain + flutterX + turnWhipX, -45, 45);
    const ay = clamp(gravity + wy * windFactor * 0.6 - cvy * 0.7, -35, 18);
    const az = clamp(
      wz * windFactor * 1.6 - cvz * dragGain + flutterZ + turnCentrifugalZ + uNorm * 0.15 * windSpeed,
      -45,
      45
    );
    return [ax, ay, az];
  }

  _stepHighVerlet(dt, wx, wy, wz, cvx, cvy, cvz, angularVelY) {
    const dt2 = dt * dt;
    const ret = this.velRetention;
    const maxStepDisp = 0.28;

    for (let r = 0; r < this.rows; r += 1) {
      for (let c = 0; c < this.cols; c += 1) {
        const i = this._idx(c, r);
        const o = i * 3;
        if (this.pinned[i]) {
          this.pos[o] = this.rest[o];
          this.pos[o + 1] = this.rest[o + 1];
          this.pos[o + 2] = this.rest[o + 2];
          this.prev[o] = this.rest[o];
          this.prev[o + 1] = this.rest[o + 1];
          this.prev[o + 2] = this.rest[o + 2];
          continue;
        }
        const px = this.pos[o];
        const py = this.pos[o + 1];
        const pz = this.pos[o + 2];
        const vx = clamp((px - this.prev[o]) * ret, -maxStepDisp, maxStepDisp);
        const vy = clamp((py - this.prev[o + 1]) * ret, -maxStepDisp, maxStepDisp);
        const vz = clamp((pz - this.prev[o + 2]) * ret, -maxStepDisp, maxStepDisp);

        this.prev[o] = px;
        this.prev[o + 1] = py;
        this.prev[o + 2] = pz;

        const [ax, ay, az] = this._computeExternalAccel(c, r, wx, wy, wz, cvx, cvy, cvz, angularVelY);
        this.pos[o] = px + vx + ax * dt2;
        this.pos[o + 1] = py + vy + ay * dt2;
        this.pos[o + 2] = pz + vz + az * dt2;
      }
    }

    const stiffnessBase = 0.55 + 0.40 * this.spec.stiffness;
    const iterations = 4;
    for (let iter = 0; iter < iterations; iter += 1) {
      this._relaxDistanceConstraints(stiffnessBase);
      this._enforceMaxStretchClamp();
      this._solveBodyCollisions();
    }
    this._sanitizeFinite();
  }

  _stepMediumTwoRow(dt, wx, wy, wz, cvx, cvy, cvz, angularVelY) {
    // Simplified 2-row active Verlet (mid row + bottom hem row), linear interpolation for in-between rows
    const dt2 = dt * dt;
    const ret = this.velRetention;
    const midRow = Math.max(this.pinnedRows, Math.floor((this.rows - 1) * 0.5));
    const endRow = this.rows - 1;
    const activeRows = midRow === endRow ? [endRow] : [midRow, endRow];

    // Pin top rows
    for (let r = 0; r < this.pinnedRows; r += 1) {
      for (let c = 0; c < this.cols; c += 1) {
        const o = this._idx(c, r) * 3;
        this.pos[o] = this.rest[o];
        this.pos[o + 1] = this.rest[o + 1];
        this.pos[o + 2] = this.rest[o + 2];
        this.prev[o] = this.rest[o];
        this.prev[o + 1] = this.rest[o + 1];
        this.prev[o + 2] = this.rest[o + 2];
      }
    }

    for (const r of activeRows) {
      for (let c = 0; c < this.cols; c += 1) {
        const i = this._idx(c, r);
        const o = i * 3;
        const px = this.pos[o];
        const py = this.pos[o + 1];
        const pz = this.pos[o + 2];
        const vx = clamp((px - this.prev[o]) * ret, -0.24, 0.24);
        const vy = clamp((py - this.prev[o + 1]) * ret, -0.24, 0.24);
        const vz = clamp((pz - this.prev[o + 2]) * ret, -0.24, 0.24);
        this.prev[o] = px;
        this.prev[o + 1] = py;
        this.prev[o + 2] = pz;
        const [ax, ay, az] = this._computeExternalAccel(c, r, wx, wy, wz, cvx, cvy, cvz, angularVelY);
        this.pos[o] = px + vx + ax * dt2;
        this.pos[o + 1] = py + vy + ay * dt2;
        this.pos[o + 2] = pz + vz + az * dt2;
      }
    }

    // Solve vertical & horizontal links for the 2 active rows
    const topAnchorRow = this.pinnedRows - 1;
    for (let iter = 0; iter < 2; iter += 1) {
      for (let c = 0; c < this.cols; c += 1) {
        const topIdx = this._idx(c, topAnchorRow);
        const midIdx = this._idx(c, midRow);
        const endIdx = this._idx(c, endRow);
        this._solveSingleConstraint(topIdx, midIdx, (midRow - topAnchorRow) * this.restDy, 0.9);
        if (midRow !== endRow) {
          this._solveSingleConstraint(midIdx, endIdx, (endRow - midRow) * this.restDy, 0.9);
        }
      }
      for (const r of activeRows) {
        for (let c = 0; c + 1 < this.cols; c += 1) {
          const iA = this._idx(c, r);
          const iB = this._idx(c + 1, r);
          const restW = Math.hypot(
            this.rest[iB * 3] - this.rest[iA * 3],
            this.rest[iB * 3 + 1] - this.rest[iA * 3 + 1],
            this.rest[iB * 3 + 2] - this.rest[iA * 3 + 2]
          );
          this._solveSingleConstraint(iA, iB, restW, 0.85);
        }
      }
    }

    // Interpolate intermediate rows smoothly between pinned -> midRow -> endRow
    for (let c = 0; c < this.cols; c += 1) {
      const topO = this._idx(c, topAnchorRow) * 3;
      const midO = this._idx(c, midRow) * 3;
      const endO = this._idx(c, endRow) * 3;

      for (let r = topAnchorRow + 1; r < midRow; r += 1) {
        const t = (r - topAnchorRow) / Math.max(1, midRow - topAnchorRow);
        const o = this._idx(c, r) * 3;
        this.pos[o] = this.pos[topO] + (this.pos[midO] - this.pos[topO]) * t;
        this.pos[o + 1] = this.pos[topO + 1] + (this.pos[midO + 1] - this.pos[topO + 1]) * t;
        this.pos[o + 2] = this.pos[topO + 2] + (this.pos[midO + 2] - this.pos[topO + 2]) * t;
      }
      for (let r = midRow + 1; r < endRow; r += 1) {
        const t = (r - midRow) / Math.max(1, endRow - midRow);
        const o = this._idx(c, r) * 3;
        this.pos[o] = this.pos[midO] + (this.pos[endO] - this.pos[midO]) * t;
        this.pos[o + 1] = this.pos[midO + 1] + (this.pos[endO + 1] - this.pos[midO + 1]) * t;
        this.pos[o + 2] = this.pos[midO + 2] + (this.pos[endO + 2] - this.pos[midO + 2]) * t;
      }
    }

    this._enforceMaxStretchClamp();
    this._solveBodyCollisions();
    this._sanitizeFinite();
  }

  _stepRigidPendulum(dt, wx, wz, cvx, cvz, angularVelY) {
    // Ultra-lightweight analytical rigid pendulum sway around pinned top row
    const windZ = wz * this.spec.windScale - cvz * 1.15;
    const windX = wx * this.spec.windScale - cvx * 0.9 - angularVelY * 0.45;
    const flutter = Math.sin(this._timeSec * 3.4) * 0.06 * this.spec.windScale;

    // Positive pitch swings hem toward -Z when hangDirZ < 0 (away from back)
    const targetPitch = clamp((-windZ * 0.055 + flutter) * -this.spec.hangDirZ, -0.58, 0.72);
    const targetRoll = clamp(windX * 0.045, -0.45, 0.45);
    const blend = 1.0 - Math.exp(-8.0 * dt);
    this._pendulumAngleX += (targetPitch - this._pendulumAngleX) * blend;
    this._pendulumAngleZ += (targetRoll - this._pendulumAngleZ) * blend;

    const cosX = Math.cos(this._pendulumAngleX);
    const sinX = Math.sin(this._pendulumAngleX);
    const cosZ = Math.cos(this._pendulumAngleZ);
    const sinZ = Math.sin(this._pendulumAngleZ);

    for (let r = 0; r < this.rows; r += 1) {
      for (let c = 0; c < this.cols; c += 1) {
        const i = this._idx(c, r);
        const o = i * 3;
        const rx = this.rest[o];
        const ry = this.rest[o + 1];
        const rz = this.rest[o + 2];
        if (this.pinned[i]) {
          this.pos[o] = rx;
          this.pos[o + 1] = ry;
          this.pos[o + 2] = rz;
        } else {
          // Rotate around X (pitch) then Z (roll)
          const y1 = ry * cosX - rz * sinX;
          const z1 = ry * sinX + rz * cosX;
          const x2 = rx * cosZ - y1 * sinZ;
          const y2 = rx * sinZ + y1 * cosZ;
          this.pos[o] = x2;
          this.pos[o + 1] = y2;
          this.pos[o + 2] = z1;
        }
        this.prev[o] = this.pos[o];
        this.prev[o + 1] = this.pos[o + 1];
        this.prev[o + 2] = this.pos[o + 2];
      }
    }

    this._solveBodyCollisions();
    this._sanitizeFinite();
  }

  _solveSingleConstraint(iA, iB, restLen, stiffness) {
    const aPin = this.pinned[iA] === 1;
    const bPin = this.pinned[iB] === 1;
    if (aPin && bPin) return;

    const oA = iA * 3;
    const oB = iB * 3;
    const dx = this.pos[oB] - this.pos[oA];
    const dy = this.pos[oB + 1] - this.pos[oA + 1];
    const dz = this.pos[oB + 2] - this.pos[oA + 2];
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 1e-7) return;

    const diff = ((dist - restLen) / dist) * stiffness;
    if (aPin) {
      this.pos[oB] -= dx * diff;
      this.pos[oB + 1] -= dy * diff;
      this.pos[oB + 2] -= dz * diff;
    } else if (bPin) {
      this.pos[oA] += dx * diff;
      this.pos[oA + 1] += dy * diff;
      this.pos[oA + 2] += dz * diff;
    } else {
      const half = diff * 0.5;
      this.pos[oA] += dx * half;
      this.pos[oA + 1] += dy * half;
      this.pos[oA + 2] += dz * half;
      this.pos[oB] -= dx * half;
      this.pos[oB + 1] -= dy * half;
      this.pos[oB + 2] -= dz * half;
    }
  }

  _relaxDistanceConstraints(stiffnessBase) {
    for (let k = 0; k < this.constraints.length; k += 1) {
      const con = this.constraints[k];
      this._solveSingleConstraint(con.a, con.b, con.restLen, clamp(stiffnessBase * con.stiffnessScale, 0.1, 0.98));
    }
  }

  _enforceMaxStretchClamp() {
    const maxRatio = this.spec.maxStretchRatio;
    const maxEdgeLen = this.restDy * maxRatio;

    // Top-down pass guarantees every child row stays within maxStretchRatio of its parent
    for (let r = this.pinnedRows; r < this.rows; r += 1) {
      for (let c = 0; c < this.cols; c += 1) {
        const curO = this._idx(c, r) * 3;
        const parentO = this._idx(c, r - 1) * 3;
        const dx = this.pos[curO] - this.pos[parentO];
        const dy = this.pos[curO + 1] - this.pos[parentO + 1];
        const dz = this.pos[curO + 2] - this.pos[parentO + 2];
        const d = Math.hypot(dx, dy, dz);
        if (d > maxEdgeLen && d > 1e-7) {
          const s = maxEdgeLen / d;
          this.pos[curO] = this.pos[parentO] + dx * s;
          this.pos[curO + 1] = this.pos[parentO + 1] + dy * s;
          this.pos[curO + 2] = this.pos[parentO + 2] + dz * s;
        }
      }
    }
  }

  _solveBodyCollisions() {
    if (!this.bodyCapsules.length) return;
    const margin = this.spec.capsuleSafetyMargin;
    const fallbackZ = this.spec.hangDirZ < 0 ? -1 : 1;

    for (let i = 0; i < this.count; i += 1) {
      if (this.pinned[i]) continue;
      const o = i * 3;
      let px = this.pos[o];
      let py = this.pos[o + 1];
      let pz = this.pos[o + 2];

      for (let k = 0; k < this.bodyCapsules.length; k += 1) {
        const cap = this.bodyCapsules[k];
        const abx = cap.bx - cap.ax;
        const aby = cap.by - cap.ay;
        const abz = cap.bz - cap.az;
        const abLenSq = abx * abx + aby * aby + abz * abz;
        let t = 0.0;
        if (abLenSq > 1e-8) {
          t = ((px - cap.ax) * abx + (py - cap.ay) * aby + (pz - cap.az) * abz) / abLenSq;
          t = clamp(t, 0.0, 1.0);
        }
        const cx = cap.ax + abx * t;
        const cy = cap.ay + aby * t;
        const cz = cap.az + abz * t;

        const dx = px - cx;
        const dy = py - cy;
        const dz = pz - cz;
        const dist = Math.hypot(dx, dy, dz);
        const minR = cap.radius + margin;
        if (dist < minR) {
          if (dist > 1e-6) {
            const push = minR / dist;
            px = cx + dx * push;
            py = cy + dy * push;
            pz = cz + dz * push;
          } else {
            pz = cz + fallbackZ * minR;
          }
        }
      }

      this.pos[o] = px;
      this.pos[o + 1] = py;
      this.pos[o + 2] = pz;
    }
  }

  _sanitizeFinite() {
    for (let i = 0; i < this.pos.length; i += 1) {
      if (!Number.isFinite(this.pos[i])) {
        this.pos[i] = this.rest[i];
        this.prev[i] = this.rest[i];
      }
    }
  }

  /**
   * Computes the minimum signed clearance across all non-pinned particles against
   * every body anti-clipping capsule (`>= 0` means strictly zero penetration).
   */
  measureMinCapsuleClearance() {
    if (!this.bodyCapsules.length) return Infinity;
    let minClearance = Infinity;
    for (let i = 0; i < this.count; i += 1) {
      if (this.pinned[i]) continue;
      const o = i * 3;
      const px = this.pos[o];
      const py = this.pos[o + 1];
      const pz = this.pos[o + 2];
      for (let k = 0; k < this.bodyCapsules.length; k += 1) {
        const cap = this.bodyCapsules[k];
        const abx = cap.bx - cap.ax;
        const aby = cap.by - cap.ay;
        const abz = cap.bz - cap.az;
        const abLenSq = abx * abx + aby * aby + abz * abz;
        let t = 0.0;
        if (abLenSq > 1e-8) {
          t = clamp(((px - cap.ax) * abx + (py - cap.ay) * aby + (pz - cap.az) * abz) / abLenSq, 0, 1);
        }
        const dist = Math.hypot(px - (cap.ax + abx * t), py - (cap.ay + aby * t), pz - (cap.az + abz * t));
        const clearance = dist - cap.radius;
        if (clearance < minClearance) minClearance = clearance;
      }
    }
    return minClearance;
  }

  /**
   * Counts any non-finite (NaN / Infinity) values in particle buffers.
   */
  countNonFiniteValues() {
    let bad = 0;
    for (let i = 0; i < this.pos.length; i += 1) {
      if (!Number.isFinite(this.pos[i])) bad += 1;
      if (!Number.isFinite(this.prev[i])) bad += 1;
    }
    return bad;
  }
}

/**
 * Builds a complete Route C soft cloth Three.js attachment (Mesh + SoftClothSim +
 * dual-dye vertex color trim band + LOD + disposal tracking) tagged `RENDER_DOMAINS.SOFT_CLOTH`.
 */
export function createSoftClothAttachment(spec = {}) {
  const sim = new SoftClothSim(spec);
  const { cols, rows } = sim;
  const registry = createDisposalRegistry(RENDER_DOMAINS.SOFT_CLOTH);

  const geometry = registry.trackGeometry(new THREE.BufferGeometry());
  const positions = new Float32Array(sim.pos.length);
  positions.set(sim.pos);
  const uvs = new Float32Array(sim.count * 2);
  const colors = new Float32Array(sim.count * 3);

  const cPrimary = new THREE.Color(sim.spec.colorPrimary);
  const cSecondary = new THREE.Color(sim.spec.colorSecondary);

  for (let r = 0; r < rows; r += 1) {
    const v = rows > 1 ? r / (rows - 1) : 0;
    // Match V20 micro-voxel aesthetic: stepped secondary hem trim band on final row(s)
    const isTrimBand = r === rows - 1 || r === 0;
    const shade = 1.0 - 0.14 * (r & 1);
    const col = isTrimBand ? cSecondary : cPrimary;
    for (let c = 0; c < cols; c += 1) {
      const i = r * cols + c;
      uvs[i * 2] = cols > 1 ? c / (cols - 1) : 0;
      uvs[i * 2 + 1] = v;
      colors[i * 3] = clamp(col.r * shade, 0, 1);
      colors[i * 3 + 1] = clamp(col.g * shade, 0, 1);
      colors[i * 3 + 2] = clamp(col.b * shade, 0, 1);
    }
  }

  const indices = [];
  for (let r = 0; r < rows - 1; r += 1) {
    for (let c = 0; c < cols - 1; c += 1) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      indices.push(a, d, b);
      indices.push(b, d, e);
    }
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const material = registry.trackMaterial(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: sim.spec.materialFinish.includes('satin') || sim.spec.materialFinish.includes('gloss') ? 0.52 : 0.84,
      metalness: 0.04,
      side: THREE.DoubleSide,
    })
  );

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = `SoftCloth_${sim.spec.clothZone}`;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;

  tagRenderDomain(mesh, RENDER_DOMAINS.SOFT_CLOTH, {
    metadata: {
      clothZone: sim.spec.clothZone,
      kind: sim.spec.kind,
      anchorBone: sim.spec.anchorBone,
      materialFinish: sim.spec.materialFinish,
    },
  });

  let disposed = false;

  function syncGeometry() {
    const posAttr = geometry.attributes.position;
    posAttr.array.set(sim.pos);
    posAttr.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  function update(dt, env = {}) {
    if (disposed) return;
    sim.step(dt, env);
    syncGeometry();
  }

  function setLod(tier) {
    return sim.setLod(tier);
  }

  function setColors(primaryHex, secondaryHex) {
    if (disposed) return;
    const pCol = new THREE.Color(primaryHex ?? sim.spec.colorPrimary);
    const sCol = new THREE.Color(secondaryHex ?? sim.spec.colorSecondary);
    const colAttr = geometry.attributes.color;
    for (let r = 0; r < rows; r += 1) {
      const isTrim = r === rows - 1 || r === 0;
      const shade = 1.0 - 0.14 * (r & 1);
      const col = isTrim ? sCol : pCol;
      for (let c = 0; c < cols; c += 1) {
        const i = r * cols + c;
        colAttr.array[i * 3] = clamp(col.r * shade, 0, 1);
        colAttr.array[i * 3 + 1] = clamp(col.g * shade, 0, 1);
        colAttr.array[i * 3 + 2] = clamp(col.b * shade, 0, 1);
      }
    }
    colAttr.needsUpdate = true;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (mesh.parent) {
      mesh.parent.remove(mesh);
    }
    registry.dispose();
    if (mesh.userData?.hybridDisposal) {
      mesh.userData.hybridDisposal.disposed = true;
    }
  }

  mesh.dispose = dispose;

  return {
    id: sim.spec.id,
    clothZone: sim.spec.clothZone,
    anchorBone: sim.spec.anchorBone,
    kind: sim.spec.kind,
    spec: sim.spec,
    sim,
    mesh,
    geometry,
    material,
    update,
    setLod,
    setColors,
    measureMinCapsuleClearance: () => sim.measureMinCapsuleClearance(),
    countNonFiniteValues: () => sim.countNonFiniteValues(),
    get lod() {
      return sim.lod;
    },
    get disposed() {
      return disposed;
    },
    dispose,
  };
}

/**
 * Convenience factory that instantiates one SoftClothAttachment per declared
 * `softClothZones` item inside a Round C6 wardrobe pack entry.
 */
export function createSoftClothAttachmentsForEntry(entry, overrides = {}) {
  const zones = entry?.hybridRenderHints?.softClothZones;
  if (!Array.isArray(zones) || zones.length === 0) return [];
  return zones.map((zone, idx) =>
    createSoftClothAttachment({
      ...entry,
      ...overrides,
      zoneIndex: idx,
      clothZone: zone.zoneId,
      anchorBone: zone.anchorBoneId,
      swingWeightRange: overrides.swingWeightRange ?? zone.swingWeightRange,
      stiffness: overrides.stiffness ?? zone.stiffness,
      damping: overrides.damping ?? zone.damping,
      windScale: overrides.windScale ?? zone.windResponse,
    })
  );
}
