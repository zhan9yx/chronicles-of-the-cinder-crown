import * as THREE from 'three';
import { checkFamilyModel, familyLook } from '../../ai/ecology/FamilyProfile.js';
import { appearance as makeAppearance } from '../../ai/ecology/VariantSpawner.js';
import { compensateMountedNodeRigidWorldMatrix, toThreeMatrix4, validateAttachmentMatrix }
  from '../../physics/RigAttachmentResolver.js';
import { ResourceScope } from '../ResourceScope.js';
import { copyVoxelGeometry, SpecialMaterialChannels, voxelSurfaceChannel }
  from '../asset_runtime/SpecialMaterialChannels.js';
import { motionDNA, phaseFor } from './CreatureMotionDNA.js';
import { EXTENDED_CREATURE_CLIPS } from './CreatureActions.js';
import { resolveMotionClip } from './MotionVariants.js';
import { declaredLooks } from './FamilyCoverage.js';
import {
  compileBodyBindings, inspectWearableDescriptor, sortBodyGaps, validateWearableBuffer,
} from './BodyBindings.js';
import { familyBindings } from './FamilyBindings.js';
import { creatureVocabulary } from './CreatureVocabulary.js';
import { readSocketBindings } from './SocketBindings.js';
import { activityMatrix } from '../../ai/ecology/families/ActivityMatrix.js';

const TUPLE_FIELDS = Object.freeze(['familyId', 'rank', 'specialty', 'form', 'regional']);
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_OBJECT = Object.freeze({});
const EMPTY_CUE_REPORT = Object.freeze({ resolved: EMPTY_ARRAY, fallbacks: EMPTY_ARRAY, nowSimMs: null });
const MAX_FALLBACK_STEPS = 8;
const CUE_ALLOWED_KEYS = Object.freeze([
  'sourceId', 'startSimMs', 'endSimMs', 'anchorId', 'targetId', 'phase', 'u', 'weight',
  'primitive', 'key', 'socialRole', 'isPublic', 'publicEvidence', 'tellKind',
  'targetLocal', 'surface', 'timeline', 'equipment', 'authorizedSkills',
  'brokenParts', 'occupiedHands', 'skillId', 'handAction', 'allowPreviewGauge',
  'supports', 'baseClip', 'context', 'restart', 'interrupt', 'cancelled',
  'environment', 'hasLoad', 'load',
]);
const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const NUMERIC_KEY_RE = /^\d+$/;
const isSafeKey = value => typeof value === 'string' && value.length > 0 && value.trim() === value && !DANGEROUS_KEYS.has(value);
const isSafeSocketId = value => isSafeKey(value) && value !== 'root' && value !== '__display_stand' && !NUMERIC_KEY_RE.test(value);
const isSafeParentBoneId = value => isSafeKey(value) && value !== 'root' && value !== '__display_stand';

let cachedDefaultBodyBindings = null;
function getDefaultBodyBindings() {
  cachedDefaultBodyBindings ??= compileBodyBindings(familyBindings);
  return cachedDefaultBodyBindings;
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return false;
  for (const key of DANGEROUS_KEYS) if (hasOwn(value, key)) return false;
  return true;
}

function hasOwnAccessor(obj, key) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  return Boolean(desc && !hasOwn(desc, 'value'));
}

function readOwnEnumerableData(obj, key) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, present: false, value: undefined };
  if (!desc.enumerable || !hasOwn(desc, 'value')) return { ok: false, present: true, value: undefined };
  return { ok: true, present: true, value: desc.value };
}

function selectLiveSocketSource(handle, motion) {
  const hDesc = Object.getOwnPropertyDescriptor(handle, 'sockets');
  if (hDesc) {
    if (!hDesc.enumerable || !hasOwn(hDesc, 'value')) return handle;
  } else if ('sockets' in handle) {
    return handle;
  }
  if (motion && motion !== handle && typeof motion === 'object') {
    const mDesc = Object.getOwnPropertyDescriptor(motion, 'sockets');
    if (mDesc) {
      if (!mDesc.enumerable || !hasOwn(mDesc, 'value')) return motion;
      if (mDesc.value !== undefined && (!hDesc || mDesc.value !== hDesc.value)) return motion;
    }
  }
  return handle;
}

function copySocketProperty(target, source) {
  if (!source || typeof source !== 'object') return false;
  const desc = Object.getOwnPropertyDescriptor(source, 'sockets');
  if (desc) {
    if (desc.enumerable && hasOwn(desc, 'value')) target.sockets = desc.value;
    else Object.defineProperty(target, 'sockets', desc);
    return true;
  }
  if ('sockets' in source) {
    Object.defineProperty(target, 'sockets', { enumerable: false, value: undefined });
    return true;
  }
  return false;
}

function buildBodyBindingNodes(group, handle, driver, socketSnap, hasSocketProp) {
  const rawJoints = handle.joints ?? driver?.handle?.joints;
  if (!hasSocketProp) return rawJoints ?? group;
  if (rawJoints && (rawJoints instanceof Map || isPlainRecord(rawJoints))) {
    const nodes = { root: group, bones: rawJoints, disposed: socketSnap.disposed };
    copySocketProperty(nodes, socketSnap);
    return nodes;
  }
  if (Array.isArray(rawJoints)) {
    const bonesMap = new Map();
    let unique = true;
    for (let i = 0; i < rawJoints.length; i += 1) {
      const item = rawJoints[i];
      if (!item || typeof item !== 'object' || !isSafeKey(item.name) || bonesMap.has(item.name)) {
        unique = false;
        break;
      }
      bonesMap.set(item.name, item);
    }
    if (unique) {
      const nodes = { root: group, bones: bonesMap, disposed: socketSnap.disposed };
      copySocketProperty(nodes, socketSnap);
      return nodes;
    }
    return rawJoints;
  }
  return group;
}

function normalizeBrokenPart(raw) {
  if (typeof raw !== 'string') return null;
  const low = raw.trim().toLowerCase();
  if (low === 'arm_l' || low === 'left_arm' || low === 'hand_l') return 'arm_L';
  if (low === 'arm_r' || low === 'right_arm' || low === 'hand_r') return 'arm_R';
  if (low === 'head') return 'head';
  if (low === 'jaw') return 'jaw';
  if (low === 'torso' || low === 'chest') return 'torso';
  if (low === 'leg' || low === 'legs' || low.startsWith('leg_')) return 'legs';
  if (low === 'wing_l' || low === 'left_wing') return 'wing_L';
  if (low === 'wing_r' || low === 'right_wing') return 'wing_R';
  if (low === 'wing' || low === 'wings') return 'wings';
  return null;
}

function lookupMatrixEntry(familyId, activity, socialRole = null) {
  if (!isSafeKey(familyId) || !isSafeKey(activity) || !hasOwn(activityMatrix, familyId)) return null;
  const row = activityMatrix[familyId];
  let fallback = null;
  for (const list of [row.reactions, row.routines]) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item || item.activity !== activity) continue;
      if (socialRole && item.trigger?.role === socialRole) return item;
      if (!fallback) fallback = item;
    }
  }
  return fallback;
}

function sanitizeCue(rawCue, activity) {
  if (!isPlainRecord(rawCue)) return { ok: false, reason: 'invalid_cue' };
  const clean = {};
  for (const key of CUE_ALLOWED_KEYS) {
    if (!hasOwn(rawCue, key)) continue;
    if (hasOwnAccessor(rawCue, key)) return { ok: false, reason: 'invalid_cue' };
    const val = rawCue[key];
    if (val !== undefined) clean[key] = val;
  }
  const isPublic = clean.isPublic === true || clean.publicEvidence === true;
  if (!isPublic && hasOwn(clean, 'tellKind')) delete clean.tellKind;
  if ((activity === 'parley_tell' || hasOwn(rawCue, 'tellKind')) && !isPublic) {
    clean.isPublic = false;
    clean.publicEvidence = false;
  }
  if (clean.sourceId !== undefined && !isSafeKey(clean.sourceId)) return { ok: false, reason: 'invalid_cue' };
  return { ok: true, cue: clean };
}

function hasIntactChain(driverCaps, chainName, brokenSet) {
  if (brokenSet.has(chainName)) return false;
  if ((chainName === 'wing_L' || chainName === 'wing_R') && brokenSet.has('wings')) return false;
  const chains = driverCaps?.chains;
  if (!chains || typeof chains !== 'object') return true;
  if (!hasOwn(chains, chainName)) return false;
  const val = chains[chainName];
  return val === true || (Array.isArray(val) && val.length > 0);
}

function checkDynamicBroken(key, brokenSet, driverCaps) {
  if (!brokenSet.size) return null;
  const entry = creatureVocabulary.get(key);
  if (!entry) return null;
  if (entry.requiresBothHandsFree && (brokenSet.has('arm_L') || brokenSet.has('arm_R'))) return 'broken_limb';
  if (entry.requiresLeftHandFree && brokenSet.has('arm_L')) return 'broken_limb';
  for (const ch of entry.allChains ?? EMPTY_ARRAY) {
    if (ch === 'free_hand') {
      if (!hasIntactChain(driverCaps, 'arm_L', brokenSet) && !hasIntactChain(driverCaps, 'arm_R', brokenSet)) {
        return 'broken_limb';
      }
    } else if (!hasIntactChain(driverCaps, ch, brokenSet)) {
      if (brokenSet.has(ch) || (ch === 'hind_legs' && brokenSet.has('legs'))) return 'broken_limb';
    }
  }
  if (Array.isArray(entry.anyChains) && entry.anyChains.length > 0) {
    let anyIntact = false;
    let sawBroken = false;
    for (const ch of entry.anyChains) {
      if (ch === 'free_hand') {
        if (hasIntactChain(driverCaps, 'arm_L', brokenSet) || hasIntactChain(driverCaps, 'arm_R', brokenSet)) {
          anyIntact = true;
          break;
        }
        if (brokenSet.has('arm_L') || brokenSet.has('arm_R')) sawBroken = true;
      } else if (hasIntactChain(driverCaps, ch, brokenSet)) {
        anyIntact = true;
        break;
      } else if (brokenSet.has(ch)) {
        sawBroken = true;
      }
    }
    if (!anyIntact && sawBroken) return 'broken_limb';
  }
  return null;
}

function resolveCueForDriver(rawCue, activity, familyId, driver, driverCaps, clip, params, effectiveEquipment) {
  const checked = sanitizeCue(rawCue, activity);
  if (!checked.ok) {
    return {
      cue: null,
      fallback: Object.freeze({ sourceId: null, requested: null, actual: null, fallbackClip: null, reason: checked.reason }),
    };
  }
  const clean = checked.cue;
  const sourceId = isSafeKey(clean.sourceId) ? clean.sourceId : null;
  const matrixEntry = lookupMatrixEntry(familyId, activity, isSafeKey(clean.socialRole) ? clean.socialRole : null);
  let requested = isSafeKey(clean.key) ? clean.key : (isSafeKey(clean.primitive) ? clean.primitive : null);
  if (!requested && matrixEntry) {
    requested = (matrixEntry.anchor?.contact === true && !clean.anchorId)
      ? (matrixEntry.fallback?.primitive ?? null)
      : (matrixEntry.primitive ?? null);
  }
  if (!requested) return { cue: null, fallback: null };
  if (clean.interrupt === true || clean.cancelled === true || clean.timeline?.cancelled === true) {
    return { cue: Object.freeze({ ...clean }), fallback: null };
  }
  if (typeof driver?.resolveAction !== 'function') {
    return {
      cue: null,
      fallback: Object.freeze({
        sourceId, requested, actual: null, fallbackClip: null, reason: 'unverified_driver_capability',
      }),
    };
  }
  const brokenSet = new Set();
  const brokenSrc = clean.brokenParts !== undefined ? clean.brokenParts : params.brokenParts;
  if (Array.isArray(brokenSrc) || brokenSrc instanceof Set) {
    for (const part of brokenSrc) {
      const norm = normalizeBrokenPart(part);
      if (norm) brokenSet.add(norm);
    }
  }
  const ctx = {};
  if (activity) ctx.activity = activity;
  const equip = clean.equipment !== undefined ? clean.equipment : effectiveEquipment;
  if (equip !== undefined) ctx.equipment = equip;
  const auth = clean.authorizedSkills !== undefined ? clean.authorizedSkills : params.authorizedSkills;
  if (auth !== undefined) ctx.authorizedSkills = auth;
  const occ = clean.occupiedHands !== undefined ? clean.occupiedHands : params.occupiedHands;
  if (occ !== undefined) ctx.occupiedHands = occ;
  if (brokenSrc !== undefined) ctx.brokenParts = brokenSrc;
  const skillId = clean.skillId !== undefined ? clean.skillId : params.skillId;
  if (skillId !== undefined) ctx.skillId = skillId;
  const tl = clean.timeline !== undefined ? clean.timeline : params.timeline;
  if (tl !== undefined) ctx.timeline = tl;
  const targetLocal = clean.targetLocal !== undefined ? clean.targetLocal : params.targetLocal;
  if (targetLocal !== undefined) ctx.targetLocal = targetLocal;
  const surface = clean.surface !== undefined ? clean.surface : params.surface;
  if (surface !== undefined) ctx.surface = surface;
  const env = clean.environment !== undefined ? clean.environment : params.environment;
  if (env !== undefined) ctx.environment = env;
  if (clean.anchorId != null) ctx.anchorId = clean.anchorId;
  if (clean.targetId != null) ctx.targetId = clean.targetId;
  if (clean.isPublic !== undefined) ctx.isPublic = clean.isPublic;
  if (clean.publicEvidence !== undefined) ctx.publicEvidence = clean.publicEvidence;
  if (clean.allowPreviewGauge !== undefined) ctx.allowPreviewGauge = clean.allowPreviewGauge;
  else if (params.allowPreviewGauge !== undefined) ctx.allowPreviewGauge = params.allowPreviewGauge;
  if (clean.hasLoad !== undefined) ctx.hasLoad = clean.hasLoad;
  else if (params.hasLoad !== undefined) ctx.hasLoad = params.hasLoad;
  if (clean.load !== undefined) ctx.load = clean.load;
  else if (params.load !== undefined) ctx.load = params.load;

  const queue = [requested];
  const visited = new Set();
  let firstReason = null;
  let steps = 0;
  while (queue.length > 0 && steps < MAX_FALLBACK_STEPS) {
    const candidate = queue.shift();
    if (!isSafeKey(candidate) || visited.has(candidate)) continue;
    visited.add(candidate);
    steps += 1;
    const cat = creatureVocabulary.categoryOf(candidate);
    if (cat === 'base') {
      return {
        cue: null,
        fallback: Object.freeze({
          sourceId, requested, actual: null, fallbackClip: candidate, reason: firstReason ?? 'base_clip_fallback',
        }),
      };
    }
    let reason = null;
    let resFallback = null;
    if (cat === 'primitive') {
      if (candidate === 'glance' && activity === 'parley_tell' && clean.isPublic !== true && clean.publicEvidence !== true) {
        reason = 'missing_public_evidence';
      } else {
        reason = checkDynamicBroken(candidate, brokenSet, driverCaps);
      }
      if (reason === null) {
        const res = driver.resolveAction(candidate, ctx, clip);
        if (res?.ok === true) {
          const out = { ...clean, primitive: candidate };
          delete out.key;
          if (out.timeline === undefined && tl !== undefined) out.timeline = tl;
          if (out.targetLocal === undefined && targetLocal !== undefined) out.targetLocal = targetLocal;
          if (out.surface === undefined && surface !== undefined) out.surface = surface;
          return {
            cue: Object.freeze(out),
            fallback: candidate === requested
              ? null
              : Object.freeze({ sourceId, requested, actual: candidate, fallbackClip: null, reason: firstReason }),
          };
        }
        reason = res?.reason ?? 'rejected';
        resFallback = res?.fallback ?? null;
      }
    } else {
      reason = cat ? 'unsupported_overlay_category' : 'unknown_action';
    }
    if (firstReason === null) firstReason = reason;
    if (candidate === requested && matrixEntry?.fallback) {
      for (const alt of matrixEntry.fallback.alternatives ?? EMPTY_ARRAY) {
        if (alt && (alt.when === reason || alt.reason === reason)) {
          queue.push(alt.primitive ?? alt.baseClip);
        }
      }
      queue.push(matrixEntry.fallback.primitive ?? matrixEntry.fallback.baseClip);
    }
    if (resFallback) queue.push(resFallback);
    for (const fb of creatureVocabulary.get(candidate)?.fallbacks ?? EMPTY_ARRAY) queue.push(fb);
  }
  return {
    cue: null,
    fallback: Object.freeze({
      sourceId, requested, actual: null, fallbackClip: null, reason: firstReason ?? 'rejected',
    }),
  };
}

function buildEquipmentSlotSummary(bodyBinding) {
  const raw = bodyBinding?.equipmentSlots?.slots;
  if (!isPlainRecord(raw)) return EMPTY_OBJECT;
  const out = {};
  for (const slotId of Object.keys(raw).sort()) {
    const row = raw[slotId];
    if (!isPlainRecord(row)) continue;
    out[slotId] = Object.freeze({
      bound: row.bound === true,
      socketId: typeof row.socketId === 'string' ? row.socketId : null,
      parentBoneId: typeof row.parentBoneId === 'string' ? row.parentBoneId : null,
      reason: row.bound === true ? null : (typeof row.reason === 'string' ? row.reason : 'unbound'),
    });
  }
  return Object.freeze(out);
}

function buildCapabilities({
  spec, lod, handle, driver, driverCaps, bodyBinding, availableActions, drivenExclusive,
  mountedEquipment, mountedWeaponClasses, liveSocketIds,
}) {
  const hasDriver = Boolean(driver);
  const equipmentSlots = buildEquipmentSlotSummary(bodyBinding);
  const mountedIds = Object.freeze(mountedEquipment.map(item => item.itemId));
  if (!hasDriver) {
    return Object.freeze({
      hasDriver: false,
      archetype: bodyBinding?.archetype ?? spec.family.archetype,
      lod,
      lodStep: handle.lodStep ?? (lod + 1),
      fitted: false,
      preset: null,
      availableActions,
      exclusive: EMPTY_ARRAY,
      base: availableActions,
      conditional: EMPTY_ARRAY,
      variants: EMPTY_ARRAY,
      primitives: EMPTY_ARRAY,
      legacyWrappers: EMPTY_ARRAY,
      rejected: EMPTY_ARRAY,
      implementations: EMPTY_ARRAY,
      chains: EMPTY_OBJECT,
      appendageChains: Array.isArray(bodyBinding?.appendageChains) ? bodyBinding.appendageChains : EMPTY_ARRAY,
      brokenChains: EMPTY_ARRAY,
      duplicateBilateral: EMPTY_ARRAY,
      emptyBones: EMPTY_ARRAY,
      independentEars: false,
      orientedTorso: false,
      fixedRoot: false,
      sockets: liveSocketIds,
      anchors: EMPTY_ARRAY,
      anchorAliases: EMPTY_OBJECT,
      equipmentSlots,
      mountedEquipment: mountedIds,
      hasBodyBinding: false,
    });
  }
  const base = [], conditional = [], variants = [], primitives = [], legacyWrappers = [], rejected = [];
  const capCtx = mountedWeaponClasses.length > 0 ? { equipment: mountedWeaponClasses } : EMPTY_OBJECT;
  const listed = typeof driver.listCapabilities === 'function' ? driver.listCapabilities(capCtx) : null;
  if (listed?.ok === true) {
    for (const row of listed.supported ?? EMPTY_ARRAY) {
      if (!isSafeKey(row?.key)) continue;
      if (row.category === 'base') base.push(row.key);
      else if (row.category === 'conditional') conditional.push(row.key);
      else if (row.category === 'variant') variants.push(row.key);
      else if (row.category === 'primitive') primitives.push(row.key);
      else if (row.category === 'legacy_wrapper') legacyWrappers.push(row.key);
    }
    for (const row of listed.rejected ?? EMPTY_ARRAY) {
      if (!isSafeKey(row?.key)) continue;
      rejected.push(Object.freeze({
        key: row.key,
        reason: typeof row.reason === 'string' ? row.reason : 'rejected',
        fallback: typeof row.fallback === 'string' ? row.fallback : null,
      }));
    }
  }
  const sortFrozen = list => Object.freeze([...new Set(list)].sort());
  return Object.freeze({
    hasDriver: true,
    archetype: driverCaps?.archetype ?? bodyBinding?.archetype ?? spec.family.archetype,
    lod,
    lodStep: handle.lodStep ?? (lod + 1),
    fitted: Boolean(driverCaps?.fitted),
    preset: driverCaps?.preset ?? null,
    availableActions,
    exclusive: sortFrozen(drivenExclusive),
    base: base.length ? sortFrozen(base) : availableActions,
    conditional: sortFrozen(conditional),
    variants: sortFrozen(variants),
    primitives: sortFrozen(primitives),
    legacyWrappers: sortFrozen(legacyWrappers),
    rejected: Object.freeze(rejected),
    implementations: driverCaps?.implementations ?? EMPTY_ARRAY,
    chains: driverCaps?.chains ?? EMPTY_OBJECT,
    appendageChains: driverCaps?.appendageChains ?? EMPTY_ARRAY,
    brokenChains: driverCaps?.brokenChains ?? EMPTY_ARRAY,
    duplicateBilateral: driverCaps?.duplicateBilateral ?? EMPTY_ARRAY,
    emptyBones: driverCaps?.emptyBones ?? EMPTY_ARRAY,
    independentEars: Boolean(driverCaps?.independentEars),
    orientedTorso: Boolean(driverCaps?.orientedTorso),
    fixedRoot: Boolean(driverCaps?.fixedRoot),
    sockets: driverCaps?.sockets ?? liveSocketIds,
    anchors: driverCaps?.anchors ?? EMPTY_ARRAY,
    anchorAliases: driverCaps?.anchorAliases ?? EMPTY_OBJECT,
    equipmentSlots,
    mountedEquipment: mountedIds,
    hasBodyBinding: Boolean(driverCaps?.hasBodyBinding),
  });
}

// Give visual adapters only the eight public fields, never a mutable roster or inventory.
function snapshot(input) {
  const { actorId, speciesId, biomeId, tier, morphHash, equippedIds } = input;
  if (!Array.isArray(equippedIds) || new Set(equippedIds).size !== equippedIds.length ||
      !Array.from(equippedIds).every(id => typeof id === 'string' && id.trim())) {
    throw TypeError('Invalid appearance equipment');
  }
  const copy = makeAppearance(actorId, speciesId, biomeId, tier, morphHash, equippedIds);
  if (copy.appearanceHash !== input.appearanceHash || copy.paletteId !== input.paletteId) {
    throw TypeError('Inconsistent creature appearance');
  }
  Object.freeze(copy.equippedIds);
  return Object.freeze(copy);
}

function selectModel(spec, requested, resolveEntry, tier) {
  const candidates = [requested];
  const table = spec?.family?.lookTable;
  const slot = table && Array.isArray(table.tiers) && Number.isInteger(tier) ? table.tiers[tier] : null;
  const defaultForm = typeof slot?.defaultForm === 'string' ? slot.defaultForm : 'base';
  // A missing shape may use its tier default (or base for legacy). Never shed role, rank or regional marking.
  if (requested.form !== defaultForm) {
    const fallback = Object.freeze({ ...requested, form: defaultForm });
    const reachable = !Array.isArray(slot?.looks) ||
      slot.looks.some(row => TUPLE_FIELDS.every(field => row[field] === fallback[field]));
    if (reachable) candidates.push(fallback);
  }
  let lastReason = 'missing_model';
  for (let i = 0; i < candidates.length; i += 1) {
    const look = candidates[i];
    const entry = resolveEntry(look);
    if (!entry) {
      lastReason = 'missing_model';
      continue;
    }
    if (declaredLooks(spec, entry)(look)) {
      return { entry, look, lookFallbackReason: i === 0 ? null : 'missing_form_fallback' };
    }
    lastReason = 'undeclared_look_tuple';
  }
  throw Object.assign(
    RangeError('No matching family model for ' + JSON.stringify(requested)),
    { reason: lastReason, requested, actual: null },
  );
}

// Some greedy buffers mix triangle windings. Fix the private copy before single-sided rendering.
function orientFaces(geometry) {
  const { position, normal } = geometry.attributes, indices = geometry.index?.array;
  if (!indices || !normal) return;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < indices.length; i += 3) {
    a.fromBufferAttribute(position, indices[i]);
    b.fromBufferAttribute(position, indices[i + 1]).sub(a);
    c.fromBufferAttribute(position, indices[i + 2]).sub(a);
    if (b.cross(c).dot(n.fromBufferAttribute(normal, indices[i])) < 0) {
      const second = indices[i + 1];
      indices[i + 1] = indices[i + 2];
      indices[i + 2] = second;
    }
  }
}

function articulatedGroup(root, channels, scope) {
  const group = new THREE.Group();
  function append(joint, parent) {
    const pivot = new THREE.Group();
    pivot.name = joint.name;
    pivot.position.copy(joint.position);
    pivot.rotation.set(joint.rotation.x, joint.rotation.y, joint.rotation.z);
    parent.add(pivot);
    for (const buffer of joint.buffers) {
      const geometry = copyVoxelGeometry(buffer);
      scope.trackGeometry(geometry);
      orientFaces(geometry);
      const key = voxelSurfaceChannel(buffer.materialKey) ?? 'opaque_voxel';
      const mesh = new THREE.Mesh(geometry, channels.get(key));
      channels.bind(mesh, key);
      pivot.add(mesh);
    }
    for (const child of joint.children) append(child, pivot);
  }
  append(root, group);
  return group;
}

function visibleModel(group) {
  if (!group?.isObject3D || group.parent) return false;
  let surface = false, stand = false;
  group.traverse(node => {
    if (node.name === '__display_stand' || node.userData.isDisplayStand) stand = true;
    if (node.isMesh && node.geometry?.attributes.position?.count >= 3) surface = true;
  });
  return surface && !stand;
}

function bindModel(handle, ctx, scope) {
  const raw = handle.object3D;
  let group = handle.group ?? raw;
  if (!group?.isObject3D && raw?.isBone) {
    if (!handle.bindMotion) throw TypeError('Unbound creature joints');
    group = articulatedGroup(raw, ctx.channels, scope);
  }
  if (!visibleModel(group)) throw TypeError('Missing or invalid creature group');
  scope.track(group);
  if (handle.bindMotion) {
    const driver = handle.bindMotion(group, ctx.motionProfile, ctx.instanceId);
    if (typeof driver?.dispose === 'function') scope.trackDisposable(driver);
    if (typeof driver?.update !== 'function') throw TypeError('Invalid creature pose binding');
    return { group, sample:driver.update.bind(driver), motion:driver.handle, driver };
  }
  return { group, sample:handle.animate.bind(handle), driver:null };
}

function countBones(group) {
  const counts = new Map();
  group.traverse(node => {
    if (node === group || !node.name || node.name === '__display_stand' || node.userData?.isDisplayStand) return;
    counts.set(node.name, (counts.get(node.name) ?? 0) + 1);
  });
  return counts;
}

// A fitted projection may use a verified live socket, or an authored socket on an existing unique bone.
// Arrays, descriptor objects, and bad containers on live handle.sockets report invalid_live_sockets only.
function socketMap(group, socketSnap, rootJointObj, entry, extraSockets, emptyBones, gaps) {
  const sockets = new Map();
  const duplicated = new Set();
  const liveRes = readSocketBindings(socketSnap, group);
  for (let i = 0; i < liveRes.gaps.length; i += 1) {
    const gap = liveRes.gaps[i];
    if (gaps) gaps.push(gap);
    if (gap.reason === 'duplicate_socket' && isSafeKey(gap.target)) duplicated.add(gap.target);
  }
  const liveEntries = Object.entries(liveRes.live);
  for (let i = 0; i < liveEntries.length; i += 1) {
    const [id, row] = liveEntries[i];
    if (duplicated.has(id)) continue;
    if (row.node === rootJointObj || (!hasOwnAccessor(row.node, 'name') && row.node.name === 'root')) {
      if (gaps) {
        gaps.push({
          scope: 'socket',
          target: id,
          reason: 'invalid_live_sockets',
          detail: `live socket ${id} cannot target rig root bone`,
        });
      }
      continue;
    }
    if (row.parentBoneId && emptyBones?.has(row.parentBoneId)) {
      if (gaps) {
        gaps.push({
          scope: 'socket',
          target: id,
          reason: 'empty_bone',
          detail: `live socket ${id} parent bone ${row.parentBoneId} is empty`,
        });
      }
      continue;
    }
    sockets.set(id, { parent: row.node, rigid: row.rigid, source: 'live' });
  }
  const seen = new Set();
  const addAuthored = (list, detectDuplicate) => {
    if (!Array.isArray(list)) return;
    for (const socket of list) {
      if (!isPlainRecord(socket)) continue;
      const idProp = readOwnEnumerableData(socket, 'socketId');
      const pbProp = readOwnEnumerableData(socket, 'parentBoneId');
      if (!idProp.ok || !pbProp.ok || !isSafeSocketId(idProp.value) || !isSafeParentBoneId(pbProp.value)) continue;
      if (hasOwnAccessor(socket, 'position') || hasOwnAccessor(socket, 'localMatrix') || hasOwnAccessor(socket, 'inheritScale')) {
        continue;
      }
      const socketId = idProp.value;
      const parentBoneId = pbProp.value;
      if (detectDuplicate) {
        if (seen.has(socketId)) {
          duplicated.add(socketId);
          sockets.delete(socketId);
          if (gaps) {
            gaps.push({ scope: 'socket', target: socketId, reason: 'duplicate_socket', detail: `duplicate authored socket ${socketId}` });
          }
          continue;
        }
        seen.add(socketId);
      }
      if (duplicated.has(socketId)) continue;
      if (sockets.has(socketId) || emptyBones?.has(parentBoneId)) continue;
      const parents = group.getObjectsByProperty('name', parentBoneId).filter(
        node => node !== group && node !== rootJointObj && node.name !== '__display_stand' &&
          !node.userData?.isDisplayStand && node.userData?.socketId === undefined,
      );
      if (parents.length !== 1) continue;
      const p = socket.position;
      if (socket.localMatrix != null ? !Array.isArray(socket.localMatrix) || socket.localMatrix.length !== 16 :
        !p || ![p.x, p.y, p.z].every(Number.isFinite)) continue;
      const matrix = toThreeMatrix4(socket);
      if (validateAttachmentMatrix(matrix).ok) {
        sockets.set(socketId, { parent: parents[0], matrix, rigid: socket.inheritScale === false, source: 'authored' });
      }
    }
  };
  addAuthored(entry.creatureMeta?.sockets, true);
  addAuthored(extraSockets, false);
  return sockets;
}

function mountDescriptor(piece, itemId, sockets, bones, ctx, part, rigid, gaps) {
  const pieceId = piece.itemId ?? piece.garmentMeta?.id;
  if (pieceId !== itemId) {
    throw Object.assign(new Error('Incompatible wearable identity: ' + itemId),
      { reason:'incompatible_wearable', target:itemId });
  }
  const hasBone = id => bones.get(id) === 1;
  const inspected = inspectWearableDescriptor(piece, { hasBone, hasSocket:id => sockets.has(id) });
  if (!inspected.ok) {
    for (const gap of inspected.gaps) gaps.push(gap);
    const first = inspected.gaps[0];
    throw Object.assign(new Error(`${first.reason}: ${first.target ?? itemId}`),
      { reason:first.reason, target:first.target ?? itemId });
  }
  if (inspected.panelSockets.length > 0) {
    const gap = { scope:'wearable', target:itemId, reason:'unsupported_cloth_panel',
      detail:'creature visual mount does not simulate avatar cloth panels' };
    gaps.push(gap);
    throw Object.assign(new Error('Unsupported cloth panel on creature: ' + itemId),
      { reason:gap.reason, target:itemId });
  }
  const reserved = [];
  for (const [socketId, buffers] of Object.entries(piece.wearableParts ?? {})) {
    const socket = sockets.get(socketId);
    if (!socket) {
      const gap = { scope:'wearable', target:socketId, reason:'missing_socket', detail:`socket ${socketId} unavailable` };
      gaps.push(gap);
      throw Object.assign(new Error('Missing compatible socket: ' + socketId),
        { reason:'missing_socket', target:socketId });
    }
    const frame = new THREE.Group();
    frame.name = socketId;
    if (socket.matrix) frame.applyMatrix4(socket.matrix);
    part.track(frame);
    for (const buffer of buffers) {
      const checked = validateWearableBuffer(buffer);
      if (!checked.ok) {
        gaps.push({ scope:'wearable', target:socketId, reason:checked.reason, detail:checked.detail });
        throw Object.assign(new Error(checked.detail), { reason:checked.reason, target:socketId });
      }
      const geometry = copyVoxelGeometry(checked.source);
      part.trackGeometry(geometry);
      const key = voxelSurfaceChannel(checked.materialKey) ?? 'opaque_voxel';
      const mesh = new THREE.Mesh(geometry, ctx.channels.get(key));
      mesh.name = itemId + '/' + socketId;
      mesh.userData = { itemId, socketId };
      ctx.channels.bind(mesh, key);
      frame.add(mesh);
    }
    reserved.push({ socketId, socket, frame });
  }
  for (const { socketId, socket, frame } of reserved) {
    socket.parent.add(frame);
    if (socket.rigid) {
      compensateMountedNodeRigidWorldMatrix(frame);
      rigid.push(frame);
    }
    sockets.delete(socketId);
  }
  return reserved.map(row => row.socketId);
}

function readExplicitWeaponClass(piece) {
  const raw = piece?.weaponClass ?? piece?.equipmentClass ?? piece?.garmentMeta?.weaponClass;
  return isSafeKey(raw) ? raw : null;
}

function dress(group, socketSnap, rootJointObj, entry, ctx, wear, scope, binding, gaps) {
  const rigid = [], missing = [], mounted = [], mountedClassSet = new Set();
  const emptyBones = Array.isArray(binding?.skeleton?.emptyBones) && binding.skeleton.emptyBones.length > 0
    ? new Set(binding.skeleton.emptyBones)
    : null;
  const sockets = socketMap(group, socketSnap, rootJointObj, entry, binding?.wearable?.declaredSockets, emptyBones, gaps);
  const liveSocketIds = Object.freeze([...sockets.keys()].sort());
  if (!ctx.appearance.equippedIds.length) {
    return { rigid, mounted: EMPTY_ARRAY, missing: EMPTY_ARRAY, mountedWeaponClasses: EMPTY_ARRAY, liveSocketIds };
  }
  const bones = countBones(group);
  const allowedWeaponClasses = Array.isArray(binding?.equipmentSlots?.weaponClasses)
    ? binding.equipmentSlots.weaponClasses
    : (Array.isArray(binding?.capabilities?.weaponClasses) ? binding.capabilities.weaponClasses : null);
  const recordMounted = (itemId, socketIds, kind, piece) => {
    const weaponClass = readExplicitWeaponClass(piece);
    if (weaponClass) {
      if (!allowedWeaponClasses || allowedWeaponClasses.includes(weaponClass)) {
        mountedClassSet.add(weaponClass);
      } else {
        gaps.push({
          scope: 'equipment',
          target: itemId,
          reason: 'disallowed_weapon_class',
          detail: `weapon class ${weaponClass} disallowed for ${ctx.look.familyId}`,
        });
      }
    }
    mounted.push(Object.freeze({
      itemId,
      socketIds: Object.freeze([...socketIds].sort()),
      kind,
      ...(weaponClass ? { weaponClass } : {}),
    }));
  };
  for (const itemId of [...ctx.appearance.equippedIds].sort()) {
    const part = scope.createChildScope(itemId);
    try {
      if (!sockets.size) {
        throw Object.assign(new Error('No compatible creature socket'),
          { reason:'missing_socket', target:itemId });
      }
      const piece = wear?.(itemId, {
        mode:'wearable', archetype:ctx.motionProfile.archetype, socketIds:[...sockets.keys()],
        look:ctx.look, appearance:ctx.appearance, lodLevel:ctx.lodLevel, channels:ctx.channels,
      });
      if (piece?.rigSchema === 'voxel_v3_wearable') {
        let usedSockets = [];
        try {
          usedSockets = mountDescriptor(piece, itemId, sockets, bones, ctx, part, rigid, gaps);
        } finally {
          piece.dispose?.();
        }
        recordMounted(itemId, usedSockets, 'descriptor', piece);
        continue;
      }
      if (piece && typeof piece === 'object' && piece.rigSchema !== 'voxel_v3_wearable' &&
          typeof piece.socketId !== 'string' &&
          (piece.category === 'garment' || piece.garmentMeta != null || piece.slot != null)) {
        if (typeof piece.dispose === 'function') part.trackDisposable(piece);
        gaps.push({ scope:'wearable', target:itemId, reason:'static_legacy_garment',
          detail:'missing voxel_v3_wearable descriptor and independent wearable parts' });
        throw Object.assign(new Error('Static legacy garment lacks independent wearable parts'),
          { reason:'static_legacy_garment', target:itemId });
      }
      if (typeof piece?.dispose !== 'function') {
        throw Object.assign(new Error('Missing fitted wearable'),
          { reason:'missing_wearable', target:itemId });
      }
      part.trackDisposable(piece);
      const socket = sockets.get(piece.socketId);
      if (!socket || piece.itemId !== itemId || !visibleModel(piece.group)) {
        const missingSock = !socket && piece.itemId === itemId;
        throw Object.assign(
          new Error(missingSock ? 'Missing compatible socket: ' + piece.socketId : 'Incompatible wearable or socket'),
          { reason:missingSock ? 'missing_socket' : 'incompatible_wearable',
            target:missingSock ? (piece.socketId ?? itemId) : itemId },
        );
      }
      const frame = new THREE.Group();
      frame.name = piece.socketId;
      if (socket.matrix) frame.applyMatrix4(socket.matrix);
      part.track(frame);
      part.track(piece.group);
      socket.parent.add(frame);
      frame.add(piece.group);
      if (socket.rigid) {
        compensateMountedNodeRigidWorldMatrix(frame);
        rigid.push(frame);
      }
      sockets.delete(piece.socketId);
      recordMounted(itemId, [piece.socketId], 'fitted', piece);
    } catch (error) {
      part.dispose();
      missing.push(Object.freeze({
        itemId,
        reason:error?.message ?? 'Wearable projection failed',
        code:error?.reason ?? 'wearable_projection_failed',
        target:error?.target ?? itemId,
      }));
      gaps.push({
        scope:'wearable',
        target:error?.target ?? itemId,
        reason:error?.reason ?? 'wearable_projection_failed',
        detail:error?.message ?? 'Wearable projection failed',
      });
    }
  }
  const frozenMissing = Object.freeze(missing);
  if (frozenMissing.length) group.userData.missingEquipment = frozenMissing;
  return {
    rigid,
    mounted: Object.freeze(mounted),
    missing: frozenMissing,
    mountedWeaponClasses: Object.freeze([...mountedClassSet].sort()),
    liveSocketIds,
  };
}

/**
 * Synchronous WildernessStream adapter. build(entry, ctx) defaults to entry.buildVisual(ctx).
 * wear(itemId, ctx) returns a body-fitted, socket-local {itemId, socketId, group, dispose}
 * or null. The host owns the catalog and shared channels. Each mount owns its handles.
 */
export class FamilyVisuals {
  constructor({
    resolveEntry, build = (entry, ctx) => entry.buildVisual(ctx), wear, channels,
    activityFor, cueFor, bodyBindings,
  } = {}) {
    this.resolveEntry = resolveEntry;
    this.build = build;
    this.wear = wear;
    this.channels = channels;
    this.activityFor = activityFor;
    this.cueFor = cueFor;
    this.bodyBindings = bodyBindings && typeof bodyBindings.resolve === 'function'
      ? bodyBindings
      : Array.isArray(bodyBindings)
        ? compileBodyBindings(bodyBindings)
        : getDefaultBodyBindings();
  }

  mount(spec, appearance, lod = 0, selection) {
    if (lod !== 0 && lod !== 1) throw RangeError('Invalid creature LOD');
    const requested = Object.freeze(familyLook(spec, appearance, selection));
    const saved = snapshot(appearance);
    const { entry, look, lookFallbackReason } = selectModel(spec, requested, this.resolveEntry, appearance.tier);
    const scope = new ResourceScope(saved.actorId);
    try {
      const ownsChannels = this.channels == null;
      const channels = this.channels ?? new SpecialMaterialChannels();
      if (ownsChannels) scope.trackDisposable(channels);
      const ctx = { look, appearance:saved, lodLevel:lod, channels, instanceId:saved.actorId,
        phase:phaseFor(saved.actorId), motionFit:entry.motionFit, motionProfile:entry.motionProfile, availableActions:entry.availableActions };
      const handle = this.build(entry, ctx);
      if (typeof handle?.dispose !== 'function') throw TypeError('Missing creature handle or disposal');
      scope.trackDisposable(handle);
      checkFamilyModel(spec, entry, handle);
      if (handle.disposed || (entry.id && handle.assetId && entry.id !== handle.assetId)) {
        throw TypeError('Invalid creature model instance');
      }
      const type = spec.family.archetype;
      if ((handle.archetype && motionDNA({}, handle.archetype).archetype !== type) ||
          (handle.motionProfile?.archetype && handle.motionProfile.archetype !== type)) {
        throw TypeError('Creature rig locomotor mismatch');
      }
      const { group, sample, motion = handle, driver } = bindModel(handle, ctx, scope);
      group.userData.familyLook = look;
      if (look !== requested) {
        group.userData.requestedLook = requested;
        group.userData.lookFallbackReason = lookFallbackReason;
      }
      const socketSource = selectLiveSocketSource(handle, motion);
      const socketSnap = { disposed: handle.disposed === true || motion?.disposed === true };
      const hasSocketProp = copySocketProperty(socketSnap, socketSource);
      const rootJoint = Array.isArray(motion?.joints)
        ? motion.joints.find(j => j?.name === 'root')
        : (motion?.joints && typeof motion.joints === 'object' ? motion.joints.root : null);
      const rootJointObj = rootJoint?.object3D?.isObject3D
        ? rootJoint.object3D
        : (Array.isArray(group.children) ? (group.children.find(c => c?.name === 'root') ?? null) : null);
      const bindingNodes = buildBodyBindingNodes(group, handle, driver, socketSnap, hasSocketProp);
      const resolved = this.bodyBindings.resolve({
        entry, variant: look, nodes: bindingNodes, lodStep: handle.lodStep ?? (lod + 1),
      });
      const bodyBinding = resolved?.ok === false ? null : resolved;
      if (driver && typeof driver.setBodyBinding === 'function') {
        driver.setBodyBinding(bodyBinding, { sceneRoot: group });
      }
      const driverCaps = driver?.capabilities && typeof driver.capabilities === 'object' ? driver.capabilities : null;
      const mountGaps = bodyBinding ? [...bodyBinding.gaps]
        : [{ scope:'entry', target:entry.id ?? null, reason:resolved?.reason ?? 'invalid_binding', detail:'' }];
      if (look !== requested) {
        mountGaps.push({
          scope: 'look',
          target: requested.form,
          reason: lookFallbackReason,
          detail: `requested form ${requested.form}, using ${look.form}`,
        });
      }
      for (const diag of driverCaps?.limitsDiagnostics ?? EMPTY_ARRAY) mountGaps.push(diag);
      for (const diag of driverCaps?.anchorAliasDiagnostics ?? EMPTY_ARRAY) mountGaps.push(diag);
      for (const diag of driverCaps?.socketDiagnostics ?? EMPTY_ARRAY) mountGaps.push(diag);
      for (const diag of driverCaps?.chainDiagnostics ?? EMPTY_ARRAY) mountGaps.push(diag);
      const confirmedClips = Array.isArray(driverCaps?.availableActions)
        ? new Set(driverCaps.availableActions)
        : Array.isArray(motion?.availableActions)
          ? new Set(motion.availableActions)
          : Array.isArray(handle.availableActions)
            ? new Set(handle.availableActions)
            : null;
      const baseActions = confirmedClips
        ? spec.availableActions.filter(id => confirmedClips.has(id))
        : [...spec.availableActions];
      const drivenExclusive = [];
      if (bodyBinding && driver && typeof driver.setBodyBinding === 'function' && driver.actionBindings) {
        for (const id of bodyBinding.actions.exclusive) {
          if (driver.actionBindings.has(id)) {
            drivenExclusive.push(id);
          } else {
            mountGaps.push({
              scope: 'action',
              target: id,
              reason: 'driver_rejected_action',
              detail: `driver did not confirm exclusive action ${id}`,
            });
          }
        }
      }
      const availableActions = Object.freeze(drivenExclusive.length ? [...baseActions, ...drivenExclusive] : baseActions);
      const { rigid, mounted, missing, mountedWeaponClasses, liveSocketIds } =
        dress(group, socketSnap, rootJointObj, entry, ctx, this.wear, scope, bodyBinding, mountGaps);
      const capabilities = buildCapabilities({
        spec, lod, handle, driver, driverCaps, bodyBinding, availableActions, drivenExclusive,
        mountedEquipment: mounted, mountedWeaponClasses, liveSocketIds,
      });
      const gaps = sortBodyGaps(mountGaps);
      let lastCueReport = EMPTY_CUE_REPORT;
      let hadActiveCue = false;
      const animate = (seconds, clip = 'idle', params = EMPTY_OBJECT) => {
        if (scope.disposed) return false;
        const isExtendedClip = hasOwn(EXTENDED_CREATURE_CLIPS, clip) ||
          hasOwn(creatureVocabulary.extendedSpeciesClips, clip);
        if (!availableActions.includes(clip) && !isExtendedClip) {
          throw RangeError('Unsupported creature action ' + clip);
        }
        const safeParams = params && typeof params === 'object' ? params : EMPTY_OBJECT;
        if (ownsChannels) channels.update(seconds, safeParams.hour, safeParams.focus);
        let nextParams = safeParams;
        const cloneParams = () => {
          if (nextParams === safeParams) nextParams = { ...safeParams };
          return nextParams;
        };
        const hint = this.cueFor?.(saved.actorId) ?? null;
        if (safeParams.activity == null) {
          let activity = null;
          if (hint?.activity && (!hint.clip || hint.clip === clip ||
              (clip === 'idle' && (hint.activity === 'guard' || hint.activity === 'listen')))) {
            activity = hint.activity;
          } else if (clip === 'idle' && motion.variants?.hearing) {
            activity = this.activityFor?.(saved.actorId) ?? null;
          }
          if (activity) cloneParams().activity = activity;
        }
        const effectiveEquipment = safeParams.equipment !== undefined
          ? safeParams.equipment
          : (mountedWeaponClasses.length > 0 ? mountedWeaponClasses : undefined);
        if (driver && safeParams.equipment === undefined && mountedWeaponClasses.length > 0) {
          cloneParams().equipment = mountedWeaponClasses;
        }
        const hasCallerCue = safeParams.cue !== undefined || safeParams.cues !== undefined;
        const hasRawOverlay = safeParams.overlay !== undefined || safeParams.overlays !== undefined ||
          safeParams.clearOverlays === true || safeParams.interrupt !== undefined;
        const rawCues = [];
        if (hasCallerCue) {
          if (safeParams.cue !== undefined && safeParams.cue !== null) rawCues.push(safeParams.cue);
          if (Array.isArray(safeParams.cues)) {
            for (const item of safeParams.cues) if (item !== undefined && item !== null) rawCues.push(item);
          }
        } else if (!hasRawOverlay && clip !== 'death' && hint?.cues?.length > 0) {
          for (const item of hint.cues) rawCues.push(item);
        }
        if (driver && safeParams.nowSimMs === undefined && hint &&
            typeof hint.nowSimMs === 'number' && Number.isFinite(hint.nowSimMs) &&
            (rawCues.length > 0 || hadActiveCue)) {
          cloneParams().nowSimMs = hint.nowSimMs;
        }
        if (rawCues.length > 0) {
          const resolvedCues = [];
          const fallbacks = [];
          const cueActivity = nextParams.activity ?? hint?.activity ?? null;
          if (driver) {
            const liveCaps = driver.capabilities && typeof driver.capabilities === 'object' ? driver.capabilities : driverCaps;
            for (const rawCue of rawCues) {
              const step = resolveCueForDriver(
                rawCue, cueActivity, spec.family.id, driver, liveCaps, clip, nextParams, effectiveEquipment,
              );
              if (step.cue) resolvedCues.push(step.cue);
              if (step.fallback) fallbacks.push(step.fallback);
            }
          } else {
            for (const rawCue of rawCues) {
              const sourceId = isSafeKey(rawCue?.sourceId) ? rawCue.sourceId : null;
              const requestedKey = isSafeKey(rawCue?.key) ? rawCue.key : (isSafeKey(rawCue?.primitive) ? rawCue.primitive : null);
              fallbacks.push(Object.freeze({
                sourceId, requested: requestedKey, actual: null, fallbackClip: null, reason: 'no_motion_driver',
              }));
            }
          }
          if (driver && (hasCallerCue || resolvedCues.length > 0)) {
            const p = cloneParams();
            delete p.cue;
            delete p.cues;
            if (resolvedCues.length === 1) p.cue = resolvedCues[0];
            else if (resolvedCues.length > 1) p.cues = resolvedCues;
          }
          hadActiveCue = resolvedCues.length > 0;
          lastCueReport = Object.freeze({
            resolved: Object.freeze(resolvedCues),
            fallbacks: Object.freeze(fallbacks),
            nowSimMs: nextParams.nowSimMs ?? null,
          });
          if (fallbacks.length) group.userData.cueFallbacks = lastCueReport.fallbacks;
          else delete group.userData.cueFallbacks;
        } else if (hadActiveCue) {
          hadActiveCue = false;
          lastCueReport = EMPTY_CUE_REPORT;
          delete group.userData.cueFallbacks;
        }
        const sampled = sample(seconds, clip, nextParams);
        if (sampled === false) return false;
        const compRejected = (motion.motionState ?? driver?.motionState)?.composition?.rejected;
        if (driver && rawCues.length > 0 && Array.isArray(compRejected) && compRejected.length > 0) {
          const merged = [...lastCueReport.fallbacks];
          for (const row of compRejected) {
            if (!row || typeof row !== 'object') continue;
            merged.push(Object.freeze({
              sourceId: isSafeKey(row.id) ? row.id : null,
              requested: isSafeKey(row.key) ? row.key : null,
              actual: null,
              fallbackClip: isSafeKey(row.fallback) ? row.fallback : null,
              reason: isSafeKey(row.reason) ? row.reason : 'rejected',
            }));
          }
          lastCueReport = Object.freeze({
            resolved: lastCueReport.resolved,
            fallbacks: Object.freeze(merged),
            nowSimMs: lastCueReport.nowSimMs,
          });
          group.userData.cueFallbacks = lastCueReport.fallbacks;
        }
        group.userData.clip = isExtendedClip || (
          Object.hasOwn(bodyBinding?.actions?.mappings ?? EMPTY_OBJECT, clip) &&
          (!driver?.actionBindings || driver.actionBindings.has(clip))
        )
          ? clip
          : resolveMotionClip(clip, motion.variants, nextParams);
        for (const frame of rigid) compensateMountedNodeRigidWorldMatrix(frame);
        return true;
      };
      return {
        group,
        availableActions,
        animate,
        motionFit: handle.motionFit ?? bodyBinding?.motionFit ?? undefined,
        bodyBinding,
        gaps,
        requestedLook: requested,
        look,
        lookFallbackReason,
        mountedEquipment: mounted,
        missingEquipment: missing,
        capabilities,
        get lastCueReport() { return lastCueReport; },
        get disposed() { return scope.disposed; },
        get motionState() { return motion.motionState ?? driver?.motionState; },
        dispose: () => {
          lastCueReport = EMPTY_CUE_REPORT;
          hadActiveCue = false;
          scope.dispose();
        },
      };
    } catch (error) {
      scope.dispose();
      const wrapped = new Error('Family visual ' + look.familyId + ' LOD' + lod + ' ' + error.message, { cause:error });
      if (error?.reason !== undefined) wrapped.reason = error.reason;
      if (error?.requested !== undefined) wrapped.requested = error.requested;
      if (error?.actual !== undefined) wrapped.actual = error.actual;
      throw wrapped;
    }
  }
}
