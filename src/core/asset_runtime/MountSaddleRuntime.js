/**
 * @file src/core/asset_runtime/MountSaddleRuntime.js
 * Universal Decoupled Swappable Saddle Runtime (Three.js + Catalog SSOT).
 *
 * Implements `specs/assets/MOUNT_SADDLE_DECOUPLING_SPEC.md`:
 * - Parents swappable 3D voxel saddle meshes directly onto the mount's animated
 *   torso/spine rig node (`torso`, `spine`, `chest`, `body`, `pelvis`, `abdomen`,
 *   fallback `mountRoot`) so saddles breathe, trot, gallop, and rear in rigid
 *   lockstep without floating or sliding.
 * - Exposes `attachMountSaddle`, `swapMountSaddle`, `removeMountSaddle`,
 *   `getAttachedMountSaddle`, `findMountTorsoBone`, and catalog lookup helpers
 *   backed directly by `data/asset_standards/mount_saddle_catalog.v1.json`.
 * - Disposes geometries & owned materials cleanly on swap/strip (`0` leaks).
 */

import * as THREE from 'three';
import MOUNT_SADDLE_CATALOG from '../../../data/asset_standards/mount_saddle_catalog.v1.json' with { type: 'json' };
import {
  SWAPPABLE_SADDLE_DEFINITIONS,
  SWAPPABLE_SADDLE_IDS,
  buildSwappableSaddleHandle,
  getSwappableSaddleDefinition,
  normalizeSaddleSocket,
} from '../../content/packs/mounts/swappableSaddles.js';

export const DECOUPLED_SADDLE_NODE_NAME = 'DecoupledMountSaddle';
export const BARE_SADDLE_ID = 'none';

const TORSO_BONE_PRIORITY = Object.freeze([
  'torso',
  'spine',
  'chest',
  'body',
  'pelvis',
  'abdomen',
  'trunk',
]);

const MOUNT_RECORD_BY_ID = new Map(
  (MOUNT_SADDLE_CATALOG?.mounts || []).map((rec) => [rec.id, rec])
);

const SADDLE_PBR_PRESETS = Object.freeze({
  leather_worn: Object.freeze({ roughness: 0.72, metalness: 0.04 }),
  fabric_velvet: Object.freeze({ roughness: 0.90, metalness: 0.0 }),
  brass_polished: Object.freeze({ roughness: 0.28, metalness: 0.86 }),
  forged_metal: Object.freeze({ roughness: 0.36, metalness: 0.84 }),
  wood_oak: Object.freeze({ roughness: 0.80, metalness: 0.02 }),
  fur: Object.freeze({ roughness: 0.94, metalness: 0.0 }),
});

export function getMountSaddleCatalog() {
  return MOUNT_SADDLE_CATALOG;
}

export function isRideableMount(assetId) {
  return MOUNT_RECORD_BY_ID.has(String(assetId || ''));
}

export function getMountSaddleRecord(assetId) {
  return MOUNT_RECORD_BY_ID.get(String(assetId || '')) || null;
}

export function listSwappableSaddles() {
  return SWAPPABLE_SADDLE_DEFINITIONS;
}

export { SWAPPABLE_SADDLE_IDS, getSwappableSaddleDefinition };

/**
 * Locate the animated torso/spine bone `THREE.Object3D` on a converted mount hierarchy.
 * Prefers `preferredBoneName`, then canonical torso bone priority list, falling back to `mountRoot`.
 */
export function findMountTorsoBone(mountRoot, preferredBoneName = null) {
  if (!mountRoot) return null;

  const findByNameCI = (targetName) => {
    if (!targetName) return null;
    const want = String(targetName).toLowerCase();
    let found = null;
    if (typeof mountRoot.traverse === 'function') {
      mountRoot.traverse((obj) => {
        if (found) return;
        if (obj === mountRoot) return;
        if (obj.userData?.isDecoupledSaddle) return;
        const n = String(obj.name || '').toLowerCase();
        if (n === want) found = obj;
      });
    }
    return found;
  };

  if (preferredBoneName && String(preferredBoneName).toLowerCase() !== 'root') {
    const direct = findByNameCI(preferredBoneName);
    if (direct) return direct;
  }

  for (const candidate of TORSO_BONE_PRIORITY) {
    const match = findByNameCI(candidate);
    if (match) return match;
  }

  // Fuzzy fallback (e.g. `torso_0`, `spine_mid`, `body_core`)
  let fuzzy = null;
  if (typeof mountRoot.traverse === 'function') {
    mountRoot.traverse((obj) => {
      if (fuzzy || obj === mountRoot || obj.userData?.isDecoupledSaddle) return;
      if (/^(torso|spine|chest|body|pelvis|abdomen)(_|$)/i.test(String(obj.name || ''))) {
        fuzzy = obj;
      }
    });
  }
  return fuzzy || mountRoot;
}

/**
 * Resolve complete `mountSaddleSocket` metadata from catalog SSOT + explicit overrides.
 */
export function resolveMountSaddleSocket(mountId, overrideSocket = null) {
  const rec = getMountSaddleRecord(mountId);
  const base = rec?.mountSaddleSocket || {};
  const merged = {
    torsoBoneName: 'torso',
    anchorLocal: [0, 0.25, 0],
    torsoBackY: 1.2,
    saddleAnchorZ: 0,
    backLengthM: 0.72,
    torsoWidthM: 0.52,
    girthHeightM: 0.54,
    mountClass: 'equine',
    humpType: 'none',
    humpClearance: 0,
    defaultSaddleId: 'saddle_leather_scout',
    riderSeatOffset: [0, 0.085, 0],
    ...base,
    ...(overrideSocket || {}),
  };
  const norm = normalizeSaddleSocket(merged);
  const anchorLocal = Array.isArray(merged.anchorLocal) && merged.anchorLocal.length === 3
    ? merged.anchorLocal.map((v) => (Number.isFinite(Number(v)) ? Number(v) : 0))
    : [0, norm.torsoBackY, Number(merged.saddleAnchorZ) || 0];

  return {
    ...merged,
    ...norm,
    torsoBoneName: String(merged.torsoBoneName || 'torso'),
    anchorLocal,
    saddleAnchorZ: Number(merged.saddleAnchorZ) || 0,
    defaultSaddleId: String(merged.defaultSaddleId || 'saddle_leather_scout'),
    riderSeatOffset: Array.isArray(merged.riderSeatOffset) && merged.riderSeatOffset.length === 3
      ? merged.riderSeatOffset.map((v) => Number(v) || 0)
      : [0, 0.085, 0],
  };
}

/**
 * Convert a pure-data `buildSwappableSaddleHandle()` result into a Three.js Group
 * with owned geometries & canonical PBR materials (zero `matte_voxel`).
 */
function buildThreeSaddleGroup(saddleHandle, { wireframe = false } = {}) {
  const saddleGroup = new THREE.Group();
  saddleGroup.name = DECOUPLED_SADDLE_NODE_NAME;
  const createdGeometries = [];
  const createdMaterials = [];

  for (const buf of saddleHandle.buffers || []) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(buf.positions, 3));
    if (buf.normals) {
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(buf.normals, 3));
    } else {
      geo.computeVertexNormals();
    }
    if (buf.colors) {
      geo.setAttribute('color', new THREE.Float32BufferAttribute(buf.colors, 3));
    }
    if (buf.indices) {
      geo.setIndex(new THREE.BufferAttribute(buf.indices, 1));
    }
    geo.computeBoundingBox();
    geo.computeBoundingSphere();

    const preset = SADDLE_PBR_PRESETS[buf.materialKey] || SADDLE_PBR_PRESETS.leather_worn;
    const mat = new THREE.MeshStandardMaterial({
      name: `saddle_${buf.materialKey}`,
      vertexColors: true,
      roughness: preset.roughness,
      metalness: preset.metalness,
      wireframe: Boolean(wireframe),
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = `saddle_mesh_${buf.materialKey}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.isDecoupledSaddle = true;
    mesh.userData.materialKey = buf.materialKey;

    createdGeometries.push(geo);
    createdMaterials.push(mat);
    saddleGroup.add(mesh);
  }

  saddleGroup.userData.isDecoupledSaddle = true;
  saddleGroup.userData.saddleId = saddleHandle.saddleId;
  saddleGroup.userData.displayNameZh = saddleHandle.definition?.displayNameZh || saddleHandle.saddleId;
  saddleGroup.userData.riderSeatOffset = [...saddleHandle.riderSeatOffset];
  saddleGroup.userData.stats = saddleHandle.stats;
  saddleGroup.userData.bounds = saddleHandle.bounds;
  saddleGroup.userData.disposeSaddle = () => {
    for (const g of createdGeometries) g.dispose();
    for (const m of createdMaterials) m.dispose();
    createdGeometries.length = 0;
    createdMaterials.length = 0;
    saddleHandle.dispose();
  };

  return saddleGroup;
}

/**
 * Find any currently attached decoupled saddle Group anywhere inside `mountRoot`.
 */
export function getAttachedMountSaddle(mountRoot) {
  if (!mountRoot) return null;
  let found = null;
  if (typeof mountRoot.traverse === 'function') {
    mountRoot.traverse((obj) => {
      if (found) return;
      if (obj.userData?.isDecoupledSaddle && obj.name === DECOUPLED_SADDLE_NODE_NAME) {
        found = obj;
      }
    });
  }
  return found;
}

/**
 * Hide any native decoupled-attachment saddle node (built by Track A/B mounts as
 * `mount_saddle_attachment` / `userData.isMountSaddle`) so bare wild mode or a
 * swappable runtime saddle never overlaps with a default tack mesh.
 */
function hideNativeMountSaddleAttachments(mountRoot) {
  if (!mountRoot || typeof mountRoot.traverse !== 'function') return;
  mountRoot.traverse((obj) => {
    if (obj === mountRoot || obj.userData?.isDecoupledSaddle) return;
    if (obj.userData?.isMountSaddle === true || obj.name === 'mount_saddle_attachment') {
      obj.visible = false;
    }
  });
}

/**
 * Strip & cleanly dispose any attached decoupled saddle from `mountRoot`,
 * restoring the bare wild mount form (`saddleId: null`).
 */
export function removeMountSaddle(mountRoot) {
  if (!mountRoot) return { ok: false, removed: false, reason: 'missing_mount_root' };
  hideNativeMountSaddleAttachments(mountRoot);
  const existing = getAttachedMountSaddle(mountRoot);
  if (!existing) {
    if (mountRoot.userData) mountRoot.userData.decoupledSaddle = null;
    return { ok: true, removed: false, saddleId: null };
  }
  const prevId = existing.userData?.saddleId || null;
  if (existing.parent) existing.parent.remove(existing);
  if (typeof existing.userData?.disposeSaddle === 'function') {
    existing.userData.disposeSaddle();
  }
  if (mountRoot.userData) mountRoot.userData.decoupledSaddle = null;
  return { ok: true, removed: true, previousSaddleId: prevId, saddleId: null };
}

/**
 * Attach a parametrically conformed decoupled saddle directly onto the mount's
 * animated torso/spine bone node at `socketMeta.anchorLocal`.
 *
 * Passing `saddleId = null` or `'none'` strips any existing saddle cleanly.
 */
export function attachMountSaddle(mountRoot, saddleId, socketMeta = null, options = {}) {
  if (!mountRoot) {
    return { ok: false, reason: 'missing_mount_root', saddleId: null };
  }

  // Strip cleanly if requesting bare wild form
  if (saddleId === null || saddleId === undefined || saddleId === '' || saddleId === BARE_SADDLE_ID) {
    const res = removeMountSaddle(mountRoot);
    return {
      ok: res.ok,
      saddleId: null,
      attachedBoneName: null,
      anchorLocal: null,
      saddleGroup: null,
      stripped: res.removed,
    };
  }

  const def = getSwappableSaddleDefinition(saddleId);
  if (!def) {
    return { ok: false, reason: `unknown_saddle_id:${String(saddleId)}`, saddleId: null };
  }

  // Remove any previously attached saddle before attaching the new one (zero duplicate/leak)
  removeMountSaddle(mountRoot);

  const mountId = options.mountId || mountRoot.userData?.assetId || mountRoot.name || '';
  const resolvedSocket = resolveMountSaddleSocket(mountId, socketMeta);
  const targetBone = findMountTorsoBone(mountRoot, resolvedSocket.torsoBoneName);

  // If fallback landed on mountRoot itself (single-mesh creature with no separate torso bone),
  // use world bind-pose dorsal coordinates `[0, torsoBackY, saddleAnchorZ]`.
  // Otherwise attach directly in the torso bone's local coordinate frame (`anchorLocal`).
  const isRootFallback = targetBone === mountRoot;
  const attachPos = isRootFallback
    ? [0, resolvedSocket.torsoBackY, resolvedSocket.saddleAnchorZ]
    : [...resolvedSocket.anchorLocal];

  const saddleHandle = buildSwappableSaddleHandle(def.id, resolvedSocket, {
    lodLevel: options.lodLevel ?? 0,
  });
  const saddleGroup = buildThreeSaddleGroup(saddleHandle, {
    wireframe: Boolean(options.wireframe),
  });

  saddleGroup.position.set(attachPos[0], attachPos[1], attachPos[2]);
  saddleGroup.userData.attachedBoneName = targetBone.name || 'root';
  saddleGroup.userData.anchorLocal = [...attachPos];
  saddleGroup.userData.mountId = mountId;

  targetBone.add(saddleGroup);

  const receipt = {
    ok: true,
    mountId,
    saddleId: def.id,
    displayNameZh: def.displayNameZh,
    attachedBoneName: targetBone.name || 'root',
    attachedToAnimatedTorsoBone: !isRootFallback,
    anchorLocal: [...attachPos],
    riderSeatOffset: [...saddleHandle.riderSeatOffset],
    stats: saddleHandle.stats,
    bounds: saddleHandle.bounds,
    saddleGroup,
  };

  if (mountRoot.userData) {
    mountRoot.userData.decoupledSaddle = {
      saddleId: def.id,
      displayNameZh: def.displayNameZh,
      attachedBoneName: receipt.attachedBoneName,
      anchorLocal: receipt.anchorLocal,
      riderSeatOffset: receipt.riderSeatOffset,
    };
  }

  return receipt;
}

/**
 * Swap the currently attached saddle on `mountRoot` to `nextSaddleId` (or `null`/`'none'` for bare wild form).
 */
export function swapMountSaddle(mountRoot, nextSaddleId, socketMeta = null, options = {}) {
  return attachMountSaddle(mountRoot, nextSaddleId, socketMeta, options);
}

/**
 * Resolve the rider seat position in world coordinates by transforming the attached
 * saddle's local `riderSeatOffset` through the live animated torso bone matrix!
 */
export function resolveRiderSeatWorldPosition(mountRoot, outVec = new THREE.Vector3()) {
  const saddle = getAttachedMountSaddle(mountRoot);
  if (!saddle) return null;
  const off = saddle.userData?.riderSeatOffset || [0, 0.085, 0];
  mountRoot.updateMatrixWorld?.(true);
  outVec.set(off[0], off[1], off[2]);
  return saddle.localToWorld(outVec);
}
