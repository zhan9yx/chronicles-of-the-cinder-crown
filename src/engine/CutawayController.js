/**
 * @file src/engine/CutawayController.js
 * WP-03-09 Multi-Story Room, Exterior Wall & Roof Cutaway Controller.
 *
 * Architectural Red Line:
 * - Visual-representation ONLY: mutates ONLY visual properties (`opacity`,
 *   `transparent`, `depthWrite`, `visible`, `castShadow`, `fadeFactor`, and
 *   isolated cloned Three.js materials) on registered wall/roof renderables.
 * - NEVER reads, stores mutable references to, disables, deletes, or mutates
 *   physical colliders (`BuildingPhysics.colliders`, `SpatialWorld`, or
 *   `mesh.userData.collider`).
 * - Guarantees 100% lossless restoration when exiting a room/building, changing
 *   floors, unregistering handles, or calling `dispose()` (zero permanently
 *   vanished walls, zero leaked transparency/material state, zero leaked clones).
 */

const EPS = 1e-8;

export const CUTAWAY_ROLES = Object.freeze({
  ROOF: 'roof',
  CEILING: 'ceiling',
  EXTERIOR_WALL: 'exterior_wall',
  FACADE: 'facade',
  INTERIOR_WALL: 'interior_wall',
  UPPER_FLOOR: 'upper_floor',
  FLOOR: 'floor',
  PROP: 'prop',
});

function clamp(v, lo, hi) {
  if (!Number.isFinite(v)) return lo;
  if (v < lo) return lo;
  if (v > hi) return hi;
  return v;
}

function toVec3(input, fallback = { x: 0, y: 0, z: 0 }) {
  if (!input) return { x: fallback.x, y: fallback.y, z: fallback.z };
  if (Array.isArray(input)) {
    return {
      x: Number.isFinite(input[0]) ? input[0] : fallback.x,
      y: Number.isFinite(input[1]) ? input[1] : fallback.y,
      z: Number.isFinite(input[2]) ? input[2] : fallback.z,
    };
  }
  return {
    x: Number.isFinite(input.x) ? input.x : fallback.x,
    y: Number.isFinite(input.y) ? input.y : fallback.y,
    z: Number.isFinite(input.z) ? input.z : fallback.z,
  };
}

function normalizeQuat(q) {
  if (!q) return { x: 0, y: 0, z: 0, w: 1 };
  const qx = Number.isFinite(q.x) ? q.x : 0;
  const qy = Number.isFinite(q.y) ? q.y : 0;
  const qz = Number.isFinite(q.z) ? q.z : 0;
  const qw = Number.isFinite(q.w) ? q.w : 1;
  const len = Math.hypot(qx, qy, qz, qw);
  if (len <= EPS) return { x: 0, y: 0, z: 0, w: 1 };
  return { x: qx / len, y: qy / len, z: qz / len, w: qw / len };
}

function rotateByInvQuat(v, q) {
  const ix = -q.x;
  const iy = -q.y;
  const iz = -q.z;
  const tx = 2 * (iy * v.z - iz * v.y);
  const ty = 2 * (iz * v.x - ix * v.z);
  const tz = 2 * (ix * v.y - iy * v.x);
  return {
    x: v.x + q.w * tx + (iy * tz - iz * ty),
    y: v.y + q.w * ty + (iz * tx - ix * tz),
    z: v.z + q.w * tz + (ix * ty - iy * tx),
  };
}

/**
 * Tests whether world point `p` lies inside an OBB or AABB volume (with optional margin).
 */
export function pointInBounds(point, bounds, margin = 0) {
  if (!bounds || !point) return false;
  const p = toVec3(point);
  const m = Number.isFinite(margin) ? margin : 0;

  // ObbBounds: { center, halfExtents, orientation }
  if (bounds.center && bounds.halfExtents) {
    const c = toVec3(bounds.center);
    const he = toVec3(bounds.halfExtents);
    const q = normalizeQuat(bounds.orientation);
    const local = rotateByInvQuat({ x: p.x - c.x, y: p.y - c.y, z: p.z - c.z }, q);
    return (
      Math.abs(local.x) <= Math.abs(he.x) + m &&
      Math.abs(local.y) <= Math.abs(he.y) + m &&
      Math.abs(local.z) <= Math.abs(he.z) + m
    );
  }

  // AabbBounds: { min, max }
  if (bounds.min && bounds.max) {
    const mn = toVec3(bounds.min);
    const mx = toVec3(bounds.max);
    return (
      p.x >= Math.min(mn.x, mx.x) - m &&
      p.x <= Math.max(mn.x, mx.x) + m &&
      p.y >= Math.min(mn.y, mx.y) - m &&
      p.y <= Math.max(mn.y, mx.y) + m &&
      p.z >= Math.min(mn.z, mx.z) - m &&
      p.z <= Math.max(mn.z, mx.z) + m
    );
  }

  return false;
}

/**
 * Computes the center of an AABB or OBB bounds descriptor.
 */
function getBoundsCenter(bounds) {
  if (!bounds) return null;
  if (bounds.center) return toVec3(bounds.center);
  if (bounds.min && bounds.max) {
    const mn = toVec3(bounds.min);
    const mx = toVec3(bounds.max);
    return {
      x: (mn.x + mx.x) * 0.5,
      y: (mn.y + mx.y) * 0.5,
      z: (mn.z + mx.z) * 0.5,
    };
  }
  return null;
}

/**
 * Tests whether segment `[a, b]` intersects an AABB or OBB volume (for sightline wall detection).
 */
function segmentIntersectsBounds(aInput, bInput, bounds, pad = 0.05) {
  if (!bounds) return false;
  let a = toVec3(aInput);
  let b = toVec3(bInput);
  let min;
  let max;

  if (bounds.center && bounds.halfExtents) {
    const c = toVec3(bounds.center);
    const he = toVec3(bounds.halfExtents);
    const q = normalizeQuat(bounds.orientation);
    a = rotateByInvQuat({ x: a.x - c.x, y: a.y - c.y, z: a.z - c.z }, q);
    b = rotateByInvQuat({ x: b.x - c.x, y: b.y - c.y, z: b.z - c.z }, q);
    min = { x: -Math.abs(he.x) - pad, y: -Math.abs(he.y) - pad, z: -Math.abs(he.z) - pad };
    max = { x: Math.abs(he.x) + pad, y: Math.abs(he.y) + pad, z: Math.abs(he.z) + pad };
  } else if (bounds.min && bounds.max) {
    const mn = toVec3(bounds.min);
    const mx = toVec3(bounds.max);
    min = {
      x: Math.min(mn.x, mx.x) - pad,
      y: Math.min(mn.y, mx.y) - pad,
      z: Math.min(mn.z, mx.z) - pad,
    };
    max = {
      x: Math.max(mn.x, mx.x) + pad,
      y: Math.max(mn.y, mx.y) + pad,
      z: Math.max(mn.z, mx.z) + pad,
    };
  } else {
    return false;
  }

  let tMin = 0;
  let tMax = 1;
  const axes = ['x', 'y', 'z'];
  for (let i = 0; i < 3; i += 1) {
    const ax = axes[i];
    const o = a[ax];
    const d = b[ax] - a[ax];
    if (Math.abs(d) <= 1e-12) {
      if (o < min[ax] || o > max[ax]) return false;
    } else {
      let t1 = (min[ax] - o) / d;
      let t2 = (max[ax] - o) / d;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      if (t1 > tMin) tMin = t1;
      if (t2 < tMax) tMax = t2;
      if (tMin > tMax) return false;
    }
  }
  return true;
}

function cloneMaterialUniforms(uniforms) {
  if (!uniforms || typeof uniforms !== 'object') return uniforms;
  const cloned = {};
  for (const key of Object.keys(uniforms)) {
    const entry = uniforms[key];
    if (entry && typeof entry === 'object' && 'value' in entry) {
      const val = entry.value;
      cloned[key] = {
        value: val && typeof val.clone === 'function' ? val.clone() : val,
      };
    } else {
      cloned[key] = entry;
    }
  }
  return cloned;
}

function readMaterialOpacity(mat) {
  if (!mat || typeof mat !== 'object') return 1.0;
  if (typeof mat.uniforms?.uOpacity?.value === 'number') {
    return mat.uniforms.uOpacity.value;
  }
  if (typeof mat.opacity === 'number') {
    return mat.opacity;
  }
  return 1.0;
}

function writeMaterialOpacity(mat, opacity) {
  if (!mat || typeof mat !== 'object') return;
  if ('opacity' in mat || typeof mat.opacity === 'number') {
    mat.opacity = opacity;
  }
  if (mat.uniforms?.uOpacity && typeof mat.uniforms.uOpacity === 'object') {
    mat.uniforms.uOpacity.value = opacity;
  }
}

/**
 * Multi-story room, exterior wall & roof visual-only cutaway controller.
 */
export class CutawayController {
  constructor(options = {}) {
    this.targetCutawayOpacity = clamp(
      Number.isFinite(options.targetCutawayOpacity) ? options.targetCutawayOpacity : 0.05,
      0,
      1
    );
    this.fadeOutLambda = Math.max(0.1, Number(options.fadeOutLambda) || 14.5);
    this.fadeInLambda = Math.max(0.1, Number(options.fadeInLambda) || 13.0);
    this.hideWhenFaded = options.hideWhenFaded !== undefined ? Boolean(options.hideWhenFaded) : true;
    this.hideFadeThreshold = clamp(
      Number.isFinite(options.hideFadeThreshold) ? options.hideFadeThreshold : 0.96,
      0.5,
      1.0
    );
    this.frontFacadeDotThreshold = Number.isFinite(options.frontFacadeDotThreshold)
      ? options.frontFacadeDotThreshold
      : 0.08;
    this.roomContainmentMargin = Number.isFinite(options.roomContainmentMargin)
      ? Math.max(0, options.roomContainmentMargin)
      : 0.05;
    this.cloneMaterials = options.cloneMaterials !== false;

    // Registries (visual renderables & read-only room volumes ONLY — NEVER colliders!)
    this._renderables = new Map(); // id -> { id, handle, metadata }
    this._rooms = new Map(); // roomKey -> normalized room descriptor
    this._groups = new Map(); // groupId -> { groupId, buildingId, floorId, roomId, role, renderableIds: Set }

    // Active cutaway visual snapshots: id -> snapshot record
    this._activeCutaways = new Map();

    // Active floor / room / building state
    this._activeBuildingId = null;
    this._activeRoomId = null;
    this._activeFloorId = null;
    this._insideRoom = false;

    // Lifecycle & material clone integrity counters
    this._clonesCreated = 0;
    this._clonesDisposed = 0;
    this._restoreCycles = 0;
    this._disposed = false;
  }

  /**
   * Registers a visual renderable handle (Three.js Mesh or plain visual handle) for cutaway control.
   * Never stores or mutates any physical collider.
   */
  registerRenderable(id, handle, metadata = {}) {
    if (this._disposed) {
      throw new Error('CutawayController is disposed');
    }
    if (id === undefined || id === null || !handle || typeof handle !== 'object') {
      throw new Error('registerRenderable requires a valid id and visual handle');
    }
    const key = String(id);
    if (this._activeCutaways.has(key)) {
      this._restoreEntryById(key);
    }

    const rawNormal = metadata.outwardNormal || null;
    let outwardNormalXZ = null;
    if (rawNormal && (Number.isFinite(rawNormal.x) || Number.isFinite(rawNormal.z))) {
      const nx = Number(rawNormal.x) || 0;
      const nz = Number(rawNormal.z) || 0;
      const len = Math.hypot(nx, nz);
      if (len > EPS) {
        outwardNormalXZ = { x: nx / len, z: nz / len };
      }
    }

    const entry = {
      id: key,
      rawId: id,
      handle,
      buildingId: metadata.buildingId !== undefined && metadata.buildingId !== null
        ? String(metadata.buildingId)
        : null,
      roomId: metadata.roomId !== undefined && metadata.roomId !== null ? String(metadata.roomId) : null,
      floorId: Number.isFinite(metadata.floorId) ? Math.round(metadata.floorId) : 0,
      role: String(metadata.role || CUTAWAY_ROLES.EXTERIOR_WALL),
      outwardNormalXZ,
      bounds: metadata.bounds || null,
      groupId: metadata.groupId !== undefined && metadata.groupId !== null ? String(metadata.groupId) : null,
      alwaysCutawayWhenInside: Boolean(metadata.alwaysCutawayWhenInside),
      hideWhenFaded:
        typeof metadata.hideWhenFaded === 'boolean' ? metadata.hideWhenFaded : this.hideWhenFaded,
    };

    this._renderables.set(key, entry);

    if (entry.groupId) {
      let grp = this._groups.get(entry.groupId);
      if (!grp) {
        grp = {
          groupId: entry.groupId,
          buildingId: entry.buildingId,
          floorId: entry.floorId,
          roomId: entry.roomId,
          role: entry.role,
          renderableIds: new Set(),
        };
        this._groups.set(entry.groupId, grp);
      }
      grp.renderableIds.add(key);
    }

    return entry;
  }

  /**
   * Unregisters a visual renderable handle, restoring 100% of its original visual state first.
   */
  unregisterRenderable(id) {
    const key = String(id);
    if (this._activeCutaways.has(key)) {
      this._restoreEntryById(key);
    }
    const entry = this._renderables.get(key);
    if (entry && entry.groupId) {
      const grp = this._groups.get(entry.groupId);
      grp?.renderableIds.delete(key);
    }
    return this._renderables.delete(key);
  }

  /**
   * Registers a Spatial.d.ts `RoomVolume` (OBB or AABB bounds + `roofIds` + `wallIds` + `floorId`).
   */
  registerRoom(roomVolume, options = {}) {
    if (this._disposed) {
      throw new Error('CutawayController is disposed');
    }
    if (!roomVolume || roomVolume.roomId === undefined || roomVolume.roomId === null || !roomVolume.bounds) {
      throw new Error('registerRoom requires roomVolume with roomId and bounds');
    }
    const roomId = String(roomVolume.roomId);
    const buildingId =
      options.buildingId !== undefined && options.buildingId !== null
        ? String(options.buildingId)
        : roomVolume.buildingId !== undefined && roomVolume.buildingId !== null
          ? String(roomVolume.buildingId)
          : '__default_building__';
    const roomKey = `${buildingId}::${roomId}`;

    const record = {
      roomKey,
      roomId,
      rawRoomId: roomVolume.roomId,
      buildingId,
      floorId: Number.isFinite(roomVolume.floorId) ? Math.round(roomVolume.floorId) : 0,
      bounds: roomVolume.bounds,
      roofIds: new Set(Array.isArray(roomVolume.roofIds) ? roomVolume.roofIds.map(String) : []),
      wallIds: new Set(Array.isArray(roomVolume.wallIds) ? roomVolume.wallIds.map(String) : []),
      adjacentPortals: Array.isArray(roomVolume.adjacentPortals)
        ? [...roomVolume.adjacentPortals]
        : [],
    };
    this._rooms.set(roomKey, record);
    return record;
  }

  unregisterRoom(roomId, buildingId = '__default_building__') {
    const targetRoomId = String(roomId);
    const exactKey = `${String(buildingId)}::${targetRoomId}`;
    let removed = false;
    if (this._rooms.delete(exactKey)) {
      removed = true;
    } else {
      for (const [k, r] of this._rooms.entries()) {
        if (r.roomId === targetRoomId) {
          this._rooms.delete(k);
          removed = true;
        }
      }
    }
    if (removed && this._activeRoomId === targetRoomId) {
      this.restoreAll(true);
    }
    return removed;
  }

  /**
   * Registers a named cutaway group of visual handles.
   */
  registerCutawayGroup(groupId, config = {}) {
    if (this._disposed) {
      throw new Error('CutawayController is disposed');
    }
    const key = String(groupId);
    const grp = {
      groupId: key,
      buildingId:
        config.buildingId !== undefined && config.buildingId !== null
          ? String(config.buildingId)
          : null,
      floorId: Number.isFinite(config.floorId) ? Math.round(config.floorId) : 0,
      roomId:
        config.roomId !== undefined && config.roomId !== null ? String(config.roomId) : null,
      role: String(config.role || CUTAWAY_ROLES.EXTERIOR_WALL),
      renderableIds: new Set(
        Array.isArray(config.renderableIds) ? config.renderableIds.map(String) : []
      ),
    };
    this._groups.set(key, grp);

    if (Array.isArray(config.handles)) {
      for (let i = 0; i < config.handles.length; i += 1) {
        const item = config.handles[i];
        if (!item) continue;
        const hId = item.id !== undefined ? item.id : `${key}_mesh_${i}`;
        const hObj = item.handle || item;
        this.registerRenderable(hId, hObj, {
          buildingId: item.buildingId ?? grp.buildingId,
          roomId: item.roomId ?? grp.roomId,
          floorId: item.floorId ?? grp.floorId,
          role: item.role ?? grp.role,
          outwardNormal: item.outwardNormal,
          bounds: item.bounds,
          groupId: key,
          alwaysCutawayWhenInside: item.alwaysCutawayWhenInside,
          hideWhenFaded: item.hideWhenFaded,
        });
        grp.renderableIds.add(String(hId));
      }
    }
    return grp;
  }

  /**
   * Registers a multi-story building's rooms and visual renderables.
   * Explicitly ignores any physics `colliders` field so colliders are never referenced or mutated.
   */
  registerBuilding(buildingDescriptor = {}) {
    if (this._disposed) {
      throw new Error('CutawayController is disposed');
    }
    const buildingId =
      buildingDescriptor.buildingId !== undefined && buildingDescriptor.buildingId !== null
        ? String(buildingDescriptor.buildingId)
        : '__default_building__';

    const registeredRooms = [];
    if (Array.isArray(buildingDescriptor.rooms)) {
      for (let i = 0; i < buildingDescriptor.rooms.length; i += 1) {
        registeredRooms.push(
          this.registerRoom(buildingDescriptor.rooms[i], { buildingId })
        );
      }
    }

    const registeredRenderables = [];
    if (Array.isArray(buildingDescriptor.renderables)) {
      for (let i = 0; i < buildingDescriptor.renderables.length; i += 1) {
        const item = buildingDescriptor.renderables[i];
        if (!item) continue;
        const rId = item.id !== undefined ? item.id : `${buildingId}_renderable_${i}`;
        const handle = item.handle || item.mesh || item;
        registeredRenderables.push(
          this.registerRenderable(rId, handle, {
            ...item,
            buildingId,
          })
        );
      }
    }

    if (Array.isArray(buildingDescriptor.groups)) {
      for (let i = 0; i < buildingDescriptor.groups.length; i += 1) {
        const g = buildingDescriptor.groups[i];
        if (!g) continue;
        this.registerCutawayGroup(g.groupId ?? `${buildingId}_group_${i}`, {
          ...g,
          buildingId,
        });
      }
    }

    return {
      buildingId,
      roomCount: registeredRooms.length,
      renderableCount: registeredRenderables.length,
    };
  }

  /**
   * Finds the registered RoomVolume containing `focusPos` (preferring `preferredFloorId` if supplied).
   */
  findContainingRoom(focusPos, preferredFloorId = null) {
    if (!focusPos) return null;
    const p = toVec3(focusPos);
    const matches = [];
    for (const room of this._rooms.values()) {
      if (pointInBounds(p, room.bounds, this.roomContainmentMargin)) {
        matches.push(room);
      }
    }
    if (matches.length === 0) return null;
    if (matches.length === 1) return matches[0];

    if (Number.isFinite(preferredFloorId)) {
      const exactFloor = matches.find((r) => r.floorId === Math.round(preferredFloorId));
      if (exactFloor) return exactFloor;
    }

    // Prefer room whose center Y is closest to focusPos.y
    matches.sort((a, b) => {
      const ca = getBoundsCenter(a.bounds);
      const cb = getBoundsCenter(b.bounds);
      const da = ca ? Math.abs(ca.y - p.y) : Infinity;
      const db = cb ? Math.abs(cb.y - p.y) : Infinity;
      return da - db;
    });
    return matches[0];
  }

  /**
   * Evaluates which visual handles should be cut away for the current focus actor position & camera,
   * smoothly fading active cutaways and restoring exited/non-occluding handles losslessly.
   */
  update(focusPosInput, cameraPosInput = null, options = {}) {
    if (this._disposed) {
      return {
        insideRoom: false,
        activeBuildingId: null,
        activeRoomId: null,
        activeFloorId: null,
        cutawayIds: [],
        activeCutawayCount: 0,
        restoredCount: 0,
        colliderMutationCount: 0,
      };
    }

    const dt = clamp(Number.isFinite(options.dt) ? options.dt : 1 / 60, 0.0001, 0.25);
    const immediate = Boolean(options.immediate);
    const forceOutdoor = Boolean(options.forceOutdoor);
    const focusPos = focusPosInput ? toVec3(focusPosInput) : null;
    const cameraPos = cameraPosInput ? toVec3(cameraPosInput) : null;

    const preferredFloorId = Number.isFinite(options.activeFloorId)
      ? Math.round(options.activeFloorId)
      : null;

    const activeRoom =
      !forceOutdoor && focusPos ? this.findContainingRoom(focusPos, preferredFloorId) : null;

    const targetCutawayIds = new Set();

    if (activeRoom) {
      const activeFloorId =
        preferredFloorId !== null ? preferredFloorId : activeRoom.floorId;
      this._insideRoom = true;
      this._activeBuildingId = activeRoom.buildingId;
      this._activeRoomId = activeRoom.roomId;
      this._activeFloorId = activeFloorId;

      let camDirFromFocusXZ = null;
      if (cameraPos && focusPos) {
        const dx = cameraPos.x - focusPos.x;
        const dz = cameraPos.z - focusPos.z;
        const len = Math.hypot(dx, dz);
        if (len > EPS) {
          camDirFromFocusXZ = { x: dx / len, z: dz / len };
        }
      }

      for (const [id, entry] of this._renderables.entries()) {
        // Underfoot floor slab & low prop protection
        if (entry.role === CUTAWAY_ROLES.PROP) continue;
        if (entry.role === CUTAWAY_ROLES.FLOOR && entry.floorId <= activeFloorId) continue;

        const sameBuilding =
          entry.buildingId === null || entry.buildingId === activeRoom.buildingId;
        if (!sameBuilding) continue;

        // 1. Explicit roofIds of active room OR any roof/ceiling at or above active floor
        if (
          activeRoom.roofIds.has(id) ||
          ((entry.role === CUTAWAY_ROLES.ROOF || entry.role === CUTAWAY_ROLES.CEILING) &&
            entry.floorId >= activeFloorId)
        ) {
          targetCutawayIds.add(id);
          continue;
        }

        // 2. All upper-floor visual meshes strictly above the player's current floor
        if (entry.floorId > activeFloorId) {
          targetCutawayIds.add(id);
          continue;
        }

        // 3. Same-floor exterior / facade / room walls
        const isListedRoomWall = activeRoom.wallIds.has(id);
        const isSameFloorWall =
          entry.floorId === activeFloorId &&
          (entry.role === CUTAWAY_ROLES.EXTERIOR_WALL ||
            entry.role === CUTAWAY_ROLES.FACADE ||
            entry.role === CUTAWAY_ROLES.INTERIOR_WALL);

        if (isListedRoomWall || isSameFloorWall) {
          if (entry.alwaysCutawayWhenInside) {
            targetCutawayIds.add(id);
            continue;
          }

          let shouldCutWall = false;

          // Sightline intersection directly between camera and focus actor
          if (cameraPos && focusPos && entry.bounds && segmentIntersectsBounds(cameraPos, focusPos, entry.bounds, 0.1)) {
            shouldCutWall = true;
          }

          // Camera-facing facade normal check (keeps rear backdrop walls 100% solid!)
          if (!shouldCutWall && entry.outwardNormalXZ && camDirFromFocusXZ) {
            const dotCam =
              entry.outwardNormalXZ.x * camDirFromFocusXZ.x +
              entry.outwardNormalXZ.z * camDirFromFocusXZ.z;
            if (dotCam > this.frontFacadeDotThreshold) {
              shouldCutWall = true;
            }
          }

          // Fallback for wall with bounds (no normal) sitting on camera side of focus
          if (!shouldCutWall && !entry.outwardNormalXZ && entry.bounds && camDirFromFocusXZ && focusPos) {
            const wallCenter = getBoundsCenter(entry.bounds);
            if (wallCenter) {
              const proj =
                (wallCenter.x - focusPos.x) * camDirFromFocusXZ.x +
                (wallCenter.z - focusPos.z) * camDirFromFocusXZ.z;
              if (proj > 0.25) {
                shouldCutWall = true;
              }
            }
          }

          // Fallback when explicitly listed in room.wallIds without directional metadata
          if (!shouldCutWall && isListedRoomWall && !entry.outwardNormalXZ && !entry.bounds) {
            shouldCutWall = true;
          }

          if (shouldCutWall) {
            targetCutawayIds.add(id);
          }
        }
      }
    } else {
      this._insideRoom = false;
      this._activeBuildingId = null;
      this._activeRoomId = null;
      this._activeFloorId = preferredFloorId;
    }

    // Apply cutaway visual fading to targetCutawayIds
    for (const id of targetCutawayIds) {
      const entry = this._renderables.get(id);
      if (!entry) continue;
      let rec = this._activeCutaways.get(id);
      if (!rec) {
        rec = this._snapshotAndPrepareCutaway(entry);
        this._activeCutaways.set(id, rec);
      }

      const alpha = immediate ? 1.0 : 1 - Math.exp(-this.fadeOutLambda * dt);
      rec.currentFade = immediate ? 1.0 : clamp(rec.currentFade + (1.0 - rec.currentFade) * alpha, 0, 1);
      this._applyVisualFadeToRecord(rec, entry);
    }

    // Restore handles that are no longer cut away
    let restoredCount = 0;
    for (const [id, rec] of Array.from(this._activeCutaways.entries())) {
      if (targetCutawayIds.has(id)) continue;
      const entry = this._renderables.get(id);
      const alpha = immediate ? 1.0 : 1 - Math.exp(-this.fadeInLambda * dt);
      rec.currentFade = immediate ? 0.0 : clamp(rec.currentFade + (0.0 - rec.currentFade) * alpha, 0, 1);

      if (immediate || rec.currentFade <= 0.005) {
        this._restoreRecord(rec);
        this._activeCutaways.delete(id);
        restoredCount += 1;
        this._restoreCycles += 1;
      } else if (entry) {
        this._applyVisualFadeToRecord(rec, entry);
      }
    }

    return {
      insideRoom: this._insideRoom,
      activeBuildingId: this._activeBuildingId,
      activeRoomId: this._activeRoomId,
      activeFloorId: this._activeFloorId,
      cutawayIds: Array.from(this._activeCutaways.keys()),
      activeCutawayCount: this._activeCutaways.size,
      restoredCount,
      colliderMutationCount: 0,
    };
  }

  /**
   * Snapshots 100% of original visual properties on a renderable handle (cloning Three.js
   * materials when possible to prevent shared-material transparency contamination).
   */
  _snapshotAndPrepareCutaway(entry) {
    const handle = entry.handle;
    const hasVisible = 'visible' in handle;
    const hasCastShadow = 'castShadow' in handle;
    const hasOpacity = typeof handle.opacity === 'number';
    const hasTransparent = 'transparent' in handle;
    const hasDepthWrite = 'depthWrite' in handle;
    const hasFadeFactor = 'fadeFactor' in handle;

    const snap = {
      id: entry.id,
      handle,
      hasVisible,
      originalVisible: hasVisible ? handle.visible : undefined,
      hasCastShadow,
      originalCastShadow: hasCastShadow ? handle.castShadow : undefined,
      hasOpacity,
      originalOpacity: hasOpacity ? handle.opacity : 1.0,
      hasTransparent,
      originalTransparent: hasTransparent ? handle.transparent : undefined,
      hasDepthWrite,
      originalDepthWrite: hasDepthWrite ? handle.depthWrite : undefined,
      hasFadeFactor,
      originalFadeFactor: hasFadeFactor ? handle.fadeFactor : undefined,
      hasMaterial: Boolean(handle.material),
      originalMaterial: handle.material,
      isMaterialArray: Array.isArray(handle.material),
      originalMaterialSnapshots: [],
      activeMaterials: [],
      clonedMaterials: [],
      currentFade: 0,
    };

    if (handle.material) {
      const origList = Array.isArray(handle.material) ? handle.material : [handle.material];
      for (let i = 0; i < origList.length; i += 1) {
        const origMat = origList[i];
        if (!origMat || typeof origMat !== 'object') {
          snap.originalMaterialSnapshots.push(null);
          snap.activeMaterials.push(origMat);
          continue;
        }
        const origMatSnap = {
          mat: origMat,
          opacity: readMaterialOpacity(origMat),
          hasOpacity: 'opacity' in origMat,
          hasUniformOpacity: Boolean(origMat.uniforms?.uOpacity),
          transparent: origMat.transparent,
          hasTransparent: 'transparent' in origMat,
          depthWrite: origMat.depthWrite,
          hasDepthWrite: 'depthWrite' in origMat,
          visible: origMat.visible,
          hasVisible: 'visible' in origMat,
        };
        snap.originalMaterialSnapshots.push(origMatSnap);

        if (this.cloneMaterials && typeof origMat.clone === 'function') {
          const cloned = origMat.clone();
          if (typeof origMat.onBeforeCompile === 'function') {
            cloned.onBeforeCompile = origMat.onBeforeCompile;
          }
          if (typeof origMat.customProgramCacheKey === 'function') {
            cloned.customProgramCacheKey = origMat.customProgramCacheKey;
          }
          if (origMat.uniforms) {
            cloned.uniforms = cloneMaterialUniforms(origMat.uniforms);
          }
          cloned.transparent = true;
          cloned.depthWrite = false;
          writeMaterialOpacity(cloned, origMatSnap.opacity);
          cloned.needsUpdate = true;
          snap.activeMaterials.push(cloned);
          snap.clonedMaterials.push(cloned);
          this._clonesCreated += 1;
        } else {
          snap.activeMaterials.push(origMat);
        }
      }

      if (snap.clonedMaterials.length > 0) {
        handle.material = snap.isMaterialArray ? snap.activeMaterials : snap.activeMaterials[0];
      }
    }

    return snap;
  }

  /**
   * Applies current fade progress [0..1] purely to the handle's visual state.
   */
  _applyVisualFadeToRecord(rec, entry) {
    const handle = rec.handle;
    const fade = rec.currentFade;

    if (rec.hasCastShadow) {
      handle.castShadow = false;
    }
    if (rec.hasFadeFactor) {
      handle.fadeFactor = fade;
    }

    const baseOpacity =
      rec.originalMaterialSnapshots[0]?.opacity ?? rec.originalOpacity ?? 1.0;
    const curOpacity = baseOpacity + (this.targetCutawayOpacity - baseOpacity) * fade;

    if (rec.hasOpacity) {
      handle.opacity = curOpacity;
    }
    if (rec.hasTransparent) {
      handle.transparent = true;
    }
    if (rec.hasDepthWrite) {
      handle.depthWrite = false;
    }

    for (let i = 0; i < rec.activeMaterials.length; i += 1) {
      const m = rec.activeMaterials[i];
      if (!m || typeof m !== 'object') continue;
      const origOp = rec.originalMaterialSnapshots[i]?.opacity ?? 1.0;
      const matOpacity = origOp + (this.targetCutawayOpacity - origOp) * fade;
      m.transparent = true;
      m.depthWrite = false;
      writeMaterialOpacity(m, matOpacity);
    }

    if (rec.hasVisible) {
      const shouldHide =
        entry.hideWhenFaded &&
        (fade >= this.hideFadeThreshold || this.targetCutawayOpacity <= 0.001);
      handle.visible = shouldHide ? false : rec.originalVisible;
    }
  }

  /**
   * Restores 100% of original visual properties & disposes temporary material clones losslessly.
   */
  _restoreRecord(rec) {
    if (!rec || !rec.handle) return;
    const handle = rec.handle;

    if (rec.hasVisible) {
      handle.visible = rec.originalVisible;
    }
    if (rec.hasCastShadow) {
      handle.castShadow = rec.originalCastShadow;
    }
    if (rec.hasOpacity) {
      handle.opacity = rec.originalOpacity;
    }
    if (rec.hasTransparent) {
      handle.transparent = rec.originalTransparent;
    }
    if (rec.hasDepthWrite) {
      handle.depthWrite = rec.originalDepthWrite;
    }
    if (rec.hasFadeFactor) {
      handle.fadeFactor = rec.originalFadeFactor;
    }

    if (rec.hasMaterial) {
      for (let i = 0; i < rec.originalMaterialSnapshots.length; i += 1) {
        const s = rec.originalMaterialSnapshots[i];
        if (!s || !s.mat) continue;
        if (s.hasOpacity) s.mat.opacity = s.opacity;
        if (s.hasUniformOpacity && s.mat.uniforms?.uOpacity) {
          s.mat.uniforms.uOpacity.value = s.opacity;
        }
        if (s.hasTransparent) s.mat.transparent = s.transparent;
        if (s.hasDepthWrite) s.mat.depthWrite = s.depthWrite;
        if (s.hasVisible) s.mat.visible = s.visible;
        if ('needsUpdate' in s.mat) s.mat.needsUpdate = true;
      }

      handle.material = rec.originalMaterial;

      for (let i = 0; i < rec.clonedMaterials.length; i += 1) {
        const cm = rec.clonedMaterials[i];
        if (cm && typeof cm.dispose === 'function') {
          cm.dispose();
        }
        this._clonesDisposed += 1;
      }
      rec.clonedMaterials.length = 0;
    }
  }

  _restoreEntryById(id) {
    const rec = this._activeCutaways.get(id);
    if (!rec) return false;
    this._restoreRecord(rec);
    this._activeCutaways.delete(id);
    this._restoreCycles += 1;
    return true;
  }

  /**
   * Restores all currently cut-away handles cleanly back to 100% original visual state.
   */
  restoreAll(immediate = true) {
    if (!immediate) {
      return this.update(null, null, { forceOutdoor: true, immediate: false });
    }
    let count = 0;
    for (const [id, rec] of Array.from(this._activeCutaways.entries())) {
      this._restoreRecord(rec);
      this._activeCutaways.delete(id);
      count += 1;
      this._restoreCycles += 1;
    }
    this._insideRoom = false;
    this._activeBuildingId = null;
    this._activeRoomId = null;
    this._activeFloorId = null;
    return count;
  }

  getActiveFloorId() {
    return this._activeFloorId;
  }

  getActiveRoomId() {
    return this._activeRoomId;
  }

  getActiveBuildingId() {
    return this._activeBuildingId;
  }

  isInsideRoom() {
    return this._insideRoom;
  }

  isHandleCutAway(id) {
    return this._activeCutaways.has(String(id));
  }

  getActiveCutawayIds() {
    return Array.from(this._activeCutaways.keys());
  }

  getGroup(groupId) {
    return this._groups.get(String(groupId)) || null;
  }

  getState() {
    return {
      disposed: this._disposed,
      insideRoom: this._insideRoom,
      activeBuildingId: this._activeBuildingId,
      activeRoomId: this._activeRoomId,
      activeFloorId: this._activeFloorId,
      registeredRenderableCount: this._renderables.size,
      registeredRoomCount: this._rooms.size,
      registeredGroupCount: this._groups.size,
      activeCutawayCount: this._activeCutaways.size,
      activeCutawayIds: Array.from(this._activeCutaways.keys()),
      clonesCreated: this._clonesCreated,
      clonesDisposed: this._clonesDisposed,
      leakedClones: this._clonesCreated - this._clonesDisposed,
      restoreCycles: this._restoreCycles,
    };
  }

  /**
   * Deterministically restores 100% of cut-away visual handles, disposes all temporary
   * cloned materials, and clears all internal maps. Idempotent.
   */
  dispose() {
    if (this._disposed) return;
    this.restoreAll(true);
    this._renderables.clear();
    this._rooms.clear();
    this._groups.clear();
    this._activeCutaways.clear();
    this._disposed = true;
  }
}
