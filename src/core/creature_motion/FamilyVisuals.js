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
    return { group, sample:driver.update.bind(driver), motion:driver.handle };
  }
  return { group, sample:handle.animate.bind(handle) };
}

// A fitted projection may use a live socket, or an authored socket on an existing bone.
// A missing spine, for example, is never approximated by the group origin or a human rig.
function socketMap(group, handle, entry) {
  const sockets = new Map();
  const live = handle.sockets;
  for (const [id, node] of live instanceof Map ? live : Object.entries(live ?? {})) {
    if (node?.isObject3D && node !== group && group.getObjectById(node.id) === node) {
      sockets.set(id, { parent:node });
    }
  }
  const authored = entry.creatureMeta?.sockets;
  if (!Array.isArray(authored)) return sockets;
  const seen = new Set();
  for (const socket of authored) {
    if (!socket?.socketId || !socket.parentBoneId) continue;
    const { socketId, parentBoneId } = socket;
    if (seen.has(socketId)) {
      sockets.delete(socketId);
      continue;
    }
    if (sockets.has(socketId)) continue;
    seen.add(socketId);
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
  return sockets;
}

function dress(group, handle, entry, ctx, wear, scope) {
  const rigid = [], missing = [];
  if (!ctx.appearance.equippedIds.length) return rigid;
  const sockets = socketMap(group, handle, entry);
  for (const itemId of [...ctx.appearance.equippedIds].sort()) {
    const part = scope.createChildScope(itemId);
    try {
      if (!sockets.size) throw Error('No compatible creature socket');
      const piece = wear?.(itemId, {
        mode:'wearable', archetype:ctx.motionProfile.archetype, socketIds:[...sockets.keys()],
        look:ctx.look, appearance:ctx.appearance, lodLevel:ctx.lodLevel, channels:ctx.channels,
      });
      if (typeof piece?.dispose !== 'function') throw Error('Missing fitted wearable');
      part.trackDisposable(piece);
      const socket = sockets.get(piece.socketId);
      if (!socket || piece.itemId !== itemId || !visibleModel(piece.group)) {
        throw Error('Incompatible wearable or socket');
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
      missing.push({ itemId, reason:error?.message ?? 'Wearable projection failed' });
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
  constructor({ resolveEntry, build = (entry, ctx) => entry.buildVisual(ctx), wear, channels, activityFor }) {
    this.resolveEntry = resolveEntry;
    this.build = build;
    this.wear = wear;
    this.channels = channels;
    this.activityFor = activityFor;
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
      const { group, sample, motion=handle } = bindModel(handle, ctx, scope);
      group.userData.familyLook = look;
      if (look !== requested) group.userData.requestedLook = requested;
      const availableActions = Object.freeze([...spec.availableActions]);
      const rigid = dress(group, handle, entry, ctx, this.wear, scope);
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
        group.userData.clip = resolveMotionClip(clip,motion.variants,params);
        for (const frame of rigid) compensateMountedNodeRigidWorldMatrix(frame);
        return true;
      };
      return { group, availableActions, animate, motionFit:handle.motionFit,
        get motionState(){return motion.motionState;}, dispose:() => scope.dispose() };
    } catch (error) {
      scope.dispose();
      throw new Error('Family visual ' + look.familyId + ' LOD' + lod + ' ' + error.message, { cause:error });
    }
  }
}
