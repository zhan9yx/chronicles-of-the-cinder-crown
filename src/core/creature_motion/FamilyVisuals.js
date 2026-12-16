import * as THREE from 'three';
import { checkFamilyModel, familyLook } from '../../ai/ecology/FamilyProfile.js';
import { appearance as makeAppearance } from '../../ai/ecology/VariantSpawner.js';
import { compensateMountedNodeRigidWorldMatrix, toThreeMatrix4, validateAttachmentMatrix }
  from '../../physics/RigAttachmentResolver.js';
import { ResourceScope } from '../ResourceScope.js';
import { copyVoxelGeometry, SpecialMaterialChannels, voxelSurfaceChannel }
  from '../asset_runtime/SpecialMaterialChannels.js';
import { motionDNA, phaseFor } from './CreatureMotionDNA.js';
import { resolveMotionClip } from './MotionVariants.js';
import { declaredLooks } from './FamilyCoverage.js';
import {
  compileBodyBindings, inspectWearableDescriptor, sortBodyGaps, validateWearableBuffer,
} from './BodyBindings.js';

const defaultBodyBindings = compileBodyBindings([]);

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

function selectModel(spec, requested, resolveEntry) {
  const candidates = [requested];
  // A missing shape may use its own base. Never shed a role, rank or regional marking.
  if (requested.form !== 'base') candidates.push(Object.freeze({ ...requested, form:'base' }));
  for (const look of candidates) {
    const entry = resolveEntry(look);
    if (entry && declaredLooks(spec, entry)(look)) return { entry, look };
  }
  throw RangeError('No matching family model for ' + JSON.stringify(requested));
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

// A fitted projection may use a live socket, or an authored socket on an existing bone.
// A missing spine, for example, is never approximated by the group origin or a human rig.
function socketMap(group, handle, entry, extraSockets, gaps) {
  const sockets = new Map();
  const live = handle.sockets;
  for (const [id, node] of live instanceof Map ? live : Object.entries(live ?? {})) {
    if (node?.isObject3D && node !== group && group.getObjectById(node.id) === node) {
      sockets.set(id, { parent:node });
    } else if (gaps && id) {
      gaps.push({ scope:'socket', target:id, reason:'detached_socket', detail:`live socket ${id} detached` });
    }
  }
  const seen = new Set();
  const duplicated = new Set();
  const addAuthored = (list, detectDuplicate) => {
    if (!Array.isArray(list)) return;
    for (const socket of list) {
      if (!socket?.socketId || !socket.parentBoneId) continue;
      const { socketId, parentBoneId } = socket;
      if (detectDuplicate) {
        if (seen.has(socketId)) {
          duplicated.add(socketId);
          sockets.delete(socketId);
          continue;
        }
        seen.add(socketId);
      } else if (duplicated.has(socketId)) {
        continue;
      }
      if (sockets.has(socketId)) continue;
      const parents = group.getObjectsByProperty('name', parentBoneId);
      if (parents.length !== 1 || parents[0] === group) continue;
      const p = socket.position;
      if (socket.localMatrix != null ? !Array.isArray(socket.localMatrix) || socket.localMatrix.length !== 16 :
        !p || ![p.x, p.y, p.z].every(Number.isFinite)) continue;
      const matrix = toThreeMatrix4(socket);
      if (validateAttachmentMatrix(matrix).ok) {
        sockets.set(socketId, { parent:parents[0], matrix, rigid:socket.inheritScale === false });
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
}

function dress(group, handle, entry, ctx, wear, scope, binding, gaps) {
  const rigid = [], missing = [];
  if (!ctx.appearance.equippedIds.length) return rigid;
  const bones = countBones(group);
  const sockets = socketMap(group, handle, entry, binding?.wearable?.declaredSockets, gaps);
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
        try {
          mountDescriptor(piece, itemId, sockets, bones, ctx, part, rigid, gaps);
        } finally {
          piece.dispose?.();
        }
        continue;
      }
      if (piece && typeof piece === 'object' && typeof piece.dispose !== 'function' &&
          (piece.category === 'garment' || piece.garmentMeta != null || piece.slot != null)) {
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
    } catch (error) {
      part.dispose();
      missing.push({
        itemId,
        reason:error?.message ?? 'Wearable projection failed',
        code:error?.reason ?? 'wearable_projection_failed',
        target:error?.target ?? itemId,
      });
      gaps.push({
        scope:'wearable',
        target:error?.target ?? itemId,
        reason:error?.reason ?? 'wearable_projection_failed',
        detail:error?.message ?? 'Wearable projection failed',
      });
    }
  }
  if (missing.length) group.userData.missingEquipment = missing;
  return rigid;
}

/**
 * Synchronous WildernessStream adapter. build(entry, ctx) defaults to entry.buildVisual(ctx).
 * wear(itemId, ctx) returns a body-fitted, socket-local {itemId, socketId, group, dispose}
 * or null. The host owns the catalog and shared channels. Each mount owns its handles.
 */
export class FamilyVisuals {
  constructor({ resolveEntry, build = (entry, ctx) => entry.buildVisual(ctx), wear, channels, activityFor, bodyBindings }) {
    this.resolveEntry = resolveEntry;
    this.build = build;
    this.wear = wear;
    this.channels = channels;
    this.activityFor = activityFor;
    this.bodyBindings = bodyBindings && typeof bodyBindings.resolve === 'function'
      ? bodyBindings
      : Array.isArray(bodyBindings)
        ? compileBodyBindings(bodyBindings)
        : defaultBodyBindings;
  }

  mount(spec, appearance, lod = 0) {
    if (lod !== 0 && lod !== 1) throw RangeError('Invalid creature LOD');
    const requested = Object.freeze(familyLook(spec, appearance));
    const saved = snapshot(appearance);
    const { entry, look } = selectModel(spec, requested, this.resolveEntry);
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
      const { group, sample, motion=handle, driver } = bindModel(handle, ctx, scope);
      group.userData.familyLook = look;
      if (look !== requested) group.userData.requestedLook = requested;
      const resolved = this.bodyBindings.resolve({
        entry, variant:look, nodes:handle.joints ?? group, lodStep:handle.lodStep ?? (lod + 1),
      });
      const bodyBinding = resolved?.ok === false ? null : resolved;
      if (bodyBinding && driver && typeof driver.setBodyBinding === 'function') {
        driver.setBodyBinding(bodyBinding);
      }
      const drivenExclusive = bodyBinding && driver && typeof driver.setBodyBinding === 'function'
        ? bodyBinding.actions.exclusive.filter(id => driver.actionBindings?.has(id))
        : [];
      const availableActions = drivenExclusive.length
        ? Object.freeze([...spec.availableActions, ...drivenExclusive])
        : Object.freeze([...spec.availableActions]);
      const mountGaps = bodyBinding ? [...bodyBinding.gaps]
        : [{ scope:'entry', target:entry.id ?? null, reason:resolved?.reason ?? 'invalid_binding', detail:'' }];
      const rigid = dress(group, handle, entry, ctx, this.wear, scope, bodyBinding, mountGaps);
      const gaps = sortBodyGaps(mountGaps);
      const animate = (seconds, clip = 'idle', params = {}) => {
        if (scope.disposed) return false;
        if (!availableActions.includes(clip)) throw RangeError('Unsupported creature action ' + clip);
        if (ownsChannels) channels.update(seconds, params.hour, params.focus);
        if (clip==='idle' && motion.variants?.hearing && params.activity==null) {
          const activity=this.activityFor?.(saved.actorId);
          if (activity) params={...params,activity};
        }
        const sampled = sample(seconds, clip, params);
        if (sampled === false) return false;
        group.userData.clip = Object.hasOwn(bodyBinding?.actions?.mappings ?? {}, clip)
          ? clip
          : resolveMotionClip(clip,motion.variants,params);
        for (const frame of rigid) compensateMountedNodeRigidWorldMatrix(frame);
        return true;
      };
      return { group, availableActions, animate, motionFit:handle.motionFit ?? bodyBinding?.motionFit ?? undefined,
        bodyBinding, gaps,
        get motionState(){return motion.motionState;}, dispose:() => scope.dispose() };
    } catch (error) {
      scope.dispose();
      throw new Error('Family visual ' + look.familyId + ' LOD' + lod + ' ' + error.message, { cause:error });
    }
  }
}
