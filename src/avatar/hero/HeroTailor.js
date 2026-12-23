import { paint } from '../../core/VoxelV3SurfaceCraft.js';
import { shadeColorHex } from '../../core/VoxelCraftKernel.js';

const TORSO_REGIONS = new Set(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS']);
const NEIGHBORS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const ROW_STRIDE = 128;

export const voxelKey = (x, y, z) => `${x},${y},${z}`;
export const mix = (a, b, t) => a + (b - a) * t;
export const unit = (n) => Math.max(0, Math.min(1, n));

const sectionKey = (x, z) => x * ROW_STRIDE + z;

export function swatch(material, hex, pattern = 'silk', variance = 0.112) {
  const colorAt = paint(pattern, hex, { variance });
  return (x, y, z, light = 1) => ({
    material,
    color: light === 1 ? colorAt(x, y, z) : shadeColorHex(colorAt(x, y, z), light),
  });
}

function appendSample(row, v) {
  row.minX = Math.min(row.minX, v.x);
  row.maxX = Math.max(row.maxX, v.x);
  row.minZ = Math.min(row.minZ, v.z);
  row.maxZ = Math.max(row.maxZ, v.z);
  row.cells.push(v);
  row.occupied.add(sectionKey(v.x, v.z));
  row.front.set(v.x, Math.max(row.front.get(v.x) ?? -Infinity, v.z));
  row.rear.set(v.x, Math.min(row.rear.get(v.x) ?? Infinity, v.z));
}

export function createTailor(body) {
  const rows = new Map();
  const occupied = new Set();
  const ears = [];
  const offsets = new Map();

  function index(group, v) {
    const key = `${group}:${v.y}`;
    if (!rows.has(key)) rows.set(key, {
      cells: [], occupied: new Set(), front: new Map(), rear: new Map(),
      minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity,
    });
    appendSample(rows.get(key), v);
  }

  for (const cell of body.voxels) {
    const { x, y, z, region } = cell;
    occupied.add(voxelKey(x, y, z));
    if (cell.ear) ears.push(cell);
    index(region, cell);
    if (TORSO_REGIONS.has(region)) index('torso', cell);
    const side = x < 0 ? 'L' : 'R';
    if (TORSO_REGIONS.has(region) || region.startsWith('THIGH_')) index('seat', cell);
    if (region === `UPPER_ARM_${side}` || region === `FOREARM_${side}`) index(`arm.${side}`, cell);
    if (region === `THIGH_${side}` || region === `SHIN_${side}` || region === `FOOT_${side}`) index(`leg.${side}`, cell);
    if (region === 'HEAD' && !cell.ear) index('headContour', cell);
  }

  const row = (group, y) => rows.get(`${group}:${y}`);

  function kernel(radius) {
    if (!offsets.has(radius)) {
      const values = [];
      for (let dx = -radius; dx <= radius; dx++) for (let dz = -radius; dz <= radius; dz++) {
        const distance2 = dx * dx + dz * dz;
        if (distance2 > 0 && distance2 <= radius * radius) values.push({ dx, dz, distance2 });
      }
      offsets.set(radius, values);
    }
    return offsets.get(radius);
  }

  // A horizontal shell follows the occupied samples, not an axis-aligned extent.
  // Looking at the nearest source cell keeps seams round and leaves an actual cavity.
  function shell(section, inner, outer, visit) {
    if (!section) return;
    const candidates = new Map();
    const neighbors = kernel(outer);
    for (const { x, z } of section.cells) for (const { dx, dz, distance2 } of neighbors) {
      const targetX = x + dx;
      const targetZ = z + dz;
      const key = sectionKey(targetX, targetZ);
      if (section.occupied.has(key)) continue;
      const previous = candidates.get(key);
      if (!previous || distance2 < previous.distance2) {
        candidates.set(key, { x: targetX, z: targetZ, dx, dz, distance2 });
      }
    }
    for (const cell of candidates.values()) {
      if (cell.distance2 > inner * inner) visit(cell, section);
    }
  }

  return { occupied, ears, row, shell };
}

export function createPiece(tailor, spec, worn) {
  const cells = new Map();

  function put(x, y, z, bone, region, ink, cloth = false) {
    const key = voxelKey(x, y, z);
    if (tailor.occupied.has(key) || worn.has(key)) return;
    const cell = { x, y, z, bone, region, ...ink };
    if (cloth) cell.cloth = true;
    cells.set(key, cell);
  }

  function finish() {
    // Fine hems and bevels can leave a single unsewn voxel after adjacent pieces
    // have claimed their seams. Keep only components large enough to be pattern pieces.
    const visited = new Set();
    const parts = new Map();
    for (const [key, cell] of cells) {
      if (visited.has(key)) continue;
      const component = [cell];
      visited.add(key);
      for (let i = 0; i < component.length; i++) {
        const from = component[i];
        for (const [dx, dy, dz] of NEIGHBORS) {
          const adjacentKey = voxelKey(from.x + dx, from.y + dy, from.z + dz);
          if (visited.has(adjacentKey)) continue;
          const adjacent = cells.get(adjacentKey);
          if (!adjacent) continue;
          visited.add(adjacentKey);
          component.push(adjacent);
        }
      }
      if (component.length < 8) continue;
      for (const v of component) {
        if (!parts.has(v.bone)) parts.set(v.bone, []);
        parts.get(v.bone).push(v);
        worn.add(voxelKey(v.x, v.y, v.z));
      }
    }
    return {
      ...spec,
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      voxelSizeMeters: 0.01,
      occludesBodyRegions: [],
      wearableParts: [...parts].map(([bone, voxels]) => ({ bone, voxels })),
    };
  }

  return { put, finish };
}

export function depthAt(section, x, front) {
  if (!section) return undefined;
  const nearX = Math.max(section.minX, Math.min(section.maxX, x));
  return (front ? section.front : section.rear).get(nearX);
}
