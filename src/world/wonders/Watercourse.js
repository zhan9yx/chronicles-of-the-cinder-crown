import { SURFACE_CELL_SIZE_M as STEP } from '../../physics/SurfaceRegistry.js';

// Match MacroWorldGraph._appendRiverChain's plunge classification.
const PLUNGE_GRADE = 0.22;
const MAX_STATIONS = 65_536;
const MAX_PROBES = 1_048_576;
const point = p => Array.isArray(p) && p.length === 3 &&
  Array.from(p).every(v => Number.isFinite(v) && Math.abs(v) <= 1e8);

class RouteFailure extends Error {
  constructor(code, at, status = 'failed', measured) {
    super(code);
    this.finding = { code, at };
    if (measured) this.finding.measured = measured;
    this.status = status;
  }
}

function readHeight(sampler, name, x, z) {
  let y;
  try { y = sampler(x, z); }
  catch { throw new RouteFailure(name + '_error', [x, z], 'unverified'); }
  if (y === null && name === 'water') return null;
  if (y == null) throw new RouteFailure('missing_' + name, [x, z], 'unverified');
  if (!Number.isFinite(y)) throw new RouteFailure('invalid_' + name, [x, z]);
  return y;
}

function survey(bedAt, waterAt) {
  const cache = new Map();
  return (x, z) => {
    const key = x + ',' + z;
    if (cache.has(key)) return cache.get(key);
    if (cache.size >= MAX_PROBES) throw new RouteFailure('probe_budget', [x, z], 'unverified');
    const level = readHeight(waterAt, 'water', x, z);
    const bed = level === null ? null : readHeight(bedAt, 'bed', x, z);
    const wet = level === null ? null : { level, bed };
    cache.set(key, wet);
    return wet;
  };
}

function side([x, z], [u, v], [a, b]) {
  return (u - x) * (b - z) - (v - z) * (a - x);
}

function intersects(a, b, c, d) {
  for (const k of [0, 1]) {
    if (Math.min(a[k], b[k]) > Math.max(c[k], d[k]) ||
        Math.min(c[k], d[k]) > Math.max(a[k], b[k])) return false;
  }
  return side(a, b, c) * side(a, b, d) <= 0 && side(c, d, a) * side(c, d, b) <= 0;
}

// A level query has only one answer at an XZ. Reject retracing or crossing a
// reach, even between probes. Each subdivided segment touches at most four bins.
function checkReach(points, index) {
  const i = points.length - 1, a = points[i - 1], b = points[i];
  const prev = points[i - 2];
  if (prev) {
    // Interpolation can move a diagonal retrace a few ulps off the line.
    const dot = (a[0] - prev[0]) * (b[0] - a[0]) + (a[1] - prev[1]) * (b[1] - a[1]);
    const lengths = Math.hypot(a[0] - prev[0], a[1] - prev[1]) * Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (dot <= -(1 - 1e-10) * lengths) throw new RouteFailure('overlap', b);
  }
  const { bins } = index;
  const x0 = Math.floor(Math.min(a[0], b[0]) / STEP), x1 = Math.floor(Math.max(a[0], b[0]) / STEP);
  const z0 = Math.floor(Math.min(a[1], b[1]) / STEP), z1 = Math.floor(Math.max(a[1], b[1]) / STEP);
  for (let x = x0; x <= x1; x++) {
    for (let z = z0; z <= z1; z++) {
      const key = x + ',' + z;
      if (!bins.has(key)) bins.set(key, []);
      const indices = bins.get(key);
      for (const j of indices) {
        if (++index.checks > MAX_PROBES) throw new RouteFailure('route_budget', b, 'unverified');
        if (j !== i - 1 && intersects(a, b, points[j - 1], points[j])) {
          throw new RouteFailure('overlap', b, 'failed', { reach: i, previous: j });
        }
      }
      indices.push(i);
    }
  }
}

function stations(channel) {
  const points = [[channel[0][0], channel[0][2]]], index = { bins: new Map(), checks: 0 };
  for (let i = 1; i < channel.length; i++) {
    const [x,,z] = channel[i - 1], [u,,v] = channel[i];
    const dx = u - x, dz = v - z;
    // Repeated control points (including a vertical drop) own one waterline.
    // Keep both ends and the midpoint of every span longer than a support cell.
    const length = Math.hypot(dx, dz);
    if (!length) continue;
    const count = length <= STEP ? 1 : 2 * Math.ceil(length / (2 * STEP));
    if (points.length + count > MAX_STATIONS) throw new RouteFailure('route_budget', [x, z], 'unverified');
    for (let j = 1; j <= count; j++) {
      points.push(j === count ? [u, v] : [x + dx * (j / count), z + dz * (j / count)]);
      checkReach(points, index);
    }
  }
  if (points.length < 2) throw new RouteFailure('no_reach', points[0]);
  return points;
}

// Follow the contiguous wet part of the cross-section. An island or a dry
// shoulder ends it even when another water body lies beyond. Refine to 1 mm.
function bank(sample, [x, y, z], nx, nz, limit) {
  function wet(d) {
    const row = sample(x + nx * d, z + nz * d);
    return row && row.bed < Math.min(y, row.level);
  }
  let inside = 0;
  while (inside < limit) {
    let outside = Math.min(inside + STEP, limit);
    if (wet(outside)) {
      inside = outside;
      continue;
    }
    while (outside - inside > 0.001) {
      const mid = (inside + outside) / 2;
      if (wet(mid)) inside = mid;
      else outside = mid;
    }
    break;
  }
  return inside;
}

function sectionWidth(sample, at, before, after, { center, extent }) {
  const dx = after[0] - before[0], dz = after[2] - before[2];
  const run = Math.hypot(dx, dz);
  if (!run) throw new RouteFailure('no_reach', at);
  const nx = -dz / run, nz = dx / run;
  // Clip an open confluence to the checked footprint, accounting for bends
  // and an off-centre channel. The strip must fit on both sides of its axis.
  const roomX = extent[0] - Math.abs(at[0] - center[0]);
  const roomZ = extent[2] - Math.abs(at[2] - center[2]);
  const limit = Math.min(nx ? roomX / Math.abs(nx) : Infinity, nz ? roomZ / Math.abs(nz) : Infinity);
  const left = bank(sample, at, nx, nz, limit);
  const right = bank(sample, at, -nx, -nz, left);
  if (!(right > 0)) throw new RouteFailure('no_width', at);
  return 2 * right;
}

/**
 * Project the entire source-to-mouth channel once. bedAt(x,z) and waterAt(x,z)
 * return world Y in metres. A null water level is dry, undefined is unknown.
 * Channel Y is a planning hint. Only measured levels drive depths, floating
 * foliage and landing points. No separate pool or surface is registered here.
 * flow is a downstream unit XYZ vector. Each landing refers to a section's at.
 */
export function routeWatercourse(plan, { bedAt, waterAt }) {
  if (typeof plan?.id !== 'string' || !plan.id.trim() || !['arch', 'mesa', 'gorge'].includes(plan.kind) ||
      !point(plan.center) || !point(plan.extent) ||
      !plan.extent.every(v => v > 0) || !Array.isArray(plan.channel) ||
      plan.channel.length === 1 || plan.channel.length > MAX_STATIONS ||
      !Array.from(plan.channel).every(point) ||
      typeof bedAt !== 'function' || typeof waterAt !== 'function') {
    throw new TypeError('Invalid watercourse plan or samplers');
  }
  const sections = [], landings = [];
  try {
    const sample = survey(bedAt, waterAt);
    const path = plan.channel.length ? stations(plan.channel) : [];
    for (const [x, z] of path) {
      if (Math.abs(x - plan.center[0]) > plan.extent[0] || Math.abs(z - plan.center[2]) > plan.extent[2]) {
        throw new RouteFailure('outside_site', [x, z]);
      }
      const row = sample(x, z);
      if (!row) throw new RouteFailure('dry_channel', [x, z]);
      const { level, bed } = row;
      const at = [x, level, z], depthM = level - bed;
      if (!Number.isFinite(depthM) || depthM <= 0) {
        throw new RouteFailure('blocked_bed', at, 'failed', { bed, level });
      }
      const previous = sections.at(-1);
      if (previous && level > previous.at[1]) {
        throw new RouteFailure('backflow', at, 'failed', { upstreamY: previous.at[1], level });
      }
      sections.push({ at, depthM });
    }

    let falling = false;
    for (const [i, section] of sections.entries()) {
      const { at } = section;
      const before = sections[i - 1]?.at ?? at, after = sections[i + 1]?.at ?? at;
      section.widthM = sectionWidth(sample, at, before, after, plan);
      const dx = after[0] - at[0], dy = after[1] - at[1], dz = after[2] - at[2];
      const length = Math.hypot(dx, dy, dz);
      if (!Number.isFinite(length)) throw new RouteFailure('invalid_flow', at);
      section.flow = length ? [dx / length, dy / length, dz / length] : sections[i - 1].flow;
      const plunge = -dy > PLUNGE_GRADE * Math.hypot(dx, dz);
      if (falling && !plunge) landings.push(at);
      falling = plunge;
    }
    return { ok: true, status: 'passed', findings: [], sections, landings };
  } catch (error) {
    if (!(error instanceof RouteFailure)) throw error;
    return { ok: false, reason: error.message, status: error.status,
      findings: [{ subjectId: plan.id, ...error.finding }] };
  }
}
