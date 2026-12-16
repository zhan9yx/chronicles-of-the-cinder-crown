import { DEFAULT_MIN_GROUND_NORMAL_Y, SURFACE_CELL_SIZE_M } from '../../physics/SurfaceRegistry.js';

// Work in global lattice indices. Canonicalise decimal metre steps before using
// a coordinate as a cache key (e.g. -3 * 0.1 and -1 * 0.3).
const STEP = SURFACE_CELL_SIZE_M;
const HEADROOM_M = 1.75; // SurfaceRegistry.querySupport default
const MAX_POINTS = 1_048_576;
const metres = n => Math.round(n * 1e6) / 1e6 || 0;
const coordinate = n => Number.isFinite(n) && Math.abs(n) <= 1e8;
const point = p => Array.isArray(p) && p.length === 3 && Array.from(p).every(coordinate);

class FusionFailure extends Error {
  constructor(code, at, status = 'unverified') {
    super(code);
    this.at = at;
    this.status = status;
  }
}

function axis(lo, hi, cellM) {
  const first = Math.round(lo / cellM), last = Math.round(hi / cellM);
  if (first >= last || metres(first * cellM) !== metres(lo) || metres(last * cellM) !== metres(hi)) {
    throw new RangeError('Expected increasing bounds aligned to the world grid');
  }
  return { lo: metres(lo), hi: metres(hi), first, count: last - first + 1 };
}

// Closed faces include the same fixed-resolution edge samples on both sides,
// even if the neighbouring chunk has not been requested yet.
function coordinates({ lo, hi, first, count }, cellM) {
  const grid = new Set(), support = new Set([lo, hi]);
  for (let i = 0; i < count; i++) grid.add(metres((first + i) * cellM));
  for (let i = Math.ceil(lo / STEP); i <= Math.floor(hi / STEP); i++) support.add(i * STEP || 0);
  return [...new Set([...grid, ...support])].sort((a, b) => a - b).map(value => ({
    value, grid: grid.has(value), support: support.has(value), end: value === lo || value === hi,
  }));
}

// Protect the complete placement, including cells in unloaded chunks. The host
// checks the square centred at (x,z) with the supplied half-size, in world metres.
function checkFootprint({ center: [x,,z], extent: [rx,,rz] }, protectedAt) {
  const firstX = Math.round((x - rx) / STEP), lastX = Math.round((x + rx) / STEP);
  const firstZ = Math.round((z - rz) / STEP), lastZ = Math.round((z + rz) / STEP);
  if ((lastX - firstX + 1) * (lastZ - firstZ + 1) > MAX_POINTS) {
    throw new RangeError('Wonder footprint exceeds protection probe budget');
  }
  for (let iz = firstZ; iz <= lastZ; iz++) {
    for (let ix = firstX; ix <= lastX; ix++) {
      const px = ix * STEP || 0, pz = iz * STEP || 0;
      let blocked;
      try { blocked = protectedAt(px, pz, STEP / 2); }
      catch { throw new FusionFailure('protection_error', [px, pz]); }
      if (blocked === true) throw new FusionFailure('protected', [px, pz], 'failed');
      if (blocked !== false) throw new FusionFailure('unknown_protection', [px, pz]);
    }
  }
}

function readField(name, sampler, at, plan) {
  let row;
  try { row = plan ? sampler(plan, at) : sampler(at); }
  catch { throw new FusionFailure(name + '_error', at); }
  if (row == null) throw new FusionFailure('missing_' + name, at);
  const { distanceM, material, blend } = row;
  if (!Number.isFinite(distanceM) || !(Number.isFinite(material) ||
      (typeof material === 'string' && material.trim())) ||
      !Number.isFinite(blend) || blend < 0 || blend > 1) {
    throw new FusionFailure('invalid_' + name, at, 'failed');
  }
  return { distanceM, material, blend };
}

function fieldSampler(plan, base, sampleWonder, zs) {
  const { center, extent } = plan;
  const planes = new Set(zs.map(z => z.value));
  const slices = new Map();
  function evaluate(x, y, z) {
    const at = [x, y, z];
    const ground = readField('base', base, at);
    if (at.some((v, i) => Math.abs(v - center[i]) > extent[i])) return ground;
    const rock = readField('wonder', sampleWonder, at, plan);
    // Tidal erosion exposes the submerged colonies. Dry spans and mesas
    // remain additive. Blend signed distances once,
    // before taking derivatives, so the taper contributes to the normal.
    const carve = plan.kind === 'gorge' || (plan.kind === 'arch' && Number.isFinite(plan.features?.waterY));
    if (!rock.blend || (!carve && ground.distanceM <= rock.distanceM)) return ground;
    const weight = rock.blend;
    const distanceM = ground.distanceM * (1 - weight) + rock.distanceM * weight;
    if (!Number.isFinite(distanceM)) throw new FusionFailure('invalid_distance', at, 'failed');
    return { distanceM, material: weight >= 0.5 ? rock.material : ground.material, blend: weight };
  }

  function sample(x, y, z) {
    let slice = slices.get(z);
    if (!slice) slices.set(z, slice = new Map());
    let column = slice.get(x);
    if (!column) slice.set(x, column = new Map());
    if (!column.has(y)) column.set(y, evaluate(x, y, z));
    return column.get(y);
  }

  function vertex(x, y, z) {
    const row = sample(x, y, z);
    const dx = sample(metres(x + STEP), y, z).distanceM - sample(metres(x - STEP), y, z).distanceM;
    const dy = sample(x, metres(y + STEP), z).distanceM - sample(x, metres(y - STEP), z).distanceM;
    const dz = sample(x, y, metres(z + STEP)).distanceM - sample(x, y, metres(z - STEP)).distanceM;
    const length = Math.hypot(dx, dy, dz);
    if (!Number.isFinite(length)) throw new FusionFailure('invalid_gradient', [x, y, z], 'failed');
    // A medial axis can have no unique normal. It must never imply walkability.
    const normal = length ? [dx / length, dy / length, dz / length] : [0, 0, 0];
    return { at: [x, y, z], ...row, normal };
  }

  // Each plane can only be read at three Z positions. Evict it on its last use
  // without scanning all retained slices when the volume pitch is very fine.
  function finishSlice(z) {
    slices.delete(metres(z - STEP));
    const next = metres(z + STEP);
    if (!planes.has(next)) {
      slices.delete(z);
      if (!planes.has(metres(next + STEP))) slices.delete(next);
    }
  }
  return { sample, vertex, finishSlice, evaluate };
}

function floorY(distance, bottom, top, below, above) {
  if (above === 0) return top;
  // A secant step solves planar cells exactly. Bisect the remaining bracket
  // for eroded surfaces and overlapping primitives.
  let mid = metres(bottom + (top - bottom) * (-below / (above - below)));
  for (let j = 0; j < 20; j++) {
    const d = distance(mid);
    if (d === 0) return mid;
    if (d < 0) bottom = mid;
    else top = mid;
    mid = metres((bottom + top) / 2);
    if (mid === bottom || mid === top) break;
  }
  return top;
}

// Two air samples can straddle a thin slab. Distances exclude the intervals
// nearest each end. Probe the middle of the remaining gap, also for headroom.
function hiddenSolid(distance, top, below, above) {
  if (below + above >= STEP) return null;
  const mid = metres(top - (STEP + above - below) / 2);
  return distance(mid) < 0 ? mid : null;
}

function clearAbove(distance, y) {
  let below = 0;
  for (let h = STEP; h <= HEADROOM_M; h += STEP) {
    const top = metres(y + h), above = distance(top);
    if (above < 0 || (above === 0 && h < HEADROOM_M) ||
        hiddenSolid(distance, top, below, above) !== null) return false;
    below = above;
  }
  return true;
}

function supports({ sample, vertex }, x, z, { lo, hi }, surfaces) {
  const distance = y => sample(x, y, z).distanceM;
  // Use identical global brackets at every LOD, including a cell below a
  // vertical split. Assign roots to [lo,hi) so a shared floor has one owner.
  const first = Math.ceil(lo / STEP) - 1;
  let below = distance(first * STEP);
  for (let i = first + 1; i <= Math.ceil(hi / STEP); i++) {
    const top = i * STEP, above = distance(top);
    if (above >= 0) {
      const bottom = below < 0 ? top - STEP : hiddenSolid(distance, top, below, above);
      if (bottom !== null) {
        const y = floorY(distance, bottom, top, distance(bottom), above);
        if (y >= lo && y < hi) {
          const surface = vertex(x, y, z);
          const walkable = surface.normal[1] >= DEFAULT_MIN_GROUND_NORMAL_Y && clearAbove(distance, y);
          surfaces.push({ ...surface, walkable });
        }
      }
    }
    below = above;
  }
}

/**
 * World metres, bounds = {min:[x,y,z],max:[x,y,z]}. base(at) and
 * sampleWonder(plan,at) read signed metres (negative inside), material and
 * blend, including outside chunk bounds. protectedAt(x,z,halfSizeM) is read-only.
 * samples is a closed volume, Y fastest then X then Z. seams contains the fixed
 * face vertices for stitching. surfaces retains every floor, including tunnels.
 */
export function fuseWonderChunk(plan, { bounds, cellM, sampleWonder, base, protectedAt, sparse = false }) {
  if (typeof plan?.id !== 'string' || !plan.id.trim() || !['arch', 'mesa', 'gorge'].includes(plan.kind) ||
      !point(plan.center) || !point(plan.extent) || !plan.extent.every(v => v > 0) ||
      !point(bounds?.min) || !point(bounds.max) || !coordinate(cellM) || cellM < 1e-6 ||
      ![sampleWonder, base, protectedAt].every(fn => typeof fn === 'function')) {
    throw new TypeError('Invalid wonder, bounds, cellM or terrain samplers');
  }
  const axes = bounds.min.map((v, i) => axis(v, bounds.max[i], cellM));
  try {
    checkFootprint(plan, protectedAt);
    // The terrain painter already extracts multi-floor supports. Reuse the
    // protected field without allocating a second volume of underground cells.
    if (sparse) {
      const field = fieldSampler(plan, base, sampleWonder, []);
      return { ok: true, status: 'passed', findings: [], sample: field.evaluate };
    }
    const shape = axes.map(a => a.count);
    if (axes.reduce((n, a) => n * Math.max(a.count, Math.ceil((a.hi - a.lo) / STEP) + 1), 1) > MAX_POINTS) {
      throw new RangeError('Chunk exceeds sample budget');
    }
    const [xs, ys, zs] = axes.map(a => coordinates(a, cellM));
    const field = fieldSampler(plan, base, sampleWonder, zs);
    const samples = [], seams = [], surfaces = [];
    for (const z of zs) {
      for (const x of xs) {
        const column = x.support && z.support;
        if (column) supports(field, x.value, z.value, axes[1], surfaces);
        for (const y of ys) {
          const grid = x.grid && y.grid && z.grid;
          const face = column && y.support && (x.end || y.end || z.end);
          if (!grid && !face) continue;
          const row = field.vertex(x.value, y.value, z.value);
          if (grid) samples.push(row);
          if (face) seams.push(row);
        }
      }
      field.finishSlice(z.value);
    }
    return { ok: true, status: 'passed', findings: [], cellM, shape, samples, seams, surfaces };
  } catch (error) {
    if (!(error instanceof FusionFailure)) throw error;
    const { message: reason, status, at } = error;
    return { ok: false, reason, status, findings: [{ code: reason, subjectId: plan.id, at }] };
  }
}
