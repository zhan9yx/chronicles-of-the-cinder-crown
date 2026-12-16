import { sampleWonder } from './WonderField.js';

const finite = Number.isFinite;
const token = value => typeof value === 'string' && value.length > 0 && value.trim() === value;
const reject = reason => ({ ok: false, reason });

function check(ok, field) {
  if (!ok) throw new TypeError('Wonder plan: ' + field);
}

function record(value, keys, label) {
  check(value && Object.getPrototypeOf(value) === Object.prototype &&
    Reflect.ownKeys(value).every(k => keys.includes(k) &&
      Object.hasOwn(Object.getOwnPropertyDescriptor(value, k), 'value')), label);
}

function vector(value, n, label) {
  check(Array.isArray(value) && value.length === n, label);
  return Array.from({ length: n }, (_, i) => {
    const x = Object.getOwnPropertyDescriptor(value, i)?.value;
    check(finite(x), label);
    return x;
  });
}

function direction(value, label) {
  const [x, z] = vector(value, 2, label);
  const scale = Math.max(Math.abs(x), Math.abs(z));
  check(scale > 0, label);
  const length = Math.hypot(x / scale, z / scale);
  return [x / scale / length, z / scale / length];
}

function freeze(value) {
  // JSON has only one zero. Canonicalise signed zero before the first sample
  // so the in-memory plan and a restored copy have identical numeric values.
  if (typeof value === 'number') {
    check(finite(value), 'non-finite plan');
    return value === 0 ? 0 : value;
  }
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) value[key] = freeze(value[key]);
    Object.freeze(value);
  }
  return value;
}

// The caller owns the region terrain stream. Forking by placement and purpose
// keeps the parent untouched even if a site fails halfway through planning.
function rangeFor(rng, site, purpose) {
  const stream = rng.fork(JSON.stringify(['wonder', site.id, site.kind, site.seed, purpose]));
  check(stream !== rng && typeof stream?.nextFloat === 'function', 'rng stream');
  return (lo, hi) => {
    const r = stream.nextFloat();
    check(finite(r) && r >= 0 && r < 1, 'rng draw');
    return lo + (hi - lo) * r;
  };
}

function world(plan, across, y, along) {
  const [x, , z] = plan.center;
  const [dx, dz] = plan.features.axisXZ;
  return [x + dz * across + dx * along, y, z - dx * across + dz * along];
}

// Find the actual limestone interface with the uncolonised field. Stratified
// placement keeps colonies on both piers and leaves the centre lane clear.
function colonies(plan, range) {
  const { waterY, bedDepthM, radiusM, thicknessM } = plan.features;
  const count = Math.min(16, Math.ceil(thicknessM * range(0.6, 1.2)));
  const spacing = 1.2 * thicknessM / count;
  const coral = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < count; i++) {
      const along = (i + range(0.25, 0.75) - count / 2) * spacing;
      const y = waterY - bedDepthM * range(0.28, 0.68);
      const point = u => world(plan, side * u, y, along);
      let lo = 0, hi = radiusM * 1.35;
      if (!(sampleWonder(plan, point(hi)).distanceM < 0)) continue;
      for (let j = 0; j < 24; j++) {
        const mid = (lo + hi) / 2;
        if (sampleWonder(plan, point(mid)).distanceM < 0) hi = mid;
        else lo = mid;
      }
      // Keep the entire two-radius influence band below the tide and above the bed.
      const r = Math.min(0.65, spacing * 0.28, bedDepthM * 0.1, radiusM * 0.18) * range(0.45, 1);
      coral.push({ at: point(hi), radii: [r, r * range(0.5, 1.4), r * range(0.55, 1.2)] });
    }
  }
  return coral;
}

function arch(plan, floorY, ceilingY, shape, rng) {
  const f = plan.features;
  const tide = f.waterY ?? plan.center[1];
  const height = Math.min(ceilingY - tide, f.halfWidthM * 1.25);
  const bed = Math.min(tide - floorY, f.halfWidthM * 0.42);
  if (height < 4 || bed < 0.6) return reject('arch_clearance');
  f.heightM = height * shape(0.81, 0.96);
  // Allow a 0.8 by 1.8 m passage even at maximum inward erosion and skew.
  f.riseM = Math.max(2.2, f.heightM * shape(0.61, 0.72));
  f.radiusM = f.halfWidthM * shape(0.31, 0.46);
  f.thicknessM = f.halfDepthM * shape(0.42, 0.71);
  f.bedDepthM = bed * shape(0.65, 0.9);
  f.coral = [];
  // Tidal water is supplied by the sea. It has no directed river reach.
  if (f.waterY !== null) f.coral = colonies(plan, rangeFor(rng, plan, 'coral'));
  return plan;
}

function mesa(plan, ceilingY, shape) {
  const f = plan.features;
  f.heightM = Math.min(ceilingY - plan.center[1], f.halfWidthM * 1.4) * shape(0.72, 0.96);
  f.headM = f.halfDepthM * shape(0.38, 0.49);
  f.tailM = f.halfDepthM * shape(0.72, 0.85);
  f.spanM = f.halfWidthM * shape(0.35, 0.47);
  f.undercut = shape(0.18, 0.32);
  f.finSide = shape(0, 1) < 0.5 ? -1 : 1;
  return plan;
}

// Stations are ordered by downstream distance, so bends can never double
// back. The bed and the public water path use the same lips and plunge pools.
function gorge(plan, floorY, ceilingY, dropM, shape) {
  const f = plan.features;
  const outlet = f.waterY ?? plan.center[1];
  const run = 1.56 * f.halfDepthM;
  const headroom = ceilingY - outlet;
  const depth = Math.min(f.halfWidthM * 0.11, (outlet - floorY) * 0.45, 2.2);
  const grade = shape(0.1, 0.19);
  const drop = dropM ?? Math.min(run * grade, headroom * 0.58);
  if (depth < 0.25 || drop <= 0 || drop > run * 0.35 || headroom - drop < 1.8) {
    return reject('gorge_clearance');
  }
  const falls = Math.min(4, Math.max(2, Math.floor(run / shape(13, 21))));
  const width = f.halfWidthM * shape(0.14, 0.22);
  const bend = Math.min(run * 0.038, f.halfWidthM * 0.17);
  f.wallM = (headroom - drop) * shape(0.72, 0.94);
  f.sections = [];
  function station(t, y, scale, scour) {
    const alongM = run * (t - 0.5);
    const acrossM = t === 0 || t === 1 ? 0 : bend * Math.sin(t * 2 * Math.PI + f.phase) * Math.sin(t * Math.PI);
    const halfWidthM = width * scale;
    const depthM = depth * scour;
    f.sections.push({ alongM, acrossM, y, halfWidthM, depthM });
    if (f.waterY !== null) plan.channel.push(world(plan, acrossM, y, alongM));
  }
  station(0, outlet + drop, 1, 1);
  for (let i = 0; i < falls; i++) {
    const lip = (i + shape(0.32, 0.58)) / falls;
    const landing = lip + Math.min(0.08, 0.4 * drop / run) / falls;
    const level = outlet + drop * (falls - 1 - i) / falls;
    station(lip, level + 0.94 * drop / falls, shape(0.7, 0.94), 0.8);
    station(landing, level + 0.05 * drop / falls, shape(1.14, 1.42), shape(1.55, 2.05));
    station((i + 1) / falls, level, shape(0.92, 1.08), 1);
  }
  // A positive input drop can round to zero at the actual world elevation.
  // Reject the whole reach if a lip and landing cannot be distinguished.
  for (let i = 1; i < f.sections.length; i++) {
    const a = f.sections[i - 1], b = f.sections[i];
    if (b.y >= a.y || b.alongM <= a.alongM) return reject('unresolved_drop');
    if (f.waterY !== null) {
      const [x, , z] = plan.channel[i - 1], [nx, , nz] = plan.channel[i];
      if ((nx - x) * f.axisXZ[0] + (nz - z) * f.axisXZ[1] <= 0) return reject('unresolved_drop');
    }
  }
  return plan;
}

/**
 * site is the accepted world-space placement, with axis-aligned half-extents.
 * profile gives the surveyed full width across and depth along downhillXZ
 * (windXZ for a yardang), in metres. waterY is the tide or downstream level,
 * null for dry terrain. A measured gorge dropM overrides the generated grade.
 * Directions point towards lower terrain / downwind and need not be unit length.
 */
export function planWonder(site, { rng, profile } = {}) {
  record(site, ['id', 'kind', 'center', 'extent', 'seed'], 'site');
  const { id, kind, seed } = site;
  check(token(id) && ['arch', 'mesa', 'gorge'].includes(kind), 'id or kind');
  check(token(seed) || Number.isSafeInteger(seed), 'seed');
  const center = vector(site.center, 3, 'center');
  const extent = vector(site.extent, 3, 'extent');
  check(extent.every((n, i) => n > 0 && (Math.abs(center[i]) + n) * 1000 < Number.MAX_SAFE_INTEGER),
    'extent or world precision');
  record(profile, ['downhillXZ', 'windXZ', 'widthM', 'depthM', 'waterY', 'dropM'], 'profile');
  const { widthM, depthM, waterY, dropM } = profile;
  check(finite(widthM) && widthM > 0 && finite(depthM) && depthM > 0, 'survey dimensions');
  check(waterY === null || finite(waterY), 'waterY');
  check(dropM === undefined || (kind === 'gorge' && finite(dropM) && dropM > 0), 'dropM');
  check(typeof rng?.fork === 'function', 'rng');
  const downhill = direction(profile.downhillXZ, 'downhillXZ');
  const wind = profile.windXZ === undefined ? downhill : direction(profile.windXZ, 'windXZ');
  const axisXZ = kind === 'mesa' ? wind : downhill;
  const [ax, az] = axisXZ.map(Math.abs);
  // Fit the rotated footprint inside R's reservation without widening either survey axis.
  const scale = Math.min(0.5, extent[0] / (az * widthM + ax * depthM),
    extent[2] / (ax * widthM + az * depthM));
  const halfWidthM = scale * widthM, halfDepthM = scale * depthM;
  if (halfWidthM < 3.5 || halfDepthM < 2 || extent[1] < 1 || (kind === 'gorge' && halfDepthM < 6)) {
    return reject('insufficient_space');
  }
  const floorY = center[1] - extent[1] * 0.8;
  const ceilingY = center[1] + extent[1] * 0.8;
  if (waterY !== null && (waterY <= floorY || waterY >= ceilingY)) return reject('water_level');
  const layer = rangeFor(rng, site, 'strata');
  const features = { axisXZ, halfWidthM, halfDepthM, waterY,
    phase: layer(0, 2 * Math.PI), layerM: layer(0.65, 1.65) };
  const plan = { id, kind, center, extent, seed, channel: [], features };
  const shape = rangeFor(rng, site, 'shape');
  if (kind === 'arch') return freeze(arch(plan, floorY, ceilingY, shape, rng));
  if (kind === 'mesa') return freeze(mesa(plan, ceilingY, shape));
  return freeze(gorge(plan, floorY, ceilingY, dropM, shape));
}
