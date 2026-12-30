/**
 * @file src/world/architecture/FixtureBindings.js
 * Compiles verified architectural and furniture fixture bindings from real
 * geometry, contacts, RoomKit layouts, atomic ports, and physical actuator
 * sweeps (Turn 18 WP-18L).
 *
 * Guarantees:
 * - Pure-data, deeply frozen `{ bindings, gaps }` output (no Object3D/functions).
 * - Runtime rejections return frozen `{ ok: false, reason }` without throwing.
 * - Reuses `BodyBindings.sortBodyGaps` (`{ scope, target, reason, detail }`),
 *   `AtomicSpec.readAtomicSpec`/`portVerbs`, `ActuatorSweep.checkActuatorSweep`,
 *   `RoomKit.compileRoomKit`, `AttachmentSurvey.surveyAttachment`,
 *   `ApertureSurvey.surveyApertures`, `BuildingSurvey.buildingGrid`, and
 *   `WorldContext.subjectKey`.
 * - Real motion requires a unique independent child node (never `root`) and a
 *   legal finite axis and pivot. Deferred `articulationMetadata`,
 *   `atomicMetadata`, and `kineticMetadata` emit gaps only and never bind.
 * - Zero eager asset instantiation and zero mutable module state.
 */

import { Box3, Matrix4, Vector3 } from 'three';
import { sortBodyGaps } from '../../core/creature_motion/BodyBindings.js';
import { surveyAttachment } from '../../core/geometry/AttachmentSurvey.js';
import { subjectKey } from '../../domain/world/WorldContext.js';
import { portVerbs, readAtomicSpec } from '../interaction/AtomicSpec.js';
import { checkActuatorSweep } from '../machinery/ActuatorSweep.js';
import { surveyApertures } from './ApertureSurvey.js';
import { buildingGrid } from './BuildingSurvey.js';
import { compileRoomKit } from './RoomKit.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const COMPILE_ALLOWED_KEYS = new Set([
  'entry',
  'root',
  'layout',
  'handle',
  'grid',
  'blocked',
  'boundsFor',
  'worldId',
  'hostId',
]);
const ARTICULATION_TYPES = new Set(['slide', 'hinge', 'pivot']);
const KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
const SWEEP_CONTACT_M = 0.0001;
const AsyncFunction = Object.getPrototypeOf(async function noop() {}).constructor;
const ACCESSOR_TAG = Symbol('fixture_accessor');
const EMPTY_ARRAY = Object.freeze([]);
const DEFAULT_ROTATION = Object.freeze([0, 0, 0, 1]);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const compareStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const cleanZero = (n) => (n === 0 ? 0 : n);
const fail = (reason) => Object.freeze({ ok: false, reason });
const isNonEmptyTrimmed = (v) => typeof v === 'string' && v.length > 0 && v.trim() === v;

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isDensePlainArray(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function isSyncFunction(value) {
  return typeof value === 'function' && value.constructor !== AsyncFunction && !(value instanceof AsyncFunction);
}

function readOwnValue(obj, key) {
  if (!obj || typeof obj !== 'object') return undefined;
  if (DANGEROUS_KEYS.has(key)) return undefined;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return undefined;
  if (!hasOwn(desc, 'value')) return ACCESSOR_TAG;
  if (!desc.enumerable) return undefined;
  return desc.value;
}

function readAllowedInput(input) {
  if (!isPlainRecord(input)) return fail('invalid_input');
  const out = {};
  const keys = Reflect.ownKeys(input);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(key)) return fail('dangerous_property');
    const desc = Object.getOwnPropertyDescriptor(input, key);
    if (!desc) return fail('invalid_input');
    if (!hasOwn(desc, 'value')) return fail('accessor_property');
    if (!desc.enumerable) return fail('non_enumerable_property');
    if (!COMPILE_ALLOWED_KEYS.has(key)) return fail('unknown_field');
    out[key] = desc.value;
  }
  return out;
}

function hasAccessorOrDangerous(obj) {
  if (!isPlainRecord(obj)) return false;
  const keys = Reflect.ownKeys(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return true;
    const desc = Object.getOwnPropertyDescriptor(obj, k);
    if (!desc || !hasOwn(desc, 'value') || !desc.enumerable) return true;
  }
  return false;
}

function readVec3(value) {
  if (!isDensePlainArray(value) || value.length !== 3) return null;
  const out = new Array(3);
  for (let i = 0; i < 3; i += 1) {
    const n = value[i];
    if (typeof n !== 'number' || !Number.isFinite(n)) return null;
    out[i] = cleanZero(n);
  }
  return out;
}

function readVec4(value) {
  if (!isDensePlainArray(value) || value.length !== 4) return null;
  const out = new Array(4);
  for (let i = 0; i < 4; i += 1) {
    const n = value[i];
    if (typeof n !== 'number' || !Number.isFinite(n)) return null;
    out[i] = cleanZero(n);
  }
  return out;
}

function isPivotNumericallySafe(pivot, phase, amplitude) {
  const pivotLen = Math.hypot(pivot[0], pivot[1], pivot[2]);
  if (!Number.isFinite(pivotLen)) return false;
  const roundoff = 32 * Number.EPSILON * (1 + pivotLen) * (1 + Math.abs(phase) + Math.abs(amplitude));
  return Number.isFinite(roundoff) && roundoff < SWEEP_CONTACT_M / 6;
}

function normalizeBox(raw, fallbackId) {
  if (!isPlainRecord(raw) || hasAccessorOrDangerous(raw)) return null;
  const idRaw = raw.id === undefined ? fallbackId : raw.id;
  if (!isNonEmptyTrimmed(idRaw)) return null;
  const min = readVec3(raw.min);
  const max = readVec3(raw.max);
  if (!min || !max) return null;
  for (let i = 0; i < 3; i += 1) {
    if (!(min[i] < max[i])) return null;
  }
  return Object.freeze({ id: idRaw, min: Object.freeze(min), max: Object.freeze(max) });
}

function normalizeBounds(raw, fallbackId) {
  if (isDensePlainArray(raw)) {
    if (raw.length === 0) return null;
    const out = new Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) {
      const box = normalizeBox(raw[i], `${fallbackId}_${i}`);
      if (!box) return null;
      out[i] = box;
    }
    return Object.freeze(out);
  }
  const single = normalizeBox(raw, fallbackId);
  return single ? Object.freeze([single]) : null;
}

function readFinitePosition(pos) {
  if (!pos || typeof pos !== 'object') return null;
  if (Array.isArray(pos)) {
    if (pos.length !== 3) return null;
    const [x, y, z] = pos;
    if (typeof x === 'number' && typeof y === 'number' && typeof z === 'number' &&
        Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
      return [x, y, z];
    }
    return null;
  }
  if (
    typeof pos.x === 'number' &&
    typeof pos.y === 'number' &&
    typeof pos.z === 'number' &&
    Number.isFinite(pos.x) &&
    Number.isFinite(pos.y) &&
    Number.isFinite(pos.z)
  ) {
    return [pos.x, pos.y, pos.z];
  }
  return null;
}

function isFinitePositionObj(pos) {
  return readFinitePosition(pos) !== null;
}

/**
 * Computes a tight parent-local bind-pose AABB for `target` and its descendant
 * mesh geometries, suitable for `checkActuatorSweep` without mutating world
 * matrices. Returns `null` when no non-degenerate finite geometry exists.
 *
 * @param {object} target
 * @param {string} [id]
 * @returns {Readonly<{ id: string, min: ReadonlyArray<number>, max: ReadonlyArray<number> }> | null}
 */
export function parentLocalBounds(target, id = 'part') {
  if (!target || typeof target !== 'object') return null;
  const total = new Box3();
  const corner = new Vector3();
  const stack = [{ obj: target, toParent: new Matrix4() }];
  const seen = new WeakSet();

  while (stack.length > 0) {
    const { obj, toParent } = stack.pop();
    if (!obj || typeof obj !== 'object' || seen.has(obj)) continue;
    seen.add(obj);

    const local = new Matrix4();
    if (typeof obj.updateMatrix === 'function') obj.updateMatrix();
    if (obj.matrix && Array.isArray(obj.matrix.elements) && obj.matrix.elements.length === 16) {
      local.copy(obj.matrix);
    } else {
      const p = readFinitePosition(obj.position);
      if (p) local.makeTranslation(p[0], p[1], p[2]);
    }
    const mat = toParent.clone().multiply(local);

    const geo = obj.geometry;
    if (geo && typeof geo === 'object') {
      if (!geo.boundingBox && typeof geo.computeBoundingBox === 'function') {
        geo.computeBoundingBox();
      }
      const bb = geo.boundingBox;
      if (bb && !bb.isEmpty() && isFinitePositionObj(bb.min) && isFinitePositionObj(bb.max)) {
        const xs = [bb.min.x, bb.max.x];
        const ys = [bb.min.y, bb.max.y];
        const zs = [bb.min.z, bb.max.z];
        for (let ix = 0; ix < 2; ix += 1) {
          for (let iy = 0; iy < 2; iy += 1) {
            for (let iz = 0; iz < 2; iz += 1) {
              corner.set(xs[ix], ys[iy], zs[iz]).applyMatrix4(mat);
              total.expandByPoint(corner);
            }
          }
        }
      }
    }

    if (Array.isArray(obj.children)) {
      for (let i = 0; i < obj.children.length; i += 1) {
        stack.push({ obj: obj.children[i], toParent: mat });
      }
    }
  }

  if (total.isEmpty()) return null;
  const min = [cleanZero(total.min.x), cleanZero(total.min.y), cleanZero(total.min.z)];
  const max = [cleanZero(total.max.x), cleanZero(total.max.y), cleanZero(total.max.z)];
  for (let i = 0; i < 3; i += 1) {
    if (!Number.isFinite(min[i]) || !Number.isFinite(max[i]) || !(min[i] < max[i])) return null;
  }
  const label = isNonEmptyTrimmed(id) ? id : isNonEmptyTrimmed(target.name) ? target.name : 'part';
  return Object.freeze({ id: label, min: Object.freeze(min), max: Object.freeze(max) });
}

function indexRootChildren(root) {
  const rootName = typeof root.name === 'string' && root.name.length > 0 ? root.name : null;
  const byName = new Map();
  const seen = new WeakSet();
  seen.add(root);
  const stack = Array.isArray(root.children) ? [...root.children] : [];
  while (stack.length > 0) {
    const obj = stack.pop();
    if (!obj || typeof obj !== 'object' || seen.has(obj)) continue;
    seen.add(obj);
    if (typeof obj.name === 'string' && obj.name.length > 0) {
      let bucket = byName.get(obj.name);
      if (!bucket) {
        bucket = [];
        byName.set(obj.name, bucket);
      }
      bucket.push(obj);
    }
    if (Array.isArray(obj.children)) {
      for (let i = 0; i < obj.children.length; i += 1) {
        stack.push(obj.children[i]);
      }
    }
  }
  return { rootName, byName };
}

function lookupMovableChild(tree, nodeName) {
  if (tree.rootName === nodeName) {
    return { ok: false, reason: 'root_node_forbidden', detail: 'movable part cannot target the host root node' };
  }
  const matches = tree.byName.get(nodeName);
  if (!matches || matches.length === 0) {
    return { ok: false, reason: 'missing_node', detail: `movable child node ${nodeName} not found under root` };
  }
  if (matches.length > 1) {
    return {
      ok: false,
      reason: 'ambiguous_node',
      detail: `movable child node ${nodeName} matched ${matches.length} descendants`,
    };
  }
  const target = matches[0];
  if (target.userData && target.userData.staticBaked === true) {
    return { ok: false, reason: 'static_node', detail: `node ${nodeName} is marked staticBaked` };
  }
  if (target.position !== undefined && !isFinitePositionObj(target.position)) {
    return { ok: false, reason: 'invalid_node_transform', detail: `node ${nodeName} has non-finite position` };
  }
  return { ok: true, target };
}

/**
 * Resolves an explicitly declared fixture role without guessing from asset IDs.
 * Shared by `compileFixtureBindings` and `InteriorAssetCatalogIndex`.
 *
 * @param {object} entry
 * @returns {Readonly<{ role: string, source: 'declared', declared: true }> | null}
 */
export function resolveFixtureRole(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const fm = readOwnValue(entry, 'furnishingMeta');
  if (!fm || fm === ACCESSOR_TAG || typeof fm !== 'object') return null;
  const rawRole = readOwnValue(fm, 'role');
  if (isNonEmptyTrimmed(rawRole)) {
    return Object.freeze({ role: rawRole, source: 'declared', declared: true });
  }
  const storageProfile = readOwnValue(fm, 'storageProfile');
  if (storageProfile && storageProfile !== ACCESSOR_TAG && typeof storageProfile === 'object') {
    return Object.freeze({ role: 'storage', source: 'declared', declared: true });
  }
  return null;
}

function collectDeferredMetadata(entryId, entry, handle, fm, gaps, deferredNodes) {
  const seenArtMeta = new Set();
  const sources = [
    readOwnValue(handle, 'articulationMetadata'),
    readOwnValue(entry, 'articulationMetadata'),
    readOwnValue(fm, 'articulationMetadata'),
  ];
  for (let s = 0; s < sources.length; s += 1) {
    const raw = sources[s];
    if (raw === undefined || raw === null) continue;
    if (raw === ACCESSOR_TAG) return fail('accessor_property');
    if (seenArtMeta.has(raw)) continue;
    seenArtMeta.add(raw);
    if (!isDensePlainArray(raw)) {
      gaps.push({
        scope: 'articulation',
        target: entryId,
        reason: 'invalid_articulation_metadata',
        detail: 'articulationMetadata must be a plain array',
      });
      continue;
    }
    for (let i = 0; i < raw.length; i += 1) {
      const row = raw[i];
      const node = row && typeof row === 'object' ? readOwnValue(row, 'node') : undefined;
      if (node === ACCESSOR_TAG) return fail('accessor_property');
      const rowId = row && typeof row === 'object' ? readOwnValue(row, 'id') : undefined;
      if (rowId === ACCESSOR_TAG) return fail('accessor_property');
      const label = isNonEmptyTrimmed(node) ? node : isNonEmptyTrimmed(rowId) ? rowId : `${entryId}#${i}`;
      if (isNonEmptyTrimmed(node)) deferredNodes.add(node);
      gaps.push({
        scope: 'articulation',
        target: label,
        reason: 'unsplit_articulation_metadata',
        detail: 'deferred articulation metadata has no split movable child node',
      });
    }
  }

  const atomicMeta = readOwnValue(handle, 'atomicMetadata') ?? readOwnValue(entry, 'atomicMetadata');
  if (atomicMeta === ACCESSOR_TAG) return fail('accessor_property');
  if (atomicMeta !== undefined && atomicMeta !== null) {
    gaps.push({
      scope: 'port',
      target: entryId,
      reason: 'deferred_atomic_metadata',
      detail: 'atomicMetadata is deferred and not a verified v1 atomicSpec',
    });
  }

  const kineticMeta = readOwnValue(handle, 'kineticMetadata') ?? readOwnValue(entry, 'kineticMetadata');
  if (kineticMeta === ACCESSOR_TAG) return fail('accessor_property');
  if (kineticMeta !== undefined && kineticMeta !== null) {
    if (isDensePlainArray(kineticMeta)) {
      for (let i = 0; i < kineticMeta.length; i += 1) {
        const row = kineticMeta[i];
        const node = row && typeof row === 'object' ? readOwnValue(row, 'node') : undefined;
        if (node === ACCESSOR_TAG) return fail('accessor_property');
        gaps.push({
          scope: 'actuator',
          target: isNonEmptyTrimmed(node) ? node : `${entryId}#${i}`,
          reason: 'deferred_kinetic_metadata',
          detail: 'kineticMetadata is deferred and has no verified runtime binding',
        });
      }
    } else {
      gaps.push({
        scope: 'actuator',
        target: entryId,
        reason: 'deferred_kinetic_metadata',
        detail: 'kineticMetadata is deferred and has no verified runtime binding',
      });
    }
  }
  return null;
}

function runSweepCheck(actuatorPart, target, rawSpec, parsedBounds, blocked, boundsFor, gaps) {
  if (!blocked) {
    return Object.freeze({ ok: true, sweep: Object.freeze({ status: 'unverified', reason: 'missing_probe' }) });
  }
  let bounds = parsedBounds;
  if (boundsFor) {
    let custom;
    try {
      custom = boundsFor(actuatorPart.node, target, rawSpec);
    } catch {
      gaps.push({
        scope: 'sweep',
        target: actuatorPart.node,
        reason: 'sweep_bounds_error',
        detail: `boundsFor threw for node ${actuatorPart.node}`,
      });
      return { ok: false, reason: 'sweep_bounds_error' };
    }
    if (custom !== undefined && custom !== null) {
      bounds = normalizeBounds(custom, actuatorPart.node);
      if (!bounds) {
        gaps.push({
          scope: 'sweep',
          target: actuatorPart.node,
          reason: 'sweep_invalid_bounds',
          detail: `boundsFor returned invalid bounds for node ${actuatorPart.node}`,
        });
        return { ok: false, reason: 'sweep_invalid_bounds' };
      }
    }
  }
  if (!bounds) {
    const derived = parentLocalBounds(target, actuatorPart.node);
    bounds = derived ? Object.freeze([derived]) : null;
  }
  const report = checkActuatorSweep(actuatorPart, {
    from: 0,
    to: 1,
    bounds: bounds ? [...bounds] : undefined,
    blocked,
  });
  if (!report.ok || report.status !== 'passed') {
    const reason = `sweep_${report.reason}`;
    gaps.push({
      scope: 'sweep',
      target: actuatorPart.node,
      reason,
      detail: `sweep ${report.status}: ${report.reason}`,
    });
    return { ok: false, reason };
  }
  return { ok: true, sweep: Object.freeze({ status: 'passed', probes: report.probes }) };
}

function compileArticulations(entryId, rawList, tree, blocked, boundsFor, state) {
  const { claimedNodes, verifiedNodes, failedNodes, gaps, articulations } = state;
  if (rawList === undefined || rawList === null) return;
  if (!isDensePlainArray(rawList)) {
    gaps.push({
      scope: 'articulation',
      target: entryId,
      reason: 'invalid_articulation',
      detail: 'articulations must be a plain array',
    });
    return;
  }
  for (let i = 0; i < rawList.length; i += 1) {
    const row = rawList[i];
    if (!isPlainRecord(row) || hasAccessorOrDangerous(row)) {
      gaps.push({
        scope: 'articulation',
        target: `${entryId}#${i}`,
        reason: 'invalid_articulation',
        detail: 'articulation entry must be a plain data object',
      });
      continue;
    }
    const node = row.node;
    if (!isNonEmptyTrimmed(node)) {
      gaps.push({
        scope: 'articulation',
        target: `${entryId}#${i}`,
        reason: 'invalid_node',
        detail: 'articulation node must be a non-empty trimmed string',
      });
      continue;
    }
    if (claimedNodes.has(node)) {
      gaps.push({
        scope: 'articulation',
        target: node,
        reason: 'duplicate_node',
        detail: `duplicate movable declaration for node ${node}`,
      });
      if (!failedNodes.has(node)) failedNodes.set(node, 'duplicate_node');
      continue;
    }
    claimedNodes.add(node);

    const type = row.type;
    const slide = type === 'slide';
    const amount = slide ? row.distance : row.angle;
    const damping = row.damping === undefined ? 12 : row.damping;
    if (
      !isNonEmptyTrimmed(type) ||
      !ARTICULATION_TYPES.has(type) ||
      typeof amount !== 'number' ||
      !Number.isFinite(amount) ||
      amount === 0 ||
      (slide && amount < 0) ||
      typeof damping !== 'number' ||
      !Number.isFinite(damping) ||
      damping <= 0
    ) {
      gaps.push({
        scope: 'articulation',
        target: node,
        reason: 'invalid_articulation',
        detail: `invalid type, travel amount, or damping for ${node}`,
      });
      failedNodes.set(node, 'invalid_articulation');
      continue;
    }

    const axis = readVec3(row.axis);
    if (!axis || axis[0] * axis[0] + axis[1] * axis[1] + axis[2] * axis[2] < 1e-10) {
      gaps.push({
        scope: 'articulation',
        target: node,
        reason: 'invalid_axis',
        detail: `axis for ${node} must be a non-zero finite 3-vector`,
      });
      failedNodes.set(node, 'invalid_axis');
      continue;
    }

    let pivot = null;
    if (hasOwn(row, 'pivot') && row.pivot !== undefined) {
      pivot = readVec3(row.pivot);
      if (!pivot) {
        gaps.push({
          scope: 'articulation',
          target: node,
          reason: 'invalid_pivot',
          detail: `pivot for ${node} must be a finite 3-vector`,
        });
        failedNodes.set(node, 'invalid_pivot');
        continue;
      }
    }

    let parsedBounds = null;
    if (hasOwn(row, 'bounds') && row.bounds !== undefined) {
      parsedBounds = normalizeBounds(row.bounds, node);
      if (!parsedBounds) {
        gaps.push({
          scope: 'articulation',
          target: node,
          reason: 'invalid_bounds',
          detail: `bounds for ${node} must be valid { min, max } with min < max`,
        });
        failedNodes.set(node, 'invalid_bounds');
        continue;
      }
    }

    if (!tree) {
      gaps.push({
        scope: 'articulation',
        target: node,
        reason: 'missing_root',
        detail: `built root required to verify movable child node ${node}`,
      });
      failedNodes.set(node, 'missing_root');
      continue;
    }

    const lookup = lookupMovableChild(tree, node);
    if (!lookup.ok) {
      gaps.push({
        scope: 'articulation',
        target: node,
        reason: lookup.reason,
        detail: lookup.detail,
      });
      failedNodes.set(node, lookup.reason);
      continue;
    }

    if (!pivot) {
      const p = readFinitePosition(lookup.target.position);
      if (!p) {
        gaps.push({
          scope: 'articulation',
          target: node,
          reason: 'invalid_pivot',
          detail: `node ${node} lacks a finite default pivot position`,
        });
        failedNodes.set(node, 'invalid_pivot');
        continue;
      }
      pivot = [cleanZero(p[0]), cleanZero(p[1]), cleanZero(p[2])];
    }

    if (!slide && !isPivotNumericallySafe(pivot, 0, amount)) {
      gaps.push({
        scope: 'articulation',
        target: node,
        reason: 'invalid_pivot',
        detail: `pivot for ${node} exceeds safe numeric range`,
      });
      failedNodes.set(node, 'invalid_pivot');
      continue;
    }

    const travel = slide ? 'slide' : 'rotate';
    const actuatorPart = {
      node,
      mode: 'actuator',
      travel,
      axis,
      pivot,
      phase: 0,
      amplitude: cleanZero(amount),
      speed: 1,
    };
    const sweepRes = runSweepCheck(actuatorPart, lookup.target, row, parsedBounds, blocked, boundsFor, gaps);
    if (!sweepRes.ok) {
      failedNodes.set(node, sweepRes.reason);
      continue;
    }

    articulations.push(
      Object.freeze({
        node,
        type,
        travel,
        axis: Object.freeze(axis),
        pivot: Object.freeze(pivot),
        ...(slide ? { distance: cleanZero(amount) } : { angle: cleanZero(amount) }),
        damping: cleanZero(damping),
        sweep: sweepRes.sweep,
      })
    );
    verifiedNodes.set(node, { kind: 'articulation', sweepStatus: sweepRes.sweep.status });
  }
}

function compileKineticParts(entryId, rawList, tree, blocked, boundsFor, state) {
  const { claimedNodes, verifiedNodes, failedNodes, gaps, actuators, kinetics } = state;
  if (rawList === undefined || rawList === null) return;
  if (!isDensePlainArray(rawList)) {
    gaps.push({
      scope: 'actuator',
      target: entryId,
      reason: 'invalid_kinetic_part',
      detail: 'kineticParts must be a plain array',
    });
    return;
  }
  const seenKinetics = new Set();
  for (let i = 0; i < rawList.length; i += 1) {
    const row = rawList[i];
    if (!isPlainRecord(row) || hasAccessorOrDangerous(row)) {
      gaps.push({
        scope: 'actuator',
        target: `${entryId}#${i}`,
        reason: 'invalid_kinetic_part',
        detail: 'kinetic part must be a plain data object',
      });
      continue;
    }
    const node = row.node;
    if (!isNonEmptyTrimmed(node)) {
      gaps.push({
        scope: 'actuator',
        target: `${entryId}#${i}`,
        reason: 'invalid_node',
        detail: 'kinetic part node must be a non-empty trimmed string',
      });
      continue;
    }
    const mode = row.mode;
    const scope = mode === 'actuator' ? 'actuator' : 'kinetic';
    if (claimedNodes.has(node)) {
      gaps.push({ scope, target: node, reason: 'duplicate_node', detail: `duplicate movable declaration for ${node}` });
      if (!failedNodes.has(node)) failedNodes.set(node, 'duplicate_node');
      continue;
    }
    claimedNodes.add(node);

    if (!isNonEmptyTrimmed(mode) || !KINETIC_MODES.has(mode)) {
      gaps.push({ scope: 'actuator', target: node, reason: 'invalid_kinetic_part', detail: `unknown mode for ${node}` });
      failedNodes.set(node, 'invalid_kinetic_part');
      continue;
    }
    const phase = row.phase === undefined ? 0 : row.phase;
    const amplitude = row.amplitude === undefined ? 1 : row.amplitude;
    const speed = row.speed === undefined ? 1 : row.speed;
    if (
      typeof phase !== 'number' || !Number.isFinite(phase) ||
      typeof amplitude !== 'number' || !Number.isFinite(amplitude) ||
      typeof speed !== 'number' || !Number.isFinite(speed)
    ) {
      gaps.push({ scope, target: node, reason: 'invalid_kinetic_part', detail: `non-finite motion parameter for ${node}` });
      failedNodes.set(node, 'invalid_kinetic_part');
      continue;
    }
    const windDriven = mode === 'wind' || (mode === 'rotate' && row.wind === true);
    if (row.wind !== undefined && !(windDriven && row.wind === true) && !(mode === 'rotate' && row.wind === false)) {
      gaps.push({ scope, target: node, reason: 'invalid_kinetic_part', detail: `invalid wind flag for ${node}` });
      failedNodes.set(node, 'invalid_kinetic_part');
      continue;
    }
    if (row.travel !== undefined && (mode !== 'actuator' || (row.travel !== 'slide' && row.travel !== 'rotate'))) {
      gaps.push({ scope, target: node, reason: 'invalid_kinetic_part', detail: `invalid travel for ${node}` });
      failedNodes.set(node, 'invalid_kinetic_part');
      continue;
    }
    if (row.cycleSeconds !== undefined && (mode !== 'actuator' || typeof row.cycleSeconds !== 'number' || !Number.isFinite(row.cycleSeconds) || row.cycleSeconds <= 0)) {
      gaps.push({ scope, target: node, reason: 'invalid_kinetic_part', detail: `invalid cycleSeconds for ${node}` });
      failedNodes.set(node, 'invalid_kinetic_part');
      continue;
    }
    if (mode === 'actuator' && (speed === 0 || amplitude === 0 || !Number.isFinite(phase + amplitude))) {
      gaps.push({ scope, target: node, reason: 'invalid_kinetic_part', detail: `invalid actuator speed or amplitude for ${node}` });
      failedNodes.set(node, 'invalid_kinetic_part');
      continue;
    }
    if (mode === 'gear' && (!isNonEmptyTrimmed(row.source) || !seenKinetics.has(row.source) || typeof row.ratio !== 'number' || !Number.isFinite(row.ratio))) {
      gaps.push({ scope, target: node, reason: 'invalid_kinetic_part', detail: `invalid gear driver or ratio for ${node}` });
      failedNodes.set(node, 'invalid_kinetic_part');
      continue;
    }
    if (mode === 'clock' && (typeof row.periodHours !== 'number' || !Number.isFinite(row.periodHours) || row.periodHours <= 0)) {
      gaps.push({ scope, target: node, reason: 'invalid_kinetic_part', detail: `invalid clock periodHours for ${node}` });
      failedNodes.set(node, 'invalid_kinetic_part');
      continue;
    }

    const axis = readVec3(row.axis);
    if (!axis || axis[0] * axis[0] + axis[1] * axis[1] + axis[2] * axis[2] < 1e-10) {
      gaps.push({ scope, target: node, reason: 'invalid_axis', detail: `axis for ${node} must be a non-zero finite 3-vector` });
      failedNodes.set(node, 'invalid_axis');
      continue;
    }

    let pivot = null;
    if (hasOwn(row, 'pivot') && row.pivot !== undefined) {
      pivot = readVec3(row.pivot);
      if (!pivot) {
        gaps.push({ scope, target: node, reason: 'invalid_pivot', detail: `pivot for ${node} must be a finite 3-vector` });
        failedNodes.set(node, 'invalid_pivot');
        continue;
      }
    }

    let parsedBounds = null;
    if (hasOwn(row, 'bounds') && row.bounds !== undefined) {
      parsedBounds = normalizeBounds(row.bounds, node);
      if (!parsedBounds) {
        gaps.push({ scope, target: node, reason: 'invalid_bounds', detail: `invalid bounds for ${node}` });
        failedNodes.set(node, 'invalid_bounds');
        continue;
      }
    }

    if (!tree) {
      gaps.push({ scope, target: node, reason: 'missing_root', detail: `built root required to verify movable child node ${node}` });
      failedNodes.set(node, 'missing_root');
      continue;
    }

    const lookup = lookupMovableChild(tree, node);
    if (!lookup.ok) {
      gaps.push({ scope, target: node, reason: lookup.reason, detail: lookup.detail });
      failedNodes.set(node, lookup.reason);
      continue;
    }

    if (!pivot) {
      const p = readFinitePosition(lookup.target.position);
      if (!p) {
        gaps.push({ scope, target: node, reason: 'invalid_pivot', detail: `node ${node} lacks a finite default pivot position` });
        failedNodes.set(node, 'invalid_pivot');
        continue;
      }
      pivot = [cleanZero(p[0]), cleanZero(p[1]), cleanZero(p[2])];
    }

    const travel = mode === 'actuator' ? (row.travel ?? 'rotate') : 'rotate';
    if (travel === 'rotate' && !isPivotNumericallySafe(pivot, phase, amplitude)) {
      gaps.push({ scope, target: node, reason: 'invalid_pivot', detail: `pivot for ${node} exceeds safe numeric range` });
      failedNodes.set(node, 'invalid_pivot');
      continue;
    }

    if (mode === 'actuator') {
      const actuatorPart = {
        node,
        mode: 'actuator',
        travel,
        axis,
        pivot,
        phase: cleanZero(phase),
        amplitude: cleanZero(amplitude),
        speed: cleanZero(speed),
        ...(row.cycleSeconds !== undefined ? { cycleSeconds: cleanZero(row.cycleSeconds) } : {}),
      };
      const sweepRes = runSweepCheck(actuatorPart, lookup.target, row, parsedBounds, blocked, boundsFor, gaps);
      if (!sweepRes.ok) {
        failedNodes.set(node, sweepRes.reason);
        continue;
      }
      actuators.push(
        Object.freeze({
          node,
          mode,
          travel,
          axis: Object.freeze(axis),
          pivot: Object.freeze(pivot),
          phase: cleanZero(phase),
          amplitude: cleanZero(amplitude),
          speed: cleanZero(speed),
          ...(row.cycleSeconds !== undefined ? { cycleSeconds: cleanZero(row.cycleSeconds) } : {}),
          sweep: sweepRes.sweep,
        })
      );
      verifiedNodes.set(node, { kind: 'actuator', sweepStatus: sweepRes.sweep.status });
      seenKinetics.add(node);
    } else {
      kinetics.push(
        Object.freeze({
          node,
          mode,
          axis: Object.freeze(axis),
          pivot: Object.freeze(pivot),
          phase: cleanZero(phase),
          amplitude: cleanZero(amplitude),
          speed: cleanZero(speed),
          ...(windDriven ? { wind: true } : {}),
          ...(mode === 'gear' ? { source: row.source, ratio: cleanZero(row.ratio) } : {}),
          ...(mode === 'clock' ? { periodHours: cleanZero(row.periodHours) } : {}),
        })
      );
      verifiedNodes.set(node, { kind: 'kinetic', sweepStatus: 'not_applicable' });
      seenKinetics.add(node);
    }
  }
}

function checkLayoutAndContacts(entryId, entry, handle, layout, grid, state) {
  const { verifiedNodes, failedNodes, deferredNodes, boundPorts, failedPorts, gaps, slotLinks } = state;
  const roomKit = readOwnValue(entry, 'roomKit');
  if (roomKit === ACCESSOR_TAG) return fail('accessor_property');
  if (roomKit !== undefined && roomKit !== null) {
    try {
      compileRoomKit(roomKit);
    } catch (err) {
      gaps.push({
        scope: 'layout',
        target: entryId,
        reason: 'invalid_room_kit',
        detail: err?.message ?? 'roomKit compilation failed',
      });
    }
  }

  const handleArch = readOwnValue(handle, 'architecture');
  const entryArch = readOwnValue(entry, 'architecture');
  if (handleArch === ACCESSOR_TAG || entryArch === ACCESSOR_TAG) return fail('accessor_property');
  const attachments =
    readOwnValue(handleArch, 'attachments') ?? readOwnValue(entryArch, 'attachments') ?? EMPTY_ARRAY;
  if (attachments === ACCESSOR_TAG) return fail('accessor_property');
  const attachmentIds = new Set();
  if (Array.isArray(attachments)) {
    for (let i = 0; i < attachments.length; i += 1) {
      const id = readOwnValue(attachments[i], 'id');
      if (isNonEmptyTrimmed(id)) attachmentIds.add(id);
    }
  }

  const portToSlot = new Map();
  if (layout !== undefined && layout !== null) {
    const rawSlots = readOwnValue(layout, 'slots');
    if (rawSlots === ACCESSOR_TAG) return fail('accessor_property');
    if (rawSlots !== undefined) {
      if (!isDensePlainArray(rawSlots)) return fail('invalid_layout');
      const seenPortIds = new Set();
      const seenNodes = new Set();
      for (let i = 0; i < rawSlots.length; i += 1) {
        const slot = rawSlots[i];
        if (!isPlainRecord(slot) || hasAccessorOrDangerous(slot)) return fail('invalid_layout');
        const slotId = slot.id;
        const kind = slot.kind;
        if (!isNonEmptyTrimmed(slotId) || !isNonEmptyTrimmed(kind)) return fail('invalid_layout');

        if ((kind === 'sign' || kind === 'column') && (handleArch || entryArch) && !attachmentIds.has(slotId)) {
          gaps.push({
            scope: 'contact',
            target: slotId,
            reason: 'missing_attachment',
            detail: `layout ${kind} slot ${slotId} is missing an attachment contact spec`,
          });
        }

        const hasPort = hasOwn(slot, 'portId') && slot.portId !== undefined;
        const hasNode = hasOwn(slot, 'node') && slot.node !== undefined;
        if (hasPort && !isNonEmptyTrimmed(slot.portId)) return fail('invalid_layout');
        if (hasNode && !isNonEmptyTrimmed(slot.node)) return fail('invalid_layout');

        if (hasPort) {
          if (seenPortIds.has(slot.portId)) {
            gaps.push({
              scope: 'layout',
              target: slotId,
              reason: 'duplicate_slot_binding',
              detail: `port ${slot.portId} is referenced by multiple layout slots`,
            });
            continue;
          }
          seenPortIds.add(slot.portId);
          const port = boundPorts.get(slot.portId);
          if (!port) {
            const why = failedPorts.get(slot.portId) ?? 'missing_port';
            gaps.push({
              scope: 'layout',
              target: slotId,
              reason: 'missing_slot_binding',
              detail: `slot ${slotId} requires port ${slot.portId} (${why})`,
            });
            continue;
          }
          if (hasNode && port.node !== slot.node) {
            gaps.push({
              scope: 'layout',
              target: slotId,
              reason: 'slot_node_mismatch',
              detail: `slot ${slotId} expects node ${slot.node} but port ${slot.portId} binds ${port.node ?? 'none'}`,
            });
            continue;
          }
          portToSlot.set(slot.portId, slotId);
          slotLinks.push(
            Object.freeze({
              slotId,
              kind,
              variantId: isNonEmptyTrimmed(slot.variantId) ? slot.variantId : null,
              portId: slot.portId,
              node: port.node,
            })
          );
        } else if (hasNode) {
          if (seenNodes.has(slot.node)) {
            gaps.push({
              scope: 'layout',
              target: slotId,
              reason: 'duplicate_slot_binding',
              detail: `node ${slot.node} is referenced by multiple layout slots`,
            });
            continue;
          }
          seenNodes.add(slot.node);
          if (!verifiedNodes.has(slot.node)) {
            const why =
              failedNodes.get(slot.node) ??
              (deferredNodes.has(slot.node) ? 'unsplit_articulation_metadata' : 'missing_node');
            gaps.push({
              scope: 'layout',
              target: slotId,
              reason: 'missing_slot_binding',
              detail: `slot ${slotId} requires node ${slot.node} (${why})`,
            });
            continue;
          }
          slotLinks.push(
            Object.freeze({
              slotId,
              kind,
              variantId: isNonEmptyTrimmed(slot.variantId) ? slot.variantId : null,
              portId: null,
              node: slot.node,
            })
          );
        }
      }
    }
  }

  if (grid !== undefined && grid !== null) {
    const measured = typeof grid.solid === 'function' ? grid : handle ? buildingGrid(grid, handle) : null;
    if (!measured) {
      gaps.push({
        scope: 'contact',
        target: entryId,
        reason: 'missing_grid',
        detail: 'grid could not be resolved to a measured building grid',
      });
    } else {
      if (Array.isArray(attachments)) {
        for (let i = 0; i < attachments.length; i += 1) {
          const att = attachments[i];
          try {
            const res = surveyAttachment(measured, att);
            if (res.status !== 'passed') {
              const target = isNonEmptyTrimmed(att?.id) ? att.id : `${entryId}#${i}`;
              gaps.push({
                scope: 'contact',
                target,
                reason: res.status === 'failed' ? 'contact_failed' : 'contact_unverified',
                detail: res.findings.map((f) => f.code).sort(compareStr).join(','),
              });
            }
          } catch (err) {
            gaps.push({
              scope: 'contact',
              target: isNonEmptyTrimmed(att?.id) ? att.id : `${entryId}#${i}`,
              reason: 'invalid_attachment',
              detail: err?.message ?? 'invalid attachment declaration',
            });
          }
        }
      }
      if (handle && layout) {
        try {
          const ap = surveyApertures(entry, handle, measured, layout);
          if (ap && ap.status !== 'passed') {
            for (let i = 0; i < ap.findings.length; i += 1) {
              const f = ap.findings[i];
              gaps.push({
                scope: 'aperture',
                target: isNonEmptyTrimmed(f.subjectId) ? f.subjectId : entryId,
                reason: isNonEmptyTrimmed(f.code) ? f.code : 'aperture_failed',
                detail: '',
              });
            }
          }
        } catch (err) {
          gaps.push({
            scope: 'aperture',
            target: entryId,
            reason: 'invalid_aperture',
            detail: err?.message ?? 'aperture survey failed',
          });
        }
      }
    }
  }

  return portToSlot;
}

/**
 * Compiles verified fixture bindings from real geometry, contacts, atomic ports,
 * RoomKit layout links, and optional physical actuator sweep probes.
 *
 * @param {object} input
 * @param {object} input.entry Catalog entry / descriptor
 * @param {object | null} [input.root] Built Three.js Object3D root for node verification
 * @param {object | null} [input.layout] Resolved RoomKit layout candidate
 * @param {object | null} [input.handle] Built visual handle (optional channel override)
 * @param {object | null} [input.grid] Measured or authoring voxel grid (optional)
 * @param {Function | null} [input.blocked] Sync AABB occupancy probe for `checkActuatorSweep`
 * @param {Function | null} [input.boundsFor] Sync bind-pose bounds resolver `(node, target, spec)`
 * @param {string} [input.worldId] World ID for canonical port `subjectKey` derivation
 * @param {string} [input.hostId] Host instance ID paired with `worldId`
 * @returns {Readonly<{
 *   bindings: Readonly<{
 *     entryId: string,
 *     role: string | null,
 *     roleSource: 'declared' | null,
 *     ports: ReadonlyArray<object>,
 *     articulations: ReadonlyArray<object>,
 *     actuators: ReadonlyArray<object>,
 *     kinetics: ReadonlyArray<object>,
 *     slots: ReadonlyArray<object>,
 *     item?: object,
 *   }>,
 *   gaps: ReadonlyArray<Readonly<{ scope: string, target: string | null, reason: string, detail: string }>>,
 * }> | Readonly<{ ok: false, reason: string }>}
 */
export function compileFixtureBindings(input) {
  const fields = readAllowedInput(input);
  if (fields.ok === false) return fields;

  const { entry, root, layout, handle, grid, blocked, boundsFor, worldId, hostId } = fields;
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return fail('invalid_entry');
  const rawId = readOwnValue(entry, 'id');
  if (rawId === ACCESSOR_TAG) return fail('accessor_property');
  const rawAssetId = rawId === undefined ? readOwnValue(entry, 'assetId') : rawId;
  if (rawAssetId === ACCESSOR_TAG) return fail('accessor_property');
  if (!isNonEmptyTrimmed(rawAssetId)) return fail('invalid_entry_id');
  const entryId = rawAssetId;

  if (root !== undefined && root !== null && (typeof root !== 'object' || Array.isArray(root))) {
    return fail('invalid_root');
  }
  if (layout !== undefined && layout !== null && !isPlainRecord(layout)) {
    return fail('invalid_layout');
  }
  if (handle !== undefined && handle !== null && (typeof handle !== 'object' || Array.isArray(handle))) {
    return fail('invalid_handle');
  }
  if (grid !== undefined && grid !== null && (typeof grid !== 'object' || Array.isArray(grid))) {
    return fail('invalid_grid');
  }
  if (blocked !== undefined && blocked !== null && !isSyncFunction(blocked)) {
    return fail('invalid_blocked_probe');
  }
  if (boundsFor !== undefined && boundsFor !== null && !isSyncFunction(boundsFor)) {
    return fail('invalid_bounds_probe');
  }

  let hasIdentity = false;
  if (worldId !== undefined || hostId !== undefined) {
    if (!isNonEmptyTrimmed(worldId) || !isNonEmptyTrimmed(hostId)) {
      return fail('invalid_world_identity');
    }
    const probeKey = subjectKey({ worldId, kind: 'port', id: JSON.stringify([hostId, 'probe']) });
    if (typeof probeKey !== 'string') return probeKey;
    hasIdentity = true;
  }

  const handleFm = readOwnValue(handle, 'furnishingMeta');
  const entryFm = readOwnValue(entry, 'furnishingMeta');
  if (handleFm === ACCESSOR_TAG || entryFm === ACCESSOR_TAG) return fail('accessor_property');
  const fm = handleFm ?? entryFm ?? null;

  const rawArticulations = readOwnValue(fm, 'articulations');
  const handleKinetic = readOwnValue(handle, 'kineticParts');
  const entryKinetic = readOwnValue(entry, 'kineticParts');
  const rawKinetics = handleKinetic !== undefined ? handleKinetic : entryKinetic;
  const fmSockets = readOwnValue(fm, 'interactionSockets');
  const entrySockets = readOwnValue(entry, 'interactionSockets');
  const rawSockets = fmSockets !== undefined ? fmSockets : entrySockets;
  const handleAtomic = readOwnValue(handle, 'atomicSpec');
  const entryAtomic = readOwnValue(entry, 'atomicSpec');
  const rawAtomic = handleAtomic !== undefined ? handleAtomic : entryAtomic;

  if (
    rawArticulations === ACCESSOR_TAG ||
    handleKinetic === ACCESSOR_TAG ||
    entryKinetic === ACCESSOR_TAG ||
    fmSockets === ACCESSOR_TAG ||
    entrySockets === ACCESSOR_TAG ||
    handleAtomic === ACCESSOR_TAG ||
    entryAtomic === ACCESSOR_TAG
  ) {
    return fail('accessor_property');
  }

  const gaps = [];
  const deferredNodes = new Set();
  const deferredErr = collectDeferredMetadata(entryId, entry, handle, fm, gaps, deferredNodes);
  if (deferredErr) return deferredErr;

  const tree = root ? indexRootChildren(root) : null;
  const claimedNodes = new Set();
  const verifiedNodes = new Map();
  const failedNodes = new Map();
  const articulations = [];
  const actuators = [];
  const kinetics = [];

  const state = {
    claimedNodes,
    verifiedNodes,
    failedNodes,
    deferredNodes,
    gaps,
    articulations,
    actuators,
    kinetics,
    boundPorts: new Map(),
    failedPorts: new Map(),
    slotLinks: [],
  };

  compileArticulations(entryId, rawArticulations, tree, blocked || null, boundsFor || null, state);
  compileKineticParts(entryId, rawKinetics, tree, blocked || null, boundsFor || null, state);

  if (Array.isArray(rawSockets)) {
    for (let i = 0; i < rawSockets.length; i += 1) {
      const sock = rawSockets[i];
      if (!sock || typeof sock !== 'object') continue;
      const part = readOwnValue(sock, 'part');
      if (part === ACCESSOR_TAG) return fail('accessor_property');
      if (part !== undefined && (!isNonEmptyTrimmed(part) || !verifiedNodes.has(part))) {
        const sockId = readOwnValue(sock, 'id');
        if (sockId === ACCESSOR_TAG) return fail('accessor_property');
        gaps.push({
          scope: 'socket',
          target: isNonEmptyTrimmed(sockId) ? sockId : `${entryId}#${i}`,
          reason: 'missing_socket_part',
          detail: `socket references unavailable part ${String(part)}`,
        });
      }
    }
  }

  let item = null;
  if (rawAtomic !== undefined && rawAtomic !== null) {
    let spec;
    try {
      spec = readAtomicSpec({
        atomicSpec: rawAtomic,
        furnishingMeta: fm && typeof fm === 'object' ? fm : {},
        interactionSockets: Array.isArray(rawSockets) ? rawSockets : [],
        kineticParts: Array.isArray(rawKinetics) ? rawKinetics : [],
      });
    } catch (err) {
      gaps.push({
        scope: 'port',
        target: entryId,
        reason: 'invalid_atomic_spec',
        detail: err?.message ?? 'invalid atomicSpec',
      });
      spec = null;
    }

    if (spec?.item) {
      item = spec.item;
    } else if (spec?.ports) {
      const sorted = [...spec.ports].sort((a, b) => compareStr(a.id, b.id));
      for (let i = 0; i < sorted.length; i += 1) {
        const port = sorted[i];
        if (port.node !== undefined) {
          if (!verifiedNodes.has(port.node)) {
            const why = failedNodes.get(port.node) ?? 'missing_node';
            gaps.push({
              scope: 'port',
              target: port.id,
              reason: 'unbound_node',
              detail: `port ${port.id} references unavailable node ${port.node} (${why})`,
            });
            state.failedPorts.set(port.id, why);
            continue;
          }
        } else if ((port.kind === 'door' || port.kind === 'control') && deferredNodes.size > 0) {
          gaps.push({
            scope: 'port',
            target: port.id,
            reason: 'unsplit_port_node',
            detail: `port ${port.id} lacks a split movable node while articulationMetadata is deferred`,
          });
          state.failedPorts.set(port.id, 'unsplit_port_node');
          continue;
        }

        const at = readVec3(port.at) ?? [0, 0, 0];
        const rotation = port.rotation ? (readVec4(port.rotation) ?? DEFAULT_ROTATION) : DEFAULT_ROTATION;
        let portKey = null;
        if (hasIdentity) {
          const encoded = subjectKey({ worldId, kind: 'port', id: JSON.stringify([hostId, port.id]) });
          if (typeof encoded !== 'string') return encoded;
          portKey = encoded;
        }

        state.boundPorts.set(port.id, {
          id: port.id,
          kind: port.kind,
          socket: port.socket,
          node: port.node ?? null,
          movable: port.node != null,
          verbs: Object.freeze([...portVerbs[port.kind]]),
          at: Object.freeze(at),
          rotation: Object.isFrozen(rotation) ? rotation : Object.freeze(rotation),
          ...(port.accepts ? { accepts: Object.freeze([...port.accepts]) } : {}),
          ...(port.clearanceM ? { clearanceM: Object.freeze(port.clearanceM.map(cleanZero)) } : {}),
          ...(port.slots !== undefined ? { slots: port.slots } : {}),
          ...(port.domain !== undefined ? { domain: port.domain } : {}),
          ...(portKey !== null ? { subjectKey: portKey } : {}),
        });
      }
    }
  }

  const portToSlot = checkLayoutAndContacts(entryId, entry, handle, layout, grid, state);
  if (portToSlot && portToSlot.ok === false) return portToSlot;

  const ports = Array.from(state.boundPorts.values())
    .map((p) => {
      const slotId = portToSlot.get(p.id);
      return Object.freeze(slotId !== undefined ? { ...p, slotId } : p);
    })
    .sort((a, b) => compareStr(a.id, b.id));

  articulations.sort((a, b) => compareStr(a.node, b.node));
  actuators.sort((a, b) => compareStr(a.node, b.node));
  kinetics.sort((a, b) => compareStr(a.node, b.node));
  state.slotLinks.sort((a, b) => compareStr(a.slotId, b.slotId));

  const roleInfo = resolveFixtureRole(entry);
  return Object.freeze({
    bindings: Object.freeze({
      entryId,
      role: roleInfo ? roleInfo.role : null,
      roleSource: roleInfo ? roleInfo.source : null,
      ports: Object.freeze(ports),
      articulations: Object.freeze(articulations),
      actuators: Object.freeze(actuators),
      kinetics: Object.freeze(kinetics),
      slots: Object.freeze(state.slotLinks),
      ...(item ? { item } : {}),
    }),
    gaps: sortBodyGaps(gaps),
  });
}
