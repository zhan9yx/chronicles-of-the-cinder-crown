/**
 * @file src/core/creature_motion/SocketBindings.js
 * Read-only live socket binding reader for creature and avatar handles.
 *
 * Strictly separates live scene-tree socket evidence from authored socket
 * declarations (`entry.creatureMeta.sockets` or compiled binding declarations).
 * Only accepts an exact `Map` or plain-object dictionary mapping stable,
 * non-numeric `socketId` strings to non-root `Object3D` nodes attached to the
 * supplied scene `root` with valid local/ancestor transforms.
 *
 * Never mutates inputs, never invokes property accessors/getters, and performs
 * no per-frame tree scanning (callers invoke only on mount/bind or snapshot change).
 * Note: callers holding `VoxelV3RigKernel`'s internal forwarding proxy (where
 * `sockets` / `disposed` are getters) should pass a plain snapshot such as
 * `{ sockets: proxy.sockets, disposed: Boolean(proxy.disposed) }`.
 */

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const NUMERIC_KEY_RE = /^\d+$/;
const MAX_PARENT_DEPTH = 128;
const MAX_TREE_NODES = 65536;
const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_LIVE = Object.freeze(Object.create(null));
const EMPTY_RESULT = Object.freeze({ live: EMPTY_LIVE, gaps: EMPTY_ARRAY });
const MAP_PROTOTYPE_ENTRIES = Map.prototype.entries;

const NODE_INSPECTED_FIELDS = Object.freeze([
  'parent',
  'children',
  'name',
  'id',
  'userData',
  'position',
  'quaternion',
  'rotation',
  'scale',
  'matrix',
  'matrixWorld',
  'matrixAutoUpdate',
  'isMesh',
  'isBone',
  'visible',
]);

const ANCESTOR_INSPECTED_FIELDS = Object.freeze([
  'parent',
  'children',
  'name',
  'userData',
  'position',
  'quaternion',
  'rotation',
  'scale',
  'matrix',
  'matrixAutoUpdate',
]);

const USER_DATA_FIELDS = Object.freeze([
  'canonicalBoneId',
  'socketId',
  'inheritScale',
  'isDisplayStand',
]);

const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const compareStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const isNonEmptyTrimmed = (v) => typeof v === 'string' && v.length > 0 && v.trim() === v;

function hasOwnAccessor(obj, key) {
  if (obj === null || typeof obj !== 'object') return false;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  return Boolean(desc && !hasOwn(desc, 'value'));
}

function readOwnData(obj, key) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, present: false, value: undefined };
  if (!desc.enumerable || !hasOwn(desc, 'value')) return { ok: false, present: true, value: undefined };
  return { ok: true, present: true, value: desc.value };
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function findDangerousOwnKey(obj) {
  for (const key of DANGEROUS_KEYS) {
    if (hasOwn(obj, key)) return key;
  }
  return null;
}

function isSafeSocketId(key) {
  return (
    isNonEmptyTrimmed(key) &&
    !DANGEROUS_KEYS.has(key) &&
    key !== 'root' &&
    key !== '__display_stand' &&
    !NUMERIC_KEY_RE.test(key)
  );
}

function isSafeBoneName(name) {
  return isNonEmptyTrimmed(name) && !DANGEROUS_KEYS.has(name) && name !== 'root' && name !== '__display_stand';
}

function hasAnyOwnAccessor(obj, fields) {
  for (let i = 0; i < fields.length; i += 1) {
    if (hasOwnAccessor(obj, fields[i])) return fields[i];
  }
  return null;
}

function isObject3DLike(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  if (hasOwnAccessor(value, 'isObject3D')) return false;
  return value.isObject3D === true;
}

function isValidRigidMatrix16(m) {
  if (!m || typeof m.length !== 'number' || m.length !== 16) return false;
  for (let i = 0; i < 16; i += 1) {
    if (hasOwnAccessor(m, i)) return false;
    const v = m[i];
    if (typeof v !== 'number' || !Number.isFinite(v)) return false;
  }
  if (
    Math.abs(m[3]) > 1e-5 ||
    Math.abs(m[7]) > 1e-5 ||
    Math.abs(m[11]) > 1e-5 ||
    Math.abs(m[15] - 1) > 1e-5
  ) {
    return false;
  }
  const sx = Math.hypot(m[0], m[1], m[2]);
  const sy = Math.hypot(m[4], m[5], m[6]);
  const sz = Math.hypot(m[8], m[9], m[10]);
  const minS = Math.min(sx, sy, sz);
  const maxS = Math.max(sx, sy, sz);
  if (minS <= 1e-6 || (maxS - minS) / maxS > 1e-4) return false;
  const det =
    m[0] * (m[5] * m[10] - m[6] * m[9]) -
    m[4] * (m[1] * m[10] - m[2] * m[9]) +
    m[8] * (m[1] * m[6] - m[2] * m[5]);
  if (det <= 1e-12) return false;
  const xy = Math.abs((m[0] * m[4] + m[1] * m[5] + m[2] * m[6]) / (sx * sy));
  const xz = Math.abs((m[0] * m[8] + m[1] * m[9] + m[2] * m[10]) / (sx * sz));
  const yz = Math.abs((m[4] * m[8] + m[5] * m[9] + m[6] * m[10]) / (sy * sz));
  return Math.max(xy, xz, yz) <= 1e-5;
}

function isFiniteAffineMatrix16(m) {
  if (!m || typeof m.length !== 'number' || m.length !== 16) return false;
  for (let i = 0; i < 16; i += 1) {
    if (hasOwnAccessor(m, i)) return false;
    const v = m[i];
    if (typeof v !== 'number' || !Number.isFinite(v)) return false;
  }
  return (
    Math.abs(m[3]) <= 1e-5 &&
    Math.abs(m[7]) <= 1e-5 &&
    Math.abs(m[11]) <= 1e-5 &&
    Math.abs(m[15] - 1) <= 1e-5
  );
}

function readFiniteVec3(vec) {
  if (vec === null || typeof vec !== 'object') return null;
  if (hasOwnAccessor(vec, 'x') || hasOwnAccessor(vec, 'y') || hasOwnAccessor(vec, 'z')) return null;
  const { x, y, z } = vec;
  if (typeof x !== 'number' || typeof y !== 'number' || typeof z !== 'number') return null;
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return null;
  return { x, y, z };
}

function validateNodeTransform(node, requireUniformScale) {
  if (node.position !== undefined) {
    if (!readFiniteVec3(node.position)) return 'position must contain finite x, y, z';
  }
  if (node.quaternion !== undefined) {
    const q = node.quaternion;
    if (q === null || typeof q !== 'object') return 'quaternion must be an object';
    if (
      hasOwnAccessor(q, 'x') ||
      hasOwnAccessor(q, 'y') ||
      hasOwnAccessor(q, 'z') ||
      hasOwnAccessor(q, 'w')
    ) {
      return 'quaternion cannot use own accessors';
    }
    const { x, y, z, w } = q;
    if (
      typeof x !== 'number' ||
      typeof y !== 'number' ||
      typeof z !== 'number' ||
      typeof w !== 'number' ||
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      !Number.isFinite(z) ||
      !Number.isFinite(w)
    ) {
      return 'quaternion must contain finite x, y, z, w';
    }
    if (Math.hypot(x, y, z, w) <= 1e-6) return 'quaternion must be non-zero';
  }
  if (node.rotation !== undefined) {
    if (!readFiniteVec3(node.rotation)) return 'rotation must contain finite x, y, z';
  }
  if (node.scale !== undefined) {
    const s = readFiniteVec3(node.scale);
    if (!s) return 'scale must contain finite x, y, z';
    if (s.x <= 1e-6 || s.y <= 1e-6 || s.z <= 1e-6) return 'scale components must be strictly positive';
    if (requireUniformScale) {
      const minS = Math.min(s.x, s.y, s.z);
      const maxS = Math.max(s.x, s.y, s.z);
      if ((maxS - minS) / maxS > 1e-4) return 'socket node scale must be uniform';
    }
  }
  if (node.matrix !== undefined) {
    const mat = node.matrix;
    if (mat === null || typeof mat !== 'object' || hasOwnAccessor(mat, 'elements')) {
      return 'matrix must be a valid Matrix4-like object';
    }
    const elems = mat.elements;
    if (elems !== undefined) {
      if (node.matrixAutoUpdate === false) {
        const ok = requireUniformScale ? isValidRigidMatrix16(elems) : isFiniteAffineMatrix16(elems);
        if (!ok) return 'manual matrix must be a valid rigid affine 4x4 transform';
      } else {
        if (!elems || typeof elems.length !== 'number' || elems.length !== 16) {
          return 'matrix.elements must have length 16';
        }
        for (let i = 0; i < 16; i += 1) {
          if (hasOwnAccessor(elems, i) || typeof elems[i] !== 'number' || !Number.isFinite(elems[i])) {
            return 'matrix.elements must be finite';
          }
        }
      }
    } else if (node.matrixAutoUpdate === false) {
      return 'manual matrix requires elements';
    }
  }
  return null;
}

function sortGaps(list) {
  if (list.length === 0) return EMPTY_ARRAY;
  const seen = new Set();
  const out = [];
  for (let i = 0; i < list.length; i += 1) {
    const raw = list[i];
    const scope = raw.scope;
    const target = typeof raw.target === 'string' && raw.target.trim() ? raw.target.trim() : null;
    const reason = raw.reason;
    const detail = typeof raw.detail === 'string' ? raw.detail : '';
    const key = JSON.stringify([scope, target, reason, detail]);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(Object.freeze({ scope, target, reason, detail }));
  }
  out.sort(
    (a, b) =>
      compareStr(a.scope, b.scope) ||
      compareStr(a.target ?? '', b.target ?? '') ||
      compareStr(a.reason, b.reason) ||
      compareStr(a.detail, b.detail)
  );
  return Object.freeze(out);
}

function buildTreeNameCounts(root) {
  if (!Array.isArray(root.children)) return null;
  const boneCounts = new Map();
  const socketCounts = new Map();
  const nameCounts = new Map();
  const visited = new Set([root]);
  const stack = [...root.children];
  let steps = 0;
  const bump = (map, name) => {
    if (!isSafeBoneName(name)) return;
    map.set(name, (map.get(name) ?? 0) + 1);
  };
  while (stack.length > 0 && steps < MAX_TREE_NODES) {
    const node = stack.pop();
    steps += 1;
    if (!node || typeof node !== 'object' || visited.has(node)) continue;
    visited.add(node);
    if (hasOwnAccessor(node, 'name') || hasOwnAccessor(node, 'userData') || hasOwnAccessor(node, 'children')) {
      continue;
    }
    if (node.name === '__display_stand') continue;
    const ud = node.userData && typeof node.userData === 'object' ? node.userData : null;
    if (ud && !hasOwnAccessor(ud, 'isDisplayStand') && ud.isDisplayStand === true) continue;
    const taggedSocketId =
      ud && !hasOwnAccessor(ud, 'socketId') && isSafeSocketId(ud.socketId) ? ud.socketId : null;
    const isCanonBone =
      ud && !hasOwnAccessor(ud, 'isCanonicalBoneNode') && ud.isCanonicalBoneNode === true;
    const rawName = isSafeBoneName(node.name) ? node.name : null;
    const canon =
      isCanonBone && !hasOwnAccessor(ud, 'canonicalBoneId') && isSafeBoneName(ud.canonicalBoneId)
        ? ud.canonicalBoneId
        : null;
    if (rawName) bump(nameCounts, rawName);
    if (taggedSocketId) {
      bump(socketCounts, taggedSocketId);
      if (rawName && rawName !== taggedSocketId) bump(socketCounts, rawName);
    } else {
      if (rawName) bump(boneCounts, rawName);
      if (canon && canon !== rawName) bump(boneCounts, canon);
    }
    if (Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i += 1) {
        stack.push(node.children[i]);
      }
    }
  }
  return { boneCounts, socketCounts, nameCounts };
}

function isDisplayStandNode(node) {
  if (node.name === '__display_stand') return true;
  const ud = node.userData && typeof node.userData === 'object' ? node.userData : null;
  return Boolean(ud && !hasOwnAccessor(ud, 'isDisplayStand') && ud.isDisplayStand === true);
}

function extractNodeBoneLabel(node) {
  const ud = node.userData && typeof node.userData === 'object' ? node.userData : null;
  if (ud && !hasOwnAccessor(ud, 'canonicalBoneId') && isSafeBoneName(ud.canonicalBoneId)) {
    return ud.canonicalBoneId;
  }
  if (isSafeBoneName(node.name)) return node.name;
  return null;
}

/**
 * Reads and verifies live socket nodes from a handle against the mounted scene root.
 *
 * @param {object | null | undefined} handle Handle exposing own enumerable data property `sockets`.
 * @param {object | null | undefined} root Mounted scene-tree root `Object3D` (when omitted, no live
 *   sockets are reported as connected; container and value shape checks still run).
 * @returns {Readonly<{
 *   live: Readonly<Record<string, Readonly<{
 *     socketId: string,
 *     node: object,
 *     parentBoneId: string | null,
 *     rigid: boolean,
 *     source: 'live',
 *   }>>>,
 *   gaps: ReadonlyArray<Readonly<{ scope: string, target: string | null, reason: string, detail: string }>>,
 * }>}
 */
export function readSocketBindings(handle, root) {
  const gaps = [];
  const pushGap = (target, reason, detail) => {
    gaps.push({ scope: 'socket', target, reason, detail });
  };
  const failEmpty = () => Object.freeze({ live: EMPTY_LIVE, gaps: sortGaps(gaps) });

  if (handle === null || handle === undefined) return EMPTY_RESULT;
  if (typeof handle !== 'object' || Array.isArray(handle)) {
    pushGap(null, 'invalid_live_sockets', 'handle must be an object');
    return failEmpty();
  }

  const disposedProp = readOwnData(handle, 'disposed');
  if (!disposedProp.ok) {
    pushGap(null, 'invalid_live_sockets', 'handle.disposed must be an enumerable data property');
    return failEmpty();
  }
  const isDisposed = disposedProp.value === true;

  const socketsProp = readOwnData(handle, 'sockets');
  if (!socketsProp.ok) {
    pushGap(null, 'invalid_live_sockets', 'handle.sockets must be an enumerable data property');
    return failEmpty();
  }
  if (!socketsProp.present) {
    if ('sockets' in handle) {
      pushGap(null, 'invalid_live_sockets', 'handle.sockets must be an own property');
      return failEmpty();
    }
    return EMPTY_RESULT;
  }

  const rawSockets = socketsProp.value;
  if (rawSockets === undefined || rawSockets === null) return EMPTY_RESULT;
  if (isDisposed) {
    pushGap(null, 'invalid_live_sockets', 'cannot read live sockets from disposed handle');
    return failEmpty();
  }

  // Validate container: only exact Map or plain-object dictionary is accepted.
  const entries = [];
  if (Array.isArray(rawSockets)) {
    pushGap(null, 'invalid_live_sockets', 'handle.sockets must be a Map or plain object, not an array');
    return failEmpty();
  }
  if (typeof rawSockets !== 'object') {
    pushGap(null, 'invalid_live_sockets', 'handle.sockets must be a Map or plain object');
    return failEmpty();
  }
  const proto = Object.getPrototypeOf(rawSockets);
  if (proto === Map.prototype) {
    if (Reflect.ownKeys(rawSockets).length !== 0) {
      pushGap(null, 'invalid_live_sockets', 'handle.sockets Map must not carry own properties');
      return failEmpty();
    }
    let iter;
    try {
      iter = MAP_PROTOTYPE_ENTRIES.call(rawSockets);
      for (const pair of iter) {
        entries.push(pair);
      }
    } catch {
      pushGap(null, 'invalid_live_sockets', 'handle.sockets is not a valid Map');
      return failEmpty();
    }
  } else if (isPlainRecord(rawSockets)) {
    const danger = findDangerousOwnKey(rawSockets);
    if (danger) {
      pushGap(danger, 'invalid_live_sockets', `forbidden property ${danger} in handle.sockets`);
      return failEmpty();
    }
    if (hasOwn(rawSockets, 'isObject3D')) {
      const obj3dProp = readOwnData(rawSockets, 'isObject3D');
      if (!obj3dProp.ok || obj3dProp.value === true) {
        pushGap(null, 'invalid_live_sockets', 'handle.sockets cannot be an Object3D');
        return failEmpty();
      }
    }
    if (hasOwn(rawSockets, 'socketId') && hasOwn(rawSockets, 'parentBoneId')) {
      const sidProp = readOwnData(rawSockets, 'socketId');
      const pidProp = readOwnData(rawSockets, 'parentBoneId');
      if (sidProp.ok && pidProp.ok && typeof sidProp.value === 'string' && typeof pidProp.value === 'string') {
        const target = isSafeSocketId(sidProp.value) ? sidProp.value : null;
        pushGap(target, 'invalid_live_sockets', 'socket descriptor object cannot be used as live socket map');
        return failEmpty();
      }
    }
    const ownKeys = Reflect.ownKeys(rawSockets);
    for (let i = 0; i < ownKeys.length; i += 1) {
      const key = ownKeys[i];
      if (typeof key !== 'string') {
        pushGap(null, 'invalid_live_sockets', 'symbol key is not allowed in handle.sockets');
        continue;
      }
      const desc = Object.getOwnPropertyDescriptor(rawSockets, key);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
        const target = isSafeSocketId(key) ? key : null;
        pushGap(target, 'invalid_live_sockets', `live socket ${key} must be an enumerable data property`);
        continue;
      }
      entries.push([key, desc.value]);
    }
  } else {
    pushGap(null, 'invalid_live_sockets', 'handle.sockets must be a Map or plain object');
    return failEmpty();
  }

  const hasRootArg = root !== undefined && root !== null;
  let validRoot = null;
  if (hasRootArg) {
    if (!isObject3DLike(root) || hasOwnAccessor(root, 'children')) {
      pushGap(null, 'invalid_live_sockets', 'scene root must be a valid Object3D');
    } else {
      validRoot = root;
    }
  }

  let treeCounts;
  const getTreeCounts = () => {
    if (treeCounts === undefined) {
      treeCounts = validRoot ? buildTreeNameCounts(validRoot) : null;
    }
    return treeCounts;
  };

  const accepted = new Map();
  for (let i = 0; i < entries.length; i += 1) {
    const [rawKey, node] = entries[i];
    if (typeof rawKey !== 'string') {
      const label = typeof rawKey === 'number' || typeof rawKey === 'bigint' ? String(rawKey) : null;
      pushGap(label, 'invalid_live_sockets', 'live socket key must be a non-empty string');
      continue;
    }
    if (!isSafeSocketId(rawKey)) {
      const target = rawKey.trim() && !DANGEROUS_KEYS.has(rawKey.trim()) ? rawKey.trim() : null;
      pushGap(target, 'invalid_live_sockets', `invalid live socket id ${JSON.stringify(rawKey)}`);
      continue;
    }
    const socketId = rawKey;
    if (!isObject3DLike(node)) {
      pushGap(socketId, 'invalid_live_sockets', `live socket ${socketId} must be an Object3D`);
      continue;
    }
    const badField = hasAnyOwnAccessor(node, NODE_INSPECTED_FIELDS);
    if (badField) {
      pushGap(socketId, 'invalid_live_sockets', `live socket ${socketId} has accessor on ${badField}`);
      continue;
    }
    const ud = node.userData;
    if (ud !== undefined && ud !== null) {
      if (typeof ud !== 'object' || Array.isArray(ud)) {
        pushGap(socketId, 'invalid_live_sockets', `live socket ${socketId} has invalid userData`);
        continue;
      }
      const badUdField = hasAnyOwnAccessor(ud, USER_DATA_FIELDS);
      if (badUdField) {
        pushGap(socketId, 'invalid_live_sockets', `live socket ${socketId} userData.${badUdField} is an accessor`);
        continue;
      }
      if (ud.socketId !== undefined && ud.socketId !== null && ud.socketId !== socketId) {
        pushGap(
          socketId,
          'invalid_live_sockets',
          `live socket ${socketId} userData.socketId mismatch (${String(ud.socketId)})`
        );
        continue;
      }
    }
    if (isDisplayStandNode(node)) {
      pushGap(socketId, 'invalid_live_sockets', `live socket ${socketId} cannot target display stand`);
      continue;
    }

    const transformErr = validateNodeTransform(node, true);
    if (transformErr) {
      pushGap(socketId, 'invalid_socket_transform', `live socket ${socketId}: ${transformErr}`);
      continue;
    }

    // Without a mounted scene root, keep declarations only and never claim live attachment.
    if (!hasRootArg || validRoot === null) continue;

    if (node === validRoot) {
      pushGap(socketId, 'invalid_live_sockets', `live socket ${socketId} cannot target scene root`);
      continue;
    }

    const visited = new Set([node]);
    let cur = node;
    let depth = 0;
    let attached = false;
    let walkFailed = false;
    while (cur.parent !== null && cur.parent !== undefined) {
      depth += 1;
      if (depth > MAX_PARENT_DEPTH) {
        pushGap(socketId, 'invalid_live_sockets', `live socket ${socketId} exceeds max parent depth`);
        walkFailed = true;
        break;
      }
      const parent = cur.parent;
      if (typeof parent !== 'object') {
        pushGap(socketId, 'invalid_live_sockets', `live socket ${socketId} has invalid parent`);
        walkFailed = true;
        break;
      }
      if (visited.has(parent)) {
        pushGap(socketId, 'invalid_live_sockets', `live socket ${socketId} has cyclic parent chain`);
        walkFailed = true;
        break;
      }
      visited.add(parent);
      const badParentField = hasAnyOwnAccessor(parent, ANCESTOR_INSPECTED_FIELDS);
      if (badParentField) {
        pushGap(socketId, 'invalid_live_sockets', `live socket ${socketId} ancestor has accessor on ${badParentField}`);
        walkFailed = true;
        break;
      }
      if (Array.isArray(parent.children) && !parent.children.includes(cur)) {
        pushGap(socketId, 'detached_socket', `live socket ${socketId} is not present in parent.children`);
        walkFailed = true;
        break;
      }
      if (parent === validRoot) {
        attached = true;
        break;
      }
      if (isDisplayStandNode(parent)) {
        pushGap(socketId, 'invalid_live_sockets', `live socket ${socketId} is under a display stand`);
        walkFailed = true;
        break;
      }
      const ancErr = validateNodeTransform(parent, false);
      if (ancErr) {
        pushGap(socketId, 'invalid_socket_transform', `live socket ${socketId} ancestor: ${ancErr}`);
        walkFailed = true;
        break;
      }
      cur = parent;
    }
    if (walkFailed) continue;
    if (!attached) {
      pushGap(socketId, 'detached_socket', `live socket ${socketId} is not attached to scene root`);
      continue;
    }

    // Resolve nearest non-root bone label without guessing by position.
    let parentBoneId = null;
    if (ud && isSafeBoneName(ud.canonicalBoneId)) {
      parentBoneId = ud.canonicalBoneId;
    } else {
      for (let anc = node.parent; anc && anc !== validRoot; anc = anc.parent) {
        const label = extractNodeBoneLabel(anc);
        if (label) {
          parentBoneId = label;
          break;
        }
      }
      if (parentBoneId === null && isSafeBoneName(node.name)) {
        parentBoneId = node.name;
      }
    }

    // Reject ambiguous same-name socket or parent bone nodes inside the mounted tree.
    const counts = getTreeCounts();
    if (counts) {
      const hasTaggedSocket = Boolean(ud && isSafeSocketId(ud.socketId));
      if (hasTaggedSocket) {
        if ((counts.socketCounts.get(socketId) ?? 0) > 1) {
          pushGap(socketId, 'duplicate_socket', `duplicate socket node ${socketId} in mounted tree`);
          continue;
        }
      } else if (isSafeBoneName(node.name) && node.name === socketId && (counts.nameCounts.get(node.name) ?? 0) > 1) {
        pushGap(socketId, 'duplicate_socket', `duplicate socket node ${socketId} in mounted tree`);
        continue;
      }
      if (parentBoneId !== null && (counts.boneCounts.get(parentBoneId) ?? 0) > 1) {
        pushGap(socketId, 'ambiguous_parent_bone', `parent bone ${parentBoneId} is duplicated in mounted tree`);
        continue;
      }
    }

    const rigid = !(ud && ud.inheritScale === true);
    accepted.set(
      socketId,
      Object.freeze({
        socketId,
        node,
        parentBoneId,
        rigid,
        source: 'live',
      })
    );
  }

  if (accepted.size === 0) return failEmpty();
  const live = Object.create(null);
  const sortedIds = [...accepted.keys()].sort(compareStr);
  for (let i = 0; i < sortedIds.length; i += 1) {
    const id = sortedIds[i];
    live[id] = accepted.get(id);
  }
  return Object.freeze({ live: Object.freeze(live), gaps: sortGaps(gaps) });
}
