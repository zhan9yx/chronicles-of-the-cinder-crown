#!/usr/bin/env node
/**
 * @file scripts/engineering/check-modular-snap-kit.mjs
 * Deterministic admission gate and validator for Modular Infrastructure Snap-Kit
 * (`modularKit`) sidecar metadata across all 6 civil-works families.
 *
 * Pure Node ESM, zero external dependencies.
 *
 * Modes:
 *   node scripts/engineering/check-modular-snap-kit.mjs --self-test
 *   node scripts/engineering/check-modular-snap-kit.mjs --catalog [dir]
 *   node scripts/engineering/check-modular-snap-kit.mjs --file <path>
 *   node scripts/engineering/check-modular-snap-kit.mjs --json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');

export const SCHEMA_VERSION = 1;

export const ALLOWED_FAMILIES = Object.freeze([
  'bridge',
  'arcade',
  'wall_aqueduct',
  'stair_terrace',
  'quay_pier',
  'rural_barrier',
]);

export const MACRO_FAMILIES = Object.freeze([
  'bridge',
  'arcade',
  'wall_aqueduct',
  'stair_terrace',
  'quay_pier',
]);

export const ALLOWED_JOIN_RULES = Object.freeze([
  'half_pier_symmetric',
  'left_post_mortise',
]);

export const ALLOWED_ORIGIN_MODES = Object.freeze(['bottom_center']);

export const ALLOWED_MODULE_ROLES = Object.freeze([
  'abutment_start',
  'abutment_end',
  'mid_span',
  'center_feature',
  'pier_cap',
  'pier_shaft',
  'pier_foot',
  'end_portal',
  'mid_bay',
  'corner_90',
  't_junction',
  'slope_bay',
  'gatehouse',
  'corner_bastion',
  'curtain_mid',
  'wall_stair',
  'ruin_end',
  'hillside_intake',
  'bottom_landing',
  'flight_6x3',
  'flight_4x2',
  'mid_landing',
  'top_balustrade',
  'retaining_flank',
  'shore_ramp',
  'quay_mid',
  'stair_slip',
  'bollard_crane_bay',
  'pier_deck_mid',
  't_mooring_head',
  'crane_bay',
  'end_post',
  'straight_4m',
  'straight_2m',
  'gate_opening_2m',
  'adapter',
]);

export const LINEAR_REPEATABLE_ROLES = Object.freeze([
  'mid_span',
  'center_feature',
  'mid_bay',
  'slope_bay',
  'curtain_mid',
  'gatehouse',
  'wall_stair',
  'flight_6x3',
  'flight_4x2',
  'quay_mid',
  'pier_deck_mid',
  'straight_4m',
  'straight_2m',
]);

export const PIER_SUPPORT_ROLES = Object.freeze([
  'pier_cap',
  'pier_shaft',
  'pier_foot',
]);

export const ALLOWED_SOCKET_ROLES = Object.freeze([
  'start',
  'end',
  'corner_l',
  'corner_r',
  'pier_down',
  'stair_top',
  'stair_bottom',
  'branch_mid',
]);

export const ALLOWED_HOLLOW_KINDS = Object.freeze([
  'river_or_road',
  'pedestrian_arcade',
  'gatehouse_tunnel',
  'stair_portal',
  'navigation_channel',
  'dry_aqueduct_flume',
  'gate_passage',
]);

export const STAIR_FROZEN = Object.freeze({
  riserM: 0.1875,
  treadM: 0.375,
  maxRisers: 16,
  standardFlightRunM: 6.0,
  standardFlightRiseM: 3.0,
});

export const MIN_PIER_EMBED_M = 1.5;
export const JOINT_TOL_M = 0.002;
export const DECK_Y_TOL_M = 0.001;
export const OVERHANG_TOL_M = 0.001;
export const OVERLAP_TOL_M = 0.001;
export const NORMAL_TOL = 0.002;

export const CANONICAL_PROFILES = Object.freeze({
  brg_highway_8m: { family: 'bridge', spanM: 8.0, widthM: 10.0, clearWidthM: 8.0, deckY: 3.0, pitchM: 0.0625 },
  brg_road_6m: { family: 'bridge', spanM: 6.0, widthM: 8.0, clearWidthM: 6.0, deckY: 2.5, pitchM: 0.0625 },
  brg_foot_4m: { family: 'bridge', spanM: 4.0, widthM: 3.5, clearWidthM: 2.5, deckY: 1.5, pitchM: 0.0625 },
  arc_street_4m: { family: 'arcade', spanM: 4.0, widthM: 3.5, clearWidthM: 2.5, deckY: 0.25, pitchM: 0.0625 },
  arc_civic_6m: { family: 'arcade', spanM: 6.0, widthM: 5.0, clearWidthM: 3.5, deckY: 0.25, pitchM: 0.0625 },
  wal_capital_8m: { family: 'wall_aqueduct', spanM: 8.0, widthM: 5.0, clearWidthM: 2.75, deckY: 6.0, pitchM: 0.0625 },
  wal_town_6m: { family: 'wall_aqueduct', spanM: 6.0, widthM: 4.0, clearWidthM: 2.25, deckY: 4.0, pitchM: 0.0625 },
  aqd_arch_8m: { family: 'wall_aqueduct', spanM: 8.0, widthM: 4.5, clearWidthM: 2.0, deckY: 10.0, pitchM: 0.0625 },
  str_grand_6m: { family: 'stair_terrace', spanM: 6.0, widthM: 6.0, clearWidthM: 4.75, deckY: 0.0, pitchM: 0.0625 },
  str_civic_4m: { family: 'stair_terrace', spanM: 4.0, widthM: 4.0, clearWidthM: 3.0, deckY: 0.0, pitchM: 0.0625 },
  quy_stone_6m: { family: 'quay_pier', spanM: 6.0, widthM: 6.0, clearWidthM: 5.0, deckY: 2.0, pitchM: 0.0625 },
  quy_pier_4m: { family: 'quay_pier', spanM: 4.0, widthM: 4.0, clearWidthM: 3.25, deckY: 1.5, pitchM: 0.0625 },
  fnc_rural_4m: { family: 'rural_barrier', spanM: 4.0, widthM: 0.75, clearWidthM: 0.0, deckY: 0.0, pitchM: 0.03125 },
  fnc_rural_2m: { family: 'rural_barrier', spanM: 2.0, widthM: 0.75, clearWidthM: 0.0, deckY: 0.0, pitchM: 0.03125 },
});

const ID_RE = /^[a-z][a-z0-9_]{1,95}$/;
const KIT_ID_RE = /^kit_[a-z][a-z0-9_]{2,79}$/;

function isFiniteNumber(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

function isVec3(v) {
  return Array.isArray(v) && v.length === 3 && v.every(isFiniteNumber);
}

function vecLen(v) {
  return Math.hypot(v[0], v[1], v[2]);
}

function vecDot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function isExactMultiple(value, step, tol = 1e-5) {
  if (!isFiniteNumber(value) || !isFiniteNumber(step) || step <= 0) return false;
  const q = value / step;
  return Math.abs(q - Math.round(q)) <= tol;
}

function aabbInteriorOverlap(a, b) {
  const ox = Math.min(a.max[0], b.max[0]) - Math.max(a.min[0], b.min[0]);
  const oy = Math.min(a.max[1], b.max[1]) - Math.max(a.min[1], b.min[1]);
  const oz = Math.min(a.max[2], b.max[2]) - Math.max(a.min[2], b.min[2]);
  if (ox > OVERLAP_TOL_M && oy > OVERLAP_TOL_M && oz > OVERLAP_TOL_M) {
    return { overlaps: true, ox, oy, oz };
  }
  return { overlaps: false, ox, oy, oz };
}

function validateAabbBox(box, listName, index, errors, entryLabel) {
  if (!box || typeof box !== 'object' || Array.isArray(box)) {
    errors.push(`${entryLabel}: ${listName}[${index}] must be an object`);
    return false;
  }
  if (typeof box.id !== 'string' || !ID_RE.test(box.id)) {
    errors.push(`${entryLabel}: ${listName}[${index}].id is missing or invalid`);
  }
  if (!isVec3(box.min) || !isVec3(box.max)) {
    errors.push(`${entryLabel}: ${listName}[${index}] must have numeric vec3 min and max`);
    return false;
  }
  for (let axis = 0; axis < 3; axis += 1) {
    if (box.min[axis] >= box.max[axis] - 1e-6) {
      errors.push(`${entryLabel}: ${listName}[${index}] (${box.id || index}) has degenerate axis ${axis} (min >= max)`);
      return false;
    }
  }
  return true;
}

/**
 * Validate one modularKit sidecar descriptor against MODULAR_SNAP_KIT_SPEC.
 * @param {object} mk - The modularKit object
 * @param {object} [context] - Optional context: { entryId, boundsM }
 * @returns {{ ok: boolean, errors: string[], warnings: string[] }}
 */
export function validateModularKitPiece(mk, context = {}) {
  const errors = [];
  const warnings = [];
  const label = context.entryId || (mk && mk.kitId && mk.role ? `${mk.kitId}:${mk.role}` : 'modularKit');

  if (!mk || typeof mk !== 'object' || Array.isArray(mk)) {
    return { ok: false, errors: [`${label}: modularKit must be a plain object`], warnings };
  }

  if (mk.schemaVersion !== SCHEMA_VERSION) {
    errors.push(`${label}: schemaVersion must equal ${SCHEMA_VERSION} (got ${mk.schemaVersion})`);
  }
  if (!ALLOWED_FAMILIES.includes(mk.family)) {
    errors.push(`${label}: invalid family '${mk.family}'`);
  }
  if (typeof mk.kitId !== 'string' || !KIT_ID_RE.test(mk.kitId)) {
    errors.push(`${label}: kitId '${mk.kitId}' must match /^kit_[a-z][a-z0-9_]{2,79}$/`);
  }
  if (typeof mk.cultureId !== 'string' || !ID_RE.test(mk.cultureId)) {
    errors.push(`${label}: cultureId '${mk.cultureId}' is invalid`);
  }
  if (!ALLOWED_MODULE_ROLES.includes(mk.role)) {
    errors.push(`${label}: invalid role '${mk.role}'`);
  }
  if (typeof mk.profileId !== 'string' || !ID_RE.test(mk.profileId)) {
    errors.push(`${label}: profileId '${mk.profileId}' is invalid`);
  }
  if (!ALLOWED_ORIGIN_MODES.includes(mk.originMode)) {
    errors.push(`${label}: originMode must be 'bottom_center' (got '${mk.originMode}')`);
  }

  // Voxel pitch lock & joinRule lock by family
  const isMacro = MACRO_FAMILIES.includes(mk.family);
  if (isMacro) {
    if (mk.voxelPitchM !== 0.0625) {
      errors.push(`${label}: macro family '${mk.family}' requires voxelPitchM === 0.0625 (got ${mk.voxelPitchM})`);
    }
    if (mk.joinRule !== 'half_pier_symmetric') {
      errors.push(`${label}: macro family '${mk.family}' requires joinRule === 'half_pier_symmetric' (got '${mk.joinRule}')`);
    }
  } else if (mk.family === 'rural_barrier') {
    if (mk.voxelPitchM !== 0.03125 && mk.voxelPitchM !== 0.0625) {
      errors.push(`${label}: rural_barrier requires voxelPitchM in [0.03125, 0.0625] (got ${mk.voxelPitchM})`);
    }
    if (mk.joinRule !== 'left_post_mortise') {
      errors.push(`${label}: rural_barrier requires joinRule === 'left_post_mortise' (got '${mk.joinRule}')`);
    }
  } else if (!ALLOWED_JOIN_RULES.includes(mk.joinRule)) {
    errors.push(`${label}: invalid joinRule '${mk.joinRule}'`);
  }

  // Span, width, deckY, and exact voxel integer grid checks
  if (!isFiniteNumber(mk.spanM) || mk.spanM <= 0 || mk.spanM > 64) {
    errors.push(`${label}: spanM must be in (0, 64] (got ${mk.spanM})`);
  }
  if (!isFiniteNumber(mk.widthM) || mk.widthM <= 0 || mk.widthM > 64) {
    errors.push(`${label}: widthM must be in (0, 64] (got ${mk.widthM})`);
  }
  if (!isFiniteNumber(mk.deckY) || mk.deckY < 0 || mk.deckY > 64) {
    errors.push(`${label}: deckY must be in [0, 64] (got ${mk.deckY})`);
  }

  const isLinearRepeatable = LINEAR_REPEATABLE_ROLES.includes(mk.role);
  const isPierSupport = PIER_SUPPORT_ROLES.includes(mk.role);

  if (isFiniteNumber(mk.voxelPitchM) && mk.voxelPitchM > 0) {
    if (isFiniteNumber(mk.spanM) && !isExactMultiple(mk.spanM, mk.voxelPitchM, 1e-4)) {
      errors.push(`${label}: spanM=${mk.spanM} is not an exact integer multiple of voxelPitchM=${mk.voxelPitchM}`);
    }
    if (isFiniteNumber(mk.widthM) && !isExactMultiple(mk.widthM, mk.voxelPitchM, 1e-4)) {
      errors.push(`${label}: widthM=${mk.widthM} is not an exact integer multiple of voxelPitchM=${mk.voxelPitchM}`);
    }
  }

  if (isLinearRepeatable && isFiniteNumber(mk.spanM)) {
    if (!isExactMultiple(mk.spanM, 2.0, 1e-5)) {
      errors.push(`${label}: repeatable linear role '${mk.role}' requires spanM to be an exact multiple of 2.0m (got ${mk.spanM})`);
    }
  }

  // Optional live boundsM check against catalog bounding box
  if (Array.isArray(context.boundsM) && context.boundsM.length === 3 && context.boundsM.every(isFiniteNumber)) {
    if (isLinearRepeatable && Math.abs(context.boundsM[0] - mk.spanM) > JOINT_TOL_M) {
      errors.push(
        `${label}: boundsM[0]=${context.boundsM[0]}m disagrees with declared spanM=${mk.spanM}m (exceeds ${JOINT_TOL_M}m tolerance)`
      );
    }
  }

  // Snap sockets validation
  if (!Array.isArray(mk.snapSockets) || mk.snapSockets.length === 0) {
    errors.push(`${label}: snapSockets must be a non-empty array`);
  }
  const sockets = Array.isArray(mk.snapSockets) ? mk.snapSockets : [];
  const socketIds = new Set();
  let hasPierDown = false;
  let hasStart = false;
  let hasEnd = false;
  const halfSpan = isFiniteNumber(mk.spanM) ? mk.spanM * 0.5 : 0;

  for (let i = 0; i < sockets.length; i += 1) {
    const s = sockets[i];
    if (!s || typeof s !== 'object' || Array.isArray(s)) {
      errors.push(`${label}: snapSockets[${i}] must be an object`);
      continue;
    }
    if (typeof s.id !== 'string' || !ID_RE.test(s.id)) {
      errors.push(`${label}: snapSockets[${i}].id is missing or invalid`);
    } else if (socketIds.has(s.id)) {
      errors.push(`${label}: duplicate snapSocket id '${s.id}'`);
    } else {
      socketIds.add(s.id);
    }

    if (!ALLOWED_SOCKET_ROLES.includes(s.role)) {
      errors.push(`${label}: snapSockets[${i}] (${s.id}) has invalid role '${s.role}'`);
    }
    if (!isVec3(s.pos)) {
      errors.push(`${label}: snapSockets[${i}] (${s.id}) pos must be vec3`);
    }
    if (!isVec3(s.normal)) {
      errors.push(`${label}: snapSockets[${i}] (${s.id}) normal must be vec3`);
    } else {
      const nLen = vecLen(s.normal);
      if (Math.abs(nLen - 1.0) > NORMAL_TOL) {
        errors.push(`${label}: snapSockets[${i}] (${s.id}) normal must be unit length (got ${nLen.toFixed(4)})`);
      }
    }
    if (!isVec3(s.up)) {
      errors.push(`${label}: snapSockets[${i}] (${s.id}) up must be vec3`);
    } else {
      const uLen = vecLen(s.up);
      if (Math.abs(uLen - 1.0) > NORMAL_TOL) {
        errors.push(`${label}: snapSockets[${i}] (${s.id}) up must be unit length (got ${uLen.toFixed(4)})`);
      }
    }
    if (isVec3(s.normal) && isVec3(s.up)) {
      const dot = Math.abs(vecDot(s.normal, s.up));
      if (dot > NORMAL_TOL) {
        errors.push(`${label}: snapSockets[${i}] (${s.id}) normal and up must be orthogonal (|dot|=${dot.toFixed(4)})`);
      }
    }
    if (typeof s.profileId !== 'string' || !ID_RE.test(s.profileId)) {
      errors.push(`${label}: snapSockets[${i}] (${s.id}) profileId is invalid`);
    }
    if (!isFiniteNumber(s.deckY)) {
      errors.push(`${label}: snapSockets[${i}] (${s.id}) deckY must be a finite number`);
    }

    if (s.role === 'start') {
      hasStart = true;
      if (isVec3(s.pos) && isFiniteNumber(mk.spanM) && Math.abs(s.pos[0] + halfSpan) > OVERHANG_TOL_M) {
        errors.push(`${label}: start socket '${s.id}' must sit at x=-spanM/2 (${-halfSpan}), got ${s.pos[0]}`);
      }
      if (isVec3(s.normal) && vecDot(s.normal, [-1, 0, 0]) < 1.0 - NORMAL_TOL) {
        errors.push(`${label}: start socket '${s.id}' normal must be [-1, 0, 0]`);
      }
    } else if (s.role === 'end') {
      hasEnd = true;
      if (isVec3(s.pos) && isFiniteNumber(mk.spanM) && Math.abs(s.pos[0] - halfSpan) > OVERHANG_TOL_M) {
        errors.push(`${label}: end socket '${s.id}' must sit at x=+spanM/2 (${halfSpan}), got ${s.pos[0]}`);
      }
      if (isVec3(s.normal) && vecDot(s.normal, [1, 0, 0]) < 1.0 - NORMAL_TOL) {
        errors.push(`${label}: end socket '${s.id}' normal must be [1, 0, 0]`);
      }
    } else if (s.role === 'pier_down') {
      hasPierDown = true;
      if (isVec3(s.normal) && vecDot(s.normal, [0, -1, 0]) < 1.0 - NORMAL_TOL) {
        errors.push(`${label}: pier_down socket '${s.id}' normal must be [0, -1, 0]`);
      }
      const embed = s.minEmbedM === undefined ? MIN_PIER_EMBED_M : s.minEmbedM;
      if (!isFiniteNumber(embed) || embed < MIN_PIER_EMBED_M) {
        errors.push(`${label}: pier_down socket '${s.id}' minEmbedM must be >= ${MIN_PIER_EMBED_M}m (got ${embed})`);
      }
    } else if (s.role === 'corner_l') {
      if (isVec3(s.normal) && vecDot(s.normal, [0, 0, -1]) < 1.0 - NORMAL_TOL) {
        errors.push(`${label}: corner_l socket '${s.id}' normal must be [0, 0, -1]`);
      }
    } else if (s.role === 'corner_r') {
      if (isVec3(s.normal) && vecDot(s.normal, [0, 0, 1]) < 1.0 - NORMAL_TOL) {
        errors.push(`${label}: corner_r socket '${s.id}' normal must be [0, 0, 1]`);
      }
    }
  }

  if (isLinearRepeatable && (!hasStart || !hasEnd)) {
    const isStairFlight = mk.role === 'flight_6x3' || mk.role === 'flight_4x2';
    const hasStairSockets =
      sockets.some((s) => s.role === 'stair_bottom') && sockets.some((s) => s.role === 'stair_top');
    if (!(isStairFlight && hasStairSockets)) {
      errors.push(`${label}: repeatable linear role '${mk.role}' must declare both 'start' and 'end' sockets`);
    }
  }

  // Pier extender contract when piece has pier_down sockets
  if (hasPierDown && !isPierSupport) {
    if (typeof mk.pierExtenderId !== 'string' || !ID_RE.test(mk.pierExtenderId)) {
      errors.push(`${label}: pieces with pier_down sockets must declare a valid pierExtenderId`);
    }
    const stepM = mk.pierStepM === undefined ? 4.0 : mk.pierStepM;
    if (!isFiniteNumber(stepM) || stepM <= 0 || stepM > 16) {
      errors.push(`${label}: pierStepM must be in (0, 16] (got ${mk.pierStepM})`);
    } else if (isFiniteNumber(mk.voxelPitchM) && !isExactMultiple(stepM, mk.voxelPitchM, 1e-4)) {
      errors.push(`${label}: pierStepM=${stepM} must be an integer multiple of voxelPitchM=${mk.voxelPitchM}`);
    }
  }

  // Stair contract validation
  if (mk.stairSpec !== undefined || mk.role === 'flight_6x3' || mk.role === 'flight_4x2') {
    const st = mk.stairSpec;
    if (!st || typeof st !== 'object') {
      errors.push(`${label}: stair flight role '${mk.role}' must provide stairSpec`);
    } else {
      if (!isFiniteNumber(st.riserM) || Math.abs(st.riserM - STAIR_FROZEN.riserM) > 1e-5) {
        errors.push(`${label}: stairSpec.riserM must equal ${STAIR_FROZEN.riserM}m (got ${st.riserM})`);
      }
      if (!isFiniteNumber(st.treadM) || Math.abs(st.treadM - STAIR_FROZEN.treadM) > 1e-5) {
        errors.push(`${label}: stairSpec.treadM must equal ${STAIR_FROZEN.treadM}m (got ${st.treadM})`);
      }
      if (!Number.isInteger(st.riserCount) || st.riserCount < 1 || st.riserCount > STAIR_FROZEN.maxRisers) {
        errors.push(`${label}: stairSpec.riserCount must be integer 1..${STAIR_FROZEN.maxRisers} (got ${st.riserCount})`);
      } else {
        const expRise = st.riserCount * STAIR_FROZEN.riserM;
        const expRun = st.riserCount * STAIR_FROZEN.treadM;
        if (!isFiniteNumber(st.riseM) || Math.abs(st.riseM - expRise) > JOINT_TOL_M) {
          errors.push(`${label}: stairSpec.riseM=${st.riseM} must match riserCount*0.1875=${expRise}`);
        }
        if (!isFiniteNumber(st.runM) || Math.abs(st.runM - expRun) > JOINT_TOL_M) {
          errors.push(`${label}: stairSpec.runM=${st.runM} must match riserCount*0.375=${expRun}`);
        }
      }
    }
  }

  // Walkable surfaces, solid colliders, hollow clearances
  const walkable = Array.isArray(mk.walkableSurfaces) ? mk.walkableSurfaces : null;
  const solids = Array.isArray(mk.solidColliders) ? mk.solidColliders : null;
  const hollows = Array.isArray(mk.hollowClearances) ? mk.hollowClearances : null;

  if (!walkable) errors.push(`${label}: walkableSurfaces must be an array`);
  if (!solids) errors.push(`${label}: solidColliders must be an array`);
  if (!hollows) errors.push(`${label}: hollowClearances must be an array`);

  const validWalkable = [];
  if (walkable) {
    for (let i = 0; i < walkable.length; i += 1) {
      const w = walkable[i];
      if (validateAabbBox(w, 'walkableSurfaces', i, errors, label)) {
        validWalkable.push(w);
        if (typeof w.surfaceKind !== 'string' || !ID_RE.test(w.surfaceKind)) {
          errors.push(`${label}: walkableSurfaces[${i}].surfaceKind is invalid`);
        }
        if (isLinearRepeatable && isFiniteNumber(mk.spanM)) {
          if (w.min[0] < -halfSpan - OVERHANG_TOL_M || w.max[0] > halfSpan + OVERHANG_TOL_M) {
            errors.push(
              `${label}: walkableSurface '${w.id}' overhangs [-spanM/2, +spanM/2] ([${w.min[0]}, ${w.max[0]}] vs [${-halfSpan}, ${halfSpan}])`
            );
          }
        }
      }
    }
  }

  const validSolids = [];
  if (solids) {
    for (let i = 0; i < solids.length; i += 1) {
      const c = solids[i];
      if (validateAabbBox(c, 'solidColliders', i, errors, label)) {
        validSolids.push(c);
        if (isLinearRepeatable && isFiniteNumber(mk.spanM)) {
          if (c.min[0] < -halfSpan - OVERHANG_TOL_M || c.max[0] > halfSpan + OVERHANG_TOL_M) {
            errors.push(
              `${label}: solidCollider '${c.id}' overhangs [-spanM/2, +spanM/2] ([${c.min[0]}, ${c.max[0]}] vs [${-halfSpan}, ${halfSpan}])`
            );
          }
        }
      }
    }
  }

  const validHollows = [];
  if (hollows) {
    for (let i = 0; i < hollows.length; i += 1) {
      const h = hollows[i];
      if (validateAabbBox(h, 'hollowClearances', i, errors, label)) {
        validHollows.push(h);
        if (!ALLOWED_HOLLOW_KINDS.includes(h.kind)) {
          errors.push(`${label}: hollowClearances[${i}] (${h.id}) has invalid kind '${h.kind}'`);
        }
      }
    }
  }

  // Strictly forbid ANY collider or walkable surface overlapping ANY hollow clearance interior!
  for (const h of validHollows) {
    for (const c of validSolids) {
      const ov = aabbInteriorOverlap(c, h);
      if (ov.overlaps) {
        errors.push(
          `${label}: solidCollider '${c.id}' intrudes into hollowClearance '${h.id}' (overlap=${ov.ox.toFixed(3)}x${ov.oy.toFixed(3)}x${ov.oz.toFixed(3)}m)`
        );
      }
    }
    for (const w of validWalkable) {
      const ov = aabbInteriorOverlap(w, h);
      if (ov.overlaps) {
        errors.push(
          `${label}: walkableSurface '${w.id}' intrudes into hollowClearance '${h.id}' (overlap=${ov.ox.toFixed(3)}x${ov.oy.toFixed(3)}x${ov.oz.toFixed(3)}m)`
        );
      }
    }
  }

  // Verify flat walkable deck top alignment with deckY (non-sloped, non-stair pieces)
  const isSloped = mk.role === 'slope_bay' || mk.role === 'flight_6x3' || mk.role === 'flight_4x2' || mk.role === 'wall_stair' || mk.role === 'shore_ramp' || mk.role === 'stair_slip';
  if (!isSloped && validWalkable.length > 0 && isFiniteNumber(mk.deckY)) {
    const anyMatchesDeck = validWalkable.some((w) => Math.abs(w.max[1] - mk.deckY) <= 0.005);
    if (!anyMatchesDeck) {
      errors.push(`${label}: none of walkableSurfaces[].max[1] aligns with deckY=${mk.deckY}m (tolerance 0.005m)`);
    }
  }

  return { ok: errors.length === 0, errors, warnings };
}

/**
 * Validate cross-piece snap compatibility across a set of modularKit descriptors.
 * @param {Array<object>} pieces - Array of { entryId?, modularKit, boundsM? } or raw modularKit objects
 * @param {object} [opts] - { strictPierRefs?: boolean }
 * @returns {{ ok: boolean, pieceCount: number, kitIds: string[], errors: string[], warnings: string[] }}
 */
export function validateModularKitSet(pieces, opts = {}) {
  const errors = [];
  const warnings = [];
  if (!Array.isArray(pieces) || pieces.length === 0) {
    return { ok: false, pieceCount: 0, kitIds: [], errors: ['pieces must be a non-empty array'], warnings };
  }

  const normalized = pieces.map((item, idx) => {
    const mk = item && item.modularKit ? item.modularKit : item;
    const entryId = (item && (item.entryId || item.id)) || `${mk?.kitId || 'kit'}_${mk?.role || idx}`;
    const boundsM = item && item.boundsM ? item.boundsM : undefined;
    return { entryId, mk, boundsM };
  });

  const byEntryId = new Map();
  const byKit = new Map();

  for (const rec of normalized) {
    byEntryId.set(rec.entryId, rec);
    const res = validateModularKitPiece(rec.mk, { entryId: rec.entryId, boundsM: rec.boundsM });
    errors.push(...res.errors);
    warnings.push(...res.warnings);
    if (rec.mk && typeof rec.mk.kitId === 'string') {
      if (!byKit.has(rec.mk.kitId)) byKit.set(rec.mk.kitId, []);
      byKit.get(rec.mk.kitId).push(rec);
    }
  }

  // Cross-piece compatibility per kitId
  for (const [kitId, kitRecs] of byKit.entries()) {
    const families = new Set(kitRecs.map((r) => r.mk.family));
    const pitches = new Set(kitRecs.map((r) => r.mk.voxelPitchM));
    const joinRules = new Set(kitRecs.map((r) => r.mk.joinRule));

    if (families.size > 1) {
      errors.push(`${kitId}: mixed families within single kit (${[...families].join(', ')})`);
    }
    if (pitches.size > 1) {
      errors.push(`${kitId}: mixed voxelPitchM within single kit (${[...pitches].join(', ')})`);
    }
    if (joinRules.size > 1) {
      errors.push(`${kitId}: mixed joinRule within single kit (${[...joinRules].join(', ')})`);
    }

    // Check socket-to-socket deckY parity for shared profileId within kit
    const profileDeckY = new Map();
    for (const rec of kitRecs) {
      const sockets = Array.isArray(rec.mk.snapSockets) ? rec.mk.snapSockets : [];
      for (const s of sockets) {
        if (!s || s.role === 'pier_down' || s.role === 'stair_top' || s.role === 'stair_bottom') continue;
        if (rec.mk.role === 'slope_bay' || rec.mk.role === 'wall_stair') continue;
        if (!profileDeckY.has(s.profileId)) {
          profileDeckY.set(s.profileId, { deckY: s.deckY, from: `${rec.entryId}.${s.id}` });
        } else {
          const ref = profileDeckY.get(s.profileId);
          if (Math.abs(s.deckY - ref.deckY) > DECK_Y_TOL_M) {
            errors.push(
              `${kitId}: profile '${s.profileId}' deckY mismatch between ${ref.from} (${ref.deckY}m) and ${rec.entryId}.${s.id} (${s.deckY}m)`
            );
          }
        }
      }

      // Verify pier references if strictPierRefs enabled
      if (opts.strictPierRefs) {
        if (rec.mk.pierExtenderId && !byEntryId.has(rec.mk.pierExtenderId)) {
          errors.push(`${kitId}: ${rec.entryId} references missing pierExtenderId '${rec.mk.pierExtenderId}'`);
        }
        if (rec.mk.pierFootId && !byEntryId.has(rec.mk.pierFootId)) {
          errors.push(`${kitId}: ${rec.entryId} references missing pierFootId '${rec.mk.pierFootId}'`);
        }
      }
    }
  }

  return {
    ok: errors.length === 0,
    pieceCount: normalized.length,
    kitIds: [...byKit.keys()].sort(),
    errors,
    warnings,
  };
}

/**
 * Build deterministic canonical reference fixtures covering all 6 families for self-test and unit tests.
 */
export function buildReferenceFixtures() {
  const bridgeMid = {
    entryId: 'mod_brg_greyharbor_arch_8m',
    boundsM: [8.0, 4.125, 10.0],
    modularKit: {
      schemaVersion: 1,
      family: 'bridge',
      kitId: 'kit_greyharbor_stone_bridge',
      cultureId: 'greyharbor',
      role: 'mid_span',
      profileId: 'brg_highway_8m',
      spanM: 8.0,
      widthM: 10.0,
      voxelPitchM: 0.0625,
      originMode: 'bottom_center',
      joinRule: 'half_pier_symmetric',
      deckY: 3.0,
      clearWidthM: 8.0,
      clearHeadroomM: 4.5,
      pierExtenderId: 'mod_brg_greyharbor_pier_shaft_4m',
      pierFootId: 'mod_brg_greyharbor_pier_foot',
      pierStepM: 4.0,
      snapSockets: [
        { id: 'sock_start', role: 'start', pos: [-4.0, 3.0, 0.0], normal: [-1, 0, 0], up: [0, 1, 0], profileId: 'brg_highway_8m', deckY: 3.0, clearWidthM: 8.0 },
        { id: 'sock_end', role: 'end', pos: [4.0, 3.0, 0.0], normal: [1, 0, 0], up: [0, 1, 0], profileId: 'brg_highway_8m', deckY: 3.0, clearWidthM: 8.0 },
        { id: 'sock_pier_w', role: 'pier_down', pos: [-4.0, 0.0, 0.0], normal: [0, -1, 0], up: [1, 0, 0], profileId: 'pier_cutwater_stone_2m', deckY: 0.0, clearWidthM: 2.0, minEmbedM: 1.5 },
        { id: 'sock_pier_e', role: 'pier_down', pos: [4.0, 0.0, 0.0], normal: [0, -1, 0], up: [1, 0, 0], profileId: 'pier_cutwater_stone_2m', deckY: 0.0, clearWidthM: 2.0, minEmbedM: 1.5 },
      ],
      walkableSurfaces: [
        { id: 'roadway_deck', min: [-4.0, 2.375, -4.0], max: [4.0, 3.0, 4.0], surfaceKind: 'bridge_deck_masonry' },
      ],
      solidColliders: [
        { id: 'parapet_n', min: [-4.0, 3.0, -5.0], max: [4.0, 4.125, -4.0] },
        { id: 'parapet_s', min: [-4.0, 3.0, 4.0], max: [4.0, 4.125, 5.0] },
        { id: 'pier_half_w', min: [-4.0, 0.0, -5.0], max: [-3.0, 2.375, 5.0] },
        { id: 'pier_half_e', min: [3.0, 0.0, -5.0], max: [4.0, 2.375, 5.0] },
      ],
      hollowClearances: [
        { id: 'arch_underpass', min: [-3.0, 0.0, -5.0], max: [3.0, 2.375, 5.0], kind: 'river_or_road' },
      ],
    },
  };

  const bridgePierShaft = {
    entryId: 'mod_brg_greyharbor_pier_shaft_4m',
    boundsM: [2.0, 4.0, 10.0],
    modularKit: {
      schemaVersion: 1,
      family: 'bridge',
      kitId: 'kit_greyharbor_stone_bridge',
      cultureId: 'greyharbor',
      role: 'pier_shaft',
      profileId: 'pier_cutwater_stone_2m',
      spanM: 2.0,
      widthM: 10.0,
      heightM: 4.0,
      voxelPitchM: 0.0625,
      originMode: 'bottom_center',
      joinRule: 'half_pier_symmetric',
      deckY: 0.0,
      pierStepM: 4.0,
      snapSockets: [
        { id: 'sock_pier_down', role: 'pier_down', pos: [0.0, 0.0, 0.0], normal: [0, -1, 0], up: [1, 0, 0], profileId: 'pier_cutwater_stone_2m', deckY: 0.0, minEmbedM: 1.5 },
      ],
      walkableSurfaces: [],
      solidColliders: [
        { id: 'shaft_core', min: [-1.0, 0.0, -5.0], max: [1.0, 4.0, 5.0] },
      ],
      hollowClearances: [],
    },
  };

  const bridgePierFoot = {
    entryId: 'mod_brg_greyharbor_pier_foot',
    boundsM: [2.5, 1.5, 10.5],
    modularKit: {
      schemaVersion: 1,
      family: 'bridge',
      kitId: 'kit_greyharbor_stone_bridge',
      cultureId: 'greyharbor',
      role: 'pier_foot',
      profileId: 'pier_cutwater_stone_2m',
      spanM: 2.5,
      widthM: 10.5,
      heightM: 1.5,
      voxelPitchM: 0.0625,
      originMode: 'bottom_center',
      joinRule: 'half_pier_symmetric',
      deckY: 0.0,
      snapSockets: [
        { id: 'sock_pier_down', role: 'pier_down', pos: [0.0, 0.0, 0.0], normal: [0, -1, 0], up: [1, 0, 0], profileId: 'pier_cutwater_stone_2m', deckY: 0.0, minEmbedM: 1.5 },
      ],
      walkableSurfaces: [],
      solidColliders: [
        { id: 'foot_plinth', min: [-1.25, 0.0, -5.25], max: [1.25, 1.5, 5.25] },
      ],
      hollowClearances: [],
    },
  };

  const arcadeBay = {
    entryId: 'mod_arc_greyharbor_bay_4m',
    boundsM: [4.0, 5.5, 3.5],
    modularKit: {
      schemaVersion: 1,
      family: 'arcade',
      kitId: 'kit_greyharbor_street_arcade',
      cultureId: 'greyharbor',
      role: 'mid_bay',
      profileId: 'arc_street_4m',
      spanM: 4.0,
      widthM: 3.5,
      voxelPitchM: 0.0625,
      originMode: 'bottom_center',
      joinRule: 'half_pier_symmetric',
      deckY: 0.25,
      clearWidthM: 2.5,
      clearHeadroomM: 3.5,
      snapSockets: [
        { id: 'sock_start', role: 'start', pos: [-2.0, 0.25, 0.0], normal: [-1, 0, 0], up: [0, 1, 0], profileId: 'arc_street_4m', deckY: 0.25, clearWidthM: 2.5 },
        { id: 'sock_end', role: 'end', pos: [2.0, 0.25, 0.0], normal: [1, 0, 0], up: [0, 1, 0], profileId: 'arc_street_4m', deckY: 0.25, clearWidthM: 2.5 },
      ],
      walkableSurfaces: [
        { id: 'arcade_floor', min: [-2.0, 0.0, -1.75], max: [2.0, 0.25, 1.75], surfaceKind: 'sidewalk_flagstone' },
      ],
      solidColliders: [
        { id: 'roof_vault', min: [-2.0, 3.75, -1.75], max: [2.0, 5.5, 1.75] },
        { id: 'col_nw', min: [-2.0, 0.25, -1.75], max: [-1.625, 3.75, -1.25] },
        { id: 'col_ne', min: [1.625, 0.25, -1.75], max: [2.0, 3.75, -1.25] },
        { id: 'col_sw', min: [-2.0, 0.25, 1.25], max: [-1.625, 3.75, 1.75] },
        { id: 'col_se', min: [1.625, 0.25, 1.25], max: [2.0, 3.75, 1.75] },
      ],
      hollowClearances: [
        { id: 'walkway_tunnel', min: [-2.0, 0.25, -1.25], max: [2.0, 3.75, 1.25], kind: 'pedestrian_arcade' },
      ],
    },
  };

  const wallGatehouse = {
    entryId: 'mod_wal_greyharbor_gatehouse_12m',
    boundsM: [12.0, 8.5, 5.0],
    modularKit: {
      schemaVersion: 1,
      family: 'wall_aqueduct',
      kitId: 'kit_greyharbor_curtain_wall',
      cultureId: 'greyharbor',
      role: 'gatehouse',
      profileId: 'wal_capital_8m',
      spanM: 12.0,
      widthM: 5.0,
      voxelPitchM: 0.0625,
      originMode: 'bottom_center',
      joinRule: 'half_pier_symmetric',
      deckY: 6.0,
      clearWidthM: 2.75,
      clearHeadroomM: 4.5,
      pierExtenderId: 'mod_wal_greyharbor_skirt_4m',
      pierFootId: 'mod_wal_greyharbor_skirt_foot',
      pierStepM: 4.0,
      snapSockets: [
        { id: 'sock_start', role: 'start', pos: [-6.0, 6.0, 0.0], normal: [-1, 0, 0], up: [0, 1, 0], profileId: 'wal_capital_8m', deckY: 6.0, clearWidthM: 2.75 },
        { id: 'sock_end', role: 'end', pos: [6.0, 6.0, 0.0], normal: [1, 0, 0], up: [0, 1, 0], profileId: 'wal_capital_8m', deckY: 6.0, clearWidthM: 2.75 },
        { id: 'sock_pier_c', role: 'pier_down', pos: [0.0, 0.0, 0.0], normal: [0, -1, 0], up: [1, 0, 0], profileId: 'pier_wall_skirt_4m', deckY: 0.0, minEmbedM: 1.5 },
      ],
      walkableSurfaces: [
        { id: 'rampart_walk', min: [-6.0, 5.25, -1.375], max: [6.0, 6.0, 1.375], surfaceKind: 'ashlar_ceremonial' },
      ],
      solidColliders: [
        { id: 'tower_w', min: [-6.0, 0.0, -2.5], max: [-2.25, 5.25, 2.5] },
        { id: 'tower_e', min: [2.25, 0.0, -2.5], max: [6.0, 5.25, 2.5] },
        { id: 'merlon_n', min: [-6.0, 6.0, -2.5], max: [6.0, 7.5, -1.375] },
        { id: 'merlon_s', min: [-6.0, 6.0, 1.375], max: [6.0, 7.5, 2.5] },
      ],
      hollowClearances: [
        { id: 'sallyport_tunnel', min: [-2.25, 0.0, -2.5], max: [2.25, 4.75, 2.5], kind: 'gatehouse_tunnel' },
      ],
    },
  };

  const stairFlight = {
    entryId: 'mod_str_greyharbor_flight_6x3',
    boundsM: [6.0, 4.125, 6.0],
    modularKit: {
      schemaVersion: 1,
      family: 'stair_terrace',
      kitId: 'kit_greyharbor_grand_stair',
      cultureId: 'greyharbor',
      role: 'flight_6x3',
      profileId: 'str_grand_6m',
      spanM: 6.0,
      widthM: 6.0,
      voxelPitchM: 0.0625,
      originMode: 'bottom_center',
      joinRule: 'half_pier_symmetric',
      deckY: 0.0,
      clearWidthM: 4.75,
      slopeDeltaYM: 3.0,
      stairSpec: {
        riserM: 0.1875,
        treadM: 0.375,
        riserCount: 16,
        riseM: 3.0,
        runM: 6.0,
      },
      snapSockets: [
        { id: 'sock_bot', role: 'stair_bottom', pos: [-3.0, 0.0, 0.0], normal: [-1, 0, 0], up: [0, 1, 0], profileId: 'str_grand_6m', deckY: 0.0, clearWidthM: 4.75 },
        { id: 'sock_top', role: 'stair_top', pos: [3.0, 3.0, 0.0], normal: [1, 0, 0], up: [0, 1, 0], profileId: 'str_grand_6m', deckY: 3.0, clearWidthM: 4.75 },
      ],
      walkableSurfaces: [
        { id: 'stair_carriage', min: [-3.0, 0.0, -2.375], max: [3.0, 3.0, 2.375], surfaceKind: 'stair_tread_stone' },
      ],
      solidColliders: [
        { id: 'cheek_n', min: [-3.0, 0.0, -3.0], max: [3.0, 4.125, -2.375] },
        { id: 'cheek_s', min: [-3.0, 0.0, 2.375], max: [3.0, 4.125, 3.0] },
      ],
      hollowClearances: [],
    },
  };

  const quayPier = {
    entryId: 'mod_quy_greyharbor_pier_4m',
    boundsM: [4.0, 2.25, 4.0],
    modularKit: {
      schemaVersion: 1,
      family: 'quay_pier',
      kitId: 'kit_greyharbor_harbor_pier',
      cultureId: 'greyharbor',
      role: 'pier_deck_mid',
      profileId: 'quy_pier_4m',
      spanM: 4.0,
      widthM: 4.0,
      voxelPitchM: 0.0625,
      originMode: 'bottom_center',
      joinRule: 'half_pier_symmetric',
      deckY: 1.5,
      clearWidthM: 3.25,
      pierExtenderId: 'mod_quy_greyharbor_piling_4m',
      pierFootId: 'mod_quy_greyharbor_piling_shoe',
      pierStepM: 4.0,
      snapSockets: [
        { id: 'sock_start', role: 'start', pos: [-2.0, 1.5, 0.0], normal: [-1, 0, 0], up: [0, 1, 0], profileId: 'quy_pier_4m', deckY: 1.5, clearWidthM: 3.25 },
        { id: 'sock_end', role: 'end', pos: [2.0, 1.5, 0.0], normal: [1, 0, 0], up: [0, 1, 0], profileId: 'quy_pier_4m', deckY: 1.5, clearWidthM: 3.25 },
        { id: 'sock_pile_w', role: 'pier_down', pos: [-2.0, 0.0, 0.0], normal: [0, -1, 0], up: [1, 0, 0], profileId: 'pier_timber_pile_1m', deckY: 0.0, minEmbedM: 1.5 },
        { id: 'sock_pile_e', role: 'pier_down', pos: [2.0, 0.0, 0.0], normal: [0, -1, 0], up: [1, 0, 0], profileId: 'pier_timber_pile_1m', deckY: 0.0, minEmbedM: 1.5 },
      ],
      walkableSurfaces: [
        { id: 'timber_deck', min: [-2.0, 1.125, -1.625], max: [2.0, 1.5, 1.625], surfaceKind: 'quay_harbor_slab' },
      ],
      solidColliders: [
        { id: 'rub_rail_n', min: [-2.0, 1.5, -2.0], max: [2.0, 1.875, -1.625] },
        { id: 'rub_rail_s', min: [-2.0, 1.5, 1.625], max: [2.0, 1.875, 2.0] },
      ],
      hollowClearances: [
        { id: 'under_pier_water', min: [-1.5, 0.0, -2.0], max: [1.5, 1.125, 2.0], kind: 'navigation_channel' },
      ],
    },
  };

  const ruralFence = {
    entryId: 'mod_fnc_dawncrest_rail_4m',
    boundsM: [4.0, 1.375, 0.75],
    modularKit: {
      schemaVersion: 1,
      family: 'rural_barrier',
      kitId: 'kit_dawncrest_rural_fence',
      cultureId: 'dawncrest',
      role: 'straight_4m',
      profileId: 'fnc_rural_4m',
      spanM: 4.0,
      widthM: 0.75,
      voxelPitchM: 0.03125,
      originMode: 'bottom_center',
      joinRule: 'left_post_mortise',
      deckY: 0.0,
      clearWidthM: 0.0,
      snapSockets: [
        { id: 'sock_start', role: 'start', pos: [-2.0, 0.0, 0.0], normal: [-1, 0, 0], up: [0, 1, 0], profileId: 'fnc_rural_4m', deckY: 0.0 },
        { id: 'sock_end', role: 'end', pos: [2.0, 0.0, 0.0], normal: [1, 0, 0], up: [0, 1, 0], profileId: 'fnc_rural_4m', deckY: 0.0 },
      ],
      walkableSurfaces: [],
      solidColliders: [
        { id: 'left_post', min: [-2.0, 0.0, -0.1875], max: [-1.75, 1.375, 0.1875] },
        { id: 'rails', min: [-1.75, 0.375, -0.125], max: [2.0, 1.1875, 0.125] },
      ],
      hollowClearances: [],
    },
  };

  return {
    bridgeMid,
    bridgePierShaft,
    bridgePierFoot,
    arcadeBay,
    wallGatehouse,
    stairFlight,
    quayPier,
    ruralFence,
  };
}

export function runSelfTest() {
  const fx = buildReferenceFixtures();
  const checks = [];

  // 1. All 6 families valid
  const allValid = [
    fx.bridgeMid,
    fx.bridgePierShaft,
    fx.bridgePierFoot,
    fx.arcadeBay,
    fx.wallGatehouse,
    fx.stairFlight,
    fx.quayPier,
    fx.ruralFence,
  ];
  const validRes = validateModularKitSet(allValid);
  checks.push({ name: 'all_6_families_valid', ok: validRes.ok, detail: validRes.errors.join('; ') });

  // 2. Reject non-harmonic 0.05m pitch
  const badPitch = structuredClone(fx.bridgeMid.modularKit);
  badPitch.voxelPitchM = 0.05;
  const rPitch = validateModularKitPiece(badPitch, { entryId: 'bad_pitch' });
  checks.push({ name: 'reject_legacy_005_pitch', ok: !rPitch.ok, detail: rPitch.errors[0] || '' });

  // 3. Reject off-grid 6.04m span
  const badSpan = structuredClone(fx.quayPier.modularKit);
  badSpan.spanM = 6.04;
  const rSpan = validateModularKitPiece(badSpan, { entryId: 'bad_span', boundsM: [6.04, 2.25, 4.0] });
  checks.push({ name: 'reject_off_grid_span_604', ok: !rSpan.ok, detail: rSpan.errors[0] || '' });

  // 4. Reject solid collider blocking hollow arch underpass
  const badHollow = structuredClone(fx.bridgeMid.modularKit);
  badHollow.solidColliders.push({ id: 'full_box_blocker', min: [-4.0, 0.0, -5.0], max: [4.0, 4.125, 5.0] });
  const rHollow = validateModularKitPiece(badHollow, { entryId: 'bad_hollow' });
  checks.push({ name: 'reject_blocked_hollow_clearance', ok: !rHollow.ok, detail: rHollow.errors[0] || '' });

  // 5. Reject overhang intrusion beyond +-spanM/2
  const badOverhang = structuredClone(fx.arcadeBay.modularKit);
  badOverhang.solidColliders.push({ id: 'protruding_cornice', min: [1.8, 4.0, -1.75], max: [2.25, 4.5, 1.75] });
  const rOverhang = validateModularKitPiece(badOverhang, { entryId: 'bad_overhang' });
  checks.push({ name: 'reject_overhang_intrusion', ok: !rOverhang.ok, detail: rOverhang.errors[0] || '' });

  // 6. Reject wrong joinRule on macro family
  const badJoin = structuredClone(fx.arcadeBay.modularKit);
  badJoin.joinRule = 'left_post_mortise';
  const rJoin = validateModularKitPiece(badJoin, { entryId: 'bad_join' });
  checks.push({ name: 'reject_wrong_join_rule', ok: !rJoin.ok, detail: rJoin.errors[0] || '' });

  // 7. Reject invalid stair riser height
  const badStair = structuredClone(fx.stairFlight.modularKit);
  badStair.stairSpec.riserM = 0.25;
  const rStair = validateModularKitPiece(badStair, { entryId: 'bad_stair' });
  checks.push({ name: 'reject_invalid_stair_riser', ok: !rStair.ok, detail: rStair.errors[0] || '' });

  // 8. Reject deckY mismatch between mating kit pieces
  const mismatchEnd = structuredClone(fx.bridgeMid);
  mismatchEnd.entryId = 'mod_brg_mismatch_deck';
  mismatchEnd.modularKit.deckY = 3.25;
  mismatchEnd.modularKit.snapSockets[0].deckY = 3.25;
  mismatchEnd.modularKit.snapSockets[1].deckY = 3.25;
  mismatchEnd.modularKit.walkableSurfaces[0].max[1] = 3.25;
  const rDeck = validateModularKitSet([fx.bridgeMid, mismatchEnd]);
  checks.push({ name: 'reject_deck_y_mismatch', ok: !rDeck.ok, detail: rDeck.errors[0] || '' });

  const failed = checks.filter((c) => !c.ok);
  return { ok: failed.length === 0, total: checks.length, passed: checks.length - failed.length, failed: failed.length, checks };
}

export function scanCatalogDir(catalogDirAbs) {
  const found = [];
  if (!fs.existsSync(catalogDirAbs)) {
    return { ok: true, scannedMetaFiles: 0, modularEntries: 0, errors: [], warnings: [] };
  }
  const files = fs.readdirSync(catalogDirAbs).filter((f) => f.endsWith('.meta.json')).sort();
  const errors = [];
  const warnings = [];
  for (const fname of files) {
    const full = path.join(catalogDirAbs, fname);
    try {
      const parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
      if (parsed && parsed.modularKit) {
        found.push({
          entryId: parsed.entryId || fname.replace(/\.meta\.json$/, ''),
          modularKit: parsed.modularKit,
          boundsM: parsed.boundsM || parsed.bounds?.size,
        });
      }
    } catch (err) {
      errors.push(`${fname}: invalid JSON (${err.message})`);
    }
  }
  if (found.length > 0) {
    const res = validateModularKitSet(found);
    errors.push(...res.errors);
    warnings.push(...res.warnings);
  }
  return {
    ok: errors.length === 0,
    scannedMetaFiles: files.length,
    modularEntries: found.length,
    errors,
    warnings,
  };
}

function main() {
  const args = process.argv.slice(2);
  const jsonMode = args.includes('--json');

  if (args.includes('--self-test')) {
    const res = runSelfTest();
    if (jsonMode) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      console.log(`[check-modular-snap-kit] self-test: ${res.passed}/${res.total} passed (ok=${res.ok})`);
      for (const c of res.checks) {
        if (!c.ok) console.error(`  FAIL ${c.name}: ${c.detail}`);
      }
    }
    if (!res.ok) process.exitCode = 1;
    return;
  }

  const fileIdx = args.indexOf('--file');
  if (fileIdx >= 0 && args[fileIdx + 1]) {
    const targetAbs = path.resolve(REPO_ROOT, args[fileIdx + 1]);
    const raw = JSON.parse(fs.readFileSync(targetAbs, 'utf8'));
    let res;
    if (Array.isArray(raw)) {
      res = validateModularKitSet(raw);
    } else if (Array.isArray(raw.pieces)) {
      res = validateModularKitSet(raw.pieces, { strictPierRefs: true });
    } else if (raw.modularKit) {
      res = validateModularKitPiece(raw.modularKit, { entryId: raw.entryId || path.basename(targetAbs), boundsM: raw.boundsM });
    } else {
      res = validateModularKitPiece(raw, { entryId: path.basename(targetAbs) });
    }
    if (jsonMode) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      console.log(`[check-modular-snap-kit] file=${path.relative(REPO_ROOT, targetAbs)} ok=${res.ok} errors=${res.errors.length}`);
      for (const e of res.errors) console.error(`  ERROR: ${e}`);
    }
    if (!res.ok) process.exitCode = 1;
    return;
  }

  // Default or --catalog [dir]
  const catIdx = args.indexOf('--catalog');
  const dirArg = catIdx >= 0 && args[catIdx + 1] && !args[catIdx + 1].startsWith('--')
    ? args[catIdx + 1]
    : 'godot/assets/catalog';
  const res = scanCatalogDir(path.resolve(REPO_ROOT, dirArg));
  if (jsonMode) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(
      `[check-modular-snap-kit] catalog=${dirArg} scanned=${res.scannedMetaFiles} modularEntries=${res.modularEntries} errors=${res.errors.length}`
    );
    for (const e of res.errors) console.error(`  ERROR: ${e}`);
  }
  if (!res.ok) process.exitCode = 1;
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isCli) {
  main();
}
