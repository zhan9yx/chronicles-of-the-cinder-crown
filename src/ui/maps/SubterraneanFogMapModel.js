/**
 * @file src/ui/maps/SubterraneanFogMapModel.js
 * WP-04-07 Floor-Indexed Subterranean Fog-of-War & Topological Dungeon Map Model.
 *
 * Enforces the Screenshot 10 remediation invariants:
 *   1. Zero overworld terrain, surface rivers, settlements, farms, or caravan pins leak
 *      into subterranean dungeon or Underdark maps.
 *   2. Only rooms, corridors, doorways, and stairs on the active floorIndex that have been
 *      explored (via exploredRooms or revealedCells within lantern/line-of-sight radius)
 *      are emitted for rendering; unexplored chambers remain strictly masked in obsidian fog.
 *   3. Exploration state is deterministically JSON-serializable and hydratable across saves.
 */

export const FOG_MAP_SCHEMA_VERSION = 1;
export const DEFAULT_FOG_CELL_SIZE_METERS = 4.0;
export const DEFAULT_DISCOVERY_RADIUS_METERS = 14.0;

function fnv1a32(input) {
  let h = 0x811c9dc5;
  const s = String(input || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function toFiniteNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function normalizeFloorIndex(rawFloor) {
  const n = Number(rawFloor);
  if (!Number.isFinite(n)) return -1;
  return Math.trunc(n);
}

function makeCellKey(gx, gz) {
  return `${gx},${gz}`;
}

function parseCellKey(cellKey) {
  const idx = String(cellKey).indexOf(',');
  if (idx === -1) return null;
  const gx = Number(cellKey.slice(0, idx));
  const gz = Number(cellKey.slice(idx + 1));
  if (!Number.isFinite(gx) || !Number.isFinite(gz)) return null;
  return { gx, gz };
}

function normalizeRoomBounds(room, idx = 0) {
  const id = String(room?.id || `room_${idx}`);
  const cx = toFiniteNumber(room?.x ?? room?.centerX ?? room?.center?.x, 0);
  const cz = toFiniteNumber(room?.z ?? room?.centerZ ?? room?.center?.z, 0);
  const w = Math.max(4, toFiniteNumber(room?.width ?? room?.w ?? (room?.halfExtents?.x ? room.halfExtents.x * 2 : 16), 16));
  const d = Math.max(4, toFiniteNumber(room?.depth ?? room?.d ?? room?.height ?? (room?.halfExtents?.z ? room.halfExtents.z * 2 : 16), 16));
  const minX = toFiniteNumber(room?.minX ?? room?.bounds?.min?.x, cx - w * 0.5);
  const maxX = toFiniteNumber(room?.maxX ?? room?.bounds?.max?.x, cx + w * 0.5);
  const minZ = toFiniteNumber(room?.minZ ?? room?.bounds?.min?.z, cz - d * 0.5);
  const maxZ = toFiniteNumber(room?.maxZ ?? room?.bounds?.max?.z, cz + d * 0.5);
  return {
    id,
    nameZh: String(room?.nameZh || room?.name || `石室 ${idx + 1}`),
    kind: String(room?.kind || room?.roomType || 'chamber'),
    floorIndex: normalizeFloorIndex(room?.floorIndex ?? room?.floorId ?? -1),
    x: (minX + maxX) * 0.5,
    z: (minZ + maxZ) * 0.5,
    width: maxX - minX,
    depth: maxZ - minZ,
    minX,
    maxX,
    minZ,
    maxZ,
  };
}

function pointInsideRoom(px, pz, room, marginM = 0.5) {
  return (
    px >= room.minX - marginM &&
    px <= room.maxX + marginM &&
    pz >= room.minZ - marginM &&
    pz <= room.maxZ + marginM
  );
}

/**
 * Deterministically synthesizes a multi-room subterranean floor layout when no explicit
 * room array is passed, anchored around origin (0, 0) for the given seed and floorIndex.
 */
export function buildDeterministicSubterraneanTopology(seed = 'cinder_dungeon', floorIndex = -1) {
  const fIdx = normalizeFloorIndex(floorIndex);
  const baseHash = fnv1a32(`${seed}|subterranean_floor|${fIdx}`);
  const gridOffsets = [
    { gx: 0, gz: 0, kind: 'entry_hall', nameZh: '幽暗入口门厅', w: 18, d: 18 },
    { gx: 1, gz: 0, kind: 'guard_post', nameZh: '断柱哨卫室', w: 16, d: 14 },
    { gx: 2, gz: 0, kind: 'vault', nameZh: '封存秘银库', w: 16, d: 16 },
    { gx: 0, gz: 1, kind: 'fungal_grotto', nameZh: '荧光蕈窟', w: 20, d: 16 },
    { gx: 1, gz: 1, kind: 'ritual_hall', nameZh: '深渊祭坛厅', w: 22, d: 20 },
    { gx: -1, gz: 0, kind: 'armory', nameZh: '古矮人兵械间', w: 15, d: 15 },
    { gx: -1, gz: -1, kind: 'stair_well', nameZh: '螺旋石阶井', w: 14, d: 14 },
  ];

  const pitchM = 28;
  const rooms = gridOffsets.map((slot, idx) => {
    const jitterX = (((baseHash >>> ((idx * 3) % 24)) & 0x07) - 3.5) * 0.6;
    const jitterZ = (((baseHash >>> ((idx * 5 + 4) % 24)) & 0x07) - 3.5) * 0.6;
    const cx = slot.gx * pitchM + (idx === 0 ? 0 : jitterX);
    const cz = slot.gz * pitchM + (idx === 0 ? 0 : jitterZ);
    return normalizeRoomBounds(
      {
        id: `f${Math.abs(fIdx)}_room_${idx}_${slot.kind}`,
        nameZh: slot.nameZh,
        kind: slot.kind,
        floorIndex: fIdx,
        x: cx,
        z: cz,
        width: slot.w,
        depth: slot.d,
      },
      idx
    );
  });

  const edgePairs = [
    [0, 1],
    [1, 2],
    [0, 3],
    [3, 4],
    [1, 4],
    [0, 5],
    [5, 6],
  ];

  const corridors = [];
  const doors = [];
  for (let i = 0; i < edgePairs.length; i += 1) {
    const [aIdx, bIdx] = edgePairs[i];
    const a = rooms[aIdx];
    const b = rooms[bIdx];
    const midX = (a.x + b.x) * 0.5;
    const midZ = (a.z + b.z) * 0.5;
    corridors.push({
      id: `f${Math.abs(fIdx)}_corridor_${i}`,
      floorIndex: fIdx,
      fromRoomId: a.id,
      toRoomId: b.id,
      from: { x: a.x, z: a.z },
      to: { x: b.x, z: b.z },
      widthMeters: 3.4,
    });
    doors.push({
      id: `f${Math.abs(fIdx)}_door_${i}`,
      floorIndex: fIdx,
      fromRoomId: a.id,
      toRoomId: b.id,
      x: midX,
      z: midZ,
      doorState: i === 2 ? 'locked' : i % 2 === 0 ? 'open' : 'closed',
    });
  }

  const stairs = [
    {
      id: `f${Math.abs(fIdx)}_stairs_up`,
      floorIndex: fIdx,
      roomId: rooms[0].id,
      direction: 'up',
      targetFloorIndex: fIdx + 1 === 0 ? 0 : fIdx + 1,
      labelZh: fIdx === -1 ? '返地表阶梯' : '上层石阶',
      x: rooms[0].x - 4.0,
      z: rooms[0].z - 4.0,
    },
    {
      id: `f${Math.abs(fIdx)}_stairs_down`,
      floorIndex: fIdx,
      roomId: rooms[6].id,
      direction: 'down',
      targetFloorIndex: fIdx - 1,
      labelZh: '下层深渊阶梯',
      x: rooms[6].x,
      z: rooms[6].z,
    },
  ];

  return {
    floorIndex: fIdx,
    rooms,
    corridors,
    doors,
    stairs,
  };
}

export class SubterraneanFogMapModel {
  constructor(options = {}) {
    this.cellSizeMeters = Math.max(1.0, toFiniteNumber(options.cellSizeMeters, DEFAULT_FOG_CELL_SIZE_METERS));
    this.defaultDiscoveryRadiusMeters = Math.max(
      2.0,
      toFiniteNumber(options.defaultDiscoveryRadiusMeters, DEFAULT_DISCOVERY_RADIUS_METERS)
    );
    this._floors = new Map();
    if (options.initialSnapshot) {
      this.hydrate(options.initialSnapshot);
    }
  }

  _ensureFloorRecord(floorIndex) {
    const fIdx = normalizeFloorIndex(floorIndex);
    let rec = this._floors.get(fIdx);
    if (!rec) {
      rec = {
        floorIndex: fIdx,
        exploredRooms: new Set(),
        revealedCells: new Set(),
        discoveredLinks: new Set(),
      };
      this._floors.set(fIdx, rec);
    }
    return rec;
  }

  worldToCell(x, z) {
    return {
      gx: Math.floor(toFiniteNumber(x, 0) / this.cellSizeMeters),
      gz: Math.floor(toFiniteNumber(z, 0) / this.cellSizeMeters),
    };
  }

  isCellRevealed(floorIndex, x, z) {
    const rec = this._floors.get(normalizeFloorIndex(floorIndex));
    if (!rec) return false;
    const { gx, gz } = this.worldToCell(x, z);
    return rec.revealedCells.has(makeCellKey(gx, gz));
  }

  isRoomExplored(floorIndex, roomId) {
    const rec = this._floors.get(normalizeFloorIndex(floorIndex));
    if (!rec) return false;
    return rec.exploredRooms.has(String(roomId));
  }

  revealRoom(floorIndex, roomId, topology = null) {
    const rec = this._ensureFloorRecord(floorIndex);
    const cleanId = String(roomId || '').trim();
    if (!cleanId) return false;
    rec.exploredRooms.add(cleanId);

    if (topology && Array.isArray(topology.rooms)) {
      const matched = topology.rooms
        .map((r, i) => normalizeRoomBounds(r, i))
        .find((r) => r.id === cleanId);
      if (matched) {
        const minGx = Math.floor(matched.minX / this.cellSizeMeters);
        const maxGx = Math.floor(matched.maxX / this.cellSizeMeters);
        const minGz = Math.floor(matched.minZ / this.cellSizeMeters);
        const maxGz = Math.floor(matched.maxZ / this.cellSizeMeters);
        for (let gz = minGz; gz <= maxGz; gz += 1) {
          for (let gx = minGx; gx <= maxGx; gx += 1) {
            rec.revealedCells.add(makeCellKey(gx, gz));
          }
        }
      }
    }
    if (topology && Array.isArray(topology.doors)) {
      for (const door of topology.doors) {
        if (door?.fromRoomId === cleanId || door?.toRoomId === cleanId) {
          rec.discoveredLinks.add(String(door.id));
        }
      }
    }
    return true;
  }

  revealAtPosition(floorIndex, x, z, radiusMeters = this.defaultDiscoveryRadiusMeters, topology = null) {
    const rec = this._ensureFloorRecord(floorIndex);
    const px = toFiniteNumber(x, 0);
    const pz = toFiniteNumber(z, 0);
    const rad = Math.max(this.cellSizeMeters * 0.5, toFiniteNumber(radiusMeters, this.defaultDiscoveryRadiusMeters));

    const minGx = Math.floor((px - rad) / this.cellSizeMeters);
    const maxGx = Math.floor((px + rad) / this.cellSizeMeters);
    const minGz = Math.floor((pz - rad) / this.cellSizeMeters);
    const maxGz = Math.floor((pz + rad) / this.cellSizeMeters);
    const radSq = rad * rad;

    let newlyRevealedCells = 0;
    for (let gz = minGz; gz <= maxGz; gz += 1) {
      const cellCenterZ = (gz + 0.5) * this.cellSizeMeters;
      for (let gx = minGx; gx <= maxGx; gx += 1) {
        const cellCenterX = (gx + 0.5) * this.cellSizeMeters;
        const dx = cellCenterX - px;
        const dz = cellCenterZ - pz;
        if (dx * dx + dz * dz <= radSq) {
          const key = makeCellKey(gx, gz);
          if (!rec.revealedCells.has(key)) {
            rec.revealedCells.add(key);
            newlyRevealedCells += 1;
          }
        }
      }
    }

    if (topology && Array.isArray(topology.rooms)) {
      const fIdx = normalizeFloorIndex(floorIndex);
      for (let i = 0; i < topology.rooms.length; i += 1) {
        const room = normalizeRoomBounds(topology.rooms[i], i);
        if (room.floorIndex !== fIdx && topology.rooms[i]?.floorIndex !== undefined) continue;
        if (pointInsideRoom(px, pz, room, 1.0)) {
          this.revealRoom(fIdx, room.id, topology);
        }
      }
    }

    return {
      floorIndex: rec.floorIndex,
      newlyRevealedCells,
      totalRevealedCells: rec.revealedCells.size,
      totalExploredRooms: rec.exploredRooms.size,
    };
  }

  /**
   * Filters raw subterranean floor topology against the active floor's fog-of-war state.
   * Unexplored rooms, corridors, doors, stairs, and out-of-sight entities are strictly hidden.
   */
  filterFloorTopology(floorIndex, rawTopology = {}, options = {}) {
    const fIdx = normalizeFloorIndex(floorIndex);
    const rec = this._ensureFloorRecord(fIdx);

    if (Array.isArray(options.exploredRooms)) {
      for (const rId of options.exploredRooms) {
        this.revealRoom(fIdx, rId, rawTopology);
      }
    }
    if (Array.isArray(options.revealedCells)) {
      for (const cell of options.revealedCells) {
        if (typeof cell === 'string' && parseCellKey(cell)) {
          rec.revealedCells.add(cell);
        } else if (cell && typeof cell === 'object') {
          const { gx, gz } = this.worldToCell(cell.x, cell.z);
          rec.revealedCells.add(makeCellKey(gx, gz));
        }
      }
    }

    if (options.autoRevealPlayerPosition !== false && options.playerPos) {
      const px = toFiniteNumber(options.playerPos.x ?? options.playerPos.worldX, NaN);
      const pz = toFiniteNumber(options.playerPos.z ?? options.playerPos.worldZ, NaN);
      if (Number.isFinite(px) && Number.isFinite(pz)) {
        this.revealAtPosition(
          fIdx,
          px,
          pz,
          options.discoveryRadiusMeters ?? this.defaultDiscoveryRadiusMeters,
          rawTopology
        );
      }
    }

    const rawRooms = Array.isArray(rawTopology.rooms) ? rawTopology.rooms : [];
    const floorRooms = [];
    for (let i = 0; i < rawRooms.length; i += 1) {
      const norm = normalizeRoomBounds(rawRooms[i], i);
      const declaredFloor = rawRooms[i]?.floorIndex ?? rawRooms[i]?.floorId;
      if (declaredFloor !== undefined && normalizeFloorIndex(declaredFloor) !== fIdx) {
        continue;
      }
      norm.floorIndex = fIdx;
      floorRooms.push(norm);
    }

    const visibleRoomIds = new Set();
    const visibleRooms = [];
    for (const room of floorRooms) {
      let explored = rec.exploredRooms.has(room.id) || Boolean(options.revealAll);
      if (!explored && rec.revealedCells.size > 0) {
        const centerCell = this.worldToCell(room.x, room.z);
        if (rec.revealedCells.has(makeCellKey(centerCell.gx, centerCell.gz))) {
          explored = true;
        }
      }
      if (explored) {
        visibleRoomIds.add(room.id);
        visibleRooms.push({ ...room, explored: true });
      }
    }

    const isPointRevealed = (x, z) => {
      if (options.revealAll) return true;
      if (this.isCellRevealed(fIdx, x, z)) return true;
      for (const vr of visibleRooms) {
        if (pointInsideRoom(x, z, vr, 1.5)) return true;
      }
      return false;
    };

    const rawCorridors = Array.isArray(rawTopology.corridors) ? rawTopology.corridors : [];
    const visibleCorridors = [];
    for (let i = 0; i < rawCorridors.length; i += 1) {
      const c = rawCorridors[i];
      if (!c) continue;
      if (c.floorIndex !== undefined && normalizeFloorIndex(c.floorIndex) !== fIdx) continue;
      const fromKnown = c.fromRoomId && visibleRoomIds.has(String(c.fromRoomId));
      const toKnown = c.toRoomId && visibleRoomIds.has(String(c.toRoomId));
      const midX = (toFiniteNumber(c.from?.x, 0) + toFiniteNumber(c.to?.x, 0)) * 0.5;
      const midZ = (toFiniteNumber(c.from?.z, 0) + toFiniteNumber(c.to?.z, 0)) * 0.5;
      if (options.revealAll || (fromKnown && toKnown) || isPointRevealed(midX, midZ)) {
        visibleCorridors.push({
          id: String(c.id || `corridor_${i}`),
          floorIndex: fIdx,
          fromRoomId: c.fromRoomId || null,
          toRoomId: c.toRoomId || null,
          from: { x: toFiniteNumber(c.from?.x, 0), z: toFiniteNumber(c.from?.z, 0) },
          to: { x: toFiniteNumber(c.to?.x, 0), z: toFiniteNumber(c.to?.z, 0) },
          widthMeters: toFiniteNumber(c.widthMeters, 3.2),
          partiallyShrouded: !(fromKnown && toKnown) && !options.revealAll,
        });
      }
    }

    const rawDoors = Array.isArray(rawTopology.doors) ? rawTopology.doors : [];
    const visibleDoors = [];
    for (let i = 0; i < rawDoors.length; i += 1) {
      const d = rawDoors[i];
      if (!d) continue;
      if (d.floorIndex !== undefined && normalizeFloorIndex(d.floorIndex) !== fIdx) continue;
      const dx = toFiniteNumber(d.x ?? d.center?.x, 0);
      const dz = toFiniteNumber(d.z ?? d.center?.z, 0);
      const adjExplored =
        (d.fromRoomId && visibleRoomIds.has(String(d.fromRoomId))) ||
        (d.toRoomId && visibleRoomIds.has(String(d.toRoomId))) ||
        rec.discoveredLinks.has(String(d.id));
      if (options.revealAll || adjExplored || isPointRevealed(dx, dz)) {
        visibleDoors.push({
          id: String(d.id || `door_${i}`),
          floorIndex: fIdx,
          x: dx,
          z: dz,
          doorState: d.doorState || 'closed',
          fromRoomId: d.fromRoomId || null,
          toRoomId: d.toRoomId || null,
        });
      }
    }

    const rawStairs = Array.isArray(rawTopology.stairs) ? rawTopology.stairs : [];
    const visibleStairs = [];
    for (let i = 0; i < rawStairs.length; i += 1) {
      const s = rawStairs[i];
      if (!s) continue;
      if (s.floorIndex !== undefined && normalizeFloorIndex(s.floorIndex) !== fIdx) continue;
      const sx = toFiniteNumber(s.x ?? s.position?.x, 0);
      const sz = toFiniteNumber(s.z ?? s.position?.z, 0);
      const roomRevealed = s.roomId && visibleRoomIds.has(String(s.roomId));
      if (options.revealAll || roomRevealed || isPointRevealed(sx, sz)) {
        visibleStairs.push({
          id: String(s.id || `stairs_${i}`),
          floorIndex: fIdx,
          roomId: s.roomId || null,
          direction: s.direction === 'up' ? 'up' : 'down',
          targetFloorIndex: normalizeFloorIndex(s.targetFloorIndex ?? (s.direction === 'up' ? fIdx + 1 : fIdx - 1)),
          labelZh: String(s.labelZh || (s.direction === 'up' ? '上行石阶' : '下行石阶')),
          x: sx,
          z: sz,
        });
      }
    }

    const rawEntities = Array.isArray(options.entities) ? options.entities : [];
    const visibleEntities = [];
    for (const ent of rawEntities) {
      if (!ent || ent.removed) continue;
      const entFloor = ent.floorIndex ?? ent.floorId;
      if (entFloor !== undefined && normalizeFloorIndex(entFloor) !== fIdx) continue;
      const pos = ent.position || ent.worldPos || ent;
      const ex = toFiniteNumber(pos?.x ?? pos?.worldX, NaN);
      const ez = toFiniteNumber(pos?.z ?? pos?.worldZ, NaN);
      if (!Number.isFinite(ex) || !Number.isFinite(ez)) continue;
      if (isPointRevealed(ex, ez)) {
        visibleEntities.push(ent);
      }
    }

    const totalRoomCount = floorRooms.length;
    const hiddenRoomCount = Math.max(0, totalRoomCount - visibleRooms.length);
    const fogCoverageRatio =
      totalRoomCount > 0
        ? Number((hiddenRoomCount / totalRoomCount).toFixed(4))
        : rec.revealedCells.size > 0
          ? 0.5
          : 1.0;

    return {
      floorIndex: fIdx,
      totalRoomCount,
      visibleRooms,
      hiddenRoomCount,
      visibleCorridors,
      visibleDoors,
      visibleStairs,
      visibleEntities,
      exploredRoomIds: Array.from(visibleRoomIds),
      revealedCellCount: rec.revealedCells.size,
      fogCoverageRatio,
      surfaceLandmarkCount: 0,
    };
  }

  resetFloor(floorIndex) {
    this._floors.delete(normalizeFloorIndex(floorIndex));
  }

  clearAll() {
    this._floors.clear();
  }

  serialize() {
    const floors = {};
    const sortedKeys = Array.from(this._floors.keys()).sort((a, b) => b - a);
    for (const fIdx of sortedKeys) {
      const rec = this._floors.get(fIdx);
      floors[String(fIdx)] = {
        floorIndex: fIdx,
        exploredRooms: Array.from(rec.exploredRooms).sort(),
        revealedCells: Array.from(rec.revealedCells).sort(),
        discoveredLinks: Array.from(rec.discoveredLinks).sort(),
      };
    }
    return {
      schemaVersion: FOG_MAP_SCHEMA_VERSION,
      cellSizeMeters: this.cellSizeMeters,
      floors,
    };
  }

  hydrate(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return this;
    if (Number.isFinite(Number(snapshot.cellSizeMeters)) && Number(snapshot.cellSizeMeters) >= 1.0) {
      this.cellSizeMeters = Number(snapshot.cellSizeMeters);
    }
    this._floors.clear();
    const floorsObj = snapshot.floors && typeof snapshot.floors === 'object' ? snapshot.floors : {};
    for (const [rawKey, entry] of Object.entries(floorsObj)) {
      if (!entry || typeof entry !== 'object') continue;
      const fIdx = normalizeFloorIndex(entry.floorIndex ?? rawKey);
      const rec = this._ensureFloorRecord(fIdx);
      if (Array.isArray(entry.exploredRooms)) {
        for (const r of entry.exploredRooms) {
          if (typeof r === 'string' && r.trim()) rec.exploredRooms.add(r.trim());
        }
      }
      if (Array.isArray(entry.revealedCells)) {
        for (const c of entry.revealedCells) {
          if (typeof c === 'string' && parseCellKey(c)) rec.revealedCells.add(c);
        }
      }
      if (Array.isArray(entry.discoveredLinks)) {
        for (const l of entry.discoveredLinks) {
          if (typeof l === 'string' && l.trim()) rec.discoveredLinks.add(l.trim());
        }
      }
    }
    return this;
  }

  static fromSnapshot(snapshot, options = {}) {
    return new SubterraneanFogMapModel({ ...options, initialSnapshot: snapshot });
  }

  static hydrate(snapshot, options = {}) {
    return SubterraneanFogMapModel.fromSnapshot(snapshot, options);
  }
}

export default SubterraneanFogMapModel;
