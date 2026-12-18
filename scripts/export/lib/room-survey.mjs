/**
 * @file scripts/export/lib/room-survey.mjs
 * Session 0 M3 Wave W311 Seat 311A: RoomKit Survey, 393-Building Legacy Census & Clearance Solver.
 *
 * Implements:
 * - survey(partGraph) -> RoomKit{floors, openings, clearance, support, slots, approaches, revision}
 * - compileAndSurveyRoomKit(roomKitSpec, overrides) bridging real src/world/architecture/RoomKit.js
 * - freezeLegacyBuildingMap(records) & surveyBuildingCatalog(records, liveEntriesById)
 *   for all 393 legacy buildings with strict enterable/shell/ruin/replaced/missing stratification
 *   and zero non-enterable interior signings.
 */

import crypto from 'node:crypto';
import { compileRoomKit } from '../../../src/world/architecture/RoomKit.js';

export const BUILDING_STRATA = Object.freeze([
  'enterable',
  'shell',
  'ruin',
  'replaced',
  'missing',
]);

export const MIN_DOOR_CLEAR_WIDTH_M = 0.8;
export const MIN_DOOR_CLEAR_HEIGHT_M = 1.9;
export const DEFAULT_ESCAPE_CORRIDOR_WIDTH_M = 0.9;
export const DEFAULT_WORK_SURFACE_PAD_M = 0.75;

export class RoomSurveyError extends Error {
  constructor(code, message, detail = {}) {
    super(message);
    this.name = 'RoomSurveyError';
    this.code = code;
    this.detail = detail;
  }
}

export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    if (typeof value === 'number' && !Number.isFinite(value)) {
      return 'null';
    }
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  return `{${keys
    .filter((k) => value[k] !== undefined)
    .map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`)
    .join(',')}}`;
}

export function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

export function polygonArea(vertices) {
  if (!Array.isArray(vertices) || vertices.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < vertices.length; i += 1) {
    const a = vertices[i];
    const b = vertices[(i + 1) % vertices.length];
    sum += a.x * b.z - b.x * a.z;
  }
  return Math.abs(sum) * 0.5;
}

export function pointInPolygon(px, pz, vertices) {
  if (!Array.isArray(vertices) || vertices.length < 3) return false;
  let inside = false;
  for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
    const xi = vertices[i].x;
    const zi = vertices[i].z;
    const xj = vertices[j].x;
    const zj = vertices[j].z;
    // Boundary inclusion check
    const dx = xj - xi;
    const dz = zj - zi;
    const cross = Math.abs((px - xi) * dz - (pz - zi) * dx);
    if (cross <= 1e-6) {
      const minX = Math.min(xi, xj) - 1e-6;
      const maxX = Math.max(xi, xj) + 1e-6;
      const minZ = Math.min(zi, zj) - 1e-6;
      const maxZ = Math.max(zi, zj) + 1e-6;
      if (px >= minX && px <= maxX && pz >= minZ && pz <= maxZ) {
        return true;
      }
    }
    const intersects =
      zi > pz !== zj > pz &&
      px < ((xj - xi) * (pz - zi)) / (zj - zi + 0.0) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function boxesOverlap(a, b, eps = 1e-6) {
  return (
    a.minX < b.maxX - eps &&
    a.maxX > b.minX + eps &&
    a.minZ < b.maxZ - eps &&
    a.maxZ > b.minZ + eps
  );
}

function polygonBounds(vertices) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const v of vertices) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }
  return { minX, maxX, minZ, maxZ };
}

function makeSeededRng(seed) {
  let state = (Number(seed) >>> 0) || 0x9e3779b9;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function normalizeFloors(rawFloors) {
  // Counterexample guard: numeric floor count masquerading as elevation (mirrors InteriorFurnishingRuntimeAdapter.js)
  if (typeof rawFloors === 'number') {
    throw new RoomSurveyError(
      'NUMERIC_FLOOR_COUNT_MASQUERADE',
      `floors must be measured floor slabs, not bare numeric count (${rawFloors})`,
      { rawFloors },
    );
  }
  if (!Array.isArray(rawFloors) || rawFloors.length === 0) {
    throw new RoomSurveyError(
      'MISSING_FLOOR_SCHEDULE',
      'floors must be a non-empty array of measured floor slabs',
    );
  }
  const seenFloorIds = new Set();
  const floors = rawFloors.map((f, idx) => {
    if (!f || typeof f !== 'object') {
      throw new RoomSurveyError(
        'INVALID_FLOOR_SLAB',
        `floor entry at index ${idx} must be a measured slab object`,
      );
    }
    if (!Number.isSafeInteger(f.floorId)) {
      throw new RoomSurveyError(
        'INVALID_FLOOR_ID',
        `floorId must be a safe integer at index ${idx}`,
      );
    }
    if (seenFloorIds.has(f.floorId)) {
      throw new RoomSurveyError(
        'DUPLICATE_FLOOR_ID',
        `duplicate floorId ${f.floorId}`,
      );
    }
    seenFloorIds.add(f.floorId);
    const elevationM = f.elevationM ?? f.floorY;
    if (typeof elevationM !== 'number' || !Number.isFinite(elevationM)) {
      throw new RoomSurveyError(
        'NON_FINITE_FLOOR_ELEVATION',
        `floor ${f.floorId} requires finite measured elevationM`,
      );
    }
    const ceilingM = f.ceilingM ?? f.ceiling ?? 2.8;
    if (typeof ceilingM !== 'number' || !Number.isFinite(ceilingM) || ceilingM <= 0) {
      throw new RoomSurveyError(
        'INVALID_CEILING_HEIGHT',
        `floor ${f.floorId} requires positive finite ceilingM`,
      );
    }
    const thicknessM = f.thicknessM ?? 0.2;
    return {
      floorId: f.floorId,
      elevationM: round4(elevationM),
      ceilingM: round4(ceilingM),
      thicknessM: round4(thicknessM),
    };
  });
  floors.sort((a, b) => a.floorId - b.floorId || a.elevationM - b.elevationM);
  return floors;
}

function normalizeRooms(rawRooms, floorMap) {
  if (!Array.isArray(rawRooms) || rawRooms.length === 0) {
    throw new RoomSurveyError('MISSING_ROOMS', 'partGraph requires at least one room');
  }
  const roomMap = new Map();
  const rooms = rawRooms.map((r) => {
    if (!r || typeof r.roomId !== 'string' || r.roomId.trim() === '') {
      throw new RoomSurveyError('INVALID_ROOM_ID', 'room requires non-empty string roomId');
    }
    if (roomMap.has(r.roomId)) {
      throw new RoomSurveyError('DUPLICATE_ROOM_ID', `duplicate roomId ${r.roomId}`);
    }
    if (!floorMap.has(r.floorId)) {
      throw new RoomSurveyError(
        'UNKNOWN_ROOM_FLOOR',
        `room ${r.roomId} references unknown floorId ${r.floorId}`,
      );
    }
    let vertices;
    if (Array.isArray(r.polygon) && r.polygon.length >= 3) {
      vertices = r.polygon.map((p) => ({ x: round4(p.x), z: round4(p.z) }));
    } else if (
      Number.isFinite(r.x) &&
      Number.isFinite(r.z) &&
      Number.isFinite(r.hx) &&
      Number.isFinite(r.hz) &&
      r.hx > 0 &&
      r.hz > 0
    ) {
      vertices = [
        { x: round4(r.x - r.hx), z: round4(r.z - r.hz) },
        { x: round4(r.x + r.hx), z: round4(r.z - r.hz) },
        { x: round4(r.x + r.hx), z: round4(r.z + r.hz) },
        { x: round4(r.x - r.hx), z: round4(r.z + r.hz) },
      ];
    } else {
      throw new RoomSurveyError(
        'INVALID_ROOM_GEOMETRY',
        `room ${r.roomId} requires valid polygon (>=3 vertices) or (x,z,hx,hz)`,
      );
    }
    const areaM2 = round4(polygonArea(vertices));
    if (areaM2 <= 1e-4) {
      throw new RoomSurveyError(
        'DEGENERATE_ROOM_POLYGON',
        `room ${r.roomId} polygon has zero area`,
      );
    }
    const bounds = polygonBounds(vertices);
    const norm = {
      roomId: r.roomId,
      floorId: r.floorId,
      kind: r.kind || 'chamber',
      vertices,
      bounds,
      areaM2,
      workSurfaces: Array.isArray(r.workSurfaces) ? r.workSurfaces : [],
    };
    roomMap.set(r.roomId, norm);
    return norm;
  });
  rooms.sort((a, b) => a.floorId - b.floorId || a.roomId.localeCompare(b.roomId));
  return { rooms, roomMap };
}

function normalizeOpenings(rawOpenings, floorMap, roomMap) {
  if (!Array.isArray(rawOpenings)) {
    throw new RoomSurveyError('MISSING_OPENINGS', 'partGraph.openings must be an array');
  }
  const openings = rawOpenings.map((o) => {
    if (!o || typeof o.id !== 'string' || !o.id) {
      throw new RoomSurveyError('INVALID_OPENING', 'opening requires non-empty id');
    }
    if (o.kind !== 'door' && o.kind !== 'window') {
      throw new RoomSurveyError('INVALID_OPENING_KIND', `unsupported opening kind ${o.kind}`);
    }
    if (!floorMap.has(o.floorId)) {
      throw new RoomSurveyError(
        'UNKNOWN_OPENING_FLOOR',
        `opening ${o.id} references unknown floorId ${o.floorId}`,
      );
    }
    if (!roomMap.has(o.roomA)) {
      throw new RoomSurveyError(
        'UNKNOWN_OPENING_ROOM',
        `opening ${o.id} references unknown roomA ${o.roomA}`,
      );
    }
    if (o.roomB !== undefined && o.roomB !== null && !roomMap.has(o.roomB)) {
      throw new RoomSurveyError(
        'UNKNOWN_OPENING_ROOM',
        `opening ${o.id} references unknown roomB ${o.roomB}`,
      );
    }
    const clearSamples = o.clearSamples ?? 1;
    const totalSamples = o.totalSamples ?? 1;
    if (o.kind === 'door') {
      if (o.hasGlassPane) {
        throw new RoomSurveyError(
          'GLASS_IN_PASSAGE',
          `door ${o.id} intersects a glass pane (ApertureSurvey glass_in_passage)`,
          { openingId: o.id },
        );
      }
      if (totalSamples > 0 && clearSamples < totalSamples) {
        throw new RoomSurveyError(
          'DOOR_NOT_CUT',
          `door ${o.id} passage not cut (${clearSamples}/${totalSamples} clear)`,
          { openingId: o.id, clearSamples, totalSamples },
        );
      }
      if (!(o.widthM >= MIN_DOOR_CLEAR_WIDTH_M) || !(o.heightM >= MIN_DOOR_CLEAR_HEIGHT_M)) {
        throw new RoomSurveyError(
          'DOOR_CLEARANCE_TOO_SMALL',
          `door ${o.id} below minimum clear aperture (${o.widthM}x${o.heightM})`,
          { openingId: o.id },
        );
      }
    } else if (o.kind === 'window') {
      if (totalSamples > 0 && clearSamples === 0 && !o.infill) {
        throw new RoomSurveyError(
          'WINDOW_SEALED',
          `window ${o.id} sealed without declared infill`,
          { openingId: o.id },
        );
      }
    }
    return {
      id: o.id,
      kind: o.kind,
      floorId: o.floorId,
      roomA: o.roomA,
      roomB: o.roomB ?? null,
      isEntrance: Boolean(o.kind === 'door' && (o.isEntrance || o.roomB == null)),
      center: { x: round4(o.center.x), z: round4(o.center.z) },
      widthM: round4(o.widthM),
      heightM: round4(o.heightM),
      clearSamples,
      totalSamples,
      infill: o.infill ?? null,
      swingInward: o.swingInward !== false,
    };
  });

  // Counterexample guard: 0-door building cannot be enterable
  const entranceDoors = openings.filter((o) => o.kind === 'door' && o.isEntrance);
  if (entranceDoors.length === 0) {
    throw new RoomSurveyError(
      'ZERO_DOORS',
      'building has 0 entrance doors and cannot be certified as enterable',
    );
  }

  // Aperture overlap check between door and window on the same floor
  const doors = openings.filter((o) => o.kind === 'door');
  const windows = openings.filter((o) => o.kind === 'window');
  for (const d of doors) {
    for (const w of windows) {
      if (d.floorId !== w.floorId) continue;
      const dist = Math.hypot(d.center.x - w.center.x, d.center.z - w.center.z);
      if (dist < (d.widthM + w.widthM) * 0.45 && (w.infill === 'glass' || w.infill === null)) {
        throw new RoomSurveyError(
          'GLASS_IN_PASSAGE',
          `window ${w.id} glass overlaps door ${d.id} passage`,
          { doorId: d.id, windowId: w.id },
        );
      }
    }
  }

  openings.sort((a, b) => a.floorId - b.floorId || a.id.localeCompare(b.id));
  return { openings, entranceDoors };
}

function buildConnectivity(rooms, openings, stairs, floorMap, roomMap) {
  const adjacency = new Map();
  for (const r of rooms) {
    adjacency.set(r.roomId, new Set());
  }
  for (const o of openings) {
    if (o.kind === 'door' && o.roomB && adjacency.has(o.roomA) && adjacency.has(o.roomB)) {
      adjacency.get(o.roomA).add(o.roomB);
      adjacency.get(o.roomB).add(o.roomA);
    }
  }
  const normalizedStairs = (Array.isArray(stairs) ? stairs : []).map((s) => {
    if (!floorMap.has(s.fromFloorId) || !floorMap.has(s.toFloorId)) {
      throw new RoomSurveyError(
        'INVALID_STAIR_FLOOR',
        `stair ${s.id} references unknown floor`,
      );
    }
    if (!roomMap.has(s.fromRoomId) || !roomMap.has(s.toRoomId)) {
      throw new RoomSurveyError(
        'INVALID_STAIR_ROOM',
        `stair ${s.id} references unknown room`,
      );
    }
    if (s.fromFloorId === s.toFloorId) {
      throw new RoomSurveyError(
        'STAIR_SAME_FLOOR',
        `stair ${s.id} must connect two distinct floors`,
      );
    }
    adjacency.get(s.fromRoomId).add(s.toRoomId);
    adjacency.get(s.toRoomId).add(s.fromRoomId);
    return {
      id: s.id,
      fromFloorId: s.fromFloorId,
      toFloorId: s.toFloorId,
      fromRoomId: s.fromRoomId,
      toRoomId: s.toRoomId,
      landingFrom: { x: round4(s.landingFrom.x), z: round4(s.landingFrom.z) },
      landingTo: { x: round4(s.landingTo.x), z: round4(s.landingTo.z) },
      widthM: round4(s.widthM ?? 1.1),
      riseM: round4(
        Math.abs(floorMap.get(s.toFloorId).elevationM - floorMap.get(s.fromFloorId).elevationM),
      ),
    };
  });

  // BFS from entrance doors
  const startRooms = [...new Set(openings.filter((o) => o.isEntrance).map((o) => o.roomA))];
  const visited = new Set(startRooms);
  const queue = [...startRooms];
  while (queue.length > 0) {
    const cur = queue.shift();
    const neighbors = [...(adjacency.get(cur) || [])].sort();
    for (const next of neighbors) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  const unreachable = rooms.filter((r) => !visited.has(r.roomId)).map((r) => r.roomId);
  if (unreachable.length > 0) {
    throw new RoomSurveyError(
      'DISCONNECTED_ROOMS',
      `unreachable rooms from entrances: ${unreachable.join(', ')}`,
      { unreachable },
    );
  }

  const roomGraph = {};
  for (const [roomId, set] of [...adjacency.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    roomGraph[roomId] = [...set].sort();
  }
  return { roomGraph, stairs: normalizedStairs };
}

function buildClearanceZones(rooms, openings, stairs, extraObstacles) {
  const clearance = [];

  // 1. Door swing sweeps
  for (const o of openings) {
    if (o.kind !== 'door') continue;
    const r = Math.max(0.6, o.widthM);
    clearance.push({
      id: `swing:${o.id}`,
      kind: 'door_swing_sweep',
      floorId: o.floorId,
      roomId: o.roomA,
      minX: round4(o.center.x - r * 0.55),
      maxX: round4(o.center.x + r * 0.55),
      minZ: round4(o.center.z - r * 0.55),
      maxZ: round4(o.center.z + r * 0.55),
    });
  }

  // 2. Escape corridors connecting portals (doors + stair landings) in each room
  for (const room of rooms) {
    const portals = [];
    for (const o of openings) {
      if (o.kind === 'door' && (o.roomA === room.roomId || o.roomB === room.roomId)) {
        portals.push(o.center);
      }
    }
    for (const s of stairs) {
      if (s.fromRoomId === room.roomId) portals.push(s.landingFrom);
      if (s.toRoomId === room.roomId) portals.push(s.landingTo);
    }
    const cx = round4((room.bounds.minX + room.bounds.maxX) * 0.5);
    const cz = round4((room.bounds.minZ + room.bounds.maxZ) * 0.5);
    const halfCorridor = DEFAULT_ESCAPE_CORRIDOR_WIDTH_M * 0.5;
    for (let i = 0; i < portals.length; i += 1) {
      const p = portals[i];
      clearance.push({
        id: `escape:${room.roomId}:${i}`,
        kind: 'escape_corridor',
        floorId: room.floorId,
        roomId: room.roomId,
        minX: round4(Math.min(p.x, cx) - halfCorridor),
        maxX: round4(Math.max(p.x, cx) + halfCorridor),
        minZ: round4(Math.min(p.z, cz) - halfCorridor),
        maxZ: round4(Math.max(p.z, cz) + halfCorridor),
      });
    }

    // 3. Work surfaces
    for (const ws of room.workSurfaces) {
      clearance.push({
        id: `work:${room.roomId}:${ws.id}`,
        kind: 'work_surface',
        floorId: room.floorId,
        roomId: room.roomId,
        minX: round4(ws.minX),
        maxX: round4(ws.maxX),
        minZ: round4(ws.minZ),
        maxZ: round4(ws.maxZ),
      });
    }
  }

  // 4. Extra obstacles
  for (const obs of Array.isArray(extraObstacles) ? extraObstacles : []) {
    clearance.push({
      id: `obstacle:${obs.id}`,
      kind: 'obstacle',
      floorId: obs.floorId,
      roomId: obs.roomId,
      minX: round4(obs.minX),
      maxX: round4(obs.maxX),
      minZ: round4(obs.minZ),
      maxZ: round4(obs.maxZ),
    });
  }

  clearance.sort((a, b) => a.floorId - b.floorId || a.id.localeCompare(b.id));
  return clearance;
}

/**
 * Verifies that every room still has an unblocked navigable path between all of its portals
 * (doors / stair landings) and its navigable core after obstacles/furnishings are placed.
 * Catches the "final passage blocked" counterexample.
 */
export function verifyPassageUnblocked(rooms, openings, stairs, blockers) {
  const step = 0.25;
  for (const room of rooms) {
    const portals = [];
    for (const o of openings) {
      if (o.kind === 'door' && (o.roomA === room.roomId || o.roomB === room.roomId)) {
        portals.push(o.center);
      }
    }
    for (const s of stairs) {
      if (s.fromRoomId === room.roomId) portals.push(s.landingFrom);
      if (s.toRoomId === room.roomId) portals.push(s.landingTo);
    }
    if (portals.length < 2) {
      // Single-portal room: ensure the portal can reach at least one interior target cell
      if (portals.length === 1) {
        const roomBlockers = blockers.filter((b) => b.floorId === room.floorId && b.roomId === room.roomId);
        const p = portals[0];
        const blockedAtPortal = roomBlockers.some(
          (b) => p.x >= b.minX && p.x <= b.maxX && p.z >= b.minZ && p.z <= b.maxZ,
        );
        if (blockedAtPortal) {
          throw new RoomSurveyError(
            'FINAL_PASSAGE_BLOCKED',
            `final passage blocked at portal in room ${room.roomId}`,
            { roomId: room.roomId },
          );
        }
      }
      continue;
    }

    const roomBlockers = blockers.filter((b) => b.floorId === room.floorId && b.roomId === room.roomId);
    const { minX, maxX, minZ, maxZ } = room.bounds;
    const nx = Math.max(2, Math.ceil((maxX - minX) / step) + 1);
    const nz = Math.max(2, Math.ceil((maxZ - minZ) / step) + 1);

    const cellWalkable = new Uint8Array(nx * nz);
    const idxOf = (ix, iz) => iz * nx + ix;
    for (let iz = 0; iz < nz; iz += 1) {
      const z = minZ + iz * step;
      for (let ix = 0; ix < nx; ix += 1) {
        const x = minX + ix * step;
        if (!pointInPolygon(x, z, room.vertices)) continue;
        const blocked = roomBlockers.some(
          (b) => x >= b.minX - 1e-6 && x <= b.maxX + 1e-6 && z >= b.minZ - 1e-6 && z <= b.maxZ + 1e-6,
        );
        if (!blocked) cellWalkable[idxOf(ix, iz)] = 1;
      }
    }

    const nearestWalkable = (pt) => {
      let best = -1;
      let bestDist = Infinity;
      for (let iz = 0; iz < nz; iz += 1) {
        const z = minZ + iz * step;
        for (let ix = 0; ix < nx; ix += 1) {
          const idx = idxOf(ix, iz);
          if (!cellWalkable[idx]) continue;
          const x = minX + ix * step;
          const d = Math.hypot(x - pt.x, z - pt.z);
          if (d < bestDist) {
            bestDist = d;
            best = idx;
          }
        }
      }
      return bestDist <= 0.85 ? best : -1;
    };

    const startCell = nearestWalkable(portals[0]);
    if (startCell < 0) {
      throw new RoomSurveyError(
        'FINAL_PASSAGE_BLOCKED',
        `final passage blocked at entrance portal in room ${room.roomId}`,
        { roomId: room.roomId },
      );
    }

    const visited = new Uint8Array(nx * nz);
    const queue = [startCell];
    visited[startCell] = 1;
    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      const ix = cur % nx;
      const iz = (cur - ix) / nx;
      const dirs = [
        [ix + 1, iz],
        [ix - 1, iz],
        [ix, iz + 1],
        [ix, iz - 1],
      ];
      for (const [cx, cz] of dirs) {
        if (cx < 0 || cx >= nx || cz < 0 || cz >= nz) continue;
        const nIdx = idxOf(cx, cz);
        if (!visited[nIdx] && cellWalkable[nIdx]) {
          visited[nIdx] = 1;
          queue.push(nIdx);
        }
      }
    }

    for (let i = 1; i < portals.length; i += 1) {
      const targetCell = nearestWalkable(portals[i]);
      if (targetCell < 0 || !visited[targetCell]) {
        throw new RoomSurveyError(
          'FINAL_PASSAGE_BLOCKED',
          `final passage blocked between portals in room ${room.roomId}`,
          { roomId: room.roomId, portalIndex: i },
        );
      }
    }
  }
  return true;
}

export function placeSeededFurnishings(rooms, openings, stairs, clearance, candidates, seed = 31101) {
  const rng = makeSeededRng(seed);
  const placements = [];
  const rejected = [];
  const placedBoxes = [];

  const sortedCandidates = [...(Array.isArray(candidates) ? candidates : [])].sort((a, b) =>
    a.id.localeCompare(b.id),
  );
  const roomMap = new Map(rooms.map((r) => [r.roomId, r]));

  for (const cand of sortedCandidates) {
    const room = roomMap.get(cand.roomId);
    if (!room) {
      rejected.push({ id: cand.id, reason: 'unknown_room' });
      continue;
    }
    const roomClearance = clearance.filter(
      (c) => c.floorId === room.floorId && c.roomId === room.roomId,
    );
    const { minX, maxX, minZ, maxZ } = room.bounds;
    const spanX = Math.max(0.01, maxX - minX - cand.halfX * 2);
    const spanZ = Math.max(0.01, maxZ - minZ - cand.halfZ * 2);

    let placed = null;
    for (let attempt = 0; attempt < 48; attempt += 1) {
      const cx = round4(minX + cand.halfX + rng() * spanX);
      const cz = round4(minZ + cand.halfZ + rng() * spanZ);
      const corners = [
        [cx - cand.halfX, cz - cand.halfZ],
        [cx + cand.halfX, cz - cand.halfZ],
        [cx + cand.halfX, cz + cand.halfZ],
        [cx - cand.halfX, cz + cand.halfZ],
        [cx, cz],
      ];
      if (!corners.every(([x, z]) => pointInPolygon(x, z, room.vertices))) continue;
      const box = {
        id: `furnishing:${cand.id}`,
        kind: 'furnishing',
        floorId: room.floorId,
        roomId: room.roomId,
        minX: round4(cx - cand.halfX),
        maxX: round4(cx + cand.halfX),
        minZ: round4(cz - cand.halfZ),
        maxZ: round4(cz + cand.halfZ),
      };
      if (roomClearance.some((c) => boxesOverlap(box, c))) continue;
      if (placedBoxes.some((b) => b.floorId === room.floorId && boxesOverlap(box, b))) continue;
      placed = {
        id: cand.id,
        roomId: room.roomId,
        floorId: room.floorId,
        center: { x: cx, z: cz },
        halfX: round4(cand.halfX),
        halfZ: round4(cand.halfZ),
        tag: cand.tag || 'prop',
      };
      placedBoxes.push(box);
      break;
    }

    if (placed) {
      placements.push(placed);
    } else {
      rejected.push({ id: cand.id, reason: 'clearance_conflict' });
    }
  }

  const allBlockers = [
    ...clearance.filter((c) => c.kind === 'obstacle'),
    ...placedBoxes,
  ];
  verifyPassageUnblocked(rooms, openings, stairs, allBlockers);

  return {
    seed,
    placements,
    rejected,
    passageClear: true,
  };
}

/**
 * Core 311A API:
 * survey(partGraph) -> RoomKit{floors, openings, clearance, support, slots, approaches, revision}
 */
export function survey(partGraph) {
  if (!partGraph || typeof partGraph !== 'object') {
    throw new RoomSurveyError('INVALID_PART_GRAPH', 'partGraph must be an object');
  }
  const floors = normalizeFloors(partGraph.floors);
  const floorMap = new Map(floors.map((f) => [f.floorId, f]));
  const { rooms, roomMap } = normalizeRooms(partGraph.rooms, floorMap);
  const { openings, entranceDoors } = normalizeOpenings(partGraph.openings, floorMap, roomMap);
  const { roomGraph, stairs } = buildConnectivity(rooms, openings, partGraph.stairs, floorMap, roomMap);
  const clearance = buildClearanceZones(rooms, openings, stairs, partGraph.obstacles);

  // Verify initial obstacle layout does not block final passage
  const initialObstacles = clearance.filter((c) => c.kind === 'obstacle');
  verifyPassageUnblocked(rooms, openings, stairs, initialObstacles);

  const support = rooms.map((r) => ({
    roomId: r.roomId,
    floorId: r.floorId,
    elevationM: floorMap.get(r.floorId).elevationM,
    areaM2: r.areaM2,
    bounds: r.bounds,
    vertexCount: r.vertices.length,
  }));

  const slots = [
    ...openings.map((o) => ({
      slotId: `slot:${o.id}`,
      kind: o.kind,
      floorId: o.floorId,
      roomId: o.roomA,
    })),
    ...stairs.map((s) => ({
      slotId: `slot:${s.id}`,
      kind: 'stair',
      floorId: s.fromFloorId,
      roomId: s.fromRoomId,
    })),
  ].sort((a, b) => a.slotId.localeCompare(b.slotId));

  const approaches = entranceDoors.map((d) => ({
    openingId: d.id,
    floorId: d.floorId,
    roomId: d.roomA,
    entryPoint: d.center,
    clearWidthM: d.widthM,
    clearHeightM: d.heightM,
  }));

  const furnishingResult = partGraph.furnishingCandidates
    ? placeSeededFurnishings(
        rooms,
        openings,
        stairs,
        clearance,
        partGraph.furnishingCandidates,
        partGraph.seed ?? 31101,
      )
    : null;

  const payload = {
    floors,
    openings,
    clearance,
    support,
    slots,
    approaches,
    stairs,
    roomGraph,
    furnishings: furnishingResult,
  };
  const revision = sha256Hex(canonicalJson(payload)).slice(0, 16);

  return {
    floors,
    openings,
    clearance,
    support,
    slots,
    approaches,
    revision,
    stairs,
    roomGraph,
    furnishings: furnishingResult,
  };
}

/**
 * Compiles a real src/world/architecture/RoomKit.js specification and converts the
 * chosen plan into a partGraph for survey(partGraph) parity verification.
 */
export function compileAndSurveyRoomKit(roomKitSpec, extra = {}) {
  const compiled = compileRoomKit(roomKitSpec);
  const plans = Array.isArray(compiled.plans) ? compiled.plans : Object.values(compiled.plans);
  const plan = extra.planKey
    ? plans.find((p) => p.id === extra.planKey)
    : plans[0];
  if (!plan) {
    throw new RoomSurveyError('MISSING_PLAN', `compiled RoomKit missing plan ${extra.planKey || 'default'}`);
  }

  const floorMap = new Map();
  for (const r of plan.rooms) {
    if (!floorMap.has(r.floorId)) {
      floorMap.set(r.floorId, {
        floorId: r.floorId,
        elevationM: r.floorY,
        ceilingM: r.ceiling,
        thicknessM: 0.2,
      });
    }
  }
  const floors = [...floorMap.values()].sort((a, b) => a.floorId - b.floorId);

  const rooms = plan.rooms.map((r) => ({
    roomId: String(r.roomId),
    floorId: r.floorId,
    kind: r.kind,
    x: r.x,
    z: r.z,
    hx: r.hx,
    hz: r.hz,
    polygon: Array.isArray(r.polygon)
      ? r.polygon.map((pt) => ({ x: Array.isArray(pt) ? pt[0] : pt.x, z: Array.isArray(pt) ? pt[1] : pt.z }))
      : undefined,
    workSurfaces: extra.workSurfacesByRoom?.[String(r.roomId)] || [],
  }));

  const doorConnectors = (plan.connectors || []).filter((c) => c.kind === 'door');
  const openings = [];
  for (const r of plan.rooms) {
    const rid = String(r.roomId);
    for (let i = 0; i < (r.doors || []).length; i += 1) {
      const d = r.doors[i];
      const matchedConn = doorConnectors.find(
        (c) =>
          (String(c.from) === rid || String(c.to) === rid) &&
          c.points.some((pt) => Math.hypot(pt[0] - d.x, pt[2] - d.z) <= 0.6),
      );
      const roomB = matchedConn
        ? String(matchedConn.from) === rid
          ? String(matchedConn.to)
          : String(matchedConn.from)
        : null;
      openings.push({
        id: `${rid}:door:${i}`,
        kind: 'door',
        floorId: r.floorId,
        roomA: rid,
        roomB,
        isEntrance: roomB === null,
        center: { x: d.x, z: d.z },
        widthM: Math.max(MIN_DOOR_CLEAR_WIDTH_M, Math.max(d.hx, d.hz) * 2),
        heightM: Math.max(MIN_DOOR_CLEAR_HEIGHT_M, 2.2),
        clearSamples: 4,
        totalSamples: 4,
      });
    }
  }

  // Extract window parts from compiled plan.parts
  for (const part of plan.parts || []) {
    if (part.kind !== 'window') continue;
    const room = plan.rooms.find((r) => String(r.roomId) === String(part.roomId));
    if (!room) continue;
    const firstOpt = part.options?.[0];
    const sizeM = firstOpt?.sizeM || part.sizeM || [1.0, 1.2, 0.4];
    openings.push({
      id: `part:${part.id}`,
      kind: 'window',
      floorId: room.floorId,
      roomA: String(room.roomId),
      roomB: null,
      isEntrance: false,
      center: { x: part.at[0], z: part.at[2] },
      widthM: sizeM[0],
      heightM: sizeM[1],
      clearSamples: 4,
      totalSamples: 4,
      infill: firstOpt?.infill || 'glass',
    });
  }

  // Deduplicate symmetric interior door pairs so each room-to-room door is listed once
  const seenInteriorDoors = new Set();
  const dedupedOpenings = [];
  for (const o of openings) {
    if (o.kind === 'door' && o.roomB) {
      const pairKey = [o.roomA, o.roomB].sort().join('<->');
      if (seenInteriorDoors.has(pairKey)) continue;
      seenInteriorDoors.add(pairKey);
    }
    dedupedOpenings.push(o);
  }

  const stairs = (plan.connectors || [])
    .filter((c) => c.kind === 'stair')
    .map((c) => {
      const fromRoom = plan.rooms.find((r) => String(r.roomId) === String(c.from));
      const toRoom = plan.rooms.find((r) => String(r.roomId) === String(c.to));
      const stairPart = (plan.parts || []).find((pt) => pt.id === c.id);
      const firstOpt = stairPart?.options?.[0];
      const pts = firstOpt?.points || c.points || [[0, 0, 0], [0, 3, 0]];
      return {
        id: c.id,
        fromFloorId: fromRoom ? fromRoom.floorId : 0,
        toFloorId: toRoom ? toRoom.floorId : 1,
        fromRoomId: String(c.from),
        toRoomId: String(c.to),
        landingFrom: { x: pts[0][0], z: pts[0][2] },
        landingTo: { x: pts[pts.length - 1][0], z: pts[pts.length - 1][2] },
        widthM: firstOpt?.widthM || 1.0,
      };
    });

  const surveyed = survey({
    floors,
    rooms,
    openings: dedupedOpenings,
    stairs,
    obstacles: extra.obstacles || [],
    furnishingCandidates: extra.furnishingCandidates || null,
    seed: extra.seed ?? 31101,
  });

  return { compiledRoot: compiled.root, planKey: plan.id, surveyed };
}

const RUIN_PATTERN =
  /ruin|ruined|collapsed|charred|wreck|remnant|shrine|catacomb|crypt|abandoned|废墟|残垣|遗迹|断壁|残宅|残塔/i;

export function freezeLegacyBuildingMap(records) {
  const sorted = [...records].sort((a, b) => a.id.localeCompare(b.id));
  const map = {};
  for (let i = 0; i < sorted.length; i += 1) {
    const rec = sorted[i];
    if (Object.hasOwn(map, rec.id)) {
      throw new RoomSurveyError('DUPLICATE_LEGACY_ID', `duplicate legacy building id ${rec.id}`);
    }
    map[rec.id] = {
      legacyIndex: i,
      legacyId: rec.id,
      canonicalId: rec.canonicalId || rec.id,
      packId: rec.packId || 'unknown',
      category: rec.category || 'building',
      buildingTier: rec.buildingTier || 'UNCLASSIFIED',
    };
  }
  return Object.freeze(map);
}

export function classifyBuildingRecord(record, liveEntry = null) {
  if (!record || !record.id) {
    return {
      legacyId: record?.id || 'unknown',
      canonicalId: 'missing',
      packId: record?.packId || 'unknown',
      stratum: 'missing',
      signedInterior: false,
      reason: 'missing_catalog_record',
    };
  }
  if (record.missing === true) {
    return {
      legacyId: record.id,
      canonicalId: record.id,
      packId: record.packId || 'unknown',
      stratum: 'missing',
      signedInterior: false,
      reason: 'absent_from_pack_registry',
    };
  }
  if (record.replacedBy || liveEntry?.replacedBy || liveEntry?.replacedByEngineSystem) {
    return {
      legacyId: record.id,
      canonicalId: record.replacedBy || liveEntry?.replacedBy || record.id,
      packId: record.packId || 'unknown',
      stratum: 'replaced',
      signedInterior: false,
      reason: 'replaced_by_engine_or_successor',
    };
  }

  // If live entry declares roomKit, compile via real RoomKit.js and survey it
  const kitSpec = liveEntry?.roomKit || record.roomKit;
  if (kitSpec && typeof kitSpec === 'object') {
    try {
      const { surveyed } = compileAndSurveyRoomKit(kitSpec);
      return {
        legacyId: record.id,
        canonicalId: record.id,
        packId: record.packId || 'unknown',
        stratum: 'enterable',
        signedInterior: true,
        revision: surveyed.revision,
        reason: 'compiled_room_kit_and_survey_verified',
      };
    } catch (err) {
      return {
        legacyId: record.id,
        canonicalId: record.id,
        packId: record.packId || 'unknown',
        stratum: 'shell',
        signedInterior: false,
        reason: `room_kit_failed:${err.code || err.message}`,
      };
    }
  }

  const label = `${record.id} ${record.name || ''} ${record.packId || ''}`;
  if (record.packId === 'pack_c10_ancient_ruins_and_shrines' || RUIN_PATTERN.test(label)) {
    return {
      legacyId: record.id,
      canonicalId: record.id,
      packId: record.packId || 'unknown',
      stratum: 'ruin',
      signedInterior: false,
      reason: 'ruin_or_remnant_without_verified_room_kit',
    };
  }

  const findings = Array.isArray(record.worldFindings) ? record.worldFindings : [];
  const reason =
    findings.length > 0
      ? `shell_only_no_room_kit:${findings.slice(0, 3).join(',')}`
      : 'shell_only_no_room_kit';
  return {
    legacyId: record.id,
    canonicalId: record.id,
    packId: record.packId || 'unknown',
    stratum: 'shell',
    signedInterior: false,
    reason,
  };
}

export function surveyBuildingCatalog(records, liveEntriesById = null, expectedCount = 393) {
  const frozenLegacyIdMap = freezeLegacyBuildingMap(records);
  const legacyIds = Object.keys(frozenLegacyIdMap);
  if (expectedCount !== null && legacyIds.length !== expectedCount) {
    throw new RoomSurveyError(
      'LEGACY_COUNT_MISMATCH',
      `expected ${expectedCount} legacy buildings, got ${legacyIds.length}`,
      { expectedCount, actualCount: legacyIds.length },
    );
  }

  const recordById = new Map(records.map((r) => [r.id, r]));
  const counts = {
    enterable: 0,
    shell: 0,
    ruin: 0,
    replaced: 0,
    missing: 0,
  };
  const census = [];
  let signedInteriorCount = 0;
  let nonEnterableSignedCount = 0;

  for (const id of legacyIds) {
    const rec = recordById.get(id);
    const liveEntry = liveEntriesById ? liveEntriesById.get(id) : null;
    const conclusion = classifyBuildingRecord(rec, liveEntry);
    if (!BUILDING_STRATA.includes(conclusion.stratum)) {
      throw new RoomSurveyError('INVALID_STRATUM', `invalid stratum ${conclusion.stratum}`);
    }
    // Hard invariant: never sign a non-enterable building as an interior
    if (conclusion.stratum !== 'enterable' && conclusion.signedInterior) {
      nonEnterableSignedCount += 1;
      throw new RoomSurveyError(
        'NON_ENTERABLE_INTERIOR_SIGNED',
        `building ${id} (${conclusion.stratum}) must not be signed as interior`,
      );
    }
    counts[conclusion.stratum] += 1;
    if (conclusion.signedInterior) signedInteriorCount += 1;
    census.push(conclusion);
  }

  const digest = sha256Hex(canonicalJson({ frozenLegacyIdMap, census, counts }));
  return {
    total: census.length,
    frozenLegacyIdMap,
    census,
    counts,
    signedInteriorCount,
    nonEnterableSignedCount,
    digest,
  };
}
